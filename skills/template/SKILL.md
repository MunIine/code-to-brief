---
name: template
description: Creates a new template for the code-to-brief plugin or refines an existing one - a file with questions, structure and nuances that generate uses to build a project brief. Use when the user wants to add their own code-to-brief template or change one they already added, for example for an article, a presentation or a letter to an investor.
argument-hint: "[new template | template: what to change]"
---

# Template for generate

Help the user create or refine a template: the file that `/code-to-brief:generate <template>` uses to build a project brief for chat.

What the user wants: $ARGUMENTS

If this is empty, take the task from the conversation, and if it is not there either, ask.

- If an existing template is named along with what to change (`blog: too many mistakes, too few takeaways`), this is a **refinement**. Read the files from step 1 and go to "Refining an existing template".
- In all other cases this is a **new template**; follow the steps.

## 1. See what already exists

Read:

- `${CLAUDE_PLUGIN_ROOT}/templates/_blank.md` - the blank whose structure you must follow;
- `${CLAUDE_PLUGIN_ROOT}/templates/portfolio.md` - an example of a finished template;
- `${CLAUDE_PLUGIN_ROOT}/skills/generate/SKILL.md` - the general rules that apply to every template.

Look at the file names in `${CLAUDE_PLUGIN_ROOT}/templates/` and `${CLAUDE_PLUGIN_DATA}/templates/`. The second folder may not exist.

If a similar template already exists, say so. Often a new one is not needed: a refinement at launch is enough, for example `/code-to-brief:generate portfolio for freelancing`. Let the user decide.

## 2. Ask

Ask no more than 4 short questions in a single message. Skip what is already clear from the request:

- what the user will do with this brief in the chat and what they want to end up with;
- who the final result is for;
- what the brief must cover and what it must not contain;
- whether there is an example to follow.

## 3. Write a draft

Do not create the file yet: the user will see the draft first. Follow the `_blank.md` blank: purpose, "Questions", "Length", "Structure", "Nuances". Do not carry over the comment at the start of the blank.

- **Questions** - two to four, only about what the project itself cannot tell you.
- **Structure** - the sections this particular task needs. Do not copy them from other templates out of habit. Keep the introductory note at the start and the "What is missing" section unless there is a reason to remove them.
- **Nuances** - what to cover in more detail, what to leave out, which mistakes to avoid.
- The template must suit any project: do not put information about the current one in it.
- Do not repeat the general rules from `generate` or contradict them: a template cannot override them.
- Keep it to about 60 lines.

A template is used to build a brief for chat, not the finished result. For an article, it is the material from which the article will be written in the chat, not the article itself.

## 4. Check the draft

Go through the list and fix what is missing. If this template does not need an item, skip it deliberately:

- **Role.** Does the brief make clear who did what in the project? If that matters for the task, it needs a section and a question, including whether to mention AI.
- **List limits.** Every section with a list says how many items are needed and which to choose. Otherwise everything will end up in the brief.
- **Takeaways.** Where reasons and lessons matter, not just facts, the section's description says so directly.
- **Rejected options.** Is there a place for decisions that were abandoned, if they are of interest for the task?
- **Gaps.** There is a question for information that only the user knows.
- **The user's answers.** Everything they asked to include or exclude is reflected in the template.

## 5. Show and save

Before saving, briefly show the user:

- the sections and questions, one line each;
- what you added yourself without being asked, and why.

Ask whether to save it or change something. Show the full text of the file only if they ask.

Once they agree, save the file as `${CLAUDE_PLUGIN_DATA}/templates/<template>.md`, creating the folder if necessary. It will survive plugin updates there. The name is one or two words in Latin letters, lowercase, hyphenated: `journalism`, `investor-letter`.

- If the user already has a template with this name, offer to refine it or choose another name.
- If the name matches a built-in template, warn that the new one will be used instead of it and suggest another name.
- Do not change the built-in templates in `${CLAUDE_PLUGIN_ROOT}/templates/` unless the user explicitly asks.

## 6. Reply

Give the file path and the command to run: `/code-to-brief:generate <template>`. Remind the user that the template can be refined after the first result: `/code-to-brief:template <template>: <what you did not like>`.

## Refining an existing template

1. **Read the template.** Look for it first in `${CLAUDE_PLUGIN_DATA}/templates/`, then among the built-in ones.
2. **Look at the result.** If the user provided a brief built with this template, or such a file (`<project>-<template>.md`) is in the project root, read it. Find which line of the template led to what they did not like, or what the template lacked.
3. **Decide where to fix it.** If the problem is not in the template but in `generate`'s general rules or in the project itself, say so and do not bend the template to fit. Turn a remark about one project into a rule that suits any project, without information about this one.
4. **Propose targeted edits.** For each, show what it was and what it will become. Do not rewrite what works. If the remark can be understood in different ways, ask.
5. **Go through the list in step 4** and offer to fix any gaps you find, separately from what the user asked for.
6. **Save after they agree.** Edit the user's template in place. Do not touch a built-in one: save the modified copy under the same name in `${CLAUDE_PLUGIN_DATA}/templates/` and warn that it will now be used instead.
7. **Offer to check it:** run `/code-to-brief:generate <template>` again and compare with the previous file.
