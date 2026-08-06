// Sidebar Navigation
import { Dashboard } from "./screens/dashboard.js";
import { Discover } from "./screens/discover.js";
import { Library } from "./screens/library.js";

// Get DOM elements
let dashboard = document.getElementById("dashboard-screen");
let discover = document.getElementById("discover-screen");
let library = document.getElementById("library-screen");
let contentArea = document.getElementById("content");

// State
let state = {
  currentScreen: "dashboard",
};
// Initial render of the dashboard screen
// contentArea.innerHTML = Dashboard();

// Events

// NOTE: Create one loop for all buttons later
dashboard.addEventListener("click", () => {
  state.currentScreen = "dashboard";
  contentArea.innerHTML = Dashboard();
});

discover.addEventListener("click", () => {
  state.currentScreen = "discover";
  contentArea.innerHTML = Discover();
});

library.addEventListener("click", () => {
  state.currentScreen = "library";
  contentArea.innerHTML = Library();
});
