# Flashcards

A lightweight flashcard app built with plain HTML, CSS, and JavaScript. No build step or external dependencies are required.

## Run the app

Open `index.html` in a modern web browser.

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
