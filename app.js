let cues = [],
  anchors = [],
  rows = [],
  index = 0,
  loadId = 0;
function draw() {
  const filtered = rows.filter((c) => !$("only").checked || c.overlap);
  $("count").textContent = `${filtered.length} cues · page ${index + 1}`;
  $("prev").disabled = !index;
  $("next").disabled = (index + 1) * 60 >= filtered.length;
  $("list").innerHTML = filtered
    .slice(index * 60, index * 60 + 60)
    .map(
      (c) =>
        `<tr><td><button data-id="${c.id}">#${c.id}</button></td><td>${stamp(c.start, true)}</td><td>${c.shift > 0 ? "+" : ""}${c.shift} ms</td><td dir="auto">${c.overlap ? "⚠ " : ""}${esc(c.text)}</td></tr>`,
    )
    .join("");
}
function apply(next, data = cues) {
  try {
    const adjusted = inspectCues(retime(data, next));
    anchors = next;
    cues = data;
    rows = adjusted;
    index = 0;
    message();
    $("anchors").innerHTML =
      anchors
        .map(
          ({ x, y }, i) =>
            `<div class="split mono"><span>${x / 1000}s → ${y / 1000}s</span><button data-remove="${i}" aria-label="Remove anchor ${i + 1}">×</button></div>`,
        )
        .join("") || "No adjustment";
    const peak = rows.reduce((n, c) => Math.max(n, Math.abs(c.shift)), 0);
    $("stats").innerHTML = stats({
      Anchors: anchors.length,
      "Max start shift": peak + " ms",
      "Overlapping starts": rows.filter((c) => c.overlap).length,
    });
    const end = Math.max(1, cues.at(-1).end, anchors.at(-1)?.x || 0);
    const points = [0, ...anchors.map((a) => a.x), end].map((x) => [
      x,
      mapTime(x, anchors) - x,
    ]);
    const limit = Math.max(1, ...points.map((p) => Math.abs(p[1])));
    const coords = points.map(([x, d]) => [
      20 + (600 * x) / end,
      70 - (40 * d) / limit,
    ]);
    $("plot").innerHTML =
      `<svg viewBox="0 0 640 130" role="img" aria-label="Offset over original time"><path d="M20 70H620" stroke="#beaacf" stroke-dasharray="5 5"/><text x="20" y="19" fill="#6938a4" font-size="13">Offset (ms) · ±${limit}</text><polyline points="${coords.join(" ")}" fill="none" stroke="#7036a3" stroke-width="3"/>${coords
        .slice(1, -1)
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ab3f72"/>`)
        .join(
          "",
        )}<text x="620" y="124" fill="#6938a4" text-anchor="end">${end / 1000} s</text></svg>`;
    draw();
    return true;
  } catch (e) {
    message(e.message + " Previous timings retained.");
    return false;
  }
}
$("list").onclick = (e) => {
  const c = cues[e.target.dataset.id - 1];
  if (c) {
    $("from").value = c.start / 1000;
    $("to").value = rows[c.id - 1].start / 1000;
    $("to").focus();
  }
};
$("add").onclick = () => {
  const x = Math.round($("from").valueAsNumber * 1000),
    y = Math.round($("to").valueAsNumber * 1000);
  apply(
    [...anchors.filter((a) => a.x !== x), { x, y }].sort((a, b) => a.x - b.x),
  );
};
$("anchors").onclick = (e) => {
  if (e.target.dataset.remove)
    apply(anchors.filter((a, i) => i !== Number(e.target.dataset.remove)));
};
$("clear").onclick = () => apply([]);
$("only").onchange = () => {
  index = 0;
  draw();
};
$("next").onclick = () => {
  index++;
  draw();
};
$("prev").onclick = () => {
  index--;
  draw();
};
$("sample").onclick = () => {
  loadId++;
  $("only").checked = false;
  apply(
    [
      { x: 5000, y: 5400 },
      { x: 18000, y: 19150 },
      { x: 35000, y: 34750 },
    ],
    [
      "The tide has turned.",
      "We can cross at low water.",
      "Take the lantern.",
      "Stay close to the wall.",
      "There’s the old ferry.",
      "Right on time.",
    ].map((text, i) => ({
      start: 5000 + i * 6000,
      end: 8100 + i * 6000,
      text,
      id: i + 1,
    })),
  );
  $("mode").textContent = "Example";
};
$("load").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = "";
  const id = ++loadId;
  try {
    if (file.size > 5 * 1024 ** 2) throw Error("Limit 5 MiB.");
    const text = new TextDecoder("utf-8", { fatal: true }).decode(
      await file.arrayBuffer(),
    );
    if (id !== loadId) return;
    const data = parse(text);
    $("only").checked = false;
    if (apply([], data)) {
      $("mode").textContent = "Local captions";
      $("from").value = $("to").value = cues[0].start / 1000;
    }
  } catch (err) {
    if (id === loadId) message(err.message + " Previous captions retained.");
  }
};
const player = $("player");
$("video").onclick = () => $("film").click();
$("film").onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (player.src) URL.revokeObjectURL(player.src);
  player.hidden = false;
  $("clock").disabled = true;
  player.src = URL.createObjectURL(file);
  e.target.value = "";
};
player.onloadedmetadata = () => {
  $("clock").disabled = false;
};
player.onerror = () =>
  message("Unsupported media. Try a browser-playable MP4 or audio file.");
$("clock").onclick = () => {
  $("to").value = player.currentTime.toFixed(3);
};
for (const ext of ["srt", "vtt"])
  $(ext).onclick = () => save("adjusted." + ext, encode(rows, ext === "vtt"));
$("sample").click();
