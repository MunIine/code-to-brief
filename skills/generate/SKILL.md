---
name: generate
description: Builds a single self-contained Markdown file from a project that can be pasted into Claude chat (or another AI chat) to discuss the project without access to the code, or saved to the chat's memory. Templates - overview, portfolio, handoff. Use when the user wants to describe a project for a chat or its memory, get a project overview, brief or handoff file, move a project from Claude Code to chat, or prepare a portfolio-ready project description.
argument-hint: "[overview | portfolio | handoff | custom template]"
---

# Project brief for chat

Create one Markdown file about the current project. It will be read by an AI in a chat that sees neither the code nor this conversation, and that will use it to discuss the project with the user.

Template from the arguments: $ARGUMENTS

## 1. Choose a template

Each template is a separate file. The file name is the template name: `portfolio.md` is `portfolio`. The files are in two folders:

- `${CLAUDE_PLUGIN_DATA}/templates/` - templates added by the user. The folder may not exist, which is fine;
- `${CLAUDE_PLUGIN_ROOT}/templates/` - built-in templates.

Look at what is in both folders instead of relying on the list in the argument hint. If a name appears in both, use the user's template. Files whose names start with `_` are not templates.

- **A template is named.** Read its file. The user may name it in another language or describe it in their own words: choose the matching file. Treat the remaining words in the arguments as a refinement: in "portfolio for freelancing" the template is `portfolio`.
- **No template is named.** Pick one based on the conversation, and if nothing there points to one, use `overview`.
- **There is no matching file.** Start from `${CLAUDE_PLUGIN_ROOT}/templates/_blank.md` and work out the questions, sections and nuances for this task yourself. When you finish, offer to save them as a permanent template with `/code-to-brief:template`.

Read only the file of the template you need; the others are not needed.

## 2. Study the project

Read whatever exists:

- README, CLAUDE.md, AGENTS.md, the documentation folder, the changelog. Also look there for who does what in the project: rules for working with AI often describe the roles directly;
- the dependency manifest, folder structure, entry points and main screens or commands;
- git history: first and latest commits, major changes, tags;
- Claude Code's memory about this project, if available;
- the current conversation, if the project was discussed in it;
- earlier files built by this plugin with any template (`<project>-*.md` in the project root). Take from them what only the user could have provided: motives, role, results. Verify everything else again. If the user asks to build the file from scratch, do not read earlier files.

Read enough code to understand what the product does and how it is built. You do not need to read all of it. Do not open files with secrets (`.env` and all its variants such as `.env.production`, keys, credentials), and exclude them from content searches (for example, `--exclude=".env*"` in `grep`): otherwise lines from them will end up in the output.

Do not read session logs (`~/.claude/projects/**/*.jsonl`): only the full version of the plugin from GitHub can do that, with a separate skill the user launches themselves.

When sources disagree, determine the current state from the code: READMEs and notes are often out of date. Do not describe a feature that exists only in plans or in the README as finished.

A requirement is not yet a fact. "Must", "should", a rule or an unchecked checklist item does not prove that something was done: leave it out or explicitly call it a requirement ("the project rules say odds must be shown before purchase; this has not been verified in the game").

If the folder contains no code (for example, it lives in Roblox Studio or another editor), describe the features from the documentation and say so once in the brief itself: in the section on the project's state or in "What is missing".

Verify figures, dates and results from memory, the README and notes against the code, git or finished files: notes sometimes record a forecast or plan as something that has already happened. If you cannot verify them, write "according to the project notes".

A reason is also a claim that needs confirmation. An explanation in the notes of why something happened is often an AI's guess, even if it is written confidently. State it as fact only if the user, a measurement or a check has confirmed it. Otherwise mark it: "presumably, new users left because they could not find the button".

Do not fill the brief with guesses. When choosing which decisions to describe, prefer those whose reasons are known. If a reason is unknown, describe the decision without it; add a guess only if the brief is hard to understand without it. In a short brief, more than one or two "presumably" is a sign that some of them should go.

## 3. Ask about what the project does not show

The questions are listed in the template file. They are a list of what usually matters, not a mandatory questionnaire: skip those already answered in the project, the conversation or the plugin's earlier files, and add your own if the task needs them. Ask the questions in a single message. Ask when, without an answer, an item the template requires would be empty or incomplete (for example, why the project was started or who uses it). Do not ask about the rest; list the gap in "What is missing" instead. Usually 2-3 questions are enough, and 5 is the limit. Each question covers one thing: do not merge several into one to stay within the number.

If the project may contain other people's or internal data, also ask what must not be disclosed.

If the user does not want to answer or there is no one to answer, continue without the answers and list the gaps in the "What is missing" section, or, if the template has no such section, name them in your reply.

## 4. Write the file

Save it in the project root as `<project>-<template>.md`, for example `myapp-portfolio.md`. Write the template name in the file name in English. If such a file already exists and was made by this plugin, update it and keep the user's edits. If it is someone else's file, choose another name.

Write in the user's language. Translate the template's headings, labels and introductory note into it as well.

### How to use the template

- **Structure** sets the sections and their order. Text in `<angle brackets>` and the descriptions under headings are hints for you: replace them with content and do not carry them over into the finished file.
- **Leave no empty sections.** If there is no information for a section or item, remove it. Add a new section only if the project has something important to the task that has no place in the structure.
- **Length** is a guideline. Do not pad the text to reach a word count.
- **Nuances** refine the general rules for this template but do not override them. If the template contradicts this file, follow this file.

### General rules

These apply to every template, including those added by the user.

- **Do not make things up.** Take figures, users, reviews, role and motives only from the sources or the user's answers. Mark a conclusion you drew yourself with the word "presumably".
- **Describe the role in substance.** "Project author" says nothing: name which parts the user did and which were done by AI or other people. If the sources do not say, ask.
- **Write for someone who cannot see the code.** Explain internal names. File paths and function names are appropriate only if the template allows them.
- **Be specific.** Instead of "a powerful and convenient tool", write what exactly it does. This is a brief, not an advertisement: the user will write polished portfolio copy later, in the chat.
- **Do not disclose too much.** Do not include keys, passwords, tokens, internal addresses, personal data or local paths containing a username. Name the client only if the user has allowed it. Give a repository link only if you know for certain that it is public; otherwise leave it out and say so in your reply.

## 5. Check and hand over

Reread the file and check:

- whether someone hearing about the project for the first time would understand it;
- whether every claimed feature is confirmed by the code or, if the folder contains none, by the documentation;
- whether it contains any secrets or personal data.

In your reply, link to the file and briefly state:

- what is marked in it as an assumption and what is missing;
- what to look over before sending, if there are sensitive places;
- one ready-made opening message for the chat, suited to this task.

If you did not read the sessions and an item the template requires is empty or incomplete because of missing history (reasons for decisions, rejected options, mistakes, how the work went), add a hint and name exactly what you could not find: "I could not find why X was rejected. If you discussed it with Claude Code on this computer, the full version of the plugin can read past sessions, using roughly twice as many tokens: https://github.com/MunIine/code-to-brief" If all the template's items are filled in, or something else is missing, such as the number of users or links, do not give the hint.

Do not send the file anywhere or commit it.
