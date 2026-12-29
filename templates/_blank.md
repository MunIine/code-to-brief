<!--
A blank for your own template. The easiest way to create a template is the
/code-to-brief:template command, but you can also do it by hand:
1. Copy this file to the templates/ folder in the plugin's data:
   ~/.claude/plugins/data/<plugin id>/templates/<template>.md
   It will survive plugin updates there. Keep the name short, in lowercase
   Latin letters: journalism.md is called as /code-to-brief:generate journalism.
2. Fill in the sections below and delete this comment.
3. Keep the file short, up to about 60 lines. Do not repeat the general rules
   of the generate skill: they always apply and cannot be overridden here.
-->

# <template>

<One or two sentences: what the user will do with this file in the chat.>

## Questions

<Two to four questions about what the code cannot tell you and what matters for this task.>

- <Who is this for?>
- <What should come out of it?>

## Length

<For example: 600-1200 words.>

## Structure

```markdown
# <Name>

> This is a project brief for discussion in chat. You do not have the code.
> Rely on this brief, and if information is missing, ask instead of guessing.
> Purpose of the discussion: <purpose>. Brief written on <date>.

## Summary
Two to four sentences: what it is, who it is for, what problem it solves.

## <Section that matters for this task>
What to write here.

## Current state
What works, what is unfinished, known limitations.

## What is missing
Information important to the task that was not found in the project.
```

## Nuances

- <What to cover in more detail and what to leave out.>
- <What such a file must not contain.>
