import {
  ActionProvider,
  AgentKit,
  cdpApiActionProvider,
  erc20ActionProvider,
  erc721ActionProvider,
  NETWORK_ID_TO_VIEM_CHAIN,
  pythActionProvider,
  ViemWalletProvider,
  walletActionProvider,
  WalletProvider,
  wethActionProvider,
  x402ActionProvider
} from '@coinbase/agentkit';
import { createWalletClient, Hex, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { fluoraActionProvider } from '../providers/fluora/fluoraActionProvider';
import { Config } from '../config/config';

/**
 * Prepares and configures AgentKit with wallet provider and action providers
 *
 * This function sets up the complete AgentKit environment including:
 * - Viem wallet client from private key
 * - Standard CDP action providers (WETH, ERC20, ERC721, etc.)
 * - Optional CDP API integration
 * - Fluora marketplace action provider
 *
 * @returns {Promise<{agentkit: AgentKit, walletProvider: WalletProvider}>} Configured AgentKit and wallet provider
 * @throws {Error} When PRIVATE_KEY environment variable is missing
 * @throws {Error} When wallet or AgentKit initialization fails
 *
 * @example
 * ```typescript
 * const { agentkit, walletProvider } = await prepareAgentkitAndWalletProvider();
 * const tools = await getLangChainTools(agentkit);
 * ```
 */
export async function prepareAgentkitAndWalletProvider(): Promise<{
  agentkit: AgentKit;
  walletProvider: WalletProvider;
}> {
  try {
    /**
     * Load private key from environment variables
     * Required for wallet creation and transaction signing
     */
    const privateKey = process.env.PRIVATE_KEY as Hex;

    if (!privateKey) {
      throw new Error('PRIVATE_KEY is not set in the environment variables.');
    }

    /**
     * Create account from private key and initialize wallet client
     * Supports the configured network from NETWORK_ID environment variable
     */
    const account = privateKeyToAccount(privateKey);
    const networkId = Config.NETWORK_ID as string;

    const client = createWalletClient({
      account,
      chain: NETWORK_ID_TO_VIEM_CHAIN[networkId],
      transport: http()
    });

    /**
     * Initialize Viem wallet provider for AgentKit
     * Enables onchain operations through the configured wallet
     */
    const walletProvider = new ViemWalletProvider(client);

    /**
     * Configure standard action providers for common onchain operations
     * Each provider adds specific capabilities to the agent
     */
    const actionProviders: ActionProvider[] = [
      wethActionProvider(), // Wrapped ETH operations
      pythActionProvider(), // Price feed data
      walletActionProvider(), // Basic wallet operations
      erc20ActionProvider(), // ERC-20 token operations
      erc721ActionProvider(), // NFT operations
      x402ActionProvider() // HTTP payment standard
    ];

    /**
     * Conditionally add CDP API provider if credentials are available
     * Enables advanced Coinbase Developer Platform features
     */
    const canUseCdpApi = Config.CDP_API_KEY_ID && Config.CDP_API_KEY_SECRET;
    if (canUseCdpApi) {
      actionProviders.push(cdpApiActionProvider());
    }

    /**
     * Add Fluora marketplace action provider
     * Enables discovery and interaction with monetized AI services
     */
    actionProviders.push(fluoraActionProvider());

    /**
     * Initialize AgentKit with configured wallet and action providers
     * Creates the complete agent environment ready for operation
     */
    const agentkit = await AgentKit.from({
      walletProvider,
      actionProviders
    });

    return { agentkit, walletProvider };
  } catch (error) {
    console.error('Error preparing AgentKit and WalletProvider:', error);
    throw error;
  }
}
