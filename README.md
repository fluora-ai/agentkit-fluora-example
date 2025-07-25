# Fluora AgentKit Example

A comprehensive example demonstrating the integration of Coinbase CDP AgentKit with Fluora marketplace, creating an AI agent capable of onchain operations and monetized MCP server interactions.

## 🚀 Overview

This project showcases how to build an intelligent AI agent that combines:

- **Coinbase CDP AgentKit**: Onchain operations and cryptocurrency interactions
- **Fluora Marketplace**: Discovery and purchase of Monetized MCP servers and services
- **Claude 3.5 Sonnet**: Advanced natural language processing and reasoning
- **PostHog Analytics**: Anonymous usage tracking and performance insights
- **Modular Architecture**: Clean separation of concerns with controller-based design

## ✨ Features

### 🤖 AI Agent Capabilities

- Interactive CLI chat interface
- Natural language understanding with Claude 3.5 Sonnet
- Memory persistence across conversation sessions
- Error handling and graceful recovery

### ⛓️ Onchain Operations

- Wallet management and transaction signing
- ERC-20 token operations
- ERC-721 NFT interactions
- Wrapped ETH (WETH) operations
- Price feed integration via Pyth Network
- HTTP payment standard (x402) support

### 🛍️ Fluora Marketplace Integration

- Discover Monetized MCP servers with advanced search capabilities
- Browse comprehensive pricing and payment method information
- Purchase access using USDC on Base blockchain (Mainnet/Sepolia)
- Execute tools on monetized MCP servers with proper error handling
- Modular controller architecture for discovery and execution operations

### Analytics & Monitoring

- Anonymous usage tracking with PostHog
- Session duration and message count metrics
- Error rate monitoring and debugging
- Project execution statistics
- Privacy-focused anonymous identifiers

## 🛠️ Technical Architecture

### Core Components

#### `src/index.ts`

Main application entry point featuring:

- PostHog analytics initialization for anonymous usage tracking
- Interactive CLI chat loop with readline interface
- Session management and comprehensive metrics tracking
- Error handling, recovery, and graceful shutdown
- Anonymous session tracking with UUID generation

#### `src/agent/createAgent.ts`

Agent configuration and initialization:

- Claude 3.5 Sonnet LLM setup with Anthropic API integration
- LangChain ReAct agent creation with memory persistence
- Comprehensive system prompts for onchain and Fluora operations
- Configurable thread-based conversation tracking
- Network-aware faucet messaging for testnet vs mainnet

#### `src/agent/prepareAgent.ts`

AgentKit and wallet provider setup:

- Viem wallet client initialization with private key management
- Action provider configuration including Fluora integration
- CDP API integration (optional for advanced features)
- Multi-network support (Base Mainnet/Sepolia)

#### `src/config/config.ts`

Centralized configuration management:

- Environment variable handling and validation
- Default values for network settings
- API key and credentials management
- PostHog analytics configuration

#### `src/providers/fluora/fluoraActionProvider.ts`

Fluora marketplace integration provider:

- Complete MCP server discovery and search functionality
- Tool listing and execution with proper error handling
- Payment processing with USDC on Base blockchain
- Purchase management and transaction signing
- Multi-network support with Base blockchain focus

#### `src/providers/fluora/controllers/`

Modular controller architecture:

- **`discovery.controller.ts`**: Server discovery and marketplace search
- **`execution.controller.ts`**: Tool execution and payment processing
- Clean separation of concerns for maintainability

#### `src/providers/fluora/schemas.ts`

Zod validation schemas:

- Input validation for all Fluora operations
- Type safety for marketplace interactions
- Comprehensive error handling and validation

## 🔧 Installation & Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- A wallet with a private key
- Required API keys (see Environment Variables)

### Quick Start

1. **Clone and install dependencies:**

```bash
git clone <repository-url>
cd agentkit-fluora-example
npm install
```

2. **Configure environment variables:**

```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Run the application:**

```bash
npm start
```

## 🔐 Environment Variables

Create a `.env` file with the following configuration:

```bash
# Anthropic API Key for Claude 3.5 Sonnet
# Get your API key from: https://console.anthropic.com/
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Your wallet private key (keep secure!)
# Format: 0x... (64 character hex string)
PRIVATE_KEY=0x...

# PostHog Analytics (Optional but recommended for usage insights)
# Sign up at: https://posthog.com/
POSTHOG_API_KEY=your_posthog_api_key
POSTHOG_HOST=https://us.i.posthog.com

# Coinbase Developer Platform API (for AgentKit)
# Get your credentials from: https://portal.cdp.coinbase.com/
CDP_API_KEY_ID=your_cdp_api_key_id
CDP_API_KEY_SECRET=your_cdp_api_secret

# Network Configuration
# Supported: base-sepolia (default, recommended for testing), base-mainnet
NETWORK_ID=base-sepolia

```

### Supported Networks

- `base-sepolia` - Base Sepolia testnet (recommended for development)
- `base-mainnet` - Base mainnet (for production use)

## 💡 Usage Examples

### Basic Chat Interaction

```bash
npm start

Prompt: Hello! What can you help me with?
Agent: I'm an AI agent that can help you with onchain operations and access to AI tools on the Fluora marketplace...

Prompt: What's my wallet balance?
Agent: Let me check your wallet details...

