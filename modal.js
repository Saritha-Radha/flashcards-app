const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

document.querySelectorAll("dialog[data-modal]").forEach((dialog) => {
  let opener = null;
  const closeButtons = dialog.querySelectorAll("[data-modal-close]");

  const getFocusableElements = () =>
    Array.from(dialog.querySelectorAll(focusableSelector)).filter(
      (element) =>
        !element.closest('[hidden], [aria-hidden="true"]') &&
        !element.matches(":disabled") &&
        element.tabIndex >= 0 &&
        element.getClientRects().length > 0 &&
        window.getComputedStyle(element).visibility !== "hidden"
    );

  const closeDialog = () => {
    if (dialog.open) {
      dialog.close();
    }
  };

  document.addEventListener("click", (event) => {
    const button =
      event.target instanceof Element
        ? event.target.closest("[data-modal-open]")
        : null;
    if (button?.getAttribute("data-modal-open") === dialog.id) {
      opener = button;
      dialog.showModal();
      const [firstFocusable] = getFocusableElements();
      (firstFocusable ?? dialog).focus();
    }
  });

  closeButtons.forEach((button) => {
    button.addEventListener("click", closeDialog);
  });

  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDialog();
  });

  dialog.addEventListener("close", () => {
    if (opener?.isConnected) {
      opener.focus();
    } else {
      const fallbackOpener = Array.from(
        document.querySelectorAll("[data-modal-open]")
      ).find((element) => element.getAttribute("data-modal-open") === dialog.id);
      fallbackOpener?.focus();
    }
    opener = null;
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog();
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const focusableElements = getFocusableElements();
    if (focusableElements.length === 0) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];
    const activeElement = document.activeElement;

    if (
      event.shiftKey &&
      (activeElement === firstFocusable ||
        activeElement === dialog ||
        !dialog.contains(activeElement))
    ) {
      event.preventDefault();
      lastFocusable.focus();
    } else if (
      !event.shiftKey &&
      (activeElement === lastFocusable || !dialog.contains(activeElement))
    ) {
      event.preventDefault();
      firstFocusable.focus();
    }
  });
});
