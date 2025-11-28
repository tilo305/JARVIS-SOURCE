---

# ⚠️ MANDATORY: ALWAYS DO COMPREHENSIVE RESEARCH FIRST ⚠️

## 🚨 CRITICAL FIRST STEP - READ THIS BEFORE ANYTHING ELSE

**ALWAYS do comprehensive research on https://threejs.org/docs/ FIRST, then comprehensive research below.**

**DO NOT proceed with this documentation until you have:**
1. ✅ Completed comprehensive research on https://threejs.org/docs/
2. ✅ Reviewed the official Three.js Documentation thoroughly
3. ✅ Understood Three.js fundamentals from the official source

**Only AFTER completing research on https://threejs.org/docs/ should you:**
- Read the comprehensive research and documentation below
- Use this project-specific guide
- Reference implementation examples

**This document supplements the official documentation - it does NOT replace it.**

---

# tHrEe Js dOcS - Three.js Documentation for JARVIS

**Last Updated:** November 20, 2025  
**Version:** r160+ (Latest Stable)  
**Status:** 📚 COMPREHENSIVE REFERENCE DOCUMENTATION  
**Root Directory:** `C:\Users\lazar\Downloads\Everything AI\Github\JARVIS-ETERNITY`  
**Official Source:** https://threejs.org/docs/  
**Library Location:** `public/libs/three.min.js`

---

## 🚨 CRITICAL: MANDATORY RESEARCH PROTOCOL (MUST READ FIRST)

### BEFORE USING THIS DOCUMENTATION, YOU MUST:

#### 1. COMPREHENSIVE RESEARCH ON THREEJS.ORG/DOCS (MANDATORY FIRST STEP)
- **ALWAYS** start by doing comprehensive research on: **https://threejs.org/docs/**
- This is the **official Three.js Documentation** from the Three.js Foundation
- Covers Three.js API, core concepts, examples, and best practices
- Essential for understanding Three.js fundamentals before diving into this project-specific guide
- **THIS MUST BE DONE FIRST** before using any content from this document

#### 2. THEN RESEARCH THIS DOCUMENT
- After researching threejs.org/docs, read this document thoroughly
- This document is **Three.js project-specific** for the JARVIS desktop application
- Covers project-specific patterns, configurations, and implementations
- Both documents are complementary and should be used together

#### 3. RESEARCH HIERARCHY
```
1. https://threejs.org/docs/ (FIRST - Official Three.js documentation)
   ↓
2. This document (Project-specific Three.js implementation)
   ↓
3. Related service docs (WebGL, Electron, 3D graphics, etc.)
```

#### 4. WHY THIS ORDER MATTERS
- **threejs.org/docs** teaches Three.js fundamentals (Scene, Camera, Renderer, Geometry, Materials, etc.)
- **This document** teaches project-specific implementation and best practices
- Understanding Three.js fundamentals first makes project implementation much easier to grasp
- Prevents confusion between general Three.js development and project-specific patterns