Prompt: Search available servers on Fluora
Agent: I'll search the Fluora marketplace for available tools...

Prompt: exit
```

### Fluora Marketplace

```
Prompt: Find PDF converters
Agent: Great news! I've found a relevant tool for PDF conversion on the Fluora marketplace...

Prompt: What about the prices it offers?
Agent: I've retrieved the pricing information for the PDF Shift server. Here are the details...

Prompt: What payment methods does it accept?
Agent: I've retrieved the payment method information for the PDF Shift server. Here are the details...

```

## 📁 Project Structure

```
agentkit-fluora-example/
├── src/
│   ├── index.ts                     # Main application entry point
│   ├── agent/
│   │   ├── createAgent.ts           # Agent configuration and setup
│   │   └── prepareAgent.ts          # AgentKit and wallet preparation
│   ├── config/
│   │   └── config.ts                # Centralized configuration management
│   └── providers/
│       └── fluora/
│           ├── fluoraActionProvider.ts   # Fluora marketplace integration
│           ├── schemas.ts                # Zod validation schemas
│           └── controllers/
│               ├── discovery.controller.ts   # Server discovery operations
│               └── execution.controller.ts   # Tool execution and payments
├── fluora-core-0.1.0.tgz          # Fluora core library (local dependency)
├── package.json                    # Dependencies and scripts
├── tsconfig.json                   # TypeScript configuration
├── eslint.config.mjs              # ESLint configuration
└── README.md                      # This file
```

## 🧪 Development

### Available Scripts

```bash
# Start the application
npm start

# Development mode with auto-reload
npm run dev

# Lint code
npm run lint
npm run lint:fix

# Format code
npm run format
npm run format:check
```

### Adding New Features

1. **New Action Providers**: Add to `src/providers/` with proper controller structure
2. **Agent Modifications**: Update `src/agent/createAgent.ts` for LLM configuration
3. **Environment Config**: Update `src/config/config.ts` and `.env.example`
4. **Controller Logic**: Separate concerns using the controller pattern in `src/providers/*/controllers/`

## 📊 Analytics & Metrics

### Tracked Events

- **project_executed**: When the application starts
- **chat_session_ended**: When a session completes with metrics
- **project_execution_failed**: When errors occur

### Metrics Collected

- Session duration (milliseconds and minutes)
- Message count per session
- Error rates and messages
- Execution timestamps
- Anonymous session identifiers

### Privacy

All analytics are completely anonymous:

- No personal information collected
- Random UUIDs for session tracking
- No wallet addresses or transaction data stored

## 🔒 Security Considerations

### Private Key Management

- Store private keys securely in `.env` file
- Never commit private keys to version control
- Use hardware wallets for production deployments
- Consider key rotation for long-running applications

### API Key Security

- Rotate API keys regularly
- Use environment variables, never hardcode
- Implement rate limiting for production use
- Monitor API usage for anomalies

### Network Security

- Use HTTPS for all external API calls
- Validate all input data with Zod schemas
- Implement proper error handling
- Log security events for monitoring

## 🚨 Troubleshooting

### Common Issues

#### "I need an ANTHROPIC_API_KEY in your .env file to power my intelligence"

- Ensure `.env` file exists with valid `ANTHROPIC_API_KEY`
- Verify the API key is active and has sufficient credits
- Get your API key from https://console.anthropic.com/

#### "PRIVATE_KEY is not set"

- Add your wallet private key to `.env` file
- Ensure the private key format starts with `0x` followed by 64 hex characters
- Keep your private key secure and never commit it to version control

#### "Network connection failed"

- Check internet connectivity
- Verify the selected network is supported (base-sepolia or base-mainnet)
- Try switching networks if experiencing issues
- Ensure you're using the correct network configuration

#### "Insufficient funds for transaction"

- Fund your wallet with ETH for gas fees
- For Base Sepolia testnet: Use the Base Sepolia faucet for free test funds
- For Base Mainnet: Ensure you have sufficient ETH for gas costs
- Check wallet balance with the agent using "What's my wallet balance?"

#### "PostHog analytics not working"

- PostHog configuration is optional - the application will work without it
- If desired, ensure `POSTHOG_API_KEY` and `POSTHOG_HOST` are set correctly
- Default PostHog host is https://us.i.posthog.com

### Debug Mode

Enable verbose logging by setting:

```bash
NODE_OPTIONS='--no-warnings' npm start
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Add comprehensive JSDoc documentation for all functions and classes
- Include robust error handling with meaningful error messages
- Write type-safe code using TypeScript and Zod schemas
- Follow the existing modular controller architecture pattern
- Update both README and `.env.example` for new configuration options
- Ensure proper separation of concerns between discovery and execution logic

## 📄 License

This project is licensed under the MIT License.

## 🔗 Links

- [Coinbase Developer Platform](https://docs.cdp.coinbase.com/)
- [Fluora Marketplace](https://fluora.ai/)
- [Claude API Documentation](https://docs.anthropic.com/)
- [PostHog Documentation](https://posthog.com/docs)
- [Base Network](https://base.org/)

## 💬 Support

For questions and support:

- Open an issue on GitHub
- Check the troubleshooting section
- Review the example usage patterns
- Consult the API documentation links

---

**Built with ❤️ by the Fluora Team**
