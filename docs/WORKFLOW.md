# Development workflow

Start with [Status](STATUS.md) and the relevant [roadmap](MVP.md) row. GitHub records pushed work. The local checkout may also contain uncommitted changes. Neither a commit nor a successful test establishes owner acceptance.

1. **Confirm the baseline.** For local work check the absolute directory, Git root, origin (topher6835/vision-board), branch, full HEAD and working tree including untracked files. Compare with the assigned checkout and approved revision. Preserve expected work and surface discrepancies before editing. For GitHub-only work verify the target branch and its current SHA. Local changes are invisible remotely.
2. **Bound the task.** ChatGPT and the owner agree on the outcome, exclusions and checks. Codex inspects the relevant code and docs, implements the agreed change and updates affected docs. Record material design decisions in DECISIONS.md. Avoid unrelated cleanup.
3. **Validate and report.** Run relevant [checks](TESTING.md). Give the owner a short summary, changed files, actual results, failures and outstanding checks. A summary alone does not establish correctness.
4. **Review the actual changes.** ChatGPT independently reviews the implementation diff, including staged, unstaged and new files. Resolve findings and rerun affected checks. For small documentation edits, a concise content and link review is enough.
5. **Publish only as authorized.** By default the owner commits. If delegated, obtain explicit commit authorization, return the full SHA, then obtain separate push authorization. Verify the remote branch tip after pushing. An explicit request to update GitHub directly covers publication of that scoped change. Use the verified parent, never force an update, and recheck if the branch advances.

Stop after reporting the result. Carry forward outstanding checks and obtain the next assignment. Do not infer approval of the next milestone from publication.
