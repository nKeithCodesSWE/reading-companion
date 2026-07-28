// Sidebar Navigation

// Get DOM elements
let dashboard = document.getElementById('dashboard-screen');
let discover = document.getElementById('discover-screen');
let library = document.getElementById('library-screen');
let contentArea = document.getElementById('content');

// State
let state = {
    currentScreen: 'dashboard',
}

// Events
dashboard.addEventListener('click', () => {
    state.currentScreen = 'dashboard';

    // update the current screen based of the state of the specific screen
    if (state.currentScreen === 'dashboard') {
        contentArea.textContent = 'Welcome to the Dashboard'
    }
});

discover.addEventListener('click', () => {
    // Load in the discover screen from the discover.js file module (i think, correct me later if im wrong, still learning about modules and imports)
    state.currentScreen = 'discover';
    if (state.currentScreen === 'discover') {
        contentArea.textContent = 'Welcome to the Discover'
    }
});


library.addEventListener('click', () => {
    state.currentScreen = 'library';
    if (state.currentScreen === 'library') {
        contentArea.textContent = 'Welcome to the Library'
    }
});
