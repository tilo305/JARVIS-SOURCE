# Git Workflow Guide - JARVIS-SOURCE

**Last Updated:** 2025-11-27  
**Status:** Active

---

## 🎯 Overview

This document defines the Git workflow for the JARVIS-SOURCE project, ensuring all fixes are properly tracked and committed.

---

## ✅ Daily Workflow

### Morning Routine

```bash
# 1. Check current status
git status

# 2. Pull latest changes (if working with team)
git pull origin main

# 3. Start fresh branch for today's work (optional)
git checkout -b ai-fix-[issue-name]
```

### During Development

```bash
# After every fix/change:

# 1. Save file (Ctrl+S / Cmd+S) - CRITICAL
# Make this a HABIT

# 2. Check what changed
git status
git diff

# 3. Stage specific files
git add path/to/your/file.js
git add debug/[ISSUE-NAME]/FIXES-APPLIED.md

# 4. Commit immediately with descriptive message
git commit -m "Fix: [Category] - [Brief Description]

Files Changed:
- file1.js - What was changed
- file2.js - What was changed

Documentation:
- debug/[ISSUE-NAME]/FIXES-APPLIED.md

Verification:
- ✅ [How it was verified]"
```

### End of Day

```bash
# 1. Check for uncommitted changes
git status

# 2. Commit any remaining changes
git add .
git commit -m "End of day commit: [Summary of changes]"

# 3. Push to remote
git push origin main

# Or if on branch, merge first:
git checkout main
git merge ai-fix-[issue-name]
git push origin main
```

---

## 📝 Commit Message Format

### Standard Format

```
Fix: [Category] - [Brief Description]

Files Changed:
- file1.js - What was changed
- file2.js - What was changed

Documentation:
- debug/[ISSUE-NAME]/FIXES-APPLIED.md

Verification:
- ✅ [How it was verified]
```

### Examples

#### Example 1: Critical Fix
```
Fix: IPC Handler - System control handler registration

Files Changed:
- ipc/system-control-ipc-handlers.js - Implemented complete handler
- public/debuggers/system-control-ipc-handler-debugger.js - Added debugger

Documentation:
- debug/SYSTEM-CONTROL-IPC-HANDLER-FIX/FIXES-APPLIED.md

Verification:
- ✅ Handler registered and functional
- ✅ No console errors
- ✅ Verified with IPC handler debugger
```

#### Example 2: Settings Fix
```
Fix: Settings - Audio settings validation

Files Changed:
- utils/settings-defaults.js - Added audio validation
- docs/settings.json.example - Updated example

Documentation:
- docs/SETTINGS_JSON_FIXES_APPLIED.md

Verification:
- ✅ Prevents 233x AGC amplification
- ✅ Validation tests pass
```

#### Example 3: Documentation Update
```
Docs: Update FIXES.md with new fix entry

Files Changed:
- FIXES.md - Added new fix entry

Documentation:
- debug/[ISSUE-NAME]/FIXES-APPLIED.md

Verification:
- ✅ Fix verified and working
```

---

## 🌿 Branch Strategy

### Branch Naming Convention

- **Feature branches:** `feature/[feature-name]`
- **Fix branches:** `fix/[issue-name]` or `ai-fix-[issue-name]`
- **Documentation:** `docs/[topic]`
- **Refactor:** `refactor/[component]`

### Branch Workflow

```bash
# 1. Create branch for specific fix
git checkout -b ai-fix-wake-word-api

# 2. Make changes and commit
git add .
git commit -m "Fix: [description]"

# 3. Push branch
git push origin ai-fix-wake-word-api

# 4. Review changes
git diff main..ai-fix-wake-word-api

# 5. Merge if good
git checkout main
git merge ai-fix-wake-word-api
git push origin main

# 6. Delete branch if done
git branch -d ai-fix-wake-word-api
git push origin --delete ai-fix-wake-word-api
```

---

## 🔍 Verification Commands

### Check File Status

```bash
# See what files have changed
git status

# See actual changes
git diff

# See changes to specific file
git diff path/to/file.js

# See staged changes
git diff --staged
```

### Check History

```bash
# Recent commits
git log --oneline -10

# Search for specific fix
git log --grep="wake.*word" --oneline

# See file history
git log --follow -- path/to/file.js

# See what changed in last commit
git show HEAD

# Compare commits
git diff HEAD~1 HEAD
```

### Check What Changed

```bash
# See what files changed in last commit
git log -1 --stat

# See detailed diff of last commit
git log -1 -p

# See all changes to a file
git log -p -- path/to/file.js
```

---

## 🏷️ Tagging Strategy

### When to Tag

