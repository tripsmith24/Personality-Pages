import Anthropic from '@anthropic-ai/sdk';

// Create Anthropic client - will be used in API routes
export function createAnthropicClient() {
  return new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
}

// Model to use for all AI operations
export const CLAUDE_MODEL = 'claude-sonnet-4-20250514';
