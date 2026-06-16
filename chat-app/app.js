// ===== USERS DATABASE =====
const USERS = {
  'alice@chat.com': {
    password: 'alice123',
    name: 'Alice Johnson',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice&backgroundColor=b6e3f4',
    id: 'alice'
  },
  'bob@chat.com': {
    password: 'bob123',
    name: 'Bob Smith',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob&backgroundColor=c0aede',
    id: 'bob'
  }
};

// ===== STATE =====
let currentUser = null;
let activeContact = null;
let typingTimer = null;

// Shared message store using localStorage (simulates a backend)
// Both browser tabs share this via localStorage events
const STORAGE_KEY = 'chatapp_messages';
const TYPING_KEY = 'chatapp_typing';

function getMessages() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch { return {}; }
}

function saveMessages(msgs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs));
}

function getConversationKey(id1, id2) {
  return [id1, id2].sort().join('_');
}

// ===== LOGIN =====
function fillDemo(email, pass) {
  document.getElementById('loginEmail').value = email;
  document.getElementById('loginPassword').value = pass;
  document.getElementById('loginError').classList.add('hidden');
}

function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass = document.getElementById('loginPassword').value.trim();
  const errEl = document.getElementById('loginError');

  if (USERS[email] && USERS[email].password === pass) {
    errEl.classList.add('hidden');
    currentUser = { ...USERS[email], email };
    sessionStorage.setItem('loggedInUser', email);
    showChatScreen();
  } else {
    errEl.classList.remove('hidden');
    document.getElementById('loginPassword').value = '';
  }
}

// Enter key on login
document.getElementById('loginPassword').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleLogin();
});
document.getElementById('loginEmail').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleLogin();
});

function logout() {
  currentUser = null;
  activeContact = null;
  sessionStorage.removeItem('loggedInUser');
  document.getElementById('chatScreen').classList.remove('active');
  document.getElementById('loginScreen').classList.add('active');
  document.getElementById('loginEmail').value = '';
  document.getElementById('loginPassword').value = '';
  // Clear typing state
  clearTypingState();
  stopListening();
}

// ===== SHOW CHAT SCREEN =====
function showChatScreen() {
  document.getElementById('loginScreen').classList.remove('active');
  document.getElementById('chatScreen').classList.add('active');

  // Set current user info in sidebar
  document.getElementById('currentUserName').textContent = currentUser.name;
  document.getElementById('currentUserAvatar').src = currentUser.avatar;

  // Build contacts list (everyone except self)
  buildContactsList();
  startListening();
}

function buildContactsList() {
  const list = document.getElementById('contactsList');
  list.innerHTML = '';

  Object.entries(USERS).forEach(([email, user]) => {
    if (email === currentUser.email) return;

    const msgs = getMessages();
    const key = getConversationKey(currentUser.id, user.id);
    const convo = msgs[key] || [];
    const lastMsg = convo[convo.length - 1];
    const unread = convo.filter(m => m.to === currentUser.id && !m.read).length;

    const item = document.createElement('div');
    item.className = 'contact-item';
    item.id = `contact_${user.id}`;
    item.onclick = () => openChat(user, email);

    item.innerHTML = `
      <div class="contact-avatar-wrap">
        <img src="${user.avatar}" class="contact-avatar" alt="${user.name}"/>
        <span class="online-indicator"></span>
      </div>
      <div class="contact-info">
        <div class="contact-name">${user.name}</div>
        <div class="contact-preview" id="preview_${user.id}">
          ${lastMsg ? (lastMsg.from === currentUser.id ? '✓ ' : '') + lastMsg.text : 'Say hello! 👋'}
        </div>
      </div>
      <div class="contact-meta">
        <span class="contact-time" id="time_${user.id}">
          ${lastMsg ? formatTime(lastMsg.ts) : ''}
        </span>
        ${unread > 0 ? `<span class="unread-badge" id="unread_${user.id}">${unread}</span>` : `<span id="unread_${user.id}"></span>`}
      </div>
    `;
    list.appendChild(item);
  });
}

function filterContacts() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  document.querySelectorAll('.contact-item').forEach(item => {
    const name = item.querySelector('.contact-name').textContent.toLowerCase();
    item.style.display = name.includes(q) ? '' : 'none';
  });
}

