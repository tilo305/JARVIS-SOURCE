/**
 * JARVIS HUD Components
 * Based on "bOoKs On Ui.md" reference implementation
 */

/**
 * Circular HUD Progress Ring Component
 */
class CircularHUDRing {
  constructor(container, options = {}) {
    this.container = typeof container === 'string' 
      ? document.querySelector(container) 
      : container;
    
    this.options = {
      radius: options.radius || 100,
      strokeWidth: options.strokeWidth || 4,
      color: options.color || '#00ffff',
      backgroundColor: options.backgroundColor || 'rgba(0, 255, 255, 0.2)',
      ...options
    };
    
    this.progress = 0;
    this.init();
  }
  
  init() {
    if (!this.container) {
      console.error('CircularHUDRing: Container not found');
      return;
    }
    
    const size = this.options.radius * 2;
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('width', size);
    this.svg.setAttribute('height', size);
    this.svg.setAttribute('class', 'jarvis-circular-ring');
    this.svg.style.transform = 'rotate(-90deg)';
    this.svg.style.transformOrigin = 'center';
    
    // Background ring
    this.bgCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    this.bgCircle.setAttribute('cx', this.options.radius);
    this.bgCircle.setAttribute('cy', this.options.radius);
    this.bgCircle.setAttribute('r', this.options.radius - this.options.strokeWidth);
    this.bgCircle.setAttribute('fill', 'transparent');
    this.bgCircle.setAttribute('stroke', this.options.backgroundColor);
    this.bgCircle.setAttribute('stroke-width', this.options.strokeWidth);
    
    // Progress ring
    this.progressCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    this.progressCircle.setAttribute('cx', this.options.radius);
    this.progressCircle.setAttribute('cy', this.options.radius);
    this.progressCircle.setAttribute('r', this.options.radius - this.options.strokeWidth);
    this.progressCircle.setAttribute('fill', 'transparent');
    this.progressCircle.setAttribute('stroke', this.options.color);
    this.progressCircle.setAttribute('stroke-width', this.options.strokeWidth);
    this.progressCircle.setAttribute('stroke-linecap', 'round');
    this.progressCircle.style.filter = `drop-shadow(0 0 8px ${this.options.color})`;
    this.progressCircle.style.transition = 'stroke-dashoffset 1s cubic-bezier(0.43, 0.13, 0.23, 0.96)';
    
    this.svg.appendChild(this.bgCircle);
    this.svg.appendChild(this.progressCircle);
    this.container.appendChild(this.svg);
    
    this.circumference = 2 * Math.PI * (this.options.radius - this.options.strokeWidth);
    this.progressCircle.setAttribute('stroke-dasharray', this.circumference);
    this.updateProgress(0);
  }
  
  updateProgress(progress) {
    this.progress = Math.max(0, Math.min(100, progress));
    const strokeDashoffset = this.circumference - (this.progress / 100) * this.circumference;
    this.progressCircle.setAttribute('stroke-dashoffset', strokeDashoffset);
  }
  
  destroy() {
    if (this.svg && this.svg.parentNode) {
      this.svg.parentNode.removeChild(this.svg);
    }
  }
}

/**
 * Arc Reactor Core Component
 */
class ArcReactorCore {
  constructor(container, options = {}) {
    this.container = typeof container === 'string' 
      ? document.querySelector(container) 
      : container;
    
    this.options = {
      size: options.size || 80,
      powerLevel: options.powerLevel || 0,
      ...options
    };
    
    this.init();
  }
  
