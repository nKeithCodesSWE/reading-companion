// Sidebar Navigation
import { Dashboard, initializeDashboard } from "./screens/dashboard.js";
import { BookDetail, initializeBookDetail } from "./screens/bookDetail.js";
import { Discover, initializeDiscover } from "./screens/discover.js";
import { initializeLibrary, Library } from "./screens/library.js";
import { placeholderBookCover } from "./bookApi.js";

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

document.addEventListener(
  "error",
  (event) => {
    const image = event.target;
    if (
      image instanceof HTMLImageElement &&
      image.classList.contains("book-cover-image")
    ) {
      image.classList.remove("book-cover-image");
      image.src = placeholderBookCover;
    }
  },
  true,
);

function showDiscover() {
  state.currentScreen = "discover";
  setActiveNavigation("discover");
  contentArea.innerHTML = Discover();
  initializeDiscover();
}

function showLibrary() {
  state.currentScreen = "library";
  setActiveNavigation("library");
  contentArea.innerHTML = Library();
  initializeLibrary();
}

function showDashboard() {
  state.currentScreen = "dashboard";
  setActiveNavigation("dashboard");
  contentArea.innerHTML = Dashboard();
  initializeDashboard();
}

function setActiveNavigation(screen) {
  [dashboard, discover, library].forEach((link) => {
    const isActive = link.id === `${screen}-screen`;
    link.classList.toggle("active-nav", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function showBookDetail(bookOrId, openReflection = false) {
  state.previousScreen = state.currentScreen;
  state.currentScreen = "book-detail";
  contentArea.innerHTML = BookDetail(bookOrId);

  initializeBookDetail(bookOrId, () => {
    if (state.previousScreen === "library") {
      showLibrary();
    } else if (state.previousScreen === "dashboard") {
      showDashboard();
    } else {
      showDiscover();
    }
  }, openReflection);
}

document.addEventListener("open-book-detail", (event) => {
  showBookDetail(
    event.detail.book || event.detail.bookId,
    event.detail.openReflection,
  );
});

document.addEventListener("navigate-screen", (event) => {
  if (event.detail.screen === "library") {
    showLibrary();
  } else if (event.detail.screen === "dashboard") {
    showDashboard();
  } else {
    showDiscover();
  }
});

dashboard.addEventListener("click", (event) => {
  event.preventDefault();
  showDashboard();
});

discover.addEventListener("click", (event) => {
  event.preventDefault();
  showDiscover();
});

library.addEventListener("click", (event) => {
  event.preventDefault();
  showLibrary();
});

showDiscover();
