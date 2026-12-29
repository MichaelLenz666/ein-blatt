"""Platt, fast Englisch: liest platt.txt, ein Wort je Tag ab dem 30. Dezember 2026."""
import datetime
from pathlib import Path
P, thema, tag = {}, None, datetime.date(2026, 12, 30)
for z in Path(__file__).with_suffix('.txt').read_text().splitlines():
    if z.startswith('## '):
        thema = z[3:].split('|')
        assert not P or tag.weekday() == 0, (tag, z)
    elif z and z[0] != '#':
        P[str(tag)] = thema + z.split('|')
        assert len(P[str(tag)]) == 9, z
        tag += datetime.timedelta(1)
assert str(tag) == '2027-12-30', tag
