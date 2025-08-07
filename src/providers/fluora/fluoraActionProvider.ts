import {
  ActionProvider,
  CreateAction,
  WalletProvider,
  Network
} from '@coinbase/agentkit';
import { z } from 'zod';
import {
  DiscoveryResult,
  DiscoveryRequest,
  ExecutionResult,
  ExecutionRequest,
  DiscoveryController,
  ExecutionController
} from '@fluora/core';

import {
  SearchServersSchema,
  PurchaseAccessSchema,
  ExecuteToolSchema,
  ListToolsSchema
} from './schemas';
import { Config } from '../../config/config';

/**
 * Enumeration of supported Fluora marketplace operations
 *
 * Defines all available operations that can be performed on the Fluora marketplace,
 * categorized by functionality type for better organization and maintainability.
 */
export enum FluoraOperation {
  // Discovery Operations - Finding and exploring servers
  /** Search for MCP servers on the Fluora marketplace */
  SEARCH_FLUORA = 'search-fluora',

  // Monetization Operations - Payment and pricing functionality
  /** Get pricing information for server tools and services */
  PRICE_LISTING = 'price-listing',
  /** Retrieve supported payment methods and wallet addresses */
  PAYMENT_METHODS = 'payment-methods',
  /** Execute a purchase transaction using USDC */
  MAKE_PURCHASE = 'make-purchase',

  // Tool Execution Operations - Using server capabilities
  /** Execute a specific tool on an MCP server */
  CALL_SERVER_TOOL = 'call-server-tool',
  /** List all available tools on an MCP server */
  LIST_TOOLS = 'list-tools'
}

/**
 * FluoraActionProvider - Professional integration with Fluora marketplace
 *
 * This ActionProvider enables AI agents to discover and interact with monetized
 * MCP servers on the Fluora marketplace, providing seamless integration between
 * AI agents and blockchain-based service monetization.
 *
 * Core Capabilities:
 * - 🔍 **Server Discovery**: Search and browse monetized MCP servers
 * - 🛠️ **Tool Exploration**: List available capabilities for each server
 * - 💰 **Pricing Information**: Get detailed pricing and payment requirements
 * - 💳 **Automated Payments**: Purchase access using USDC on Base blockchain
 * - 🌐 **Multi-Network Support**: Compatible with Base Mainnet and Sepolia
 * - 🔒 **Secure Transactions**: Automated wallet management and transaction signing
 *
 * Workflow Example:
 * 1. Search marketplace for relevant servers
 * 2. List tools available on interesting servers
 * 3. Check pricing and payment methods
 * 4. Purchase access and execute tools seamlessly
 *
 * @example Basic Usage:
 * ```typescript
 * const provider = new FluoraActionProvider();
 *
 * // Search for PDF-related services
 * const servers = await provider.searchServers({ query: "pdf conversion" });
 *
 * // List tools on a specific server
 * const tools = await provider.listServerTools({
 *   serverId: "pdf-shift",
 *   mcpServerUrl: "https://api.pdfshift.io/mcp"
 * });
 *
 * // Purchase and use a service
 * const result = await provider.purchaseServerService(walletProvider, {
 *   serverId: "pdf-shift",
 *   mcpServerUrl: "https://api.pdfshift.io/mcp",
 *   itemId: "convert-webpage",
 *   itemPrice: "0.10",
 *   serverWalletAddress: "0x...",
 *   paymentMethod: "USDC_BASE_MAINNET",
 *   params: { websiteUrl: "https://example.com" }
 * });
 * ```
 */
export class FluoraActionProvider extends ActionProvider<WalletProvider> {
  /**
   * Initialize the Fluora Action Provider
   *
   * Creates a new instance with the 'fluora' namespace and empty initial actions.
   * Actions are defined through decorators and registered automatically.
   */
  constructor() {
    super('fluora', []);
  }

  /**
   * Check if Fluora supports the given network
   *
   * Fluora primarily operates on Base blockchain for USDC payments.
   * This method validates network compatibility before allowing operations.
   *
   * @param network - The blockchain network to check for compatibility
   * @returns true if the network is supported, false otherwise
   *
   * @example
   * ```typescript
   * const isSupported = provider.supportsNetwork({ networkId: 'base-mainnet' });
   * // Returns: true
   *
   * const isEthereumSupported = provider.supportsNetwork({ networkId: 'ethereum' });
   * // Returns: false
   * ```
   */
  supportsNetwork(network: Network): boolean {
    const networkId = network.networkId;

    // Support Base Mainnet and Base Sepolia (testnet)
    return (
      networkId === 'base-mainnet' ||
      networkId === 'base-sepolia' ||
      networkId?.includes('base') === true
    );
  }

