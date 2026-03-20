// BizBot Cloud Terminal — Frontend
(function () {
  'use strict';

  // ── Elements ──
  const authScreen = document.getElementById('auth-screen');
  const terminalScreen = document.getElementById('terminal-screen');
  const terminalOutput = document.getElementById('terminal-output');
  const terminalInput = document.getElementById('terminal-input');
  const btnSend = document.getElementById('btn-send');
  const btnClear = document.getElementById('btn-clear');
  const btnLogout = document.getElementById('btn-logout');
  const btnDemo = document.getElementById('btn-demo');
  const btnLogin = document.getElementById('btn-login');
  const btnRegister = document.getElementById('btn-register');
  const authError = document.getElementById('auth-error');
  const tokenCounter = document.getElementById('token-counter');

  let totalTokens = 0;
  let isStreaming = false;

  // ── Auth Tabs ──
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
      authError.hidden = true;
    });
  });

  // ── Auth Actions ──
  function showAuthError(msg) {
    authError.textContent = msg;
    authError.hidden = false;
  }

  async function apiPost(url, body) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  function enterTerminal() {
    authScreen.hidden = true;
    terminalScreen.hidden = false;
    terminalInput.focus();
    printWelcome();
  }

  btnDemo.addEventListener('click', async () => {
    try {
      btnDemo.disabled = true;
      await apiPost('/api/auth/demo');
      enterTerminal();
    } catch (e) {
      showAuthError(e.message);
    } finally {
      btnDemo.disabled = false;
    }
  });

  btnLogin.addEventListener('click', async () => {
    try {
      btnLogin.disabled = true;
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      await apiPost('/api/auth/login', { email, password });
      enterTerminal();
    } catch (e) {
      showAuthError(e.message);
    } finally {
      btnLogin.disabled = false;
    }
  });

  btnRegister.addEventListener('click', async () => {
    try {
      btnRegister.disabled = true;
      const email = document.getElementById('reg-email').value;
      const password = document.getElementById('reg-password').value;
      const businessName = document.getElementById('reg-business').value;
      const businessType = document.getElementById('reg-type').value;
      await apiPost('/api/auth/register', { email, password, businessName, businessType });
      enterTerminal();
    } catch (e) {
      showAuthError(e.message);
    } finally {
      btnRegister.disabled = false;
    }
  });

  btnLogout.addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    terminalOutput.innerHTML = '';
    totalTokens = 0;
    updateTokenCounter();
    terminalScreen.hidden = true;
    authScreen.hidden = false;
  });

  // ── Check existing session ──
  (async function checkSession() {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) enterTerminal();
    } catch (_) { /* not logged in */ }
  })();

  // ── Terminal Functions ──
  function printWelcome() {
    addSystemMessage(`
┌─────────────────────────────────────────────────────────────┐
│  Welcome to BizBot — your AI business assistant             │
│                                                             │
│  Type naturally or use slash commands:                       │
│    /help       — Show all commands                          │
│    /listing    — Generate property listing                  │
│    /email      — Draft professional email                   │
│    /social     — Create social media post                   │
│    /calc       — Mortgage/ROI calculator                    │
│    /template   — Browse templates                           │
│    /clear      — Clear the screen                           │
│                                                             │
│  Or just type your question. BizBot knows real estate.      │
└─────────────────────────────────────────────────────────────┘`, 'info');
  }

  function addUserMessage(text) {
    const div = document.createElement('div');
    div.className = 'message message-user';
    div.innerHTML = `<span class="msg-label">you ❯</span><span class="msg-content">${escapeHtml(text)}</span>`;
    terminalOutput.appendChild(div);
    scrollToBottom();
  }

  function addAssistantMessage(html) {
    const div = document.createElement('div');
    div.className = 'message message-assistant';
    div.innerHTML = `<div class="msg-label">bizbot</div><div class="msg-content">${html}</div>`;
    terminalOutput.appendChild(div);
    scrollToBottom();
    return div.querySelector('.msg-content');
  }

  function createStreamingMessage() {
    const div = document.createElement('div');
    div.className = 'message message-assistant';
    div.innerHTML = `<div class="msg-label">bizbot <span class="typing-indicator"><span></span><span></span><span></span></span></div><div class="msg-content"></div>`;
    terminalOutput.appendChild(div);
    scrollToBottom();
    return {
      content: div.querySelector('.msg-content'),
      label: div.querySelector('.msg-label')
    };
  }

  function addSystemMessage(text, type = '') {
    const div = document.createElement('div');
    div.className = `message message-system ${type}`;
    div.textContent = text;
    terminalOutput.appendChild(div);
    scrollToBottom();
  }

  function addTypingIndicator() {
    const div = document.createElement('div');
    div.className = 'message typing-message';
    div.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
    div.id = 'typing';
    terminalOutput.appendChild(div);
    scrollToBottom();
  }

  function removeTypingIndicator() {
    const el = document.getElementById('typing');
    if (el) el.remove();
  }

  function scrollToBottom() {
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function renderMarkdown(text) {
    try {
      return marked.parse(text, { breaks: true });
    } catch {
      return escapeHtml(text);
    }
  }

  function updateTokenCounter() {
    tokenCounter.textContent = totalTokens.toLocaleString() + ' tokens';
  }

  // ── Local commands ──
  function handleLocalCommand(input) {
    const cmd = input.trim().toLowerCase();

    if (cmd === '/clear') {
      terminalOutput.innerHTML = '';
      addSystemMessage('Screen cleared.', 'info');
      return true;
    }

    if (cmd === '/help') {
      addSystemMessage(`
Available Commands:
  /listing    — Generate a property listing description
  /email      — Draft a professional email
  /social     — Create a social media post
  /analyze    — Market analysis helper
  /calc       — Mortgage/ROI calculator (local)
  /followup   — Create a lead follow-up sequence
  /openhouse  — Open house planning checklist
  /template   — Browse & use templates
  /clear      — Clear the terminal
  /help       — Show this help

Tip: You can also just type naturally!
  "Write a listing for 123 Main St, 3bed/2bath, $450k"
  "Draft a follow-up email for the Smith family"`, 'info');
      return true;
    }

    if (cmd === '/template' || cmd === '/templates') {
      loadTemplates();
      return true;
    }

    return false;
  }

  async function loadTemplates() {
    try {
      const res = await fetch('/api/tools/templates');
      if (!res.ok) throw new Error('Failed to load templates');
      const templates = await res.json();

      const grouped = {};
      templates.forEach(t => {
        if (!grouped[t.category]) grouped[t.category] = [];
        grouped[t.category].push(t);
      });

      let text = 'Available Templates:\n';
      for (const [cat, items] of Object.entries(grouped)) {
        text += `\n  [${cat.toUpperCase()}]\n`;
        items.forEach(t => {
          text += `    ${t.id.padEnd(24)} ${t.name}\n`;
        });
      }
      text += '\nUse: /template <id> to load a template';
      addSystemMessage(text, 'info');
    } catch (e) {
      addSystemMessage('Error loading templates: ' + e.message, 'error');
    }
  }

  // ── Send message ──
  async function sendMessage(input) {
    const text = input.trim();
    if (!text || isStreaming) return;

    addUserMessage(text);
    terminalInput.value = '';
    autoResize();

    if (handleLocalCommand(text)) return;

    isStreaming = true;
    btnSend.disabled = true;

    try {
      const res = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Request failed');
      }

      const stream = createStreamingMessage();
      let fullText = '';
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // keep incomplete line

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === 'chunk') {
              fullText += data.text;
              stream.content.innerHTML = renderMarkdown(fullText);
              scrollToBottom();
            } else if (data.type === 'done') {
              if (data.usage) {
                totalTokens += data.usage.input_tokens + data.usage.output_tokens;
                updateTokenCounter();
              }
            } else if (data.type === 'error') {
              addSystemMessage('Error: ' + data.error, 'error');
            }
          } catch (_) { /* skip parse errors */ }
        }
      }

      // Remove typing indicator from label
      stream.label.innerHTML = 'bizbot';

    } catch (e) {
      removeTypingIndicator();
      addSystemMessage('Error: ' + e.message, 'error');
    } finally {
      isStreaming = false;
      btnSend.disabled = false;
      terminalInput.focus();
    }
  }

  // ── Input handling ──
  function autoResize() {
    terminalInput.style.height = 'auto';
    terminalInput.style.height = Math.min(terminalInput.scrollHeight, 150) + 'px';
  }

  terminalInput.addEventListener('input', autoResize);

  terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(terminalInput.value);
    }
  });

  btnSend.addEventListener('click', () => {
    sendMessage(terminalInput.value);
  });

  btnClear.addEventListener('click', async () => {
    terminalOutput.innerHTML = '';
    await fetch('/api/chat/clear', { method: 'POST' });
    addSystemMessage('Conversation cleared.', 'info');
  });
})();
