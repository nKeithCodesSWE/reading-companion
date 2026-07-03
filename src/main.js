// Sidebar Navigation

// Get DOM elements
let dashboard = document.getElementById('dashboard-screen');
let discover = document.getElementById('discover-screen');
let library = document.getElementById('library-screen');
let contentArea = document.getElementById('content');

// State


// Events
dashboard.addEventListener('click', () => {
    contentArea.textContent = 'welcome to the Dashboard'
;});

discover.addEventListener('click', () => {
    contentArea.textContent = 'welcome to the Discover'
;});

library.addEventListener('click', () => {
    contentArea.textContent = 'welcome to the Library'
;});
