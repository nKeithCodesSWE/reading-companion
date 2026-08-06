// State management for the Discover screen
const userSearchInput = document.getElementById("userSearchInput");
const searchBtn = document.getElementById("searchBtn");
const searchResultsContainer = document.getElementById("searchResults");

let state = {
  searchResults: [],
  userInput: "",
};

// Find search input
// userSearchInput.addEventListener("input", () => {
//   const userInput = userSearchInput.value;
//   state.userInput = userInput;
//   searchResultsContainer.textContent = `User input: ${state.userInput}`;
// });

searchBtn.addEventListener("click", () => {
  const userInput = userSearchInput.value;
  state.userInput = userInput;
  searchResultsContainer.textContent = `Book Item Searched: ${state.userInput}`;
});

export function Discover() {
  return `
    <div class="discover-screen">
        <h1>Discover</h1>
        <p>Welcome to the Discover screen!</p>
    </div>
    `;
}
