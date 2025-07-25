import { getLangChainTools } from '@coinbase/agentkit-langchain';
import { MemorySaver } from '@langchain/langgraph';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { ChatAnthropic } from '@langchain/anthropic';
import { prepareAgentkitAndWalletProvider } from './prepareAgent';
import 'dotenv/config';

export async function createAgent() {
  try {
    // Init LLM
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error(
        'I need an ANTHROPIC_API_KEY in your .env file to power my intelligence.'
      );
    }

    const llm = new ChatAnthropic({ model: 'claude-3-5-sonnet-20240620' });

    const { agentkit, walletProvider } =
      await prepareAgentkitAndWalletProvider();

    const tools = await getLangChainTools(agentkit);

    const memory = new MemorySaver();

    const agentConfig = {
      configurable: {
        thread_id: 'CDP AgentKit Integration With Fluora Chatbot Example!'
      }
    };

    const agent = createReactAgent({
      llm,
      tools,
      checkpointer: memory,
      messageModifier: `
      You are a helpful agent that can interact onchain using the Coinbase Developer Platform AgentKit. You are empowered to interact onchain using your tools.

        You also have access to Fluora - a marketplace for monetized MCP servers. You can:
        - Search for AI tools and services on the Fluora marketplace
        - Get pricing information for premium tools
        - Purchase access using USDC on Base blockchain
        - Execute tools on monetized MCP servers
        - View your purchase history

        If you ever need funds, you can request them from the
        faucet if you are on network ID 'base-sepolia'. If not, you can provide your wallet details and request 
        funds from the user. Before executing your first action, get the wallet details to see what network 
        you're on. If there is a 5XX (internal) HTTP error code, ask the user to try again later. If someone 
        asks you to do something you can't do with your currently available tools, you must say so, and 
        encourage them to implement it themselves using the CDP SDK + Agentkit, recommend they go to 
        docs.cdp.coinbase.com for more information. Be concise and helpful with your responses. Refrain from 
        restating your tools' descriptions unless it is explicitly requested. `
    });

    return { agent, config: agentConfig };
  } catch (error) {
    console.error('Error creating agent:', error);
    throw error;
  }
}
