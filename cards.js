const cardStore = window.flashcardStore;
const cards = cardStore.state.cards;
let nextCardId = 1;
let activeDeckId = null;
let editingCardId = null;
let focusCardIdOnClose = null;
let studySession = null;

const cardList = document.querySelector("#card-list");
const cardSearch = document.querySelector("#card-search");
const cardSearchInput = document.querySelector("#card-search-input");
const clearSearchButton = document.querySelector("#clear-search-button");
const cardEmptyState = document.querySelector("#card-empty-state");
const cardEmptyTitle = document.querySelector("#card-empty-title");
const cardEmptyInstructions = document.querySelector("#card-empty-instructions");
const addCardButton = document.querySelector("#add-card-button");
const studyModeButton = document.querySelector("#study-deck-button");
const cardsView = document.querySelector("#cards-view");
const studyMode = document.querySelector("#study-mode");
const studyCard = document.querySelector("#study-card");
const studyQuestion = document.querySelector("#study-question");
const studyAnswer = document.querySelector("#study-answer");
const studyFront = document.querySelector("#study-front");
const studyBack = document.querySelector("#study-back");
const studyProgress = document.querySelector("#study-progress");
const studyScope = document.querySelector("#study-scope");
const studyPreviousButton = document.querySelector("#study-previous-button");
const studyFlipButton = document.querySelector("#study-flip-button");
const studyShuffleButton = document.querySelector("#study-shuffle-button");
const studyNextButton = document.querySelector("#study-next-button");
const exitStudyButton = document.querySelector("#exit-study-button");
const cardDialog = document.querySelector("#card-modal");
const cardForm = document.querySelector("#card-form");
const questionInput = document.querySelector("#card-question");
const answerInput = document.querySelector("#card-answer");
const cardModalTitle = document.querySelector("#card-modal-title");
const saveCardButton = document.querySelector("#save-card-button");
const cardFormError = document.querySelector("#card-form-error");
const cardDeckStatus = document.querySelector("#deck-status");

function getVisibleCards(deckId) {
  const query = cardSearchInput.value.trim().toLocaleLowerCase();
  return cards.filter(
    (card) =>
      card.deckId === deckId &&
      `${card.question}\n${card.answer}`.toLocaleLowerCase().includes(query)
  );
}

function renderCards() {
  const deckCards = cards.filter((card) => card.deckId === activeDeckId);
  if (deckCards.length === 0) {
    cardSearchInput.value = "";
  }
  const visibleCards = getVisibleCards(activeDeckId);
  const query = cardSearchInput.value.trim();
  cardList.replaceChildren();
  cardList.hidden = visibleCards.length === 0;
  cardEmptyState.hidden = visibleCards.length > 0;
  cardSearch.hidden = deckCards.length === 0;
  clearSearchButton.hidden = query.length === 0;
  addCardButton.disabled = activeDeckId === null;
  studyModeButton.disabled = visibleCards.length === 0;
  studyModeButton.textContent = query ? "Study matching cards" : "Study deck";

  if (!activeDeckId) {
    cardDeckStatus.textContent = "No deck selected.";
    cardEmptyTitle.textContent = "No deck selected";
    cardEmptyInstructions.textContent = "Add a deck to organize your flashcards.";
    return;
  }

  if (deckCards.length === 0) {
    cardDeckStatus.textContent = "No cards in this deck yet.";
    cardEmptyTitle.textContent = "No flashcards yet";
    cardEmptyInstructions.textContent =
      "Add a card to create the first question and answer for this deck.";
    return;
  }

  if (visibleCards.length === 0) {
    cardDeckStatus.textContent = `No cards match "${query}".`;
    cardEmptyTitle.textContent = "No matching flashcards";
    cardEmptyInstructions.textContent =
      "Change your search or clear it to see all cards.";
    return;
  }

  cardDeckStatus.textContent = query
    ? `${visibleCards.length} of ${deckCards.length} cards match "${query}".`
    : `${deckCards.length} ${
        deckCards.length === 1 ? "card" : "cards"
      } in this deck.`;

  visibleCards.forEach((card) => {
    const item = document.createElement("div");
    item.className = "card-item";

    const scene = document.createElement("div");
    scene.className = "card-scene";

    const cardElement = document.createElement("article");
    cardElement.className = "card";
    cardElement.id = `card-${card.id}`;
    cardElement.dataset.cardId = card.id;

    const front = document.createElement("div");
    front.className = "card-face card-front";
    front.setAttribute("aria-hidden", "false");
    const frontHeading = document.createElement("h3");
    frontHeading.textContent = "Question";
    const question = document.createElement("p");
    question.textContent = card.question;
    front.append(frontHeading, question);

    const back = document.createElement("div");
    back.className = "card-face card-back";
    back.setAttribute("aria-hidden", "true");
    const backHeading = document.createElement("h3");
    backHeading.textContent = "Answer";
    const answer = document.createElement("p");
    answer.textContent = card.answer;
    back.append(backHeading, answer);

    cardElement.append(front, back);
    scene.append(cardElement);

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const flipButton = document.createElement("button");
    flipButton.type = "button";
    flipButton.dataset.cardAction = "flip";
    flipButton.dataset.cardId = card.id;
    flipButton.setAttribute("aria-controls", cardElement.id);
    flipButton.setAttribute("aria-pressed", "false");
    flipButton.textContent = "Show answer";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.dataset.cardAction = "edit";
    editButton.dataset.cardId = card.id;
    editButton.dataset.modalOpen = cardDialog.id;
    editButton.setAttribute("aria-label", `Edit card: ${card.question}`);
    editButton.textContent = "Edit";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.dataset.cardAction = "delete";
    deleteButton.dataset.cardId = card.id;
    deleteButton.setAttribute("aria-label", `Delete card: ${card.question}`);
    deleteButton.textContent = "Delete";

    actions.append(flipButton, editButton, deleteButton);
    item.append(scene, actions);
    cardList.append(item);
  });
}

