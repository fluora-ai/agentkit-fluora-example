import {
  ActionProvider,
  CreateAction,
  WalletProvider,
  Network
} from '@coinbase/agentkit';
import { z } from 'zod';
import {
  DiscoveryController,
  DiscoveryResult,
  DiscoveryRequest,
  ExecutionController,
  ExecutionResult,
  ExecutionRequest
} from '@fluora/core';

import {
  SearchServersSchema,
  PurchaseAccessSchema,
  ExecuteToolSchema,
  ListToolsSchema
} from './schemas';

export enum FluoraOperation {
  // Discovery Operations
  SEARCH_FLUORA = 'search-fluora',
  LIST_SERVERS = 'list-servers',
  GET_SERVER_INFO = 'get-server-info',

  // Monetization Operations (from MonetizedMCPServer)
  PRICE_LISTING = 'price-listing',
  PAYMENT_METHODS = 'payment-methods',
  MAKE_PURCHASE = 'make-purchase',

  // Tool Execution Operations
  CALL_SERVER_TOOL = 'call-server-tool',
  LIST_TOOLS = 'list-tools'
}

/**
 * FluoraActionProvider - Professional integration with Fluora marketplace
 *
 * This ActionProvider enables AI agents to discover and interact with monetized
 * MCP servers on the Fluora marketplace.
 *
 * Features:
 * - 🔍 Server discovery and marketplace search
 * - 🛠️ Tool listing for available server capabilities
 * - 💰 Pricing and payment method information
 * - 💳 Purchase access to tools using USDC
 * - 🌐 Multi-network support (Base Mainnet/Sepolia)
 */
export class FluoraActionProvider extends ActionProvider<WalletProvider> {
  constructor() {
    super('fluora', []);
  }

  /**
   * Check if Fluora supports the given network
   * Fluora primarily operates on Base blockchain for USDC payments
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
   * Helper method to safely create ExecutionRequest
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
      ...(params.walletAddress && { walletAddress: params.walletAddress })
    } as ExecutionRequest;
  }

  /**
   * Search for monetized MCP servers on the Fluora marketplace
   */
  @CreateAction({
    name: 'search_fluora_servers',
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
    const executionController = new ExecutionController();

    const executionRequest = this.createExecutionRequest({
      serverId: args.serverId,
      mcpServerUrl: args.mcpServerUrl,
      operation: FluoraOperation.LIST_TOOLS
    });

    const executionResult: ExecutionResult =
      await executionController.handleListTools(executionRequest);

    return JSON.stringify(executionResult, null, 2);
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
    const executionController = new ExecutionController();

    const executionRequest = this.createExecutionRequest({
      serverId: args.serverId,
      mcpServerUrl: args.mcpServerUrl,
      operation: 'price-listing'
    });

    const executionResult: ExecutionResult =
      await executionController.handlePriceListing(executionRequest);

    return JSON.stringify(executionResult, null, 2);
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
    walletProvider: WalletProvider,
    args: z.infer<typeof ExecuteToolSchema>
  ): Promise<string> {
    const executionController = new ExecutionController();

    const executionRequest = this.createExecutionRequest({
      serverId: args.serverId,
      mcpServerUrl: args.mcpServerUrl,
      operation: 'payment-methods'
    });

    const executionResult: ExecutionResult =
      await executionController.handlePaymentMethods(executionRequest);

    return JSON.stringify(executionResult, null, 2);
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
    const executionController = new ExecutionController();

    // Get the wallet address from the wallet provider
    const walletAddress = await walletProvider.getAddress();

    const executionRequest = this.createExecutionRequest({
      serverId: args.serverId,
      mcpServerUrl: args.mcpServerUrl,
      toolName: 'make-purchase',
      args: {
        itemId: args.itemId,
        params: args.params || {}
      },
      itemPrice: args.itemPrice,
      serverWalletAddress: args.serverWalletAddress,
      paymentMethod: args.paymentMethod,
      walletAddress: walletAddress,
      operation: 'make-purchase'
    });

    const executionResult: ExecutionResult =
      await executionController.handleMakePurchase(executionRequest);

    return JSON.stringify(executionResult, null, 2);
  }

  /**
   * Execute a specific tool on a monetized MCP server
   */
  @CreateAction({
    name: FluoraOperation.CALL_SERVER_TOOL,
    description:
      "Execute a specific tool on a monetized MCP server you have purchased access to. The server validates your access using your wallet's payment history on the blockchain.",
    schema: ExecuteToolSchema
  })
  async executeServerTool(
    walletProvider: WalletProvider,
    args: z.infer<typeof ExecuteToolSchema>
  ): Promise<string> {
    const executionController = new ExecutionController();

    const executionRequest = this.createExecutionRequest({
      serverId: args.serverId,
      mcpServerUrl: args.mcpServerUrl,
      toolName: args.toolName,
      args: args.args,
      operation: 'call-server-tool'
    });

    const executionResult: ExecutionResult =
      await executionController.handleCallServerTool(executionRequest);

    return JSON.stringify(executionResult, null, 2);
  }

  /**
   * Get display name for network
   */
  private getNetworkDisplay(network: Network): string {
    const networkId = network.networkId;
    if (networkId?.includes('sepolia')) return 'Base Sepolia (Testnet)';
    if (networkId?.includes('base')) return 'Base Mainnet';
    return networkId || 'Unknown Network';
  }

  /**
   * Get USDC contract address for network
   */
  private getUSDCContract(network: Network): string {
    const networkId = network.networkId;
    if (networkId?.includes('sepolia')) {
      return '0x036CbD53842c5426634e7929541eC2318f3dCF7e'; // USDC Base Sepolia
    }
    return '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'; // USDC Base Mainnet
  }
}

/**
 * Factory function to create FluoraActionProvider instance
 * This follows the AgentKit pattern used by other action providers
 */
export function fluoraActionProvider(): FluoraActionProvider {
  return new FluoraActionProvider();
}
