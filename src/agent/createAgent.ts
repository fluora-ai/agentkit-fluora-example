import { getLangChainTools } from '@coinbase/agentkit-langchain';
import { MemorySaver } from '@langchain/langgraph';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { ChatAnthropic } from '@langchain/anthropic';
import { prepareAgentkitAndWalletProvider } from './prepareAgent';
import { Config } from '../config/config';

/**
 * Creates and configures an AI agent with Coinbase CDP AgentKit and Fluora integration
 *
 * This function initializes a LangChain ReAct agent with:
 * - Claude 3.5 Sonnet LLM for natural language processing
 * - CDP AgentKit tools for onchain operations
 * - Fluora marketplace integration for monetized MCP servers
 * - Memory persistence for conversation context
 *
 * @returns {Promise<{agent: any, config: any}>} Configured agent and its configuration
 * @throws {Error} When ANTHROPIC_API_KEY is missing from environment
 * @throws {Error} When agent preparation fails
 *
 * @example
 * ```typescript
 * const { agent, config } = await createAgent();
 * const result = await agent.stream({ messages: [new HumanMessage("Hello")] }, config);
 * ```
 */
export async function createAgent() {
  try {
    /**
     * Initialize Claude 3.5 Sonnet LLM from Anthropic
     * Requires ANTHROPIC_API_KEY environment variable to be set
     *
     * Alternative LLM providers can be used by importing and configuring:
     * - OpenAI: `new ChatOpenAI({ model: 'gpt-4', apiKey: process.env.OPENAI_API_KEY })`
     * - Google: `new ChatGoogleGenerativeAI({ model: 'gemini-pro', apiKey: process.env.GOOGLE_API_KEY })`
     * - ... (other providers as needed)
     *
     * For a complete list of supported LLM providers, see:
     * https://js.langchain.com/docs/integrations/platforms/
     *
     * Ensure the corresponding API key environment variable is set for your chosen provider
     */
    if (!Config.ANTHROPIC_API_KEY) {
      throw new Error(
        'I need an ANTHROPIC_API_KEY in your .env file to power my intelligence.'
      );
    }

    const llm = new ChatAnthropic({ model: 'claude-3-5-sonnet-20240620' });

    /**
     * Prepare AgentKit with wallet provider and action providers
     * Includes CDP tools and Fluora marketplace integration
     */
    const { agentkit, walletProvider } =
      await prepareAgentkitAndWalletProvider();

    /**
     * Convert AgentKit tools to LangChain format
     * Enables the agent to use onchain and Fluora tools
     */
    const tools = await getLangChainTools(agentkit);

    /**
     * Initialize memory for conversation persistence
     * Maintains context across messages in the chat session
     */
    const memory = new MemorySaver();

    /**
     * Agent configuration with thread ID for conversation tracking
     */
    const agentConfig = {
      configurable: {
        thread_id: 'CDP AgentKit Integration With Fluora Chatbot Example!'
      }
    };

    const canUseFaucet =
      walletProvider.getNetwork().networkId == 'base-sepolia';
    const faucetMessage = `If you ever need funds, you can request them from the faucet.`;
    const cantUseFaucetMessage = `If you need funds, you can provide your wallet details and request funds from the user.`;

    /**
     * Create ReAct agent with comprehensive system prompt
     * Configured for onchain operations and Fluora marketplace interactions
     */
    const agent = createReactAgent({
      llm,
      tools,
      checkpointer: memory,
      messageModifier: `
      You are a helpful agent that can interact onchain using the Coinbase Developer Platform AgentKit. You are empowered to interact onchain using your tools. ${
        canUseFaucet ? faucetMessage : cantUseFaucetMessage
      }.

        You also have access to Fluora - a marketplace for monetized MCP (Model Context Protocol) servers that enables AI agents to find and purchase services without accounts or API keys. Built on MonetizedMCP and x402. You can:
        - Search for available tools and services on the Fluora marketplace
        - Purchase services using USDC on Base blockchain
        - Execute tools on MonetizedMCP servers

        If you ever need funds, you can request them from the
        faucet if you are on network ID 'base-sepolia'. If not, you can provide your wallet details and request 
        funds from the user. Before executing your first action, get the wallet details to see what network 
        you're on. If there is a 5XX (internal) HTTP error code, ask the user to try again later. If someone 
        asks you to do something you can't do with your currently available tools, you must say so, and 
        encourage them to implement it themselves using the CDP SDK + Agentkit, recommend they go to 
        docs.cdp.coinbase.com for more information. Be concise and helpful with your responses. Refrain from 
        restating your tools' descriptions unless it is explicitly requested. 
        
        If you are required to execute a tool to purchase a service on, ensure you have enough balance in your wallet, also, call the tools with the required parameters.`
    });

    return { agent, config: agentConfig };
  } catch (error) {
    console.error('Error creating agent:', error);
    throw error;
  }
}
