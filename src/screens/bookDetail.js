import { getSavedBooks } from "../bookStorage.js";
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
        </section>

        <section class="book-detail-description">
          <p class="discover-meta">ABOUT THIS BOOK</p>
          <p>${book.description}</p>
        </section>
      </div>
    </div>
  `;
}
