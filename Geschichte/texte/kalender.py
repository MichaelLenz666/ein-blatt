"""Das Tagesdatum im römischen Kalender und im französischen Revolutionskalender.

Der Revolutionskalender beginnt sein Jahr am Tag des Herbstäquinoktiums in Paris. Das ist die einzige Regel,
die je galt; die Schaltregel von Romme (dann alles einen Tag früher) wurde nie Gesetz.
Tagesnamen: texte/revolution.txt, je Monat 30 Namen in der Form Französisch=Deutsch."""
import datetime
from pathlib import Path

NEUJAHR = {235: datetime.date(2026, 9, 23), 236: datetime.date(2027, 9, 23), 237: datetime.date(2028, 9, 22)}
MONATE = []
for z in (Path(__file__).parent / 'revolution.txt').read_text().split('\n'):
    if z:
        m, n = z.split(': ', 1)
        MONATE.append((m, [x.split('=') for x in n.split('; ')]))
ERGAENZUNG = [('la Vertu', 'Tag der Tugend'), ('le Génie', 'Tag des Geistes'), ('le Travail', 'Tag der Arbeit'),
              ('l’Opinion', 'Tag der Meinung'), ('les Récompenses', 'Tag der Belohnungen'), ('la Révolution', 'Tag der Revolution')]
# Akkusativ und Ablativ Plural der Monatsadjektive
LATEIN = [('Ianuarias', 'Ianuariis'), ('Februarias', 'Februariis'), ('Martias', 'Martiis'), ('Apriles', 'Aprilibus'),
          ('Maias', 'Maiis'), ('Iunias', 'Iuniis'), ('Iulias', 'Iuliis'), ('Augustas', 'Augustis'), ('Septembres', 'Septembribus'),
          ('Octobres', 'Octobribus'), ('Novembres', 'Novembribus'), ('Decembres', 'Decembribus')]
ZAHL = [(100, 'C'), (90, 'XC'), (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]

def roemisch(n):
    o = ''
    for w, z in ZAHL:
        while n >= w: o += z; n -= w
    return o

def rom(D):
    """z. B. 31.12. = pridie Kalendas Ianuarias. Gezählt wird rückwärts, Anfangs- und Endtag eingeschlossen."""
    lang = D.month in (3, 5, 7, 10)
    non, id_ = (7, 15) if lang else (5, 13)
    m = D.month - 1
    if D.day == 1: ziel, rest = ('Kalendas', 'Kalendis'), 1
    elif D.day <= non: ziel, rest = ('Nonas', 'Nonis'), non - D.day + 1
    elif D.day <= id_: ziel, rest = ('Idus', 'Idibus'), id_ - D.day + 1
    else:
        naechster = datetime.date(D.year + D.month // 12, D.month % 12 + 1, 1)
        ziel, rest, m = ('Kalendas', 'Kalendis'), (naechster - D).days + 1, D.month % 12
    if rest == 1: return f'{ziel[1]} {LATEIN[m][1]}'
    if rest == 2: return f'pridie {ziel[0]} {LATEIN[m][0]}'
    return f'a. d. {roemisch(rest)} {ziel[0]} {LATEIN[m][0]}'

def revolution(D):
    """(Datum, französischer Tagesname, deutscher Tagesname, Monatsartikel)"""
    jahr = max(j for j, d in NEUJAHR.items() if d <= D)
    n = (D - NEUJAHR[jahr]).days
    if n >= 360:
        f, d = ERGAENZUNG[n - 360]
        return f'{n - 359}. Ergänzungstag {roemisch(jahr)}', f, d, 'Sansculottiden'
    m, namen = MONATE[n // 30]
    return (f'{n % 30 + 1}. {m} {roemisch(jahr)}', *namen[n % 30], 'Germinal (Monat)' if m == 'Germinal' else m)

# Zusätze zu einzelnen Tagen, meist weil das Datum selbst Geschichte gemacht hat
NOTIZ = {
    '10. Nivôse': 'Jeder Tag trug dort den Namen einer Pflanze, eines Tiers, eines Stoffs oder eines Geräts.',  # erster Tag des Kalenders, 31.12.
    '1. Vendémiaire': 'Neujahr im Revolutionskalender.',
    '13. Vendémiaire': 'Am 13. Vendémiaire des Jahres IV ließ Bonaparte in Paris auf aufständische Royalisten schießen.',
    '18. Brumaire': 'Am 18. Brumaire des Jahres VIII begann Bonapartes Staatsstreich.',
    '11. Nivôse': 'Am 11. Nivôse des Jahres XIV, dem 1. Januar 1806, war der Kalender abgeschafft.',
    '9. Thermidor': 'Am 9. Thermidor des Jahres II wurde Robespierre gestürzt.',
}
