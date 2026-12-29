# Privacy Policy

Last updated: December 29, 2026

code-to-brief is a set of instructions for Claude Code. It has no server, account, analytics or telemetry. The author does not receive, collect or store any of your data.

## What is read

- **Project data.** To build a brief, Claude reads files in your project, its git history (which can contain author names and email addresses), Claude Code's memory about the project and the current conversation. The plugin instructs Claude not to open files with secrets, such as `.env`.
- **Past sessions, full version only.** If you launch `generate-with-sessions`, a local script reads the Claude Code session logs for the project on your computer. The version in the Anthropic plugin directory does not include this script and does not read past sessions.

## Where the data goes

- **To Anthropic.** What Claude reads is processed by Anthropic as part of your normal use of Claude Code, under [Anthropic's privacy policy](https://www.anthropic.com/legal/privacy) and the terms of your plan. If you have set up Claude Code to use another model provider, that provider's terms apply.
- **Nowhere else.** The plugin does not send data to the author or to any other service.

## What is stored on your computer

- **Briefs** are saved in your project folder. The plugin instructs Claude to leave out passwords, keys and personal data, but this is not a guarantee: check a brief before you share it.
- **Your own templates** are saved in the plugin's data folder.
- **Extracted conversations, full version only,** are placed in a temporary folder. Claude is instructed to delete it after reading.

You can delete all of these files at any time.

## Changes and contact

Changes to this policy are published in this file. If you have questions, [open an issue](https://github.com/MunIine/code-to-brief/issues). Issues are public, so do not include personal data in them.
