import {
  ExecutionController as FloraExecutionController,
  ExecutionResult,
  ExecutionRequest
} from '@fluora/core';

/**
 * Execution Controller for Fluora marketplace operations
 * Handles tool execution, pricing, payment methods, and purchases
 */
export class ExecutionController {
  private coreController: FloraExecutionController;

  constructor() {
    this.coreController = new FloraExecutionController();
  }

  /**
   * List all available tools for a specific MCP server
   */
  async handleListTools(request: ExecutionRequest): Promise<ExecutionResult> {
    return this.coreController.handleListTools(request);
  }

  /**
   * Get pricing information for a monetized MCP server
   */
  async handlePriceListing(
    request: ExecutionRequest
  ): Promise<ExecutionResult> {
    return this.coreController.handlePriceListing(request);
  }

  /**
   * Get payment methods accepted by a monetized MCP server
   */
  async handlePaymentMethods(
    request: ExecutionRequest
  ): Promise<ExecutionResult> {
    return this.coreController.handlePaymentMethods(request);
  }

  /**
   * Execute a purchase on a monetized MCP server
   */
  async handleMakePurchase(
    request: ExecutionRequest
  ): Promise<ExecutionResult> {
    return this.coreController.handleMakePurchase(request);
  }
}
