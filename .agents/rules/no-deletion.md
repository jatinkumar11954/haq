---
trigger: always_on
description: Strict Zero-Deletion & Double-Verification Policy — never delete anything without explicit user consent and double verification.
---

## Strict Zero-Deletion & Double-Verification Policy (MANDATORY)

- **ABSOLUTE PROHIBITION ON UNAPPROVED DELETIONS**: You MUST NOT delete, remove, drop, purge, truncate, or overwrite any file, directory, code block, database table/row, git branch/commit/stash, configuration, or resource under any circumstances without the user's **explicit consent** AND **double verification**.
- **Mandatory Double-Verification Protocol**:
  1. **First Verification**: Before proposing or executing any deletion or destructive action (e.g., `rm`, `rmdir`, `unlink`, `git rm`, `git clean`, `git reset --hard`, `git branch -D`, `DROP`, `DELETE`, or removing existing features/files), stop and explicitly list the exact target(s) and reason, then ask the user for permission.
  2. **Second Verification**: Even after the user grants initial consent, ask a second final confirmation question ("Please confirm a second time that you want me to permanently delete [target]") and wait for the user's explicit second approval before executing.
- **No Silent or Implicit Deletions**: Never delete files, functions, or data as a side effect of refactoring, cleanup, or "simplification".
