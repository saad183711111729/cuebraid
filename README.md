# Cuebraid

Repair changing subtitle drift with local video anchors, piecewise time mapping and an overlap audit. Export SRT or WebVTT.

![Cuebraid running with sample data](preview.png)

## Start in a minute

Download the source ZIP from **Code → Download ZIP**, extract it and open `index.html` in a current desktop Chrome or Edge browser. Keep the files together. No account, build step, package install or server required. Refreshing clears your session.

## Match captions to local media

1. Open plain UTF-8 SRT or WebVTT, then add optional audio or video in a format your browser plays. Pause on the first spoken word.
2. Pick the cue number and press **Use player time**, or enter seconds directly. **Set anchor** inserts a point or replaces one at the same original timestamp.
3. Repeat near the end and where drift changes. The line shows offset over original time. Review overlapping starts, then save. Export includes all cues, even with a filter active.

One point applies a constant shift. Between points, original start and end times are independently interpolated with millisecond rounding. Outside the range, the nearest offset persists. Non-increasing anchors, negative results and collapsed cues are rejected. The last accepted timings remain available after an error.

### Boundaries

Up to 100 anchors, 50,000 cues and 5 MiB of captions. Use ascending cues with optional numeric IDs, ordinary text and blank lines between cues. Output is renumbered. Tags, angle brackets, cue settings, nonnumeric IDs, notes and style blocks are unsupported. This edits timing only. It does not detect speech or render subtitles over video.

## Verify or contribute

With Node.js 22 or 24, run `node --test test.cjs` and `node scan.cjs` in the extracted directory. The checks use built-in modules. To host a copy, serve this directory as static files over HTTPS. No server-side code or environment variables are needed.

See [Contributing](CONTRIBUTING.md), [security and privacy](SECURITY.md), [licenses](DEPENDENCIES.md) and the [change log](CHANGELOG.md).

Foldframe is the project label. Development included AI assistance. Released under the [MIT license](LICENSE).
