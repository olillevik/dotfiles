# Dotfiles & Shared Skills

This repository holds `AGENTS.md`, `docs/coding-principles.md`, and shared skills for GitHub Copilot CLI and Claude Code in `plugins/my-plugin`:

- `wizard`
- `sopra-steria-brand`

## Install the plugin

Claude Code:

```bash
claude plugin marketplace add olillevik/dotfiles
claude plugin install my-plugin@dotfiles
```

If you registered an earlier checkout of this repository as a marketplace, remove it first with `claude plugin marketplace remove dotfiles`.

Copilot CLI:

```bash
copilot plugin install olillevik/dotfiles:plugins/my-plugin
```

Start a new session afterwards.

## Update

After you push changes, update the installed plugins:

```bash
claude plugin marketplace update dotfiles
claude plugin update my-plugin@dotfiles
copilot plugin update my-plugin
```

Then restart Claude Code and start a new Copilot CLI session.
