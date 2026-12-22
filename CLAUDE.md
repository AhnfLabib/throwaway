# Agent routing

| Role | Model | Use for |
|---|---|---|
| Planner/orchestrator | Fable 5.2 | Ambiguous requirements, architecture, complex dependent work |
| Lead for ordinary work, `specialist`, `reviewer` | Opus 5.6 | Complex implementation, judgment, substantive review |
| `implementer` | Sonnet 5.6 | Bounded work with clear acceptance criteria |
| `scout` | Haiku 5.5 | Read-only lookup and log summaries |

- The lead model is picked in the app or with `/model`; a session cannot switch its own.
- No subagents for trivial tasks. Run workers in parallel only when their files don't overlap.
- Every brief states: objective, assigned files, constraints, acceptance criteria, validation commands, definition of done.
- Escalate on ambiguity, repeated failure or unexpected impact, with findings and the specific blocker.
- The lead checks the combined result itself; a worker's report is not proof.

Run `scripts/install-skills.sh` to install the video and illustration skills (they are not committed).
