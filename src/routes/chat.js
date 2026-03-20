const express = require('express');
const router = express.Router();
const claudeService = require('../services/claude');
const { requireAuth } = require('../middleware/auth');

// Standard chat endpoint
router.post('/', requireAuth, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const result = await claudeService.chat(req.session.id, message.trim());
    res.json(result);
  } catch (error) {
    console.error('Chat error:', error.message);
    if (error.status === 401) {
      return res.status(401).json({ error: 'Invalid API key. Check your ANTHROPIC_API_KEY.' });
    }
    if (error.status === 429) {
      return res.status(429).json({ error: 'Rate limited by Claude API. Please wait a moment.' });
    }
    res.status(500).json({ error: 'Failed to get response from AI.' });
  }
});

// Streaming chat endpoint
router.post('/stream', requireAuth, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required' });
    }

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });

    const usage = await claudeService.streamChat(req.session.id, message.trim(), (chunk) => {
      res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunk })}\n\n`);
    });

    res.write(`data: ${JSON.stringify({ type: 'done', usage })}\n\n`);
    res.end();
  } catch (error) {
    console.error('Stream error:', error.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Streaming failed.' });
    } else {
      res.write(`data: ${JSON.stringify({ type: 'error', error: error.message })}\n\n`);
      res.end();
    }
  }
});

// Clear conversation
router.post('/clear', requireAuth, (req, res) => {
  claudeService.clearConversation(req.session.id);
  res.json({ message: 'Conversation cleared.' });
});

module.exports = router;