function resetCardForm() {
  editingCardId = null;
  cardForm.reset();
  questionInput.setCustomValidity("");
  answerInput.setCustomValidity("");
  cardFormError.hidden = true;
  cardFormError.textContent = "";
  cardModalTitle.textContent = "Create card";
  saveCardButton.textContent = "Create card";
}

function prepareCardForm(card) {
  resetCardForm();
  if (!card) {
    return;
  }

  editingCardId = card.id;
  questionInput.value = card.question;
  answerInput.value = card.answer;
  cardModalTitle.textContent = "Edit card";
  saveCardButton.textContent = "Save changes";
}

function flipCard(cardElement, button) {
  const isFlipped = cardElement.classList.toggle("is-flipped");
  cardElement.querySelector(".card-front").setAttribute(
    "aria-hidden",
    String(isFlipped)
  );
  cardElement.querySelector(".card-back").setAttribute(
    "aria-hidden",
    String(!isFlipped)
  );
  button.setAttribute("aria-pressed", String(isFlipped));
  button.textContent = isFlipped ? "Show question" : "Show answer";
}

function renderStudyCard() {
  if (!studySession) {
    return;
  }

  const card = studySession.cards[studySession.index];
  studyQuestion.textContent = card.question;
  studyAnswer.textContent = card.answer;
  studyCard.classList.toggle("is-flipped", studySession.isFlipped);
  studyFront.setAttribute("aria-hidden", String(studySession.isFlipped));
  studyBack.setAttribute("aria-hidden", String(!studySession.isFlipped));
  studyFlipButton.setAttribute("aria-pressed", String(studySession.isFlipped));
  studyFlipButton.textContent = studySession.isFlipped
    ? "Show question"
    : "Show answer";
  studyProgress.textContent = `Card ${studySession.index + 1} of ${
    studySession.cards.length
  }`;
  studyScope.textContent = studySession.searchTerm
    ? `Matching "${studySession.searchTerm}" in this deck.`
    : "All cards in this deck.";
  studyPreviousButton.disabled = studySession.index === 0;
  studyNextButton.disabled = studySession.index === studySession.cards.length - 1;
  studyShuffleButton.disabled = studySession.cards.length < 2;
}

function shuffleStudyCards() {
  if (!studySession || studySession.cards.length < 2) {
    return;
  }

  for (let index = studySession.cards.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [studySession.cards[index], studySession.cards[swapIndex]] = [
      studySession.cards[swapIndex],
      studySession.cards[index],
    ];
  }
  studySession.index = 0;
  studySession.isFlipped = false;
  renderStudyCard();
}

function moveStudyIndex(offset) {
  if (!studySession) {
    return;
  }

  const nextIndex = studySession.index + offset;
  if (nextIndex < 0 || nextIndex >= studySession.cards.length) {
    return;
  }

  studySession.index = nextIndex;
  studySession.isFlipped = false;
  renderStudyCard();
}

function exitStudyMode(restoreFocus = true) {
  if (!studySession) {
    return;
  }

  document.removeEventListener("keydown", studySession.keydownHandler);
  studySession = null;
  studyMode.hidden = true;
  cardsView.hidden = false;
  if (restoreFocus) {
    studyModeButton.focus();
  }
}

function enterStudyMode(deckId) {
  const studyCards = getVisibleCards(deckId);
  if (studyCards.length === 0) {
    return false;
  }

  if (studySession) {
    exitStudyMode(false);
  }

  studySession = {
    deckId,
    cards: studyCards,
    searchTerm: cardSearchInput.value.trim(),
    index: 0,
    isFlipped: false,
    keydownHandler: null,
  };
  studySession.keydownHandler = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("dialog")) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      exitStudyMode();
      return;
    }

    if (target?.closest("input, textarea, select, [contenteditable='true']")) {
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      moveStudyIndex(event.key === "ArrowLeft" ? -1 : 1);
      return;
    }

    if (
      (event.code === "Space" || event.key === "Enter") &&
      !target?.closest("button, a")
    ) {
      event.preventDefault();
      studySession.isFlipped = !studySession.isFlipped;
      renderStudyCard();
    }
  };

  cardsView.hidden = true;
  studyMode.hidden = false;
  renderStudyCard();
  studyCard.focus();
  document.addEventListener("keydown", studySession.keydownHandler);
  return true;
}

