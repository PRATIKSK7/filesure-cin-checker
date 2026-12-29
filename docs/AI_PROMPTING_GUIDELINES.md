# AI Prompting Guidelines & Reusable Templates

> [!NOTE]
> **Newly Authored Templates:** The framework and example prompts below were authored as reusable engineering templates for future projects. They are **not** historical conversation transcripts from the development of FileSure.

---

## 1. Ten-Part Engineering Prompt Framework

Effective AI-assisted engineering prompts reduce ambiguity, prevent scope creep, and enforce verifiable outputs by covering ten structured dimensions:

1. **Project Context:** Repository path, tech stack, architecture boundaries, and business domain.
2. **Objective:** Single, clear outcome expected from the session.
3. **Existing Implementation:** Exact files, public APIs, and invariants that must be inspected first.
4. **Technical Constraints:** Prohibited dependencies, runtime boundaries (e.g., browser-local only), and off-limits directories.
5. **Expected Behaviour:** Deterministic input/output rules and edge-case semantics.
6. **Edge Cases:** Boundary inputs (empty files, malformed strings, Unicode, large batches, duplicates).
7. **Acceptance Criteria:** Concrete, observable conditions that define "done."
8. **Testing Requirements:** Unit, regression, typecheck, build, and browser verification commands.
9. **Security Considerations:** Secret handling, input sanitization, privacy boundaries, and injection defenses.
10. **Required Completion Report:** Exact summary fields the AI must return without fabricating results.

---

## 2. Reusable Prompt Templates

### Template A — Feature & Domain Development

```markdown
# Feature Implementation: <Feature Name>

## 1. Project Context
- Project: <repo path or name>
- Stack: React, TypeScript (strict), Vite, Vitest
- Layering: Pure domain logic in `src/domain/`, UI in `src/components/`

## 2. Objective
Implement <feature> without breaking existing public APIs or validation invariants.

## 3. Existing Implementation to Inspect First
- Read `<file1>`, `<file2>` before making any edits.

## 4. Technical Constraints
- Do not add external dependencies or backend calls.
- Keep `src/domain/` free of React/DOM imports.
- Do not use `any`.

## 5. Expected Behaviour & Edge Cases
- Normal case: <describe>
- Edge cases: empty input, malformed input, duplicate items, large batches (5,000+ rows).

## 6. Acceptance Criteria & Testing
- Add Vitest unit and regression tests in `tests/`.
- Run `npm test`, `npm run typecheck`, and `npm run build`.

## 7. Security & Completion Report
- Confirm no secrets or unsafe DOM/CSV injection vectors were introduced.
- Report exact files modified, tests added, and actual command outputs.
```

---

### Template B — Debugging & Regression Fix

```markdown
# Bug Fix & Regression Test: <Issue Title>

## Context & Observed Defect
- Expected: <expected behaviour>
- Actual: <observed behaviour>
- Suspected area: `<file path or module>`

## Constraints
- Inspect the existing code and tests before editing.
- Make the smallest targeted fix; do not refactor unrelated modules.
- Preserve all existing passing behaviour.

## Verification Required
1. Write a failing regression test reproducing the exact defect.
2. Apply the targeted fix.
3. Run `npm test`, `npm run typecheck`, and `npm run build`.
4. Report root cause, modified files, and verified test counts.
```

---

### Template C — Code & Security Review

```markdown
# Code & Security Audit: <Scope>

## Review Targets
- Inspect `<directories / files>` against `<specification or guidelines doc>`.

## Audit Checklist
1. Correctness & edge-case handling (nulls, boundaries, error states).
2. Type safety (no `any`, exhaustive discriminated unions).
3. Security (no hardcoded secrets, no XSS/CSV formula injection, safe file parsing).
4. Performance (avoid quadratic loops on 5,000+ items).
5. Test coverage (verify claims against actual assertions).

## Output Format
- Report only verified findings with exact file paths and line numbers.
- Separate confirmed defects from optional improvements.
```

---

### Template D — Architecture Review

```markdown
# Architecture Review: <System / Module>

## Questions to Answer
1. Are domain, I/O utilities, and UI layers cleanly decoupled?
2. Are public module boundaries minimal and well-typed?
3. What happens if batch size scales 10x (e.g., 50,000 rows)?
4. Which assumptions in the current design are undocumented or fragile?

## Constraints
- Read the actual implementation before commenting; do not speculate about unread files.
- Do not propose rewrites without concrete evidence of a bottleneck or coupling defect.
```

---

### Template E — UI & Responsive UX Improvement

```markdown
# UI/UX Polish Pass: <Component or Page>

## Objective
Improve visual hierarchy, accessibility, and responsive layout without altering business logic.

## Constraints
- Do not modify `src/domain/` or `src/utils/`.
- Maintain keyboard navigation, focus rings, ARIA labels, and contrast.
- Verify zero horizontal overflow at 1440×900, 768×1024, and 390×844.

## Verification
- Inspect rendered UI in a real browser across desktop and mobile viewports.
- Confirm zero console errors and zero broken interactions.
- Run `npm test`, `npm run typecheck`, and `npm run build`.
```
