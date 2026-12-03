const store = window.flashcardStore;
const decks = store.state.decks;
let nextDeckId = 2;
let selectedDeckId = store.state.lastActiveDeckId;
let editingDeckId = null;
let focusDeckIdOnClose = null;

const deckList = document.querySelector("#deck-list");
const deckNav = document.querySelector("#deck-nav");
const deckEmptyState = document.querySelector("#deck-empty-state");
const addDeckButton = document.querySelector("#add-deck-button");
const deckDialog = document.querySelector("#deck-modal");
const deckForm = document.querySelector("#deck-form");
const deckNameInput = document.querySelector("#deck-name");
const deckModalTitle = document.querySelector("#deck-modal-title");
const saveDeckButton = document.querySelector("#save-deck-button");
const deckFormError = document.querySelector("#deck-form-error");
const selectedDeckHeading = document.querySelector("#selected-deck-heading");
const deckStatus = document.querySelector("#deck-status");

function renderDecks() {
  deckList.replaceChildren();
  const isEmpty = decks.length === 0;
  deckNav.hidden = isEmpty;
  deckEmptyState.hidden = !isEmpty;

  if (isEmpty) {
    return;
  }

  decks.forEach((deck) => {
    const item = document.createElement("li");
    item.className = "deck-item";

    const selectButton = document.createElement("button");
    selectButton.type = "button";
    selectButton.className = "deck-select";
    selectButton.dataset.action = "select";
    selectButton.dataset.deckId = deck.id;
    selectButton.setAttribute("aria-pressed", String(deck.id === selectedDeckId));
    selectButton.textContent = deck.name;

    const actions = document.createElement("div");
    actions.className = "deck-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.dataset.action = "edit";
    editButton.dataset.deckId = deck.id;
    editButton.dataset.modalOpen = deckDialog.id;
    editButton.setAttribute("aria-label", `Edit ${deck.name}`);
    editButton.textContent = "Edit";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.deckId = deck.id;
    deleteButton.setAttribute("aria-label", `Delete ${deck.name}`);
    deleteButton.textContent = "Delete";

    actions.append(editButton, deleteButton);
    item.append(selectButton, actions);
    deckList.append(item);
  });
}

function createDeckId() {
  let id;
  do {
    id = `deck-${nextDeckId++}`;
  } while (decks.some((deck) => deck.id === id));
  return id;
}

function renderSelectedDeck() {
  const selectedDeck = decks.find((deck) => deck.id === selectedDeckId);
  if (!selectedDeck) {
    selectedDeckHeading.textContent = "Cards";
    deckStatus.textContent = "Create a deck to get started.";
    document.dispatchEvent(
      new CustomEvent("deckselectionchange", { detail: { deckId: null } })
    );
    return;
  }

  selectedDeckHeading.textContent = `${selectedDeck.name} cards`;
  deckStatus.textContent = `No cards in "${selectedDeck.name}" yet.`;
  document.dispatchEvent(
    new CustomEvent("deckselectionchange", { detail: { deckId: selectedDeck.id } })
  );
}

function resetDeckForm() {
  editingDeckId = null;
  deckForm.reset();
  deckNameInput.setCustomValidity("");
  deckFormError.hidden = true;
  deckFormError.textContent = "";
  deckModalTitle.textContent = "Create deck";
  saveDeckButton.textContent = "Create deck";
}

function prepareDeckForm(deck) {
  resetDeckForm();
  if (!deck) {
    return;
  }

  editingDeckId = deck.id;
  deckNameInput.value = deck.name;
  deckModalTitle.textContent = "Edit deck";
  saveDeckButton.textContent = "Save changes";
}

function updateSelectedDeck(deckId) {
  selectedDeckId = deckId;
  store.state.lastActiveDeckId = deckId;
  deckList.querySelectorAll('[data-action="select"]').forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.deckId === deckId));
  });
  renderSelectedDeck();
  store.save();
}

deckList.addEventListener("click", (event) => {
  const button =
    event.target instanceof Element
      ? event.target.closest("button[data-action]")
      : null;
  if (!button || !deckList.contains(button)) {
    return;
  }

  const deck = decks.find((item) => item.id === button.dataset.deckId);
  if (!deck) {
    return;
  }

  if (button.dataset.action === "select") {
    updateSelectedDeck(deck.id);
    return;
  }

  if (button.dataset.action === "edit") {
    prepareDeckForm(deck);
    return;
  }

  if (button.dataset.action === "delete") {
    const deletedIndex = decks.findIndex((item) => item.id === deck.id);
    decks.splice(deletedIndex, 1);
    document.dispatchEvent(
      new CustomEvent("deckdeleted", { detail: { deckId: deck.id } })
    );
    if (selectedDeckId === deck.id) {
      selectedDeckId = decks[Math.min(deletedIndex, decks.length - 1)]?.id ?? null;
    }
    store.state.lastActiveDeckId = selectedDeckId;
    renderDecks();
    renderSelectedDeck();
    store.save();

    const focusTarget = Array.from(
      deckList.querySelectorAll('[data-action="select"]')
    ).find((item) => item.dataset.deckId === selectedDeckId);
    (focusTarget ?? addDeckButton).focus();
  }
});

addDeckButton.addEventListener("click", () => prepareDeckForm(null));

deckNameInput.addEventListener("input", () => {
  deckNameInput.setCustomValidity("");
  deckFormError.hidden = true;
  deckFormError.textContent = "";
});

deckForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = deckNameInput.value.trim();
  if (!name) {
    deckNameInput.setCustomValidity("Enter a deck name.");
    deckNameInput.reportValidity();
    return;
  }

  deckNameInput.setCustomValidity("");
  if (editingDeckId) {
    const deck = decks.find((item) => item.id === editingDeckId);
    if (!deck) {
      deckFormError.textContent = "This deck is no longer available.";
      deckFormError.hidden = false;
      return;
    }
    deck.name = name;
    focusDeckIdOnClose = deck.id;
  } else {
    const deck = { id: createDeckId(), name };
    decks.push(deck);
    selectedDeckId = deck.id;
    store.state.lastActiveDeckId = deck.id;
  }

  renderDecks();
  renderSelectedDeck();
  store.save();
  deckDialog.close();
});

deckDialog.addEventListener("close", () => {
  if (focusDeckIdOnClose) {
    const editButton = Array.from(
      deckList.querySelectorAll('[data-action="edit"]')
    ).find((button) => button.dataset.deckId === focusDeckIdOnClose);
    editButton?.focus();
    focusDeckIdOnClose = null;
  }
  resetDeckForm();
});

renderDecks();
renderSelectedDeck();
