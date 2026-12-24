/* Pawdlock – Inhalte der acht Welten: Farben, Geschichten, Räume, Gegenstände.
   Räume und Gegenstände beeinflussen die Rätsel. Nach dem ersten Verkauf nicht mehr ändern. */
(function (root) {
/* Alle Truhen haben dieselben drei Filamente. Einzigartig macht sie das Schild am Deckel. */
const TRUHE = { korpus: '#8a5230', deckel: '#8a5230', band: '#45434f', schloss: '#45434f', knauf: '#45434f', naht: '#fff3dc' };
const CAST = [
  { id: 'labor', name: 'Zottel', b: 'Z', bg: '#ffd9b0' }, { id: 'schiff', name: 'Kapitän Brumm', b: 'B', bg: '#cdbcfb' }, { id: 'winter', name: 'Yeti-Jo', b: 'Y', bg: '#fcc3b0' }, { id: 'casino', name: 'Lady Luck', b: 'L', bg: '#b4dcc6' },
  { id: 'gummi', name: 'Glibber', b: 'G', bg: '#e6e5cd' }, { id: 'detektiv', name: 'Rosa Tatz', b: 'R', bg: '#ffd3f5' }, { id: 'tempel', name: 'Kitsune', b: 'K', bg: '#ffd79f' }, { id: 'orakel', name: 'Seher Siggi', b: 'S', bg: '#ffe2a0' }];
/* on = betretbar */
const T = {
  s: { n: 'Hocker', dat: 'einem Hocker', on: 'sass auf einem Hocker' }, t: { n: 'Teppich', dat: 'einem Teppich', on: 'stand auf einem Teppich' }, k: { n: 'Kissen', dat: 'einem Kissen', on: 'sass auf einem Kissen' },
  a: { n: 'Sessel', dat: 'einem Sessel', on: 'sass in einem Sessel' }, h: { n: 'Hängematte', dat: 'einer Hängematte', on: 'lag in einer Hängematte' }, e: { n: 'Eisfläche', dat: 'einer Eisfläche', on: 'stand auf einer Eisfläche' },
  p: { n: 'Pfütze', dat: 'einer Pfütze', on: 'stand in einer Pfütze' }, l: { n: 'Schlitten', dat: 'einem Schlitten', on: 'sass auf einem Schlitten' }, b: { n: 'Laufband', dat: 'einem Laufband', on: 'stand auf einem Laufband' }, m: { n: 'Matte', dat: 'einer Matte', on: 'kniete auf einer Matte' },
  T: { n: 'Tisch', dat: 'einem Tisch' }, P: { n: 'Pflanze', dat: 'einer Pflanze' }, F: { n: 'Fass', dat: 'einem Fass' }, K: { n: 'Kiste', dat: 'einer Kiste' }, R: { n: 'Regal', dat: 'einem Regal' }, C: { n: 'Kessel', dat: 'einem Kessel' },
  S: { n: 'Steuerrad', dat: 'einem Steuerrad' }, N: { n: 'Tanne', dat: 'einer Tanne' }, O: { n: 'Ofen', dat: 'einem Ofen' }, G: { n: 'Spieltisch', dat: 'einem Spieltisch' }, A: { n: 'Automat', dat: 'einem Automaten' },
  L: { n: 'Lampe', dat: 'einer Lampe' }, D: { n: 'Aktenschrank', dat: 'einem Aktenschrank' }, U: { n: 'Statue', dat: 'einer Statue' }, B: { n: 'Bambus', dat: 'einem Bambus' }, Q: { n: 'Kristallkugel', dat: 'einer Kristallkugel' }, W: { n: 'Säule', dat: 'einer Säule' }, Z: { n: 'Gummiberg', dat: 'einem Gummiberg' }
};
const room = s => s.split('|').map(x => { const [name, im, pal] = x.split(';'); return { name, im, pal }; });
const it = (art, names) => names.split(',').map(name => ({ art, name }));
const F6 = ['#e1251b', '#ffb800', '#3fa34d', '#2f6fdb', '#9a4fd1', '#f4efe2'];
const steht = (one, many) => ({ v: 'steht', vs: 'stehen', one, many });
const REGELN = {
  order: x => `Tippe zwei ${x.many} an, um sie zu tauschen. «Links» und «rechts» gelten so, wie du sie siehst.`,
  scale: 'Alle Waagen sind im Gleichgewicht. Jedes Ding wiegt 1 bis 9 Gramm, immer eine ganze Zahl. Keine zwei wiegen gleich viel.',
  pipes: 'Tippe ein Rohr an, um es zu drehen. Alle 25 Felder müssen gefüllt sein.',
  tents: x => `Zu jedem ${x.baum} gehört genau ein ${x.zelt}, direkt daneben (nicht schräg). ${x.zelte} berühren sich nie, auch nicht schräg. Die Zahlen am Rand zählen die ${x.zelte} pro Reihe und Spalte. Tippe einmal für ${x.zelt}, zweimal für Kreuz.`,
  duo: x => `Fülle das Feld mit ${x.a} und ${x.b}. In jeder Reihe und Spalte liegen drei von jeder Sorte. Nie liegen drei gleiche direkt neben- oder untereinander.`,
  towers: x => `Setze Türme mit 1 bis 4 ${x.stock}. In jeder Reihe und Spalte kommt jede Höhe einmal vor. Die Zahl am Rand sagt, wie viele Türme man von dort sieht: Höhere verdecken niedrigere dahinter.`,
  pixel: 'Die Zahlen sagen, wie viele Felder in Folge gefüllt sind. Zwischen zwei Gruppen ist mindestens ein leeres Feld. Tippe einmal zum Füllen, zweimal für ein Kreuz.',
  path: 'Verbinde 1 bis 25 zu einem Weg. Aufeinanderfolgende Zahlen liegen direkt neben- oder untereinander. Wähle ein Feld und dann die Zahl.'
};
const WELT = {
labor: { titel: 'Professor Zottels Labor', kurz: 'Ein Selbstversuch, ein vergessener Code und ein sehr seltsamer Blick.', host: 'Professor Zottel', karte: '#ffc68a',
  farbe: { wall: '#585563', tile: '#625f6e', deep: '#3b3844', acc: '#e5180f', on: '#fff', glow: '#ffc68a' }, truhe: TRUHE,
  intro: ['Du bist also meine neue Aushilfe?', 'Ich bin Professor Zottel. Gestern habe ich meinen Superhonig Nr. 8 selbst probiert. Seither sehe ich alles rot und habe meinen Truhencode vergessen.', 'In der Truhe liegt das Einzige, was jetzt hilft. Hol dir den Code zurück!'], los: 'Labor betreten',
  kap: [
    { art: 'order', form: 'flask', items: [...it('der', 'Rubinsaft,Goldhonig,Moostrunk,Kobaltsud,Veilchentee'), ...it('die', 'Mondmilch')], ...steht('ein Fläschchen', 'Fläschchen'), titel: 'Das Regal', text: 'Zuerst brauchst du die Zutaten. Der Kühlschrank geht nur auf, wenn die sechs Fläschchen richtig stehen. Ich hatte mir das aufgeschrieben. Glaube ich.', ok: ['Klack, offen!', 'Der Kühlschrank gibt die Zutaten frei. Jetzt an die Waage.'], knopf: 'Kühlschrank öffnen' },
    { art: 'scale', set: 'kraut', titel: 'Die Waage', text: 'Jetzt wird dosiert. Alle Waagen sind im Gleichgewicht, aber die Gewichte stehen nirgends. Ein Gramm zu viel und du schaust auch so wie ich.', ok: ['Perfekt dosiert', 'Es blubbert, aber es explodiert nicht. Ab damit in die Leitungen.'], knopf: 'Mischung prüfen' },
    { art: 'pipes', c: '#ff3b2a', titel: 'Die Rohre', text: 'Der Kessel dampft, das Gegengift muss überallhin! Dreh die Rohre so, dass jedes Stück gefüllt ist.', ok: ['Alles im Fluss', 'Das Labor läuft wieder. Und jetzt fällt dem Professor auf, dass etwas fehlt.'] }],
  krimi: ['Nachts im Labor', 'Mein Rezept mit dem Truhencode ist weg! Sechs Bären waren gestern Nacht hier. Nur einer war mit dem Rezept im selben Raum. Der war es!'], scene: { name: 'das Rezept', kurz: 'Rezept' },
  zettel: 'Ich wollte nur kurz in die Truhe schauen. Hier ist der Zettel, aber der Professor hat nur seine Fehlversuche notiert.', ende: 'Danke, Aushilfe. Ich sehe schon viel klarer. Wer bist du nochmal?',
  bonus: 'Psst! Hinter dem Regal liegt mein zweites Labor. Erst wenn alle Lampen aus sind, geht die Geheimtür auf.', kennwort: 'SUPERHONIG,HONIGSOCKE,REAGENZGLAS'.split(','), nachspiel: 'Das Rezept war gar nicht für den Superhonig. Es war für eine Geburtstagstorte, und zwar für meine. Ich hatte ihn vergessen.',
  akte: 'Versuch 1 bis 7 schmeckten nach Socke. Nr. 8 schmeckte nach Honig, und dann sah ich sieben andere Bären. Sie waren echt.',
  rooms: room('Kühlraum;im Kühlraum;FRpK|Giftküche;in der Giftküche;CTsp|Bibliothek;in der Bibliothek;RRtsT|Gewächshaus;im Gewächshaus;PPps|Archiv;im Archiv;RKKs|Garderobe;in der Garderobe;kKtP|Teeküche;in der Teeküche;TssF|Kesselraum;im Kesselraum;CCFp') },
schiff: { titel: 'Meuterei auf der Brummbär', kurz: 'Der Kapitän sitzt fest. Wer hat das Logbuch gestohlen?', host: 'Kapitän Brumm', karte: '#a487f5',
  farbe: { wall: '#4b3f86', tile: '#574a97', deep: '#2f2759', acc: '#f0a81a', on: '#2a180c', glow: '#c9b8ff' }, truhe: TRUHE,
  intro: ['An Bord gibt es Ärger!', 'Kapitän Brumm mein Name. Seit heute früh dreht sich mein Schiff im Kreis, und die Mannschaft pfeift unschuldig vor sich hin.', 'Der Code zur Schatztruhe stand im Logbuch. Bring uns auf Kurs, dann finden wir den Meuterer.'], los: 'An Bord gehen',
  kap: [
    { art: 'path', titel: 'Der Kurs', text: 'Jemand hat meine Seekarte zerrissen. Setz die 25 Etappen wieder zusammen, sonst landen wir auf der Sandbank.', ok: ['Land in Sicht', 'Das Schiff fährt wieder geradeaus. Jetzt müssen wir uns im Hafen anmelden.'], knopf: 'Kurs setzen' },
    { art: 'order', form: 'flag', items: it('die', 'Haiflagge,Sternflagge,Sonnenflagge,Würfelflagge,Rautenflagge,Mondflagge'), v: 'hängt', vs: 'hängen', one: 'eine Flagge', many: 'Flaggen', titel: 'Die Flaggen', text: 'Der Hafen lässt uns nur mit dem richtigen Signal hinein. Häng die sechs Flaggen in der richtigen Reihenfolge auf.', ok: ['Signal erkannt', 'Der Hafenmeister winkt. Nun muss die Ladung stimmen.'], knopf: 'Signal hissen' },
    { art: 'scale', set: 'meer', titel: 'Die Ladung', text: 'Der Zoll will jedes Gramm wissen. Meine Waagen sind im Lot, nur die Zettel sind über Bord.', ok: ['Zoll bestanden', 'Die Ladung stimmt. Aber wo ist das Logbuch?'], knopf: 'Ladung melden' }],
  krimi: ['Nachts auf Deck', 'Mein Logbuch ist verschwunden! Sechs Bären hatten Nachtwache. Nur einer war mit dem Logbuch im selben Raum. Diesen Meuterer will ich sprechen!'], scene: { name: 'das Logbuch', kurz: 'Logbuch' },
  zettel: 'Ich wollte auch einmal Kapitän sein. Hier ist die Seite mit dem Code, aber die Feuchtigkeit hat nur die Fehlversuche übrig gelassen.', ende: 'Gut gemacht, Matrose! Die Truhe gehört dir. Das Deck schrubben wir morgen.',
  bonus: 'Hier unten im Kielraum liegt meine Geheimkoje. Lösch alle Laternen, dann merkt keiner, dass wir da sind.', kennwort: 'KOMPASSROSE,KLABAUTER,RUMKUGEL'.split(','), nachspiel: 'Sie wollten mir ein neues Logbuch schenken. Das alte war voll, weil ich darin jeden Keks notiere.',
  akte: 'Ich war nie seekrank. Ich habe nur sehr oft über die Reling geschaut. Sag das bitte niemandem.',
  rooms: room('Kombüse;in der Kombüse;OTsF|Laderaum;im Laderaum;KKFF|Brücke;auf der Brücke;SsKt|Kajüte;in der Kajüte;tahT|Mannschaftsdeck;auf dem Mannschaftsdeck;hhKs|Ausguck;im Ausguck;sLK|Rumkammer;in der Rumkammer;FFFs|Achterdeck;auf dem Achterdeck;SpFK') },
winter: { titel: 'Station Frostpfote', kurz: 'Funkstille im Eis. Nur Yeti-Jo hat etwas gehört.', host: 'Yeti-Jo', karte: '#f8906d',
  farbe: { wall: '#23645a', tile: '#2a7367', deep: '#143f3b', acc: '#ff6a1f', on: '#2a180c', glow: '#8fe0b4' }, truhe: TRUHE,
  intro: ['Endlich kommt jemand!', 'Yeti-Jo hier, Station Frostpfote. Draussen sind es minus 40 Grad, drinnen leider auch. Die Heizung ist aus, das Funkgerät ist weg.', 'Der Code zur Notfalltruhe wurde per Funk durchgegeben. Hilf mir, bevor meine Bommel einfriert.'], los: 'Station betreten',
  kap: [
    { art: 'tents', baum: 'Baum', zelt: 'Zelt', zelte: 'Zelte', titel: 'Das Zeltlager', text: 'Das Lager ist unter dem Schnee verschwunden. Ich weiss nur noch: Jedes Zelt stand direkt bei seinem Baum.', ok: ['Lager gefunden', 'Die Vorräte sind auch da. Jetzt wird geheizt.'], knopf: 'Lager prüfen' },
    { art: 'pipes', c: '#ff8a1f', titel: 'Die Heizung', text: 'Die Heizungsrohre sind verdreht. Bring das warme Wasser in jeden Winkel, bitte schnell.', ok: ['Es wird warm', 'Die Eiszapfen tropfen. Zeit für einen Tee.'] },
    { art: 'order', form: 'can', items: [...it('der', 'Gipfeltee,Sternkakao,Sonnensirup,Würfelzucker,Rautenkeks'), ...it('die', 'Mondmilch')], ...steht('eine Dose', 'Dosen'), titel: 'Der Vorrat', text: 'Der Schrank öffnet sich nur, wenn alle Dosen am richtigen Platz stehen. Ordnung muss sein, sagt das Handbuch.', ok: ['Schrank offen', 'Es gibt Kakao! Nur das Funkgerät fehlt noch.'], knopf: 'Schrank öffnen' }],
  krimi: ['Nacht im Eis', 'Jemand hat das Funkgerät versteckt. Sechs Bären waren in der Station. Nur einer war mit dem Funkgerät im selben Raum. Wer war es?'], scene: { name: 'das Funkgerät', kurz: 'Funk' },
  zettel: 'Ich wollte nur Musik hören. Hier ist das Funkprotokoll, aber es rauschte so stark, dass nur falsche Codes notiert sind.', ende: 'Funkkontakt steht, die Truhe ist offen, und meine Bommel ist gerettet. Danke!',
  bonus: 'Unter dem Eis liegt eine alte Höhle. Mach alle Lichter aus, dann siehst du den Eingang leuchten.', kennwort: 'SCHNEEHASE,EISZAPFEN,POLARLICHT'.split(','), nachspiel: 'Auf dem Funkgerät lief ein Wunschkonzert, nur für mich. Ich habe es eine Stunde lang für Rauschen gehalten.',
  akte: 'Den Yeti gibt es wirklich. Er heisst auch Jo. Wir schreiben uns zu Weihnachten.',
  rooms: room('Schlafraum;im Schlafraum;kkOt|Funkraum;im Funkraum;TsRL|Vorrat;im Vorrat;KKFR|Garage;in der Garage;llKF|Eishöhle;in der Eishöhle;eeeK|Waldrand;am Waldrand;NNNe|Küche;in der Küche;OTsF|Schneefeld;auf dem Schneefeld;elN') },
casino: { titel: 'Casino Goldtatze', kurz: 'Lady Luck weiss, welcher Tisch gezinkt ist.', host: 'Lady Luck', karte: '#70c08f',
  farbe: { wall: '#17603f', tile: '#1b6e49', deep: '#0c3a27', acc: '#8fcbff', on: '#2a180c', glow: '#8fe6a8' }, truhe: TRUHE,
  intro: ['Setz dich, Glückspilz.', 'Lady Luck, mir gehört der Laden. Heute Abend gewinnt immer derselbe Tisch, und mein Tresorcode ist verschwunden. Zufall? In meinem Haus nicht.', 'Finde den Code, und der Inhalt der Truhe ist dein Gewinn.'], los: 'Karten auf den Tisch',
  kap: [
    { art: 'duo', a: 'roten Chips', b: 'blauen Chips', c1: '#e1251b', c2: '#2f6fdb', form: 'chip', titel: 'Der Chiptisch', text: 'Der Croupier legt rote und blaue Chips nach einem festen Muster. Vervollständige es, dann öffnet sich die Kasse.', ok: ['Muster geknackt', 'Die Kasse springt auf. Darin liegen seltsam schwere Dinge.'], knopf: 'Tisch prüfen' },
    { art: 'scale', set: 'spiel', titel: 'Gezinkte Ware', text: 'Einer dieser Gegenstände ist gezinkt. Finde alle Gewichte, dann weiss ich, wer mich betrügt.', ok: ['Schwindel entdeckt', 'Die Würfel sind zu schwer! Jetzt schauen wir uns die Stapel an.'], knopf: 'Gewichte prüfen' },
    { art: 'towers', stock: 'Chips', titel: 'Die Chipstapel', text: 'Die Überwachungskamera sieht von jeder Seite nur ein paar Stapel. Wie hoch sind sie wirklich?', ok: ['Alles gezählt', 'Die Summe stimmt. Nur mein Codebuch fehlt.'], knopf: 'Stapel prüfen' }],
  krimi: ['Nacht im Casino', 'Mein Codebuch lag eben noch da. Sechs Gäste waren im Haus. Nur einer war mit dem Codebuch im selben Raum. Wer spielt hier falsch?'], scene: { name: 'das Codebuch', kurz: 'Codebuch' },
  zettel: 'Na schön, ich passe. Hier ist die Seite aus dem Codebuch. Lady Luck hat darauf nur Fehlversuche notiert, als Falle.', ende: 'Du hast das Haus geschlagen. Das passiert nicht oft. Nimm deinen Gewinn und komm wieder.',
  bonus: 'Hinter dem Spiegel gibt es einen zweiten Saal. Der geht erst auf, wenn alle Lichter aus sind.', kennwort: 'KARTENHAUS,GOLDREGEN,GLITZERCHIP'.split(','), nachspiel: 'Sie wollten einmal gegen mich gewinnen. Darf man das? Natürlich. Nur nicht so auffällig.',
  akte: 'Ich habe noch nie gewettet. Ich zähle nur sehr schnell. Das bleibt unter uns, ja?',
  rooms: room('Roulettesaal;im Roulettesaal;GGst|Bar;an der Bar;TssF|Automatenhalle;in der Automatenhalle;AAAs|Lounge;in der Lounge;aatP|Kasse;an der Kasse;TKLs|Bühne;auf der Bühne;tLLk|Pokerzimmer;im Pokerzimmer;GsaL|Tresorraum;im Tresorraum;KKRt') },
gummi: { titel: 'Die Gummifabrik', kurz: 'Die Maschine spuckt alles aus, nur das Rezept nicht.', host: 'Glibber', karte: '#d5d5b4',
  farbe: { wall: '#5d6b2e', tile: '#687834', deep: '#38421a', acc: '#a4dc3c', on: '#2a180c', glow: '#d3f08a' }, truhe: TRUHE,
  intro: ['Vorsicht, es klebt!', 'Glibber mein Name, Chef der Gummifabrik. Die grosse Maschine steht still, und ich stecke seit einer Stunde an diesem Boden fest.', 'Der Code für die Truhe steht im Geheimrezept. Bring die Maschine zum Laufen, dann finden wir es.'], los: 'Fabrik betreten',
  kap: [
    { art: 'pipes', c: '#9be32f', titel: 'Der Sirup', text: 'Der Limettensirup staut sich im Kessel. Dreh die Rohre so, dass er überall ankommt.', ok: ['Es fliesst!', 'Süsser Duft in der ganzen Halle. Nun zum Rezept.'] },
    { art: 'scale', set: 'suess', titel: 'Die Mischung', text: 'Zu viel Zucker, und die Bären werden zu frech. Finde heraus, wie schwer jede Zutat ist.', ok: ['Genau richtig', 'Die Masse glänzt. Jetzt wird gestapelt.'], knopf: 'Masse prüfen' },
    { art: 'towers', stock: 'Gummiwürfeln', titel: 'Die Stapel', text: 'Das Lager stapelt Gummiwürfel. Der Gabelstapler sieht vom Rand nur einen Teil. Bau die Stapel nach.', ok: ['Lager voll', 'Alles steht, nichts wackelt. Fast nichts. Aber wo ist das Rezept?'], knopf: 'Lager prüfen' }],
  krimi: ['Nachtschicht', 'Mein Geheimrezept ist weg! Sechs Bären hatten Nachtschicht. Nur einer war mit dem Rezept im selben Raum. Wer hat klebrige Pfoten?'], scene: { name: 'das Rezept', kurz: 'Rezept' },
  zettel: 'Es roch so gut! Hier ist das Rezept. Auf der Rückseite stehen Glibbers Versuche mit dem Schloss, leider lauter falsche.', ende: 'Die Maschine läuft, die Truhe ist offen. Jetzt müsste mich nur noch jemand vom Boden lösen.',
  bonus: 'In der alten Halle steht die allererste Gummimaschine. Sie startet nur im Dunkeln. Mach alle Lampen aus.', kennwort: 'ZUCKERWATTE,KLEBEPFOTE,GUMMISTIEFEL'.split(','), nachspiel: 'Sie haben heimlich eine neue Sorte erfunden. Sie schmeckt nach Limette und schlechtem Gewissen. Wir nehmen sie ins Sortiment.',
  akte: 'Ich bestehe zu 90 Prozent aus Limette. Die anderen 10 Prozent sind Betriebsgeheimnis.',
  rooms: room('Kochhalle;in der Kochhalle;CCps|Förderhalle;in der Förderhalle;bbbK|Lager;im Lager;KKRF|Zuckerkammer;in der Zuckerkammer;FFKs|Probierstube;in der Probierstube;TskZ|Gummiberge;bei den Gummibergen;ZZpk|Büro;im Büro;TRsP|Verpackung;in der Verpackung;KbTs') },
detektiv: { titel: 'Detektei Rosa Tatz', kurz: 'Zu viele Akten, ein Geständnis und kein Schlaf.', host: 'Rosa Tatz', karte: '#ffb3ef',
  farbe: { wall: '#70325f', tile: '#7d3b6b', deep: '#421b38', acc: '#ff9fee', on: '#2a180c', glow: '#ffc9f5' }, truhe: TRUHE,
  intro: ['Du kommst spät.', 'Rosa Tatz, Privatdetektivin. Ich habe seit drei Tagen nicht geschlafen, und jetzt fehlt mir das wichtigste Geständnis des Jahres.', 'Darauf steht der Code zur Beweistruhe. Setz dich, wir haben zu tun.'], los: 'Fall übernehmen',
  kap: [
    { art: 'pixel', c: '#c069a5', titel: 'Das Siegel', text: 'Am Tatort lag ein Siegelabdruck. Mein Computer liefert nur Zahlen. Mach daraus wieder ein Bild.', ok: ['Siegel erkannt', 'Dieses Gesicht kenne ich. Es steht in einer meiner Akten.'], knopf: 'Siegel vergleichen' },
    { art: 'order', form: 'file', items: it('die', 'Akte Giebel,Akte Stern,Akte Ballon,Akte Koffer,Akte Raute,Akte Mond'), ...steht('eine Akte', 'Akten'), titel: 'Die Akten', text: 'Jemand hat mein Archiv durcheinandergebracht. Stell die sechs Akten wieder richtig ein.', ok: ['Archiv geordnet', 'In der Akte steckt ein Stadtplan mit einer Spur.'], knopf: 'Archiv prüfen' },
    { art: 'path', titel: 'Die Spur', text: 'Der Dieb hat 25 Fussabdrücke hinterlassen. Die meisten Nummern hat der Regen verwischt. Folge ihm.', ok: ['Spur aufgenommen', 'Sie führt direkt zurück in die Detektei. Es war einer von uns!'], knopf: 'Spur prüfen' }],
  krimi: ['Nacht in der Detektei', 'Das Geständnis wurde aus meinem eigenen Haus gestohlen. Sechs Bären waren da. Nur einer war mit dem Geständnis im selben Raum. Wer war es?'], scene: { name: 'das Geständnis', kurz: 'Beweis' },
  zettel: 'Gut kombiniert. Hier ist das Geständnis. Der Code ist geschwärzt, aber am Rand stehen Rosas Fehlversuche.', ende: 'Fall gelöst. Du hast Talent. Ich gehe jetzt schlafen, weck mich im Frühling.',
  bonus: 'Es gibt einen Raum, den nicht einmal ich kenne. Mach alle Lampen aus und achte auf den Lichtspalt.', kennwort: 'SPURENSUCHE,HONIGBROT,TATZENABDRUCK'.split(','), nachspiel: 'Das Geständnis war von mir. Es ging um ein Honigbrot. Die beiden wollten mich schützen, und jetzt wissen es alle.',
  akte: 'Mein erster Fall war ein verschwundenes Honigbrot. Täterin war ich. Der Fall ist verjährt.',
  rooms: room('Büro;im Büro;TsLD|Archiv;im Archiv;DDDK|Wartezimmer;im Wartezimmer;aaPt|Verhörraum;im Verhörraum;TsLs|Dunkelkammer;in der Dunkelkammer;KRpT|Bibliothek;in der Bibliothek;RRaL|Hinterhof;im Hinterhof;KFpp|Empfang;am Empfang;PtTa') },
tempel: { titel: 'Der Maskentempel', kurz: 'Kitsune zeigt zwei Gesichter. Eines davon lügt.', host: 'Kitsune', karte: '#ff9d3c',
  farbe: { wall: '#8f2f1f', tile: '#9d3a28', deep: '#541810', acc: '#ff5ac4', on: '#2a180c', glow: '#ffcf94' }, truhe: TRUHE,
  intro: ['Welches Gesicht siehst du?', 'Ich bin Kitsune, Hüter des Maskentempels. Heute Nacht hat die Maske zu mir gesprochen. Sie sagte: Du hast die Schriftrolle verloren.', 'Leider hat sie recht. Darauf stand der Code zur Truhe. Beweise dich in den drei Hallen.'], los: 'Tempel betreten',
  kap: [
    { art: 'duo', a: 'Sonnen', b: 'Monden', c1: '#ffb400', c2: '#5b6fe0', form: 'sun', titel: 'Sonne und Mond', text: 'In der ersten Halle herrscht Gleichgewicht. Vervollständige den Boden aus Sonnen und Monden, dann dreht sich das Tor.', ok: ['Im Gleichgewicht', 'Das Tor gleitet auf. Dahinter hängen hundert Masken.'], knopf: 'Tor öffnen' },
    { art: 'pixel', c: '#c11f1a', titel: 'Die Maske', text: 'Eine Maske fehlt an der Wand. Die alten Zahlen beschreiben ihr Gesicht. Male es nach.', ok: ['Die Maske lächelt', 'Sie zeigt auf eine verborgene Treppe.'], knopf: 'Maske aufhängen' },
    { art: 'path', titel: 'Der Pfad', text: 'Nur wer die 25 Steine in der richtigen Reihenfolge betritt, kommt trocken über den Teich.', ok: ['Trockene Pfoten', 'Du stehst in der innersten Halle. Doch das Podest ist leer.'], knopf: 'Pfad gehen' }],
  krimi: ['Nacht der Masken', 'Die Schriftrolle wurde gestohlen. Sechs Gäste trugen Masken. Nur einer war mit der Schriftrolle im selben Raum. Welches Gesicht lügt?'], scene: { name: 'die Schriftrolle', kurz: 'Rolle' },
  zettel: 'Die Maske hat mich verraten. Hier ist die Schriftrolle. Den Code hat Kitsune nur in Fehlversuchen versteckt, wie es Brauch ist.', ende: 'Beide Gesichter verneigen sich vor dir. Die Truhe steht dir offen.',
  bonus: 'Unter dem Tempel liegt die achte Halle. Lösch alle Laternen, dann öffnet sie sich.', kennwort: 'SCHATTENTANZ,FUCHSMASKE,MONDLICHT'.split(','), nachspiel: 'Auf der Schriftrolle stand nur die Einkaufsliste fürs Teehaus. Heilig war sie mir trotzdem.',
  akte: 'Die Maske redet gar nicht. Das bin ich, mit verstellter Stimme. Bitte sag ihr nichts.',
  rooms: room('Maskenhalle;in der Maskenhalle;UUmL|Teehaus;im Teehaus;TmmB|Garten;im Garten;BBpP|Glockenturm;im Glockenturm;WLs|Bad;im Bad;pppk|Schrein;im Schrein;UkLm|Schatzkammer;in der Schatzkammer;KKUt|Torhaus;im Torhaus;WWLs') },
orakel: { titel: 'Das blinde Orakel', kurz: 'Es sieht nichts und weiss trotzdem alles.', host: 'Seher Siggi', karte: '#ffcb57',
  farbe: { wall: '#7d4a0d', tile: '#8a5516', deep: '#4a2a05', acc: '#ffcb3f', on: '#2a180c', glow: '#ffe08f' }, truhe: TRUHE,
  intro: ['Ich habe dich erwartet.', 'Seher Siggi. Ich trage diese Binde, damit ich besser sehe. Klingt komisch, funktioniert auch nicht immer.', 'Gestern sah ich den Code zur Truhe ganz klar vor mir. Dann musste ich niesen. Hilf mir, ihn wiederzufinden.'], los: 'Zelt betreten',
  kap: [
    { art: 'towers', stock: 'Kerzenstufen', titel: 'Die Kerzen', text: 'Das Ritual braucht Kerzen in der richtigen Höhe. Ich sehe von jeder Seite nur, wie viele herausragen.', ok: ['Die Flammen tanzen', 'Sie zeigen nach oben, zu den Sternen.'], knopf: 'Kerzen anzünden' },
    { art: 'tents', baum: 'Mond', zelt: 'Stern', zelte: 'Sterne', stern: 1, titel: 'Die Sterne', text: 'Neben jedem Mond leuchtet ein Stern. Wolken verdecken sie, aber ich höre sie funkeln.', ok: ['Der Himmel klart auf', 'Die Sterne ergeben ein Muster aus Licht und Schatten.'], knopf: 'Himmel deuten' },
    { art: 'duo', a: 'Augen', b: 'Perlen', c1: '#7a4fd1', c2: '#ffb81f', form: 'eye', titel: 'Das Orakelbrett', text: 'Augen und Perlen halten sich die Waage. Leg das Brett fertig, dann spricht die Kugel.', ok: ['Die Kugel spricht', 'Sie sagt: Jemand hat dein Orakelbuch. Das hätte ich sehen müssen.'], knopf: 'Kugel befragen' }],
  krimi: ['Nacht im Orakelzelt', 'Mein Orakelbuch ist fort. Sechs Bären waren hier, das habe ich gehört. Nur einer war mit dem Buch im selben Raum. Wer war es?'], scene: { name: 'das Orakelbuch', kurz: 'Buch' },
  zettel: 'Ich dachte, du siehst mich nicht! Hier ist das Orakelbuch. Siggi hat nur die Codes notiert, die er falsch geraten hat.', ende: 'Genau so habe ich es kommen sehen. Ehrlich! Öffne die Truhe, der Inhalt überrascht nur dich.',
  bonus: 'Mit offenen Augen findet man die geheime Kammer nie. Mach alle Lampen aus, dann siehst du, was ich sehe.', kennwort: 'KERZENSCHEIN,AUGENBINDE,KRISTALLKUGEL'.split(','), nachspiel: 'In meinem Buch stand, dass du den Fall löst. Ich hatte nur vergessen, es zu lesen.',
  akte: 'Unter der Binde habe ich ganz normale Augen. Ich schaue nur ungern hin, wenn abgewaschen wird.',
  rooms: room('Kugelzelt;im Kugelzelt;QQkt|Sternwarte;in der Sternwarte;WQst|Kräuterküche;in der Kräuterküche;PCTs|Kissenlager;im Kissenlager;kkkL|Säulengang;im Säulengang;WWWm|Kartenzimmer;im Kartenzimmer;TsRa|Räucherkammer;in der Räucherkammer;LLFm|Vorhof;im Vorhof;PpKs') }
};
Object.values(WELT).forEach(w => { w.things = T; w.kap.forEach(k => { const r = REGELN[k.art]; k.regel = typeof r === 'function' ? r(k) : r; }); });
const SET = { kraut: ['Pilz', 'Sternanis', 'Beere', 'Blatt'], meer: ['Muschel', 'Fisch', 'Kokosnuss', 'Perle'], spiel: ['Würfel', 'Kirsche', 'Münze', 'Karte'], suess: ['Himbeere', 'Zitrone', 'Zucker', 'Limette'] };
const api = { CAST, T, WELT, SET, F6 };
root.KBW = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
