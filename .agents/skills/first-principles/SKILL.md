---
name: first-principles
description: "First-principles decomposition: ask whether the requirement should exist, strip to ground truths, rebuild the minimal solution. Triggers: 第一性原理, first principles, 這件事該不該做."
version: 0.4.0
---

# First Principles Thinking

Decompose a decision into facts that cannot be reduced further, then reason upward from them, instead of "everyone does it this way" or "we've always done it this way". Forked from tt-a1i/first-principles-skill v0.2.0; adds Phase 0 (Delete First).

## Westside Watch OS integration (local adaptation)

Source: https://github.com/danyuchn/first-principles-skill (v0.4.0, MIT; local adaptation 2026-12-03).

- Read ENGINEERING-GOVERNANCE.md, DESIGN.md and relevant project contracts before applying this skill. These and explicit human decisions take precedence.
- Phase 0 is a reversible reasoning or isolated-branch experiment, not permission to delete protected assets, approved design, author originals, release safeguards or requirements. Propose changes to approved constraints for human authorization.
- Invoke for foundational architecture, visual grammar, repeated failures, redundant process and high-cost decisions. Skip for explicit implementation requests and routine fixes. Do not turn analysis into a separate approval gate.
- Record evidence, distinguish assumptions from facts, define measurable acceptance before implementation; continue directly to authorized implementation and actual validation under repository governance.
- Use Doré for creative exploration and Impeccable for visual critique when relevant; neither replaces implementation or acceptance.
- For release work verify actual deployed content and preserve unrelated surfaces. For publication preserve source originals and provenance. For visual design trace additions to reading, navigation, composition or artistic intent.
- The six-section output is an internal decision record when useful, not a mandatory user-facing report. Completion follows the repository Definition of Done.

## When to Use This Skill

- An architecture, practice, or "best practice" looks reasonable but nobody has asked why
- The current solution keeps feeling wrong and swapping approaches does not help
- Foundational decisions with long-term impact (pricing structure, service packages, system boundaries, architecture)
- Suspicion that a step or requirement should not exist at all

Not for everyday small decisions or work that already has a clear spec. The decomposition costs time; reserve it for choices that are expensive to get wrong.

## Core Process

### Phase 0: Question the Requirement Itself (Delete First)

**Always start here.** Before analyzing how to solve it, ask whether the requirement, step, or feature should exist at all. Delete what can be deleted; don't optimize what shouldn't exist; add back only what breaks when removed.

Elon Musk's mantra: "All requirements are dumb to some degree." The stupidest thing is to optimize something that shouldn't exist.

1. Try to delete the requirement entirely. Can the system work without this step?
2. If it can be deleted, delete it. Don't optimize what should be removed.
3. If deletion fails, add it back, and only then analyze.
4. Challenge who owns the requirement. Requirements from smart people are the most dangerous because you're least likely to question them. Ask: can the person who imposed it waive it?

Red flags: "We've always had this step", "Legal/compliance requires it" (verify, often outdated), "Users expect it" (asked them recently?), "It's in the spec" (who wrote it, and why?).

### Phase 1: Identify the Problem's Essence

Strip away implementation details. What exactly needs to be solved? Is this the cause or a symptom? What would be different once it is solved? If this system didn't exist, what would the user actually need?

### Phase 2: Challenge All Assumptions

List the explicit assumptions, then surface the implicit ones (conventions everyone follows without saying). For each: is this a real constraint, or just how it's always been done?

| Category | Question to Ask |
|----------|----------------|
| Technical | "Must we use this technology/pattern?" |
| Business | "Is this requirement actually fixed?" |
| Resource | "Are these constraints real or perceived?" |
| Historical | "Why was this decision made originally? Does that condition still hold?" |

Red flags: "We've always done it this way", "Industry standard says...", "Everyone uses X", "That's too simple to work".

### Phase 3: Establish Ground Truths

Keep only what cannot be decomposed further and whose violation guarantees failure. In business and product decisions the ground truths are usually one of four kinds:

- **Contracts and commitments**: what was signed, what was promised to whom
- **Cash flow**: what was actually received, when, and who deducted what
- **The user's or client's own words**: what they said they want or don't want (transcripts, emails), not our paraphrase
- **Time and people**: real available hours, dates, who can actually be there

Test each: can it be decomposed further? Is it provable, or merely believed? Would violating it definitely cause failure?

### Phase 4: Reason Upward

Write the minimal solution first: the simplest thing that satisfies the ground truths and nothing more. Then add layers one at a time; each addition must justify itself.

```
Ground Truth → Minimal Solution → Justified Additions → Final Design
     ↑              ↑                    ↑
  (proven)     (sufficient)        (each defended)
```

### Phase 5: Validate the Reasoning

Can every design decision be traced to a ground truth? Where does the reasoning still rest on an assumption? What would break this solution?

## Output Format

Keep all six sections (0–5). One exception: when section 0 concludes the thing should be deleted, sections 1–4 have nothing left to analyze, so write section 0 and section 5 only. Write in the user's language and in plain sentences, not field labels. Use a table for assumptions only when there are more than three.

```markdown
## First Principles Analysis: <topic>

### 0. Should it exist?
What you tried removing, what happened, and whether it stays or goes. One to three sentences.

### 1. The real problem
One sentence on the core problem, one on what changes once it is solved.

### 2. Assumptions challenged
For each: what it is, why it is suspect, kept or dropped.

### 3. Ground truths
Three to five, each labeled with its kind (contract / cash flow / stated words / time and people / physics or technical limit).

### 4. Solution reasoned upward
What the minimal solution looks like; which layers were added and why each one is necessary.

### 5. Conclusion
What to do, the most important finding of this decomposition, and the cost we accept for it. One or two sentences each.
```

## Common Patterns

- **The Complexity Trap**: the solution is more complex than the problem. Remove one component; does the core still work? If yes, that component wasn't essential. Repeat until removal breaks it.
- **The Analogy Trap**: "Company X does it this way." What problem were they actually solving? Are our constraints the same in every relevant dimension?
- **The Legacy Trap**: maintaining compatibility with decisions that no longer serve us. Why was it decided? Do those conditions still exist? What is the true cost of change versus the cost of keeping it?

## Additional Resources

- `references/elon-musk-examples.md`: real-world examples from SpaceX and Tesla
- `references/software-examples.md`: software engineering applications
- `examples/architecture-review.md`: a full first-principles analysis of a microservices decision
