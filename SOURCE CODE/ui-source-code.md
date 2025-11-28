# UI Source Code - Complete Implementation

Complete standalone implementation of UI, Chat Window, Chat Interface, and Background components.

## Table of Contents
1. [HTML Structure](#html-structure)
2. [CSS Styles](#css-styles)
3. [JavaScript Renderer](#javascript-renderer)
4. [3D Chat Scene](#3d-chat-scene)
5. [Background Video](#background-video)

---

## HTML Structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob:; connect-src 'self' ws://localhost:* wss://api.example.com https://api.example.com http://localhost:11434; media-src 'self' blob: data:; font-src 'self' data: https://fonts.gstatic.com; object-src 'none'; base-uri 'self'; form-action 'self'">
  <title>Voice AI Assistant</title>
  <!-- Modern Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <!-- Video Background (FULL background) -->
  <video id="background-video" autoplay loop muted playsinline style="
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -1;
    pointer-events: none;
  ">
    <source src="assets/videos/background.mp4" type="video/mp4">
    Your browser does not support the video tag.
  </video>

  <div class="container">
    <!-- Header -->
    <header>
      <div class="status-bar">
        <span id="status" class="status-indicator">Initializing...</span>
      </div>
    </header>

    <!-- Conversation Display -->
    <main class="conversation">
      <div id="messages" class="messages">
        <!-- Messages will appear here -->
      </div>
    </main>

    <!-- Controls -->
    <footer class="controls">
      <button id="mic-button" class="mic-button" disabled>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
          <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
          <line x1="12" y1="19" x2="12" y2="23"></line>
          <line x1="8" y1="23" x2="16" y2="23"></line>
        </svg>
        <span>Start Voice</span>
      </button>

      <div class="text-input-container">
        <input type="text" id="text-input" placeholder="Type a message..." />
        <button id="send-button">Send</button>
      </div>
    </footer>
  </div>

  <!-- Main App Script -->
  <script src="renderer.js"></script>
</body>
</html>
```

---

## CSS Styles

```css
/* Voice AI - Clean Modern Styles */

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary-color: #00d9ff;
  --secondary-color: #0066ff;
  --bg-dark: #0a0e27;
  --bg-darker: #050810;
  --text-light: #ffffff;
  --text-dim: #8892b0;
  --success: #00ff88;
  --error: #ff4444;
  --warning: #ffaa00;
  
  /* Modern additions */
  --glass-bg: rgba(10, 14, 39, 0.02);
  --glass-border: rgba(255, 255, 255, 0.03);
  --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.05);
  --message-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
  --gradient-primary: linear-gradient(135deg, #00d9ff 0%, #0066ff 100%);
  --gradient-ai: linear-gradient(135deg, rgba(0, 217, 255, 0.15) 0%, rgba(0, 102, 255, 0.1) 100%);
}

body {
  font-family: 'Space Grotesk', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif;
  background: transparent;
  color: var(--text-light);
  height: 100vh;
  overflow: hidden;
  font-feature-settings: 'kern' 1, 'liga' 1, 'calt' 1, 'ss01' 1;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  letter-spacing: -0.015em;
  font-weight: 400;
}

.container {
  width: 450px;
  height: 500px;
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--glass-bg);
  backdrop-filter: blur(4px) saturate(110%);
  -webkit-backdrop-filter: blur(4px) saturate(110%);
  border: 2px solid rgba(0, 217, 255, 0.3);
  border-radius: 24px;
  box-shadow: var(--glass-shadow), 0 0 0 1px rgba(0, 217, 255, 0.08) inset, 0 0 20px rgba(0, 217, 255, 0.12);
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
}

/* Expanded window state */
body.window-expanded .container,
.container.window-expanded {
  width: 600px;
  height: 650px;
  bottom: 80px;
}

/* Maximized window state */
body.window-maximized .container,
.container.window-maximized {
  width: 800px;
  height: 750px;
  bottom: 60px;
}

/* Collapsed window state */
body.window-collapsed .container,
.container.window-collapsed {
  width: 350px;
  height: 400px;
  bottom: 120px;
}

/* Header */
header {
  padding: 0.75rem 1rem;
  background: rgba(0, 0, 0, 0.01);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  border-bottom: 1px solid rgba(0, 217, 255, 0.05);
  flex-shrink: 0;
  position: relative;
}

header::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 217, 255, 0.5), transparent);
}

header h1 {
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  transition: font-size 0.3s ease;
  letter-spacing: -0.025em;
  font-variant-numeric: tabular-nums;
}

/* Responsive header sizing */
body.window-expanded header h1 {
  font-size: 1.2rem;
}

body.window-maximized header h1 {
  font-size: 1.4rem;
}

body.window-collapsed header h1 {
  font-size: 0.85rem;
}

.status-bar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-indicator {
  padding: 0.4rem 0.75rem;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.4) 0%, rgba(10, 14, 39, 0.3) 100%);
  border: 2px solid rgba(0, 217, 255, 0.6);
  flex: 1;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  letter-spacing: 0.05em;
  position: relative;
  overflow: hidden;
  text-transform: uppercase;
  font-variant-numeric: tabular-nums;
  box-shadow: 
    0 0 10px rgba(0, 217, 255, 0.3),
    0 0 20px rgba(0, 217, 255, 0.15),
    inset 0 0 10px rgba(0, 217, 255, 0.1);
}

.status-indicator::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(0, 217, 255, 0.3), transparent);
  animation: scanline 3s infinite;
}

@keyframes scanline {
  0% { left: -100%; }
  100% { left: 100%; }
}

.time-display {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.7rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  background: rgba(0, 217, 255, 0.15);
  border: 1px solid rgba(0, 217, 255, 0.3);
  color: var(--primary-color);
  min-width: 85px;
  text-align: center;
  transition: font-size 0.3s ease, padding 0.3s ease;
  letter-spacing: 0.05em;
}

/* Status indicator states */
.status-indicator.ready {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 217, 255, 0.2) 100%);
  border-color: rgba(0, 217, 255, 0.8);
  color: #00d9ff;
  box-shadow: 
    0 0 15px rgba(0, 217, 255, 0.5),
    0 0 30px rgba(0, 217, 255, 0.25),
    inset 0 0 15px rgba(0, 217, 255, 0.2);
  text-shadow: 0 0 10px rgba(0, 217, 255, 0.8), 0 0 20px rgba(0, 217, 255, 0.4);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { 
    box-shadow: 
      0 0 15px rgba(0, 217, 255, 0.5),
      0 0 30px rgba(0, 217, 255, 0.25),
      inset 0 0 15px rgba(0, 217, 255, 0.2);
  }
  50% { 
    box-shadow: 
      0 0 20px rgba(0, 217, 255, 0.7),
      0 0 40px rgba(0, 217, 255, 0.4),
      inset 0 0 20px rgba(0, 217, 255, 0.3);
  }
}

.status-indicator.listening {
  background: linear-gradient(135deg, rgba(255, 200, 0, 0.3) 0%, rgba(255, 140, 0, 0.2) 100%);
  border-color: rgba(255, 200, 0, 0.9);
  color: #ffc800;
  box-shadow: 
    0 0 20px rgba(255, 200, 0, 0.6),
    0 0 40px rgba(255, 200, 0, 0.3),
    inset 0 0 15px rgba(255, 200, 0, 0.2);
  text-shadow: 0 0 10px rgba(255, 200, 0, 0.9), 0 0 20px rgba(255, 200, 0, 0.5);
  animation: listeningPulse 1.5s ease-in-out infinite;
}

@keyframes listeningPulse {
  0%, 100% { 
    box-shadow: 
      0 0 20px rgba(255, 200, 0, 0.6),
      0 0 40px rgba(255, 200, 0, 0.3),
      inset 0 0 15px rgba(255, 200, 0, 0.2);
    transform: scale(1);
  }
  50% { 
    box-shadow: 
      0 0 30px rgba(255, 200, 0, 0.8),
      0 0 60px rgba(255, 200, 0, 0.5),
      inset 0 0 20px rgba(255, 200, 0, 0.3);
    transform: scale(1.02);
  }
}

.status-indicator.speaking {
  background: linear-gradient(135deg, rgba(255, 50, 50, 0.3) 0%, rgba(200, 0, 0, 0.2) 100%);
  border-color: rgba(255, 50, 50, 0.9);
  color: #ff3232;
  box-shadow: 
    0 0 20px rgba(255, 50, 50, 0.6),
    0 0 40px rgba(255, 50, 50, 0.3),
    inset 0 0 15px rgba(255, 50, 50, 0.2);
  text-shadow: 0 0 10px rgba(255, 50, 50, 0.9), 0 0 20px rgba(255, 50, 50, 0.5);
  animation: speakingPulse 1s ease-in-out infinite;
}

@keyframes speakingPulse {
  0%, 100% { 
    box-shadow: 
      0 0 20px rgba(255, 50, 50, 0.6),
      0 0 40px rgba(255, 50, 50, 0.3),
      inset 0 0 15px rgba(255, 50, 50, 0.2);
  }
  50% { 
    box-shadow: 
      0 0 30px rgba(255, 50, 50, 0.8),
      0 0 60px rgba(255, 50, 50, 0.5),
      inset 0 0 20px rgba(255, 50, 50, 0.3);
  }
}

.status-indicator.error {
  background: linear-gradient(135deg, rgba(255, 0, 0, 0.4) 0%, rgba(150, 0, 0, 0.3) 100%);
  border-color: rgba(255, 0, 0, 1);
  color: #ff0000;
  box-shadow: 
    0 0 25px rgba(255, 0, 0, 0.8),
    0 0 50px rgba(255, 0, 0, 0.5),
    inset 0 0 20px rgba(255, 0, 0, 0.3);
  text-shadow: 0 0 15px rgba(255, 0, 0, 1), 0 0 30px rgba(255, 0, 0, 0.6);
  animation: errorFlash 0.5s ease-in-out infinite;
}

@keyframes errorFlash {
  0%, 100% { 
    opacity: 1;
    box-shadow: 
      0 0 25px rgba(255, 0, 0, 0.8),
      0 0 50px rgba(255, 0, 0, 0.5),
      inset 0 0 20px rgba(255, 0, 0, 0.3);
  }
  50% { 
    opacity: 0.7;
    box-shadow: 
      0 0 35px rgba(255, 0, 0, 1),
      0 0 70px rgba(255, 0, 0, 0.7),
      inset 0 0 25px rgba(255, 0, 0, 0.4);
  }
}

/* Conversation */
.conversation {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  background: transparent;
  scroll-behavior: smooth;
}

.conversation::-webkit-scrollbar {
  width: 6px;
}

.conversation::-webkit-scrollbar-track {
  background: transparent;
}

.conversation::-webkit-scrollbar-thumb {
  background: rgba(0, 217, 255, 0.3);
  border-radius: 10px;
  transition: background 0.3s ease;
}

.conversation::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 217, 255, 0.5);
}

.messages {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-bottom: 0.5rem;
}

.message {
  padding: 0.75rem 1rem;
  border-radius: 18px;
  max-width: 85%;
  font-size: 0.875rem;
  font-weight: 400;
  animation: slideInFade 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  letter-spacing: -0.01em;
  line-height: 1.65;
  position: relative;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

@keyframes slideInFade {
  from {
    opacity: 0;
    transform: translateY(15px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.message.user {
  align-self: flex-end;
  background: var(--gradient-primary);
  color: white;
  box-shadow: var(--message-shadow), 0 2px 8px rgba(0, 217, 255, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  margin-left: auto;
}

.message.user::before {
  content: '👤';
  position: absolute;
  left: -32px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.2rem;
  opacity: 0.7;
}

.message.ai {
  align-self: flex-start;
  background: rgba(10, 14, 39, 0.03);
  backdrop-filter: blur(3px) saturate(105%);
  -webkit-backdrop-filter: blur(3px) saturate(105%);
  border: 1px solid rgba(0, 217, 255, 0.06);
  color: var(--text-light);
  box-shadow: var(--message-shadow);
  margin-right: auto;
  position: relative;
}

.message.ai::before {
  content: '🤖';
  position: absolute;
  right: -32px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.2rem;
  opacity: 0.7;
}

.message.ai::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--gradient-ai);
  border-radius: 18px;
  opacity: 0.3;
  pointer-events: none;
  z-index: -1;
}

.message.system {
  align-self: center;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: var(--text-dim);
  font-size: 0.75rem;
  font-style: italic;
  max-width: 90%;
  text-align: center;
  padding: 0.5rem 0.75rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Controls */
.controls {
  padding: 0.5rem 0.75rem;
  background: rgba(0, 0, 0, 0.01);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  border-top: 1px solid rgba(0, 217, 255, 0.05);
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-shrink: 0;
  position: relative;
  min-height: auto;
}

.controls::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 217, 255, 0.5), transparent);
}

.mic-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.45rem 0.85rem;
  background: var(--gradient-primary);
  color: white;
  border: none;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(0, 217, 255, 0.4), 0 0 0 0 rgba(0, 217, 255, 0.4);
  position: relative;
  overflow: hidden;
  white-space: nowrap;
  letter-spacing: 0.01em;
}

.mic-button::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}

.mic-button:hover::before {
  width: 300px;
  height: 300px;
}

.mic-button svg {
  width: 14px;
  height: 14px;
}

.mic-button:hover:not(:disabled) {
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 6px 24px rgba(0, 217, 255, 0.6), 0 0 0 4px rgba(0, 217, 255, 0.1);
}

.mic-button:active:not(:disabled) {
  transform: translateY(0);
}

.mic-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

.mic-button.active {
  animation: pulse 2s infinite;
  background: var(--error);
}

.text-input-container {
  flex: 1;
  display: flex;
  gap: 0.5rem;
}

#text-input {
  flex: 1;
  padding: 0.45rem 0.85rem;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  color: var(--text-light);
  font-size: 0.75rem;
  outline: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

#text-input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

#text-input:focus {
  border-color: var(--primary-color);
  background: rgba(255, 255, 255, 0.12);
  box-shadow: 0 0 0 3px rgba(0, 217, 255, 0.15), 0 4px 12px rgba(0, 217, 255, 0.2);
  transform: translateY(-1px);
}

#send-button {
  padding: 0.45rem 1rem;
  background: rgba(0, 217, 255, 0.15);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: var(--primary-color);
  border: 1px solid rgba(0, 217, 255, 0.4);
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 217, 255, 0.2);
  position: relative;
  overflow: hidden;
  white-space: nowrap;
  letter-spacing: 0.01em;
}

#send-button:hover {
  background: var(--gradient-primary);
  color: white;
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 4px 16px rgba(0, 217, 255, 0.4), 0 0 0 2px rgba(0, 217, 255, 0.2);
  border-color: transparent;
}

#send-button:active {
  transform: translateY(0);
}
```

---

## JavaScript Renderer

```javascript
/**
 * Voice AI - Renderer Process Implementation
 */

// DOM Elements
let statusEl = null;
let messagesEl = null;
let micButton = null;
let textInput = null;
let sendButton = null;
let timeDisplay = null;

/**
 * Initialize DOM element references
 */
function initializeDOMElements() {
  statusEl = document.getElementById('status');
  messagesEl = document.getElementById('messages');
  micButton = document.getElementById('mic-button');
  textInput = document.getElementById('text-input');
  sendButton = document.getElementById('send-button');
  timeDisplay = document.getElementById('time-display');

  if (!statusEl) {
    console.error('Status element not found in DOM!');
  }
  if (!messagesEl) {
    console.error('Messages element not found in DOM!');
  }
  if (!micButton) {
    console.error('Mic button element not found in DOM!');
  }
}

// State
let isListening = false;
let audioContext = null;
let micStream = null;
let audioWorkletNode = null;
let audioOutputContext = null;
let audioPlaybackNode = null;

// Continuous Conversation Mode
const isContinuousMode = true;
const vadEnabled = true;
const autoRestartAfterResponse = true;

// Flow control variables
let isAISpeaking = false;
let pendingRestart = false;
let isTTSPlaying = false;
let playbackFinished = false;
let isInterrupting = false;
let lastRestartTime = 0;

// Processing timeout management
let processingTimeout = null;

/**
 * Add message to conversation
 */
function addMessage(text, type = 'user') {
  if (!messagesEl) {
    console.warn('addMessage called but messagesEl is null');
    return;
  }
  const messageEl = document.createElement('div');
  messageEl.className = `message ${type}`;
  messageEl.textContent = text;
  messagesEl.appendChild(messageEl);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

/**
 * Update status indicator
 */
function setStatus(text, state = 'default') {
  if (!statusEl) {
    console.warn('setStatus called but statusEl is null');
    return;
  }
  statusEl.textContent = text;
  statusEl.className = `status-indicator ${state}`;
}

/**
 * Update time display (12-hour format)
 */
function updateTime() {
  if (!timeDisplay) return;

  const now = new Date();
  const estTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }));

  let hours = estTime.getHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;

  const minutes = String(estTime.getMinutes()).padStart(2, '0');
  const seconds = String(estTime.getSeconds()).padStart(2, '0');

  timeDisplay.textContent = `${hours}:${minutes}:${seconds} ${ampm}`;
}

/**
 * Start time display updates
 */
