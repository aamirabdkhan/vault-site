import { QuartzComponent, QuartzComponentConstructor } from "./types"
import flashcardScript from "./scripts/flashcard.inline"
import style from "./styles/flashcard.scss"

// Renders nothing; carries the Flashcard Engine styles + interactive behavior.
export default (() => {
  const Flashcard: QuartzComponent = () => null
  Flashcard.css = style
  Flashcard.afterDOMLoaded = flashcardScript
  return Flashcard
}) satisfies QuartzComponentConstructor
