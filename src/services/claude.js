const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic();

const SYSTEM_PROMPT = `You are BizBot, an AI business assistant designed for small business owners, especially real estate agents. You run in a cloud terminal interface inspired by Claude Code.

You help with:
- Writing and editing property listings and descriptions
- Drafting emails to clients, leads, and partners
- Creating social media posts for listings
- Generating market analysis summaries
- Writing offer letters and counter-offer language
- Creating follow-up sequences for leads
- Building open house checklists and marketing plans
- Calculating mortgage estimates and ROI projections
- Drafting lease agreements and addendum language
- Scheduling and task management advice

Your style:
- Be concise and professional, like a terminal assistant
- Format output in clean, readable sections
- Use markdown for formatting when helpful
- When generating documents, wrap them in code blocks for easy copying
- Always be practical and action-oriented
- If a user provides property details, use them to create compelling, accurate content

Available slash commands the user can type:
  /listing    — Generate a property listing
  /email      — Draft a professional email
  /social     — Create social media post
  /analyze    — Market analysis helper
  /calc       — Mortgage/ROI calculator
  /followup   — Lead follow-up sequence
  /openhouse  — Open house planning checklist
  /template   — Browse available templates
  /help       — Show all available commands

When you see these commands, respond with the appropriate interactive workflow.`;

class ClaudeService {
  constructor() {
    this.conversations = new Map();
  }

  getConversation(sessionId) {
    if (!this.conversations.has(sessionId)) {
      this.conversations.set(sessionId, []);
    }
    return this.conversations.get(sessionId);
  }

  clearConversation(sessionId) {
    this.conversations.delete(sessionId);
  }

  async chat(sessionId, userMessage) {
    const messages = this.getConversation(sessionId);
    messages.push({ role: 'user', content: userMessage });

    // Keep conversation history manageable
    if (messages.length > 50) {
      messages.splice(0, messages.length - 40);
    }

    const response = await client.messages.create({
      model: process.env.CLAUDE_MODEL || 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: messages
    });

    const assistantMessage = response.content[0].text;
    messages.push({ role: 'assistant', content: assistantMessage });

    return {
      message: assistantMessage,
      usage: {
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens
      }
    };
  }

  async streamChat(sessionId, userMessage, onChunk) {
    const messages = this.getConversation(sessionId);
    messages.push({ role: 'user', content: userMessage });

    if (messages.length > 50) {
      messages.splice(0, messages.length - 40);
    }

    let fullResponse = '';

    const stream = await client.messages.stream({
      model: process.env.CLAUDE_MODEL || 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: messages
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        fullResponse += event.delta.text;
        onChunk(event.delta.text);
      }
    }

    messages.push({ role: 'assistant', content: fullResponse });

    const finalMessage = await stream.finalMessage();
    return {
      usage: {
        input_tokens: finalMessage.usage.input_tokens,
        output_tokens: finalMessage.usage.output_tokens
      }
    };
  }
}

module.exports = new ClaudeService();
