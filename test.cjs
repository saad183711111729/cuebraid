const { parse, retime, mapTime, inspectCues, encode } = require("./core"),
  test = require("node:test"),
  a = require("node:assert/strict");
const text = "1\r\n00:00:01,000 --> 00:00:03,000\r\n你好\r\nhello",
  c = parse(text);
test("Unicode multiline roundtrip", () => {
  for (const v of [true, false]) a.deepEqual(parse(encode(c, v)), c);
});
test("interpolation and both tails", () => {
  const anchors = [
    { x: 1000, y: 1300 },
    { x: 3000, y: 3700 },
    { x: 4000, y: 4500 },
  ];
  a.deepEqual(
    [0, 2000, 3500, 5000].map((t) => mapTime(t, anchors)),
    [300, 2500, 4100, 5500],
  );
});
test("prevent reversal and negative times", () => {
  a.throws(() =>
    retime(c, [
      { x: 3, y: 5 },
      { x: 4, y: 5 },
    ]),
  );
  a.throws(() => retime(c, [{ x: 7000, y: 10 }]));
});
test("reject unsupported markup", () => a.throws(() => parse(text + "<b>")));
test("nested overlaps", () =>
  a.deepEqual(
    inspectCues([
      { start: 0, end: 50 },
      { start: 1, end: 2 },
      { start: 3, end: 9 },
    ]).map((c) => c.overlap),
    [false, true, true],
  ));
test("single anchor moves both edges", () =>
  a.equal(retime(c, [{ x: 0, y: 15 }])[0].end, 3015));