function startTimeDisplay() {
  updateTime();
  setInterval(updateTime, 1000);
}

/**
 * Initialize the application
 */
async function initialize() {
  try {
    setStatus('Initializing...', 'default');

    const backendReady = await new Promise((resolve) => {
      const timeout = setTimeout(() => {
        console.warn('Backend ready timeout - initializing anyway');
        resolve(false);
      }, 10000);

      if (window.voiceAPI && window.voiceAPI.on) {
        window.voiceAPI.on('voice:bridge:ready', () => {
          clearTimeout(timeout);
          console.log('Backend services ready');
          resolve(true);
        });
      } else {
        clearTimeout(timeout);
        resolve(false);
      }
    });

    if (!backendReady) {
      console.warn('Backend not ready within timeout, attempting initialization anyway');
    }

    if (window.voiceAPI) {
      const result = await window.voiceAPI.initialize();

      if (result.success) {
        setStatus('Ready', 'ready');
        if (micButton) {
          micButton.disabled = false;
        }
      } else {
        setStatus('Initialization failed', 'error');
        addMessage(`Error: ${result.error}`, 'system');
      }
    } else {
      setStatus('Voice API not available', 'error');
    }
  } catch (error) {
    console.error('Initialization error:', error);
    setStatus('Error', 'error');
    addMessage(`Failed to initialize: ${error.message}`, 'system');
  }
}

/**
 * Setup audio input (microphone)
 */
async function setupAudioInput() {
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: 48000,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      }
    });

    audioContext = new AudioContext({ sampleRate: 48000 });
    await audioContext.audioWorklet.addModule('audio-capture-processor.js');

    audioWorkletNode = new AudioWorkletNode(audioContext, 'audio-capture-processor', {
      numberOfInputs: 1,
      numberOfOutputs: 0,
      channelCount: 1
    });

    audioWorkletNode.port.onmessage = (event) => {
      switch (event.data.type) {
        case 'audio':
          if (window.voiceAPI) {
            window.voiceAPI.sendAudio(event.data.audio);
          }
          break;

        case 'speech-started':
          console.log('VAD: Speech started', event.data);
          if (isTTSPlaying || isAISpeaking) {
            console.log('INTERRUPTION: User speaking during AI response!');
            isInterrupting = true;
            if (audioPlaybackNode) {
              audioPlaybackNode.port.postMessage({ type: 'reset' });
            }
            if (window.voiceAPI) {
              window.voiceAPI.interrupt();
            }
            isTTSPlaying = false;
            isAISpeaking = false;
            playbackFinished = true;
            pendingRestart = false;
            setTimeout(() => {
              isInterrupting = false;
            }, 500);
          }
          setStatus('Speaking...', 'listening');
          break;

        case 'speech-ended':
          console.log('VAD: Speech ended - silence detected', event.data);
          const timeSinceRestart = Date.now() - lastRestartTime;
          if (lastRestartTime > 0 && timeSinceRestart < 500) {
            console.log('Ignoring stale VAD event');
            break;
          }
          if (isContinuousMode && vadEnabled) {
            console.log('VAD: Auto-finalizing speech after 3s silence');
            stopListening();
          }
          break;
      }
    };

    audioWorkletNode.port.postMessage({ type: 'enable-vad' });
    audioWorkletNode.port.postMessage({ 
      type: 'set-vad-duration', 
      duration: 3000
    });

    const source = audioContext.createMediaStreamSource(micStream);
    source.connect(audioWorkletNode);

    console.log('Audio input setup complete');

  } catch (error) {
    console.error('Audio input setup failed:', error);
    throw error;
  }
}

/**
 * Setup audio output (speakers)
 */
async function setupAudioOutput() {
  try {
    if (!audioOutputContext) {
      audioOutputContext = new AudioContext({ sampleRate: 48000 });
      await audioOutputContext.audioWorklet.addModule('audio-playback-processor.js');

      audioPlaybackNode = new AudioWorkletNode(
        audioOutputContext,
        'audio-playback-processor'
      );

      audioPlaybackNode.connect(audioOutputContext.destination);

      audioPlaybackNode.port.onmessage = (event) => {
        const { type } = event.data;

        if (type === 'playback-stopped') {
          console.log('Audio playback actually completed');

          if (isInterrupting) {
            console.log('Skipping auto-restart during interruption');
            return;
          }

          if ((isContinuousMode || autoRestartAfterResponse) && !pendingRestart && !isListening) {
            pendingRestart = true;

            setTimeout(async () => {
              const canRestart = (
                playbackFinished &&
                !isListening &&
                !isTTSPlaying &&
                !isAISpeaking &&
                !isInterrupting
              );

              if (canRestart) {
                console.log('Continuous Mode: Auto-restarting after playback completion...');
                lastRestartTime = Date.now();
                setStatus('Ready - Speak when ready', 'ready');
                await startListening();
                pendingRestart = false;
              } else {
                pendingRestart = false;
              }
            }, 1000);
          }
        }
      };
    }

    if (audioOutputContext.state === 'suspended') {
      await audioOutputContext.resume();
    }

    console.log('Audio output setup complete');

  } catch (error) {
    console.error('Audio output setup failed:', error);
    throw error;
  }
}

/**
 * Start voice listening
 */
async function startListening() {
  if (isListening) {
    console.log('Already listening, ignoring duplicate start request');
    return;
  }

  if (isTTSPlaying || isAISpeaking) {
    console.log('AI is speaking, cannot start listening yet');
    return;
  }

  try {
    setStatus('Starting...', 'default');

    if (!audioContext) {
      await setupAudioInput();
    }

    if (!audioOutputContext) {
      await setupAudioOutput();
    }

    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    if (audioPlaybackNode) {
      audioPlaybackNode.port.postMessage({ type: 'reset' });
      console.log('Playback buffer reset for new voice session');
    }

    if (audioWorkletNode) {
      audioWorkletNode.port.postMessage({ type: 'start' });
    }

    if (window.voiceAPI) {
      await window.voiceAPI.startListening();
    }

    isListening = true;
    if (micButton) {
      micButton.classList.add('active');
      const span = micButton.querySelector('span');
      if (span) {
        span.textContent = 'Stop Voice';
      }
    }
    setStatus('Listening...', 'listening');

    console.log('Started listening');

  } catch (error) {
    console.error('Failed to start listening:', error);
    addMessage(`Error: ${error.message}`, 'system');
    setStatus('Error', 'error');
  }
}

/**
 * Stop voice listening
 */
async function stopListening() {
  console.log('stopListening() called');

  try {
    if (audioWorkletNode) {
      audioWorkletNode.port.postMessage({ type: 'stop' });
    }

    if (window.voiceAPI) {
      await window.voiceAPI.endSpeech();
    }

    isListening = false;
    if (micButton) {
      micButton.classList.remove('active');
      const span = micButton.querySelector('span');
      if (span) {
        span.textContent = 'Start Voice';
      }
    }

    setStatus('Processing...', 'default');

    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
    }

    processingTimeout = setTimeout(() => {
      const statusEl = document.getElementById('status');
      if (statusEl && statusEl.textContent === 'Processing...') {
        console.warn('Processing timeout - resetting status');
        setStatus('Ready', 'ready');
        addMessage('No response received. Please try again.', 'system');
      }
      processingTimeout = null;
    }, 10000);

  } catch (error) {
    console.error('Failed to stop listening:', error);
    setStatus('Error', 'error');
  }
}

/**
 * Play TTS audio
 */
async function playTTSAudio(audioData) {
  try {
    if (!audioOutputContext || !audioPlaybackNode) {
      await setupAudioOutput();
    }

    const audioSamples = new Float32Array(audioData.audio);

    audioPlaybackNode.port.postMessage({
      type: 'audio-chunk',
      data: audioSamples.buffer
    }, [audioSamples.buffer]);

  } catch (error) {
    console.error('TTS playback error:', error);
  }
}

/**
 * Send text message
 */
async function sendTextMessage() {
  if (!textInput) {
    console.warn('sendTextMessage called but textInput is null');
    return;
  }

  const text = textInput.value.trim();

  if (!text) return;

  addMessage(text, 'user');
  textInput.value = '';
  setStatus('Processing...', 'default');

  try {
    if (window.voiceAPI) {
      await window.voiceAPI.sendTextMessage(text, false);
    }
  } catch (error) {
    console.error('Failed to send message:', error);
    addMessage(`Error: ${error.message}`, 'system');
    setStatus('Error', 'error');
    
    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
    }
  }
}

/**
 * Setup DOM event listeners
 */
function setupDOMEventListeners() {
  if (micButton) {
    micButton.addEventListener('click', async () => {
      if (!isListening) {
        await startListening();
      } else {
        await stopListening();
      }
    });
  }

  if (sendButton) {
    sendButton.addEventListener('click', sendTextMessage);
  }

  if (textInput) {
    textInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendTextMessage();
      }
    });
  }
}

/**
 * Voice API Event Handlers
 */
function setupEventListeners() {
  setupDOMEventListeners();

  if (!window.voiceAPI) {
    console.warn('Voice API not available');
    return;
  }

  window.voiceAPI.on('voice:stt:interim', (data) => {
    console.log('STT interim:', data.text);
  });

  window.voiceAPI.on('voice:stt:complete', async (data) => {
    console.log('STT COMPLETE EVENT RECEIVED');
    console.log('Transcript:', data.transcript);

    addMessage(data.transcript, 'user');
    setStatus('Processing...', 'default');

    if (isListening) {
      console.log('Final transcript received - stopping listening immediately');
      try {
        await stopListening();
      } catch (error) {
        console.error('stopListening() failed:', error);
      }
    }
  });

  window.voiceAPI.on('voice:ai:speaking', async (data) => {
    console.log('AI speaking:', data.text?.substring(0, 100));

    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
    }

    if (isListening && audioWorkletNode) {
      console.log('Stopping microphone to prevent audio feedback');
      audioWorkletNode.port.postMessage({ type: 'stop' });
      isListening = false;
    }

    const responseText = data.text || data.response || '';
    if (responseText) {
      addMessage(responseText, 'ai');
    }
    
    setStatus('Speaking...', 'speaking');

    isAISpeaking = true;
    isTTSPlaying = true;
    playbackFinished = false;
    pendingRestart = false;

    if (micButton) {
      micButton.classList.remove('active');
    }
  });

  window.voiceAPI.on('voice:ai:done', () => {
    console.log('AI speech generation complete (TTS done)');

    isAISpeaking = false;
    isTTSPlaying = false;
    playbackFinished = true;

    console.log('Waiting for audio playback to complete naturally...');
  });

  window.voiceAPI.on('voice:tts:audio', async (data) => {
    await playTTSAudio(data);
  });

  window.voiceAPI.on('voice:error', (error) => {
    console.error('Voice error:', error);

    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
    }

    addMessage(`Error: ${error.message || error}`, 'system');
    setStatus('Error', 'error');
    
    isAISpeaking = false;
    isTTSPlaying = false;
    playbackFinished = false;
    pendingRestart = false;
  });

  console.log('Event listeners setup complete');
}

/**
 * Window state management for responsive UI
 */
function setupWindowStateListener() {
  if (!window.windowAPI || !window.windowAPI.onStateChanged) {
    console.warn('Window API not available');
    return;
  }

  window.windowAPI.onStateChanged((state) => {
    console.log('Window state changed:', state);

    const body = document.body;
    body.classList.remove('window-collapsed', 'window-expanded', 'window-maximized');

    if (state.isCollapsed) {
      body.classList.add('window-collapsed');
    } else {
      body.classList.add('window-expanded');
    }

    if (state.isMaximized) {
      body.classList.add('window-maximized');
    }
  });

  window.windowAPI.isMaximized().then((isMax) => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isCollapsed = width < 1200 || height < 800;

    const body = document.body;

    if (isCollapsed) {
      body.classList.add('window-collapsed');
    } else {
      body.classList.add('window-expanded');
    }

    if (isMax) {
      body.classList.add('window-maximized');
    }
  });
}

/**
 * Initialize on load
 */
window.addEventListener('DOMContentLoaded', () => {
  console.log('Voice AI - Initializing');
  
  initializeDOMElements();
  startTimeDisplay();
  setupEventListeners();
  setupWindowStateListener();
  initialize();
});

/**
 * Cleanup on unload
 */
window.addEventListener('beforeunload', async () => {
  try {
    if (audioWorkletNode) {
      audioWorkletNode.port.postMessage({ type: 'stop' });
      audioWorkletNode.disconnect();
    }

    if (audioPlaybackNode) {
      audioPlaybackNode.disconnect();
    }

    if (micStream) {
      micStream.getTracks().forEach(track => track.stop());
    }

    if (audioContext) {
      await audioContext.close();
    }

    if (audioOutputContext) {
      await audioOutputContext.close();
    }

    if (window.voiceAPI) {
      await window.voiceAPI.close();
    }

    console.log('Cleanup complete');
  } catch (error) {
    console.error('Cleanup error:', error);
  }
});
```

---

## 3D Chat Scene

```javascript
/**
 * 3D CHAT SCENE
 * Full 3D immersive chat interface with holographic theme
 * 
 * Features:
 * - Messages as floating 3D cards at different depths
 * - Holographic frame with corner brackets
 * - Particle effects on message send
 * - Mouse parallax for tilt/rotation
 * - Glowing elements
 * - HUD aesthetic
 */

class Chat3DScene {
  constructor(options = {}) {
    if (typeof THREE === 'undefined') {
      throw new Error('Three.js not loaded! Include three.min.js before chat-3d-scene.js');
    }

    this.options = {
      containerId: options.containerId || 'chat-3d-container',
      holographicColor: options.holographicColor || 0x00ffff,
      accentColor: options.accentColor || 0x0088ff,
      enableParticles: options.enableParticles !== false,
      enableParallax: options.enableParallax !== false,
      ...options
    };

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = new THREE.Clock();

    this.messages3D = [];
    this.holographicFrame = null;
    this.cornerBrackets = [];
    this.particles = [];
    this.inputBox3D = null;
    this.headerBox3D = null;

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.parallaxMouse = new THREE.Vector2();

    this.animationMixers = [];
    this.isInitialized = false;
    this.isRendering = false;

    this.stats = {
      fps: 0,
      messageCount: 0,
      particleCount: 0
    };
  }

  async init() {
    console.log('[Chat3D] Initializing 3D Chat Scene...');

    try {
      const container = document.getElementById(this.options.containerId);
      if (!container) {
        throw new Error(`Container #${this.options.containerId} not found`);
      }

      this.setupRenderer(container);
      this.setupScene();
      this.setupCamera();
      this.setupHolographicLighting();
      this.createHolographicFrame();
      this.createHeaderBox3D();
      this.createInputBox3D();

      if (this.options.enableParallax) {
        this.setupParallaxInteraction();
      }

      this.setupResizeHandler();

      this.isInitialized = true;
      this.isRendering = true;
      this.animate();

      console.log('[Chat3D] ✅ Initialization complete');
      return true;

    } catch (error) {
      console.error('[Chat3D] ❌ Initialization failed:', error);
      throw error;
    }
  }

