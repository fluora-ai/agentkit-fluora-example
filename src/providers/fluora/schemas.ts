import { z } from 'zod';

/**
 * Base schema for server identification used across Fluora actions.
 * Contains the essential information needed to identify and connect to an MCP server.
 */
const ServerIdentificationSchema = z.object({
  serverId: z.string().describe('Unique identifier for the MCP server'),
  mcpServerUrl: z
    .string()
    .describe('The complete URL endpoint of the MCP server')
});

/**
 * Schema for searching and discovering MCP servers in the Fluora marketplace.
 * Supports both targeted searches and browsing all available servers.
 */
export const SearchServersSchema = z.object({
  query: z
    .string()
    .describe(
      'Search term for finding MCP servers by name, description, or functionality. Leave empty to browse all available servers.'
    )
});

/**
 * Schema for purchasing access to premium MCP server tools and services.
 * Handles payment processing through USDC on Base blockchain networks.
 *
 * @example
 * ```typescript
 * const purchaseData = {
 *   serverId: "weather-api-v1",
 *   mcpServerUrl: "https://api.weather.com/mcp",
 *   itemPrice: "5.00",
 *   serverWalletAddress: "0x742d35Cc6634C0532925a3b8d2114bb3e9e4e7d",
 *   paymentMethod: "USDC_BASE_MAINNET",
 *   itemId: "premium-weather-access",
 *   params: { websiteUrl: "https://myapp.com" }
 * }
 * ```
 */
export const PurchaseAccessSchema = ServerIdentificationSchema.extend({
  itemPrice: z
    .string()
    .describe(
      'The price in USDC with decimal precision (e.g., "5.00", "0.50")'
    ),
  serverWalletAddress: z
    .string()
    .describe(
      "The server owner's blockchain wallet address for receiving payment"
    ),
  paymentMethod: z
    .enum(['USDC_BASE_SEPOLIA', 'USDC_BASE_MAINNET'])
    .describe(
      'Payment method: use USDC_BASE_SEPOLIA for testing, USDC_BASE_MAINNET for production'
    ),
  itemId: z
    .string()
    .describe(
      'Unique identifier for the specific item, tool, or service being purchased'
    ),
  params: z
    .record(z.any())
    .optional()
    .describe(
      'Additional parameters required by the server (e.g., websiteUrl, userId, configuration options)'
    )
});

/**
 * Schema for executing specific tools on an MCP server.
 * Used after purchasing access or for free tools that don't require payment.
 *
 * @example
 * ```typescript
 * const executeData = {
 *   serverId: "weather-api-v1",
 *   mcpServerUrl: "https://api.weather.com/mcp",
 *   toolName: "get-weather-forecast",
 *   args: {
 *     location: "San Francisco, CA",
 *     days: 7,
 *     units: "metric"
 *   }
 * }
 * ```
 */
export const ExecuteToolSchema = ServerIdentificationSchema.extend({
  toolName: z
    .string()
    .describe('The exact name of the tool to execute on the MCP server'),
  args: z
    .record(z.any())
    .describe('Key-value pairs of arguments required by the specific tool')
});

/**
 * Schema for listing all available tools on an MCP server.
 * Inherits server identification fields without additional parameters.
 * Use this to discover what tools are available before executing them.
 */
export const ListToolsSchema = ServerIdentificationSchema;
