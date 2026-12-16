(() => {
  const toggle = document.querySelector("#sector-toggle");
  const panel = document.querySelector("#sector-menu");
  const list = document.querySelector("#sector-menu-list");
  if (!toggle || !panel || !list) return;

  const close = () => {
    toggle.setAttribute("aria-expanded", "false");
    panel.hidden = true;
  };
  const open = () => {
    toggle.setAttribute("aria-expanded", "true");
    panel.hidden = false;
  };

  toggle.addEventListener("click", () => (panel.hidden ? open() : close()));

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || panel.hidden) return;
    close();
    toggle.focus();
  });

  document.addEventListener("click", (event) => {
    if (panel.hidden || event.target.closest(".nav__item--menu")) return;
    close();
  });

  fetch("data/sectors.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((sectors) => {
      const fragment = document.createDocumentFragment();
      sectors.forEach((sector) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = `sektorler.html#${sector.slug}`;
        link.textContent = sector.name;
        item.append(link);
        fragment.append(item);
      });
      list.replaceChildren(fragment);
    })
    .catch(() => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = "sektorler.html";
      link.textContent = "Tüm sektörler";
      item.append(link);
      list.replaceChildren(item);
    });
})();
