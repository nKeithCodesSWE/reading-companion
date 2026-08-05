// Sidebar Navigation
import { Dashboard } from "./screens/dashboard.js";

// Get DOM elements
let dashboard = document.getElementById("dashboard-screen");
let discover = document.getElementById("discover-screen");
let library = document.getElementById("library-screen");
let contentArea = document.getElementById("content");

// State
let state = {
  currentScreen: "dashboard",
};

// Events
document.body.addEventListener("load", (event) => {
  e.preventDefault();
  contentArea.innerHTML = Dashboard();
});

dashboard.addEventListener("click", () => {
  state.currentScreen = "dashboard";
  contentArea.innerHTML = Dashboard();
});

discover.addEventListener("click", () => {
  // Load in the discover screen from the discover.js file module (i think, correct me later if im wrong, still learning about modules and imports)
  state.currentScreen = "discover";
  if (state.currentScreen === "discover") {
    contentArea.textContent = "Welcome to the Discover";
  }
});

library.addEventListener("click", () => {
  state.currentScreen = "library";
  if (state.currentScreen === "library") {
    contentArea.textContent = "Welcome to the Library";
  }
});