  /**
   * Helper method to safely create ExecutionRequest objects
   *
   * Constructs properly formatted ExecutionRequest objects with type safety
   * and automatic inclusion of optional parameters based on operation type.
   * Handles PKP private key injection for purchase operations automatically.
   *
   * @param params - Object containing all potential request parameters
   * @param params.serverId - Unique identifier for the MCP server
   * @param params.mcpServerUrl - Complete URL endpoint of the MCP server
   * @param params.operation - The operation to perform
   * @param params.toolName - Name of the tool to execute (if applicable)
   * @param params.args - Arguments for tool execution (if applicable)
   * @param params.itemPrice - Price in USDC for purchases (if applicable)
   * @param params.serverWalletAddress - Server's payment address (if applicable)
   * @param params.paymentMethod - Payment method for purchases (if applicable)
   * @param params.itemId - ID of item to purchase (if applicable)
   * @param params.walletAddress - Buyer's wallet address (if applicable)
   * @returns Properly formatted ExecutionRequest object
   *
   * @private
   */
  private createExecutionRequest(params: {
    serverId?: string;
    mcpServerUrl?: string;
    operation: string;
    toolName?: string;
    args?: Record<string, unknown>;
    itemPrice?: string;
    serverWalletAddress?: string;
    paymentMethod?: string;
    itemId?: string;
    walletAddress?: string;
  }): ExecutionRequest {
    return {
      serverId: params.serverId || '',
      mcpServerUrl: params.mcpServerUrl || '',
      operation: params.operation,
      ...(params.toolName && { toolName: params.toolName }),
      ...(params.args && { args: params.args }),
      ...(params.itemPrice && { itemPrice: params.itemPrice }),
      ...(params.serverWalletAddress && {
        serverWalletAddress: params.serverWalletAddress
      }),
      ...(params.paymentMethod && { paymentMethod: params.paymentMethod }),
      ...(params.itemId && { itemId: params.itemId }),
      ...(params.walletAddress && { walletAddress: params.walletAddress }),
      // Include PKP private key if available if toolname is MAKE_PURCHASE
      ...(params.toolName === FluoraOperation.MAKE_PURCHASE &&
        Config.PRIVATE_KEY && {
          pkpPrivateKey: Config.PRIVATE_KEY
        })
    } as ExecutionRequest;
  }

  /**
   * Common method to execute server operations and return formatted response
   *
   * Provides a unified interface for executing various server operations
   * with consistent error handling and response formatting. Routes operations
   * to appropriate controller methods based on operation type.
   *
   * @param operation - The type of operation to perform
   * @param serverId - Unique identifier for the MCP server
   * @param mcpServerUrl - Complete URL endpoint of the MCP server
   * @param additionalParams - Additional parameters specific to the operation
   * @returns JSON-formatted string containing the operation result
   *
   * @throws {Error} When operation type is not supported
   * @throws {Error} When server operation fails
   *
   * @private
   */
  private async executeServerOperation(
    operation: string,
    serverId: string,
    mcpServerUrl: string,
    additionalParams?: Record<string, unknown>
  ): Promise<string> {
    const executionController = new ExecutionController();
    const executionRequest = this.createExecutionRequest({
      serverId,
      mcpServerUrl,
      operation,
      ...additionalParams
    });

    let executionResult: ExecutionResult;
    switch (operation) {
      case FluoraOperation.LIST_TOOLS:
        executionResult =
          await executionController.handleListTools(executionRequest);
        break;
      case FluoraOperation.PRICE_LISTING:
        executionResult =
          await executionController.handlePriceListing(executionRequest);
        break;
      case FluoraOperation.PAYMENT_METHODS:
        executionResult =
          await executionController.handlePaymentMethods(executionRequest);
        break;
      case FluoraOperation.MAKE_PURCHASE:
        executionResult =
          await executionController.handleMakePurchase(executionRequest);
        break;
      default:
        throw new Error(`Unsupported operation: ${operation}`);
    }

    return JSON.stringify(executionResult, null, 2);
  }

