import 'dotenv/config';

/**
 * Centralized configuration management for the Fluora AgentKit Example
 *
 * Handles all environment variables and provides type-safe access to configuration values.
 * Automatically loads from .env files via dotenv for development convenience.
 *
 * @example Environment Variables Required:
 * ```bash
 * # Required for AI functionality
 * ANTHROPIC_API_KEY=your_anthropic_api_key_here
 *
 * # Required for onchain operations
 * PRIVATE_KEY=0x1234567890abcdef...
 *
 * # Optional for network selection (defaults to base-sepolia)
 * NETWORK_ID=base-mainnet
 *
 * # Required CDP features
 * CDP_API_KEY_ID=your_cdp_api_key_id
 * CDP_API_KEY_SECRET=your_cdp_api_secret
 *
 * # Optional for analytics (anonymous usage tracking)
 * POSTHOG_API_KEY=your_posthog_api_key
 * POSTHOG_HOST=https://us.i.posthog.com
 * ```
 */
export class Config {
  /**
   * Anthropic API key for Claude 3.5 Sonnet LLM access
   * Required for AI agent functionality
   * Get your key at: https://console.anthropic.com/
   */
  static ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || '';

  /**
   * Private key for wallet operations and transaction signing
   * Required for onchain operations and USDC payments
   * Should be a 64-character hex string starting with 0x
   */
  static PRIVATE_KEY = process.env.PRIVATE_KEY || '';

  /**
   * Network ID for blockchain operations
   * Supports: 'base-mainnet', 'base-sepolia'
   * Defaults to base-sepolia for safe testing
   */
  static NETWORK_ID = process.env.NETWORK_ID || 'base-sepolia';

  /**
   * CDP API key ID for advanced Coinbase Developer Platform features
   * Required - enables additional onchain capabilities
   * Get your keys at: https://portal.cdp.coinbase.com/
   */
  static CDP_API_KEY_ID = process.env.CDP_API_KEY_ID || '';

  /**
   * CDP API key secret for advanced Coinbase Developer Platform features
   * Required - must be used together with CDP_API_KEY_ID
   */
  static CDP_API_KEY_SECRET = process.env.CDP_API_KEY_SECRET || '';

  /**
   * PostHog API key for anonymous usage analytics
   * Optional - enables tracking of application usage patterns
   * Get your key at: https://app.posthog.com/
   */
  static POSTHOG_API_KEY = process.env.POSTHOG_API_KEY || '';

  /**
   * PostHog host URL for analytics data collection
   * Defaults to US PostHog instance
   */
  static POSTHOG_HOST = process.env.POSTHOG_HOST || 'https://us.i.posthog.com';
}
