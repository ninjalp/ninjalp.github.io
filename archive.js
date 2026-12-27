// YYYY-MM__Title__Event.pdf or a plain file name. All file links also work without JS.
(() => {
  const archive = document.getElementById("archive");
  const list = [...archive.children];
  const dateFormat = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
  const display = text => text.replace(/_/g, " ").trim();
  const dated = [];
  for (const row of list) {
    const parts = row.dataset.name.split("__");
    const match = parts[0].match(/^(\d{4})-(0[1-9]|1[0-2])$/);
    const hasDate = match && parts.length > 1;
    if (hasDate) {
      row.dataset.month = parts.shift();
      const time = document.createElement("time");
      time.dateTime = row.dataset.month;
      time.textContent = dateFormat.format(new Date(time.dateTime + "-01T00:00:00Z"));
      row.prepend(time);
      dated.push(row);
    }
    row.querySelector(".entry a").textContent = display(parts.shift()) || row.dataset.name;
    row.querySelector(".venue").textContent = display(parts.join(" "));
  }
  dated.sort((a, b) => b.dataset.month.localeCompare(a.dataset.month));
  if (dated.length) {
    archive.prepend(...dated);
    document.getElementById("recent").hidden = false;
    const updates = document.getElementById("updates");
    for (const row of dated.slice(0, 3)) {
      const recent = document.createElement("li");
      const details = document.createElement("div");
      const venue = row.querySelector(".venue").textContent;
      details.append(row.querySelector(".type").textContent + " · ", row.querySelector(".entry a").cloneNode(true));
      if (venue) details.append(" · " + venue);
      recent.append(row.querySelector("time").cloneNode(true), details);
      updates.append(recent);
    }
  }
  const recents = document.getElementById("updates");
  const ordered = [...recents.children].sort((a, b) =>
    b.querySelector("time").dateTime.localeCompare(a.querySelector("time").dateTime));
  recents.replaceChildren(...ordered.slice(0, 3));
  document.getElementById("recent").hidden = ordered.length === 0;
  for (const thumb of document.querySelectorAll(".thumb")) {
    const disclosure = document.getElementById(thumb.getAttribute("aria-controls"));
    if (!disclosure) continue;
    thumb.addEventListener("click", () => {
      disclosure.open = !disclosure.open;
      if (disclosure.open) disclosure.scrollIntoView({block: "nearest"});
    });
    disclosure.addEventListener("toggle", () => thumb.setAttribute("aria-expanded", String(disclosure.open)));
  }
  const filters = document.getElementById("filters");
  if (new Set(list.map(row => row.dataset.kind)).size > 1) {
    filters.hidden = false;
    for (const button of filters.querySelectorAll("button")) {
      button.addEventListener("click", () => {
        const selected = button.dataset.filter;
        for (const item of filters.querySelectorAll("button")) item.setAttribute("aria-pressed", item === button);
        for (const row of list) row.hidden = selected !== "all" && row.dataset.kind !== selected;
      });
    }
  }
})();
