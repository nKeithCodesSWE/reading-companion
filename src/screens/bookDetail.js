import { getSavedBooks, setSavedBooks } from "../bookStorage.js";
import {
  getBookReflections,
  saveBookReflection,
} from "../reflectionStorage.js";
import { sampleBooks } from "./discover.js";

const readingStatuses = ["To Be Read", "Reading", "Completed"];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createReflectionCards(reflections) {
  return reflections
    .map(
      (reflection) => `
        <article class="reflection-card">
          <div class="reflection-card-heading">
            <div>
              <p class="reflection-date">${new Date(reflection.updatedAt).toLocaleDateString()}</p>
              <h3>${escapeHtml(reflection.title || "Reflection")}</h3>
            </div>
            <button
              class="edit-reflection-button"
              type="button"
              data-reflection-id="${reflection.id}"
            >Edit</button>
          </div>
          <p class="reflection-card-content">${escapeHtml(reflection.content)}</p>
        </article>
      `,
    )
    .join("");
}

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
  const reflections = getBookReflections(book.id);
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

        <section class="book-detail-journal">
          <div class="reflection-section-heading">
            <div>
              <p class="discover-meta">JOURNAL</p>
              <h2>Your reflections</h2>
              <p class="reflection-count">${reflections.length} entries so far</p>
            </div>
            <button class="add-reflection-button" type="button">Add reflection</button>
          </div>
          <p class="reflection-message" aria-live="polite"></p>
          <div class="book-reflections">
            ${
              reflections.length > 0
                ? createReflectionCards(reflections)
                : `<p class="reflection-empty-state">No reflections yet. Add a note about this book.</p>`
            }
          </div>
        </section>
      </div>

      <div class="reflection-dialog hidden">
        <section
          class="reflection-dialog-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reflectionDialogTitle"
        >
          <header class="reflection-dialog-header">
            <div>
              <p class="discover-meta">NEW REFLECTION</p>
              <h2 id="reflectionDialogTitle">${book.title}</h2>
            </div>
            <button class="close-reflection-dialog" type="button" aria-label="Close">×</button>
          </header>
          <form class="reflection-form">
            <input
              class="reflection-title-input"
              type="text"
              maxlength="80"
              placeholder="Give this a title (optional)"
              aria-label="Reflection title"
            />
            <textarea
              class="reflection-text-input"
              maxlength="3000"
              placeholder="What stayed with you? Write freely..."
              aria-label="Your reflection"
              required
            ></textarea>
            <footer class="reflection-dialog-footer">
              <span class="reflection-character-count">0 characters</span>
              <button class="cancel-reflection" type="button">Cancel</button>
              <button class="save-reflection-button" type="submit">Save Reflection</button>
            </footer>
          </form>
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
  const reflectionDialog = detailScreen.querySelector(".reflection-dialog");
  const reflectionForm = detailScreen.querySelector(".reflection-form");
  const reflectionTitle = detailScreen.querySelector(".reflection-title-input");
  const reflectionText = detailScreen.querySelector(".reflection-text-input");
  const reflectionList = detailScreen.querySelector(".book-reflections");
  const reflectionCount = detailScreen.querySelector(".reflection-count");
  const reflectionMessage = detailScreen.querySelector(".reflection-message");
  const characterCount = detailScreen.querySelector(
    ".reflection-character-count",
  );
  let editingReflectionId = null;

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

  function updateReflections() {
    const reflections = getBookReflections(book.id);
    reflectionCount.textContent = `${reflections.length} entries so far`;
    reflectionList.innerHTML =
      reflections.length > 0
        ? createReflectionCards(reflections)
        : `<p class="reflection-empty-state">No reflections yet. Add a note about this book.</p>`;
  }

  function closeReflectionDialog() {
    reflectionDialog.classList.add("hidden");
    reflectionForm.reset();
    editingReflectionId = null;
    characterCount.textContent = "0 characters";
    reflectionDialog.querySelector(".discover-meta").textContent =
      "NEW REFLECTION";
    reflectionForm.querySelector(".save-reflection-button").textContent =
      "Save Reflection";
  }

  function openReflectionDialog(reflection = null) {
    editingReflectionId = reflection ? reflection.id : null;
    reflectionTitle.value = reflection?.title || "";
    reflectionText.value = reflection?.content || "";
    characterCount.textContent = `${reflectionText.value.length} characters`;
    reflectionDialog.querySelector(".discover-meta").textContent = reflection
      ? "EDIT REFLECTION"
      : "NEW REFLECTION";
    reflectionForm.querySelector(".save-reflection-button").textContent =
      reflection ? "Update Reflection" : "Save Reflection";
    reflectionDialog.classList.remove("hidden");
    reflectionText.focus();
  }

  detailScreen
    .querySelector(".add-reflection-button")
    .addEventListener("click", () => openReflectionDialog());

  reflectionList.addEventListener("click", (event) => {
    const editButton = event.target.closest(".edit-reflection-button");
    if (!editButton) {
      return;
    }

    const reflection = getBookReflections(book.id).find(
      (item) => item.id === Number(editButton.dataset.reflectionId),
    );
    if (reflection) {
      openReflectionDialog(reflection);
    }
  });

  reflectionDialog
    .querySelector(".close-reflection-dialog")
    .addEventListener("click", closeReflectionDialog);
  reflectionDialog
    .querySelector(".cancel-reflection")
    .addEventListener("click", closeReflectionDialog);

  reflectionDialog.addEventListener("click", (event) => {
    if (event.target === reflectionDialog) {
      closeReflectionDialog();
    }
  });

  reflectionText.addEventListener("input", () => {
    characterCount.textContent = `${reflectionText.value.length} characters`;
  });

  reflectionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const content = reflectionText.value.trim();

    if (!content) {
      reflectionMessage.textContent = "Write a reflection before saving.";
      reflectionText.focus();
      return;
    }

    const existingReflection = getBookReflections(book.id).find(
      (item) => item.id === editingReflectionId,
    );
    const now = new Date().toISOString();

    saveBookReflection({
      id: editingReflectionId || Date.now(),
      bookId: book.id,
      title: reflectionTitle.value.trim(),
      content,
      createdAt: existingReflection?.createdAt || now,
      updatedAt: now,
    });

    updateReflections();
    reflectionMessage.textContent = "Reflection saved.";
    closeReflectionDialog();
  });
}