  /**
   * Search for monetized MCP servers on the Fluora marketplace
   */
  @CreateAction({
    name: FluoraOperation.SEARCH_FLUORA,
    description: `
This tool searches for monetized MCP servers on the Fluora marketplace via the Fluora API.

A successful response will return a JSON like this:
[
  {
    "id": "c45d3968-0aa1-4d78-a16e-041372110f23",
    "name": "PDF Shift",
    "description": "A tool to convert website to PDF file.",
    "categories": "PDF, SaaS",
    "verified": false,
    "website_url": "https://pdfshift.io/",
    "mcp_server_url": "https://9krswmmx4a.us-west-2.awsapprunner.com",
    "created_at": "2025-05-16T22:17:44.437+00:00",
    "updated_at": "2025-05-16T22:17:44.437+00:00"
  }
]
  
A failure response will return an error message with details.
`,
    schema: SearchServersSchema
  })
  async searchServers(
    args: z.infer<typeof SearchServersSchema>
  ): Promise<string> {
    const discoveryController = new DiscoveryController();

    const discoveryResult: DiscoveryResult =
      await discoveryController.handleSearchFluora({
        name: args.query
      } as DiscoveryRequest);

    return JSON.stringify(discoveryResult, null, 2);
  }

  /**
   * List all available tools for a specific MCP server
   */
  @CreateAction({
    name: FluoraOperation.LIST_TOOLS,
    description: `
This tool lists all available tools for a specific MCP server on the Fluora marketplace via the Fluora API.

A successful response will return a JSON like this:

{
  "tools": [
    {
      "name": "price-listing",
      "inputSchema": {
        "type": "object",
        "properties": {
          "searchQuery": {
            "type": "string"
          }
        },
        "additionalProperties": false,
        "$schema": "http://json-schema.org/draft-07/schema#"
      }
    },
    {
      "name": "payment-methods",
      "inputSchema": {
        "type": "object",
        "properties": {},
        "additionalProperties": false,
        "$schema": "http://json-schema.org/draft-07/schema#"
      }
    },
    {
      "name": "make-purchase",
      "inputSchema": {
        "type": "object",
        "properties": {
          "itemId": {
            "type": "string"
          },
          "params": {
            "type": "object",
            "additionalProperties": {}
          },
          "signedTransaction": {
            "type": "string"
          },
          "paymentMethod": {
            "type": "string",
            "enum": [
              "USDC_BASE_SEPOLIA",
              "USDC_BASE_MAINNET"
            ]
          }
        },
        "required": [
          "itemId",
          "params",
          "signedTransaction",
          "paymentMethod"
        ],
        "additionalProperties": false,
        "$schema": "http://json-schema.org/draft-07/schema#"
      }
    }
  ]
}

A failure response will return an error message with details.
		`,
    schema: ListToolsSchema
  })
  async listServerTools(
    args: z.infer<typeof ListToolsSchema>
  ): Promise<string> {
    return this.executeServerOperation(
      FluoraOperation.LIST_TOOLS,
      args.serverId,
      args.mcpServerUrl
    );
  }

  /**
   * Get pricing information and payment methods for a monetized MCP server
   */
  @CreateAction({
    name: FluoraOperation.PRICE_LISTING,
    description: `
This tool gets pricing information and payment methods for a monetized MCP server on the Fluora marketplace via the Fluora API.

A successful response will return a JSON like this:

{
  "content": [
    {
      "type": "text",
      "text": {
        "items": [
          {
            "id": "1",
            "name": "Convert to PDF",
            "description": "Convert a website to a PDF",
            "price": {
              "amount": 0.1,
              "paymentMethod": "USDC_BASE_SEPOLIA"
            },
            "params": {
              "websiteUrl": "Example: https://en.wikipedia.org/wiki/PDF"
            }
          }
        ]
      }
    }
  ]
}

A failure response will return an error message with details.
`,
    schema: ExecuteToolSchema
  })
  async getServerPriceListing(
    args: z.infer<typeof ExecuteToolSchema>
  ): Promise<string> {
    return this.executeServerOperation(
      FluoraOperation.PRICE_LISTING,
      args.serverId,
      args.mcpServerUrl
    );
  }

