/**
 * WebSocket Console Debugger
 * Real-time WebSocket connection monitoring and diagnostics
 * Access via: window.WS_DEBUG in F12 console
 */

class WebSocketConsoleDebugger {
  constructor() {
    this.connections = [];
    this.messageLog = [];
    this.maxLogSize = 100;
    this.monitoring = false;
    this.init();
  }
  
  init() {
    console.log('%c🌐 WebSocket Debugger Loaded', 'color: #8b5cf6; font-weight: bold;');
    this.hookWebSocket();
  }
  
  hookWebSocket() {
    const OriginalWebSocket = window.WebSocket;
    const self = this;
    
    window.WebSocket = function(url, protocols) {
      const ws = new OriginalWebSocket(url, protocols);
      
      const connectionId = Date.now() + Math.random();
      const connection = {
        id: connectionId,
        url,
        protocols,
        state: 'CONNECTING',
        created: Date.now(),
        messages: {
          sent: 0,
          received: 0,
          bytes: { sent: 0, received: 0 }
        },
        errors: [],
        closures: []
      };
      
      self.connections.push(connection);
      
      console.log(`%c🔌 WebSocket Connecting: ${url}`, 'color: #8b5cf6; font-weight: bold;');
      
      // Hook events
      const originalOnOpen = ws.onopen;
      ws.onopen = function(event) {
        connection.state = 'OPEN';
        connection.openedAt = Date.now();
        console.log(`%c✅ WebSocket Connected: ${url}`, 'color: #00ff88;');
        if (originalOnOpen) originalOnOpen.call(ws, event);
      };
      
      const originalOnMessage = ws.onmessage;
      ws.onmessage = function(event) {
        connection.messages.received++;
        connection.messages.bytes.received += event.data.length || 0;
        
        self.logMessage(connectionId, 'RECEIVED', event.data);
        
        if (originalOnMessage) originalOnMessage.call(ws, event);
      };
      
      const originalOnError = ws.onerror;
      ws.onerror = function(event) {
        connection.errors.push({
          timestamp: Date.now(),
          error: event
        });
        console.error(`%c❌ WebSocket Error: ${url}`, 'color: #ff4444;', event);
        if (originalOnError) originalOnError.call(ws, event);
      };
      
      const originalOnClose = ws.onclose;
      ws.onclose = function(event) {
        connection.state = 'CLOSED';
        connection.closedAt = Date.now();
        connection.closures.push({
          timestamp: Date.now(),
          code: event.code,
          reason: event.reason,
          wasClean: event.wasClean
        });
        console.log(`%c🔌 WebSocket Closed: ${url}`, 'color: #ffaa00;', {
          code: event.code,
          reason: event.reason,
          wasClean: event.wasClean
        });
        if (originalOnClose) originalOnClose.call(ws, event);
      };
      
      // Hook send method
      const originalSend = ws.send.bind(ws);
      ws.send = function(data) {
        connection.messages.sent++;
        connection.messages.bytes.sent += data.length || data.byteLength || 0;
        
        self.logMessage(connectionId, 'SENT', data);
        
        return originalSend(data);
      };
      
      return ws;
    };
    
    // Preserve static properties
    window.WebSocket.CONNECTING = OriginalWebSocket.CONNECTING;
    window.WebSocket.OPEN = OriginalWebSocket.OPEN;
    window.WebSocket.CLOSING = OriginalWebSocket.CLOSING;
    window.WebSocket.CLOSED = OriginalWebSocket.CLOSED;
  }
  
  logMessage(connectionId, direction, data) {
    const message = {
      connectionId,
      direction,
      timestamp: Date.now(),
      data,
      size: data.length || data.byteLength || 0
    };
    
    this.messageLog.push(message);
    
    // Keep log size manageable
    if (this.messageLog.length > this.maxLogSize) {
      this.messageLog.shift();
    }
    
    if (this.monitoring) {
      const icon = direction === 'SENT' ? '📤' : '📥';
      const color = direction === 'SENT' ? '#8b5cf6' : '#00d9ff';
      
      let preview = data;
      if (typeof data === 'string' && data.length > 100) {
        preview = data.substring(0, 100) + '...';
      } else if (data instanceof ArrayBuffer) {
        preview = `ArrayBuffer(${data.byteLength} bytes)`;
      }
      
      console.log(`%c${icon} WS [${direction}]`, `color: ${color};`, preview);
    }
  }
  
