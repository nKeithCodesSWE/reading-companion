import { getSavedBooks, setSavedBooks } from "../bookStorage.js";
import { getBookCover, searchOpenLibrary } from "../bookApi.js";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createBookCards(books) {
  const savedBookIds = getSavedBooks().map((book) => String(book.id));

  return books
    .map((book) => {
      const isSaved = savedBookIds.includes(String(book.id));

      return `
        <article class="discover-book-card">
          <a class="book-detail-link" href="#" data-book-id="${escapeHtml(book.id)}">
            <img class="book-cover-image" src="${escapeHtml(getBookCover(book))}" alt="Cover of ${escapeHtml(book.title)}" />
            <div class="discover-book-info">
              <h3>${escapeHtml(book.title)}</h3>
              <p class="discover-book-author">${escapeHtml(book.author)}</p>
              <p class="discover-book-description">${escapeHtml(book.description)}</p>
            </div>
          </a>
          <div class="discover-book-actions">
            <button
              class="save-book-button${isSaved ? " saved" : ""}"
              type="button"
              data-book-id="${escapeHtml(book.id)}"
              aria-pressed="${isSaved}"
            >${isSaved ? "Remove" : "Save Book"}</button>
          </div>
        </article>
      `;
    })
    .join("");
}

export function Discover() {
  return `
    <div class="discover-screen">
      <section class="discover-top">
        <p class="discover-meta">DISCOVER</p>
        <h1>Find your next read</h1>
        <p class="discover-subheading">
          Search Open Library by book title or author.
        </p>
      </section>

      <form class="search-bar" id="bookSearchForm">
        <img src="src/assets/search.png" alt="" width="20" height="20" />
        <input
          type="search"
          id="userSearchInput"
          placeholder="Search by title, author or genre..."
          aria-label="Search books by title, author or genre"
        />
        <button class="btn search-btn" type="submit">Search</button>
      </form>

      <p class="saved-book-message" id="savedBookMessage" aria-live="polite"></p>

      <section id="initialDiscoverContent" class="curated-books-section">
        <div class="discover-section-heading">
          <div>
            <p class="discover-meta">OPEN LIBRARY</p>
            <h2 class="discover-section-title">Books to browse</h2>
          </div>
        </div>
        <p id="featuredBooksMessage" class="discover-subheading">Loading books...</p>
        <div id="featuredBooks" class="discover-book-grid"></div>
      </section>

      <section
        class="discover-results hidden"
        id="searchResults"
        aria-live="polite"
      >
        <h2 class="discover-section-title" id="searchResultsHeading"></h2>
        <div class="discover-book-grid" id="searchResultsBooks"></div>
      </section>
    </div>
  `;
}

export function initializeDiscover() {
  const searchForm = document.getElementById("bookSearchForm");
  const searchInput = document.getElementById("userSearchInput");
  const initialContent = document.getElementById("initialDiscoverContent");
  const resultsSection = document.getElementById("searchResults");
  const resultsHeading = document.getElementById("searchResultsHeading");
  const resultsBooks = document.getElementById("searchResultsBooks");
  const savedBookMessage = document.getElementById("savedBookMessage");
  const featuredBooks = document.getElementById("featuredBooks");
  const featuredBooksMessage = document.getElementById("featuredBooksMessage");
  const discoverPage = document.querySelector(".discover-screen");
  const booksById = new Map();
  let searchNumber = 0;
  let featuredNumber = 0;

  async function loadBooks(searchTerm, showSearchResults = true) {
    const normalizedTerm = searchTerm.trim().toLowerCase();

    if (!normalizedTerm) {
      initialContent.classList.remove("hidden");
      resultsSection.classList.add("hidden");
      return;
    }

    const currentSearch = showSearchResults
      ? ++searchNumber
      : ++featuredNumber;
    if (showSearchResults) {
      initialContent.classList.add("hidden");
      resultsSection.classList.remove("hidden");
      resultsHeading.textContent = "Searching Open Library...";
      resultsBooks.innerHTML = "";
    } else {
      featuredBooksMessage.textContent = "Loading books...";
    }

    try {
      const matchingBooks = await searchOpenLibrary(normalizedTerm);
      if (
        currentSearch !== (showSearchResults ? searchNumber : featuredNumber)
      ) {
        return;
      }

      matchingBooks.forEach((book) => booksById.set(String(book.id), book));
      if (showSearchResults) {
        resultsHeading.textContent =
          matchingBooks.length > 0
            ? `Books matching "${searchTerm.trim()}"`
            : `No books found for "${searchTerm.trim()}"`;
        resultsBooks.innerHTML = createBookCards(matchingBooks);
      } else {
        featuredBooksMessage.textContent = "";
        featuredBooks.innerHTML = createBookCards(matchingBooks);
      }
    } catch (error) {
      if (
        currentSearch !== (showSearchResults ? searchNumber : featuredNumber)
      ) {
        return;
      }
      if (showSearchResults) {
        resultsHeading.textContent = error.message;
      } else {
        featuredBooksMessage.textContent = error.message;
      }
    }
  }

  function searchBooks(searchTerm) {
    if (!searchTerm.trim()) {
      initialContent.classList.remove("hidden");
      resultsSection.classList.add("hidden");
      return;
    }
    loadBooks(searchTerm);
  }

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    searchBooks(searchInput.value);
  });

  loadBooks("fiction", false);

  discoverPage.addEventListener("click", (event) => {
    const detailLink = event.target.closest(".book-detail-link");
    if (detailLink) {
      event.preventDefault();
      const book = booksById.get(detailLink.dataset.bookId);
      document.dispatchEvent(
        new CustomEvent("open-book-detail", {
          detail: { book },
        }),
      );
      return;
    }

    const saveButton = event.target.closest(".save-book-button");
    if (!saveButton) {
      return;
    }

    const bookId = saveButton.dataset.bookId;
    const bookToSave = booksById.get(bookId);
    if (!bookToSave) {
      savedBookMessage.textContent = "Could not find that book. Search again.";
      return;
    }

    const savedBooks = getSavedBooks();
    const isSaved = savedBooks.some(
      (book) => String(book.id) === String(bookId),
    );

    if (isSaved) {
      setSavedBooks(
        savedBooks.filter((book) => String(book.id) !== String(bookId)),
      );
      savedBookMessage.textContent = "Book removed from your library.";
    } else {
      savedBooks.push({ ...bookToSave, status: "To Be Read" });
      setSavedBooks(savedBooks);
      savedBookMessage.textContent = `${bookToSave.title} saved to your library.`;
    }

    Array.from(document.querySelectorAll(".save-book-button"))
      .filter((button) => button.dataset.bookId === String(bookId))
      .forEach((button) => {
        const nowSaved = !isSaved;
        button.textContent = nowSaved ? "Remove" : "Save Book";
        button.classList.toggle("saved", nowSaved);
        button.setAttribute("aria-pressed", String(nowSaved));
      });
  });
}
