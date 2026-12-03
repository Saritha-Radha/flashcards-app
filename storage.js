(() => {
  const storageKey = "flashcards-app-state-v1";
  const storageNotice = document.querySelector("#storage-notice");

  function showStorageError(action, error) {
    const detail = error instanceof Error ? error.message : String(error);
    storageNotice.textContent = `Could not ${action} saved flashcards: ${detail}`;
    storageNotice.hidden = false;
  }

  function createDefaultState() {
    return {
      version: 1,
      decks: [{ id: "deck-1", name: "Deck 1" }],
      cards: [],
      lastActiveDeckId: "deck-1",
    };
  }

  function parseStoredState(serialized) {
    const saved = JSON.parse(serialized);
    if (
      !saved ||
      typeof saved !== "object" ||
      saved.version !== 1 ||
      !Array.isArray(saved.decks) ||
      !Array.isArray(saved.cards) ||
      (saved.lastActiveDeckId !== null &&
        typeof saved.lastActiveDeckId !== "string")
    ) {
      throw new Error("Saved flashcard data has an unsupported format.");
    }

    const deckIds = new Set();
    const decks = saved.decks.map((deck) => {
      if (
        !deck ||
        typeof deck.id !== "string" ||
        !deck.id.trim() ||
        typeof deck.name !== "string" ||
        !deck.name.trim() ||
        deckIds.has(deck.id)
      ) {
        throw new Error("Saved deck data is invalid.");
      }
      deckIds.add(deck.id);
      return { id: deck.id, name: deck.name };
    });

    const cardIds = new Set();
    const cards = saved.cards.map((card) => {
      if (
        !card ||
        typeof card.id !== "string" ||
        !card.id.trim() ||
        cardIds.has(card.id) ||
        !deckIds.has(card.deckId) ||
        typeof card.question !== "string" ||
        !card.question.trim() ||
        typeof card.answer !== "string" ||
        !card.answer.trim()
      ) {
        throw new Error("Saved card data is invalid.");
      }
      cardIds.add(card.id);
      return {
        id: card.id,
        deckId: card.deckId,
        question: card.question,
        answer: card.answer,
      };
    });

    const lastActiveDeckId = deckIds.has(saved.lastActiveDeckId)
      ? saved.lastActiveDeckId
      : decks[0]?.id ?? null;

    return { version: 1, decks, cards, lastActiveDeckId };
  }

  let state;
  try {
    const serialized = localStorage.getItem(storageKey);
    state = serialized === null ? createDefaultState() : parseStoredState(serialized);
  } catch (error) {
    showStorageError("load", error);
    state = createDefaultState();
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      storageNotice.hidden = true;
      storageNotice.textContent = "";
      return true;
    } catch (error) {
      showStorageError("save", error);
      return false;
    }
  }

  window.flashcardStore = { state, save };
})();
