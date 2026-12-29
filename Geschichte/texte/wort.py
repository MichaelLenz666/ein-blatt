"""Rubrik Wortgeschichte: W[Tag] = (Überschrift, HTML, Quellen). <i> kennzeichnet Wortformen."""
W={}
def P(*w):return ['Wortgeschichte: Pfeifer, Etymologisches Wörterbuch, '+', '.join(f'<a href="https://www.dwds.de/wb/etymwb/{x}">{x}</a>' for x in w)]
def A(u,t):return f'<a href="{u}">{t}</a>'
W['2026-12-30']=('Kuchen kommt nicht aus der Küche',
'''<p>Den Koch und die Küche haben die Germanen von den Römern übernommen. Der Kuchen ist ihr eigener. Althochdeutsch <i>kuohho</i> ist verwandt mit altnordisch und schwedisch <i>kaka</i>. Auch die Engländer sagen es auf Nordisch: Ihr <i>cake</i> stammt aus Skandinavien und hat das altenglische Wort verdrängt.</p>
<p>Woher der Stamm kommt, ist ungeklärt. Vielleicht haben ihn Kinder erfunden, was zum Geburtstag passen würde. Schwedisch <i>koka</i> ist allerdings eine Erdscholle, und auch der Kuchen war lange nur eine Art Brot. Die heutige Bedeutung bekam er erst um das 15. Jahrhundert. Aus der elsässischen Verkleinerungsform machten die Franzosen später die <i>Quiche</i>.</p>''',
P('Kuchen','Koch')+[A('https://www.etymonline.com/word/cake','Etymonline zu cake'),A('https://www.etymonline.com/word/quiche','Etymonline zu quiche')])
W['2026-12-31']=('Jahr, gezählt in Wintern',
'''<p>Wer im alten Norden älter wurde, zählte Winter. Altnordisch <i>vetr</i> heißt „Winter“ und zugleich „Jahr“, gotisch <i>wintrus</i> ebenso. Als Wulfila in Lukas 8,42 von der zwölfjährigen Tochter des Jairus schreibt, ist sie <i>wintriwe twalibe</i>, „zwölf Winter“ alt. Vermutlich begann das germanische Jahr mit dem Winter.</p>
<p>Das <i>ár</i>, unser <i>Jahr</i>, war mehr als ein Zeitmaß. Es meinte auch Gedeihen und gute Ernte. Verwandt ist griechisch <i>hṓra</i>, die Jahreszeit. Getrunken wurde <i>til árs ok friðar</i>, „auf ein gutes Jahr und Frieden“: in den Sagas beim Opferfest, in den frühen christlichen Gesetzen beim Weihnachtsbier. Ob der Trinkspruch schon heidnisch war oder erst mit der Mission kam, ist umstritten. Zum Anstoßen taugt er bis heute.</p>''',
P('Winter','Jahr')+[A('https://wulfila.be/gothic/browse/text/03/08/42.html','Projekt Wulfila, Lukas 8,42'),A('https://en.wikipedia.org/wiki/Til_%C3%A1rs_ok_fri%C3%B0ar','Wikipedia zu Til árs ok friðar')])
W['2027-01-01']=('Schenken heißt schief halten',
'''<p>Althochdeutsch <i>skenken</i> bedeutet nur „zu trinken geben“, ebenso altenglisch <i>scencan</i>. Eigentlich heißt es wohl „das Gefäß schief halten“. Der Mundschenk hat den alten Sinn bewahrt.</p>
<p>Zur selben Wurzel für „schräg, hinkend“ gehören <i>Schenkel</i>, <i>Schinken</i> und <i>hinken</i>. Erst im späten Mittelalter wird aus dem Einschenken das Überreichen und daraus das Geschenk. Das <i>geschenke</i> war vorher schlicht das Eingeschenkte.</p>''',P('schenken'))
W['2027-01-02']=('Zauber, vielleicht rot gefärbt',
'''<p>Altnordisch <i>taufr</i> bezeichnet Zauberei und Zaubermittel. Es gehört zu althochdeutsch <i>zoubar</i> und niederdeutsch <i>tōver</i>. Im Altenglischen gibt es dazu womöglich einen Verwandten mit ganz anderer Bedeutung: <i>tēafor</i> heißt Rötel, also rote Farbe.</p>
<p>Eine Erklärung lautet, dass man Zauberzeichen, etwa Runen, mit Rötel einfärbte. Gesichert ist das nicht. Woher das Wort letztlich kommt, ist unbekannt.</p>''',P('Zauber'))
W['2027-01-03']=('Lesen, singen, raten',
'''<p>Als Wulfila im 4. Jahrhundert die Bibel übersetzt, hat das Gotische zwar ein Verb <i>lisan</i>. Es heißt aber nur „sammeln“. Für „lesen“ nimmt er eine Ableitung von <i>siggwan</i>, „singen, vortragen“. In Markus 2,25 fragt Jesus: <i>niu ussuggwuþ</i>, habt ihr nie gelesen?</p>
<p>Die Engländer gingen einen dritten Weg: <i>read</i> ist unser <i>raten</i>, wohl vom Deuten der Runen. Deutsch <i>lesen</i> folgte dagegen vermutlich dem Vorbild von <i>legere</i>. Auch die Nordleute sammelten mit <i>lesa</i> zunächst nur auf. Die neue Bedeutung liehen sie sich aus dem Niederdeutschen.</p>''',
P('lesen','singen','raten')+[A('https://wulfila.be/gothic/browse/text/04/02.html','Projekt Wulfila, Markus 2')])
W['2027-01-04']=('Hagestolz, der Mann ohne Hof',
'''<p>Mit Stolz hat er nichts zu tun. Althochdeutsch <i>hagustalt</i> ist der ehelose Mann, der für Lohn arbeitet. Der zweite Teil gehört zu gotisch <i>gastaldan</i>, „erwerben“. Der Hagestolz wäre demnach der Besitzer eines Hags, eines kleinen eingezäunten Stücks Land.</p>
<p>Die gängige Erklärung: Der älteste Sohn erbt den Hof, der jüngere nur den Hag. Davon lässt sich keine Familie ernähren. Im Norden klang das Wort vornehmer. Dort ist der <i>haukstaldr</i> ein Krieger oder Häuptling, und in Runen ist <i>Hagustaldaʀ</i> als Beiname überliefert.</p>''',P('Hagestolz'))
W['2027-01-05']=('Elend ist das andere Land',
'''<p>Althochdeutsch <i>elilenti</i> heißt „in einem anderen Land“, also fremd, vertrieben, ohne den Schutz des eigenen Rechts. Der erste Teil ist gotisch <i>aljis</i>, verwandt mit <i>alius</i> und <i>állos</i>. Aus dem Zustand der Verbannten wurde das Unglück überhaupt.</p>
<p>Das Urnordische baut den Fremden genauso, nur mit der Mark statt dem Land: <i>aljamarkiʀ</i>. Und noch im 18. Jahrhundert konnte man jemanden „ins Elend schicken“ und schlicht die Fremde meinen.</p>''',P('elend'))
W['2027-01-06']=('Island, eine gefälschte Ahnenreihe',
'''<p>Passend zum Privilegium maius: Auch das englische <i>island</i> trägt einen falschen Stammbaum. Altenglisch hieß es <i>īegland</i>, ganz ohne s. Im 16. Jahrhundert schob man den Buchstaben ein, weil man an <i>isle</i> und damit an <i>insula</i> dachte.</p>
<p>In Wahrheit ist das Wort germanisch und mit unserer <i>Aue</i> verwandt. Altnordisch heißt es <i>eyland</i>, altschwedisch <i>öland</i>. Unser <i>Eiland</i> stammt von der Nordseeküste, aus dem Friesischen. Derselbe erste Teil steckt am Ende von <i>Norderney</i>.</p>''',
P('Eiland')+[A('https://www.etymonline.com/word/island','Etymonline zu island')])
W['2027-01-07']=('Windauge und Augentor',
'''<p>Das englische <i>window</i> ist ein Mitbringsel aus dem Norden: altnordisch <i>vindauga</i>, „Windauge“. Gemeint war eine unverglaste Öffnung. Es verdrängte das altenglische <i>ēagþyrel</i>, das „Augenloch“.</p>
<p>Auch der Gote Wulfila sieht im Fenster ein Auge. Als Paulus in einem Korb aus Damaskus flieht (2. Korinther 11,33), geht es durch ein <i>augadauro</i>, ein „Augentor“. Im Griechischen steht dort <i>thyrís</i>, eigentlich ein Türchen. Die Deutschen übernahmen dagegen mit dem <i>Fenster</i> das lateinische Wort.</p>''',
P('Fenster')+[A('https://en.wiktionary.org/wiki/window','Wiktionary zu window'),A('https://www.etymonline.com/word/window','Etymonline'),A('https://wulfila.be/gothic/browse/cache/lemma/0357.xml','Projekt Wulfila zu augadauro')])
W['2027-01-08']=('Leichnam, die Hülle aus Fleisch',
'''<p>Der Leichnam war ursprünglich gar nicht tot. Althochdeutsch <i>līhhamo</i> und altnordisch <i>líkamr</i> meinen den Körper überhaupt, und das blieb bis ins 17. Jahrhundert möglich.</p>
<p>Der erste Teil bedeutet „Körper“, der zweite „Hülle, Haut“ und ist mit unserem <i>Hemd</i> verwandt. Der Leichnam ist also das Hemd aus Fleisch, das der Mensch trägt. Solche Umschreibungen kennt man aus der nordischen Dichtung als Kenning. Das n in der Mitte kam erst im 11. Jahrhundert in Bayern dazu.</p>''',P('Leichnam'))
W['2027-01-09']=('Ding, zuerst ein Termin',
'''<p>Vor dem Gegenstand kommt die Versammlung. Auf dem Thing entschieden die Freien über Krieg, Frieden und Recht. Noch älter ist wohl die Bedeutung „festgesetzte Zeit“: Gotisch <i>þeihs</i> übersetzt das griechische <i>kairós</i>.</p>
<p>Vom Gericht wanderte das Wort zur verhandelten Sache und dann zu jeder Sache. Denselben Weg ging lateinisch <i>causa</i> bis zum französischen <i>chose</i>. Die alte Bedeutung lebt im dänischen Folketing und im norwegischen Storting. Auch englische Wahlkämpfer sind <i>on the hustings</i>, nach dem nordischen <i>húsþing</i>, der Hausversammlung eines Fürsten.</p>''',
P('Ding')+[A('https://www.etymonline.com/word/hustings','Etymonline zu hustings')])
W['2027-01-10']=('Hexe, die auf dem Zaun sitzt',
'''<p>Althochdeutsch <i>hagazussa</i> enthält vermutlich den Hag, die Einfriedung um Haus und Hof. Der zweite Teil ist ungeklärt. Verglichen wird er unter anderem mit norwegisch <i>tysja</i>, „Elfe“. Die Hexe lauert demnach an der Grenze zwischen Hof und Wildnis.</p>
<p>Das Altnordische hat dafür ein eigenes Bild, die <i>túnriða</i>, die „Zaunreiterin“. Der Hexenschuss ist ebenfalls alt: Schon das Altenglische kennt den Schuss der <i>hægtesse</i>. Der Pakt mit dem Teufel kommt erst im späten Mittelalter hinzu.</p>''',P('Hexe'))
W['2027-01-11']=('Beute, ein Wort der Kaufleute',
'''<p>Nach Plünderung klingt es erst später. Mittelniederdeutsch <i>bǖten</i> heißt zunächst „tauschen, verteilen“, und die <i>bǖte</i> ist das, was verteilt wird. Handel und Krieg benutzten dasselbe Wort, denn auch Erobertes musste aufgeteilt werden.</p>
<p>Der Norden kennt die friedliche Seite bis heute: Schwedisch <i>byta</i> heißt „tauschen“. Aus dem Niederdeutschen kam das Wort ins Hochdeutsche und als <i>butin</i> sogar ins Französische. Dahinter steckt vielleicht ein germanisches Verb für „herausgeben“, gebildet zu <i>aus</i>.</p>''',P('Beute'))
W['2027-01-12']=('Wahn war einmal Hoffnung',
'''<p>Hier geht es um das Wort, nicht um den Namen des Dorfes. Gotisch <i>wēns</i> und altnordisch <i>ván</i> bedeuten „Hoffnung, Erwartung“. Auch der deutsche <i>Wahn</i> war erst eine Vermutung ohne sicheren Grund. Verwandt sind <i>Wunsch</i> und <i>Wonne</i>, und im <i>Argwohn</i> steckt er noch.</p>
<p>Im <i>Wahnsinn</i> dagegen steckt ein anderes Wort: <i>wan</i>, „leer, fehlend“, verwandt mit lateinisch <i>vanus</i>. Wahnsinnig ist also, wem der Sinn fehlt. Dass beide Wörter gleich klingen, hat dem ersten seinen guten Ruf gekostet.</p>''',P('Wahn','Wahnsinn'))
W['2027-01-13']=('König, in Finnland eingefroren',
'''<p>Der Kaiser kommt von Caesar, der König aus der Familie. Zugrunde liegt germanisch <i>*kunja-</i>, „Geschlecht“, verwandt mit <i>genus</i>. Der König ist der Mann aus vornehmem Geschlecht. Altnordisch heißt er <i>konungr</i>, und <i>konr</i> ist der Edelgeborene.</p>
<p>Die älteste Form bewahrt eine Sprache, die gar nicht germanisch ist. Die Finnen liehen sich das Wort so früh, dass es bei ihnen noch heute <i>kuningas</i> heißt, mit der alten Endung. Erschlossen ist germanisch <i>*kuningaz</i>.</p>''',P('König'))
from wort2027 import JAHR
for _tag,_titel,_text,_wort in JAHR:W[_tag]=(_titel,_text,P(_wort))