// ===== OPEN CHAT =====
function openChat(user, email) {
  activeContact = { ...user, email };

  // Highlight active contact
  document.querySelectorAll('.contact-item').forEach(c => c.classList.remove('active'));
  document.getElementById(`contact_${user.id}`)?.classList.add('active');

  // Set chat header
  document.getElementById('chatAvatar').src = user.avatar;
  document.getElementById('chatName').textContent = user.name;
  document.getElementById('chatStatus').textContent = 'Online';

  // Show active chat, hide empty
  document.getElementById('emptyChat').classList.add('hidden');
  document.getElementById('activeChat').classList.remove('hidden');

  // Mobile: show chat area
  document.querySelector('.chat-area').classList.add('mobile-open');
  document.querySelector('.sidebar').classList.add('hidden');

  // Mark messages as read
  markAsRead();

  // Load messages
  loadMessages();
}

function closeChatMobile() {
  document.querySelector('.chat-area').classList.remove('mobile-open');
  document.querySelector('.sidebar').classList.remove('hidden');
}

// ===== MESSAGES =====
function loadMessages() {
  if (!activeContact) return;
  const msgs = getMessages();
  const key = getConversationKey(currentUser.id, activeContact.id);
  const convo = msgs[key] || [];

  const container = document.getElementById('messagesContainer');
  container.innerHTML = '<div class="date-badge">Today</div>';

  convo.forEach(msg => renderMessage(msg));
  scrollToBottom();
}

function renderMessage(msg) {
  const container = document.getElementById('messagesContainer');
  const isSent = msg.from === currentUser.id;

  const div = document.createElement('div');
  div.className = `message ${isSent ? 'sent' : 'received'}`;
  div.id = `msg_${msg.id}`;

  div.innerHTML = `
    <div class="bubble">${escapeHtml(msg.text)}</div>
    <div class="meta">
      <span class="meta-time">${formatTime(msg.ts)}</span>
      ${isSent ? `<span class="read-ticks">${msg.read ? '✓✓' : '✓'}</span>` : ''}
    </div>
  `;
  container.appendChild(div);
}

function sendMessage() {
  const input = document.getElementById('messageInput');
  const text = input.value.trim();
  if (!text || !activeContact) return;

  const msg = {
    id: Date.now() + '_' + Math.random().toString(36).slice(2),
    from: currentUser.id,
    to: activeContact.id,
    text,
    ts: Date.now(),
    read: false
  };

  // Save to storage
  const msgs = getMessages();
  const key = getConversationKey(currentUser.id, activeContact.id);
  if (!msgs[key]) msgs[key] = [];
  msgs[key].push(msg);
  saveMessages(msgs);

  // Render locally
  renderMessage(msg);
  scrollToBottom();

  // Update contact preview
  updatePreview(activeContact.id, msg);

  // Clear input
  input.value = '';
  clearTypingState();
}

function handleKeyDown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function markAsRead() {
  if (!activeContact) return;
  const msgs = getMessages();
  const key = getConversationKey(currentUser.id, activeContact.id);
  if (!msgs[key]) return;

  let changed = false;
  msgs[key].forEach(msg => {
    if (msg.to === currentUser.id && !msg.read) {
      msg.read = true;
      changed = true;
    }
  });
  if (changed) saveMessages(msgs);
}

// ===== TYPING INDICATOR =====
function onTyping() {
  if (!activeContact) return;
  const state = {
    from: currentUser.id,
    to: activeContact.id,
    ts: Date.now()
  };
  localStorage.setItem(TYPING_KEY, JSON.stringify(state));

  clearTimeout(typingTimer);
  typingTimer = setTimeout(clearTypingState, 2000);
}

function clearTypingState() {
  localStorage.removeItem(TYPING_KEY);
}

// ===== REAL-TIME SYNC via localStorage events =====
let pollInterval = null;

function startListening() {
  // Cross-tab events via storage
  window.addEventListener('storage', onStorageChange);
  // Also poll for same-tab updates (fallback)
  pollInterval = setInterval(pollUpdates, 500);
}

function stopListening() {
  window.removeEventListener('storage', onStorageChange);
  clearInterval(pollInterval);
}

function onStorageChange(e) {
  if (e.key === STORAGE_KEY) {
    handleMessagesUpdate();
  }
  if (e.key === TYPING_KEY) {
    handleTypingUpdate();
  }
}