  init() {
    if (!this.container) {
      console.error('ArcReactorCore: Container not found');
      return;
    }
    
    this.element = document.createElement('div');
    this.element.className = 'arc-reactor-core';
    this.element.style.width = `${this.options.size}px`;
    this.element.style.height = `${this.options.size}px`;
    this.element.style.borderRadius = '50%';
    this.element.style.background = `radial-gradient(circle, rgba(0, 255, 255, ${this.options.powerLevel / 100}) 0%, transparent 70%)`;
    this.element.style.border = `2px solid rgba(0, 255, 255, ${0.3 + this.options.powerLevel / 200})`;
    this.element.style.boxShadow = `0 0 ${20 + this.options.powerLevel / 2}px rgba(0, 255, 255, ${0.4 + this.options.powerLevel / 250})`;
    this.element.style.transition = 'all 0.5s cubic-bezier(0.43, 0.13, 0.23, 0.96)';
    this.element.style.position = 'relative';
    
    // Inner glow
    const innerGlow = document.createElement('div');
    innerGlow.style.position = 'absolute';
    innerGlow.style.top = '50%';
    innerGlow.style.left = '50%';
    innerGlow.style.transform = 'translate(-50%, -50%)';
    innerGlow.style.width = '60%';
    innerGlow.style.height = '60%';
    innerGlow.style.borderRadius = '50%';
    innerGlow.style.background = `radial-gradient(circle, rgba(0, 255, 255, ${0.8 + this.options.powerLevel / 500}) 0%, transparent 100%)`;
    innerGlow.className = 'arc-reactor-inner-glow';
    
    this.element.appendChild(innerGlow);
    this.container.appendChild(this.element);
    
    this.startPulse();
  }
  
  updatePowerLevel(level) {
    this.options.powerLevel = Math.max(0, Math.min(100, level));
    const opacity = this.options.powerLevel / 100;
    this.element.style.background = `radial-gradient(circle, rgba(0, 255, 255, ${opacity}) 0%, transparent 70%)`;
    this.element.style.borderColor = `rgba(0, 255, 255, ${0.3 + opacity * 0.5})`;
    this.element.style.boxShadow = `0 0 ${20 + this.options.powerLevel / 2}px rgba(0, 255, 255, ${0.4 + opacity * 0.3})`;
    
    const innerGlow = this.element.querySelector('.arc-reactor-inner-glow');
    if (innerGlow) {
      innerGlow.style.background = `radial-gradient(circle, rgba(0, 255, 255, ${0.8 + opacity * 0.2}) 0%, transparent 100%)`;
    }
  }
  
  startPulse() {
    if (!window.requestAnimationFrame) return;
    
    let time = 0;
    const pulse = () => {
      time += 0.02;
      const pulseIntensity = Math.sin(time) * 0.1 + 0.9;
      const currentOpacity = (this.options.powerLevel / 100) * pulseIntensity;
      
      this.element.style.boxShadow = `0 0 ${(20 + this.options.powerLevel / 2) * pulseIntensity}px rgba(0, 255, 255, ${(0.4 + currentOpacity * 0.3) * pulseIntensity})`;
      
      requestAnimationFrame(pulse);
    };
    
    requestAnimationFrame(pulse);
  }
  
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}

/**
 * HUD Panel Component
 */
class HUDPanel {
  constructor(container, options = {}) {
    this.container = typeof container === 'string' 
      ? document.querySelector(container) 
      : container;
    
    this.options = {
      id: options.id || 'panel',
      title: options.title || 'Panel',
      isActive: false,
      ...options
    };
    
    this.init();
  }
  
  init() {
    if (!this.container) {
      console.error('HUDPanel: Container not found');
      return;
    }
    
    this.element = document.createElement('div');
    this.element.className = `hud-panel panel-${this.options.id}`;
    this.element.setAttribute('data-panel-id', this.options.id);
    
    if (this.options.isActive) {
      this.element.classList.add('active');
    }
    
    // Panel header
    const header = document.createElement('div');
    header.className = 'hud-panel-header';
    header.textContent = this.options.title;
    
    // Panel content
    const content = document.createElement('div');
    content.className = 'hud-panel-content';
    
    this.element.appendChild(header);
    this.element.appendChild(content);
    this.container.appendChild(this.element);
    
    this.contentElement = content;
  }
  
  setActive(active) {
    this.options.isActive = active;
    if (active) {
      this.element.classList.add('active');
    } else {
      this.element.classList.remove('active');
    }
  }
  
  setContent(html) {
    if (this.contentElement) {
      this.contentElement.innerHTML = html;
    }
  }
  
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}

/**
 * JARVIS HUD Manager - Main orchestrator
 */
class JarvisHUDManager extends (window.JarvisUtils?.EventEmitter || class {}) {
  constructor(container) {
    super();
    
    this.container = typeof container === 'string' 
      ? document.querySelector(container) 
      : container;
    
    this.components = {
      rings: [],
      arcReactor: null,
      panels: []
    };
    
    this.state = {
      powerLevel: 0,
      cpu: 0,
      memory: 0,
      network: 0,
      activePanel: null
    };
    
    this.init();
  }
  
