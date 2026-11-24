const reflectionsKey = "readingCompanionReflections";

export function getBookReflections(bookId) {
  const savedReflections = localStorage.getItem(reflectionsKey);
  const reflections = savedReflections ? JSON.parse(savedReflections) : [];

  return reflections.filter(
    (reflection) => reflection.bookId === Number(bookId),
  );
}

export function saveBookReflection(reflection) {
  const savedReflections = localStorage.getItem(reflectionsKey);
  const reflections = savedReflections ? JSON.parse(savedReflections) : [];
  const existingIndex = reflections.findIndex(
    (item) =>
      item.bookId === reflection.bookId && item.id === reflection.id,
  );

  if (existingIndex === -1) {
    reflections.push(reflection);
  } else {
    reflections[existingIndex] = reflection;
  }

  localStorage.setItem(reflectionsKey, JSON.stringify(reflections));
}
