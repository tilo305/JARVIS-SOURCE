# Contributing Guidelines

## Critical: Editing Boundaries

### ⚠️ **DO NOT EDIT `src/main.js` DIRECTLY**

The `src/main.js` file is the Electron application entry point and has been accidentally cleared multiple times, causing complete application hangs. To prevent this recurring issue, please follow these guidelines:

#### **Why This Matters**

- `src/main.js` is the **sole entry point** for the Electron application
- If this file is empty or corrupted, the app will **hang silently** on startup
- This issue has occurred **multiple times** in the past (Nov 23, Nov 26, 2025)
- Recovery requires manual restoration from backups or version control

#### **How to Add IPC Handlers**

**❌ WRONG:** Do not edit `src/main.js` directly to add IPC handlers

**✅ CORRECT:** Add IPC handlers via their respective modules:

1. **Create or update handler module** in `ipc/` directory:
   ```javascript
   // ipc/my-feature-ipc-handlers.js
   export function setupMyFeatureHandlers(ipcMain, { service, window }) {
     ipcMain.handle('my-feature:action', async (event, data) => {
       // Handler implementation
     });
   }
   ```

2. **Register in IPC registry** (`ipc/index.js`):
   ```javascript
   import { setupMyFeatureHandlers } from './my-feature-ipc-handlers.js';
   
   export async function registerAllHandlersPhase1(options) {
     // ... existing handlers ...
     setupMyFeatureHandlers(null, { service: null, window: null });
   }
   ```

3. **Inject services in Phase 2** (already handled automatically by `injectServicesPhase2`)

#### **When You MUST Edit `src/main.js`**

Only edit `src/main.js` if you need to:
- Modify the Electron app lifecycle (window creation, app events)
- Change service initialization order
- Update CSP (Content Security Policy) configuration
- Modify error handling or performance monitoring

**Before editing:**
1. ✅ Create a backup: The file is automatically validated before startup
2. ✅ Test thoroughly: Run `npm run validate-main` after changes
3. ✅ Commit with clear message: Explain why the change was necessary

#### **Validation and Recovery**

**Automatic Validation:**
- The `prestart` and `preelectron` npm scripts automatically validate `src/main.js` before Electron launches
- If validation fails, you'll see a clear error message with recovery instructions

**Manual Validation:**
```bash
npm run validate-main
```

**Recovery:**
If `src/main.js` becomes corrupted or empty:
```bash
npm run restore-main
```

This restores the file from the canonical backup in `debug/MAIN-JS-RESTORED/main.js.backup`.

#### **Testing**

Run the smoke test to verify `src/main.js` is valid:
```bash
npm run test:main
```

## General Contribution Guidelines

### Code Style
- Follow existing code patterns
- Use ES modules (`import`/`export`)
- Add JSDoc comments for public functions
- Keep functions focused and testable

### IPC Handler Pattern

All IPC handlers follow a **two-phase initialization pattern**:

**Phase 1 (Early Registration):**
- Register handlers with `null` services/windows
- Prevents "No handler registered" errors
- Runs before services initialize

**Phase 2 (Service Injection):**
- Inject actual services into handlers
- Set up event forwarding
- Runs after services are initialized

### Service Initialization

Services initialize **non-blocking** after the window shows:
- Window appears immediately
- Services initialize in background
- App remains responsive
- Individual service failures don't block others

### Testing

Before submitting changes:
1. Run validation: `npm run validate-main`
2. Run smoke tests: `npm run test:main`
3. Test the application: `npm start`
4. Verify IPC handlers work correctly

### Commit Messages

Use clear, descriptive commit messages:
- **Good:** "Add IPC handler for feature X via ipc/feature-ipc-handlers.js"
- **Bad:** "Update main.js"

If you must modify `src/main.js`:
- **Good:** "Modify service initialization order in main.js to fix startup race condition"
- **Bad:** "Fix main.js"

## Questions?

If you're unsure about whether to edit `src/main.js`:
1. Check if your change can be made in a service or IPC handler module instead
2. Ask in discussions or create an issue
3. Review existing patterns in `ipc/` directory

---

**Remember:** The goal is to prevent the recurring empty `main.js` issue. By following these guidelines, we can avoid future incidents and keep the application stable.