  // ========== PUBLIC API ==========
  
  help() {
    console.log('%c🌐 WebSocket Console Debugger - Commands', 'color: #8b5cf6; font-size: 14px; font-weight: bold;');
    console.log('');
    console.log('%cConnection Management:', 'color: #00ff88; font-weight: bold;');
    console.log('  WS_DEBUG.connections()       - Show all connections');
    console.log('  WS_DEBUG.active()            - Show active connections');
    console.log('  WS_DEBUG.stats(id)           - Show connection statistics');
    console.log('');
    console.log('%cMessage Logging:', 'color: #00ff88; font-weight: bold;');
    console.log('  WS_DEBUG.startMonitor()      - Start live message monitoring');
    console.log('  WS_DEBUG.stopMonitor()       - Stop live message monitoring');
    console.log('  WS_DEBUG.messages(limit)     - Show recent messages');
    console.log('  WS_DEBUG.clearMessages()     - Clear message log');
    console.log('');
    console.log('%cDiagnostics:', 'color: #00ff88; font-weight: bold;');
    console.log('  WS_DEBUG.analyze(id)         - Analyze connection health');
    console.log('  WS_DEBUG.detectIssues()      - Detect connection issues');
    console.log('  WS_DEBUG.throughput(id)      - Show throughput metrics');
  }
  
  connections() {
    console.log('%c🌐 WebSocket Connections', 'color: #8b5cf6; font-size: 14px; font-weight: bold;');
    
    if (this.connections.length === 0) {
      console.log('%c⚠️ No WebSocket connections detected', 'color: #ffaa00;');
      return;
    }
    
    console.table(this.connections.map(conn => ({
      ID: conn.id.toString().substring(0, 8),
      URL: conn.url,
      State: conn.state,
      Sent: conn.messages.sent,
      Received: conn.messages.received,
      Errors: conn.errors.length,
      Age: ((Date.now() - conn.created) / 1000).toFixed(1) + 's'
    })));
  }
  
  active() {
    console.log('%c✅ Active WebSocket Connections', 'color: #8b5cf6; font-size: 14px; font-weight: bold;');
    
    const activeConns = this.connections.filter(conn => conn.state === 'OPEN');
    
    if (activeConns.length === 0) {
      console.log('%c⚠️ No active WebSocket connections', 'color: #ffaa00;');
      return;
    }
    
    console.table(activeConns.map(conn => ({
      ID: conn.id.toString().substring(0, 8),
      URL: conn.url,
      Sent: conn.messages.sent,
      Received: conn.messages.received,
      'Sent (KB)': (conn.messages.bytes.sent / 1024).toFixed(2),
      'Received (KB)': (conn.messages.bytes.received / 1024).toFixed(2),
      Uptime: ((Date.now() - conn.openedAt) / 1000).toFixed(1) + 's'
    })));
  }
  
  stats(id) {
    console.log('%c📊 Connection Statistics', 'color: #8b5cf6; font-size: 14px; font-weight: bold;');
    
    const conn = this.connections.find(c => c.id.toString().startsWith(id)) || this.connections[this.connections.length - 1];
    
    if (!conn) {
      console.log('%c❌ Connection not found', 'color: #ff4444;');
      return;
    }
    
    const uptime = conn.openedAt ? ((Date.now() - conn.openedAt) / 1000).toFixed(1) : 'N/A';
    const messageRate = conn.openedAt 
      ? ((conn.messages.sent + conn.messages.received) / ((Date.now() - conn.openedAt) / 1000)).toFixed(2)
      : 0;
    
    console.log(`%cURL: ${conn.url}`, 'color: #8b5cf6; font-weight: bold;');
    console.log('');
    
    console.table({
      'State': conn.state,
      'Created': new Date(conn.created).toLocaleTimeString(),
      'Uptime (s)': uptime,
      'Messages Sent': conn.messages.sent,
      'Messages Received': conn.messages.received,
      'Bytes Sent': (conn.messages.bytes.sent / 1024).toFixed(2) + ' KB',
      'Bytes Received': (conn.messages.bytes.received / 1024).toFixed(2) + ' KB',
      'Message Rate (msg/s)': messageRate,
      'Errors': conn.errors.length,
      'Closures': conn.closures.length
    });
    
    if (conn.errors.length > 0) {
      console.log('');
      console.log('%cRecent Errors:', 'color: #ff4444; font-weight: bold;');
      conn.errors.slice(-5).forEach(error => {
        console.error(new Date(error.timestamp).toLocaleTimeString(), error.error);
      });
    }
    
    if (conn.closures.length > 0) {
      console.log('');
      console.log('%cClosure History:', 'color: #ffaa00; font-weight: bold;');
      console.table(conn.closures.map(closure => ({
        Time: new Date(closure.timestamp).toLocaleTimeString(),
        Code: closure.code,
        Reason: closure.reason || 'N/A',
        Clean: closure.wasClean ? '✅' : '❌'
      })));
    }
  }
  
