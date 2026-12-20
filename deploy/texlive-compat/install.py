"""Apply verified compatibility fixes to the pinned TeX Live 2026 image."""

import hashlib
from pathlib import Path

tree = Path('/usr/local/texlive/2026/texmf-dist/tex/latex')


def patch(relative, expected_hash, before, after):
    path = tree / relative
    original = path.read_bytes()
    if hashlib.sha256(original).hexdigest() != expected_hash:
        raise RuntimeError(f'Unexpected upstream version: {relative}; review compatibility patch')
    text = original.decode('utf-8')
    if text.count(before) != 1:
        raise RuntimeError(f'Unexpected patch context: {relative}')
    path.with_suffix('.sty.upstream').write_bytes(original)
    notice = '% Locally modified for the pinned Ayakaleaf TeX Live 2026 image.\n'
    notice += '% Original retained as .sty.upstream; changes documented in texlive-compat/README.md.\n'
    path.write_text(notice + text.replace(before, after), encoding='utf-8')
    print(f'Applied compatibility fix: {relative}')


# The 2026 kernel/amsthm already creates aliases for shared theorem counters.
# thmtools' older implementation must not create the same alias in advance.
patch(
    'thmtools/thm-autoref.sty',
    '1f3589fd7348185a73469ed1e521e4ac787cb28847c4e97d105f6f359be59735',
    r'  \ifthmt@hassibling' + '\n',
    r'  \ifdefined\newcounteralias\else\thmt@legacyautorefsetup\fi' + '\n}\n'
    + r'\newcommand\thmt@legacyautorefsetup{%' + '\n'
    + r'  \ifthmt@hassibling' + '\n',
)

# Modern array starts text tables without entering math mode. The old dollar
# sign in arydshln's table terminator incorrectly starts math at the table end.
patch(
    'arydshln/arydshln.sty',
    'f060747358436cd5c8c90364343929828e8a82e929e00f7b2cae3c1a30997370',
    r'\def\endtabular{\endarray $\egroup}',
    r'\def\endtabular{\endarray\egroup\UseTaggingSocket{tbl/hmode/end}}',
)
