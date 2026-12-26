// Home and Join Us keep all content visible without JavaScript.
const tabList = document.querySelector(".cola-news [role=tablist], .join-topics [role=tablist]");
if (tabList) {
  const tabs = [...tabList.querySelectorAll("[role=tab]")];
  const panel = document.getElementById(tabs[0]?.getAttribute("aria-controls"));
  if (panel && tabs.length > 1) {
    const items = [...panel.querySelectorAll("[data-news-item], [data-join-item]")];
    panel.setAttribute("role", "tabpanel");
    panel.tabIndex = 0;
    tabList.hidden = false;
    const select = (current) => {
      panel.setAttribute("aria-labelledby", current.id);
      for (const tab of tabs) {
        tab.setAttribute("aria-selected", String(tab === current));
        tab.tabIndex = tab === current ? 0 : -1;
      }
      const key = current.dataset.newsTab ?? current.dataset.joinTab;
      for (const item of items) {
        item.hidden = key !== "0" && (item.dataset.newsItem ?? item.dataset.joinItem) !== key;
      }
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (event) => {
        const next = {
          Home: 0, End: tabs.length - 1,
          ArrowLeft: (index - 1 + tabs.length) % tabs.length,
          ArrowRight: (index + 1) % tabs.length
        }[event.key];
        if (!Number.isInteger(next)) return;
        event.preventDefault();
        tabs[next].focus();
        select(tabs[next]);
      });
    });
    select(tabs[0]);
  }
}
