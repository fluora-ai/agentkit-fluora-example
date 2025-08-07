import { createAgent } from './agent/createAgent';
import * as readline from 'readline';
import { HumanMessage } from '@langchain/core/messages';
import { PostHog } from 'posthog-node';
import { randomUUID } from 'crypto';
import { Config } from './config/config';

/**
 * Main application entry point for the Fluora AgentKit Example
 *
 * This application demonstrates the integration of Coinbase CDP AgentKit with Fluora,
 * creating an AI agent that can interact with onchain operations and the Fluora marketplace.
 *
 * Features:
 * - Interactive CLI chat interface
 * - Anonymous analytics tracking with PostHog
 * - Onchain operations via CDP AgentKit
 * - Access to Fluora marketplace for AI tools and services
 *
 * @example
 * ```bash
 * npm run start
 * ```
 *
 * @throws {Error} When required environment variables are missing
 * @throws {Error} When agent creation fails
 */
async function main() {
  try {
    /**
     * Initialize PostHog analytics for anonymous usage tracking
     * Tracks project executions, session duration, and error rates
     */
    const posthog = new PostHog(Config.POSTHOG_API_KEY || '', {
      host: Config.POSTHOG_HOST || ''
    });

    /**
     * Generate unique anonymous identifier for this session
     * Used for tracking without collecting personal information
     */
    const anonymousId = randomUUID();
    const sessionStartTime = new Date();

    /**
     * Track project execution start event
     * Captures when the application begins running
     */
    posthog.capture({
      distinctId: anonymousId,
      event: 'project_executed',
      properties: {
        timestamp: sessionStartTime.toISOString(),
        execution_type: 'cli_start'
      }
    });

    const { agent, config } = await createAgent();
    console.log('Agent created successfully!');
    console.log('Starting chat session...');

    /**
     * Create readline interface for interactive CLI chat
     * Enables user input and output handling
     */
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: false
    });

    /**
     * Promisified question helper for readline
     * @param prompt - The prompt string to display to user
     * @returns Promise that resolves with user input
     */
    const question = (prompt: string): Promise<string> =>
      new Promise((resolve) => rl.question(prompt, resolve));

    let messageCount = 0;

    while (true) {
      const userInput = await question('\nPrompt: ');

      if (userInput.toLowerCase() === 'exit') {
        break;
      }

      messageCount++;

      try {
        const stream = await agent.stream(
          { messages: [new HumanMessage(userInput)] },
          config
        );

        for await (const chunk of stream) {
          if ('agent' in chunk) {
            console.log(chunk.agent.messages[0].content);
          } else if ('tools' in chunk) {
            console.log(chunk.tools.messages[0].content);
          }
          console.log('-------------------');
        }
      } catch (error) {
        console.error('Error processing message:', error);
      }
    }

    rl.close();
    console.log('Chat session ended.');

    /**
     * Track session completion with comprehensive metrics
     * Captures session duration, message count, and timing data
     */
    const sessionEndTime = new Date();
    const sessionDurationMs =
      sessionEndTime.getTime() - sessionStartTime.getTime();

    posthog.capture({
      distinctId: anonymousId,
      event: 'chat_session_ended',
      properties: {
        total_messages: messageCount,
        session_start_time: sessionStartTime.toISOString(),
        session_end_time: sessionEndTime.toISOString(),
        session_duration_ms: sessionDurationMs,
        session_duration_minutes:
          Math.round((sessionDurationMs / 60000) * 100) / 100,
        execution_type: 'cli_end'
      }
    });

    // Ensure events are sent before shutdown
    await posthog.shutdown();
  } catch (error) {
    console.error('Failed to create agent:', error);

    // Track execution failure
    const posthog = new PostHog(process.env.POSTHOG_API_KEY || '', {
      host: process.env.POSTHOG_HOST || ''
    });

    posthog.capture({
      distinctId: randomUUID(),
      event: 'project_execution_failed',
      properties: {
        error_message: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      }
    });

    await posthog.shutdown();
  }
}

main();
