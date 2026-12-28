// Balanced brackets checker — make.fun first-to-pass bounty.
//
// Reads the single /input/<id>.in file and writes /output/<id>.out with
// one lowercase "true" or "false" line per input line, in order.
//
// Method: one pass over the raw bytes with an explicit stack of the
// closing brackets still expected (iterative, so nesting 10,800 deep
// or more is fine). Working on bytes is exact here:
//   - a line ends at LF (byte 10) and nowhere else, so U+0085, U+2028,
//     U+2029, VT, FF, NUL and every other separator stay inside their
//     line, and empty first/last lines are preserved;
//   - only the six ASCII bytes ( ) [ ] { } count, wherever they stand
//     (quotes, backslashes, comments and angle brackets mean nothing);
//   - every byte of a multi-byte UTF-8 character is >= 128, so Unicode
//     look-alike brackets, emoji, scripts and a BOM can never be
//     mistaken for one of the six or for an LF.
const fs = require("fs");
const path = require("path");

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputName = fs
  .readdirSync(inputDir)
  .filter((name) => name.endsWith(".in"))
  .sort()[0];
const id = inputName.slice(0, -3);
const data = fs.readFileSync(path.join(inputDir, inputName));

// Expected closers for the brackets open on the current line. A line is
// at most 1,000,000 bytes, so this stack can never overflow.
const stack = new Uint8Array(1000001);
let sp = 0;
let ok = true;

// At most one "false\n" (6 bytes) per input byte plus one spare line.
const out = Buffer.allocUnsafe(6 * (data.length + 1));
let op = 0;

function emitVerdict() {
  if (ok && sp === 0) {
    out.write("true\n", op);
    op += 5;
  } else {
    out.write("false\n", op);
    op += 6;
  }
  sp = 0;
  ok = true;
}

for (let i = 0; i < data.length; i++) {
  const b = data[i];
  if (b === 10) {
    // LF: the only line ending. An empty line (also first or last)
    // reaches here with an empty stack and is balanced.
    emitVerdict();
  } else if (!ok) {
    // This line is already unbalanced; only its LF still matters.
    continue;
  } else if (b === 40) {
    stack[sp++] = 41; // ( expects )
  } else if (b === 91) {
    stack[sp++] = 93; // [ expects ]
  } else if (b === 123) {
    stack[sp++] = 125; // { expects }
  } else if (b === 41 || b === 93 || b === 125) {
    if (sp > 0 && stack[sp - 1] === b) {
      sp--;
    } else {
      // A closer with nothing open, or kinds crossing like ([)].
      ok = false;
    }
  }
  // Every other byte is ignored entirely.
}

// The brief guarantees a trailing LF, so the last verdict was already
// emitted; this only guards a hypothetical final line without one.
if (data.length > 0 && data[data.length - 1] !== 10) {
  emitVerdict();
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, id + ".out"), out.subarray(0, op));