Tag important milestones:
- Major version releases
- Critical fixes verified
- Stable checkpoints
- Major feature completions

### Creating Tags

```bash
# Create annotated tag
git tag -a v1.0-auth-fixed -m "Authentication bug fixed - All fixes verified"

# Push tags to remote
git push origin --tags

# View tags
git tag -l

# View specific tag
git show v1.0-auth-fixed
```

### Tag Naming

- **Version tags:** `v1.0.0`, `v1.1.0`, `v2.0.0`
- **Fix tags:** `v1.0-auth-fixed`, `v1.0-settings-fixed`
- **Checkpoint tags:** `checkpoint-2025-11-27`

---

## 🔄 Reverting Changes

### Undo Uncommitted Changes

```bash
# Discard changes to specific file
git checkout -- path/to/file.js

# Discard all uncommitted changes
git reset --hard HEAD

# Unstage file (keep changes)
git reset HEAD path/to/file.js
```

### Undo Last Commit

```bash
# Undo commit, keep changes
git reset --soft HEAD~1

# Undo commit, discard changes (DANGEROUS)
git reset --hard HEAD~1

# Undo commit, keep changes unstaged
git reset HEAD~1
```

### Revert a Commit

```bash
# Create new commit that undoes changes
git revert HEAD

# Revert specific commit
git revert <commit-hash>
```

---

## 🔍 Troubleshooting

### "Changes Not Saved" Checklist

```bash
# 1. Is the file actually saved?
cat path/to/your/file.js | grep "your-fix"

# 2. Is Git tracking it?
git status

# 3. What's the last commit?
git log -1 --stat

# 4. Are you on the right branch?
git branch

# 5. Check file history
git log --follow -- path/to/your/file.js

# 6. See what changed recently
git diff HEAD~1 path/to/your/file.js
```

### Common Issues

#### Issue: "Nothing to commit, working tree clean"
**Cause:** Changes not saved to disk  
**Solution:** Save file first (Ctrl+S / Cmd+S), then check git status

#### Issue: "Changes disappeared"
**Cause:** Working on wrong branch or file not committed  
**Solution:** 
```bash
git log --all -- path/to/file.js  # Find commit
git checkout <commit-hash> -- path/to/file.js  # Restore
```

#### Issue: "Merge conflicts"
**Cause:** Conflicting changes between branches  
**Solution:**
```bash
git status  # See conflicted files
# Edit files to resolve conflicts
git add resolved-file.js
git commit -m "Merge: Resolved conflicts"
```

---

## 📋 Pre-Commit Checklist

Before committing, verify:

- [ ] File is saved (Ctrl+S / Cmd+S)
- [ ] Changes verified with `git diff`
- [ ] Fix documented in `debug/[ISSUE-NAME]/FIXES-APPLIED.md`
- [ ] `FIXES.md` updated if major fix
- [ ] `.cursorrules` updated if critical fix
- [ ] Verification script passes: `node scripts/verify-all-fixes.js`
- [ ] No console errors
- [ ] Commit message follows format

---

## 🚀 Initial Repository Setup

If starting fresh (like this project):

```bash
# 1. Initialize repository (already done)
git init

# 2. Add all files
git add .

# 3. Create initial commit
git commit -m "Initial commit: JARVIS-SOURCE project

- Complete project structure
- All fixes documented
- Verification scripts included
- Documentation complete"

# 4. Add remote (if needed)
git remote add origin <repository-url>

# 5. Push to remote
git push -u origin main
```

---

## 📊 Git Statistics

### View Contributions

```bash
# Commit count by author
git shortlog -sn

# Commit statistics
git log --pretty=format:"%h - %an, %ar : %s" --graph

# Files changed statistics
git diff --stat
```

---

## 🔒 Best Practices

### DO:
- ✅ Commit frequently (after every fix)
- ✅ Use descriptive commit messages
- ✅ Document fixes in appropriate files
- ✅ Verify before committing
- ✅ Push regularly
- ✅ Use branches for major changes
- ✅ Tag important milestones

### DON'T:
- ❌ Commit without testing
- ❌ Commit with console errors
- ❌ Use vague commit messages
- ❌ Skip documentation
- ❌ Work directly on main branch for major changes
- ❌ Force push to shared branches
- ❌ Commit sensitive data (.env files)

---

## 📚 Related Documentation

- `.cursorrules` - Cursor AI rules (includes Git workflow)
- `FIXES.md` - Master fixes log
- `SOURCE CODE/CURSOR RULES.md` - Comprehensive fix persistence guide
- `docs/CONTRIBUTING.md` - Contribution guidelines

---

**Last Updated:** 2025-11-27  
**Status:** Active  
**Review Frequency:** Monthly or when workflow changes

