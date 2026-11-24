import { getSavedBooks, setSavedBooks } from "../bookStorage.js";
import {
  deleteBookReflection,
  getBookReflections,
  saveBookReflection,
} from "../reflectionStorage.js";
import {
  cleanBookDescription,
  getBookCover,
  getOpenLibraryDescription,
} from "../bookApi.js";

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
            <button
              class="delete-reflection-button"
              type="button"
              data-reflection-id="${reflection.id}"
            >Delete</button>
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

function findBook(bookOrId) {
  if (bookOrId && typeof bookOrId === "object") {
    return bookOrId;
  }

  const savedBook = getSavedBooks().find(
    (item) => String(item.id) === String(bookOrId),
  );
  return savedBook;
}

export function BookDetail(bookOrId) {
  const book = findBook(bookOrId);

  if (!book) {
    return `
      <div class="book-detail-screen">
        <button class="book-detail-back" type="button">← Back</button>
        <p class="book-detail-not-found">This book could not be found.</p>
      </div>
    `;
  }

  const savedBook = getSavedBooks().find(
    (item) => String(item.id) === String(book.id),
  );
  const reflections = getBookReflections(book.id);
  const currentStatus = savedBook?.status || "To Be Read";
  const pageCount = Number(savedBook?.pageCount || book.pageCount) || 0;
  const currentPage = Number(savedBook?.currentPage || book.currentPage) || 0;
  const currentStatusText = savedBook ? currentStatus : "Not saved yet";
  const description = cleanBookDescription(book.description);

  return `
    <div class="book-detail-screen" data-book-id="${escapeHtml(book.id)}">
      <button class="book-detail-back" type="button">← Back</button>

      <div class="book-detail-layout">
        <section class="book-detail-summary">
          <img
            class="book-detail-cover book-cover-image"
            src="${escapeHtml(getBookCover(book))}"
            alt="Cover of ${escapeHtml(book.title)}"
          />
          <p class="discover-meta">${escapeHtml(book.genre || "Book")}</p>
          <h1>${escapeHtml(book.title)}</h1>
          <p class="book-detail-author">by ${escapeHtml(book.author)}</p>
          <p class="book-detail-status">Status: ${escapeHtml(currentStatusText)}</p>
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
          <section class="book-reading-progress">
            <p class="discover-meta">READING PROGRESS</p>
            <div class="page-progress-fields">
              <label>
                Current page
                <input
                  class="current-page-input"
                  type="number"
                  min="0"
                  ${pageCount ? `max="${pageCount}"` : ""}
                  value="${Math.min(currentPage, pageCount || currentPage)}"
                />
              </label>
              <label>
                Total pages
                <input
                  class="page-count-input"
                  type="number"
                  min="1"
                  value="${pageCount || ""}"
                  placeholder="Enter total"
                />
              </label>
            </div>
            <input
              class="page-progress-slider"
              type="range"
              min="0"
              max="${pageCount}"
              value="${Math.min(currentPage, pageCount)}"
              aria-label="Current page"
              ${pageCount ? "" : "disabled"}
            />
            <progress
              class="book-progress-bar"
              max="${pageCount || 1}"
              value="${Math.min(currentPage, pageCount)}"
            ></progress>
            <p class="page-progress-message" aria-live="polite">
              ${pageCount ? `Page ${Math.min(currentPage, pageCount)} of ${pageCount}` : "Enter the total pages to set your reading progress."}
            </p>
          </section>
        </section>

        <div class="book-detail-content">
          <section class="book-detail-description${description ? "" : " hidden"}">
            <p class="discover-meta">ABOUT THIS BOOK</p>
            <p class="book-detail-description-text">${escapeHtml(description)}</p>
          </section>
          <p class="book-detail-api-message" aria-live="polite"></p>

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
              <h2 id="reflectionDialogTitle">${escapeHtml(book.title)}</h2>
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

export function initializeBookDetail(bookOrId, onBack, openReflection = false) {
  const book = findBook(bookOrId);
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
  const currentPageInput = detailScreen.querySelector(".current-page-input");
  const pageCountInput = detailScreen.querySelector(".page-count-input");
  const pageSlider = detailScreen.querySelector(".page-progress-slider");
  const progressBar = detailScreen.querySelector(".book-progress-bar");
  const progressMessage = detailScreen.querySelector(".page-progress-message");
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

  function updateProgress(saveProgress = false) {
    const enteredPageCount = Number(pageCountInput.value);
    const totalPages =
      Number.isFinite(enteredPageCount) && enteredPageCount >= 1
        ? Math.floor(enteredPageCount)
        : 0;
    const currentPage = Math.max(
      0,
      Math.min(
        Math.floor(Number(currentPageInput.value) || 0),
        totalPages || Infinity,
      ),
    );

    pageCountInput.value = String(totalPages || "");
    currentPageInput.value = String(currentPage);
    currentPageInput.max = totalPages ? String(totalPages) : "";
    pageSlider.max = String(totalPages);
    pageSlider.value = String(Math.min(currentPage, totalPages));
    pageSlider.disabled = totalPages === 0;
    progressBar.max = String(totalPages || 1);
    progressBar.value = String(Math.min(currentPage, totalPages));
    progressMessage.textContent = totalPages
      ? `Page ${currentPage} of ${totalPages} (${Math.round((currentPage / totalPages) * 100)}%)`
      : "Enter the total pages to set your reading progress.";

    if (!saveProgress) {
      return;
    }

    const savedBooks = getSavedBooks();
    const existingBook = savedBooks.find(
      (item) => String(item.id) === String(book.id),
    );
    const updatedBook = {
      ...book,
      ...existingBook,
      pageCount: totalPages,
      currentPage,
      status:
        currentPage > 0 && existingBook?.status === "To Be Read"
          ? "Reading"
          : existingBook?.status || (currentPage > 0 ? "Reading" : "To Be Read"),
    };
    const updatedBooks = existingBook
      ? savedBooks.map((item) =>
          String(item.id) === String(book.id) ? updatedBook : item,
        )
      : [...savedBooks, updatedBook];

    setSavedBooks(updatedBooks);
    updateBookStatus(updatedBook);
    message.textContent = "Reading progress saved.";
  }

  currentPageInput.addEventListener("change", () => updateProgress(true));
  pageCountInput.addEventListener("change", () => updateProgress(true));
  pageSlider.addEventListener("input", () => {
    currentPageInput.value = pageSlider.value;
    updateProgress();
  });
  pageSlider.addEventListener("change", () => updateProgress(true));

  saveButton.addEventListener("click", () => {
    const savedBooks = getSavedBooks();
    const isSaved = savedBooks.some(
      (item) => String(item.id) === String(book.id),
    );

    if (isSaved) {
      setSavedBooks(
        savedBooks.filter((item) => String(item.id) !== String(book.id)),
      );
      statusSelect.value = "To Be Read";
      updateBookStatus(null);
      message.textContent = "Book removed from your library.";
      return;
    }

    const updatedBook = { ...book, status: statusSelect.value };
    setSavedBooks([...savedBooks, updatedBook]);
    updateBookStatus(updatedBook);
    message.textContent = "Book saved to your library.";
  });

  statusSelect.addEventListener("change", () => {
    const savedBooks = getSavedBooks();
    const existingBook = savedBooks.find(
      (item) => String(item.id) === String(book.id),
    );
    const savedBook = {
      ...book,
      ...existingBook,
      status: statusSelect.value,
    };

    const updatedBooks = existingBook
      ? savedBooks.map((item) =>
          String(item.id) === String(book.id) ? savedBook : item,
        )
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
    const deleteButton = event.target.closest(".delete-reflection-button");
    if (deleteButton) {
      deleteBookReflection(book.id, deleteButton.dataset.reflectionId);
      updateReflections();
      reflectionMessage.textContent = "Reflection deleted.";
      return;
    }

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
      bookTitle: book.title,
      title: reflectionTitle.value.trim(),
      content,
      createdAt: existingReflection?.createdAt || now,
      updatedAt: now,
    });

    updateReflections();
    reflectionMessage.textContent = "Reflection saved.";
    closeReflectionDialog();
  });

  if (openReflection) {
    openReflectionDialog();
  }

  const descriptionMessage = detailScreen.querySelector(
    ".book-detail-api-message",
  );
  getOpenLibraryDescription(book)
    .then((description) => {
      const cleanDescription = cleanBookDescription(description);
      const descriptionSection = detailScreen.querySelector(
        ".book-detail-description",
      );
      if (cleanDescription) {
        descriptionSection.classList.remove("hidden");
        detailScreen.querySelector(
          ".book-detail-description-text",
        ).textContent = cleanDescription;
      } else {
        descriptionSection.classList.add("hidden");
      }
    })
    .catch(() => {
      descriptionMessage.textContent =
        "Additional book details could not load.";
    });
}
