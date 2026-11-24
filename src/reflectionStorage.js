const reflectionsKey = "readingCompanionReflections";

export function getBookReflections(bookId) {
  return getAllReflections().filter(
    (reflection) => String(reflection.bookId) === String(bookId),
  );
}

export function getAllReflections() {
  const savedReflections = localStorage.getItem(reflectionsKey);
  return savedReflections ? JSON.parse(savedReflections) : [];
}

export function saveBookReflection(reflection) {
  const reflections = getAllReflections();
  const existingIndex = reflections.findIndex(
    (item) =>
      String(item.bookId) === String(reflection.bookId) &&
      String(item.id) === String(reflection.id),
  );

  if (existingIndex === -1) {
    reflections.push(reflection);
  } else {
    reflections[existingIndex] = reflection;
  }

  localStorage.setItem(reflectionsKey, JSON.stringify(reflections));
}

export function deleteBookReflection(bookId, reflectionId) {
  const reflections = getAllReflections().filter(
    (item) =>
      String(item.bookId) !== String(bookId) ||
      String(item.id) !== String(reflectionId),
  );
  localStorage.setItem(reflectionsKey, JSON.stringify(reflections));
}
