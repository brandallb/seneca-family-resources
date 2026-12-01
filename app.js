const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  primaryNav.classList.toggle("is-open", open);
}

menuToggle.hidden = false;
header.classList.add("has-menu");
menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") === "false"));
primaryNav.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || menuToggle.getAttribute("aria-expanded") !== "true") return;
  setMenu(false);
  if (link.hash && link.pathname === window.location.pathname) menuToggle.focus();
});
header.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuToggle.focus();
  }
});

const topicLinks = [...document.querySelectorAll(".topic-nav a")];

function markTopic() {
  for (const link of topicLinks) {
    if (link.hash === window.location.hash) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

window.addEventListener("hashchange", markTopic);
markTopic();

const search = document.querySelector("[data-search-interface]");
const searchForm = search.querySelector("form");
const searchInput = document.querySelector("#resource-search");
const resultPanel = document.querySelector("#search-results");
const resultCount = resultPanel.querySelector(".search-count");
const resultList = resultPanel.querySelector(".search-list");

function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const resources = [...document.querySelectorAll("a[data-search]")].map((link) => {
  const label = link.querySelector("strong, .resource-link > span")?.textContent
    ?? link.getAttribute("aria-label")
    ?? link.innerText.replace(/\s+/g, " ");
  const category = link.closest(".resource-section")?.querySelector("h3").textContent
    ?? (link.closest(".quick-section") ? "Quick links" : "District contacts and links");

  return {
    label,
    category,
    href: link.getAttribute("href"),
    title: normalize(label),
    terms: normalize(`${label} ${link.innerText} ${link.dataset.search}`),
  };
});

function updateResults() {
  const query = normalize(searchInput.value);
  resultList.replaceChildren();
  resultPanel.hidden = !query;
  if (!query) {
    resultCount.textContent = "";
    return;
  }

  const words = query.split(" ");
  const matches = resources
    .filter(({ terms }) => words.every((word) => terms.includes(word)))
    .sort((a, b) => Number(b.title.includes(query)) - Number(a.title.includes(query)));

  const shown = new Set();
  for (const { label, category, href } of matches) {
    if (shown.has(href)) continue;
    shown.add(href);
    const item = document.createElement("li");
    const link = document.createElement("a");
    const context = document.createElement("small");
    context.textContent = category;
    link.href = href;
    link.append(label, context);
    item.append(link);
    resultList.append(item);
  }

  resultCount.textContent = shown.size
    ? `${shown.size} ${shown.size === 1 ? "resource" : "resources"} found`
    : "No resources found. Try a shorter search, such as “menu” or “handbook.”";
}

search.hidden = false;
searchInput.addEventListener("input", updateResults);
searchInput.addEventListener("focus", updateResults);
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  updateResults();
  (resultList.querySelector("a") ?? searchInput).focus();
});
search.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !resultPanel.hidden) {
    event.preventDefault();
    searchInput.focus();
    resultPanel.hidden = true;
  }
});
search.addEventListener("focusout", (event) => {
  if (!search.contains(event.relatedTarget)) resultPanel.hidden = true;
});
document.addEventListener("pointerdown", (event) => {
  if (!search.contains(event.target)) resultPanel.hidden = true;
});
