// Turn a CORE/SKIM flashcard note into an interactive Spaced-Repetition Deck widget.
// Returns transformed markdown with a raw-HTML flashcard deck block, or null if not a flashcard note.

const FLASHCARD_RE = /\*\*(\d+)\.\s*\[(CORE|SKIM)\]\s*(.*?)\*\*\s*\n\s*-\s*(.*)/g

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export function transformFlashcards(md) {
  const matches = [...md.matchAll(FLASHCARD_RE)]
  if (!matches.length) return null

  const cards = matches.map((m) => {
    const cardId = Number(m[1])
    const tier = m[2]
    const question = m[3].trim()
    const answer = m[4].trim()

    let topic = "general"
    const qLower = question.lowerCase ? question.lowerCase() : question.toLowerCase()
    if (qLower.includes("kill chain") || qLower.includes("ioc") || qLower.includes("apt") || qLower.includes("attack")) {
      topic = "threat-intel"
    } else if (qLower.includes("pci") || qLower.includes("hipaa") || qLower.includes("sox") || qLower.includes("gdpr") || qLower.includes("iso") || qLower.includes("fisma") || qLower.includes("dmca")) {
      topic = "compliance"
    } else if (qLower.includes("diamond") || qLower.includes("mitre") || qLower.includes("intelligence driven")) {
      topic = "models"
    } else if (qLower.includes("risk") || qLower.includes("cia") || qLower.includes("triangle")) {
      topic = "risk"
    } else if (qLower.includes("hacker") || qLower.includes("hacking") || qLower.includes("reconnaissance") || qLower.includes("scanning")) {
      topic = "ethical-hacking"
    }

    return {
      id: cardId,
      tier,
      topic,
      question,
      answer,
    }
  })

  const firstCardIdx = md.search(/\*\*\d+\.\s*\[(CORE|SKIM)\]/)
  const header = firstCardIdx > 0 ? md.slice(0, firstCardIdx).trimEnd() : ""

  const jsonDeck = esc(JSON.stringify(cards))
  const coreCount = cards.filter((c) => c.tier === "CORE").length
  const skimCount = cards.filter((c) => c.tier === "SKIM").length

  const html = `
<div class="flashcard-wrapper" data-deck="${jsonDeck}">
  <div class="deck-top-bar">
    <div class="filter-tabs">
      <button class="tab-btn active" data-filter="ALL" type="button">All (${cards.length})</button>
      <button class="tab-btn" data-filter="CORE" type="button">CORE (${coreCount})</button>
      <button class="tab-btn" data-filter="SKIM" type="button">SKIM (${skimCount})</button>
    </div>
    <div class="counter-badge">
      <span class="fc-curr">1</span> / <span class="fc-total">${cards.length}</span>
    </div>
  </div>

  <div class="card-stage">
    <div class="card-box">
      <div class="card-face card-front">
        <div class="card-meta">
          <span class="tier-pill fc-tier">CORE</span>
          <span class="topic-name fc-topic">threat-intel</span>
        </div>
        <div class="card-center">
          <div class="question-prompt fc-q">Loading flashcards...</div>
        </div>
        <div class="card-foot">
          <div class="fc-foot-topic">Topic</div>
          <div class="hint-txt">Press <span class="kbd-chip">Space</span> to Reveal &rarr;</div>
        </div>
      </div>

      <div class="card-face card-back">
        <div class="card-meta">
          <span class="tier-pill fc-back-tier">CORE</span>
          <span style="color:var(--accent-green, #4ade80);">Verified Answer</span>
        </div>
        <div class="card-center">
          <div class="answer-prompt fc-a">Loading answer...</div>
        </div>
        <div class="card-foot">
          <div>Interval: +1 Day</div>
          <div class="hint-txt">Rate memory below (C, V, B, N)</div>
        </div>
      </div>
    </div>
  </div>

  <div class="controls-panel">
    <button class="reveal-btn fc-btn-reveal" type="button">
      <span>Show Answer</span> <span class="kbd-chip">Space</span>
    </button>
    <div class="minimal-rating-bar fc-rating-bar">
      <button class="rate-btn r-again" data-rate="1" type="button">
        <span>Again <span class="kbd-chip">C</span></span>
        <span class="time">&lt; 1m</span>
      </button>
      <button class="rate-btn r-hard" data-rate="2" type="button">
        <span>Hard <span class="kbd-chip">V</span></span>
        <span class="time">12h</span>
      </button>
      <button class="rate-btn r-good" data-rate="3" type="button">
        <span>Good <span class="kbd-chip">B</span></span>
        <span class="time">1d</span>
      </button>
      <button class="rate-btn r-easy" data-rate="4" type="button">
        <span>Easy <span class="kbd-chip">N</span></span>
        <span class="time">4d</span>
      </button>
    </div>
  </div>
</div>
`

  return `${header}\n\n${html}\n`
}
