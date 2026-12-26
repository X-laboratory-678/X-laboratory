const firstTab = document.querySelector('[data-news-tab]');
const tabList = firstTab?.closest('[role="tablist"]');

if (tabList) {
  const tabs = [...tabList.querySelectorAll('[data-news-tab]')];
  const newsSection = tabList.closest('.cola-news');
  const items = [...(newsSection?.querySelectorAll('[data-news-item]') ?? [])];

  const panel = newsSection.querySelector("#news-panel");
  if (panel && tabs.length > 1) {
    panel.setAttribute("role", "tabpanel");
    panel.tabIndex = 0;
    tabList.hidden = false;
    const selectMonth = (month) => {
      tabs.forEach((tab) => {
        const selected = tab.dataset.newsTab === month;
        if (selected) panel.setAttribute("aria-labelledby", tab.id);
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      items.forEach((item) => {
        item.hidden = month !== "0" && item.dataset.newsItem !== month;
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => selectMonth(tab.dataset.newsTab));
      tab.addEventListener('keydown', (event) => {
        const isPrevious = event.key === 'ArrowLeft';
        const isNext = event.key === 'ArrowRight';
        const isFirst = event.key === 'Home';
        const isLast = event.key === 'End';
        if (!isPrevious && !isNext && !isFirst && !isLast) return;

        event.preventDefault();
        const currentIndex = tabs.indexOf(tab);
        let nextIndex = currentIndex;
        if (isFirst) nextIndex = 0;
        if (isLast) nextIndex = tabs.length - 1;
        if (isPrevious) nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        if (isNext) nextIndex = (currentIndex + 1) % tabs.length;
        tabs[nextIndex].focus();
        selectMonth(tabs[nextIndex].dataset.newsTab);
      });
    });

    selectMonth(tabs[0].dataset.newsTab);
  }
}
