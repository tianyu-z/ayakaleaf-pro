# TeX Live 2026 compatibility fixes

These local fixes target only the distribution pinned in `../Dockerfile`.
They do not alter project files. The installer verifies upstream SHA-256 hashes
and fails on a different package version, so image upgrades require review.
Original package files, including their license notices, remain beside the
modified files with the suffix `.sty.upstream`.

## thmtools 0.76 and LaTeX 2026 counter aliases

The firstaid patch for amsthm now calls the kernel's `newcounteralias` when
declaring a theorem sharing another theorem's counter. Older thmtools creates
that alias first, then passes the alias itself to amsthm. This fails with
`Command \c@theorem already defined`, even for valid declarations.

The local modification retains autoref names but skips the legacy alias setup
when the kernel provides `newcounteralias`. Older-kernel behavior remains in a
separate helper. This is a local compatibility change, not an upstream release.

## arydshln 1.76 and modern array

The old arydshln table terminator closes math mode with `$`, while this version
of array no longer enters math mode for text tables. A minimal `tabular*` then
fails at its end with `Extra }, or forgotten $` and related errors.

The local modification uses the current array text-table terminator, preserving
the arydshln endarray implementation and the table tagging end socket. This
addresses ordinary untagged tables; it does not establish tagged-PDF support
for arydshln.

## Validation

Reproduced both failures independently with minimal standard LaTeX documents.
After the fixes, shared-counter theorem declarations (including section resets,
`autoref`, and restatable theorems) and `arydshln` `tabular` / `tabular*` /
`tabu` tables compile cleanly with stop-on-first-error enabled.
