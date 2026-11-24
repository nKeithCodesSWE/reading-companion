import { getSavedBooks, setSavedBooks } from "../bookStorage.js";
import { getBookCover } from "../bookApi.js";

const readingStatuses = ["To Be Read", "Reading", "Completed"];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createBookCard(book) {
  const currentStatus = book.status || "To Be Read";
  const statusOptions = readingStatuses
    .map(
      (status) =>
        `<option value="${status}"${status === currentStatus ? " selected" : ""}>${status}</option>`,
    )
    .join("");

  return `
    <article class="library-book-card" data-book-id="${escapeHtml(book.id)}">
      <a class="book-detail-link" href="#" data-book-id="${escapeHtml(book.id)}">
        <img class="book-cover-image" src="${escapeHtml(getBookCover(book))}" alt="Cover of ${escapeHtml(book.title)}" />
        <h3>${escapeHtml(book.title)}</h3>
        <p class="library-book-author">${escapeHtml(book.author)}</p>
      </a>
      <label class="library-status-label">
        Reading status
        <select class="library-status-select" data-book-id="${escapeHtml(book.id)}">
          ${statusOptions}
        </select>
      </label>
      <button
        class="remove-library-book"
        type="button"
        data-book-id="${escapeHtml(book.id)}"
      >Remove</button>
    </article>
  `;
}

function createLibraryContent() {
  const savedBooks = getSavedBooks();
  const addBookButton = `
    <button class="library-add-book" id="libraryAddBook" type="button">
      Add a book
    </button>
  `;

  if (savedBooks.length === 0) {
    return `
      <div class="library-heading">
        <div>
          <p class="discover-meta">YOUR LIBRARY</p>
          <h1>Everything you've kept</h1>
        </div>
        ${addBookButton}
      </div>
      <div class="library-empty-state">
        <h2>Your library is empty</h2>
        <p>Save a book from Discover and it will appear here.</p>
      </div>
    `;
  }

  const categories = readingStatuses
    .map((status) => {
      const booksInCategory = savedBooks.filter(
        (book) => (book.status || "To Be Read") === status,
      );

      return `
        <section class="library-category">
          <h2>${status} <span>${booksInCategory.length}</span></h2>
          ${
            booksInCategory.length > 0
              ? `<div class="library-book-grid">${booksInCategory.map(createBookCard).join("")}</div>`
              : `<p class="library-category-empty">No books here yet.</p>`
          }
        </section>
      `;
    })
    .join("");

  return `
    <div class="library-heading">
      <div>
        <p class="discover-meta">YOUR LIBRARY</p>
        <h1>Everything you've kept</h1>
      </div>
      ${addBookButton}
    </div>
    ${categories}
  `;
}

export function Library() {
  return `<div class="library-screen">${createLibraryContent()}</div>`;
}

export function initializeLibrary() {
  const libraryScreen = document.querySelector(".library-screen");

  libraryScreen.addEventListener("change", (event) => {
    const statusSelect = event.target.closest(".library-status-select");
    if (!statusSelect) {
      return;
    }

    const bookId = statusSelect.dataset.bookId;
    const savedBooks = getSavedBooks().map((book) =>
      String(book.id) === bookId
        ? { ...book, status: statusSelect.value }
        : book,
    );

    // Keep the new reading status in the shared localStorage collection.
    setSavedBooks(savedBooks);
    libraryScreen.innerHTML = createLibraryContent();
  });

  libraryScreen.addEventListener("click", (event) => {
    const detailLink = event.target.closest(".book-detail-link");
    if (detailLink) {
      event.preventDefault();
      document.dispatchEvent(
        new CustomEvent("open-book-detail", {
          detail: { bookId: detailLink.dataset.bookId },
        }),
      );
      return;
    }

    const removeButton = event.target.closest(".remove-library-book");
    if (removeButton) {
      const bookId = removeButton.dataset.bookId;
      const savedBooks = getSavedBooks().filter(
        (book) => String(book.id) !== bookId,
      );
      setSavedBooks(savedBooks);
      libraryScreen.innerHTML = createLibraryContent();
      return;
    }

    if (event.target.closest("#libraryAddBook")) {
      document.getElementById("discover-screen").click();
    }
  });
}