  init() {
    if (!this.container) {
      console.error('JarvisHUDManager: Container not found');
      return;
    }
    
    // Create HUD structure
    this.createHUDStructure();
    
    // Initialize components
    this.initializeComponents();
    
    // Setup update loop
    this.startUpdateLoop();
  }
  
  createHUDStructure() {
    // Arc Reactor Hub
    const hubContainer = document.createElement('div');
    hubContainer.className = 'arc-reactor-hub';
    this.container.appendChild(hubContainer);
    this.hubContainer = hubContainer;
    
    // HUD Rings Container
    const ringsContainer = document.createElement('div');
    ringsContainer.className = 'hud-rings';
    this.container.appendChild(ringsContainer);
    this.ringsContainer = ringsContainer;
    
    // HUD Panels Container
    const panelsContainer = document.createElement('div');
    panelsContainer.className = 'hud-panels';
    this.container.appendChild(panelsContainer);
    this.panelsContainer = panelsContainer;
  }
  
  initializeComponents() {
    // Arc Reactor
    if (this.hubContainer) {
      this.components.arcReactor = new ArcReactorCore(this.hubContainer, {
        size: 80,
        powerLevel: this.state.powerLevel
      });
    }
    
    // Circular Rings
    const ringConfigs = [
      { id: 'cpu', radius: 120, color: '#00ffff' },
      { id: 'memory', radius: 160, color: '#00ccff' },
      { id: 'network', radius: 200, color: '#0099ff' }
    ];
    
    ringConfigs.forEach(config => {
      const ringContainer = document.createElement('div');
      ringContainer.className = `hud-ring-container ring-${config.id}`;
      ringContainer.style.position = 'absolute';
      ringContainer.style.top = '50%';
      ringContainer.style.left = '50%';
      ringContainer.style.transform = 'translate(-50%, -50%)';
      this.ringsContainer.appendChild(ringContainer);
      
      const ring = new CircularHUDRing(ringContainer, {
        radius: config.radius,
        color: config.color
      });
      
      this.components.rings.push({ id: config.id, ring, container: ringContainer });
    });
  }
  
  updateSystemMetrics(metrics) {
    if (metrics.powerLevel !== undefined) {
      this.state.powerLevel = metrics.powerLevel;
      if (this.components.arcReactor) {
        this.components.arcReactor.updatePowerLevel(metrics.powerLevel);
      }
    }
    
    if (metrics.cpu !== undefined) {
      this.state.cpu = metrics.cpu;
      const cpuRing = this.components.rings.find(r => r.id === 'cpu');
      if (cpuRing) cpuRing.ring.updateProgress(metrics.cpu);
    }
    
    if (metrics.memory !== undefined) {
      this.state.memory = metrics.memory;
      const memoryRing = this.components.rings.find(r => r.id === 'memory');
      if (memoryRing) memoryRing.ring.updateProgress(metrics.memory);
    }
    
    if (metrics.network !== undefined) {
      this.state.network = metrics.network;
      const networkRing = this.components.rings.find(r => r.id === 'network');
      if (networkRing) networkRing.ring.updateProgress(metrics.network);
    }
    
    this.emit('metricsUpdated', this.state);
  }
  
  startUpdateLoop() {
    // Simulate system metrics updates (replace with real data)
    if (window.requestAnimationFrame) {
      let time = 0;
      const update = () => {
        time += 0.01;
        
        // Simulate metrics (replace with real data source)
        this.updateSystemMetrics({
          powerLevel: 85 + Math.sin(time) * 10,
          cpu: 50 + Math.sin(time * 1.5) * 20,
          memory: 60 + Math.cos(time * 0.8) * 15,
          network: 40 + Math.sin(time * 2) * 25
        });
        
        requestAnimationFrame(update);
      };
      
      requestAnimationFrame(update);
    }
  }
  
  destroy() {
    // Cleanup all components
    this.components.rings.forEach(({ ring }) => ring.destroy());
    if (this.components.arcReactor) {
      this.components.arcReactor.destroy();
    }
    this.components.panels.forEach(panel => panel.destroy());
  }
}

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.JarvisHUD = {
    CircularHUDRing,
    ArcReactorCore,
    HUDPanel,
    JarvisHUDManager
  };
}

