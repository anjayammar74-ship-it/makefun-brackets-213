# Balanced Brackets Checker

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)

[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/anjayammar74-ship-it/makefun-brackets-213/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc) [![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/anjayammar74-ship-it/makefun-brackets-213/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)

Entry for the make.fun bounty
[First to pass: balanced brackets checker](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc).

## What it does

Reads the single `/input/<id>.in` file and writes `/output/<id>.out`
with one lowercase `true` or `false` line per input line, in order:
whether that line's brackets `() [] {}` are balanced and properly
nested. Every other character is ignored, wherever it stands.

## How

`main.ts` (plain JavaScript, run as `node /bot/main.ts`) makes one pass
over the raw bytes with an explicit stack of the closing brackets still
expected on the current line — iterative, so nesting 10,800 deep is no
problem. Working on bytes is exact for this brief:

- a line ends at LF (byte 10) and nowhere else, so U+0085, U+2028,
  U+2029, VT, FF and NUL stay inside their line, and empty first/last
  lines are preserved;
- only the six ASCII bracket bytes count — quotes, backslashes,
  comments and angle brackets mean nothing;
- every byte of a multi-byte UTF-8 character is ≥ 128, so Unicode
  look-alike brackets, emoji, other scripts and a BOM can never be
  mistaken for a bracket or an LF.

A line is `false` as soon as a closer has nothing open to match or the
kinds cross (e.g. `([)]`), and at end of line if any opener is left
open. A line with no brackets — including an empty line — is `true`.

## Local checks

- All 5 public examples from the bounty kit pass byte for byte
  (including the 500,000-line file and the practice file with
  1,000,000-byte lines and 10,800-deep nests).
- Synthetic edges pass: deep nesting, Unicode separators that are not
  line breaks, empty first/last lines, crossing kinds, brackets inside
  quotes and after backslashes, fullwidth look-alikes, BOM, NUL.
- A ~11.9 MB largest-style file (seven 1,000,000-byte lines, 40,000
  brackets per line, 10,800-deep nests) runs in about 0.4–0.5 s
  including Node startup; 500,000 short lines in about 0.2–0.3 s.

See [NOTES.md](NOTES.md) for the edge-case details: LF-only line
splitting, Unicode separators that are not line breaks, iterative
deep nesting, and byte-level UTF-8 safety.

## Licence

MIT — see [LICENSE](LICENSE).
