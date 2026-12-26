document.documentElement.classList.add("js");

const menu = document.querySelector("#primary-navigation");
const menuControl = document.querySelector("#menu-control");
const menuToggle = document.querySelector(".book-menu-toggle");
const languageControl = document.querySelector("#languages");
const languageToggle = document.querySelector(".book-language-toggle");
const searchInput = document.querySelector("[data-search-input]");
const searchResults = document.querySelector("#book-search-results");
const mobile = matchMedia("(max-width: 55.99rem)");

function disclosure(toggle, control, onChange) {
  const sync = () => {
    toggle.setAttribute("aria-expanded", String(control.checked));
    onChange?.(control.checked);
  };
  control.addEventListener("change", sync);
  toggle.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      control.click();
    }
  });
  sync();
}

disclosure(menuToggle, menuControl, (open) => {
  if (open && mobile.matches) {
    requestAnimationFrame(() => menu.querySelector("a")?.focus());
  }
});
disclosure(languageToggle, languageControl);

function closeMenu(restoreFocus = false) {
  if (!menuControl.checked) return;
  menuControl.click();
  if (restoreFocus) menuToggle.focus();
}

mobile.addEventListener("change", () => closeMenu());
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (searchInput?.value) {
      searchInput.value = "";
      searchResults.replaceChildren();
      searchInput.focus();
    } else if (languageControl.checked) {
      languageControl.click();
      languageToggle.focus();
    } else {
      closeMenu(true);
    }
  }
  if (event.key === "Tab" && mobile.matches && menuControl.checked) {
    const links = [...menu.querySelectorAll('a, input:not([type="checkbox"]), [tabindex="0"]')]
      .filter((element) => element.getClientRects().length);
    const first = links[0];
    const last = links.at(-1);
    if ((event.shiftKey && event.target === first) || (!event.shiftKey && event.target === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }
  if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey) {
    if (event.target.matches("input, textarea, select") || event.target.isContentEditable) return;
    event.preventDefault();
    if (mobile.matches && !menuControl.checked) menuControl.click();
    requestAnimationFrame(() => searchInput?.focus());
  }
});

if (searchInput && searchResults) {
  searchInput.closest(".book-search").hidden = false;
  let index;
  const normalize = (value) => value.normalize("NFKC").toLowerCase().trim();
  const load = () => {
    index ??= fetch(searchInput.dataset.index)
      .then((response) => {
        if (!response.ok) throw new Error("Search index unavailable");
        return response.json();
      });
    return index;
  };
  const message = (text) => {
    const item = document.createElement("li");
    item.className = "search-empty";
    item.textContent = text;
    searchResults.replaceChildren(item);
  };
  searchInput.addEventListener("input", async () => {
    const query = normalize(searchInput.value).replace(/^https?:\/\/(?:dx\.)?doi\.org\//, "");
    searchResults.replaceChildren();
    if (!query) return;
    try {
      const entries = await load();
      const words = query.split(/\s+/);
      const matches = entries
        .filter((entry) => words.every((word) => normalize(entry.content).includes(word)))
        .sort((a, b) => Number(normalize(b.title).includes(query)) - Number(normalize(a.title).includes(query)))
        .slice(0, 12);
      if (normalize(searchInput.value).replace(/^https?:\/\/(?:dx\.)?doi\.org\//, "") !== query) return;
      if (!matches.length) return message(searchInput.dataset.empty);
      searchResults.replaceChildren(...matches.map((entry) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = entry.href;
        link.textContent = entry.title;
        item.append(link);
        return item;
      }));
    } catch {
      index = undefined;
      if (searchInput.value.trim()) message(searchInput.dataset.error);
    }
  });
}
