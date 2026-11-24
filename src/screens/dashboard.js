import { getSavedBooks } from "../bookStorage.js";
import { getAllReflections } from "../reflectionStorage.js";
import { getBookCover } from "../bookApi.js";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function Dashboard() {
  const savedBooks = getSavedBooks();
  const reflections = getAllReflections().sort(
    (first, second) =>
      new Date(second.updatedAt).getTime() -
      new Date(first.updatedAt).getTime(),
  );
  const readingBook = savedBooks.find((book) => book.status === "Reading");
  const currentDate = new Date();
  const greeting =
    currentDate.getHours() < 12
      ? "Good Morning"
      : currentDate.getHours() < 18
        ? "Good Afternoon"
        : "Good Evening";
  const recentReflections = reflections.slice(0, 2);

  function getReflectionBook(bookId) {
    return savedBooks.find(
      (book) => String(book.id) === String(bookId),
    );
  }

  return `
    <div class="dashboard-container">
          <!-- Top part of dashboard -->
          <div class="top-dashboard">
            <div class="left-top-dashboard">
              <!-- Date (Note: will be made dynamic later/update based on real time)-->
              <h3>${currentDate.toLocaleDateString("en-NZ", { weekday: "long", month: "long", day: "numeric" }).toUpperCase()}</h3>
              <!-- Greeting (Note: will be made dynamic later/update based on real time)-->
              <h2>${greeting}</h2>
              <!-- Welcome message -->
              <p>
                A quiet place for the books you're reading and the thoughts they
                leave behind.
              </p>
            </div>

            <div class="right-top-dashboard">
              <!-- Statuses -->
              <div class="status-container">
                <!-- Reading Status (note: will be made dynamic/static for now)-->
                <div class="reading-status">
                  <p class="status-number">${savedBooks.filter((book) => book.status === "Reading").length}</p>
                  <p class="status-name">READING</p>
                </div>
                <!-- Finished Books Status (note: will be made dynamic/static for now)-->
                <div class="finished-books-status">
                  <p class="status-number">${savedBooks.filter((book) => book.status === "Completed").length}</p>
                  <p class="status-name">FINISHED</p>
                </div>
                <!-- Reflections Made Status (note: will be made dynamic/static for now)-->
                <div class="reflection-status">
                  <p class="status-number">${reflections.length}</p>
                  <p class="status-name">REFLECTIONS</p>
                </div>
              </div>
            </div>
          </div>

          <div class="center-dashboard-area">
            ${
              readingBook
                ? `
                  <div class="continue-reading-card">
                    <div class="book-image">
                      <img class="book-cover-image" src="${escapeHtml(getBookCover(readingBook))}" alt="Cover of ${escapeHtml(readingBook.title)}" />
                    </div>
                    <div class="book-details">
                      <p class="eyebrow">CONTINUE READING</p>
                      <h2>${escapeHtml(readingBook.title)}</h2>
                      <p class="meta">by <span>${escapeHtml(readingBook.author)}</span> • ${escapeHtml(readingBook.genre || "Book")}</p>
                      ${
                        readingBook.pageCount
                          ? `
                            <div class="progress-row">
                              <span>Page <strong>${readingBook.currentPage || 0}</strong> of <strong>${readingBook.pageCount}</strong></span>
                              <span class="percent-label">${Math.round(((readingBook.currentPage || 0) / readingBook.pageCount) * 100)}%</span>
                            </div>
                            <progress class="reading-progress" value="${readingBook.currentPage || 0}" max="${readingBook.pageCount}"></progress>
                          `
                          : ""
                      }
                      <div class="actions">
                        <button class="continue-btn" data-book-id="${escapeHtml(readingBook.id)}">
                          Continue
                          <span class="button-icon">
                            <img src="src/assets/arrow-right.png" alt="" />
                          </span>
                        </button>
                        <button class="reflection-btn" data-action="reflect" data-book-id="${escapeHtml(readingBook.id)}">
                          <img src="src/assets/notebook-pen.png" alt="" />
                          Reflect on it
                        </button>
                      </div>
                    </div>
                  </div>
                `
                : `
                  <div class="continue-reading-card dashboard-no-reading">
                    <p>You don't have a book marked as Reading yet.</p>
                    <button class="continue-btn" data-screen="discover">Find a book</button>
                  </div>
                `
            }

            <div class="divider"></div>

          <!-- All Links will be given classes or id for dynamic js rendering and navigation -->
          <!-- Dashboard Shelf Area -->
          <div class="dashboard-shelf">
            <div class="heading-area-shelf">
              <div class="heading-text">
                <p>YOUR SHELF</p>
                <h2>On the go</h2>
              </div>
              
              <div class="shelf-link">
                <li>
                  <a href="#" data-screen="library">Full Library <img src="src/assets/arrow-right.png"> </a>
                </li>
              </div>
            </div>
            
            <div class="shelf-container">
              ${
                savedBooks.length > 0
                  ? savedBooks.slice(0, 4).map((book) => `
                    <a class="book-card dashboard-book-link" href="#" data-book-id="${escapeHtml(book.id)}">
                      <img class="book-cover-image" src="${escapeHtml(getBookCover(book))}" alt="Cover of ${escapeHtml(book.title)}" />
                      <h2>${escapeHtml(book.title)}</h2>
                      <p class="author">${escapeHtml(book.author)}</p>
                      <p class="shelf-book-status">${escapeHtml(book.status || "To Be Read")}</p>
                    </a>
                  `).join("")
                  : `<p class="dashboard-empty-message">Books you save will appear on your shelf.</p>`
              }
            </div>
          </div>

          <div class="divider"></div>

          <!-- Dashboard Reflections Area -->
           <div class="dashboard-reflections">
            <div class="heading-area-reflections">
              <div class="reflections-heading-text">
                <p>JOURNAL</p>
                <h2>Recent reflections</h2>
              </div>
              <li><a href="#" data-screen="discover"> <img src="src/assets/search.png"> Find a book</a></li>
            </div>

            <div class="reflections-container">
              ${
                recentReflections.length > 0
                  ? recentReflections.map((reflection) => {
                    const book = getReflectionBook(reflection.bookId);
                    return `
                      <div class="reflections-date">${new Date(reflection.updatedAt).toLocaleDateString("en-NZ", { month: "short", day: "numeric" }).toUpperCase()}</div>
                      <div class="reflection-snippet-1">
                        <h1 class="reflection-title">${escapeHtml(reflection.title || "Reflection")}</h1>
                        <p class="reflection-content">${escapeHtml(reflection.content)}</p>
                        <div class="book-info">
                          from ${
                            book
                              ? `<a href="#" class="book-title-reflec dashboard-book-link" data-book-id="${escapeHtml(reflection.bookId)}">${escapeHtml(book.title)}</a>`
                              : escapeHtml(reflection.bookTitle || "Saved book")
                          }
                        </div>
                      </div>
                    `;
                  }).join("")
                  : `<p class="dashboard-empty-message">Your saved reflections will appear here.</p>`
              }
            </div>
            <div class="reflection-dividers hidden"></div>
          </div>
        </div>
      </div>
    `;
}

export function initializeDashboard() {
  const dashboard = document.querySelector(".dashboard-container");

  dashboard.addEventListener("click", (event) => {
    const screenLink = event.target.closest("[data-screen]");
    if (screenLink) {
      event.preventDefault();
      document.dispatchEvent(
        new CustomEvent("navigate-screen", {
          detail: { screen: screenLink.dataset.screen },
        }),
      );
      return;
    }

    const bookLink = event.target.closest("[data-book-id]");
    if (!bookLink) {
      return;
    }

    event.preventDefault();
    const action = bookLink.dataset.action;
    document.dispatchEvent(
      new CustomEvent("open-book-detail", {
        detail: {
          bookId: bookLink.dataset.bookId,
          openReflection: action === "reflect",
        },
      }),
    );
  });
}
