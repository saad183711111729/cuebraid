"use strict";
function parse(text) {
  const parts = text
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .split(/\n[ \t]*\n+/);
  if (parts[0] === "WEBVTT") parts.shift();
  if (!parts.length || parts.length > 50000)
    throw Error("Expected 1–50,000 plain cues");
  const time = (s) => {
    const m = /^(?:(\d{2,4}):)?([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(s);
    if (!m) throw Error("Bad timestamp");
    return (
      ((Number(m[1] || 0) * 60 + Number(m[2])) * 60 + Number(m[3])) * 1000 +
      Number(m[4])
    );
  };
  return parts.map((part, i) => {
    const lines = part.split("\n");
    if (/^\d+$/.test(lines[0])) lines.shift();
    const pair = lines
      .shift()
      .trim()
      .split(/[ \t]+-->[ \t]+/);
    if (
      pair.length !== 2 ||
      !lines.length ||
      lines.some((l) => /-->|[<>]/.test(l))
    )
      throw Error(
        "Use plain captions without tags or settings. Check cue " + (i + 1),
      );
    const start = time(pair[0]),
      end = time(pair[1]);
    if (start >= end) throw Error("End must follow start at cue " + (i + 1));
    return { start, end, text: lines.join("\n"), id: i + 1 };
  });
}
function mapTime(t, anchors) {
  if (!anchors.length) return t;
  const hi = anchors.findIndex((a) => a.x > t);
  if (hi < 1) {
    const a = hi === 0 ? anchors[0] : anchors.at(-1);
    return t + a.y - a.x;
  }
  const l = anchors[hi - 1],
    r = anchors[hi];
  return Math.round(l.y + ((t - l.x) * (r.y - l.y)) / (r.x - l.x));
}
function retime(cues, anchors) {
  if (
    anchors.length > 100 ||
    anchors.some(
      ({ x, y }, i) =>
        ![x, y].every((n) => Number.isSafeInteger(n) && n >= 0 && n < 36e9) ||
        (i && (x <= anchors[i - 1].x || y <= anchors[i - 1].y)),
    )
  )
    throw Error("Use up to 100 anchors with strictly increasing times.");
  let last = -1;
  return cues.map((c) => {
    if (c.start < last)
      throw Error("Sort the source cues by start time first.");
    last = c.start;
    const start = mapTime(c.start, anchors),
      end = mapTime(c.end, anchors);
    if (start < 0 || end <= start || end >= 36e9)
      throw Error(
        "This would move cue " +
          c.id +
          " outside the time range or collapse it.",
      );
    return { ...c, start, end, shift: start - c.start };
  });
}
function inspectCues(cues) {
  let latest = -1;
  return cues.map((c) => {
    const overlap = c.start < latest;
    latest = Math.max(latest, c.end);
    return { ...c, overlap };
  });
}
function stamp(ms, vtt = false) {
  return (
    [
      Math.floor(ms / 3600000),
      Math.floor(ms / 60000) % 60,
      Math.floor(ms / 1000) % 60,
    ]
      .map((n) => String(n).padStart(2, "0"))
      .join(":") +
    (vtt ? "." : ",") +
    String(ms % 1000).padStart(3, "0")
  );
}
function encode(rows, vtt) {
  return (
    (vtt ? "WEBVTT\n\n" : "") +
    rows
      .map(
        (c, i) =>
          `${i + 1}\n${stamp(c.start, vtt)} --> ${stamp(c.end, vtt)}\n${c.text}`,
      )
      .join("\n\n") +
    "\n"
  );
}
if (typeof module !== "undefined")
  module.exports = { parse, retime, mapTime, inspectCues, encode };
