// Sidebar Navigation
import { Dashboard } from "./screens/dashboard.js";
import { BookDetail, initializeBookDetail } from "./screens/bookDetail.js";
import { Discover, initializeDiscover } from "./screens/discover.js";
import { initializeLibrary, Library } from "./screens/library.js";

// Get DOM elements
let dashboard = document.getElementById("dashboard-screen");
let discover = document.getElementById("discover-screen");
let library = document.getElementById("library-screen");
let contentArea = document.getElementById("content");

// State
let state = {
  currentScreen: "discover",
  previousScreen: "discover",
};

function showDiscover() {
  state.currentScreen = "discover";
  contentArea.innerHTML = Discover();
  initializeDiscover();
}

function showLibrary() {
  state.currentScreen = "library";
  contentArea.innerHTML = Library();
  initializeLibrary();
}

function showBookDetail(bookId) {
  state.previousScreen = state.currentScreen;
  state.currentScreen = "book-detail";
  contentArea.innerHTML = BookDetail(bookId);

  initializeBookDetail(bookId, () => {
    if (state.previousScreen === "library") {
      showLibrary();
    } else {
      showDiscover();
    }
  });
}

document.addEventListener("open-book-detail", (event) => {
  showBookDetail(event.detail.bookId);
});

dashboard.addEventListener("click", () => {
  state.currentScreen = "dashboard";
  contentArea.innerHTML = Dashboard();
});

discover.addEventListener("click", () => {
  showDiscover();
});

library.addEventListener("click", () => {
  showLibrary();
});

showDiscover();
