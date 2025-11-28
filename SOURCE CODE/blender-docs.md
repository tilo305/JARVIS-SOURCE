---

# ⚠️ MANDATORY: ALWAYS DO COMPREHENSIVE RESEARCH FIRST ⚠️

## 🚨 CRITICAL FIRST STEP - READ THIS BEFORE ANYTHING ELSE

**ALWAYS do comprehensive research on https://developer.blender.org/docs/ FIRST, then comprehensive research below.**

**DO NOT proceed with this documentation until you have:**
1. ✅ Completed comprehensive research on https://developer.blender.org/docs/
2. ✅ Reviewed the official Blender Developer Documentation thoroughly
3. ✅ Understood Blender fundamentals from the official source

**Only AFTER completing research on https://developer.blender.org/docs/ should you:**
- Read the comprehensive research and documentation below
- Use this project-specific guide
- Reference implementation examples

**This document supplements the official documentation - it does NOT replace it.**

---

# bLeNdEr dOcS - Blender Developer Documentation for JARVIS

**Last Updated:** November 26, 2025  
**Version:** 4.3+  
**Status:** 📚 COMPREHENSIVE REFERENCE DOCUMENTATION  
**Root Directory:** `C:\Users\lazar\Downloads\Everything AI\Github\JARVIS-ETERNITY`  
**Official Source:** https://developer.blender.org/docs/

---

## 🚨 CRITICAL: MANDATORY RESEARCH PROTOCOL (MUST READ FIRST)

### BEFORE USING THIS DOCUMENTATION, YOU MUST:

#### 1. COMPREHENSIVE RESEARCH ON DEVELOPER.BLENDER.ORG/DOCS (MANDATORY FIRST STEP)
- **ALWAYS** start by doing comprehensive research on: **https://developer.blender.org/docs/**
- This is the **official Blender Developer Documentation** from the Blender Foundation
- Covers Blender architecture, building, contributing, Python API, and development workflows
- Essential for understanding Blender development fundamentals before diving into this project-specific guide
- **THIS MUST BE DONE FIRST** before using any content from this document

#### 2. THEN RESEARCH THIS DOCUMENT
- After researching developer.blender.org/docs, read this document thoroughly
- This document is **Blender project-specific** for the JARVIS desktop application
- Covers project-specific patterns, configurations, and implementations
- Both documents are complementary and should be used together

#### 3. RESEARCH HIERARCHY
```
1. https://developer.blender.org/docs/ (FIRST - Official Blender Developer documentation)
   ↓
2. This document (Project-specific Blender implementation)
   ↓
3. Related service docs (Python, C/C++, 3D graphics, etc.)
```

#### 4. WHY THIS ORDER MATTERS
- **developer.blender.org/docs** teaches Blender fundamentals (architecture, building, Python API, C/C++ development)
- **This document** teaches project-specific implementation and best practices
- Understanding Blender fundamentals first makes project implementation much easier to grasp
- Prevents confusion between general Blender development and project-specific patterns

