import { getSavedBooks, setSavedBooks } from "../bookStorage.js";
import { sampleBooks } from "./discover.js";

const readingStatuses = ["To Be Read", "Reading", "Completed"];

function createStatusOptions(currentStatus) {
  return readingStatuses
    .map(
      (status) =>
        `<option value="${status}"${status === currentStatus ? " selected" : ""}>${status}</option>`,
    )
    .join("");
}

export function BookDetail(bookId) {
  const book = sampleBooks.find((item) => item.id === Number(bookId));

  if (!book) {
    return `
      <div class="book-detail-screen">
        <button class="book-detail-back" type="button">← Back</button>
        <p class="book-detail-not-found">This book could not be found.</p>
      </div>
    `;
  }

  const savedBook = getSavedBooks().find((item) => item.id === book.id);
  const currentStatus = savedBook?.status || "To Be Read";
  const currentStatusText = savedBook ? currentStatus : "Not saved yet";

  return `
    <div class="book-detail-screen" data-book-id="${book.id}">
      <button class="book-detail-back" type="button">← Back</button>

      <div class="book-detail-layout">
        <section class="book-detail-summary">
          <img
            class="book-detail-cover"
            src="${book.cover}"
            alt="Cover of ${book.title}"
          />
          <p class="discover-meta">${book.genre}</p>
          <h1>${book.title}</h1>
          <p class="book-detail-author">by ${book.author}</p>
          <p class="book-detail-status">Status: ${currentStatusText}</p>
          <label class="book-detail-status-label">
            Change reading status
            <select class="book-detail-status-select">
              ${createStatusOptions(currentStatus)}
            </select>
          </label>
          <button class="book-detail-save" type="button">
            ${savedBook ? "Remove Book" : "Save Book"}
          </button>
          <p class="book-detail-message" aria-live="polite"></p>
        </section>

        <section class="book-detail-description">
          <p class="discover-meta">ABOUT THIS BOOK</p>
          <p>${book.description}</p>
        </section>
      </div>
    </div>
  `;
}

export function initializeBookDetail(bookId, onBack) {
  const book = sampleBooks.find((item) => item.id === Number(bookId));
  const detailScreen = document.querySelector(".book-detail-screen");
  const backButton = detailScreen.querySelector(".book-detail-back");

  backButton.addEventListener("click", onBack);

  if (!book) {
    return;
  }

  const statusLabel = detailScreen.querySelector(".book-detail-status");
  const statusSelect = detailScreen.querySelector(".book-detail-status-select");
  const saveButton = detailScreen.querySelector(".book-detail-save");
  const message = detailScreen.querySelector(".book-detail-message");

  function updateBookStatus(savedBook) {
    statusLabel.textContent = savedBook
      ? `Status: ${savedBook.status || "To Be Read"}`
      : "Status: Not saved yet";
    saveButton.textContent = savedBook ? "Remove Book" : "Save Book";
  }

  saveButton.addEventListener("click", () => {
    const savedBooks = getSavedBooks();
    const isSaved = savedBooks.some((item) => item.id === book.id);

    if (isSaved) {
      setSavedBooks(savedBooks.filter((item) => item.id !== book.id));
      statusSelect.value = "To Be Read";
      updateBookStatus(null);
      message.textContent = "Book removed from your library.";
      return;
    }

    const savedBook = { ...book, status: statusSelect.value };
    setSavedBooks([...savedBooks, savedBook]);
    updateBookStatus(savedBook);
    message.textContent = "Book saved to your library.";
  });

  statusSelect.addEventListener("change", () => {
    const savedBooks = getSavedBooks();
    const savedBook = {
      ...book,
      status: statusSelect.value,
    };
    const isSaved = savedBooks.some((item) => item.id === book.id);

    // Choosing a status for an unsaved book also adds it to the Library.
    const updatedBooks = isSaved
      ? savedBooks.map((item) => (item.id === book.id ? savedBook : item))
      : [...savedBooks, savedBook];

    setSavedBooks(updatedBooks);
    updateBookStatus(savedBook);
    message.textContent = `Reading status changed to ${statusSelect.value}.`;
  });
}
