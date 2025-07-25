import {
  DiscoveryController as FloraDiscoveryController,
  DiscoveryResult,
  DiscoveryRequest
} from '@fluora/core';

/**
 * Discovery Controller for Fluora marketplace operations
 * Handles server discovery and search functionality
 */
export class DiscoveryController {
  private coreController: FloraDiscoveryController;

  constructor() {
    this.coreController = new FloraDiscoveryController();
  }

  /**
   * Search for monetized MCP servers on the Fluora marketplace
   */
  async handleSearchFluora(
    request: DiscoveryRequest
  ): Promise<DiscoveryResult> {
    return this.coreController.handleSearchFluora(request);
  }
}
