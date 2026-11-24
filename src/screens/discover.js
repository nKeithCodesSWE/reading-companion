import { getSavedBooks, setSavedBooks } from "../bookStorage.js";

export const sampleBooks = [
  {
    id: 1,
    title: "The Night Circus",
    author: "Erin Morgenstern",
    cover: "src/assets/placeholder-book-cover.jpg",
    description:
      "Two young magicians compete in a mysterious circus that appears only at night.",
    genre: "Fantasy",
  },
  {
    id: 2,
    title: "Six of Crows",
    author: "Leigh Bardugo",
    cover: "src/assets/placeholder-book-cover.jpg",
    description:
      "A clever crew takes on an impossible heist in a lively fantasy city.",
    genre: "Fantasy",
  },
  {
    id: 3,
    title: "The Song of Achilles",
    author: "Madeline Miller",
    cover: "src/assets/placeholder-book-cover.jpg",
    description:
      "A retelling of the friendship and love between Achilles and Patroclus.",
    genre: "Historical",
  },
  {
    id: 4,
    title: "We Were Liars",
    author: "E. Lockhart",
    cover: "src/assets/placeholder-book-cover.jpg",
    description:
      "A girl returns to her family's island and tries to uncover what happened.",
    genre: "Young Adult",
  },
  {
    id: 5,
    title: "The Book Thief",
    author: "Markus Zusak",
    cover: "src/assets/placeholder-book-cover.jpg",
    description:
      "A young girl discovers the power of words in wartime Germany.",
    genre: "Historical",
  },
  {
    id: 6,
    title: "Project Hail Mary",
    author: "Andy Weir",
    cover: "src/assets/placeholder-book-cover.jpg",
    description:
      "An astronaut wakes up alone in space with a mission to save humanity.",
    genre: "Science Fiction",
  },
  {
    id: 7,
    title: "The Thursday Murder Club",
    author: "Richard Osman",
    cover: "src/assets/placeholder-book-cover.jpg",
    description:
      "Four friends in a retirement village investigate a local murder.",
    genre: "Mystery",
  },
  {
    id: 8,
    title: "Tomorrow, and Tomorrow, and Tomorrow",
    author: "Gabrielle Zevin",
    cover: "src/assets/placeholder-book-cover.jpg",
    description:
      "Two friends build video games and navigate a lifelong creative partnership.",
    genre: "Contemporary",
  },
];

const suggestedGenres = [
  "Fantasy",
  "Mystery",
  "Science Fiction",
  "Contemporary",
  "Historical",
  "Young Adult",
];

