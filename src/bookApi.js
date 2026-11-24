import placeholderBookCover from "./assets/p-placeholder.png";

const openLibraryUrl = "https://openlibrary.org";

export { placeholderBookCover };

export function getBookCover(book) {
  if (
    typeof book.cover !== "string" ||
    !book.cover ||
    book.cover.endsWith("placeholder-book-cover.jpg")
  ) {
    return placeholderBookCover;
  }
  return book.cover;
}

export function cleanBookDescription(description) {
  let text = typeof description === "string"
    ? description
    : typeof description?.value === "string"
      ? description.value
      : "";

  text = text
    .replace(/<[^>]*>/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/[*_`#~]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (/^no description (is )?available yet\.?$/i.test(text)) {
    return "";
  }

  return text;
}

function getDescription(sentence) {
  if (Array.isArray(sentence)) {
    return cleanBookDescription(sentence[0]);
  }

  return cleanBookDescription(sentence);
}

function toBook(record) {
  if (!record.key || !record.title) {
    return null;
  }

  return {
    id: record.key,
    title: record.title,
    author: record.author_name?.[0] || "Unknown author",
    cover: record.cover_i
      ? `https://covers.openlibrary.org/b/id/${record.cover_i}-M.jpg`
      : placeholderBookCover,
    description: getDescription(record.first_sentence),
    genre: record.subject?.[0] || "Uncategorised",
    year: record.first_publish_year || "",
    pageCount: record.number_of_pages_median || 0,
  };
}

export async function searchOpenLibrary(query) {
  const searchUrl = new URL(`${openLibraryUrl}/search.json`);
  searchUrl.searchParams.set("q", query);
  searchUrl.searchParams.set("limit", "18");
  searchUrl.searchParams.set(
    "fields",
    "key,title,author_name,cover_i,first_sentence,first_publish_year,subject,number_of_pages_median",
  );

  const response = await fetch(searchUrl);
  if (!response.ok) {
    throw new Error("Open Library search is unavailable. Please try again.");
  }

  const data = await response.json();
  if (!Array.isArray(data.docs)) {
    throw new Error("Open Library returned unexpected search results.");
  }

  return data.docs.map(toBook).filter(Boolean);
}

export async function getOpenLibraryDescription(book) {
  if (typeof book.id !== "string" || !book.id.startsWith("/works/")) {
    return cleanBookDescription(book.description);
  }

  const response = await fetch(`${openLibraryUrl}${book.id}.json`);
  if (!response.ok) {
    return book.description;
  }

  const work = await response.json();
  const description =
    typeof work.description === "string"
      ? work.description
      : work.description?.value;

  return cleanBookDescription(description) || cleanBookDescription(book.description);
}