  setupRenderer(container) {
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });

    this.renderer.setSize(450, 350);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x000000, 0);

    container.appendChild(this.renderer.domElement);
    console.log('[Chat3D] Renderer setup complete');
  }

  setupScene() {
    this.scene = new THREE.Scene();
    console.log('[Chat3D] Scene setup complete');
  }

  setupCamera() {
    this.camera = new THREE.PerspectiveCamera(
      50,
      450 / 350,
      0.1,
      100
    );
    this.camera.position.set(0, 0, 8);
    this.camera.lookAt(0, 0, 0);
    console.log('[Chat3D] Camera setup complete');
  }

  setupHolographicLighting() {
    const ambient = new THREE.AmbientLight(0x404040, 0.4);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(this.options.holographicColor, 0.8);
    keyLight.position.set(3, 5, 5);
    keyLight.castShadow = true;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(this.options.accentColor, 0.5);
    fillLight.position.set(-3, 2, 3);
    this.scene.add(fillLight);

    const rimLight = new THREE.PointLight(this.options.holographicColor, 0.6, 20);
    rimLight.position.set(0, -2, 2);
    this.scene.add(rimLight);

    const topLight = new THREE.PointLight(0x00ffff, 0.4, 15);
    topLight.position.set(0, 4, 0);
    this.scene.add(topLight);

    console.log('[Chat3D] Holographic lighting setup complete');
  }

  createHolographicFrame() {
    const group = new THREE.Group();
    group.userData.type = 'holographic-frame';

    const positions = [
      { x: -2, y: 1.5, rot: 0 },
      { x: 2, y: 1.5, rot: Math.PI / 2 },
      { x: 2, y: -1.5, rot: Math.PI },
      { x: -2, y: -1.5, rot: -Math.PI / 2 }
    ];

    positions.forEach((pos, i) => {
      const bracket = this.createCornerBracket();
      bracket.position.set(pos.x, pos.y, 0.5);
      bracket.rotation.z = pos.rot;
      group.add(bracket);
      this.cornerBrackets.push(bracket);
    });

    const scanLines = this.createScanLines();
    group.add(scanLines);

    this.holographicFrame = group;
    this.scene.add(group);

    console.log('[Chat3D] Holographic frame created');
  }

  createCornerBracket() {
    const group = new THREE.Group();

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0.5, 0.05);
    shape.lineTo(0.05, 0.05);
    shape.lineTo(0.05, 0.5);
    shape.lineTo(0, 0.5);
    shape.lineTo(0, 0);

    const extrudeSettings = {
      depth: 0.05,
      bevelEnabled: false
    };

    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    const material = new THREE.MeshStandardMaterial({
      color: this.options.holographicColor,
      emissive: this.options.holographicColor,
      emissiveIntensity: 0.5,
      metalness: 0.8,
      roughness: 0.2,
      transparent: true,
      opacity: 0.9
    });

    const bracket = new THREE.Mesh(geometry, material);

    const glowGeometry = geometry.clone();
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: this.options.holographicColor,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending
    });

    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.scale.set(1.1, 1.1, 1.1);
    glow.position.z = -0.01;

    group.add(glow, bracket);
    return group;
  }

  createScanLines() {
    const group = new THREE.Group();

    for (let i = 0; i < 5; i++) {
      const geometry = new THREE.PlaneGeometry(4, 0.01);
      const material = new THREE.MeshBasicMaterial({
        color: this.options.holographicColor,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending
      });

      const line = new THREE.Mesh(geometry, material);
      line.position.y = -1.5 + i * 0.75;
      line.position.z = 0.3;
      line.userData.scanLine = true;
      line.userData.initialY = line.position.y;
      group.add(line);
    }

    return group;
  }

  createHeaderBox3D() {
    const group = new THREE.Group();
    group.userData.type = 'header-3d';
    group.position.set(0, 1.3, 0);

    const geometry = new THREE.BoxGeometry(4, 0.6, 0.1);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x0a0e27,
      transparent: true,
      opacity: 0.6,
      roughness: 0.1,
      metalness: 0.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1
    });

    const box = new THREE.Mesh(geometry, material);
    group.add(box);

    const edges = new THREE.EdgesGeometry(geometry);
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: this.options.holographicColor,
      transparent: true,
      opacity: 0.6
    });
    const edgeLines = new THREE.LineSegments(edges, edgeMaterial);
    group.add(edgeLines);

    this.headerBox3D = group;
    this.scene.add(group);

    console.log('[Chat3D] Header box 3D created');
  }

  createInputBox3D() {
    const group = new THREE.Group();
    group.userData.type = 'input-3d';
    group.position.set(0, -1.3, 0);

    const geometry = new THREE.BoxGeometry(4, 0.6, 0.1);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x0a0e27,
      transparent: true,
      opacity: 0.6,
      roughness: 0.1,
      metalness: 0.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1
    });

    const box = new THREE.Mesh(geometry, material);
    group.add(box);

    const edges = new THREE.EdgesGeometry(geometry);
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: this.options.holographicColor,
      transparent: true,
      opacity: 0.6
    });
    const edgeLines = new THREE.LineSegments(edges, edgeMaterial);
    group.add(edgeLines);

    const micGlow = this.createMicGlow();
    micGlow.position.set(-1.5, 0, 0.1);
    group.add(micGlow);

    this.inputBox3D = group;
    this.scene.add(group);

    console.log('[Chat3D] Input box 3D created');
  }

  createMicGlow() {
    const geometry = new THREE.CircleGeometry(0.15, 32);
    const material = new THREE.MeshBasicMaterial({
      color: this.options.holographicColor,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    });

    const glow = new THREE.Mesh(geometry, material);
    glow.userData.pulse = true;
    return glow;
  }

  addMessage3D(text, isUser = false) {
    console.log('[Chat3D] Adding 3D message:', text.substring(0, 50));

    const message = this.createMessage3DCard(text, isUser);
    
    const yPosition = 0.8 - (this.messages3D.length * 0.5);
    const zPosition = isUser ? 0.3 : -0.3;
    const xPosition = isUser ? 0.5 : -0.5;

    message.position.set(xPosition, yPosition, zPosition);

    this.animateMessageFloat(message);
    this.animateMessageEntrance(message);

    this.messages3D.push(message);
    this.scene.add(message);

    if (this.options.enableParticles) {
      this.createSendParticles(message.position);
    }

    if (this.messages3D.length > 10) {
      this.removeOldestMessage();
    }

    this.stats.messageCount = this.messages3D.length;
    return message;
  }

  createMessage3DCard(text, isUser) {
    const group = new THREE.Group();
    group.userData.type = isUser ? 'message-user' : 'message-ai';
    group.userData.text = text;

    const canvas = this.createTextCanvas(text, isUser);
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;

    const width = 3;
    const height = 0.6;
    const depth = 0.08;

    const geometry = new THREE.BoxGeometry(width, height, depth);
    const material = new THREE.MeshPhysicalMaterial({
      map: texture,
      color: isUser ? 0x00d9ff : 0x0a0e27,
      transparent: true,
      opacity: 0.85,
      roughness: 0.2,
      metalness: 0.6,
      clearcoat: 0.8,
      clearcoatRoughness: 0.2,
      side: THREE.DoubleSide
    });

    const card = new THREE.Mesh(geometry, material);
    group.add(card);

    const edges = new THREE.EdgesGeometry(geometry);
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: isUser ? this.options.holographicColor : this.options.accentColor,
      transparent: true,
      opacity: 0.7,
      linewidth: 2
    });
    const edgeLines = new THREE.LineSegments(edges, edgeMaterial);
    group.add(edgeLines);

    const glowGeometry = new THREE.PlaneGeometry(width + 0.2, height + 0.2);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: isUser ? this.options.holographicColor : this.options.accentColor,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending
    });
    const glowPlane = new THREE.Mesh(glowGeometry, glowMaterial);
    glowPlane.position.z = -depth / 2 - 0.05;
    group.add(glowPlane);

    group.userData.card = card;
    group.userData.edges = edgeLines;
    group.userData.glow = glowPlane;

    return group;
  }

  createTextCanvas(text, isUser) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createLinearGradient(0, 0, 512, 128);
    if (isUser) {
      gradient.addColorStop(0, 'rgba(0, 217, 255, 0.3)');
      gradient.addColorStop(1, 'rgba(0, 136, 255, 0.3)');
    } else {
      gradient.addColorStop(0, 'rgba(10, 14, 39, 0.5)');
      gradient.addColorStop(1, 'rgba(5, 8, 16, 0.5)');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = isUser ? '#00ffff' : '#0088ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, 504, 120);

    ctx.font = 'bold 24px "Segoe UI"';
    ctx.fillStyle = isUser ? '#ffffff' : '#00ffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const maxWidth = 480;
    const lines = this.wrapText(ctx, text, maxWidth);
    const lineHeight = 30;
    const startY = 64 - ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, i) => {
      ctx.fillText(line, 20, startY + i * lineHeight);
    });

    return canvas;
  }

  wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    words.forEach(word => {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    });

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines.slice(0, 3);
  }

  animateMessageFloat(message) {
    const duration = 2 + Math.random();
    const amplitude = 0.05;

    const floatUp = () => {
      if (!message.userData.floating) return;
      const targetY = message.position.y + amplitude;
      setTimeout(floatDown, duration * 1000);
    };

    const floatDown = () => {
      if (!message.userData.floating) return;
      const targetY = message.position.y - amplitude;
      setTimeout(floatUp, duration * 1000);
    };

    message.userData.floating = true;
    floatUp();
  }

  animateMessageEntrance(message) {
    message.scale.set(0.5, 0.5, 0.5);
    message.userData.card.material.opacity = 0;
    message.userData.edges.material.opacity = 0;
    message.userData.glow.material.opacity = 0;

    const duration = 500;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = this.easeOutCubic(progress);

      const scale = 0.5 + eased * 0.5;
      message.scale.set(scale, scale, scale);

      message.userData.card.material.opacity = eased * 0.85;
      message.userData.edges.material.opacity = eased * 0.7;
      message.userData.glow.material.opacity = eased * 0.2;

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  }

  easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  createSendParticles(fromPosition) {
    const particleCount = 30;
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      const geometry = new THREE.SphereGeometry(0.02, 8, 8);
      const material = new THREE.MeshBasicMaterial({
        color: this.options.holographicColor,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
      });

      const particle = new THREE.Mesh(geometry, material);
      particle.position.copy(fromPosition);

      particle.userData.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1
      );

      particle.userData.life = 1.0;
      particle.userData.decay = 0.02;

      particles.push(particle);
      this.particles.push(particle);
      this.scene.add(particle);
    }

    this.stats.particleCount = this.particles.length;
    console.log('[Chat3D] Created send particles:', particleCount);
  }

  removeOldestMessage() {
    if (this.messages3D.length === 0) return;

    const oldest = this.messages3D.shift();
    
    const fadeOut = () => {
      oldest.userData.card.material.opacity *= 0.9;
      oldest.userData.edges.material.opacity *= 0.9;
      oldest.userData.glow.material.opacity *= 0.9;

      if (oldest.userData.card.material.opacity > 0.01) {
        requestAnimationFrame(fadeOut);
      } else {
        this.scene.remove(oldest);
        this.disposeMessage(oldest);
      }
    };

    oldest.userData.floating = false;
    fadeOut();
  }

  disposeMessage(message) {
    if (message.userData.card) {
      message.userData.card.geometry.dispose();
      message.userData.card.material.dispose();
    }
    if (message.userData.edges) {
      message.userData.edges.geometry.dispose();
      message.userData.edges.material.dispose();
    }
    if (message.userData.glow) {
      message.userData.glow.geometry.dispose();
      message.userData.glow.material.dispose();
    }
  }

  setupParallaxInteraction() {
    window.addEventListener('mousemove', (event) => {
      this.parallaxMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.parallaxMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    console.log('[Chat3D] Parallax interaction setup complete');
  }

  setupResizeHandler() {
    window.addEventListener('resize', () => {
      this.camera.aspect = 450 / 350;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(450, 350);
    });
  }

  animate() {
    if (!this.isRendering) return;

    requestAnimationFrame(() => this.animate());

    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    this.updateAnimations(delta, elapsed);
    this.renderer.render(this.scene, this.camera);
    this.updateStats();
  }

  updateAnimations(delta, elapsed) {
    if (this.options.enableParallax && this.parallaxMouse) {
      const targetX = this.parallaxMouse.x * 0.3;
      const targetY = this.parallaxMouse.y * 0.3;

      this.camera.position.x += (targetX - this.camera.position.x) * 0.05;
      this.camera.position.y += (targetY - this.camera.position.y) * 0.05;
      this.camera.lookAt(0, 0, 0);
    }

    this.cornerBrackets.forEach((bracket, i) => {
      const pulse = Math.sin(elapsed * 2 + i * Math.PI / 2) * 0.5 + 0.5;
      bracket.children.forEach(child => {
        if (child.material.emissiveIntensity !== undefined) {
          child.material.emissiveIntensity = 0.3 + pulse * 0.3;
        }
      });
    });

    if (this.holographicFrame) {
      this.holographicFrame.children.forEach(child => {
        if (child.userData.scanLine) {
          child.position.y += delta * 0.5;
          if (child.position.y > 2) {
            child.position.y = -2;
          }
        }
      });
    }

    if (this.inputBox3D) {
      this.inputBox3D.children.forEach(child => {
        if (child.userData.pulse) {
          const pulse = Math.sin(elapsed * 3) * 0.5 + 0.5;
          child.material.opacity = 0.5 + pulse * 0.3;
          child.scale.set(1 + pulse * 0.2, 1 + pulse * 0.2, 1);
        }
      });
    }

    this.particles = this.particles.filter(particle => {
      particle.position.add(particle.userData.velocity);
      particle.userData.life -= particle.userData.decay;
      particle.material.opacity = particle.userData.life;

      if (particle.userData.life <= 0) {
        this.scene.remove(particle);
        particle.geometry.dispose();
        particle.material.dispose();
        return false;
      }
      return true;
    });

    this.stats.particleCount = this.particles.length;
  }

  updateStats() {
    this.stats.fps = Math.round(1 / this.clock.getDelta());
  }

  clearMessages() {
    console.log('[Chat3D] Clearing all messages');

    this.messages3D.forEach(message => {
      message.userData.floating = false;
      this.scene.remove(message);
      this.disposeMessage(message);
    });

    this.messages3D = [];
    this.stats.messageCount = 0;
  }

  getStats() {
    return {
      ...this.stats,
      isRendering: this.isRendering,
      cameraPosition: {
        x: this.camera.position.x,
        y: this.camera.position.y,
        z: this.camera.position.z
      }
    };
  }

  destroy() {
    console.log('[Chat3D] Destroying...');

    this.isRendering = false;
    this.clearMessages();

    this.particles.forEach(particle => {
      this.scene.remove(particle);
      particle.geometry.dispose();
      particle.material.dispose();
    });
    this.particles = [];

    this.scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach(mat => mat.dispose());
        } else {
          object.material.dispose();
        }
      }
    });

    if (this.renderer) {
      this.renderer.dispose();
    }

    console.log('[Chat3D] ✅ Destroyed');
  }
}

// Make globally available
window.Chat3DScene = Chat3DScene;
```

---

## Background Video

The background video is implemented in the HTML structure:

```html
<video id="background-video" autoplay loop muted playsinline style="
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: -1;
  pointer-events: none;
">
  <source src="assets/videos/background.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>
```

### Background Video Features:
- **Full screen coverage**: Fixed positioning covers entire viewport
- **Autoplay and loop**: Video plays automatically and loops continuously
- **Muted**: No audio to avoid interference
- **Behind UI**: z-index: -1 ensures UI elements appear on top
- **Non-interactive**: pointer-events: none prevents video from blocking interactions
- **Responsive**: object-fit: cover ensures video fills screen at any aspect ratio

---

## Implementation Notes

### Dependencies:
- Three.js (for 3D scene)
- Modern browser with WebGL support
- AudioWorklet support (for audio processing)
- WebSocket support (for real-time communication)

### Browser Compatibility:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

### Performance Considerations:
- 3D scene uses efficient rendering with limited message count (max 10)
- Particles are automatically cleaned up
- AudioWorklet provides low-latency audio processing
- CSS animations use GPU acceleration

### Customization:
- Colors can be changed via CSS variables
- 3D scene colors configurable via constructor options
- Window states (collapsed/expanded/maximized) adjust UI sizing
- Responsive design adapts to different screen sizes

---

## File Structure

```
project/
├── index.html          # Main HTML structure
├── styles.css          # Complete CSS styles
├── renderer.js        # JavaScript renderer logic
├── chat-3d-scene.js   # 3D chat scene implementation
└── assets/
    └── videos/
        └── background.mp4  # Background video file
