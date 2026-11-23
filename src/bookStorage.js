const savedBooksKey = "readingCompanionBooks";

// Discover and Library use the same localStorage collection.
export function getSavedBooks() {
  const savedBooks = localStorage.getItem(savedBooksKey);
  return savedBooks ? JSON.parse(savedBooks) : [];
}

export function setSavedBooks(books) {
  localStorage.setItem(savedBooksKey, JSON.stringify(books));
}
