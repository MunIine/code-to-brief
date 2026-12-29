# handoff

Continue work from where it stopped: discuss next steps, decisions and open questions in the chat.

## Questions

- What is the priority right now?
- Is there any work in progress that the repository does not show?
- What is getting in the way of moving forward?

## Length

600-1200 words, up to 2000 for a large project.

## Structure

```markdown
# <Name>

> This is a project brief for discussion in chat. You do not have the code.
> Rely on this brief, and if information is missing, ask instead of guessing.
> Purpose of the discussion: continue work from where it stopped.
> Brief written on <date>, last commit on <date>.

## Summary
Two or three sentences: what it is and who it is for.

## Current state
**Working:** what is finished and running.
**Done most recently:** what was being worked on before the stop.
**Uncommitted:** unfinished changes, if any.
**Not done:** what was started or postponed, and known limitations.

## How it is built
The parts of the project, the stack and how they are connected.

## Important files
A "file or folder - what is there" table: where to start and where the main logic is.

## Decisions made
What was decided and why, so it is not discussed all over again. For each: whose
decision it is (the user's, the AI's or unknown) and whether it is implemented or only planned.

## Working agreements
Rules for working on the project: who does what, style, commits.

## Open questions
What is still undecided and what the decision depends on.

## Next steps
A numbered list in the order of execution.

## What is missing
Information important for continuing that was not found in the project.
```

## Nuances

- Take the state from the code and git, including uncommitted changes, not from plans in the documentation.
- The user sets the priorities. If you proposed the order of the steps, say so.
- File paths and function names are appropriate here, but explain what they do.
- Do not include passwords, keys or server addresses, even if they are needed for the work.
