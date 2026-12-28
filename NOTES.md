# Edge-case notes

These notes document behaviour that `main.ts` already implements. They
were written by re-reading the code, not by changing it: the checker
works on raw bytes, so several cases that are tricky in text mode are
exact here.

## Lines end at LF only

- A line ends at byte `10` (LF) and nowhere else. That single rule
  decides every separator case below; there is no newline
  normalisation step.
- CR (`13`) is an ordinary ignored byte. A CRLF file therefore behaves
  exactly like the same file with the CRs removed: the CR before an LF
  neither opens nor closes a bracket and does not start a new line.
- VT (`11`), FF (`12`), NEL U+0085, LINE SEPARATOR U+2028 and
  PARAGRAPH SEPARATOR U+2029 are **not** line breaks here. They stay
  inside their LF-delimited line, so brackets on either side of one of
  them still belong to the same verdict. Splitting on them (as some
  text APIs do) would change the number of output lines.
- NUL (`0`) is likewise an ignored byte inside a line, not a string
  terminator, because the input is read as a `Buffer`.
- Empty lines are real lines: a leading LF, two consecutive LFs, or a
  trailing empty line each emit a verdict. An empty line has an empty
  stack, so it is `true`.
- The brief guarantees a trailing LF, so the last verdict is emitted
  at that LF. The guard after the loop only covers a hypothetical
  final line without LF; it does not invent an extra line when the
  file already ends with LF, and an empty file emits nothing.

## Only six ASCII bytes count

- Openers are `(` `40`, `[` `91`, `{` `123`; closers are `)` `41`,
  `]` `93`, `}` `125`. Every other byte is ignored wherever it stands.
- Quotes, backslashes, comment markers and angle brackets have no
  special meaning: a bracket inside quotes still counts, and a
  backslash does not escape the bracket after it.
- A closer with nothing open, or whose kind does not match the most
  recent opener (crossing kinds such as `([)]`), makes the whole line
  `false`. The rest of that line is then skipped except for finding
  its LF, so later brackets on the same line cannot revive it.
- Any opener still open at LF also makes the line `false`. The stack
  is reset per line, so an unclosed bracket never leaks into the next
  line's verdict.

## Deep nesting is iterative

- Nesting is tracked with an explicit `Uint8Array` stack of expected
  closers, not with recursion or a call stack. Depth therefore does
  not risk a stack-overflow error: 10,800-deep nesting (and far
  deeper, up to the line-length bound) is handled by the same loop.
- The stack is sized for a 1,000,000-byte line, so even a line made
  entirely of openers fits. Each opener pushes exactly one expected
  closer byte; each matching closer pops one.
- Because the stack stores the *expected closer*, crossing kinds are
  detected by a single byte comparison at the top of the stack.

## Byte-level UTF-8 safety

- Every byte of a multi-byte UTF-8 character is `>= 128`. None of
  those bytes can equal LF (`10`) or any of the six ASCII bracket
  bytes, so scanning bytes never splits a character into a false
  bracket or a false line break.
- Unicode look-alike brackets (for example fullwidth `（` `）`),
  emoji, other scripts, combining marks and a UTF-8 BOM are therefore
  ignored automatically, without any decoding step.
- Invalid or truncated UTF-8 is also harmless for the same reason:
  bytes `>= 128` are ignored, and ASCII bracket/LF bytes keep their
  meaning regardless of surrounding bytes. No decoder can throw or
  substitute replacement characters into the verdict path.

## Output shape

- One lowercase `true` or `false` line per input line, in order,
  each terminated by LF. Output size is preallocated at six bytes per
  input byte plus one spare line, an upper bound because every verdict
  needs at least one input byte (its LF) except a hypothetical final
  unterminated line.