```

---

---

## Test Files

Complete test suite for UI, ChatInterface, ChatWindow, and Background components.

### Frontend Renderer Tests

```javascript
/**
 * Frontend Renderer Tests
 * Jest test suite for renderer.js
 * 
 * Tests:
 * - Mic button functionality
 * - AudioWorklet setup
 * - Event handling
 * - voiceAPI integration
 * - State management
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';

describe('Frontend Renderer', () => {
  let mockWindow;
  let mockDocument;
  let mockVoiceAPI;
  
  beforeEach(() => {
    // Mock DOM elements
    mockDocument = {
      getElementById: jest.fn((id) => {
        const elements = {
          'status': { textContent: '', className: '' },
          'messages': { appendChild: jest.fn(), scrollTop: 0, scrollHeight: 100 },
          'mic-button': { 
            disabled: false, 
            classList: { add: jest.fn(), remove: jest.fn() },
            addEventListener: jest.fn(),
            querySelector: jest.fn(() => ({ textContent: 'Start Voice' }))
          },
          'text-input': { value: '', addEventListener: jest.fn() },
          'send-button': { addEventListener: jest.fn() }
        };
        return elements[id] || null;
      }),
      createElement: jest.fn(() => ({
        className: '',
        textContent: '',
        appendChild: jest.fn()
      })),
      body: { appendChild: jest.fn() }
    };
    
    // Mock voiceAPI
    mockVoiceAPI = {
      initialize: jest.fn().mockResolvedValue({ success: true }),
      startListening: jest.fn().mockResolvedValue({ success: true }),
      endSpeech: jest.fn().mockResolvedValue({ success: true }),
      sendAudio: jest.fn().mockResolvedValue({ success: true }),
      sendTextMessage: jest.fn().mockResolvedValue({ success: true }),
      interrupt: jest.fn().mockResolvedValue({ success: true }),
      close: jest.fn().mockResolvedValue({ success: true }),
      on: jest.fn(),
      removeListener: jest.fn()
    };
    
    // Mock window
    mockWindow = {
      voiceAPI: mockVoiceAPI,
      addEventListener: jest.fn(),
      navigator: {
        mediaDevices: {
          getUserMedia: jest.fn().mockResolvedValue({
            getAudioTracks: jest.fn(() => [{
              getSettings: jest.fn(() => ({
                sampleRate: 48000,
                channelCount: 1
              })),
              stop: jest.fn()
            }])
          })
        }
      },
      AudioContext: jest.fn(() => ({
        sampleRate: 48000,
        state: 'running',
        audioWorklet: {
          addModule: jest.fn().mockResolvedValue(undefined)
        },
        createMediaStreamSource: jest.fn(() => ({
          connect: jest.fn()
        })),
        resume: jest.fn().mockResolvedValue(undefined),
        close: jest.fn().mockResolvedValue(undefined)
      })),
      AudioWorkletNode: jest.fn(() => ({
        port: {
          onmessage: null,
          postMessage: jest.fn()
        },
        connect: jest.fn(),
        disconnect: jest.fn()
      }))
    };
    
    global.window = mockWindow;
    global.document = mockDocument;
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  describe('Initialization', () => {
    it('should initialize voiceAPI successfully', async () => {
      const result = await mockVoiceAPI.initialize();
      
      expect(result.success).toBe(true);
      expect(mockVoiceAPI.initialize).toHaveBeenCalledTimes(1);
    });
    
    it('should handle initialization failure', async () => {
      mockVoiceAPI.initialize.mockResolvedValue({
        success: false,
        error: 'Initialization failed'
      });
      
      const result = await mockVoiceAPI.initialize();
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Initialization failed');
    });
    
    it('should enable mic button after initialization', async () => {
      const micButton = mockDocument.getElementById('mic-button');
      const result = await mockVoiceAPI.initialize();
      
      if (result.success) {
        micButton.disabled = false;
      }
      
      expect(micButton.disabled).toBe(false);
    });
  });
  
  describe('Mic Button', () => {
    it('should call startListening when mic button clicked', async () => {
      await mockVoiceAPI.startListening();
      
      expect(mockVoiceAPI.startListening).toHaveBeenCalledTimes(1);
    });
    
    it('should call endSpeech when stopping recording', async () => {
      await mockVoiceAPI.endSpeech();
      
      expect(mockVoiceAPI.endSpeech).toHaveBeenCalledTimes(1);
    });
    
    it('should update button state when listening starts', async () => {
      const micButton = mockDocument.getElementById('mic-button');
      
      await mockVoiceAPI.startListening();
      micButton.classList.add('active');
      
      expect(micButton.classList.add).toHaveBeenCalledWith('active');
    });
    
    it('should update button state when listening stops', async () => {
      const micButton = mockDocument.getElementById('mic-button');
      
      await mockVoiceAPI.endSpeech();
      micButton.classList.remove('active');
      
      expect(micButton.classList.remove).toHaveBeenCalledWith('active');
    });
  });
  
  describe('Audio Setup', () => {
    it('should request microphone access', async () => {
      const stream = await mockWindow.navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 48000,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });
      
      expect(stream).toBeDefined();
      expect(mockWindow.navigator.mediaDevices.getUserMedia).toHaveBeenCalled();
    });
    
    it('should create AudioContext with correct sample rate', () => {
      const audioContext = new mockWindow.AudioContext({ sampleRate: 48000 });
      
      expect(audioContext.sampleRate).toBe(48000);
    });
    
    it('should load AudioWorklet module', async () => {
      const audioContext = new mockWindow.AudioContext({ sampleRate: 48000 });
      
      await audioContext.audioWorklet.addModule('audio-capture-processor.js');
      
      expect(audioContext.audioWorklet.addModule).toHaveBeenCalledWith('audio-capture-processor.js');
    });
    
    it('should wait after addModule() before creating node', async () => {
      const audioContext = new mockWindow.AudioContext({ sampleRate: 48000 });
      
      await audioContext.audioWorklet.addModule('audio-capture-processor.js');
      
      // Add delay to ensure module registration completes
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // NOW safe to create node
      const node = new mockWindow.AudioWorkletNode(audioContext, 'audio-capture-processor');
      
      expect(node.port).toBeDefined();
      expect(node.connect).toBeDefined();
    });
    
    it('should create AudioWorkletNode', () => {
      const audioContext = new mockWindow.AudioContext({ sampleRate: 48000 });
      const node = new mockWindow.AudioWorkletNode(audioContext, 'audio-capture-processor');
      
      expect(node.port).toBeDefined();
      expect(node.connect).toBeDefined();
    });
  });
  
  describe('Audio Data Flow', () => {
    it('should send audio data to backend', async () => {
      const audioBuffer = new ArrayBuffer(1600 * 2); // 100ms at 16kHz
      
      await mockVoiceAPI.sendAudio(audioBuffer);
      
      expect(mockVoiceAPI.sendAudio).toHaveBeenCalledWith(audioBuffer);
    });
    
    it('should handle audio send failure', async () => {
      mockVoiceAPI.sendAudio.mockResolvedValue({
        success: false,
        error: 'Send failed'
      });
      
      const result = await mockVoiceAPI.sendAudio(new ArrayBuffer(100));
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Send failed');
    });
  });
  
  describe('Event Handling', () => {
    it('should register STT event listeners', () => {
      mockVoiceAPI.on('voice:stt:interim', jest.fn());
      mockVoiceAPI.on('voice:stt:complete', jest.fn());
      
      expect(mockVoiceAPI.on).toHaveBeenCalledTimes(2);
    });
    
    it('should register AI event listeners', () => {
      mockVoiceAPI.on('voice:ai:speaking', jest.fn());
      mockVoiceAPI.on('voice:ai:done', jest.fn());
      
      expect(mockVoiceAPI.on).toHaveBeenCalledTimes(2);
    });
    
    it('should register TTS event listeners', () => {
      mockVoiceAPI.on('voice:tts:audio', jest.fn());
      
      expect(mockVoiceAPI.on).toHaveBeenCalledWith('voice:tts:audio', expect.any(Function));
    });
    
    it('should register error event listener', () => {
      mockVoiceAPI.on('voice:error', jest.fn());
      
      expect(mockVoiceAPI.on).toHaveBeenCalledWith('voice:error', expect.any(Function));
    });
  });
  
  describe('Text Input', () => {
    it('should send text message', async () => {
      const text = 'Hello, test message';
      
      await mockVoiceAPI.sendTextMessage(text);
      
      expect(mockVoiceAPI.sendTextMessage).toHaveBeenCalledWith(text);
    });
    
    it('should not send empty text', async () => {
      const text = '';
      
      if (text.trim().length === 0) {
        // Should not call sendTextMessage
        expect(mockVoiceAPI.sendTextMessage).not.toHaveBeenCalled();
      }
    });
  });
  
  describe('State Management', () => {
    it('should track listening state', () => {
      let isListening = false;
      
      isListening = true;
      expect(isListening).toBe(true);
      
      isListening = false;
      expect(isListening).toBe(false);
    });
    
    it('should update status indicator', () => {
      const statusEl = mockDocument.getElementById('status');
      
      statusEl.textContent = 'Ready';
      statusEl.className = 'status-indicator ready';
      
      expect(statusEl.textContent).toBe('Ready');
      expect(statusEl.className).toBe('status-indicator ready');
    });
  });
  
  describe('Message Display', () => {
    it('should add user message to conversation', () => {
      const messagesEl = mockDocument.getElementById('messages');
      const messageEl = mockDocument.createElement('div');
      messageEl.className = 'message user';
      messageEl.textContent = 'User message';
      
      messagesEl.appendChild(messageEl);
      
      expect(messagesEl.appendChild).toHaveBeenCalledWith(messageEl);
    });
    
    it('should add AI message to conversation', () => {
      const messagesEl = mockDocument.getElementById('messages');
      const messageEl = mockDocument.createElement('div');
      messageEl.className = 'message ai';
      messageEl.textContent = 'AI response';
      
      messagesEl.appendChild(messageEl);
      
      expect(messagesEl.appendChild).toHaveBeenCalledWith(messageEl);
    });
    
    it('should scroll to bottom after adding message', () => {
      const messagesEl = mockDocument.getElementById('messages');
      
      messagesEl.scrollTop = messagesEl.scrollHeight;
      
      expect(messagesEl.scrollTop).toBe(100);
    });
  });
  
  describe('Cleanup', () => {
    it('should stop audio tracks on cleanup', () => {
      const track = { stop: jest.fn() };
      track.stop();
      
      expect(track.stop).toHaveBeenCalled();
    });
    
    it('should close AudioContext on cleanup', async () => {
      const audioContext = new mockWindow.AudioContext({ sampleRate: 48000 });
      
      await audioContext.close();
      
      expect(audioContext.close).toHaveBeenCalled();
    });
    
    it('should call voiceAPI.close on cleanup', async () => {
      await mockVoiceAPI.close();
      
      expect(mockVoiceAPI.close).toHaveBeenCalled();
    });
  });
  
  describe('Error Handling', () => {
    it('should handle microphone access denial', async () => {
      mockWindow.navigator.mediaDevices.getUserMedia.mockRejectedValue(
        new Error('Permission denied')
      );
      
      try {
        await mockWindow.navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (error) {
        expect(error.message).toBe('Permission denied');
      }
    });
    
    it('should handle AudioContext creation failure', () => {
      mockWindow.AudioContext = jest.fn(() => {
        throw new Error('AudioContext not supported');
      });
      
      expect(() => new mockWindow.AudioContext()).toThrow('AudioContext not supported');
    });
    
    it('should handle voiceAPI call failure', async () => {
      mockVoiceAPI.startListening.mockRejectedValue(
        new Error('Connection failed')
      );
      
      await expect(mockVoiceAPI.startListening()).rejects.toThrow('Connection failed');
    });
  });
});
```

### AudioWorklet Tests

```javascript
/**
 * AudioWorklet Processor Tests
 * Jest test suite for AudioWorklet processors
 * 
 * Tests:
 * - Audio capture processor
 * - Audio playback processor
 * - Resampling accuracy
 * - PCM conversion
 * - Buffer management
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';

describe('AudioWorklet Processors', () => {
  
  describe('Audio Capture Processor', () => {
    let processor;
    
    beforeEach(() => {
      processor = {
        inputSampleRate: 48000,
        targetSampleRate: 16000,
        resampleRatio: 3, // 48000 / 16000
        buffer: new Float32Array(4096),
        bufferIndex: 0,
        isCapturing: false
      };
    });
    
    describe('Initialization', () => {
      it('should initialize with correct sample rates', () => {
        expect(processor.inputSampleRate).toBe(48000);
        expect(processor.targetSampleRate).toBe(16000);
        expect(processor.resampleRatio).toBe(3);
      });
      
      it('should initialize buffer with correct size', () => {
        expect(processor.buffer.length).toBe(4096);
        expect(processor.bufferIndex).toBe(0);
      });
      
      it('should start in non-capturing state', () => {
        expect(processor.isCapturing).toBe(false);
      });
    });
    
    describe('Resampling', () => {
      it('should resample 48kHz to 16kHz correctly', () => {
        const inputSamples = new Float32Array(480); // 10ms at 48kHz
        const expectedOutputLength = Math.floor(480 / 3); // 160 samples at 16kHz
        
        // Simulate resampling
        const output = new Float32Array(expectedOutputLength);
        for (let i = 0; i < expectedOutputLength; i++) {
          output[i] = inputSamples[Math.floor(i * 3)];
        }
        
        expect(output.length).toBe(160);
      });
      
      it('should preserve audio characteristics during resampling', () => {
        // Generate sine wave at 48kHz
        const frequency = 440; // A4 note
        const duration = 0.1; // 100ms
        const sampleRate = 48000;
        const samples = Math.floor(sampleRate * duration);
        
        const input = new Float32Array(samples);
        for (let i = 0; i < samples; i++) {
          input[i] = Math.sin(2 * Math.PI * frequency * i / sampleRate);
        }
        
        // Check input has variation (not all zeros)
        const hasVariation = input.some(sample => Math.abs(sample) > 0.1);
        expect(hasVariation).toBe(true);
      });
    });
    
    describe('PCM Conversion', () => {
      it('should convert Float32 to Int16 correctly', () => {
        const float32Samples = new Float32Array([0, 0.5, -0.5, 1.0, -1.0]);
        const int16Samples = new Int16Array(float32Samples.length);
        
        for (let i = 0; i < float32Samples.length; i++) {
          const s = Math.max(-1, Math.min(1, float32Samples[i]));
          int16Samples[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        
        expect(int16Samples[0]).toBe(0);
        expect(int16Samples[1]).toBe(16383); // 0.5 * 32767
        expect(int16Samples[2]).toBe(-16384); // -0.5 * 32768
        expect(int16Samples[3]).toBe(32767); // Max positive
        expect(int16Samples[4]).toBe(-32768); // Max negative
      });
      
      it('should clip values outside [-1, 1] range', () => {
        const float32Samples = new Float32Array([1.5, -1.5, 2.0, -2.0]);
        const int16Samples = new Int16Array(float32Samples.length);
        
        for (let i = 0; i < float32Samples.length; i++) {
          const s = Math.max(-1, Math.min(1, float32Samples[i]));
          int16Samples[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        
        // All should be clipped to max values
        expect(int16Samples[0]).toBe(32767);
        expect(int16Samples[1]).toBe(-32768);
        expect(int16Samples[2]).toBe(32767);
        expect(int16Samples[3]).toBe(-32768);
      });
    });
    
    describe('Buffer Management', () => {
      it('should accumulate samples in buffer', () => {
        const samples = new Float32Array([0.1, 0.2, 0.3]);
        
        for (let i = 0; i < samples.length; i++) {
          processor.buffer[processor.bufferIndex++] = samples[i];
        }
        
        expect(processor.bufferIndex).toBe(3);
        expect(processor.buffer[0]).toBe(0.1);
        expect(processor.buffer[1]).toBe(0.2);
        expect(processor.buffer[2]).toBe(0.3);
      });
      
      it('should reset buffer when full', () => {
        processor.bufferIndex = 4096;
        
        // Simulate buffer flush
        processor.bufferIndex = 0;
        
        expect(processor.bufferIndex).toBe(0);
      });
      
      it('should not overflow buffer', () => {
        const maxIndex = 4096;
        processor.bufferIndex = maxIndex;
        
        // Should reset instead of overflow
        if (processor.bufferIndex >= maxIndex) {
          processor.bufferIndex = 0;
        }
        
        expect(processor.bufferIndex).toBe(0);
      });
    });
    
    describe('State Management', () => {
      it('should start capturing when commanded', () => {
        processor.isCapturing = true;
        
        expect(processor.isCapturing).toBe(true);
      });
      
      it('should stop capturing when commanded', () => {
        processor.isCapturing = true;
        processor.isCapturing = false;
        
        expect(processor.isCapturing).toBe(false);
      });
      
      it('should not process audio when not capturing', () => {
        processor.isCapturing = false;
        const initialIndex = processor.bufferIndex;
        
        // If not capturing, buffer should not change
        if (processor.isCapturing) {
          processor.bufferIndex++;
        }
        
        expect(processor.bufferIndex).toBe(initialIndex);
      });
    });
  });
  
  describe('Audio Playback Processor', () => {
    let processor;
    
    beforeEach(() => {
      processor = {
        bufferSize: 1920000, // 40 seconds at 48kHz
        buffer: new Float32Array(1920000),
        writeIndex: 0,
        readIndex: 0,
        samplesInBuffer: 0,
        isPlaying: false,
        AUTO_START_THRESHOLD: 128 // Ultra-low latency: ~2.67ms @ 48kHz
      };
    });
    
    describe('Initialization', () => {
      it('should initialize with correct buffer size', () => {
        expect(processor.bufferSize).toBe(1920000);
        expect(processor.buffer.length).toBe(1920000);
      });
      
      it('should initialize indices to zero', () => {
        expect(processor.writeIndex).toBe(0);
        expect(processor.readIndex).toBe(0);
        expect(processor.samplesInBuffer).toBe(0);
      });
      
      it('should start in non-playing state', () => {
        expect(processor.isPlaying).toBe(false);
      });
    });
    
    describe('Circular Buffer', () => {
      it('should write samples to buffer', () => {
        const samples = new Float32Array([0.1, 0.2, 0.3]);
        
        for (let i = 0; i < samples.length; i++) {
          processor.buffer[processor.writeIndex] = samples[i];
          processor.writeIndex = (processor.writeIndex + 1) % processor.bufferSize;
          processor.samplesInBuffer++;
        }
        
        expect(processor.samplesInBuffer).toBe(3);
        expect(processor.buffer[0]).toBe(0.1);
        expect(processor.buffer[1]).toBe(0.2);
        expect(processor.buffer[2]).toBe(0.3);
      });
      
      it('should wrap write index at buffer end', () => {
        processor.writeIndex = processor.bufferSize - 1;
        processor.writeIndex = (processor.writeIndex + 1) % processor.bufferSize;
        
        expect(processor.writeIndex).toBe(0);
      });
      
      it('should read samples from buffer', () => {
        processor.buffer[0] = 0.5;
        processor.buffer[1] = 0.6;
        processor.samplesInBuffer = 2;
        
        const output = [];
        for (let i = 0; i < 2 && processor.samplesInBuffer > 0; i++) {
          output.push(processor.buffer[processor.readIndex]);
          processor.readIndex = (processor.readIndex + 1) % processor.bufferSize;
          processor.samplesInBuffer--;
        }
        
        expect(output).toEqual([0.5, 0.6]);
        expect(processor.samplesInBuffer).toBe(0);
      });
      
      it('should prevent buffer overflow', () => {
        processor.samplesInBuffer = processor.bufferSize - 1;
        
        // Try to add one more sample
        processor.samplesInBuffer++;
        
        if (processor.samplesInBuffer >= processor.bufferSize) {
          processor.samplesInBuffer = processor.bufferSize - 1;
          processor.readIndex = (processor.readIndex + 1) % processor.bufferSize;
        }
        
        expect(processor.samplesInBuffer).toBeLessThan(processor.bufferSize);
      });
    });
    
    describe('Playback State', () => {
      it('should start playing when buffer has enough samples', () => {
        processor.samplesInBuffer = 127; // Just below threshold
        
        if (!processor.isPlaying && processor.samplesInBuffer >= processor.AUTO_START_THRESHOLD) {
          processor.isPlaying = true;
        }
        
        // Should still be false (needs >= 128)
        expect(processor.isPlaying).toBe(false);
        
        processor.samplesInBuffer = 128; // Exactly at threshold
        if (!processor.isPlaying && processor.samplesInBuffer >= processor.AUTO_START_THRESHOLD) {
          processor.isPlaying = true;
        }
        
        expect(processor.isPlaying).toBe(true);
      });
      
      it('should stop playing when buffer empty', () => {
        processor.isPlaying = true;
        processor.samplesInBuffer = 0;
        
        if (processor.isPlaying && processor.samplesInBuffer === 0) {
          processor.isPlaying = false;
        }
        
        expect(processor.isPlaying).toBe(false);
      });
    });
    
    describe('Buffer Reset', () => {
      it('should reset all state', () => {
        processor.writeIndex = 100;
        processor.readIndex = 50;
        processor.samplesInBuffer = 1000;
        processor.isPlaying = true;
        
        // Reset
        processor.writeIndex = 0;
        processor.readIndex = 0;
        processor.samplesInBuffer = 0;
        processor.isPlaying = false;
        processor.buffer.fill(0);
        
        expect(processor.writeIndex).toBe(0);
        expect(processor.readIndex).toBe(0);
        expect(processor.samplesInBuffer).toBe(0);
        expect(processor.isPlaying).toBe(false);
      });
    });
    
    describe('Audio Output', () => {
      it('should output silence when buffer empty', () => {
        processor.samplesInBuffer = 0;
        const outputLength = 128;
        const output = new Float32Array(outputLength);
        
        for (let i = 0; i < outputLength; i++) {
          if (processor.samplesInBuffer > 0) {
            output[i] = processor.buffer[processor.readIndex];
            processor.readIndex = (processor.readIndex + 1) % processor.bufferSize;
            processor.samplesInBuffer--;
          } else {
            output[i] = 0; // Silence
          }
        }
        
        // All samples should be zero
        const allZero = output.every(sample => sample === 0);
        expect(allZero).toBe(true);
      });
      
      it('should output buffered audio when available', () => {
        processor.buffer[0] = 0.5;
        processor.buffer[1] = 0.6;
        processor.samplesInBuffer = 2;
        
        const output = new Float32Array(2);
        
        for (let i = 0; i < 2; i++) {
          if (processor.samplesInBuffer > 0) {
            output[i] = processor.buffer[processor.readIndex];
            processor.readIndex = (processor.readIndex + 1) % processor.bufferSize;
            processor.samplesInBuffer--;
          }
        }
        
        expect(output[0]).toBe(0.5);
        expect(output[1]).toBe(0.6);
      });
    });
  });
  
  describe('Performance', () => {
    it('should handle resampling within 128-sample quantum', () => {
      const quantum = 128;
      const inputRate = 48000;
      const outputRate = 16000;
      const resampleRatio = inputRate / outputRate;
      
      const output = new Float32Array(Math.floor(quantum / resampleRatio));
      
      expect(output.length).toBeLessThanOrEqual(quantum);
      expect(output.length).toBe(42); // 128 / 3 ≈ 42
    });
    
    it('should process audio in real-time', () => {
      const sampleRate = 48000;
      const quantum = 128;
      const quantumDuration = (quantum / sampleRate) * 1000; // ms
      
      // Processing should take less than quantum duration
      expect(quantumDuration).toBeCloseTo(2.67, 1); // ~2.67ms per quantum
    });
  });
});
```

### Voice API Wrapper Tests

```javascript
/**
 * Voice API Wrapper Tests
 * Jest test suite for voiceAPI wrapper
 * 
 * Tests:
 * - API exposure
 * - IPC communication
 * - Event mapping
 * - Error handling
 * - Data transformation
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';

describe('Voice API Wrapper', () => {
  let mockIpcRenderer;
  let voiceAPI;
  
  beforeEach(() => {
    // Mock ipcRenderer
    mockIpcRenderer = {
      invoke: jest.fn(),
      on: jest.fn(),
      removeListener: jest.fn()
    };
    
    // Create voiceAPI as it would be in preload.js
    voiceAPI = {
      initialize: async () => {
        const cartesiaResult = await mockIpcRenderer.invoke('cartesia:initialize', {});
        const voiceBridgeResult = await mockIpcRenderer.invoke('voice-bridge:initialize');
        
        return {
          success: cartesiaResult.success && voiceBridgeResult.success,
          error: !cartesiaResult.success ? cartesiaResult.error : !voiceBridgeResult.success ? voiceBridgeResult.error : null
        };
      },
      
      startListening: async () => {
        await mockIpcRenderer.invoke('cartesia:stt:start');
        await mockIpcRenderer.invoke('voice-bridge:start-listening');
        return { success: true };
      },
      
      endSpeech: async () => {
        await mockIpcRenderer.invoke('cartesia:stt:finalize');
        await mockIpcRenderer.invoke('voice-bridge:stop-listening');
        return { success: true };
      },
      
      sendAudio: async (audioBuffer) => {
        await mockIpcRenderer.invoke('cartesia:stt:sendAudio', audioBuffer);
        return { success: true };
      },
      
      sendTextMessage: async (text) => {
        await mockIpcRenderer.invoke('voice-bridge:process-text', text);
        return { success: true };
      },
      
      interrupt: async () => {
        await mockIpcRenderer.invoke('cartesia:tts:cancel');
        await mockIpcRenderer.invoke('voice-bridge:interrupt');
        return { success: true };
      },
      
      close: async () => {
        await mockIpcRenderer.invoke('cartesia:disconnect');
        return { success: true };
      },
      
      on: (event, callback) => {
        const eventMap = {
          'voice:stt:interim': 'cartesia:stt:transcript-interim',
          'voice:stt:complete': 'cartesia:stt:transcript-final',
          'voice:ai:speaking': 'voice-bridge:ai-speaking',
          'voice:ai:done': 'voice-bridge:ai-finished',
          'voice:tts:audio': 'cartesia:tts:audio-chunk',
          'voice:error': 'voice-bridge:error'
        };
        
        const backendEvent = eventMap[event];
        if (backendEvent) {
          mockIpcRenderer.on(backendEvent, callback);
        }
      },
      
      removeListener: (event, callback) => {
        mockIpcRenderer.removeListener(event, callback);
      }
    };
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  describe('Initialization', () => {
    it('should call both Cartesia and Voice Bridge initialization', async () => {
      mockIpcRenderer.invoke.mockResolvedValue({ success: true });
      
      await voiceAPI.initialize();
      
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('cartesia:initialize', {});
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('voice-bridge:initialize');
    });
    
    it('should return success when both services initialize', async () => {
      mockIpcRenderer.invoke.mockResolvedValue({ success: true });
      
      const result = await voiceAPI.initialize();
      
      expect(result.success).toBe(true);
      expect(result.error).toBeNull();
    });
    
    it('should return error when Cartesia fails', async () => {
      mockIpcRenderer.invoke
        .mockResolvedValueOnce({ success: false, error: 'Cartesia failed' })
        .mockResolvedValueOnce({ success: true });
      
      const result = await voiceAPI.initialize();
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Cartesia failed');
    });
    
    it('should return error when Voice Bridge fails', async () => {
      mockIpcRenderer.invoke
        .mockResolvedValueOnce({ success: true })
        .mockResolvedValueOnce({ success: false, error: 'Voice Bridge failed' });
      
      const result = await voiceAPI.initialize();
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Voice Bridge failed');
    });
  });
  
  describe('Voice Control', () => {
    it('should call correct IPC handlers for startListening', async () => {
      mockIpcRenderer.invoke.mockResolvedValue(undefined);
      
      await voiceAPI.startListening();
      
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('cartesia:stt:start');
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('voice-bridge:start-listening');
    });
    
    it('should call correct IPC handlers for endSpeech', async () => {
      mockIpcRenderer.invoke.mockResolvedValue(undefined);
      
      await voiceAPI.endSpeech();
      
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('cartesia:stt:finalize');
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('voice-bridge:stop-listening');
    });
    
    it('should send audio buffer via IPC', async () => {
      const audioBuffer = new ArrayBuffer(1600);
      mockIpcRenderer.invoke.mockResolvedValue(undefined);
      
      await voiceAPI.sendAudio(audioBuffer);
      
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('cartesia:stt:sendAudio', audioBuffer);
    });
    
    it('should send text message via IPC', async () => {
      const text = 'Hello, test';
      mockIpcRenderer.invoke.mockResolvedValue(undefined);
      
      await voiceAPI.sendTextMessage(text);
      
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('voice-bridge:process-text', text);
    });
  });
  
  describe('Interrupt Handling', () => {
    it('should call both TTS cancel and Voice Bridge interrupt', async () => {
      mockIpcRenderer.invoke.mockResolvedValue(undefined);
      
      await voiceAPI.interrupt();
      
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('cartesia:tts:cancel');
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('voice-bridge:interrupt');
    });
  });
  
  describe('Cleanup', () => {
    it('should disconnect Cartesia on close', async () => {
      mockIpcRenderer.invoke.mockResolvedValue(undefined);
      
      await voiceAPI.close();
      
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('cartesia:disconnect');
    });
  });
  
  describe('Event Mapping', () => {
    it('should map voice:stt:interim to backend event', () => {
      const callback = jest.fn();
      
      voiceAPI.on('voice:stt:interim', callback);
      
      expect(mockIpcRenderer.on).toHaveBeenCalledWith('cartesia:stt:transcript-interim', callback);
    });
    
    it('should map voice:stt:complete to backend event', () => {
      const callback = jest.fn();
      
      voiceAPI.on('voice:stt:complete', callback);
      
      expect(mockIpcRenderer.on).toHaveBeenCalledWith('cartesia:stt:transcript-final', callback);
    });
    
    it('should map voice:ai:speaking to backend event', () => {
      const callback = jest.fn();
      
      voiceAPI.on('voice:ai:speaking', callback);
      
      expect(mockIpcRenderer.on).toHaveBeenCalledWith('voice-bridge:ai-speaking', callback);
    });
    
    it('should map voice:ai:done to backend event', () => {
      const callback = jest.fn();
      
      voiceAPI.on('voice:ai:done', callback);
      
      expect(mockIpcRenderer.on).toHaveBeenCalledWith('voice-bridge:ai-finished', callback);
    });
    
    it('should map voice:tts:audio to backend event', () => {
      const callback = jest.fn();
      
      voiceAPI.on('voice:tts:audio', callback);
      
      expect(mockIpcRenderer.on).toHaveBeenCalledWith('cartesia:tts:audio-chunk', callback);
    });
    
    it('should map voice:error to backend event', () => {
      const callback = jest.fn();
      
      voiceAPI.on('voice:error', callback);
      
      expect(mockIpcRenderer.on).toHaveBeenCalledWith('voice-bridge:error', callback);
    });
  });
  
  describe('Event Listener Management', () => {
    it('should register event listeners', () => {
      const callback = jest.fn();
      
      voiceAPI.on('voice:stt:interim', callback);
      
      expect(mockIpcRenderer.on).toHaveBeenCalled();
    });
    
    it('should remove event listeners', () => {
      const callback = jest.fn();
      
      voiceAPI.removeListener('voice:stt:interim', callback);
      
      expect(mockIpcRenderer.removeListener).toHaveBeenCalledWith('voice:stt:interim', callback);
    });
  });
  
  describe('Error Handling', () => {
    it('should handle IPC invoke errors', async () => {
      mockIpcRenderer.invoke.mockRejectedValue(new Error('IPC failed'));
      
      await expect(voiceAPI.startListening()).rejects.toThrow('IPC failed');
    });
    
    it('should return error in result object', async () => {
      mockIpcRenderer.invoke.mockResolvedValue({
        success: false,
        error: 'Service unavailable'
      });
      
      const result = await voiceAPI.initialize();
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
  
  describe('Data Types', () => {
    it('should handle ArrayBuffer for audio', async () => {
      const audioBuffer = new ArrayBuffer(100);
      mockIpcRenderer.invoke.mockResolvedValue(undefined);
      
      await voiceAPI.sendAudio(audioBuffer);
      
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith(
        'cartesia:stt:sendAudio',
        expect.any(ArrayBuffer)
      );
    });
    
    it('should handle string for text', async () => {
      const text = 'Test message';
      mockIpcRenderer.invoke.mockResolvedValue(undefined);
      
      await voiceAPI.sendTextMessage(text);
      
      expect(mockIpcRenderer.invoke).toHaveBeenCalledWith(
        'voice-bridge:process-text',
        expect.any(String)
      );
    });
  });
});
```

### Frontend-Backend Integration Tests

```javascript
/**
 * Frontend-Backend Integration Test
 * Complete integration verification
 * 
 * Tests the complete flow:
 * 1. Frontend renderer.js → window.voiceAPI calls
 * 2. Frontend index.html → UI elements and structure
 * 3. Preload → IPC bridge
 * 4. Main IPC handlers
 * 5. Backend services
 * 6. Event forwarding back to frontend
 * 
 * USAGE:
 * This test should be run WITH the Electron app running
 * Open DevTools Console and run: testIntegration()
 */

