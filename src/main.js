const title = document.getElementById("screen-title");

document.querySelectorAll("nav a").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();

    title.textContent = link.textContent;
  });
});