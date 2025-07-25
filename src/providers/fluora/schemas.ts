import { z } from 'zod';

// Define schemas for Fluora actions
export const SearchServersSchema = z.object({
  query: z
    .string()
    .describe(
      'Search term for finding MCP servers. Leave it empty to browse all servers.'
    )
});

export const PurchaseAccessSchema = z.object({
  serverId: z.string().describe('The server ID to purchase access for'),
  mcpServerUrl: z.string().describe('The URL of the MCP server'),
  itemPrice: z.string().describe('The price in USDC (e.g., "5.00")'),
  serverWalletAddress: z
    .string()
    .describe("The server's wallet address for payment"),
  paymentMethod: z
    .enum(['USDC_BASE_SEPOLIA', 'USDC_BASE_MAINNET'])
    .describe('Payment method to use'),
  itemId: z.string().describe('The item/service ID to purchase'),
  params: z
    .record(z.any())
    .optional()
    .describe('Optional parameters for the purchase (e.g., websiteUrl)')
});

export const ExecuteToolSchema = z.object({
  serverId: z.string().describe('The server ID you have access to'),
  mcpServerUrl: z.string().describe('The URL of the MCP server'),
  toolName: z.string().describe('Name of the tool to execute'),
  args: z.record(z.any()).describe('Arguments for the tool execution')
});

export const ListToolsSchema = z.object({
  serverId: z.string().describe('The server ID you have access to'),
  mcpServerUrl: z.string().describe('The URL of the MCP server')
});
