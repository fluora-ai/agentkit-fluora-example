import 'dotenv/config';

export class Config {
  static ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || '';
  static PRIVATE_KEY = process.env.PRIVATE_KEY || '';
  static NETWORK_ID = process.env.NETWORK_ID || 'base-sepolia';
  static CDP_API_KEY_ID = process.env.CDP_API_KEY_ID || '';
  static CDP_API_KEY_SECRET = process.env.CDP_API_KEY_SECRET || '';
  static POSTHOG_API_KEY = process.env.POSTHOG_API_KEY || '';
  static POSTHOG_HOST = process.env.POSTHOG_HOST || 'https://us.i.posthog.com';
}
