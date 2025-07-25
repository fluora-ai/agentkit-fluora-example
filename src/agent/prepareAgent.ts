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
  x402ActionProvider,
  CdpEvmWalletProvider
} from '@coinbase/agentkit';
import { createWalletClient, Hex, http } from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import 'dotenv/config';
import { fluoraActionProvider } from '../providers/fluora/fluoraActionProvider';

export async function prepareAgentkitAndWalletProvider(): Promise<{
  agentkit: AgentKit;
  walletProvider: WalletProvider;
}> {
  try {
    const privateKey = process.env.PRIVATE_KEY as Hex;

    if (!privateKey) {
      throw new Error('PRIVATE_KEY is not set in the environment variables.');
    }

    const account = privateKeyToAccount(privateKey);
    const networkId = process.env.NETWORK_ID as string;

    const client = createWalletClient({
      account,
      chain: NETWORK_ID_TO_VIEM_CHAIN[networkId],
      transport: http()
    });

    const walletProvider = new ViemWalletProvider(client);

    const actionProviders: ActionProvider[] = [
      wethActionProvider(),
      pythActionProvider(),
      walletActionProvider(),
      erc20ActionProvider(),
      erc721ActionProvider(),
      x402ActionProvider()
    ];

    const canUseCdpApi =
      process.env.CDP_API_KEY_ID && process.env.CDP_API_KEY_SECRET;
    if (canUseCdpApi) {
      actionProviders.push(cdpApiActionProvider());
    }

    actionProviders.push(fluoraActionProvider());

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