### ⚠️ CRITICAL WARNINGS
- **DO NOT** skip researching threejs.org/docs - it's essential foundational knowledge
- **DO NOT** confuse Three.js with other 3D libraries or game engines
- **ALWAYS** verify which version of Three.js you're working with (this project uses latest stable)
- **CHECK** the project structure to confirm Three.js integration and WebGL support

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Core Concepts](#core-concepts)
3. [Getting Started](#getting-started)
4. [Scene Setup](#scene-setup)
5. [Cameras](#cameras)
6. [Renderers](#renderers)
7. [Geometries](#geometries)
8. [Materials](#materials)
9. [Lights](#lights)
10. [Animation](#animation)
11. [Loaders](#loaders)
12. [Performance Optimization](#performance-optimization)
13. [Integration with JARVIS](#integration-with-jarvis)
14. [Project-Specific Implementation](#project-specific-implementation)
15. [Troubleshooting](#troubleshooting)
16. [Best Practices](#best-practices)
17. [API Reference Summary](#api-reference-summary)
18. [Additional Resources](#additional-resources)

---

## 🎯 Overview

### What is Three.js?

Three.js is a cross-browser JavaScript library and API that enables the creation and display of animated 3D computer graphics in web browsers using WebGL. Developed by Ricardo Cabello (Mr.doob) and first released on April 24, 2010, Three.js has become the de facto standard for web-based 3D graphics development.

### Key Features

- **WebGL-Based**: Hardware-accelerated 3D graphics using WebGL
- **Cross-Browser**: Works in all modern browsers (Chrome, Firefox, Safari, Edge)
- **Rich API**: Comprehensive API for scenes, cameras, lights, materials, geometries
- **Animation Support**: Built-in animation system with keyframes, morphing, and skeletal animation
- **Loader Support**: Import/export for glTF, OBJ, FBX, USDZ, and more
- **Post-Processing**: Extensive post-processing effects library
- **Active Development**: Regular updates with active community
- **MIT License**: Free and open-source

### Three.js Architecture

```
Three.js Application
├── Scene (Container for objects)
│   ├── Objects (Meshes, Lights, Cameras)
│   ├── Geometries (Shape definitions)
│   └── Materials (Surface properties)
├── Camera (Viewpoint)
│   ├── PerspectiveCamera (3D perspective)
│   └── OrthographicCamera (2D orthographic)
├── Renderer (WebGL renderer)
│   ├── WebGLRenderer (Primary renderer)
│   └── WebGPURenderer (Next-gen renderer)
└── Animation System
    ├── AnimationMixer
    ├── AnimationClip
    └── AnimationAction
```

### Core Components

1. **Scene**: Container that holds all objects, lights, and cameras
2. **Camera**: Defines the viewpoint and projection
3. **Renderer**: Draws the scene to the canvas
4. **Geometry**: Defines the shape of objects
5. **Material**: Defines the appearance of objects
6. **Mesh**: Combination of geometry and material
7. **Light**: Illuminates the scene
8. **Loader**: Loads 3D models and textures

---

## 📚 Core Concepts

### Scene Graph

The scene graph is a hierarchical structure where objects are organized in a tree:

```javascript
Scene
├── Group (Iron Man Model)
│   ├── Mesh (Torso)
│   ├── Mesh (Head)
│   ├── Mesh (Left Arm)
│   ├── Mesh (Right Arm)
│   ├── Mesh (Left Leg)
│   ├── Mesh (Right Leg)
│   └── Mesh (Arc Reactor)
└── Points (Particle System)
```

### Coordinate System

Three.js uses a **right-handed coordinate system**:
- **X-axis**: Right (positive) / Left (negative)
- **Y-axis**: Up (positive) / Down (negative)
- **Z-axis**: Toward viewer (positive) / Away (negative)

### Units

- Three.js uses **arbitrary units** (not pixels or meters)
- Scale is relative to your scene
- Common practice: 1 unit = 1 meter for realistic scenes

### Rendering Pipeline

```
Geometry + Material → Mesh → Scene → Camera → Renderer → Canvas
```

---

## 🚀 Getting Started

### Installation

#### Option 1: CDN (Development)
```html
<script src="https://cdn.jsdelivr.net/npm/three@latest/build/three.min.js"></script>
```

#### Option 2: Local File (Production - JARVIS Project)
```html
<!-- In public/index.html -->
<script src="libs/three.min.js"></script>
```

#### Option 3: npm (Module System)
```bash
npm install three
```

```javascript
import * as THREE from 'three';
```

### Basic Example

```javascript
// Scene
const scene = new THREE.Scene();

// Camera
const camera = new THREE.PerspectiveCamera(
  75,                                    // FOV (Field of View)
  window.innerWidth / window.innerHeight, // Aspect Ratio
  0.1,                                   // Near Plane
  1000                                    // Far Plane
);
camera.position.z = 5;

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Geometry
const geometry = new THREE.BoxGeometry(1, 1, 1);

// Material
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });

// Mesh
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

// Animation Loop
function animate() {
  requestAnimationFrame(animate);
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;
  renderer.render(scene, camera);
}
animate();
```

---

## 🎬 Scene Setup

### Creating a Scene

```javascript
const scene = new THREE.Scene();
```

### Scene Properties

#### Background
```javascript
// Solid color
scene.background = new THREE.Color(0x000000);

// Transparent (for overlay effects)
scene.background = null;

// Texture
const loader = new THREE.TextureLoader();
loader.load('texture.jpg', (texture) => {
  scene.background = texture;
});

// Cube map (skybox)
const loader = new THREE.CubeTextureLoader();
const textureCube = loader.load([
  'px.jpg', 'nx.jpg',
  'py.jpg', 'ny.jpg',
  'pz.jpg', 'nz.jpg'
]);
scene.background = textureCube;
```

#### Fog
```javascript
// Linear fog
scene.fog = new THREE.Fog(0x000000, 10, 50);

// Exponential fog
scene.fog = new THREE.FogExp2(0x000000, 0.1);
```

### Adding Objects to Scene

```javascript
// Direct addition
scene.add(mesh);

// Grouping
const group = new THREE.Group();
group.add(mesh1);
group.add(mesh2);
scene.add(group);

// Remove object
scene.remove(mesh);
```

---

## 📷 Cameras

### PerspectiveCamera (Most Common)

```javascript
const camera = new THREE.PerspectiveCamera(
  fov,        // Field of view (degrees, typically 50-75)
  aspect,      // Aspect ratio (width/height)
  near,        // Near clipping plane (typically 0.1)
  far          // Far clipping plane (typically 1000-2000)
);
```

**JARVIS Project Example:**
```javascript
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 0, 5);
```

### OrthographicCamera

```javascript
const camera = new THREE.OrthographicCamera(
  left, right, top, bottom, near, far
);
```

### Camera Controls

#### Position
```javascript
camera.position.set(x, y, z);
camera.position.x = 5;
camera.position.y = 2;
camera.position.z = 5;
```

#### Look At
```javascript
camera.lookAt(0, 0, 0); // Look at origin
camera.lookAt(mesh.position); // Look at object
```

#### Update Projection Matrix
```javascript
// After changing aspect ratio
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();
```

### Camera Helpers

```javascript
// Visualize camera frustum
const helper = new THREE.CameraHelper(camera);
scene.add(helper);
```

---

## 🎨 Renderers

### WebGLRenderer (Primary)

```javascript
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,              // Optional: existing canvas element
  antialias: true,             // Smooth edges
  alpha: true,                 // Transparent background
  powerPreference: 'high-performance', // GPU preference
  precision: 'highp',          // Shader precision
  stencil: false,              // Stencil buffer
  depth: true,                 // Depth buffer
  logarithmicDepthBuffer: false // Logarithmic depth
});
```

**JARVIS Project Example:**
```javascript
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  antialias: true,
  alpha: true, // Enable transparency for overlay
  powerPreference: 'high-performance'
});
```

### Renderer Configuration

#### Size
```javascript
renderer.setSize(width, height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit for performance
```

#### Clear Color
```javascript
renderer.setClearColor(0x000000, 1.0); // Opaque
renderer.setClearColor(0x000000, 0);   // Transparent
```

#### Shadow Map
```javascript
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Soft shadows
```

### Rendering

```javascript
// Single render
renderer.render(scene, camera);

// Animation loop
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();

// Or use built-in animation loop (r152+)
renderer.setAnimationLoop(() => {
  renderer.render(scene, camera);
});
```

### Cleanup

```javascript
// Dispose renderer
renderer.dispose();

// Remove canvas
renderer.domElement.remove();
```

---

## 📐 Geometries

### Built-in Geometries

#### BoxGeometry
```javascript
const geometry = new THREE.BoxGeometry(
  width,   // X dimension
  height,  // Y dimension
  depth,   // Z dimension
  widthSegments,  // Optional: subdivisions
  heightSegments, // Optional: subdivisions
  depthSegments  // Optional: subdivisions
);
```

#### SphereGeometry
```javascript
const geometry = new THREE.SphereGeometry(
  radius,
  widthSegments,  // Horizontal segments (default: 32)
  heightSegments, // Vertical segments (default: 16)
  phiStart,       // Horizontal start angle
  phiLength,      // Horizontal sweep angle
  thetaStart,     // Vertical start angle
  thetaLength     // Vertical sweep angle
);
```

#### Other Common Geometries
```javascript
// Plane
const geometry = new THREE.PlaneGeometry(width, height);

// Circle
const geometry = new THREE.CircleGeometry(radius, segments);

// Cylinder
const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments);

// Torus
const geometry = new THREE.TorusGeometry(radius, tube, radialSegments, tubularSegments);

// Ring
const geometry = new THREE.RingGeometry(innerRadius, outerRadius, thetaSegments);
```

### Custom Geometry (BufferGeometry)

```javascript
const geometry = new THREE.BufferGeometry();

// Positions
const positions = new Float32Array([
  -1, -1, 0,  // Vertex 1
   1, -1, 0,  // Vertex 2
   1,  1, 0,  // Vertex 3
  -1,  1, 0   // Vertex 4
]);
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

// Indices
const indices = new Uint16Array([0, 1, 2, 2, 3, 0]);
geometry.setIndex(new THREE.BufferAttribute(indices, 1));

// Normals (for lighting)
geometry.computeVertexNormals();
```

### Geometry Operations

```javascript
// Center geometry
geometry.center();

// Normalize
geometry.normalize();

// Compute bounding box
geometry.computeBoundingBox();

// Compute bounding sphere
geometry.computeBoundingSphere();

// Merge vertices
geometry.mergeVertices();
```

### Cleanup

```javascript
geometry.dispose();
```

---

## 🎨 Materials

### MeshBasicMaterial (Unlit)

```javascript
const material = new THREE.MeshBasicMaterial({
  color: 0x00ff00,
  wireframe: true,
  transparent: true,
  opacity: 0.5,
  side: THREE.FrontSide, // FrontSide, BackSide, DoubleSide
  map: texture,          // Diffuse texture
  alphaMap: alphaTexture // Alpha texture
});
```

**JARVIS Project Example:**
```javascript
const wireframeMaterial = new THREE.MeshBasicMaterial({
  color: 0x00ffff, // Cyan holographic color
  wireframe: true,
  transparent: true,
  opacity: 1.0,
  side: THREE.DoubleSide,
  depthWrite: false // Better transparency rendering
});
```

### MeshStandardMaterial (PBR - Physically Based Rendering)

```javascript
const material = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  metalness: 0.5,
  roughness: 0.5,
  map: diffuseTexture,
  normalMap: normalTexture,
  roughnessMap: roughnessTexture,
  metalnessMap: metalnessTexture,
  envMap: environmentMap
});
```

### MeshPhongMaterial (Phong Shading)

```javascript
const material = new THREE.MeshPhongMaterial({
  color: 0xffffff,
  shininess: 30,
  specular: 0x111111,
  map: texture
});
```

### PointsMaterial (Particles)

```javascript
const material = new THREE.PointsMaterial({
  color: 0x00ffff,
  size: 0.1,
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
```

**JARVIS Project Example:**
```javascript
const particleMaterial = new THREE.PointsMaterial({
  color: 0x00ffff,
  size: 0.15,
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
```

### Material Properties

```javascript
// Color
material.color.set(0xff0000);
material.color.setHex(0xff0000);
material.color.setRGB(1, 0, 0);
material.color.setHSL(0, 1, 0.5);

// Transparency
material.transparent = true;
material.opacity = 0.5;

// Side
material.side = THREE.FrontSide;  // Render front faces only
material.side = THREE.BackSide;   // Render back faces only
material.side = THREE.DoubleSide; // Render both sides

// Blending
material.blending = THREE.NormalBlending;
material.blending = THREE.AdditiveBlending;
material.blending = THREE.SubtractiveBlending;
```

### Cleanup

```javascript
material.dispose();
```

---

## 💡 Lights

### AmbientLight (Global Illumination)

```javascript
const light = new THREE.AmbientLight(0xffffff, 0.5); // Color, Intensity
scene.add(light);
```

### DirectionalLight (Sun)

```javascript
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 5, 5);
light.castShadow = true;
scene.add(light);
```

### PointLight (Bulb)

```javascript
const light = new THREE.PointLight(0xffffff, 1, 100); // Color, Intensity, Distance
light.position.set(0, 10, 0);
scene.add(light);
```

### SpotLight (Flashlight)

```javascript
const light = new THREE.SpotLight(
  0xffffff,    // Color
  1,           // Intensity
  100,         // Distance
  Math.PI / 4, // Angle
  0.3,         // Penumbra
  2            // Decay
);
light.position.set(0, 10, 0);
light.target.position.set(0, 0, 0);
scene.add(light);
scene.add(light.target);
```

### HemisphereLight (Sky/Ground)

```javascript
const light = new THREE.HemisphereLight(
  0xffffbb, // Sky color
  0x080820, // Ground color
  1         // Intensity
);
scene.add(light);
```

### Light Helpers

```javascript
// Directional light helper
const helper = new THREE.DirectionalLightHelper(light, 5);
scene.add(helper);

// Point light helper
const helper = new THREE.PointLightHelper(light, 1);
scene.add(helper);

// Spot light helper
const helper = new THREE.SpotLightHelper(light);
scene.add(helper);
```

### Shadows

```javascript
// Enable shadows on renderer
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Enable shadow casting on light
light.castShadow = true;
light.shadow.mapSize.width = 2048;
light.shadow.mapSize.height = 2048;

// Enable shadow receiving on object
mesh.receiveShadow = true;

// Enable shadow casting on object
mesh.castShadow = true;
```

---

## 🎬 Animation

### Manual Animation (requestAnimationFrame)

```javascript
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  
  const elapsedTime = clock.getElapsedTime();
  
  // Rotate
  mesh.rotation.y = elapsedTime;
  
  // Move
  mesh.position.y = Math.sin(elapsedTime) * 2;
  
  renderer.render(scene, camera);
}
animate();
```

**JARVIS Project Example:**
```javascript
const clock = new THREE.Clock();

function animate() {
  animationId = requestAnimationFrame(animate);
  
  const elapsedTime = clock.getElapsedTime();
  
  // Rotate model slowly
  group.rotation.y += 0.002;
  group.position.y = -0.8 + Math.sin(elapsedTime * 0.5) * 0.1;
  
  // Rotate particles
  particleSystem.rotation.y += 0.001;
  
  renderer.render(scene, camera);
}
animate();
```

### Animation System (Keyframes)

```javascript
// Create animation clip
const clip = THREE.AnimationClip.CreateFromMorphTargetSequence(
  'morph', morphTargets, 30
);

// Create mixer
const mixer = new THREE.AnimationMixer(mesh);

// Create action
const action = mixer.clipAction(clip);
action.play();

// Update in animation loop
function animate() {
  requestAnimationFrame(animate);
  mixer.update(clock.getDelta());
  renderer.render(scene, camera);
}
```

### Tweening (GSAP or Tween.js)

```javascript
// Using GSAP
gsap.to(mesh.rotation, {
  y: Math.PI * 2,
  duration: 2,
  repeat: -1,
  ease: 'none'
});
```

---

## 📦 Loaders

### TextureLoader

```javascript
const loader = new THREE.TextureLoader();
loader.load(
  'texture.jpg',
  (texture) => {
    material.map = texture;
  },
  undefined,
  (error) => {
    console.error('Error loading texture:', error);
  }
);
```

### GLTFLoader (glTF Models)

```javascript
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
loader.load(
  'model.gltf',
  (gltf) => {
    const model = gltf.scene;
    scene.add(model);
  },
  (progress) => {
    console.log('Loading:', progress.loaded / progress.total * 100 + '%');
  },
  (error) => {
    console.error('Error loading model:', error);
  }
);
```

### OBJLoader

```javascript
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

const loader = new OBJLoader();
loader.load(
  'model.obj',
  (object) => {
    scene.add(object);
  }
);
```

### CubeTextureLoader (Skybox)

```javascript
const loader = new THREE.CubeTextureLoader();
const textureCube = loader.load([
  'px.jpg', 'nx.jpg',
  'py.jpg', 'ny.jpg',
  'pz.jpg', 'nz.jpg'
]);
scene.background = textureCube;
```

---

## ⚡ Performance Optimization

### Geometry Optimization

```javascript
// Merge geometries
const mergedGeometry = BufferGeometryUtils.mergeGeometries([geo1, geo2, geo3]);

// Simplify geometry
const simplifiedGeometry = simplifyModifier.modify(geometry, count);

// Use instancing for repeated objects
const instancedMesh = new THREE.InstancedMesh(geometry, material, count);
```

### Material Optimization

```javascript
// Share materials across objects
const sharedMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
mesh1.material = sharedMaterial;
mesh2.material = sharedMaterial;

// Use simpler materials when possible
// MeshBasicMaterial > MeshLambertMaterial > MeshPhongMaterial > MeshStandardMaterial
```

### Renderer Optimization

```javascript
// Limit pixel ratio
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Use lower resolution for shadows
light.shadow.mapSize.width = 1024; // Instead of 2048
light.shadow.mapSize.height = 1024;

// Frustum culling (automatic)
// Only render objects in camera view
```

### Object Management

```javascript
// Remove invisible objects
if (!mesh.visible) {
  scene.remove(mesh);
}

// Use LOD (Level of Detail)
const lod = new THREE.LOD();
lod.addLevel(highDetailMesh, 0);
lod.addLevel(mediumDetailMesh, 50);
lod.addLevel(lowDetailMesh, 100);
scene.add(lod);
```

### Memory Management

```javascript
// Dispose geometries
geometry.dispose();

// Dispose materials
material.dispose();

// Dispose textures
texture.dispose();

// Remove from scene
scene.remove(mesh);
mesh.geometry = null;
mesh.material = null;
```

---

## 🔌 Integration with JARVIS

### Current Implementation

**File:** `public/ironman-holographic-background.js`

**Purpose:** Creates a holographic wireframe Iron Man model as a background overlay

**Key Features:**
- Transparent background for overlay effect
- Wireframe rendering with cyan color
- Particle system for ambiance
- Smooth rotation and floating animation
- Responsive to window resize

### Project Structure

```
JARVIS-ETERNITY/
├── public/
│   ├── index.html (includes three.min.js)
│   ├── ironman-holographic-background.js (3D background)
│   └── libs/
│       ├── three.min.js (Three.js library)
│       ├── GLTFLoader.js (Model loader)
│       └── GLTFLoader-complete.js
└── debug/
    └── THREE.JS-DEBUG/
        ├── three.js-live-debugger.js (Debug tool)
        └── 3d-background-missing-live-debugger.js
```

### Loading Order (Critical!)

```html
<!-- 1. Three.js library FIRST -->
<script src="libs/three.min.js"></script>

<!-- 2. Then Three.js-dependent scripts -->
<script src="ironman-holographic-background.js"></script>
```

### Canvas Setup

```html
<canvas id="ironman-holographic-bg" style="
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
"></canvas>
```

### Initialization Pattern

```javascript
(function() {
  'use strict';

  function initBackground() {
    // Wait for Three.js to load
    if (typeof THREE === 'undefined') {
      console.warn('[3D Background] Three.js not loaded, retrying...');
      setTimeout(initBackground, 100);
      return;
    }

    // Initialize Three.js scene
    // ...
  }

  // Start initialization
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBackground);
  } else {
    initBackground();
  }
})();
```

### Cleanup Function

```javascript
// Store cleanup function globally
window.cleanup3DBackground = () => {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  renderer.dispose();
  console.log('[3D Background] Cleaned up');
};
```

---

## 🛠️ Project-Specific Implementation

### Holographic Wireframe Material

```javascript
const wireframeMaterial = new THREE.MeshBasicMaterial({
  color: 0x00ffff,        // Cyan holographic color
  wireframe: true,        // Wireframe mode
  transparent: true,      // Enable transparency
  opacity: 1.0,            // Fully visible
  side: THREE.DoubleSide, // Render both sides
  depthWrite: false       // Better transparency rendering
});
```

### Iron Man Model Structure

```javascript
const group = new THREE.Group();

// Torso
const torsoGeometry = new THREE.BoxGeometry(1.2, 1.5, 0.8, 8, 10, 6);
const torso = new THREE.Mesh(torsoGeometry, wireframeMaterial);
torso.position.set(0, 0.5, 0);
group.add(torso);

// Head, Arms, Legs, Arc Reactor...
// (See public/ironman-holographic-background.js for full implementation)

scene.add(group);
```

### Particle System

```javascript
const particleCount = 200;
const particles = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount * 3; i += 3) {
  positions[i] = (Math.random() - 0.5) * 20;
  positions[i + 1] = (Math.random() - 0.5) * 20;
  positions[i + 2] = (Math.random() - 0.5) * 20;
}

particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const particleMaterial = new THREE.PointsMaterial({
  color: 0x00ffff,
  size: 0.15,
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const particleSystem = new THREE.Points(particles, particleMaterial);
scene.add(particleSystem);
```

### Animation Loop

```javascript
const clock = new THREE.Clock();
let animationId = null;

function animate() {
  animationId = requestAnimationFrame(animate);
  
  const elapsedTime = clock.getElapsedTime();
  
  // Rotate model slowly
  group.rotation.y += 0.002;
  group.position.y = -0.8 + Math.sin(elapsedTime * 0.5) * 0.1;
  
  // Rotate particles
  particleSystem.rotation.y += 0.001;
  
  renderer.render(scene, camera);
}

animate();
```

### Window Resize Handler

```javascript
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
```

---

## 🔧 Troubleshooting

### Three.js Not Loading

**Symptoms:**
- `THREE is not defined` error
- Canvas remains blank
- Console shows "Three.js not loaded"

**Solutions:**
1. **Check script order**: Three.js must load before dependent scripts
2. **Verify file path**: Ensure `libs/three.min.js` exists
3. **Check CSP**: Content Security Policy may block scripts
4. **Use debugger**: Run `debug/THREE.JS-DEBUG/three.js-live-debugger.js`

**Debug Tool:**
```bash
node debug/THREE.JS-DEBUG/three.js-live-debugger.js
```

### WebGL Not Supported

**Symptoms:**
- Renderer creation fails
- Black screen
- "WebGL not supported" error

**Solutions:**
1. **Check WebGL support:**
```javascript
if (!window.WebGLRenderingContext) {
  console.error('WebGL not supported');
}
```

2. **Use fallback:**
```javascript
try {
  renderer = new THREE.WebGLRenderer();
} catch (error) {
  console.error('WebGL not available:', error);
  // Fallback to 2D canvas or show message
}
```

### Performance Issues

**Symptoms:**
- Low frame rate
- Stuttering animation
- High CPU/GPU usage

**Solutions:**
1. **Limit pixel ratio:**
```javascript
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
```

2. **Reduce geometry complexity:**
```javascript
// Use fewer segments
const geometry = new THREE.SphereGeometry(1, 16, 16); // Instead of 32, 32
```

3. **Disable unnecessary features:**
```javascript
// Disable shadows if not needed
renderer.shadowMap.enabled = false;
```

4. **Use simpler materials:**
```javascript
// MeshBasicMaterial instead of MeshStandardMaterial
```

### Transparency Issues

**Symptoms:**
- Objects not transparent
- Z-fighting
- Incorrect rendering order

**Solutions:**
1. **Enable transparency:**
```javascript
material.transparent = true;
material.opacity = 0.5;
```

2. **Disable depth write:**
```javascript
material.depthWrite = false;
```

3. **Sort objects:**
```javascript
mesh.renderOrder = 1; // Render after other objects
```

### Canvas Not Visible

**Symptoms:**
- Canvas exists but nothing renders
- Black screen

**Solutions:**
1. **Check canvas element:**
```javascript
const canvas = document.getElementById('ironman-holographic-bg');
if (!canvas) {
  console.error('Canvas not found');
}
```

2. **Check renderer size:**
```javascript
renderer.setSize(window.innerWidth, window.innerHeight);
```

3. **Check camera position:**
```javascript
camera.position.set(0, 0, 5);
camera.lookAt(0, 0, 0);
```

4. **Check scene has objects:**
```javascript
console.log('Scene children:', scene.children.length);
```

---

## ✅ Best Practices

### 1. Always Dispose Resources

```javascript
// Cleanup function
function cleanup() {
  geometry.dispose();
  material.dispose();
  texture.dispose();
  renderer.dispose();
  scene.clear();
}
```

### 2. Use requestAnimationFrame for Animation

```javascript
// ✅ CORRECT
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}

// ❌ WRONG
setInterval(() => {
  renderer.render(scene, camera);
}, 16);
```

### 3. Handle Window Resize

```javascript
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
```

### 4. Check for WebGL Support

```javascript
if (!window.WebGLRenderingContext) {
  console.error('WebGL not supported');
  return;
}
```

### 5. Limit Pixel Ratio for Performance

```javascript
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
```

### 6. Use Groups for Organization

```javascript
const group = new THREE.Group();
group.add(mesh1);
group.add(mesh2);
scene.add(group);
```

### 7. Reuse Materials and Geometries

```javascript
// ✅ CORRECT - Reuse geometry
const geometry = new THREE.BoxGeometry(1, 1, 1);
const mesh1 = new THREE.Mesh(geometry, material1);
const mesh2 = new THREE.Mesh(geometry, material2);

// ❌ WRONG - Create new geometry for each mesh
const mesh1 = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material1);
const mesh2 = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material2);
```

### 8. Use Clock for Time-Based Animation

```javascript
const clock = new THREE.Clock();

function animate() {
  const elapsedTime = clock.getElapsedTime();
  mesh.rotation.y = elapsedTime;
  renderer.render(scene, camera);
}
```

### 9. Check Script Loading Order

```html
<!-- ✅ CORRECT - Three.js loads first -->
<script src="libs/three.min.js"></script>
<script src="ironman-holographic-background.js"></script>

<!-- ❌ WRONG - Dependent script loads first -->
<script src="ironman-holographic-background.js"></script>
<script src="libs/three.min.js"></script>
```

### 10. Use Strict Mode

```javascript
(function() {
  'use strict';
  // Your code here
})();
```

---

## 📖 API Reference Summary

### Core Classes

- **THREE.Scene**: Container for objects, lights, cameras
- **THREE.PerspectiveCamera**: 3D perspective camera
- **THREE.OrthographicCamera**: 2D orthographic camera
- **THREE.WebGLRenderer**: WebGL renderer
- **THREE.Object3D**: Base class for all 3D objects
- **THREE.Mesh**: Combination of geometry and material
- **THREE.Group**: Container for multiple objects
- **THREE.Clock**: Time tracking utility

### Geometries

- **THREE.BoxGeometry**: Box/cube
- **THREE.SphereGeometry**: Sphere
- **THREE.PlaneGeometry**: Plane
- **THREE.CylinderGeometry**: Cylinder
- **THREE.TorusGeometry**: Torus
- **THREE.RingGeometry**: Ring
- **THREE.BufferGeometry**: Custom geometry

### Materials

- **THREE.MeshBasicMaterial**: Unlit material
- **THREE.MeshStandardMaterial**: PBR material
- **THREE.MeshPhongMaterial**: Phong material
- **THREE.PointsMaterial**: Particle material
- **THREE.LineBasicMaterial**: Line material

### Lights

- **THREE.AmbientLight**: Global illumination
- **THREE.DirectionalLight**: Sun light
- **THREE.PointLight**: Point light
- **THREE.SpotLight**: Spotlight
- **THREE.HemisphereLight**: Sky/ground light

### Loaders

- **THREE.TextureLoader**: Texture loading
- **THREE.CubeTextureLoader**: Cube map loading
- **GLTFLoader**: glTF model loading
- **OBJLoader**: OBJ model loading

### Utilities

- **THREE.Clock**: Time tracking
- **THREE.Vector3**: 3D vector
- **THREE.Color**: Color utility
- **THREE.MathUtils**: Math utilities

### Constants

- **THREE.FrontSide**: Render front faces
- **THREE.BackSide**: Render back faces
- **THREE.DoubleSide**: Render both sides
- **THREE.AdditiveBlending**: Additive blending
- **THREE.NormalBlending**: Normal blending

---

## 📚 Additional Resources

### Official Documentation

- **Three.js Docs**: https://threejs.org/docs/
- **Three.js Manual**: https://threejs.org/manual/
- **Three.js Examples**: https://threejs.org/examples/
- **Three.js GitHub**: https://github.com/mrdoob/three.js

### Learning Resources

- **Three.js Fundamentals**: https://threejs.org/manual/en/fundamentals.html
- **MDN Web Docs**: https://developer.mozilla.org/en-US/docs/Games/Techniques/3D_on_the_web/Building_up_a_basic_demo_with_Three.js
- **Three.js Journey**: https://threejs-journey.com/ (Paid course)

### Community

- **Three.js Forum**: https://discourse.threejs.org/
- **Stack Overflow**: Tag `three.js`
- **Reddit**: r/threejs

### Tools

- **Three.js Editor**: https://threejs.org/editor/
- **glTF Viewer**: https://gltf-viewer.donmccurdy.com/
- **Blender**: For creating 3D models

### Project-Specific Resources

- **Debug Tool**: `debug/THREE.JS-DEBUG/three.js-live-debugger.js`
- **Implementation**: `public/ironman-holographic-background.js`
- **Library**: `public/libs/three.min.js`

---

## 🎯 Quick Reference

### Minimal Three.js Setup

```javascript
// Scene
const scene = new THREE.Scene();

// Camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Object
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

// Animation
function animate() {
  requestAnimationFrame(animate);
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;
  renderer.render(scene, camera);
}
animate();
```

### Common Patterns

```javascript
// Wait for Three.js to load
if (typeof THREE === 'undefined') {
  setTimeout(init, 100);
  return;
}

// Handle resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Cleanup
function cleanup() {
  geometry.dispose();
  material.dispose();
  renderer.dispose();
}
```

---

**Last Updated:** November 20, 2025  
**Version:** r160+ (Latest Stable)  
**Status:** 📚 COMPREHENSIVE REFERENCE DOCUMENTATION  
**Official Source:** https://threejs.org/docs/

---




