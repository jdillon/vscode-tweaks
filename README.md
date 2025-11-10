# VSCode Tweaks

Personal tweaks to make VSCode less annoying and more JetBrains-like.

## Features

### Auto-Fold File Headers

Automatically folds comment blocks at the top of files (like IntelliJ IDEA).

**Supports**:
- Block comments (`/* ... */`)
- Line comments (`// ...`)

**Behavior**:
- Folds the first comment block found at the start of the file
- Works on file open
- No keyword matching - just position-based (first comment = header)

## Settings

- `vscode-tweaks.foldHeaders.enabled` - Enable/disable auto-folding (default: `true`)
- `vscode-tweaks.foldHeaders.maxLines` - Max lines to scan for headers (default: `30`)

## Development

```bash
# Install dependencies
bun install

# Compile
bun run compile

# Watch mode
bun run watch

# Package extension
bun run package
```

## Testing Locally

1. Open this folder in VSCode
2. Press F5 to launch Extension Development Host
3. Open a file with a header comment
4. Header should auto-fold

## Installation

**Recommended (symlink for live development)**:
```bash
ln -s /Users/jason/ws/jdillon/vscode-tweaks ~/.vscode/extensions/planet57.vscode-tweaks
```

Then reload VSCode (Cmd+Shift+P → "Developer: Reload Window"). Changes take effect after `bun run compile` and reload.

**Alternative (package and install)**:
```bash
bun run package
code --install-extension vscode-tweaks-*.vsix
```