function createBookCards(books) {
  const savedBookIds = getSavedBooks().map((book) => book.id);

  return books
    .map((book) => {
      const isSaved = savedBookIds.includes(book.id);

      return `
        <article class="discover-book-card" id="book-${book.id}">
          <a class="book-detail-link" href="#" data-book-id="${book.id}">
            <img src="${book.cover}" alt="Cover of ${book.title}" />
            <div class="discover-book-info">
              <h3>${book.title}</h3>
              <p class="discover-book-author">${book.author}</p>
              <p class="discover-book-description">${book.description}</p>
            </div>
          </a>
          <div class="discover-book-actions">
            <button
              class="save-book-button${isSaved ? " saved" : ""}"
              type="button"
              data-book-id="${book.id}"
              aria-pressed="${isSaved}"
            >${isSaved ? "Remove" : "Save Book"}</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function createGenreButtons() {
  return suggestedGenres
    .map(
      (genre) =>
        `<button class="genre-button" type="button" data-genre="${genre}">${genre}</button>`,
    )
    .join("");
}

export function Discover() {
  const continueReadingBook = sampleBooks.find((book) => book.id === 6);

  return `
    <div class="discover-screen">
      <section class="discover-top">
        <p class="discover-meta">DISCOVER</p>
        <h1>Find your next read</h1>
        <p class="discover-subheading">
          Search a curated library by title, author or theme.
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

      <div class="recommendations">
        <span>Try</span>
        ${createGenreButtons()}
      </div>
      <p class="saved-book-message" id="savedBookMessage" aria-live="polite"></p>

      <div id="initialDiscoverContent">
        <section class="continue-reading-section">
          <p class="discover-meta">PICK UP WHERE YOU LEFT</p>
          <h2 class="discover-section-title">Continue reading</h2>
          <article class="continue-reading-book">
            <img
              src="${continueReadingBook.cover}"
              alt="Cover of ${continueReadingBook.title}"
            />
            <div>
              <h3>${continueReadingBook.title}</h3>
              <p class="discover-book-author">${continueReadingBook.author}</p>
              <p class="continue-reading-progress">30% · resume reading</p>
            </div>
          </article>
        </section>

        <section class="curated-books-section">
          <div class="discover-section-heading">
            <div>
              <p class="discover-meta">CURATED</p>
              <h2 class="discover-section-title">Books to browse</h2>
            </div>
            <p class="book-count">${sampleBooks.length} in the library</p>
          </div>
          <div class="discover-book-grid">
            ${createBookCards(sampleBooks)}
          </div>
        </section>
      </div>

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
  const discoverPage = document.querySelector(".discover-screen");
  const genreButtons = document.querySelectorAll(".genre-button");

  function searchBooks(searchTerm) {
    const normalizedTerm = searchTerm.trim().toLowerCase();

    if (!normalizedTerm) {
      initialContent.classList.remove("hidden");
      resultsSection.classList.add("hidden");
      return;
    }

    // Later, replace this sample-data search with a request to the book API.
    const matchingBooks = sampleBooks.filter((book) => {
      return (
        book.title.toLowerCase().includes(normalizedTerm) ||
        book.author.toLowerCase().includes(normalizedTerm) ||
        book.genre.toLowerCase().includes(normalizedTerm)
      );
    });

    initialContent.classList.add("hidden");
    resultsSection.classList.remove("hidden");
    resultsHeading.textContent =
      matchingBooks.length > 0
        ? `Books matching "${searchTerm.trim()}"`
        : `No books found for "${searchTerm.trim()}"`;
    resultsBooks.innerHTML = createBookCards(matchingBooks);
  }

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    searchBooks(searchInput.value);
  });

  genreButtons.forEach((button) => {
    button.addEventListener("click", () => {
      searchInput.value = button.dataset.genre;
      searchBooks(searchInput.value);
    });
  });

  discoverPage.addEventListener("click", (event) => {
    const detailLink = event.target.closest(".book-detail-link");
    if (detailLink) {
      event.preventDefault();
      document.dispatchEvent(
        new CustomEvent("open-book-detail", {
          detail: { bookId: Number(detailLink.dataset.bookId) },
        }),
      );
      return;
    }

    const saveButton = event.target.closest(".save-book-button");
    if (!saveButton) {
      return;
    }

    const bookId = Number(saveButton.dataset.bookId);
    const bookToSave = sampleBooks.find((book) => book.id === bookId);
    const savedBooks = getSavedBooks();
    const isSaved = savedBooks.some((book) => book.id === bookId);

    if (isSaved) {
      setSavedBooks(savedBooks.filter((book) => book.id !== bookId));
      savedBookMessage.textContent = "Book removed from your library.";
    } else {
      // Save the book details with its first reading status for the Library.
      savedBooks.push({ ...bookToSave, status: "To Be Read" });
      setSavedBooks(savedBooks);
      savedBookMessage.textContent = `${bookToSave.title} saved to your library.`;
    }

    document
      .querySelectorAll(`.save-book-button[data-book-id="${bookId}"]`)
      .forEach((button) => {
        const nowSaved = !isSaved;
        button.textContent = nowSaved ? "Remove" : "Save Book";
        button.classList.toggle("saved", nowSaved);
        button.setAttribute("aria-pressed", String(nowSaved));
      });
  });
}