### ⚠️ CRITICAL WARNINGS
- **DO NOT** skip researching developer.blender.org/docs - it's essential foundational knowledge
- **DO NOT** confuse Blender with other 3D software or game engines
- **ALWAYS** verify which version of Blender you're working with (this project may use Blender 4.3+)
- **CHECK** the project structure to confirm Blender integration and Python API availability

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Developer Handbook](#developer-handbook)
3. [Building Blender](#building-blender)
4. [Development Environments](#development-environments)
5. [Contributing Code](#contributing-code)
6. [Python API](#python-api)
7. [C/C++ Development](#cc-development)
8. [Features & Modules](#features--modules)
9. [Release Process](#release-process)
10. [Automated Tests](#automated-tests)
11. [Tooling](#tooling)
12. [Design Guidelines](#design-guidelines)
13. [Bug Reports](#bug-reports)
14. [Extensions & Add-ons](#extensions--add-ons)
15. [Translating](#translating)
16. [Integration with JARVIS](#integration-with-jarvis)
17. [Troubleshooting](#troubleshooting)
18. [Additional Resources](#additional-resources)

---

## 🎯 Overview

### What is Blender?

Blender is a free and open-source 3D creation suite supporting the entirety of the 3D pipeline—modeling, rigging, animation, simulation, rendering, compositing, motion tracking, and video editing.

### Key Features

- **Open Source**: Free and open-source under GNU GPL license
- **Cross-Platform**: Windows, macOS, Linux support
- **Python API**: Extensive Python scripting capabilities
- **C/C++ Core**: High-performance C/C++ core with Python bindings
- **Modular Architecture**: Well-organized codebase with clear module boundaries
- **Active Development**: Regular releases with active community

### Blender Architecture

```
Blender Application
├── Core (C/C++)
│   ├── BLI (Blender Library)
│   ├── DNA (Data structures)
│   ├── RNA (Property system)
│   └── Dependency Graph
├── Python API
│   ├── bpy (Blender Python)
│   ├── bmesh (Mesh operations)
│   └── mathutils (Math utilities)
└── User Interface
    ├── Editors
    ├── Operators
    └── UI Toolkit
```

---

## 📚 Developer Handbook

### New Developers

#### Setup
1. **Get the Source Code**
   ```bash
   git clone https://projects.blender.org/blender/blender.git
   cd blender
   ```

2. **Install Dependencies**
   - See platform-specific build instructions below
   - Required: CMake, Git, Python, C/C++ compiler

3. **Get in Contact**
   - **Chat**: Blender Chat (IRC/Matrix)
   - **Forums**: developer.blender.org/forum
   - **Meetings**: Weekly developer meetings

4. **Pick a Project**
   - Browse open tasks
   - Start with "Good First Issue" labels
   - Join a module team

5. **Navigating the Code**
   - **Source Layout**: `source/` directory
   - **Modules**: Organized by functionality
   - **Documentation**: Inline code comments and docs

#### Tips for New Developers
- Start with small bug fixes
- Read existing code before writing new code
- Follow Blender's coding style guide
- Ask questions in chat/forums
- Review pull requests from others

### Communication

#### Chat
- **IRC**: #blender-coders on Freenode
- **Matrix**: #blender-coders:matrix.org
- Real-time developer discussions

#### Forums
- **Developer Forum**: developer.blender.org/forum
- Technical discussions
- Design proposals
- Bug triaging

#### Meetings
- **Weekly Updates**: Developer progress reports
- **Module Meetings**: Feature-specific discussions
- **Design Reviews**: UI/UX proposals

#### Code of Conduct
- Be respectful and inclusive
- Follow Blender's community guidelines
- Professional communication standards

---

## 🔨 Building Blender

### Prerequisites

#### Required Tools
- **CMake**: 3.10 or higher
- **Git**: For source code management
- **Python**: 3.10+ (for build scripts)
- **C/C++ Compiler**: Platform-specific

#### Platform-Specific Requirements

##### Linux
- **GCC**: 9.0+ or **Clang**: 10.0+
- **Development Libraries**: 
  - OpenGL, X11, ALSA, PulseAudio
  - libpng, libjpeg, libtiff
  - OpenEXR, OpenImageIO
- **Package Manager**: apt, yum, or pacman

##### macOS
- **Xcode**: Latest version with Command Line Tools
- **Homebrew**: For dependency management
- **macOS SDK**: 10.13+ (High Sierra or later)

##### Windows
- **Visual Studio**: 2019 or 2022 (Community Edition works)
- **Windows SDK**: Latest version
- **Python**: 3.10+ from python.org

### Build Instructions

#### Linux Build

```bash
# Install dependencies (Ubuntu/Debian)
sudo apt-get update
sudo apt-get install build-essential git subversion cmake libx11-dev \
  libxxf86vm-dev libxcursor-dev libxi-dev libxrandr-dev libxinerama-dev \
  libgl1-mesa-dev libglu1-mesa-dev libglew-dev libjpeg-dev libpng-dev \
  libtiff-dev libopenexr-dev libopenimageio-dev libsndfile1-dev \
  libpulse-dev libjack-dev libfftw3-dev libavcodec-dev libavformat-dev \
  libavutil-dev libswscale-dev libavdevice-dev

# Clone repository
git clone https://projects.blender.org/blender/blender.git
cd blender

# Update submodules
git submodule update --init --recursive

# Configure build
mkdir build_linux
cd build_linux
cmake ../blender -DCMAKE_BUILD_TYPE=Release

# Build
make -j$(nproc)

# Run
./bin/blender
```

#### macOS Build

```bash
# Install dependencies via Homebrew
brew install cmake git python@3.10

# Clone repository
git clone https://projects.blender.org/blender/blender.git
cd blender

# Update submodules
git submodule update --init --recursive

# Configure build
mkdir build_macos
cd build_macos
cmake ../blender -DCMAKE_BUILD_TYPE=Release

# Build
make -j$(sysctl -n hw.ncpu)

# Run
open bin/Blender.app
```

#### Windows Build

```powershell
# Install Visual Studio 2019/2022 with:
# - Desktop development with C++
# - Windows 10/11 SDK
# - Python 3.10+ development

# Clone repository
git clone https://projects.blender.org/blender/blender.git
cd blender

# Update submodules
git submodule update --init --recursive

# Configure build (in Developer Command Prompt)
mkdir build_windows
cd build_windows
cmake ..\blender -G "Visual Studio 17 2022" -A x64 -DCMAKE_BUILD_TYPE=Release

# Build
cmake --build . --config Release

# Run
.\bin\blender.exe
```

### Build Options

#### Common CMake Options

```bash
# Build type
-DCMAKE_BUILD_TYPE=Release    # Release build (optimized)
-DCMAKE_BUILD_TYPE=Debug       # Debug build (with symbols)

# Features
-DWITH_CYCLES=ON              # Enable Cycles renderer
-DWITH_OPENSUBDIV=ON          # Enable OpenSubdiv
-DWITH_AUDIO=ON               # Enable audio support
-DWITH_PYTHON=ON              # Enable Python API

# Python
-DPYTHON_VERSION=3.10         # Python version
-DPYTHON_LIBPATH=/path/to/lib # Python library path

# Install location
-DCMAKE_INSTALL_PREFIX=/path  # Installation directory
```

#### Resolving Build Failures

**Common Issues:**
1. **Missing Dependencies**: Install required libraries
2. **CMake Version**: Update to CMake 3.10+
3. **Compiler Version**: Use supported compiler versions
4. **Python Version**: Ensure Python 3.10+
5. **Submodules**: Run `git submodule update --init --recursive`

**Debug Build:**
```bash
cmake ../blender -DCMAKE_BUILD_TYPE=Debug
make -j$(nproc)
```

### Cycles GPU Binaries

Cycles renderer requires GPU binaries for optimal performance:

```bash
# Download GPU binaries
cd build_linux
make cycles_kernel_install

# Or manually download from:
# https://download.blender.org/release/
```

### Python Module

Build Blender as a Python module:

```bash
cmake ../blender -DWITH_PYTHON_MODULE=ON
make install
```

---

## 💻 Development Environments

### Visual Studio Code

#### Setup
1. **Install Extensions**:
   - C/C++ (Microsoft)
   - CMake Tools
   - Python
   - Clang-Format

2. **Configure**:
   ```json
   {
     "C_Cpp.default.includePath": [
       "${workspaceFolder}/source/**"
     ],
     "cmake.buildDirectory": "${workspaceFolder}/build_vscode"
   }
   ```

3. **Build**: Use CMake Tools extension

### Visual Studio (Windows)

#### Setup
1. **Open Project**: Open `CMakeLists.txt` in Visual Studio
2. **Configure**: Visual Studio auto-configures CMake
3. **Build**: Build → Build All
4. **Debug**: Set breakpoints and debug

### Xcode (macOS)

#### Setup
```bash
# Generate Xcode project
cmake ../blender -G Xcode

# Open in Xcode
open Blender.xcodeproj
```

### QtCreator

#### Setup
1. **Open Project**: File → Open File or Project
2. **Select**: `CMakeLists.txt`
3. **Configure**: QtCreator auto-configures
4. **Build**: Build → Build All

### Vim/Emacs

#### Vim Configuration
```vim
" .vimrc additions
set path+=source/**
set include=^#\s*include
```

#### Emacs Configuration
```elisp
;; .emacs additions
(add-to-list 'load-path "~/.emacs.d/")
(require 'cmake-mode)
```

---

## 🔧 Contributing Code

### Pull Requests

#### Process
1. **Fork Repository**: Create fork on projects.blender.org
2. **Create Branch**: `git checkout -b feature/my-feature`
3. **Make Changes**: Follow coding guidelines
4. **Test**: Run automated tests
5. **Commit**: Write clear commit messages
6. **Push**: `git push origin feature/my-feature`
7. **Create PR**: Submit pull request on projects.blender.org

#### Commit Messages

**Format:**
```
Component: Short description

Longer explanation if needed.
```

**Examples:**
```
Fix: Crash when loading invalid mesh data

The mesh loader didn't validate vertex count before
accessing vertex array, causing out-of-bounds access.
```

```
UI: Add tooltip to new button

Added informative tooltip explaining the button's
functionality to improve user experience.
```

### Using Git

#### Workflow
```bash
# Update main branch
git checkout main
git pull origin main

# Create feature branch
git checkout -b feature/my-feature

# Make changes and commit
git add .
git commit -m "Component: Description"

# Push to fork
git push origin feature/my-feature
```

#### Subversion (Legacy)

Some parts still use Subversion:
```bash
svn checkout https://svn.blender.org/svnroot/bf-blender/trunk/blender
```

### Code Review Playbook

#### For Authors
- **Small PRs**: Keep changes focused
- **Clear Description**: Explain what and why
- **Tests**: Include test cases
- **Documentation**: Update docs if needed
- **Responsive**: Address review comments promptly

#### For Reviewers
- **Be Constructive**: Provide helpful feedback
- **Be Timely**: Review within reasonable time
- **Be Thorough**: Check logic, style, tests
- **Be Respectful**: Maintain professional tone

### Commit Rights

#### Requirements
- Consistent quality contributions
- Understanding of Blender architecture
- Positive community standing
- Recommendation from module maintainer

#### Process
1. Submit request to module maintainer
2. Review of contributions
3. Approval from maintainer
4. Commit rights granted

---

## 🐍 Python API

### Overview

Blender's Python API (bpy) provides full access to Blender's functionality:

```python
import bpy

# Access scene
scene = bpy.context.scene

# Create mesh
mesh = bpy.data.meshes.new("MyMesh")
obj = bpy.data.objects.new("MyObject", mesh)

# Add to scene
scene.collection.objects.link(obj)
```

### Key Modules

#### bpy (Blender Python)
- **bpy.context**: Current context (scene, object, etc.)
- **bpy.data**: Blender data (objects, meshes, materials, etc.)
- **bpy.ops**: Operators (actions like create, delete, transform)
- **bpy.types**: Type definitions
- **bpy.utils**: Utility functions

#### bmesh (Mesh Operations)
```python
import bmesh

# Create bmesh
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=2.0)

# Update mesh
mesh = bpy.data.meshes.new("MyMesh")
bm.to_mesh(mesh)
bm.free()
```

#### mathutils (Math Utilities)
```python
from mathutils import Vector, Matrix, Euler

# Vector operations
v1 = Vector((1, 2, 3))
v2 = Vector((4, 5, 6))
result = v1 + v2

# Matrix operations
mat = Matrix.Rotation(radians(45), 4, 'Z')
```

### Operators

#### Creating Operators
```python
import bpy

class MyOperator(bpy.types.Operator):
    bl_idname = "object.my_operator"
    bl_label = "My Operator"
    
    def execute(self, context):
        # Operator logic
        return {'FINISHED'}

# Register
bpy.utils.register_class(MyOperator)
```

#### Calling Operators
```python
# Via Python
bpy.ops.object.my_operator()

# Via UI
# Operator appears in menu after registration
```

### Add-ons

#### Structure
```
my_addon/
├── __init__.py      # Registration and metadata
├── operators.py     # Custom operators
├── panels.py        # UI panels
└── properties.py    # Custom properties
```

#### Example Add-on
```python
# __init__.py
bl_info = {
    "name": "My Add-on",
    "author": "Your Name",
    "version": (1, 0),
    "blender": (4, 3, 0),
    "location": "View3D > Sidebar",
    "description": "My custom add-on",
    "category": "Mesh",
}

def register():
    # Register classes
    pass

def unregister():
    # Unregister classes
    pass
```

---

## ⚙️ C/C++ Development

### Code Layout

#### Directory Structure
```
source/
├── blender/
│   ├── blenlib/        # BLI (Blender Library)
│   ├── blenkernel/     # Core kernel
│   ├── bmesh/          # BMesh operations
│   ├── editors/        # Editor code
│   ├── gpu/            # GPU abstraction
│   └── ...
├── creator/            # Main application
└── ...
```

### Style Guide

#### C/C++ Style
- **Indentation**: 2 spaces (not tabs)
- **Naming**: `snake_case` for functions/variables
- **Comments**: Use `/* */` for block comments
- **Line Length**: 120 characters max
- **Braces**: Opening brace on same line

**Example:**
```c
void my_function(int value)
{
  if (value > 0) {
    do_something();
  }
}
```

#### Best Practices
- **Memory**: Use Blender's memory management (MEM_*)
- **Strings**: Use BLI_string functions
- **Math**: Use BLI_math functions
- **Error Handling**: Return error codes, not exceptions

### BLI (Blender Library)

#### Common Utilities
```c
// Memory
void *ptr = MEM_mallocN(size, "MyAlloc");
MEM_freeN(ptr);

// Strings
char *str = BLI_strdup("Hello");
BLI_string_replace_char(str, 'l', 'L');

// Math
float vec[3] = {1.0f, 2.0f, 3.0f};
normalize_v3(vec);
```

### DNA (Data Structures)

#### Structure Definition
```c
typedef struct MyStruct {
  int value;
  float array[3];
} MyStruct;
```

#### Versioning
- DNA structures are versioned
- Changes require version bump
- Backward compatibility maintained

### RNA (Property System)

#### Property Definition
```c
static void rna_def_my_struct(BlenderRNA *brna)
{
  StructRNA *srna;
  PropertyRNA *prop;
  
  srna = RNA_def_struct(brna, "MyStruct", NULL);
  RNA_def_struct_ui_text(srna, "My Struct", "Description");
  
  prop = RNA_def_property(srna, "value", PROP_INT, PROP_NONE);
  RNA_def_property_int_default(prop, 0);
  RNA_def_property_ui_text(prop, "Value", "Integer value");
}
```

---

## 🎨 Features & Modules

### Core

#### BLI (Blender Library)
- **Any**: Generic type system
- **Bits**: Bit manipulation
- **Containers**: Data structures (list, hash, etc.)
- **Functions**: Function utilities
- **Strings**: String manipulation
- **Virtual Arrays**: Efficient array access

#### Dependency Graph
- **Evaluation**: Updates scene based on dependencies
- **Modifiers**: Stack-based modification system
- **Constraints**: Animation constraints
- **Drivers**: Python-driven properties

#### RNA (Property System)
- **Properties**: Type-safe property access
- **UI**: Automatic UI generation
- **Animation**: Keyframe support
- **Drivers**: Expression evaluation

### User Interface

#### Editors
- **3D Viewport**: 3D scene view
- **Outliner**: Scene hierarchy
- **Properties**: Object properties
- **Timeline**: Animation timeline
- **Node Editor**: Node-based editing

#### Operators
- **Registration**: Operator registration system
- **Context**: Context-aware operations
- **Undo**: Undo/redo support
- **Modal**: Interactive operators

#### UI Toolkit
- **Layouts**: UI layout system
- **Widgets**: UI components
- **Themes**: Customizable themes
- **Icons**: Icon system

### Asset System

#### Fundamentals
- **Catalogs**: Asset organization
- **Indexing**: Asset discovery
- **Bundles**: Asset collections

#### Backend
- **Storage**: Asset storage system
- **Metadata**: Asset metadata
- **Preview**: Thumbnail generation

### Geometry Nodes

#### Node System
- **Nodes**: Processing nodes
- **Sockets**: Data connections
- **Execution**: Node evaluation

#### Examples
- **Modeling**: Procedural modeling
- **Animation**: Procedural animation
- **Simulation**: Physics simulation

---

## 🚀 Release Process

### Release Cycle

#### Versioning
- **Major.Minor.Patch**: Semantic versioning
- **LTS**: Long-term support releases
- **Alpha/Beta**: Pre-release versions

#### Timeline
1. **Development**: Feature development
2. **Feature Freeze**: No new features
3. **Beta**: Public testing
4. **Release Candidate**: Final testing
5. **Release**: Public release

### Release Branch

#### Creating Release Branch
```bash
git checkout -b blender-v4.3-release
git push origin blender-v4.3-release
```

#### Merge Playbook
- **Cherry-pick**: Select commits for release
- **Testing**: Extensive testing required
- **Documentation**: Update release notes

### LTS (Long-Term Support)

#### LTS Releases
- **Support Duration**: 2+ years
- **Bug Fixes**: Critical fixes only
- **Security**: Security updates

### Release Checklist

#### Pre-Release
- [ ] All features complete
- [ ] Tests passing
- [ ] Documentation updated
- [ ] Release notes written
- [ ] Builds tested on all platforms

#### Release
- [ ] Tag release
- [ ] Build installers
- [ ] Upload to website
- [ ] Announce release

### Third Party Licenses

#### License Compliance
- **GPL**: Compatible licenses only
- **Attribution**: Credit third-party libraries
- **Documentation**: License files included

---

## 🧪 Automated Tests

### Setup

#### Prerequisites
```bash
# Install test dependencies
pip install pytest pytest-cov

# Run tests
ctest --test-dir build_linux/tests
```

### Test Types

#### C/C++ Tests
```c
// test_example.c
#include "testing/testing.h"

TEST(math, vector_add)
{
  float a[3] = {1.0f, 2.0f, 3.0f};
  float b[3] = {4.0f, 5.0f, 6.0f};
  float result[3];
  
  add_v3_v3v3(result, a, b);
  
  EXPECT_FLOAT_EQ(result[0], 5.0f);
  EXPECT_FLOAT_EQ(result[1], 7.0f);
  EXPECT_FLOAT_EQ(result[2], 9.0f);
}
```

#### Python Tests
```python
# test_example.py
import unittest
import bpy

class TestOperator(unittest.TestCase):
    def test_my_operator(self):
        result = bpy.ops.object.my_operator()
        self.assertEqual(result, {'FINISHED'})
```

#### Geometry Node Tests
- **Node Evaluation**: Test node execution
- **Data Flow**: Test data connections
- **Performance**: Benchmark node performance

#### Import/Export Tests
- **File Formats**: Test import/export
- **Round-trip**: Import → Export → Import
- **Edge Cases**: Invalid files, large files

#### Render Tests
- **Reference Images**: Compare against reference
- **Performance**: Render time benchmarks
- **Quality**: Visual quality checks

### Code Coverage

#### Generate Coverage
```bash
# C/C++ coverage
cmake ../blender -DWITH_COVERAGE=ON
make
ctest --test-dir build_linux/tests --coverage

# Python coverage
pytest --cov=bpy tests/
```

---

## 🛠️ Tooling

### C/C++ Tools

#### ClangFormat
```bash
# Format code
clang-format -i source/**/*.c source/**/*.cpp
```

#### clangd (Language Server)
- **LSP**: Language Server Protocol
- **IDE Integration**: VS Code, Vim, etc.
- **Code Completion**: Intelligent autocomplete

#### Address Sanitizer
```bash
# Build with ASan
cmake ../blender -DWITH_ASAN=ON
make
```

#### Valgrind
```bash
# Memory checking
valgrind --leak-check=full ./bin/blender
```

#### GDB (Debugger)
```bash
# Debug Blender
gdb ./bin/blender
(gdb) break main
(gdb) run
```

#### Clog (Logging Library)
```c
CLOG_INFO(&LOG, 0, "Info message");
CLOG_WARN(&LOG, 0, "Warning message");
CLOG_ERROR(&LOG, 0, "Error message");
```

### Python Tools

#### Profiling
```python
import cProfile
cProfile.run('my_function()')
```

#### Tracing
```python
import sys
sys.settrace(my_trace_function)
```

### Building Tools

#### BuildBot
- **CI/CD**: Continuous integration
- **Automated Builds**: All platforms
- **Test Execution**: Automated testing

#### Unity Builds
- **Faster Compilation**: Combine source files
- **CMake Option**: `-DWITH_UNITY_BUILD=ON`

---

## 🎨 Design Guidelines

### Decision Tree

#### Feature Development
1. **Idea**: Initial concept
2. **Design**: UI/UX design
3. **Review**: Design review
4. **Implementation**: Code implementation
5. **Testing**: User testing
6. **Release**: Public release

### UI Toolkit

#### Icons
- **Style**: Consistent icon style
- **Size**: Standard sizes (16px, 24px, 32px)
- **Format**: SVG preferred

#### Layouts
- **Spacing**: Consistent spacing
- **Alignment**: Proper alignment
- **Responsive**: Adapt to window size

### A4 Design

#### Design Process
1. **Research**: User research
2. **Design**: UI/UX design
3. **Prototype**: Interactive prototype
4. **Test**: User testing
5. **Implement**: Code implementation

---

## 🐛 Bug Reports

### Making Good Bug Reports

#### Required Information
1. **Blender Version**: Exact version number
2. **Platform**: OS and version
3. **Steps to Reproduce**: Clear steps
4. **Expected Behavior**: What should happen
5. **Actual Behavior**: What actually happens
6. **System Information**: Hardware specs

#### Bug Report Template
```
**Blender Version**: 4.3.0
**Platform**: Windows 11
**GPU**: NVIDIA RTX 3080

**Steps to Reproduce**:
1. Open Blender
2. Create cube
3. Apply modifier
4. Crash occurs

**Expected**: Modifier applies successfully
**Actual**: Blender crashes

**System Information**:
[Paste system info from Help > System Information]
```

### Bug Triaging

#### Life of a Bug
1. **Reported**: User reports bug
2. **Triaged**: Developer reviews
3. **Confirmed**: Bug verified
4. **Assigned**: Developer assigned
5. **Fixed**: Bug fixed
6. **Tested**: Fix verified
7. **Closed**: Bug resolved

### Hardware List

#### Supported Hardware
- **GPUs**: NVIDIA, AMD, Intel
- **CPUs**: x86_64, ARM (experimental)
- **RAM**: 4GB minimum, 8GB+ recommended

---

## 🔌 Extensions & Add-ons

### Add-on Development Setup

#### Structure
```
my_addon/
├── __init__.py
├── operators.py
├── panels.py
└── README.md
```

#### Registration
```python
# __init__.py
bl_info = {
    "name": "My Add-on",
    "author": "Your Name",
    "version": (1, 0),
    "blender": (4, 3, 0),
    "category": "Mesh",
}

def register():
    bpy.utils.register_class(MyOperator)
    bpy.utils.register_class(MyPanel)

def unregister():
    bpy.utils.unregister_class(MyOperator)
    bpy.utils.unregister_class(MyPanel)
```

### Add-on Guidelines

#### Best Practices
- **Documentation**: Clear documentation
- **Error Handling**: Graceful error handling
- **Performance**: Optimize for performance
- **Compatibility**: Test on multiple Blender versions

### Hosting on blender.org

#### Submission Process
1. **Prepare Add-on**: Follow guidelines
2. **Test**: Thoroughly test add-on
3. **Submit**: Submit to add-ons repository
4. **Review**: Community review
5. **Approval**: Add-on approved

---

## 🌍 Translating

### Developer Guide

#### Translation System
- **Gettext**: Uses gettext for translations
- **PO Files**: Translation files
- **Update**: Regular translation updates

### Translator Guide

#### How to Translate
1. **Join Team**: Join translation team
2. **Get PO Files**: Download translation files
3. **Translate**: Translate strings
4. **Submit**: Submit translations
5. **Review**: Community review

---

## 🔗 Integration with JARVIS

### Potential Use Cases

#### 3D Visualization
- **Scene Rendering**: Render 3D scenes
- **Model Display**: Show 3D models
- **Animation**: Play animations

#### Python API Integration
```python
# JARVIS could call Blender Python API
import bpy

def create_cube():
    bpy.ops.mesh.primitive_cube_add()
    return bpy.context.active_object

# Via subprocess or Python module
```

#### Headless Rendering
```bash
# Render without UI
blender --background --python render_script.py
```

### Configuration

#### Environment Variables
```bash
# Blender executable path
BLENDER_EXECUTABLE=/path/to/blender

# Python API path
BLENDER_PYTHON_PATH=/path/to/blender/python
```

#### Project Structure
```
JARVIS-ETERNITY/
├── src/
│   └── services/
│       └── blender-service.js    # Blender integration
├── scripts/
│   └── blender/
│       └── render.py              # Blender Python scripts
└── bLeNdEr dOcS.md               # This file
```

---

## 🐛 Troubleshooting

### Common Issues

#### Build Failures
1. **Missing Dependencies**: Install required libraries
2. **CMake Errors**: Check CMake version and configuration
3. **Compiler Errors**: Update compiler or check compatibility
4. **Python Errors**: Verify Python version and path

#### Runtime Errors
1. **Crash on Startup**: Check system requirements
2. **Missing Libraries**: Install required system libraries
3. **GPU Issues**: Update graphics drivers
4. **Python Errors**: Check Python installation

#### Development Issues
1. **Code Not Compiling**: Check syntax and includes
2. **Tests Failing**: Review test output
3. **Performance Issues**: Profile code
4. **Memory Leaks**: Use Address Sanitizer or Valgrind

### Getting Help

#### Resources
- **Documentation**: developer.blender.org/docs
- **Forums**: developer.blender.org/forum
- **Chat**: #blender-coders
- **GitHub Issues**: projects.blender.org

---

## 📚 Additional Resources

### Official Documentation
- **Developer Docs**: https://developer.blender.org/docs/
- **User Manual**: https://docs.blender.org/
- **Python API**: https://docs.blender.org/api/current/
- **Release Notes**: https://www.blender.org/download/releases/

### Community Resources
- **Blender.org**: https://www.blender.org/
- **Blender Chat**: #blender-coders
- **Blender Forums**: https://devtalk.blender.org/
- **Blender Stack Exchange**: https://blender.stackexchange.com/

### Learning Resources
- **Blender Studio**: https://studio.blender.org/
- **Blender Conference**: Annual developer conference
- **Tutorials**: Community tutorials and courses

### Code Resources
- **Source Code**: https://projects.blender.org/blender/blender
- **Git Repository**: https://git.blender.org/blender.git
- **Code Review**: projects.blender.org code review system

---

## 📝 Summary

### Key Takeaways

1. **Blender** is open-source 3D creation software with extensive Python API
2. **Building** requires CMake, compiler, and platform-specific dependencies
3. **Development** uses C/C++ core with Python bindings
4. **Contributing** follows Git workflow with code review
5. **Python API** (bpy) provides full access to Blender functionality
6. **Testing** includes C/C++, Python, and integration tests
7. **Documentation** is comprehensive and actively maintained

### Quick Reference

```bash
# Build Blender (Linux)
git clone https://projects.blender.org/blender/blender.git
cd blender
git submodule update --init --recursive
mkdir build && cd build
cmake .. -DCMAKE_BUILD_TYPE=Release
make -j$(nproc)

# Run Blender
./bin/blender

# Run Tests
ctest --test-dir build/tests

# Format Code
clang-format -i source/**/*.c
```

---

**Document Created**: November 26, 2025  
**Blender Version**: 4.3+  
**Official Documentation**: https://developer.blender.org/docs/  
**Source Code**: https://projects.blender.org/blender/blender

---

*This documentation is compiled from the official Blender Developer Documentation at developer.blender.org/docs/. For the most up-to-date information, always refer to the official documentation.*

