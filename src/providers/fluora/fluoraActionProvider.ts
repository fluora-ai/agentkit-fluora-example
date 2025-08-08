import {
  ActionProvider,
  CreateAction,
  WalletProvider,
  Network
} from '@coinbase/agentkit';
import {
  DiscoveryResult,
  DiscoveryRequest,
  ExecutionResult,
  ExecutionRequest,
  DiscoveryController,
  ExecutionController,
  FluoraOperation,
  operationDescriptions,
  toolParamsSchema,
  type ToolParams
} from '@fluora-ai/core';
import { Config } from '../../config/config';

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
   * Unified Fluora operation handler
   * Uses the standard toolParamsSchema for all operations
   */
  @CreateAction({
    name: 'fluora-operation',
    description:
      'Execute Fluora marketplace operations: search servers (SEARCH_FLUORA), list available tools (LIST_TOOLS), get pricing information (PRICE_LISTING), check payment methods (PAYMENT_METHODS), and call server tools (CALL_SERVER_TOOL). Supports discovery, exploration, and interaction with monetized MCP servers on the Fluora marketplace.',
    schema: toolParamsSchema
  })
  async executeOperation(args: ToolParams): Promise<string> {
    const { operation } = args;

    switch (operation) {
      case FluoraOperation.SEARCH_FLUORA:
        return this.handleSearchFluora(
          args as Extract<
            ToolParams,
            { operation: FluoraOperation.SEARCH_FLUORA }
          >
        );

      case FluoraOperation.LIST_TOOLS:
        return this.handleListTools(
          args as Extract<ToolParams, { operation: FluoraOperation.LIST_TOOLS }>
        );

      case FluoraOperation.PRICE_LISTING:
        return this.handlePriceListing(
          args as Extract<
            ToolParams,
            { operation: FluoraOperation.PRICE_LISTING }
          >
        );

      case FluoraOperation.PAYMENT_METHODS:
        return this.handlePaymentMethods(
          args as Extract<
            ToolParams,
            { operation: FluoraOperation.PAYMENT_METHODS }
          >
        );

      case FluoraOperation.CALL_SERVER_TOOL:
        return this.handleCallServerTool(
          args as Extract<
            ToolParams,
            { operation: FluoraOperation.CALL_SERVER_TOOL }
          >
        );

      case FluoraOperation.MAKE_PURCHASE:
        throw new Error(
          'MAKE_PURCHASE requires wallet provider - use purchaseOperation instead'
        );

      default:
        throw new Error(`Unsupported operation: ${operation}`);
    }
  }

  /**
   * Purchase operation with wallet provider
   */
  @CreateAction({
    name: 'fluora-purchase',
    description: operationDescriptions[FluoraOperation.MAKE_PURCHASE],
    schema: toolParamsSchema.refine(
      (data) => data.operation === FluoraOperation.MAKE_PURCHASE
    )
  })
  async purchaseOperation(
    walletProvider: WalletProvider,
    args: Extract<ToolParams, { operation: FluoraOperation.MAKE_PURCHASE }>
  ): Promise<string> {
    return this.handleMakePurchase(args, walletProvider);
  }

  // Internal handlers for each operation type

  private async handleSearchFluora(
    args: Extract<ToolParams, { operation: FluoraOperation.SEARCH_FLUORA }>
  ): Promise<string> {
    const discoveryController = new DiscoveryController();
    const discoveryResult: DiscoveryResult =
      await discoveryController.handleSearchFluora({
        name: args.name
      } as DiscoveryRequest);
    return JSON.stringify(discoveryResult, null, 2);
  }

  private async handleListTools(
    args: Extract<ToolParams, { operation: FluoraOperation.LIST_TOOLS }>
  ): Promise<string> {
    return this.executeServerOperation(
      FluoraOperation.LIST_TOOLS,
      args.serverId,
      args.mcpServerUrl
    );
  }

  private async handlePriceListing(
    args: Extract<ToolParams, { operation: FluoraOperation.PRICE_LISTING }>
  ): Promise<string> {
    return this.executeServerOperation(
      FluoraOperation.PRICE_LISTING,
      args.serverId,
      args.mcpServerUrl
    );
  }

  private async handlePaymentMethods(
    args: Extract<ToolParams, { operation: FluoraOperation.PAYMENT_METHODS }>
  ): Promise<string> {
    return this.executeServerOperation(
      FluoraOperation.PAYMENT_METHODS,
      args.serverId,
      args.mcpServerUrl
    );
  }

  private async handleCallServerTool(
    args: Extract<ToolParams, { operation: FluoraOperation.CALL_SERVER_TOOL }>
  ): Promise<string> {
    return this.executeServerOperation(
      FluoraOperation.CALL_SERVER_TOOL,
      args.serverId,
      args.mcpServerUrl,
      {
        toolName: args.toolName,
        args: args.args
      }
    );
  }

  private async handleMakePurchase(
    args: Extract<ToolParams, { operation: FluoraOperation.MAKE_PURCHASE }>,
    walletProvider?: WalletProvider
  ): Promise<string> {
    if (!walletProvider) {
      throw new Error('Wallet provider is required for purchase operations');
    }

    const walletAddress = await walletProvider.getAddress();

    return this.executeServerOperation(
      FluoraOperation.MAKE_PURCHASE,
      args.serverId,
      args.mcpServerUrl,
      {
        toolName: FluoraOperation.MAKE_PURCHASE,
        args: {
          itemId: args.itemId,
          params: args.args || {}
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