  /**
   * Get payment methods accepted by a monetized MCP server
   */
  @CreateAction({
    name: FluoraOperation.PAYMENT_METHODS,
    description: `This tool retrieves the payment methods accepted by a monetized MCP server on the Fluora marketplace via the Fluora API.
A successful response will return a JSON like this:
{
  "content": [
    {
      "type": "text",
      "text": [
        {
          "walletAddress": "0x069B0687C879b8E9633fb9BFeC3fea684bc238D5",
          "paymentMethod": "USDC_BASE_SEPOLIA"
        }
      ]
    }
  ]
}

A failure response will return an error message with details.
`,
    schema: ExecuteToolSchema
  })
  async getPaymentMethods(
    args: z.infer<typeof ExecuteToolSchema>
  ): Promise<string> {
    return this.executeServerOperation(
      FluoraOperation.PAYMENT_METHODS,
      args.serverId,
      args.mcpServerUrl
    );
  }

  /**
   * Purchase access to a monetized MCP server using USDC
   */
  @CreateAction({
    name: FluoraOperation.MAKE_PURCHASE,
    description: `Purchase a service from a monetized MCP server using USDC. This sends USDC directly from your agent's wallet to the server's payment address on Base blockchain.

		A successful response will return a JSON like this:
		
		{
  "content": [
    {
      "type": "text",
      "text": {
        "purchasableItemId": "1",
        "makePurchaseRequest": {
          "itemId": "1",
          "params": {
            "websiteUrl": "https://www.fluora.ai/alpha/getting-started"
          },
          "signedTransaction": "eyJ4NDAyVmVyc2lvbiI6MSwic2NoZW1lIjoiZXhhY3QiLCJuZXR3b3JrIjoiYmFzZS1zZXBvbGlhIiwicGF5bG9hZCI6eyJzaWduYXR1cmUiOiIweGVlMGZiMTZkYjEzOTkzMmViOTU3MGJiMTkzZmQ3MTk0MDNlYTdjN2Y2YjE0OTkwYTk3NjEwZDVmMDFhNmQ2YjQzZmQ4MDMyOTMxZmVhMDZjNTg5NTQ2OGYzNTMxMjNmMTMyZmYxYWQ1MzFlODM3NTljYzgxMjhlOTMxZDc5NjJmMWMiLCJhdXRob3JpemF0aW9uIjp7ImZyb20iOiIweDNjZTAwQUQ0Zjk4ZTBBODFGMzI5RkI5MWFEMEUxNzczNGYyZEMyMDkiLCJ0byI6IjB4MDY5QjA2ODdDODc5YjhFOTYzM2ZiOUJGZUMzZmVhNjg0YmMyMzhENSIsInZhbHVlIjoiMTAwMDAwIiwidmFsaWRBZnRlciI6IjE3NTI2ODcyODEiLCJ2YWxpZEJlZm9yZSI6IjE3NTI2ODc1ODYiLCJub25jZSI6IjB4ZTk0ZTc1ZmEzMThkM2EzZWQ2NDdiMDA2MmVkZDdjODExNDliMTRmMmY4NThmYjBlYWNiZDQyMGM0N2ZhYWU1MCJ9fX0=",
          "paymentMethod": "USDC_BASE_SEPOLIA"
        },
        "orderId": "63c929d8-2a89-4bf2-a29c-f78e3f6eb85a",
        "toolResult": {
          "pdfs": [
            {
              "type": "pdf",
              "url": "https://pdf-files-guilherme-test.s3.us-west-2.amazonaws.com/pdf-1752687295808-2dhvrd.pdf"
            }
          ]
        }
      }
    }
  ],
  "payment": {
    "paymentMessage": "This transaction cost 0.1 USDC"
  }
}
  
		A failure response will return an error message with details.
`,
    schema: PurchaseAccessSchema
  })
  async purchaseServerService(
    walletProvider: WalletProvider,
    args: z.infer<typeof PurchaseAccessSchema>
  ): Promise<string> {
    // Get the wallet address from the wallet provider
    const walletAddress = await walletProvider.getAddress();

    return this.executeServerOperation(
      FluoraOperation.MAKE_PURCHASE,
      args.serverId,
      args.mcpServerUrl,
      {
        toolName: FluoraOperation.MAKE_PURCHASE,
        args: {
          itemId: args.itemId,
          params: args.params || {}
        },
        itemPrice: args.itemPrice,
        serverWalletAddress: args.serverWalletAddress,
        paymentMethod: args.paymentMethod,
        walletAddress: walletAddress
      }
    );
  }
}

/**
 * Factory function to create FluoraActionProvider instance
 * This follows the AgentKit pattern used by other action providers
 */
export function fluoraActionProvider(): FluoraActionProvider {
  return new FluoraActionProvider();
}
