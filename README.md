# Flashcards

A lightweight flashcard app built with plain HTML, CSS, and JavaScript. No build step or external dependencies are required.

## Run locally

The GitHub file view displays source code; it does not run the app. To run it locally, open a terminal in the project folder and start a small web server:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser. Stop the server with **Ctrl+C** in the terminal.

## Run on GitHub Pages

To host the app from GitHub, open the repository's **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, then save. Once deployment finishes, open the Pages URL shown in Settings.

## Features

- Create, edit, delete, and select decks.
- Create, edit, delete, and flip cards with question and answer sides.
- Search the selected deck by keyword across questions and answers.
- Study all cards or the current search results; navigate, flip, shuffle, or exit study mode.
- Use keyboard shortcuts in study mode:
  - **Left/Right Arrow**: previous/next card
  - **Space/Enter**: flip the card
  - **Escape**: exit study mode
- Persist decks, cards, and the last active deck in browser LocalStorage.
- Responsive layout, light/dark color schemes, and keyboard-accessible controls.

## Data storage

App data is stored in browser LocalStorage under `flashcards-app-state-v1`. Storage is local to the browser and origin used to open the app; clearing that browser storage removes saved decks and cards.

## AI development reflection

### Where AI saved time

AI helped scaffold the page structure and generate repetitive deck/card UI wiring. That left more time to test how the features worked together in the browser.

### An AI bug I found and fixed

An AI-generated change initially placed `createDeckId()` inside `renderSelectedDeck()`. The deck-creation handler could not access it, so creating a deck failed. Browser testing exposed the error; I moved the helper to the correct scope and verified deck creation again.

### A refactor for clarity

I kept card filtering in one helper so the card list and study mode use the same search behavior:

```js
function getVisibleCards(deckId) {
  const query = cardSearchInput.value.trim().toLocaleLowerCase();
  return cards.filter(
    (card) =>
      card.deckId === deckId &&
      `${card.question}\n${card.answer}`.toLocaleLowerCase().includes(query)
  );
}
```

### Accessibility improvement

I added a keyboard-accessible “Skip to flashcards” link that moves focus past the header and deck navigation to the main content.

### Prompt changes that improved output

Specific acceptance criteria improved the results: naming the required operations, keyboard shortcuts, focus behavior, persistence fields, and search scope produced more complete implementations than broad feature requests. Testing in the browser then helped identify integration issues.