  startMonitor() {
    this.monitoring = true;
    console.log('%c▶️ Live WebSocket monitoring started', 'color: #8b5cf6;');
    console.log('%c   All WebSocket messages will be logged in real-time', 'color: #8892b0;');
  }
  
  stopMonitor() {
    this.monitoring = false;
    console.log('%c⏹️ Live WebSocket monitoring stopped', 'color: #8b5cf6;');
  }
  
  messages(limit = 20) {
    console.log('%c📜 Recent WebSocket Messages', 'color: #8b5cf6; font-size: 14px; font-weight: bold;');
    
    if (this.messageLog.length === 0) {
      console.log('%c⚠️ No messages logged yet', 'color: #ffaa00;');
      return;
    }
    
    const recent = this.messageLog.slice(-limit);
    
    console.table(recent.map(msg => ({
      Time: new Date(msg.timestamp).toLocaleTimeString(),
      Direction: msg.direction,
      ConnID: msg.connectionId.toString().substring(0, 8),
      Size: msg.size + ' bytes',
      Preview: typeof msg.data === 'string' 
        ? msg.data.substring(0, 50) 
        : msg.data instanceof ArrayBuffer 
        ? `Binary(${msg.data.byteLength})`
        : String(msg.data).substring(0, 50)
    })));
  }
  
  clearMessages() {
    this.messageLog = [];
    console.log('%c🗑️ Message log cleared', 'color: #8b5cf6;');
  }
  
  analyze(id) {
    console.log('%c🔍 Connection Analysis', 'color: #8b5cf6; font-size: 14px; font-weight: bold;');
    
    const conn = this.connections.find(c => c.id.toString().startsWith(id)) || this.connections[this.connections.length - 1];
    
    if (!conn) {
      console.log('%c❌ Connection not found', 'color: #ff4444;');
      return;
    }
    
    console.log(`%cURL: ${conn.url}`, 'color: #8b5cf6; font-weight: bold;');
    console.log('');
    
    // Health check
    const health = [];
    
    if (conn.state !== 'OPEN') {
      health.push({
        status: '❌',
        check: 'Connection State',
        result: `Not connected (${conn.state})`,
        severity: 'ERROR'
      });
    } else {
      health.push({
        status: '✅',
        check: 'Connection State',
        result: 'Connected',
        severity: 'OK'
      });
    }
    
    // Message flow
    if (conn.messages.sent > 0 || conn.messages.received > 0) {
      health.push({
        status: '✅',
        check: 'Message Flow',
        result: `${conn.messages.sent} sent, ${conn.messages.received} received`,
        severity: 'OK'
      });
    } else {
      health.push({
        status: '⚠️',
        check: 'Message Flow',
        result: 'No messages exchanged',
        severity: 'WARNING'
      });
    }
    
    // Error rate
    if (conn.errors.length > 5) {
      health.push({
        status: '⚠️',
        check: 'Error Rate',
        result: `${conn.errors.length} errors detected`,
        severity: 'WARNING'
      });
    } else if (conn.errors.length > 0) {
      health.push({
        status: '⚠️',
        check: 'Error Rate',
        result: `${conn.errors.length} minor errors`,
        severity: 'INFO'
      });
    } else {
      health.push({
        status: '✅',
        check: 'Error Rate',
        result: 'No errors',
        severity: 'OK'
      });
    }
    
    // Throughput
    if (conn.openedAt) {
      const uptime = (Date.now() - conn.openedAt) / 1000;
      const throughput = (conn.messages.bytes.sent + conn.messages.bytes.received) / uptime / 1024;
      
      health.push({
        status: throughput > 0 ? '✅' : '⚠️',
        check: 'Throughput',
        result: throughput.toFixed(2) + ' KB/s',
        severity: throughput > 0 ? 'OK' : 'WARNING'
      });
    }
    
    console.table(health);
    
    // Recommendations
    console.log('');
    console.log('%cRecommendations:', 'color: #00d9ff; font-weight: bold;');
    
    const errors = health.filter(h => h.severity === 'ERROR');
    const warnings = health.filter(h => h.severity === 'WARNING');
    
    if (errors.length === 0 && warnings.length === 0) {
      console.log('%c  ✅ Connection is healthy!', 'color: #00ff88;');
    } else {
      errors.forEach(error => {
        console.log(`%c  ❌ ${error.check}: ${error.result}`, 'color: #ff4444;');
      });
      warnings.forEach(warning => {
        console.log(`%c  ⚠️ ${warning.check}: ${warning.result}`, 'color: #ffaa00;');
      });
    }
  }
  
