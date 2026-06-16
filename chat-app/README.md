# 💬 ChatApp — WhatsApp Style

## 🚀 Setup (2 minutes)

### Option 1: Direct Open (Easiest)
1. Download and unzip the `chat-app` folder
2. Open `index.html` directly in your browser
3. Open a **second browser window** (or use Chrome + Firefox)
4. Login as different users in each window

---

## 👤 Demo Accounts

| User | Email | Password |
|------|-------|----------|
| Alice Johnson | alice@chat.com | alice123 |
| Bob Smith | bob@chat.com | bob123 |

---

## 📖 How to Use (2 Browsers)

1. **Browser 1 (Chrome):** Open `index.html` → Login as **Alice** (`alice@chat.com` / `alice123`)
2. **Browser 2 (Firefox or Incognito):** Open `index.html` → Login as **Bob** (`bob@chat.com` / `bob123`)
3. Click on the contact name in the left sidebar
4. Start typing and sending messages!
5. Messages appear in real-time across both windows ✅

---

## ✨ Features

- ✅ Real-time messaging between 2 browsers (via localStorage sync)
- ✅ Typing indicator ("Alice is typing...")
- ✅ Read receipts (✓ → ✓✓ when read)
- ✅ Unread message badge
- ✅ Last message preview in contact list
- ✅ WhatsApp-style UI with green theme
- ✅ Responsive (works on mobile too)
- ✅ Session restore (refresh doesn't log you out)

---

## 🗂️ File Structure

```
chat-app/
├── index.html   → Main HTML structure
├── style.css    → All styling (WhatsApp theme)
├── app.js       → All logic (login, messaging, sync)
└── README.md    → This file
```

---

## ⚙️ How Real-Time Sync Works

Messages are stored in **localStorage** (browser storage).  
When one tab writes a message, the other tab detects the change via the `storage` event and updates instantly — **no server needed!**

> Note: Both browser windows must be opened from the **same file path** for localStorage sharing to work.