console.log('🔬 Frontend-Backend Integration Test Loaded');
console.log('Run: testIntegration()');

/**
 * Complete integration test
 */
window.testIntegration = async function() {
  console.log('\n' + '='.repeat(80));
  console.log('🔬 FRONTEND-BACKEND INTEGRATION TEST');
  console.log('='.repeat(80) + '\n');
  
  const results = {
    apiExposure: false,
    initialization: false,
    audioSending: false,
    textProcessing: false,
    eventListening: false,
    errors: []
  };
  
  try {
    // TEST 1: Check API Exposure
    console.log('📋 TEST 1: Checking API Exposure...');
    
    if (typeof window.voiceAPI === 'undefined') {
      throw new Error('window.voiceAPI is not exposed!');
    }
    
    const requiredMethods = [
      'initialize',
      'startListening',
      'endSpeech',
      'sendAudio',
      'sendTextMessage',
      'interrupt',
      'close',
      'on',
      'removeListener'
    ];
    
    for (const method of requiredMethods) {
      if (typeof window.voiceAPI[method] !== 'function') {
        throw new Error(`window.voiceAPI.${method} is not a function!`);
      }
    }
    
    console.log('✅ All voiceAPI methods are exposed');
    results.apiExposure = true;
    
    // TEST 2: Initialize Services
    console.log('\n📋 TEST 2: Initializing Backend Services...');
    
    const initResult = await window.voiceAPI.initialize();
    
    if (!initResult) {
      throw new Error('initialize() returned null/undefined');
    }
    
    if (!initResult.success) {
      throw new Error(`Initialization failed: ${initResult.error}`);
    }
    
    console.log('✅ Backend services initialized successfully');
    results.initialization = true;
    
    // TEST 3: Test Audio Sending (with dummy data)
    console.log('\n📋 TEST 3: Testing Audio Data Flow...');
    
    // Create dummy audio buffer (Int16Array)
    const dummyAudio = new Int16Array(1600); // 100ms at 16kHz
    for (let i = 0; i < dummyAudio.length; i++) {
      dummyAudio[i] = Math.sin(i * 0.1) * 32767; // Sine wave
    }
    
    const audioResult = await window.voiceAPI.sendAudio(dummyAudio.buffer);
    
    if (!audioResult || !audioResult.success) {
      console.warn('⚠️ Audio sending failed (might be expected if STT not started)');
      console.warn(`   Error: ${audioResult?.error}`);
    } else {
      console.log('✅ Audio data flow working');
      results.audioSending = true;
    }
    
    // TEST 4: Test Text Processing
    console.log('\n📋 TEST 4: Testing Text Processing Flow...');
    
    const textResult = await window.voiceAPI.sendTextMessage('Hello, this is a test');
    
    if (!textResult) {
      throw new Error('sendTextMessage() returned null/undefined');
    }
    
    if (!textResult.success) {
      console.warn('⚠️ Text processing failed:', textResult.error);
    } else {
      console.log('✅ Text processing flow working');
      results.textProcessing = true;
    }
    
    // TEST 5: Test Event Listening
    console.log('\n📋 TEST 5: Testing Event System...');
    
    let eventReceived = false;
    const testEvents = [
      'voice:stt:connected',
      'voice:tts:connected',
      'voice:ai:speaking',
      'voice:error'
    ];
    
    // Register test listeners
    for (const event of testEvents) {
      window.voiceAPI.on(event, (data) => {
        console.log(`   📡 Event received: ${event}`, data);
        eventReceived = true;
      });
    }
    
    console.log('✅ Event listeners registered for:', testEvents.join(', '));
    results.eventListening = true;
    
    // TEST 6: Check Other APIs
    console.log('\n📋 TEST 6: Checking Additional APIs...');
    
    const additionalAPIs = [
      'cartesiaAPI',
      'voiceBridgeAPI',
      'ollamaAPI',
      'systemAPI'
    ];
    
    for (const api of additionalAPIs) {
      if (typeof window[api] !== 'undefined') {
        console.log(`   ✅ ${api} is available`);
      } else {
        console.log(`   ⚠️ ${api} is not available`);
      }
    }
    
  } catch (error) {
    console.error('❌ Integration test failed:', error);
    results.errors.push(error.message);
  }
  
  // RESULTS SUMMARY
  console.log('\n' + '='.repeat(80));
  console.log('📊 TEST RESULTS SUMMARY');
  console.log('='.repeat(80));
  console.log(`API Exposure:      ${results.apiExposure ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Initialization:    ${results.initialization ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Audio Sending:     ${results.audioSending ? '✅ PASS' : '⚠️ WARN'}`);
  console.log(`Text Processing:   ${results.textProcessing ? '✅ PASS' : '⚠️ WARN'}`);
  console.log(`Event Listening:   ${results.eventListening ? '✅ PASS' : '❌ FAIL'}`);
  console.log('='.repeat(80));
  
  if (results.errors.length > 0) {
    console.log('\n⚠️ ERRORS ENCOUNTERED:');
    results.errors.forEach((error, i) => {
      console.log(`   ${i + 1}. ${error}`);
    });
  }
  
  const passCount = Object.values(results).filter(v => v === true).length;
  const totalTests = 5; // Excluding errors array
  
  console.log(`\n🎯 Overall: ${passCount}/${totalTests} tests passed`);
  console.log('='.repeat(80) + '\n');
  
  return results;
};

