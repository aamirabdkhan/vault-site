import { test } from "node:test"
import assert from "node:assert/strict"
import { transformFlashcards } from "../scripts/lib/flashcard.mjs"

const SAMPLE_FLASHCARDS = `# CEH v13 — Module 01 Flashcards

Core & Skim flashcards for rapid spaced-repetition practice.

---

**1. [CORE] In the Lockheed Martin Cyber Kill Chain, which stage involves coupling an exploit with a backdoor into a deliverable payload?**
- Weaponization

---

**2. [SKIM] What is the role of a 'Blue Hat Hacker'?**
- An external security tester brought in to find vulnerabilities before a system or software is launched.
`

test("returns null for non-flashcard note", () => {
  assert.equal(transformFlashcards("# Plain Note\n\nNo flashcards here."), null)
})

test("transforms flashcards into interactive deck widget HTML", () => {
  const out = transformFlashcards(SAMPLE_FLASHCARDS)
  assert.notEqual(out, null)
  assert.match(out, /class="flashcard-wrapper"/)
  assert.match(out, /All \(2\)/)
  assert.match(out, /CORE \(1\)/)
  assert.match(out, /SKIM \(1\)/)
  assert.match(out, /Weaponization/)
  assert.match(out, /Blue Hat Hacker/)
})

test("preserves title header above deck", () => {
  const out = transformFlashcards(SAMPLE_FLASHCARDS)
  assert.match(out, /CEH v13 — Module 01 Flashcards/)
})