  detectIssues() {
    console.log('%c🔍 Detecting WebSocket Issues...', 'color: #8b5cf6; font-size: 14px; font-weight: bold;');
    console.log('');
    
    const issues = [];
    
    // Check for failed connections
    const failed = this.connections.filter(conn => conn.errors.length > 0 && conn.state !== 'OPEN');
    if (failed.length > 0) {
      issues.push({
        severity: 'ERROR',
        issue: 'Failed Connections',
        count: failed.length,
        fix: 'Check network connectivity and server status'
      });
    }
    
    // Check for frequent disconnections
    const reconnecting = this.connections.filter(conn => conn.closures.length > 3);
    if (reconnecting.length > 0) {
      issues.push({
        severity: 'WARNING',
        issue: 'Frequent Reconnections',
        count: reconnecting.length,
        fix: 'Check network stability and keepalive settings'
      });
    }
    
    // Check for one-way communication
    const oneWay = this.connections.filter(conn => 
      (conn.messages.sent > 10 && conn.messages.received === 0) ||
      (conn.messages.received > 10 && conn.messages.sent === 0)
    );
    if (oneWay.length > 0) {
      issues.push({
        severity: 'WARNING',
        issue: 'One-way Communication',
        count: oneWay.length,
        fix: 'Check if messages are being sent/received properly'
      });
    }
    
    // Check for high error rate
    const highErrors = this.connections.filter(conn => 
      conn.errors.length > 10
    );
    if (highErrors.length > 0) {
      issues.push({
        severity: 'ERROR',
        issue: 'High Error Rate',
        count: highErrors.length,
        fix: 'Check error logs and fix underlying issues'
      });
    }
    
    if (issues.length === 0) {
      console.log('%c✅ No WebSocket issues detected!', 'color: #00ff88; font-weight: bold;');
      return;
    }
    
    console.table(issues);
  }
  
  throughput(id) {
    const conn = this.connections.find(c => c.id.toString().startsWith(id)) || this.connections[this.connections.length - 1];
    
    if (!conn) {
      console.log('%c❌ Connection not found', 'color: #ff4444;');
      return;
    }
    
    console.log('%c📊 Throughput Metrics', 'color: #8b5cf6; font-size: 14px; font-weight: bold;');
    console.log(`%cURL: ${conn.url}`, 'color: #8b5cf6; font-weight: bold;');
    console.log('');
    
    if (!conn.openedAt) {
      console.log('%c⚠️ Connection not yet opened', 'color: #ffaa00;');
      return;
    }
    
    const uptime = (Date.now() - conn.openedAt) / 1000;
    const msgPerSec = (conn.messages.sent + conn.messages.received) / uptime;
    const kbPerSec = (conn.messages.bytes.sent + conn.messages.bytes.received) / uptime / 1024;
    
    console.table({
      'Messages/sec': msgPerSec.toFixed(2),
      'KB/sec': kbPerSec.toFixed(2),
      'Sent (KB)': (conn.messages.bytes.sent / 1024).toFixed(2),
      'Received (KB)': (conn.messages.bytes.received / 1024).toFixed(2),
      'Total (KB)': ((conn.messages.bytes.sent + conn.messages.bytes.received) / 1024).toFixed(2),
      'Uptime (s)': uptime.toFixed(1)
    });
  }
}

// Initialize and expose globally
if (typeof window !== 'undefined') {
  window.WS_DEBUG = new WebSocketConsoleDebugger();
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = WebSocketConsoleDebugger;
}