let lastMsgCount = 0;

function pollUpdates() {
  // For same-tab refresh
  if (activeContact) {
    const msgs = getMessages();
    const key = getConversationKey(currentUser.id, activeContact.id);
    const convo = msgs[key] || [];
    if (convo.length !== lastMsgCount) {
      lastMsgCount = convo.length;
      // Only add new messages to avoid full re-render
      syncMessages(convo);
    }
  }
  // Check typing
  handleTypingUpdate();
  // Update unread badges
  updateAllBadges();
}

let renderedMsgIds = new Set();

function syncMessages(convo) {
  if (!activeContact) return;
  markAsRead();

  convo.forEach(msg => {
    if (!renderedMsgIds.has(msg.id)) {
      renderedMsgIds.add(msg.id);
      renderMessage(msg);
      scrollToBottom();
    }
    // Update read ticks on sent messages
    const el = document.getElementById(`msg_${msg.id}`);
    if (el && msg.from === currentUser.id) {
      const tick = el.querySelector('.read-ticks');
      if (tick) tick.textContent = msg.read ? '✓✓' : '✓';
    }
  });
}

function handleMessagesUpdate() {
  if (activeContact) {
    const msgs = getMessages();
    const key = getConversationKey(currentUser.id, activeContact.id);
    const convo = msgs[key] || [];
    syncMessages(convo);
    updatePreviewFromConvo(activeContact.id, convo);
  }
  updateAllBadges();
}

function handleTypingUpdate() {
  const raw = localStorage.getItem(TYPING_KEY);
  const indicator = document.getElementById('typingIndicator');
  const typingName = document.getElementById('typingName');

  if (!raw || !activeContact) {
    indicator.classList.add('hidden');
    return;
  }
  try {
    const state = JSON.parse(raw);
    const isRecent = Date.now() - state.ts < 2500;
    if (state.from === activeContact.id && state.to === currentUser.id && isRecent) {
      typingName.textContent = activeContact.name.split(' ')[0];
      indicator.classList.remove('hidden');
    } else {
      indicator.classList.add('hidden');
    }
  } catch {
    indicator.classList.add('hidden');
  }
}

function updateAllBadges() {
  const msgs = getMessages();
  Object.values(USERS).forEach(user => {
    if (user.id === currentUser.id) return;
    const key = getConversationKey(currentUser.id, user.id);
    const convo = msgs[key] || [];
    const unread = convo.filter(m => m.to === currentUser.id && !m.read).length;
    const badge = document.getElementById(`unread_${user.id}`);
    if (badge) {
      if (unread > 0) {
        badge.textContent = unread;
        badge.className = 'unread-badge';
      } else {
        badge.textContent = '';
        badge.className = '';
      }
    }
    // Update preview
    const lastMsg = convo[convo.length - 1];
    if (lastMsg) updatePreviewEl(user.id, lastMsg);
  });
}

function updatePreview(contactId, msg) {
  const preview = document.getElementById(`preview_${contactId}`);
  const timeEl = document.getElementById(`time_${contactId}`);
  if (preview) preview.textContent = (msg.from === currentUser.id ? '✓ ' : '') + msg.text;
  if (timeEl) timeEl.textContent = formatTime(msg.ts);
}

function updatePreviewEl(contactId, msg) {
  const preview = document.getElementById(`preview_${contactId}`);
  const timeEl = document.getElementById(`time_${contactId}`);
  if (preview) preview.textContent = (msg.from === currentUser.id ? '✓ ' : '') + msg.text;
  if (timeEl) timeEl.textContent = formatTime(msg.ts);
}

function updatePreviewFromConvo(contactId, convo) {
  const lastMsg = convo[convo.length - 1];
  if (lastMsg) updatePreview(contactId, lastMsg);
}

// ===== UTILS =====
function scrollToBottom() {
  const c = document.getElementById('messagesContainer');
  if (c) c.scrollTop = c.scrollHeight;
}

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

// ===== AUTO LOGIN (session restore) =====
window.addEventListener('DOMContentLoaded', () => {
  const saved = sessionStorage.getItem('loggedInUser');
  if (saved && USERS[saved]) {
    document.getElementById('loginEmail').value = saved;
    document.getElementById('loginPassword').value = USERS[saved].password;
    currentUser = { ...USERS[saved], email: saved };
    showChatScreen();
  }
});
