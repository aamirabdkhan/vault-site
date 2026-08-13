interface Flashcard {
  id: number
  tier: "CORE" | "SKIM"
  topic: string
  question: string
  answer: string
}

function shuffleDeck<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function showFlashcardToast(msg: string) {
  let toast = document.getElementById("fc-toast")
  if (!toast) {
    toast = document.createElement("div")
    toast.id = "fc-toast"
    toast.className = "fc-toast"
    document.body.appendChild(toast)
  }
  toast.textContent = msg
  toast.classList.add("show")
  setTimeout(() => toast?.classList.remove("show"), 1800)
}

function initFlashcardWrapper(wrapper: HTMLElement) {
  const rawData = wrapper.dataset.deck
  if (!rawData) return

  let masterDeck: Flashcard[] = []
  try {
    masterDeck = JSON.parse(rawData)
  } catch (err) {
    console.error("Failed to parse flashcard deck JSON:", err)
    return
  }

  if (!masterDeck.length) return

  let currentFilter = "ALL"
  let filteredDeck = shuffleDeck(masterDeck)
  let currentIndex = 0
  let isFlipped = false

  const cardBox = wrapper.querySelector<HTMLElement>(".card-box")
  const frontQ = wrapper.querySelector<HTMLElement>(".fc-q")
  const frontTier = wrapper.querySelector<HTMLElement>(".fc-tier")
  const frontTopic = wrapper.querySelector<HTMLElement>(".fc-topic")
  const backA = wrapper.querySelector<HTMLElement>(".fc-a")
  const backTier = wrapper.querySelector<HTMLElement>(".fc-back-tier")
  const currIdxEl = wrapper.querySelector<HTMLElement>(".fc-curr")
  const totalCountEl = wrapper.querySelector<HTMLElement>(".fc-total")
  const btnReveal = wrapper.querySelector<HTMLElement>(".fc-btn-reveal")
  const ratingBar = wrapper.querySelector<HTMLElement>(".fc-rating-bar")

  function renderCurrentCard() {
    if (!filteredDeck.length) return
    const card = filteredDeck[currentIndex]

    if (frontQ) frontQ.textContent = card.question
    if (frontTier) {
      frontTier.textContent = card.tier
      frontTier.className = `tier-pill fc-tier ${card.tier.toLowerCase()}`
    }
    if (frontTopic) frontTopic.textContent = card.topic

    if (backA) backA.textContent = card.answer
    if (backTier) {
      backTier.textContent = card.tier
      backTier.className = `tier-pill fc-back-tier ${card.tier.toLowerCase()}`
    }

    if (currIdxEl) currIdxEl.textContent = (currentIndex + 1).toString()
    if (totalCountEl) totalCountEl.textContent = filteredDeck.length.toString()

    isFlipped = false
    cardBox?.classList.remove("is-flipped")
    if (btnReveal) btnReveal.style.display = "flex"
    ratingBar?.classList.remove("active")
  }

  function toggleFlip(e?: Event) {
    if (e) e.stopPropagation()
    if (document.activeElement && document.activeElement.tagName === "BUTTON") {
      ;(document.activeElement as HTMLElement).blur()
    }

    isFlipped = !isFlipped
    if (isFlipped) {
      cardBox?.classList.add("is-flipped")
      if (btnReveal) btnReveal.style.display = "none"
      ratingBar?.classList.add("active")
    } else {
      cardBox?.classList.remove("is-flipped")
      if (btnReveal) btnReveal.style.display = "flex"
      ratingBar?.classList.remove("active")
    }
  }

  function rate(rating: number, e?: Event) {
    if (e) e.stopPropagation()
    if (document.activeElement && document.activeElement.tagName === "BUTTON") {
      ;(document.activeElement as HTMLElement).blur()
    }
    const names = ["Again", "Hard", "Good", "Easy"]
    showFlashcardToast(`Graded: ${names[rating - 1]}`)

    currentIndex = (currentIndex + 1) % filteredDeck.length
    renderCurrentCard()
  }

  function applyFilter(filter: string, btnTarget: HTMLElement) {
    currentFilter = filter
    wrapper.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"))
    btnTarget.classList.add("active")

    const raw = filter === "ALL" ? masterDeck : masterDeck.filter((c) => c.tier === filter)
    filteredDeck = shuffleDeck(raw)
    currentIndex = 0
    renderCurrentCard()
  }

  // Click Listeners
  if (cardBox) {
    cardBox.addEventListener("click", toggleFlip)
    window.addCleanup?.(() => cardBox.removeEventListener("click", toggleFlip))
  }

  if (btnReveal) {
    btnReveal.addEventListener("click", toggleFlip)
    window.addCleanup?.(() => btnReveal.removeEventListener("click", toggleFlip))
  }

  wrapper.querySelectorAll<HTMLElement>(".tab-btn").forEach((btn) => {
    const handler = (e: Event) => {
      const target = e.currentTarget as HTMLElement
      const f = target.dataset.filter || "ALL"
      applyFilter(f, target)
    }
    btn.addEventListener("click", handler)
    window.addCleanup?.(() => btn.removeEventListener("click", handler))
  })

  wrapper.querySelectorAll<HTMLElement>(".rate-btn").forEach((btn) => {
    const handler = (e: Event) => {
      const target = e.currentTarget as HTMLElement
      const r = Number(target.dataset.rate || "3")
      rate(r, e)
    }
    btn.addEventListener("click", handler)
    window.addCleanup?.(() => btn.removeEventListener("click", handler))
  })

  // Keyboard Navigation Listener
  const onKeyDown = (e: KeyboardEvent) => {
    // Ignore key presses if user is typing in search or input fields
    const tag = document.activeElement?.tagName
    if (tag === "INPUT" || tag === "TEXTAREA") return

    if (document.activeElement && document.activeElement.tagName === "BUTTON") {
      ;(document.activeElement as HTMLElement).blur()
    }

    if (e.code === "Space") {
      e.preventDefault()
      toggleFlip()
    } else if (isFlipped) {
      const k = e.key.toLowerCase()
      if (k === "c" || k === "1") rate(1)
      if (k === "v" || k === "2") rate(2)
      if (k === "b" || k === "3") rate(3)
      if (k === "n" || k === "4") rate(4)
    }

    if (e.key.toLowerCase() === "r") {
      const raw = currentFilter === "ALL" ? masterDeck : masterDeck.filter((c) => c.tier === currentFilter)
      filteredDeck = shuffleDeck(raw)
      currentIndex = 0
      renderCurrentCard()
      showFlashcardToast("🔀 Deck randomized")
    }
  }

  document.addEventListener("keydown", onKeyDown)
  window.addCleanup?.(() => document.removeEventListener("keydown", onKeyDown))

  renderCurrentCard()
}

document.addEventListener("nav", () => {
  const wrappers = document.querySelectorAll<HTMLElement>(".flashcard-wrapper")
  for (const wrapper of wrappers) {
    initFlashcardWrapper(wrapper)
  }
})
