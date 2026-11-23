// Sidebar Navigation
import { Dashboard } from "./screens/dashboard.js";
import { Discover, initializeDiscover } from "./screens/discover.js";
import { Library } from "./screens/library.js";

// Get DOM elements
let dashboard = document.getElementById("dashboard-screen");
let discover = document.getElementById("discover-screen");
let library = document.getElementById("library-screen");
let contentArea = document.getElementById("content");

// State
let state = {
  currentScreen: "discover",
};

function showDiscover() {
  state.currentScreen = "discover";
  contentArea.innerHTML = Discover();
  initializeDiscover();
}

dashboard.addEventListener("click", () => {
  state.currentScreen = "dashboard";
  contentArea.innerHTML = Dashboard();
});

discover.addEventListener("click", () => {
  showDiscover();
});

library.addEventListener("click", () => {
  state.currentScreen = "library";
  contentArea.innerHTML = Library();
});

showDiscover();
