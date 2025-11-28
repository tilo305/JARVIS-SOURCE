import globals from "globals";
import js from "@eslint/js";

export default [
    // Ignore patterns (replaces .eslintignore)
    {
        ignores: [
            "node_modules/**",
            "dist/**",
            "build/**",
            "coverage/**",
            "out/**",
            "*.md",
            "docs/**",
            "*.config.js",
            "!eslint.config.js",
            "*.py",
            "mcp-servers/**",
            "*.mp4",
            "*.mp3",
            "*.wav",
            "*.ogg",
            "*.log",
            "logs/**",
            ".env*",
            ".vscode/**",
            ".idea/**",
            "*.swp",
            "*.swo",
            "*~",
            ".DS_Store",
            "Thumbs.db",
            "*.tmp",
            "*.temp",
            ".cache/**",
        ],
    },
    
    // Recommended JavaScript rules
    js.configs.recommended,
    
    // Global settings for all JavaScript files
    {
        files: ["**/*.js"],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "module",
            globals: {
                ...globals.browser,
                ...globals.node,
            },
        },
    },
    
    // Main process (Electron) - root level
    {
        files: ["main.js", "preload.js"],
        languageOptions: {
            globals: {
                ...globals.node,
            },
        },
        rules: {
            "no-console": "off",
            "no-unused-vars": "warn",
            "no-undef": "error",
        },
    },
    
    // Main process files in src/
    {
        files: ["src/**/*.js"],
        languageOptions: {
            globals: {
                ...globals.node,
            },
        },
        rules: {
            "no-console": "off",
            "no-unused-vars": "warn",
            "no-undef": "error",
        },
    },
    
    // Renderer process (Browser)
    {
        files: ["public/**/*.js"],
        languageOptions: {
            globals: {
                ...globals.browser,
            },
        },
        rules: {
            "no-console": "warn",
            "no-unused-vars": "warn",
            "no-undef": "error",
        },
    },
    
    // AudioWorklet processors
    {
        files: ["public/audio-*-processor.js", "audio-*-processor.js"],
        languageOptions: {
            globals: {
                AudioWorkletProcessor: "readonly",
                registerProcessor: "readonly",
                currentFrame: "readonly",
                currentTime: "readonly",
                sampleRate: "readonly",
            },
        },
        rules: {
            "no-console": "off",
            "no-undef": "warn",
        },
    },
    
    // Services
    {
        files: ["services/**/*.js", "integrations/**/*.js"],
        languageOptions: {
            globals: {
                ...globals.node,
            },
        },
        rules: {
            "no-unused-vars": "warn",
            "no-undef": "error",
            "no-console": "warn",
        },
    },
    
    // IPC handlers
    {
        files: ["ipc/**/*.js"],
        languageOptions: {
            globals: {
                ...globals.node,
            },
        },
        rules: {
            "no-console": "off",
            "no-unused-vars": "warn",
            "no-undef": "error",
        },
    },
    
    // Tests
    {
        files: ["tests/**/*.js", "**/*.test.js"],
        languageOptions: {
            globals: {
                ...globals.jest,
                ...globals.node,
            },
        },
        rules: {
            "no-console": "off",
            "no-unused-vars": "warn",
        },
    },
    
    // Utils
    {
        files: ["utils/**/*.js"],
        languageOptions: {
            globals: {
                ...globals.node,
            },
        },
        rules: {
            "no-console": "warn",
            "no-unused-vars": "warn",
            "no-undef": "error",
        },
    },
    
    // Debug files
    {
        files: ["debug/**/*.js"],
        languageOptions: {
            globals: {
                ...globals.node,
            },
        },
        rules: {
            "no-console": "off",
            "no-unused-vars": "warn",
        },
    },
    
    // Root level example/test files
    {
        files: ["*-example.js", "*-usage-example.js"],
        languageOptions: {
            globals: {
                ...globals.node,
                ...globals.browser,
            },
        },
        rules: {
            "no-console": "off",
            "no-unused-vars": "warn",
        },
    },
];
