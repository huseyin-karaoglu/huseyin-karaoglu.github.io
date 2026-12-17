(() => {
  const rail = document.querySelector("#sector-rail");
  const list = document.querySelector("#sector-list");
  const agent = document.querySelector("#agent");
  const label = document.querySelector("#agent-label");
  const title = document.querySelector("#agent-title");
  const controls = document.querySelector("#agent-controls");
  const tabs = document.querySelector("#department-tabs");
  const output = document.querySelector("#agent-output");
  const sectorSelect = document.querySelector("#sector-select");
  const departmentSelect = document.querySelector("#department-select");
  const meta = document.querySelector("#sector-meta");
  if (!rail || !list || !agent || !label || !title || !controls || !tabs || !output) return;

  const state = { sectors: [], selected: null, department: null };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const KIND = { saha: "SAHA", uygulama: "UYGULAMA", ornek: "ÖRNEK" };

  const el = (tag, props = {}, text) => {
    const node = document.createElement(tag);
    Object.assign(node, props);
    if (text) node.textContent = text;
    return node;
  };

  const setHash = (sector, department) => {
    const hash = department ? `${sector.slug}/${department.slug}` : sector.slug;
    history.replaceState(null, "", `#${hash}`);
  };

  const renderRail = () => {
    const fragment = document.createDocumentFragment();
    let group = "";
    state.sectors.forEach((sector) => {
      if (sector.group !== group) {
        group = sector.group;
        fragment.append(el("p", { className: "rail__group mono" }, group));
      }
      const button = el("button", { type: "button" }, sector.name);
      button.dataset.slug = sector.slug;
      button.setAttribute("aria-pressed", String(state.selected?.slug === sector.slug));
      button.addEventListener("click", () => selectSector(sector.slug));
      fragment.append(button);
    });
    rail.replaceChildren(fragment);
  };

  const renderSectorSelect = () => {
    if (!sectorSelect) return;
    const fragment = document.createDocumentFragment();
    state.sectors.forEach((sector) => {
      fragment.append(el("option", { value: sector.slug }, sector.name));
    });
    sectorSelect.replaceChildren(fragment);
    if (state.selected) sectorSelect.value = state.selected.slug;
  };

  const renderDepartmentSelect = () => {
    if (!departmentSelect) return;
    const fragment = document.createDocumentFragment();
    (state.selected?.departments || []).forEach((department) => {
      fragment.append(el("option", { value: department.slug }, department.name));
    });
    departmentSelect.replaceChildren(fragment);
    if (state.department) departmentSelect.value = state.department.slug;
  };

  const workCount = (sector) => sector.departments.reduce((total, department) => total + department.works.length, 0);

  const renderList = () => {
    const fragment = document.createDocumentFragment();
    state.sectors.forEach((sector, index) => {
      const row = el("article", { className: "sector-list__row" });
      row.append(el("span", { className: "mono" }, String(index + 1).padStart(2, "0")));

      const body = el("div");
      body.append(
        el("h3", {}, sector.name),
        el("p", {}, `${sector.departments.length} departman · ${workCount(sector)} iş kaydı — ${sector.departments.map((department) => department.name).join(" · ")}`)
      );
      row.append(body);

      const link = el("a", { href: `#${sector.slug}` }, "Sektörü aç →");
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

  const renderTabs = () => {
    const sector = state.selected;
    if (!sector) return;
    const fragment = document.createDocumentFragment();
    sector.departments.forEach((department) => {
      const button = el("button", { type: "button", className: "agent__tab", role: "tab" }, department.name);
      button.setAttribute("aria-selected", String(state.department?.slug === department.slug));
      button.setAttribute("aria-controls", "agent-output");
      button.append(el("span", { className: "agent__tab-count" }, String(department.works.length)));
      button.addEventListener("click", () => selectDepartment(department.slug));
      fragment.append(button);
    });
    tabs.replaceChildren(fragment);
  };

  const renderDepartment = () => {
    const sector = state.selected;
    const department = state.department;
    if (!sector || !department) return;
    output.replaceChildren(el("p", { className: "agent__intro" }, sector.line));

    const head = el("div", { className: "dept" });
    head.append(
      el("p", { className: "mono" }, `DEPARTMAN / ${sector.group}`),
      el("h3", {}, department.name),
      el("p", {}, department.summary)
    );
    output.append(head);

    const works = el("div", { className: "work-list" });
    department.works.forEach((work) => {
      const card = el("article", { className: `work work--${work.kind}` });
      const top = el("div", { className: "work__top" });
      top.append(
        el("span", { className: "work__kind" }, KIND[work.kind] || work.kind),
        el("h4", {}, work.title)
      );
      card.append(top, el("p", { className: "work__summary" }, work.summary));

      if (work.detail) {
        const details = el("details", { className: "work__details" });
        details.append(el("summary", {}, "Detay"), el("p", {}, work.detail));
        card.append(details);
      }

      const meta = el("p", { className: "work__meta" });
      if (work.evidence) meta.append(el("span", {}, work.evidence));
      if (work.link) {
        const linkText = work.evidence === "Depo" ? "Depoyu aç →" : "Uygulamayı aç →";
        const link = el("a", { href: work.link, rel: "noopener" }, linkText);
        meta.append(link);
      }
      if (meta.childElementCount) card.append(meta);
      works.append(card);
    });
    output.append(works);
    if (!reduce && output.animate) {
      output.animate(
        [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
        { duration: 180, easing: "ease-out" }
      );
    }
  };

  const selectDepartment = (slug, updateHash = true) => {
    const sector = state.selected;
    if (!sector) return;
    const department = sector.departments.find((item) => item.slug === slug) || sector.departments[0];
    if (!department) return;
    state.department = department;
    if (updateHash) setHash(sector, department);
    if (departmentSelect) departmentSelect.value = department.slug;
    renderTabs();
    renderDepartment();
  };

  const selectSector = (slug, departmentSlug) => {
    const sector = state.sectors.find((item) => item.slug === slug) || state.sectors[0];
    if (!sector) return;
    const department = sector.departments.find((item) => item.slug === departmentSlug) || sector.departments[0];
    state.selected = sector;
    state.department = department || null;
    if (department) setHash(sector, department);
    if (sectorSelect) sectorSelect.value = sector.slug;
    renderRail();
    renderDepartmentSelect();
    label.textContent = `SEKTÖR / ${sector.group}`;
    title.textContent = sector.name;
    controls.hidden = false;
    tabs.hidden = false;
    renderTabs();
    renderDepartment();
  };

  const readHash = () => {
    const [sectorSlug, departmentSlug] = location.hash.slice(1).split("/");
    return { sectorSlug, departmentSlug };
  };

  sectorSelect?.addEventListener("change", (event) => selectSector(event.target.value));
  departmentSelect?.addEventListener("change", (event) => selectDepartment(event.target.value));

  window.addEventListener("hashchange", () => {
    const { sectorSlug, departmentSlug } = readHash();
    if (sectorSlug && sectorSlug !== state.selected?.slug) selectSector(sectorSlug, departmentSlug);
    else if (departmentSlug && departmentSlug !== state.department?.slug) selectDepartment(departmentSlug, false);
  });

  fetch("data/sectors.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((sectors) => {
      state.sectors = sectors;
      if (meta) {
        const departments = sectors.reduce((total, sector) => total + sector.departments.length, 0);
        const works = sectors.reduce((total, sector) => total + workCount(sector), 0);
        meta.textContent = `${sectors.length} sektör · ${departments} departman · ${works} iş kaydı`;
      }
      renderSectorSelect();
      renderRail();
      renderList();
      const { sectorSlug, departmentSlug } = readHash();
      selectSector(sectorSlug || sectors[0].slug, departmentSlug);
    })
    .catch(() => {
      rail.replaceChildren(el("p", {}, "Sektör verisi yüklenemedi."));
      const link = el("a", { href: "data/sectors.json" }, "JSON dosyasını aç");
      list.replaceChildren(link);
    });
})();
