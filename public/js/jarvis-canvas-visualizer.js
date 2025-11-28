/**
 * JARVIS Canvas Data Visualizer
 * Based on "bOoKs On Ui.md" reference implementation
 */

/**
 * Particle System for JARVIS Background
 */
class JarvisParticleSystem {
  constructor(canvas, options = {}) {
    this.canvas = typeof canvas === 'string' 
      ? document.querySelector(canvas) 
      : canvas;
    
    if (!this.canvas) {
      console.error('JarvisParticleSystem: Canvas not found');
      return;
    }
    
    this.ctx = this.canvas.getContext('2d');
    this.options = {
      particleCount: options.particleCount || 100,
      connectionDistance: options.connectionDistance || 150,
      particleColor: options.particleColor || 'rgba(0, 255, 255, 0.5)',
      connectionColor: options.connectionColor || 'rgba(0, 255, 255, 0.2)',
      ...options
    };
    
    this.particles = [];
    this.animationId = null;
    this.isRunning = false;
    
    this.init();
  }
  
  init() {
    this.setupCanvas();
    this.createParticles();
    this.start();
  }
  
  setupCanvas() {
    const resize = () => {
      this.canvas.width = this.canvas.offsetWidth;
      this.canvas.height = this.canvas.offsetHeight;
    };
    
    resize();
    window.addEventListener('resize', resize);
  }
  
  createParticles() {
    this.particles = [];
    for (let i = 0; i < this.options.particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.2,
      });
    }
  }
  
  animate() {
    if (!this.isRunning) return;
    
    // Clear with fade effect
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Update and draw particles
    this.particles.forEach((particle, i) => {
      // Update position
      particle.x += particle.vx;
      particle.y += particle.vy;
      
      // Wrap around edges
      if (particle.x < 0) particle.x = this.canvas.width;
      if (particle.x > this.canvas.width) particle.x = 0;
      if (particle.y < 0) particle.y = this.canvas.height;
      if (particle.y > this.canvas.height) particle.y = 0;
      
      // Draw particle
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = this.options.particleColor.replace('0.5', particle.opacity);
      this.ctx.fill();
      
      // Draw connections to nearby particles
      this.particles.slice(i + 1).forEach(other => {
        const dx = particle.x - other.x;
        const dy = particle.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.options.connectionDistance) {
          this.ctx.beginPath();
          this.ctx.moveTo(particle.x, particle.y);
          this.ctx.lineTo(other.x, other.y);
          const opacity = 0.2 * (1 - distance / this.options.connectionDistance);
          this.ctx.strokeStyle = this.options.connectionColor.replace('0.2', opacity);
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      });
    });
    
    this.animationId = requestAnimationFrame(() => this.animate());
  }
  
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.animate();
  }
  
  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
  
  destroy() {
    this.stop();
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

/**
 * Data Visualization Component
 */
class JarvisDataVisualizer {
  constructor(canvas, options = {}) {
    this.canvas = typeof canvas === 'string' 
      ? document.querySelector(canvas) 
      : canvas;
    
    if (!this.canvas) {
      console.error('JarvisDataVisualizer: Canvas not found');
      return;
    }
    
    this.ctx = this.canvas.getContext('2d');
    this.options = {
      maxDataPoints: options.maxDataPoints || 100,
      lineColor: options.lineColor || '#00ffff',
      gridColor: options.gridColor || 'rgba(0, 255, 255, 0.2)',
      ...options
    };
    
    this.dataPoints = [];
    this.animationId = null;
    this.isRunning = false;
    
    this.init();
  }
  
  init() {
    this.setupCanvas();
    this.start();
  }
  
  setupCanvas() {
    const resize = () => {
      this.canvas.width = this.canvas.offsetWidth;
      this.canvas.height = this.canvas.offsetHeight;
    };
    
    resize();
    window.addEventListener('resize', resize);
  }
  
  addDataPoint(value) {
    this.dataPoints.push({
      value: Math.max(0, Math.min(100, value)),
      timestamp: Date.now()
    });
    
    // Keep only recent data points
    if (this.dataPoints.length > this.options.maxDataPoints) {
      this.dataPoints.shift();
    }
  }
  
  draw() {
    if (!this.isRunning) return;
    
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    if (this.dataPoints.length < 2) return;
    
    // Draw grid
    this.drawGrid();
    
    // Draw data line
    this.drawDataLine();
    
    // Draw data points
    this.drawDataPoints();
    
    // Draw labels
    this.drawLabels();
    
    this.animationId = requestAnimationFrame(() => this.draw());
  }
  
  drawGrid() {
    this.ctx.strokeStyle = this.options.gridColor;
    this.ctx.lineWidth = 1;
    
    // Horizontal lines
    for (let i = 0; i <= 10; i++) {
      const y = (this.canvas.height / 10) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
    
    // Vertical lines
    for (let i = 0; i <= 20; i++) {
      const x = (this.canvas.width / 20) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }
  }
  
  drawDataLine() {
    this.ctx.strokeStyle = this.options.lineColor;
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    
    this.dataPoints.forEach((point, index) => {
      const x = (index / (this.options.maxDataPoints - 1)) * this.canvas.width;
      const y = this.canvas.height - (point.value / 100) * this.canvas.height;
      
      if (index === 0) {
        this.ctx.moveTo(x, y);
      } else {
        this.ctx.lineTo(x, y);
      }
    });
    
    this.ctx.stroke();
  }
  
  drawDataPoints() {
    this.ctx.fillStyle = this.options.lineColor;
    
    this.dataPoints.forEach((point, index) => {
      const x = (index / (this.options.maxDataPoints - 1)) * this.canvas.width;
      const y = this.canvas.height - (point.value / 100) * this.canvas.height;
      
      this.ctx.beginPath();
      this.ctx.arc(x, y, 3, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }
  
  drawLabels() {
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '12px monospace';
    this.ctx.textAlign = 'right';
    
    // Y-axis labels
    for (let i = 0; i <= 10; i++) {
      const y = (this.canvas.height / 10) * i;
      const value = 100 - (i * 10);
      this.ctx.fillText(value.toString(), this.canvas.width - 10, y + 4);
    }
  }
  
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.draw();
  }
  
  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
  
  destroy() {
    this.stop();
  }
}

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.JarvisCanvas = {
    JarvisParticleSystem,
    JarvisDataVisualizer
  };
}

