<img src=".claude-plugin/icon.png" alt="code-to-brief icon" width="96">

# code-to-brief

A Claude Code plugin that turns a project into a single Markdown file - a brief. You can paste it into Claude chat or another AI chat and discuss the project without access to the code.

Claude studies the code, documentation and git history, asks about what it cannot find there (why the project was started, what your role is), and saves the brief in the project root. It does not send the brief anywhere or commit it.

## Quick start

1. In Claude Code, install the plugin:

```
/plugin install code-to-brief --marketplace MunIine/code-to-brief
```

2. If the commands do not appear, restart Claude Code.
3. Open your project and run:

```
/code-to-brief:generate overview
```

A `<project>-overview.md` file will appear in the project root.

The install command needs Claude Code 2.1.275 or later. On older versions, run `/plugin marketplace add MunIine/code-to-brief`, then `/plugin install code-to-brief@munline`.

To try the plugin without installing it, clone the repository and run `claude --plugin-dir <path to the plugin folder>`.

### Full and directory versions

This repository contains the full version of the plugin. A smaller version is prepared for the Anthropic plugin directory, which accepts scripts only from Verified organizations.

| | Full version (this branch) | Directory version (`directory` branch) |
| --- | --- | --- |
| `generate` and `template` | Yes | Yes |
| `generate-with-sessions`, which uses past Claude Code sessions | Yes | No |
| Contains a script | Yes, needs Node.js | No |

Use one version at a time: they share the same name and commands. If you switch, copy your own templates to the new version's data folder.

## Commands

| Command | What it does |
| --- | --- |
| `/code-to-brief:generate [template]` | Builds a brief from the code, documentation and git |
| `/code-to-brief:generate-with-sessions [template]` | Does the same, but also reads past Claude Code sessions for this project |
| `/code-to-brief:template [what you need]` | Creates your own template or refines an existing one |

You can also trigger `generate` with an ordinary request, such as "describe this project for a chat". If you do not name a template, Claude picks one based on the conversation, or uses `overview` if nothing there points to one.

The brief is written in your language.

### When you need past sessions

`generate` answers "what is this project now", while `generate-with-sessions` answers "how did the project get here": why decisions were made, what was rejected, where mistakes happened.

- It only runs when you launch it yourself, and uses roughly twice as many tokens.
- It needs Node.js: a local script extracts the conversations from the logs. Without Node.js the brief is still built, but without the sessions.
- It only sees sessions that are still stored on this computer.

## Templates

| Template | Purpose | Length |
| --- | --- | --- |
| `overview` | Add a project description to the chat's memory | 200-400 words |
| `portfolio` | Discuss how to present the project in a portfolio and write the text | 600-1200 words, up to 2000 for a large project |
| `handoff` | Continue work from where it stopped | 600-1200 words, up to 2000 for a large project |

You can add a refinement to the template:

```
/code-to-brief:generate portfolio for freelancing
```

### Your own template

Describe what you need the brief for:

```
/code-to-brief:template letter to an investor
```

Claude will ask a few questions, show a draft and save it once you agree. If you do not like the result, say what to fix:

```
/code-to-brief:template investor-letter: too much technical detail, too few takeaways
```

Your templates are stored separately from the plugin, in `~/.claude/plugins/data/<plugin id>/templates/`, and survive its updates. If a name matches a built-in template, yours is used. To write one by hand, start from [templates/_blank.md](templates/_blank.md).

## Accuracy and privacy

Claude follows these rules when building a brief, but they are instructions for a model, not a guarantee. Look through the file before sharing it.

- **Facts.** Features are checked against the code, conclusions are marked as assumptions, and missing information is listed in the brief or in the reply.
- **Secrets.** `.env` files and keys are not opened. Passwords, personal data and internal addresses are not included in the brief.
- **Sessions.** Past sessions are read only when you launch `generate-with-sessions`. A local script reads the logs in `~/.claude/projects`, does not access the network, and hides common kinds of keys and passwords, but not all of them. It puts the extracted conversations in a temporary folder, which Claude deletes after reading.
- **What Claude sees.** The files and conversations Claude reads are sent to the model, as in any Claude Code session. The plugin itself collects no data and sends nothing to its author.

## Privacy

[Privacy Policy](https://github.com/MunIine/code-to-brief/blob/main/PRIVACY.md)

## License

[MIT](LICENSE)