studyModeButton.addEventListener("click", () => {
  enterStudyMode(activeDeckId);
});

studyPreviousButton.addEventListener("click", () => moveStudyIndex(-1));
studyNextButton.addEventListener("click", () => moveStudyIndex(1));
studyFlipButton.addEventListener("click", () => {
  if (studySession) {
    studySession.isFlipped = !studySession.isFlipped;
    renderStudyCard();
  }
});
studyShuffleButton.addEventListener("click", shuffleStudyCards);
exitStudyButton.addEventListener("click", () => exitStudyMode());

cardList.addEventListener("click", (event) => {
  const button =
    event.target instanceof Element
      ? event.target.closest("button[data-card-action]")
      : null;
  if (!button || !cardList.contains(button)) {
    return;
  }

  const card = cards.find(
    (item) =>
      item.id === button.dataset.cardId && item.deckId === activeDeckId
  );
  if (!card) {
    return;
  }

  if (button.dataset.cardAction === "flip") {
    flipCard(cardList.querySelector(`#card-${card.id}`), button);
    return;
  }

  if (button.dataset.cardAction === "edit") {
    prepareCardForm(card);
    return;
  }

  if (button.dataset.cardAction === "delete") {
    const deletedIndex = getVisibleCards(activeDeckId).findIndex(
      (item) => item.id === card.id
    );
    const cardIndex = cards.findIndex((item) => item.id === card.id);
    cards.splice(cardIndex, 1);
    cardStore.save();
    renderCards();

    const remainingCards = getVisibleCards(activeDeckId);
    const targetCard = remainingCards[
      Math.min(deletedIndex, remainingCards.length - 1)
    ];
    const focusTarget = targetCard
      ? Array.from(cardList.querySelectorAll('[data-card-action="flip"]')).find(
          (item) => item.dataset.cardId === targetCard.id
        )
      : cardSearchInput.value.trim()
        ? clearSearchButton
        : addCardButton;
    focusTarget.focus();
  }
});

addCardButton.addEventListener("click", () => prepareCardForm(null));

cardSearchInput.addEventListener("input", renderCards);

clearSearchButton.addEventListener("click", () => {
  cardSearchInput.value = "";
  renderCards();
  cardSearchInput.focus();
});

[questionInput, answerInput].forEach((input) => {
  input.addEventListener("input", () => {
    input.setCustomValidity("");
    cardFormError.hidden = true;
    cardFormError.textContent = "";
  });
});

cardForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const question = questionInput.value.trim();
  const answer = answerInput.value.trim();

  if (!question) {
    questionInput.setCustomValidity("Enter a question.");
    questionInput.reportValidity();
    return;
  }
  if (!answer) {
    answerInput.setCustomValidity("Enter an answer.");
    answerInput.reportValidity();
    return;
  }
  if (!activeDeckId) {
    cardFormError.textContent = "Create or select a deck before adding cards.";
    cardFormError.hidden = false;
    return;
  }

  questionInput.setCustomValidity("");
  answerInput.setCustomValidity("");
  if (editingCardId) {
    const card = cards.find(
      (item) => item.id === editingCardId && item.deckId === activeDeckId
    );
    if (!card) {
      cardFormError.textContent = "This card is no longer available.";
      cardFormError.hidden = false;
      return;
    }
    card.question = question;
    card.answer = answer;
    focusCardIdOnClose = card.id;
  } else {
    let id;
    do {
      id = `card-${nextCardId++}`;
    } while (cards.some((card) => card.id === id));
    cards.push({
      id,
      deckId: activeDeckId,
      question,
      answer,
    });
  }

  cardStore.save();
  renderCards();
  cardDialog.close();
});

cardDialog.addEventListener("close", () => {
  if (focusCardIdOnClose) {
    const editButton = Array.from(
      cardList.querySelectorAll('[data-card-action="edit"]')
    ).find((button) => button.dataset.cardId === focusCardIdOnClose);
    editButton?.focus();
    focusCardIdOnClose = null;
  }
  resetCardForm();
});

document.addEventListener("deckselectionchange", (event) => {
  if (studySession && event.detail.deckId !== studySession.deckId) {
    exitStudyMode(false);
  }
  if (event.detail.deckId !== activeDeckId) {
    cardSearchInput.value = "";
  }
  activeDeckId = event.detail.deckId;
  renderCards();
});

document.addEventListener("deckdeleted", (event) => {
  if (studySession?.deckId === event.detail.deckId) {
    exitStudyMode(false);
  }
  for (let index = cards.length - 1; index >= 0; index -= 1) {
    if (cards[index].deckId === event.detail.deckId) {
      cards.splice(index, 1);
    }
  }
  renderCards();
});

renderCards();
