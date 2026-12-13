const fs = require("node:fs"),
  assert = require("node:assert/strict");
for (const file of fs.readdirSync(".", { recursive: true })) {
  if (file.split(/[\\/]/).includes(".git") || !fs.statSync(file).isFile())
    continue;
  const s = fs.readFileSync(file, "utf8");
  assert(
    !/(?:gh[pousr]_|github_pat_)[a-z\d_]{30,}|AKIA[A-Z0-9]{16}|-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----|\/(?:Users|home)\/[\w.-]+\//i.test(
      s,
    ),
    file,
  );
  if (/^(core|app|common)\.js$/.test(file))
    assert(
      !/\b(fetch|WebSocket|eval|XMLHttpRequest|sendBeacon|localStorage|document\.cookie)\b/.test(
        s,
      ),
      file,
    );
}
assert(fs.readFileSync("index.html", "utf8").includes("connect-src 'none'"));
console.log("Source privacy checks passed");
