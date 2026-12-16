(() => {
  const rail = document.querySelector("#sector-rail");
  const list = document.querySelector("#sector-list");
  const agent = document.querySelector("#agent");
  const label = document.querySelector("#agent-label");
  const title = document.querySelector("#agent-title");
  const controls = document.querySelector("#agent-controls");
  const output = document.querySelector("#agent-output");
  const scan = document.querySelector("#scan");
  const sectorSelect = document.querySelector("#sector-select");
  if (!rail || !list || !agent || !label || !title || !controls || !output || !scan) return;

  const state = { sectors: [], selected: null, queue: [] };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = (tag, props = {}, text) => {
    const node = document.createElement(tag);
    Object.assign(node, props);
    if (text) node.textContent = text;
    return node;
  };

  const setHash = (slug) => {
    history.replaceState(null, "", `#${slug}`);
  };

  const renderRail = () => {
    const fragment = document.createDocumentFragment();
    state.sectors.forEach((sector) => {
      const button = el("button", { type: "button" }, sector.name);
      button.dataset.slug = sector.slug;
      button.setAttribute("aria-pressed", String(state.selected?.slug === sector.slug));
      button.addEventListener("click", () => selectSector(sector.slug));
      fragment.append(button);
    });
    rail.replaceChildren(fragment);
  };

  const renderSelect = () => {
    if (!sectorSelect) return;
    const fragment = document.createDocumentFragment();
    state.sectors.forEach((sector) => {
      const option = el("option", { value: sector.slug }, sector.name);
      fragment.append(option);
    });
    sectorSelect.replaceChildren(fragment);
  };

  const renderList = () => {
    const fragment = document.createDocumentFragment();
    state.sectors.forEach((sector, index) => {
      const row = el("article", { className: "sector-list__row" });
      row.append(el("span", { className: "mono" }, String(index + 1).padStart(2, "0")));

      const body = el("div");
      body.append(
        el("h3", {}, sector.name),
        el("p", {}, `${sector.project.title} — ${sector.line}`)
      );
      row.append(body);

      const link = el("a", { href: `#${sector.slug}` }, "Bu sektörle başla →");
      link.addEventListener("click", (event) => {
        event.preventDefault();
        selectSector(sector.slug);
        agent.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
      row.append(link);
      fragment.append(row);
    });
    list.replaceChildren(fragment);
  };

  const renderAgent = () => {
    const sector = state.selected;
    if (!sector) return;
    label.textContent = `SEKTÖR / ${sector.name}`;
    title.textContent = sector.project.title;
    controls.hidden = false;
    output.replaceChildren(el("p", { className: "agent__intro" }, sector.line));
    scan.disabled = false;
    scan.textContent = "Üç fırsatı tara";
  };

  const renderQueue = () => {
    output.replaceChildren(el("p", { className: "mono" }, "3 FIRSAT · birini seç"));
    const queue = el("div", { className: "queue" });
    state.queue.forEach((sector, index) => {
      const item = el("article", { className: "queue__item" });
      item.append(
        el("p", { className: "mono" }, `0${index + 1} / ${sector.group}`),
        el("h3", {}, sector.project.title),
        el("p", {}, `${sector.name} — ${sector.project.problem}`)
      );
      const button = el("button", { type: "button", className: "btn btn--ghost" }, "Bu fırsatı brief'e çevir");
      button.addEventListener("click", () => renderBrief(sector));
      item.append(button);
      queue.append(item);
    });
    output.append(queue);
  };

  const scanSector = () => {
    const sector = state.selected;
    if (!sector) return;
    scan.disabled = true;
    output.replaceChildren(el("p", { className: "mono" }, "TARANIYOR · sektör verisi · benzer örüntüler"));
    const delay = reduce ? 0 : 650;

    window.setTimeout(() => {
      const same = state.sectors.filter((item) => item.slug !== sector.slug && item.pattern === sector.pattern);
      const fill = state.sectors.filter((item) => item.slug !== sector.slug && item.pattern !== sector.pattern);
      state.queue = [sector, ...same, ...fill].slice(0, 3);
      renderQueue();
      scan.disabled = false;
      scan.textContent = "Yeniden tara";
    }, delay);
  };

  const renderBrief = (sector) => {
    const size = document.querySelector("#company-size")?.value || "orta";
    const maturity = document.querySelector("#data-maturity")?.value || "orta";
    const project = sector.project;
    const phases = [
      ["Gün 1–3", "Veri envanteri ve baseline", maturity === "hazir"
        ? "Mevcut veri setini dondur, tek metrik baseline çıkar."
        : "Hangi veri var, hangi alan eksik; manuel baseline çıkar."],
      ["Gün 4–7", "MVP modeli", size === "buyuk"
        ? "Tek hat veya şube yerine iki lokasyonda pilot."
        : "Tek lokasyonda dar kapsam."],
      ["Gün 8–11", "Saha doğrulaması", "Model çıktısını saha ekibiyle karşılaştır; yanlış alarmı say."],
      ["Gün 12–14", "KPI ve karar", `${project.kpi} Ölçülen değerle devam/durdur kararı.`]
    ];

    label.textContent = `BRIEF / ${sector.name}`;
    title.textContent = project.title;
    output.replaceChildren();
    const brief = el("article", { className: "brief" });
    brief.append(
      el("p", { className: "mono" }, "PILOT BRIEF · 2 HAFTA"),
      el("h3", {}, project.title),
      el("p", { className: "brief__meta" }, `Etki ${project.impact}/5 · Efor ${project.effort}/5 · ${size} · veri: ${maturity}`),
      el("h3", {}, "Problem"),
      el("p", {}, project.problem),
      el("h3", {}, "Yaklaşım"),
      el("p", {}, project.approach),
      el("h3", {}, "Veri"),
      el("p", {}, project.data),
      el("h3", {}, "2 haftalık pilot")
    );

    const ol = el("ol");
    phases.forEach(([day, heading, body]) => {
      const item = el("li");
      item.append(el("strong", {}, `${day} — ${heading}: `), document.createTextNode(body));
      ol.append(item);
    });

    brief.append(
      ol,
      el("h3", {}, "KPI"),
      el("p", {}, project.kpi),
      el("h3", {}, "Guardrail"),
      el("p", {}, project.guardrail),
      el("h3", {}, "Risk"),
      el("p", {}, project.risk),
      el("h3", {}, "Stack"),
      el("p", {}, project.stack)
    );

    const actions = el("div", { className: "brief__actions" });
    const print = el("button", { type: "button", className: "btn btn--solid" }, "Yazdır / PDF");
    print.addEventListener("click", () => window.print());
    const copy = el("button", { type: "button", className: "btn btn--ghost" }, "Bağlantıyı kopyala");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        copy.textContent = "Kopyalandı";
      } catch {
        copy.textContent = "Kopyalanamadı";
      }
    });
    actions.append(print, copy);
    brief.append(actions);
    output.append(brief);
  };

  const selectSector = (slug) => {
    const sector = state.sectors.find((item) => item.slug === slug) || state.sectors[0];
    if (!sector) return;
    state.selected = sector;
    state.queue = [];
    setHash(sector.slug);
    if (sectorSelect) sectorSelect.value = sector.slug;
    renderRail();
    renderAgent();
  };

  scan.addEventListener("click", scanSector);
  sectorSelect?.addEventListener("change", (event) => selectSector(event.target.value));

  window.addEventListener("hashchange", () => {
    const slug = location.hash.slice(1);
    if (slug && slug !== state.selected?.slug) selectSector(slug);
  });

  fetch("data/sectors.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((sectors) => {
      state.sectors = sectors;
      renderList();
      renderSelect();
      const initial = location.hash.slice(1);
      selectSector(initial || sectors[0].slug);
    })
    .catch(() => {
      rail.replaceChildren(el("p", {}, "Sektör verisi yüklenemedi."));
      const link = el("a", { href: "data/sectors.json" }, "JSON dosyasını aç");
      list.replaceChildren(link);
    });
})();
