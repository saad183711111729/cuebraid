"use strict";
const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
function save(name, content, type = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function message(text = "") {
  $("alert").textContent = text;
}
function stats(values) {
  return Object.entries(values)
    .map(
      ([k, v]) =>
        `<div class="stat"><small>${esc(k)}</small><b>${esc(v)}</b></div>`,
    )
    .join("");
}
