import {
  ActionProvider,
  CreateAction,
  WalletProvider,
  Network
} from '@coinbase/agentkit';
import {
  DiscoveryResult,
  ExecutionResult,
  ExecutionRequest,
  DiscoveryController,
  ExecutionController,
  FluoraOperation,
  operationDescriptions,
  DiscoveryRequest
} from '@fluora-ai/core';
import { Config } from '../../config/config';
import {
  SearchServerSchema,
  ListServerSchema,
  GetServerInfoSchema,
  PriceListingSchema,
  PaymentMethodsSchema,
  MakePurchaseSchema,
  CallServerToolSchema,
  ListToolsSchema
} from './schemas';
import { z } from 'zod';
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
  private readonly discoveryController: DiscoveryController;
  private readonly executionController: ExecutionController;

  /**
   * Initialize the Fluora Action Provider
   *
   * Creates a new instance with the 'fluora' namespace and empty initial actions.
   * Actions are defined through decorators and registered automatically.
   */
  constructor() {
    super('fluora', []);
    this.discoveryController = new DiscoveryController();
    this.executionController = new ExecutionController();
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

  // Discovery actions

  /**
   * Search Fluora
   */
  @CreateAction({
    name: FluoraOperation.SEARCH_FLUORA,
    description: operationDescriptions[FluoraOperation.SEARCH_FLUORA],
    schema: SearchServerSchema
  })
  async handleSearchFluora(
    params: z.infer<typeof SearchServerSchema>
  ): Promise<DiscoveryResult> {
    try {
      return await this.discoveryController.handleSearchFluora(
        params as DiscoveryRequest
      );
    } catch (error) {
      throw new Error(
        `Failed to search Fluora: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * List available servers
   */
  @CreateAction({
    name: FluoraOperation.LIST_SERVERS,
    description: operationDescriptions[FluoraOperation.LIST_SERVERS],
    schema: ListServerSchema
  })
  async handleListServers(
    params: z.infer<typeof ListServerSchema>
  ): Promise<DiscoveryResult> {
    try {
      return await this.discoveryController.handleListServers(
        params as DiscoveryRequest
      );
    } catch (error) {
      throw new Error(
        `Failed to list Fluora servers: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get server details
   */
  @CreateAction({
    name: FluoraOperation.GET_SERVER_INFO,
    description: operationDescriptions[FluoraOperation.GET_SERVER_INFO],
    schema: GetServerInfoSchema
  })
  async handleGetServerInfo(
    params: z.infer<typeof GetServerInfoSchema>
  ): Promise<DiscoveryResult> {
    try {
      return await this.discoveryController.handleGetServerInfo(
        params as DiscoveryRequest
      );
    } catch (error) {
      throw new Error(
        `Failed to get Fluora server info: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  // Execution actions

  /**
   * Get price listing from servers
   */
  @CreateAction({
    name: FluoraOperation.PRICE_LISTING,
    description: operationDescriptions[FluoraOperation.PRICE_LISTING],
    schema: PriceListingSchema
  })
  async handlePriceListing(
    params: z.infer<typeof PriceListingSchema>
  ): Promise<ExecutionResult> {
    try {
      return await this.executionController.handlePriceListing(
        params as ExecutionRequest
      );
    } catch (error) {
      throw new Error(
        `Failed to list Fluora prices: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get payment methods from servers
   */
  @CreateAction({
    name: FluoraOperation.PAYMENT_METHODS,
    description: operationDescriptions[FluoraOperation.PAYMENT_METHODS],
    schema: PaymentMethodsSchema
  })
  async handlePaymentMethods(
    params: z.infer<typeof PaymentMethodsSchema>
  ): Promise<ExecutionResult> {
    try {
      return await this.executionController.handlePaymentMethods(
        params as ExecutionRequest
      );
    } catch (error) {
      throw new Error(
        `Failed to get Fluora payment methods: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Make purchase
   */
  @CreateAction({
    name: FluoraOperation.MAKE_PURCHASE,
    description: operationDescriptions[FluoraOperation.MAKE_PURCHASE],
    schema: MakePurchaseSchema
  })
  async handleMakePurchase(
    params: z.infer<typeof MakePurchaseSchema>
  ): Promise<ExecutionResult> {
    try {
      const args = {
        ...params,
        pkpPrivateKey: Config.PRIVATE_KEY
      };

      return await this.executionController.handleMakePurchase(
        args as ExecutionRequest
      );
    } catch (error) {
      throw new Error(
        `Failed to make Fluora purchase: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Call any tool of a server
   */
  @CreateAction({
    name: FluoraOperation.CALL_SERVER_TOOL,
    description: operationDescriptions[FluoraOperation.CALL_SERVER_TOOL],
    schema: CallServerToolSchema
  })
  async handleCallTool(
    params: z.infer<typeof CallServerToolSchema>
  ): Promise<ExecutionResult> {
    try {
      return await this.executionController.handleCallServerTool(
        params as ExecutionRequest
      );
    } catch (error) {
      throw new Error(
        `Failed to call Fluora tool: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * List available tools on a server
   */
  @CreateAction({
    name: FluoraOperation.LIST_TOOLS,
    description: operationDescriptions[FluoraOperation.LIST_TOOLS],
    schema: ListToolsSchema
  })
  async handleListServerTools(
    params: z.infer<typeof ListToolsSchema>
  ): Promise<ExecutionResult> {
    try {
      return await this.executionController.handleListTools(
        params as ExecutionRequest
      );
    } catch (error) {
      throw new Error(
        `Failed to list Fluora server tools: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  // Helper functions

  /**
   * Create execution request
   */
  private createExecutionRequest(
    operation: FluoraOperation,
    serverId: string,
    mcpServerUrl: string,
    additionalParams?: Record<string, unknown>
  ): ExecutionRequest {
    return {
      operation,
      serverId,
      mcpServerUrl,
      ...additionalParams
    };
  }
}

/**
 * Factory function to create FluoraActionProvider instance
 * This follows the AgentKit pattern used by other action providers
 */
export function fluoraActionProvider(): FluoraActionProvider {
  return new FluoraActionProvider();
}