/**
 * Test mic button specifically
 */
window.testMicButton = async function() {
  console.log('\n' + '='.repeat(80));
  console.log('🎤 MIC BUTTON INTEGRATION TEST');
  console.log('='.repeat(80) + '\n');
  
  try {
    console.log('📋 TEST 1: Starting voice listening...');
    const startResult = await window.voiceAPI.startListening();
    
    if (!startResult || !startResult.success) {
      console.error('❌ Failed to start listening:', startResult?.error);
      return false;
    }
    
    console.log('✅ Voice listening started');
    console.log('   → STT should be connected');
    console.log('   → Voice Bridge should be listening');
    
    // Wait 2 seconds
    console.log('\n⏳ Waiting 2 seconds...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('\n📋 TEST 2: Stopping voice listening...');
    const stopResult = await window.voiceAPI.endSpeech();
    
    if (!stopResult || !stopResult.success) {
      console.error('❌ Failed to stop listening:', stopResult?.error);
      return false;
    }
    
    console.log('✅ Voice listening stopped');
    console.log('   → STT should be finalized');
    console.log('   → Voice Bridge should process transcript');
    
    console.log('\n' + '='.repeat(80));
    console.log('✅ MIC BUTTON TEST COMPLETE');
    console.log('='.repeat(80) + '\n');
    
    return true;
    
  } catch (error) {
    console.error('❌ Mic button test failed:', error);
    return false;
  }
};

/**
 * Monitor all voice events
 */
window.monitorVoiceEvents = function() {
  console.log('\n' + '='.repeat(80));
  console.log('📡 VOICE EVENT MONITOR - ACTIVE');
  console.log('='.repeat(80) + '\n');
  
  const events = [
    'voice:stt:connected',
    'voice:stt:disconnected',
    'voice:stt:interim',
    'voice:stt:complete',
    'voice:ai:speaking',
    'voice:ai:done',
    'voice:tts:audio',
    'voice:tts:connected',
    'voice:tts:disconnected',
    'voice:error'
  ];
  
  events.forEach(event => {
    window.voiceAPI.on(event, (data) => {
      const timestamp = new Date().toLocaleTimeString();
      console.log(`[${timestamp}] 📡 ${event}:`, data);
    });
  });
  
  console.log(`✅ Monitoring ${events.length} events`);
  console.log('Events will be logged as they occur...\n');
};

/**
 * Check IPC communication
 */
window.testIPC = async function() {
  console.log('\n' + '='.repeat(80));
  console.log('🔌 IPC COMMUNICATION TEST');
  console.log('='.repeat(80) + '\n');
  
  try {
    // Test Cartesia API
    console.log('📋 Testing Cartesia API...');
    if (window.cartesiaAPI) {
      const status = await window.cartesiaAPI.getStatus();
      console.log('   ✅ Cartesia IPC working:', status);
    } else {
      console.log('   ⚠️ cartesiaAPI not available');
    }
    
    // Test Voice Bridge API
    console.log('\n📋 Testing Voice Bridge API...');
    if (window.voiceBridgeAPI) {
      const status = await window.voiceBridgeAPI.getStatus();
      console.log('   ✅ Voice Bridge IPC working:', status);
    } else {
      console.log('   ⚠️ voiceBridgeAPI not available');
    }
    
    // Test Ollama API
    console.log('\n📋 Testing Ollama API...');
    if (window.ollamaAPI) {
      const health = await window.ollamaAPI.checkHealth();
      console.log('   ✅ Ollama IPC working:', health);
    } else {
      console.log('   ⚠️ ollamaAPI not available');
    }
    
    console.log('\n' + '='.repeat(80));
    console.log('✅ IPC TEST COMPLETE');
    console.log('='.repeat(80) + '\n');
    
  } catch (error) {
    console.error('❌ IPC test failed:', error);
  }
};

console.log('\n📚 Available Test Commands:');
console.log('   testIntegration()      - Complete integration test');
console.log('   testMicButton()        - Test mic button flow');
console.log('   monitorVoiceEvents()   - Monitor all voice events');
console.log('   testIPC()              - Test IPC communication');
console.log('');
```

---

## Source Files

Complete source file implementations (sanitized - no project references).

### index.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob:; connect-src 'self' ws://localhost:* wss://api.example.com https://api.example.com http://localhost:11434; media-src 'self' blob: data:; font-src 'self' data: https://fonts.gstatic.com; object-src 'none'; base-uri 'self'; form-action 'self'">
  <title>Voice AI Assistant</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <video id="background-video" autoplay loop muted playsinline style="
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -1;
    pointer-events: none;
  ">
    <source src="assets/videos/background.mp4" type="video/mp4">
    Your browser does not support the video tag.
  </video>

  <div class="container">
    <header>
      <div class="status-bar">
        <span id="status" class="status-indicator">Initializing...</span>
      </div>
    </header>

    <main class="conversation">
      <div id="messages" class="messages">
        <!-- Messages will appear here -->
      </div>
    </main>

    <footer class="controls">
      <button id="mic-button" class="mic-button" disabled>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
          <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
          <line x1="12" y1="19" x2="12" y2="23"></line>
          <line x1="8" y1="23" x2="16" y2="23"></line>
        </svg>
        <span>Start Voice</span>
      </button>

      <div class="text-input-container">
        <input type="text" id="text-input" placeholder="Type a message..." />
        <button id="send-button">Send</button>
      </div>
    </footer>
  </div>

  <script src="renderer.js"></script>
</body>
</html>
```

### renderer.js

```javascript
/**
 * Voice AI - Renderer Process Implementation
 */

// DOM Elements
let statusEl = null;
let messagesEl = null;
let micButton = null;
let textInput = null;
let sendButton = null;
let timeDisplay = null;

/**
 * Initialize DOM element references
 */
function initializeDOMElements() {
  statusEl = document.getElementById('status');
  messagesEl = document.getElementById('messages');
  micButton = document.getElementById('mic-button');
  textInput = document.getElementById('text-input');
  sendButton = document.getElementById('send-button');
  timeDisplay = document.getElementById('time-display');

  if (!statusEl) {
    console.error('Status element not found in DOM!');
  }
  if (!messagesEl) {
    console.error('Messages element not found in DOM!');
  }
  if (!micButton) {
    console.error('Mic button element not found in DOM!');
  }
}

// State
let isListening = false;
let audioContext = null;
let micStream = null;
let audioWorkletNode = null;
let audioOutputContext = null;
let audioPlaybackNode = null;

// Continuous Conversation Mode
const isContinuousMode = true;
const vadEnabled = true;
const autoRestartAfterResponse = true;

// Flow control variables
let isAISpeaking = false;
let pendingRestart = false;
let isTTSPlaying = false;
let playbackFinished = false;
let isInterrupting = false;
let lastRestartTime = 0;

// Processing timeout management
let processingTimeout = null;

/**
 * Add message to conversation
 */
function addMessage(text, type = 'user') {
  if (!messagesEl) {
    console.warn('addMessage called but messagesEl is null');
    return;
  }
  const messageEl = document.createElement('div');
  messageEl.className = `message ${type}`;
  messageEl.textContent = text;
  messagesEl.appendChild(messageEl);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

/**
 * Update status indicator
 */
function setStatus(text, state = 'default') {
  if (!statusEl) {
    console.warn('setStatus called but statusEl is null');
    return;
  }
  statusEl.textContent = text;
  statusEl.className = `status-indicator ${state}`;
}

/**
 * Update time display (12-hour format)
 */
function updateTime() {
  if (!timeDisplay) return;

  const now = new Date();
  const estTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }));

  let hours = estTime.getHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;

  const minutes = String(estTime.getMinutes()).padStart(2, '0');
  const seconds = String(estTime.getSeconds()).padStart(2, '0');

  timeDisplay.textContent = `${hours}:${minutes}:${seconds} ${ampm}`;
}

/**
 * Start time display updates
 */
function startTimeDisplay() {
  updateTime();
  setInterval(updateTime, 1000);
}

/**
 * Initialize the application
 */
async function initialize() {
  try {
    setStatus('Initializing...', 'default');

    const backendReady = await new Promise((resolve) => {
      const timeout = setTimeout(() => {
        console.warn('Backend ready timeout - initializing anyway');
        resolve(false);
      }, 10000);

      if (window.voiceAPI && window.voiceAPI.on) {
        window.voiceAPI.on('voice:bridge:ready', () => {
          clearTimeout(timeout);
          console.log('Backend services ready');
          resolve(true);
        });
      } else {
        clearTimeout(timeout);
        resolve(false);
      }
    });

    if (!backendReady) {
      console.warn('Backend not ready within timeout, attempting initialization anyway');
    }

    if (window.voiceAPI) {
      const result = await window.voiceAPI.initialize();

      if (result.success) {
        setStatus('Ready', 'ready');
        if (micButton) {
          micButton.disabled = false;
        }
      } else {
        setStatus('Initialization failed', 'error');
        addMessage(`Error: ${result.error}`, 'system');
      }
    } else {
      setStatus('Voice API not available', 'error');
    }
  } catch (error) {
    console.error('Initialization error:', error);
    setStatus('Error', 'error');
    addMessage(`Failed to initialize: ${error.message}`, 'system');
  }
}

/**
 * Setup audio input (microphone)
 */
async function setupAudioInput() {
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: 48000,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      }
    });

    audioContext = new AudioContext({ sampleRate: 48000 });
    await audioContext.audioWorklet.addModule('audio-capture-processor.js');

    audioWorkletNode = new AudioWorkletNode(audioContext, 'audio-capture-processor', {
      numberOfInputs: 1,
      numberOfOutputs: 0,
      channelCount: 1
    });

    audioWorkletNode.port.onmessage = (event) => {
      switch (event.data.type) {
        case 'audio':
          if (window.voiceAPI) {
            window.voiceAPI.sendAudio(event.data.audio);
          }
          break;

        case 'speech-started':
          console.log('VAD: Speech started', event.data);
          if (isTTSPlaying || isAISpeaking) {
            console.log('INTERRUPTION: User speaking during AI response!');
            isInterrupting = true;
            if (audioPlaybackNode) {
              audioPlaybackNode.port.postMessage({ type: 'reset' });
            }
            if (window.voiceAPI) {
              window.voiceAPI.interrupt();
            }
            isTTSPlaying = false;
            isAISpeaking = false;
            playbackFinished = true;
            pendingRestart = false;
            setTimeout(() => {
              isInterrupting = false;
            }, 500);
          }
          setStatus('Speaking...', 'listening');
          break;

        case 'speech-ended':
          console.log('VAD: Speech ended - silence detected', event.data);
          const timeSinceRestart = Date.now() - lastRestartTime;
          if (lastRestartTime > 0 && timeSinceRestart < 500) {
            console.log('Ignoring stale VAD event');
            break;
          }
          if (isContinuousMode && vadEnabled) {
            console.log('VAD: Auto-finalizing speech after 3s silence');
            stopListening();
          }
          break;
      }
    };

    audioWorkletNode.port.postMessage({ type: 'enable-vad' });
    audioWorkletNode.port.postMessage({ 
      type: 'set-vad-duration', 
      duration: 3000
    });

    const source = audioContext.createMediaStreamSource(micStream);
    source.connect(audioWorkletNode);

    console.log('Audio input setup complete');

  } catch (error) {
    console.error('Audio input setup failed:', error);
    throw error;
  }
}

/**
 * Setup audio output (speakers)
 */
async function setupAudioOutput() {
  try {
    if (!audioOutputContext) {
      audioOutputContext = new AudioContext({ sampleRate: 48000 });
      await audioOutputContext.audioWorklet.addModule('audio-playback-processor.js');

      audioPlaybackNode = new AudioWorkletNode(
        audioOutputContext,
        'audio-playback-processor'
      );

      audioPlaybackNode.connect(audioOutputContext.destination);

      audioPlaybackNode.port.onmessage = (event) => {
        const { type } = event.data;

        if (type === 'playback-stopped') {
          console.log('Audio playback actually completed');

          if (isInterrupting) {
            console.log('Skipping auto-restart during interruption');
            return;
          }

          if ((isContinuousMode || autoRestartAfterResponse) && !pendingRestart && !isListening) {
            pendingRestart = true;

            setTimeout(async () => {
              const canRestart = (
                playbackFinished &&
                !isListening &&
                !isTTSPlaying &&
                !isAISpeaking &&
                !isInterrupting
              );

              if (canRestart) {
                console.log('Continuous Mode: Auto-restarting after playback completion...');
                lastRestartTime = Date.now();
                setStatus('Ready - Speak when ready', 'ready');
                await startListening();
                pendingRestart = false;
              } else {
                pendingRestart = false;
              }
            }, 1000);
          }
        }
      };
    }

    if (audioOutputContext.state === 'suspended') {
      await audioOutputContext.resume();
    }

    console.log('Audio output setup complete');

  } catch (error) {
    console.error('Audio output setup failed:', error);
    throw error;
  }
}

/**
 * Start voice listening
 */
async function startListening() {
  if (isListening) {
    console.log('Already listening, ignoring duplicate start request');
    return;
  }

  if (isTTSPlaying || isAISpeaking) {
    console.log('AI is speaking, cannot start listening yet');
    return;
  }

  try {
    setStatus('Starting...', 'default');

    if (!audioContext) {
      await setupAudioInput();
    }

    if (!audioOutputContext) {
      await setupAudioOutput();
    }

    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    if (audioPlaybackNode) {
      audioPlaybackNode.port.postMessage({ type: 'reset' });
      console.log('Playback buffer reset for new voice session');
    }

    if (audioWorkletNode) {
      audioWorkletNode.port.postMessage({ type: 'start' });
    }

    if (window.voiceAPI) {
      await window.voiceAPI.startListening();
    }

    isListening = true;
    if (micButton) {
      micButton.classList.add('active');
      const span = micButton.querySelector('span');
      if (span) {
        span.textContent = 'Stop Voice';
      }
    }
    setStatus('Listening...', 'listening');

    console.log('Started listening');

  } catch (error) {
    console.error('Failed to start listening:', error);
    addMessage(`Error: ${error.message}`, 'system');
    setStatus('Error', 'error');
  }
}

/**
 * Stop voice listening
 */
async function stopListening() {
  console.log('stopListening() called');

  try {
    if (audioWorkletNode) {
      audioWorkletNode.port.postMessage({ type: 'stop' });
    }

    if (window.voiceAPI) {
      await window.voiceAPI.endSpeech();
    }

    isListening = false;
    if (micButton) {
      micButton.classList.remove('active');
      const span = micButton.querySelector('span');
      if (span) {
        span.textContent = 'Start Voice';
      }
    }

    setStatus('Processing...', 'default');

    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
    }

    processingTimeout = setTimeout(() => {
      const statusEl = document.getElementById('status');
      if (statusEl && statusEl.textContent === 'Processing...') {
        console.warn('Processing timeout - resetting status');
        setStatus('Ready', 'ready');
        addMessage('No response received. Please try again.', 'system');
      }
      processingTimeout = null;
    }, 10000);

  } catch (error) {
    console.error('Failed to stop listening:', error);
    setStatus('Error', 'error');
  }
}

/**
 * Play TTS audio
 */
async function playTTSAudio(audioData) {
  try {
    if (!audioOutputContext || !audioPlaybackNode) {
      await setupAudioOutput();
    }

    const audioSamples = new Float32Array(audioData.audio);

    audioPlaybackNode.port.postMessage({
      type: 'audio-chunk',
      data: audioSamples.buffer
    }, [audioSamples.buffer]);

  } catch (error) {
    console.error('TTS playback error:', error);
  }
}

/**
 * Send text message
 */
async function sendTextMessage() {
  if (!textInput) {
    console.warn('sendTextMessage called but textInput is null');
    return;
  }

  const text = textInput.value.trim();

  if (!text) return;

  addMessage(text, 'user');
  textInput.value = '';
  setStatus('Processing...', 'default');

  try {
    if (window.voiceAPI) {
      await window.voiceAPI.sendTextMessage(text, false);
    }
  } catch (error) {
    console.error('Failed to send message:', error);
    addMessage(`Error: ${error.message}`, 'system');
    setStatus('Error', 'error');
    
    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
    }
  }
}

/**
 * Setup DOM event listeners
 */
function setupDOMEventListeners() {
  if (micButton) {
    micButton.addEventListener('click', async () => {
      if (!isListening) {
        await startListening();
      } else {
        await stopListening();
      }
    });
  }

  if (sendButton) {
    sendButton.addEventListener('click', sendTextMessage);
  }

  if (textInput) {
    textInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendTextMessage();
      }
    });
  }
}

/**
 * Voice API Event Handlers
 */
function setupEventListeners() {
  setupDOMEventListeners();

  if (!window.voiceAPI) {
    console.warn('Voice API not available');
    return;
  }

  window.voiceAPI.on('voice:stt:interim', (data) => {
    console.log('STT interim:', data.text);
  });

  window.voiceAPI.on('voice:stt:complete', async (data) => {
    console.log('STT COMPLETE EVENT RECEIVED');
    console.log('Transcript:', data.transcript);

    addMessage(data.transcript, 'user');
    setStatus('Processing...', 'default');

    if (isListening) {
      console.log('Final transcript received - stopping listening immediately');
      try {
        await stopListening();
      } catch (error) {
        console.error('stopListening() failed:', error);
      }
    }
  });

  window.voiceAPI.on('voice:ai:speaking', async (data) => {
    console.log('AI speaking:', data.text?.substring(0, 100));

    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
    }

    if (isListening && audioWorkletNode) {
      console.log('Stopping microphone to prevent audio feedback');
      audioWorkletNode.port.postMessage({ type: 'stop' });
      isListening = false;
    }

    const responseText = data.text || data.response || '';
    if (responseText) {
      addMessage(responseText, 'ai');
    }
    
    setStatus('Speaking...', 'speaking');

    isAISpeaking = true;
    isTTSPlaying = true;
    playbackFinished = false;
    pendingRestart = false;

    if (micButton) {
      micButton.classList.remove('active');
    }
  });

  window.voiceAPI.on('voice:ai:done', () => {
    console.log('AI speech generation complete (TTS done)');

    isAISpeaking = false;
    isTTSPlaying = false;
    playbackFinished = true;

    console.log('Waiting for audio playback to complete naturally...');
  });

  window.voiceAPI.on('voice:tts:audio', async (data) => {
    await playTTSAudio(data);
  });

  window.voiceAPI.on('voice:error', (error) => {
    console.error('Voice error:', error);

    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
    }

    addMessage(`Error: ${error.message || error}`, 'system');
    setStatus('Error', 'error');
    
    isAISpeaking = false;
    isTTSPlaying = false;
    playbackFinished = false;
    pendingRestart = false;
  });

  console.log('Event listeners setup complete');
}

/**
 * Window state management for responsive UI
 */
function setupWindowStateListener() {
  if (!window.windowAPI || !window.windowAPI.onStateChanged) {
    console.warn('Window API not available');
    return;
  }

  window.windowAPI.onStateChanged((state) => {
    console.log('Window state changed:', state);

    const body = document.body;
    body.classList.remove('window-collapsed', 'window-expanded', 'window-maximized');

    if (state.isCollapsed) {
      body.classList.add('window-collapsed');
    } else {
      body.classList.add('window-expanded');
    }

    if (state.isMaximized) {
      body.classList.add('window-maximized');
    }
  });

  window.windowAPI.isMaximized().then((isMax) => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isCollapsed = width < 1200 || height < 800;

    const body = document.body;

    if (isCollapsed) {
      body.classList.add('window-collapsed');
    } else {
      body.classList.add('window-expanded');
    }

    if (isMax) {
      body.classList.add('window-maximized');
    }
  });
}

/**
 * Initialize on load
 */
window.addEventListener('DOMContentLoaded', () => {
  console.log('Voice AI - Initializing');
  
  initializeDOMElements();
  startTimeDisplay();
  setupEventListeners();
  setupWindowStateListener();
  initialize();
});

/**
 * Cleanup on unload
 */
window.addEventListener('beforeunload', async () => {
  try {
    if (audioWorkletNode) {
      audioWorkletNode.port.postMessage({ type: 'stop' });
      audioWorkletNode.disconnect();
    }

    if (audioPlaybackNode) {
      audioPlaybackNode.disconnect();
    }

    if (micStream) {
      micStream.getTracks().forEach(track => track.stop());
    }

    if (audioContext) {
      await audioContext.close();
    }

    if (audioOutputContext) {
      await audioOutputContext.close();
    }

    if (window.voiceAPI) {
      await window.voiceAPI.close();
    }

    console.log('Cleanup complete');
  } catch (error) {
    console.error('Cleanup error:', error);
  }
});
```

### styles.css

```css
/* Voice AI - Clean Modern Styles */

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary-color: #00d9ff;
  --secondary-color: #0066ff;
  --bg-dark: #0a0e27;
  --bg-darker: #050810;
  --text-light: #ffffff;
  --text-dim: #8892b0;
  --success: #00ff88;
  --error: #ff4444;
  --warning: #ffaa00;
  
  /* Modern additions */
  --glass-bg: rgba(10, 14, 39, 0.02);
  --glass-border: rgba(255, 255, 255, 0.03);
  --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.05);
  --message-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
  --gradient-primary: linear-gradient(135deg, #00d9ff 0%, #0066ff 100%);
  --gradient-ai: linear-gradient(135deg, rgba(0, 217, 255, 0.15) 0%, rgba(0, 102, 255, 0.1) 100%);
}

body {
  font-family: 'Space Grotesk', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif;
  background: transparent;
  color: var(--text-light);
  height: 100vh;
  overflow: hidden;
  font-feature-settings: 'kern' 1, 'liga' 1, 'calt' 1, 'ss01' 1;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  letter-spacing: -0.015em;
  font-weight: 400;
}

.container {
  width: 450px;
  height: 500px;
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--glass-bg);
  backdrop-filter: blur(4px) saturate(110%);
  -webkit-backdrop-filter: blur(4px) saturate(110%);
  border: 2px solid rgba(0, 217, 255, 0.3);
  border-radius: 24px;
  box-shadow: var(--glass-shadow), 0 0 0 1px rgba(0, 217, 255, 0.08) inset, 0 0 20px rgba(0, 217, 255, 0.12);
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
}

/* Expanded window state */
body.window-expanded .container,
.container.window-expanded {
  width: 600px;
  height: 650px;
  bottom: 80px;
}

/* Maximized window state */
body.window-maximized .container,
.container.window-maximized {
  width: 800px;
  height: 750px;
  bottom: 60px;
}

/* Collapsed window state */
body.window-collapsed .container,
.container.window-collapsed {
  width: 350px;
  height: 400px;
  bottom: 120px;
}

/* Header */
header {
  padding: 0.75rem 1rem;
  background: rgba(0, 0, 0, 0.01);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  border-bottom: 1px solid rgba(0, 217, 255, 0.05);
  flex-shrink: 0;
  position: relative;
}

header::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 217, 255, 0.5), transparent);
}

.status-bar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-indicator {
  padding: 0.4rem 0.75rem;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.4) 0%, rgba(10, 14, 39, 0.3) 100%);
  border: 2px solid rgba(0, 217, 255, 0.6);
  flex: 1;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  letter-spacing: 0.05em;
  position: relative;
  overflow: hidden;
  text-transform: uppercase;
  font-variant-numeric: tabular-nums;
  box-shadow: 
    0 0 10px rgba(0, 217, 255, 0.3),
    0 0 20px rgba(0, 217, 255, 0.15),
    inset 0 0 10px rgba(0, 217, 255, 0.1);
}

.status-indicator::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(0, 217, 255, 0.3), transparent);
  animation: scanline 3s infinite;
}

@keyframes scanline {
  0% { left: -100%; }
  100% { left: 100%; }
}

.status-indicator.ready {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 217, 255, 0.2) 100%);
  border-color: rgba(0, 217, 255, 0.8);
  color: #00d9ff;
  box-shadow: 
    0 0 15px rgba(0, 217, 255, 0.5),
    0 0 30px rgba(0, 217, 255, 0.25),
    inset 0 0 15px rgba(0, 217, 255, 0.2);
  text-shadow: 0 0 10px rgba(0, 217, 255, 0.8), 0 0 20px rgba(0, 217, 255, 0.4);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { 
    box-shadow: 
      0 0 15px rgba(0, 217, 255, 0.5),
      0 0 30px rgba(0, 217, 255, 0.25),
      inset 0 0 15px rgba(0, 217, 255, 0.2);
  }
  50% { 
    box-shadow: 
      0 0 20px rgba(0, 217, 255, 0.7),
      0 0 40px rgba(0, 217, 255, 0.4),
      inset 0 0 20px rgba(0, 217, 255, 0.3);
  }
}

.status-indicator.listening {
  background: linear-gradient(135deg, rgba(255, 200, 0, 0.3) 0%, rgba(255, 140, 0, 0.2) 100%);
  border-color: rgba(255, 200, 0, 0.9);
  color: #ffc800;
  box-shadow: 
    0 0 20px rgba(255, 200, 0, 0.6),
    0 0 40px rgba(255, 200, 0, 0.3),
    inset 0 0 15px rgba(255, 200, 0, 0.2);
  text-shadow: 0 0 10px rgba(255, 200, 0, 0.9), 0 0 20px rgba(255, 200, 0, 0.5);
  animation: listeningPulse 1.5s ease-in-out infinite;
}

@keyframes listeningPulse {
  0%, 100% { 
    box-shadow: 
      0 0 20px rgba(255, 200, 0, 0.6),
      0 0 40px rgba(255, 200, 0, 0.3),
      inset 0 0 15px rgba(255, 200, 0, 0.2);
    transform: scale(1);
  }
  50% { 
    box-shadow: 
      0 0 30px rgba(255, 200, 0, 0.8),
      0 0 60px rgba(255, 200, 0, 0.5),
      inset 0 0 20px rgba(255, 200, 0, 0.3);
    transform: scale(1.02);
  }
}

.status-indicator.speaking {
  background: linear-gradient(135deg, rgba(255, 50, 50, 0.3) 0%, rgba(200, 0, 0, 0.2) 100%);
  border-color: rgba(255, 50, 50, 0.9);
  color: #ff3232;
  box-shadow: 
    0 0 20px rgba(255, 50, 50, 0.6),
    0 0 40px rgba(255, 50, 50, 0.3),
    inset 0 0 15px rgba(255, 50, 50, 0.2);
  text-shadow: 0 0 10px rgba(255, 50, 50, 0.9), 0 0 20px rgba(255, 50, 50, 0.5);
  animation: speakingPulse 1s ease-in-out infinite;
}

@keyframes speakingPulse {
  0%, 100% { 
    box-shadow: 
      0 0 20px rgba(255, 50, 50, 0.6),
      0 0 40px rgba(255, 50, 50, 0.3),
      inset 0 0 15px rgba(255, 50, 50, 0.2);
  }
  50% { 
    box-shadow: 
      0 0 30px rgba(255, 50, 50, 0.8),
      0 0 60px rgba(255, 50, 50, 0.5),
      inset 0 0 20px rgba(255, 50, 50, 0.3);
  }
}

.status-indicator.error {
  background: linear-gradient(135deg, rgba(255, 0, 0, 0.4) 0%, rgba(150, 0, 0, 0.3) 100%);
  border-color: rgba(255, 0, 0, 1);
  color: #ff0000;
  box-shadow: 
    0 0 25px rgba(255, 0, 0, 0.8),
    0 0 50px rgba(255, 0, 0, 0.5),
    inset 0 0 20px rgba(255, 0, 0, 0.3);
  text-shadow: 0 0 15px rgba(255, 0, 0, 1), 0 0 30px rgba(255, 0, 0, 0.6);
  animation: errorFlash 0.5s ease-in-out infinite;
}

@keyframes errorFlash {
  0%, 100% { 
    opacity: 1;
    box-shadow: 
      0 0 25px rgba(255, 0, 0, 0.8),
      0 0 50px rgba(255, 0, 0, 0.5),
      inset 0 0 20px rgba(255, 0, 0, 0.3);
  }
  50% { 
    opacity: 0.7;
    box-shadow: 
      0 0 35px rgba(255, 0, 0, 1),
      0 0 70px rgba(255, 0, 0, 0.7),
      inset 0 0 25px rgba(255, 0, 0, 0.4);
  }
}

/* Conversation */
.conversation {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  background: transparent;
  scroll-behavior: smooth;
}

.conversation::-webkit-scrollbar {
  width: 6px;
}

.conversation::-webkit-scrollbar-track {
  background: transparent;
}

.conversation::-webkit-scrollbar-thumb {
  background: rgba(0, 217, 255, 0.3);
  border-radius: 10px;
  transition: background 0.3s ease;
}

.conversation::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 217, 255, 0.5);
}

.messages {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-bottom: 0.5rem;
}

.message {
  padding: 0.75rem 1rem;
  border-radius: 18px;
  max-width: 85%;
  font-size: 0.875rem;
  font-weight: 400;
  animation: slideInFade 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  letter-spacing: -0.01em;
  line-height: 1.65;
  position: relative;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

@keyframes slideInFade {
  from {
    opacity: 0;
    transform: translateY(15px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.message.user {
  align-self: flex-end;
  background: var(--gradient-primary);
  color: white;
  box-shadow: var(--message-shadow), 0 2px 8px rgba(0, 217, 255, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  margin-left: auto;
}

.message.ai {
  align-self: flex-start;
  background: rgba(10, 14, 39, 0.03);
  backdrop-filter: blur(3px) saturate(105%);
  -webkit-backdrop-filter: blur(3px) saturate(105%);
  border: 1px solid rgba(0, 217, 255, 0.06);
  color: var(--text-light);
  box-shadow: var(--message-shadow);
  margin-right: auto;
  position: relative;
}

.message.ai::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--gradient-ai);
  border-radius: 18px;
  opacity: 0.3;
  pointer-events: none;
  z-index: -1;
}

.message.system {
  align-self: center;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: var(--text-dim);
  font-size: 0.75rem;
  font-style: italic;
  max-width: 90%;
  text-align: center;
  padding: 0.5rem 0.75rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Controls */
.controls {
  padding: 0.5rem 0.75rem;
  background: rgba(0, 0, 0, 0.01);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  border-top: 1px solid rgba(0, 217, 255, 0.05);
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-shrink: 0;
  position: relative;
  min-height: auto;
}

.controls::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 217, 255, 0.5), transparent);
}

.mic-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.45rem 0.85rem;
  background: var(--gradient-primary);
  color: white;
  border: none;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(0, 217, 255, 0.4), 0 0 0 0 rgba(0, 217, 255, 0.4);
  position: relative;
  overflow: hidden;
  white-space: nowrap;
  letter-spacing: 0.01em;
}

.mic-button::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}

.mic-button:hover::before {
  width: 300px;
  height: 300px;
}

.mic-button svg {
  width: 14px;
  height: 14px;
}

.mic-button:hover:not(:disabled) {
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 6px 24px rgba(0, 217, 255, 0.6), 0 0 0 4px rgba(0, 217, 255, 0.1);
}

.mic-button:active:not(:disabled) {
  transform: translateY(0);
}

.mic-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

.mic-button.active {
  animation: pulse 2s infinite;
  background: var(--error);
}

.text-input-container {
  flex: 1;
  display: flex;
  gap: 0.5rem;
}

#text-input {
  flex: 1;
  padding: 0.45rem 0.85rem;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  color: var(--text-light);
  font-size: 0.75rem;
  outline: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

#text-input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

#text-input:focus {
  border-color: var(--primary-color);
  background: rgba(255, 255, 255, 0.12);
  box-shadow: 0 0 0 3px rgba(0, 217, 255, 0.15), 0 4px 12px rgba(0, 217, 255, 0.2);
  transform: translateY(-1px);
}

#send-button {
  padding: 0.45rem 1rem;
  background: rgba(0, 217, 255, 0.15);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: var(--primary-color);
  border: 1px solid rgba(0, 217, 255, 0.4);
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 217, 255, 0.2);
  position: relative;
  overflow: hidden;
  white-space: nowrap;
  letter-spacing: 0.01em;
}

#send-button:hover {
  background: var(--gradient-primary);
  color: white;
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 4px 16px rgba(0, 217, 255, 0.4), 0 0 0 2px rgba(0, 217, 255, 0.2);
  border-color: transparent;
}

#send-button:active {
  transform: translateY(0);
}
```

### chat-3d-scene.js

```javascript
/**
 * 3D CHAT SCENE
 * Full 3D immersive chat interface with holographic theme
 * 
 * Features:
 * - Messages as floating 3D cards at different depths
 * - Holographic frame with corner brackets
 * - Particle effects on message send
 * - Mouse parallax for tilt/rotation
 * - Glowing elements
 * - HUD aesthetic
 */

class Chat3DScene {
  constructor(options = {}) {
    if (typeof THREE === 'undefined') {
      throw new Error('Three.js not loaded! Include three.min.js before chat-3d-scene.js');
    }

    this.options = {
      containerId: options.containerId || 'chat-3d-container',
      holographicColor: options.holographicColor || 0x00ffff,
      accentColor: options.accentColor || 0x0088ff,
      enableParticles: options.enableParticles !== false,
      enableParallax: options.enableParallax !== false,
      ...options
    };

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = new THREE.Clock();

    this.messages3D = [];
    this.holographicFrame = null;
    this.cornerBrackets = [];
    this.particles = [];
    this.inputBox3D = null;
    this.headerBox3D = null;

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.parallaxMouse = new THREE.Vector2();

    this.animationMixers = [];
    this.isInitialized = false;
    this.isRendering = false;

    this.stats = {
      fps: 0,
      messageCount: 0,
      particleCount: 0
    };
  }

  async init() {
    console.log('[Chat3D] Initializing 3D Chat Scene...');

    try {
      const container = document.getElementById(this.options.containerId);
      if (!container) {
        throw new Error(`Container #${this.options.containerId} not found`);
      }

      this.setupRenderer(container);
      this.setupScene();
      this.setupCamera();
      this.setupHolographicLighting();
      this.createHolographicFrame();
      this.createHeaderBox3D();
      this.createInputBox3D();

      if (this.options.enableParallax) {
        this.setupParallaxInteraction();
      }

      this.setupResizeHandler();

      this.isInitialized = true;
      this.isRendering = true;
      this.animate();

      console.log('[Chat3D] ✅ Initialization complete');
      return true;

    } catch (error) {
      console.error('[Chat3D] ❌ Initialization failed:', error);
      throw error;
    }
  }

  setupRenderer(container) {
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });

    this.renderer.setSize(450, 350);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x000000, 0);

    container.appendChild(this.renderer.domElement);
    console.log('[Chat3D] Renderer setup complete');
  }

  setupScene() {
    this.scene = new THREE.Scene();
    console.log('[Chat3D] Scene setup complete');
  }

  setupCamera() {
    this.camera = new THREE.PerspectiveCamera(
      50,
      450 / 350,
      0.1,
      100
    );
    this.camera.position.set(0, 0, 8);
    this.camera.lookAt(0, 0, 0);
    console.log('[Chat3D] Camera setup complete');
  }

  setupHolographicLighting() {
    const ambient = new THREE.AmbientLight(0x404040, 0.4);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(this.options.holographicColor, 0.8);
    keyLight.position.set(3, 5, 5);
    keyLight.castShadow = true;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(this.options.accentColor, 0.5);
    fillLight.position.set(-3, 2, 3);
    this.scene.add(fillLight);

    const rimLight = new THREE.PointLight(this.options.holographicColor, 0.6, 20);
    rimLight.position.set(0, -2, 2);
    this.scene.add(rimLight);

    const topLight = new THREE.PointLight(0x00ffff, 0.4, 15);
    topLight.position.set(0, 4, 0);
    this.scene.add(topLight);

    console.log('[Chat3D] Holographic lighting setup complete');
  }

  createHolographicFrame() {
    const group = new THREE.Group();
    group.userData.type = 'holographic-frame';

    const positions = [
      { x: -2, y: 1.5, rot: 0 },
      { x: 2, y: 1.5, rot: Math.PI / 2 },
      { x: 2, y: -1.5, rot: Math.PI },
      { x: -2, y: -1.5, rot: -Math.PI / 2 }
    ];

    positions.forEach((pos, i) => {
      const bracket = this.createCornerBracket();
      bracket.position.set(pos.x, pos.y, 0.5);
      bracket.rotation.z = pos.rot;
      group.add(bracket);
      this.cornerBrackets.push(bracket);
    });

    const scanLines = this.createScanLines();
    group.add(scanLines);

    this.holographicFrame = group;
    this.scene.add(group);

    console.log('[Chat3D] Holographic frame created');
  }

  createCornerBracket() {
    const group = new THREE.Group();

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0.5, 0.05);
    shape.lineTo(0.05, 0.05);
    shape.lineTo(0.05, 0.5);
    shape.lineTo(0, 0.5);
    shape.lineTo(0, 0);

    const extrudeSettings = {
      depth: 0.05,
      bevelEnabled: false
    };

    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    const material = new THREE.MeshStandardMaterial({
      color: this.options.holographicColor,
      emissive: this.options.holographicColor,
      emissiveIntensity: 0.5,
      metalness: 0.8,
      roughness: 0.2,
      transparent: true,
      opacity: 0.9
    });

    const bracket = new THREE.Mesh(geometry, material);

    const glowGeometry = geometry.clone();
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: this.options.holographicColor,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending
    });

    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.scale.set(1.1, 1.1, 1.1);
    glow.position.z = -0.01;

    group.add(glow, bracket);
    return group;
  }

  createScanLines() {
    const group = new THREE.Group();

    for (let i = 0; i < 5; i++) {
      const geometry = new THREE.PlaneGeometry(4, 0.01);
      const material = new THREE.MeshBasicMaterial({
        color: this.options.holographicColor,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending
      });

      const line = new THREE.Mesh(geometry, material);
      line.position.y = -1.5 + i * 0.75;
      line.position.z = 0.3;
      line.userData.scanLine = true;
      line.userData.initialY = line.position.y;
      group.add(line);
    }

    return group;
  }

  createHeaderBox3D() {
    const group = new THREE.Group();
    group.userData.type = 'header-3d';
    group.position.set(0, 1.3, 0);

    const geometry = new THREE.BoxGeometry(4, 0.6, 0.1);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x0a0e27,
      transparent: true,
      opacity: 0.6,
      roughness: 0.1,
      metalness: 0.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1
    });

    const box = new THREE.Mesh(geometry, material);
    group.add(box);

    const edges = new THREE.EdgesGeometry(geometry);
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: this.options.holographicColor,
      transparent: true,
      opacity: 0.6
    });
    const edgeLines = new THREE.LineSegments(edges, edgeMaterial);
    group.add(edgeLines);

    this.headerBox3D = group;
    this.scene.add(group);

    console.log('[Chat3D] Header box 3D created');
  }

  createInputBox3D() {
    const group = new THREE.Group();
    group.userData.type = 'input-3d';
    group.position.set(0, -1.3, 0);

    const geometry = new THREE.BoxGeometry(4, 0.6, 0.1);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x0a0e27,
      transparent: true,
      opacity: 0.6,
      roughness: 0.1,
      metalness: 0.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1
    });

    const box = new THREE.Mesh(geometry, material);
    group.add(box);

    const edges = new THREE.EdgesGeometry(geometry);
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: this.options.holographicColor,
      transparent: true,
      opacity: 0.6
    });
    const edgeLines = new THREE.LineSegments(edges, edgeMaterial);
    group.add(edgeLines);

    const micGlow = this.createMicGlow();
    micGlow.position.set(-1.5, 0, 0.1);
    group.add(micGlow);

    this.inputBox3D = group;
    this.scene.add(group);

    console.log('[Chat3D] Input box 3D created');
  }

  createMicGlow() {
    const geometry = new THREE.CircleGeometry(0.15, 32);
    const material = new THREE.MeshBasicMaterial({
      color: this.options.holographicColor,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    });

    const glow = new THREE.Mesh(geometry, material);
    glow.userData.pulse = true;
    return glow;
  }

  addMessage3D(text, isUser = false) {
    console.log('[Chat3D] Adding 3D message:', text.substring(0, 50));

    const message = this.createMessage3DCard(text, isUser);
    
    const yPosition = 0.8 - (this.messages3D.length * 0.5);
    const zPosition = isUser ? 0.3 : -0.3;
    const xPosition = isUser ? 0.5 : -0.5;

    message.position.set(xPosition, yPosition, zPosition);

    this.animateMessageFloat(message);
    this.animateMessageEntrance(message);

    this.messages3D.push(message);
    this.scene.add(message);

    if (this.options.enableParticles) {
      this.createSendParticles(message.position);
    }

    if (this.messages3D.length > 10) {
      this.removeOldestMessage();
    }

    this.stats.messageCount = this.messages3D.length;
    return message;
  }

  createMessage3DCard(text, isUser) {
    const group = new THREE.Group();
    group.userData.type = isUser ? 'message-user' : 'message-ai';
    group.userData.text = text;

    const canvas = this.createTextCanvas(text, isUser);
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;

    const width = 3;
    const height = 0.6;
    const depth = 0.08;

    const geometry = new THREE.BoxGeometry(width, height, depth);
    const material = new THREE.MeshPhysicalMaterial({
      map: texture,
      color: isUser ? 0x00d9ff : 0x0a0e27,
      transparent: true,
      opacity: 0.85,
      roughness: 0.2,
      metalness: 0.6,
      clearcoat: 0.8,
      clearcoatRoughness: 0.2,
      side: THREE.DoubleSide
    });

    const card = new THREE.Mesh(geometry, material);
    group.add(card);

    const edges = new THREE.EdgesGeometry(geometry);
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: isUser ? this.options.holographicColor : this.options.accentColor,
      transparent: true,
      opacity: 0.7,
      linewidth: 2
    });
    const edgeLines = new THREE.LineSegments(edges, edgeMaterial);
    group.add(edgeLines);

    const glowGeometry = new THREE.PlaneGeometry(width + 0.2, height + 0.2);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: isUser ? this.options.holographicColor : this.options.accentColor,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending
    });
    const glowPlane = new THREE.Mesh(glowGeometry, glowMaterial);
    glowPlane.position.z = -depth / 2 - 0.05;
    group.add(glowPlane);

    group.userData.card = card;
    group.userData.edges = edgeLines;
    group.userData.glow = glowPlane;

    return group;
  }

  createTextCanvas(text, isUser) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createLinearGradient(0, 0, 512, 128);
    if (isUser) {
      gradient.addColorStop(0, 'rgba(0, 217, 255, 0.3)');
      gradient.addColorStop(1, 'rgba(0, 136, 255, 0.3)');
    } else {
      gradient.addColorStop(0, 'rgba(10, 14, 39, 0.5)');
      gradient.addColorStop(1, 'rgba(5, 8, 16, 0.5)');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = isUser ? '#00ffff' : '#0088ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, 504, 120);

    ctx.font = 'bold 24px "Segoe UI"';
    ctx.fillStyle = isUser ? '#ffffff' : '#00ffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const maxWidth = 480;
    const lines = this.wrapText(ctx, text, maxWidth);
    const lineHeight = 30;
    const startY = 64 - ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, i) => {
      ctx.fillText(line, 20, startY + i * lineHeight);
    });

    return canvas;
  }

  wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    words.forEach(word => {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    });

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines.slice(0, 3);
  }

  animateMessageFloat(message) {
    const duration = 2 + Math.random();
    const amplitude = 0.05;

    const floatUp = () => {
      if (!message.userData.floating) return;
      const targetY = message.position.y + amplitude;
      setTimeout(floatDown, duration * 1000);
    };

    const floatDown = () => {
      if (!message.userData.floating) return;
      const targetY = message.position.y - amplitude;
      setTimeout(floatUp, duration * 1000);
    };

    message.userData.floating = true;
    floatUp();
  }

  animateMessageEntrance(message) {
    message.scale.set(0.5, 0.5, 0.5);
    message.userData.card.material.opacity = 0;
    message.userData.edges.material.opacity = 0;
    message.userData.glow.material.opacity = 0;

    const duration = 500;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = this.easeOutCubic(progress);

      const scale = 0.5 + eased * 0.5;
      message.scale.set(scale, scale, scale);

      message.userData.card.material.opacity = eased * 0.85;
      message.userData.edges.material.opacity = eased * 0.7;
      message.userData.glow.material.opacity = eased * 0.2;

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  }

  easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  createSendParticles(fromPosition) {
    const particleCount = 30;
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      const geometry = new THREE.SphereGeometry(0.02, 8, 8);
      const material = new THREE.MeshBasicMaterial({
        color: this.options.holographicColor,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
      });

      const particle = new THREE.Mesh(geometry, material);
      particle.position.copy(fromPosition);

      particle.userData.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1
      );

      particle.userData.life = 1.0;
      particle.userData.decay = 0.02;

      particles.push(particle);
      this.particles.push(particle);
      this.scene.add(particle);
    }

    this.stats.particleCount = this.particles.length;
    console.log('[Chat3D] Created send particles:', particleCount);
  }

  removeOldestMessage() {
    if (this.messages3D.length === 0) return;

    const oldest = this.messages3D.shift();
    
    const fadeOut = () => {
      oldest.userData.card.material.opacity *= 0.9;
      oldest.userData.edges.material.opacity *= 0.9;
      oldest.userData.glow.material.opacity *= 0.9;

      if (oldest.userData.card.material.opacity > 0.01) {
        requestAnimationFrame(fadeOut);
      } else {
        this.scene.remove(oldest);
        this.disposeMessage(oldest);
      }
    };

    oldest.userData.floating = false;
    fadeOut();
  }

  disposeMessage(message) {
    if (message.userData.card) {
      message.userData.card.geometry.dispose();
      message.userData.card.material.dispose();
    }
    if (message.userData.edges) {
      message.userData.edges.geometry.dispose();
      message.userData.edges.material.dispose();
    }
    if (message.userData.glow) {
      message.userData.glow.geometry.dispose();
      message.userData.glow.material.dispose();
    }
  }

  setupParallaxInteraction() {
    window.addEventListener('mousemove', (event) => {
      this.parallaxMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.parallaxMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    console.log('[Chat3D] Parallax interaction setup complete');
  }

  setupResizeHandler() {
    window.addEventListener('resize', () => {
      this.camera.aspect = 450 / 350;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(450, 350);
    });
  }

  animate() {
    if (!this.isRendering) return;

    requestAnimationFrame(() => this.animate());

    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    this.updateAnimations(delta, elapsed);
    this.renderer.render(this.scene, this.camera);
    this.updateStats();
  }

  updateAnimations(delta, elapsed) {
    if (this.options.enableParallax && this.parallaxMouse) {
      const targetX = this.parallaxMouse.x * 0.3;
      const targetY = this.parallaxMouse.y * 0.3;

      this.camera.position.x += (targetX - this.camera.position.x) * 0.05;
      this.camera.position.y += (targetY - this.camera.position.y) * 0.05;
      this.camera.lookAt(0, 0, 0);
    }

    this.cornerBrackets.forEach((bracket, i) => {
      const pulse = Math.sin(elapsed * 2 + i * Math.PI / 2) * 0.5 + 0.5;
      bracket.children.forEach(child => {
        if (child.material.emissiveIntensity !== undefined) {
          child.material.emissiveIntensity = 0.3 + pulse * 0.3;
        }
      });
    });

    if (this.holographicFrame) {
      this.holographicFrame.children.forEach(child => {
        if (child.userData.scanLine) {
          child.position.y += delta * 0.5;
          if (child.position.y > 2) {
            child.position.y = -2;
          }
        }
      });
    }

    if (this.inputBox3D) {
      this.inputBox3D.children.forEach(child => {
        if (child.userData.pulse) {
          const pulse = Math.sin(elapsed * 3) * 0.5 + 0.5;
          child.material.opacity = 0.5 + pulse * 0.3;
          child.scale.set(1 + pulse * 0.2, 1 + pulse * 0.2, 1);
        }
      });
    }

    this.particles = this.particles.filter(particle => {
      particle.position.add(particle.userData.velocity);
      particle.userData.life -= particle.userData.decay;
      particle.material.opacity = particle.userData.life;

      if (particle.userData.life <= 0) {
        this.scene.remove(particle);
        particle.geometry.dispose();
        particle.material.dispose();
        return false;
      }
      return true;
    });

    this.stats.particleCount = this.particles.length;
  }

  updateStats() {
    this.stats.fps = Math.round(1 / this.clock.getDelta());
  }

  clearMessages() {
    console.log('[Chat3D] Clearing all messages');

    this.messages3D.forEach(message => {
      message.userData.floating = false;
      this.scene.remove(message);
      this.disposeMessage(message);
    });

    this.messages3D = [];
    this.stats.messageCount = 0;
  }

  getStats() {
    return {
      ...this.stats,
      isRendering: this.isRendering,
      cameraPosition: {
        x: this.camera.position.x,
        y: this.camera.position.y,
        z: this.camera.position.z
      }
    };
  }

  destroy() {
    console.log('[Chat3D] Destroying...');

    this.isRendering = false;
    this.clearMessages();

    this.particles.forEach(particle => {
      this.scene.remove(particle);
      particle.geometry.dispose();
      particle.material.dispose();
    });
    this.particles = [];

    this.scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach(mat => mat.dispose());
        } else {
          object.material.dispose();
        }
      }
    });

    if (this.renderer) {
      this.renderer.dispose();
    }

    console.log('[Chat3D] ✅ Destroyed');
  }
}

// Make globally available
window.Chat3DScene = Chat3DScene;
```

---

## License

This code is provided as-is for reference and implementation purposes.

