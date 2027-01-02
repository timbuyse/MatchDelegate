# Changelog — MatchDelegate

Leesbaar overzicht van de wijzigingen per versie, nieuwste bovenaan. Bedoeld als
naslag naast de technische commit-messages. Versies vóór 0.5.19 staan in de
git-geschiedenis en in de `analyse-*`-bestanden in de repo.

De meeste wijzigingen sinds 0.5.19 komen uit een grondige audit van het nieuwe
clubmodel (rollen: eigenaar → clubbeheerder → ploegbeheerder → kijker → gast).

---

## v3.0.149 — Nieuwskaartjes weg

- De twee kaartjes op het homescherm (wissels per deel, kalender tweede seizoenshelft) zijn verwijderd.

## v3.0.148 — Vuurwerk ook als er nog een oude wedstrijd openstaat

- Een wedstrijd die nooit afgesloten werd, hield het nieuwjaarsvuurwerk voorgoed tegen. Nu wacht het enkel nog op een wedstrijd die echt bezig is.

## v3.0.147 — Nieuwjaarsvuurwerk: Happy 2027

- De eerste keer dat iemand de app opent, verschijnt er vuurwerk met "Happy 2027" en de naam MatchDelegate. Eén keer per toestel, tot en met 31 januari 2027.
- Sluit met een tik of vanzelf na negen seconden. Niet terwijl er een wedstrijd loopt.
- Wie bewegende beelden uitgezet heeft op zijn toestel, krijgt enkel de tekst.

## v3.0.146 — Een wedstrijd opent vlot, ook terwijl de ploeg nog laadt

- Bij het openen van een ploeg kwam elke wedstrijd apart uit de cloud binnen, en bij elk daarvan werd de hele lijst opnieuw ingelezen en opgebouwd. Een tik op een wedstrijd bleef dan seconden hangen. Die verversingen worden nu gebundeld.
- Verandert er niets, dan blijft de lijst staan zoals ze staat.
- Lijsten verversen niet meer terwijl er een vinger op het scherm staat (hoogstens anderhalve seconde).
- Een wedstrijd die openstaat, ververst nog altijd meteen.

## v3.0.145 — Een afgesloten tornooi blijft afgesloten na bewerken

- Een afgesloten tornooi bewerken en bewaren zette het stil weer open. Daardoor telde het niet meer mee bij "Geselecteerd voor" en in de carrière. Afgesloten blijft nu afgesloten.
- Een tornooi op concept bewerken deelde het stil met de ploeg. Concept blijft nu concept.
- Tornooien die al opengingen, sluit je één keer opnieuw af.

## v3.0.144 — Gekoppeld aan een kind = ook kijker van de ploeg

- Een account dat aan een kind gekoppeld wordt, wordt ook kijker van elke actieve ploeg waar dat kind in de kern staat. Wie al beheerder is, blijft dat.
- Bij het doorschuiven volgt wie de oude ploeg volgde ook de nieuwe. "Ongedaan maken" draait dat mee terug.
- Bij het ontkoppelen vraagt de app of het account kijker blijft of uit de ploeg moet.
- Bovenaan Spelers koppelen staat wie gekoppeld is maar de ploeg nog niet volgt, met een lijst om ze in één keer toe te voegen.
- Wie geblokkeerd is of een ploeg zelf verliet, komt er niet vanzelf weer bij. Bij het verlaten blijft daarvoor enkel het tijdstip bewaard, zonder naam of e-mailadres.

## v3.0.143 — Iemand aanstellen: kiezen uit de accounts

- De eigenaar kiest bij het aanstellen van een kijker, ploegbeheerder of clubbeheerder nu gewoon een account uit de lijst, met zoeken op naam of e-mail. Een e-mailadres intikken hoeft niet meer. Wie er al bij hoort, is aangeduid.
- De knop heet nu "Iemand aanstellen". Wie mag aanstellen en wie een bevestigd adres nodig heeft, blijft gelijk.

## v3.0.142 — Vroeger weg op een tornooi: juiste ploeg en reden

- Bij een tornooi met twee ploegen stond wie vroeger wegging onder "Niet toegekend aan een ploeg", omdat het opslaan van de tornooiselectie de ploeg wiste van wie niet beschikbaar is. De ploeg blijft nu bewaard, en waar ze al gewist is komt ze uit de laatste wedstrijd van die speler.
- De reden staat erbij, bv. "vertrokken tijdens de wedstrijd tegen Gent: ziek". Een reden uit de tornooiselectie zien kijkers enkel als dat deel voor hen openstaat.

## v3.0.141 — Vroeger weg op een tornooi, en een korter infovenster

- Wie tijdens een tornooi wegging en voor de rest van de dag afgemeld werd, stond in het verslag als niet beschikbaar. Die blijft nu bij Geselecteerd, met erbij tijdens of na welke wedstrijd. Geldt voor de tornooipagina, het tornooiverslag en de PDF's, ook bij bestaande tornooien. Wie nooit kwam, blijft bij Niet beschikbaar.
- Zo'n tornooi telt nu ook mee op de spelerspagina.
- Info bewerken bij een tornooiwedstrijd toont geen soort, adres, locatie, trainer en afgevaardigde meer: die komen van het tornooi. Soort en adres staan ook niet meer op het wedstrijdscherm, in het verslag en in de PDF van een tornooiwedstrijd. Bewaarde gegevens blijven staan.
- Datum en startuur in Info bewerken staken op een smal scherm uit het kader.

## v3.0.140 — Recentste tornooiwedstrijd bovenaan

- Op de tornooipagina staat de recentste wedstrijd bovenaan, en Eindronde boven Poulewedstrijden, zowel bij Nog te spelen als bij Gespeeld. Een wedstrijd zonder uur komt achteraan haar dag.
- Het tornooiverslag, de PDF's en de nummering van de wedstrijden blijven op speelvolgorde.

## v3.0.139 — Fase, terrein en punten bij een tornooiwedstrijd

- Bij een tornooiwedstrijd kies je de fase (poulewedstrijd, 1/8, kwart- of halve finale, troostfinale, finale, plaatsingswedstrijd) en vul je het terrein in, bij het toevoegen en via Info bewerken. Nieuw optioneel veld `trnFase` op de wedstrijd; `terrein` bestond al.
- De tornooipagina zet de wedstrijden onder Poulewedstrijden en Eindronde. Zonder enige fase blijft de lijst zoals ze was.
- Vinkje "Telt mee voor de punten": standaard aan in de poule en zonder fase, af in de eindronde. Nieuw optioneel veld `trnPunten`, enkel bewaard als het van die standaard afwijkt.
- Tornooiverslag en PDF tonen de stand apart voor poule en eindronde, en fase en terrein bij elke uitslag. Ook in het tornooiplan.
- Datum en uur staken op een smal scherm uit het kader bij het toevoegen van een tornooiwedstrijd.

## v3.0.138 — Voornaam en achternaam apart, gsm-nummer door de eigenaar

- Registreren vraagt voornaam en achternaam in twee verplichte velden. Bewaard wordt nog altijd één naam.
- De eigenaar kan in Alle gebruikers zelf een gsm-nummer bij een account zetten. Nieuw optioneel veld `users/<eigenaar>/gsmGebruikers/<uid>`, enkel door de eigenaar te lezen; geen nieuwe regels nodig. Dat nummer wint bij het tonen, een afwijkend eigen nummer staat eronder.
- Gsm-nummers in Alle gebruikers zijn gewone tekst (geen streep, vet of kleur) en blijven aantikbaar.
- Privacyverklaring en handleiding aangevuld.

## v3.0.137 — Kortere vraag naar het gsm-nummer

- De zin over wie je gsm-nummer kan zien staat niet meer bij het registreren, in het gsm-venster en bij Instellingen → Account. In de privacyverklaring en de handleiding staat ze nog wel.

## v3.0.136 — Aanmelden met Google

- Op het aanmeldscherm staat "Verder met Google". Wie nieuw is, vult daarna nog een gsm-nummer in. Een account zonder wachtwoord bevestigt met Google waar de app anders het wachtwoord vraagt (bv. account verwijderen).

## v3.0.135 — Gsm-nummer bij je account

- Registreren vraagt een gsm-nummer (verplicht). Wie al een account had, krijgt de vraag één keer en kan ze overslaan. Wijzigen kan bij Instellingen → Account.
- Nieuw optioneel veld `users/<uid>/gsm` (en `gsmGevraagd`): enkel leesbaar voor de gebruiker zelf en de eigenaar, die het in Alle gebruikers ziet. Geen nieuwe regels nodig. Privacyverklaring en handleiding aangepast.
- Registreren overschrijft de eigen gebruikerstak niet meer in één keer, zodat een ploeg via een uitnodigingslink nooit kan wegvallen.
- Aanmelden met Google is voorbereid maar staat uit (`GOOGLE_AANMELDEN` in `views-account.js`) tot de aanbieder in de Firebase-console aanstaat.

## v3.0.134 — Kijker aanstellen op e-mailadres

- "Aanstellen op e-mailadres" (enkel de eigenaar) vraagt nu of de persoon kijker of ploegbeheerder wordt; kijker staat voorgekozen. Een kijker hoeft zijn e-mailadres niet bevestigd te hebben, een ploegbeheerder wel. Een bestaande ploegbeheerder wordt hier nooit stil kijker.

## v3.0.133 — Tornooiwedstrijd met opstelling opent weer

- Een tornooiwedstrijd van één deel mét opstelling ging niet open: het scherm liep vast op de keuze "1× / 2× wisselen" (sinds v3.0.131).
- Een reeks positiewisselingen achteraf aanpassen: het venster ging niet open, nu wel.
- Prullenmand: een verwijderde tornooiwedstrijd terugzetten liep vast. Dat werkt weer, met de melding als het tornooi zelf ook weg is.

## v3.0.132 — Nieuwskaartje over wissels per deel

- Op het homescherm staat voor beheerders een kaartje "Wissels per deel (kwart, helft)" dat de keuze 0×, 1× of 2× wisselen aankondigt. Het kruisje haalt het op dat toestel voorgoed weg.

## v3.0.131 — Wisselen per deel, trainerblad, kijkers, eindstand

- Gewone wedstrijden: per deel kiezen hoeveel keer er gewisseld wordt (0×, 1× of 2×), tijdens het bewerken op één regel "Wisselen tijdens kwart 2". De tijdlijn volgt de keuze; bij 2× teken je start, na 1/3 en na 2/3. Nieuw optioneel veld `wisselPerDeel` op de wedstrijd.
- De lange uitleg bij de planner zit nu achter "Hoe werkt dit?". De info van een geplande wedstrijd is inklapbaar en de selectie staat standaard dicht.
- Trainerblad inlezen: de app telt de wisselmomenten per deel (0×, 1× of 2×) en gebruikt hun echte minuut. Een moment vlak na een deelgrens (46' bij delen van 15') geldt niet meer als start van dat deel en overschrijft de opstelling niet meer.
- Eén kijker uit één wedstrijd houden bestaat niet meer; "alle kijkers" (enkel vóór de aftrap) blijft. Een oud veld `kijkersGeblokkeerd` wordt genegeerd.
- Tornooi afsluiten vraagt de eindstand (optioneel).

## v3.0.130 — "1× / 2× wisselen" enkel bij één deel

- De keuze "1× wisselen / 2× wisselen" verschijnt alleen nog bij een wedstrijd van één deel (planscherm, planvenster en wizard).

## v3.0.129 — "1× wisselen / 2× wisselen"

- De keuze tussen halfweg en in 3 delen heet nu "1× wisselen" en "2× wisselen" (titelregel van de planning) en "Gepland wisselen: 1× / 2×" in de wizard en het planvenster, zodat duidelijk is dat ze over wisselen gaat.

## v3.0.128 — Planningskaart compacter

- Bij een wedstrijd met één deel staat de keuze "Halfweg / In 3 delen" op de titelregel "Opstelling", naast het potloodje.
- De info op het scherm van een geplande wedstrijd staat in twee kolommen (label klein boven de waarde); lange waarden zoals trainers en adres over de volle breedte.

## v3.0.127 — Geen "Deel 1" bij één deel

- Heeft een wedstrijd maar één deel, dan staat de titel "Deel 1" niet meer boven de wisselminuten in de planningskaart.

## v3.0.126 — Wedstrijdplan-PDF: middenveld bij wissels in 3 delen

- Bij "In 3 delen" toont de wedstrijdplan-PDF (en het tornooiplan) drie velden naast elkaar: start, na 5' en na 10' (bij een blok van 15'). De wissels van elk moment staan onder het veld waar ze bij horen. Halfweg-wedstrijden blijven ongewijzigd.

## v3.0.125 — Keuze halfweg / in 3 delen ook in de wizard

- Bij een tornooiwedstrijd staat de keuze "Wissels plannen: Halfweg / In 3 delen" ook in de wizard (stap Opstelling) en in het venster waar je de wissels plant.

## v3.0.124 — Tornooiwedstrijd: wisselen in 3 delen

- Bij een geplande tornooiwedstrijd kies je "Halfweg" (standaard) of "In 3 delen". Bij 3 delen teken je het veld bij de start, na 1/3 en na 2/3 van een blok (5' en 10' bij 15'); de wissels krijgen de minuut van hun moment. Nieuw optioneel veld `wisselDelen` op de wedstrijd.
- De wedstrijdplan-PDF toont bij 3 delen nog start en einde met alle wissels ertussen.

## v3.0.123 — Forfait bij een tornooiwedstrijd, tornooien aanklikbaar op Vandaag in mijn club

- Forfait kan nu ook bij een tornooiwedstrijd (bij de uitslag en achteraf via Bewerken). De ploeg die forfait geeft verliest en telt zo mee in de punten van het tornooi.
- Op "Vandaag in mijn club" openen eigenaar en clubbeheerder ook de tornooien van ploegen waar ze zelf geen lid van zijn.

## v3.0.122 — Tornooi met twee ploegen: trainers en afgevaardigden per ploeg

- Bij twee ploegen kies je per trainer en per afgevaardigde: Beide, of één van de twee ploegen. Zonder keuze geldt iemand voor beide.
- De tornooi-info en de PDF tonen de indeling ("Zwart: … · Wit: …"); een wedstrijd van een ploeg toont enkel de trainers en afgevaardigden van die ploeg (ook voor de trainerstatistieken).
- Nieuwe optionele velden `trainerPloeg` en `responsiblePloeg` op het tornooi; de volledige lijst blijft ongewijzigd, dus geen migratie.

## v3.0.121 — "Niet geselecteerd" weg uit het tornooiverslag

- "Niet geselecteerd" staat niet meer in het tornooiverslag en de tornooi-PDF, en "Niet voor deze wedstrijd geselecteerd" niet meer bij een tornooiwedstrijd.

## v3.0.120 — Link delen: klein icoontje bij de ploegnaam

- De grote knop "Link delen" op de tornooipagina is vervangen door een klein deelicoontje rechts op de regel "Ploeg" in de infokaart.

## v3.0.119 — Tornooi: "Afspraakuur"

- "Verzamelen om" heet nu "Afspraakuur", in het invulscherm en bij de info van het tornooi. Het staat enkel bij de info als het is ingevuld; bestaande gegevens blijven ongewijzigd.

## v3.0.118 — Link naar een tornooi delen

- Op de tornooipagina staat een knop "Link delen": een link naar het tornooi die je via WhatsApp kan sturen. Wie de ploeg volgt, landt na het openen (en aanmelden) op dat tornooi; wie ze niet volgt, krijgt een melding. Geen publieke link: de rechten blijven zoals ze waren. Een tornooi op concept kan niet gedeeld worden.

## v3.0.117 — Tornooi met twee ploegen: alles per ploeg

- De selectiekaart bij een wedstrijd toont geen spelers van de andere ploeg meer onder "Niet voor deze wedstrijd geselecteerd".
- Het deelbericht, de samenvatting bovenaan het tornooiverslag en de PDF staan per ploeg (eigen balans en punten), in plaats van één som over beide ploegen.
- "Speeltijd over het tornooi" en "Speeltijd over de dag" (pagina, verslag, verslag-PDF en tornooiplan-PDF) zijn per ploeg, met wedstrijden genummerd per ploeg.

## v3.0.116 — Tornooi met twee ploegen: resultaten per ploeg

- De cijfers (gewonnen, gelijk, verloren, doelpunten) op de tornooipagina, de uitslagen in het tornooiverslag en de tabellen in de PDF staan bij twee ploegen per ploeg, elk met zijn eigen balans.

## v3.0.115 — Potloodje bij de selectie van een geplande wedstrijd

- Ploegbeheerders krijgen op de selectiekaart van een geplande wedstrijd (ook een tornooiwedstrijd) een potloodje om de selectie meteen aan te passen.

## v3.0.114 — Geplande tornooiwedstrijd toont zijn selectie

- Op het scherm van een geplande tornooiwedstrijd staat de selectie zodra ze is ingegeven, ook als de opstelling nog niet gemaakt is. Een gespeelde tornooiwedstrijd blijft enkel de afwijkingen tonen.

## v3.0.113 — Tornooi: Ploegen & selectie samen, filter op ploeg

- Bij een tornooi met twee ploegen staan "Ploegen" en "Selectie" samen in één regel, standaard uitgeklapt; "Niet geselecteerd" is van de tornooipagina weg.
- Boven de wedstrijden van zo'n tornooi staat een filter op ploeg (Alle / ploeg 1 / ploeg 2). De cijfers van het tornooi blijven die van de hele dag.

## v3.0.112 — Selectie op de wedstrijdkaart en per ploeg in het tornooiverslag

- Een geplande wedstrijd met selectie toont op de kaart "Selectie · N", en "Opstelling · N" zodra ook de opstelling er is (gewone en tornooiwedstrijden).
- Het tornooiverslag en de PDF delen de dagselectie bij twee ploegen in per ploeg, met daarna wie aan geen ploeg is toegekend.

## v3.0.111 — Tornooi met twee ploegen: selectie per ploeg

- Op de tornooipagina staat de selectie bij twee ploegen per ploeg (met aantal), daarna wie aan geen enkele ploeg is toegekend, en dan de niet-beschikbaren.

## v3.0.110 — Vandaag in mijn club: Wedstrijden boven Tornooien

- Op een dag in de toekomst heet de kop "Wedstrijden" (was "Op het programma"), en de tornooien staan nu onder de wedstrijden in plaats van erboven.

## v3.0.109 — Nieuwskaartjes op het homescherm

- Mededelingen staan nu als kaartje bovenaan het ploegenscherm, met een kruisje: wie erop tikt, ziet het kaartje op dat toestel niet meer terug. Enkel voor beheerders.
- Eerste kaartje: de wedstrijden van de tweede seizoenshelft staan in de app.

## v3.0.108 — Tornooien en wedstrijden: overal dezelfde kleuren

- Een tornooi dat nog niet afgesloten is, staat oranje (zoals een geplande wedstrijd); een afgesloten tornooi groenblauw (zoals een gespeelde wedstrijd). Dat geldt in de kalender van een ploeg, op "Vandaag in mijn club" en op het ploegscherm.
- Op "Vandaag in mijn club" is een gespeelde wedstrijd nu groenblauw in plaats van groen, gelijk aan de kalender.
- De aparte groene tornooistip en de legenda "tornooi" zijn weg; de badge "Tornooi" is blauw.

## v3.0.107 — Statistieken: gastspelers krijgen geen selectiepercentage

- In het blok "Geselecteerd" bij de statistieken staat een speler die enkel als gast voorkwam niet meer met "1/4" en een percentage (één keer meespelen zette hem op 100% en elke speeldag daarna telde als gemist). Hij staat nu onder de gewone spelers met "gastspeler" en het aantal keer ("2×"). Een speler die ook ooit als gewoon lid voorkwam, blijft zoals voorheen.

## v3.0.106 — De tegel Wedstrijden heet nu Agenda

- De tegel op het ploegscherm heet "Agenda", met "N wedstrijden" eronder. De kop van het scherm volgt de weergave: "Wedstrijden" in de lijst, "Agenda" in de kalender. De handleiding is aangepast.

## v3.0.105 — Agenda en Wedstrijden samengevoegd

- De tegel Agenda op het ploegscherm is weg. De kalender bij Wedstrijden (weergave Kalender) toont nu ook de tornooien, met de groene stip en de legende, en heeft bovenaan de knop "Zet in mijn agenda" met het selectievenster. Het aparte Agenda-scherm bestaat niet meer; de handleiding is aangepast.

## v3.0.104 — "Zet in mijn agenda": zelf kiezen wat in je agenda komt

- De knop opent een venster met elke komende wedstrijd en elk komend tornooi, met een vinkje. Alles staat standaard aan. Snelle keuzes bovenaan: Alles, één chip per ploeglabel (als er meer dan één is) en Tornooien. De groene knop toont het aantal.
- Tornooien komen als hele dag in de agenda, met de plaats.

## v3.0.103 — Tornooien op het Vandaag-scherm van de club

- Op "Vandaag in mijn club" staan nu ook de tornooien van die dag: kaartjes bovenaan (ploeg, naam, plaats, afgesloten), een groene stip op de weekstrook en een telling in het kadertje op de homepage ("… · 2 tornooien"). Een tik opent het tornooi als je lid bent van die ploeg. Tornooien van een zusterploeg die je niet mag lezen, vallen stil weg.

## v3.0.102 — Meerdere wedstrijden tegelijk verwijderen, en een betere dubbeldetectie bij de import

- Bij Meerdere aanpassen staat nu een knop "Verwijderen…". Je vinkt wedstrijden aan, ziet een lijst van wat verdwijnt en bevestigt. Per wedstrijd wordt eerst een veiligheidskopie bewaard (terug te vinden bij Teruggevonden); lukt de kopie niet, dan blijft die wedstrijd staan. Enkel geplande en geannuleerde wedstrijden; een gespeelde of lopende wedstrijd blijft altijd staan.
- Kalender importeren: de v3.0.101-regel (een ander bondsnummer = een andere wedstrijd) was te streng, want op bestaande wedstrijden staan A- en B-nummers soms verwisseld; daardoor werden bestaande wedstrijden als nieuw aangeboden. Nu beslist het ploeg-label: een vondst op wedstrijdnummer of sleutel geldt enkel als het label van de bestaande wedstrijd past bij dat van de regel, en een bestaande wedstrijd hoort bij hoogstens één regel. Zo blijft "KSV Oudenaarde B" nieuw naast een bestaande A-wedstrijd, zonder dat bestaande wedstrijden dubbel komen.

## v3.0.101 — Kalender importeren: een A- en een B-wedstrijd van dezelfde club worden niet meer als één gezien

- Stond er van een club twee wedstrijden op dezelfde dag (bv. "KSV Oudenaarde A" en "KSV Oudenaarde B"), dan kreeg de tweede in de import ten onrechte "Staat er al" omdat ze dezelfde bestaande wedstrijd claimde, en werd ze niet toegevoegd. Nu telt het wedstrijdnummer van de bond (verschillende nummers = verschillende wedstrijden) en hoort een bestaande wedstrijd bij hoogstens één regel uit de kalender.

## v3.0.100 — Feedback: per persoon telt enkel het laatste antwoord

- In het feedbackoverzicht bij App-beheer tellen het gemiddelde, de verdeling en de lijst enkel het laatste antwoord van elke persoon. Een oudere score van dezelfde persoon telt niet meer mee; bovenaan staat hoeveel oudere antwoorden er genegeerd worden. De oude antwoorden blijven in de databank staan.

## v3.0.99 — Geplande wedstrijden op dezelfde dag staan op uur

- Twee wedstrijden op dezelfde dag stonden soms in de verkeerde volgorde ("Eerstvolgende" op het ploegscherm en de groep "Gepland" in de wedstrijdenlijst sorteerden enkel op datum). Nu eerst de datum, dan het uur (9:30 vóór 10:00); een wedstrijd zonder uur komt achteraan haar dag.

## v3.0.98 — RBFA: nieuw adres voor de kalender en het wedstrijdblad

- Het inlezen van een kalender en van een wedstrijdblad van de bond lukte niet meer: het adres `datalake-prod2018.rbfa.be` bestaat niet meer. De app vraagt nu alles aan `www.rbfa.be/graphql`, het adres dat de site zelf gebruikt. De vragen zelf zijn ongewijzigd.

## v3.0.97 — Een bondsblad overschrijft geen elders gevolgde wedstrijd meer

- Een blad van de bond (clubronde of één wedstrijd) kon een wedstrijd overschrijven die op een ander toestel live gevolgd was, als het eigen toestel nog een oudere kopie zonder blokken had. Nu leest de app vóór het overnemen eerst de cloudkopie: heeft die een echte klok, dan haalt ze het verslag terug en neemt ze het blad niet over. In het in één keer overnemen komt zo'n wedstrijd in het overzicht met "elders al gevolgd".
- Ook de bewaring zelf is voorzichtiger bij een klok die van een blad komt; een tweede blad over een wedstrijd waarvan de klok zelf van een blad kwam, blijft mogelijk.

## v3.0.96 — Geplande wedstrijd: de selectie staat erbij zodra ze is ingegeven

- Op het scherm van een geplande wedstrijd staat de kaart "Selectie" onder Info, ook voor de beheerder en ook als er nog geen opstelling is. Tot nu zag enkel een kijker ze; een beheerder zag de selectie pas na het aanmaken van een opstelling.

## v3.0.95 — Wedstrijdverslag: geen "Niet geselecteerd" meer

- In het wedstrijdverslag op het scherm staat de regel "Niet geselecteerd:" niet meer (in de PDF stond hij al niet). "Niet beschikbaar" en "Geselecteerd maar niet aanwezig" blijven.

## v3.0.94 — Feedbackvraag "Hoe bevalt MatchDelegate?" en overzicht bij App-beheer

- Een pop-up met 1 tot 5 sterren, daarna een invulscherm voor een aanbeveling of opmerking (niet verplicht). Ze verschijnt bij iedereen bij het openen van de app, behalve bij accounts die nog geen twee weken bestaan en bij gasten. Na een antwoord pas na drie maanden opnieuw, na "Later" na drie dagen.
- Bij App-beheer (enkel de eigenaar) staat een scherm "Feedback" met het gemiddelde, de verdeling per aantal sterren en alle antwoorden met naam, e-mail, rol, ploeg en appversie.
- Nieuwe databanktak `feedback/<uid>/<id>`. De regel staat in `database.rules.json` en moet in de Firebase-console gepubliceerd worden; zolang dat niet gebeurd is, faalt het versturen met een melding en komt de vraag de volgende dag terug.

## v3.0.93 — Trainers koppelen als eigen scherm, zoals Spelers koppelen

- Nieuw scherm "Trainers koppelen" (knop in het blok Trainers in Clubbeheer), met een schakelaar "Per trainer | Per account", zoeken, een ploegfilter en "Nog zonder account". Een tik op een rij opent een venster om te koppelen of te ontkoppelen (met zoeken) of de cijfers te openen. Een account met dezelfde naam als de trainer staat bovenaan.
- De koppeling zelf blijft dezelfde (`clubs/<club>/trainers/<uid>`), er verandert niets aan de opgeslagen gegevens.

## v3.0.92 — Trainers koppelen in een venster, leesbaar in donker

- Het blok Trainers in Clubbeheer is compact: een samenvatting en één knop "Trainers koppelen". Koppelen, ontkoppelen en de cijfers per trainer zitten in dat venster (met een knop "Cijfers" per trainer). Een koppeling die bij geen enkele ploeg past, blijft in het blok staan met "Ontkoppelen".
- De rijen in de vensters "Trainers koppelen" en "Koppel één trainer" zijn nu ook in de donkere modus leesbaar.

## v3.0.91 — Homepage: clubnaam met potloodje voor een clubbeheerder

- Voor een clubbeheerder staat de clubnaam in dezelfde stijl als voor een ander, zonder "Clubbeheerder" eronder, met een klein potloodje naast de naam. Tikken op de kop opent nog steeds het clubbeheer.

## v3.0.90 — Homepage: geen wit vlak rond de clubnaam van een clubbeheerder

- De kop met de clubnaam en "Clubbeheerder" (aantikbaar voor wie de club beheert) heeft geen wit vlak meer; ze staat los op de pagina, op één lijn met de kaartjes.

## v3.0.89 — Homepage zonder kader, licht en donker

- Het kader rond de club op de homepage is weg, in de lichte en de donkere modus: de kaartjes staan los op de pagina, zoals op het ploegscherm. De clubnaam houdt haar lijntje eronder.

## v3.0.88 — Homepage: donkere kaartjes, koppen zonder lijn

- In de donkere modus zijn de kaartjes op de homepage donker (iets lichter dan het kader), met de gekleurde linkerrand en een subtiel pijltjesrondje.
- De lijnen boven "Mijn ploegen", "Mijn spelers" en "Trainer" zijn weg; er zit meer ruimte tussen de delen. De lijn onder de clubnaam blijft.

## v3.0.87 — Homepage en ploegscherm: wit kader, zonder sleephandvat, groene tegelranden

- Het kader om de homepage is wit; de kaartjes houden hun groene vulling en gekleurde linkerrand.
- De zes puntjes op de ploegkaarten zijn weg. Een ploegkaart ingedrukt houden pakt hem op om de volgorde te wijzigen; een korte tik opent de ploeg nog.
- In de donkere modus is het rondje met het pijltje wit, net als in de lichte stand.
- Het huisje (en het wisselknopje) in de kopbalk is wit, zoals het tandwiel.
- De tegels op het ploegscherm hebben allemaal dezelfde groene onderrand.

## v3.0.86 — Homepage: pijltjes ook op twee ploegkaartjes naast elkaar

- Ook op de kaartjes in twee kolommen staat nu het rondje met het pijltje. De rol wordt afgekapt als hij niet past (op een smalle telefoon "Ploegbehe…").

## v3.0.85 — Homepage: pijltje in het midden van het rondje

- Het pijltje in het cirkeltje op de kaartjes is nu een getekend pijltje en staat precies in het midden (het teken "›" zat te laag).

## v3.0.84 — Homepage: rustigere kaartjes, weer op 100%

- De kaartjes op de homepage hebben een dunnere rand (3px), geen schaduw meer en het pijltje staat in een eigen cirkeltje (niet in de twee-kolommenweergave, daar is te weinig plaats).
- De homepage staat weer op 100%, even groot als de andere schermen, en de kopbalk is overal even groot (ook op 100%).

## v3.0.83 — Homepage: geen ondertitel onder de Vandaag-kaart

- De ondertitel "Clubwedstrijden bekijken" (en "Wedstrijden van mijn ploegen bekijken") onder de Vandaag-kaart is weg; de kaart toont enkel nog de telling.

## v3.0.82 — Homepage: geen "Verlaten" op de ploegkaart, rol in dezelfde stijl

- Het woord "Verlaten" staat niet meer op de ploegkaarten. Een ploeg niet meer volgen kan nog via Instellingen → Ploegen die ik volg.
- "Ploegbeheerder" staat in dezelfde grijze stijl als "Kijker".

## v3.0.81 — Homepage: kleiner op laptop, strakker, trainer onder de spelers

- Op laptop staat de homepage op 110% in plaats van 115% (de kopbalk op de andere schermen schaalt mee).
- Minder ruimte tussen de kaarten, de tussentitels en de club-kaders.
- Bij één club staat het deel "Trainer" onder "Mijn spelers"; bij meerdere clubs blijft de trainerkaart in het kader van haar club.

## v3.0.80 — Homepage per club, trainerkaart, duidelijker potlood

- "Vandaag in mijn club" staat bij meerdere clubs in het kader van elke club en telt enkel de wedstrijden van die club; het Vandaag-scherm erachter filtert mee.
- Het clubpotloodje ("Clubbeheerder") zoekt de club ook op naam als het club-id nog niet binnen is.
- Nieuw: een kaart "Trainer" in het kader van de club waar je aan een trainersnaam gekoppeld bent; ze leidt naar je trainerscijfers.
- Het potlood bij de opstelling van een geplande wedstrijd is een lichte lijnknop met een donkere pen (groen met een vinkje tijdens het bewerken), in plaats van een blauwe pen op een zwarte knop.

## v3.0.79 — Homepage: één kader met tussentitels, twee kolommen

- De clubnaam, "Vandaag bij mijn ploegen", "Mijn ploegen" en "Mijn spelers" staan nu samen in één kader, gescheiden door tussentitels en dunne lijntjes, zodat het scherm minder afzonderlijk aanvoelt.
- Zijn er twee of meer ploegen of spelers, dan staan ze in twee kolommen naast elkaar.
- De spelerskaarten hebben dezelfde hoogte als de ploegkaarten en de Vandaag-kaart.

## v3.0.78

**Terugpijl naar een tornooiwizard die er niet meer is.** Het scherm van de tornooiwizard bleef in de geschiedenis staan nadat het tornooi was opgeslagen. De terugpijl of de terugknop leidde dan naar een lege pagina met de tekst "Geen wizard." Nu gaat de app in dat geval meteen naar de lijst met tornooien, zonder een extra stap in de geschiedenis.

---

## v3.0.77

**Onderlinge wedstrijd: de stand van de andere ploeg overnemen.** Staat in het venster *Uitslag ingeven* van een onderlinge tornooiwedstrijd (`onderlingId`) en is de wedstrijd van de andere ploeg al afgesloten met een uitslag, dan toont het venster een knop *Stand van <ploeg> overnemen: 3–1*. Die vult de twee velden in, omgekeerd (wat de andere ploeg tegen kreeg, scoorden wij); opslaan doe je zelf. Geen knop zonder koppeling, als de andere wedstrijd nog niet afgesloten is, of bij een forfait. Het vinkje *Speelminuten volgens het plan bewaren* bestond al en vraagt een plan (opstelling per deel).

---

## v3.0.76

**Onderlinge tornooiwedstrijd (Groen tegen Zwart).** In stap 1 van een nieuwe tornooiwedstrijd met twee ploegen staat het vinkje *Tegen onze andere ploeg*. De tegenstander wordt dan "U11IP Zwart" (vast, en hij volgt een gewisselde ploeg), en bij het opslaan maakt de app **ook de wedstrijd van de andere ploeg** aan: zelfde datum, uur, formaat en duur, de eerste ploeg als tegenstander, omgekeerd thuis/uit, de standaardselectie van die ploeg op de bank en nog geen opstelling (`maakOnderlingeSpiegel` in teams-tournaments.js). De twee wedstrijden verwijzen naar elkaar (`onderlingId`, optioneel veld). Het vinkje staat er niet bij het herbewerken. De score wordt nog niet gespiegeld: ze blijven twee losse wedstrijden.

---

## v3.0.75

**Selectie van een tornooiwedstrijd: duidelijker.**

- Bij een nieuwe tornooiwedstrijd van een tornooi met twee ploegen staat bovenaan de selectie: *Dit is de standaardselectie voor Groen, zoals ze bij het tornooi staat. Je kan ze voor deze wedstrijd nog aanpassen.* Bij het herbewerken van een wedstrijd staat dat vakje er niet.
- De twee bijna gelijke knoppen zijn te onderscheiden: **+ Speler van Zwart** (de andere ploeg van het tornooi, met het echte label; voorheen "+ Speler van de andere ploeg") en **+ Speler van andere ploeg** (een andere ploeg van de club).

---

## v3.0.74

**Tornooi met twee ploegen: de geplande wedstrijden volgen een gewijzigde indeling.** Wijzig je achteraf bij een tornooi wie bij welke ploeg hoort (of wie meegaat), dan vraagt de app na het opslaan *Ook de geplande wedstrijden?*, met per ploeg het aantal geplande wedstrijden en wie erbij of eruit gaat. Bij *Ja* verdwijnt een speler die eruit gaat uit die wedstrijd (ook uit het plan per deel, en als kapitein) en komt een speler die erbij komt op de bank van de wedstrijd van zijn nieuwe ploeg. Een lopende of gespeelde wedstrijd blijft ongewijzigd. Is ook de standaardduur gewijzigd, dan volgt die vraag daarna (`trnSelectieVerschil`, `vraagSelectieToepassen`, `pasSelectieToe` in teams-tournaments.js).

---

## v3.0.73

**Tornooien: thuis of uit, geen kloonknop in het overzicht, terug naar het tornooi.**

- **Thuis of uit in een tornooiwedstrijd:** stap 1 van een tornooiwedstrijd heeft een keuze *Wij spelen: Thuis | Uit* (standaard thuis). Bij uit staat de tegenstander vooraan in de titel en de score, zoals bij een uitwedstrijd. Het is een optioneel veld `tornooiUit` op de wedstrijd; `isAway` in core.js leest het voor tornooiwedstrijden. Het wordt ook meegenomen bij herbewerken en klonen. Gewone wedstrijden zijn ongewijzigd.
- **Tornooipagina:** de knop *Kloon als nieuwe wedstrijd* onder elke wedstrijd is weg. In het menu van de wedstrijd zelf blijft het klonen.
- **Een wedstrijd uit een tornooi verwijderen** brengt je terug naar dat tornooi in plaats van naar het ploegscherm.

---

## v3.0.72

**Tornooipagina: geen adres bij de wedstrijden.** Bij een geplande wedstrijd stond het adres als lange tekst rechts op de kaart, en bij een gespeelde wedstrijd in de datumregel. Het tornooi heeft het adres al in zijn infokaart, dus de wedstrijdkaarten in een tornooi tonen het niet meer (`matchItemHtml`, optie `zonderLocatie`). De gewone wedstrijdlijsten blijven het adres tonen.

---

## v3.0.71

**Carrière: geselecteerd zonder gemeten minuten telt als gespeeld.** Een wedstrijd met selectie en score maar zonder speelminuten voor iemand (bv. overgenomen van het bondsblad) stond in de spelerscarrière als *niet gespeeld* met 0 minuten, omdat "gespeeld" enkel telde met minuten. `spelerRijen` (core.js) zet nu bij zo'n wedstrijd op elke rij van een niet-afwezige speler het optionele veld `nm: 1` (geen migratie nodig; een oudere rij leest als vroeger). In het carrièreoverzicht (`carSom`) telt een rij met `nm` mee als **gespeeld** en voor winst, gelijk en verlies; de **speeltijd** en het **gemiddelde per match** rekenen enkel de wedstrijden mét minuten (`mm`), en zonder één gemeten wedstrijd staat er een streepje. Bij de wedstrijd zelf staat "–" in plaats van "0'". Een speler die echt op de bank zat in een wedstrijd waar wel minuten gemeten zijn, blijft 0 minuten en niet gespeeld.

Na deze versie: *Spelercarrières bijwerken* (eigenaar) draaien, zodat de bestaande rijen het veld krijgen.

---

## v3.0.70

**Tornooipagina opgeruimd.**

- **Selectie ingeklapt:** één regel "Selectie · 11 spelers · 8v8 ›"; tik erop voor de namen (geselecteerd, niet geselecteerd, niet beschikbaar). De pagina is zo'n 190 px korter.
- **Kopbalk:** het potlood om te bewerken is een ronde grijze lijnknop, zoals de andere knoppen in de kopbalk (voorheen een gevuld blauw vierkant).
- **Wedstrijdkaarten:** de chips *Tornooi* en *Gespeeld* zijn weg (`matchItemHtml` kreeg de optie `zonderSoort`; `zonderStatus` bestond al). Live, geannuleerd en niet afgesloten blijven zichtbaar; het onderscheid tussen te spelen en gespeeld zit in de twee koppen van de lijst.
- **Knoppen onderaan:** *Tornooi heropenen* is grijs; *Tornooi verwijderen* een dun rood randje met rode tekst in plaats van een roze vlak.
- **Tornooiplan downloaden** staat niet meer bij een afgesloten tornooi (daar heb je het tornooiverslag).
- **Tornooiverslag-knop** staat nu boven de kaart *Speeltijd over het tornooi*.

---

## v3.0.69

**Donkere modus: tabbalk van het livescherm.** De tabbalk onderaan het livescherm (Wedstrijd, Opstelling, Verloop) had een vaste witte achtergrond zonder donkere tegenhanger, dus bleef hij in de donkere modus wit onder een donker scherm. Nu gebruikt hij de kaartkleur.

---

## v3.0.68

**Livescherm: minder knoppen, en een kleine opruiming op de homepage.**

- **Speler weghalen:** de roze ×-knoppen in de lijsten *Op het veld* en *Bank* van het tabblad Opstelling zijn weg. Onderaan staat naast *Speler bijzetten* en *Speler vervangen* een derde knop **Speler weghalen**: je kiest de speler en krijgt dan hetzelfde venster als vroeger bij het kruisje (van het veld, niet aanwezig of vertrokken, geblesseerd). De handleiding is aangepast.
- **Events in het Verloop en het wedstrijdverslag:** elk event heeft nog alleen een klein, rond, grijs potlood; het kruisje per event is weg. **Event verwijderen** staat onderaan het bewerkvenster (en **Positiewisselingen verwijderen** bij een samengevoegde reeks), met dezelfde bevestiging als voorheen. Een reeks positiewisselingen in de rust, die geen potlood heeft, behoudt haar kruisje.
- **Homepage:** onderaan staat nog alleen "App created by Tim Buyse" (zonder "MatchDelegate" en zonder onderlijning), zodat het op één regel past.

---

## v3.0.67

**Livescherm opgeruimd.**

- **Kopbalk:** de titel is enkel de tegenstander ("KFC Merelbeke"); onze ploeg met het label, thuis/uit, de datum en de vorm staan in de regel eronder. Zo past de kopbalk op één regel (88 px) en is hij net zo hoog als op de andere schermen. *Info* is een lijnknop (blauw randje en tekst op donker), zoals de ronde knoppen. Alleen op het livescherm; het verslag en de lijsten houden hun titel.
- **Opnieuw beginnen** staat niet meer op het tabblad *Wedstrijd* (vlak onder *Laatste actie ongedaan maken*) maar op *Verloop*, onder *Wedstrijd afsluiten*. Voorwaarden en bevestigingsvenster zijn ongewijzigd.
- **Raster met acties:** alle negen knoppen zijn neutraal (kaartstijl); enkel de gele en rode kaart houden hun gekleurde icoon. Voorheen had elke knop een eigen kleurvlak.
- **Pauze en Einde match (en Einde kwart):** een zachte kleurtint in plaats van het felle geel en rood: crèmegeel met bruine tekst, zachtrood met donkerrode tekst. In het donker dezelfde kleuren als doorzichtige tint met lichtere tekst.

---

## v3.0.66

**Kopbalktitel overal even groot.** De titel in de kopbalk van het ploegscherm (de ploegnaam) was 18 px; op alle andere schermen was hij 17 px. Nu is hij overal 17 px, behalve op de homepage (ploegkeuze), die op 18 px blijft.

---

## v3.0.65

**Kopbalk: even groot op elk scherm, en knoppen in lijnen.**

- De kopbalk (titel, knoppen, hoogte) heeft op elk scherm de schaal van de homepage: 10% groter op gsm en tablet, 15% op laptop. De rest van het scherm blijft op 100% (`--hz` in `index.html`, enkel op schermen buiten de homepage).
- De knoppen in de kopbalk zijn allemaal een donkere, doorzichtige ronde knop met een dun randje en een lijn-icoon, in één kleur per rol, zoals het kroontje al was: huisje en ploegwissel blauw (`#3b82f6`), beheer groen, tandwiel en kijker grijs, kroontje goud. Het huisje op de andere schermen is dezelfde knop als op de homepage (voorheen een kaal wit icoon). Geen gevulde gekleurde bolletjes meer.
- Het slotje in het wedstrijdverslag en de knop *Wie speelt* in het live-scherm zijn nog kale iconen.

---

## v3.0.64

**Homepage (ploegkeuze): twee teksten.** Onder de kaart *Vandaag in mijn club* staat nu "Clubwedstrijden bekijken" in plaats van "Alles van vandaag bekijken" (zonder club: "Wedstrijden van mijn ploegen bekijken"). Bij *Mijn spelers* staat enkel nog de spelersnaam; het ondertitelregeltje "Carrière bekijken" is weg.

---

## v3.0.63

**Live-melding compact en weg te klikken.** De groene melding "Live: <ploeg> — <tegenstander>" bij een wedstrijd die begint, stond op drie regels midden onderin en lag over de tekst van het verslag dat een kijker las. Nu is het één regel tegen de onderrand: de titel (met puntjes als hij te lang is), *Volgen ›* om de wedstrijd te openen en een kruisje om hem weg te doen. Na 12 seconden verdwijnt hij nog steeds vanzelf. De titel wordt nu ook veilig getoond (`esc`) in plaats van als ruwe tekst. De doelpuntmelding is niet aangepast.

---

## v3.0.62

**Wedstrijdverslag: geen ploegnamen meer onder de score.** De regel "U11IP – KFC Merelbeke" onder de eindscore is weg: de namen staan al in de kopbalk en de kleur van de score (groen, rood, neutraal) zegt de uitslag. Het scorekaartje is zo'n 20 px lager. De strafschoppenreeks en het blokje *Forfait* blijven onder de score staan.

---

## v3.0.61

**Wedstrijdverslag korter.**

- **Notities:** zonder notities is het één regel, met de knop *Bewerken* rechts ernaast (voorheen een tekst en een knop onder elkaar). Heeft de wedstrijd notities, dan blijft het blok zoals het was.
- **Keeper(s):** staat nu direct onder *Speelminuten*, vóór de *Events*. Het volgt nog steeds het oogje voor de minuten bij kijkers.
- **Speelminuten:** de minuten per deel (K1 tot K4) staan klein op dezelfde regel als de balk, in plaats van op een eigen regel eronder. Een speler neemt zo ca. 50 px in plaats van 95. `playerRowHtml` kreeg daarvoor een optionele parameter `kRegel`; het live-scherm en de PDF blijven zoals ze waren.
- **Events:** naast *Goals*, *Wissels* en *Kaarten* staat een knop *Alles*. Het verslag opent nog steeds op alles; met *Goals* wordt het scherm ruim 2000 px korter.

---

## v3.0.60

**Ploegkeuze op laptop: oude breedte, tekst iets groter.** Op laptop (vanaf 1000 px) staat de ploegkeuze weer op de oude kolombreedte van 600 px, met de tekst 15% groter (zoom 1.15; in app-eenheden is de kolom 600 / 1.15). Gsm en tablet blijven 110% op de ploegkeuze, alle andere schermen 100%.

---

## v3.0.59

**Dubbelcontrole: een losse speler is één keuze.** Een losse speler krijgt in elke wedstrijd een nieuw tijdelijk id, dus het venster "Deze speler bestaat misschien al" toonde dezelfde persoon als evenveel keuzes als wedstrijden, en je kon er maar één koppelen. Nu bundelt het venster losse spelers (gast met `fromName` "Losse speler" en zonder `globalId`) op hun naam: één keuze, met alle wedstrijden van deze ploeg. Spelers met een kern of `globalId` blijven op hun id gebundeld.

---

## v3.0.58

**Schaal: enkel de ploegkeuze is groter, ook op laptop.** De ploegkeuze staat op laptop (vanaf 1000 px) op 125% met een kolom van 650 px op het scherm, en op gsm en tablet op 110%. Alle andere schermen staan weer op 100% en hun oorspronkelijke breedte (de 125% voor alle schermen van v3.0.57 was te groot). Eén getal per situatie in `index.html` (`--zoom`, gekoppeld aan `html[data-view]`).

---

## v3.0.57

**Schaal: groter op laptop, de ploegkeuze iets groter op gsm.** Op een laptop (vanaf 1000 px breed) staat de hele app op 125%, met een kolom van 650 px op het scherm (520 px in app-eenheden). Op gsm en tablet blijft alles op 100%, behalve het ploegkeuzescherm: dat is 10% groter. Het gaat om één CSS-getal per situatie (`--zoom` in `index.html`); `render()` zet `html[data-view]` zodat de schaal per scherm kan verschillen. Omdat `zoom` ook `vh`, `dvh` en `vw` mee schaalt, delen de regels voor paginahoogte, pop-ups, toasts, startanimatie en het onderbalkmenu die eenheden opnieuw door `--zoom`.

---

## v3.0.56

**Ploegwisselknop wordt een huisje.** Op het ploegscherm deed de blauwe wisselknop hetzelfde als het huisje op de andere pagina's (naar de ploegkeuze). Is de ploegkeuze je startscherm, dan is die knop nu ook een huisje, met de hulptekst "Naar het startscherm". Heb je het ploegscherm als startscherm gekozen, dan blijft het wisselicoon met "Van ploeg wisselen", want dan doen de twee knoppen iets anders.

---

## v3.0.55

**Vertrokken uit de club als pop-up.** Tik je op het rode kruisje bij een speler op het ploegbewerkscherm, dan komt er meteen een pop-up: *Vertrokken uit de club* (met optionele reden, de speler gaat naar Oud-spelers) of *Enkel uit de kern halen* (gewone verwijdering). Het blauwe vakje onder de kop Spelers blijft enkel nog voor "Ongedaan maken". Een lege rij of een speler in een nieuwe ploeg verdwijnt nog zonder vraag.

---

## v3.0.54

**Oud-spelers.** Een speler die de club verlaten heeft, kan je nu markeren als *vertrokken uit de club* in plaats van hem gewoon te wissen.

- Op het bewerkscherm van een ploeg staat in het vakje na het wegtikken van een speler naast "Ongedaan maken" ook **Vertrokken uit club…**, met een optionele reden. Pas bij "Ploeg opslaan" gaat hij uit de kern en naar Oud-spelers.
- Apart scherm **Oud-spelers** met zoekveld (naam, ploeg, reden): onder Spelers in Clubbeheer voor de hele club, en op het bewerkscherm voor één ploeg. Per speler: laatste ploeg, datum, reden, terugzetten en volledige carrière.
- Terugzetten geeft hem zijn oude id en globalId terug, zodat wedstrijden, carrière en koppelingen weer kloppen. Geef je later iemand met dezelfde naam opnieuw in, dan stelt het dubbelvenster "Terugzetten als …" voor.
- Datamodel: optioneel veld `oudSpelers` op de ploeg (`{id: {p, at, reden, van}}`), per speler samengevoegd bij het synchroniseren. Geen migratie, geen wijziging aan de Firebase-regels.

---

## v3.0.53

- Op het scherm **Vandaag in mijn club** staat bij een wedstrijd met **forfait** nu ook op het kaartje een rode regel "Forfait: naam" (de ploeg die forfait gaf), onder de plaats en de stand.

## v3.0.52

- **Forfait**: bij de uitslag kan je aangeven dat een ploeg **forfait** gaf, met de ploeg die forfait geeft. In het venster *Uitslag ingeven* staat een blok "Forfait (optioneel)" (Geen, onze ploeg, de tegenstander); achteraf kan het via *Bewerken → Forfait*. De ploeg die forfait geeft **verliest**, de andere wint; de score blijft wat je zelf invult en mag leeg blijven (dan beslist enkel het forfait, en telt de wedstrijd als winst of verlies en niet als "zonder uitslag"). Een rood kaartje "Forfait: naam" staat op de wedstrijdkaart en in het verslag, en een regel in de pdf en in het bericht met de uitslag. Niet bij een tornooiwedstrijd. Bewaard als één optioneel veld `forfait` (`us` of `them`) op de wedstrijd; bestaande wedstrijden veranderen niet. `matchResultaat` blijft de enige bron voor winst, gelijk en verlies. De handleiding is aangepast.

## v3.0.51

- Het scherm **Vandaag in mijn club** heeft een **weekstrook** (maandag tot zondag) in plaats van "‹ Vandaag ›" met een verborgen datumveld. Onder elke dag staan **stipjes** voor zijn wedstrijden (oranje gepland, turkoois gespeeld, rood bezig); een dag tikken kiest hem, de gekozen dag is groen en vandaag heeft een groene rand. Met ‹ › blader je per week, **"Kies datum"** opent de kalender voor een andere dag en "Vandaag" brengt je terug. Het scherm toont nog altijd één dag; de hele week wordt in één keer opgehaald (enkel op dat scherm, het ploegkeuzescherm haalt nog steeds enkel vandaag op), zodat een dag kiezen binnen de week meteen gaat. De handleiding is aangepast.

## v3.0.50

- Op een **laptopscherm** staan de kaartjes van het ploegkeuzescherm niet meer ingesprongen, zodat ze even breed zijn als de kaartjes en tegels op de ploegpagina (op een telefoon blijven ze ingesprongen). De pagina **reserveert altijd plaats voor de schuifbalk**, zodat een kort scherm niet 7 px opzij staat ten opzichte van een lang scherm.

## v3.0.49

- Op een **laptopscherm** is het ploegkeuzescherm even breed als de ploegpagina en de andere schermen (568 px, voorheen 460 px): de kopbalk, de inhoud en de zwevende onderbalk met het vraagteken-menu. De vaste balk op het bewerkscherm van een ploeg is even breed. Op een telefoon verandert er niets.

## v3.0.48

- **Bewerkscherm van een ploeg**: de spelersrijen nemen **twee regels** in plaats van drie (positie en zijde of rol staan naast elkaar; bij een keeper of spits krijgt de positie de hele breedte). Onderaan staat een **vaste balk** met **Annuleren** en **Ploeg opslaan**. Het **vinkje rechtsboven bewaart nu echt** (hulptekst "Opslaan"). Het was voordien enkel een uitgang waarbij ongeopslagen wijzigingen in het overzicht bleven staan. De terugpijl en **Annuleren** laten de wijzigingen los en vragen eerst een bevestiging als je iets aanpaste.
- **Trainers en afgevaardigden** hebben nu een veld **Voornaam** en **Familienaam**, zoals de spelers. Bewaard blijft één naam, "Voornaam Familienaam", op dezelfde plek als voordien (een bestaande naam wordt gesplitst op het eerste woord); het trainer-id blijft behouden.

## v3.0.47

- **Scherm Ploeg**: bij "Spelers en instellingen" staat een **groene knop "Bewerken"** over de volle breedte in plaats van een donker vierkantje met enkel een potlood. In het bewerkscherm is het groene potlood in de kopbalk een **ronde groene vinkknop** ("Klaar met bewerken"). De handleiding is aangepast.

## v3.0.46

- **Spelerspagina** (statistieken van één speler): de **naam staat in de kopbalk** i.p.v. "Speler"; de **seizoenskiezer is 40 px** hoog; "Volledige carrière — alle ploegen" is een **kaartje direct onder de grote kaart** met de cijfers (gele rand, zoals Mijn spelers) in plaats van een grijze knop midden in de pagina; en het deel **Tornooien staat helemaal onderaan**.

## v3.0.45

- **Statistieken**: de onderdelen (Topschutters, Meeste assists, Posities enzovoort) zijn nu kaartjes: een icoon in een cirkel, de naam in gewone letters met de uitleg klein eronder, het oogje (zichtbaar voor kijkers) als ronde knop en het uitklappijltje. De icoontjes volgen de gekozen pictogramkleur. De knop **Filter** heeft het woord erbij en is 40 px hoog, ook in het spelerdetail. Clubbeheer houdt zijn eigen vorm.

## v3.0.44

- **Wedstrijdenlijst**: de bovenkant is opnieuw opgebouwd, alles 40 px hoog en met woorden bij de knoppen. Eerst de keuze **Lijst | Kalender**, dan **"+ Nieuwe wedstrijd"** met **"… Meer"** (Kalender importeren, Voorbereiding inlezen, Meerdere aanpassen), dan het zoekveld met de knop **Filter**, en daaronder het kaartje **Gespeeld** met de actieve filters. Het kaartje Gespeeld blijft, zoals sinds v1.66.0. De kalenderweergave heeft dezelfde volgorde.

## v3.0.43

- Op het ploegscherm staat de **clubnaam in het klein onder de ploegnaam**, nu op elke schermbreedte (voorheen enkel op brede schermen). Met de ronde icoonknopjes is er plaats; een lange clubnaam wordt met puntjes afgekapt, de ploegnaam krijgt altijd voorrang.

## v3.0.42

- Kopbalk van het **ploegscherm**: de knoppen zijn nu **ronde icoonknopjes van 30 px**, allemaal gevuld en even groot: Ploeg wisselen (blauw, twee pijltjes), App-beheer (gouden kroontje, enkel de eigenaar), Beheer of Kijken (groen schild of oogje, met het rode getal voor aanvragen) en Instellingen (tandwiel). De woorden staan nog als hulptekst bij de knop. Zo is er bij een eigenaar weer ruimte voor de ploegnaam. Op het ploegkeuzescherm hebben het kroontje en het tandwiel dezelfde stijl. De handleiding is aangepast.

## v3.0.41

- Op de kaart **Eerstvolgende tornooi** staat de **locatie op een eigen regel**, onder de ploeg en de datum, zodat een lang adres de datumregel niet meer afbreekt. Heeft het tornooi geen locatie, dan blijft die regel weg.

## v3.0.40

- Op de kaart **Eerstvolgende tornooi** (ploegscherm) is het kaartje "Tornooi" opgemaakt zoals "Competitie" en "Vriendschappelijk" bij een wedstrijd: omlijnd, niet meer donker. Het kaartje met het formaat (bijvoorbeeld "5v5") blijft donker, zoals "8v8" bij een wedstrijd.

## v3.0.39

- De knop **Beheer** in de kopbalk van het ploegscherm heeft nu het basisgroen van de app (volgt het thema) in plaats van een vaste, feller groen.

## v3.0.38

- Op een **laptopscherm** is de zwevende kopbalk even breed als de pagina eronder (460 px op het ploegkeuzescherm, 568 px op de andere schermen), en de onderbalk op het ploegkeuzescherm ook. Op een telefoon verandert er niets.

## v3.0.37

- De **zwevende kopbalk** (marge, ronde hoeken, lichte schaduw) staat nu op alle schermen, niet alleen op het ploegkeuzescherm. Het **logo** op het ploegkeuzescherm heeft hetzelfde formaat en dezelfde plek als op de ploegschermen, zodat het niet meer verspringt.
- Het ploegkeuzescherm heeft een **zwevende balk onderaan**: links het zoeksymbool (enkel voor wie mag zoeken), in het midden de voettekst, rechts een **vraagteken** met een menu: Handleiding, Wat is er nieuw en "Vraag of opmerking mailen" (de mail krijgt versie, rol en toestel mee). De losse ronde zoekknop en de voetregel op dit scherm zijn daarvoor weggehaald. De handleiding is aangepast.

## v3.0.36

- Ploegkeuzescherm: de kopbalk met het logo is nu een **zwevende kaart** (marge aan de zijkanten, ronde hoeken, lichte schaduw) in plaats van een volle rechthoekige banner, die er in de lichte stand oubollig uitzag. De andere schermen houden voorlopig hun gewone kopbalk.

## v3.0.35

- Ploegkeuzescherm: bij **één club** staat er geen achtergrondvlak meer rond de clubnaam en de drie delen (in de lichte stand zag dat er vreemd uit); de indeling en ruimte blijven gelijk. Bij **meerdere clubs** krijgt elke club nog wel zijn eigen vlak, zodat ze apart staan.

## v3.0.34

- Ploegkeuzescherm: **meer ruimte tussen de delen** (Vandaag in mijn club, Mijn ploegen, Mijn spelers) en het **lijntje rond het clubkader is weg**; alleen een lichte tint blijft.
- Elk deel heeft zijn **eigen randkleur, uit het palet van de app**: Vandaag turkoois (oranje zodra er geplande wedstrijden bij staan, rood als er iets bezig is), Mijn ploegen groen, Mijn spelers geel. Het icoontje staat enkel nog bij Mijn spelers.

## v3.0.33

- Het **ploegkeuzescherm** is opnieuw opgebouwd: bovenaan de **clubnaam** (iets groter, met een groter logo), daaronder **Vandaag in mijn club**, **Mijn ploegen** en **Mijn spelers**, elk met compacte kaartjes in dezelfde stijl en met een icoontje (kalender, spelers, speler). Titels staan op 12 px, de kaartnaam op 13,5 px.
- Alles van **één club staat in een eigen kader**; bij een tweede club staat die er duidelijk apart onder, met zijn eigen clubnaam en ploegen. "Mijn spelers" staat bij meerdere clubs onder de kaders.
- Een **lopende wedstrijd** staat nu als één kaartje "Nu bezig · N wedstrijden" (rood bolletje); de stand zie je na een tik. De knop "+ Ploeg volgen" is kleiner.
- Een ploegbeheerder ziet "Kind koppelen" (voorheen "Kind voorstellen"); een tornooiselectie telt pas mee als het tornooi is afgesloten. De handleiding is aangepast.

## v3.0.32

- De knop **"+ Ploeg volgen"** op het ploegkeuzescherm is kleiner (28 px hoog, tekst 12 px), zodat hij rustiger naast de kop "Mijn ploegen" staat.

## v3.0.31

- De selectie van een **tornooi telt pas mee als het tornooi is afgesloten**. Een tornooi dat nog loopt, nog moet komen of in concept staat, telt niet als "tornooi gespeeld" in de carrière en niet in het tornooiblok van de spelerspagina. Wordt een afgesloten tornooi heropend, dan verdwijnen de carrièrerijen ervan weer; bij een tornooi dat niet meetelt worden ook rijen opgeruimd die er al stonden (één keer per tornooi per sessie, bij het opslaan). De handleiding is aangepast.
- Het kaartje met een **voorstel van een ploegbeheerder** (Clubbeheer → Spelers) is nu ook in de donkere stand goed leesbaar.

## v3.0.30

- De knop op de ledenlijst waarmee een **ploegbeheerder** een kind aan een account voorstelt, heet weer **"Kind koppelen"** (en het venster ook), net als bij een clubbeheerder of de eigenaar. Het gedrag blijft: bij een ploegbeheerder is het een voorstel dat de clubbeheerder goedkeurt, en dat staat in het venster. De handleiding is aangepast.

## v3.0.29

- Op de ledenlijst staat bij een **clubbeheerder of de eigenaar** nu "Kind koppelen" bij elk account: je kiest een kind uit de ploeg en het wordt **meteen** gekoppeld, zonder voorstel en zonder goedkeuring (ook een tweede kind kan). Een gewone ploegbeheerder houdt "Kind voorstellen", voor een account dat nog geen kind volgt.
- Bij een **ploegbeheerder** staat op de ledenlijst nu ook "Verwijderen", enkel voor een clubbeheerder of de eigenaar, en nooit bij jezelf. Het is hetzelfde venster als bij een kijker (blokkeren of enkel verwijderen).

## v3.0.28

- Een account aan een **trainer** koppelen kan enkel nog door de clubbeheerder (Clubbeheer → Trainers → "Trainers koppelen"); de knoppen "Koppel aan trainer" en "Trainer wijzigen" staan niet meer op de ledenlijst van een ploeg.
- Het koppelscherm voor spelers heeft een schakelaar **Per speler | Per account**: eerst een account zoeken (met het vinkje "Nog zonder kind") en dan zeggen welke kinderen eraan hangen, of ze ontkoppelen.
- Een **ploegbeheerder kan een kind voorstellen** voor een account dat nog geen kind volgt (ledenlijst → "Kind voorstellen"). De clubbeheerder ziet de voorstellen in Clubbeheer → Spelers en keurt ze goed (dat legt de koppeling) of wijst ze af. Daarvoor staat een nieuw knooppunt `spelerVerzoeken` in `database.rules.json`: **de regels moeten nog gepubliceerd worden**; tot dan meldt de app dat voorstellen nog niet kan.

## v3.0.27

- Carrièreoverzicht van een speler: per **seizoen een uitklapkaart** (nieuwste bovenaan) met dezelfde negen vakjes als het spelerscherm van een ploeg (gespeeld, doelpunten, assists, speeltijd, gemiddelde per wedstrijd, geel · rood, winst, gelijk, verlies) en daaronder de wedstrijden, per ploeg als de speler dat seizoen bij meer dan één speelde. Het totaal "over alle ploegen en seizoenen samen" is weg. Eén seizoen staat open, meer seizoenen staan dicht. De naam staat niet meer dubbel bij één speler.
- Carrière: per seizoen ook het aantal **tornooien**, de **strafschoppen** (genomen en gescoord) en wat de speler **als doelman** deed (wedstrijden in doel, clean sheets), telkens enkel als het iets zegt. Daarvoor bewaren de carrièrerijen twee kleine extra velden en krijgt elk tornooi een eigen rij per geselecteerde speler (`trn: 1`); oudere rijen lezen als nul. De beveiligingsregels laten dit al toe. Eenmalig na het live zetten: tik als eigenaar op "Spelercarrières bijwerken" om de oude wedstrijden en tornooien aan te vullen.

## v3.0.26

- Verslag: "Bewerken" en "PDF en delen" staan naast elkaar in één rij. Achter "PDF en delen" zitten het bericht met de uitslag, de PDF en de export (Excel/CSV of JSON); een kijker heeft enkel "Delen". De handleiding is aangepast.
- Verslag: de knop "Penalty's" is verhuisd naar het Bewerken-menu (item "Strafschoppen"); na een gelijkspel vraagt de app er bij het afsluiten ook al naar.
- Wedstrijdinfo ophalen (wedstrijdblad inlezen): staat er al iets anders dan op het blad, zoals de trainer, de scheidsrechter, het adres of het terrein, dan staat het vinkje om dat te vervangen nu standaard aan (en je ziet wat er nu staat). Datum, uur en soort blijven standaard staan zoals je ze zelf ingaf. De bulkweg ("Bij de bond nakijken", meerdere wedstrijden tegelijk) blijft enkel aanvullen.

## v3.0.25

- Lay-out: de bleke knoppen (Bewerken, Selectie, Uitslag, Filter, ⋯, Kalender importeren en de rest) zijn neutraal: lichtgrijs in de lichte en navy in de donkere modus, gelijk aan de grijze knop. Alleen de hoofdactie van een scherm is groen. Het bruin en de wisselende groen- en blauwtinten van de bleke knoppen zijn weg; de gestippelde knop voor een bestand kiezen is ook neutraal.

## v3.0.24

- Lay-out: één kleur voor de hoofdactie. De blauwe hoofdknoppen ("+ Nieuwe wedstrijd", "Opslaan", "Aanmelden", "Volgende" en meer) zijn nu het basisgroen, net als de groene knoppen. Het blauwe wisselknopje "Ploeg" in de kopbalk blijft blauw.
- Lay-out: de bleke knoppen (Filter, ⋯, bestand kiezen) zijn in de donkere modus groen getint, zoals in de lichte modus; voorheen blauw.

## v3.0.23

- Ploegkeuzescherm: de clubnaam staat in de tekstkleur (wit in donker) en eronder staat "✎ Clubbeheerder" in groen, net als "✎ Ploegbeheerder" bij een ploegkaart. Voorheen stond er "Club beheren" en de naam in groen.

## v3.0.22

- Kleur: het basisgroen van de app is het donkerdere **#278247** (licht én donker), i.p.v. #2f9e57. Een ploeg met een eigen hoofdkleur houdt die; alleen het oude standaardgroen schuift mee. Het synchronisatiebolletje, de groene melding en de doelpuntmelding gebruiken dit basisgroen.
- Kleur: de standaardkleur van de pictogrammen is **zwart in de lichte en wit in de donkere modus**. In Instellingen → Weergave blijft de kleur kiesbaar; "Groen" is er bijgekomen, "Zwart" en "Wit" zijn de standaard en dus geen aparte keuze meer.
- Ploegkeuzescherm: de clubnaam is in donkere modus het basisgroen (voorheen pastelgroen) en het ploegkaartje heeft een turkooizen rand.
- Wedstrijden: de chip "Gepland" of "Gespeeld" valt weg in de Wedstrijden-lijst en op het ploegscherm (waar een kop dat al zegt), en ook "Gepland" bij het tornooi op het ploegscherm. In de kalender blijft de statuschip staan. De vorm-chips ("8v8" en "4 × 15'") blijven apart.

## v3.0.21

- Lay-out: het scherm Wedstrijden heeft nog één rij met "+ Nieuwe wedstrijd" en een knop "⋯". Kalender importeren, Voorbereiding inlezen en Meerdere aanpassen zitten achter die knop; de lijst begint daardoor ongeveer 130 pixels hoger. De handleiding is aangepast.

## v3.0.20

- Lay-out: het vergrootglas voor spelers zoeken staat vast linksonder op het ploegkeuzescherm (met een effen achtergrond en een lichte schaduw) in plaats van midden in de lege ruimte onder "Mijn spelers".

## v3.0.19

- Lay-out: de uitklappers (Statistieken, Clubbeheer, het carrièreoverzicht en de inklapbare kaarten in het wedstrijdverslag) hebben een lijnpijltje in plaats van het kleine driehoekje; open wijst omlaag, dicht naar rechts.

## v3.0.18

- Lay-out: de filterchips op Statistieken en op de spelerspagina staan op één regel (die zijwaarts scrolt als er meer chips zijn dan er passen), in plaats van dat "Competitie" naar een tweede regel viel.
- Lay-out: de knop "+ Nieuwe wedstrijd" is van het startscherm van de ploeg gehaald; hij staat bovenaan het scherm Wedstrijden. De handleiding is aangepast.

## v3.0.17

- Lay-out: consistente kopstijlen. Kopjes in hoofdletters zijn overal 12px / gewicht 700 (ook "Vandaag in mijn club" en de uitklappers), ploeg- en clubnamen 18px / 700, grote cijfers 800, rangnummers 700. De seizoenskoppen op het carrièreoverzicht zijn nu grijze hoofdletters zoals de andere kopjes.

## v3.0.16

- Lay-out: knoppen en invoervelden gebruiken hetzelfde lettertype als de rest van de app (voorheen Arial).
- Lay-out: de tegels op het ploegscherm hebben rondere hoeken, een zachtere schaduw en minder zware tekst; de dikke onderrand blijft.
- Nieuw in Instellingen → Weergave: **Kleur van de pictogrammen**, per toestel, met een venster met kleuren (standaard de ploegkleur, groen). Felle en pastelkleuren; wit enkel in donkere modus, zwart en leisteen enkel in lichte modus. De kleur geldt voor de tegels en voor de pictogrammen in kopjes, uitklappers en kaarten; knoppen en de kopbalk blijven zoals ze zijn.
- Carrièreoverzicht van een speler: alle ploegkaarten per seizoen staan standaard ingeklapt.

## v3.0.15

- Spelers doorschuiven: de spelersrijen zijn nu ook leesbaar op een donker scherm (eigen rijstijl die met het thema meegaat; de aangevinkte speler krijgt een zachte groene achtergrond). Voorheen stond er lichte tekst op een licht kaartje.

## v3.0.14

- De carrièretegel van een gekoppeld kind staat op het startscherm van een ploeg nog enkel bij de ploeg waar het kind in de kern zit. De terugvaltegel op elke andere ploeg is weg; de carrière van een kind dat verhuisde bereik je via "Mijn spelers" op het ploegkeuzescherm.

## v3.0.13

- Het scherm **Meekijken** (wedstrijd van een zusterploeg) toont geen doelpunten en geen spelersnamen meer. Wel: stand, lopende klok, deel of rust, wie bijhoudt, en een kaartje met wanneer, begonnen om, waar en soort.
- Het clubbeheerscherm opent met alle uitklappers dicht, ook de ploegenlijst.

## v3.0.12

- Carrièreoverzicht van een speler: de ploegkaarten per seizoen hebben een pijltje en de regel "Tik om de N wedstrijden te zien"; de eerste kaart staat open.
- Per wedstrijd staan stand, minuten en doelpunten/assists in vaste kolommen, zodat de stand altijd onder elkaar staat. Assists krijgen het pijltje en staan klein onder de doelpunten. De stand kleurt groen bij winst en rood bij verlies.
- Een beheerder ziet op het wedstrijdtabblad van een lopende wedstrijd wie anders de wedstrijd bijhoudt.

## v3.0.11

- Een kijker ziet op het live-scherm wie de wedstrijd bijhoudt ("Wordt bijgehouden door …").
- Op het speeldagkaartje staat bij rust nu welke rust: "rust na kwart 2".
- Nieuw scherm **Meekijken**: tik je op een wedstrijd van een zusterploeg van je club waar je zelf niet bij hoort, dan zie je de stand, de klok, het deel of de rust, de doelpunten met naam en minuut, en wie bijhoudt. Geen opstelling, wissels of notities, en je wisselt niet van ploeg. Geen nieuwe databankregels nodig.

## v3.0.10

- Nieuwe handleidingpagina **Als ouder**: de carrière van je kind, hoe je gekoppeld wordt en wedstrijden in je agenda. "Als kijker" verwijst er nu naar.
- De handleiding staat in een eigen bestand (`js/handleiding.js`); `stats-settings.js` is daardoor veel korter. Geen verandering voor de gebruiker.

## v3.0.9

- **Clubbeheer opgeruimd.** Elke ploeg is nu één regel: de hele rij is aantikbaar (opent de ploeg) en rechts staat een "⋯"-menu met in/uit Mijn ploegen, Archiveren, Ploegbeheerder aanstellen en Verwijderen (dezelfde voorwaarden als vroeger). Het blok met de ploegen is van 3400 naar ongeveer 1100 px gegaan.
- **"Jouw" wordt "mijn".** "Vandaag in mijn club" / "Vandaag bij mijn ploegen" en de meldingen bij in/uit Mijn ploegen.
- **Tekst bij Mijn spelers** zonder koppeling verwijst nu naar de clubbeheerder.

---

## v3.0.8

- **Zet in mijn agenda.** In de Agenda staat een knop "Zet in mijn agenda (N)" die de geplande wedstrijden (vandaag en later, geen tornooien, geen afgelaste) als agenda-bestand (.ics) geeft. Het is een eenmalige kopie: opnieuw downloaden werkt de wedstrijden bij in plaats van te dubbelen.
- **Vergrootglas links.** Het zoekknopje onderaan het ploegkeuzescherm staat links.

---

## v3.0.7

- **Zoeken naar een speler.** Onderaan het ploegkeuzescherm staat een klein vergrootglas (enkel voor de eigenaar, clubbeheerders en ploegbeheerders). Het opent een venster waarin je op naam en/of ploeg zoekt, ook zonder accenten. De eigenaar en clubbeheerders doorzoeken alle spelers van hun club, een ploegbeheerder zijn eigen ploegen en de leesbare zusterploegen. Een tik op een speler biedt: de ploeg openen, de volledige carrière, en koppelen aan een account.

---

## v3.0.6

- **Wat is er nieuw als pagina.** In Instellingen onder "Over de app" staat een knop "Wat is er nieuw" met de teksten van de meldingen, nieuwste bovenaan. Je krijgt dezelfde teksten als bij de opstartmelding (een kijker enkel wat voor kijkers bedoeld is).
- **Ongedaan maken bij verwijderen.** Na het verwijderen van een wedstrijd verschijnt onderaan een melding met "Ongedaan maken" (de wedstrijd komt terug uit de prullenmand, met haar notities). Hetzelfde na het opslaan van een ploeg waaruit je spelers haalde: ze komen terug met hun eigen kenmerk.

---

## v3.0.5

- **Code opgesplitst.** Alles van het speler-object (Mijn spelers, ploeg verlaten, Spelercarrières bijwerken, Spelers koppelen, het blok Spelers bij Clubbeheer) staat nu in een eigen bestand, `js/speler-object.js`, in plaats van in `views-account.js`. Geen verandering voor de gebruiker.
- **Spelercarrières bijwerken ruimt ook op.** Rijen die er niet meer horen (een heropende of verwijderde wedstrijd, een speler die uit een wedstrijd werd gehaald op een ander toestel) worden gewist; de melding toont hoeveel.

---

## v3.0.4

- **Uitnodigingen per speler bekijken en intrekken.** Bij een speler (Clubbeheer → Spelers koppelen) staat onder "Uitnodigingen" de lijst van zijn links, met geldigheid, hoeveel accounts ze gebruikten, "Link" en "Intrekken". Nieuw regelblok `clubs/<club>/spelerUitnodigingen`.
- **Verlaten bij de ploeg.** Op "Mijn ploegen" staat bij een ploeg die je als kijker volgt een kleine "Verlaten"-link.
- **Woorden en plaatsing.** "Speler-object vullen" heet "Spelercarrières bijwerken" en staat onderaan App-beheer. Opstarten staat bij Weergave, met de keuzes "Mijn ploegen" en "Mijn laatste ploeg". De teller bij Spelers in Clubbeheer toont koppelingen.
- **Mijn spelers offline.** Het laatst geziene overzicht per kind blijft op het toestel bewaard en wordt getoond zonder verbinding; bij afmelden wordt het gewist.

---

## v3.0.3

- **Handleiding bijgewerkt** voor het speler-object: Mijn spelers, hoe je gekoppeld wordt (clubbeheerder of uitnodigingslink per speler), een ploeg verlaten, waar de app opent, Spelers koppelen aan accounts, en wat er bij de speler bewaard wordt (privacy). Het oude stuk over "Koppel aan speler" bij Leden is vervangen.
- **Koppelscherm met filters.** Spelers koppelen heeft een keuze per ploeg, het vinkje "Nog zonder account", een teller, en sorteert op familienaam.
- **Geen "Volgt: (speler niet meer in de kern)" meer** in de ledenlijst: oude koppelingen per ploeg naar een speler die doorschoof worden overgeslagen.

---

## v3.0.2

- **Carrière van elke speler voor eigenaar en clubbeheerders.** Op de spelerspagina staat de knop "Volledige carrière — alle ploegen" nu ook voor de eigenaar en de clubbeheerders, zonder dat ze aan de speler gekoppeld zijn. De rijen worden per ploeg van de club gelezen (nieuwe leesregel bij `playerCareer/<speler>/rows/<ploeg>`).

---

## v3.0.1

- **Het huisje volgt je opstartscherm.** Het huisje rechtsboven brengt je naar hetzelfde scherm als waarop de app opent: standaard de ploegkeuze (Mijn ploegen), of het startscherm van je ploeg als je bij Instellingen → Opstarten koos voor "Direct in mijn ploeg". Ook zonder open ploeg staat het huisje er, zodat je vanaf bv. Mijn spelers terug kan.

---

## v3.0.0

**Het speler-object.** Een speler heeft zijn eigen carrière, los van de ploeg. Bundelt v2.40 t.e.m. v2.42:

- Spelercijfers staan op spelerniveau (`playerCareer`, `playerLinks`); een gekoppeld account ziet de carrière van zijn kind over alle ploegen en seizoenen bij **Mijn spelers**, één kaartje per kind.
- Accounts koppel je aan een speler op clubniveau (Clubbeheer → Spelers koppelen) of met een **uitnodigingslink per speler**. "Koppel aan speler" bij de ledenlijst is weg; binnen een ploeg volgt "mijn speler" uit de koppeling op spelerniveau.
- Een kijker kan een ploeg zelf verlaten (Instellingen → Ploegen die ik volg). De app opent standaard op het ploegkeuzescherm (te wijzigen bij Instellingen → Opstarten).
- Doorschuiven zet een grafsteen in de bronploeg, controleert zichzelf en voegt geen dubbels toe; de statistieken voegen een doorgeschoven speler samen.
- "Jouw ploegen" heet voortaan **Mijn ploegen**; in Instellingen heet het blok om een ploeg te verlaten **Ploegen die ik volg**. Bij Clubbeheer staat onder Trainers een blok **Spelers** (samenvatting + knop Spelers koppelen), het smallere spelerskaartje staat onder Mijn ploegen.
- Bij de eerste start na deze versie krijgt iedereen een melding "Wat is er nieuw" (maximaal drie keer, met een vinkje om ze niet meer te tonen).

---

## v2.42.2

- **Na het volgen van een ploeg naar het startscherm.** Wie een uitnodiging opent (voor een ploeg of voor een speler) of een code invoert, komt op het ploegkeuzescherm terecht, niet rechtstreeks in de ploeg. Een gast gaat wel rechtstreeks de ploeg in.

---

## v2.42.1

- **Eén kind per kaartje.** Op het ploegkeuzescherm opent het kaartje van een gekoppeld kind enkel zijn eigen carrière, met zijn naam in de kop, niet die van alle gekoppelde kinderen. Hetzelfde voor de knop "Volledige carrière" op de spelerspagina en voor de tegel bij één kind. Bij meerdere kinderen toont de tegel nog steeds iedereen.

---

## v2.42.0

- **Uitnodigingslink per speler.** Bij Clubbeheer → Spelers koppelen kan je bij een speler een uitnodigingslink (met QR en code, 60 dagen geldig) maken. Wie ze opent volgt de ploeg van die speler en is meteen aan hem gekoppeld, ook als hij nog geen account of ploeg had. Meerdere mensen kunnen dezelfde link gebruiken. Het account legt de koppeling zelf, met de code van de uitnodiging (regels bij `playerLinks` en `spelerKoppelingen`).
- **"Koppel aan speler" bij de ledenlijst is weg.** Een account koppel je nog maar op clubniveau aan een speler. Binnen een ploeg leidt de app "mijn speler" af uit die koppeling (via het `globalId`), dus een doorgeschoven speler werkt meteen in zijn nieuwe ploeg. De oude koppelingen per ploeg blijven gelden.

---

## v2.41.0

- **Spelers koppelen aan accounts, op clubniveau.** Bij Clubbeheer staat een knop "Spelers koppelen aan accounts" (eigenaar en clubbeheerder). Je kiest een speler uit alle ploegen van de club en koppelt of ontkoppelt er accounts aan, onafhankelijk van de ploeg: meerdere accounts per speler kan, en een account kan aan meerdere spelers hangen. Je kiest uit de accounts die een ploeg van de club volgen. Is het account lid van de ploeg van de speler, dan wordt ook de koppeling binnen die ploeg gelegd. Nieuw regelblok `clubs/<club>/spelerKoppelingen` (overzicht voor de beheerder); de knop "Speler-object vullen" neemt de bestaande koppelingen ook in dat overzicht op.
- **De app opent standaard op de ploegenlijst**, voor iedereen. Wie liever rechtstreeks in zijn laatste ploeg opent, kiest "Mijn ploeg" bij Instellingen → Opstarten (per toestel).

---

## v2.40.1

- **Mijn spelers onder Jouw ploegen.** Op het ploegselectiescherm staat onder de ploegen een kop "Mijn spelers", met per gekoppelde speler een rij naar zijn carrière over alle ploegen. De losse knop bovenaan is weg.
- **Opstarten.** Nieuwe keuze in Instellingen (per toestel): de app opent op "Mijn ploeg" (zoals voordien) of op "Jouw ploegen". Zonder keuze verandert er niets.

---

## v2.40.0

- **Het speler-object: de carrière hoort bij de speler.** De cijfers van een speler staan nu ook op spelerniveau (`playerCareer/<globalId>`), met een koppeling per account (`playerLinks/<uid>/<globalId>`). Een ouder die aan een speler gekoppeld is, ziet zijn hele carrière over alle ploegen en seizoenen bij **Mijn spelers**, ook als de speler doorschuift of de ouder een ploeg verlaat. Meerdere accounts per speler en meerdere spelers per account kan. Nieuwe, optionele takken met eigen regels in `database.rules.json` (de regels moeten gepubliceerd zijn). Zonder die regels werkt alles zoals voordien.
- **Ploeg verlaten.** Een kijker kan in Instellingen onder "Mijn ploegen" een ploeg zelf verlaten. Is hij aan een speler gekoppeld die nog niet apart bewaard is, dan weigert de app het en zegt waarom.
- **Speler-object vullen.** Eenmalige knop bij App-beheer (enkel eigenaar) die de afgesloten wedstrijden en de bestaande koppelingen overzet naar het speler-object.
- **Spelerspagina:** de rij "Ook gastspeler bij" / "Eigen ploeg" is aanklikbaar en opent zijn pagina bij die ploeg.

---

## v2.38.8

- **Doorgeschoven speler bleef in de bronploeg staan.** Spelers doorschuiven schreef de bronlijst rechtstreeks weg zonder "grafsteen" voor wie vertrok. Een toestel dat de speler nog in zijn cache had, zette hem bij het openen van de app terug (de app bewaart per speler wat de cloud niet kent). Nu schrijft het doorschuiven de grafsteen mee, zoals de gewone verwijderknop al deed.

---

## v2.38.7

- **Doorgeschoven spelers tellen als één speler in de statistieken.** Een speler die naar een andere ploeg doorschuift krijgt daar een nieuw kenmerk; zijn eerdere gastwedstrijden bij die ploeg stonden daardoor los naast zijn nieuwe rij. De statistieken en het spelerdetail voegen ze nu samen op zijn blijvende `globalId`. Alleen op een kopie: de opgeslagen wedstrijden veranderen niet, en de wedstrijden van andere ploegen houden hun kenmerk.
- **Spelers doorschuiven controleert zichzelf.** Na het schrijven leest de app beide lijsten terug; staat een speler nog bij de bronploeg of ontbreekt hij bij de doelploeg, dan volgt een duidelijke melding (en één herstelpoging) in plaats van "overgezet". Staat dezelfde persoon al in de doelploeg, dan komt er geen tweede record bij.

---

## v2.38.6

- **Kroontje zonder inkortingen.** De kopregel van het beginscherm is voor de eigenaar weer zoals vóór het kroontje, met het kroontje als aparte knop naast Beheer: het schildje staat weer in de Beheer-knop en de tussenruimtes zijn weer normaal. Op een zeer smalle telefoon kan de ploegnaam van de eigenaar daardoor afgekapt worden. Voor andere gebruikers verandert er niets.

---

## v2.38.5

- **Ploegwisselknop weer met tekst.** De knop "Ploeg" in de kopregel van het beginscherm toont voor de eigenaar weer het woord erbij (v2.38.4 had er enkel een icoon van gemaakt). De plaats voor het kroontje komt nu van de Beheer-knop, die voor de eigenaar zonder schildje is, en van kleinere tussenruimtes. Voor andere gebruikers verandert er niets.

---

## v2.38.4

- **Kroontje als aparte knop (eigenaar).** Het kroontje voor App-beheer staat in de kopregel van het beginscherm weer los naast Beheer, in plaats van als deel van de Beheer-knop (v2.38.3). Om plaats te maken toont de ploegwisselknop voor de eigenaar enkel het icoon; voor andere gebruikers verandert er niets.

---

## v2.38.3

- **Kroontje naast Beheer (eigenaar).** In de kopregel van het beginscherm zit het kroontje voor App-beheer nu in de Beheer-pil: links het kroontje, rechts Beheer. Zo past het op een smalle telefoon zonder dat de ploegnaam inkrimpt. De tussenruimte in die kopregel is van 10 naar 6 px gegaan.

---

## v2.38.2

- **Gebruikersschermen bij elkaar.** Gebruikers, Nu online en Cijfers hebben bovenaan dezelfde tabbalk, zodat je rechtstreeks tussen de drie wisselt. App-beheer heeft nog één knop, "Gebruikers & gebruik". Wisselen van tab telt niet mee in de terug-geschiedenis: de terugpijl gaat altijd naar App-beheer.

---

## v2.38.1

- **Selectie voorlopig opslaan met enkel NB's.** Heb je op de selectiestap alleen niet-beschikbare spelers aangeduid, dan bewaart "Opslaan" die nu, zodat je de rest later aanvult. Hangt er al een plan aan de wedstrijd, dan blijft de bevestigingsvraag, maar die wist de NB's niet meer mee.
- **Voorbereiding inlezen behoudt NB's.** Wie al als NB stond, blijft NB, tenzij het blad hem wel in de selectie of opstelling zet.

---

## v2.38.0

- **Cijfers van een trainer zonder account.** In het blok Trainers op het clubscherm staat bij elke trainer zonder koppeling nu naast "Koppelen" ook een knop **Cijfers**. Die opent dezelfde trainerspagina op zijn naam (gespeeld, winst-gelijk-verlies, kaarten, per ploeg en per seizoen), zonder dat hij een account hoeft te hebben: de cijfers hangen aan de naam in de wedstrijden. Op de pagina staat dat hij niet aan een account gekoppeld is. Enkel de eigenaar en de clubbeheerders van die club kunnen dit openen; een gewone ploegbeheerder, kijker of gast niet, ook niet via de terugtoets. Bij een trainer zonder koppeling telt enkel de naam zoals hij in de trainerslijst staat: een andere schrijfwijze in oude wedstrijden telt dan niet mee.

---


## v2.37.5

- **Trainerscijfers: de wedstrijden per ploeg staan standaard open.** Onder "Per ploeg" stonden de ploegen dicht en moest je ze eerst aantikken. Ze staan nu open, zodat je de wedstrijden met datum, tegenstander, uitslag en W/G/V meteen ziet. Tik op een ploeg om haar lijst dicht te klappen; bij een ander seizoen staan ze weer open.

---


## v2.37.4

- **Clubscherm: "Extra" staat standaard dicht, de ploegenlijst standaard open.** Clubbeheerders, Trainers en Extra zijn ingeklapt; de lijst met ploegen, waar je het vaakst naartoe gaat, staat open. Wat je open- of dichtklapt blijft zo zolang de app openstaat, ook als het scherm opnieuw tekent.
- **`database.rules.json` bevat nu de tak `trainers`** (`clubs/<club>/trainers/<uid>`), gelijk aan wat in de Firebase-console gepubliceerd staat sinds v2.33.0. Alleen het bestand in de repo is bijgewerkt, zodat de repo weer overeenkomt met de live regels; er verandert niets aan de app of aan de regels zelf.

---


## v2.37.3

- **Clubscherm: Clubbeheerders staat bovenaan en is ingeklapt.** Het blok staat nu boven de ploegen, standaard dicht zoals de ploegen en de trainers, met het aantal in de kop. De lijst en de knoppen (aanstellen en verwijderen, enkel voor de eigenaar) zijn ongewijzigd. Wat je openklapt blijft open zolang de app openstaat.

---


## v2.37.2

- **De tegel "Mijn trainerscijfers" heet nu "Trainerscijfers".** Korter, zodat de naam op een telefoon op één regel past, ook als de tegel op halve breedte naast de tegel van een kind staat. Verder verandert er niets.

---


## v2.37.1

- **Clubscherm: ploegen en trainers standaard ingeklapt.** De lijst met ploegen en het blok Trainers zijn de langste stukken van het clubscherm en staan nu dicht, in dezelfde uitklapopmaak als op de statistiekenpagina. In de kop staat hoe het ervoor staat: het aantal ploegen, en bij trainers hoeveel er zijn en hoeveel een account hebben (elke naam één keer, ook als hij bij meer ploegen staat). Wat je openklapt blijft open zolang de app openstaat, ook als het scherm opnieuw tekent na ontkoppelen of bewaren.
- **Startscherm: twee brede tegels naast elkaar.** Een trainer die ook een kind volgt had "Mijn spelers" en "Mijn trainerscijfers" als twee volle rijen onder elkaar. Die komen nu naast elkaar op halve breedte. Met één van de twee blijft die tegel over de volle breedte.

---


## v2.37.0

- **Eén trainer koppelen in een eigen venster.** De knop "Koppelen" bij een trainer zonder koppeling (clubscherm › Trainers) opent niet meer het scherm met alle trainers, maar een venster voor alleen die trainer. Bovenaan staan de accounts die bij zijn naam passen: eerst die met dezelfde woorden ("zelfde naam"), dan die waarvan de naam er sterk op lijkt. Daaronder alle ploegbeheerders van de club, met een zoekveld en bij elk account de ploeg(en) waar hij ploegbeheerder is. Eén tik op "Kies" bewaart meteen; is de trainer al gekoppeld, dan kun je hem ontkoppelen of aan een ander account hangen, zonder dat een oude schrijfwijze bij de vorige koppeling verdwijnt. Het scherm voor alle trainers blijft bereikbaar via "Alle trainers tegelijk koppelen".
- **Een trainer die verhuist: geplande wedstrijden bijwerken.** Haal je een trainer uit de lijst van een ploeg of zet je er een bij, dan vraagt de app bij het opslaan of de geplande wedstrijden van die ploeg mee moeten, met het aantal en een vinkje per trainer. Zo vervangt de nieuwe trainer de vertrokken trainer in de komende wedstrijden. Enkel het trainerveld van wedstrijden met status gepland verandert; afgesloten, lopende en tornooiwedstrijden blijven zoals ze zijn, dus zijn cijfers tot nu toe veranderen niet. Bij een hernoeming (tikfout) verschijnt alleen het hernoemvenster.

---


## v2.36.0

- **Een gasttrainer kiezen uit een lijstje.** Bij de trainer van een wedstrijd (wedstrijdinfo, nieuwe wedstrijd en tornooiwizard) staat onder de trainers van de eigen ploeg een uitklapbare groep "Gasttrainer van een andere ploeg" met de trainers van de andere ploegen van de club, met de ploeg erbij. Dezelfde persoon bij twee ploegen staat er één keer. De naam komt zoals hij in zijn eigen ploeg geschreven staat, en dat is wat de trainerscijfers terugvinden. Het vrije veld blijft bestaan voor wie in geen enkele lijst staat. De lijst verschijnt enkel voor een ploegbeheerder (enkel die kan de andere ploegen lezen) en wordt op de achtergrond opgehaald, zoals bij gastspelers. Er verandert niets aan opgeslagen wedstrijden: het blijft dezelfde tekst in het trainerveld.

---


## v2.35.1

- **Trainers koppelen vertrekt nu van de trainerslijst.** Het scherm "Trainers koppelen" (clubscherm › Trainers) toont elke trainersnaam uit de ploeggegevens één keer, met de ploegen erbij, en per naam een keuzelijst met de ploegbeheerders van de club. Je kiest een account i.p.v. een naam te typen. Een account wordt voorgesteld als de naam overeenkomt (ook met een andere woordvolgorde); bij twee accounts met dezelfde naam stelt de app niets voor. Dezelfde persoon met een afwijkende schrijfwijze ("K. Dehaes") krijgt beide namen in één koppeling. Bewaren raakt enkel de namen die je veranderde: een oude schrijfwijze die alleen bij de koppeling staat, blijft staan. In het blok per ploeg heeft elke trainer zonder koppeling een knop "Koppelen" die het scherm opent met zijn rij in beeld. Koppelen bij een ploegbeheerder (Leden › "Koppel aan trainer") blijft bestaan, voor namen die niet in een trainerslijst staan.

---


## v2.35.0

- **Een trainer hernoemen werkt door in bestaande wedstrijden.** Verbeter je in het ploegrooster de schrijfwijze van een trainer, dan vraagt de app of ze ook de oude wedstrijden en tornooien van die ploeg moet aanpassen, met het aantal erbij. Pas na "Ja, aanpassen" verandert enkel het trainerveld (uitslag, spelers en gebeurtenissen blijven staan). Staat de trainer gekoppeld aan een account, dan volgt de koppeling mee, mits een clubbeheerder of de eigenaar het doet. Dit gebeurt alleen bij een tikfout of een andere woordvolgorde, met een gelijk aantal trainers: verdwijnt een trainer en komt er een andere voor in de plaats, dan blijven zijn wedstrijden bij hem. Zonder dit vond de telling de oude wedstrijden niet meer onder de verbeterde naam.
- **Trainerscijfers tonen ook de kaarten van de trainer.** Een rijtje gele en rode kaarten (enkel als er iets te melden valt), per ploeg in de kop en bij de wedstrijd zelf. Kaarten voor een afgevaardigde tellen niet mee. Waren er meerdere trainers en is bij het loggen geen naam gekozen, dan weet de app niet wie de kaart kreeg: die staat apart vermeld en telt bij niemand mee.
- **Clubscherm: trainers per ploeg gerangschikt.** Elke ploeg heeft een eigen kopje met haar trainers uit de ploeggegevens, elk met "gekoppeld" (en de knoppen Cijfers en Ontkoppelen) of "niet gekoppeld". Een trainer bij meerdere ploegen krijgt "ook bij …". Onderaan staan koppelingen die bij geen enkele ploeg passen, ploegen zonder trainer en ploegen die niet te lezen waren.

---


## v2.34.0

- **Alle trainers van de club in één keer koppelen.** Op het clubscherm staat in het blok **Trainers** nu de knop "Trainers koppelen". Die toont elke ploegbeheerder van de club één keer, met de ploegen waar hij ploegbeheerder is, en stelt een trainersnaam voor wanneer de naam van het account overeenkomt met een trainer in zijn ploeg (de volgorde van de woorden maakt niet uit; een gedeelde familienaam volstaat niet). Je kijkt na, past aan en bewaart alles in één keer; een leeggemaakt veld ontkoppelt. Kijkers, accounts zonder naam en gearchiveerde ploegen staan er niet in. Geen nieuwe databankregel nodig: het schrijft naar dezelfde tak als het koppelen per ploeg.
- **Trainerscijfers: "Gespeeld" en uitklapbare ploegen.** Het eerste vakje heet nu "Gespeeld" in plaats van "Getraind". Elke ploeg klapt uit met al haar wedstrijden: datum, tegenstander, uitslag en W/G/V, nieuwste bovenaan. Een wedstrijd zonder bijgehouden uitslag toont "–"; tornooiwedstrijden staan erbij als "(tornooi)" en tellen niet mee in de cijfers bovenaan.
- **De tegel "Mijn trainerscijfers" staat enkel in een ploeg waar het account zelf ploegbeheerder is.** De koppeling hangt aan de club, maar in een ploeg zonder rol voor dit account verschijnt de tegel niet, ook niet voor een clubbeheerder of de eigenaar die zo'n ploeg opent. Het overzicht "Trainers" op het clubscherm blijft de hele club tonen.

---


## v2.33.0

- **Een trainer als trainer herkend, met zijn eigen cijfers.** De eigenaar of een clubbeheerder koppelt bij een ploegbeheerder (Leden › "Koppel aan trainer") de naam of namen waaronder die persoon als trainer in wedstrijden staat, bijvoorbeeld "Kenny Dehaes, K. Dehaes". De trainer krijgt dan op het startscherm een tegel **Mijn trainerscijfers**: per seizoen hoeveel afgesloten wedstrijden hij trainde, met winst, gelijk en verlies, per ploeg van de club. Tornooiwedstrijden staan apart en tellen niet mee in die cijfers. De wedstrijden komen uit de cloud, ook van ploegen die dit toestel nooit opende; lukt dat niet, dan staat er dat de cijfers enkel van dit toestel komen. Op het clubscherm staat een blok **Trainers** met per trainer de knoppen Cijfers en Ontkoppelen. Wie het ziet: de trainer zelf, de clubbeheerders van die club en de eigenaar; niet andere ploegbeheerders, kijkers of gasten. Dat is een gordijn en geen slot, net als bij een speler gekoppeld aan een kijker: de wedstrijden zijn voor elk clublid leesbaar. Er verandert niets aan bestaande wedstrijden of ploegen; er is één nieuwe, optionele node (`clubs/<club>/trainers/<uid>`). **De nieuwe databankregels moeten nog gepubliceerd worden** (zie `database.rules.json` voor de bestaande regels; het voorstel staat apart). Zolang ze niet live staan, geeft koppelen een nette melding en verschijnt de tegel niet.

---


## v2.32.0

- **Een speler die van ploeg veranderde: zijn cijfers bij de vorige ploeg staan nu apart.** Onder "Carrière" op de spelerspagina stond de vorige ploeg enkel als één regel (wedstrijden, goals, assists). Die rij is nu aantikbaar en opent zijn volledige pagina bij die ploeg, met seizoenskiezer, soortfilter en alle cijfers. De terugknop brengt je naar de huidige ploeg. Het blok heet nu "Carrière — andere ploeg", want vanaf de oude ploeg bekeken is de nieuwe de latere. Er staat bij dat enkel wedstrijden op dit toestel meetellen. Een kijker of ouder ziet de rij als gewone tekst: die mag enkel zijn eigen kind openen. Geen wijziging aan opgeslagen gegevens of rechten.

---

## v2.31.3

- **Een speler naar de bank zonder invaller, ook achteraf.** Begon een kwart per ongeluk met één speler
  te veel (12 i.p.v. 11), dan was dat in een afgesloten wedstrijd niet recht te zetten: elke tik op de
  bank was een ruil. In "Opstelling van een deel rechtzetten" en "Startopstelling aanpassen" staat nu een
  knop "naar de bank (zonder invaller)" zodra je een speler op het veld aantikt. Geen wijziging aan de
  opgeslagen gegevens.

## v2.31.2

- **Wie vertrekt tijdens de wedstrijd, telt voor die wedstrijd niet meer mee in Fair-play.** Een speler
  die ziek werd tijdens de opwarming en in minuut 1 naar huis ging, kreeg 0 minuten en trok zijn eigen
  gemiddelde omlaag. Zijn gespeelde minuten blijven gewoon bij de speelminuten staan; enkel het
  fair-play-gemiddelde (seizoensstatistieken en tornooiverslag, ook de PDF) slaat die wedstrijd over.
  Een speler die enkel in zulke wedstrijden zat, staat niet in de fair-play-lijst.

## v2.31.1

- **Vandaag-scherm: een dag met enkel niet afgesloten wedstrijden toont ze nu.** Staan er op een dag alleen wedstrijden die nooit afgesloten werden, dan zei het scherm "er stond niets op het programma" en bleef de lijst met niet afgesloten wedstrijden onzichtbaar. De controle of een dag leeg is, telt die wedstrijden nu mee.

---

## v2.31.0

- **Vorige opstelling terugzetten.** Overschreef je de opstelling of selectie van een geplande wedstrijd, dan kon je de oude niet terughalen. Nu bewaart de app bij elke wijziging vóór de aftrap de vorige versie (selectie, plekken, plan per deel, geplande wissels, formatie). Onder **Bewerken** staat dan "Vorige opstelling terugzetten"; terugzetten wisselt de twee, dus je kan heen en weer. Het zit in `dbSave`, dus het dekt de wizard, de planner en het PSD-blad. Wijzigingen kort na elkaar (binnen 30 minuten) behouden de oorspronkelijke versie, en een naam of rugnummer wijzigen maakt geen nieuwe versie. Enkel vóór de aftrap. Het is één optioneel veld op de wedstrijd (`vorigeOpstelling`): bestaande wedstrijden en oudere app-versies blijven ongewijzigd leesbaar.

---

## v2.30.0

- **Kijker uit de ploeg halen: blokkeren of enkel verwijderen.** "Verwijderen" in de ledenlijst vraagt nu wat je wil. *Blokkeren* werkt als voorheen: hij staat bij de geweerde leden en kan zich niet meer aansluiten tot je hem toelaat. *Enkel verwijderen* haalt hem uit de ploeg zonder blokkade, zodat hij zich met een uitnodiging opnieuw kan aansluiten. De Firebase-regels zijn ongewijzigd. In de lijst van geweerde leden staat nu "geblokkeerd op".
- **Geen valse "klok loopt nog"-melding meer.** De melding op het beginscherm steunde enkel op de kopie op dit toestel, die kan achterlopen op een wedstrijd die een ander toestel afsloot. Ze kijkt nu eerst in de cloud: staat de wedstrijd daar afgesloten of loopt de klok niet, dan geen melding. Offline of bij een time-out blijft de melding staan.

---
## v2.29.0

- **Wedstrijdblad inlezen: goals en kaarten krijgen hun minuut, ook zonder wissels.** Staan er geen
  wissels op het blad, dan kan de app geen speeltijd rekenen en zet ze geen klok. Een doelpunt of kaart
  met een minuut erbij kreeg dan toch geen tijd en kwam achteraan met een streepje. Nu krijgt het event
  zijn minuut en staat het op volgorde in het verloop, onder *Overig* (het deel is niet gekend). Er komt
  geen klok bij: de wedstrijd blijft "niet bijgehouden" en kan opnieuw ingelezen worden. Startopstelling
  en selectie blijven ongewijzigd. Kaarten die eerder zonder minuut werden ingelezen, worden niet
  bijgewerkt.
- **Een nieuwere lokale kopie die achterloopt op de cloud: eerst vragen.** Heeft dit toestel een kopie
  met een nieuwer tijdstip, maar is de cloud verder gevorderd (hogere status, of meer afgesloten delen),
  dan vraagt de app wat je wil: de cloud-versie houden (aanbevolen) of je eigen kopie bewaren, waarna je
  nog eens bevestigt dat bestaande gegevens verloren gaan. Tot je kiest geldt de cloud-versie. Wie zelf
  live of offline bijhield krijgt geen vraag.

## v2.28.2

- **Uitnodigingscode: een verlopen code vervangt zichzelf.** Een uitnodiging geldt 60 dagen. Opent een
  beheerder *Iemand uitnodigen* en is de code verlopen, dan maakt de app automatisch een nieuwe aan
  (nieuwe link en QR-code) en zegt dat in het venster. Een ouder die een oude link opent kan zelf niets
  aanmaken en krijgt nog steeds "verlopen"; de beheerder opent het venster en deelt de nieuwe link.
  Lukt het aanmaken niet (offline), dan verandert er niets en blijft de knop voor een nieuwe code.
  Geen wijziging aan de Firebase-regels.

## v2.28.1

- **Statistieken: afgemeld telt per speeldag.** Wie zich afmeldt voor twee wedstrijden die op dezelfde
  dag vallen, stond bij *Geselecteerd* als "2× afgemeld", terwijl hij maar één dag miste. Het
  percentage rekende al per speeldag; nu doet de teller dat ook, met dezelfde indeling in speeldagen.
  Het lijstje per wedstrijd op het spelersdetail blijft ongewijzigd.

## v2.28.0

- **Selectie aanpassen na de wedstrijd: speler toevoegen, vervangen en weghalen op één plek.** Er kon
  tijdens de wedstrijd een speler bijgezet worden, maar achteraf niet. Nu staat in het venster
  *Selectie aanpassen* van een afgelopen wedstrijd bovenaan *Speler toevoegen* en *Speler vervangen*,
  met daaronder zoals vroeger het weghalen van wie niets deed. Het losse menu-item *Speler vervangen*
  is daarheen verhuisd.
- Een achteraf toegevoegde speler komt in de selectie zonder speeltijd en zonder het merkje
  "bijgekomen"; aan de cijfers van de anderen verandert niets.
- Bij een tornooiwedstrijd opent het venster nu ook, met enkel toevoegen en vervangen (vervangen kon
  daar al). Weghalen blijft op de tornooipagina.

## v2.27.5

- **Clubronde (ruim): elke ronde pakt écht de volgende wedstrijden.** Aankomende wedstrijden gingen
  altijd voor, en op één club waren dat 73 van de 100 plaatsen — elke ronde dezelfde, waardoor de
  gespeelde wedstrijden amper aan bod kwamen. Nu gaat een aankomende wedstrijd enkel voor als ze langer
  dan 12 uur niet nagekeken is. Daarna wacht ze op haar beurt; een dag later staat ze weer vooraan.

## v2.27.4

- **Wedstrijdblad inlezen: kaarten en doelpunten komen op hun minuut, ook bij een live gevolgde
  wedstrijd.** Zette je achteraf een kaart van het blad bij een wedstrijd die je zelf met de klok volgde,
  dan kwam die helemaal achteraan in de tijdlijn. Nu krijgt hij zijn minuut en kwart op de eigen klok
  van de wedstrijd. Wissels en speelminuten blijven ongewijzigd; zonder eigen klok verandert er niets.

## v2.27.3

- **Wedstrijdbladen ophalen: tweede veld dat de bond verwijderd had.** Na v2.27.2 gaf de bond nog een
  fout op het veld `id` van een speler. De app las dat veld nergens (spelers worden op naam gekoppeld),
  dus het is uit de vraag gehaald. Er verandert niets aan wat je te zien krijgt.

## v2.27.2

- **Wedstrijdbladen ophalen werkt weer.** De bond heeft het veld `eventType` uit haar wedstrijdgegevens
  gehaald, waardoor elk ophalen een foutmelding gaf. De app vraagt het veld niet meer op.
  Gevolg: het *Soort* wedstrijd (Vriendschappelijk, Competitie, Beker) wordt niet meer automatisch
  overgenomen; je vult dat zelf in. Bij een fout toont de technische regel nu tot drie meldingen.

## v2.27.1

- **Wedstrijdbladen ophalen: de echte foutmelding van de bond zichtbaar.** Gaf de wedstrijdpagina een
  fout terug, dan stond er enkel "Klopt het wedstrijdnummer?". Nu staat er een korte technische regel
  achter (en in de console), zodat te zien is of de bond iets aan haar gegevens gewijzigd heeft.
  Verder verandert er niets aan het ophalen.

## v2.27.0

- **Voorbereiding van de trainer: eerst het blad, dan de wedstrijd.** Op het scherm *Wedstrijden* staat
  *Voorbereiding inlezen*. Je kiest de PDF uit ProSoccerData en de app zoekt zelf de wedstrijd erbij,
  op de datum en de tegenstander in de kop van het blad. Eén treffer: meteen naar het voorstelscherm.
  Geen of meerdere: je kiest zelf. Enkel geplande wedstrijden van de actieve ploeg. Het voorstelscherm,
  het koppelen van namen en de waarschuwing bij een bestaande selectie zijn ongewijzigd.
  Intern: `psdLeesKop` leest de kop los van de rest, `psdVerwerk` is het gedeelde stuk van beide wegen.

## v2.26.0

- **Spelers toekennen aan de twee ploegen van een tornooi.** In de selectie kies je per speler die meegaat:
  enkel ploeg A, enkel ploeg B, of voor beide (standaard). In de wedstrijdwizard staan enkel de spelers van de
  gekozen ploeg; met "+ Speler van de andere ploeg" haal je er toch een bij (op de bank).
- **Praktische info bij een tornooi.** Nieuwe optionele velden: indoor/outdoor, ondergrond, verzamelen om en
  startuur, zichtbaar voor kijkers en in het tornooiverslag.
- **Fix:** het vinkje "Twee ploegen van ons spelen mee" was onzichtbaar en staat nu weer zichtbaar.

## v2.25.0

- **Tournify-link bij een tornooi.** In de info van het tornooi kan je een link naar Tournify ingeven. Kijkers
  zien ze als "Bekijk op Tournify" bij het tornooi en in het tornooiverslag. Enkel http(s)-links worden getoond.
- **Tornooi met twee eigen ploegen.** Vink in de info "Twee ploegen van ons spelen mee" aan en geef elke ploeg een
  label (standaard A en B). Bij elke wedstrijd kies je welke ploeg speelt; het label is het bestaande ploeg-label
  van de wedstrijd. De selectie blijft één dagselectie. Nieuwe, optionele velden: bestaande tornooien merken niets.

## v2.24.6

- **Clubronde: een verplaatste wedstrijd die er al stond, komt niet meer terug.** Zette je een wedstrijd
  naar een andere ploeg en stond ze daar al, dan werd dat niet onthouden en stelde de volgende ronde ze
  opnieuw voor bij de bondsploeg die het fout had. Nu wordt de keuze ook dan onthouden.

## v2.24.5

- **Selectie aanpassen (verslag): bevestigingsknop.** De reden bij een speler die niet mee was, wordt nu
  eerst in het venster verzameld en pas bewaard met de groene knop *Bewaren*. *Annuleren* gooit de keuzes
  weg; naast de wijzigingen kan je ook nog iemand weghalen. Buiten het venster tikken bewaart niets meer.
- **Speler vervangen vóór de aftrap.** Staat nu ook in het bewerkmenu van een geplande wedstrijd: de
  nieuwe speler erft de plek in de opstelling per deel en de geplande wissels.

## v2.24.4

**Achteraf een reden geven aan wie niet mee was, en een nieuwe reden "Gestraft".**

- In *Selectie aanpassen* op een gespeeld verslag staan nu ook twee lijsten. Bij *Niet beschikbaar*
  wijzig je de reden van wie er al op staat, of zet je hem terug naar niet geselecteerd. Bij *Niet
  geselecteerd* zet je een speler achteraf op niet beschikbaar, met een reden. Wie in de selectie
  zat, blijft ongemoeid. Enkel "Speelt elders" verandert de cijfers: die speeldag telt dan niet als
  gemist. De andere redenen staan enkel in het verslag.
- **Gestraft** is een nieuwe reden bij niet beschikbaar, overal waar je een reden kiest.
- Dit zit niet in het "Wat is er nieuw"-venster: daar staat geen goedgekeurde tekst voor klaar.

## v2.24.3

**Een "Wat is er nieuw"-venster voor 2.24, met een eigen korte tekst voor kijkers.**

- De eerste melding sinds 1.72. Voor beheerders vier punten die nooit aangekondigd werden: het vandaag-scherm (*Vandaag in jouw club*), kaarten voor de trainer of afgevaardigde en geel-rood, speelminuten volgens het plan bewaren, en fouten achteraf rechtzetten (speler vervangen en strafschoppen aanpassen).
- Een kijker krijgt dezelfde melding in een eigen, kortere tekst met enkel het vandaag-scherm. Daarvoor kan een tekst in `RELEASE_NOTES` nu een `kijkers`-versie dragen; zonder die versie werkt alles zoals voordien. De regel *wie telt als beheerder* staat nu op één plek (`nieuwsBeheerder` in `core.js`).
- Zoals altijd: één keer per toestel, tot maximaal drie keer, met het vinkje *Niet meer tonen*, en niet voor wie de app voor het eerst installeert of als gast kijkt.

## v2.24.2

**Strafschoppen in het verslag: per schot aanpassen, wissen en toevoegen.**

- Onder het potloodje kan je nu per strafschop: aanpassen (raak/gemist en de nemer), wissen, en een strafschop toevoegen achteraan de reeks. Bij toevoegen kies je zelf de ploeg, want na het wissen van een schot in het midden klopt het strikte afwisselen niet meer. Wis je het laatste schot, dan verdwijnt de hele reeks. Het opgeslagen veld `m.shootout` blijft dezelfde vorm; er is geen migratie.
- De knop "Aanpassen" naast "Wissen" is verdwenen (die deed minder dan het potloodje). "Wissen" heet nu "Hele reeks wissen".

## v2.24.1

**Speler vervangen ook na de wedstrijd, en de strafschoppenlijst klapt in.**

- "Speler vervangen" staat nu ook in het Bewerken-menu van het verslag (afgesloten wedstrijd). Dezelfde werking als in het livescherm: plek, speeltijd en events blijven, enkel de identiteit van de speler wisselt. De seizoensstatistiek leest de spelers per wedstrijd opnieuw en schuift dus mee. Bij een afgesloten wedstrijd wordt de veldbezetting niet herrekend.
- De lijst met strafschoppen in het verslag staat standaard dicht; het potloodje klapt ze open.

## v2.24.0

**Strafschoppen achteraf aanpassen, en een speler vervangen tijdens de wedstrijd.**

- In het verslag staat onder "Strafschoppen" nu per strafschop een knop. Tik hem aan om te wijzigen of hij raak of gemist was en, bij onze ploeg, wie hem nam. Voordien kon je enkel de laatste strafschop wissen of er één bijzetten. Het opgeslagen veld `m.shootout` blijft dezelfde vorm; er is geen migratie.
- Nieuw in het livescherm: **Speler vervangen**, naast "Speler bijzetten". Voor een verkeerde naam die per ongeluk gekozen werd. De nieuwe speler (uit het rooster, een zusterploeg of een losse speler) neemt de plek, speeltijd, doelpunten, kaarten en kapiteinsrol over: enkel de identiteit op het bestaande spelersobject verandert, het `id` blijft. Een notitie bij de speler blijft staan. Iemand die echt de plaats van een ander inneemt, blijft een wissel.

## v2.23.8

**Gebruikscijfers: jijzelf in je eigen ploegen, en wedstrijden met enkel een opstelling.**

- De eigenaar telt weer mee in *Wat mensen doen*, *Verloop* en *Per ploeg*, maar enkel in een ploeg
  waar hij zelf ploegbeheerder is (nu de U11IP), en dan als ploegbeheerder. Waar hij als eigenaar
  even binnenkijkt, valt hij nog steeds weg. Dat geldt ook voor zijn oude briefjes.
- *Wedstrijden per maand* kent nu een tweede soort gebruik: een afgewerkte wedstrijd die niet live
  gevolgd werd, maar waarvoor wel een opstelling met plaatsen is ingegeven. Een bond vraagt geen
  live uitslag, dus veel ploegen gebruiken de app enkel daarvoor. Ze staan niet meer op nul. In de
  balkjes is het een middelste tint, in de lijst per ploeg een kolom *opstel.*.
- De kolom en het donkere deel *gaf iets in* zijn weg: ze telden enkel live volgen en een uitslag
  ingeven en misten zo precies die ploegen.

## v2.23.7

**Een tik op een wedstrijd opent niet meer een eerder geopende.** Bij een tik op een wedstrijd van
een andere ploeg schakelde de app eerst het scherm om en las pas daarna de nieuwe wedstrijd in. In
die tussentijd startte de cloudverversing een herlezing van de vorige wedstrijd, en die kwam
achteraf terug en zette de oude wedstrijd weer neer. Nu wordt zo'n herlezing enkel nog toegepast
als er nog altijd dezelfde wedstrijd open staat.

## v2.23.6

**Een wedstrijd stond twee keer op het vandaag-scherm.** Het scherm leest alle ploegmappen van de
club rechtstreeks, en een wedstrijd die ooit ook in de map van een andere ploeg was beland (zelfde
id) stond er dus dubbel. Nu blijft per id één rij over, die waarvan de ploegnaam bij de map past.
Een tik op een kaartje zoekt bovendien op wedstrijd én ploeg, niet meer enkel op het id.

## v2.23.5

**Het logo bij het opstarten staat lager.** Het zat sinds 13-10 een hele cel boven het midden,
precies in het hart van één zeshoek. Nu een halve cel: op de rand tussen twee cellen. De balk
en de naam eronder schuiven mee.

## v2.23.4

**"Alle gebruikers" opent op laatst actief.** Het scherm stond standaard op naam; nu staat
de recentst actieve bovenaan. De schakelaar naar naam blijft er gewoon staan. Wie geen datum
heeft, blijft achteraan.

## v2.23.3

**De regel op het beginscherm noemt elk hoopje bij zijn naam.** Er stond vanavond "2 geplande, 9
gespeelde wedstrijden", terwijl die twee niet gepland maar nooit afgesloten waren. Nu volgt de regel
de drie hoopjes van het scherm erachter: *geplande*, *niet afgesloten* en *gespeelde*. Enkel wat er
ook echt is komt in de zin, dus op een gewone zaterdagochtend staat er nog altijd één getal.

---

## v2.23.2

**De opstelling bleef bij sommigen altijd dicht.** De app onthoudt per stuk van het verslag wat je
dichtklapte. Die voorkeuren zijn bewaard onder de oude regel — toen stond alles standaard open en
betekende zo'n bewaarde keuze enkel "deze klapte ik ooit weg". Klapte je in oktober de opstelling één
keer dicht, dan bleef ze dicht bij élke wedstrijd. Nu de standaard per stuk verschilt, zijn die oude
keuzes niet meer te lezen zonder te raden, dus vergeet de app ze één keer. Iedereen begint bij de
nieuwe standaard; wat je vanaf nu dichtklapt blijft gewoon dicht.

**En de titel belooft niets meer dat er niet staat.** Bij een wedstrijd waarvan de gegevens van het
bondsblad komen, staat er wel een aantal helften maar geen getekende opstelling. De titel zei dan
"Opstelling per helft" boven een stuk waar niets in zit — ingeklapt las dat als een opstelling die
achter het pijltje verstopt zat. Staat er niets, dan heet het gewoon "Opstelling".

---

## v2.23.1

**De notities staan altijd open**, ook als er nog niets in staat. Het is het enige lege stuk met een
knop erin: achter een pijltje zou je eerst moeten openklappen om een notitie te kunnen schrijven. De
vier andere melden enkel dat er niets is; dit stuk nodigt uit om er iets te zetten.

---

## v2.23.0

**Een leeg stuk van het verslag start ingeklapt.** Staat er niets bij de opstelling, de speelminuten,
de events, de notities of de wedstrijdinfo, dan zie je daar voortaan enkel de titel met een pijltje.
Eén tik en het gaat open. Het verslag van een wedstrijd waar weinig van bijgehouden is, past zo weer
op één scherm.

Je eigen keuze gaat altijd voor: klap je zo'n leeg stuk open, dan blijft het open — ook bij de
volgende wedstrijd en de volgende keer dat je de app opent. Wat je dichtklapt blijft dicht, zoals
voorheen.

---

## v2.22.0

**Geen lijst van nullen meer bij de speelminuten.** Bij een wedstrijd waar niemand ook maar één
minuut heeft, stond er toch een rij namen met overal `0' · 0%` naast. Dat herhaalde alleen wat de zin
erboven al zegt, en het leest bovendien alsof die spelers er niets van gebakken hebben. De lijst valt
nu weg; de uitleg waarom er geen minuten zijn blijft staan, samen met wat er wél meetelt. Het
bijschrift over de gekleurde balkjes verdwijnt mee — er zijn geen balkjes.

In de PDF gaat enkel de **kolom** met de speeltijd weg: die tabel draagt ook de doelpunten, de
assists, de kaarten en wie er niet bij was, en dat zegt nog altijd iets. "Niet aanwezig" stond in
diezelfde kolom en staat dan achter de naam.

---

## v2.21.0

**Geen velddiagram meer bij een wedstrijd waarvan niets is bijgehouden.** Sloot je een wedstrijd af
zonder dat de klok ooit liep, en koos je daarbij dat de speelminuten van het plan niet meetellen, dan
toonde het verslag tóch de opstelling op het veld — terwijl datzelfde verslag er net onder zei dat
niemand speelminuten heeft. Dat diagram was dus een bewering over een wedstrijd waarvan we niets
weten. Nu beslist één keuze over allebei: vink je de speelminuten aan, dan geldt het plan als
gespeeld (minuten, kwarten én velddiagram); vink je uit, dan telt enkel de selectie. In plaats van
het veld staat er één regel die zegt waarom, met de weg om het plan alsnog te laten gelden. De
opstelling die je tekende blijft gewoon bewaard. Ook in de PDF.

---

## v2.20.1

**De ploegen in *Wedstrijden per maand* staan nu gerangschikt op het aantal wedstrijden dat live
gevolgd werd**, niet op het totaal. Dat is het cijfer waar het om gaat: een ploeg kan dertig uitslagen
ingetikt hebben en nog nooit aan de lijn gestaan hebben. Zo staan de ploegen die de app echt
gebruiken bovenaan, en de nullen onderaan bij elkaar. Bij gelijk aantal beslist het totaal.

---

## v2.20.0

**Bovenaan *Beheer → Gebruik* staat nu een clubkiezer.** Kies je een club, dan gaan *Wat mensen doen*,
*Verloop*, *Wie het zijn*, *Hoe vaak ze terugkomen*, *Per ploeg* en *Wedstrijden per maand* allemaal
over die ene club.

Er moest niets extra gemeten worden: de briefjes dragen al de ploeg, en de clublijst zegt welke ploeg
bij welke club hoort. **Deze indeling werkt dus meteen ook op alles wat er al geteld is.** De
kiezer verschijnt alleen bij meer dan één club.

> **Drie dingen vallen weg zodra je een club kiest**: de bezoekersteller, *nu online* en *wanneer ze
> voor het laatst binnenkwamen*. Die tellingen houden geen ploeg bij, dus ze zijn niet per club te
> splitsen — ze onder een clubnaam tonen zou ze iets laten beweren wat ze niet weten. Er staat één
> regel die dat zegt.

**Op het vandaag-scherm staan de niet-afgesloten wedstrijden nu onderaan**, na wat nog te spelen is.
Op een dag die voorbij is blijven ze bovenaan: daar zijn ze het nieuws van die dag.

**En op het beginscherm noemt de doorklikregel ze niet meer apart.** Daar staan weer gewoon twee
getallen — hoeveel gepland en hoeveel gespeeld — waarbij een wedstrijd die bleef liggen meetelt als
gepland. Het onderscheid hoort op het scherm erachter, niet in een regel van één zin.

---

## v2.19.0

**Bij een vrije trap vóór je ploeg kan je nu ook ingeven op wie de fout gemaakt is.** Dat is vaak het
interessantere feit: wie wordt er neergelegd. Het staat in het venster *Vrije trap* als een keuzelijst
boven het spelersraster, en het is optioneel.

De bediening verandert niet: een tik op een speler legt nog altijd meteen vast. Daarom staat die
keuze erbóven — wat je erna nog zou moeten kiezen, kan je niet meer kwijt.

Je ziet het terug in het verloop (*Vrije trap voor U17 · Jef Viaene (fout op Sam Peeters)*), in het
verslag, in de PDF en in de export. Achteraf aanpassen of weghalen kan via het potloodje.

---

## v2.18.0

**Op het vandaag-scherm staat een wedstrijd die nooit begon nu onder *Niet afgesloten*.** Was het
aftrapuur meer dan twee uur voorbij en staat ze nog altijd als gepland, dan is "nog te spelen" gewoon
onwaar: er valt niets meer te spelen, er is iets blijven liggen. Het kaartje kleurt geel en toont het
uur waarop ze had moeten beginnen.

Twee uur, en niet meteen na het aftrapuur: een wedstrijd van tien uur die om kwart over tien begint,
is niet vergeten. Zonder aftrapuur zegt de app niets, en een geannuleerde wedstrijd blijft gewoon
geannuleerd.

**"Niet gespeeld" heet nu "Niet afgesloten"**, hetzelfde woord dat de rest van de app gebruikt. Op een
dag die voorbij is vallen "bleef lopen" en "nooit begonnen" samen onder die ene kop; wat daar dan nog
onder *Niet doorgegaan* staat, is afgelast.

**En in de wedstrijdgeschiedenis klopt *live gevolgd* nu.** Een wedstrijd waarvan de speelminuten van
het officiële wedstrijdblad komen, telde mee als live gevolgd — terwijl daar niemand met een klok
stond. Alleen een wedstrijd waarbij er écht een klok liep, telt nog. De laatste balk van de grafiek is
de lopende maand tot vandaag; dat staat er nu ook bij, zodat die lagere balk niet als terugval leest.

---

## v2.17.3

**"Wedstrijden per maand" liep stuk** met de melding *m.quarters is not iterable*. De oorzaak: een
wedstrijd die je enkel afsloot heeft geen klok, en dan bewaart de databank dat veld helemaal niet.
Het nieuwe overzicht las de wedstrijden rechtstreeks en sloeg de stap over die zo'n wedstrijd
opvangt. In een club met een handvol ploegen is er altijd wel zo één, dus het lukte zo goed als nooit.

Opgelost, en meteen ook steviger gemaakt: struikelt één ploeg, dan valt enkel die ploeg weg en telt
de rest gewoon door — in plaats van dat het hele overzicht verdwijnt.

---

## v2.17.2

**De gebruikscijfers worden niet meer opgeruimd.** Bezoeken werden na zes weken weggegooid en de
rest na ruim een seizoen. Dat was overdreven voorzichtig: bij vijftig gebruikers groeit het met een
paar megabyte per jaar tegenover een gratis limiet van een gigabyte, en het leest niet zwaarder —
elk scherm haalt alleen het venster op dat het toont. Weggegooide cijfers komen nooit terug, een jaar
later vergelijken wél.

**Nieuw: *Wedstrijden per maand*, de langste geschiedenis die er is.** Die loopt terug tot de eerste
wedstrijd die ooit ingevoerd werd, en zegt eigenlijk meer dan hoe vaak iemand de app opendeed: een
ploeg die twintig wedstrijden invoerde, gebruikt de app.

Je ziet per maand hoeveel wedstrijden er afgewerkt werden, met het donkere deel voor wat **live
gevolgd** werd. Daaronder per ploeg het totaal, hoeveel daarvan live, en de eerste en laatste
wedstrijd. Een ploeg die nog nooit live volgde, staat op nul in het rood.

> **Dit staat achter een knop**, en dat is met opzet: het haalt de wedstrijden van elke ploeg van
> elke club op. Dat is een paar MB, dus het hoort niet bij elk bezoek aan dit scherm te gebeuren.

Tornooiwedstrijden blijven erbuiten: een tornooidag is vijf korte wedstrijdjes en zou het beeld
vertekenen.

---

## v2.17.1

**Er staat nu ook geschiedenis op *Beheer → Gebruik*, en die loopt terug tot augustus 2026.** De
tellers hierboven kijken kort terug: bezoeken worden na zes weken opgeruimd, en wat mensen doen wordt
pas geteld sinds de regels gepubliceerd zijn. Maar de app bewaart sinds augustus per account het
laatste moment dat iemand ze opende, en daar was nog niets mee gedaan.

Nieuw blok **Wanneer ze voor het laatst binnenkwamen**: deze week, deze maand, één tot drie maanden
geleden, langer dan drie maanden. Plus de groep die het interessantst is — **wie zich registreerde en
de app daarna nooit meer opende**. Die laatste twee kleuren rood.

---

## v2.17.0

**Vijf dingen erbij op *Beheer → Gebruik*, zonder dat er iets nieuws gemeten wordt** — het zat al in
de gegevens, het scherm las het alleen niet uit.

- **De noemer.** Onder de bezoekerstabel staat nu *"18 van je 52 accounts waren de laatste 30 dagen
  actief"*. Een getal zonder noemer zegt niet of het veel of weinig is.
- **Wie het zijn.** Clubbeheerders, ploegbeheerders, kijkers en gasten apart. Iedereen telt één keer,
  als het hoogste wat hij is: wie beheerder is van de ene ploeg en kijker van de andere, staat enkel
  bij de beheerders.
- **Hoe vaak ze terugkomen.** Op hoeveel verschillende dagen iemand de app opende: één dag, twee tot
  vier, of vijf en meer. Dat is het verschil tussen eens binnenkijken en de app echt gebruiken.
- **Per ploeg: wanneer voor het laatst.** Bij elke ploeg staat nu de laatste dag waarop er iets
  gebeurde, en vanaf twee weken stilte kleurt die regel rood. Er staat ook een kolom *deze week*
  naast *30 dagen*, zodat je ziet of het stijgt of wegzakt.
- **Hoeveel er nieuw zijn.** Onder *Wat mensen doen*: van de mensen die deze week actief waren,
  hoeveel we er de drie weken daarvoor niet zagen.

De uitleg bij de nieuwe blokken staat gewoon mee achter *Hoe lees je deze cijfers?*.

---

## v2.16.0

**De tweede gele kaart staat niet meer apart in het verloop, en telt niet meer mee als gele kaart.**
Op het blad van de bond staat de eerste gele apart en ís het geel-rode kaartje de tweede: twee
regels, geen drie. Zo staat het nu ook in de app.

**De telling sluit aan bij een schorsingstelling**: de uitsluiting vervangt de kaarten van die
wedstrijd, dus zo'n speler komt op **één gele en één rode** in plaats van twee gele en één rode. Dat
geldt overal — het verslag, de seizoenscijfers, het spelersblad, de tornooicijfers, de PDF, de export
en het clubbestand.

> **Er verandert niets aan wat er bewaard is.** De app rekent uit welke gele kaart bij welke geel-rode
> hoort; de wedstrijden die je al hebt, lezen dus meteen juist. Wis je de geel-rode regel, dan gaat
> die gele mee zoals voordien.

Een derde gele kaart door een invoerfout blijft wél gewoon staan: er verdwijnt er één per
uitsluiting, niet meer.

Kleinigheid erbij: bij *Tegenstander* op het kaartenscherm verdwijnt een rugnummer uit de lijst
"al geel" zodra die speler rood heeft. Die is weg, dus nog een gele kaart verandert daar niets meer.

---

## v2.15.2

**Een tweede gele kaart voor de tegenstander wordt nu ook vanzelf rood** — op voorwaarde dat je het
rugnummer meegeeft. Zonder nummer weet de app niet wie die kaart kreeg, en dan zouden twee kaarten
voor twee verschillende spelers één uitsluiting opleveren.

Op het kaartenscherm staat daarom bij *Tegenstander* welke nummers al geel hebben, met de regel dat
nog een gele kaart rood wordt. Heb je nog niets genoteerd, dan staat er dat het rugnummer nodig is.

Ze leest verder precies zoals bij een eigen speler: het geel-rode kaartje en *rood na twee keer geel*
in het verslag, en van het wedstrijdblad komt ze ook zo binnen. Wis je die gele kaart weer, dan gaat
de automatische rode mee — ook dat is nu voor allebei de kanten hetzelfde.

---

## v2.15.1

**Rood na twee keer geel krijgt nu één geel-rood kaartje**, net als op het wedstrijdblad van de bond:
een geel met een rood dat erachteruit steekt. In v2.15.0 stonden er nog twee losse kaartjes naast
elkaar, en dat las als twee gebeurtenissen terwijl het er één is.

Het staat zo in de tijdlijn, in het verslag, onder het velddiagram en in de PDF.

---

## v2.15.0

**Een tweede gele kaart leest nu overal als *rood na twee keer geel*.** De app zette er al vanzelf een
rode kaart naast zodra je iemand een tweede geel gaf, maar dat zag je nergens terug: in de tijdlijn
stonden een gele en een rode kaart als twee losse dingen, terwijl het wedstrijdblad van de bond er
één geel-rood icoon van maakt.

Nu staat het er met zoveel woorden — in het verslag, onder het velddiagram, in de PDF en in de export
— met de twee kaartjes naast elkaar.

**En je ziet het vóór je tikt.** Op het kaartenscherm staat bij een speler die al geel heeft in het
rood **2e geel = rood**. Zo weet je dat die ene tik een uitsluiting is, en grijp je niet naar de rode
knop omdat het blad een rood icoon toont — dat laatste gaf een losse rode kaart die nergens zei dat
ze uit twee gele kwam.

**Van het wedstrijdblad komt het ook zo binnen.** Een uitsluiting na twee gele kaarten krijgt hetzelfde
merkje als wanneer je ze zelf aan de lijn ingeeft. De eerste gele staat als eigen regel op het blad en
komt gewoon apart mee.

Wat niet verandert: zo'n uitsluiting telt nog altijd als één gele en één rode kaart in de cijfers —
precies zoals de bond ze noteert — en de speler verlaat het veld zonder vervanging.

---

## v2.14.0

**De kaarten van het wedstrijdblad kan je nu ook overnemen bij een wedstrijd die je zelf bijhield, en
per kaart apart.** Tot nu vielen ze weg zodra je de wedstrijd live gevolgd had: de kaarten zaten vast
aan de uitslag, en die mag een blad niet overschrijven. Maar een kaart is geen score — een doelpunt
mis je niet aan de zijlijn, een gele kaart in de 70e minuut wel, en de scheidsrechter noteert ze wél.

Elke kaart van het blad krijgt nu een eigen vinkje. **Wat al in de wedstrijd staat, is vooraf
uitgezet** met de melding *staat al in deze wedstrijd*: herkend op speler en kleur, of bij een
tegenspeler op rugnummer en kleur. Staat dezelfde speler twee keer geel op het blad en één keer in de
app, dan blijft er één over om over te nemen.

Twee gevallen waarin de app het níet kan weten, en die daarom standaard uit staan: een kaart voor een
tegenspeler **zonder rugnummer** op het blad, en een naam die nog aan geen enkele speler gekoppeld is.

> **Er wordt niets meer gewist, enkel toegevoegd.** Daardoor kan je een blad gerust een tweede keer
> ophalen zonder dubbels. De keerzijde: een kaart die van het blad verdwijnt, verdwijnt niet meer uit
> de app — dat is de juiste kant om op te vergissen, want een kaart die jij zelf ingaf mag een blad
> niet wegvegen.

**Meteen ook opgelost:** in de clubronde stond bij zo'n wedstrijd "2 kaarten" terwijl het volgende
scherm zei dat je ze niet kon overnemen. Die lijst telde wat er op het blad stond, het voorstelscherm
paste de regel toe. Nu klopt de belofte.

**'Laatst bewerkt' is nu alleen nog zichtbaar voor de clubbeheerder en de eigenaar.** Die regel stond
onder *Wedstrijdinfo* voor elke ploegbeheerder, en dan leest ze als toezicht tussen collega's
onderling: twee afgevaardigden van dezelfde ploeg zagen van elkaar wanneer ze er voor het laatst aan
zaten. De vraag die ze beantwoordt — wie heeft hier als laatste aan gewerkt — is er een van wie over
de ploegen heen kijkt.

De regel zelf verandert niet: nog altijd niet op de PDF, en nog altijd met de naam erbij wanneer die
bewaard is. In de handleiding staat het nu ook zo.

---

## v2.13.1

**Jouw eigen gebruik telt niet meer mee bij *Wat mensen doen*, *Verloop* en *Per ploeg*.** Jij opent
de app het vaakst van iedereen — zeker tijdens het bouwen en testen — dus die drie blokken toonden je
eigen werkdagen in plaats van die van de clubs. Een ploeg waar alleen jij binnenkeek, staat er nu niet
meer bij.

**Bovenaan tel je wél gewoon mee**, zowel bij *nu online* als in de bezoekersteller: daar ben je één
uniek account van de zoveel, en dat vertekent niets.

Er worden ook geen daden meer van jou weggeschreven. Wat er vóór deze versie al stond, telt gewoon
niet mee.

**Alle uitleg zit nu achter één regel: *Hoe lees je deze cijfers?*.** Er stonden zes alinea's tegenover
vier tabellen, en dan leest het scherm als een handleiding met cijfers ertussen. Alles staat er nog,
maar dichtgevouwen. Eén zinnetje blijft staan boven *Wat mensen doen*, omdat die kolom anders leest
als een trechter waarin dezelfde mensen van stap naar stap gaan.

---

## v2.13.0

**Het scherm *Gebruik* zegt nu ook wát mensen doen, en per ploeg.** Tot nu stond er hoeveel mensen de
app openden. Dat zegt niets over of iemand daarna ook een wedstrijd opende, en het kende de ploeg
niet — dus "welke ploegen gebruiken de app wekelijks, en waar zakt het weg" was er niet uit te halen.

Er staan drie blokken bij:

- **Wat mensen doen** — per periode hoeveel verschillende mensen de app openden, een wedstrijd
  openden, een verslag bekeken, live volgden of een uitslag ingaven.
- **Verloop** — dezelfde cijfers als balkjes, per dag of per maand, met het donkere deel voor wie ook
  echt iets ingaf.
- **Per ploeg** — hoeveel mensen er per ploeg actief waren, en hoeveel daarvan ook iets ingaven. Een
  ploeg die alleen meekijkt, staat daar op nul.

> **Wat er gemeten wordt, en wat niet.** Er komt één briefje per persoon per handeling per dag, met
> daarin de ploeg en de rol. Er staat geen naam van een persoon in, geen kind, geen wedstrijd en geen
> scherm — ook niet hoe vaak iemand iets aantikt. Het blijft een teller, geen logboek.

Dit werkt pas zodra de beveiligingsregels gepubliceerd zijn. Zolang dat niet gebeurd is, zegt het
scherm dat met zoveel woorden in plaats van de blokken weg te laten.

---

## v2.12.4

**Op een lopend kaartje is alleen nog het bolletje rood.** De regel ernaast — *kwart 4 · Uit* — stond
voluit in het rood, en met de stand die sinds v2.12.3 ook kleurt werd een rij lopende wedstrijden één
rode vlek. Die regel leest nu in dezelfde kleur als *Thuis* of *Gespeeld* op een afgelopen kaartje.

De koppen blijven wél rood: *Vandaag in jouw club* en *Nu bezig* zeggen waar je naar kijkt.

---

## v2.12.3

**De stand van een lopende wedstrijd kleurt nu ook groen of rood op het vandaag-scherm.** Tot nu kreeg
alleen een afgesloten wedstrijd die kleur, terwijl je net tijdens de wedstrijd in één oogopslag wil
zien hoe het ervoor staat.

De kleur volgt **jouw ploeg**, niet het linkercijfer. Bij een uitwedstrijd staat de thuisploeg links —
staat er dan `0-3` in het rood, dan is dat jouw achterstand. Links op het kaartje staat waar gespeeld
wordt, zodat je weet welk cijfer van jou is.

Bij een gelijke stand blijft de score zwart, 0-0 bij de aftrap dus ook. Een kleur zou daar een oordeel
zijn dat er nog niet is.

---

## v2.12.2

**De statistieken zeggen nu waarom winst, gelijk en verlies niet optellen tot *Gespeeld*.** Bij 10
gespeeld met 5 winst, 0 gelijk en 3 verlies bleven er twee over zonder uitleg. Dat zijn wedstrijden
die je afsloot **zonder uitslag**: ze tellen wel als gespeeld, maar hebben geen winnaar — ze als 0-0
bij *Gelijk* zetten zou een gelijkspel verzinnen dat niemand speelde. Er staat voortaan één regel
onder de drie vakjes die dat zegt, precies zoals het spelersblad dat al deed.

**Het vinkje *Speelminuten volgens het plan bewaren* staat voortaan standaard aan.** Sluit je een
wedstrijd af die niemand live gevolgd heeft, dan is het plan het enige wat we over de speeltijd weten
— en dan wil je het bijna altijd bewaren. Je kan het nog altijd uitzetten; dan staat iedereen op 0',
precies zoals voordien.

> **Bij een wedstrijd die wél live gevolgd is, staat het vinkje er niet meer.** Dat venster is ook de
> weg van *Uitslag aanpassen*, en daar zouden geplande minuten de opgemeten tijd vervangen. In de
> plaats staat er één regel: de speelminuten blijven zoals ze zijn. Hetzelfde geldt voor minuten die
> van het officiële wedstrijdblad komen.

Bij een wedstrijd die je **al** afgesloten had, staat het vinkje zoals je het toen zette. Kom je enkel
een score rechtzetten, dan verandert dit venster je seizoenscijfers niet achter je rug om. Wedstrijden
van vóór v2.12.0 blijven dus op 0' tot je het zelf aanvinkt.

---

## v2.12.1

**Bij speelminuten volgens het plan toont het verslag nu ook de kwarten en de geplande wissels.** Tot
nu bleef het bij één veld — de basisopstelling — terwijl de cijfers eronder wél uit het plan kwamen.
Dat leest vreemd: je hebt gezegd dat het plan gespeeld is, maar het verslag toont er maar één moment
van.

Vink je bij het afsluiten *Speelminuten volgens het plan bewaren* aan, dan krijg je voortaan hetzelfde
verslag als bij een live gevolgde wedstrijd: een veld per kwart, met per kwart de wissels, de bank en
de richtminuut die je had ingegeven. In de PDF staan dezelfde velden.

> **Er staat duidelijk bij dat dit het plan is**, niet wat er gebeurd is: boven de velden een regel
> dat niemand de klok volgde, en boven elk wisselkader *Geplande wissels*. In de PDF heet de sectie
> **Opstelling per kwart — volgens het plan**.

Een wedstrijd die wél live gevolgd is, verandert nergens: die toont de kwarten die echt gelopen zijn.
Dat zijn feiten en die gaan altijd voor op een plan.

Dit geldt ook voor wedstrijden die achteraf rechtgezet zijn: er is niets opnieuw te draaien, ze tonen
de kwarten vanzelf na het herladen van de app.

---

## v2.12.0

**Bij het afsluiten kan je nu kiezen: speelminuten volgens het plan bewaren.** Sluit je een wedstrijd
af met enkel de uitslag, dan stond iedereen tot nu op 0' — niemand volgde de klok, dus er viel niets
te berekenen. In het venster *Uitslag ingeven* staat voortaan een vinkje **"Speelminuten volgens het
plan bewaren"**. Vink je dat aan, dan legt de app de verdeling vast die het voorbereidingsscherm al
toonde bij *Speeltijd volgens dit plan*.

Het vinkje verschijnt alleen als er ook écht een plan is: zonder opstelling of blokduur valt er niets
vast te leggen. Standaard staat het uit.

> **Deze minuten zijn gepland, niet gemeten, en dat staat overal waar ze verschijnen.** In het
> verslag en in de PDF staat een regel dat ze uit het wedstrijdplan komen; bij *Meeste speelminuten*
> en *Fair-play · minste speeltijd* staat hoeveel wedstrijden het betreft. Zo kunnen ze in de
> seizoenscijfers nooit voor gemeten tijd doorgaan.

Wat niet verandert: wedstrijden die je vóór deze versie afsloot, blijven op 0'. Daar is destijds
bewust voor gekozen, en één oud veld in de gegevens zet dat niet stilletjes terug. Wil je ze alsnog
omzetten, vraag het dan — het wedstrijdplan staat er nog op.

## v2.11.9

**De ledenlijst is weer leesbaar in donkere modus.** De namen stonden in bijna wit op een lichtgroene
kaart. Die kaart is dezelfde als de ploegtegel op je startscherm, en die blijft met opzet lichtgroen —
ook 's nachts. Maar een ploegtegel bevat alleen een naam en een rol, met eigen donkere kleuren; de
ledenlijst zet er naam, e-mailadres, waarschuwingen en knoppen op, en die volgen gewoon de kleuren van
de modus waarin je zit.

In donkere modus is zo'n ledenrij nu een gewone donkere kaart, met de groene rand links die ze had. In
lichte modus verandert er niets, en de ploegtegels blijven zoals ze waren.

## v2.11.8

**Wat je al afgehandeld hebt, komt niet meer elke ronde terug.** De app onthield wel wannéér ze een
blad ophaalde, maar niet wát ze toen zag — en al helemaal niet dat jij er een beslissing over nam. Een
wedstrijd waarvan de namen niet te koppelen waren, bleef dus eeuwig in de lijst staan.

Neem je een blad over of sla je het bewust over, dan onthoudt de app nu een **vingerafdruk** van dat
blad. Bij een volgende ronde vergelijkt ze: is het blad bij de bond **ongewijzigd**, dan laat ze die
wedstrijd weg. Verandert er iets — het blad raakt alsnog verwerkt, de uitslag wordt rechtgezet, er
komt een speler bij — dan verschilt de afdruk en staat ze er gewoon weer. Er gaat dus nooit iets
definitief dicht.

**En een verkeerd wedstrijdnummer kan je nu weghalen waar de app erover klaagt.** Staat er *"Het blad
lijkt niet bij deze wedstrijd te horen"*, dan is de oorzaak meestal dat die wedstrijd het nummer van
een ándere draagt. Zolang dat nummer erop staat, komt elke ronde hetzelfde verkeerde blad terug —
overslaan verbergt dat alleen. In die waarschuwing staat nu een knop **"Dit wedstrijdnummer hoort hier
niet — weghalen"**. Zonder nummer wordt die wedstrijd niet meer bij de bond opgezocht; een nieuw
nummer bijplaatsen kan altijd nog via de clubronde.

## v2.11.7

**Je kan een wedstrijd nu ook overslaan als het er maar één is.** Hoort een blad niet bij de
wedstrijd — andere datum, andere tegenstander — dan wil je het net *niet* overnemen. Maar die knop
*Deze overslaan* verscheen pas vanaf twee wedstrijden, en bij één enkele stond er alleen *Overnemen*
(vaak nog uitgegrijsd ook, want er valt dan niets aan te vinken) en *Een andere wedstrijd ophalen*.
Een doodlopende straat.

Nu staat *Deze overslaan* er altijd wanneer je een lijstje aan het aflopen bent, met erbij waar je
uitkomt: **naar de volgende** als er nog een wacht, of **terug naar de lijst** als dit de laatste was.

Ook: de melding achteraf stond in het rood met *"er is niets aangevuld"*. Een wedstrijd die je bewust
overslaat is geen mislukking, dus die is nu gewoon neutraal.

## v2.11.6

**Na het overnemen sta je meteen terug in je controlelijst.** Je belandde op de wedstrijdpagina en
moest een paar keer terugvegen. Nu gaat het venster van de ronde vanzelf weer open zodra de rij op is
— ook bij één enkele wedstrijd, want net dat geval eindigde ergens anders. De wedstrijd die je zonet
invulde, staat erin **afgevinkt** met *"Overgenomen: …"*, en de knop *Alle N nakijken* telt alleen nog
wat openstaat.

**Drie kleinere dingen op het voorstelscherm:**

- **De tegenstander wordt niet meer aangeboden om over te nemen.** De app vergeleek letter voor letter
  met de naam op de bondspagina — en die schrijft de officiële clubnaam voluit in kapitalen, terwijl
  jij hem inkort. Er stond dus bij bijna elke wedstrijd een regel die je toch nooit aanvinkte. Staat er
  nog géén tegenstander, dan wordt hij wél aangeboden. Hoort het blad bij een ándere wedstrijd, dan
  zegt de waarschuwing bovenaan dat nog altijd.
- **Het adres herhaalt de complexnaam niet meer.** De bond geeft de naam van het complex en het adres
  apart, en zet die naam er soms zelf al vóór — dan werd het *"Sportpark De Leie, Sportpark De Leie,
  Kortrijksestraat 12"*. Nu alleen nog vooraan als het adres er niet al mee begint.
- **De spelerslijst stond scheef.** De keuzeknop naast elke naam kon niet krimpen, dus een lange naam
  liep de rij uit en je zag het *midden* van de tekst, links en rechts afgesneden. De knop toont nu
  alleen de naam — kort, en afgekapt met puntjes als het niet past. Dat "staat al in de selectie" of
  "gast · U13IP" stond er toch al als grijs labeltje naast.

## v2.11.5

**Na het nakijken van een wedstrijd kom je terug in je eigen lijstje.** Ging je vanuit de controle
door naar een wedstrijd en veegde je daarna terug, dan belandde je op de **beginpagina van de
clubronde** — en was de hele uitkomst weg, inclusief de wedstrijdbladen die de ronde al opgehaald had.
Je moest dus opnieuw beginnen om bij de volgende wedstrijd te raken. Nu sta je weer op de pagina met
de wedstrijden die jouw oog nodig hebben. De knop *Terug naar het overzicht* staat daar nog altijd
voor wie wél een stap hoger wil.

## v2.11.4

**Nu komt élke ploeg aan de beurt bij het nakijken van wedstrijdbladen.** De honderd per ronde werden
**ploeg voor ploeg** opgebruikt: de eerste ploegen in de lijst namen alles, en wat verderop in het
alfabet stond kwam *nooit* aan de beurt — hoe vaak je de ronde ook draaide. Dat het onthouden van "al
nagekeken" niet leek te werken, kwam van dezelfde fout: het sorteerde alleen bínnen een ploeg, en zat
die ploeg helemaal in het budget, dan veranderde er niets.

Alle wedstrijden van alle ploegen gaan nu in één lijst, die als geheel gesorteerd wordt op *wie het
langst geleden nagekeken is*. Gemeten met tien ploegen en tweehonderd wedstrijden: ronde 1 raakt alle
tien de ploegen, ronde 2 pakt honderd andere zonder één overlap, en na twee rondes is alles geweest.

## v2.11.3

**Onderaan de controle staat nu "Controleer de volgende wedstrijden".** Je moest terugkeren naar het
overzicht en daar dezelfde knop opnieuw aantikken; nu gaat het verder vanaf de pagina waar je al staat,
met erbij hoeveel er nog wachten. Staan er geen meer, dan staat de knop er niet — hij belooft dus nooit
een volgende die er niet is.

Heb je hierboven nog wedstrijden staan die je in één keer kan aanvullen, dan zegt een regeltje erbij
dat die blijven liggen als je meteen doorgaat.

## v2.11.2

**Een naam van het wedstrijdblad koppel je nu in een venster met een zoekveld.** Daar stond een
keuzelijst met álle spelers van de club in — bij jouw club een paar honderd namen om door te scrollen.
Tik je nu op de knop naast een naam, dan opent een venster met bovenaan **"Als losse speler
toevoegen"**, daaronder **"Niet meenemen"**, en daaronder een zoekveld met de namen per ploeg
gegroepeerd. Je kan op meerdere woorden tegelijk zoeken, in willekeurige volgorde: *"lars velde"*
vindt ook *"Lars Van de Velde"*. Een naam die nog niet gekoppeld is, valt op de knop meteen op.

**En twee fouten in de clubronde van gisteren rechtgezet, allebei een reden waarom dezelfde
wedstrijden opnieuw nagekeken werden:**

- het tijdstip van de controle werd soms naar een **onbestaand adres** geschreven. Een wedstrijd die
  in de databank geen eigen nummer draagt, werd daardoor nooit als "nagekeken" onthouden;
- en lukte dat wegschrijven niet, dan **zweeg de app** erover. Nu wordt het geteld en staat het
  onderaan de ronde, zodat je ziet dat er iets niet onthouden raakte in plaats van je af te vragen
  waarom je dezelfde lijst weer krijgt.

> Let op: **wedstrijden die nog moeten komen, worden elke ronde opnieuw nagekeken.** Dat is met opzet
> — daar verschijnt de info van de bond immers pas na verloop van tijd. Gespeelde wedstrijden rollen
> wél door.

## v2.11.1

**"Ruimer nakijken" toont nu alleen nog wedstrijden waar de bond iets heeft dat hier nog niet staat.**
Gisteren kwamen dezelfde wedstrijden elke ronde terug, om twee redenen die allebei geen reden waren:

- **de tegenstander stond anders geschreven.** De app vergeleek letter voor letter, terwijl jij die
  naam vaak lichtjes inkort. Nu telt een gegeven alleen mee als het veld hier nog **leeg** is — de
  tegenstander, de datum en het uur vul je altijd zelf in, dus die vallen er vanzelf buiten;
- **er stond een uitslag op.** Die telde mee zodra ze overgenomen *mocht* worden, ook als ze precies
  dezelfde was als de jouwe. Nu telt ze alleen als ze **anders** is. Hetzelfde voor spelers (enkel wie
  er nog niet bij staat) en kaarten (enkel als er hier nog geen enkele genoteerd is).

Onderaan staat voortaan hoeveel er nagekeken zijn én bij hoeveel de bond niets wist wat hier nog niet
stond. Een stille ronde leest anders als een mislukte ronde.

**En er komt nu wél een volgende honderd aan de beurt.** Elke nagekeken wedstrijd onthoudt wanneer dat
was, en wie het langst geleden bekeken is komt eerst. Draai je de ronde twee keer, dan pakt de tweede
de volgende honderd in plaats van dezelfde. Wat nog moet komen, komt elke ronde opnieuw aan de beurt —
daar verschijnt de info van de bond immers pas na verloop van tijd.

**De ruime ronde heeft ook een bovengrens gekregen:** van 60 dagen terug tot **14 dagen vooruit**. Ze
had er geen, dus élke geplande wedstrijd van de rest van het seizoen telde mee — honderden, die de
honderd plaatsen opaten.

## v2.11.0

**De knop "Wedstrijdbladen ophalen" in de clubronde verdwijnt niet meer.** Viel er niets te halen, dan
was de knop er gewoon niet — en dat leest als een defect terwijl het meestal klopt. Hij blijft nu
staan, grijs en met **(0)** erop, en eronder staat waaróm. Drie antwoorden, want ze vragen elk iets
anders van jou:

- *geen enkele wedstrijd van de laatste 60 dagen heeft een wedstrijdnummer van de bond* — alleen de
  bovenbouw heeft een wedstrijdblad, dus bij de jongste ploegen valt hier niets te halen;
- *alles is binnen, maar je sloot er zelf een paar af met "geen uitslag"* — die laat deze ronde
  bewust liggen, en **Bij de bond nakijken** in de ploeg zelf neemt ze wél mee. Dat was tot nu
  nergens te zien;
- *alles van de laatste 60 dagen is binnen.*

**En er is een tweede knop bijgekomen: "Ruimer nakijken".** Die kijkt élke wedstrijd van de laatste 60
dagen na, ook een die al een uitslag heeft, een die live bijgehouden werd en een die nog moet komen —
voor terrein, scheidsrechter, trainer en de rest. Voor een geplande wedstrijd is dit de enige weg om
die over de hele club heen op te halen: terrein en scheidsrechter staan niet in de bondskalender.

> **In één keer mee gaat enkel wat zelf nog niets draagt.** Heeft een wedstrijd een score of een klok,
> dan komt ze in de lijst bij *jouw oog nodig*, met een weg naar die ploeg. Een blad van de bond
> blindelings over een zelf bijgehouden wedstrijd schrijven is precies de vergissing die hier ooit de
> speelminuten van een gespeelde wedstrijd overschreef. De gewone ronde gedraagt zich onveranderd.

Ook: een wedstrijd die nog niet gespeeld is maar waarvan de bond al terrein of scheidsrechter weet,
komt niet meer op de stapel *nog niets bij de bond* terecht. Daar viel juist wél iets te halen.

## v2.10.2

**Het vandaag-scherm gaat voortaan over één dag, en de balk zegt welke.** Van vrijdag tot en met
zondag stond er *"Dit weekend"* in de dagbalk. Dat klopte niet: die balk is een **dag**kiezer, dus een
weekend kan je er niet kiezen — tik je erop, dan opent de kalender gewoon op vandaag. Er staat nu
altijd een dag: *Vandaag*, of de datum die je koos.

**En "Nu bezig" kijkt ook nog maar naar die ene dag.** Tot nu toonde dat vak ook een wedstrijd die
gisteravond begon en nog altijd liep. Dat was met opzet — zo'n wedstrijd is nog steeds nieuws — maar
het gaf een scherm dat *Vandaag* heet en toch over drie dagen ging. Wil je die wedstrijd zien, dan
blader je met het pijltje één dag terug.

Daarmee vervalt het samen ophalen van vrijdag, zaterdag en zondag. De app vraagt nu per dag, wat ook
minder gegevens over de lijn stuurt.

**En op een dag die voorbij is heet een wedstrijd die blijven staan is voortaan "Niet afgesloten".**
Stond ze nog als lopend in de app, dan kwam ze ook op zo'n oude dag onder *Nu bezig* terecht, met het
rode bolletje erbij — terwijl er al een week niet meer gevoetbald werd. Nu staat het kaartje geel, met
*Niet afgesloten* erop, en is het bolletje weg. Op vandaag verandert er niets: wat nu loopt, blijft
*Nu bezig*.

## v2.10.1

**Het kadertje op *Jouw ploegen* vertelt nu dat je kan terugkijken.** Op een dag zonder één
wedstrijd stond er *"Alles van vandaag"* — net op de stilste dag beloofde die regel dus het meest.
Er staat nu **"Bekijk uitslagen per dag"**, met het pijltje naar het scherm waar je sinds de vorige
versie een dag kiest. Is er die dag wél iets te melden, dan blijft de telling staan: dat is het
nieuws.

## v2.10.0

**Op het vandaag-scherm kan je nu een dag kiezen.** Bovenaan staat een balkje met pijltjes:
*‹ zondag 11 oktober ›*. Tik je op de datum zelf, dan gaat de kalender van je telefoon open, en met
de knop **Vandaag** sta je weer bij vandaag. Alles eronder gaat dan over díé dag — alle wedstrijden
van je hele club, net zoals vandaag.

De woorden volgen de dag die je bekijkt. Bij vandaag blijft het *Al gespeeld* en *Nog te spelen*;
bij een dag die voorbij is wordt dat *Gespeeld* en *Niet gespeeld* (want wat daar nog openstaat, is
niet meer te spelen — die wedstrijd is nooit afgesloten); bij een dag die nog komt staat er *Op het
programma*.

Twee dingen blijven bewust zoals ze waren: het kadertje op *Jouw ploegen* gaat altijd over vandaag,
en het scherm opent ook altijd op vandaag. Blader je naar een andere dag en tik je daar een wedstrijd
aan, dan sta je bij het terugkeren wél nog op die dag.

## v2.9.1

**Het minuutvakje bij "Event toevoegen" zegt nu waar die minuut over gaat.** Een gebruiker gaf er de
minuut van de héle wedstrijd in, en dacht dat het zo hoorde. Het vakje heette daar gewoon *Minuut*,
terwijl de app de minuut binnen het gekozen deel verwacht — de twee andere vensters waar je een
minuut ingeeft, zeggen dat wél met zoveel woorden. De verwarring is begrijpelijk: in het verloop
begint de teller bij elk deel opnieuw, in de samenvatting loopt hij door.

**En een minuut die niet in dat deel past, schuift niet meer stil op.** De app zette zo'n
gebeurtenis zonder één woord op de slotminuut van het deel. Op het scherm leek het gelukt, terwijl de
wissel op het verkeerde moment stond — en daarmee klopten de speelminuten van twee spelers niet meer.
Nu zie je het meteen onder het vakje staan, met de echte duur van dat deel erbij, en de gebeurtenis
gaat er niet door. De grens is de duur zoals het deel *gespeeld* is, niet de ingestelde: een kwart
dat vroeger afgefloten werd, telt zoals het gelopen heeft.

**Twee kleinere dingen die daarbij bovenkwamen:**

- Bij een wedstrijd waarvan alleen de uitslag ingegeven is, staat het moment meteen op *onbekend* —
  maar het minuutvakje bleef toch staan. Je kon er een minuut in typen die nergens naartoe ging.
- In een wedstrijd met **helften** stond er op acht plaatsen *"dit helft"*: in het verslag, in de PDF
  en in de drie vensters waar je een minuut ingeeft. Dat is nu *"deze helft"*.

## v2.9.0

**Wedstrijdvoorbereidingen die de app vroeger niet kon lezen, leest ze nu wel.** Een blad van FC
Gullegem kwam terug met de melding dat er geen leesbare tekst in stond, terwijl er niets aan scheelde.
Zo'n blad is op een andere manier gemaakt: elke letter is er een tekeningetje in plaats van een
letter, en de app hield dat voor plaatjes — net zoals ze de shirtjes op het veld overslaat. Vijf
dingen zijn daarvoor rechtgezet:

- De app herkent nu aan de vertaaltabel van een lettertype of het om echte tekst gaat, en niet meer
  aan de manier waarop dat lettertype gemaakt is. Leestekens tellen daarbij mee als tekst: op dit blad
  staan de punt, de dubbele punt en het koppelteken in een lettertype apart, en zonder die was "M."
  geen "M." meer — net daaraan ziet de app waar de ene spelersnaam eindigt en de volgende begint.
- Eén woord kan over meerdere lettertypes verdeeld staan ("Game" als G-a, m, e). De app plakte enkel
  stukjes uit hetzelfde lettertype aan elkaar en hield er dus losse letters aan over.
- De spaties staan niet in zo'n blad: wie elke letter apart tekent, schuift gewoon een eindje op. De
  app meet nu per letter of er een spatie tussen stond. Ze gebruikt daarvoor de echte letterbreedtes
  uit het bestand in plaats van een schatting.
- Staan er twee letters na elkaar zonder dat het blad opnieuw zegt waar ze horen, dan schuift de app
  zelf op. Deed ze dat niet, dan stonden "d", "u" en "c" van Balduccio op dezelfde plek en brak de
  naam middenin.
- De inhoud van een blad mag voortaan ook via een omweg aangeduid staan — een derde vorm die in de
  PDF-norm toegelaten is, maar die de app nog niet kende.

**Een rugnummer is geen wisselspeler.** Zet de trainer nummers bij de spelers, dan zet
ProSoccerData dat cijfer als los veldje vóór de naam. Bij de wisselspelers kwam dat als elfde naam in
de lijst, waar de app dan vergeefs een speler bij zocht.

Bladen die vandaag al gelezen worden, veranderen niet: elke aanpassing hierboven werkt alleen op het
pad dat vroeger niets opleverde.

## v2.8.11

**Op een kaartje van het vandaag-scherm staat nu ook de strafschoppenreeks.** Een gelijkspel dat je
na strafschoppen won, kleurde groen — terecht, want een gewonnen reeks telt als winst — maar er stond
nergens dat het na strafschoppen was. Onder de stand staat nu *pen. 3-2*, net zoals in de
wedstrijdenlijst.

---

## v2.8.10

**Het kadertje heet nu "Vandaag in jouw club".** Het heette *Live* zodra er iets liep en *Vandaag*
als er niets liep. Eén naam is duidelijker: je weet wat er achter zit vóór je erop tikt. Het rode
bolletje blijft wel staan zodra er een wedstrijd bezig is.

Volg je enkel ploegen die niet in een club zitten, dan heet het *Vandaag bij jouw ploegen* — anders
belooft de kop een club die er niet is.

---

## v2.8.9

**Op het kadertje stond nog altijd "Alles van vandaag".** De nieuwe tekst — *7 geplande wedstrijden*
— was er wel, maar het kadertje rekende in het gewone geval nog zijn eigen oude tekst uit. Nu komt
die tekst overal uit dezelfde plek.

---

## v2.8.8

**En dít was de echte reden dat een kijker zijn club niet zag.** Niet de app, maar een fout in de
leesregel van de databank. Die regel bestaat uit twee stukken: één voor een ploegbeheerder en één
voor een gewoon lid. Het stuk voor de beheerder steunt op een vermelding die een kijker niet heeft,
en in de regeltaal van Firebase is rekenen met iets dat niet bestaat een fout — en een regel die een
fout maakt, is altijd onwaar. Het stuk voor het gewone lid werd dus nooit bereikt. Bij een beheerder
viel het niet op, want die heeft die vermelding wél.

Elk stuk begint nu met de vraag of zijn eigen vermelding bestaat. Nagemeten bij een echte
kijkersaccount: de ploegenlijst van de club komt binnen (27 ploegen), zeven geplande wedstrijden van
vandaag staan op het scherm, en doorklikken kan hij bij geen van de zeven — precies zoals bedoeld.

*Aan de app zelf verandert er niets. Het versienummer schuift mee zodat de uitleg in de regels naar
een bestaand nummer verwijst.*

---

## v2.8.7

**Nu pas ziet een kijker de wedstrijden van zijn club echt.** De vorige versie loste maar de helft
op. De app zoekt de club van je ploegen op in een lijstje dat ze op je toestel bewaart — maar dat
lijstje werd alleen ingelezen op het moment dat je een ploeg opende. Op het ploegkeuzescherm, waar
het vandaag-scherm aan hangt, was het dus leeg. Dan kende de app geen enkele club en vroeg ze ook
niets op; vandaar dat er zelfs geen foutmelding verscheen.

De app leest dat lijstje nu in vóór ze iets opvraagt, en weet ze de club van een ploeg nog niet, dan
vraagt ze die gewoon op. Dat werkt dus ook op een toestel waar je nog nooit een ploeg geopend hebt.

---

## v2.8.6

**Een kijker zag de wedstrijden van de andere ploegen van zijn club niet.** De toestemming daarvoor
steunt op een vermelding onder je eigen account, en die werd pas geschreven op het moment dat je een
ploeg opende. Het vandaag-scherm hangt aan het ploegkeuzescherm, en daar heb je net géén ploeg
geopend — dus wie de app startte en meteen daarheen ging, kreeg van de databank niets anders dan zijn
eigen ploeg. De app zet die vermelding nu klaar vóór ze iets opvraagt, voor elke ploeg die ze van je
kent.

**En zo'n geweigerde lezing verdween stilletjes.** Lukte je eigen ploeg wel en de rest niet, dan zag
je een half overzicht dat eruitzag als een volledig overzicht. Nu staat er een regel boven: *van N
ploegen raakten de wedstrijden niet binnen*, met een knop om het opnieuw te proberen.

**De regel onder het kadertje zegt nu wat erachter zit.** Er stond *Alles van vandaag*; nu staat er
bijvoorbeeld *3 geplande wedstrijden* of *3 geplande, 2 gespeelde wedstrijden*. Lopen er meer
wedstrijden dan de twee kaartjes die erboven passen, dan staat dat vooraan: *Nog 2 andere lopen*.

---

## v2.8.5

**De ondertitel staat weer netjes op één regel.** *MANAGE · TRACK · SHARE* brak sinds de vorige
versie over twee regels en stond daardoor scheef. Het tekstblok kreeg maar de halve schermbreedte
mee; nu de volle.

**De bal staat groter en in de cel bóven het midden.** Hij is van 140 naar 170 pixels gegaan, en hij
schuift één cel omhoog zodat de bal, de groene balk en de naam samen mooier uitkomen. Die stap van
één cel rekent mee met je scherm: de achtergrond wordt op een staand scherm anders geschaald dan op
een breed scherm, en de bal volgt dat, zodat hij overal in het midden van een cel blijft staan.

---

## v2.8.4

**De achtergrond is boven-onder symmetrisch, met de onderkant ook bovenaan.** Het zeshoekpatroon
liep onderaan uit de pas. De onderhelft staat nu ook bovenaan gespiegeld — zonder de warme glans die
daar op de randen zit. Dat laatste is waar een eerdere poging op strandde: de glinstering onderaan
hoort bij het patroon en niet bij het licht, dus die reisde als oranje spikkels mee naar boven. Het
gespiegelde deel neemt nu alleen nog licht en donker mee; de kleur komt van de plek waar het
terechtkomt, en die is bovenaan blauw. De onderhelft blijft pixel voor pixel het origineel.

**De bal op het opstartscherm staat pal in de middelste cel.** Hij stond samen met de groene balk en
de naam als één blok in het midden, en dus kwam de bal zelf bóven het midden uit — ergens tussen twee
cellen in. De bal heeft nu zijn eigen plaats op het midden van het scherm; de balk en de naam hangen
eronder.

**De app start vlotter op.** Twee dingen zaten elkaar in de weg bij het opstarten op een telefoon.

Het opstartscherm van de app mocht niet verdwijnen vóór er twee seconden om waren, ook al was alles
na een halve seconde klaar. Die vaste wachttijd is weg. In de plaats speelt de animatie — de groene
balk die volloopt en de naam die verschijnt — nu in 750 milliseconden in plaats van 1,4 seconde, en
het scherm blijft precies lang genoeg staan om ze volledig te tonen. Samen scheelt dat ongeveer een
seconde per start.

En de achtergrondkleur stond op drie plaatsen verschillend ingesteld, waardoor je bij het opstarten
twee kleurschokjes zag: eerst het opstartscherm van je telefoon in één donkere tint, dan de app in
een andere, en dan pas het zeshoekpatroon. Het opstartscherm van de telefoon heeft nu exact de
gemiddelde kleur van ons eigen opstartscherm, zodat het patroon er gewoon in verschijnt. De
statusbalk houdt overal dezelfde kleur.

Op Android kan het opstartscherm van het systeem geen achtergrondbeeld tonen — dat stelt de telefoon
zelf samen uit het icoontje, één kleur en de naam. De kleur gelijkzetten is dus het verste dat we
daar kunnen gaan.

*Let op: die kleur zit in de installatiegegevens van de app. Android leest die maar af en toe
opnieuw, dus je ziet het verschil mogelijk pas nadat je de app van je beginscherm haalt en opnieuw
toevoegt.*

---

## v2.8.3

**"Er is nog iemand met deze wedstrijd bezig" verschijnt niet meer bij ploegen die je niet volgt.**
Wie een club beheert — en zeker de eigenaar — heeft beheerrechten op élke ploeg, en kreeg die melding
dus bij elke lopende wedstrijd waar hij eens ging kijken. Terwijl die ander net de afgevaardigde is
die het hoort te doen.

De melding verschijnt voortaan alleen nog bij een ploeg die in *Jouw ploegen* staat. Daar is ze ook
zinvol: dan kan je elkaars klok of klaargezette wissels overschrijven. Ben je ploegbeheerder van die
ploeg, dan verandert er niets.

Aan rechten verandert er niets. Een clubbeheerder of eigenaar kan nog altijd elke ploeg openen, de
statistieken bekijken en alles aanpassen.

---

## v2.8.2

**De oorspronkelijke achtergrond staat terug.** De gespiegelde versie van v2.8.1 was netter van
patroon maar oogde minder goed; het origineel is teruggezet, bit voor bit zoals het was.

---

## v2.8.1

**De achtergrond is boven-onder symmetrisch gemaakt.** Het zeshoekpatroon van de kopbalken, het
splashscherm, het aanmeldscherm, de kop van de ploegkeuze en de onderhoudspagina liep onderaan uit de
pas. De bovenhelft van het patroon is nu naar onder gespiegeld.

Het licht is **niet** mee gespiegeld: de koele glans blijft bovenaan en de warme gloed onderaan,
precies zoals voorheen. Daarvoor is de foto eerst in twee gesplitst — het licht is de foto zwaar
uitgewaasd, het patroon is wat overblijft als je de foto daardoor deelt — en alleen dat patroon is
gespiegeld.

De spiegellijn ligt op de rij celmiddelpunten die het dichtst bij het midden valt. Een zeshoekraster
is enkel om zo'n lijn symmetrisch; een paar pixels ernaast en het raster knikt zichtbaar.

---

## v2.8.0

**De clubronde ziet nu ook wat er bij de bond gewijzigd is.** Tot hier keek het ophalen van de
kalenders enkel of een wedstrijd al bestond; bestond ze, dan werd ze overgeslagen. Een uur dat verzet
werd of een datum die verschoof, zag de ronde dus nooit.

Er staat nu een tweede lijstje in het voorstel: *Gewijzigd bij de bond*. Per wedstrijd zie je wat er
verschilt — "Uur: 10:00 → 11:30", "Datum: 19/10 → 20/10", "Plaats: Thuis → Uit" — en je vinkt aan wat
bijgewerkt mag worden. Er wordt enkel geschreven wat je daar ziet staan; de rest van de wedstrijd
blijft onaangeroerd.

**Alleen geplande wedstrijden.** Een wedstrijd die bezig is, gespeeld is of geannuleerd werd, blijft
met rust, wat de kalender ook zegt.

**Een andere schrijfwijze is geen wijziging.** De bond schrijft clubnamen op verschillende manieren;
dezelfde club in een andere vorm wordt niet als een nieuwe tegenstander gemeld.

**Wat de bond niet weet, verandert niets.** Staat er bij de bond geen uur, dan blijft jouw uur staan.
Terrein en scheidsrechter staan sowieso niet op de bondskalender — die haal je per wedstrijd op met
*Wedstrijdinfo ophalen*.

Een wijziging die je niet aanvinkt, komt een volgende ronde gewoon opnieuw naar boven. Enkel bij
nieuwe wedstrijden betekent uitvinken dat ze niet meer terugkomen.

---

## v2.7.1

**Het vandaag-scherm is nu altijd bereikbaar.** De regel *Alles van vandaag* op het ploegkeuzescherm
stond er enkel wanneer er die dag iets te melden viel — en dus net niet wanneer je wou gaan kijken óf
er iets was. Ze staat er nu altijd, ook vóór het eerste ophalen. Is er die dag niets, dan zegt het
scherm dat gewoon.

De regel waarmee de app bij het opstarten op *Jouw ploegen* landt in plaats van meteen je ploeg
binnen te gaan, blijft onveranderd: die kijkt enkel naar wedstrijden die op dat moment lopen.

---

## v2.7.0

**Een kijker ziet nu ook de selectie bij een geplande wedstrijd.** Sinds v2.4.0 kon hij zo'n wedstrijd
openen en kreeg hij enkel de wedstrijdgegevens. Daar komt de selectie bij: wie meespeelt is iets
anders dan het plan, en het is net wat een ouder wil weten.

Het is dezelfde kaart als op het wedstrijdverslag, dus een kijker leest twee keer hetzelfde. Ze houdt
zich ook aan dezelfde oogjes: de namen van wie geselecteerd is staan er altijd, de bijlijstjes
daaronder — niet beschikbaar, niet aanwezig, niet geselecteerd — enkel wanneer je *Geselecteerd* bij
de statistieken voor kijkers zichtbaar gezet hebt. Is er nog geen selectie, dan staat er niets.

Voor een beheerder verandert er niets: die ziet zijn selectie al in het planningsblok.

---

## v2.6.0

**Iedereen ziet het vandaag-scherm van zijn hele club.** Tot hier was dat voorbehouden aan wie een
club beheert; een ouder zag enkel de ploegen die hij volgt. Nu ziet elk lid van elke ploeg wat er
vandaag bij de club speelt — ook van ploegen waar hij niets mee te maken heeft.

**Doorklikken kan enkel bij je eigen ploegen.** Een rij van een andere ploeg lees je: naam,
tegenstander, uit of thuis, de stand. Tik je erop, dan zegt de app waarom er niets gebeurt. Wie wél
bij die ploeg hoort, komt binnen zoals altijd — met dezelfde grenzen als voorheen, dus een wedstrijd
die voor kijkers verborgen is, blijft dat.

**De grens blijft de club.** Tussen clubs verandert er niets: niemand ziet ooit iets van een andere
club.

Dit vraagt twee nieuwe leesrechten in de databank, die via een index per gebruiker nakijken dat je
ergens in die club lid bent. Die bewering wordt bij élke lezing opnieuw gecontroleerd, dus een
achtergebleven vermelding geeft geen toegang. Zolang die regels niet gepubliceerd zijn, verandert er
niets zichtbaars: het ophalen van een zusterploeg mislukt stil en je houdt het scherm over dat je
vandaag al had.

---

## v2.5.0

**Het live-scherm is een vandaag-scherm geworden.** Het toonde enkel wat er op dat moment liep, en
zodra de laatste wedstrijd afgefloten was, stond er niets meer. Nu staat er drie dingen onder elkaar:
*Nu bezig* met het rode bolletje, daaronder *Al gespeeld* met de wedstrijden van vandaag die voorbij
zijn, en onderaan *Nog te spelen* met wat er vandaag nog aankomt, met hun uur. Een kop verschijnt
enkel als er ook iets onder staat. De regel onder de titel telt de drie.

In het weekend haalt de app vrijdag tot en met zondag op. Gespeeld en nog te spelen blijven strikt
bij vandaag — anders zou zaterdag onder een kop staan die "vandaag" zegt. Een wedstrijd die
gisteravond begon en nog altijd loopt, staat wel gewoon bij *Nu bezig*: die is nog steeds nieuws.

**Het kadertje op 'Jouw ploegen' blijft staan zolang er vandaag iets gebeurt.** Het verdween zodra er
niets meer liep, en daarmee verdween ook de enige weg naar dat scherm. Nu staat er een regel *Alles
van vandaag*. In het kadertje zelf blijven enkel de kaartjes van wat loopt — daar is het kadertje
voor — en de titel wordt *Vandaag* in plaats van *Live* zodra er niets meer bezig is.

**Op een lopend kaartje staat nu ook uit of thuis.** De stand wordt altijd vanuit het veld getoond:
bij een uitwedstrijd staat de thuisploeg links. Zonder te weten waar er gespeeld wordt, kon je dus
niet zien welk cijfer van jou was — of je ploeg nu aan het winnen of aan het verliezen was. Bij een
gespeelde en een geplande wedstrijd stond de plaats er al; nu ook bij een lopende, net waar het er
het meest toe doet.

---

## v2.4.0

**Een kijker kan nu ook een geplande wedstrijd openen, en ziet er de wedstrijdgegevens.** Tot hier
was zo'n rij voor hem niet aanklikbaar: tikken gaf enkel de melding dat een geplande wedstrijd voor
de ploegbeheerders is. Dat kwam omdat zo'n wedstrijd opent in het voorbereidingsscherm, en dat gaat
over het plan. Nu is dát scherm aangepast in plaats van de deur: een kijker krijgt er enkel nog de
wedstrijdgegevens te zien — trainer, afgevaardigde, soort, speeldag, scheidsrechter, truikleur,
adres en terrein — met daarboven één regel die zegt dat hij meekijkt. Het kopje *Planning*, dat voor
hem toch alleen maar meldde dat de opstelling enkel voor ploegbeheerders is, staat er niet meer.

Wie waar begint en welke wissels klaarstaan blijft dus tussen de trainer en zijn ploeg. Ook een
afgelaste wedstrijd kan een kijker nu openen; hij ziet de reden en dezelfde gegevens.

De twee gordijnen blijven onveranderd: een wedstrijd die voor alle kijkers verborgen is, en een
wedstrijd die voor één bepaalde kijker geblokkeerd is, staan niet in zijn lijst en gaan ook niet
open.

---

## v2.3.0

**Owngoals staan nu bij "hoe de doelpunten vielen".** Ze telden al mee in de score en in het totaal,
maar ze kregen geen eigen regel: kwam een owngoal binnen zonder dat iemand er een woordje bij
aantikte, dan verdween hij in de voetnoot als "nog niet ingevuld" — terwijl er niets in te vullen
valt. Een owngoal zegt zelf hoe hij viel. Hij krijgt nu zijn eigen regel, net als een strafschop: een
owngoal van de tegenstander bij *Gemaakt*, een van ons bij *Tegen*. Stond er toch een woordje bij,
dan weegt in dit lijstje voortaan "Owngoal" door; dat woordje blijft gewoon bij het doelpunt in het
wedstrijdverslag staan.

**Een huisje bovenaan brengt je in één tik naar het startscherm van je ploeg.** Zat je diep in de app
— een wedstrijd, daarin een scherm, daarin nog een scherm — dan was het pijltje je enige weg terug,
en dat gaat telkens maar één stap. Rechts in de kopbalk staat nu een huisje. Het verschijnt op elk
scherm behalve het startscherm zelf, de ploegkeuze en het aanmeldscherm, en het blijft weg zolang er
geen ploeg gekozen is. Ook op een lopende wedstrijd gaat het meteen, zonder tussenvraag: de wedstrijd
loopt door en staat met één tik weer op je scherm.

---

## v2.2.0

**Een terugpijltje gaat nu echt terug.** Tikte je op het pijltje linksboven, dan bracht de app je
naar het vorige scherm door er een nieuwe stap bovenop te zetten. Je stond dan wel waar je wou zijn,
maar in de geschiedenis van je telefoon stond datzelfde scherm twee keer — en wie daarna terugveegde,
belandde eerst weer waar hij net vandaan kwam. Van een ploeg naar het startscherm en dan terugvegen
bracht je dus opnieuw in die ploeg. Alle pijltjes in de app gaan nu een stap terug in plaats van een
stap vooruit, dus vegen en tikken komen op hetzelfde uit.

Kwam je rechtstreeks op een scherm binnen (via een gastlink, of omdat je de app daar opende), dan is
er niets om naar terug te keren. Het pijltje doet daar wat het altijd deed en brengt je naar het
scherm erboven, zodat het je nooit de app uit stuurt.

Dit is de tweede poging. De eerste (v2.1.0 tot v2.1.2) greep in op de navigatie zelf en brak het
openen van een ploeg; die is in v2.1.3 volledig teruggedraaid. Deze keer verandert er niets aan hoe
je vooruit door de app beweegt — enkel de pijltjes zelf doen iets anders.

---

## v2.1.9

**De handleiding heeft het beeld van het live-scherm.** De pagina *'Live — wat er nu loopt'* stond er
sinds v2.1.0 al in, maar nog zonder schermafbeelding. Nu staat er een met drie lopende wedstrijden:
eentje in het derde kwart, eentje in de rust en eentje met een ploeglabel.

Het beeld van **'Jouw ploegen'** is ook vernieuwd — dat was van vóór de footer rechtgezet werd.

De **clubronde** hoefde niet: dat scherm is sinds de vorige opname niet gewijzigd. Het keuzelijstje
voor de ploeg staat op het voorstelscherm dat daarachter zit, en dat heeft geen eigen beeld in de
handleiding.

Drieëntwintig beelden nu. Kruiselings nagekeken: elke pagina die een beeld aanduidt heeft er een, en
er staat geen enkel beeld in dat nergens gebruikt wordt.

---

## v2.1.8

**De tegel met de naam van je kind staat er nu meteen — en dát was ook de laatste flits.** Tim: *"de
naam van de gekoppelde speler komt later"* en *"ik zie toch nog die flits"*. Twee meldingen, één
oorzaak.

De koppeling tussen jou en je kind komt uit de cloud. Zodra ze binnen was, tekende de app het hele
startscherm opnieuw — er komt immers een tegel bij met zijn naam. Die hertekening is wat je zag
flitsen, en de naam die "later kwam" was dezelfde gebeurtenis.

De app onthoudt die koppeling nu op je toestel, net zoals ze de clubnaam en het clublogo al
onthoudt. Bij het openen van je ploeg staat de tegel er dus meteen, en als de cloud hetzelfde
antwoordt verandert er niets — dus wordt er ook niets opnieuw getekend. Verandert er wél iets, dan
zie je dat gewoon.

Dat geheugen is enkel voor de weergave: wát je mag zien, beslist de databank bij elke lees. Een
verouderde vermelding geeft dus nooit toegang.

---

## v2.1.7

**Het startscherm valt niet meer even leeg bij het openen van een ploeg.** Tim stuurde een foto van
de flits: alleen de kopbalk en de voettekst, en daartussen niets.

Dat was het echte beeld. Een ploeg openen tekent het scherm twee keer, want de **clubnaam in de
kopbalk** komt een tel later uit de cloud. Die tweede tekening is dus terecht — maar ze zette het vak
eronder leeg neer, en pas daarna werden de tegels en de wedstrijden er weer in gezet.

Nu gaat wat er al stond mee naar de nieuwe tekening. Er verdwijnt niets meer, en de lijst wordt
daarna gewoon bijgewerkt.

---

## v2.1.6

**En nu de flits zelf.** Tim: *"nog steeds flits"* — en toen de aanwijzing die alles besliste:
*"enkel bij openen ploeg; terugkeren van wedstrijd naar ploeg doet het niet."*

Dat verschil wees de weg. Terugkeren naar je ploeg vult het startscherm één keer. Een ploeg **openen**
start ook de verbinding met de cloud opnieuw, en zodra die zijn eerste gegevens stuurt wordt het
startscherm een tweede keer gevuld. Dezelfde tegels, dezelfde wedstrijden — maar het vak werd wel
helemaal opnieuw opgebouwd, en dat is wat je zag.

Het startscherm bouwt zich nu alleen opnieuw op als er echt iets veranderd is. Komt er bij het openen
nieuws binnen — een wedstrijd die iemand anders toevoegde — dan zie je dat gewoon verschijnen, zoals
het hoort.

---

## v2.1.5

**Het scherm bouwt zichzelf niet meer twee keer op bij het openen van een ploeg.** Tim: *"het hele
scherm bouwt twee keer op"* — dat was de flits die na v2.1.4 nog overbleef.

Een ploeg openen tekent twee keer: één keer meteen, en nog eens zodra de ploeginfo uit de cloud
binnen is of de luisteraars hun eerste gegevens sturen. Die tweede keer levert meestal exact
hetzelfde scherm op, omdat alles al op je toestel stond — maar de app bouwde het wel helemaal
opnieuw op, en dat zie je.

Levert het tekenen hetzelfde op, dan blijft de pagina nu gewoon staan. De schermen halen hun
gegevens nog altijd op, dus er wordt niets gemist; enkel het opnieuw opbouwen valt weg. Dat houdt
meteen je scrollpositie vast en wat je in een veld aan het typen was.

---

## v2.1.4

**Geen 'Laden…' meer dat even opflitst bij het openen van een ploeg.** Tim: *"ik zie nog kortstondig
een laden flits bij het openen of terugkeren naar een ploeg. Maar is zeer kort en daarom ambetant
omdat het flitst."*

Het startscherm zette dat vakje meteen neer en verving het zodra de wedstrijden geladen waren. Die
staan op je toestel, dus dat gebeurde doorgaans binnen een paar honderdsten — net lang genoeg om te
zien verschijnen en weer verdwijnen.

De melding komt er nu pas als er na een vijfde van een seconde nog niets staat. Duurt het wél even —
een trage start, veel wedstrijden — dan zie je ze gewoon, zoals voordien.

---

## v2.1.3

**De navigatie-ingreep van vandaag is teruggedraaid.** Tim: *"je hebt iets gebroken. Op een ploeg
klikken opent hem niet meer of niet meteen. En als het openen lukt dan flitst de pagina twee keer
alsof hij laadt. En terugvegen sluit de app."*

Dat klopte, en het was één en dezelfde oorzaak. De wachter van v2.1.0 liet elke stap onthouden welk
scherm eronder lag, zodat een terugpijl echt terug kon gaan. Maar dat merkje is niet betrouwbaar: het
keuzescherm **vervangt** de stap waar je staat, en erft dan het merkje van wat er stond. Zo kon er
*'startscherm'* onder het keuzescherm komen te staan terwijl dat niet zo was. Tikte je dan op een
ploeg, dan las de app dat als "terug": ze draaide een stap af in plaats van er een bij te zetten —
vandaar dat de ploeg niet of pas later opende, dat het scherm twee keer tekende, en dat je
geschiedenis leegliep zodat vegen de app sloot.

Drie rondes bijschaven hielpen niet, dus gaat het er in zijn geheel uit. **Het oude ongemak is
daarmee terug**: een terugpijl zet een stap bij in plaats van er een af te draaien, dus na zo'n pijl
brengt je eerste veeg je terug naar waar je net vandaan kwam. Dat wordt opnieuw aangepakt, maar dan
bij de terugpijlen zelf.

**Twee dingen blijven wél staan**, want die stonden er los van:

- Een **ploeg van je club** openen zet nog maar één stap: er werd twee keer naar het startscherm
  genavigeerd, en die tweede is nu een gewone hertekening.
- De **clubronde** komt nog altijd terug als je ernaar terugveegt.

---

## v2.1.2

**Een ploeg van je club openen kostte twee keer terugvegen.** Tim: *"ik moet nu opnieuw twee keer
terugvegen nadat een ploeg open"* — *"ook als ik gewoon een ploeg open die niet bij mijn ploegen
staat."*

Het openen van zo'n ploeg ging twee keer naar het startscherm: één keer bij het wisselen van ploeg,
en daarna nog eens om de beheerknoppen te tonen. Dat zette twee stappen in de geschiedenis van je
telefoon. Die dubbel zat er al veel langer; ze viel pas op toen de wachter van v2.1.0 zulke dubbels
niet langer stil opslokte.

Nu wordt het scherm enkel hertekend in plaats van er opnieuw heen te gaan. Eén stap, één veeg.

---

## v2.1.1

**De clubronde bleef staan als je er na een veeg opnieuw een ploeg uit opende.** Tim: *"als ik
terugkeer opent de clubronde, maar als ik dan opnieuw op openen klik dan blijft die pop-up staan."*

Mijn fout van v2.1.0. Komt de ronde via een veeg terug, dan sta je al op het startscherm van die
ploeg. Tik je dan *'Openen'*, dan gaat de app naar het startscherm — waar ze al staat — en de nieuwe
wachter las dat als "terug". Ze draaide een stap af, en dat was net de stap die de ronde weer opent.

Er ontbrak één regel: **naar het scherm gaan waar je al staat is nooit een terugkeer.**

---

## v2.1.0

**Terugvegen werkt weer in één keer.** Tim: *"als ik in een ploeg sta en ik wil terug moet ik twee
keer teruggaan"* — *"het is het vegen"*.

Elk terugpijltje in de app ging niet écht terug maar navigeerde vooruit naar het vorige scherm.
Daardoor stond dat scherm twee keer in de geschiedenis van je telefoon, en bracht je eerste veeg je
terug naar waar je net vandaan kwam. Elke stap onthoudt nu welk scherm eronder ligt; is dat precies
waar de pijl heen wil, dan draait de app die stap af in plaats van er een bij te zetten.

Heb je meerdere kernen in je ploeg, dan zit er een lijstje tussen. Het pijltje op het ploegscherm
bracht je daaroverheen naar het startscherm — en dus twee stappen vooruit. Nu volgt het netjes de weg
terug: eerst het lijstje, dan het startscherm.

**En de clubronde komt terug als je ernaar terugveegt.** Tim: *"als ik een clubronde doe en dan
doorga naar een wedstrijd via daar, en dan veeg voor eruit, kom ik bij die ploeg terecht — terwijl je
zou denken dat je terug bij de clubronde terechtkomt."* Die ronde is een venster, en een venster
stond niet in de geschiedenis van je telefoon. Nu zet ze bij het springen naar een ploeg een eigen
stap, dus een veeg brengt haar weer in beeld — met alles wat ze al ophaalde, zodat de bond niet
opnieuw bevraagd wordt. Alleen **'Sluiten'** maakt er echt een eind aan.

**De knop 'Afronden' heet nu 'Uitslag ingeven'** en opent meteen het uitslagvenster. Tim: *"de knop
afronden bij een wedstrijd, die zou 'uitslag ingeven' moeten worden"* en *"wedstrijdinfo ophalen bij
de bond zou apart moeten komen ergens"*. Dat laatste stond al apart — in het **Bewerken**-menu, zowel
bij een geplande wedstrijd als bij een verslag. Het tussenvenster was dus een dubbel, en dat valt nu
weg: een tik minder, en een keuze minder die alleen de bovenbouw nodig heeft.

**De handleiding heeft een pagina bij: 'Live — wat er nu loopt'.** Dat scherm bestaat sinds begin
oktober en stond er nog niet in. En bij de clubronde staat nu ook het keuzelijstje waarmee je een
wedstrijd bij de juiste ploeg zet, plus hoe je met **'Geen enkele toevoegen'** vastlegt dat je er van
een ploeg geen wil.

---

## v2.0.4

**Staan er meerdere trainers of afgevaardigden bij een wedstrijd, dan vraagt de app voor wie de kaart
is.** Tim: *"kan je dan niet de trainer selecteren als er meer dan 1 geselecteerd is?"* Je krijgt een
knop per naam, plus **'Zonder naam vastleggen'** voor wie het niet zag — dan blijft het bij *Trainer*
of *Afgevaardigde*, zoals voordien.

Allebei de kaartjes stellen hun eigen vraag, met hun eigen namen.

**En die rol heet nu overal 'Afgevaardigde'.** Tim: *"maak de naam overal Afgevaardigde."* Op het
ploegscherm, in de wizard, bij een tornooi, in het verslag, in de PDF, in het exportbestand en in de
handleiding stond *'Ploegverantwoordelijke'* of *'Ploegverantw.'*; de kaart voor de staf zei
*'afgevaardigde'*. Dat is nu één woord — het woord dat aan de lijn gebruikt wordt, en het past beter
op een smal scherm. Aan de gegevens verandert er niets.

Met één naam, of met geen enkele, verandert er niets: dat blijft één tik.

Die keuze wordt wél op de kaart bewaard — het is een vaststelling van wie erbij stond, en dat kan de
app nergens uit afleiden. Bij één trainer blijft de naam uit de wedstrijdinfo komen, zodat een
correctie daar vanzelf doorwerkt.

---

## v2.0.3

**De naam van gisteren kwam er bij een tornooiwedstrijd niet door.** Tim zag bij zijn wedstrijd netjes
een trainer staan, maar de kaart bleef *'gele kaart trainer'*. Oorzaak: bij een tornooiwedstrijd
staan trainer en ploegverantwoordelijke op het **tornooi**, niet op de wedstrijd — het verslag leest
ze via een hulpfunctie die dat afhandelt, en de kaart las het veld van de wedstrijd rechtstreeks. Dat
is nu dezelfde weg, dus wat er bij Wedstrijdinfo staat, staat ook bij de kaart.

**Staan er twee trainers bij één wedstrijd, dan blijft het bij de rol.** De app weet niet wie van de
twee de kaart kreeg, en beide namen afdrukken zou een bewering zijn die nergens op steunt.

**En in de lijst met gebeurtenissen stond het nog in de oude vorm:** *'Gele kaart trainer · Kenny
Dehaes'*, terwijl het onder het velddiagram en bij de statistieken *'Kenny Dehaes (trainer)'* werd.
Nu overal hetzelfde, en net als bij een speler zonder streepje ertussen: **Gele kaart Kenny Dehaes
(trainer)**.

---

## v2.0.2

**Een kaart voor de staf draagt nu de naam uit de wedstrijdinfo.** Tim: *"kan je de kaart van de
trainer niet op naam van de op dat moment aangeduide trainer zetten? Gewoon als label, niet als
'id'."* In het verslag, onder het velddiagram en bij de statistieken staat er voortaan
**Jan Peeters (trainer)** in plaats van enkel *Trainer*.

Die naam wordt bij het tónen uit de wedstrijd gelezen, niet bij het loggen vastgezet. Tim: *"als een
trainer achteraf bijgewerkt wordt (omdat het oorspronkelijk fout stond) dan moet het wel automatisch
bijgewerkt worden."* Verbeter je de naam bij **Wedstrijdinfo**, dan volgt elke kaart van die
wedstrijd vanzelf. Elke wedstrijd houdt daarbij haar eigen namen, en in de seizoenslijst krijgt elke
naam zijn eigen regel.

Staat er geen trainer ingevuld, dan blijft er gewoon *Trainer* of *Afgevaardigde* staan — net als bij
elke kaart van vóór deze versie. Er verandert niets aan de gegevens: zo'n kaart komt nog altijd bij
niemand op naam en telt nergens mee bij een speler.

**En: wie een wedstrijd mag zien, telt niet meer als een bewerking.** Een wedstrijd verbergen voor je
kijkers, of één kijker er stil buiten zetten, is huishouding — dat hoort de regel *'Laatst bewerkt'*
niet te verzetten. Zelfde keuze als bij het slotje in v1.99.14.

---

## v2.0.1

**Een kaart voor de trainer of de afgevaardigde stond nog op twee plaatsen niet.** Allebei gemeld
door Tim, allebei dezelfde oorzaak: die kaarten (v1.99.5) hangen aan geen enkele speler, en de twee
lijsten hieronder keken alleen naar spelers.

**Onder het velddiagram** — op het scherm én in de PDF — staat per blok wat er gebeurde: wissels,
positiewissels en kaarten. Een kaart voor de staf viel daar buiten. Ze staat er nu tussen, op haar
minuut, als *Trainer* of *Afgevaardigde*.

**Bij de statistieken** verscheen het lijstje *Kaarten* alleen wanneer er een speler met een kaart
was. Kreeg enkel de trainer er een, dan bleef het hele lijstje weg. Het verschijnt nu ook dan, met de
staf onderaan en het merkje *'komt bij niemand op naam'* — want zo'n kaart telt nergens mee bij een
speler.

---

## v2.0.0

**Bewust geen "wat is er nieuw"-venster** (Tim, 04-10-2026: *"ja push als 2.0.0 maar ik wil géén
tekst"*). De app slaat het venster stil over zolang er geen tekst voor major 2 bestaat — er is geen
`RELEASE_NOTES['2']`, en dat hoort zo te blijven tot Tim er zelf om vraagt.

Twee dingen aan de **clubronde**, allebei uit de praktijk.

**"Geen enkele" kan je nu ook bevestigen.** Tim: *"er is er maar één en ik vink hem uit, dan komt hij
telkens terug, want ik kan niet bevestigen dat ik geen enkele wil inladen."* De knop stond
uitgeschakeld zodra er niets aanstond. Omdat het onthouden pas bij het bevestigen gebeurt, werd die
keuze nooit vastgelegd en stond diezelfde wedstrijd er de volgende ronde weer. De knop heet nu
**'Geen enkele toevoegen'** en legt precies dat vast.

**Je kan per wedstrijd kiezen bij welke ploeg ze hoort.** Soms deelt de bond een wedstrijd bij de
verkeerde ploeg in. Naast elke voorgestelde wedstrijd staat nu een keuzelijstje met alle ploegen van
je club; standaard staat die van de bond er al in.

Twee dingen die daarbij meegenomen zijn. Een verplaatste wedstrijd wordt nagekeken tegen de ploeg
waar ze **naartoe** gaat, zodat ze daar niet dubbel landt. En ze wordt bij de oorspronkelijke ploeg
als afgehandeld onthouden — anders zou de bond ze elke ronde opnieuw op dezelfde verkeerde plek
voorstellen.

---

## v1.99.14

**Een slotje om- of afzetten telt niet meer als een bewerking.** Tim: *"als er enkel een slotje wordt
opgezet, dan is dat niet nodig om dat te melden als laatst bijgewerkt."*

De regel **'Laatst bewerkt'** onder Wedstrijdinfo blijft nu staan op wie er écht iets aan de
wedstrijd veranderde. Vergrendelen is huishouding, geen wijziging aan het verslag.

Dat heeft nog een tweede, nuttig gevolg. Datzelfde tijdstempel bepaalt bij het samenvoegen welke
kopie wint. Een slotje krijgt daardoor geen voorrang meer op écht werk van een ander toestel. Het
enige wat je daarbij kan verliezen is het slotje zelf, en dat zet je met één tik terug.

---

## v1.99.13

**Het offline-vangnet laat een voorbereiding niet langer winnen van een gespeelde wedstrijd.** Dit is
de werkelijke oorzaak van de twee verloren verslagen, en meteen ook de reparatie van een lus die
v1.99.11 veroorzaakte.

De app heeft een vangnet voor werk zonder verbinding: is jouw kopie recenter bewerkt dan die in de
cloud, dan wint de jouwe en wordt ze opnieuw doorgeduwd. Dat vangnet stond vóór alle wachters. Een
toestel dat de wedstrijd nog in de voorbereiding had staan en toevallig een recenter tijdstip droeg,
won daardoor van een wedstrijd die elders volledig gevolgd was — en geen enkele wachter kwam eraan te
pas.

Nu slaat het vangnet over zodra de eigen kopie géén blokken heeft en wat binnenkomt er wél heeft. Het
beschermt werk dat zonder verbinding gebeurde, en een kopie zonder blokken draagt geen gespeelde
wedstrijd. Heb je de wedstrijd zelf zonder verbinding uitgespeeld, dan heb je blokken en werkt het
vangnet precies zoals voorheen.

Daarmee verdwijnt ook een lus die sinds v1.99.11 kon ontstaan: de wachter weigerde zo'n kopie weg te
schrijven en haalde de cloudversie op, waarna het vangnet de eigen kopie opnieuw tot winnaar
verklaarde. Gemeten: negen lezingen van de databank na elkaar zonder einde. Een toestel in die
toestand haalt nu gewoon het volledige verslag binnen.

---

## v1.99.12

**Mislukt de veiligheidskopie, dan wordt er niets meer gewist.** Verwijderen van een wedstrijd zette
eerst een kopie in de prullenmand, maar lukte dat niet — geen verbinding, een geweigerde
schrijfpoging — dan werd die fout stil weggeslikt en verdween de wedstrijd tóch. Precies op het
moment dat het vangnet het meest nodig was, was het er niet.

Nu geldt dezelfde volgorde als bij *'Opnieuw beginnen'*: eerst bewaren, pas daarna wissen. Komt de
kopie er niet door, dan blijft de wedstrijd gewoon staan en zegt de app waarom. Hetzelfde geldt voor
een tornooi zonder wedstrijden; een tornooi mét wedstrijden deed het al zo.

Er zat nog een tweede knoop in. Het ophalen van de notities en het wegschrijven van de kopie deelden
één opvang, dus een onleesbare notitie sloeg de héle kopie over — terwijl de wedstrijd zelf prima te
bewaren was. Die twee staan nu los van elkaar: lukt de notitie niet, dan gaat de kopie door zonder.

Een zuiver lokale wedstrijd verandert niet: daar is geen prullenmand en wordt er niets geprobeerd.

---

## v1.99.11

**Eén gewiste gebeurtenis zette de wachter niet meer permanent uit.** Uit de back-up van vanmiddag
bleek dat de beschadigde wedstrijd er alsnog door zou glippen.

De wachter liet elke wedstrijd mét een gewiste gebeurtenis ongemoeid door. Dat merkje is bedoeld om
een bewuste terugname te herkennen, maar het blijft voor altijd op de wedstrijd staan: wie tijdens de
match één verkeerd gelogd doelpunt wiste, zette de beveiliging daarmee voorgoed uit voor die
wedstrijd. Precies dat had de wedstrijd van zondag.

De app beslist nu pas als ze weet wat er in de cloud staat. Verklaren de merkjes waarom dit toestel
geen blokken meer heeft, dan was het een echte terugname en mag ze schrijven. Dekken ze één
gebeurtenis van de achtenveertig, dan is het een achterstand en gaat het niet door. Die blik in de
cloud gebeurde op dat punt toch al, dus het kost niets extra.

Eén gevolg om te kennen: nam je een wedstrijd terug terwijl een ander toestel er intussen nog iets bij
logde, dan komt het verslag terug in plaats van leeg te gaan. Tik dan opnieuw op *'Opnieuw beginnen'*
— de tweede keer lukt het wel.

---

## v1.99.10

**De wachter van gisteren kijkt nu naar de blokken, niet naar de leegte.** Nog diezelfde dag liep een
tweede wedstrijd schade op — U8P Zwart tegen KVK Avelgem — en die kwam er net langs.

De wachter van v1.99.9 greep alleen in bij een wedstrijd die helemaal niets had: geen blokken én geen
gebeurtenissen. De beschadigde Zwart-wedstrijd droeg wél haar 48 gebeurtenissen maar géén blokken,
want de oudere wachter aan de ontvangstkant redt de gebeurtenissen en de blokken niet. In die vorm
mocht ze dus nog altijd wegschrijven, en dan maakte ze een herstelde wedstrijd meteen opnieuw stuk.

Nul blokken is het signaal, niet de leegte: een gespeelde wedstrijd heeft altijd blokken. Staat er in
de cloud een wedstrijd mét blokken, dan loopt dit toestel per definitie achter en wordt er niets
overschreven — het volledige verslag komt in de plaats daarvan terug.

Een bewuste terugname met *'Opnieuw beginnen'* of *'Toch nog niet gestart'* blijft ongemoeid: die
draagt merkjes van wat ze weghaalde. Een snel ingegeven uitslag betaalt de extra vraag wel, en dat is
precies de bedoeling — ook die hoort een volledig gevolgde wedstrijd niet te wissen. Geen antwoord van
de databank houdt nog altijd niets tegen.

---

## v1.99.9

**Een toestel dat niets te melden heeft, kan geen verslag meer overschrijven.** Na het verlies van het
verslag van een U8P-wedstrijd van 30 september.

Sinds 15 september bestond er al een wachter: krijgt jouw toestel een lege versie van een wedstrijd
binnen terwijl het zelf nog alles heeft, dan weigert het die en duwt het zijn eigen versie terug. Maar
die wachter zat alleen op het **ontvangen**. Een toestel dat zélf niets had — bijvoorbeeld omdat de
wedstrijd daar nog in de voorbereiding stond en iemand anders ze op een ander toestel volgde — mocht
zijn lege versie gewoon wegschrijven. Dan was het verslag in de cloud weg, en kwam de leegte bij
iedereen terecht.

Nu kijkt de app ook aan de verzendkant. Gaat het om een wedstrijd **zonder blokken, zonder
gebeurtenissen en zonder bewust gewiste gebeurtenissen** — de vorm die niets te vertellen heeft — dan
vraagt ze eerst één keer na wat er in de cloud staat. Staat daar een gespeelde wedstrijd, dan wordt er
niets overschreven: het volledige verslag wordt juist teruggehaald naar dit toestel, met een melding
erbij.

Die extra vraag kost enkel iets bij een lege wedstrijd. Een wedstrijd die je aan het volgen bent heeft
altijd blokken en komt er nooit langs — gemeten. Een wedstrijd die je bewust terugnam met *'Opnieuw
beginnen'* of *'Toch nog niet gestart'* ook niet: die draagt merkjes van wat ze weghaalde, en dat is
precies het verschil met een achterstand.

Geen antwoord van de databank — offline, trage verbinding — houdt nooit een bewaring tegen. Dit is een
vangnet, geen slot.

---

## v1.99.8

**Bij een wedstrijd staat nu wie er het laatst aan kwam, en wanneer.** Tim: *"ik wil als
ploegbeheerder zien bij een match wie hem laatst bewerkt heeft en op welk tijdstip."*

Onder **Wedstrijdinfo** in het verslag staat voortaan een regel **'Laatst bewerkt'** — bijvoorbeeld
*Jan Vermeulen · vandaag om 14:37*. Alleen ploegbeheerders zien ze, en ze staat niet op de PDF: dit is
huishouding tussen beheerders onderling, geen feit over de wedstrijd.

Het tijdstip hield de app al bij, maar de naam niet: ze bewaarde enkel een gebruikerscode, en die is
voor een mens niets. Wie zo'n code naar een naam wil omzetten, moet de ledenlijst van de ploeg kunnen
lezen — en dat mag niet iedereen. Daarom wordt nu de naam zelf meebewaard, net als bij *'Bijgehouden
door'*. Het is meteen de naam van toen: wie zich later hernoemt, herschrijft daarmee geen oude
wedstrijd.

Bij wedstrijden van vóór deze versie is die naam er niet. Dan staat er enkel het tijdstip — nog altijd
het antwoord op de helft van de vraag.

---

## v1.99.7

**Het speeldagoverzicht is een zuiver live-scherm geworden.** Tim: *"alle wedstrijden van de huidige
speeldag staan erop, gaat nooit gebruikt worden. Kunnen we er geen live scherm van maken, enkel de
wedstrijden die op een bepaald moment live zijn."*

Hij heeft gelijk: je opende dat scherm om te zien wat er loopt, en het begon met een dagoverzicht. Dat
is weg. Het scherm heet nu **Live**, toont alleen wedstrijden die op dit moment gespeeld worden, en
zegt onder de titel hoeveel het er zijn.

Daarmee staat ook vast waaróm dat scherm bestaat: in het kader op 'Jouw ploegen' passen er twee, en
lopen er meer, dan is er een plek nodig waar ze allemaal staan. De regel eronder zegt dat nu ook —
**'Nog 3 andere lopen'** — en ze verschijnt enkel wanneer er echt meer dan twee lopen. Bij twee of
minder zie je ze al in het kader, en dan is er niets om door te klikken.

**Loopt er niets, dan staat er niets.** Ook voor wie een club beheert: de grijze regel op een rustige
dag is weg, want er is geen dagoverzicht meer om naartoe te gaan.

Het bereik blijft wat het was: de ploegen van de clubs die je beheert, of anders de ploegen die je
volgt. Een wedstrijd die gisteravond begon en nog altijd loopt, staat er gewoon tussen.

---

## v1.99.6

**En er is een kaartje 'Afgev.' bijgekomen.** Tim: *"kan er dan geen kaartje afgevaardigde bij ook."*
Achteraan in het raster staan nu twee staf-kaartjes naast elkaar.

Wat daarbij bewust níét gebeurd is: van de afgevaardigde een apart soort gebeurtenis maken. De
trainerkaart stond op dat moment al live, en dan zouden de kaarten die al vastlagen van soort moeten
veranderen — dat doet deze app nooit. Een kaart draagt nu het woord *trainer* of *afgevaardigde*; een
kaart van vóór deze versie draagt niets, en die kon toen enkel van de trainer zijn, dus zo wordt ze
ook gelezen.

**De trainer staat nu als kaartje tussen de spelers.** Tim: *"die kaart voor de trainer staat nu als
een bevestigingsknop, in plaats van als extra naamkaartje."* Klopt — en dat suggereerde een ander soort
handeling dan het is. Het is gewoon één van de keuzes, dus het hoort op één tik te staan zoals de
spelers. Het kaartje staat achteraan in het raster, met een stippellijn en het merkje **staf**, zodat
je het niet voor een speler aanziet.

---

## v1.99.5

**Een gele of rode kaart kan nu ook naar de trainer.** Tim: *"je moet een gele, rode kaart ook aan een
bankspeler of de coach kunnen geven."*

De **bankspelers** konden al — die staan in het raster met het merkje 'bank', een keuze van 24 augustus
('een bankspeler kan geel krijgen voor protest'). De **trainer** niet: de app kent in een wedstrijd
alleen spelers. Onder het spelersraster staat nu de knop **'voor de trainer'**.

Zo'n kaart komt in het verloop, in het verslag, in het deelbericht en in de PDF, en telt mee bij de
kaarten van de wedstrijd. Maar ze komt **bij niemand op naam**: niet bij de kaarten van een speler,
niet in de seizoenscijfers, en niet als kaartje bij de opstelling van dat blok. Er volgt ook geen
automatische rode bij een tweede gele — dat is een regel per speler, en hier is er geen speler.

---

## v1.99.4

**Bij een gespeelde wedstrijd staat nu 'Thuis' of 'Uit' in plaats van 'Gespeeld'.** Tim: *"er staat
altijd gespeeld bij de matchen die gespeeld zijn, dat is logisch want er is een score zichtbaar — zet
daar opnieuw uit of thuis."* De stand ernaast zei het al, dus het woord voegde niets toe. Staat er
geen plaats bij de wedstrijd, dan blijft er 'Gespeeld' staan.

---

## v1.99.3

**Een lopende wedstrijd toonde – • – in plaats van de stand.** Tim: *"dit is een lopende wedstrijd
maar de score toont niet, wat is het probleem."*

Die wedstrijd droeg nog de vlag **'gespeeld zonder uitslag'**. Ze was ooit zo afgesloten en nadien
opnieuw gestart — via *Heropenen*, via *'Toch nog niet gestart'*, of door ze alsnog te starten vanuit
het wedstrijdscherm. Geen van die wegen haalde de vlag weg, en de score keek enkel naar de vlag en
niet naar de toestand van de wedstrijd.

'Zonder uitslag' is een uitspraak over een **afgelopen** wedstrijd: zolang er gespeeld wordt, is er
geen uitslag om te ontbreken. De app leest de vlag daarom alleen nog bij een afgesloten wedstrijd.
Daarmee tonen wedstrijden die de vlag nu al dragen meteen weer hun stand, zonder dat er iets aan de
gegevens moet veranderen.

Bovendien wist de app de vlag nu zelf op elk moment waarop er weer gespeeld wordt, én bij het
afsluiten van een wedstrijd die je live volgde — anders sprong de uitslag op het einde alsnog terug
naar – • –. De knop **'Afsluiten zonder uitslag'** loopt langs een andere weg en blijft gewoon doen
wat ze belooft.

---

## v1.99.2

**De clubbalk heeft nu hetzelfde vlak als het live-kader erboven.** Tim: *"achtergrond van de
clubnaamkaart zou idem moeten zijn aan achtergrond live kaart."* Ze stond op de paginakleur en viel
daardoor weg tegen de achtergrond; nu is het dezelfde kaartkleur, in allebei de thema's.

**Op het speeldagscherm staan de kaartjes twee per rij.** Tim: *"zet ze enkel in het speeldagscherm op
halve breedte."* Ze stonden op volle breedte; nu passen er twee naast elkaar, een maat ruimer dan de
kaartjes in het kadertje op 'Jouw ploegen' en elk op een eigen vlak. Op de ploegenlijst zelf blijft
alles op volle breedte — daar is een rij de knop waarmee je de app binnengaat, en die hoort niet
halfbreed te zijn.

**Wat loopt staat bovenaan, en een voorbije dag zakt naar onder.** Tim: *"live wedstrijden moeten
altijd bovenaan staan hé, want niet alle wedstrijden gaan bijgehouden worden"* en *"nu is het
zaterdag, vrijdag blijft bovenaan staan… moet onderaan komen."*

Het weekendoverzicht stond strikt op datum, dus op zaterdagochtend begon het scherm met vrijdag — en
een wedstrijd die nog liep, kon onder die vorige dag verdwijnen. Precies wat dit scherm moet
voorkomen.

Nu staat er bovenaan **Nu bezig**, met alles wat op dit moment gespeeld wordt, uit welke dag ook.
Daaronder de dagen: vandaag eerst, dan wat nog komt, en onderaan wat voorbij is — de recentste
voorbije dag bovenaan.

---

## v1.99.1

**De lichtgroene tint is verhuisd naar je ploegen.** Tim: *"ik vond die lichte kleur bij die clubs wel
iets hebben, kunnen we dat niet bij de ploeg gebruiken."*

Ze stond op de clubbalk, en accentueerde daarmee de kop in plaats van de rij die je moet aantikken.
Nu krijgen de ploegen die kleur en worden de clubbalken rustig. Samen met het pijltje van v1.98.1 is
de ploegrij nu op elke manier de opvallendste: hoger, gekleurd en met een pijltje.

Ook in **donkere modus** is het die lichte tint — dezelfde die je op de clubbalk zag. Dan keert alles
op die rij mee om: de ploegnaam, de rol, het pijltje en het sleepgreepje worden donker, want in
bijna-wit op lichtgroen lees je niets.

---

## v1.99.0

**Vrijdag hoort bij het weekend.** Tim: *"vrijdag, zaterdag, zondag horen eigenlijk ook samen, als
weekend."* Bij de jeugd wordt er op vrijdagavond gespeeld, dus daar begint het weekend. Sta je op een
van die drie dagen, dan zie je ze alle drie: op zondag nog wat er vrijdag gespeeld is, op vrijdag al
wat er zaterdag aankomt. Doordeweeks blijft het die ene dag.

**En het scherm zegt nu zelf welke periode het dekt.** Tim: *"op het eerste scherm staat 'vandaag', op
de pagina zelf staat speeldag… wat is het nu?"* Twee woorden voor hetzelfde ding lazen als twee
beloftes. Het scherm heet voortaan net als de regel die ernaartoe leidt: **Vandaag**, of **Dit
weekend**, met de datum eronder — *vrijdag 2 tot zondag 4 oktober*.

**Het clublogo stond maar bij één van twee clubs.** Tim: *"waarom staat bij mijn 2 clubs er maar bij 1
ervan het logo in dat kaartje?"* Het logo wordt bij élke ploeg apart bewaard, zodat ook een kijker het
ziet zonder de club te mogen lezen — maar dat werkt enkel voor een club waarvan je zelf een ploeg
volgt. Bij de andere was er niets te vinden. Die balk haalt het nu rechtstreeks bij de club, één keer
en daarna uit het geheugen.

---

## v1.98.1

**Je ploeg nodigt nu uit om aangetikt te worden.** Tim: *"die drie velden zijn even groot, ik word
niet uitgenodigd om op die U11IP te klikken."*

De oorzaak zat niet in de grootte maar in het pijltje: de **clubbalken** hadden er een en de **ploeg**
niet. Je oog leert daaruit dat de clubs aanklikbaar zijn en de ploeg niet — terwijl de ploeg net is
waarvoor je op dit scherm komt. Daar kwam bij dat 'Ploegbeheerder' in hetzelfde groen en op dezelfde
regel stond als de ploegnaam, zodat die twee binnen één rij om aandacht vochten.

Het gewicht is omgedraaid. De ploegrij heeft nu het pijltje, de naam staat alleen op zijn regel en de
rol staat er klein onder. De clubbalken zijn smaller geworden en verloren hun pijltje — *'Club
beheren'* zegt al waar je terechtkomt. Gemeten: de ploegrij is 68 pixels hoog, een clubbalk 48.

**In donkere modus waren die clubbalken bovendien het felste vlak van de pagina**: lichtgroen op een
donker scherm, terwijl de ploegrij daar donker is. Ze hebben nu een eigen donkere tint, met lichtere
tekst erop zodat de clubnaam leesbaar blijft.

---

## v1.98.0

**Wat tussen twee blokken gebeurt heet voortaan de rust.** Tim: *"in het Vlaams wordt 'rust' gebruikt
voor een pauze tussen twee helften of kwarten."*

De app gebruikte het woord *pauze* voor twee verschillende dingen, en maar één ervan is rust:

- **de rust** — het moment tussen twee blokken. Dat is nu overal *rust*: het blokje op het live
  scherm, *'Rust · klaar voor kwart 2'*, *'Wat kan je doen in de rust?'*, *'Nu is het rust'*,
  *'Het gebeurde in de rust vóór kwart 3'*, en in het verslag, het verloop en de PDF de
  **rustwissel** en de **rust-positiewissel**. In de tijdlijn staat bij zo'n gebeurtenis het woord
  *rust* waar anders de minuut staat.
- **de pauze** — de klok stilleggen tijdens een blok, bij een lange onderbreking. Die knop en het
  woord **PAUZE** onder de klok blijven wat ze waren. In het voetbal loopt de klok gewoon door, dus
  dat is de uitzondering — en het is geen rust.

Vijfendertig teksten, verspreid over het live scherm, de voorbereiding, het verslag, de PDF en de
handleiding. De namen in de code zijn bewust blijven staan: die verandering zou niemand zien, en elke
mechanische wijziging in tientallen regels is een kans op een fout. Bovenaan het live scherm staat nu
uitgelegd welk woord waar hoort.

---

## v1.97.0

**De app opent op 'Jouw ploegen' wanneer er een wedstrijd loopt.** Tim: *"als je maar één ploeg hebt,
start de app dan in het ploegscherm meteen? Zou eigenlijk op het keuzescherm moeten."*

Tot nu ging de app bij het opstarten rechtstreeks je ploeg binnen — met één ploeg die ene, met meer
ploegen de laatste waar je in zat. Dat blijft zo op een gewone dag: een afgevaardigde met één ploeg
hoort bij elke start geen lijst van één rij weg te tikken. Maar loopt er op dat moment een wedstrijd
bij een van je ploegen, dan kom je binnen op **'Jouw ploegen'** en staat ze daar meteen.

De app wacht daar hoogstens zeven tienden van een seconde op. Komt het antwoord later, dan sta je
gewoon in je ploeg en verspringt er niets meer — een scherm dat wisselt terwijl je het al leest, is
een storing en geen dienst.

**In de kaartjes staat het woord 'LIVE' niet meer.** Tim: *"soms drie keer live kort bij elkaar in
rood."* Boven het kadertje staat **Live** al als titel, dus bij de kaartjes volstaat het rode bolletje
met erachter het blok dat loopt — *kwart 3*, of **pauze** wanneer de klok tussen twee blokken stilstaat.
Op het scherm Live speeldag blijft het woord wél staan: daar staan ook wedstrijden die niet lopen.

**Het rode bolletje staat nu ook naast 'Live speeldag' in de kopbalk van dat scherm** — hetzelfde
teken als in het kadertje op 'Jouw ploegen', zodat die twee zichtbaar hetzelfde ding zijn. Een tint
lichter dan elders, want die kopbalk staat op een donkere foto.

**De regel 'Vandaag · 5 wedstrijden' is niet langer groen.** Tim: *"die staat zo in groen
gefluoresceerd."* Groen betekent in deze app een clubactie, en vlak onder dat kader staat de groene
clubbalk — twee groene vlakken onder elkaar die naar iets anders leiden. Nu dezelfde lichte
achtergrond als de kaartjes erboven, met het pijltje rechts: het is een doorgang, geen knop.

**'Afmelden' en 'Handleiding' staan niet meer onder je ploegenlijst.** Allebei stonden ze al achter
het tandwiel rechtsboven op datzelfde scherm — afmelden onder 'Mijn account', de handleiding onder
'Over de app'. Twee knoppen onderaan die naar hetzelfde leiden, maakten van 'Jouw ploegen' een menu
terwijl het over je ploegen gaat. De handleiding vermeldt nu uitdrukkelijk waar ze te vinden zijn.

---

## v1.96.1

**Het kadertje heet nu gewoon 'Live', en het scherm zegt welke dag je bekijkt.** Tim: *"het heet Live
speeldag maar er staat geen datum bij de matchen. Het gaat enkel over vandaag?"*

Ja: over vandaag, en in het weekend over zaterdag en zondag samen. Dat stond nergens — de dagkop
verscheen enkel wanneer er twee dagen onder elkaar stonden. Nu staat de datum altijd onder de titel
van het scherm: *vrijdag 2 oktober*, of in een weekend *zaterdag 3 en zondag 4 oktober*. Zonder
jaartal, want het gaat per definitie over deze dagen.

Het kader bovenaan 'Jouw ploegen' heet voortaan **Live**, met een rood bolletje. 'Live speeldag' is de
naam van het scherm erachter; in dat kadertje staat enkel wat er nu loopt.

---

## v1.96.0

**Live speeldag is er nu voor iedereen, en het kader blijft klein.** Tim: *"waarom ook voor een kijker
toch niet die aparte pagina. Dan tonen we er max 2 op het eerste scherm en kan iedereen doorklikken.
Een kijker ziet geplande wedstrijden uit zijn ploegen maar kan er niet op doorklikken, een beheerder
wel."*

Het scherm **Live speeldag** is niet langer voorbehouden aan wie een club beheert. Iedereen kan
doorklikken en ziet daar de hele dag van de ploegen die hij volgt: wat er loopt, wat er straks begint
en wat al gespeeld is. Beheer je een club, dan gaat het over álle ploegen van die club.

Het verschil tussen een beheerder en een kijker zit nu waar het hoort — niet in wát je ziet, maar in
wát je kan openen. Een wedstrijd die nog moet beginnen, kan een kijker wel zien staan maar niet
openen; een tik zegt waarom. Precies dezelfde regel als in de wedstrijdenlijst.

**In het kader staan er hoogstens twee.** Eén rij dus, ook als er zes wedstrijden tegelijk lopen — de
rest vind je achter de doorklik, en die zegt hoeveel het er in totaal zijn. Zonder dat plafond duwden
acht lopende wedstrijden je ploegenlijst een heel scherm naar onder.

**Op het scherm zelf zijn de kaartjes groter**: volle breedte, met de stand rechts ernaast. De kleine
kaartjes van een halve breedte waren er voor het kadertje; op een eigen scherm gooiden ze ruimte weg.

**En U8 staat weer vóór U10 — overal.** Tim: *"kan je dat ook doen in de ploegvolgorde van een club,
daar ziet hij ook 8 na 11."* Een lijst ploegen op naam las de cijfers als letters, en dan komt U10
vóór U8 omdat een 1 vóór een 8 staat. Dat is nu één regel die élke ploegenlijst gebruikt: de ploegen
van je club, de zusterploegen bij een gastspeler, de clubronde, het scherm met de bondsploegen,
'Cijfers per ploeg' en de live speeldag. Gemeten, oud tegen nieuw:

> U10 · U11 · U13 · U15 · U17 · U8 · U9 → **U8 · U9 · U10 · U11 · U13 · U15 · U17**

Twee dingen die bij het nameten bovenkwamen en meteen rechtgezet zijn. Een wedstrijd die je voor
kijkers verborgen hebt, dook hier alsnog op — deze lijsten komen rechtstreeks uit de databank en
passeren dus geen van de gewone filters. En een wedstrijd van **9:00 viel ná die van 10:00**: ook een
uur werd als tekst vergeleken in plaats van als kloktijd. Een wedstrijd zonder uur sluit nu achteraan
haar groep aan in plaats van vooraan.

---

## v1.95.1

**Op een dag zonder wedstrijden was Live speeldag onbereikbaar.** Tim: *"wat als er op een dag geen
wedstrijden zijn?"* Dan verdween het hele kader — en daarmee ook de groene regel die de enige ingang
naar dat scherm is. Op een woensdag kon je er dus niet bij, en wie de app vooral doordeweeks opent,
zou dat scherm nooit tegenkomen.

Voor wie een club beheert blijft die regel nu staan, grijs en met *'Vandaag · geen wedstrijden'*. Voor
een kijker verandert er niets: die heeft geen scherm achter die regel zitten, dus bij hem verdwijnt het
kader nog altijd volledig zodra er niets loopt.

**Het onderploegje staat er nu bij op het kaartje**, tussen haakjes achter de ploegnaam — zoals overal
elders in de app.

---

## v1.95.0

**Live speeldag: wat er bij je club nú gespeeld wordt, op één plek.** Tim: *"kan er ergens een scherm
komen dat alle lopende wedstrijden van alle ploegen waar je toegang toe hebt samen toont?"*

Bovenaan **'Jouw ploegen'** staat voortaan een klein kader met de wedstrijden die op dit moment bezig
zijn: de ploeg, de tegenstander, de stand en het blok waarin ze zitten. Tik er een aan en je zit erin —
de app wisselt onderweg zelf van ploeg. Loopt er niets, dan staat er niets.

**Dat kadertje krijgt iedereen**, voor de ploegen die hij volgt. Een ouder ziet dus dat de wedstrijd
van zijn kind bezig is zonder eerst door zijn ploegen te zoeken.

**Wie een club beheert, kan doorklikken** naar het scherm **Live speeldag**: de volledige dag van
álle ploegen van de club, ook die je zelf niet volgt. Per wedstrijd staat er of ze loopt, nog moet
beginnen, afgelast is of al gespeeld. In het weekend staan zaterdag en zondag samen op dat scherm,
zodat je op zondag nog ziet wat er zaterdag gespeeld is. Verder vooruit gaat het bewust niet: daarvoor
is er de kalender van een ploeg.

De stand werkt zichzelf bij zolang je op een van beide schermen staat — elke halve minuut wanneer er
iets loopt. Verlaat je het scherm, dan stopt dat vanzelf.

**Onder de motorkap: dit haalt niet je hele club op.** De app volgt altijd precies één ploeg tegelijk;
van je andere ploegen staat er een bevroren kopie op je toestel. Dit overzicht vraagt het dus aan de
databank — maar enkel de wedstrijden van die ene dag. Gemeten op een echte back-up: één ploeg is zo'n
90 KB en dat groeit het seizoen door, over 26 ploegen ruim 2 MB. Eén speeldag is nul tot een paar KB.
De stand komt rechtstreeks uit de wedstrijd zelf, zodat er nergens een tweede kopie van een score
rondslingert die fout kan staan.

> Dit scherm heeft één nieuwe regel in de databank nodig (zoeken op datum). Tot die gepubliceerd is,
> zegt het dat netjes in plaats van alsnog alles op te halen.

---

## v1.94.1

**De voettekst op het ploegkeuzescherm stond een heel scherm te laag.** Tim: *"die staat veel te ver
naar onder, zodat ik zelfs moet scrollen."*

Het regeltje *MatchDelegate · App created by Tim Buyse* hangt onder élk scherm. De meeste schermen zijn
precies zo hoog als hun inhoud, dus daar sluit het netjes aan. Het ploegkeuzescherm is anders gebouwd:
dat is één paginavak dat zichzelf altijd de volle schermhoogte geeft, zodat de achtergrond doorloopt.
De voettekst begon dus pas waar het scherm ophield. Nagemeten op een telefoon van 375 bij 812 met drie
ploegen: de inhoud was klaar op 417 pixels, daarna 400 pixels leeg grijs, en de voettekst stond exact
op de onderrand — net buiten beeld. Scrollen voor één tekstregel.

Dat paginavak houdt nu de hoogte van die regel vrij. Bij een korte lijst staat de voettekst onderaan
in beeld en valt er niets meer te scrollen; bij een volle lijst sluit ze gewoon aan onder de laatste
knop, zoals altijd. Het **aanmeldscherm** is op dezelfde manier gebouwd en had hetzelfde euvel zodra je
scherm wat hoger is — ook dat is mee rechtgezet.

De marge onder die regel loopt voortaan mee met de veilige zone onderaan een iPhone. Nu ze écht op de
onderrand staat, zou ze anders onder het streepje van de thuisknop vallen.

---

## v1.94.0

**Twee gebeurtenissen op dezelfde minuut wisselden soms van plaats.** Tim: *"ik voer een wissel door
op minuut 5 en nadien een positiewissel op minuut 5, maar als er dan iets gewijzigd wordt, wisselen
die soms van plaats."* Precies dat, en nu is duidelijk waarom.

Twee gebeurtenissen op dezelfde minuut krijgen voor de app **exact dezelfde kloktijd**. Welke dan
eerst geldt, hing af van hun volgorde in de lijst — en die gaat verloren zodra je wedstrijd met de
cloud wordt samengevoegd: wat de ene kant mist, wordt daar **achteraan geplakt** en dan op tijd
gesorteerd. Bij gelijke tijd kwam het aangeplakte dus achteraan, ook als het er eerst stond. Welke van
de twee omdraaide, hing er alleen van af welke het eerst bij de cloud aankwam. Vandaar *soms*.

Elke gebeurtenis draagt al het **werkelijke moment waarop je ze intikte**, tot op de milliseconde.
Dat is de echte volgorde, en ze is op elk toestel dezelfde. Bij gelijke speelminuut valt de app daar
nu op terug, op alle vier de plaatsen waar wedstrijden worden samengevoegd. De volgorde kan dus niet
meer omdraaien.

**En je kan ze nu zelf rechtzetten.** Staat er een wissel en een positiewissel op dezelfde minuut in
de verkeerde volgorde, dan staat er bij de tweede een **pijltje omhoog**. Eén tik en ze staan om; de
opstelling wordt meteen opnieuw berekend.

Het pijltje staat er alleen waar het iets verandert — bij een doelpunt of een kaart op dezelfde minuut
doet de volgorde niets. En één volgorde wordt geweigerd: een positiewissel kan nooit vóór de wissel
staan die die speler net binnenbracht. Hij stond er dan nog niet, en die zet is bovendien niet meer
terug te draaien.

**Een teruggezette gebeurtenis komt nu ook op haar eigen plek terug.** Gevonden met een fuzzer die
1760 keer een gebeurtenis wiste en meteen terugzette, en telkens de hele wedstrijd vergeleek.

v1.93.0 zette een teruggezette gebeurtenis terug op haar **tijd**. Dat lijkt genoeg, maar bij twee
gebeurtenissen op exact dezelfde kloktijd beslist hun **volgorde in de lijst** welke eerst geldt — en
alles wat bij de start van een deel wordt doorgevoerd, krijgt precies dezelfde tijd. Een wissel kon zo
achter haar buurvrouw belanden in plaats van ervoor, en dan kan dezelfde wedstrijd een andere
opstelling opleveren. De plaats in de lijst wordt nu onthouden bij het wissen en hersteld bij het
terugzetten.

Na die reparatie: 180 wedstrijden, 1760 keer wissen en terugzetten, nul verschillen — in de
gebeurtenissen, de opstelling per deel, de speelminuten, de score, de kapitein en de keeperminuten.

---

## v1.93.0

**Een verwijderde gebeurtenis kan je nu terugzetten.** Het balkje boven de eventlijst kende
*'Net toegevoegd'* en *'Net aangepast'*; daar komt **'Net verwijderd'** bij, met dezelfde knop en
dezelfde bevestiging. De gebeurtenis komt gewoon terug in het verloop, op haar eigen minuut, met de
score en de opstelling erbij.

Drie dingen die daarbij afgevangen zijn:

- **Soms verdwijnen er twee tegelijk.** Wis je een tweede gele kaart, dan gaat de automatisch gegeven
  rode mee. Die komen samen terug — anders bleef er een rode kaart zonder tweede geel staan.
- **Het onthouden-nummer gaat mee weg.** Bij het wissen onthoudt de app dat die gebeurtenis weg moet,
  zodat een ander toestel of een oude back-up haar niet terugbrengt. Bij het terugzetten wordt dat
  opgeruimd. Zonder dat zou het terugzetten lijken te lukken tot de eerstvolgende synchronisatie, en
  dan was ze opnieuw weg — het soort fout dat je pas een dag later merkt.
- **Een wissel sleept de posities mee.** De hele stand wordt opnieuw opgebouwd uit de gebeurtenissen,
  dezelfde weg die het aanpassen van een gebeurtenis al gebruikte.

Een toevoeging ongedaan maken geeft géén *'Net verwijderd'*-balk terug: anders tik je op *Ongedaan
maken* en krijg je meteen een knop om dát weer ongedaan te maken.

---

## v1.92.0

**Een vrije trap zegt nu waarom, en door wie.** Tot nu legde dat venster alleen vast *dat* er een
vrije trap was, plus wie ze nam. Nu staat er **'Waarom?'** bij met **Buitenspel** en **Fout**, en een
veldje waarin je zelf iets kan intikken — *hands*, *terugspeelbal*, *scheidsrechter in de weg*.

**De tegenstanderkant had niets.** Een vrije trap tegen je ploeg was één knop die meteen vastlegde.
Daar staat nu hetzelfde spelersraster, met een andere vraag erboven: **wie maakte de fout?** Dat is
telkens een speler van je eigen ploeg — de tegenspeler die een fout maakte kent de app niet bij naam,
en een rugnummer tel je aan de zijlijn toch niet.

Alles blijft **optioneel**. Met *niet ingeven* leg je enkel het moment vast, en dat is één tik. Nog
eens tikken op hetzelfde woord zet het weer af; zelf typen en een woord aantikken sluiten elkaar uit,
want er is één reden per vrije trap. Achteraf pas je het aan met het potloodje in het verloop.

In het verloop leest het als *"Vrije trap tegen · door Jules Everaert (terugspeelbal)"*. Een vrije
trap zonder reden en zonder speler ziet er precies zo uit als vóór deze versie.

**Geen statistiek** (Tims keuze): dit staat in het verslag, het wordt nergens opgeteld.

---

## v1.91.0

**De kaarten staan nu bij de opstelling van dat kwart.** Tim wilde een kaartje zien bij de
startopstelling van het deel waarin de kaart viel. Onder elk veld stond al een kadertje met de
wissels en de positiewissels van dat deel; daar staan de kaarten nu bij, op volgorde van de klok:

```
19'  ↓ Lars C.    ↑ Arthur G.
24'  🟥 Arthur G.
```

De kop van dat kadertje volgt wat erin staat — *Kaarten*, *Wissels en kaarten*, of *Wat er gebeurde*
wanneer alle drie de soorten erin zitten. Op het scherm én in de PDF.

**Bewust in dat kader en niet bij een shirtje.** Tims vraag daarover was de goede: *"wat als een
wisselspeler een kaart krijgt?"* Het veld toont de stand bij de **start** van een deel, dus een
invaller die in dat kwart inkwam en geel kreeg, staat daar helemaal niet op. Een kaartje bij een
shirtje zou hem overslaan; deze regel werkt voor élke speler. Kaartjes bij de shirtjes hebben
trouwens ooit bestaan en zijn er om precies dezelfde reden uitgehaald.

Een kaart voor de **tegenstander** hoort hier niet: dit kader staat onder je eigen opstelling. Die
blijft in de tijdlijn en bij de wedstrijdstatistieken.

**De handleiding stond al fout.** Daar stond dat kaarten "als kaartje achter de naam" bij de
opstelling stonden — dat was niet zo. Die beschrijving klopt nu.

---

## v1.90.0

**Een kaart in een wedstrijdverslag staat er nu altijd.** Tim ontdekte bij een gesprek over iets
anders dat een kijker in de tijdlijn van een verslag **geen enkele kaart** te zien kreeg — ook niet
"23' gele kaart · Arthur G.". Dat was geen fout maar zijn eigen keuze van 25-08-2026: het oogje bij
*Kaarten* in de statistieken verborg de kaarten overal, want anders had dat oogje weinig zin.

Bij het nalezen hield die keuze geen stand. Het oogje hoort bij de **ranglijst over een seizoen** —
wie er dit jaar de meeste kaarten pakte, een oordeel over een kind dat je mag willen afschermen. Wat
er in **één wedstrijd** gebeurde is iets anders: dat is een feit over die wedstrijd, net als een
doelpunt of een wissel.

Het verbergen was bovendien maar half. Een rode kaart bleef zichtbaar in *met een man minder* bij de
speelminuten en in het wegvallen van die speler uit de opstelling — alleen stond er nergens meer wát
er gebeurd was.

Het oogje blijft en werkt nog precies zoals je het kent op de **sectie Kaarten in het
seizoensoverzicht**, en ook op het tornooiverslag. Wat verandert: de tijdlijn en de
wedstrijdstatistieken van een wedstrijdverslag tonen de kaarten voortaan aan iedereen.

Aan de PDF verandert er in de praktijk niets: sinds 01-09-2026 kan een kijker daar sowieso geen meer
maken, dus het filter dat daar stond was al dode code.

---

## v1.89.0

**Twee namen die tegen elkaar aan staan.** Tim bracht een blad binnen dat de app weigerde: *"links
onderaan op de velden sluiten twee namen aan en de app denkt dat dit één naam is."* Precies dat. PSD
tekende **M. Van Leuve…** tot op x=85,0 en begon **M. De Jaeger** op x=85,4 — geen witruimte tussen.
De app schat hoe breed een stuk tekst staat om te weten of het volgende stuk er nog bij hoort, en die
schatting kan vier tienden van een punt niet zien. Er werd dus één naam van gemaakt, die rij telde een
speler te weinig, het patroon paste op geen enkele formatie en het hele blad werd geweigerd.

Een naam op het veld heeft altijd dezelfde vorm: één letter, een punt, dan de achternaam. Begint een
volgend stukje tekst zó, dan is het een **nieuwe naam** — binnen één naam komt die vorm geen tweede
keer voor. Dat is de hele regel, en ze raakt de breedteschatting niet aan.

**Op hetzelfde blad zat een tweede fout, de andere kant op.** De kop **Wisselspelers** viel uiteen in
"W" en "isselspelers", omdat een W breder is dan het gemiddelde waarmee gerekend werd — drie tienden
van een punt te krap. Zonder die kop hoorden de wisselspelers bij het veld en telde elk blok zestien
spelers. De breedte wordt nu per letter geschat: een W is nu eenmaal bijna drie keer zo breed als een i.

Het blad leest nu volledig: vijftien spelers met rugnummers, kapitein en doelman, drie opstellingen van
elf, en de wisselspelers apart. Ook de twee afgekapte namen vinden hun speler terug.

**De selectie staat niet meer vast aan de opstelling.** Tim: *"als er een fout zit in de opstellingen,
toch de selectie alleen kunnen opslaan."* Een blad zonder leesbare opstelling werd eerder helemáál
geweigerd — ook de spelerslijst, die er wél stond. Onder de knop staat nu **'Enkel de selectie
overnemen'**: de spelers komen binnen met hun rugnummers en de kapitein, en de wedstrijd blijft op
*opstelling nog te maken* staan. Hetzelfde als wanneer je in de wizard op de selectiestap opslaat.

---

## v1.88.1

**De handleiding staat weer gelijk met de app.** De beelden dateerden van 25 augustus, en net wat
erop staat is sindsdien veranderd: het knoppenraster van het live scherm, het verslag met zijn
invouwbare kaarten, de ploegenlijst met de merkweergave. Vijftien beelden vervangen.

**Eén beeld erbij: de clubronde.** De pagina *Als clubbeheerder* beschreef die ronde wel, maar toonde
haar niet — terwijl ze het meest nieuwe is dat een club krijgt. Nu staat ze er, met per ploeg wat
openstaat en de drie rondes eronder.

**Twee fouten in het opnameharnas, allebei stil.**

- Het beeld van *Opstelling per kwart* was **byte voor byte** hetzelfde als dat van de wedstrijdinfo.
  Sinds v1.83.0 is een kop in het verslag geen `.sec` meer maar een uitklapbare kop, dus het harnas
  vond niets om naartoe te scrollen — en de controle slaagde, want die tekst stáát op het scherm.
  Gemerkt aan de identieke bestandsgrootte.
- Het beeld van het startscherm van een kijker toonde een beheerder. Het harnas meldde dat zelf
  ("die naam staat twee keer"), maar dat was een vals alarm: de dubbelecontrole telde ook een
  vermelding in een commentaarregel mee.

Beide zijn in het harnas rechtgezet, met de reden erbij, zodat ze de volgende ronde niet terugkomen.
De herinnering *Bevestig je e-mailadres* wordt in de opnames nu onderdrukt — die vulde een derde van
het startscherm en is eenmalig.

---

## v1.88.0

**Een reeks wedstrijden in één keer afsluiten zonder uitslag.** Tim: *"ik wil als ik in een kalender
van een ploeg meerdere wedstrijden aanpas, ook kunnen afsluiten zonder uitslag."* Na een seizoen
vriendschappelijke wedstrijden waar niemand de score noteerde, staan er tien als **niet afgesloten**
— en dat was tien keer hetzelfde venster openen.

Bij **Wedstrijden → Meerdere aanpassen** staat die handeling nu onderaan het keuzelijstje. Ze komt
met alles wat het aanpassen van meerdere wedstrijden al bood: een nakijkscherm met de lijst erbij, en
een **ongedaan maken** dat élke aangeraakte eigenschap terugzet — ook de doelpunten van een eerdere
snelinvoer en de plancijfers.

Dezelfde grenzen als de knop per wedstrijd, plus één erbij: enkel een **geplande** wedstrijd waarvan
de dag voorbij is. Een al afgesloten wedstrijd blijft onaangeroerd — dat zou een uitslag uitvegen die
iemand zelf ingaf, en over tien wedstrijden tegelijk merk je dat pas veel later. De app zegt vooraf
hoeveel er van je selectie afvallen en waarom.

**'Jouw oog nodig' brengt je nu bij de wedstrijd.** Tim: *"dan doe ik dat en kom ik op de ploeg
terecht, niet bij die wedstrijd die ik moet bekijken."* Tik in de clubronde een wedstrijd aan en je
landt op haar voorstelscherm: de app wisselt zelf naar die ploeg, wacht tot haar wedstrijden binnen
zijn, en neemt het blad mee dat de ronde net ophaalde — de bond wordt dus niet nog eens bevraagd.
Staan er meer van dezelfde ploeg, dan loop je ze af als een rij, net als na "Bij de bond nakijken" in
de ploeg zelf.

---

## v1.87.0

**De clubronde zegt nu waarom.** Twee keer achter elkaar liep Tim tegen hetzelfde aan: een getal dat
iets belooft, een ronde die niets vindt, en geen woord over waarom.

**"Wedstrijdnummer bijplaatsen (4), en dan zegt hij geen enkele."** Twee oorzaken, allebei weg.

- Het getal telde **alle** wedstrijden zonder bondsnummer van de hele club, ook die van ploegen die
  niet aan de bond gekoppeld zijn. Die worden nooit bekeken, dus ze kunnen per definitie geen nummer
  krijgen. Het telt nu enkel de gekoppelde ploegen.
- De knop telde bovendien met een andere maatstaf dan de ronde zelf gebruikte, dus de twee konden
  niet anders dan uiteenlopen. Nu is er één lijst voor allebei.

En het scherm zwijgt niet meer: onder de voorstellen staat **'Hier kan er geen nummer bij'**, met per
wedstrijd één zin. *Op die dag staat er niets in de kalender van de bond. De bond heeft die dag
Eendracht Aalter als tegenstander, in de app staat Verkeerde Club. Die dag speelt bij de bond U13 A,
en deze wedstrijd staat op U13 C.* De ronde is de enige die de kalender van de bond gezien heeft;
zwijgen laat je met een getal zitten waar je niets mee kan.

**"Geen enkele kan blind mee … en dan krijg ik er géén?"** Een wedstrijd waarvan het blad nog niet
klaar was bij de bond, viel uit de ronde zonder één spoor na te laten. Honderd bevragingen konden zo
een leeg scherm opleveren. Elke nagekeken wedstrijd krijgt nu een plek, in een derde lijst **'Nog
niets bij de bond'**: het blad staat er nog niet, het nummer wordt niet herkend, of het ophalen
mislukte. Bovenaan staat voortaan altijd hoeveel er nagekeken zijn.

**Honderd in plaats van veertig.** De grens per ronde ging omhoog; de voortgang staat per wedstrijd
in beeld en annuleren kan nog altijd.

---

## v1.86.0

**Kiezen wat er mee moet, en geen eeuwige lijst.** Twee opmerkingen van Tim op de clubronde van
v1.85.0, allebei de eerste keer dat hij ze in het echt gebruikte.

**Kalenders: een vinkje per wedstrijd.** *"Moet mogelijk zijn om daarna per ploeg te kiezen wat er al
dan niet mee moet."* De lijst toonde per ploeg hooguit zes wedstrijden en dan "… en nog N", en het
was alles of niets. Nu staat elke gevonden wedstrijd er met een vinkje — datum, uur, tegenstander en
het ploeglabel — en zet het vinkje naast de ploegnaam die hele ploeg in één tik om. De knop telt mee
terwijl je vinkt; staat alles uit, dan doet hij niets.

**Wat je uitvinkt, komt niet terug.** Dezelfde klacht als op 28-09 over het inlezen van een kalender
in de ploeg zelf: *"de volgende keer geeft hij die terug aan als op te laden."* De uitgevinkte
wedstrijden gaan nu in dezelfde lijst als daar. Er wordt één veld van de kern geschreven, niet de
hele spelerslijst.

**Een stille fout rechtgezet.** De kalenderronde las die overslaanlijst op met het id van de **ploeg**
in de databank, terwijl ze op het id van de **kern** bewaard staat — twee id's die één teken schelen
(zie het incident van 21-08-2026). Dat gaf nooit een foutmelding, alleen altijd een lege lijst: wat je
in een ploeg had laten liggen, bood de clubronde gewoon opnieuw aan. Ze leest het veld nu van de kern
die ze zelf ophaalde.

**Wedstrijdbladen: wat je zelf afsloot, blijft weg.** *"Wedstrijden die ik als 'afgesloten zonder
uitslag' heb bestempeld zouden eigenlijk niet meer mogen getoond worden, anders blijven het altijd
dezelfde die daar getoond worden."* Precies zo. In de ronde per ploeg hoort zo'n wedstrijd er wél bij
— daar kies je er één uit en wil je juist nog eens kijken. Hier is het omgekeerd: een handvol
wedstrijden waarvoor nooit een blad komt, nam elke ronde de veertig plaatsen in van wedstrijden waar
wél iets te halen valt. De clubronde kijkt nu enkel naar wedstrijden waarvan de datum voorbij is en
die nooit afgewerkt werden. **'Bij de bond nakijken'** in de ploeg zelf is ongewijzigd.

---

## v1.85.0

**De clubronde, tweede helft: de kalenders en de wedstrijdbladen.** v1.84.0 bracht het overzicht en de
wedstrijdnummers; dit zijn de twee rondes die écht werk uit handen nemen. Allebei tonen ze eerst wat
ze van plan zijn — er wordt niets bewaard vóór je bevestigt.

**Kalenders ophalen.** Gaat bij elke gekoppelde ploeg de kalender van de bond af en voegt de
wedstrijden toe die nog niet in de app staan. Je ziet per ploeg hoeveel er nieuw zijn en welke.

Deze ronde **voegt alleen toe**, en dat is een bewuste grens. De gewone import kan ook een bestaande
wedstrijd bijwerken — datum, uur, thuis of uit — maar dat is precies de handeling waar je per
wedstrijd naar wil kijken, en waar een vergissing iets overschrijft dat iemand zelf ingaf. Over
dertien ploegen tegelijk is dat te veel macht voor één tik. Wat deze ronde doet kán niets
overschrijven: een wedstrijd die nog niet bestaat, bestaat nog niet. Wat je in een ploeg bewust liet
liggen (de uitgevinkte wedstrijden van v1.80.0) blijft ook hier liggen.

**Wedstrijdbladen ophalen.** Kijkt bij de bond na wat er op het blad staat van de gespeelde
wedstrijden die nog zonder uitslag in de app staan, over alle ploegen heen. Daarna twee lijsten, met
precies dezelfde splitsing als "Bij de bond nakijken" per ploeg:

- **In één keer** — élke naam van het blad komt eenduidig terug in de kern van díe ploeg. Er valt
  niets te kiezen, dus die wedstrijden mogen samen mee: uitslag, wedstrijdgegevens, selectie, kaarten
  en de speelminuten.
- **Jouw oog nodig** — met de reden erbij, en een knop om die ploeg te openen. Namen koppelen blijft
  mensenwerk zodra er twijfel is.

Een **venster in de tijd**, want de bond wordt per wedstrijd apart bevraagd: tot twee maanden terug,
en maximaal veertig wedstrijden per ronde. Zijn het er meer, dan staat dat onderaan.

**Wat er niet verwaterd is.** De drie regels van de clubronde blijven overeind: er wordt uitsluitend
teruggeschreven wat deze ronde zelf net uit de databank haalde (nooit een kopie van dit toestel), er
wordt enkel aangeraakt wat de handeling belooft, en elke wedstrijd wordt vlak vóór het schrijven nog
eens aan dezelfde grens gehouden. Notities gaan ook hier apart naar het beheerder-only pad, en de
gastspelers uit een zusterploeg worden gezocht in de kernen die de ronde zelf ophaalde — niet in die
van de ploeg die je toevallig open hebt.

---

## v1.84.0

**De clubronde: werken over alle ploegen heen.** Tim, 28-09 en 01-10-2026: *"ik zou als clubbeheerder
overkoepelend overheen alle ploegen willen kunnen werken — gezamenlijk kalender inlezen, gezamenlijk
wedstrijdnummer bijplaatsen, openstaande wedstrijden bijwerken."* Alles in de app hing aan de ploeg
die je open hebt staan, dus voor dertien ploegen was alles dertien keer wisselen.

In Clubbeheer staat nu **'Clubronde — wat staat er open'**. Dit is de eerste helft; de kalenders en de
wedstrijdbladen volgen.

**Het overzicht.** Per ploeg van de club één regel, rechtstreeks uit de databank — ook van ploegen
die je op dit toestel nooit opende: hoeveel wedstrijden, hoeveel **niet afgesloten**, hoeveel
**zonder uitslag**, hoeveel **zonder wedstrijdnummer**, en of de ploeg wel aan de bond gekoppeld is.
Naast elke regel staat **Openen**, zodat je meteen in die ploeg zit.

**Wedstrijdnummers bijplaatsen, voor de hele club in één keer.** De app haalt de kalender van de bond
op voor elke gekoppelde ploeg en legt ze naast je wedstrijden. Je ziet eerst per ploeg wélke
wedstrijd welk nummer krijgt — met de naam zoals de bond hem schrijft erbij wanneer die afwijkt — en
pas daarna wordt er geschreven. Er gaat **één veld** naar de databank: het wedstrijdnummer. Datum,
uur en tegenstander blijven exact zoals jij ze hebt.

Daarna weet *Wedstrijdinfo ophalen* bij elke ploeg van de club meteen welke wedstrijd het is, zonder
dat iemand nog een link moet gaan zoeken.

Drie regels waar deze ronde zich aan houdt: er wordt uitsluitend teruggeschreven wat ze zelf net uit
de databank haalde (nooit een kopie van dit toestel — dat patroon heeft hier al twee wedstrijden
leeggemaakt), er wordt alleen aangeraakt wat de handeling belooft, en het koppelen gebeurt met
dezelfde maatstaf als de gewone kalenderimport: op de dag plus de tegenstander. Een nummer op de
verkeerde wedstrijd zetten is erger dan er geen zetten, want daarna haalt de app het blad van een
andere wedstrijd op.

Aan de databankregels verandert er niets: een clubbeheerder mocht al schrijven bij elke ploeg van
zijn club.

---

## v1.83.0

**Een notitie per kwart.** Tim, 01-10-2026: *"ik wil het notitieveld opdelen in een algemeen stuk en
een stuk per kwart, en eventueel ook een stuk per speler."* Dat laatste bestond al — notities per
speler staan sinds lang bij *Bewerken → Spelernotities* en onderaan het verslag. Wat ontbrak was het
kwart.

Er zijn nu dus **drie soorten**, alle drie enkel voor beheerders: algemeen, per deel, en per speler.
De eerste twee staan samen in de kaart **Notities**, elk onder hun eigen kopje — *Algemeen*,
*Kwart 1*, *Kwart 2* … — met een streepje ertussen. Een kopje verschijnt alleen wanneer er iets
staat, dus je krijgt nooit een rij lege vakjes. De notities per speler houden hun eigen kaart
eronder.

**De knop 'Notitie' aan de zijlijn schrijft nu in het juiste vak.** Tik je tijdens kwart 2, dan komt
je zin bij kwart 2 te staan, met de kloktijd ervoor zoals altijd. In de pauze loopt er geen deel; dan
gaat ze naar het algemene vak. Het venster zegt vooraf waar ze landt, en achteraf bevestigt een
groene melding het — tot nu sloot dat venster zonder één woord.

De **PDF** volgt dezelfde indeling, met dezelfde kopjes onder één titel *Notities* — zo lezen het
verslag en de PDF hetzelfde wanneer je ze naast elkaar legt. In de **back-up van de club** gaan de
nieuwe notities mee.

**Het verslag is opnieuw geordend.** De **selectie** staat nu boven de wedstrijdstatistieken, en de
**notities per speler** kregen hun eigen kaart meteen onder de notities. De volgorde volgt nu de
vraag die je stelt: wie deed mee, wat gebeurde er, wat schreef je erover, en pas daarna waar ze
stonden.

**En elke kaart kan dicht.** Tik op de titel en de kaart vouwt in; het pijltje erachter zegt of ze
open staat. Alles staat standaard open, en wat jij dichtklapt blijft dicht — ook bij een volgende
wedstrijd. Het is een voorkeur van jouw toestel, dus je ploeggenoten merken er niets van, en ze zit
niet in de wedstrijd zelf.

Technisch: een nieuw veld náást het bestaande, niet in de plaats ervan — een wedstrijd zonder dat
veld is gewoon een wedstrijd zonder kwartnotities, dus er valt niets te migreren. Het reist mee langs
hetzelfde beheerder-only pad als de andere twee, dus aan de databankregels verandert er niets. En er
zit een merkje op dat zegt "dit toestel kent kwartnotities": zonder dat zou een toestel met oudere
code ze bij de eerste de beste bewaring stil wissen, want een lege lijst en een onbekende lijst komen
allebei als afwezig binnen.

---

## v1.82.0

**Eén clubscherm.** Tim, 28-09-2026: *"je gaat naar clubbeheer via de clubnaam boven mijn ploegen, en
via de blauwe knop, maar je komt elders terecht. Dat moet geïntegreerd worden."* Er waren twee
schermen die allebei over een club gingen: **Clubbeheer** en **Clubs en clubbeheerders**. Ze
overlapten in het logo, de ploegenlijst en "nieuwe ploeg", maar elk kon ook iets wat de andere niet
kon — dus geen van beide was de grote broer, en je liep tussen de twee rond.

Nu is er één scherm per club, en één lijst erboven:

- **Clubbeheer** is hét clubscherm, hetzelfde voor de eigenaar en de clubbeheerder. Wat vroeger
  alleen op het eigenaarsscherm stond, staat er nu bij: de club **hernoemen**, een
  **clubbeheerder** aanstellen of verwijderen, per ploeg een **ploegbeheerder** aanstellen, en de
  club **verwijderen** als ze leeg is.
- **"Clubs"** (in App-beheer, enkel de eigenaar) is een lijst geworden: per club de naam, het logo,
  het aantal ploegen en wie ze beheert, met één tik om ze te openen.

**De blauwe knop is weg.** Die nam de eerste club waarvoor je geen balk had en zei niet welke dat
was — beheer je er meer dan één, dan landde je dus ergens anders dan waar de balk je bracht. Zo'n
club krijgt nu gewoon dezelfde balk als de rest, met haar naam erop.

**Een weg vanuit de ploeg.** Op het beheerscherm van een ploeg staat onderaan *"&lt;club&gt;
beheren"*. Wie daar iets zoekt dat over de club gaat — archiveren, een tweede ploeg, de koppeling
met de bond, de back-up — moest eerst helemaal terug naar Jouw ploegen.

**En de val van v1.41.0 is bij de bron weg.** Clubbeheer werkte uitsluitend op de clubs waar je als
beheerder op staat; een verse club heeft er nog geen, dus die zat in niemands lijst — ook niet in die
van de eigenaar. Daar hielpen we toen omheen met een tweede knop op een tweede scherm. Nu haalt de
eigenaar gewoon alle clubs op.

De terugknop brengt je terug waar je vandaan kwam: naar de ploegenlijst, naar de clublijst of naar de
ploeg.

---

## v1.81.1

**"Cijfers per ploeg" gaf altijd "Ophalen mislukt".** Tim, 28-09-2026. De oorzaak lag niet bij het
ophalen: Firebase bewaart geen lege lijst, dus een wedstrijd zónder blokken, zónder gebeurtenissen of
zónder selectie komt terug zonder dat veld. Op de gewone weg vult de app dat aan bij het binnenkomen,
maar de clubschermen lezen rechtstreeks uit de databank en sloegen die stap over. De
speeltijdberekening liep dan stuk op een lijst die er niet was.

**Eén wedstrijd volstond**, en wel de gewoonste: een uitslag die je zelf intikt heeft geen klok, en
een 0-0 ook geen gebeurtenissen. In een club met dertien ploegen is er altijd wel zo eentje, dus het
scherm werkte in de praktijk nooit. Hetzelfde gold voor de **clubexport** en — sinds gisteren — voor
het **terugzetten** van de clubback-up, die dezelfde wedstrijden opnieuw doorrekent.

**En het scherm zei niet wát er misging.** "Ophalen mislukt" liet niets over dan opnieuw proberen,
terwijl het nooit vanzelf goed kwam. De melding noemt nu de reden, en een databank die niet op tijd
antwoordt krijgt haar eigen zin.

**De clubnaam staat er nu bij.** Tim had een back-up van de verkeerde club te pakken. Het venster
achteraf noemt de club, en de bestandsnaam draagt ze mee
(`matchdelegate-back-up-sparta-petegem-2026-09-28.json`) — twee back-ups van dezelfde dag waren
anders niet uit elkaar te houden. De naam komt van de club die je in Clubbeheer gekozen hebt, niet
van de club van je actieve ploeg; dat waren precies de twee die door elkaar liepen.

---

## v1.81.0

**Een back-up van de hele club.** Tim, 28-09-2026: *"een back-up maken kan, maar dan enkel van de
ploegen waar je beheerder van bent. Als clubeigenaar zou je er ook een moeten kunnen maken van de
ganse club, ook van ploegen die niet bij 'mijn ploegen' staan."*

De gewone back-up neemt de wedstrijden van **dit toestel** en de kernen van **jouw** ploegen. Voor
een clubbeheerder is dat precies de scheefheid die bij de clubexport al weggehaald was: wat erin zit,
hangt af van waar je toevallig geweest bent. In Clubbeheer staat nu, naast de Excel, **'Back-up van
de hele club'**. Die leest alles bij de databank op — per ploeg de spelers, de wedstrijden en de
tornooien — en levert een bestand in **hetzelfde formaat** als de gewone back-up, zodat *Back-up
terugzetten* het zonder uitzondering leest.

Twee dingen verschillen van de Excel. De Excel is om te **lezen**, dit is om terug te **zetten**. En
de Excel laat de notities bewust weg (die gaat naar een bestuur), terwijl deze ze wél meeneemt: ze
staan apart van de wedstrijden bewaard, dus een back-up die enkel de wedstrijden leest, laat ze stil
vallen — en dat merk je pas bij het terugzetten. Het venster achteraf zegt erbij dat het bestand
daarmee namen van kinderen bevat.

Bij het terugzetten geldt een ploeg die niet bij *Jouw ploegen* staat als een vreemde ploeg: haar
wedstrijden kan je dan alleen aan een andere ploeg toewijzen. Zet zo'n ploeg dus eerst bij je
ploegen (Clubbeheer → *Bij mijn ploegen*). Dat staat ook in het venster na het downloaden.

---

## v1.80.0

**Wat je bij het inlezen van een kalender uitvinkt, blijft uitgevinkt.** Tim, 28-09-2026: *"als ik de
bondskalender inlees kan ik bepaalde wedstrijden uitvinken, maar de volgende keer geeft hij die
terug aan."* Dat klopte, en het was logisch: uitvinken betekende enkel "nu niet aanmaken", en er
werd nergens iets weggeschreven. De volgende keer legt de app de kalender naast wat er in de app
staat, vindt die wedstrijd niet, en biedt ze opnieuw aan als nieuw. Er was geen plek waar stond
"deze wil ik niet".

Onder de groene knop staat nu een vinkje, en alleen wanneer je ook echt iets uitvinkte: **"De 3
wedstrijden die je uitvinkte niet meer aanbieden"**. Zo hoort de beslissing bij het moment waarop je
ze toch al neemt, zonder een extra knopje naast elke wedstrijd. Vink je álles uit, dan wordt dat de
knop zelf — anders is precies die keuze niet te bevestigen.

Bij een volgende kalender staan ze onderaan onder **"Eerder overgeslagen"**, uitgevinkt, met een
knop om ze allemaal weer gewoon in de lijst te zetten. Bewust nog zichtbaar: een kalenderregel die
stil verdwijnt, leest later als een wedstrijd die de app gemist heeft.

Het wordt onthouden op het **wedstrijdnummer van de bond** — de sterkste sleutel die er is, want die
overleeft een verplaatste datum en een andere schrijfwijze van de tegenstander. Een agendabestand
heeft zijn eigen kenmerk; een Excel of CSV heeft geen vaste sleutel per wedstrijd, en daar valt dus
niets te onthouden. Het staat bij de ploeg, naast de koppeling met de bond, dus het gaat mee naar je
andere toestel en naar de andere beheerders. Zet je zo'n wedstrijd later tóch in de app, dan ruimt
het merkje zichzelf op.

---

## v1.79.0

**Bij de bond nakijken kan nu ook overnemen.** De controle vond wel de wedstrijden waarvoor er info
klaarstond, maar daarna moest je per stuk terug: bevestigen, in het verslag van díé wedstrijd
belanden, terug naar de lijst, en de hele controle opnieuw laten lopen. Bij vijf wedstrijden vijf
keer opnieuw zoeken naar iets wat de app een minuut eerder al wist (Tim, 28-09-2026: "je kan die
info dan niet in één keer importeren").

Het koppelen van de namen blijft mensenwerk zodra er iets te kiezen valt — de bond schrijft "Lars
Aloïs Van Laere" waar je kern "Lars Van Laere" heeft, en dat blind over vijf wedstrijden doen is
hoe je stil de verkeerde speler in een verslag krijgt. Maar die grens was te ruim: de app koppelt
alle namen automatisch en laat er één leeg staan zodra ze twijfelt, dus **ze weet zelf wanneer er
niets te kiezen valt.** Dat onderscheid gebruikt ze nu.

- **Eerst een overzicht, dan pas doen.** "Alle … overnemen" toont de wedstrijden in twee groepen:
  die waarbij elke naam eenduidig terugkomt (met per stuk wat er zou binnenkomen, en een regel bij
  een gastspeler uit een zusterploeg), en die waar iets te kiezen valt, met de reden erbij. Pas na
  je bevestiging wordt er iets bewaard.
- **De rest als een rij.** Bovenaan staat "1 / 3", en na elke bevestiging komt de volgende vanzelf.
  "Deze overslaan" gaat verder zonder er iets aan te veranderen.
- **Geen tweede keer ophalen.** De controle haalde het blad al op en gooide het weg; nu houdt ze het
  bij, dus een voorstelscherm opent meteen op het voorstel.

Een wedstrijd waarvan het blad niet bij die wedstrijd lijkt te horen — andere datum, andere
tegenstander, andere ploeg — gaat nooit blind mee. Vlak vóór het wegschrijven wordt diezelfde grens
nog eens getoetst, zodat een wedstrijd die intussen van een ander toestel veranderde alsnog naar de
rij gaat in plaats van er blind door.

---

## v1.78.0

**Ongedaan maken van wat je achteraf toevoegt of aanpast.** De knop "Laatste actie ongedaan maken"
hoort bij het live bijhouden: ze kijkt enkel in het deel dat nu bezig is, en bij een afgesloten
wedstrijd staat ze er helemaal niet. Voegde je achteraf iets toe aan een eerder deel, of paste je
een bestaande gebeurtenis aan, dan bleef alleen het kruisje in het verloop over — en dat wist wel
een toevoeging, maar een **wijziging** was niet terug te draaien: je moest zelf nog weten wat er
stond (Tim, 27-09-2026).

Nu staat er bovenaan het verloop een balkje **"Net toegevoegd"** of **"Net aangepast"** met de
regel erin en een knop ernaast. Bij een aanpassing komt de gebeurtenis weer te staan zoals ze
ervoor stond. Een blessure met de wissel erachter telt als één handeling: die gaan samen weg,
anders bleef er een invaller staan voor iemand die nooit wegging. Het geheugen zit enkel in het
scherm en niet in de opslag — herlaad je de app, dan begint het schoon. Wat de app zélf schrijft
(de kwartgrenzen, en de reeks pauzewissels van "Opstelling van een deel rechtzetten") blijft
erbuiten: daar één regel van aanbieden zou een opstelling half terugdraaien.

**Gezegd waarom er niemand gevraagd wordt na een blessure.** Tikte je bij een blessure of een
vertrek iemand aan die op dat moment al op de bank zat, dan sloeg de app de vraag "wie komt erin?"
over — terecht, er stond niemand op het veld die vervangen moest worden — maar ze zweeg erover, en
zwijgen leest als kapot. De bevestiging zegt het nu.

**De laatste emoji uit de schermen.** In "Wissel na blessure" stond nog een 🤕 waar overal elders
een lijnpictogram staat. De emoji's in de WhatsApp-tekst en in de meldingen op je telefoon blijven
wel staan: dat is platte tekst, daar bestaat geen pictogram voor. In de handleiding stond ook nog
een pijltje voor "Start wedstrijd" dat al lang niet meer op die knop staat.

---

## v1.77.0

**"Event toevoegen" en "Meer…" zijn opgeruimd.**

Bij *Event toevoegen* stonden de pauzes als volwaardige knoppen tússen de kwarten: acht stuks bij een
wedstrijd in vier kwarten, met tekst over drie regels, in een rij die ruw afbrak. Ze kregen evenveel
gewicht als de kwarten zelf terwijl je ze zelden nodig hebt. Nu staat er één strakke rij met de
kwarten, en verschijnt er een vinkje *"Het gebeurde in de pauze vóór kwart 3"* zodra je een kwart na
het eerste kiest. Dezelfde keuzes, een derde van de hoogte.

Het minuutvakje kostte drie regels voor één invulveld. De uitleg staat nu in het vakje zelf:
*"leeg = einde van kwart 3"*. En kies je *Moment onbekend*, dan verdwijnt dat vakje — een minuut had
daar toch nergens naartoe gekund.

Bij *Meer…* stond boven elke keuze een tussentitel met exact hetzelfde woord: een kopje "Vrije trap",
en daaronder een rij "Vrije trap". Bij een afgelopen wedstrijd gaf dat zeventien regels voor tien
handelingen, waarvan er drie al een eigen knop hadden op het scherm ervoor. Nu dezelfde vierkante
knoppen als daar, twee per rij, onder twee kopjes die wél iets zeggen: **Gebeurtenissen** en
**Spelers**. Zeven vakjes in plaats van zeventien regels, en de drie dubbele zijn weg.

**En elke keuzebalk is eindelijk leesbaar in donkere modus.** Thuis/uit, eigen ploeg/tegenstander,
welk kwart — ze hielden allemaal een harde witte achtergrond met grijze tekst, ook midden in een
donker scherm. Gemeten contrast 2,5; nu 6,7. De gekozen knop blijft groen.

---

## v1.76.1

**Het wisselplan toonde een speler die de wedstrijd al verlaten had.** Ging iemand onderweg naar huis
of naar een tweede terrein, en stond er voor een volgend deel nog een wissel klaar die net hém wilde
inbrengen, dan tekende het plan hem alsof hij straks op het veld staat. Bij het doorvoeren weigerde
de app dat wél — er staat zelfs een waarschuwing bij die wissel — dus het scherm beloofde iets wat
niet kon gebeuren.

De oorzaak: het plan gebruikte de controle die enkel een afwezige en een uitgesloten speler afvangt.
Wie vertrok, glipte erdoor. Die controle is met opzet zo mild, want ze tekent ook het verleden: wie
in het laatste kwart naar huis ging, hoort in de opstelling van kwart 1 gewoon te blijven staan. Het
plan kijkt naar de toekomst en gebruikt nu de strengere controle, met het deel als ijkpunt zodat
oudere delen onaangeroerd blijven.

Gevonden met een reeks van 500 nagespeelde wedstrijden, waar het drie keer opdook; na de rechtzetting
bleven 770 wedstrijden schoon.

---

## v1.76.0

Vier dingen uit de opmerkingen van een gebruiker over een wedstrijd van vandaag.

**De keuzeschermen bij een gebeurtenis toonden de verkeerde spelers.** Voeg je achteraf een vrije
trap, een doelpunt, een kaart, een strafschop of een blessure toe op minuut 12, dan kreeg je de
opstelling waarmee dat kwart *begon*. Wie tijdens dat kwart was ingevallen stond onderaan met een
bankmerkje, en wie er al af was gewoon tussen de veldspelers. Nu volgt die lijst de minuut die je
ingeeft — dezelfde rechtzetting als in v1.75.8, maar dan in de zes eventschermen.

**Eén volgorde, op de voornaam.** Die lijsten tonen de voornaam, maar werden gerangschikt op de
familienaam — zo las een lijst als een hoop. Bij het achteraf toevoegen was er zelfs helemaal geen
rangschikking en volgde ze de volgorde van je selectie, terwijl de bank eronder wél gesorteerd was.
Nu overal hetzelfde: veldspelers eerst, alfabetisch op voornaam, de bank erachter. De spelerslijst,
het verslag, de PDF en de CSV houden de familienaam.

**Het venster zegt nu wanneer.** Bij "Event toevoegen" kies je het deel en de minuut in het scherm
ervoor, maar eenmaal in het venster zelf herinnerde niets je daar nog aan. In de titel staat het er
nu bij: *"Vrije trap · Kwart 2 · 12'"*, of *"· pauze voor kwart 2"*.

**Een wissel vlak na de aftrap kan meteen bij de opstelling.** Wie de opstelling nog aan het nakijken
was toen het kwart al liep, moest de wissel doorvoeren en ze daarna in het verloop met het potloodje
omhangen. In het wisselvenster staat de eerste minuten na de aftrap nu een vinkje dat hetzelfde doet
in één handeling. Gebeurde er intussen al iets met dezelfde spelers, dan blijft het een gewone wissel
en zegt de app waarom.

**En de vrije trap kreeg hetzelfde jasje als de rest.** Het was het enige eventvenster waar je na het
aantikken van een speler nóg eens op "Bevestigen" moest — een hoekschop, een kaart en een strafschop
leggen meteen vast. Nu is één tik genoeg.

---

## v1.75.8

**Een wissel of positiewissel achteraf toevoegen toonde altijd het veld van bij de start van het
deel.** Gaf je een minuut op, dan veranderde er niets aan het beeld: wie tijdens dat deel was
ingevallen ontbrak, en wie er al af was stond er nog. Liet je de minuut leeg, dan was het nog
schever — zo'n gebeurtenis belandt op het einde van het deel, terwijl je het beginveld zag.

Nu tekent dat scherm het veld zoals het er op de gekozen minuut bij stond, met dezelfde rekensom
als waar de gebeurtenis zelf op terechtkomt. Voeg je iets toe in een pauze, dan blijft dat de
opstelling waarmee dat deel begint.

---

## v1.75.7

**Het woord "Startopstelling" was onleesbaar in donkere modus.** Dat kader hield zijn lichte
crèmekleur, ook in het donker — terwijl de tekst daar net wit wordt. Het stond dus wit op crème. In
donkere modus is het kader nu zelf donker, en de spelerskaartjes erin blijven iets donkerder zodat ze
als kaartjes blijven lezen. In lichte modus verandert er niets.

---

## v1.75.6

**De assist staat op een eigen regel op de kaart per kwart, ingesprongen onder de naam.** Hij liep
voordien achter het doelpunt aan en brak dan midden in de haakjes af. Nu:

```
4'  ⚽ Doelpunt Maxim B.
       (assist Iluca L.)
```

Hij begint exact waar het woord *Doelpunt* begint, ook wanneer de minuut breder is — bij *30'+15'*
schuift alles mee. Overal elders in de app blijft de assist gewoon achter de naam staan.

---

## v1.75.5

**De doelpunten krijgen meer plaats op de kaart per kwart.** De duur staat er nu als *16'* in plaats
van *16 min*, en het potloodje ernaast is kleiner. Samen scheelt dat 29 pixels per regel — die gaan
integraal naar de doelpuntenkolom, waar de namen anders over twee regels braken.

Elders in de app blijft dat knopje zo groot als het was: daar zit je midden in een lopende wedstrijd
en moet het raakvlak een vingertop zijn. Een blokduur kijk je rustig na.

---

## v1.75.4

**Een naam die jij rechtzet, staat nu ook bij *Nu online*.** Dat scherm las enkel wat iemand zelf bij
het registreren invulde — bij de een een roepnaam, bij de ander gewoon zijn e-mailadres. Nu geldt daar
dezelfde voorrang als bij *Alle gebruikers*, en de lijst ververst meteen nadat je een naam bewaard
hebt in plaats van pas bij de volgende app-start. Ook op het scherm *Clubs beheren* werkt de correctie
nu door.

---

## v1.75.3

**Bij *Alle gebruikers* staan de naamloze accounts samen onderaan**, in één uitklapper *N zonder
naam* — net als in de ledenlijst van een ploeg. Het gaat om gasten die een wedstrijd volgden via een
gastlink en om mensen die zich registreerden maar nooit verder geraakten. Elk zo'n account krijgt een
kort kenmerk, zodat je ze uit elkaar houdt, en wie als gast binnenkwam heet gewoon *Gast*.

Zoeken werkt er gewoon door: zit de persoon die je zoekt in dat hoekje, dan klapt het vanzelf open;
zoek je iemand anders, dan verdwijnt het.

**"E-mailadres niet bevestigd" staat niet meer op de dichtgeklapte regel bij *Alle gebruikers*.** Het
stond achter élk adres van iemand die zich nooit via de mail bevestigd heeft — en dat zijn er veel —
waardoor het de e-mail wegduwde en de lijst onrustig maakte. Het staat nu in de kaart zelf, die je
opent door op de naam te tikken. Daar hoort het ook: je hebt het nodig vlak vóór je iemand rechten
geeft, en dan sta je met die kaart open.

---

## v1.75.2

**Het merkje *(door jou gezet)* staat niet meer achter een naam.** Het moest tonen welke namen van jou
kwamen en welke uit iemands eigen registratie — maar dat is net de vraag die je stelt op het moment
dat je op *Naam wijzigen* tikt, en daar staat al met zoveel woorden wat hij zelf invulde. In de lijst
maakte het de regel alleen langer.

---

## v1.75.1

**Een naam die jij rechtzet, staat nu ook in de ledenlijst van zijn ploegen.** Bewaar je hem bij
*Alle gebruikers*, dan schrijft de app hem meteen door naar elke ploeg waar die persoon lid is — de
melding zegt hoeveel dat er zijn. Een ploegbeheerder ziet dus dezelfde naam als jij, zonder dat hij
iets moet doen.

**En hij blijft staan.** De app schrijft bij elke ploegkeuze de naam van een lid weg, en dat was tot
nu wat die persoon zélf bij het registreren invulde — jouw correctie verdween daardoor bij zijn
eerstvolgende aanmelding. Nu kijkt ze eerst of er een rechtgezette naam bestaat.

> Dit vraagt **geen** extra leesrechten. Een ploegbeheerder leest gewoon zijn eigen ledenlijst, zoals
> altijd. De lijst met rechtgezette namen zelf blijft voor jou alleen — anders kon iedereen met een
> account de namen van de hele app opvragen.

---

## v1.75.0

**De ledenlijst kan nu op achternaam.** Bovenaan staat een schakelaar *Op rol · Op achternaam*. "Op
rol" is wat het altijd was, met de ploegbeheerders eerst; "op achternaam" gebruikt dezelfde regel als
elke andere lijst in de app, dus je zoekt een naam altijd op dezelfde plaats.

**Als eigenaar kan je de naam van een gebruiker rechtzetten.** Bij *Alle gebruikers* staat onder elke
persoon de knop *Naam wijzigen*. Namen komen uit wat iemand zélf invulde bij het registreren, en daar
staat geregeld een roepnaam of niets. Jouw versie krijgt voorrang, ook nadat hij zich opnieuw
aanmeldt, en er staat *(door jou gezet)* bij zodat je het verschil ziet. Eén tik zet zijn eigen naam
terug.

> Dit verandert niets aan wat de gebruiker zelf in zijn profiel ziet, en niets aan de ledenlijst van
> een ploeg. Het is jouw naam bij dat account, voor je eigen overzicht.

**De tegel van je kind draagt een spelerskaart.** Een kaartje met een poppetje en twee regeltjes
ernaast. Het staafjesteken stond er vlak boven al op *Statistieken*, en twee keer hetzelfde onder
elkaar las slordig.

**En dat tekentje stond net iets te hoog naast de naam.** Het hing aan een tekstbasislijn met een
correctie erop, die naast een woord averechts werkt. Gemeten op de letters zelf, niet op de hokjes:
van een halve pixel te hoog naar precies op het midden. Geldt ook voor de tegel *Agenda*, die
dezelfde opmaak gebruikt.

Er hoort een nieuw stukje Firebase-regels bij (`userNames`). Zolang dat niet gepubliceerd is, blijft
*Alle gebruikers* gewoon werken en zegt het naamvenster dat opslaan nog niet lukt.

---

## v1.74.2

**De tegel met de naam van je kind draagt nu het statistieken-teken.** Er stond een shirt, en dat
betekent overal elders in de app "een speler op het veld" — achter deze tegel zitten cijfers. Dat het
hetzelfde teken is als de tegel *Statistieken* erboven, is hier net de bedoeling: je gaat naar
hetzelfde soort scherm, maar dan van één iemand. De naam houdt ze uit elkaar.

**En onder zijn naam staat enkel de positie, zonder de kant of de rol.** Er stond *Verdediger ·
Rechts*; dat is de volledige keuze zoals je ze bij spelersbeheer maakt. Als bijschrift onder een naam
is *Verdediger* wat je wil weten — de rest maakt de regel alleen langer.

---

## v1.74.1

**Geen twee keer "niet gekend" meer.** In het hoekje *zonder naam* is élke regel naamloos — dat er
geen naam en geen e-mailadres is, hoeft daar niet twee keer per regel te staan. Er staat nu wat die
persoon wél is: *Gast · volgt mee via een gastlink*, of *Onbekend lid · gast, of iemand die de app
nooit opende*.

**En elk zo'n regel draagt een kort kenmerk**, zoiets als `#a3f91c`. Zonder naam waren twee gasten
niet uit elkaar te houden — en bij *Eerder verwijderd* werd *toegang herstellen* dan gokken welke van
de twee je terugzet. Datzelfde kenmerk staat nu op allebei de plaatsen, en je kan er ook op zoeken.

---

## v1.74.0

**De ledenlijst is weer leesbaar.** Wie een gastlink gebruikt om een wedstrijd te volgen, wordt door
de app als gewoon lid ingeschreven — zo krijgt hij leesrecht op de wedstrijden — maar hij heeft geen
naam en geen e-mailadres. Die regels stapelden zich op tussen je echte leden, en het is er één **per
toestel**.

Ze staan nu dichtgeklapt onderaan onder **'N zonder naam'**, met de uitleg erbij dat het gasten zijn
of mensen die op een uitnodiging tikten zonder de app ooit te openen. Klap je het open, dan staat
elke regel er nog, met één knop: *Verwijderen*. Van iemand zonder naam kan je niet zinnig beslissen
of hij ploegbeheerder mag worden of bij welk kind hij hoort, dus die knoppen staan daar niet meer.

**En de teller vertelt de waarheid.** "15 kijkers" las als vijftien ouders met een account; er staat
nu *12 kijkers · 7 ploegbeheerders · 3 zonder naam*.

**Nieuwe gasten heten voortaan gewoon Gast.** Vanaf deze versie schrijft de app een merkje mee, zodat
de lijst niet meer hoeft te gokken op "geen naam". Voor wie er al staat, blijft die gok gelden — die
zijn achteraf niet meer te onderscheiden.

---

## v1.73.1

**De regel onder de naam van een speler klopt nu.** Daar stond *Rugnr. 7 · Middenveld*, en die twee
kwamen uit één willekeurige wedstrijd — de oudste van dat seizoen. Drie dingen zijn rechtgezet:

- **Geen rugnummer meer bij een ploeg die er geen gebruikt.** Het nummer komt uit de wedstrijden zelf,
  en die houden hun eigen kopie ook nadat je de nummers uitzette. Op een wedstrijdverslag is dat
  terecht — dat is de waarheid van dát verslag — maar op het seizoensoverzicht van een speler niet.
- **Het rugnummer is dat van zijn recentste wedstrijd**, niet van zijn eerste.
- **De positie is zijn voorkeurspositie uit de spelerslijst**, met dezelfde woorden als daar
  (*Verdediger · Rechts*). Staat er geen voorkeur ingevuld, dan zegt de app waar hij het vaakst stond:
  *Meestal Middenveld*. Zo lees je nooit een gok als een keuze.

---

## v1.73.0

**Ook een ploegbeheerder kan aan een speler gekoppeld worden.** Een trainer of afgevaardigde is vaak
zelf ouder. Aan wat hij mág zien verandert er niets — hij komt via de statistieken toch al bij elke
speler — maar zijn kind staat voortaan als tegel op zijn startscherm, één tik van de cijfers. De knop
*Koppel aan speler* staat nu bij elk lid, ook bij jezelf.

**Strafschoppen tellen mee bij "Hoe de doelpunten vielen".** Ze krijgen daar een eigen regel, bij de
ploeg én bij de speler. In het goal-venster hoef je er niets voor aan te tikken: een strafschop zegt
zelf hoe hij viel, dus de app weet het al. Daardoor telt hij ook als ingevuld — er valt niets aan te
vullen. Een gemiste strafschop is geen doelpunt en blijft er helemaal buiten.

---

## v1.72.1

**Bij de volgende start verschijnt er een melding over de koppeling met je kind.** Ze vertelt een
ouder dat hij de cijfers van zijn kind kan volgen en dat hij dat aan zijn ploegbeheerder moet vragen,
en ze zegt de beheerder waar de knop staat. Onderaan springt *Meer uitleg* naar het hoofdstuk *Als
kijker* van de handleiding.

Die melding ging tot nu **enkel naar wie ergens een ploeg of club beheert** — een bewuste keuze, want
ze gaat meestal over gereedschap dat een kijker toch niet heeft. Deze keer is het net omgekeerd: de
tekst is vóór de kijkers geschreven. Een melding kan daarom aangeven dat ze ook voor hen bedoeld is;
zonder dat merkje verandert er niets aan de oude regel.

---

## v1.72.0

**Een kijker kan gekoppeld worden aan een speler — een ouder aan zijn kind dus.** Bij *Leden* staat
naast elke kijker de knop **Koppel aan speler**. Je vinkt aan bij wie hij hoort; twee kinderen in
dezelfde ploeg mag. Onder zijn naam staat daarna wie hij volgt.

Op zijn startscherm verschijnt dan een tegel met de naam van zijn kind. Eén tik en hij staat op de
persoonlijke pagina: doelpunten, assists, speelminuten, gemiddelde per wedstrijd, winst-gelijk-verlies,
kaarten, keeperbeurten, hoe hij scoorde en de lijst van zijn wedstrijden.

Wat hij daar **niet** ziet: waarom iemand afgemeld was of niet kwam opdagen. Dat blijft
beheerdersgebied, zoals de notities. En hij ziet alleen de speler(s) waaraan hij gekoppeld is — voor
een andere speler loopt de weg dood, ook via de terugknop of een oude link.

Een kijker kan zichzelf niet koppelen; dat doet de ploegbeheerder (of de clubbeheerder).

> **Let op:** dit is een gordijn, geen slot. Een kijker krijgt de wedstrijden van de ploeg sowieso op
> zijn toestel — dat stond al zo in de handleiding onder *Gegevens en privacy*. De koppeling bepaalt
> wat de app hem toont, niet wat er technisch bij hem staat. Precies zoals de oogjes bij de
> statistieken.

Er hoort een nieuw stukje Firebase-regels bij (`teams/<id>/memberPlayers`). Zolang dat niet
gepubliceerd is, blijft de tegel gewoon weg en zegt het koppelvenster dat het nog niet lukt — er gaat
niets stuk.

---

## v1.71.0

**Op de pagina van een speler staat nu ook "Hoe hij scoorde".** Alleen wanneer je bij zijn
doelpunten invulde hoe ze vielen — anders staat er niets. Eronder staat over hoeveel van zijn
doelpunten het gaat: bij een handvol doelpunten zegt zo'n lijstje nog weinig, en dat hoor je te zien.
Strafschoppen blijven er ook hier buiten.

**Een kant die er niet is, valt weg.** Kreeg je ploeg nog geen tegendoelpunt, dan stond er *Tegen (0)*
met een streepje en *0 van 0 tegen* eronder. Dat blok toont nu enkel de kant waar ook echt iets staat.

**De handleiding vertelt nu ook hoe je bij een doelpunt zegt waar het vandaan kwam.** Bij *Live
wedstrijd bijhouden* staat het rijtje woorden onder het goal-venster, met wat er gebeurt als je het
overslaat of achteraf invult. Bij *Statistieken* staan het blok *Hoe de doelpunten vielen* en de
lijst per speler erbij.

---

## v1.70.1

**De meldingen over een lopende of openstaande wedstrijd volgen nu de ploeg waar je naar kijkt.**
Wie meerdere ploegen beheert, kreeg op élk startscherm de wedstrijden van alle andere ploegen erbij —
terwijl die door iemand anders bijgehouden worden en een half uur over tijd daar gewoon nog "bezig"
betekent.

Eén uitzondering blijft over alle ploegen heen staan: een klok die **onmogelijk** lang loopt, drie
keer de blokduur of minstens een uur boven op die duur. Dat is geen wedstrijd meer maar een
vergissing, en daar kijkt niemand anders naar. Zo blijft het vangnet bestaan waarvoor deze melding
ooit ploegoverschrijdend gezet is: een wedstrijd die een hele nacht doorliep zonder dat iemand ze zag.

De tweede melding — de klok staat stil, de wedstrijd is enkel nooit afgesloten — is voortaan puur van
je eigen ploeg. Daar vertekent niets aan de speelminuten; het is administratie van die ploeg.

---

## v1.70.0

**Bij de statistieken staat nu "Hoe de doelpunten vielen".** Het blok staat onder *Meeste assists* —
daar hoort het, want het is het "hoe" achter de doelpunten erboven. Twee lijstjes: *Gemaakt* en
*Tegen*, elk met een aantal en een balkje voor de verhouding. Het volgt de filters die er al staan,
dus "dit seizoen, competitie" werkt meteen.

Onderaan staat er hoeveel doelpunten het écht over gaat: *4 van 5 gemaakt, 3 van 4 tegen*. Zonder die
regel leest "Counter 5" als het volledige beeld terwijl het er misschien negen waren. Strafschoppen
blijven er helemaal buiten, ook uit dat totaal — die dragen geen woord, dus meetellen zou het cijfer
voorgoed doen onderschatten.

Het blok verschijnt alleen als je het ook invult, en staat standaard **dicht voor kijkers**: dit is
analyse voor de trainer. Met het oogje zet je het open.

**"Rebound" is erbij gekomen** in de lijst met woorden bij een doelpunt.

---

## v1.69.0

**Je kan bij een doelpunt zeggen hoe het viel.** Onderaan het goal-venster staat een rijtje woorden:
*Counter · Individuele actie · Collectieve aanval · Hoekschop · Vrije trap · Ingooi · Afstandsschot*.
Eén tik, of je laat het staan — het is optioneel en houdt je aan de zijlijn niet op. Nog eens tikken
op hetzelfde woord zet het weer af.

Het geldt voor **alle** doelpunten, ook die van de tegenstander: hoe je ze tegenkrijgt, zegt evenveel
als hoe je ze maakt. Bij een strafschop staat het er niet — die zegt zelf al hoe hij viel.

Achteraf invullen of aanpassen kan via het potloodje bij dat doelpunt. Het woord verschijnt achter het
doelpunt in het verloop, op het verslag en in de PDF, en het staat in de export. Op de kaart per kwart
bewust niet: die kolom is smal en zou breken. In het deelbericht ook niet — dat is voor de ouders.

Een doelpunt zonder keuze ziet er precies uit als voordien, en aan bestaande wedstrijden verandert er
niets.

---

## v1.68.1

**De kaart per kwart staat weer in gewone letters.** Het vet van v1.68.0 hoorde daar niet: op die
kaart is elke regel een doelpunt, dus dan valt er niets meer op. Het gekleurde streepje links zegt al
van wie het doelpunt is. In *Alle events* blijft het wél vet — daar staat een doelpunt tussen wissels,
kaarten en positiewisselingen, en dan helpt het.

---

## v1.68.0

**De doelpunten staan in het vet op de kaart per kwart.** Daar stonden ze in dezelfde letters als het
kwartnummer, de stand en de duur — terwijl ze de reden zijn dat je naar die kaart kijkt. De minuut
ervóór blijft klein en grijs.

**En in *Alle events* ook voor jezelf.** Dat stond er al vet, maar enkel voor een kijker: wie de
wedstrijd bijhield, kreeg een doelpunt in dezelfde letters als een wissel. Dezelfde tijdlijn hoort er
niet anders uit te zien naargelang wie kijkt.

**De minuut van een reeks positiewisselingen is aanpasbaar.** Het venster van hierboven had als enige
geen minuutveld. Verzet je ze naar een moment waarop er een andere ploeg op het veld stond — vóór een
wissel van dat blok — dan zegt de app dat en verandert er niets.

---

## v1.67.0

**Positiewisselingen tijdens een kwart kan je nu rechtzetten.** Naast die regel in het verloop staat
een potloodje. Je krijgt het veld zoals het er op dát moment bij stond — dus ná de wissels van dat
kwart — en je zet iedereen op zijn plek, net zoals bij de opstelling van een deel. De app rekent zelf
uit welke ruils daarvoor nodig zijn.

Voordien kon dat niet. Een regel met meerdere positiewisselingen had alleen een kruisje, en opnieuw
ingeven liep dood: *Event toevoegen → Positiewissel* vertrekt van het veld bij de **start** van het
blok, dus wie pas tijdens dat kwart inviel, stond er niet eens op.

Wie er speelt verandert in dit venster niet, enkel waar ze staan — daarom staat er geen bank bij. De
rechtgezette wisselingen blijven op hetzelfde moment staan, dus met hetzelfde minuutgetal ervoor, en
de keeperminuten volgen mee. Een herschikking in de **pauze** hoort bij de opstelling van dat deel en
zet je recht met het potloodje bij *Startopstelling*, zoals voordien.

---

## v1.66.0

**Een vast knopje "Gespeeld" naast het filterteken bij de wedstrijden.** Eén tik en je ziet enkel de
gespeelde wedstrijden; nog een tik en alles staat er weer. Voordien zat die keuze drie tikken diep in
het filterpaneel.

Het knopje verschijnt alleen als er ook echt gespeelde wedstrijden zijn. Het is geen apart filter maar
dezelfde keuze op status, dus de teller "x van y", het paneel en *Filter wissen* blijven kloppen — en
kies je in het paneel iets anders bij Status, dan gaat het knopje vanzelf weer uit.

---

## v1.65.0

**"WM Cup" is een echte soort wedstrijd geworden.** Ze staat in de keuzelijst onder Beker en boven
*Andere…*, en daarmee ook als eigen filter bij de wedstrijdenlijst en de statistieken.

De keuzelijst stond tot nu op **drie** plaatsen in de code: één keer centraal en twee keer
uitgeschreven, in de nieuwe-wedstrijdwizard en in het bewerkformulier. Die twee kopieën zijn weg — een
nieuwe soort verscheen anders wel in de filters maar niet in het menu waar je ze moet kunnen kiezen.

Let op bij bestaande wedstrijden: de app vergelijkt de soort **exact**, hoofdletters inbegrepen. Wie
via *Andere…* "WM CUP" had ingevuld, blijft onder *Andere* staan tot die tekst gelijkgezet is met de
lijst.

---

## v1.64.0

**Een naam rechtzetten kan nu ook op een gespeelde wedstrijd.** *Namen, nummers & notities* stond enkel
in het bewerkmenu van een geplande wedstrijd, en daar kom je niet meer bij zodra ze gespeeld is —
terwijl een naam rechtzetten juist dan aan de orde is. Het staat nu ook in het bewerkmenu van een
verslag. Het raakt enkel die ene wedstrijd; het rooster van je ploeg blijft ongewijzigd.

**En bij het koppelen van een losse naam vraagt de app welke naam blijft staan.** Wie als "Theo"
ingetikt was, bleef na het koppelen "Theo" heten terwijl de kern "Théo Leytens" zegt. Verschillen de
twee namen, dan krijg je nu de keuze: de naam uit de kern overnemen, of laten staan wat er genoteerd
is — soms is dat met opzet een roepnaam. De koppeling zelf gebeurt hoe dan ook.

---

## v1.63.3

**Positiewisselingen van hetzelfde moment vielen soms toch uiteen in twee regels.** De tijdlijn vouwde
ze samen wanneer ze in dezelfde hele minuut vielen, en dat is iets anders dan kort na elkaar: op 53:48
en 54:06 liggen twee wisselingen achttien seconden uit elkaar en tóch in twee verschillende minuten.
Eén herschikking stond dan als twee regels onder elkaar, met hetzelfde minuutgetal ervoor.

Ze vouwen nu samen binnen een venster van **45 seconden**, gerekend vanaf de eerste wisseling van de
reeks. Twee wisselingen met twee minuten ertussen blijven dus gescheiden, en een reeks kan niet stap
voor stap aangroeien tot iets wat minuten overspant. Een gewone wissel tussen twee positiewisselingen
breekt de reeks nog altijd, want een reeks wordt doorgerekend om per speler zijn eindplek te vinden en
dat klopt niet meer zodra er iemand van het veld gaat.

---

## v1.63.2

**Winst, gelijk en verlies staan weer even breed.** In de samenvatting bovenaan de statistieken stonden
vier vakjes op één regel. Op een telefoon passen er maar drie, dus viel *Verlies* alleen op een tweede
regel en rekte het daar over de volle breedte — het somberste cijfer kreeg het grootste vak. **Gespeeld**
staat nu bewust alleen bovenaan, en de drie uitslagen delen de regel eronder in gelijke stukken. De
indeling hangt daarmee ook niet meer af van de schermbreedte.

---

## v1.63.1

**De kaart met de stand per kwart nog eens bijgesteld.** De blokduur stond sinds de vorige versie onder
het kwartnummer, maar het potloodje ernaast is een knop van een vingertop groot en die tilde de hele
rij op: een kwart met één doelpunt werd links hoger dan zijn eigen inhoud. De duur staat weer rechts
als eigen kolom, zo breed als ze nodig heeft. Daardoor is de linkerkant weer twee regeltjes, is een rij
zo hoog als haar doelpunten, en eindigt de doelpuntenkolom vóór de rand in plaats van ertegen.

---

## v1.63.0

**Wie de wedstrijd bijhield staat nu op het verslag.** Bij de wedstrijdinfo, en ook op de PDF en in het
exportbestand, staat **Bijgehouden door** met de naam van wie langs de lijn meetikte. Die wordt
vastgelegd bij de aftrap; een wedstrijd die je achteraf invulde krijgt geen naam, want daar hield
niemand ze bij. De naam zelf wordt bij de wedstrijd bewaard, zodat ook een kijker ze ziet.

**De PDF begon vaak met een bijna lege eerste pagina.** De velddiagrammen werden altijd op de volle
paginahoogte geschaald, ook wanneer er onder de selectie nog maar een deel van de pagina over was. Zo
kwam een rij van twee velden 28 punten tekort en sprong het hele blok naar pagina 2, met de selectie
alleen achter op pagina 1. De diagrammen volgen nu de ruimte die er op die pagina nog is, met een
ondergrens zodat een veld nooit onleesbaar klein wordt. Alle rijen houden dezelfde maat.

**De kaart met de stand per kwart is opnieuw ingedeeld.** De kolom met de blokduur eiste alle ruimte op
voor drie woorden, terwijl de doelpunten zich met de rest moesten behelpen. De duur staat nu onder het
kwartnummer en de doelpunten krijgen de breedte. Daarbij:

- een **gekleurd streepje** links van elk doelpunt: groen voor ons, rood voor de tegenstander;
- de spelersnamen staan er **verkort** zoals op het veld ("Ben H.") in plaats van voluit. Overal
  elders — tijdlijn, deelbericht, PDF, export — blijft de volledige naam staan.

---

## v1.62.0

**Een kijker ziet nu de klok van een lopende wedstrijd.** Die stond enkel op het tabblad *Wedstrijd*,
en juist dat tabblad bestaat niet voor een kijker — hij wordt er meteen van afgeduwd. Hij zag dus wel
de stand en "Kwart 2 van 4", maar nergens hoe ver dat kwart stond.

De klok staat bij hem onder de scorekaart, op allebei zijn tabbladen (Opstelling en Verloop), met het
voortgangsbalkje en het opschrift **PAUZE** wanneer de klok stilstaat. De schakelaar tussen **Optellen**
en **Aftellen** staat er ook: die keuze geldt enkel op zijn eigen toestel en raakt de wedstrijd niet.

Bij een afgesloten wedstrijd valt de klok weg — daar staat "Afgelopen", en een bevroren klok voegt
daar niets aan toe.

**En vóór de aftrap staat er geen dood veld meer.** Start je een wedstrijd maar loopt de klok nog niet,
dan kreeg je op het tabblad *Opstelling* een veld waar niets aan te tikken viel. Het kaartje **Wissel**
sprong er wel naartoe, maar daar viel niets te doen — en wisselen kan op dat moment ook niet, want er
is nog geen minuut gespeeld.

Daar staat nu bij wat je wél kan: **Startopstelling aanpassen**, het venster waarin je de spelers
verzet of iemand van de bank laat aftrappen. Zolang de wedstrijd niet begonnen is, heet dat kaartje op
het wedstrijdscherm ook **Opstelling** in plaats van Wissel.

---

## v1.61.1

**Een pagina van de wedstrijdvoorbereiding kon stil wegvallen.** Bij het uitpakken van een PDF knipt
de app eerst de witruimte achteraan weg — tussen de gegevens en het eindwoord staat altijd een
regeleinde. Eindigt de ingepakte pagina zelf op een spatie, dan werd die mee weggeknipt, en met één
byte te weinig weigert het uitpakken. Op zo'n blad viel de middelste pagina weg, met de wissels van
15', 30' en 45' erin. Of het gebeurt hangt volledig van het toeval af: hetzelfde blad van een andere
wedstrijd las wél goed.

De app gebruikt nu eerst de lengte die in het bestand zelf vermeld staat, en gaat pas daarna gissen.

**En ze leest niet meer door met een halve voorbereiding.** Lukt een pagina toch niet, dan stopt het
inlezen met de melding welke pagina ontbreekt. Voordien kreeg je gewoon de selectie en de
startopstelling, en verdwenen de wissels van die pagina zonder één woord — op het scherm was dat niet
te zien.

---

## v1.61.0

**Wie twee wedstrijden van dezelfde speeldag meespeelde, krijgt dat nu ook te zien.** Een speeldag kan
uit meer dan één wedstrijd bestaan: twee ploegen die tegelijk spelen, een zaterdag en een zondag, of
een wedstrijd die uitgesteld werd naar de woensdag erna. Wie er twee van meespeelde, kreeg tot nu
evenveel krediet als wie er één speelde — bij **Geselecteerd** stond er dan 7/7 terwijl hij acht keer
opgeroepen was.

Zo'n speeldag weegt voortaan **per speler**: twee gespeeld is 2 van de 2, één gespeeld is 1 van de 1,
en niet gekozen is 0 van de 1. Dat laatste blijft bewust één gemiste dag en geen twee — je bent die
ronde niet gekozen, en dat is één keuze van de trainer. Zo maakt het ook niet meer uit of die twee
wedstrijden op zaterdag en zondag vallen dan wel op zondag en een uitgestelde woensdag.

Het percentage verandert enkel voor wie echt twee wedstrijden van dezelfde speeldag speelde; voor alle
anderen blijft alles staan zoals het stond.

---

## v1.60.2

**De spelerspagina klopt nu ook wanneer je hem opent bij de ploeg waar hij kwam helpen.** Een gast
zag daar zijn eigen ploeg staan als *Ook gastspeler bij* én als *Carrière — eerder bij*, terwijl hij
daar gewoon in de kern zit en nooit verhuisd is. Beide blokken waren geschreven vanuit het standpunt
"dit is zijn eigen ploeg".

Er zijn nu drie duidelijk gescheiden blokken. **Eigen ploeg** — waar hij thuishoort, te zien vanaf een
ploeg waar hij als gast meespeelde. **Ook gastspeler bij** — waar hij ging helpen. **Carrière — eerder
bij** — enkel na een echte overzetting. Het verschil wordt afgelezen aan twee dingen die de app al
bewaarde: of hij in die wedstrijd als gast genoteerd staat, en of het om dezelfde plek in dezelfde
kern gaat.

---

## v1.60.1

**Een gastoptreden stond twee keer op de spelerspagina.** Wie één keer bij een andere ploeg van de
club meespeelde, zag die wedstrijd zowel onder *Ook gastspeler bij* als onder *Carrière — eerder bij*.
Dat tweede blok is bedoeld voor spelers die echt verhuisd zijn via "Speler overzetten", maar het
herkende een gastoptreden niet als zodanig. Een wedstrijd waarin iemand als **gast** genoteerd staat,
telt daar niet meer mee.

---

## v1.60.0

**Een losse naam in een verslag alsnog aan de juiste speler hangen.** Zette je iemand bij met *Speler
van een andere ploeg*, dan wist de app meteen wie het was. Tikte je de naam in met *Losse speler*, dan
bleef hij voor de app een aparte persoon — en kwam die wedstrijd nooit op zijn eigen spelerspagina
terecht. Achteraf viel daar niets meer aan te doen.

In het menu **Bewerken** van een verslag staat nu **Speler koppelen**. Het venster toont de namen in
die wedstrijd die aan niemand hangen; je kiest er een, dan de ploeg (je eigen kern of een andere ploeg
van je club) en de juiste speler. De naam in het verslag blijft staan zoals ze genoteerd is — enkel de
koppeling wordt gelegd. Blijkt het iemand uit je eigen kern, dan verdwijnt het merkje *gast*.

Het item staat er alleen wanneer er in die wedstrijd ook echt een losse naam staat.

---

## v1.59.1

**"Geselecteerd" telde een gemiste speeldag niet mee wanneer die vóór de eerste wedstrijd van je
filter viel.** De app rekent een speler pas mee vanaf de eerste wedstrijd waarin hij voorkomt — zo
krijgt wie in januari bij de ploeg komt september niet als gemist. Dat startpunt werd alleen gezocht
binnen de wedstrijden die je filter toonde. Stond je op *Competitie* en speelde een speler eerst enkel
vriendschappelijke wedstrijden mee, dan gold zijn eerste competitiewedstrijd als zijn begin, en viel
elke competitiespeeldag daarvóór weg.

Gemeten op een echte ploeg: een speler die op 22 augustus al meespeelde, niet gekozen werd voor
speeldag 1 en wel voor speeldag 2, stond op **1/1 (100%)** in plaats van **1/2 (50%)**.

Het startpunt komt nu van alle wedstrijden van die ploeg in dat seizoen. De noemer blijft wél de
speeldagen binnen je filter: kijk je naar de competitie, dan tellen enkel competitiespeeldagen mee.
Dezelfde rechtzetting op de detailpagina van een speler, zodat die twee schermen hetzelfde
percentage geven.

---

## v1.59.0

**Winst, gelijk en verlies per speler.** Op de detailpagina van een speler staat er een derde rij
cijfers bij, met dezelfde woorden en kleuren als de samenvatting van de ploeg bovenaan de
statistiekenpagina. Geteld over de wedstrijden waarin hij **effectief speelde** — niet over de
wedstrijden waarvoor hij enkel geselecteerd was — en met dezelfde regel als overal elders: een
gewonnen strafschoppenreeks telt als winst. Onder de cijfers staat waarover ze gaan, en of er
wedstrijden buiten vallen omdat er geen uitslag van bijgehouden is.

---

## v1.58.0

**De blokduur van een gespeelde wedstrijd is nu ook nog aan te passen.** Stond een wedstrijd als
*4 × 15 min* geregistreerd terwijl er *4 × 20* gespeeld is, dan kon je dat achteraf nergens meer
rechtzetten: het aantal blokken en de duur verdwenen samen uit **Info bewerken** zodra er gespeeld
was. De duur staat er nu weer, het aantal blokken blijft vast — daaraan raken terwijl er al kwarten
gespeeld zijn, laat blokken zonder kloktijden achter.

De duur die je daar zet, is de **voorziene** lengte van een blok. Ze staat zo op de PDF, en ze bepaalt
mee hoe de minuut bij elke gebeurtenis gelezen wordt: een doelpunt dat als *15'+4'* stond, leest na de
omzetting naar 20 minuten als *19'*. De **speelminuten per speler** veranderen er niet door — die
komen uit de klok van elk blok. Liep een blok in werkelijkheid anders, dan blijft het pennetje bij dat
blok op het verslag de juiste weg: dat verschuift de gebeurtenissen en de speelminuten wél mee.

---

## v1.57.0

**Eén bepaalde kijker een wedstrijd niet laten zien.** Tot nu gold zichtbaarheid voor alle kijkers
samen, en enkel zolang een wedstrijd nog gepland stond. Het oogje in de kopregel opent nu een venster
met twee schakelaars: *alle kijkers* (wat er al was) en *per kijker*. Zet je daar iemand uit, dan staat
die wedstrijd nergens meer in zijn app — niet in de lijst, niet te openen, ook niet achteraf als
verslag, en ook niet meer in zijn seizoenscijfers. Hij krijgt daar geen melding van en ziet niet dát
er iets weg is.

Het werkt in elke fase: vóór, tijdens en na de wedstrijd. Het oogje staat daarom ook in de kopregel
van het lopende wedstrijdscherm, en hetzelfde venster zit in het menu **Bewerken** van een geplande én
van een afgewerkte wedstrijd.

**Enkel de eigenaar van de app** kan iemand per persoon uitzetten. Een ploegbeheerder ziet in dat
venster alleen de schakelaar voor alle kijkers, precies zoals voordien. Het staat ook bewust **niet in
de handleiding**: die is voor iedereen leesbaar, en een gordijn dat zichzelf aankondigt is geen
gordijn.

**Wat dit niet is: een slot.** In de databank zijn de wedstrijden van een ploeg leesbaar voor elk lid
van die ploeg; dat is één regel voor de hele ploeg. Het uitzetten gebeurt dus op het toestel van de
kijker zelf. De app gooit de wedstrijd daar wel echt van het toestel af in plaats van ze enkel te
verbergen, en er staan gebruikerscodes in het lijstje en geen namen — maar wie technisch aangelegd is
en bewust gaat zoeken, kan zo'n wedstrijd alsnog vinden. Hoort iemand er echt niet meer bij, dan
blijft *Verwijderen* bij Leden de juiste weg.

---

## v1.56.0

**De statistieken openen op alle wedstrijden van dit seizoen.** Tot nu sprong de soortfilter meteen op
*Competitie*, wat een beker- of oefenmatch stil buiten de cijfers hield zonder dat je daarom vroeg. Je
ziet nu standaard alles wat je ploeg dit seizoen gespeeld heeft.

Naast de filterkaartjes staat een extra kaartje **Competitie**: één tik en je ziet enkel de
competitiecijfers, nog een tik op **Alle wedstrijden** en je bent terug. Datzelfde kaartje staat ook op
de detailpagina van een speler. Het verschijnt enkel wanneer er in dat seizoen ook echt
competitiewedstrijden zijn — behalve wanneer de filter er al op staat, want dan is het net de weg
terug.

---

## v1.55.0

**Een achterlopend toestel kan een gespeelde wedstrijd niet meer leegmaken.** Op 15 september viel een
afgesloten wedstrijd van U11IP terug op *niet afgesloten*, met een leeg verslag. Wat er gebeurde: een
toestel had die wedstrijd nog in de voorbereidingsfase staan, kreeg ploegbeheerder-rechten, en duwde
die versie door — geen blokken, geen startopstelling, en een spelerslijst waarin elke speler een nieuw
kenmerk droeg. De 44 gebeurtenissen bleven bewaard, maar verwezen naar spelers die niet meer in de
lijst stonden. Vandaar een verslag zonder doelpuntenmakers, zonder speelminuten en zonder opstelling.

Er staan nu twee wachters op:

- **Een wedstrijd zonder blokken overschrijft er geen mét blokken.** Neem je een blok écht terug (met
  'Opnieuw beginnen' of 'Toch nog niet gestart'), dan merkt de app elke gebeurtenis die daarbij
  wegvalt — daaraan herkent ze het verschil tussen een bewuste terugname en een toestel dat achterloopt.
  Een echte terugname gaat dus gewoon door.
- **De spelerslijst van een ander toestel wordt niet overgenomen** wanneer de gebeurtenissen daardoor
  naar niemand meer zouden verwijzen. Het zijn dezelfde spelers; alleen hun kenmerk verschilt. Een
  speler die er bij de ander echt bij gekomen is, komt nog gewoon mee.

---

## v1.54.0

**'Locatie' is gesplitst in 'Adres' en 'Terrein'.** Er was één vrij tekstveld voor allebei, en dat
werkte tegen zichzelf: wie er een adres in zette, kon er geen terrein meer bij kwijt, en omgekeerd.

- **Adres** — straat, nummer en gemeente. Het staat nu meteen onder **Thuis of uit**, want bij een
  uitmatch is "waar moet ik naartoe" het eerste wat je invult en het eerste wat een ouder wil weten.
- **Terrein** — "terrein 2", "kunstgras B". Dat staat bij de details, want dat heb je pas ter plaatse
  nodig.

Wat er vandaag in je wedstrijden staat, blijft staan en heet voortaan **Adres**. Er verhuist dus
niets. Stond er bij jou een terreinnaam in, dan verplaats je die zelf naar het nieuwe veld.

**De wedstrijdpagina van de bond vult nu allebei.** Het adres van het complex stond daar altijd al op,
maar kwam nergens in je wedstrijd terecht — je zag het alleen even op het ophaalscherm. Nu neemt de
app de naam van het complex met straat en gemeente over als **Adres**, en de terreincode als
**Terrein**.

---

## v1.53.1

**Een ploeg uit de prullenmand komt weer netjes bij haar club terecht.** Zette je een verwijderde
ploeg terug, dan stond ze wél weer in je ploegkeuzescherm maar niet in **Clubbeheer** — en dus was ze
nergens te archiveren of te verwijderen.

Oorzaak: een ploeg staat op twee plaatsen. Bij de ploeg zelf staat bij welke club ze hoort, en bij de
club staat een lijstje van haar ploegen. Verwijderen haalde de ploeg netjes uit dat clublijstje, maar
terugzetten schreef ze er niet in terug. Dat gebeurt nu wel.

**En een ploeg die al zo vastzat, is met één tik recht te zetten.** In App-beheer → Alle gebruikers
staat onderaan het blokje **'Ploegen zonder leden of los van hun club'**. Een ploeg die van haar club
losgeraakt is, staat daar nu bij — met de knop **'Terug in de club'**. Daarna vind je ze gewoon weer in
Clubbeheer, waar je haar kan archiveren of verwijderen.

Dat blokje keek voorheen of de app de clubnaam van een ploeg kénde. Dat is net niet dezelfde vraag:
een losgeraakte ploeg draagt die naam gewoon nog mee, en viel er daardoor doorheen. Nu telt of de club
haar in haar ploegenlijst heeft staan.

---

## v1.53.0

**Een gespeelde wedstrijd op slot.** Rechts bovenaan een afgesloten verslag staat nu een **slotje**.
Tik het aan en alle bewerkknoppen verdwijnen: de potloodjes, de kruisjes, 'Bewerken', '+ Event
toevoegen', 'Man v/d match' en 'Wedstrijd verwijderen'. Handig voor een verslag dat af is en dat je
nog vaak opent om iets op te zoeken — een misklik verandert er dan niets meer aan.

Het is een rem voor jezelf, geen slot op de gegevens: **dezelfde tik zet het weer open**. Wat je te
zien krijgt blijft volledig — je wedstrijdnotities, de spelernotities en de hele tijdlijn staan er
gewoon — en **Delen**, **PDF** en **Export** blijven werken. Voor een kijker verandert er niets: die
kon toch al niets wijzigen, en die ziet het slotje dus ook niet. Vergrendelen kan pas zodra de
wedstrijd afgesloten is.

**In het Bewerken-menu staat 'Info bewerken' nu bovenaan**, in plaats van 'Event toevoegen'. Dat is
veruit het vaakst waarvoor je dat menu opent.

**'Heropenen' is mee naar dat menu verhuisd.** De knop stond naast 'Bewerken' — en bij een wedstrijd
zonder uitslag zelfs twee keer — waar ze een derde van een rij innam voor iets dat je zelden doet.

---

## v1.52.1

**Eén keer terug volstaat weer na het kiezen van een ploeg.** Koos je een ploeg en veegde je daarna
terug, dan kwam je op hetzelfde scherm uit en moest je een tweede keer terug voor je op het
ploegkeuzescherm stond.

Oorzaak: de clubgegevens van een ploeg (naam, logo, kleurthema) komen een tel na het openen binnen uit
de cloud. Die staan in de kop van het scherm, dus dat moet opnieuw getekend worden — maar de app deed
dat door opnieuw naar het beginscherm te *navigeren*, en de browser noteert dat als een extra stap.
Kwam het logo apart binnen, dan waren het er zelfs drie. Het scherm wordt nu gewoon hertekend.

---

## v1.52.0

**"Alle gebruikers" is nog één lijst: per gebruiker.** De schakelaar *Per ploeg / Per gebruiker* is
weg. Je krijgt één kaart per persoon, met daarin de ploegen waar hij bij zit en zijn rol per ploeg —
de vraag die je aan de telefoon stelt is toch bijna altijd "wat ziet díe persoon nu eigenlijk?".

De aparte sectie **Accounts zonder ploeg** verdwijnt daarmee ook: die mensen staan nu gewoon tussen de
andere kaarten, met het merkje **geen ploeg**.

Onderaan komt er één blokje bij: **Ploegen zonder leden of zonder club**. Dat zijn de twee gevallen
die anders nergens meer te zien zouden zijn — een lijst per persoon bevat geen ledenloze ploeg, en een
ploeg zonder club staat ook niet in Clubbeheer. Het blokje verschijnt alleen als er zo'n ploeg is.

---

## v1.51.0

**"Alle gebruikers" verwijdert geen ploegen meer.** Bij elke ploeg stond een rode knop
**Verwijderen**, en die zat in dezelfde balk die je aantikt om de ploeg open te klappen — één vinger
naast het pijltje en je stond in het verwijderscherm van een hele ploeg. Die knop is weg. Een ploeg
verwijderen doe je bij **Clubbeheer**, naast **Archiveren**, waar de twee samen horen.

Zit een ploeg in géén enkele club, dan staat ze ook niet in Clubbeheer. Zo'n ploeg blijft hier wel
zichtbaar en zegt er nu zelf bij dat ze in geen club zit — dan weet je dat er iets recht te zetten
valt.

**Rangschikken op naam of op laatst actief.** Een nieuwe schakelaar **'Op naam' / 'Op laatst
actief'**, die in allebei de indelingen werkt: bij *Per ploeg* binnen elke ploeg, bij *Per gebruiker*
over de hele lijst, en ook bij *Accounts zonder ploeg*. Wie geen datum heeft, staat onderaan — "laatst
actief" bestaat pas sinds v1.19.0, dus een leeg veld betekent "sindsdien niet meer geopend", niet
"nooit gebruiker geweest".

De ploegbeheerders stonden binnen een ploeg altijd bovenaan; die vaste volgorde vervalt nu je zelf
kiest waarop je sorteert. Naast elke naam staat nog altijd of het een ploegbeheerder of een kijker is.

**De ploegen staan alfabetisch**, eerst op club en dan op ploegnaam. Ze stonden in de volgorde waarin
de databank ze teruggaf, en dat is voor wie zoekt gewoon willekeur.

---

## v1.50.0

**De wedstrijden van een tornooi staan nu op uur.** Ze worden gesorteerd van eerst te spelen naar
laatst, ongeacht in welke volgorde je ze hebt toegevoegd. Voordien werd alleen naar de datum gekeken,
en die is op een tornooidag voor alle wedstrijden dezelfde — dus stonden ze in de volgorde waarin je
ze had ingevoerd.

**Wat gespeeld is, schuift naar onderaan** onder een eigen kopje **'Gespeeld'**. Bovenaan staat
**'Nog te spelen'**: dat is waar je op een tornooidag naar kijkt. Is er nog niets gespeeld, of is
alles gespeeld, dan blijft het één lijst onder 'Wedstrijden'.

Een wedstrijd zonder uur komt achteraan die dag; vul je bij geen enkele wedstrijd een uur in, dan
blijft de lijst staan zoals ze stond. Een **geannuleerde** wedstrijd is niet gespeeld en blijft dus
op zijn uur staan.

Dezelfde volgorde geldt nu ook in het **tornooiverslag**, in het gedeelde bericht en in beide **PDF's**
(tornooiplan en tornooiverslag). Die nummeren de wedstrijden van de dag ("wedstrijd 3"), en die
nummering volgde de oude volgorde — nu verwijst ze overal naar dezelfde wedstrijd.

---

## v1.49.0

**De bank staat nu ook in het venster van de startopstelling.** Tot nu kon je bij de aftrap alleen
spelers verplaatsen; wie op de bank zat, stond er niet bij. Nu wel: tik iemand van de bank en dan een
speler op het veld, en ze wisselen — dezelfde bediening als bij de opstelling van een later kwart.
Het menu-item heet daarom **'Startopstelling aanpassen'** in plaats van 'herplaatsen'.

De speelminuten verhuizen mee, over de hele wedstrijd. De kwarten waarin je zelf een opstelling koos,
blijven eruitzien zoals ze eruitzagen; een kwart dat 'zoals het vorige' overnam, volgt je correctie.
Botst het met een wissel die later tijdens het spel gebeurde, dan zegt de app welke en verandert er
niets.

Twee kleinere dingen erbij:

- Haal je iemand uit een opstelling die nog een **kaart, een doelpunt of iets anders op zijn naam**
  heeft staan, dan waarschuwt de app daarvoor. Er wordt niets geweigerd en niets gewist — je krijgt
  te horen dat het er nog staat, zodat je het zelf kan nakijken.
- In het venster van een kwart stond een speler zonder plek tegelijk bij **Bank** én bij **Nog te
  plaatsen**. Dat is nu één plaats.

---

## v1.48.0

**Een event toevoegen bij het juiste kwart, in één klik.** Onderaan elk deel in de
eventlijst van een wedstrijd staat nu een knop **"+ Event toevoegen"**. Die opent
hetzelfde venster als voorheen, maar met dát deel al gekozen. De oude weg (Bewerken →
"Event toevoegen") blijft bestaan en opent nog altijd op het laatste deel.

Waarom: om een gemist doelpunt of een kaart uit kwart 2 na te dragen, moest je eerst
het bewerkmenu zoeken en dan in het venster het deel omzetten — terwijl je al bij dat
kwart in de lijst stond.

De knop staat er niet bij de groep "Overig" (events zonder deel), niet voor kijkers, en
niet op de afdruk of in de PDF.

---

## v1.47.0

**Ook de aftrap is nu recht te zetten, ook als er al gewisseld is.** Daarmee werkt het potloodje
overal hetzelfde: elk blok, de aftrap incluis.

"Startopstelling herplaatsen" weigerde tot nu zodra er één wissel of positiewissel gelogd was, en dat
was terecht — het venster schreef alleen de nieuwe plaatsen weg en rekende de rest van de wedstrijd
niet opnieuw door. Sinds v1.46.0 bestaat dat doorrekenen wel, dus het slot kon eraf.

Een verlegging van de aftrap **loopt door de hele wedstrijd**: zet je de rechtsachter en de centrale
verdediger om, dan stonden ze zo van begin tot eind. Wat een later blok zelf nog verzette, blijft
staan. En de speelminuten bewegen niet — dit venster verandert alleen plaatsen, nooit wie er speelt.

Het venster opent nu ook met de opstelling van de **aftrap** in beeld. Dat leek al zo, maar zodra er
gewisseld was toonde het de plaatsen van het láátste blok.

**Twee fouten die alleen een grote testreeks vond.** Een speler die in een blok een rode kaart kreeg
of naar huis ging, verdween uit de opstelling van dát blok — terwijl hij het gewoon begonnen was en er
minuten van speelde. Dat gebeurde bij de aftrap (hij viel uit de startopstelling) en bij een later
blok (hij verloor zijn minuten: 23 werd 15). De app vroeg zich af of iemand *nog* mocht meedoen,
terwijl de vraag is of hij er bij de **start van dat blok** stond.

---

## v1.46.4

**Terugvegen sluit nu het venster dat open staat.** Stond er een venster open — bijvoorbeeld dat van
een doelpunt tijdens een wedstrijd — en veegde je terug, dan ging het scherm eronder terug terwijl het
venster bleef staan. Je stond dan op het verslag met het doelpuntvenster van een lopende wedstrijd nog
voor je neus.

Nu doet de terugveeg wat je bedoelt: het venster gaat dicht en je blijft waar je was. Een tweede keer
vegen brengt je pas naar het vorige scherm. Bij een bevestigingsvenster geldt terugvegen als
**annuleren** — er gebeurt niets.

Op een telefoon is dat de enige terugknop die er is, dus dit was geen kleine hinder.

---

## v1.46.3

**Een "wat is er nieuw"-melding.** Sinds v1.26 kregen de gebruikers niets meer te horen, en er is
intussen veel veranderd aan het wedstrijdscherm — dat gaan ze merken. De melding heeft twee punten:
de opstelling per kwart achteraf aanpassen (vooraan, want dat is het nieuwe gereedschap), en het
opgeruimde wedstrijdscherm met de bevestiging na elke registratie.

Ze verschijnt alleen bij wie de app al gebruikte: "nieuw sinds vorige keer" slaat nergens op bij een
eerste installatie.

---

## v1.46.2

**"Dit botst met een latere wissel" kwam veel te vaak.** Tim liep er bij een echte wedstrijd tegenaan
en stelde meteen de juiste vraag: *"zou dat een wissel in de pauze zijn, die dan irrelevant wordt?"*
Dat was het.

Een pauzewissel is geen gebeurtenis — hij **is** de opstelling van dat kwart. De app behandelde hem
als een echte wissel die geldig moest blijven, en weigerde dus je correctie in kwart 2 omdat een
pauzewissel van kwart 4 "niet meer kon". Die had gewoon herrekend moeten worden.

**Nu houden de latere kwarten hun uitkomst.** Zet je kwart 2 recht, dan blijft kwart 4 eruitzien zoals
het eruitzag — de app schrijft de wijzigingen op die grens zelf opnieuw. Geen weigering meer.

**Een kwart dat erfde, blijft erven.** Had een kwart geen eigen opstelling (je koos daar "zoals het
vorige kwart"), dan volgt het je correctie mee. Anders zou de app daar wissels verzinnen om een oude
toestand te bewaren die je nooit gekozen had.

De waarschuwing bestaat nog wel, maar alleen voor wat ze hoort te zijn: een echte wissel **tijdens het
spel** die tegenstrijdig wordt. En staat er in een later kwart iemand die de wedstrijd toen al
verlaten had, dan zegt de app dat erbij in plaats van hem stil te laten staan.

---

## v1.46.1

**Een potloodje op de "Startopstelling"-regel in de eventlijst.** Dezelfde ingang als hierboven, maar
op de plek waar je het ziet: in het verloop staat per kwart één samengevouwen regel met de opstelling
van dat kwart, en die krijgt nu een potlood — precies zoals elk ander event in die lijst. Eén tik en
je zet die opstelling recht.

Er staat geen kruisje naast: een opstelling wég maken betekent niets, je zet ze recht. Een kijker ziet
het potlood niet, en op een afdruk staat het er niet.

Bij **kwart 1** opent het potlood de aftrap, en die houdt zijn bestaande regel: zodra er gewisseld is,
kan de startopstelling niet meer herplaatst worden. Je krijgt dan de uitleg te zien in plaats van een
venster.

---

## v1.46.0

**De opstelling van een kwart is achteraf recht te zetten.** Koos je bij de start van een kwart per
ongeluk "zoals het vorige kwart", dan stond die opstelling verkeerd in het verslag en was ze niet meer
te herstellen — behalve met drie handelingen per speler, waarvan er één achter een knop zat die
niemand vindt.

In het verslag, achter **Bewerken**, staat nu **"Opstelling van een deel rechtzetten"**. Je kiest het
kwart, ziet het veld zoals dat kwart volgens de app begon, en tikt het goed — dezelfde bediening als
in de pauze: een speler en dan een lege plek, twee spelers om te ruilen, of iemand van de bank om te
wisselen. Bij het opslaan legt de app zelf de juiste wijzigingen op die kwartgrens vast en rekent de
rest van de wedstrijd opnieuw door.

**De speelminuten volgen mee.** Stond er in dat kwart iemand anders op het veld, dan verandert zijn
speeltijd — want dat was dan ook zo.

**Botst het met een latere wissel, dan gebeurt er niets.** Breng je iemand in die later in de
wedstrijd nóg eens invalt, dan zou die latere wissel wel iemand van het veld halen maar niemand
bijzetten — een kwart met één speler te weinig, zonder waarschuwing. De app zegt nu welke wissel
botst en laat de wedstrijd onaangeroerd.

De aftrap zelf blijft zijn eigen ingang houden ("Startopstelling herplaatsen").

---

## v1.45.0

**Je krijgt nu een groene melding na elke registratie.** Tot nu zei het scherm alleen iets als er
iets *mis* was — je tikte een hoekschop, een vrije trap of een wissel in, het venster sloot, en
verder niets. Aan de zijlijn, met een half oog op het veld, wist je dan niet of je tik geland was.

Elke registratie bevestigt nu wat er vastligt:

> Doelpunt vastgelegd · Jan Byl<br>
> Wissel vastgelegd · Stan in voor Jan<br>
> Hoekschop vastgelegd · U11IP<br>
> Strafschop vastgelegd · Jan Byl · gemist<br>
> Blessure vastgelegd · Jan Byl

**"Eigen doel" heet nu overal "owngoal"** — in het wedstrijdvenster, in het verloop, in het verslag
dat je deelt, in de PDF en in de export. Het is het woord dat aan de lijn gebruikt wordt, en het
scheelt in één blik van "Doelpunt" en "Tegendoelpunt". Er verandert niets aan wat er opgeslagen staat:
bestaande wedstrijden tonen gewoon het nieuwe woord.

Dat geldt ook voor wat je **achteraf** toevoegt, en voor de kapiteinswissel. Een **pauzewissel** zegt
er uitdrukkelijk "pauzewissel" bij, want die gaat pas bij de start van het volgende deel door.

Bij een **tweede gele kaart** blijft de bestaande waarschuwing staan — dat die speler automatisch rood
krijgt en het veld verlaat is belangrijker dan een bevestiging, dus daar komt er geen tweede melding
overheen.

---

## v1.44.0

**"Meer" is tijdens de wedstrijd een kort lijstje geworden.** Er stonden tien keuzes in, waarvan er
vijf sinds de herindeling gewoon in het knoppenraster staan: vrije trap, penalty, rode kaart, blessure
en hoekschop. Tijdens het spel toont "Meer" nu alleen nog wat je nergens anders vindt:

> Speler verlaat de wedstrijd · Afgekeurd doelpunt (voor / tegen) · Kapitein wijzigen

**Er gaat niets verloren.** Datzelfde venster is namelijk óók het menu "Meer…" onderaan **"Event
toevoegen"**, waarmee je achteraf iets aan een eerder deel hangt — en dáár blijven alle tien de keuzes
staan. Dat is nodig ook: voor een rode kaart, een blessure of een hoekschop die je achteraf ingeeft,
is dat de enige weg. De knop "Kaart" bij "Event toevoegen" geeft namelijk alleen een gele.

---

## v1.43.1

**"Moment markeren" is weg**, en de **notitie** staat nu als knop **naast "Geplande wissels"**, onder
het knoppenraster.

Het sterretje zette een regel bij de notities met alleen een tijdstip en een ★ erin. Dat zegt achteraf
weinig — wie een moment wil vastleggen, typt er nu met **Notitie** meteen een zin bij. Wat je vroeger
met dat sterretje noteerde, blijft gewoon staan bij die wedstrijden.

De kopregel van het wedstrijdscherm is daarmee weer wat ze altijd was: terug, de wedstrijd, en Info.

---

## v1.43.0

**De twee zwevende knopjes staan nu in de kopregel.** "Moment markeren" (het sterretje) en "Snelle
notitie" (het potlood) hingen vast rechtsonder en vielen daar over de onderste rij van het
knoppenraster. Sinds dat raster negen kaartjes telt en het scherm niet meer hoeft te scrollen, ligt
een zwevende knop per definitie bovenop iets. In de kopregel overlappen ze niets en staan ze op elk
tabblad even goed.

**De klok is nu even hoog als de scorekaart erboven.** De op- en aftelknop liep over de volle breedte
en was het enige echt hoge stuk van die kaart; hij is een chipje geworden naast de bolletjes van de
wedstrijddelen. Samen met wat kleinere cijfers komt de klokkaart daarmee op exact dezelfde hoogte uit
als de scorekaart — opgemeten, ook bij verlenging en bij twee helften.

Het opschrift blijft "Optellen" of "Aftellen"; dat je erop kan tikken om te wisselen staat nu in de
tooltip in plaats van naast de tekst.

---

## v1.42.0

**Het wedstrijdscherm is opnieuw ingedeeld.** De knoppen staan nu in drie volle rijen, in deze
volgorde:

| | | |
|---|---|---|
| Goal | Wissel | Hoekschop |
| Gele kaart | Blessure | Vrije trap |
| Rode kaart | Penalty | Meer |

**Hoekschop en vrije trap stonden enkel onder "Meer"**, terwijl je ze tijdens het spel nodig hebt.
Hoekschop vraagt nu enkel voor wie, en klaar. Vrije trap vraagt voor wie en daarna wie hem neemt —
dat venster bestond al, het stond alleen te ver weg.

**"Meer opties tonen" is weg.** Die knop stond pal naast een knop die al "Meer" heet, en was de enige
schakelaar voor rode kaart en penalty. Die staan nu gewoon in beeld. Het kostte niets: negen kaartjes
op deze grootte nemen zelfs iets minder plaats in dan zeven met een brede Meer-knop eronder.

**Wissel en Opstelling zijn één kaartje geworden.** Het brengt je naar het tabblad Opstelling, want
daar gebeurt alles met plaatsen: tik een bankspeler en dan een speler op het veld om te wisselen, of
twee spelers op het veld om ze van positie te wisselen. De bank staat er gesorteerd met de minst
gespeelde bovenaan.

**De scorekop op Opstelling en Verloop is een balk geworden**, met links **"‹ Wedstrijd"** om terug te
keren. Dat scheelt 92 pixels, en dat is net wat het veld tekortkwam: nu valt de onderrand niet meer
weg en zie je er de bank onder staan. Op het wedstrijdtabblad zelf is de scorekaart wat kleiner
geworden, zodat de klok en de negen knoppen samen op één scherm passen.

**Voor kijkers blijft de score groot.** Zij hebben geen wedstrijdtabblad — die kop is de enige plek
waar zij de stand zien.

---

## v1.41.0

**Een nieuwe club was niet te vullen.** Wie een club aanmaakte, vond nergens een knop om er een ploeg
in te zetten — en dat was geen zoekfout. "Nieuwe ploeg in deze club" stond enkel in **Clubbeheer**, en
dat scherm werkt op de clubs die je zélf beheert. Een verse club heeft nog geen enkele beheerder, dus
ze stond daar niet in de lijst, ook niet bij de maker van de app. De club was alleen te vullen door er
eerst een clubbeheerder op te zetten en die het te laten doen.

Die knop staat nu ook in **App-beheer → Clubs en clubbeheerders**, bij elke club onder haar
ploegenlijst — daar waar je de club net gemaakt hebt. De rechten veranderen niet: de databank stond dit
de maker van de app altijd al toe.

Twee dingen die daarbij goed moesten zitten. Het vinkje *"Ik doe zelf het dagelijks beheer van deze
ploeg"* staat nu **uit** wanneer je de club niet zelf beheert — anders belandt elke ploeg van elke
klantenclub in je eigen "Jouw ploegen". En na het aanmaken blijf je in App-beheer staan in plaats van
naar Clubbeheer gestuurd te worden, waar je op *"Je beheert momenteel geen club"* uitkwam.

---

## v1.40.0

**De app vraagt één keer om een niet-bevestigd e-mailadres te bevestigen.** Wie zijn adres nooit
bevestigde, kreeg dat alleen te zien in Instellingen → Account — en daar komt een trainer nooit. Nu
staat er bij zo iemand een kaartje op het startscherm, met de knop om de mail meteen opnieuw te laten
sturen.

**Eén keer, en dan nooit meer.** Het kaartje wordt afgevinkt zodra het in beeld komt, niet pas als er
op geklikt wordt — een herinnering die blijft terugkomen is een zeurende balk, en dat was niet de
bedoeling. Wie het weglegt, vindt de knop nog altijd in Instellingen → Account.

Twee gevallen die het overslaat: een account van minder dan een dag oud (dat kreeg zijn mail net bij
het registreren) en natuurlijk iedereen die al bevestigd heeft. Klik je de link aan in je
mailprogramma en kom je terug, dan verdwijnt het kaartje meteen.

> Een beheerder kan die mail **niet** voor iemand anders versturen: een bevestigingsmail kan enkel
> aangevraagd worden door wie op dat moment zelf aangemeld is. Vandaar dat de app het de betrokkene
> zelf vraagt.

---

## v1.39.0

**Staan er rugnummers op het PSD-blad, dan neemt de app ze over voor die wedstrijd.** In v1.38.1 werd
die nieuwe kolom **Nº** alleen nog maar onschadelijk gemaakt; nu wordt ze ook gebruikt. Het nummer
staat in het voorstel vóór de naam, zodat je vooraf ziet wat er overgenomen wordt, en het komt daarna
terug in de keuzelijsten tijdens de wedstrijd en in het verslag.

Drie keuzes daarbij:

- **Alleen voor die ene wedstrijd.** De spelerslijst van de ploeg blijft onaangeroerd, dus een ploeg
  hoeft rugnummers niet aan te zetten om ze op één blad te gebruiken.
- **Een blad zonder nummers veegt niets weg.** Wie in zijn ploeg al een nummer heeft, houdt het.
- **Nul is geen rugnummer.** Op het blad waarmee dit bovenkwam had één speler een 0 en de acht andere
  niets — dat is wat ProSoccerData afdrukt voor een nul die in de clubadministratie is blijven staan,
  geen shirt met 0 erop. Die wordt overgeslagen.

Het nummer wordt op de **vorm** gezocht (een getal van één of twee cijfers, links van de naam) en niet
op de kolomkop, zodat het blijft werken hoe ProSoccerData die kop ook spelt.

---

## v1.38.1

**Een speler met een rugnummer op het PSD-blad kwam niet op het veld.** ProSoccerData zet sinds kort
een kolom **Nº** links van de naam. Stond daar een nummer, dan las de app dat nummer als de naam van
die speler — in de spelerslijst verscheen letterlijk een speler die "0" heette.

Het gevolg zat verder dan het leek. Bij elke naam op een getekend veld ("S. Lossy") zoekt de app de
bijhorende regel in de spelerslijst op. Die regel heette "0", dus ze werd niet gevonden, en een naam
zonder regel krijgt geen plaats. Je kon hem daarna in de lijst nog aan een speler koppelen, maar zijn
**plaats op het veld was al verloren** — het leek een koppelfout terwijl het al bij het lezen misging.

Een naam moet nu op een naam lijken: een nummer is er nooit één, ook niet "12" of "99". Op het blad
waarmee dit bovenkwam staan nu alle negen spelers correct in de lijst, worden ze alle negen
automatisch gekoppeld, en staat de betrokken speler in alle zeven momenten op zijn plaats. Een blad
zonder die kolom leest precies zoals voordien.

---

## v1.38.0

**De naam van een ploeg wijzigt de clubbeheerder, niet de ploegbeheerder.** Tot nu stond "Naam
wijzigen" op het beheerscherm van de ploeg voor elke ploegbeheerder. Die naam loopt door alle
wedstrijden, de statistieken en de koppeling met de kalender van de bond, dus ze hoort bij de club —
dezelfde lijn als een ploeg aanmaken, archiveren en het clublogo, die alle drie al in Clubbeheer
zitten.

Voor een clubbeheerder verandert er niets: hij komt in elke ploeg van zijn club als beheerder binnen
en ziet de knop staan waar ze altijd stond. De maker van de app houdt ze overal. De **Prullenmand**
eronder blijft voor elke ploegbeheerder.

Wie de knop niet meer heeft, leest het waar hij gaat zoeken: het grijze naamveld in "Ploeg bewerken"
zegt nu *"De ploegnaam wijzigt de clubbeheerder"* in plaats van naar een knop te verwijzen die er niet
is. De handleiding is op twee plekken mee: bij "Als ploegbeheerder" staat waarom de naam er niet meer
bij staat, bij "Als clubbeheerder" waar ze wél zit.

---

## v1.37.1

**"Nog niet aan kijkers tonen" is een oogje geworden.** Het stond als knop op volle breedte tussen de
handelingen op het voorbereidingsscherm, en dat woog te zwaar voor iets wat je zelden aanraakt. Nu staat
er rechtsboven in de kopregel enkel een **oogje**, zonder tekst — dezelfde taal als de oogjes bij de
statistieksecties, waar het over precies dezelfde vraag gaat: *ziet een kijker dit?*

Open oog = de kijkers zien deze wedstrijd. Doorstreept en goud = nog niet. Wat het betekent staat in de
tooltip, en zolang de wedstrijd verborgen is staat er één regeltje onder de kopregel in plaats van de
oranje balk van daarvoor.

---

## v1.37.0

**Een kijker ziet minder.** Drie dingen veranderen, en er komt één schakelaar bij.

**Een geplande wedstrijd kan een kijker niet meer openen.** Ze blijft in de lijst staan — je moet
kunnen zien dát er zaterdag gevoetbald wordt — maar daarachter zit het werk van de trainer: de
selectie, de opstelling, de wissels die klaarstaan. Tikt een kijker er toch op, dan zegt de app waarom
in plaats van niets te doen. Een wedstrijd die **bezig** is kan hij nog volgen, en een **afgesloten**
wedstrijd gewoon openen en nalezen. Dat is ook een slot en niet enkel een knop: via de terugknop van de
telefoon of een oude geschiedenis kom je er niet meer binnen.

**Geen PDF meer voor een kijker** — niet van een wedstrijdverslag, niet van een tornooiverslag. Bekijken
in de app kan wel, en **Delen** blijft: dat is een bericht met de uitslag, geen document.

**En een geplande wedstrijd kan helemaal verborgen worden.** Op het voorbereidingsscherm staat
**"Nog niet aan kijkers tonen"**: zolang dat aan staat, staat de wedstrijd niet in de lijst van de
kijkers. Voor de beheerders staat ze er wél, met het label **Niet voor kijkers**. Handig voor een
wedstrijd die nog niet vaststaat.

Dat vlaggetje geldt **enkel in de planningsfase**: zodra de wedstrijd start, is ze automatisch
zichtbaar. Je hoeft dus niet te onthouden dat je het nog moet uitzetten. Daarom staat de schakelaar ook
alleen bij een geplande wedstrijd — later zou hij een keuze voorstellen die niets meer doet.

De **statistieken** blijven precies zoals ze waren: het scherm staat open voor kijkers en de oogjes per
ploeg bepalen welke blokken ze zien. Ook de tegel **Ploeg** verandert niet.

---

## v1.36.0

**Het tornooiplan op papier.** Op de tornooifiche staat, boven "Wedstrijd toevoegen", de knop
**"Tornooiplan downloaden (PDF)"**. Wat het wedstrijdplan is voor één wedstrijd, is dit voor een hele
tornooidag: alle wedstrijdplannen achter elkaar — per wedstrijd het uur, de tegenstander, de opstelling
bij de start, de opstelling na de geplande wissels, wie er wisselt en wie op de bank zit — en achteraan
één tabel met de speeltijd van de hele dag.

Die tabel geeft per speler hoe vaak hij in de basis staat, hoeveel hij gespeeld heeft, hoeveel er nog
gepland is, het totaal, en de spreiding per wedstrijd (`1: 20' 2: 20'* 3: 20'*`). De minuten met een
sterretje zijn gepland, niet gespeeld — dat staat er ook zo bij. Eén blad dat mee naar de kantine gaat.

De opmaak van elk blok komt uit dezelfde functie als het wedstrijdplan van één wedstrijd. Twee bijna
identieke lay-outs los onderhouden loopt na de eerste wijziging uit elkaar.

**Twee kleinere dingen die daarbij bovenkwamen:**

- Bij een **deel dat al gespeeld is** stond in het plan "Geen wissels gepland voor dit deel", ook als er
  tijdens de wedstrijd wél gewisseld was. Het veld toont daar de echte opstelling, de wissellijst leest
  het plan — en dan beweert die regel iets naast een veld dat het tegendeel laat zien. Ze staat er nu
  alleen nog bij een deel dat nog moet komen.
- De knop **"Voorbereiding van de trainer (PDF)"** is weg bij een **tornooiwedstrijd**, in het
  voorbereidingsscherm en in het bewerkmenu. Daar komt de selectie van de tornooidag en geldt ze voor
  alle wedstrijden van die dag; een ingelezen PSD-blad zou bij de eerstvolgende bewerking langs de
  tornooiwizard weer verdwijnen. Bij een gewone wedstrijd blijft alles zoals het was.

---

## v1.35.0

**Wat levert het tornooiplan op?** Op de tornooifiche staat een nieuw blok **"Speeltijd over het
tornooi"**: per speler hoe vaak hij in de basis staat en hoeveel hij in totaal speelt, over alle
wedstrijden die je al ingaf. Precies de vraag waar een tornooi om draait — is de verdeling eerlijk —
en die kon je tot nu alleen per wedstrijdje afzonderlijk bekijken.

Gespeeld en gepland blijven **apart**: van een afgewerkte wedstrijd zijn de echte minuten bekend, van
een wedstrijd die nog moet komen is er alleen het plan. Die twee in één getal gieten zou een plan als
gemeten tijd laten lezen. Je ziet dus *"gespeeld 10' · gepland 40' · samen 50'"*, met *"2/3 basis"*
ernaast. Zijn alle wedstrijden gespeeld, dan valt de plankolom weg; is er nog niets gespeeld, de andere.

Daaronder staat in het klein **de spreiding over de wedstrijden**: `1 10' | 2 20' | 3 20'`, genummerd in
de volgorde van de dag. Een wedstrijd die nog moet komen staat lichter dan een gespeelde, en het uur en
de tegenstander staan in de tooltip. Veertig minuten over twee wedstrijden is iets anders dan veertig in
één, en dat zag je aan een totaal niet.

**En de geplande speelminuten stonden niet bij een tornooiwedstrijd.** Op het planscherm van een gewone
wedstrijd staat "Speeltijd volgens dit plan" — bij een tornooiwedstrijd niet. Dat was geen keuze maar
een dubbele rem: het blok werd alleen getekend bij een wedstrijd van **twee of meer blokken**, en een
tornooiwedstrijd is er standaard één van twintig minuten. Nu staat het er ook, en bij één blok toont het
enkel de minuten — "1 van 1 blok" zegt niets, de minuten wel.

---

## v1.34.0

**Een tornooi op "Concept" zetten: nog niet gedeeld met de rest van de ploeg.** Voor even oefenen met
de app, of voor een selectie die de andere trainers nog niet mogen zien. Zodra het tornooi begint haal
je het vinkje weg en is alles gewoon van de ploeg.

Onderaan de tornooifiche staat **"Op concept zetten — nog niet delen"**. Zolang dat aan staat:

| | Ziet het tornooi |
|---|---|
| Jij, die het op concept zette | ja, met het label **Concept** |
| De clubbeheerder | ja, met datzelfde label |
| De eigenaar van de app | ja |
| Andere ploegbeheerders | nee |
| Kijkers | nee |

Naar boven toe blijft dus alles zichtbaar — mét het label, want een clubbeheerder die een tornooi ziet
dat voor de trainers niet bestaat, hoort te weten waarom.

Onder water telt het ook nergens mee zolang het concept is: een oefentornooi maakt niemand "die
speeldag elders opgesteld", het duikt niet op bij "geselecteerd voor een tornooi" in het spelerdetail,
en het staat niet in de clubexport. Dat staat bewust **niet** in de melding op het scherm — het enige
waar een tornooi in de cijfers echt voor meetelt is die selectie, en daar hoort geen grote belofte over
statistieken bij.

Het verdwijnt uit de tornooilijst, van de tegel op het beginscherm, uit "eerstvolgende tornooi", van de
agenda en uit het spelerdetail. En wie de fiche of het verslag al open had, loopt tegen "dit tornooi is
niet gevonden" — anders bleef het staan tot hij wegnavigeerde.

**Eerlijk over wat het is:** dit is een keuze in de app, geen slot op de gegevens. Het tornooi blijft in
de databank staan en is met de juiste hulpmiddelen door elk ploeglid te lezen. Dat staat ook zo op het
scherm bij de schakelaar. Wil je er ooit een echt slot van maken, dan moeten de wedstrijden van dat
tornooi mee verhuizen — die staan in de gewone wedstrijdenlijst van de ploeg.

---

## v1.33.0

**"Alle gebruikers" kan nu ook per gebruiker in plaats van per ploeg.** Bovenaan staat een schakelaar
**Per ploeg / Per gebruiker**. Het scherm was altijd per ploeg opgebouwd, en dan lees je iemand die bij
vijf ploegen zit vijf keer — terwijl de vraag aan de telefoon meestal is *"wat ziet die persoon
eigenlijk?"*.

Per gebruiker staat er één kaart per persoon: **naam, e-mailadres en wanneer hij laatst actief was**, en
opengeklapt daaronder **elke ploeg waar hij toegang heeft, met zijn rol** (ploegbeheerder of kijker),
plus een samenvatting als "2× ploegbeheerder · 1× kijker". Ploegbeheerder staat bovenaan, want daar mag
hij schrijven. De merktekens die je al kende komen mee: *jijzelf*, *Clubbeheerder*, *Mag ploegen
aanmaken*, *Aanvraag open*, en *e-mail nog niet bevestigd*.

**Accounts zonder ploeg staan in dezelfde lijst**, met "geen ploeg" en de regel *"Bij geen enkele ploeg
— deze persoon ziet dus nog niets in de app."* In de indeling per ploeg blijven die onderaan in hun
eigen blok staan, zoals voordien.

Twee dingen die met opzet zo zijn. **Per ploeg blijft de standaard**, want dat is het enige overzicht
waar een ploeg **zonder leden** in staat — en dat is de plek waar je ze kan verwijderen. En het
**kost geen enkele extra ophaalbeurt**: alles wat de nieuwe indeling nodig heeft, werd al opgehaald, dus
het is puur hergroeperen. Beide lijsten worden bij het laden opgebouwd en de schakelaar wisselt alleen
wat er getekend wordt — de zuinigheid van v1.22.x (786 KB → een paar KB) blijft dus overeind. Je
zoekterm blijft ook staan wanneer je van indeling wisselt.

---

## v1.32.0

**Het ploegkeuzescherm opgeruimd: twee handelingen die onderaan zaten, staan nu bovenaan.** Met 26
ploegen in de lijst scrolde je voor beide elke keer langs alles heen.

**App-beheer als kroontje, rechtsboven.** Voor ploegbeheer is er de groene chip **Beheer** rechtsboven
op het beginscherm; App-beheer zat alleen onderaan dit scherm. Het kroontje staat nu naast het
tandwiel, dus meteen zichtbaar zodra je op **Ploeg** tikt. Alleen de eigenaar ziet het, en dan valt de
knop onderaan weg: één ingang, niet twee.

Waarom niet in de kopregel van het **beginscherm**, waar de chip Beheer staat: daar is geen plaats. Met
de ploegnaam, de knop Ploeg, de chip Beheer en het tandwiel is die regel op een telefoon van 375 px
vol. Nagemeten: een kroontje erbij kneep de ploegnaam van 49 naar 10 pixels — zelfs "U11IP" stond er
dan niet meer voluit. De kopregel van het ploegkeuzescherm heeft die ruimte wél.

**"+ Ploeg volgen" op de regel van "Jouw ploegen".** De knop, de kop "Een ploeg volgen" en het regeltje
eronder zijn weg uit het lichaam van het scherm; er staat nu één knopje rechts naast de kop. De uitleg
staat waar je ze nodig hebt: in het venster zelf, samen met een nieuwe regel voor wie een club
beheert — *"Een nieuwe ploeg maak je niet hier, maar bij Clubbeheer."*

Ze heet bewust **niet** "+ Ploeg". Die knop heette ooit "Ploeg toevoegen" en dat is eerder al
teruggedraaid, omdat het iets anders belooft dan het doet: je maakt hier geen ploeg, je gaat er een
**volgen** met een code die je van een trainer krijgt. Juist voor wie een club beheert — en dus wél
ploegen kan aanmaken — zou "+ Ploeg" naar de verkeerde plek wijzen.

Is er nog géén eigenaar ingesteld, dan blijft de weg naar App-beheer onderaan staan met zijn uitleg —
dat is de plek waar je je als maker van de app aanmeldt, en die vraagt meer dan een pictogram.

---

## v1.31.0

**"Bij de bond nakijken": één knop die al je onafgewerkte wedstrijden afgaat.** De bond verwerkt een
wedstrijdblad niet meteen na het laatste fluitsignaal, soms pas dagen later. Wie er te vroeg was kreeg
een leeg voorstel en moest zelf onthouden om het later opnieuw te proberen — per wedstrijd, met de
hand. Die knop staat nu op het scherm **Wedstrijden**, onder "Kalender importeren".

Hij neemt elke wedstrijd van deze ploeg die **in het verleden ligt en nog geen uitslag heeft** — ook
een die je afsloot met "geen uitslag" — en vraagt per stuk aan de bond wat er klaarstaat. De uitkomst
zegt per wedstrijd wat er te halen valt: *blad verwerkt* met de uitslag, het aantal spelers, de
doelpuntenmakers, de kaarten en de wissels · *enkel de uitslag* · *blad nog niet verwerkt* · *nog niet
gespeeld volgens de bond*. Bij de eerste twee staat er een knop **Ophalen** die je meteen naar het
gewone voorstelscherm van díe wedstrijd brengt.

**Hij zoekt, hij werkt niet bij**, en dat is een keuze. Het gevoelige stuk van het overnemen is de
koppeling van de namen: de bond schrijft "Lars Aloïs Van Laere" waar jouw kern "Lars Van Laere" heeft,
en een gastspeler vraagt een keuze. Dat automatisch doen over vijf wedstrijden tegelijk is hoe je stil
de verkeerde speler in een verslag krijgt. Je kijkt dus nog altijd elk voorstel na, alleen hoef je niet
meer te gokken welke wedstrijd het waard is.

Twee dingen die de uitkomst er zelf bij zegt: **wedstrijden zonder wedstrijdnummer van de bond** kunnen
niet nagekeken worden (zet die nummers erbij met de knop uit v1.29.0), en er worden er **maximaal 20**
per keer bevraagd — staan er meer, dan zegt hij hoeveel hij liet liggen. De knop verschijnt alleen
wanneer er echt iets na te kijken valt.

---

## v1.30.0

**Geen veld meer dat we niet kunnen vullen — en je kan de opstelling nu zelf ingeven.** Haalde je een
wedstrijd op bij de voetbalbond, dan stonden de elf basisspelers als één rij shirts over elkaar in het
midden van het veld. Dat leest als een defect, maar het is informatie die niet bestaat: het
wedstrijdblad van de bond geeft het rugnummer, de keeper en de kapitein — **geen posities**. Een speler
zonder plek belandt op zijn lijn, en zonder positie is dat voor iedereen "Middenveld".

- **De sectie Opstelling valt weg** wanneer er geen enkele speler een plek op het veld heeft, op het
  scherm én in de PDF. In de plaats staat één regel die zegt waarom. De kaart **Selectie** staat er al
  direct boven, met alle namen en rugnummers — er gaat dus niets verloren. Dit geldt ook voor elke
  andere wedstrijd die je enkel afsloot zonder de spelers op het veld te zetten.
- **"Startopstelling ingeven"** in het bewerkmenu werkt weer bij zo'n wedstrijd. Sinds v1.28.0 komen de
  wissels van de bond mee, en die zetten het item op grijs met "er zijn al wissels gebeurd" — terecht
  bij een wedstrijd waar posities STAAN (die dragen de reconstructie per helft), maar niet bij een
  wedstrijd waar nog geen enkele plek ingevuld is. Daar vul je ze voor de eerste keer in.
- **En één tik voor een vertrekpunt:** in dat venster staat nu "Zet ze volgens 1-4-3-3" (of welke
  formatie de wedstrijd draagt), zodat je niet elf keer twee keer moet tikken. Daarna verschuif je wie
  ergens anders stond. Wie later inviel blijft zonder plek — het blad zegt niet waar hij ging staan.

---

## v1.29.0

**Een kalender een tweede keer inlezen is geen doodlopende weg meer, en je kan nu enkel het
wedstrijdnummer erbij zetten.** Lees je de kalender van de bond opnieuw in en staan alle wedstrijden
al in de app, dan stond er niets aangevinkt — bewust, want het inlezen mag nooit uit zichzelf
overschrijven wat je zelf ingaf — en zei de groene knop "Niets aangevinkt" in het grijs. Er stond
nergens wat je dan wél kon doen.

- **Nieuwe knop "Alleen het wedstrijdnummer erbij zetten".** Die raakt uitsluitend het wedstrijdnummer
  van de bond aan: tegenstander, datum, uur en thuis/uit blijven staan zoals jij ze hebt. Omdat er
  niets van jou overschreven kan worden, werkt ze ook op een wedstrijd die **al gespeeld** is — juist
  daar wil je een verslag bij halen — en hoef je niets aan te vinken. Het aantal op de knop is exact:
  wedstrijden die het nummer al dragen worden niet meegeteld.
- **En een uitleg wanneer alles er al staat**, met de twee wegen erin: enkel het nummer, of "Alles
  aan" als je ook datum, uur, thuis/uit en de tegenstander wil vernieuwen.

Waarom dat nummer telt: zodra het op een wedstrijd staat, weet **Wedstrijdinfo ophalen** meteen welke
wedstrijd het is en hoef je nooit meer een link te plakken. Het inlezen blijft 24 uur ongedaan te
maken, en dat zet dan alleen het nummer terug — de rest is nooit aangeraakt.

---

## v1.28.0

**Alles wat op het wedstrijdblad van de bond staat, komt nu mee — ook de wissels en de speelminuten.**
Bij "Wedstrijdinfo ophalen" bleven de wissels liggen, met de melding dat de app er zonder klok geen
speeltijd op kon rekenen en dat er niet bij staat wie voor wie inviel. Dat tweede argument was fout:
de app kent al lang de eenzijdige wissel ("eraf zonder vervanger", "erbij zonder dat er iemand af
gaat"), dus die paren zijn niet nodig. Bij de wedstrijd waarop dit boven kwam gingen op minuut 75 drie
spelers samen uit en drie in — daar zijn paren zelfs niet te maken.

Concreet:

- **De doelpunten en de kaarten krijgen de minuut van het blad**, in plaats van "geen tijd". Ze staan
  daarmee op hun plaats in de tijdlijn, in het verslag, in de PDF en in het deelbericht — inclusief de
  stand bij elk doelpunt. Ook de doelpunten van de tegenstander, want hun minuten staan er ook op.
- **De wissels komen mee**, elk als los moment op zijn minuut.
- **En daarmee de speelminuten.** De app zet een klok op de wedstrijd die overeenkomt met de blokken
  van dat soort wedstrijd, en rekent daarop met dezelfde code als bij een live gevolgde wedstrijd.
  Geen apart veld voor minuten, geen tweede rekenweg.

**Staat het er niet, dan gebeurt er niets.** De minuten komen er alleen wanneer het blad wissels mét
minuut heeft én zegt wie begon en wie op de bank zat. Bij een vriendschappelijke wedstrijd houdt de
bond enkel de namen en de uitslag bij: geen bank, geen doelpuntenmaker, geen kaart, geen wissel. Daar
blijft alles op nul, en dat zegt de app nu ook met zoveel woorden in plaats van je te laten zoeken
waarom je doelpunten nergens staan. De regel van 29-08-2026 blijft dus staan waar hij hoort: niemand
gevolgd én niets op het blad, dan geen speelminuten.

**Zo'n wedstrijd gaat niet door voor live gevolgd.** Ze draagt een merkje dat de klok van het blad
komt. Daardoor kan je nog altijd opnieuw ophalen — de bond verwerkt een blad soms dagen na het laatste
fluitsignaal — en blijft "Uitslag aanpassen" beschikbaar. In het verslag en in de PDF staat erbij dat
de speelminuten van het officiële wedstrijdblad komen en niet van iemand die de klok volgde. De
melding "X min met minder spelers op het veld" staat bij zo'n wedstrijd uit: die berekening klopt
alleen wanneer élke naam van het blad aan een speler gekoppeld is.

Dit werkt vooruit. Wedstrijden die je al opgehaald hebt, veranderen pas als je ze opnieuw ophaalt.

---

## v1.27.7

**Twee ploegen van de bond kunnen nu naar één ploeg die je in dezelfde beweging laat aanmaken.** Bij
de opstart van een club is dat het normale geval: bij de bond staan **U11 A** en **U11 B**, bij ons
wordt dat **één** ploeg met de labels A en B. Zette je U11 A op "Ploeg aanmaken in de app", dan was er
voor U11 B geen keuze meer — die ploeg bestond nog niet, en nog eens "aanmaken" leverde een tweede
ploeg met dezelfde naam. En omdat de app die twee rijen niet als één groep zag, vroeg ze ook geen
ploeg-label.

Een nog-te-maken ploeg staat nu in élke keuzelijst, dus de tweede of derde bondsploeg kan er gewoon
naartoe. Het labelveld verschijnt bij elke rij van die groep, de uitleg staat er één keer, en de naam
hoort bij de ploeg in plaats van bij de rij — dus één naamveld, niet twee.

Mislukt het aanmaken, dan blijven beide rijen staan waar ze stonden: een tweede bondsploeg belandt
nooit stil bij een andere ploeg. Twee keer dezelfde naam aanmaken wordt geweigerd, met een melding die
naar de juiste keuze in de lijst wijst.

---

## v1.27.6

**"Nieuwe ploeg" en "Ploegen van de voetbalbond" staan nu bovenaan in Clubbeheer.** Ze stonden onder
de ploegenlijst, en met drieëntwintig ploegen betekende dat elke keer langs de hele lijst scrollen om
een ploeg toe te voegen of de bondskoppeling te openen. Het zijn juist de twee dingen die je bij het
opzetten van een club het eerst nodig hebt, dus ze staan nu direct onder het clublogo — en onder
elkaar, zodat ze samen lezen als wat ze zijn.

---

## v1.27.5

**Koppelen op clubniveau werkte niet meer — hersteld.** Sinds v1.27.2 liep het venster "Ploegen van de
voetbalbond" stuk zodra je een ploeg aanwees: er gebeurde niets zichtbaars, en het veld voor het
**ploeg-label** verscheen nooit, ook niet wanneer je twee ploegen van de bond naar dezelfde ploeg in
de app stuurde.

De oorzaak zat in de opruiming van v1.27.2: bij het verwijderen van het oude koppelvenster is een
klein hulpstuk meegegaan dat het clubvenster nog gebruikte — het stukje dat het label uit de naam van
de bond raadt ("U11 A" wordt label A). Dat staat nu terug, en bewust vlak bij zijn enige gebruiker,
zodat het bij een volgende opruiming niet opnieuw kan wegvallen.

---

## v1.27.4

**Nieuwe beelden bij "Kalender importeren" in de handleiding.** Het beeld dat er stond toonde de lijst
uit een bestand en sloeg het eerste scherm over — juist daar waar de bondskalender nu staat. Er staan
nu twee beelden: bovenaan het keuzescherm met de kaart van de voetbalbond, en bij "Voor je importeert"
de lijst zoals ze uit de bondskalender komt, met de reeks, het merkje "Bij de bond gespeeld" en een
wedstrijd die er al staat.

---

## v1.27.3

**De handleiding zegt nu wie de ploegen aan de bond koppelt.** Er stond nog dat je dat bij je eigen
ploeg instelt — de weg die in v1.27.1 net verdwenen was. Wie dat las, ging zoeken naar knoppen die er
niet meer zijn.

Bij **Kalender importeren** staat nu vooraan dat de clubbeheerder het doet, voor de hele club in één
beweging, en waarom: een koppeling hoort bij de club, net als de clubnaam en het clublogo. Ben je zelf
geen clubbeheerder en is je ploeg nog niet gekoppeld, dan zegt het importscherm dat.

Bij **Als clubbeheerder** is er een eigen stuk bijgekomen over het koppelen — de eerste zet bij de
opstart van een club — en bij **Rollen in de app** staat het nu in de taken van een clubbeheerder.

---

## v1.27.2

**Opruiming, niets zichtbaar.** Het koppelvenster dat in v1.27.1 uit de app verdween, is nu ook uit de
code gehaald — 159 regels die niemand nog kon openen. Achtergelaten schermen zonder ingang zijn eerder
al eens een probleem geworden in deze app, dus ze blijven niet staan. Aan wat je ziet of kan doen
verandert niets.

---

## v1.27.1

**De ploegenlijst springt niet meer naar boven bij elke keuze.** Koppelde je als clubbeheerder de
ploegen van je club aan die van de bond, dan stond je na elke keuze weer bovenaan de lijst — bij
negenendertig ploegen betekende dat telkens opnieuw naar beneden vegen. De lijst blijft nu staan waar
je stond.

**En koppelen gebeurt alleen nog op clubniveau.** Een ploegbeheerder kon zijn eigen ploeg aan de bond
koppelen; dat is eruit. Een koppeling is een clubgegeven, net als de clubnaam en het clublogo, en
hoort één keer door de clubbeheerder gelegd te worden bij de opstart — en later opnieuw wanneer er een
ploeg bij komt. Anders moeten twintig ploegbeheerders elk een clubnummer opzoeken, met twintig kansen
om de verkeerde ploeg van de bond aan te vinken.

Op het ploegscherm blijven het clubnummer en het ploegnummer wél **staan**, zodat je kan zien waaraan
een ploeg hangt en waar haar kalender vandaan komt. Alleen aanpassen kan er niet meer. Is een ploeg
nog niet gekoppeld, dan zegt de importwizard dat — met een knop naar Clubbeheer voor wie
clubbeheerder is, en anders met de melding dat de clubbeheerder het doet.

---

## v1.27.0

**De kalender van je ploeg komt nu rechtstreeks bij de voetbalbond binnen.** Geen bestand meer
downloaden en opladen: je zegt één keer welke ploeg bij de bond jouw ploeg is, en de app haalt de
kalender zelf op — het volledige seizoen, altijd de actuele versie.

Je hoeft geen ploegnummer op te zoeken. Je tikt je **clubnummer** in (dat staat in het adres van je
clubpagina), de app toont clubnaam en stamnummer ter bevestiging, en dan vink je je ploeg aan uit de
volledige ploegenlijst van de club. Zo kan er ook geen verkeerd nummer ingetikt worden — dat zou een
lege kalender geven die niet te onderscheiden is van een ploeg zonder wedstrijden.

**En de eigenlijke buit: bij elke wedstrijd komt haar wedstrijdnummer mee.** Dat betekent dat
"Wedstrijdinfo ophalen" van v1.26.0 geen link meer nodig heeft — de app weet zelf al om welke
wedstrijd het gaat. Plak je er toch met de hand een link, dan onthoudt ze die ook.

Speel je met twee ploegen die allebei bij de bond staan, dan koppel je ze beide en krijgt elke
wedstrijd het juiste ploeglabel. Spelen ze tegen elkaar, dan komt die wedstrijd één keer in de lijst.

**Voor een clubbeheerder** staat de volledige ploegenlijst van de club naast die van de bond, met per
bondsploeg de keuze bij welke ploeg in de app ze hoort — en "Ploeg aanmaken in de app" voor wie er
nog niet is. Aan het begin van een seizoen staan er dertig ploegen bij de bond en nul in de app.

Wat er bewust **niet** gebeurt: de uitslag van een gespeelde wedstrijd wordt nooit ingelezen, alleen
getoond met het merkje "Bij de bond gespeeld" — een stand zonder gebeurtenissen is geen verslag. En
het terrein blijft ongemoeid, want de bond geeft het niet mee.

---

## v1.26.2

**Het clublogo weegt nu een derde van wat het woog, en is scherper in de PDF.** Het werd bewaard als
PNG, en dat logo gaat naar elke ploeg van de club — bij achttien ploegen loopt dat op. Als WebP is
diezelfde afbeelding drie tot vijf keer kleiner, met de doorzichtigheid onaangetast. Het logo van
Sparta Petegem Deinze ging van 28 KB naar 11 KB.

Tegelijk is het **iets groter** opgeslagen dan voorheen: 320 in plaats van 300 pixels. Dat is precies
wat de drie PDF-koppen vragen, dus het logo staat er nu op zijn volle scherpte in plaats van een
tikje uitgerekt. Kleiner opslaan zou het wazig maken, groter opslaan levert niets op.

Dat het bewaarde formaat WebP is, merkt de PDF niet: het logo gaat daar altijd eerst door een
tekenvlak en komt er hoe dan ook als PNG uit. Kan een browser geen WebP maken, dan wordt het gewoon
PNG zoals vroeger.

Bestaande logo's wijzigen niet automatisch mee — stel je het logo opnieuw in, dan wordt het kleiner.

---

## v1.26.1

**De handleiding zegt nu ook waar je die wedstrijdpagina vindt.** Het ophalen stond er al in
beschreven, maar niet het eerste wat je moet doen: op voetbalvlaanderen.be doorklikken naar je club,
dan de ploeg, dan de wedstrijd zelf. Er staat nu bij hoe je herkent dat je op de goede pagina zit,
hoe je het adres op een telefoon kopieert, en dat opkuisen niet hoeft — een volledige link, alleen
het wedstrijdnummer, of een zin met de link erin werken alle drie.

---

## v1.26.0

**Wedstrijdinfo ophalen van de openbare wedstrijdpagina.** Een wedstrijd die niemand live gevolgd
heeft, vul je nu aan met wat er op de wedstrijdpagina van voetbalvlaanderen.be staat: de selectie, de
uitslag met de doelpuntenmakers, de kaarten, de scheidsrechter, het terrein, de trainer en de
afgevaardigde. Je plakt de link, krijgt eerst te zien wat de app ervan begrepen heeft, en beslist per
stuk wat je overneemt. Te vinden onder **Bewerken**, zowel bij een geplande als bij een afgesloten
wedstrijd.

Het werkt enkel voor de bovenbouw, en pas zodra de bond het officiële wedstrijdblad verwerkt heeft.
Dit is geen koppeling en geen samenwerking met de voetbalbond — de app leest een openbare pagina uit.
Lukt dat niet, dan verandert er niets en vul je in met de hand.

De grenzen die er bewust in zitten:

- Wat je zelf al ingevuld had, wordt niet stil overschreven.
- Spelers worden enkel toegevoegd, nooit weggehaald. Je opstelling, formatie, planning en kapitein
  blijven onaangeroerd; wie erbij komt, komt op de bank.
- Uitslag en kaarten enkel bij een wedstrijd zonder speeltijd — volgde je ze live, dan zijn jouw
  gebeurtenissen de waarheid.
- Bij een tornooiwedstrijd enkel de neutrale gegevens: selectie en uitslag horen daar bij de
  tornooidag.
- Minuten, wissels, de opstelling per deel en de strafschoppenreeks komen niet mee; het scherm zegt
  waarom.
- Haal je een tweede keer op, dan vervangt dat wat de eerste keer gezet werd. Er verdubbelt niets.

**En een wedstrijd afronden gaat nu via één deur.** Er waren twee manieren om een gespeelde wedstrijd
die niemand volgde alsnog in te vullen — de uitslag zelf ingeven of ze ophalen — en die zaten op
twee verschillende plaatsen. De knop "Uitslag" heet nu **"Afronden"** en toont beide wegen naast
elkaar, met een regel uitleg per stuk. Vanaf de dag ná de wedstrijd wisselt het wedstrijdscherm
bovendien van rol: "Wedstrijd afronden" wordt de grote groene knop, "Wedstrijd starten" zakt eronder,
en er staat een melding dat de wedstrijd voorbij is en nog niet afgesloten.

**"Voorbereiding van de trainer (PDF)" is weer bereikbaar wanneer er al een selectie staat.** Die
knop verdween zodra je iets had ingevuld, omdat het blad je selectie en opstelling vervangt — en de
uitweg was "wis eerst je selectie", een omweg die niemand zelf bedenkt. Nu waarschuwt de app gewoon
wat er vervangen wordt.

---

## v1.25.0

**De app waarschuwt nu als je een speler toevoegt die al ergens bestaat.** Tot hiertoe werd elke
nieuwe speler blind aangemaakt, ook als diezelfde jongen al in de kern van een andere ploeg van je
club stond. Voor de app waren dat dan twee verschillende personen — en dus bleef zijn overzicht van
optredens bij andere ploegen leeg. Op 30 augustus bleken Oscar Jones, Noa Duvinage en Matteo Van
Glabeke alle drie zo verdubbeld te zijn.

Bij het opslaan van een kern kijkt de app nu of een nieuwe naam al voorkomt: in deze kern zelf, in de
kernen van je andere ploegen, en bij de gast- en losse spelers in je wedstrijden. Vindt ze iets, dan
zegt ze waar het staat en kies je zelf:

- **Het is dezelfde speler** — hij neemt die identiteit over, en zijn optredens komen samen.
- **Toch een andere** — er wordt gewoon een nieuwe speler aangemaakt.

Het is dus een seintje, geen slot. Het werkt ook bij het plakken van een hele lijst in één keer, en
juist dáár levert het het meeste op.

**De vergelijking kijkt naar de losse woorden van een naam, niet naar de volgorde**, en verdraagt een
tikfout. "Van Glabeke Matteo" en "Matteo Van Glabeke" zijn dus dezelfde, net als "Ibraham" en
"Ibrahim". Maar naamgenoten blijven uit elkaar: "Miel De Jaeger" en "De Jaegere Mathias Steven" zijn
twee jongens, en dat ziet de app ook zo. Korte namen worden met rust gelaten — "Sam" en "Tom"
schelen ook maar één letter.

---

## v1.24.2

**De twee knoppenrijen op het verslag staan weer netjes onder elkaar.** Sinds v1.24.0 staan er onder
de eindscore twee rijen van drie, maar de bovenste stond op tekstbreedte en de onderste op drie
gelijke kolommen — de scheidingen lagen dus niet onder elkaar en het las als twee losse blokjes. Nu
gebruiken ze allebei hetzelfde raster. Nagemeten op een telefoon van 360 px: de knoppen beginnen en
eindigen boven en onder op exact dezelfde punten.

**"Strafschoppen" heet op die knop nu "Penalty's".** Zodra de drie knoppen even breed zijn, krijgt
elk er een derde van de breedte — en daar past "Strafschoppen" niet in, met 24 pixels te veel. Een
kleinere letter of minder marge haalde dat niet, en "Strafschop" paste maar met één pixel speling.
De sectie op het verslag en het venster zelf heten nog gewoon "Strafschoppen(reeks)": daar is plaats
zat.

---

## v1.24.1

**De doelpunten bij "score per kwart" stonden soms in de verkeerde volgorde.** Op het verslag van
een wedstrijd van 29 augustus stond in kwart 2 het doelpunt van `30' + 2'` vóór dat van `27'`.

De oorzaak: die kaart toonde de doelpunten in de volgorde waarin ze *opgeslagen* staan, en dat is
meestal — maar niet altijd — de volgorde waarin er gescoord is. Een doelpunt dat je achteraf
toevoegt komt achteraan in de opslag terecht, en hetzelfde gebeurt wanneer twee toestellen hun
gegevens samenvoegen. De tijdlijn eronder sorteerde wél op speeltijd, waardoor dezelfde twee
doelpunten op één scherm in twee verschillende volgordes stonden. Nu sorteren ze allebei op
speeltijd. Van de 29 kwarten met meer dan één doelpunt was er precies één fout; bij de andere 28
verandert er niets.

**En de tussenstand staat niet langer bij elk doelpunt op die kaart.** Sinds v1.23.3 stond ze achter
elk doelpunt, maar op deze kaart staat de stand al twee kolommen naar links — zowel doorlopend als
"dit kwart". Hetzelfde cijfer drie keer op één regel is ruis, zeker op een telefoon. In de tijdlijn
en in het bericht dat je deelt blijft ze gewoon staan.

Allebei ook rechtgezet in de PDF, in de tabel "Tussenstand per kwart".

---

## v1.24.0

**Het scherm van een afgesloten wedstrijd is opgeruimd.** Er stonden negen bewerkingsknoppen onder
elkaar, waardoor "Wedstrijd heropenen" en "Wedstrijd verwijderen" een half scherm naar beneden
geduwd werden. Alles wat je met zo'n wedstrijd doet, staat nu vlak onder de eindscore in twee rijen:

```
Bewerken · Heropenen · Strafschoppen
Delen · PDF · Export
```

Achter **Bewerken** zit wat je vroeger los onder elkaar zag: de uitslag aanpassen, een gebeurtenis
toevoegen, spelernotities, info bewerken, rugnummers, de startopstelling herplaatsen en de wedstrijd
als template gebruiken. Onderaan blijft enkel nog "Wedstrijd verwijderen" staan, achter de rode lijn
waar je dat verwacht. Delen, PDF en Export staan een maat kleiner: doorsturen verandert niets aan de
wedstrijd, en drie zware knoppen wogen daar te sterk.

**Nieuw: een speler die niet gespeeld heeft, kan je achteraf uit je selectie halen.** Speel je met
twee ploegen tegelijk, dan neem je bewust een ruimere selectie op voor het geval er iemand moet
wisselen. Wie uiteindelijk de hele tijd bij de andere wedstrijd bleef, telde tot nu toe wél mee als
geselecteerd in zijn statistieken. Via **Bewerken → Selectie aanpassen** haal je hem er nu uit; hij
komt gewoon weer bij "niet geselecteerd" te staan, alsof hij nooit op de lijst stond.

Weghalen kan **alleen bij wie in die wedstrijd niets gedaan heeft**: geen speelminuut en geen enkele
gebeurtenis op zijn naam — ook niet als assistgever, als tweede man in een wissel, als nemer in een
strafschoppenreeks, als kapitein, als man van de match of in doel. Wie wél meespeelde staat er grijs
bij met de reden erbij, zodat je ziet dát het bewust niet kan in plaats van je af te vragen waarom
hij ontbreekt. Bij een tornooiwedstrijd kan het niet: daar geldt de selectie voor de hele speeldag.

---

## v1.23.3

**Bij elk doelpunt staat nu meteen de stand.** In het verloop van de wedstrijd — op het scherm, in de
PDF en in het bericht dat je deelt — zag je wél wie er scoorde, maar niet hoe het er daarna voor
stond. Je moest dus zelf terugtellen. Nu staat het cijfer er gewoon achter:

```
 2'  Doelpunt Jan Peeters (assist Piet Janssens) · 1-0
10'  Doelpunt FC Test · 1-1
13'  Penalty voor Sparta · Wout Coppens — GOAL · 2-1
14'  Eigen doel (Piet Janssens) · 2-2
```

Alleen wat de stand echt verandert krijgt een cijfer: doelpunten aan beide kanten, eigen doelpunten
en een benutte strafschop. Een gemiste strafschop, een wissel of een hoekschop krijgt niets.

Bij een uitwedstrijd draaien de cijfers mee met het scorebord, zodat de lijst en de eindstand erboven
altijd dezelfde kant op staan. En voeg je achteraf nog een doelpunt toe op een vroeger moment, dan
telt het op zijn juiste plaats mee en schuift de rest gewoon op.

---

## v1.23.2

**Bij een wissel zie je nu wie erin gaat en wie eraf.** Er stond "Jan Peeters voor Piet Janssens" —
wie erin kwam vooraan, "voor" degene die eraf ging. In een lijst met gebeurtenissen was dat niet te
lezen, en in de PDF zeker niet: "voor" betekent net zo goed "ten behoeve van" als "in de plaats van".

Elke naam draagt nu zijn eigen kant: **`IN: Jan Peeters · UIT: Piet Janssens`**. Bij een pauzewissel
staat "Pauzewissel" ervoor, en gaat er iemand af zonder vervanger of komt er iemand bij zonder dat er
iemand weggaat, dan staat alleen die ene kant er — met "(geen vervanger)" erbij waar dat van
toepassing is.

Dezelfde regel staat op het scherm, in de PDF en in het bericht dat je deelt, dus het is overal in
één keer duidelijk. Pijltjes zoals onder het velddiagram zijn bewust niet gebruikt: die staan daar
als tekening, maar als tekst kennen de lettertypes van een PDF dat teken niet en zou er een leeg
blokje verschijnen.

---

## v1.23.1

**De beheerschermen blijven niet meer op "Laden..." staan.** "Alle gebruikers" haalde om een
ledenlijst te tonen de volledige ploegenboom op: alle wedstrijden van alle seizoenen, alle
spelerskernen, en het clublogo dat bij elke ploeg apart bewaard staat. Op een goede verbinding duurde
dat een halve seconde en merkte je niets, maar op een zwakke mobiele verbinding haalde die ophaalbeurt
de wachttijd van vier seconden niet — en dan bleef het scherm hangen. "Clubbeheer" had hetzelfde
euvel: dertien keer hetzelfde clublogo binnenhalen voor twee tekstveldjes.

De schermen halen nu alleen nog op wat ze tonen. Gemeten op de echte gegevens, tot het scherm er
staat:

| Scherm | Was | Nu |
|---|---|---|
| Alle gebruikers | 886 KB | 12 KB |
| Clubbeheer | 403 KB | 3 KB |
| Clubs beheren | 38 KB | 10 KB |

De clublogo's komen nu ná de opbouw binnen en schuiven in hun kaartje, zodat je niet op een plaatje
moet wachten om een lijst te kunnen lezen.

---

## v1.23.0

**Een uitslag die je achteraf ingeeft, levert geen speelminuten meer.** Sluit je een wedstrijd af
zonder ze live gevolgd te hebben — met een uitslag, met de doelpuntenmakers erbij, of zonder uitslag
— dan staat iedereen op 0 speelminuten. Niemand heeft de klok gevolgd, dus wie hoe lang speelde is
niet te berekenen. **Wat wél meetelt: de selectie, de doelpunten en de assists.** Die geef je zelf in
en die kloppen.

**Dit draait de regel van v1.8.0 terug.** Stond er een verdeling over de blokken in het wedstrijdplan
(een opstelling voor een later blok, of een geplande wissel), dan rekende de app daar tot nu toe
speelminuten uit en telden die volwaardig mee. Maar een plan zegt wat de bedoeling was, niet wat er
gebeurd is — en eenmaal die minuten in een gemiddelde zitten, kan je ze niet meer van gemeten
minuten onderscheiden.

**Ook de wedstrijden die je sinds v1.8.0 zo afsloot.** Die plancijfers worden niet meer gelezen, dus
ze verdwijnen ook uit je bestaande statistieken. Ze blijven wel in de gegevens staan; sluit je zo'n
wedstrijd opnieuw af, dan worden ze definitief opgeruimd.

Waar je dat merkt: in het venster **Uitslag ingeven** staat nu vooraf één vaste regel die zegt wat er
wel en niet meetelt — hij hangt niet langer af van je plan. In het verslag en de PDF staat bij zo'n
wedstrijd dat ze niet live gevolgd is. In **Fair-play · minste speeltijd** telt ze niet meer mee als
noemer, en het merkje "× speeltijd volgens het wedstrijdplan" bij een speler is verdwenen.

De kaart **Speeltijd volgens dit plan** op het voorbereidingsscherm blijft gewoon staan: dat is je
plan, geen statistiek.

---

## v1.22.0

**Gebruikscijfers: hoeveel mensen gebruiken de app, en hoe vaak?** In App-beheer staat er een nieuw
scherm **Gebruikscijfers**, waar alles wat over het gebruik van de app gaat nu samen staat. Per
periode — vandaag, de laatste 7 dagen en de laatste 30 dagen — zie je hoeveel verschillende
bezoekers er waren en hoeveel bezoeken (sessies) ze samen brachten. "Nu online" staat er bovenaan
als één getal, met de weg naar de volledige lijst; de twee losse getallen die onderaan bij Alle
gebruikers stonden ("vandaag actief", "deze week actief") zijn ernaartoe verhuisd.

**Accounts en gasten staan naast elkaar, nooit opgeteld.** Een gast kijkt mee via een
uitnodigingslink en krijgt bij elke installatie automatisch een nieuw account. Dat cijfer zegt dus
wel iets over hoe druk het is, maar niet over hoeveel mensen het zijn — en daarom mag het nooit in
hetzelfde getal terechtkomen als de accounts, waar één mens één account is.

**Sessies konden vroeger niet geteld worden.** De app bewaarde per persoon enkel het láátste moment
dat hij ze opende. Nu komt er per dag, per persoon, per bezoek één tijdstip bij in de databank —
zonder naam, zonder ploeg, zonder wedstrijd. Eén sessie is één bezoek: de app sluiten en binnen het
halfuur opnieuw openen blijft hetzelfde bezoek, dus herladen telt niet mee. Dagen ouder dan zes
weken ruimt het scherm zelf op.

> **Dit vraagt nieuwe beveiligingsregels** (`database.rules.json`, tak `usage`) die met de hand in
> de Firebase-console gepubliceerd moeten worden. Tot dan blijft de app gewoon werken: het scherm
> zegt dat de sessieteller nog niet beschikbaar is en toont ondertussen wat het wél weet — hoeveel
> accounts de app in die periode nog openden, uit "laatst actief".

---

## v1.21.2

**De melding "je bent offline" verschijnt niet meer bij elke hik.** De app wachtte al even af voor ze
dat zei, maar dat gold enkel voor de verbinding met de databank — meldde je telefoon zélf een korte
onderbreking, dan stond de oranje balk er onmiddellijk. Die ene weg sloeg de wachttijd dus over, en
daarmee bleef de klacht van v1.9.4 in de praktijk bestaan.

Nu wachten beide signalen even af, op één plek in de code. Bij het opstarten van de app krijgt de
verbinding wat meer tijd, want dan is "nog niet verbonden" gewoon de normale gang van zaken en niet
een storing. En een app die uit de achtergrond terugkomt begint opnieuw te kijken, in plaats van de
melding te tonen van een onderbreking die tijdens het wegklikken al voorbij was.

Blijft de verbinding écht weg, dan verschijnt de melding zoals voorheen — nagemeten in de draaiende
app: bij een hik van een seconde blijft het scherm rustig, na negen seconden zonder verbinding staat
de balk er, en zodra de verbinding terug is verdwijnt hij meteen.

---

## v1.21.1

**Een toestel dat achterloopt kan niet meer door een al gespeelde wedstrijd tikken.** Stond de app op
een tweede toestel nog op een oude stand van de wedstrijd, dan kon je daar gewoon "kwart afsluiten"
en "volgend kwart starten" blijven aantikken — ook al was die wedstrijd elders allang uitgespeeld.
Elke start zette een kwart met de klok van *dat* moment in de lijst en voerde de klaargezette wissels
een tweede keer uit.

Gebeurd op een echte wedstrijd op 29-08-2026: zeven kwartovergangen in 43 seconden, uren na de
wedstrijd zelf. Gevolg: vier kwarten met een verkeerde klok (kwart 4 stond op 55 minuten), elke
pauzewissel dubbel, twee spelers op dezelfde plek op het velddiagram, en speelminuten die nergens
meer op sloegen. De wedstrijd is nadien volledig hersteld — de gebeurtenissen dragen elk hun echte
kloktijd, en daaruit is de juiste klok terug te rekenen.

Er zitten nu **drie sloten** op, want één was niet genoeg.

**Een kwart dat al gespeeld is, kan je niet opnieuw starten of afsluiten.** Het starten en afsluiten
keken naar de klok zoals dat ene toestel ze kende — op een achterlopend toestel net het stuk dat niet
klopt. Ze kijken nu naar de gebeurtenissen: die worden bij het samenvoegen van twee toestellen van
beide kanten verenigd. Is het kwart daar al begonnen of al afgesloten, dan gaat de tik niet door en
zegt de app dat dit toestel achterloopt. "Opnieuw beginnen", "toch nog niet gestart", een verlenging
en "verkeerd afgesloten — hervatten" blijven gewoon werken.

**Een wedstrijd die je offline bijhield, gooit de gebeurtenissen van het andere toestel niet meer
weg.** Werkte je zonder verbinding, dan hield de app terecht jouw versie aan — maar ze liet daarbij
álles vallen wat er intussen elders bijgekomen was. Daardoor wist zo'n toestel nooit dat die kwarten
al gespeeld waren, en ging het slot hierboven niet af. De twee lijsten worden nu verenigd; wat je
bewust verwijderd hebt, blijft verwijderd.

**En de klok van een kwart wordt vanzelf rechtgezet.** Elke start van een kwart wordt opgeslagen mét
het tijdstip waarop hij gebeurde. Wijkt de bewaarde klok van een kwart daar uren van af, dan is ze
niet te vertrouwen en bouwt de app ze terug op uit die tijdstippen — het vroegste startsignaal is het
echte, een later signaal voor hetzelfde kwart is de dubbelloop. Dat gebeurt bij elke synchronisatie,
dus **wedstrijden die nu al een scheve klok hebben, zetten zichzelf recht** zodra ze binnenkomen. Een
duur die je zelf corrigeerde met "Duur aanpassen" blijft daarbij staan — die wordt niet als fout
gezien.

---

## v1.21.0

**De hele wedstrijd staat nu als tijdlijn boven de planningskaart.** Daar stonden twee dingen die
hetzelfde zeiden: een rij naamloze bolletjes boven de kaart, en binnen het kader de twee chips van
het blok waar je op stond. Samen zeiden ze nog altijd niet wáár in de wedstrijd er iets gepland
stond — dat moest je blok per blok gaan bekijken.

Nu is er één strook, met **elk moment van de wedstrijd** erop: Start · 7,5' · 15' · 22,5' · 30' ·
37,5' · 45' · 52,5', gegroepeerd per kwart met "Kwart 1" tot "Kwart 4" erboven. Elk chipje is
aantikbaar en brengt je meteen naar dat moment, ook in een ander kwart. De kop "Kwart 1 / 4" en de
pijltjes blijven werken zoals je gewend bent.

Een chipje staat **grijs met een stippellijn** wanneer er op dat moment niets aan de ploeg
verandert: het kwart heeft geen eigen opstelling, of er staat tijdens dat kwart geen wissel klaar.
Aantikken kan gewoon — je landt dan op de uitnodiging om er wissels klaar te zetten. Zo zie je in
één oogopslag waar je plan iets doet en waar nog niet.

Op een telefoon staan de vier kwarten als 2 × 2; vanaf een tabletbreedte op één regel. De chips zijn
bewust allemaal even groot en ruim genoeg om met een vinger te raken — dat weegt zwaarder dan alles
op één lijn krijgen. Dezelfde strook staat in de planningskaart tijdens de wedstrijd, daar vanaf het
eerstvolgende kwart, en ook wanneer je met het potlood aan het plan werkt.

---

## v1.20.0

**Een gele of rode kaart voor een tegenspeler kan je nu registreren.** Tot nu vroeg het kaartvenster
meteen "voor welke speler?" en toonde het enkel je eigen selectie — een kaart aan de overkant was
nergens kwijt te raken, terwijl de afgevaardigde ze wel op zijn blad noteert.

Het venster begint nu met dezelfde vraag als bij een goal of een penalty: **voor wie?** Kies je de
tegenstander, dan verdwijnt het spelersrooster en blijft er één optioneel veld over: het
**rugnummer**. Een naam vraagt de app niet — ze kent de kern van de tegenstander niet. Laat je het
nummer leeg, dan staat er gewoon "Gele kaart tegenstander". Typ je "nr. 7", dan houdt de app daar
`7` van over. Achteraf aanpassen of leegmaken kan via het potloodje bij de gebeurtenis.

Zo'n kaart verschijnt in de **tijdlijn** van het livescherm en het verslag, valt onder de filter
**Kaarten**, en staat in het **deelbericht** en de **CSV-export**. Bij de wedstrijdstatistieken
stond de kolom **Tegen** bij de kaarten altijd leeg — er viel niets te tellen; die is nu gevuld, op
het scherm én in de PDF, net als bij de hoekschoppen en de penalty's. Verberg je de kaarten voor
kijkers, dan vallen die van de tegenstander mee weg.

Wat ze bewust **niet** doet: ze raakt je eigen ploeg niet aan — geen speelminuten, geen uitsluiting,
niets aan het veld. Er volgt ook geen automatische rode kaart bij een tweede gele voor de
tegenstander: zonder hun kern weet de app niet of het dezelfde speler is. Voor je eigen spelers
blijft die automaat werken zoals altijd. De seizoenscijfers, de tucht per speler en het
spelersoverzicht tellen enkel je eigen kaarten — daarvoor is een kaart voor de tegenstander een
eigen soort gebeurtenis geworden en geen vlagje op de bestaande kaart, zodat geen enkele teller ze
per ongeluk op naam van een eigen speler kan zetten.

## v1.19.0

**Zie hoeveel mensen de app open hebben, en hoeveel er een wedstrijd volgen.** Tot nu was daar geen
antwoord op: het enige cijfer dat bestond, stond in de Firebase-console als één getal voor de hele
app, zonder te zeggen wie of waar.

In **App-beheer** staat een nieuw scherm **'Nu online'**, enkel voor de eigenaar. Bovenaan twee
getallen — hoeveel mensen de app open hebben en hoeveel daarvan een wedstrijd volgen — en daaronder
per ploeg wie dat is en wat hij aan het doen is ("volgt de lopende wedstrijd tegen X", "in de app").
Wie aangemeld is maar nog geen ploeg koos, staat apart. Het scherm beweegt live mee.

Op het **wedstrijdscherm** ziet wie de wedstrijd bijhoudt een klein oogje met een aantal naast de
stand: hoeveel anderen deze wedstrijd op dit moment volgen. Bij niemand blijft het leeg. Een kijker
ziet die teller niet, en er staan nooit namen bij — het gaat om ouders die meekijken.

Bij **Alle gebruikers** staat voortaan per persoon wanneer hij de app laatst opende, met bovenaan
"vandaag actief" en "deze week actief". Die datums beginnen te lopen vanaf deze versie: wie de app
sindsdien niet opende, heeft nog geen datum, en dat betekent niet dat hij ze niet gebruikt.

Onder de motorkap laat Firebase zelf het aanwezigheidsbriefje van een toestel verdwijnen zodra de
verbinding wegvalt, dus ook bij een lege batterij of een gesloten browser. Er wordt geteld per
persoon en niet per toestel: twee tabbladen zijn één mens. Het blijft een benadering — een gesloten
verbinding wordt tot ongeveer een minuut later opgemerkt, en een telefoon die het bereik verliest
valt tijdelijk uit de lijst. Dat staat ook op het scherm zelf.

`database.rules.json` heeft er twee takken bij (`presence` en `lastSeen`). Zolang die regels niet
gepubliceerd zijn, houdt de hele laag zich stil: de tellers blijven leeg, het overzicht zegt waarom,
en de app werkt verder zoals voordien.

## v1.18.2

**Een speler die in de pauze naar de bank ging, kreeg in het kwartoverzicht soms `0'` te zien in
plaats van een streepje.** Gevonden in het verslag van de wedstrijd van 29-08-2026: één speler stond
op `0'` in een kwart dat hij helemaal op de bank zat, terwijl vier ploegmaats in dezelfde situatie
netjes een streepje kregen.

De oorzaak zat in het tijdstip van een pauzewissel. Die wordt pas weggeschreven wanneer je het
volgende deel start, en dat gebeurde in deze volgorde: eerst het nieuwe blok openen (de klok krijgt
zijn starttijd), dan pas de klaargezette wissels loggen met "de speeltijd van nu". Was er tussen die
twee stappen een milliseconde verstreken, dan viel de wissel technisch gezien *ná* de kwartgrens en
had de speler die eraf ging een flintertje speeltijd in een kwart waarin hij niet speelde. Afgerond
werd dat `0'`. Of die milliseconde net tikte is kop of munt, vandaar dat het bij de ene speler
opviel en bij de andere niet — en bij wie later in datzelfde kwart nog inviel, verdween het in het
afgeronde getal.

Twee dingen aangepast. Een wissel die in de pauze klaargezet is, krijgt nu als tijdstip exact het
begin van het nieuwe deel — wat in de code al als bedoeling stond voor pauze-gebeurtenissen, maar
door dit ene pad niet gevolgd werd. En in het kwartoverzicht (scherm én PDF) telt minder dan één
seconde in een deel als niet gespeeld: zo staan ook de wedstrijden die je al gespeeld hebt meteen
juist, want die dragen dat flintertje nog in hun gegevens. Een echte wissel duurt nooit korter dan
een seconde, dus er kan niets echts wegvallen.

Aan opgeslagen gegevens verandert niets: bestaande wedstrijden worden niet aangeraakt, enkel anders
gelezen.

## v1.18.1

**Dezelfde wissel kon een tweede keer klaargezet worden in een later kwart, en niets waarschuwde
ervoor.** Gevonden op een echte wedstrijd: één wissel gepland tijdens kwart 3, en in kwart 4 stond
diezelfde wissel er nog eens — terwijl die speler daar volgens het plan al af was.

De oorzaak: de app gaf twee verschillende antwoorden op de vraag *wie staat er bij de start van kwart
4 op het veld?* De planningskaart en de PDF rekenden de geplande wissels van de kwarten ertussen mee;
het venster **Wissels plannen** deed dat niet en viel terug op de startopstelling. Daardoor bood dat
venster iemand aan die er al af was, en de controle die zulke wissels normaal in het rood zet keek
naar datzelfde verkeerde veld en zag geen probleem. Op het veld zelf was er niets van te merken: een
onuitvoerbare wissel werd stilzwijgend overgeslagen. Beide plekken rekenen nu hetzelfde. Bij een
wedstrijd die bezig is verandert er niets: wat er in het lopende kwart nog klaarstaat blijft buiten
beschouwing, want een geplande wissel gaat nooit vanzelf af.

**In de planning zie je nu per kwart of er iets klaarstaat.** Naast de bestaande ● (dit kwart heeft
een eigen opstelling) staat er een wisselteken met het aantal wissels dat voor dat kwart klaargezet
is, en een kompas voor de positiewissels. Tot nu was er geen enkel teken bij een kwart dat afwijkt
doordat er tijdens dat kwart gewisseld wordt — je zag het verschil wel op het veld, maar de kop erbij
bleef zwijgen.

**Een naam die je op een ander toestel verbetert, komt nu ook hier terecht.** Een wedstrijd bewaart
zijn eigen kopie van de spelersnaam — bewust, want een gastspeler of iemand die de ploeg verliet
heeft geen kern meer om op terug te vallen. Die kopie werd rechtgezet op het toestel waar je de naam
typte, maar kwam de correctie via de cloud binnen, dan bleven de wedstrijden hier op de oude naam
staan en herstelde niets dat nog. Enige uitweg was de selectie van elke wedstrijd opnieuw opslaan.
Nu wordt de correctie ook toegepast op de wedstrijden die nog niet begonnen zijn.

**De PDF van een wedstrijd draagt nu het ploeglabel in zijn bestandsnaam.** Speelden Groen en Zwart
op dezelfde dag tegen dezelfde tegenstander, dan kregen hun verslagen exact dezelfde naam: de tweede
download overschreef de eerste, of kwam binnen met een "(1)" erachter. Het label hangt nu vast aan je
eigen ploegnaam, waar die in de naam ook staat — dus vooraan bij een thuiswedstrijd
(`20260830_U11A_Groen_vs_KFC_Elders.pdf`) en achteraan op verplaatsing
(`20260830_KFC_Elders_vs_U11A_Groen.pdf`). Tegelijk is de naam korter en netter: de datum aan elkaar
en geen spaties meer, want een telefoon kapt een lange naam af in de downloadlijst en dan valt net
het stuk weg waaraan je de twee onderscheidt. Geldt voor het verslag én voor het wedstrijdplan; het
tornooiverslag blijft zoals het was, want dat bundelt alle wedstrijden van het tornooi in één PDF.

## v1.18.0

**De prullenmand is geen eenrichtingsstraat meer: wat erin zit, kan je nu ook definitief wissen.**
Tot nu kon je een verwijderde wedstrijd, een tornooi of een ploeg enkel terugzetten. Wat er ooit in
belandde, bleef er dus voor altijd staan — ook wat je bewust en definitief kwijt wou.

Naast elke regel staat nu een rode knop **'Definitief wissen'**, met een bevestiging die zegt dat het
onomkeerbaar is. Daarna is de bewaarde kopie echt weg: er wordt bewust geen tweede back-up gemaakt,
anders zou "definitief" niet definitief zijn.

Wie wat mag, blijft gelijk aan wie mag terugzetten: een ploegbeheerder voor de wedstrijden en
tornooien van zijn eigen ploeg, en enkel de eigenaar voor de verwijderde ploegen. De Firebase-regels
zijn hiervoor niet gewijzigd — wissen is technisch dezelfde bewerking die "Terugzetten" als eerste
stap al deed.

## v1.17.4

**Het potloodje voor een snelle notitie verdween achter de tabbalk, en twee handleidingbeelden liepen
niet zuiver af.** Twee kleine dingen, allebei gevonden door de schermbeelden pixel voor pixel na te
kijken.

De twee zwevende knoppen tijdens een wedstrijd — *snelle notitie* en *moment markeren* — stonden
onder de tabbalk onderaan (`z-index` 49 tegenover 50). Zolang die balk aan de onderkant plakt raken ze
elkaar niet, maar helemaal naar beneden gescrold zakt de balk terug naar zijn eigen plek en schuift
het potloodje erachter. Nu staan de knoppen erboven.

In de handleiding is het beeld van de **seizoenscijfers** opnieuw genomen: de bovenrand liep dwars
door de eerste rij tegels, zodat je van *Gespeeld / Winst / Gelijk* enkel de labels zag en de cijfers
half. Het beeld van het **pauzescherm** is meegenomen, zodat het potloodje er nu volledig op staat.

## v1.17.3

**De zusterploegen bleven leeg voor een gewone ploegbeheerder.** Wie geen eigenaar of clubbeheerder
is — dus zowat iedereen — kreeg geen enkele andere ploeg te zien: de knop verscheen niet, en bij het
inlezen van een voorbereiding werd er nergens anders gezocht. Oorzaak was v1.17.2 van een uur eerder:
die vroeg van elke ploeg op of ze gearchiveerd was, en dat veld mag een beheerder van een zusterploeg
niet lezen. Eén geweigerde lezing en de hele lijst viel weg. De app gaat nu verder met wat ze wél mag
lezen in plaats van de ploeg te laten vallen.

> Er horen twee kleine leesregels bij, voor de **naam** en het **archiefvinkje** van een ploeg uit je
> eigen club. Publiceer ze in de Firebase-console. Zonder die regels werkt alles gewoon, met twee
> schoonheidsfoutjes: een gearchiveerde ploeg kan nog in de keuzelijst staan, en een ploeg die
> hernoemd is draagt daar nog haar oude naam.

## v1.17.2

**Gearchiveerde ploegen stonden tussen de zusterploegen.** Bij "+ Speler van andere ploeg" en bij
"Speler bijzetten" kon je een speler kiezen uit een ploeg die je club gearchiveerd had. Overal elders
in de app is zo'n ploeg verborgen; nu ook hier. Een ploeg zonder spelers verdwijnt meteen uit de
keuzelijst in plaats van er leeg in te blijven staan.

Onderhuids ook de manier waarop de app de juiste kern bij een ploeg zoekt: die vergeleek het id van
de ploeg met dat van haar spelerskern, en die twee zijn nooit gelijk (ze schelen één teken, ze worden
milliseconden na elkaar aangemaakt). Het werkte tot nu toe door een tweede poging die op "heeft
spelers" zocht — toeval dus. Nu wordt de kern op naam herkend, en de ploegnaam komt van de ploeg zelf
in plaats van uit de kern, zodat een hernoeming meteen doorwerkt.

## v1.17.1

**De handleiding en de opstartmelding leggen nu ook uit wat er met een speler van een andere ploeg
gebeurt.** De functie zelf kwam er in v1.17.0, maar nergens stond het beschreven — en het is net iets
waarvan je moet wéten dat het gebeurt.

Op de handleidingpagina *"Voorbereiding van de trainer"* staat er een eigen stuk over: dat de app een
naam die niet in je eigen kern staat ook opzoekt bij de andere ploegen van je club, dat zo iemand als
**gastspeler** bijgezet wordt mét de koppeling naar zijn eigen kern, en dat zijn speelminuten daardoor
ook in **zijn** cijfers meetellen. Met de grens er duidelijk bij: dit werkt binnen je eigen club en
enkel bij ploegen waar jij beheerder van bent. Speelt er iemand mee van een andere club, dan kies je
*"+ als losse speler toevoegen"* — die komt wel op het blad, maar zonder koppeling.

Het venster dat bij het opstarten verschijnt, kreeg er een punt over bij.

## v1.17.0

**Een speler van een andere ploeg van je club bijzetten.** Tot nu had je de knop "+ Speler van andere
ploeg" enkel als je zelf meer dan één ploeg beheerde. Wie maar één ploeg heeft — de meeste
afgevaardigden en trainers — kon alleen een naam intikken bij "Losse speler", en die speler bleef
voor de app een onbekende. Nu staan de **andere ploegen van je eigen club** gewoon in dat lijstje:
je kiest de speler zoals hij bij hen bekendstaat, en zijn optreden telt daardoor ook mee in zijn
eigen cijfers ("ook gastspeler bij"). Over de clubgrens heen verandert er niets.

> Dit steunt op een verruiming van de leesrechten: een ploegbeheerder mag de **kern** (namen,
> rugnummers, posities) van de zusterploegen van zijn club inkijken. Wedstrijden, notities en
> ledenlijsten blijven dicht. De aangepaste regels moeten in de Firebase-console gepubliceerd worden;
> zolang dat niet gebeurd is, gedraagt de app zich exact zoals voordien.

**Ook tijdens de wedstrijd.** "Speler bijzetten" in het livescherm had enkel je eigen rooster en
"Losse speler". Daar staat nu ook **"Speler van een andere ploeg"**, met dezelfde ploegen van je
club. Handig voor precies het geval waarvoor die knop bestaat: iemand die van het andere veld komt
bijspringen. Hij komt op de bank, met het merkje "gast".

**PSD-import: een naam die niet in je kern staat.** Twee dingen opgelost:

- Bij elke naam van het blad kan je nu **"+ als losse speler toevoegen"** kiezen. Hij komt met de
  naam van het blad in deze ene wedstrijd terecht, met het merkje "gast", en verschijnt gewoon in de
  opstelling, het verslag en de PDF. Voordien kon je zo'n naam enkel laten vallen, en bleef zijn
  plaats op het veld leeg.
- De app **zoekt de naam ook in de andere ploegen van je club** en koppelt hem daar als hij er
  eenduidig in staat — dan komt hij als gastspeler binnen in plaats van als losse speler.

**PSD-import liep vast wanneer er één speler ontbrak.** Kon één veldspeler niet gekoppeld worden, dan
weigerde het overnemen met "Zet 8 spelers op het veld — er staan er nu 7": een melding waar je in dat
scherm niets mee kon, want er staat geen veld. De import stopte en er werd niets bewaard. Nu vraagt
de app vooraf of het zo mag, noemt ze wie er niet gekoppeld is, en wijst ze naar de losse speler. Ga
je toch door, dan komt de opstelling binnen met die ene plaats open — die vul je daarna zelf aan.

## v1.16.1

**Een nieuwe functie wordt nu vaker aangekondigd, met een vinkje om ervan af te zijn.** Het venster
"wat is er nieuw" verscheen één keer bij het opstarten en daarna nooit meer. Wie het wegklikte omdat
hij net met iets anders bezig was, kreeg het nooit terug — en heeft dus nooit geweten dat de functie
bestond.

Nu komt zo'n melding bij elke start terug, met twee remmen erop. Onderaan staat een vinkje
**"Niet meer tonen"** waarmee je er meteen van af bent, en zonder dat vinkje stopt ze na drie keer
vanzelf; bij die derde keer staat eronder dat het de laatste is. Zo blijft een aankondiging opvallen
zonder iemand te blijven onderbreken die er niet in geïnteresseerd is.

Er staat ook een knop **"Meer uitleg in de handleiding"** bij, die rechtstreeks naar het juiste
hoofdstuk springt in plaats van naar de eerste pagina.

Het vinkje wordt bewaard op het moment dat je het aanzet, niet pas bij het sluiten — het venster gaat
ook dicht als je ernaast tikt, en anders zou je keuze verloren gaan. Wie de app voor het eerst
installeert krijgt zo'n melding nog steeds niet, en wie alleen meekijkt evenmin — wordt die later
ploegbeheerder, dan krijgt hij ze alsnog.

Op dit moment is de aankondiging die terugkomt die van de **voorbereiding van de trainer** (v1.15).

---

## v1.16.0

**De tijdstippen in het verslag lopen door over de hele wedstrijd.** Op vraag van de trainers: een
doelpunt in het derde blok stond er als "1'" omdat de klok bij elk blok opnieuw begon te tellen. Nu
staat er "31'", zoals je het op televisie en op elk wedstrijdblad ziet. Loopt een blok uit, dan telt
die extra tijd apart mee: de zestiende minuut van het eerste blok is "15'+1'".

Dat geldt voor het verloop op het scherm, voor de wissels en positiewisselingen in de kaders per
blok, en voor de tijdlijn in de PDF. De samenvatting bovenaan het verslag, de deel-tekst voor
WhatsApp en de export naar Excel rekenden al zo — die drie en het verslag spreken elkaar nu niet
langer tegen.

Wil je een tijdstip rechtzetten, dan tik je nog altijd de minuut **binnen dat blok** in; het venster
zegt dat er nu uitdrukkelijk bij.

**En er wordt nergens nog een minuut verzonnen.** Geef je een uitslag in met "Snel resultaat", dan
hebben die doelpunten geen moment — ze zijn nooit op een klok gelogd. In het verloop stond daar al
een streepje, maar in de samenvatting bovenaan het verslag en in de tekst voor WhatsApp stonden ze
allemaal op "1'", alsof er vier doelpunten in de eerste minuut vielen. De samenvatting toont nu ook
een streepje; in de WhatsApp-tekst valt de minuut gewoon weg, want "⚽ – Jonas" leest als een
tikfout.

---

## v1.15.3

**Het inlezen werkt nu ook met een blad dat op één pagina bewaard is, en met 5v5.** Een trainer stuurde
een wedstrijdvoorbereiding door die er anders uitzag: 5 tegen 5, en alles op één lange bladzijde in
plaats van vier bladzijden — hij kon dat niet anders bewaren. De app zei daarop dat er geen
spelerslijst op het blad stond, terwijl die er wel degelijk was.

Dat lag niet aan één ding. Zo'n bestand van een **Mac** zit fundamenteel anders in elkaar dan een
afdruk uit Chrome: de tekst staat er op een andere manier in en verwijst naar de lettertypes op een
andere plaats, waardoor er letterlijk geen letter uit te halen viel. Daarbovenop staan de momenten
daar in een **raster** van drie naast elkaar en twee onder elkaar, terwijl de app één rij verwachtte;
en de shirtjes op het veld plakten de titels van drie blokken aan elkaar tot één onleesbare regel.
Alle vier die punten zijn opgelost.

Meteen ook de eerste **5v5**-voorbereiding die door de molen ging: de opstelling wordt herkend als
*Ruit (1-2-1)* en alle vijf de momenten komen op het juiste blok terecht. Valt een moment buiten de
wedstrijd — het blad ging tot 60', bij vier blokken van een kwartier houdt het op 60 op — dan wordt
dat overgeslagen en staat erbij hoeveel.

Accenten in namen worden nu ook uit zulke bestanden juist gelezen, wat nodig is om ze aan je kern te
kunnen koppelen. De twee bladen die al werkten, geven exact hetzelfde resultaat als voordien.

## v1.15.2

**Bij de uitleg staat nu dat je de PDF op een computer maakt.** De stappen naar de
wedstrijdvoorbereiding leidden je door ProSoccerData zonder te zeggen op wélk toestel. Wie het op zijn
gsm probeerde, liep vast bij de laatste stap: in de PSD-app op een telefoon of tablet is er geen
printvenster, dus raak je daar niet aan een PDF. Stap 1 zegt nu "ga op een computer naar
ProSoccerData" — op het inleesscherm zelf én op de handleidingpagina — en op beide plaatsen staat het
er onder de stappen nog eens apart bij, met de reden. Met de vermelding dat het inlezen zelf daarna
gewoon kan op het toestel waar je de PDF bij de hand hebt. Het punt in het "wat is er nieuw"-venster
van 1.15 zegt hetzelfde.

## v1.15.1

**De handleiding legt de PSD-import uit.** Er staat een nieuwe pagina *"Voorbereiding van de trainer"*
tussen *Selectie & opstelling* en *Live wedstrijd bijhouden*: waar de knop staat en waarom hij
verdwijnt zodra er een selectie is, hoe je in ProSoccerData aan die PDF komt, wat je op het
voorstelscherm te zien krijgt en wat er na het overnemen klaarstaat.

Twee dingen staan er uitdrukkelijk bij, omdat ze anders voor verrassingen zorgen: het blad zegt
**niet** wie er niet beschikbaar is (dat vul je nadien aan, anders klopt het aanwezigheidspercentage
niet), en de wedstrijdgegevens zelf — uur, terrein, soort, truikleur — blijven staan zoals ze in
de app stonden. Bovenaan de pagina staat, net als in de app zelf, dat dit voorlopig een demo-functie
is.

De pagina heeft nog geen schermafbeeldingen; de PDF-download van de handleiding werkt gewoon mee.

## v1.15.0

**De voorbereiding van de trainer inlezen uit een PDF.** Werkt je trainer in ProSoccerData, dan
drukt hij zijn wedstrijdvoorbereiding af als PDF: op dat blad staan de selectie, de startopstelling
en de opstelling bij elk volgend moment. Die kan je nu rechtstreeks inlezen in plaats van alles over
te tikken. Bij een geplande wedstrijd waar nog geen selectie is, staat er een knop
**"Voorbereiding van de trainer (PDF)"**.

Je krijgt eerst een voorstel te zien: welke wedstrijd op het blad staat, wie de trainer selecteerde
en wie dat in jouw kern is, en de opstelling per moment met de positienummers erbij. Namen die niet
letterlijk gelijk zijn worden herkend ("Reyes Henao Julio Cesar" is "Julio Reyes", en een
schrijfwijze die Ã©Ã©n letter afwijkt ook); wat de app niet zeker weet, wijs je zelf aan in een
keuzelijst. Pas als je op **Overnemen** tikt wordt er iets bewaard.

Wat er dan klaarstaat is een gewone selectie met een gewone opstelling en een gewoon wedstrijdplan:
alles blijft daarna te bewerken zoals altijd. De momenten van het blad landen op het juiste blok â€”
15' is de start van kwart 2, 7' het wisselmoment halverwege kwart 1 â€” en de wissels en
positiewissels leidt de app zelf af uit de opstelling die de trainer tekende, precies zoals wanneer
je in de planningskaart een eindveld tekent.

De opstelling wordt herkend aan haar vorm (hoeveel spelers per rij, van achter naar voor), dus de
formatie wordt mee ingevuld. Herkent de app de vorm niet, dan zet ze de spelers zo goed mogelijk op
het veld en zegt ze dat erbij.

Er is geen PDF-bibliotheek voor nodig: net als bij de kalenderimport leest de app het bestand zelf,
op het toestel. Er gaat niets naar een server, en de app wordt er niet zwaarder van.

Op het scherm staat stap voor stap hoe je aan die PDF komt (in PSD: een geplande wedstrijd openen,
rechtsbovenaan "Bekijk wedstrijdvoorbereiding", dan het printicoon en bewaren als PDF). Er staat ook
duidelijk bij dat dit voorlopig een **demo-functie** is en vatbaar voor fouten — zowel op de
uitlegpagina als op het voorstelscherm waar je beslist om over te nemen. Wie de app al gebruikt,
krijgt bij de eerstvolgende opstart eenmalig een venster over deze nieuwe functie.

## v1.14.4

**Bij "Uitslag ingeven" staat de thuisploeg nu links.** De twee invulvakjes hadden altijd de eigen
ploeg links staan, terwijl de hele app de score in thuisploeg-eerst volgorde schrijft. Bij een
uitwedstrijd tikte je dus een 3 in het linkervakje, en zei de knop eronder `1-3` — die volgde de
juiste volgorde al wél. Nu wisselen de vakjes mee: thuis staat je eigen ploeg links, uit staat de
tegenstander links. Bij een tornooiwedstrijd blijft je eigen ploeg vooraan, want daar is geen
thuisploeg.

Aan de opgeslagen uitslag verandert niets: de vakjes horen bij de ploeg en niet bij de plaats, dus
wat je in het vakje met jouw ploegnaam tikt, blijft jouw score.

## v1.14.3

**"Accounts zonder ploeg" bij Alle gebruikers.** Dat scherm bouwde zijn lijst per ploeg op, dus wie
zich aanmeldde maar bij geen enkele ploeg zit, kwam nergens voor — net de persoon die je zoekt als
iemand belt met "ik zie niets in de app". Onderaan staat nu een groep met die accounts: naam,
e-mailadres, en een merkje wanneer iemand clubbeheerder is, ploegen mag aanmaken of een openstaande
aanvraag heeft. Staat een e-mailadres nog niet bevestigd, dan staat dat erbij — op zo'n adres kan je
iemand niet als beheerder aanstellen.

Er was hiervoor geen wijziging aan de beveiligingsregels nodig: de app houdt al een e-mailindex bij
die bij elke aanmelding geschreven wordt en die de eigenaar volledig mag lezen.

**De ploegen staan nu dicht.** Elke ploeg stond open, en met een club vol ploegen werd dat één lange
lijst. Nu zie je eerst de ploegen met hun aantal leden, met bovenaan één knop om alles open of dicht
te klappen. Het zoekveld werkt voortaan ook op de ploegnaam en klapt open wat overeenkomt.

---
## v1.14.2

**De uitslag kleurt nu naar het resultaat.** Op de wedstrijdkaart stond de score altijd in dezelfde
kleur, en in het verslag stond óns cijfer altijd groen — ook na een 1-3, wat las als winst. Nu is
een gewonnen wedstrijd groen, een verloren wedstrijd rood en blijft een gelijkspel staan zoals hij
stond. In het verslag kleuren allebei de cijfers mee, zodat `1 – 3` in het rood meteen leest als een
verlies.

Een gewonnen strafschoppenreeks kleurt groen, ook al staat de score gelijk — dezelfde regel die de
statistiek en de tornooipunten al volgden. Een wedstrijd zonder bijgehouden uitslag krijgt geen
kleur.

Enkel bij afgesloten wedstrijden. Tijdens een live wedstrijd blijft de score staan zoals hij was:
daar is nog geen uitslag om te kleuren, en de score zou bij elk doelpunt van kleur wisselen.

## v1.14.1

**Geïmporteerde clubnamen en plaatsen staan niet meer in kapitalen.** De bondskalenders leveren de
tegenstander als `R. KNOKKE FC` of `KSK DE JEUGD LOVENDEGEM` en de plaats als `SPORTPARK DE LEIE,
KORTRIJKSESTRAAT 12`, en zo kwamen die in de lijst, in het verslag en in de PDF terecht. Bij het
importeren worden ze nu omgezet naar `R. Knokke FC`, `KSK De Jeugd Lovendegem` en `Sportpark De
Leie, Kortrijksestraat 12`. Afkortingen blijven kapitaal (FC, KSV, KAA, OHL), streepjes en punten
beginnen opnieuw (`Sint-Eloois-Winkel`, `K.V.C.`, `A. Rodenbachstraat`), en tekst waar al een kleine
letter in staat blijft onaangeroerd — die heeft iemand bewust zo getypt. Werkt zowel voor een
ICS-kalender als voor een xlsx- of csv-tabel. Bestaande wedstrijden die je opnieuw importeert en
laat bijwerken, krijgen de nette schrijfwijze mee.

## v1.14.0

**"Geselecteerd" telt nu per speeldag in plaats van per wedstrijd.** Speel je met twee ploegen
tegelijk, dan is dat één kans om geselecteerd te worden — je kan maar in één van beide staan. Toch
woog zo'n dag verschillend: wie bij de ene meespeelde kwam op 1/1 (de andere werd hem niet
aangerekend, want hij was die dag elders opgesteld), maar wie bij géén van de twee gekozen werd,
kreeg 0/2. Nu telt de speeldag voor iedereen één keer.

**Uitgestelde wedstrijden horen bij dezelfde speeldag.** Twee wedstrijden vormen samen één speeldag
als hun datums binnen één dag van elkaar liggen (dezelfde dag, of zaterdag en zondag) óf als er bij
allebei hetzelfde in het veld **Speeldag** staat. Zo blijft speeldag 12 één speeldag, ook wanneer de
tweede wedstrijd naar woensdag verschoven wordt. Dat geldt enkel binnen dezelfde ploeg, hetzelfde
seizoen en dezelfde soort, en enkel wanneer het veld bij allebei ingevuld is — je moet dus niets
verplicht invullen, het werkt alleen scherper wanneer je het wél doet.

Het getal naast het percentage leest daardoor als "in 8 van de 10 **speeldagen**". Op de
statistiekenpagina en in het spelerdetail staat nu hetzelfde cijfer; de uitleg in de handleiding is
mee aangepast.

---
## v1.13.2

**De opstelling staat nu in een kader, de wissels eronder erbuiten.** De twee chips, het veld en de
bank horen bij één moment in het blok en wisselen samen mee; "Geplande wissels tijdens kwart 1" geldt
voor het hele kwart en blijft daarom staan. Zonder scheiding las dat als één geheel, alsof de
wissellijst bij de getoonde opstelling hoorde. Nu staat het moment in een licht omrand vak en de
wissels eronder. Ook op het livescherm en tijdens het bewerken, zodat het kader niet verschijnt en
verdwijnt als je van chip wisselt.

**"Geplande wissels tijdens dit kwart" heet nu "tijdens kwart 1".** Dat "dit" verwees naar het kwart
waar de kaart op stond, en net dat is wat de chips laten schuiven. Met het nummer erin staat het
er los van.

**Staat er niets klaar, dan vraagt het scherm het gewoon.** "Er staat niets klaar tijdens kwart 1: de
ploeg blijft staan zoals bij de aftrap" met een knop "Wissels klaarzetten tijdens kwart 1" werd:
*De ploeg blijft staan zoals bij de aftrap. Wil je tijdens kwart 1 wisselen?* met daaronder de korte
knop **Wissels klaarzetten**. En de wissellijst blijft ook in dat geval onder het kader staan, in
plaats van te verdwijnen zodra je naar de tweede chip gaat.

---
## v1.13.1

**"Alles doorvoeren" staat er nu altijd.** De knop verscheen enkel wanneer er meer dan één ding
klaarstond — bij één wissel volstond volgens de opbouw de knop *Nu* ernaast. Aan de zijlijn werkt dat
niet: je zoekt de knop waar je hem de vorige keer vond. Nu staat hij er altijd, en uitgegrijsd
wanneer er niets klaarstaat, zodat de plek herkenbaar blijft en je meteen ziet dát er niets is.

De knop bij elke wissel apart verandert niet.

---
## v1.13.0

**De positiewissels staan nu ook onder het velddiagram**, in het verslag én in de PDF. Ze stonden
enkel in de tijdlijn bij alle gebeurtenissen, terwijl het ook wissels zijn: wie het verslag per kwart
leest, kijkt naar het kader onder het veld en niet naar een lijst twee bladzijden verder.

Ze delen dat kader met de gewone wissels, op tijd gesorteerd — een positiewissel op 7' hoort boven
een wissel op 12'. Per moment één regel met het **eindpunt** van elke speler ("Emiel naar 7 RM ·
Gust naar 11 LM"), niet de losse ruilen: die tonen een tussenstand die nooit op het veld gestaan
heeft. Verhuizingen naar een lege plek krijgen hun eigen regeltje. De kop volgt de inhoud: *Wissels*,
*Positiewissels*, of *Wissels en positiewissels*.

Vier velddiagrammen blijven vier: de startopstelling per kwart, met eronder wat er tijdens dat kwart
verandert.

**Ook rechtgezet, vóór het kon gebeuren:** bij deze versie zou iedereen die de melding van 1.12 al
gezien had, de melding van 1.0 opnieuw hebben gekregen — een versie zonder eigen tekst viel terug op
de major. Wie een tekst van dezelfde reeks al zag, krijgt nu niets; wie er nog nooit een zag, krijgt
de recentste.

---
## v1.12.9

**Bij Posities staat nu hoe er geteld wordt.** Eén wedstrijd en toch "GK×4" leest als een fout, tot
je weet dat er per kwart geteld wordt. Dat staat er nu bij: geteld per kwart of helft, niet per
wedstrijd.

**En wie tijdens een blok invalt, telt voortaan mee.** Tot nu keek de telling enkel naar de
opstelling bij de start van elk blok. Wie er tijdens een kwart inkwam, bleef voor dat kwart
onzichtbaar — net de speler die het minst speelt. Nu telt elke plek waar iemand in dat blok gestaan
heeft, één keer per plek: schuif je halverwege van RM naar CA, dan telt dat blok voor allebei.

---
## v1.12.8
- **Je ziet nu waar de naam uit twee delen bestaat.** Er stond MATCHDELEGATE in
  volle hoofdletters; nu zijn de **M** en de **D** vol en staat de rest in klein kapitaal. De
  bedoeling stond er eigenlijk al — er was zowel "alles in hoofdletters" als
  "klein kapitaal" opgegeven — maar die twee heffen elkaar op: het eerste maakt van élke
  letter een echte hoofdletter, en klein kapitaal werkt alleen op kleine letters. De hoofdletterregel is nu weg.
- Op drie plaatsen doorgevoerd: het **opstartscherm**, het **aanmeldscherm** en de kop van het
  **ploegkeuzescherm**. De website kopieert het opstartscherm van de app en is meegetrokken.

## v1.12.7
- **De naam wordt overal aan elkaar geschreven: MatchDelegate.** Op de website stond het al zo, in de
  app op dertig plaatsen met een spatie — het opstartscherm, de paginatitel, de naam onder het
  pictogram op je beginscherm, het aanmeldscherm, het deelbericht bij een uitnodiging, de handleiding
  en de voettekst van elke PDF. Nu is dat overal gelijk.
- Het pictogram op je beginscherm draagt de nieuwe naam pas nadat je de app opnieuw installeert; wie
  ze al staan heeft, ziet de oude naam. Dat is hoe een telefoon met zo'n snelkoppeling omgaat.
## v1.12.6
- **De naam onderaan verwijst nu naar de website.** *Match Delegate · App created by Tim Buyse* stond
  er als gewone tekst; de naam is nu een link naar `matchdelegate.be`, die in een nieuw tabblad
  opengaat — wie er per ongeluk op tikt, mag zijn lopende wedstrijd niet kwijtspelen. Reden: de
  website is nieuw en er wees nog geen enkele verwijzing naartoe, wat het voor een zoekmachine
  onmogelijk maakt haar te vinden.

## v1.12.5

**Het "wat is er nieuw"-venster is enkel nog voor wie ergens beheert.** Een ouder die alleen
meekijkt, kreeg een lijst met dingen die hij niet kan doen — precies de melding die je wegklikt
zonder te lezen. Beheer je érgens een ploeg of een club, dan zie je ze wel, ook als je bij díe ploeg
enkel meekijkt.

Een kijker krijgt daarbij geen "gezien"-stempel: wordt hij later trainer, dan komt de melding alsnog.

---
## v1.12.4

**De handleiding heeft een hoofdstuk 'Gegevens en privacy'.** Het gaat om gegevens van kinderen, dus
dat hoort in de handleiding te staan en niet enkel in een juridische tekst die niemand opent. Wat de
app bewaart en wat niet (geen geboortedatum, adres, telefoonnummer of foto's), waar het staat, en wie
wat ziet.

Inclusief het eerlijke punt: een kijker krijgt de wedstrijden van je ploeg wél volledig op zijn
toestel binnen — zijn scherm toont niet alles, maar de gegevens zijn er. Dat blijft zo, en daarom
staat het er nu bij.

---
## v1.12.3

**Een wedstrijd die al dagen "loopt" zegt dat nu zelf.** Tim wilde een geplande wedstrijd starten en
kon niet: volgens de app liep ze al lang. Dat klopte ook — ze was ooit per ongeluk gestart en de klok
telde sindsdien door. Je zag een lopende tijd met een gigantisch "+ extra tijd", geen startknop, en
nergens een aanwijzing wat je dan wél moest doen.

Nu verschijnt bovenaan het livescherm een rood kader met hoelang de klok al loopt en sinds wanneer,
plus de twee uitwegen: *Opnieuw beginnen* (de wedstrijd staat weer klaar om te starten, en dat is
omkeerbaar) of het blok alsnog beëindigen als het echt gespeeld is.

De grens ligt ruim — drie keer de blokduur, en minstens een uur daarboven — zodat een verlenging of
een vergeten fluitsignaal er niet onder valt. Bij een blok van 15 minuten slaat het pas aan na 75.

---
## v1.12.2

**De seizoensexport van je ploeg gaf een leeg bestand.** Bij Statistieken → exporteren stond er
nul wedstrijden terwijl er tientallen zijn.

De filter vergeleek het id van de wedstrijd met dat van de actieve ploeg — maar dat zijn twee
verschillende dingen: een wedstrijd draagt het id van de spelerskern, niet dat van de ploeg. Die
twee worden vlak na elkaar aangemaakt en lijken op elkaar, maar ze komen nooit overeen, dus vond de
filter altijd niets. De statistiekenpagina gebruikt hiervoor al jaren de ploegNAAM, en dat is meteen
het veld dat op elke wedstrijd staat. De export doet nu hetzelfde.

Nagemeten op een echte ploeg met 107 wedstrijden op het toestel: 36 van de eigen ploeg gevonden,
de andere 71 van andere ploegen blijven er netjes buiten.

---
## v1.12.1

**Na het affluiten kom je meteen op het verslag.** Je bleef op het livescherm staan met een
afgesloten wedstrijd erin: uitgegrijsd, zonder de dingen die je op dat moment wil. Pas wie wegging
en terugkwam, zag het verslag. Daar staat nu ook **Wedstrijd heropenen** bovenaan, naast
*Strafschoppenreeks toevoegen* — allebei dingen die je in de minuut na het affluiten doet. De knop
onderaan blijft ook staan.

**In de pauze keek de app naar een verouderd beeld.** Had het komende kwart geen eigen opstelling,
dan viel de voorspelling terug op het laatste kwart dat je zelf invulde, en negeerde ze dus wat er
intussen echt gebeurd was. Dat raakte alleen wat het scherm voorspelde en de controle "kan deze
klaargezette wissel nog?" — nooit waar de spelers werkelijk terechtkwamen.

Gevonden met een nieuw harnas dat volledige wedstrijden speelt: plan tekenen, spelen, doorvoeren
tijdens het spel en in de pauze, en daarbovenop het onverwachte — een startopstelling die afwijkt
van het plan, spelers afwezig gemeld, een geblesseerde die het veld verlaat terwijl hij in een
geplande wissel zit, rode kaarten, losse wissels en positiewissels. Ruim 3.000 uitgespeelde
wedstrijden zonder fout, waarvan 500 met echte wedstrijden en hun eigen plan.

---
## v1.12.0

**Iedereen krijgt één keer te zien wat er veranderd is aan het plannen van wissels.** De tekst is
door Tim geschreven en goedgekeurd; het venster verschijnt eenmalig bij wie de app al gebruikte.

Het "wat is er nieuw"-venster ging tot nu enkel af bij een major-sprong (1 → 2). Een verandering van
dit formaat had dan pas bij versie 2 verteld kunnen worden, dus de sleutel is nu MAJOR.MINOR. Er
gebeurt nog steeds alleen iets voor een versie die in de tabel staat — dus enkel wanneer er een
goedgekeurde tekst voor bestaat. Wie de app voor het eerst installeert, krijgt niets.

---
## v1.11.1

**Een wedstrijd opent weer op de startopstelling.** De planningskaart onthield waar je de vorige
keer gebleven was, dus een wedstrijd waar je op kwart 4 gestopt was ging daar opnieuw open —
terwijl je bij het openen net wil zien waarmee er begonnen wordt. Nu altijd blok 1, eerste chip.

**Geen vraag meer naar de minuut bij het tekenen.** De chip zegt het moment al — bij een blok van
15 minuten is *7,5'* precies minuut 8 — dus een veld dat er nog eens naar vroeg was dubbelop. Het
gold bovendien voor alle wissels van dat blok samen, terwijl je een afwijking net per wissel wil
kunnen zetten. De afgeleide wissels krijgen nu automatisch die minuut, met het seintje aan; wil je
er één anders, dan pas je die ene aan met het potloodje in de lijst.

**De pijltjes lopen door de tijdlijn, niet door de blokken.** Eén tik naar rechts brengt je naar het
volgende moment: van *Start* naar *7,5'*, en van daaruit naar *15'* — meteen de start van kwart 2. Zo
lees je de hele wedstrijd als één reeks, terwijl de kop blijft zeggen in welk blok je zit. Onder die
kop staat een rij bolletjes, één per moment, met het gevulde bolletje waar je staat. Dezelfde
bediening in het voorbereidingsscherm en in de planningskaart tijdens de wedstrijd.

Meteen ook een vangnet dat er nog niet was: een openstaande werkkopie van de planner hoort bij de
wedstrijd waarin je ze maakte. Bleef die staan bij het wisselen van wedstrijd, dan werd ze bij het
volgende opslaan op de verkeerde wedstrijd toegepast.

---
## v1.11.0

**Je tekent het eindresultaat; de app bepaalt de wissels.** Kies je bij een blok de chip
*Na de wissels* terwijl het potloodje aanstaat, dan teken je hoe de ploeg er tijdens dat blok moet
komen te staan — speler en dan een plek, een bankspeler en dan iemand op het veld, of twee keer op
een speler om hem eraf te halen. Onder het veld verschijnt meteen wat de app daarvoor klaarzet.

Het onderscheid tussen een wissel en een positiewissel verdwijnt daarmee uit de invoer: de app leidt
zelf af wie erin komt, wie eraf gaat en wie er verschuift, en kiest daarbij het kleinste aantal
instructies. Aan de opslag en de uitvoering verandert niets — er komen dezelfde geplande wissels en
positiewissels uit als wanneer je ze met de hand intikte.

Eén wisselmoment per blok, dus één minuut en één seintje voor alles wat er dan gebeurt, standaard
het midden van het blok. Wat je op het moment zelf beslist, geef je zoals altijd live in.

**De chips dragen nu het tijdstip.** Bij kwarten van 15 minuten lees je de wedstrijd als één
tijdlijn: *Start* · *7,5'* · *15'* · *22,5'* · *30'* … Bij 20 minuten wordt dat *Start* · *10'* ·
*20'* · *30'*, bij helften van 45 minuten *Start* · *22,5'* · *45'* · *67,5'*. Het eerste blok heet
"Start" — een chip met 0' erop leest als een fout.

**De tweede chip begint leeg.** Staat er voor dat blok nog niets klaar, dan toont hij geen kopie van
het veld ernaast (waardoor het lijkt alsof er al iets gepland is) maar één zin en een knop
*Wissels klaarzetten tijdens dit kwart*.

**Weg omdat ze niets meer toevoegden:** de knoppen "+ Wissel" en "+ Positiewissel" onder elk blok —
je tekent nu het veld — en de knop "Opstelling & wissels aanpassen", die alleen nog het potloodje
aanzette op de kaart erboven. In het Bewerken-menu blijft het item enkel staan zolang er nog géén
opstelling is; dan is er nog geen veld om in te tekenen.

**Het veld blijft op zijn plaats** bij het bladeren en bij het wisselen van chip. De tekst erboven is
soms één en soms twee regels lang, en het veld schoof daardoor telkens mee.

Nagemeten: 220 getekende opstellingen leveren via de echte app-functie exact het getekende veld op,
en 60 keer eind-tot-eind (tekenen, opslaan, doorvoeren tijdens het spel) komt de ploeg precies zo te
staan. Nooit twee spelers op één plek.

---
## v1.10.0

**De planning krijgt twee velden per blok, en je bewerkt ze ter plekke.**

*Bij de start / Na de wissels.* Het wedstrijdplan-PDF toont per blok al twee velden naast elkaar;
op het scherm zag je er maar één. Nu staan er twee chips boven het veld die het ter plekke
omwisselen. De tweede verschijnt alleen als er voor dat blok iets klaarstaat — anders zou er twee
keer hetzelfde staan, precies de regel die de PDF al hanteert. De bank volgt het getoonde veld,
zodat een invaller niet tegelijk op het veld en op de bank staat. Dezelfde chips in het
voorbereidingsscherm en in de planningskaart tijdens de wedstrijd, uit één gedeelde berekening die
hetzelfde recept gebruikt als de PDF. Nagemeten: scherm en papier geven exact dezelfde opstelling.

*Het potloodje is een slot geworden.* Vroeger opende het een venster met een eigen veld, eigen bank
en eigen pijltjes — allemaal dingen die de kaart eronder al had. Nu wordt het veld in de kaart zelf
aantikbaar: uit is kijken en bladeren, aan is bewerken. Onderaan staat *Wijzigingen opslaan* zodra
er iets openstaat, anders gewoon *Opslaan*; opslaan sluit het slot weer. Bladeren naar een ander
blok werkt zoals voorheen en schrijft onderweg weg, want het volgende blok erft van dit blok.

Er is nog steeds één planner met dezelfde inhoud, alleen niet langer in een venster. Kom je er
meteen na de wizard terecht — waar die kaart nog niet getekend is — dan opent ze zoals vroeger.

---
## v1.9.8

**In de pauze deed de app iets anders dan wat ze toonde.** Zette je meerdere dingen klaar voor
het volgende blok en bevestigde je die tijdens de pauze, dan kon de ploeg anders komen te staan
dan op het scherm beloofd werd — twee spelers op elkaars plek, of een weigering
"die staat daar al" bij de laatste.

Oorzaak: in de pauze schrijft de app niet op het veld maar in de opstelling van het volgende
blok. De controles en de vraag "wie staat er op die plek?" keken ondertussen nog naar het veld
zoals het bij het fluitsignaal van het vorige blok stond. Dat beeld schoof dus niet mee met wat
er al klaargezet was. Nu is de opstelling van het volgende blok het ijkpunt.

Tijdens het spel was er niets aan de hand — daar klopte alles al. Ook de gegevens waren nooit in
gevaar: het ging om een verkeerde opstelling, niet om beschadigde wedstrijden.

Gemeten op de echte app-weg (plannen in het venster, doorvoeren met de knoppen): vier
positiewissels in de pauze gingen eerst in 50 van de 100 gevallen mis, twee in 6 van de 100.
Na de fix: 750 gevallen zonder fout, en 60 keer eind-tot-eind gecontroleerd dat het kwart ook
echt start met de opstelling die de pauze beloofde.

---
## v1.9.7

**Speeltijd volgens het plan: een wissel valt in het MIDDEN van de gekozen minuut.**
Tim merkte op dat een wissel op minuut 8 van een blok van 15 aan de ene speler 8 minuten
gaf en aan de andere 7, terwijl je alleen weet dat de wissel érgens in die minuut valt.
Nu krijgen ze allebei 7,5.

Waar het vandaan kwam: vóór v1.9.1 droeg een geplande wissel geen minuut, en rekende de
app met "de helft van het blok" — precies die 7,5 om 7,5. In v1.9.1 kwam de minuut erbij,
standaard ingevuld op het midden, en die werd letterlijk als het begin van de minuut
gelezen (minuut 8 = 7:00). Dezelfde wissel liep daardoor plots door een andere rekenweg.

Het SEINTJE blijft wél op het begin van de minuut staan: dan heb je een volle minuut om
een spelonderbreking af te wachten. Enkel de speeltijdverdeling gebruikt het midden.

---
## v1.9.6
### Een positiewissel kan weer op voorhand klaargezet worden
- **De knop '+ Positiewissel' is terug**, naast '+ Wissel' — zowel onder elk blok in de planning als in het venster *Wissels plannen*. Hij verdween in augustus met de redenering dat je een verschuiving niet vooraf plant maar op het veld tekent. Dat klopt maar half: het veld tekenen legt vast waar iedereen bij de **start** van een blok staat, terwijl een positiewissel zegt wat er **tijdens** dat blok verandert. Precies hetzelfde onderscheid als bij een gewone wissel — en daar bleef de knop wél staan.
- Alles eronder is al die tijd blijven werken: bestaande positiewissels waren zichtbaar, aanpasbaar en uitvoerbaar. Alleen kon je er geen nieuwe meer maken.
- **Een positiewissel draagt nu ook een minuut en een seintje**, net als een gewone wissel. De minuut staat al ingevuld op het midden van het blok, en het vinkje *"Geef me een seintje bij het begin van die minuut"* staat standaard aan. Zo staan de twee soorten echt gelijkwaardig naast elkaar in dezelfde lijst — met dezelfde weergave en dezelfde herinnering tijdens het spel.
- **Het veld toont meteen het resultaat.** Tik je een speler aan en daarna een plek, dan verschuift hij ter plekke op het veld — of ruilen de twee van plaats als die plek bezet is. Tot nu bleef het veld staan zoals het was en kreeg een lege plek hooguit een oranje kader; bij een **bezette** plek zag je zelfs dat niet. Het wérkte wel, maar je zag het niet, en dan lijkt het alsof je op een bezette plek niet kan tikken.
- **De planning zegt wat er netto verandert.** Twee klaargezette positiewissels kunnen drie spelers verplaatsen: ruil A met B, daarna A met C — dan schuift ook B mee, zonder dat je dat apart klaarzette. Onder de wissels staat nu *"Zo staat het veld erna"* met per speler zijn eindpunt, plus hoeveel er meeschuiven. Die regel verschijnt alleen wanneer er méér spelers verschuiven dan je hebt aangeduid; bij één losse verplaatsing zou ze hetzelfde zeggen als de instructie erboven.
- **Het wedstrijdplan-PDF toont dezelfde eindpunten** in plaats van de losse instructies — dat is het blad dat je aan de zijlijn leest.

---

## v1.9.5
### Opslaan zonder selectie kan nu ook vanaf de selectiestap
- **Twee knoppen leken te veel op elkaar.** Op de wedstrijdgegevens stond *"Plannen zonder selectie"*, op de selectiestap *"Opslaan zonder opstelling"* — twee schermen na elkaar, twee verschillende werkwoorden, en één woord verschil in wat je overslaat. Nu spiegelt elke knop de stap erboven: **Volgende → Selectie** / **Opslaan zonder selectie**, en **Volgende → Opstelling** / **Opslaan zonder opstelling**. Hetzelfde patroon, en het woord achter "zonder" zegt precies welk onderdeel je overslaat.
- **Met niemand aangeduid werkt opslaan nu gewoon.** Twijfel je bij het samenstellen, of haal je bij een bestaande wedstrijd iedereen uit de selectie, dan kreeg je *"duid minstens één speler aan"* — een melding zonder uitweg. Je moest terug met het pijltje naar de vorige stap om daar op *zonder selectie* te tikken, en dat vindt niemand. Nu vraagt de app: *"Je hebt geen spelers aangeduid. Wil je de wedstrijd opslaan zonder selectie en die later invullen?"*
- Had die wedstrijd al een opstelling per blok of klaargezette wissels, dan staat erbij dat die mee verdwijnen — die horen bij spelers die er straks niet meer zijn.
- Bij een **lopende** wedstrijd kan het niet: daar hangen speelminuten en gebeurtenissen aan de spelers. Wie iemand kwijt wil, gebruikt *Niet aanwezig* — dat bewaart wat er al gebeurd is.
- *Volgende → Opstelling* blijft wél weigeren met nul spelers: een opstelling zonder spelers heeft geen zin.

### Het vinkje bij een geplande wissel was onzichtbaar
- **"Geef me een seintje" leek niet te werken.** Het vinkje stond in hetzelfde kader als het minuutveld, en de opmaak van zo'n kader is gemaakt voor tekstvelden: een rand, wat ruimte eromheen, en de eigen tekening van de browser uitgezet. Een aanvinkvakje wordt daardoor een leeg vierkant van 36 bij 36 **zonder vinkje erin**. Je kon er wél op tikken, maar je zag nooit of het aan of uit stond.
- Nu is het weer een gewoon vinkje. Dat geldt meteen voor élk aanvinkvakje in de app, ook de vinkjes bij een blessure en bij de rugnummers — dezelfde valkuil was daar eerder al eens apart opgelost, nu is ze in één keer voor alles weg.

---

## v1.9.4
### "Je bent offline" verscheen veel te vaak
- Sinds v1.9.0 volgt de balk op het startscherm de échte verbinding met de databank in plaats van alleen de netwerkstatus van je toestel. Dat was de bedoeling — maar die verbinding valt ook weg bij een onderbreking van **één seconde**, waarna ze zichzelf meteen herstelt. Gevolg: de balk flitste voorbij bij elke hik, ook als er niets aan de hand was.
- **Nu wacht de app een aantal seconden** voor ze het meldt. Een korte onderbreking zie je niet meer; een echte wel. Zodra de verbinding terug is, verdwijnt de melding meteen — daar valt niets op te wachten.
- Zegt je toestel zelf dat er geen netwerk is (vliegtuigmodus, wifi uit), dan staat de melding er wél onmiddellijk: dan valt er niets te bevestigen.
- Het **bolletje op het wedstrijdscherm** blijft wel meteen reageren. Dat is een klein signaal dat mag flikkeren, en aan de zijlijn wil je juist direct zien of je werk aankomt.

---

## v1.9.3
### Je eigen seizoen exporteren
- **Onderaan de statistieken staat nu 'Seizoen exporteren'.** Dezelfde Excel- en CSV-bestanden als de clubexport, maar voor jouw ploeg — zodat je de speeltijd van een heel seizoen kan meenemen naar een gesprek zonder dertig losse wedstrijdbestanden samen te voegen. Die export zat tot nu alleen bij Clubbeheer, waar een gewone ploegbeheerder niet komt.
- Je kiest eerst het seizoen. Het Excel-bestand heeft dezelfde zes tabbladen; los kan je ook de speeltijd of de wedstrijdenlijst als CSV nemen. Tornooiwedstrijden staan apart en tellen niet mee in de speeltijd. Alleen zichtbaar voor wie de ploeg beheert.

### De formatie is nu ook een spiegel
- **Wijkt je opstelling sterk af van de gekozen formatie, dan zegt de app dat één keer bij het opslaan** — bijvoorbeeld *"je zet 3 spelers in de aanval, Dubbele ruit heeft er 1"*. Met de keuze om gewoon door te gaan of terug te keren naar het veld.
- Geen blokkade: je bepaalt zelf waar je spelers staan, dat was de bedoeling van het positierooster. Maar de naam van de formatie belandt wél in het verslag, het wedstrijdplan en de PDF, en dan hoort ze te kloppen met wat er op het veld staat.
- **Alleen bij een echt verschil** — twee spelers of meer in één linie. Eén speler die een rij opschuift is een accent, geen andere formatie, en daar krijg je dus niets voor te zien. Ook niet wanneer je met minder spelers dan plaatsen speelt.

---

## v1.9.2
### Iemand verwijderen is nu blijvend
- **Wie je uit de ploeg zette, kon zichzelf meteen weer toevoegen.** Om als kijker binnen te komen wordt niet gecontroleerd of je een geldige uitnodiging hebt — alleen of je het interne ploegnummer kent, en dat staat in élke uitnodigingslink. Wie er ooit een kreeg, kende het voorgoed. De uitnodiging intrekken hielp niet, want er werd niet naar gekeken.
- **Nu onthoudt de app wie je verwijderde.** Zolang iemand op die lijst staat, weigert Firebase dat hij zichzelf toevoegt. In de ledenlijst staat onderaan **'Eerder verwijderd'** met de namen en de datum, en één tik op **'Toegang herstellen'** haalt hem er weer af. Stel je hem later zelf aan als ploegbeheerder, dan verdwijnt de blokkade ook automatisch.
- *Eerlijk gezegd:* de blokkade hangt aan het account. Maakt iemand een volledig nieuw account aan, dan is hij niet meer geblokkeerd. Dit houdt de gemakkelijke weg tegen — dezelfde persoon met dezelfde oude link — niet iemand die vastberaden is. De sluitende oplossing vraagt het betalende Firebase-plan.

### Uitnodigingen verlopen na twee maanden
- Een uitnodigingslink of code van vorig seizoen werkte vandaag nog gewoon. **Nu vervalt ze na twee maanden.** In het uitnodigingsvenster staat tot wanneer ze geldig is; daarna maak je met de bestaande knop een nieuwe code aan. Wie een verlopen link gebruikt, krijgt te horen dat hij een nieuwe moet vragen — geen vage foutmelding.
- Uitnodigingen zonder aanmaakdatum (van heel oude ploegen) blijven werken: iemand buitensluiten op een gegeven dat er niet is, is de verkeerde kant om je te vergissen.

### Opgeruimd
- **De oude 'beheerdersaanvraag' hield nog een verbinding open.** Die aanvraag — systeembreed toestemming vragen om ploegen te mogen aanmaken — bestaat niet meer sinds het clubmodel, en de knop stond al lang niet meer in de app. Maar bij elke opstart als eigenaar werd er nog wel live meegeluisterd naar aanvragen die niemand nog kan indienen. Dat is nu uit.

---

## v1.9.1
### De minuut van een geplande wissel telt zoals de rest van de app
- **"Minuut 8" betekende twee verschillende dingen.** Overal in de app is *8'* de periode van 7:00 tot 7:59 — een doelpunt op 7:30 staat in het verslag als 8'. Maar bij een geplande wissel ging het seintje pas af op 8:00 verstreken, en dat is volgens diezelfde telling het begin van minuut 9. Nu geldt overal dezelfde regel: **minuut 8 loopt van 7:00 tot 8:00**.
- **Het seintje komt daardoor bij het begín van de bedoelde minuut.** Bij minuut 8 krijg je de melding op 7:00 — een volle minuut om een spelonderbreking af te wachten, in plaats van een seintje op het moment dat de wissel al had moeten gebeuren. De melding zegt nu *"Minuut 8: Kobe voor Tibo staat klaar"* in plaats van *"8' voorbij"*.
- **De minuut staat altijd ingevuld**, ook wanneer je een oudere wissel bewerkt die er nog geen had: het midden van het deel, dus minuut 8 bij een deel van 15 en minuut 11 bij een deel van 20. Er zit dus geen aanname meer achter de schermen — wat er staat, is waarmee gerekend wordt. Onder het veld staat in gewone taal welke tijd die minuut beslaat.

---

## v1.9.0
### Vier dingen aan de zijlijn
- **De duur van een blok rechtzetten kan nu in de pauze.** Vergat je de klok te stoppen op het einde van kwart 2, dan moest je de hele wedstrijd uitspelen met een scheve klok en scheve speelminuten in beeld — precies waar je in kwart 3 en 4 op stuurt. Het venster bestond al en werkt op elk afgesloten blok; alleen stond de knop enkel in het verslag van een afgelopen wedstrijd. Nu staat hij ook bij *Wat kan je doen in de pauze*, met de huidige duur erin.
- **De app zegt het als er nog iemand met dezelfde wedstrijd bezig is.** Doelpunten, wissels en blokken worden netjes samengevoegd, maar de klok en de wissels die je klaarzet komen van wie het laatst schreef. Twee mensen die tegelijk bijhouden, konden elkaar dus stil overschrijven. Er staat nu een balk: *"Er is nog iemand met deze wedstrijd bezig — spreek af wie ze bijhoudt."* Geen blokkade; aan de zijlijn los je dat op door het even tegen elkaar te zeggen. De melding verdwijnt vanzelf vijf minuten na de laatste wijziging van de ander.
- **Eén eerlijk antwoord op "ben ik offline?"** Het startscherm keek naar de netwerkverbinding van je toestel, het bolletje op het wedstrijdscherm naar de échte verbinding met de databank. Op de wifi van een kantine die je niet doorlaat, zeiden die twee iets anders. Nu telt elk signaal dat er iets mis is — je ziet dus meteen dat je werk niet aankomt, in plaats van het pas achteraf te merken.
- **Het tornooivinkje staat nu op alle drie de wegen.** *"Ook niet beschikbaar voor de rest van het tornooi"* zat alleen bij het ×-knopje naast een spelersnaam. Ging je via *Meer* of *Event toevoegen* naar *Speler verlaat de wedstrijd*, dan stond dat kind gewoon weer in de selectie van de volgende wedstrijd van de dag.

### De geplande wissels tellen eindelijk mee in de speeltijd
- **`Speeltijd volgens dit plan` telde hele blokken.** Zette je een wissel klaar bínnen kwart 2, dan kreeg de speler die eraf ging dat hele kwart toegeschreven en de invaller nul — terwijl ze elk ongeveer de helft spelen. Precies de invallers werden dus onzichtbaar in de verdeling waar ouders je op aanspreken. Sinds v1.8.0 liep diezelfde berekening ook door in de seizoenscijfers van een wedstrijd die je enkel afsluit.
- **Nu bouwt de app per blok een kleine tijdlijn:** wie staat er aan de start, en op welk moment gaat elke wissel af. In de demoploeg betekent dat bijvoorbeeld *2,5 van 4 · 38'* in plaats van *3 van 4 · 45'* — een halve blok is nu gewoon een halve blok.
- **De minuut van een geplande wissel staat voortaan standaard ingevuld** op de helft van het blok. Je kan ze aanpassen of leeghalen; laat je ze leeg, dan rekent de app alsnog met de helft.
- **Het seintje is losgekoppeld van die minuut.** Tot nu deed één veld twee dingen: wie geen melding wou, liet de minuut leeg — en dan wist de app ook het moment niet meer. Er staat nu een apart vinkje *"Geef me een seintje op dat moment"*, standaard aan. Zet je het uit, dan telt de minuut nog steeds mee voor de speeltijd maar krijg je geen melding; de minuut staat dan grijs in plaats van oranje.
- Zowel het scherm als het wedstrijdplan-PDF gebruiken dezelfde berekening.

### Rechtgezet
- **"E-mailadres niet bevestigd" bij iemand die je net had aangesteld.** Stelde je als eigenaar een ploegbeheerder aan op e-mailadres, dan stond hij in de ledenlijst van die ploeg meteen met een waarschuwing dat zijn adres niet bevestigd was — terwijl dat onmogelijk is: het aanstelvenster laat een onbevestigd adres niet door. De oorzaak: de ledeninformatie van een ploeg wordt door de persoon zélf geschreven, wanneer hij die ploeg opent. Tot dan viel de lijst terug op zijn accountgegevens, en die dragen wel een naam en een adres maar geen bevestigingsvinkje — "weet ik nog niet" werd getoond als "niet bevestigd", precies naast de knop waar je op die melding zou aarzelen. Bij het aanstellen wordt dat nu meteen ingevuld.

---

## v1.8.0
### Een wedstrijd afsluiten die je niet gevolgd hebt
- **Eén venster voor beide uitkomsten.** De knop onderaan het wedstrijdscherm heette *Afsluiten als gespeeld zonder uitslag* en deed precies dat — wie de score wél kende, moest langs *Bewerken → Uitslag ingeven*. De knop heet nu **Afsluiten met of zonder uitslag** en opent hetzelfde venster, waar je kiest.
- **Ook zonder selectie staat de uitslagknop bovenaan.** Daar stonden twee knoppen (*Bewerken* en *Selectie ingeven*); het zijn er nu drie: **Bewerken · Selectie · Uitslag**. Juist een wedstrijd zonder selectie is er vaak een die niemand gevolgd heeft.
- **Doelpuntenmakers:** de lijst toont enkel wie meeging — de niet-beschikbare spelers stonden er ook tussen, dus je kon een doelpunt geven aan iemand die er niet was. Zonder selectie valt de lijst helemaal weg.

### Speelminuten uit het wedstrijdplan
- **Stond er een opstelling per blok klaar, dan tellen die minuten mee.** Tot nu leverde een afgesloten wedstrijd nooit speeltijd op, ook al lag het hele plan er. Nu rekent de app uit wie hoeveel speelde en gebruikt dat in *Meeste speelminuten*, *Fair-play* en het verslag.
- **Alleen bij een echte verdeling over de blokken.** Staat er enkel een startopstelling, dan komen er geen minuten bij: daaruit zou volgen dat de basis alles speelde en de bank niets, en dat is een sterke bewering over een wedstrijd die niemand volgde.
- **Het venster zegt vooraf wat er gaat gebeuren** — of de minuten meetellen of niet — zodat je het niet pas achteraf in de statistieken ontdekt.
- **Zichtbaar waar het getal vandaan komt:** in het verslag en de PDF staat dat de wedstrijd niet live gevolgd is, en bij Fair-play staat *"1× speeltijd volgens het wedstrijdplan"* bij de speler.
- Heropen je de wedstrijd, dan verdwijnen die geplande minuten weer: je gaat ze alsnog volgen, en dan telt de klok.

### Rechtgezet
- **Een wedstrijd zonder uitslag gaf de doelman een clean sheet.** De stand *– . –* wordt intern als 0 bewaard, en dat las de app als "geen tegendoel" — terwijl je juist níét weet of er tegengescoord is. Op dezelfde kaart stond dan *Ploeg 0/0* met een keeper op 1. Nu telt zo'n wedstrijd nergens mee bij clean sheets, ook niet in het spelersdetail.

---

## v1.7.3
### Nieuwe schermafbeeldingen in de handleiding
- **Alle twintig beelden opnieuw genomen.** Ze waren van vóór v1.4.0 en toonden nog dingen die niet meer bestaan: de fotovakken in het verslag, de kijkmodusschakelaar op het beheerscherm, en de oude knopindeling op het wedstrijdscherm. Nu staan er ook de nieuwe zaken op: *Allemaal mee* en *Vorige selectie* bij de selectie, *Te vroeg gestopt* in de pauze, het potlood per kwart in het verslag, en het opengeklapte *Meer details* bij een nieuwe wedstrijd.
- **De voorbeeldploeg heet nu U11IP** in plaats van *U11 Groen*. Die naam werd in de titelbalk afgekapt tot *"U11 Gr…"* zodra er een knop naast stond.
- **Het beeld bij "Als kijker" klopte niet:** het toonde *Kijkmodus* in de titelbalk — de stand van een beheerder die zichzelf even als ouder bekeek. Die knop bestaat sinds v1.6.1 niet meer. Nu staat er *Kijken*, wat een echte kijker ook ziet, en dat is ook wat de tekst ernaast zegt.

---

## v1.7.2
### De handleiding klopt weer
- **Bijgewerkt met alles wat er sinds v1.4.0 bijkwam:** gespeeld zonder uitslag, de vraag "komt hij nog terug?" bij een ernstige blessure, *Toch nog niet gestart*, het PAUZE-opschrift op een stilstaande klok, het potlood om een gebeurtenis aan te passen, de richtminuut bij een geplande wissel, *Speeltijd volgens dit plan*, en de snelknoppen *Allemaal mee* en *Vorige selectie*.
- **Twee zinnen die niet meer klopten, rechtgezet:** de kijkmodus stond er nog in (die knop bestaat sinds v1.6.1 niet meer), en de waarschuwing dat twee beheerders elkaars werk konden overschrijven — sinds v1.7.0 blijven gelijktijdige doelpunten en wissels allebei bewaard.
- **Een schermafbeelding kan nu bij zijn eigen uitleg staan.** Op pagina's met twee beelden stonden ze allebei bovenaan, dus las je eerst twee beelden en pas daarna waar ze over gingen. Het tweede beeld staat nu telkens bij het onderdeel waar het over gaat — op het scherm en in de handleiding-PDF.
- Nog niet gedaan: de schermafbeeldingen zelf dateren van vóór de wijzigingen van gisteren.

---

## v1.7.1
### Kleur zegt wat een knop doet
- **"Afsluiten als gespeeld zonder uitslag" stond in het groen** en leek daardoor een gewone handeling zoals *Wedstrijd starten* of *Opstelling & wissels aanpassen*. Hij is nu grijs, net als *Wedstrijd annuleren*, met een neutraal streepje erboven naar het model van de rode lijn boven *Wedstrijd verwijderen*. Op het wedstrijdscherm lees je nu in één oogopslag: groen is de wedstrijd doen, grijs is ze afsluiten, rood is ze weggooien.

---
## v1.7.0
### Twee toestellen kunnen elkaars werk niet meer stil wissen
Uit een echte tweetoestellentest op 24-08-2026, met twee aanmeldingen op dezelfde ploeg. Wat al goed werkte: een wedstrijd aanmaken komt aan, twee doelpunten op exact hetzelfde moment blijven allebei staan, een toestel dat een half minuutje offline gaat verliest niets, en de klok loopt op beide toestellen gelijk.

- **De kern werd als één blok bewaard.** Bewerkten twee beheerders tegelijk — de een hernoemt een speler, de ander voegt er een toe — dan won wie het laatst opsloeg en verdween het werk van de ander zonder melding, ook uit de cloud. Nu wordt er **per speler** samengevoegd: de nieuwste wijziging van elke speler wint, wat het ene toestel heeft en het andere niet blijft bestaan, en een verwijderde speler komt niet terug. De opgeslagen vorm verandert niet, dus bestaande kernen werken ongewijzigd verder. (De tornooien gingen al per stuk sinds v0.9.3.)
- **Een invaller kon zijn plaats op het veld verliezen.** Voerden twee beheerders op hetzelfde moment een wissel door, dan overleefden beide wissels wel, maar de invaller van het ene toestel kwam er zónder positie op te staan — waardoor hij ontbrak op het velddiagram, in de PDF en in de positiestatistiek. Bij het samenvoegen worden de plaatsen nu mee herbouwd, langs dezelfde weg die het verslag gebruikt. Wedstrijden die al in die toestand staan, herstellen zichzelf bij de eerstvolgende synchronisatie.

---

## v1.6.1
### De kijkmodus is weg
- **De schakelaar "Bekijken als kijker" is verwijderd.** Hij was een val: de schakelaar stond op het beheerscherm, maar zodra de kijkmodus aanstond, opende de chip bovenaan het gewone ploegscherm in plaats van het beheerscherm — de enige weg terug zat dus achter een deur die je net had dichtgedaan. De app herladen was de enige uitweg.
- **Extra vangnet:** de chip bovenaan brengt een ploegbeheerder nu altijd op zijn beheerscherm, wat er verder ook aan staat. Zo kan een weg terug nooit meer verdwijnen.
- De onderliggende kijkersrechten blijven ongewijzigd — daar verandert niets aan voor wie écht kijker is.

---

## v1.6.0
### Gespeeld zonder uitslag, en een opgeruimd wedstrijdscherm
- **Nieuw: een wedstrijd afsluiten zonder uitslag.** Bij een vriendschappelijke noteert soms niemand de score, en dan bleef die wedstrijd voor eeuwig gevlagd als *niet afgesloten*. Je kan ze nu afsluiten met **– . –** als uitslag: ze staat dan als **gespeeld** en telt mee in het aantal wedstrijden, maar levert geen winst, gelijk, verlies, doelpunten of nul gehouden. Speelminuten tellen wél mee als je die toevallig bijhield. Later alsnog een uitslag ingeven kan altijd — en omgekeerd ook. Twee wegen ernaartoe: de knop **Afsluiten als gespeeld zonder uitslag** onderaan het wedstrijdscherm (ook als er nog geen selectie is), en in het venster *Uitslag ingeven*. Niet bij een tornooiwedstrijd: daar hoort een uitslag bij.
- **De uitslagvelden staan niet meer op 0.** Ze zijn leeg met een streepje als plaatshouder, zodat je nooit per ongeluk een 0-0 opslaat die je niet bedoelde. De groene knop zegt wat je gaat opslaan: *Opslaan als gespeeld met uitslag: 3-1*.
- **De doelpuntenmakers staan dichtgeklapt** in dat venster. Met een volledige kern moest je langs veertien rijen scrollen voor je de knoppen zag.
- **Bij een wedstrijd op – . – staan Delen, PDF en Export er niet.** Er valt niets door te sturen. In hun plaats staan *Alsnog een uitslag ingeven* en *Wedstrijd heropenen*, naast elkaar.
- **Eén woord voor één ding: uitslag.** De app gebruikte *uitslag*, *resultaat* en *score* door elkaar. Het venster heet nu *Uitslag ingeven* (was "Snel resultaat"), en de teksten in de cijfers en de handleiding volgen. *Score* blijft waar het over het cijfer zelf gaat.
- **De melding "niet afgesloten" op het startscherm is kleiner en uitklapbaar.** Dichtgeklapt is het één regel met het aantal; open staat erbij wat je kan doen — de uitslag ingeven, of registreren als gespeeld zonder uitslag.
- **Het wedstrijdplan (PDF) staat nu bovenaan**, naast de kop *Planning*, in plaats van helemaal onderaan. Het is het blad dat je meeneemt naar het veld.
- **"Opstelling en wissels per kwart (2 klaargezet)" heet nu "Opstelling & wissels aanpassen".** Die teller telde alle blokken bij elkaar op, terwijl je per blok al ziet wat er klaarstaat.
- **"Meer details" staat open** bij het aanmaken én het bewerken van een wedstrijd. Scheidsrechter, terrein, trainer en ploegverantwoordelijke zijn precies wat je bij een wedstrijd invult; achter een tik verstopt worden ze vooral vergeten. Dichtklappen kan nog altijd.

---

## v1.5.0
### De foto's zijn eruit
- **Teamfoto en actiefoto zijn weg** — uit het verslag, uit de PDF en uit de opslag van nieuwe wedstrijden. Ze werden niet gebruikt en kostten onevenredig veel: een gsm-foto ging **ongewijzigd** de opslag in. Gemeten: 3,8 MB per foto, 7,6 MB voor één wedstrijd met twee, tot 25 MB in het uiterste geval. Elke keer dat zo'n wedstrijd bewaard werd, ging dat hele blok mee — én nog eens door de kopie die de synchronisatie maakt om de foto's er dan weer uit te gooien. De PDF gebruikte ze op zo'n 600 px breed en duurde er 5 seconden over in plaats van 3,5.
- **Foto's bij bestaande wedstrijden worden niet gewist.** Ze worden alleen niet meer getoond. Ze blijven ook uit de cloud, net als voorheen.

---

## v1.4.2
### Wat een kijker ziet op een verslag
- **Bij een lokale (niet-gesynchroniseerde) wedstrijd bleven de bewerkknoppen zichtbaar voor een kijker.** Het verslagscherm verborg die zone met een eigen formule die enkel afging bij een wedstrijd uit de cloud, terwijl de rest van datzelfde scherm de gewone rolcontrole al gebruikte. Precies dezelfde fout die op 23-08-2026 in het voorbereidingsscherm rechtgezet is; dit scherm bleef toen staan. Gevolg: in de **kijkmodus** kreeg je voor zulke wedstrijden een weergave die niet klopte met wat een kijker echt ziet, en *Event toevoegen* en *Spelernotities* — de enige twee knoppen daar zonder eigen wachter — deden hun werk gewoon. Naar de cloud ging er niets: dat pad vraagt de beheerdersrol en de serverregels weigeren het.
- Die twee vensters hebben nu ook zelf een wachter, zoals de andere.
- De toelichting bij de cijferrechten zei dat het seizoensoverzicht enkel voor beheerders was. Dat klopt niet: een kijker mag dat overzicht openen en de oogjes bepalen welke blokken hij ziet. Alleen het individuele spelerdetail is beheerdersgebied. Tekst gelijkgezet met de code.

---

## v1.4.1
### Twee toestellen: een blok zonder start kan niet meer
- **Een teruggenomen blok kon terugkeren zonder zijn startgebeurtenis.** Nam je een blok terug (*Toch nog niet gestart*) of begon je opnieuw, en schreef een tweede toestel daarna nog met verouderde gegevens weg, dan kwam dat blok terug uit de cloud terwijl zijn start als verwijderd gemarkeerd stond. Je hield een kwart over dat volgens de gegevens nooit begonnen is, met speelminuten die niet meer klopten. Het samenvoegen laat de wismarkering nu ook gelden voor het blok zelf. Blijkt uit de gegevens dat het andere toestel dat blok tóch gespeeld heeft (er staat bijvoorbeeld een doelpunt in), dan blijft het blok staan en komt de start terug — er gaat nooit iets van iemand anders verloren om een blok te kunnen verwijderen.
- Dit trof enkel wedstrijden die op **twee toestellen tegelijk** bijgehouden worden, waarvan er één een tijd zonder verbinding zat. Met één toestel kon het niet gebeuren. Gevonden met een nieuwe samenvoegtest (twaalf scenario's) op 24-08-2026; het gold ook al vóór v1.4.0, via *Opnieuw beginnen*.

---

## v1.4.0
### De zijlijnketen: twee gaten gedicht
Uit de ketentest van 24-08-2026, waarin de volledige stroom van een afgevaardigde is nagespeeld — plan klaarzetten, live bijhouden, pauzes, strafschoppen, verslag en PDF — over twaalf wedstrijden in alle spelvormen en blokindelingen. De cijfers klopten overal tot op de minuut; deze twee punten zaten in het verloop.

- **Een speler die geblesseerd van het veld ging, stond het volgende blok zwijgend weer op het veld.** Stond hij in het plan van de trainer, dan zette de app hem er gewoon terug op — het plan is immers van vóór de wedstrijd. Nu vraagt de app bij een **ernstige** blessure waarbij hij het veld verlaat meteen of hij nog terugkomt. Antwoord je "nee", dan wordt hij nergens meer opgesteld of ingewisseld, precies zoals bij een speler die de wedstrijd verlaat. Bij kramp of een lichte blessure wordt er niets gevraagd: daar meldt de **pauze** het gewoon wanneer zo iemand weer in de opstelling staat ("Cas ging in kwart 2 geblesseerd van het veld en staat nu weer in de opstelling. Kan hij verder?"). Achteraf recht te zetten via het potloodje bij de gebeurtenis. Bijkomend: bij "Ernstig" staat **Speler verlaat het veld** nu standaard aan, en *Volgens plan* kondigt geen spelers meer aan die daarna toch overgeslagen worden.
- **Een stilgezette klok zag eruit als een lopende klok.** Zelfde cijfers, zelfde kleur; het enige verschil was de knop die "Hervatten" zei. Wie na een blessure vergat te hervatten, merkte dat pas veel later — en dan klopte de speeltijd van iedereen op het veld niet meer. De klok kleurt nu op en er staat **PAUZE** onder.
- **Een klaargezette wissel kan nu een richtminuut krijgen.** Trainers zeggen "wissel Bas na acht minuten", en daar was niets voor. Je vult optioneel een minuut in; zodra die voorbij is, krijg je een piep en een melding, en de knop *Geplande wissels* springt eruit met "· nu". De wissel gaat nog altijd **niet** vanzelf af — jij kiest het moment.
- **Het opstellingsscherm in de pauze is korter.** Speeltijden, bank en planning zitten nu achter één regel die je opentikt. In de pauze zie je dus het veld en wat er verandert; tijdens het spel blijft alles gewoon openstaan.
- **Een vertrokken of definitief geblesseerde speler werd nog aangeboden als invaller** in het venster *Wissel klaarzetten*. De andere lijsten pasten die regel al toe sinds v1.0.3; dit venster was toen vergeten.
- **Nieuw: "Speeltijd volgens dit plan".** Op het wedstrijdscherm en in het wedstrijdplan-PDF staat nu per speler in hoeveel blokken hij aan de start staat en wat dat in minuten is, met de minst spelende speler opgelicht. Zo zie je vóór de aftrap hoe het plan de speeltijd verdeelt.
- **Twee snelknoppen bij de selectie:** *Allemaal mee* zet iedereen ineens in de selectie, *Vorige selectie* neemt die van de vorige wedstrijd van deze ploeg over. Wie je op NB zette, blijft NB.
- **Een kaart kan nu ook voor een bankspeler.** De blessuremodal bood de bank al aan, de kaartmodal niet — terwijl geel voor protest vanaf de bank gewoon bestaat.
- **Het verslag zegt nu dat je met een man minder speelde.** Na een rode kaart of een eenzijdige wissel klopten de minuten wel, maar nergens stond waaróm de percentages lager lagen. Er staat nu één regel bij de speelminuten, ook in de PDF.
- **Kleinere punten:** het bolletje ● bij de banklijsten wordt uitgelegd waar het staat ("minst gespeeld eerst (●)"), en de melding bij een onvolledige wissel zegt nu precies wat er ontbreekt in plaats van altijd "kies wie eraf gaat en wie erin komt".
- **Een per ongeluk gestart blok kon je niet terugnemen.** Tikte je te vroeg op "Start kwart 2", dan liep de klok en was de enige weg terug *Opnieuw beginnen* — de hele wedstrijd naar nul. Er staat nu, net als bij "Te vroeg gestopt", een knop **Toch nog niet gestart** onder de klok. Hij verschijnt in de eerste twee minuten van een blok en verdwijnt zodra je iets logt. Je komt terug in de pauze **met de opstelling die je klaarzette nog klaar**, dus je hoeft niets opnieuw in te tikken. Bij de aftrap zet hij de wedstrijd terug op "gepland".

---

## v1.3.7
### De laatste drie punten van de audit
- **Een speler die zich alleen maar afmeldde, kreeg een leeg scherm.** Zijn detail zei "nog geen gespeelde wedstrijden", terwijl de statistiekenpagina hem wél toonde. Nu staat er voor welke wedstrijden hij afgemeld was, met de datums.
- **"Geen tegendoel" telde een snel ingevoerde uitslag mee bij de ploeg, maar niet bij de keepers.** Op dezelfde kaart stond dan bijvoorbeeld "3/8" bij de ploeg terwijl de keepers samen op 2 kwamen. Nu dezelfde noemer voor beide, met de uitleg erbij welke wedstrijden niet meetellen en waarom.
- **De ploegverantwoordelijke heette in het exportbestand en in de PDF "Afgevaardigde"** en in de rest van de app "Ploegverantwoordelijke". Nu overal hetzelfde woord.

---

## v1.3.6
### De cijfers: posities per kwart, een A/B-filter en eerlijke aantallen
- **"Posities" telde alleen de plek waar een speler bij het eindsignaal stond.** Wie drie kwarten centraal achterin stond en het laatste kwart spits speelde, stond in dat blok als spits — één keer. Nu wordt per kwart geteld, wat het opschrift ("hoe vaak per plek") ook belooft.
- **Nieuw: een ploeglabel-filter (A/B) in de cijfers.** De wedstrijdenlijst had die al; de cijfers telden A en B altijd samen en je kon dat nergens splitsen.
- **Het filterpaneel zegt nu hoeveel wedstrijden er overblijven** ("1 van de 3 gespeelde wedstrijden in dit seizoen") en heeft een knop **Filter wissen**. Voordien moest je het paneel sluiten en naar de kaart "Gespeeld" kijken.
- **Niet-afgesloten wedstrijden verdwenen zonder woord uit de cijfers.** Er staat nu een regel boven: hoeveel er niet meetellen, en dat je ze via het startscherm kan afsluiten.
- **In de prullenmand zegt de bevestiging nu wat er met het tornooi is.** Zet je een wedstrijd terug van een tornooi dat óók verwijderd is, dan hoor je of dat tornooi nog in de prullenmand staat (zet dat dan eerst terug) of definitief weg is (dan komt ze terug als losse wedstrijd).
- Onder de motorkap: een oude, onbereikbare herstelroutine is verwijderd. Ze hoorde bij een back-upformaat van vóór versie 3 en zou bij een moderne back-up de clubnaam, het clublogo, **de spelerskern** en het thema uit de opslag hebben gewist.

---

## v1.3.5
### Het verslag: kloppende blokduur, de stand per blok, en niets meer wegschrijven bij het kijken
- **Een blok zonder eindtijd toonde de duur van een ánder blok.** Bij een halverwege afgebroken of gesynchroniseerde wedstrijd stond bij kwart 2 de tijd van het laatste kwart. Nu staat er een streepje: alleen voor het lopende blok is de verstreken tijd het juiste antwoord.
- **De kaart per kwart toont nu ook de stand van dát kwart**, onder het bloknummer. "1–1" alleen las als de stand van dat kwart, terwijl het de doorlopende stand was. De tijdlijn en de PDF deden dat al.
- **Een verslag openen kon de wedstrijd wegschrijven en naar de cloud sturen.** Er liep bij elke tekening een reparatie van oude positienummers mee, zonder rolcontrole — dus ook wanneer een kijker enkel keek. Dat gebeurt nu alleen nog voor wie de wedstrijd mag bijhouden.
- **In de PDF stond bij een wedstrijd van één blok de láátste kapitein op de startopstelling**, terwijl het scherm de eerste toont. Dat raakt vooral tornooiwedstrijden, die meestal uit één blok bestaan.
- **Een kijker zag in de PDF meer dan op het scherm**: de positiewisselingen stonden er wel in. Die worden nu ook in de PDF weggelaten voor wie alleen mag lezen.

---

## v1.3.4
### Snel resultaat naast Bewerken, en de opstelling houdt haar plekken
- **Nieuw: de knop "Uitslag" naast "Bewerken"** op het wedstrijdscherm, op een kwart van de breedte. Een uitslag invoeren zonder de wedstrijd live te volgen zat weggestopt in het bewerkmenu — daar staat hij nog steeds, maar nu ook meteen in zicht. Hij verschijnt zodra de selectie ingegeven is; daarvoor staat er "Bewerken" en "Selectie ingeven", zoals altijd.
- **Twee spelers bijna op dezelfde plek kan niet meer ontstaan uit een oud plan.** De regel "één speler per plek" keek naar de coördinaten in plaats van naar de plek zelf. Bij opstellingen van vóór het positierooster konden twee spelers zo naast elkaar door de controle glippen en op het veld bijna op elkaar terechtkomen.
- **"Geplande wissels" telde iets dat het venster niet toonde.** Stond je enige klaargezette wissel op "Altijd", dan las je "(1)" op de knop en "nog niets klaargezet voor kwart 2" in het venster. Nu opent het venster op het tabblad waar die wissel staat.
- **"Herstel" bij een afwezige verdwijnt na het eindsignaal**, net als het kruisje ernaast — dat wist speelminuten, en dat op een afgesloten wedstrijd is nooit de bedoeling. Rechtzetten kan nog via het verslag.
- **Een afwezig gemelde speler blokkeerde "Startopstelling herplaatsen".** Hij stond bij "Nog te plaatsen" en zolang hij daar stond, weigerde het opslaan — voor iemand die er niet was.

---

## v1.3.3
### Gebeurtenissen: geen verzonnen minuten, en ongedaan maken kan in de pauze
- **Een gebeurtenis zonder tijdstip stond in het verloop op 1'.** Kies je "Onbekend" als moment, dan bewaart de app bewust géén tijdstip — en toch las het verloop "1'". Datzelfde gold voor élk doelpunt uit "Snel resultaat": een 3-1 leek vier doelpunten in de eerste minuut. Nu staat er een streepje.
- **"Laatste actie ongedaan maken" verdween net in de pauze** — het moment waarop je nakijkt wat je hebt ingetikt. Nu staat de knop er ook daar. Ná het eindsignaal blijft hij weg; dan hoort het via het verslag.
- **Geef je een blessure of vertrek achteraf in, dan zie je nu de bank van dát blok** in plaats van de bank van nu. Er konden spelers tussen staan die op dat moment net op het veld stonden.
- **Bij een vrije trap achteraf zijn ingevallen spelers nu ook kiesbaar**, met een "bank"-merkje — net zoals bij een doelpunt, een kaart of een strafschop.
- **Een wissel was bewerkbaar naar "X voor X".** Nu weigert de app dat: iemand kan zichzelf niet vervangen. Die controle bestond al voor een positiewissel.
- **Een onmogelijke minuut werd stil weggeslikt.** Typte je 0 of een negatief getal, dan sloot het venster met de oude waarde en zei niets. Nu krijg je een melding.
- **Een derde gele kaart gaf een tweede automatische rode kaart.** En bij het verwijderen werd er maar één ontkoppeld, dus er bleef een rode kaart staan die niemand gegeven had. Nu gaat het automatisch alleen bij precies de tweede gele, en verdwijnen ze allemaal mee.
- **"Dit gebeurde tijdens het spel" zette de gebeurtenis op minuut 2** in plaats van in de eerste minuut, zoals het venster belooft.
- **Het bewerkvenster van een hoekschop vroeg nog naar nemer en type** — twee dingen die je bij het ingeven bewust niet meer invult.
- **Een reeks positiewisselingen wissen slaat nu één keer op** in plaats van één keer per wisseling. Voordien gingen er ook halve tussenstanden naar de cloud.

---

## v1.3.2
### Dezelfde cijfers op elk scherm, en de clubexport klopt weer
- **Belangrijk: de clubexport uit v1.2.3 gaf elke speler een regel per wedstrijd.** Bij het scheiden van naamgenoten gebruikte ik een kenmerk dat per wedstrijd verschilt, dus in plaats van één regel per speler per seizoen kreeg je er één per wedstrijd. Nu op het vaste spelersnummer uit de kern: één regel per speler, naamgenoten uit verschillende ploegen nog steeds apart, en een echt doorgeschoven speler nog steeds samengeteld.
- **Het spelerdetail rekende "Geselecteerd" anders dan de statistiekenpagina.** Dezelfde speler kon twee percentages hebben, afhankelijk van welk scherm je opende. De speeldag-regel staat nu op één plek en beide schermen gebruiken ze — dus ook in het spelerdetail telt een zaterdag-zondagverdeling over twee ploeglabels niet als gemiste wedstrijd.
- **Delen op het verslag nam de strafschoppenreeks niet mee.** Dat was de laatste van de vijf plekken; een op strafschoppen gewonnen wedstrijd werd dus als "1-1" doorgestuurd.
- **Een los ingelezen wedstrijdbestand kwam binnen zonder ploegcontrole** en werd daarna weggeschreven naar de ploeg waar je toevallig in stond. Een wedstrijd van U9 kon zo bij U13 belanden. Nu wordt het geweigerd met de uitleg naar welke ploeg je eerst moet wisselen.
- **"Volgens plan" vergeleek met het huidige veld** in plaats van met de opstelling die je voor het volgende deel getekend had. Daardoor zei het venster soms "staat al klaar zoals in het wedstrijdplan" terwijl dat niet zo was — en verborg het dan de bevestigknop.
- **Een verzette kapiteinswissel werkt de kapitein bij.** Had je twee kapiteinswissels en verzette je er één in de tijd, dan bleef de oude kapitein staan.
- **De clubexport telt een strafschopdoelpunt nu als doelpunt** (de app deed dat al), en "niet komen opdagen" staat in een eigen kolom naast "niet beschikbaar" — die twee zaten door elkaar.

---

## v1.3.1
### De oogjes gelden nu ook in het verslag, afwezigheden apart, en cijfers per ploeg
- **Wat je voor kijkers verbergt, blijft nu ook verborgen in het verslag en de PDF.** Zet je Kaarten op onzichtbaar, dan verdwijnen de kaartentellers én de kaarten met naam uit de tijdlijn — voordien stonden die er altijd, ook al had je ze net verborgen. Zet je Speelminuten op onzichtbaar, dan verdwijnt ook het keeperblok; dat zijn immers speelminuten. Voor jou als beheerder verandert er niets.
- **"Afgemeld" en "niet komen opdagen" staan nu apart** bij Geselecteerd: *"3× afgemeld · 1× niet komen opdagen"*. Tot nu telde dat als hetzelfde, terwijl het tornooiverslag die twee al apart hield.
- **Nieuw: "Cijfers per ploeg" in Clubbeheer.** Eén regel per ploeg met winst-gelijk-verlies, doelpunten voor en tegen, en de gemiddelde speeltijd van een speler in een wedstrijd waarin hij meedeed — plus een regel voor de club samen. Zo zie je in de app of er ergens iets scheefloopt, zonder eerst een Excel-bestand te openen. Het staat achter een knop, want het haalt de wedstrijden van alle ploegen op.
- **De wedstrijdfilter blijft niet meer hangen bij een andere ploeg.** Tikte je op de melding "N wedstrijden zijn niet afgesloten", dan stond de lijst gefilterd. Wisselde je daarna van ploeg, dan bleef die filter staan en zag je bij de nieuwe ploeg een halve lijst zonder te weten waarom. Nu gaat hij weg bij het wisselen — net als het rooster en de clubgegevens. De keuze tussen lijst en kalender blijft wel staan, dat is een voorkeur.
- **"Annuleren" bij Rugnummers en Spelernotities annuleert nu echt.** Die twee vensters schreven meteen weg, dus Annuleren draaide niets terug — en het gevolg was wisselvallig: soms werd je wijziging stil ongedaan gemaakt, soms werd ze definitief. Nu werk je in een kopie, en pas bij Opslaan gaat het naar de wedstrijd. Ook na "Alle nummers wissen" is Annuleren een echte uitweg.
- **De fair-playlijst zegt nu waarom iemand weinig minuten heeft.** Wie de wedstrijd verliet of pas onderweg bijkwam, kreeg een laag gemiddelde en klom daardoor naar de top van "minste speeltijd" — de lijst die juist toont wie meer kansen verdient. Die wedstrijden tellen nog steeds mee, maar er staat nu bij: *"1× vertrokken tijdens de wedstrijd"* of *"1× onderweg bijgekomen"*.
- **Een eenzijdige wissel staat weer in het verslag.** Komt iemand erbij zonder dat er iemand af gaat (of omgekeerd), dan viel die uit het wisselkader onder het velddiagram — en dan kwam die speler in de hele opstellingssectie niet voor. Nu staat er "—" aan de kant die leeg is.
- **Kleinere rechtzettingen.** Het afsluitvenster zei "corrigeer hieronder de werkelijke duur" ook wanneer er niets te corrigeren viel (het blok was al afgesloten); nu wijst het naar de juiste weg. Het getal bij "Events" telt wat er echt in de lijst staat. Een wedstrijd zonder locatie leest niet meer "undefined". Kom je op een livescherm van een wedstrijd die niet meer bestaat, dan staan er nu knoppen om weg te gaan. In de PDF kan de regel met de strafschopnemers weer netjes afbreken. En zes functies uit de vensters van vóór v0.57 zijn opgeruimd — die praatten tegen knoppen die niet meer bestaan.
- **Bewust niet gewijzigd:** de kapitein wijzigen blijft onder "Meer" en dus buiten de pauze. Dat staat nu ook zo in de code, zodat het niet per ongeluk "gerepareerd" wordt.

---

## v1.3.0
### Vier keuzes van Tim, en "Geselecteerd" meet nu wat het belooft
- **Kaarten kunnen nu ook bij 3v3 en 5v5.** Bij die spelvormen kon je live géén gele kaart geven, maar wél een rode via "Meer" — en achteraf allebei. De beperking gold dus enkel op het hoofdscherm en was daardoor vooral verwarrend.
- **Blessure staat in de eenvoudige knoppenrij.** "Blessure en dan wissel" is aan de zijlijn een van de meest voorkomende handelingen; die hoort niet achter "Meer". De uitleg bij die instelling beweerde trouwens al dat Blessure erin zat.
- **"Geselecteerd — X%" rekende het omgekeerde van wat het beloofde.** Het percentage keek alleen naar de wedstrijden waarvoor iets over een speler ingevuld was. Wie 5 van de 10 wedstrijden simpelweg niet gekozen werd, stond op **100%** — precies de speler die dat blok moet opsporen, zag er perfect uit. Nu is de noemer: alle wedstrijden van de ploeg **vanaf de eerste waarin hij voorkomt**. Wie in januari bij de ploeg komt, krijgt september niet als gemiste wedstrijd.
- **En dat houdt rekening met één speeldag over twee dagen.** Speelt de ene helft van je spelers bij ploeglabel A en de andere helft bij B — ook als dat de ene op zaterdag en de andere op zondag is — dan mist niemand een wedstrijd. Dezelfde regel geldt wanneer een speler meedoet bij een andere ploeg. Je hoeft daarvoor nergens een speeldag in te vullen: wie binnen één dag ervoor of erna in een selectie stond, was die speeldag opgesteld.
- **Wie niet komt opdagen, staat niet meer op het veld in het verslag.** Meld je iemand tijdens de wedstrijd als "toch niet aanwezig" (dat wist zijn speelminuten), dan bleef hij toch in de opstelling en op het velddiagram van het eerste kwart staan. Normaal pas je de opstelling meteen aan; dit is voor de keer dat je dat vergeet. Wie de wedstrijd **verliet** blijft wel staan — dat is een feit met minuten.

---

## v1.2.5
### Eén regel voor wie wat mag, en je notities blijven ook zonder verbinding
- **Kijkmodus werkte niet op een wedstrijd die niet in de cloud staat.** Op het livescherm, het verslag en het verloop bleven dan alle knoppen staan. Een deel weigerde stil, maar een ander deel deed het echt: de opstelling, de wissels, de kapitein en het afwezig melden. Nu geldt overal dezelfde regel als op het voorbereidingsscherm: geen gast, geen kijkmodus, en zonder verbinding mag alles wat live kan gebeuren.
- **Zonder verbinding zag je je notities niet meer.** De notitiekaart in het verslag, de notities per speler en de notities in de PDF hingen aan "verbinding nodig" — terwijl je aan de zijlijn wél notities kan schrijven. Je typte dus in het niets tot je weer bereik had. Nu staan ze er ook offline.
- **"Export" is voor wie de wedstrijd beheert.** Die knop stond voor iedereen op het verslag, en het bestand bevat de wedstrijd ongefilterd: jouw notities, de notities per speler en de reden van een afwezigheid — precies wat het scherm voor een kijker verbergt. **Delen en PDF blijven wel voor iedereen**: de PDF houdt zich aan jouw oogjes, en een ouder mag de uitslag doorsturen.

---

## v1.2.4
### Doelpunten die niet klopten met wat je zag
- **Het doelpuntvenster kon "eigen doel" tonen en een gewoon tegendoel opslaan.** Wisselde je van ploeg en terug, dan bleef het schakelaartje op "Eigen doel" staan mét de speler die je had aangeduid — maar er werd een gewoon tegendoel bewaard, zonder speler. De stand was gelijk, het verloop en de spelersstatistiek niet. Nu gaat dat deel van het venster mee terug wanneer je van ploeg wisselt.
- **Een eigen doel van de tegenstander stond in geen enkele doelpuntenlijst per blok.** Het telde wél mee in de stand, dus op de blokkaart sprong de tussenstand van 0-0 naar 1-0 met een streepje in de doelpuntenkolom. Nu staat het er, op het scherm en in de PDF.
- **"Opnieuw beginnen" liet twee dingen achter.** De opstelling die je voor het volgende kwart getekend had bleef staan, dus bij de eerste pauze van je nieuwe poging tekende de app de opstelling van de vorige — terwijl er tegelijk stond dat er niets te wijzigen was. En de gewiste gebeurtenissen werden niet als verwijderd gemarkeerd, waardoor ze bij twee beheerders op één wedstrijd konden terugkomen via de synchronisatie. Beide rechtgezet.

---

## v1.2.3
### Wisselen na een vertrek in de pauze, en naamgenoten in de clubexport
- **Meld je in de pauze iemand als vertrokken, dan kan je nu ook echt iemand inbrengen.** De app bood die wissel al aan, maar er gebeurde niets: je kreeg "X staat niet in de opstelling van het volgende kwart" en je ploeg bleef met één speler minder staan. De invaller neemt nu de plek over die de vertrokken speler net vrijmaakte. Staat daar intussen al iemand anders, dan zegt de app dat — in plaats van twee spelers op één plek te zetten.
- **De clubexport plakte naamgenoten uit verschillende ploegen samen.** Twee kinderen die allebei "Jonas Peeters" heten, één in U9 en één in U13, werden één regel met hun minuten, doelpunten en selecties bij elkaar opgeteld. In het tabblad dat juist de vraag "heeft dit kind genoeg gevoetbald?" moet beantwoorden, en in een bestand dat naar een bestuur gaat. Nu staan ze apart. Een speler die écht doorgeschoven is naar een andere ploeg (via "Spelers doorschuiven") blijft wél samengeteld, zoals bedoeld.

---

## v1.2.2
### Wat je tekent is wat er gebeurt
- **Het pauzeveld en de start liepen uit elkaar.** Je tekende de opstelling voor het volgende kwart, en toch stond er iemand anders op het veld na de start. Dat kon zodra het veld nog veranderde nadat je die opstelling getekend had — bijvoorbeeld: pauze, opstelling tekenen, dan "te vroeg gestopt" om het vorige kwart te hervatten, daarin nog wisselen, en dan starten. De app voerde dan een verouderd lijstje wissels uit in plaats van jouw opstelling. Het aantal spelers klopte wel, dus het viel niet op. Nu is de getekende opstelling altijd wat er gebeurt, en het pauzekaartje toont vanaf het begin van de pauze het juiste aantal wijzigingen.
- **Twee spelers op één plek na "geplande wissel nu doorvoeren".** Was de speler die eraf moest in werkelijkheid al gewisseld, dan kreeg de invaller diens oude plek — en daar stond intussen iemand anders. Nu weigert de app dat met een duidelijke melding in plaats van twee shirts op elkaar te zetten. Gevonden door de willekeurige testronde; deze fout zat er al langer in.
- **Een snel ingevoerde uitslag terugzetten naar "gepland" hield de doelpunten.** Het venster zei zelfs dat de wedstrijd "nooit gestart" was, wat voor een uitslag die je zelf ingaf niet klopt. Startte je haar daarna echt, dan begon het scorebord op 3-1. Nu zegt het venster wat er staat te gebeuren en verdwijnen die doelpunten mee — je selectie en opstelling blijven staan.

---

## v1.2.1
### De strafschoppenregel van v1.2.0 werkte niet
- **Wat er misging.** v1.2.0 beloofde dat een strafschoppenreeks alleen nog bij een gelijke stand getoond wordt. Die regel is toen op één plek gezet — een hulpfunctie die door **geen enkel scherm** gebruikt werd. Het beginscherm, het verslag, de PDF en "Deel score" haalden hun tekst elk apart op, dus in de app veranderde er niets: na een verlenging met een extra doelpunt las het verslag nog altijd "1-0 · pen. 4-3".
- **Nu.** Alle vier de plekken gebruiken dezelfde regel. Bij een gelijke stand staat de reeks er zoals altijd; is de stand niet gelijk, dan verdwijnt ze uit de uitslag, de zin "X wint na strafschoppen", de PDF en het gedeelde bericht.
- **De reeks blijft wel bewaard en bereikbaar.** Op het verslag blijft het blok met de strafschoppen staan — dat is de enige plek waar je ze kan aanpassen of wissen — met een regel erbij die zegt waarom ze niet bij de uitslag staat. Verdwijnt dat doelpunt weer, dan staat de reeks gewoon terug bij de uitslag.

---

## v1.2.0
### Het livescherm doorgelicht: de klok, de pauze en wie er nog meedoet
Eerste helft van de zijlijn-audit. De belangrijkste vondsten waren geen schoonheidsfoutjes maar
speelminuten die niet konden kloppen, en een scherm dat zichzelf tegensprak zodra je de klok stilzette.

- **Een blok korter zetten sleept de gebeurtenissen nu mee.** Je vergeet af te sluiten, er wordt op 30 minuten gewisseld, en bij het afsluiten zet je de werkelijke duur op 15. Tot nu bleef die wissel op 30 minuten staan: de uitgewisselde speler kreeg 30 minuten in een blok van 15, en de ingebrachte **min 15**. Nu schuift het einde mee, wordt wat erna valt op de slotminuut gezet, en zegt een melding hoeveel gebeurtenissen dat waren. Precies wat het venster "Duur aanpassen" op het verslag al deed.
- **De werkelijke duur is nu altijd in te vullen** bij het afsluiten van een blok, niet enkel bij een ruime overschrijding. Achttien minuten op een blok van vijftien was voordien niet recht te zetten. Bevestig je de voorgestelde waarde, dan verandert er niets.
- **Met de klok op pauze werkt het opstellingstabblad weer.** Tijdens een klokpauze kon je niet meer op het veld tikken en weigerde "Doorvoeren" met de melding dat er geen deel bezig was — terwijl de knoppen voor doelpunt, kaart en wissel gewoon bleven werken. Een stilgelegd spel is juist het moment om te wisselen.
- **Wie de wedstrijd verlaat, blijft zichtbaar.** Hij stond in geen enkele lijst meer: niet op het veld, niet op de bank, niet bij "Niet aanwezig". Nu staat hij onder **'Weg uit de wedstrijd'**, met zijn gespeelde minuten en een **Herstel**-knop. Voordien kon je een mistik alleen terugdraaien door het event op te zoeken bij Verloop.
- **Een blok kan niet meer starten terwijl het vorige nog openstaat.** Zo'n open blok bleef in de speeltijd doortellen tot nu — een blok dat nooit stopt.
- **De strafschoppenreeks staat alleen nog bij een gelijke stand.** Heropende je een wedstrijd voor een verlenging en viel er nog een doelpunt, dan las het verslag "1-0 · pen. 4-3". De reeks blijft wel bewaard: verdwijnt dat doelpunt weer, dan staat ze er weer.
- **Zonder verbinding werkt er meer.** Het pennetje om de duur van een afgesloten blok recht te zetten was offline weg (en dat is de enige plek waar dat kan), de twee waarschuwingen op het beginscherm over een doorlopende of vastzittende wedstrijd verdwenen precies langs de lijn, en een gedeeld verslag verloor stil zijn notities.
- **Teksten die niet meer waar waren.** "De klok stopt en je kan dit kwart niet meer hervatten" — terwijl daar sinds vorige week precies die knop staat. De belofte dat je "een dag lang" kan terugdraaien, terwijl die knop verdwijnt zodra je opnieuw start. Twee meldingen die je naar een knop "Positiewissel" stuurden die niet bestaat. Het kader "deze wedstrijd zit vast" dat altijd dezelfde oorzaak noemde, ook wanneer die niet klopte.
- **Kleinere rechtzettingen.** De klokknop toont wat je tik doet in plaats van de huidige stand, en verdwijnt bij een wedstrijd zonder blokduur (er valt dan niets af te tellen). Het ×-knopje naast een speler heet "Van het veld" zodra hij gespeeld heeft. In de pauze staat er nu bij welk deel de onderste opstelling hoort. De knoppen voor een snelle notitie en een gemarkeerd moment blijven in de pauze staan. Ná het eindsignaal kan je niemand meer afwezig melden — dat wiste zijn speelminuten.
- Onder de motorkap: negentien klok- en afsluitfuncties kregen de rolcontrole die er nog niet stond (in kijkmodus opende "Wedstrijd afsluiten" nog een venster), en een dode dubbele functie is opgeruimd.

---

## v1.1.17
### Het ploegscherm is weer twee schermen: de ploeg apart van het beheer
- **Wat er misging.** Sinds v1.0.4 stond alles over een ploeg op één lange lijst: de spelers en de standaardinstellingen, maar daaronder ook uitnodigen, leden, de ploegnaam, de kijkmodus en de prullenmand. Het dagelijkse werk (spelers bekijken of aanpassen) stond zo tussen handelingen die je een paar keer per seizoen doet. Scrollen om bij je spelers te komen, en telkens langs knoppen die je daar niet nodig had.
- **Nu.** Twee schermen, en de knop waarmee je erin gaat bepaalt welk:
  - De tegel **'Ploeg'** op het startscherm brengt je bij **de ploeg zelf**: de spelers, de trainers en ploegverantwoordelijken, en de standaardinstellingen.
  - De groene knop **'Beheer'** rechtsboven brengt je bij **wie toegang heeft en de ploeg als geheel**: uitnodigen, leden, naam wijzigen, kijkmodus en prullenmand.
  Onderaan elk van de twee staat de knop naar het andere, dus je moet niet eerst terug naar het startscherm. Het blijft ook één navigatiestap: de terugknop brengt je meteen terug naar waar je vandaan kwam, niet door twee versies van dezelfde ploeg.
- **Bewerken begint nu met een potlood.** Op het ploegscherm stond een kaartje met het woord 'Aan'. Dat las als een schakelaar die al aanstond, terwijl het juist de knop was waarmee je begint te bewerken. Nu staat er een potlood; het kleurt groen zolang bewerken aanstaat.
- Een kijker merkt niets van de splitsing: voor hem bestaat het beheerdeel niet en gaat zowel de tegel als de knop rechtsboven naar de ploeg met de spelers.
- De handleiding is meegegaan (de pagina's over het ploegscherm en over beheerder zijn).

---

## v1.1.16
### Een vergeten wedstrijd is nu te zien, en de kalender zegt hetzelfde als de lijst
- **Wat er misging.** Een wedstrijd waarvan de datum voorbij is en die je nooit hebt afgesloten, zag er
  in de lijst **precies uit als een gewone geplande**: dezelfde oranje rand, dezelfde badge "Gepland".
  Net het geval waar jij nog iets moet doen, was dus niet te onderscheiden van iets dat nog komt.
- **Nu** hebben alle vijf de toestanden hun eigen kleur: live rood, gepland oranje, **niet afgesloten
  geel** met de badge *Niet afgesloten*, gespeeld groenblauw, geannuleerd grijs. Geel leest als "dit
  wacht op jou"; grijs blijft van geannuleerd, want dat gaat niet door.
- **Op het beginscherm** stond een blok met de twee recentste van die wedstrijden — je zag nooit
  hoeveel er in totaal open stonden. Nu staat er één regel met het **echte aantal**: *"3 wedstrijden
  zijn niet afgesloten"*, met de reden erbij (ze tellen niet mee in de statistieken) en een knop naar
  **alle** wedstrijden in die toestand. Op die lijst staat meteen het filterteken *Niet afgesloten* met
  de teller, dus je ziet waarom ze korter is en zet hem met één tik uit.
- **De kalenderstippen zeiden iets anders dan de lijst.** Gepland was daar blauw en gespeeld grijs,
  terwijl de lijst oranje en groenblauw gebruikt. Nu volgen de stippen exact de lijst, met een gele
  stip voor niet afgesloten. De legende krijgt die regel erbij — net als bij geannuleerd en tornooi
  alleen wanneer zo'n wedstrijd er ook echt is.

## v1.1.15
### Twaalf kleine dingen uit de audit, in één keer
- **De man van de match bleef niet.** Opende je een gespeelde wedstrijd opnieuw om bijvoorbeeld een
  rugnummer recht te zetten, dan was die keuze daarna weg. Nu blijft hij staan zolang die speler in de
  selectie zit.
- **Minder blokken kiezen liet een plan achter dat je niet meer zag.** Ging je van vier kwarten naar
  twee helften, dan bleven de opstelling en de wissels van kwart 3 en 4 onzichtbaar bestaan en doken ze
  weer op als je later terugschakelde. Die vallen nu weg, met een melding die zegt wat er verdween.
- **Bij de formatiekeuze staat nu wat ze doet:** *"Een formatie licht de plekken op die erbij horen en
  bepaalt de positienummers. Ze verplaatst niemand."* Voordien koos je er een en gebeurde er zichtbaar
  niets.
- **Niemand in het doel** geeft nu een melding zodra het veld verder vol is — geen blokkade, want bij
  3v3 speel je soms zonder keeper, maar anders merk je het pas aan lege keeperminuten.
- **Rugnummers zijn positief:** het veld aanvaardde "-5" en "0". En de waarschuwing over dubbele
  nummers verschijnt nu meteen in plaats van één handeling later.
- **In de planner kan je iemand naar de bank sturen:** tik een speler op het veld twee keer aan. Dat
  kon nergens — een plan kon alleen groeien — terwijl een blok met een man minder wél te spelen is.
- **"+ Speler van andere ploeg" verdwijnt** wanneer er geen andere ploeg is; die gaf daar enkel een
  foutmelding. *"+ Losse speler"* blijft.
- **Het lege beginscherm** zei "tik dan +" terwijl die knop daar niet stond. Nu staat er een knop
  **Ploeg aanmaken**, en een kijker krijgt geen instructies meer die hij niet kan uitvoeren.
- **De terugpijl in het importscherm verlaat het scherm**, zoals overal in de app. Terug naar de
  bestandskeuze doet de knop onderaan, die dat ook letterlijk zegt.
- **Een kijker ziet nu het verschil** tussen "het plan is verborgen" en "er is nog geen opstelling".
- **Alleen-lezen volgt één regel** op het voorbereidingsscherm en in het livescherm; die liepen net
  iets uiteen, waardoor de knop *Wedstrijdplan (PDF)* soms op het ene scherm stond en op het andere niet.
- **De keuzelijsten in de import komen uit de centrale lijsten**, dus een nieuwe wedstrijdvorm of
  soort verschijnt daar automatisch mee.
- En de uitleg in de planner belooft geen **positiewissels** meer om vooraf te plannen — die knop is er
  sinds v0.58.0 uit. Ook de handleiding is bijgewerkt.

## v1.1.14
### "Startopstelling herplaatsen" wiste je opstelling in plaats van ze te tonen
- **Wat er misging.** Dat venster kwam uit het oude model, waarin een formatie de plaatsen vastlegde.
  Het opende met **niemand** op het veld — het zocht wie waar stond via coördinaten die sinds het
  rooster van 26 plekken niet meer bestaan. En het opslaan wist eerst alle posities en zette daarna
  enkel de toewijzingen terug: één tik op Opslaan veegde dus de volledige startopstelling van een
  **gespeelde** wedstrijd weg, inclusief de vastgelegde aftrap. Nagemeten: 8 spelers met een plaats
  werden 0.
- **Nu** werkt het met dezelfde 26 plekken en hetzelfde tikken als de planner en het livescherm. Het
  opent met **iedereen op zijn eigen plek**: je tikt een speler en dan een andere plek, of twee spelers
  om ze te laten ruilen. Opslaan weigert zolang er iemand naast het veld staat, dus dit venster kan
  nooit meer een opstelling wissen.
- **En de vraag na een formatiewijziging doet weer wat ze belooft.** *"Wil je de spelers ook op de
  aanbevolen plekken van deze formatie zetten?"* zet ze nu echt op de plekken die bij die formatie
  horen — dezelfde die de wizard oplicht. Heeft de nieuwe formatie minder plaats in een linie (2-3-2
  heeft twee verdedigers, 3-3-1 drie), dan komt die speler op de dichtstbijzijnde vrije plek en zie je
  hem daar staan; één tik zet hem waar jij hem wil.
- Is er al gewisseld, dan blijft de knop verborgen met dezelfde uitleg als voordien: de startopstelling
  is dan het fundament van de kwart-reconstructie en wordt niet meer herplaatst.

## v1.1.13
### De ploegfilter in de agenda deed niets
- **Wat er misging.** Koos je in de agenda een andere ploeg, dan bleef die keuze in de lijst staan
  alsof ze toegepast was — maar er veranderde niets op het scherm. De filter werd wel gezet, alleen
  werd het verkeerde scherm herladen (het beginscherm in plaats van de agenda), en dat keert stil terug.
- **Nu** herlaadt de agenda zichzelf. Nagemeten met wedstrijden op 5, 12 (ploeg A) en 19 september
  (ploeg B): alle ploegen markeert de drie dagen, ploeg A de eerste twee, ploeg B enkel de 19de. En de
  agenda blijft staan op de maand waar je naar kijkt.

### Een actieve filter kon onzichtbaar zijn
- **Wat er misging.** Het filterteken op de wedstrijdenlijst verscheen pas vanaf vier wedstrijden,
  terwijl het filteren zelf altijd werkt. Met drie wedstrijden waarvan de filter er twee verborg, toonde
  de lijst er één en stond er nergens een teken, een kaartje of een teller — terwijl de tegel op het
  beginscherm er drie meldde. Dat leest als "mijn wedstrijden zijn verdwenen".
- **Nu** staat het filterteken er zodra er een filter aan staat, met de teller erbij: *"1 van 3"*.
  (Filterde je álles weg, dan stond er al een knop "Filter wissen"; dit gat zat in het geval dat er nog
  iets overblijft.)

## v1.1.12
### Bij een half gevuld veld opende het plan van een ándere wedstrijd
- **Wat er misging.** Zette je in een nieuwe wedstrijd nog niet genoeg spelers op het veld en tikte je
  *Verder → wissels en volgende kwarten*, dan weigerde de app terecht ("zet 8 spelers op het veld") —
  maar opende ze daarna alsnog de planner. En die hoorde bij de wedstrijd die je daarvóór open had,
  volledig bewerkbaar en met een Opslaan-knop. Je was een nieuwe wedstrijd aan het inplannen en zat
  plots in het plan van die van vorige week.
- **Nu** gaat de planner alleen open wanneer het opslaan echt gelukt is; bij een half gevuld veld blijf
  je gewoon in de wizard staan met de melding.

## v1.1.11
### Het telletje bij "Opstelling en wissels" telde dubbel
- **Wat er misging.** Dat telletje telde *alle* geplande wissels, ook die zonder vast kwart — en die
  staan in een eigen knop daaronder. Twee losse wissels plus één in kwart 2 las dan als
  *"(3 wissels)"* naast *"(2)"*: vijf voor drie. Wie op de eerste knop drukte om die drie na te kijken,
  vond er één, want daar staat per kwart alleen wat aan dat kwart hangt.
- **Nu** telt die knop enkel wat je in dat scherm ook ziet: *"(1 klaargezet)"* naast *"(2)"* — samen
  drie. Het woord is ook eerlijker: in oudere wedstrijden kan er een positiewissel tussen zitten, en
  dan klopte "wissels" niet. Waar het totaal wél juist was, blijft het staan: *Selectie wissen* zegt
  nog steeds hoeveel geplande wissels er in totaal verdwijnen.

## v1.1.10
### De planningskaart zegt nu waar een opstelling vandaan komt
- **Wat er misging.** Bladerde je in het voorbereidingsscherm naar een kwart waarvoor je géén eigen
  opstelling had ingegeven, dan toonde de kaart een veld waarin de geplande wissels van de vorige
  kwarten **al doorgevoerd** waren. Maar geplande wissels gaan nooit vanzelf af. Wat je aan de trainer
  liet zien als "zo begint kwart 3" was in werkelijkheid "zo begint kwart 3 als je die wissel in kwart
  2 ook echt doorvoert" — en er stond geen woord bij. Nagemeten: de kaart toonde de invaller, en wie
  die wissel niet doorvoerde begon kwart 3 met de speler die er nog stond.
- De app zelf doet het wél correct: het pauzescherm toont altijd de werkelijkheid, en een niet
  doorgevoerde wissel blijft klaarstaan. Alleen die kaart, dagen eerder, beloofde iets anders.
- **Nu** staat onder elk veld waar die opstelling vandaan komt: *"De opstelling waarmee je aftrapt"*,
  *"Eigen opstelling — de app zet ze klaar bij het einde van kwart 1"*, of *"Volgt kwart 2, met de
  wissels die je onderweg doorvoert — geplande wissels gaan niet vanzelf af"*. Een kwart met een eigen
  opstelling krijgt in de titel een ● , hetzelfde teken als in de planner, zodat je bij het bladeren
  ziet welke kwarten je zelf hebt ingevuld.
- **Enkel de weergave**: aan de berekening van die opstellingen en aan wat er bij een kwartovergang
  gebeurt is niets gewijzigd.

## v1.1.9
### Het importscherm kon de app doen stilvallen
- **Wat er misging.** De knop *Kalender importeren* is verborgen wanneer je niet mag beheren, maar via
  de terugknop van je telefoon kwam je er wél. Het scherm zette dan geen toestand op en liep vast
  midden in het tekenen: er veranderde niets op het scherm, terwijl de app dacht dat je op het
  importscherm stond. **Vanaf dat moment crashte élke hertekening** — een lopende wedstrijd werd niet
  meer bijgewerkt, meldingen verschenen niet meer, wijzigingen van een ander toestel bleven onzichtbaar.
  De app leek bevroren. Nog eens op de terugknop tikken bracht je eruit, maar niets wees je daarop.
- Dit gebeurde in elke situatie waarin je niet mag beheren: **geen verbinding** (het meest
  waarschijnlijke: thuis inlezen, aan het veld je bereik verliezen, terugknop tikken), kijkmodus, of
  als kijker. Een gast kwam er al niet, want daar bestond die poortwachter wél.
- **Nu** stuurt de app je naar de wedstrijdenlijst, net zoals ze dat al deed voor het spelerdetail van
  een kijker. En het tekenen heeft een vangnet: zonder toestand krijg je een gewoon scherm met een weg
  terug in plaats van een vastgelopen app.

### Een kalender inlezen kan niet meer zonder ploeg
- **Wat er misging.** De import wachtte niet tot de spelers van je ploeg binnen waren — de knop
  *+ Nieuwe wedstrijd* doet dat wel. Was de ploegenlijst nog leeg, dan werden alle wedstrijden
  weggeschreven **zonder ploeg**, met "Ploeg" als naam. Elke lijst filtert op de ploegnaam, dus die
  wedstrijden stonden daarna nergens meer op het scherm — terwijl de melding zei dat het gelukt was.
  Het slot dat dit had moeten tegenhouden liet juist dat geval door.
- **Nu** wacht het importscherm met dezelfde melding als bij een nieuwe wedstrijd, en wordt er zonder
  ploeg niets weggeschreven: *"Maak eerst een ploeg aan — een wedstrijd hoort altijd bij een ploeg."*

## v1.1.8
### Een kalenderimport is nu terug te draaien
- **Wat er misging.** Het inlezen van een kalender schreef in één keer nieuwe wedstrijden weg en werkte
  bestaande bij, zonder bevestiging vooraf en zonder enig spoor achteraf. Verkeerd bestand of verkeerde
  ploeg gekozen? Dan moest je dertig wedstrijden één per één openen en verwijderen, en bij de
  bijgewerkte wedstrijden waren de oude datum, het oude uur en het oude terrein definitief weg.
- **Nu** staat er na een import een balk bovenaan de wedstrijdenlijst — *"Kalender ingelezen — 3
  wedstrijden toegevoegd · 2 bijgewerkt"* — met **Import ongedaan maken**. Aangemaakte wedstrijden
  verdwijnen weer, bijgewerkte krijgen hun tegenstander, datum, uur, thuis/uit, terrein en
  agendanummer terug. Zelfde vorm en dezelfde 24 uur als het ongedaan maken van *Meerdere aanpassen*,
  en alleen bij de ploeg waar de import gebeurde.
- **Werk gaat nooit verloren aan zo'n ongedaan-maken.** Een ingelezen wedstrijd waar je intussen aan
  werkte — een selectie ingegeven, of ze zelfs al gespeeld — blijft staan; alleen de nog lege
  wedstrijden verdwijnen. De melding zegt hoeveel er echt weg zijn.

### "Alles aan" laat gespeelde wedstrijden staan
- **Wat er misging.** Een bestaande wedstrijd stond bij het inlezen terecht standaard uit, maar
  *Alles aan* zette zonder onderscheid álles aan — ook een wedstrijd die al gespeeld was, met verslag
  en gebeurtenissen. Het kaartje zei enkel "Staat er al", niet dat er een verslag aan hing. En de
  koppeling op het agendanummer vindt zo'n wedstrijd ook terug wanneer de **datum** in het bestand
  verschoven is: nagemeten ging een afgesloten wedstrijd van 6 september naar 5 juli, met haar 1-0 en
  haar drie gebeurtenissen erin. Verschuift zo'n datum over 1 juli, dan valt die wedstrijd in een
  ander seizoen en verdwijnt ze uit de statistieken waar ze hoorde.
- **Nu** staat op het kaartje *"Staat er al · gespeeld"* (of *"· loopt nu"*), en laat *Alles aan* die
  regels uit staan, met een melding erbij. Wil je er toch één bijwerken, dan vink je ze zelf aan.

## v1.1.7
### De ploeg van een wedstrijd staat vast
- **Wat er misging.** Bij *Bewerken → Info bewerken* kon je in de keuzelijst **Eigen ploeg** een andere
  ploeg kiezen. De wedstrijd verhuisde dan wel, maar de selectie niet: een wedstrijd van ploeg B met
  de spelers van ploeg A erin, zonder één vraag of melding. Je merkt dat pas veel later, en dan als
  twee losse raadsels — de wedstrijd is uit de lijst van ploeg A verdwenen, en in de cijfers van ploeg
  B staan spelers die daar niet spelen.
- Dezelfde handeling had bovendien twee tegengestelde uitkomsten: via *Volgende* wiste de app de hele
  selectie en bouwde ze opnieuw op met de nieuwe ploeg, via *Opslaan* bleef de oude selectie staan.
  Beide zonder een woord.
- **Nu** staat de ploeg bij het bewerken als tekst in plaats van als keuzelijst. Hoort een wedstrijd
  bij een andere ploeg, dan verwijder je ze en maak je ze opnieuw aan bij die ploeg. De rest van de
  app deed dat al zo: bij *Meerdere aanpassen* staat de ploeg bewust niet tussen de velden die je kan
  wijzigen.
- **Ook geen keuzelijst wanneer er niets te kiezen valt.** Je maakt een wedstrijd altijd binnen de
  ploeg die open staat, en in cloudmodus bevat die lijst enkel je actieve ploeg — dus stond er een
  keuzelijst met één regel. Vanaf nu enkel de naam. Met meerdere ploegen op één toestel blijft de
  keuzelijst, anders kan je geen wedstrijd voor de tweede meer aanmaken.

## v1.1.6
### Zonder verbinding kan je nu écht een wedstrijd volgen
> Deze wijziging kwam uit de feature-audit en liep over twee commits: de schermen in v1.1.5, en de
> functie waar ze op rekenen in v1.1.6. Tussen die twee stond het livescherm even stil — twee sessies
> werkten tegelijk in dezelfde map en de helft van de wijziging kwam eerst. Meteen hersteld.

- **Wat er misging.** Op een veld zonder bereik stonden alle knoppen er nog, maar een hele reeks deed
  **stil niets** — geen venster, geen melding. Gemeten: een speler op het veld aantikken om hem te
  verzetten, *"Volgens plan"*, een geplande wissel toevoegen of bewerken, de blokduur van een kwart
  rechtzetten, *"Toch nog niet gestart"*, *"Opnieuw beginnen"*, een doelpunt naar een ander kwart
  verplaatsen en *"Strafschoppenreeks toevoegen"* op het verslag. Het planningsblok zei zelfs
  *"enkel zichtbaar voor ploegbeheerders"* — tegen de ploegbeheerder.
- De oorzaak: het **scherm** besliste met "is dit een cloudwedstrijd waarvan ik geen beheerder ben"
  (zonder verbinding onwaar, dus de knoppen stonden er) en de **knop zelf** met "mag ik beheren"
  (zonder verbinding altijd onwaar). Die twee zijn nu gelijkgetrokken voor alles wat bij het verloop
  van een wedstrijd hoort.
- **Nu** werkt alles wat tijdens een wedstrijd gebeurt ook zonder verbinding: starten, doelpunten,
  wissels, kaarten, penalty's, blessures, kwarten starten en afsluiten, de opstelling in de pauze,
  het plan per kwart, de strafschoppenreeks, en afsluiten. Alles blijft lokaal en wordt gesynct zodra
  er weer verbinding is — dat werkte al zo en is niet gewijzigd.
- **Wat bewust dicht blijft**, want dat hoort bij beheren en niet bij een wedstrijd volgen: de
  wedstrijdgegevens wijzigen, annuleren en verwijderen. Op het voorbereidingsscherm verdwijnen die
  drie knoppen nu zonder verbinding, met één regel uitleg in de plaats: *"Geen verbinding — je kan de
  wedstrijd starten, volgen en de opstelling ingeven."* Voordien stonden ze er en deden Bewerken en
  Annuleren niets, terwijl **Wedstrijd verwijderen als enige gewoon doorging**. Dat gat is dicht:
  verwijderen weigert nu met uitleg, ook wanneer het langs een andere weg wordt aangeroepen.
- **Een kijker kan hierdoor niets extra.** Nagemeten in kijkmodus: veld aantikken, "Volgens plan",
  geplande wissels, opnieuw beginnen en verwijderen zijn alle vijf geweigerd.

## v1.1.5
### Een ploeg verwijderen kan enkel nog vanuit Clubbeheer
- **Wat er misging.** De knop *Ploeg verwijderen* stond onderaan het ploegscherm, tussen de
  dagelijkse handelingen. Archiveren stond ergens anders, in Clubbeheer. Twee knoppen die allebei
  "deze ploeg moet weg" betekenen, op twee plaatsen — en de gevaarlijkste van de twee stond op de
  plek waar je elke week komt.
- **Nu.** Aanmaken, archiveren en verwijderen staan alle drie in **Clubbeheer**, naast elkaar bij
  de ploeg. Op het ploegscherm staat geen van beide meer.
- **Verwijderen is grijs voor een clubbeheerder.** Enkel de maker van de app kan een ploeg
  definitief wissen — dat stond al zo in de databankregels, maar was in de app niet te zien. Tik je
  er toch op, dan zegt de app waarom en wijst ze je naar Archiveren, waar alle gegevens bewaard
  blijven. Geen dode knop dus.
- Verwijdert de eigenaar een ploeg die hij zelf volgt, dan verdwijnt ze nu meteen uit "Jouw
  ploegen" in plaats van bij de volgende opstart.

---
## v1.1.4
Twee punten uit de feature-audit van het klaarzetten van een wedstrijd.

### Het terugpijltje gooide een gewijzigd uur stil weg
- **Wat er misging.** Bij *Bewerken → Info bewerken* pas je het uur, de tegenstander, de datum, het
  terrein of de scheidsrechter aan, en je tikt het pijltje links boven in plaats van *Opslaan*. Er
  kwam geen vraag en alles was weg. De vraag *"Wijzigingen niet bewaren?"* bestond wél — maar ze
  vergeleek alleen wat de app al in het geheugen had, en wat je op de eerste stap intikt komt daar
  pas in op het moment dat je doorklikt of opslaat. Van alle velden op die stap werd er dus precies
  één opgemerkt (de wedstrijdvorm), bij toeval.
- **Nu** leest de app vóór die vergelijking uit wat er op het scherm staat. Alle velden van stap 1
  tellen mee: tegenstander, ploeg-label, datum, uur, thuis/uit, wedstrijdvorm, aantal blokken,
  blokduur, soort, speeldag, truikleur, scheidsrechter en terrein. De vraag die al bestond verschijnt
  nu wanneer ze hoort te verschijnen, en niet wanneer je enkel kwam kijken.
- **Ook bij een nieuwe wedstrijd.** Daar keek dezelfde vraag enkel naar de tegenstander en de
  selectie: had je alleen een datum, een terrein of een scheidsrechter ingevuld en tikte je terug,
  dan ging dat zonder vraag verloren. Nu geldt daar dezelfde regel.
- Trainer en ploegverantwoordelijke blijven bewust buiten die vergelijking: die komen uit een eigen
  kiezer, en een vraag die verschijnt terwijl je niets wijzigde is erger dan een gemiste vraag.

### "Gebruik als template" liet je opstelling achter
- **Wat er misging.** De knop op een afgesloten wedstrijd nam de wedstrijdgegevens en de selectie mee,
  maar de opstelling niet: de nieuwe wedstrijd opende met een leeg veld en iedereen op de bank.
  Nochtans probeerde de code die opstelling wél terug te zetten — ze zocht de plaats van een speler op
  door in de gekozen formatie een plek met exact dezelfde coördinaten te zoeken. Sinds het rooster van
  26 plekken (v0.34.0) staan spelers op roosterplekken en de formaties op hun eigen coördinaten: die
  vallen in **geen enkele** formatie van geen enkel formaat samen, dus die zoektocht mislukte altijd.
- **Nu** gebeurt het zoals bij *Info bewerken*, waar het al goed ging: eerst de bewaarde plek van de
  speler, en anders de dichtstbijzijnde plek **binnen zijn eigen linie** — zo wordt een verdediger
  nooit stil een middenvelder. Staan er twee op dezelfde plek, dan houdt de eerste ze en gaat de
  tweede naar de bank.
- Dezelfde fout zat in **"Kloon als nieuwe tornooiwedstrijd"**; die is meteen meegenomen. De regel
  staat nu op één plaats in plaats van drie keer apart.

## v1.1.3
### De handleiding-screenshots tonen de nieuwe schermen
- `05_beheer` toonde nog het oude "Beheer"-scherm. Het ploegscherm is te lang voor één
  telefoonhoogte, dus het zijn er nu **twee**: de kop met "De ploeg" en de spelers, en daaronder
  "Mensen met toegang" en "Deze ploeg".
- `13_cobeheer_aanvragen` (ploegbeheer aanvragen) verwees ook naar dat oude scherm; het staat nu
  onderaan het ploegscherm, bij "Meedoen".
- Nieuw beeld **`26_jouw_ploegen`** bij de pagina *Rollen in de app*: de ploegen gegroepeerd per
  club, met de groene clubbalk en de rol achter elke ploeg. Die pagina had nog geen enkel beeld,
  terwijl ze net over clubs en rollen gaat.

---
## v1.1.2
Eerste drie punten uit de feature-audit van het klaarzetten van een wedstrijd: staat elke knop op een
logische plek, en doet hij wat zijn label belooft?

### Het veld liet twaalf spelers toe voor acht plaatsen, en zei dat het klopte
- **Wat er misging.** In de opstelling van een nieuwe wedstrijd werd er bij het plaatsen niet geteld.
  Op een 8v8-wedstrijd kon je er twaalf op zetten: de teller sprong naar **12/8** in het **groen**,
  met eronder "Het veld is vol", en het opslaan bewaarde alle twaalf als basisspeler. Geen woord.
  Dat gebeurt makkelijker dan het lijkt: wijzig je het formaat van 11v11 naar 8v8, dan blijven de
  spelers staan die je al geplaatst had.
- **Waarom dat telt.** De aftrapopstelling is de bron voor de speelminuten, de keeperminuten, het
  plan voor de volgende blokken en het verslag. Twaalf man daar laat alles daarna met twaalf rekenen.
- **Nu.** Hetzelfde als in het pauzescherm — het mag, maar je ziet het: de teller wordt oranje en er
  staat *"Je zet 12 spelers op een veld voor 8. Dat mag — je speelt dan met 4 spelers te veel — maar
  kijk het even na."* Onder de bank staat hoe je iemand er weer af haalt. Spelen met zeven man voor
  acht plaatsen blijft groen en zonder waarschuwing, want dan zijn er gewoon niet meer spelers.

### Een andere formatie kiezen wiste je hele plan per blok
- **Wat er misging.** Koos je in de opstelling een andere formatie, dan verdwenen de opstellingen die
  je voor de volgende blokken had ingegeven — met enkel een mededeling áchteraf en geen weg terug.
  Terwijl die formatiekeuze zichtbaar niemand verplaatst: sinds v0.34.0 licht ze enkel plekken op.
- **Waarom het niet meer nodig was.** De reden ervoor ("die opstellingen staan op de plaatsen van de
  oude formatie") gold in het oude model. Elke planregel draagt nu zijn eigen roosterplek en
  coördinaten, en die zijn formatie-onafhankelijk.
- **Nu.** Het plan blijft staan. Wat wél van de formatie afhangt is het *nummer* van een plek — dat
  is een label — en dat wordt bij een formatiewijziging hernummerd.

### Te veel spelers na een rode kaart: nu ook zichtbaar in de pauze
- Na een rode kaart speel je met een man minder, maar een plan van vóór die kaart zet er nog een vol
  veld klaar. De waarschuwing daarover stond enkel op het tabblad *Opstelling*, en de vraag pas op
  het moment dat je op *Start* tikte.
- **Nu** staat het ook op het pauzekaartje bij *Wat kan je doen in de pauze?* — *"Er staan nu 8
  spelers op het veld voor 7 plaatsen — je begint met een man te veel."* — en in de melding waarmee
  de app het plan klaarzet.

### "Namen, nummers & notities" opende een venster dat spelers verwijderde
- **Wat er misging.** Het menu-item beloofde rugnummers, kapitein en een notitie. Het venster dat
  openging heette *Spelers bewerken* en had per speler ook een **×** die hem onmiddellijk uit de
  wedstrijd gooide, zonder bevestiging. **"Annuleren" bracht hem niet terug**: het venster schreef
  rechtstreeks in de wedstrijd, dus de eerstvolgende gewone handeling — de wedstrijd starten, bijvoorbeeld —
  maakte het definitief, en het plan hield een regel over voor een speler die niet meer bestond.
- Datzelfde venster had ook een keuzelijst voor de **lijn** van een speler en een veld voor zijn
  **positienummer**. Dat zijn sinds v0.34.0 afgeleiden van zijn plek op het veld. Ze los overschrijven
  liet hem staan waar hij stond maar verlegde zijn plek naar een andere lijn — waardoor een geplande
  positiewissel hem niet meer vond en de aftrap een plek vastlegde die niet overeenkwam met het veld
  dat je zag.
- **Nu.** Het venster heet zoals het menu-item en bevat precies dat: naam, rugnummer, notitie,
  kapitein. Wie meespeelt regel je via *Selectie*, twee regels hoger in hetzelfde menu. En het werkt
  op een werkkopie, dus **"Annuleren" annuleert echt**. Een speler die je in dít venster toevoegde,
  kan je er ook weer uit halen — dat is je eigen tik terugnemen.

## v1.1.1
### "Ploeg toevoegen" beloofde iets wat die knop niet doet
- **Wat er misging.** Op *Jouw ploegen* stond het kopje **Ploeg toevoegen** met daaronder de knop
  *Ploeg bekijken via code*. Je voegt daar geen ploeg toe — je gaat er een volgen met een code die
  je van een trainer kreeg. Een nieuwe ploeg **maken** gebeurt in Clubbeheer. Erger nog: dezelfde
  handeling had drie namen — de kop zei "toevoegen", de knop "bekijken" en het venster "vervoegen".
- **Nu.** Overal hetzelfde woord: **volgen**. Het kopje heet *Een ploeg volgen*, de knop *Ploeg
  volgen via code*, het venster *Ploeg volgen*. Eronder staat wat de knop doet, en wie een club
  beheert leest erbij dat een nieuwe ploeg in Clubbeheer gemaakt wordt.
- De handleiding zei bij een uitnodigingslink "tik op 'Ploeg vervoegen'", maar die knop bestaat
  niet: via een link of QR-code komt de ploeg vanzelf in je lijst. Rechtgezet.

### De handleiding volgt de nieuwe schermen
- Vier pagina's beschreven nog de oude indeling: *Als kijker* (sprak van een tegel "Spelers" — die
  heet al sinds v0.45.0 "Ploeg"), *Ploegbeheer aanvragen*, *Ploeg & spelers beheren* (verwees naar
  een scherm "Ploeg bewerken") en *Als clubbeheerder* ("Mijn club beheren", "Beheren" bij een ploeg).
- Nieuw stukje **"Waar je terechtkomt"** bij het aanmelden: het scherm *Jouw ploegen* stond nergens
  beschreven, terwijl je daar na het inloggen landt.
- "Wedstrijd verwijderen" heette "verwijder definitief" — dat klopt niet meer sinds er een
  prullenmand is. Idem bij een tornooi.

---
## v1.1.0
De beheerschermen zijn herschikt. Wat verspreid stond over negen plaatsen, staat nu op vier
schermen — één per niveau: jij, de ploeg, de club, de app.

### Het woord "Beheer" is als knopnaam verdwenen
- **Wat er misging.** Er waren drie knoppen die "Beheer" of "Beheren" heetten en telkens iets
  anders deden. Erger nog: één en hetzelfde scherm had twee inhouden. Kwam je er via het
  homescherm, dan beheerde je de actieve ploeg; kwam je via de ploegenlijst, dan zag je de
  eigenaarstools. Welke van de twee je kreeg, hing af van een onzichtbare schakelaar.
- **Nu.** Elk scherm zegt waarover het gaat: **Ploeg**, **Clubbeheer**, **App-beheer**,
  **Instellingen**.

### Eén ploeg staat niet langer over twee schermen verdeeld
- **Wat er misging.** De spelers en de standaardinstellingen zaten in het ene scherm, de mensen
  (uitnodigen, leden, rollen) en de ploegnaam in het andere. Er stond letterlijk in het ene scherm
  dat je voor de ploegnaam elders moest zijn.
- **Nu.** Het ploegscherm heeft drie blokken in de volgorde waarin je ze nodig hebt: **De ploeg**
  (spelers, trainers, standaardinstellingen), **Mensen met toegang** (uitnodigen, leden) en
  **Deze ploeg** (naam, kijkmodus, prullenmand, verwijderen).

### "Teruggevonden" heet Prullenmand en staat er altijd
- **Wat er misging.** De knop verscheen alleen met internetverbinding én als beheerder, in een
  scherm dat er anders uitzag naargelang waar je vandaan kwam. Ze leek dus eens wel en dan weer
  niet te bestaan. Bovendien toonde één lijst drie verschillende dingen door elkaar.
- **Nu.** De **Prullenmand** hangt aan de ploeg en staat er altijd, ook leeg. Verwijderde ploegen
  zijn iets anders en zitten in App-beheer.

### De clubkop is de ingang naar je club
- Op **Jouw ploegen** staan de ploegen gegroepeerd per club. Beheer je die club, dan is de hele
  clubbalk de knop naar Clubbeheer — niet meer een knopje van dertig pixels pal boven een ploegrij,
  waar je met een vinger aan de zijlijn steevast naast tikte.
- Wie een club beheert zonder er zelf een ploeg van te volgen, houdt de knop onderaan.

### Kleinere dingen
- Op het clubscherm heet "Beheren" bij een ploeg nu **Openen**, en het brengt je naar het
  ploegscherm zelf in plaats van naar een beheerscherm.
- Het clubscherm toont wie de club beheert. Aanstellen blijft bij de maker van de app.
- De chip rechtsboven op het homescherm zegt **Ploeg** in plaats van "Beheer".
- In Instellingen heet "Back-up & herstel" nu **Dit toestel**, met erbij wat er in dat bestand zit
  en waar je moet zijn om iets verwijderds terug te halen. Dat botste met de Prullenmand: het één
  is overzetten naar een ander toestel, het ander is terughalen.

---
## v1.0.4
Sluitstuk van de zijlijntest: het laatste verschil tussen de opgeslagen opstelling en wat de app
ervan herberekent.

### Afwezig melden verschoof de posities van ándere spelers
- **Wat er misging.** "Afwezig" is een vlag zonder tijdstip: je zet ze bijvoorbeeld in het derde
  blok, terwijl die speler de twee eerste blokken gewoon meespeelde. Bij het herberekenen van de
  opstelling — wat gebeurt zodra je achteraf een gebeurtenis bewerkt, verwijdert of toevoegt — deed
  de app alsof hij er de héle wedstrijd niet was. Elke positiewissel waar hij in een vroeger blok bij
  betrokken was, werd dan overgeslagen, en dáárdoor belandden **andere** spelers op een verkeerde
  plek. Dat werd blijvend opgeslagen, dus het velddiagram en de PDF klopten daarna niet meer.
- **De fix.** Het herberekenen volgt nu gewoon de gebeurtenissen; alleen de eindstand houdt hem van
  het veld. De blokken die hij wél speelde blijven dus intact, en de anderen blijven staan waar ze
  stonden.
- Gemeten: in 40 willekeurige wedstrijden bleven er vier over waarin de herberekening afweek van de
  opgeslagen stand — nu nul. Daarmee is de hele reeks vondsten uit de zijlijntest van 22-08
  afgewerkt: wat er nog overblijft zijn twee bewuste keuzes (met meer spelers dan plaatsen mogen
  starten, en het correctieveld dat alleen bij een ruime overschrijding verschijnt).

## v1.0.3
Laatste van de vijf punten uit de zijlijntest van 22-08.

### Wie de wedstrijd verlaten heeft, doet niet meer mee
- **Een vertrokken speler bleef overal kiesbaar** — en omdat de banklijsten op minst gespeeld
  sorteren, stond hij vaak bovenaan als eerst voorgestelde invaller, terwijl hij al thuis was. Eén
  verstrooide tik en je had iemand opgesteld die er niet was.
- Hij verdwijnt nu uit de wisselkeuze, de bank van het pauzescherm en van het livescherm, het
  blessurescherm en de keuze wie een strafschop neemt. Een klaargezette wissel met hem als invaller
  wordt geweigerd met de reden erbij.
- **Vertrekt hij tijdens de pauze**, dan verdwijnt hij ook meteen uit de getekende opstelling van
  het volgende blok — anders zette de start hem alsnog het veld op. Dezelfde regel gold al voor
  afwezig melden en voor een rode kaart.
- **Het verleden blijft ongemoeid**, en dat was hier de moeilijkheid: iemand die in het laatste blok
  vertrok, hoort in de startopstelling en in de blokken die hij wél speelde gewoon te blijven staan,
  met zijn speelminuten. Daarom is dit een aparte regel ("mag nog meedoen") naast de bestaande ("mag
  op het veld staan"), in plaats van die laatste aan te passen — die wordt namelijk ook gebruikt om
  het verslag en de PDF te tekenen.
- Gemeten: het scenario met een vertrokken speler valt volledig uit de foutenlijst, en de
  scenariolijst zakt van 7 naar 4 meldingen — wat overblijft zijn twee bewuste keuzes (met meer
  spelers dan plaatsen mogen starten, en het correctieveld bij het afsluiten van een blok).

## v1.0.2
Het pauzeveld toont voortaan altijd wat er écht gaat gebeuren. Twee vondsten uit de zijlijntest
met dezelfde wortel, plus een derde die tijdens het testen bovenkwam.

### Wat het pauzeveld toont, is wat er start
- **Een wissel via de knop stond niet op het veld — en verdween bij de eerste tik.** Sinds v0.49.0
  is het veld op het tabblad *Opstelling* de opstelling van het volgende blok, en zijn de wissels
  daar enkel een gevolg van. Maar de wisselknop, de positiewisselknop en "Nu doorvoeren" van een
  klaargezette wissel schreven hun wijziging er buitenom in. Gevolg: die wissel stond niet op het
  veld terwijl hij bij de start wél gebeurde, en zodra je daarna één keer op het veld tikte werd
  alles opnieuw afgeleid en was hij stilletjes weg. Alle vier de paden lopen nu langs de opstelling.
- **Wie je in de rust afwezig meldt, verdwijnt nu ook van het veld.** De klaargezette wissels werden
  al opgeruimd, maar op het getekende veld bleef hij staan — aantikbaar en wel. Bij de start gebeurde
  dan iets anders dan wat je zag.
- **Een rode kaart haalt de speler uit de opstelling van het volgende blok.** Ook wanneer die
  opstelling pas ná de kaart uit je plan wordt overgenomen: een plan kan spelers bevatten die
  intussen uitgesloten of afwezig zijn, en die horen er niet meer in.
- Die laatste regel staat nu op één plek — de enige plek waar de opstelling geschreven wordt —
  in plaats van bij elke knop apart. Zo kan er langs geen enkele weg nog iemand in belanden die bij
  de start toch overgeslagen wordt.
- Vangnet: een klaargezette wissel met een speler die al van het veld is (rode kaart, blessure)
  wordt overgeslagen in plaats van er een speler bij te zetten.
- Gemeten in de sandbox: het verschil tussen "wat het veld belooft" en "wat er start" is nul
  geworden (was 17 gevallen in 40 gefuzzde wedstrijden), net als de gevallen van twee spelers op
  één plek. De scenariolijst zakt van 12 naar 7 meldingen — wat overblijft zijn de vertrokken
  speler (nog te doen) en twee bewuste keuzes.

## v1.0.1
Tweede kritieke vondst uit de zijlijntest van 22-08 opgelost.

### De speelminuten crashten na een eenzijdige wissel
- **Wat er misging.** Ging er iemand van het veld **zonder vervanger**, en kwam er later iemand
  **bij zonder dat er iemand af ging**, dan liep de berekening van de speelminuten stuk. Alles wat
  minuten toont viel dan mee uit: het pauzescherm, de wisselkeuze ("minst gespeeld eerst"), het
  blessurescherm, het verslag en de statistieken. Bij een jeugdploeg zijn dat allebei doodgewone
  handelingen, dus dit trof net de wedstrijden waarin het druk was.
- **De oorzaak.** Bij een eenzijdige wissel is er geen invaller (of geen vertrekker). De teller
  werd toch onder een lege naam weggeschreven, en het eerstvolgende eenzijdige event struikelde
  daarover. Beide plekken die speelminuten berekenen hadden dezelfde fout — ook die voor de
  minuten *per blok*, die bij de eerste vaststelling nog niet opgemerkt was.
- Meteen ook een vangnet: een speler die intussen uit de selectie gehaald is, laat de berekening
  niet meer struikelen.
- Gemeten in de sandbox: het scenario met eenzijdige wissels valt volledig uit de foutenlijst, en
  in 40 willekeurige wedstrijden gingen de 53 crashes naar nul.

## v1.0.0 — uit de testfase
De eerste **major** versie: de app is niet langer "in testfase". Aanleiding is de
strafschoppenreeks, maar er zit een hele reeks verbeteringen in van 23 augustus 2026.

### Strafschoppenreeks
- Eindigt een wedstrijd op een **gelijkspel**, dan vraagt de app bij het afsluiten of er
  strafschoppen volgden. Je kiest wie begint en geeft dan schot per schot in: bij de eigen ploeg
  wie neemt en of hij scoort, bij de tegenstander enkel raak of gemist. De **bolletjes** lopen op
  zoals op tv (groen = raak, rood = gemist), en jij bepaalt wanneer de reeks afgelopen is — de app
  rekent geen "best of five", want bij de jeugd neemt vaak iedereen een strafschop.
- **Wie de reeks wint, heeft gewonnen.** Dat telt mee als overwinning in de seizoensstatistieken en
  in de tornooistand (punten inbegrepen). Internationaal blijft zo'n wedstrijd officieel een
  gelijkspel, maar bij de jeugd ís de reeks de beslissing van de dag — een bewuste keuze.
- **De wedstrijdscore blijft ongemoeid**: 1-1 blijft 1-1. Een strafschop uit de reeks is dus géén
  doelpunt en verschijnt niet bij de topschutters, precies zoals in het echte voetbal. Zo blijft
  "doelpunten voor" gelijk aan de som van de topschutterslijst.
- De uitslag staat overal als **`1-1 · pen. 4-3`**: op het wedstrijdkaartje, in het verslag (met de
  bolletjes en de nemers), in de PDF en in het deelbericht.
- Achteraf aan te passen of te wissen vanuit het wedstrijdverslag.

### Statistieken
- Nieuwe regel **"Strafschoppenreeksen — X van de Y gewonnen"** bij de seizoenscijfers.
- Bij een **speler** een blok **Strafschoppen** met genomen en gescoord, waarbij een strafschop
  tijdens de wedstrijd en één uit een reeks samengeteld worden — voor een speler is het dezelfde
  vaardigheid.
- De statistieken openen voortaan op je **competitiewedstrijden** in plaats van op alles. Zijn er in
  dat seizoen nog geen competitiewedstrijden gespeeld, dan blijft het "alle wedstrijden".
- Seizoen en soort zitten achter één **filtertekentje**, met de actieve keuzes als kaartjes ernaast.

### Wedstrijdenlijst
- De **soort wedstrijd** (competitie, beker, vriendschappelijk) staat nu op elk wedstrijdkaartje.
- Een **filter** op soort, status, thuis/uit, ploeglabel en seizoen — met hetzelfde filtertekentje en
  dezelfde kaartjes als bij de statistieken. Bewust enkel in de lijstweergave: in de kalender zou een
  filter stil dagen leegmaken.
- "Kalender importeren" en "Meerdere aanpassen" staan naast elkaar op halve breedte.
- De keuzelijst "Alle ploegen" verschijnt enkel nog bij méér dan één ploeg op het toestel.

### Nieuw bij een major-versie: "Wat is er nieuw"
- Bij elke **major**-versie ziet iedereen één keer een venster met wat er veranderd is. Bewust enkel
  bij major: een melding bij elke kleine update went, en wat went wordt weggeklikt zonder lezen. Wie
  de app voor het eerst installeert, krijgt niets te zien.

## v0.58.0
Drie dingen die Tim opmerkte bij het gebruiken, alle drie aan de zijlijn.

### Ongedaan maken vraagt eerst, en blijft van je plan af
- **Er komt een bevestiging** met de gebeurtenis erin ("Doelpunt Gust — ongedaan maken?"). Voordien
  verdween de laatste actie meteen, zonder te zeggen wát; je zag het pas in de melding achteraf.
- **Enkel je eigen acties uit het lopende blok.** De wissels die de app bij de start van een blok
  automatisch doorvoert om je opstelling te halen, zijn geen actie van jou — die stonden hier tussen
  en konden één voor één weggeklikt worden, waardoor je opstelling stil uit elkaar viel. Die pas je
  aan op het tabblad Opstelling of achteraf in het verslag. Ook alles uit een vórig blok valt weg:
  dat corrigeer je in het verslag, niet met een knop die je blind kan blijven indrukken.
- Staat er niets van jou in dit blok, dan verdwijnt de knop.

### Een blok dat je te vroeg afsloot, kan je hervatten
- Nieuwe knop in de pauze: **"Te vroeg gestopt — verder in kwart X"**, met een bevestiging die zegt
  op welke minuut je terugkomt. De klok hervat exact waar ze stond en de tijd sinds het (foute)
  afsluiten telt niet mee als speeltijd — alsof je nooit gestopt was.
- Dit bestond al, maar enkel op een **afgesloten** wedstrijd via "Wedstrijd heropenen" — precies niet
  waar je staat op het moment dat de mistik gebeurt. De enige zichtbare uitweg was tot nu "Opnieuw
  beginnen", dat de hele wedstrijd wist.

### Geen positiewissels meer inplannen
- De knop **"+ Positiewissel"** is weg uit de planningskaart. Een positiewissel plan je niet vooraf,
  die gebeurt à la minute op het veld; waar iedereen bij de start van een blok staat, teken je op het
  veld en de app rekent de verschuivingen zelf uit. Echte wissels plan je bij de jeugd wél vooraf, dus
  "+ Wissel" blijft. Dezelfde opruiming was al gebeurd in het scherm "Wissels plannen" — deze kaart
  was vergeten. Bestaande klaargezette positiewissels blijven zichtbaar, aanpasbaar en uitvoerbaar.

## v0.57.1
Eerste fix uit de doorgedreven zijlijntest van 22/23-08 (twee kritieke vondsten; dit is nr. 1).

### Een verhuizing naar een vrije plek liet haar bestemming naslepen
- **De bug.** Verplaatste je tijdens het spel een speler via het veld naar een **vrije plek**, dan
  bleef die bestemming onzichtbaar hangen — voor altijd, zelfs tot in de volgende wedstrijd. Elke
  volgende **positiewissel via het veld** werd daardoor stil een verhuizing naar die oude plek:
  het venster beloofde *"X en Y wisselen van positie"*, maar X belandde bovenop wie er intussen op
  die plek stond en Y bewoog niet. Spelers op elkaar, lege plekken, wissels waarvan onduidelijk was
  wat er gebeurde — een flink deel van de frustratie van de veldtest. Alleen de oude knop-weg
  ruimde op; de tikbediening via het veld (sinds v0.57.0 dé weg) niet.
- **De fix.** De keuze (wie, met wie, welke lege plek) wordt voortaan altijd in haar geheel gezet
  — een ruil wist dus automatisch een oude lege-plek-bestemming — en na elke doorgevoerde
  positiewissel wordt ze gewist. Bij een afgebroken poging blijft je selectie staan zodat je kan
  corrigeren.
- **Vangnet erbovenop.** Blijkt de vrije plek bij het doorvoeren tóch bezet (bv. een co-admin op
  een tweede toestel zette daar net iemand), dan gebeurt er niets en zegt de app *"… is intussen
  bezet door … — tik opnieuw"*. Nooit stil iemand overschrijven.
- Getest in de sandbox: het chaos-scenario dat hierop 32 fouten gaf, geeft er nu 0; overlap in de
  willekeurige-tikreeksen zakte van ~15 per wedstrijd naar vrijwel nul.

## v0.57.0
Twee ontwerpkeuzes van Tim na het pauzescherm-herontwerp van v0.56.0.

### Het pauzekaartje als tegels (keuze "1B")
- **Eén brede oranje hoofdknop** — *"Opstelling nakijken of wijzigen"*, want dát doe je in elke
  pauze — met daaronder de drie kleinere handelingen als **tegels** in de stijl van de
  eventknoppen: *Uit je plan* (alleen als er een plan is), *Leeg veld* en *Event in kwart X*.
- Het **×-icoon** bij "leeg veld" las als "sluiten" en is vervangen door een **gum** (Tabler
  *eraser*, broncode letterlijk overgenomen): het veld uitvegen en opnieuw opstellen. Ook bij de
  "Leeg veld"-knop op het tabblad Opstelling.

### Wissels en posities: één plek voor alles met plaatsen (keuze "2B")
- De knop **"Positie"** op het tabblad Wedstrijd heet nu **"Opstelling"** en brengt je naar het
  gelijknamige tabblad. Daar doe je álles met plaatsen, met dezelfde tikbediening als in de pauze:
  een speler naar een vrije plek, twee spelers laten ruilen, een bankspeler en een veldspeler
  wisselen, en onderaan "Speler bijzetten". Tijdens het spel vraagt elke beweging eerst een
  bevestiging (het wordt meteen een event met tijdstip).
- De knop **"Wissel"** met zijn snelle keuzemodal blijft — dat is het snelste gebaar voor de
  gewone wissel. Een positiewissel achteraf (in een al afgelopen kwart) blijft bereikbaar via
  **"Meer" → event toevoegen**.
- De knop "Opstelling" doet ook dienst in de pauze (hij springt gewoon naar het tabblad), dus hij
  staat nooit uitgegrijsd.
- Op het live-opstellingstabblad staat de uitleg (*"Tik een bankspeler en dan een speler op het
  veld…"*) nu **boven** het velddiagram, net als in de pauze.

### Niet meer kunnen starten met een leeg veld
- **"Start kwart X" controleert voortaan het veld.** Een leeg veld achterlaten (bv. leeggemaakt en
  vergeten te vullen) en dan starten was een echte fout die de app gewoon liet passeren. Nu komt er
  een vraag: is er een plan voor dat kwart, dan *"Je veld is leeg — starten met je geplande
  opstelling?"* (ja = plan toepassen en starten, nee = naar het opstellingsveld). Zonder plan kan
  je niet starten en brengt de knop je naar de opstelling.
- Staan er **minder (of meer) spelers dan er plaats is**, dan vraagt de app het ook even na: *"Kwart
  X start met minder spelers dan er plaats is — is het de bedoeling?"* Ja = zo starten (met minder
  spelen mag), nee = naar de opstelling.
- De hoofdknop op het pauzekaartje is nu écht **oranje** (de "org"-kleur in het palet bleek het
  merkblauw te zijn — er is een aparte oranje knopstijl bijgekomen).
- Duidelijker benamingen: de plantegel heet **"Volgens plan"**, en de drie startpunten op het
  opstellingstabblad heten nu **"Opstellen volgens plan"**, **"Herneem einde kwart X"** en
  **"Maak veld leeg"**. Staat het veld al zoals gepland, dan zegt de bevestiging dat ook zo:
  *"De opstelling voor kwart X staat al klaar zoals in het wedstrijdplan."*

## v0.56.0
Tims observaties na een avond oefenen met testwedstrijden — het pauzescherm opgeruimd en een reeks
kleinere ergernissen weggewerkt.

### Het pauzekaartje
- **"Wat kan je doen in de pauze?"** vervangt de lijst met afgeleide wissels op het tabblad
  Wedstrijd. Die wissels had niemand ingegeven (de app leidt ze af uit het veld), dus ze lazen als
  iets dat je moest nakijken. Nu: één zin — *"Kwart X start automatisch met het veld op het tabblad
  Opstelling"* — en de vier dingen die je in een pauze echt doet: **opstelling nakijken of
  wijzigen**, **opstelling uit je plan gebruiken**, **opnieuw opstellen (leeg veld)** en **event
  toevoegen aan het vorige kwart**.
- **"Leeg veld" springt meteen naar het tabblad Opstelling** — daar staat het lege veld dat je gaat
  vullen.
- Op het tabblad Opstelling is de lijst *"Wat er bij de start gebeurt"* vervangen door diezelfde ene
  zin, en onderaan staat een knop **"Terug naar de wedstrijd"**. De drie startpunten (uit je plan /
  zoals nu / leeg veld) blijven daar gewoon staan.
- De bevestiging bij **"Opstelling uit je plan"** vraagt nog gewoon *"Kwart X volgens je plan?"* —
  zonder wisselopsomming. Wat er níet kan (een afwezige speler uit het plan) wordt wel nog gemeld.
- De knop *"Wissels & posities op het veld"* is weg (dubbel met "Opstelling nakijken").

### Wissels plannen
- **Geen "+ Positiewissel" meer bij het klaarzetten.** Wie er bij de start van een blok waar staat,
  teken je op het veld — de app rekent de verschuivingen uit. Een positiewissel apart klaarzetten
  was gereedschap uit het oude model. Bestaande klaargezette positiewissels blijven zichtbaar,
  aanpasbaar en uitvoerbaar.
- **In de pauze staan er geen doorvoerknoppen meer** — doorvoeren kan alleen terwijl een blok loopt;
  in de pauze regel je alles op het tabblad Opstelling. De pauze-afgeleiden ("gaat automatisch…")
  staan er ook niet meer tussen, mét hun verwijderknop — dat was dubbel gereedschap.
- **Het kwartkeuzetabblad springt mee met de wedstrijd.** Het bleef op het oude kwart staan (jij in
  kwart 3, de keuze op kwart 2), en omdat de "Nu"-knoppen enkel op het huidige kwart staan, leek er
  dan niets doorvoerbaar — ook de vermiste knop bij één klaargezette wissel in kwart 4 was hiervan
  een gevolg.

### Klein maar dagelijks
- **"dit kwart: 0–0" staat er nu ook bij een blok zonder doelpunten.** Eerst stond de regel enkel
  bij blokken mét doelpunten, maar dan las het ontbreken als een gat in plaats van als "hier viel
  niets". Op het scherm en in de PDF.
- **De terugpijl van een wedstrijd brengt je terug waar je vandaan kwam.** Opende je een wedstrijd
  vanaf het homescherm, dan kwam je met de terugpijl altijd op de wedstrijdenlijst uit. Nu onthoudt
  de app of je van het homescherm of de lijst kwam. Tornooiwedstrijden blijven naar hun tornooi
  teruggaan.
- **Het scherm springt niet meer naar boven** bij elke tik in de opstellingsplanner — de
  schuifpositie blijft behouden bij het hertekenen.
- **Bij een leeg veld zijn de formatieplekken groter** dan de overige vrije plekken (met hun
  positienummer erbij), zoals overal.
- **Zodra je een speler vastheb, krijgen de vrije plekken een gestippeld randje** — dat zijn de
  bestemmingen waar je op kan tikken.
- **"Info" (wedstrijdinfo bewerken) staat nu in de kop van het livescherm**, en **"Afsluiten" is
  verhuisd naar onderaan het tabblad Verloop** — in de kop was één mistik genoeg om de wedstrijd
  dicht te doen. De gewone weg blijft de knop *"Einde match"* bij het laatste blok.

## v0.55.1
- **"Nieuwe ploeg zonder rugnummers" geldt nu ook voor een ploeg via de club.** Er zijn twee
  manieren om een ploeg aan te maken, en v0.55.0 had er maar één aangepast — wie via *Nieuwe ploeg
  in deze club* werkte (de gewone weg), kreeg het vinkje toch weer aan.
- **De bank bij de startopstelling is nu een momentopname.** Ze toonde wie het hele blok geen minuut
  speelde — de regel van het kader onder het velddiagram — en dus stond er na wissels tijdens het
  blok niemand, ook al begonnen er wél spelers op de bank. Bij een *start*opstelling hoort wie er
  **op dat moment** op de bank zat, ook wie vijf minuten later inviel. Wie afwezig was, vertrokken
  was of een rode kaart had, staat er terecht niet bij. Het kader onder het velddiagram behoudt zijn
  eigen regel (dat gaat over het hele blok).

## v0.55.0
- **Een nieuwe ploeg start zonder vaste rugnummers.** Bij jeugdploegen zijn die niet de norm, dus
  het vinkje *Vaste rugnummers gebruiken* staat bij het aanmaken uit. Bestaande ploegen veranderen
  niet — wie nummers gebruikt, houdt ze gewoon.
- **Bij een doelpunt, kaart of penalty achteraf is nu élke speler kiesbaar.** De lijst toonde enkel
  wie het gekozen blok begón — een doelpunt van iemand die op minuut 10 inviel was dus niet toe te
  kennen. Nu staat de rest van de selectie erachter, gemerkt met *bank* (ook bij de assist en het
  eigen doelpunt). Dezelfde oplossing als bij blessure en vertrek; tijdens het spel verandert er
  niets.
- **Geen automatische volgnummers meer.** Een nieuwe speler kreeg stilzwijgend het volgende nummer
  (1, 2, 3, …) mee, ook als de rugnummers uitstonden — zette je ze later aan, dan stond de hele
  lijst vol volgnummers alsof dat echte rugnummers waren. Het vakje blijft nu leeg; wie vaste
  nummers gebruikt, vult ze zelf in. Bij *Lijst plakken* wordt een nummer vooraan een regel wél
  gewoon overgenomen, zoals altijd.

## v0.54.2
- **Wat in de pauze gebeurde, staat vóór de startopstelling — en heet "pauze".** Een speler die in
  de rust de wedstrijd verliet, stond in het verloop van het volgende blok op "minuut 1", ná de
  startopstelling. Allebei onwaar: het gebeurde vóór de aftrap van dat blok, en in de pauze loopt
  geen klok. Pauzegebeurtenissen staan nu bovenaan hun blok met **pauze** als tijdstip, vóór de
  startopstelling-regel — op het scherm, in de filterweergave en in de PDF-tijdlijn.

## v0.54.1
- **De bank staat bij de startopstelling.** De samengevouwen regel per blok op het verslag zegt nu
  ook wie er op dat moment op de bank zat — en wie de wedstrijd verlaten had, staat daar terecht
  niet bij (die is weg, niet beschikbaar). Op het scherm en in de PDF-tijdlijn.
- **"Jan-Arthur voor ?" leest nu als wat het is.** Een wissel kan sinds v0.49.0 eenzijdig zijn —
  iemand komt erbij zonder dat er op dat moment iemand via een wissel af gaat (bijvoorbeeld omdat de
  vrijgekomen plaats van een speler is die de wedstrijd **verliet**, wat een eigen regel heeft). Het
  verloopetiket kende die vorm niet en toonde een vraagteken. Nu staat er *"… komt erbij op CVM
  (10)"* respectievelijk *"… gaat van het veld — geen vervanger"*, op het scherm en in de PDF.

## v0.54.0
- **De startopstelling wordt voortaan bewaard.** Tot nu werd ze bij élk tekenen opnieuw *berekend*,
  door vanaf de eindtoestand alle wissels en positiewissels achterstevoren terug te draaien. Dat is
  een conclusie die alleen klopt zolang elke momentopname in elk event klopt — en op 22 augustus
  bleek hoe broos dat is: één scheve momentopname en alle kwarten stonden tegelijk scheef, en zelfs
  een reparatie van de startopstelling werd bij het eerstvolgende tekenen weer weggerekend. Vanaf nu
  wordt de opstelling **vastgelegd op het moment van de aftrap** en is ze een feit: alles wordt er
  vooruit uit doorgerekend, en de tekstregel, het velddiagram en de veldbezetting lezen allemaal
  diezelfde ene bron.
  - **Bestaande wedstrijden blijven gewoon werken**: zonder het nieuwe veld rekent de app zoals
    voorheen. Er verandert niets aan opgeslagen gegevens en er is geen migratie.
  - "Startopstelling herplaatsen" en "Opnieuw beginnen" houden het bewaarde veld netjes bij.
  - En dit maakt een reparatie eindelijk blijvend: zet de startopstelling recht, en de kwarten
    volgen — in plaats van teruggerekend te worden naar de oude fout.
- **Een zet naar een bezette plek wordt een ruil.** Een verhuizing naar een lege plek en een speler
  die erbij komt dragen een **absolute** plek mee in hun gebeurtenis. Wordt de startopstelling
  naderhand rechtgezet, dan kan die plek op dat moment bezet blijken — en dan stonden er weer twee
  spelers op elkaar. Nu ruilt de bewoner netjes mee (naar de oude plaats van de verhuizer als die
  vrij is, anders naar de eerste vrije plek op zijn lijn). Voor een gewone wedstrijd verandert er
  niets: de plek wás leeg toen de zet gebeurde.
- Nagegaan met **100 volledig nagespeelde wedstrijden**, elk vier keer beproefd: als nieuwe
  wedstrijd, als bestaande wedstrijd zonder het nieuwe veld, na een rechtzetting van de
  startopstelling (willekeurige herschikking), en na een rechtzetting op een oude wedstrijd. Nul
  dubbele plekken, tekst en diagram overal gelijk, en elke rechtzetting hield stand na een tweede
  herberekening.

## v0.53.1
Punt 6 van de veldtest van 22 augustus 2026, plus de reparatie van twee spelers op één plek in de
velddiagrammen.

### Twee shirts op één plek — opgelost
- **De oorzaak.** Sinds v0.49.0 bestaan er wissels waarbij iemand **erbij** komt zonder dat er iemand
  af gaat. De reconstructie die de velddiagrammen tekent, gaf zo'n speler zijn plaats via de speler
  die eraf ging — en die is er niet. Hij bleef dus zonder plaats in de boekhouding, en een latere
  positiewissel verplaatste dan enkel de ándere speler: twee shirts op dezelfde plek, met een lege
  plaats ernaast.
- **Ook opgelost:** een positiewissel werd nog uitgevoerd met een speler die op dat moment al
  gewisseld was. De reconstructie houdt nu bij wie er op elk moment staat en ruilt alleen tussen twee
  spelers die er beide zijn.
- **De tekstregel en het velddiagram komen nu uit dezelfde berekening.** Ze deden dat niet: de regel
  *Startopstelling* rekende achterwaarts terug, het diagram bouwde voorwaarts op. Twee wegen naar
  hetzelfde antwoord lopen altijd uiteen — de tekst zette een speler op CAM terwijl het diagram hem
  op LM tekende. Nu is het één en dezelfde bron, dus kunnen ze niet meer verschillen.
- **Een wissel omhangen kan geen tegenspraak meer maken.** Schuif je een wissel naar de start van een
  blok terwijl er tússen het oude en het nieuwe tijdstip nog iets met dezelfde spelers gebeurt, dan
  zou er van plaats geruild worden met iemand die al gewisseld is — en dat trok de opstelling van
  élk blok scheef, ook de startopstelling. De app zegt nu wat er in de weg staat en laat het niet
  doorgaan. Een gewone correctie op minuut 1 blijft gewoon werken.
- **Een overgeslagen wissel laat ook geen spoor meer na.** Slaat de voorwaartse herberekening een
  positiewissel over omdat een van de twee spelers al gewisseld was, dan worden ook de momentopnames
  van dat event gewist. Anders draaide het terugspoelen naar de startopstelling die zet tóch terug,
  en kwam de fout langs de achterdeur weer binnen — daardoor had het rechtzetten van een
  startopstelling gewoon geen effect. Nagegaan als eigenschap: na een herberekening geeft het
  terugspoelen exact het vertrekpunt terug (60 nagespeelde wedstrijden, geen enkele afwijking).
- Nagegaan met **100 volledig nagespeelde wedstrijden**, telkens met wissels, positiewissels,
  verhuizingen naar een lege plek, spelers die erbij komen en die vertrekken, gevolgd door het
  omhangen van een wissel en een volledige herbouw: geen enkele dubbele plek meer, en de tekst en het
  diagram gaven overal hetzelfde.

### Punt 6 — de duur van een blok

- **De duur van een gespeeld blok is achteraf aan te passen.** Stopte je te vroeg (13' in plaats van
  15') of liep de wedstrijd langer door dan je afsloot, dan zet je dat nu recht: op het verslag staat
  bij **Per blok** een potloodje naast de duur. Er bestond al een correctieveld op het *moment* van
  afsluiten, maar daarna niet meer.
- **Je ziet eerst wat het doet, per speler.** Het nakijkscherm zegt "Kwart 2 gaat van 15 naar 17
  minuten" en zet daaronder iedereen van wie de speeltijd verandert, met het oude en het nieuwe
  getal. Dat voorbeeld wordt berekend op een kopie, met exact dezelfde code die daarna ook echt
  schrijft — zodat wat je te zien krijgt niet kan afwijken van wat er gebeurt.
- **De gebeurtenissen in de latere blokken schuiven mee.** Elke gebeurtenis draagt de verstreken
  speeltijd sinds de aftrap, en die begint voor een later blok dus later zodra je een eerder blok
  verlengt. Zonder dat meeschuiven zou een doelpunt uit blok 3 op een verkeerde minuut belanden. De
  keeperminuten schuiven om dezelfde reden mee.
- **Bij inkorten wordt gewaarschuwd wat er niet meer past.** Kort je een blok in tot vóór een
  gebeurtenis die erin stond, dan schuift die naar de slotminuut — en is haar oorspronkelijke minuut
  weg. Het nakijkscherm zegt hoeveel gebeurtenissen dat zijn vóór je bevestigt. Verlengen kan niets
  verliezen.
- Zet je de duur terug op de oude waarde, dan staat alles weer precies zoals het was (nagegaan tot
  op de minuut per speler) — behalve gebeurtenissen die door een eerdere inkorting al geschoven zijn.

## v0.52.0
Vier meldingen over de speler die de wedstrijd verlaat, alle vier uit het gebruik van v0.51.0.

- **Wie vertrokken is, staat niet meer op de bank.** Onder het velddiagram van elk volgend blok
  stond hij er nog bij, alsof hij nog kon invallen. De oorzaak: hij is niet *niet aanwezig* — hij was
  er wél en speelde mee, hij is enkel weg — en de banklijst keek alleen naar "niet aanwezig". Nu
  wordt per blok gekeken wie op dat moment al vertrokken was. Op het scherm en in de PDF.
- **Het teken bij een vertrek is geen blessure-icoon meer.** Een vertrek werd onder water als
  blessure bijgehouden en kreeg daardoor ook dat icoontje. Nu een kruisje, hetzelfde teken als op de
  knop waarmee je het registreert, en de regel leest *"Verliet de wedstrijd"*. Een echte blessure
  houdt haar eigen icoon.
- **Een merkje bij zijn speeltijd.** Achter zijn naam staat nu **vertrokken** (met de reden erbij als
  je die invulde) — het spiegelbeeld van het bestaande *bijgekomen*. Zonder dat merkje leest zijn
  lagere speeltijd als een keuze van de trainer.
- **Geen rood alarm meer bij wie vertrok of later bijkwam.** Het aantal minuten en het percentage
  blijven staan: hij speelde écht minder, dat is gewoon waar. Maar de rode markering betekent "deze
  speler kreeg te weinig speeltijd", en dat verwijt klopt niet voor iemand die halverwege naar huis
  ging. Een speler die zonder reden weinig speelde, blijft wel rood.

## v0.51.0
- **"Dit hoorde bij de opstelling van dit blok."** Een wissel of positiewissel die je vlak na de
  aftrap van een blok doet, is bijna altijd geen wissel maar een **correctie**: de trainer had de
  opstelling nog gewijzigd en dat kwam pas op het veld aan het licht. Tot nu bleef die als een echte
  wissel in het verloop staan ("1' Simon voor Sebastian"), en hij vertekende ieders speelminuten met
  die minuut. Open zo'n event met het potloodje en er staat nu een knop om hem om te hangen naar de
  **startopstelling van dat blok**. De losse regel verdwijnt, de speler staat in de startopstelling,
  en de speelminuten kloppen.
  - De bevestiging zegt eerst **hoeveel minuten er verschuiven en bij wie**, want dit raakt de
    statistieken van twee spelers.
  - **Omkeerbaar.** Zet je het per ongeluk om, tik dan bovenaan het verloop de filter **Wissels**
    aan — dan zijn de pauzewijzigingen weer los te zien, en staat er in hetzelfde venster de
    omgekeerde knop.
- **"Speler verlaat de wedstrijd" is nu te vinden.** Iemand die naar huis gaat of naar het tweede
  veld vertrekt, is geen blessure — maar die keuze was alleen te bereiken via *Meer… → Blessure*, en
  daar stond ze niet eens in de lijst met types. Nu staat er een eigen knop, zowel bij **Event
  toevoegen** (ook op het verslag van een afgesloten wedstrijd, dus achteraf) als onder *Meer…*, met
  een **vrij in te vullen reden** erbij ("naar huis", "speelt op het tweede veld"). Die reden komt in
  het verloop en in de PDF te staan. Zijn speelminuten stoppen op dat moment; wat hij al speelde
  blijft staan.
- **Een gebeurtenis kan nu ook in de pauze vallen.** Bij *Event toevoegen* staat tussen de blokken
  telkens een knop **"Pauze na blok X"**. Nodig voor het geval dat er niet in paste: een speler die
  in de rust weggaat stond aan het einde van het vorige blok misschien al niet meer op het veld
  (hij was gewisseld), en aan het begin van het volgende ook niet. In de pauze loopt de klok niet,
  dus dit wordt vastgelegd op het moment tussen de twee blokken — wie dan vertrekt, houdt precies de
  minuten die hij daarvóór speelde.
- **Bij een blessure of vertrek kan je nu élke speler kiezen, niet enkel wie op het veld stond.**
  Wie vertrekt zit vaak al op de bank, want hij was eerder gewisseld — die was dus onmogelijk aan te
  duiden. Spelers die op dat moment op het veld stonden komen vooraan; wie op de bank zat, is
  gemerkt met *bank*.
- Een vertrek zonder het veld te verlaten was een onmogelijke toestand die de app toch toeliet (met
  speelminuten die dan doorliepen). Bij *vertrokken* staat dat vinkje er niet meer en ligt het vast.
- **De startopstelling leest beter in de PDF.** Er stond *Vincent F. — GK (1) · Briek D. — …*, en met
  die streepjes en middelpunten werd het één lange brij. Nu: *Vincent F. (GK, 1), Briek D. (CV, 3),
  Milan P. (LCV), …* — plaats en positienummer samen tussen één stel haakjes, spelers gescheiden door
  komma's.
- De **roosterplek van een speler wordt weer meegeschreven** bij het bewaren van de startopstelling.
  Voordien bleef daar de code van zijn vorige plaats staan. De app tekende altijd correct (ze leest
  de coördinaten), maar wie een probleem uitzoekt, las een plekcode die nergens meer op klopte.

## v0.50.0
Punt 3 en punt 5 van de veldtest van 22 augustus 2026, beide over het verslag.

- **Eén "Startopstelling" per blok in plaats van tientallen losse wissels.** Bij een jeugdploeg staat
  er in de rust bijna een nieuwe ploeg op het veld, en al die wissels en positiewissels kwamen als
  aparte regels op het verslag — de doelpunten en kaarten verdronken daarin. Nu staat er per blok één
  regel met wie er staat en waar: *Bram V. `GK` · Noah D. `CV` · Lars M. `LCV` …*, op leesbare
  volgorde (doel eerst, dan achteruit naar voren, links naar rechts). In het voorbeeld waarmee dit
  getest is, ging een blok van negen regels naar drie.
  - Wil je de losse wissels tóch zien, tik dan de filter **Wissels** aan bovenaan het verloop: dan
    verschijnen ze weer, precies zoals voordien.
  - Ook in de wedstrijd-PDF, met dezelfde opstelling — de tekst en het scherm lezen uit één bron.
  - **Er wordt niets weggegooid.** Alle wissels blijven onder water bewaard: de speelminuten, de
    keeperminuten, de veldweergave en het terugspoelen naar een eerdere opstelling gebruiken ze
    allemaal. Dit is enkel een kwestie van wat je te zien krijgt.
- **De tussenstand per blok zegt nu ook wat er in dat blok zelf gebeurde.** Er stond enkel de totale
  stand, en die las als de score van dat blok: bij *Kwart 2 — 1–3* leek het alsof er in kwart 2
  één keer voor en drie keer tegen gescoord werd. Nu staat er **dit kwart: 0–3** onder. Enkel bij
  een blok waarin ook echt gescoord werd, anders zou er overal een nutteloze 0–0 staan. Op het
  scherm en in beide plaatsen in de PDF (de tussenstandtabel en de tijdlijn).

## v0.49.0
Punt 2 van de veldtest van 22 augustus 2026: de opstelling wijzigen tussen twee blokken. Bij een
jeugdploeg verandert daar veel, en dat liep mis — spelers verdwenen achter elkaar op het veld, en wat
je aantikte was niet wat er gebeurde.

- **Het veld in de pauze ís de opstelling van het volgende blok.** Voordien hield de app een lijst
  losse wijzigingen bij, die elk berekend waren tegen de stand van dát moment maar pas bij de start
  achter elkaar werden uitgevoerd. Zet je er zes achter elkaar klaar, dan kon een latere wijziging
  een plaats opeisen die een eerdere al weggaf: **twee shirts op exact dezelfde plek**, waarvan je er
  één ziet. Dat is de speler die "gewoon verdween" — hij lag eronder. Nu is er één opstelling waarin
  elke plaats precies één bewoner heeft, en zijn de wissels daar de uitkomst van.
- **Wat je ziet, is wat er gebeurt.** De voorstelling op het scherm werd door andere code berekend
  dan de werkelijkheid bij de start, met net andere regels. Die twee zijn samengebracht. Nagegaan met
  60 willekeurige reeksen van in totaal bijna 400 tikken: geen enkel verschil meer, en nooit twee
  spelers op één plek.
- **Drie startpunten bovenaan het pauzescherm.** *Uit je plan* · *Zoals nu* · **Leeg veld**. Die
  laatste is nieuw: het veld gaat leeg en je zet iedereen opnieuw op zijn plaats, zoals bij de
  aftrap. Bij veel wijzigingen is dat sneller dan tien spelers één voor één verschuiven. Na elk
  startpunt kan je nog gewoon bijtikken.
- **Een speler van het veld halen zonder vervanger.** Tik hem aan en gebruik de knop eronder. Dat kon
  voordien niet: een wissel was altijd één van twee spelers, en daarom kon je ook niet aanduiden dat
  iemand na de rust naar huis ging. Zijn speelminuten stoppen op dat moment.
- **Iemand erbij zetten die er nog niet was** kan nu ook vanaf de bank op een vrije plaats — nodig om
  vanaf een leeg veld te kunnen beginnen.
- **Een verkeerd aantal spelers mag, maar valt op.** Staat er "7 spelers op een veld voor 8", dan
  zegt de app dat en laat ze je begaan: met een man minder spelen komt echt voor. Voordien werd de
  overtallige speler er stil bijgehouden of viel de bijkomende stil weg.
- Onder water: een wissel kan nu eenzijdig zijn (iemand gaat eraf zonder vervanger, of komt erbij
  zonder dat er iemand af gaat). Bestaande wedstrijden merken hier niets van, en de speelminuten,
  keeperminuten, het verslag en de PDF's lopen door dezelfde berekening als altijd.

## v0.48.0
Naar aanleiding van de veldtest van 22 augustus 2026, waarbij een wedstrijd op een scherm zonder
één bruikbare knop terechtkwam en daardoor een nacht lang bleef doorlopen.

- **Het aantal blokken wordt weer volledig bewaard.** Bij *Meerdere wedstrijden aanpassen* zette
  "Aantal blokken" maar de helft van wat erbij hoort: de app houdt dat in twee gegevens bij (de soort
  — kwarten, helften, delen — en hoeveel er zijn), en enkel de eerste werd geschreven. Een wedstrijd
  bleef dan op haar oude aantal staan. Na het laatste "gekende" blok viel daardoor élke knop weg:
  geen volgend blok, geen einde, geen gebeurtenissen. Ze worden nu samen gezet, het ongedaan-maken
  zet ze samen terug, en de keuzelijst kent ook **1 deel** — dat kon je er voordien niet eens
  instellen.
- **Een wedstrijd kan niet meer vastzitten.** Staat er om welke reden ook geen volgende stap, dan
  zegt de app dat nu met zoveel woorden en biedt ze drie uitwegen: **nog een blok spelen**,
  **afsluiten**, of **opnieuw beginnen**.
- **Opnieuw beginnen.** "Oei, dit was niet de bedoeling": de wedstrijd gaat terug naar *gepland* en
  kan opnieuw gestart worden, met de opstelling van de aftrap terug op het veld — ook de wissels en
  positiewissels van tijdens de wedstrijd worden teruggespoeld. De bevestiging noemt eerst de
  wedstrijd bij **ploeg, tegenstander, datum, uur en terrein**, zodat je dit niet op de verkeerde
  wedstrijd doet, en ze zegt precies wat verdwijnt. Selectie, plan en notities blijven staan, en er
  staat een dag lang een knop klaar om alles terug te zetten zoals het was.
- **"Er loopt nog een wedstrijd" wordt niet meer weggefilterd.** Die melding volgde de ploegfilter
  van je beginscherm. Stond die op een andere ploeg, dan was een doorlopende klok nergens te zien —
  precies wat er die ochtend gebeurde. De melding geldt nu voor de hele club en noemt de ploeg.
- **Twee verschillende problemen, twee verschillende meldingen.** "De klok loopt door" werd ook
  gezegd over een wedstrijd waarvan het laatste blok netjes afgesloten was. Dat is nu gesplitst: een
  klok die écht doortikt (dringend, want het vertekent de speelminuten) tegenover een wedstrijd die
  enkel nooit afgesloten is (de minuten kloppen, het verslag is niet af).

## v0.47.0
- **De handleiding is bij.** Er staan twee nieuwe stukken in en een nieuwe pagina:
  - Nieuwe pagina **"Meerdere wedstrijden aanpassen"**, met wat je wel en niet in bulk kan wijzigen, het
    nakijkscherm en de ongedaan-maken.
  - Bij **"Ploeg & spelers beheren"** staat nu het aantal blokken en de duur per blok, inclusief
    "Vrij…" voor een speelduur die niet in de lijst staat. De tegel heet daar ook "Ploeg" in plaats van
    "Spelers".
  - Bij **"Als ploegbeheerder"**: **Teruggevonden**, en het blok **"Niet afgesloten"** op het startscherm.
  - Bij **"Als clubbeheerder"**: **Spelers doorschuiven** (met de waarschuwing dat met de hand
    overtikken het carrière-overzicht breekt, en de tip om bij de oudste ploeg te beginnen) en de
    **Clubexport** met wat er in elk tabblad staat.
- **Nieuwe en bijgewerkte schermafbeeldingen.** De pagina "Kalender importeren" had er nog geen; die is er
  nu. Verder nieuw: het scherm om meerdere wedstrijden aan te passen. Bijgewerkt: het startscherm (de
  tegel heette daar nog "Spelers") en het ploegscherm (daar stonden de twee nieuwe instellingen nog niet
  op).
- **Opgelost onderweg:** bij het aantikken van een wedstrijd in dat bulk-scherm werd alleen het vakje
  groen, zonder vinkje erin. Enkel rijen die al aangevinkt stonden bij het openen kregen er een. Gevonden
  doordat het op de schermafbeelding een leeg groen blokje bleef.

## v0.46.0
- **Tornooien vervuilden de clubexport.** Een tornooidag is vijf wedstrijdjes van tien minuten. Die
  meerekenen in "gemiddelde minuten per wedstrijd" maakt dat cijfer waardeloos — en de statistieken in de
  app laten tornooien al buiten, dus de export was ook inconsistent. Tornooiwedstrijden staan nu in een
  eigen tabblad **Tornooiwedstrijden** en tellen niet mee in Spelers, Wedstrijden of Speeltijd. In het
  **Overzicht** staat per ploeg hoeveel **tornooien** en hoeveel **wedstrijden in tornooien** er waren.
- **Je kiest nu een seizoen bij het exporteren.** Anders groeit het bestand elk jaar aan. Standaard het
  huidige seizoen, met "alle seizoenen" als keuze; het gekozen seizoen staat in het Overzicht en in de
  bestandsnaam. De app haalt de gegevens één keer op in plaats van bij elke knop opnieuw.
- **Het tabblad Spelers telde alle seizoenen samen op één regel.** Dat waren dus verkeerde getallen: een
  speler met drie seizoenen achter zich kreeg één opgeteld totaal, zonder dat je zag waarover het ging.
  Nu staat er één regel per speler **per seizoen**, en elke tabel heeft een kolom **Seizoen**.
- **Een speler die middenin het seizoen van ploeg verandert** — zoals bij de leeftijdsrotatie — staat nu
  in twee tabellen, elk met een eigen vraag. **Spelers** telt zijn seizoen over al zijn ploegen samen:
  *heeft dit kind genoeg gevoetbald?* **Spelers per ploeg** splitst hem per ploeg: *hoe is de speeltijd
  in mijn ploeg verdeeld?* Enkel per ploeg tonen zou hem in beide ploegen te weinig laten spelen.
- Die samenvoeging werkt op het blijvende spelersnummer. Een speler die met de hand in de nieuwe ploeg
  ingetikt is in plaats van via "Spelers doorschuiven", blijft dus twee personen — net zoals zijn
  carrière-overzicht dan leeg blijft.

## v0.45.0
- **"Ongedaan maken" na een bulkwijziging bleef bij élke ploeg staan.** Wissel je van ploeg en open je
  daar de wedstrijdenlijst, dan stond die knop er nog — en een tik erop zette de oude waarden terug bij
  de ploeg die op dat moment open stond. Dat is dezelfde soort verschuiving die eerder een wedstrijd
  uit een lijst deed verdwijnen. De ongedaan-maken hoort nu bij één ploeg: je ziet ze enkel bij de ploeg
  waar je de wijziging deed, en nergens anders.
- **Aantal blokken en duur per blok staan nu bij de ploeg.** Tot nu stond 4 × 15 minuten vast in de app,
  en moest je dat bij elke wedstrijd van elke ploeg opnieuw bijstellen — een U8 speelt geen kwartieren
  van een kwartier. Je kiest het nu bij het aanmaken van een ploeg en je past het aan bij **Ploeg**,
  naast de wedstrijdvorm en de standaardopstelling. Een nieuwe wedstrijd én een ingelezen kalender nemen
  het over, en per wedstrijd kan je nog altijd afwijken.
- Bestaande ploegen hebben die instelling nog niet, en werken dus precies zoals voordien (4 × 15) tot je
  ze instelt. De keuze voor de duur volgt het aantal blokken: bij helften 30 of 45 minuten, bij kwarten
  10, 15 of 20, bij delen 15 of 20 — **en overal "Vrij…"**, waarmee je elk aantal minuten kan intikken.
  Zo kan je ook 3 × 10 als standaard zetten, wat in de vaste lijst niet bestond; per wedstrijd kon dat al.
- **De tegel "Spelers" op het startscherm heet nu "Ploeg".** Erachter zitten immers ook de trainers, de
  ploegverantwoordelijken en de standaardinstellingen. Het getal eronder blijft het aantal spelers, en de
  knop onderaan dat scherm heet nu overal "Ploeg opslaan".

## v0.44.0
- **De clubexport is één echt Excel-bestand geworden, met vier tabbladen.**
  - **Overzicht** — club, exportdatum, en per ploeg het aantal spelers en wedstrijden.
  - **Spelers** — één regel per speler: bij welke ploeg(en) hij speelde, hoeveel keer hij geselecteerd
    was, hoeveel wedstrijden hij effectief speelde, zijn totale minuten, zijn gemiddelde per gespeelde
    wedstrijd én per selectie, doelpunten, assists, kaarten en keeperbeurten. Dit is het tabblad waar
    een jeugdcoördinator naar kijkt zonder eerst zelf te moeten rekenen.
  - **Wedstrijden** — per ploeg alle wedstrijden, ook de geplande.
  - **Speeltijd** — de ruwe tabel: één regel per speler per wedstrijd.
- **Een speler die is doorgeschoven, staat op één regel.** Speelde hij dit seizoen bij U11 en volgend
  seizoen bij U12, dan zie je zijn totalen samen, met beide ploegen en beide rugnummers erbij. Wie
  afwezig was, telt niet mee als selectie — anders lijkt hij minder te spelen dan hij deed.
- De twee CSV-bestanden blijven bestaan voor wie de gegevens in een ander programma wil inlezen.
- Onder de motorkap: **geen extra bibliotheek.** Een Excel-bestand is een zipbestand met XML erin, en de
  app bouwt die zip nu zelf op — onverpakt, want dat mag en dan is er geen compressie nodig. Getest door
  het eigen bestand weer door de Excel-lezer van de kalenderimport te halen: vier tabbladen, alle cellen
  correct, getallen als getal, en namen met aanhalingstekens of een ampersand blijven heel.

## v0.43.0
- **Clubexport: alle ploegen in één bestand, in Excel.** Bij Clubbeheer staat een knop *Clubexport*, voor
  de clubbeheerder en de eigenaar. Twee bestanden om uit te kiezen.
- **Speeltijd per speler.** Eén regel per speler per gespeelde wedstrijd: ploeg, seizoen, datum,
  tegenstander, minuten, basis of bank, of hij beschikbaar was, doelpunten, assists, kaarten en
  keeperbeurten. Dat is de tabel waaruit een jeugdcoördinator met een draaitabel alles haalt wat hij wil —
  wie te weinig speelt, hoe de speeltijd over een ploeg verdeeld is, hoe iemand evolueert. Wie niet
  beschikbaar was, staat er ook in: zonder die regels lijkt iemand die vaak niet kon even weinig te
  spelen als iemand die wel kwam maar niet opgesteld werd.
- **Wedstrijdenlijst.** Eén regel per wedstrijd, ook de geplande: datum, uur, tegenstander, thuis of uit,
  terrein, format en de uitslag.
- **Uit de databank, niet van je toestel.** Ook ploegen die je op dit toestel nooit opende zitten erin —
  anders zou je uitvoer afhangen van waar je toevallig geweest bent.
- **Spelernotities en kwetsuurdetails zitten er bewust niet in.** In de app zijn die enkel voor
  beheerders; in een bestand dat naar een bestuur gemaild wordt, zijn ze dat niet meer.
- Geplande wedstrijden staan niet in het speeltijdbestand: nul minuten zou elk gemiddelde vertekenen. Ze
  staan wel in de wedstrijdenlijst.

## v0.42.0
- **Een hele lichting doorschuiven in één keer.** "Speler overzetten" heet nu **Spelers doorschuiven** en
  werkt met vinkjes in plaats van met één speler per keer. Je kiest van-ploeg en naar-ploeg, vinkt aan wie
  meegaat — met **Allemaal** als snelkoppeling — en zet ze samen over. Bij een seizoensovergang was dat
  vijftien keer dezelfde vier stappen; nu is het één handeling per ploeg.
- **Vinkjes en geen "alles automatisch"**, omdat er altijd iemand achterblijft: wie stopt met voetballen,
  of wie een jaar in dezelfde categorie blijft.
- **Iedereen houdt zijn verleden.** Een doorgeschoven speler behoudt zijn blijvende spelers-id, dus op
  zijn pagina blijft "Carrière — eerder bij" zijn wedstrijden bij de vorige ploeg tonen. Had hij dat id
  nog niet, dan wordt het ook in zijn oude wedstrijden bijgeschreven — in één doorloop, niet per speler.
- **Nakijken vóór het opslaan:** je krijgt de lijst te zien van wie meegaat, en hoeveel spelers bij de
  bronploeg achterblijven.
- **En het kan in één klik terug.** Na een doorschuifbeurt staat er *"Ongedaan maken"*, dat beide
  spelerslijsten exact terugzet. Eén stap, tot een dag erna.
- Praktische tip die de app niet voor je kan bedenken: **begin bij de oudste ploeg.** Schuif U12 naar U13,
  dan U11 naar U12, dan U10 naar U11. Omgekeerd staan er even twee lichtingen in één lijst.
- Wie achterblijft en gestopt is, haal je uit de spelerslijst via **Spelers** — daar kan je dat sinds
  v0.41.0 ook ongedaan maken.

## v0.41.0
- **Nieuw scherm "Teruggevonden": wat je per ongeluk wiste, staat er nog.** Bij **Beheer** vind je nu de
  verwijderde wedstrijden en tornooien terug, met wanneer ze gewist zijn en door wie, en je zet ze in één
  klik terug — volledig, met gebeurtenissen, opstelling en notities. Die back-ups bestonden al, maar er
  was geen enkel scherm om ze te zien: in de praktijk waren ze onbereikbaar.
- Voor elke beheerder, niet enkel voor de eigenaar: wie zijn eigen wedstrijd wist, moet ze zelf kunnen
  terughalen zonder iemand te moeten bellen.
- **Een verwijderde ploeg** kan de eigenaar er ook volledig terugzetten: spelers, wedstrijden, leden en
  notities. De oude uitnodigingslink werkt daarna niet meer — maak een nieuwe aan.
- **Een tornooi zonder wedstrijden verdwijnt niet meer zonder vangnet.** Dat was het enige dat nergens
  bewaard werd; de bevestiging zei zelfs dat het niet ongedaan te maken was. Nu wordt het bewaard en
  vind je het terug bij Teruggevonden.
- **En een speler per ongeluk uit je spelerslijst tikken, kan je nu ongedaan maken.** Dat kruisje staat
  klein tussen twee tekstvelden, en op een telefoon gaat dat mis. Verwijderde spelers komen op een
  stapeltje: één tik zet de laatste terug op zijn oude plaats, en dat kan meerdere keren. Er staat ook
  bij dat er nog niets opgeslagen is — het scherm verlaten zonder opslaan liet je al terugkeren, maar
  dat wist je niet.

## v0.40.0
- **Een back-up neemt nu de spelers van al je ploegen mee.** Tot nu zaten er wél de wedstrijden van
  álle ploegen in, maar enkel de spelers van de ploeg die op dat moment open stond. Het tandwieltje
  staat op elk scherm, dus je wist zelden welke ploeg dat was: je nam een back-up zonder te weten wiens
  spelers je meenam. Nu zit elke ploeg met haar eigen spelers in het bestand. Staat een ploeg nog niet
  op je toestel, dan haalt de app haar erbij. Na het downloaden zegt de app wat er in het bestand zit.
- **Terugzetten gaat per ploeg.** In plaats van "samenvoegen" of "alles vervangen" krijg je een lijst
  van de ploegen in het bestand, met per ploeg hoeveel wedstrijden, spelers en tornooien erin zitten.
  Je vinkt aan wat terug moet en kiest per ploeg tussen **toevoegen wat ontbreekt** (de veilige weg, en
  de standaard) of **volledig terugzetten**. Wat je niet aanvinkt, blijft exact zoals het is.
- **"Alles vervangen" bestaat niet meer, en dat was de bedoeling.** Die knop wiste de wedstrijden van
  álle ploegen op je toestel en overschreef bovendien de spelerslijst van de ploeg die open stond — dus
  een back-up van U11 terugzetten terwijl U13 open stond, overschreef de spelers van U13. Dat kan nu
  niet meer: een spelerskern gaat altijd terug naar haar eigen ploeg.
- **Een ploeg uit het bestand die niet bij jouw ploegen zit**, kan je niet terugzetten — haar spelers
  horen bij een ploeg die je niet beheert. In plaats daarvan kan je haar wedstrijden **toewijzen aan een
  ploeg die je wél beheert**, of overslaan. Zonder die keuze zouden ze op je toestel staan zonder ooit
  ergens te verschijnen.
- Bij een ploeg waar je enkel kijker bent, worden de wedstrijden teruggezet maar de spelers niet — die
  schrijfactie zou de databank toch weigeren, en dan mislukt het stil.
- Een back-up zet je clubnaam, clublogo en je donkere modus niet meer terug: het clublogo staat
  intussen bij de club zelf, en je weergave-instellingen overschrijven bij een herstel is een
  verrassing die niemand vraagt.

## v0.39.0
- **Meerdere wedstrijden in één keer aanpassen.** Bij "Wedstrijden" staat een knop *Meerdere aanpassen*.
  Je tikt de wedstrijden aan die je samen wil wijzigen, kiest één ding, en past het toe. Bedoeld voor wat
  na een kalenderimport altijd terugkomt: dertig wedstrijden staan op ploeg-label "B" en dat moet "Zwart"
  worden.
- **Zoek eerst, vink dan aan.** De zoekbalk blijft werken in dat scherm, en "Alles in de lijst" volgt je
  zoekterm — dus wat je weggefilterd hebt, wordt ook niet aangevinkt.
- **Wat je kan aanpassen:** ploeg-label, soort wedstrijd, terrein, truikleur, trainer en
  ploegverantwoordelijke. En op **geplande** wedstrijden ook wedstrijdvorm, aantal blokken en blokduur —
  die bepalen mee de speelminuten, dus op een gespeelde wedstrijd blijven ze onaangeroerd. Zitten er zulke
  wedstrijden in je selectie, dan zegt de app vooraf hoeveel er dus niet meewijzigen.
- **Wat je bewust niet kan aanpassen:** de ploeg, de tegenstander, de datum, het uur, thuis of uit, en
  alles rond selectie, opstelling, plan en gebeurtenissen. Dat is geen vergetelheid: één misklik op de
  ploeg deed vandaag een wedstrijd uit de lijst verdwijnen.
- **Nakijken vóór het opslaan.** Je krijgt te zien bij hoeveel wedstrijden wat verandert, met de lijst
  erbij en per wedstrijd de waarde die er nu staat. Wat al goed stond, wordt overgeslagen.
- **En daarna kan het in één klik terug.** Na een wijziging staat er bovenaan de wedstrijdenlijst
  *"Ongedaan maken"*, dat de oude waarden terugzet. Eén stap terug, tot een dag na de wijziging.

## v0.38.1
- **Nieuw blok "Niet afgesloten" op het ploegscherm.** Wedstrijden waarvan de dag voorbij is en die
  nooit afgesloten werden — nooit gestart, of gestart maar nooit beëindigd. Die stonden tot v0.38.0 bij
  "Eerstvolgende", waar ze niet hoorden, maar ze mogen ook niet gewoon verdwijnen: er hangt een verslag
  aan dat nog afgewerkt moet worden. De recentste staat bovenaan, maximaal twee. Enkel voor wie de
  ploeg beheert — een kijker kan er niets aan doen. Een afgelaste wedstrijd staat er niet bij, en een
  wedstrijd die al bovenaan in de gele melding staat ook niet: dezelfde wedstrijd twee keer op één
  scherm leest als twee problemen.
- **"Laatst gespeeld" toont er nu twee in plaats van één**, en — belangrijker — de **juiste** twee. Dat
  blok was gesorteerd op wanneer een wedstrijd was *aangemaakt*, niet op wanneer ze gespeeld was. Sinds
  de kalenderimport bestaan er wedstrijden die vandaag zijn ingelezen maar over maanden gespeeld worden,
  en dan stond onder "laatst gespeeld" de laatst ingelezen wedstrijd.

## v0.38.0
- **Een wedstrijd van vorige week staat niet meer bij "Eerstvolgende wedstrijden".** Een geplande
  wedstrijd die nooit gestart of afgesloten werd, bleef daar staan alsof ze nog moest komen — en duwde
  zo de échte volgende wedstrijd van het startscherm. Nu tonen we enkel wat vandaag of later is. Een
  wedstrijd die loopt blijft altijd staan, ook als ze gisteren begon: die moet je kunnen openen. In de
  volledige wedstrijdenlijst staat alles nog gewoon.
- **Het rugnummer past nu in zijn vakje bij het samenstellen van de selectie.** Bij een nummer van twee
  cijfers was het laatste cijfer niet meer te zien. De oorzaak waren de pijltjes omhoog/omlaag die een
  getalveld standaard meebrengt: die aten de breedte op, precies terwijl je typte. Die pijltjes zijn nu
  weg — voor een rugnummer tik je het getal toch. Het vakje is even groot gebleven en de cijfers zijn
  niet kleiner geworden.
- **Een wedstrijd van een andere ploeg is nu gewoon te bewerken, selectie en opstelling inbegrepen.** De
  app had altijd maar de spelers van één ploeg in handen — die van de ploeg die je open hebt — terwijl je
  wedstrijden van al je ploegen op je toestel staan. Bij een wedstrijd van een andere ploeg kende het
  bewerkscherm die spelers dus niet: sinds v0.37.5 kreeg je daar een waarschuwing, en kon je de selectie
  niet aanpassen. Nu haalt de app die spelers zelf op. Meestal staan ze al op je toestel van een eerder
  bezoek — dan gaat het onmiddellijk en werkt het ook zonder internet.
- Lukt het ophalen niet, bijvoorbeeld bij een ploeg die je op dit toestel nog nooit opende én zonder
  verbinding, dan blijft het gedrag van v0.37.5: je kan de gegevens van de wedstrijd bijwerken, de ploeg
  blijft ongewijzigd, en de app zegt waarom de selectie niet kan.
- Die opgehaalde spelerslijst wordt bewust **niet** bij je ploegenlijst gezet: die lijst hoort bij de
  ploeg die je open hebt, en er iets aan toevoegen zou háár spelers kunnen overschrijven. Ze bestaat dus
  enkel zolang het scherm open staat.

## v0.37.5
- **Een wedstrijd bewerken kan haar niet meer naar een andere ploeg verhuizen.** Bovenaan stap 1 staat
  een keuzelijst "Eigen ploeg". Stonden de spelers van die ploeg nog niet op je toestel, dan zette die
  lijst geen vinkje — en een keuzelijst zonder vinkje toont zijn eerste optie. Bij het doorklikken nam
  de app dat over als de ploeg van de wedstrijd. Gevolg: de wedstrijd verhuisde stil naar een andere
  ploeg en verdween daarna uit de lijst van haar eigen ploeg, zonder één melding. Niets ging verloren —
  ze stond onder de verkeerde naam — maar je kon ze niet meer vinden.
- Nu staat de eigen ploeg van de wedstrijd zelf in die lijst, aangevinkt, met de vermelding **"nog niet
  geladen"**. Klik je gewoon door, dan blijft alles staan zoals het was. Er komt ook een waarschuwing
  bij: je kan de gegevens van de wedstrijd bijwerken, maar wil je de selectie of de opstelling
  aanpassen, kies die ploeg dan eerst bij Ploegen.

## v0.37.4
- **"Klik de link in de mail die we je stuurden" — maar die was er nooit.** Accounts van vóór v0.37.0
  hebben nooit een bevestigingsmail gekregen, en die stonden dus naar een mail te zoeken die niet bestaat.
  De melding zegt nu dat je ze hieronder opnieuw kan sturen als je er geen gekregen hebt, en waarom dat
  bij een ouder account zo is. Enkel tekst.

## v0.37.3
- **De herinnering over je e-mailadres dreigt niet langer.** Er stond "zonder bevestiging kan je niet als
  club- of ploegbeheerder aangesteld worden" — maar wie dat leest, ís dat meestal al, en dan klinkt het
  alsof je iets gaat verliezen. Nu staat er dat je behoudt wat je hebt, en waarvoor bevestigen dan wél
  dient. Enkel tekst; er verandert niets aan wat de app doet.

## v0.37.2
- **Bevestigd is nu ook meteen bevestigd.** Klikte je de link aan, dan bleef de herinnering staan tot je
  je afmeldde en opnieuw aanmeldde. Nu volstaat het om terug te keren naar de app: zodra ze weer op de
  voorgrond komt, kijkt ze het na. Er staat ook een knop **"Ik heb de link aangeklikt"** bij, voor wie
  niet wil wachten — die zegt eerlijk of het al doorgekomen is of niet.
- **Belangrijker, want dit zag je niet:** onder water bleef je ook ná het aanklikken onaanstelbaar. De app
  wist dat je bevestigd was, maar het bewijs dat ze aan de databank voorlegde was nog het oude — en dat
  werd stil geweigerd. Alleen opnieuw aanmelden haalde een nieuw bewijs op. Dat vernieuwt de app nu zelf.
- **Iemand promoveren via de ledenlijst kende de bevestiging niet.** En dat is net de weg die je in de
  praktijk gebruikt: een trainer komt binnen via een uitnodigingslink en wordt daarna gepromoveerd. Wie
  zich met het adres van iemand anders registreerde, stond dus met díe naam in je ledenlijst. Nu staat er
  bij zo iemand **"e-mailadres niet bevestigd"**, en waarschuwt de app je nog eens op het moment dat je
  promoveert. Hetzelfde bij het goedkeuren van iemand die zelf ploegbeheer aanvraagt.
- Bewust géén blokkade op die twee wegen: jij gaf de uitnodiging zelf en kent de persoon meestal. Bij het
  aanstellen op e-mailadres — waar dat adres het énige bewijs is — blijft het wél een weigering.
- Vraagt een nieuwe publicatie van de databankregels.

## v0.37.1
- **Na het registreren zegt de app nu écht dat er een mail onderweg is.** In v0.37.0 stond die boodschap
  op het aanmeldformulier, maar een nieuw account heeft nog geen ploeg, dus springt de app onmiddellijk
  naar het ploegkeuzescherm — het formulier met die tekst was dan al weg en niemand zag ze ooit. Nu komt
  er een venster dat blijft staan tot je het wegklikt, met het adres erin en de tip om in de spammap te
  kijken. Lukt het versturen niet, dan zegt het venster dat ook, in plaats van te zwijgen.

## v0.37.0
- **Een nieuw account krijgt een bevestigingsmail.** Wie zich registreert, krijgt een mail met een link.
  Aanmelden werkt meteen, ook vóór die link aangeklikt is — je staat nooit stil aan de zijlijn omdat een
  mail nog in een spammap ligt.
- **Bevestigen telt waar het moet tellen: bij het aanstellen van een beheerder.** Een clubbeheerder of
  ploegbeheerder stel je aan door zijn e-mailadres in te tikken. Registreren met het adres van iemand
  anders kon tot nu, en zo kon je andermans aanstelling opvangen. Nu lukt een aanstelling enkel naar een
  bevestigd adres, en zegt de app ook dát — niet langer "geen account gevonden", maar "dit e-mailadres is
  nog niet bevestigd". Die controle zit ook in de databankregels, niet enkel in het scherm.
- **Nog niet bevestigd? Dat staat in Instellingen → Account**, met een knop om de mail opnieuw te sturen.
  Klik je de link aan en open je de app opnieuw, dan verdwijnt de herinnering vanzelf.
- De handleiding vermeldt de bevestigingsmail bij "Account aanmaken".
- **Bestaande beheerders moeten niets doen.** Wie vandaag ploeg- of clubbeheerder is, blijft dat, en ook
  een uitnodigingslink of code werkt onveranderd. De controle geldt enkel op het moment dat iemand nieuw
  aangesteld wordt door zijn e-mailadres in te tikken.
- **Contactadres is nu `info@matchdelegate.be`** in plaats van een privé-gmailadres — bij "Probleem
  melden", in de privacyverklaring en in het foutmeldingsvenster.

## v0.36.1
- **"Doelpunt" in plaats van "Goal".** In het verslag, de tijdlijn en het deelbericht stond bij een
  eigen doelpunt *"Goal Mats Keppens"* en bij de tegenpartij *"Doelpunt KVV Beukenhof"*. Nu staat er
  in beide gevallen **Doelpunt**. De knop tijdens de wedstrijd heet nog altijd *Goal* — dat is een
  korte actietekst op een tegel, geen omschrijving van wat er gebeurd is.

## v0.36.0
- **De kalender van je reeks komt er nu in één keer in.** Bij "Wedstrijden" staat een tweede knop,
  *Kalender importeren*. Je geeft het agendabestand (`.ics`) dat Foot24 bij je reeks aanbiedt, of een
  tabel (`.xlsx`/`.csv`), en je krijgt de hele lijst te zien met vinkjes: datum, uur, tegenstander,
  thuis of uit en het adres van het terrein. Wat je aanvinkt, komt als geplande wedstrijd binnen.
  Format, aantal blokken, blokduur en soort staan in geen enkele kalender, dus die kies je één keer
  bovenaan voor alles wat je nu inleest.
- **Wat er al staat, wordt niet stil overschreven.** Een wedstrijd die de app al kent, draagt
  "Staat er al" en is niet aangevinkt. Vink je ze toch aan, dan worden enkel tegenstander, datum,
  uur, thuis/uit en plaats bijgewerkt — selectie, opstelling, plan, gebeurtenissen en notities
  blijven staan. Dat maakt een verschoven kalender een kwestie van opnieuw inlezen.
- **Korte en officiële clubnamen worden aan elkaar geknoopt.** Foot24 schrijft "SPORTKRING
  ROESELARE" waar jij "SK Roeselare" intikte; de app ziet dat het om dezelfde wedstrijd gaat en zegt
  onder welke naam ze al bestaat. Staat er die dag een wedstrijd die er niet bij past, dan is het een
  waarschuwing en geen dubbel — de regel blijft aangevinkt, jij beslist.
- **Een A- en een B-ploeg blijven van elkaar gescheiden.** Speelt jouw ploeg in twee delen, dan staan
  er op dezelfde dag twee wedstrijden, en het ploeg-label bepaalt welke van de twee bij de kalender
  hoort die je inleest. Dat label stelt de app zelf voor uit de reeksnaam in het bestand ("U11 A" →
  label A); voor de kalender van de andere ploeg wijzig je dat ene veld. Staat de wedstrijd van die
  dag onder het ándere label, dan zegt de waarschuwing dat er ook al "Olsa Brakel (B)" staat — zo zie
  je meteen of er iets verkeerd gelabeld is in plaats van een dubbel te krijgen.
- Reclame die zo'n agenda meesleept, valt weg: van de 33 items in een echte Foot24-kalender zijn er
  16 wedstrijden, de rest zijn aankondigingen. Alleen wat "eigen ploeg – tegenstander" is, komt in de
  lijst.
- Onder de motorkap: geen extra bibliotheek in de app. Een `.xlsx` is een zipbestand, en dat pakt de
  browser zelf uit — inclusief het uitlezen van de opmaakcodes, zodat een Excel-datum geen kaal
  getal wordt. Nieuw bestand `js/import-cal.js` (achtste script).
- De schermafbeeldingen in de handleiding tonen dit scherm nog niet; de tekst wel.

## v0.35.1
- **De handleiding kent de nieuwe mogelijkheden.** Bij "Live wedstrijd bijhouden" staat nu hoe je een
  speler bijzet en wat "Vertrokken" doet, plus een stuk over twee wedstrijden van dezelfde ploeg op
  hetzelfde uur — dat het gewoon kan, ook met hetzelfde account op twee toestellen, en wanneer de app
  wél waarschuwt. Bij "Selectie & opstelling" staat er eindelijk bij dat een formatie een voorstel is:
  de bijhorende plekken worden groter getekend, maar je mag iedereen overal zetten, en een andere
  formatie verhuist niemand. En bij het wedstrijdverslag dat "bijgekomen" of "speelt elders" achter
  een naam kan staan.
- De screenshots in de handleiding tonen de knop "Speler bijzetten" nog niet.

## v0.35.0
- **Je kan nu een speler bijzetten terwijl de wedstrijd loopt.** Tot nu lag de selectie vast vanaf het
  startsignaal: een laatkomer, of iemand die vanaf een tweede veld komt bijspringen, was niet te
  registreren. In het livescherm, onder de bank, staat daarvoor de knop "Speler bijzetten". Je kiest
  hem uit het rooster (of als losse speler), hij komt op de bank, en je brengt hem in met een gewone
  wissel. Zijn speeltijd start pas wanneer hij effectief het veld op gaat; aan de minuten van de
  anderen verandert er niets. Bij een tornooiwedstrijd komt hij ook in de selectie van die dag.
- **Bij zijn naam staat "bijgekomen"** — in de app, in het verslag en in de PDF. Zonder die vermelding
  leest zijn lagere speeltijd als een keuze van de trainer.
- **"Vertrokken" naast "Blessure" en "Niet aanwezig".** Voor wie al speelde: zijn teller stopt, zijn
  gespeelde minuten blijven staan en je kan meteen iemand inbrengen — maar het heet geen blessure
  meer. Voor wie nog niet speelde: hij komt onder "Niet aanwezig" te staan met de reden "speelt
  elders", en die wedstrijd telt niet als gemist in zijn aanwezigheidscijfer.
- **De 8v8-formaties "Dubbele ruit" en "3-3-1" lichtten exact dezelfde shirts op**, zodat ze op het
  veld niet uit elkaar te houden waren. De 3-3-1 heeft nu wat hij hoort te hebben: een vlakke rij van
  drie op het middenveld en een echte spits, waar de ruit een diepe middenvelder en een punt houdt.
  Bij de 2-3-2 staan de twee spitsen nu centraal vooraan in plaats van op de vleugels, zoals de
  formatie ze ook tekent. En bij de 5v5-ruit staan de twee middenvelders niet langer pal tegen de
  zijlijn maar wat naar binnen. Alle rugnummers blijven dezelfde, en geen enkele bewaarde opstelling
  verschuift: dit bepaalt alleen welke plekken de app als voorstel aanduidt.
- **Twee wedstrijden van dezelfde ploeg tegelijk starten geeft geen waarschuwing meer.** Bij de
  jongste reeksen is dat de normale gang van zaken: twee groepjes, twee locaties, hetzelfde uur. De
  waarschuwing komt nu alleen nog wanneer er echt iets misloopt — de andere wedstrijd staat vergeten
  open (haar klok tikt door), of er staan spelers in beide selecties, en dan met hun namen erbij.

## v0.34.1
- **De aanval staat op de grote baklijn, en de shirts zijn groter.** De voorste rij (LFA t/m RFA)
  stond een eindje onder het strafschopgebied en staat nu op die lijn. De vijf rijen liggen daardoor
  ook alle even ver van elkaar — eerst was dat 14/14/14/16 procent, en die kleinste afstand begrensde
  hoe groot een shirt kon zijn.
- **Het shirt hangt nu aan de breedte van het veld** in plaats van aan een vast aantal pixels. Op een
  telefoon van 390 punten breed groeit het van 50 naar 57 pixels, op een grotere naar 60. Vaste pixels
  liepen mis op een smal toestel: daar krimpt het veld mee terwijl het shirt bleef staan, en dan liep
  een naamplaatje over het shirt van de rij eronder. Nu schaalt alles samen.
- **De screenshots in de handleiding tonen weer wat de app doet.** Die van de opstelling, de pauze en
  het verslag stonden nog met de oude bollen van voor v0.34.0.
- Een speler zonder bewaarde veldpositie (uit een oude of half ingevulde opstelling) wordt op de
  hoogte van zijn lijn getekend, en die hoogtes volgen nu dezelfde rijen als het rooster.

## v0.34.0
- **Shirts in plaats van bollen op elk velddiagram.** In het shirt staat het **rugnummer** — een shirt
  vraagt daar om, en dat is het enige nummer dat de trainer én de spelers zelf gebruiken; waar iemand
  staat, ís zijn positie. De naam staat eronder, de doelman is oranje. Gebruikt een ploeg geen
  rugnummers, dan blijft het shirt leeg. Ook de PDF tekent nu shirts, zodat het verslag hetzelfde
  toont als het scherm.
- **Het positienummer staat niet meer op het veld.** Het leeft voort in de lijsten, de tijdlijn, het
  pauzescherm en de PDF, als bijvoorbeeld *CAM (9)*.
- **Een lege plek toont zijn positiecode** (bv. `CA`) onder het open shirt; die verdwijnt zodra er
  iemand op staat.
- **Je zet je spelers vrij op het veld.** Er staan **26 plekken** op het veld — 5 kolommen × 5 rijen
  plus de doelman — en je zet elke speler waar je wil. De plekken lagen tot nu vast per formatie: acht
  vakjes in een dubbele ruit, en verder niets. Wil je één speler wat meer naar voren of naar de flank,
  dan kan dat nu gewoon.
- **De formatie is een voorstel geworden, geen dwangbuis.** Kies je *Dubbele ruit*, dan lichten die
  acht plekken sterker op; de rest van het rooster staat er lichter bij en is even goed aan te tikken.
  Daardoor vervalt ook de oude waarschuwing *"de plaatsen veranderen, je stelt iedereen opnieuw op"* —
  een andere formatie (of een andere wedstrijdvorm) verzet niemand meer, en je opstellingen voor de
  volgende delen blijven staan.
- **Elke plek heeft een positienummer, en binnen een opstelling komt elk nummer één keer voor.** De
  nummers volgen de Nederlands-Belgische traditie (1 keeper, 2 rechtsback, 3-4 centraal, 5 linksback,
  6 en 8 middenveld, 10 aanvallende middenvelder, 7 rechts, 9 spits, 11 links) en staan per **formatie**
  vast, niet per wedstrijdvorm: in een 4-3-3 is de linksbuiten de 11, in een 4-4-2 is de 11 een spits.
  Met één nummer per plek liep dat vast — bij 8v8 2-3-2 kwamen 11 en 7 twee keer op het veld.
- **De statistiek *Posities* gaat per plek** in plaats van per linie: *CAM×5 · CM×3 · RM×1* zegt meer
  dan *Middenveld×9*. De linie staat er als samenvatting onder. Voor wedstrijden van vóór deze versie
  wordt de plek afgeleid uit lijn en veldpositie, dus je seizoen blijft leesbaar.
- **Grotere shirts en meer lucht tussen de linies**, zodat aantikken op een telefoon makkelijker gaat.
  Onder het veld staat niet meer dat het gekleurde shirt de doelman is — dat leest je van het veld af.
- **In de planner kan je een speler op een vrije plek zetten**, per deel. Tik hem aan en tik een lege
  plek: hij verhuist en zijn oude plaats blijft leeg. Tot nu kon je daar enkel *ruilen* — twee spelers
  van plaats laten wisselen — en was er na het opslaan geen weg terug naar het scherm met alle plekken.
  De vrije plekken zijn alleen daar te zien: in het wedstrijdscherm, het verslag, de PDF en bij een
  kijker blijft het veld enkel de opstelling tonen.
- **Na een rode kaart blijft het een man minder.** Van de bank iemand op een vrijgekomen plek zetten
  wordt geweigerd; een speler die al op het veld staat mag er wél naartoe verhuizen. Dat laatste is
  precies waarvoor dit bestaat: na een uitsluiting je ploeg herschikken.
- **Ook tijdens de wedstrijd en in de pauze kan je een speler naar een vrije plek zetten.** Tik hem
  aan, tik de lege plek: hij verhuist en zijn oude plaats blijft leeg. In de pauze komt het in de
  wachtrij voor het volgende deel (*"Wout M. naar CAM (9)"*), tijdens het spel gaat het meteen door.
  Tot nu kon een positiewissel enkel een **ruil** zijn — er moest iemand op die plek staan — en na een
  rode kaart was je ploeg dus niet meer te herschikken. In het verloop staat het als één beweging:
  *"Wout Maes → CAM (9)"*.
- **Een positiewissel die je klaarzet, wijst nu naar een plek op het veld.** Je kiest de speler en
  tikt daarna op het veld aan waar hij naartoe gaat — lege plekken inbegrepen. Tot nu koos je uit een
  lijstje spelers die op dat moment op het veld stonden, en werd het positienummer bewaard. Dat gaf
  drie problemen: je kon geen lege plek plannen (net het geval dat je na een rode kaart nodig hebt),
  de meeste van de 26 plekken dragen geen nummer en waren dus onkiesbaar, en een nummer betekent iets
  anders per formatie — wijzigde je die na het plannen, dan wees je plan naar een andere plek. Bij het
  doorvoeren geldt nog altijd: staat er iemand, dan ruilen ze; staat er niemand, dan verhuist hij.
  Wissels die je eerder al klaarzette blijven werken, en zodra je er een bewerkt schrijft de app ze
  naar de nieuwe vorm om.
- **Spelers staan netjes op hun roosterplek.** Een wedstrijd van vóór deze versie draagt nog de
  coördinaten van een formatieslot, en die vallen net tussen de rijen — drie spelers van dezelfde lijn
  stonden dan op drie hoogtes. Ze worden nu op hun plek getekend, op het scherm en in de PDF. De
  bewaarde gegevens blijven ongewijzigd; dit is enkel weergave.
- Bestaande opstellingen worden binnen hun eigen lijn op het rooster teruggevonden, zodat niemand stil
  van linie verandert. De doelmanscode heet **`GK`**.
- Eén markering voor alle drie de velddiagrammen (wizard, pauzescherm/planner/verslag, en "posities
  herplaatsen"). Die waren uit elkaar gegroeid als bol mét en zónder rand.

## v0.33.1
- **Een wedstrijd met een onbekende wedstrijdvorm blokkeert het bewerkscherm niet meer.** Stond er in
  een wedstrijd een vorm die niet (meer) in de app bestaat, dan klapte zowel *Selectie* als
  *Opstelling* dicht zonder enige melding — en net daar, op stap 1, zit de enige plek waar je de vorm
  kan rechtzetten. Nu valt de app terug op de standaardvorm van de ploeg (of 8v8) en zegt een melding
  wélke vorm niet herkend werd, met de vraag ze na te kijken. Bij het opslaan krijgt de wedstrijd de
  geldige vorm mee. Hetzelfde voor *'Spelers bewerken'*, dat op zo'n wedstrijd ook vastliep.
- Dit is preventief: elke wedstrijd die de app zelf aanmaakt heeft een geldige vorm, want die kies je
  uit een lijstje. Het wordt pas echt wanneer een wedstrijdvorm ooit hernoemd of geschrapt wordt —
  wedstrijden die dan al op de toestellen staan houden de oude naam.

## v0.33.0
- **De selectie zegt enkel nog wie meegaat.** De knoppen *Basis · Wissel · NB* worden **Mee · NB**.
  Wie start bepaal je bij de opstelling, en **wie je niet op het veld zet, staat automatisch op de
  bank**. De reden: basis/wissel was al lang geen keuze meer maar een gevolg — een basisspeler die je
  nooit plaatste werd bij het opslaan stil wisselspeler, en sinds v0.31.x overschrijft de planner de
  hele veldbezetting van deel 1. Twee plaatsen bepaalden dus hetzelfde feit. Meteen ook dezelfde
  woordkeuze als de tornooiselectie, die al met *Mee · NB* werkte.
- **De teller bovenaan de selectie** toont nu gewoon **hoeveel spelers je geselecteerd hebt**, met het
  aantal niet-beschikbare ernaast. Er stond eerst *geselecteerd / veldgrootte* (bv. `10/8`), maar die
  noemer doet alleen iets op de grens en leest erboven als een fout — de veldgrootte is hier geen
  bovengrens: je mag een ruime kern meenemen. Het getal is groen zodra je genoeg spelers hebt, oranje
  als het er te weinig zijn, en dan legt de waarschuwing eronder uit hoeveel je er tekort komt.
- **De uitleg bij de selectie zit onder *'Hoe werkt dit?'*.** Dat blok stond volledig open en besloeg
  een halve telefoonhoogte vóór je de eerste speler zag; nu staat er één regel en klap je de rest open
  als je ze nodig hebt — hetzelfde patroon als in de planner.
- **Minder spelers dan het veld groot is: een waarschuwing, geen blokkade.** Heb je 7 spelers voor
  8v8, dan staat er *"dan begin je met 1 speler minder op het veld"* en kan je gewoon door. Voordien
  blokkeerde de selectiestap op het aantal basisspelers.
- **'Auto-plaats' is weg.** Die vulde het veld met de spelers die je als *Basis* had aangeduid; nu de
  selectie dat niet meer zegt, zou hij uit je kern zelf een basiself moeten kiezen. Het veld begint
  leeg en je zet de spelers er zelf op. *'Wissen'* heet nu *'Veld leegmaken'*.
- **Eén lijst onder het veld** in plaats van *'Nog te plaatsen'* + *'Op de bank'* — het waren altijd
  dezelfde spelers. Zolang het veld niet vol is heet ze *'Nog op het veld te zetten'*, daarna *'Op de
  bank'*.
- Het datamodel is onveranderd: `starting` betekent nog exact hetzelfde en wordt nog door dezelfde
  code gezet. Bestaande wedstrijden openen en bewaren zoals voordien.
- **Alle 16 screenshots in de handleiding zijn opnieuw genomen.** De vorige waren van 29 juli en
  toonden nog het oude positiemodel, de knoppen *Basis · Wissel* en de formatie *1-3-3-1*, die niet
  meer bestaat. De ingebedde versie voor de PDF (`handleiding-screenshots.js`) is meegegenereerd.
- **Op het homescherm staat bij een live wedstrijd het deel op een eigen regeltje** onder *LIVE*.
  *"LIVE · KWART 1"* stond ernaast en botste op een telefoon tegen de eerste ploegnaam — op één regel
  is er geen plaats voor een status, twee ploegnamen én de score.

## v0.32.0
- **Een wedstrijd annuleren.** Onderaan een geplande wedstrijd staat nu *'Wedstrijd annuleren'*, voor
  een match die afgelast wordt zonder ooit gestart te zijn. Er is een optioneel redenveld (bv.
  *"onbespeelbaar terrein"*). Voordien was verwijderen de enige uitweg, en dan verdween ze helemaal —
  of ze bleef als geplande wedstrijd staan die nooit kwam.
- **Geannuleerd is een eigen toestand.** Niet gepland, niet gespeeld: in de wedstrijdenlijst staat ze
  in een eigen groep *'Geannuleerde wedstrijden'*, met een grijze rand en de badge *Geannuleerd*. In de
  agenda krijgt ze een hol bolletje (met een eigen regel in de legende), zodat ze niet te verwarren is
  met de volle stip van een gespeelde wedstrijd. Ze verdwijnt uit de uitslagen en uit alle statistieken,
  en telt in een tornooi niet mee in de balans — ze houdt het afsluiten van dat tornooi ook niet meer
  tegen.
- **Bij *'Eerstvolgende wedstrijden'* blijft ze staan tot en met haar eigen dag.** *"Die van zaterdag
  gaat niet door"* is nieuws zolang die zaterdag niet voorbij is; daarna verdwijnt ze daar (maar ze
  blijft in de agenda en in de wedstrijdenlijst staan). Daarin verschilt ze van een geplande wedstrijd,
  die bewust blijft staan zodat je ziet dat je vergat ze te starten.
- **Omkeerbaar.** De selectie, de opstelling en het hele wedstrijdplan blijven bewaard; met
  *'Annulering ongedaan maken'* staat de wedstrijd weer op gepland zoals ze was. Starten kan niet
  zolang ze geannuleerd is — de knop is weg en de handler weigert het ook zelf.

## v0.31.15
- **Verder gaan staat nu rechts.** Op het eerste kwart is er geen terugknop, en dan schoof
  *'Kwart 2 →'* naar de linkerkolom — onder *'+ Wissel'*, waar je een terugknop verwacht. Terug staat
  nu altijd links (onder *'+ Wissel'*), verder altijd rechts (onder *'+ Positiewissel'*).

## v0.31.14
- **Eén planner in plaats van twee.** Er waren twee varianten: één waarin je de kwarten na de wizard
  één voor één doorliep (met de geplande wissels eronder, afgesloten met *'Klaar'*), en één waarin je
  via het potloodje op de planningskaart één kwart bijstelde — daar zag je de opstelling wél maar de
  wissels van dat kwart niet. Nu is het overal hetzelfde scherm.
- **Vooruit én achteruit bladeren.** Onderaan staan nu `← Kwart 2` en `Kwart 4 →` (met nummer, zodat
  je ziet waar je naartoe gaat), en daaronder gewoon **Opslaan**. *'Klaar — rest volgt deze
  opstelling'* is weg.
- **De melding bij opslaan klopt nu.** *'Opgeslagen tot kwart 3'* somde alleen de kwarten ná je
  stoppunt op, dus kwart 2 bleef onvermeld terwijl dat evengoed geen eigen opstelling had. Nu één
  regel die altijd waar is: *'Wedstrijdplan opgeslagen. Kwarten zonder eigen opstelling beginnen zoals
  het vorige eindigt — later aanpasbaar via Planning.'*
- **Je ziet welk kwart losgekoppeld is.** Het bolletje op de kwart-knop heeft een legende (*'● = eigen
  opstelling'*) en een tooltip, en bij zo'n kwart staat er nu: *'Dit kwart heeft een eigen opstelling
  en volgt kwart 2 dus niet meer.'* Met *'Plan voor kwart X wissen'* maak je dat ongedaan.
- In de uitklapper *'Hoe werkt dit?'* staat de bijhorende tip: doorloop de kwarten van voor naar
  achter, want een kwart dat je zelf invult volgt de eerdere kwarten daarna niet meer.

## v0.31.13
- **De uitleglijn bovenaan de startopstelling stond verkeerd.** Het blokje is een flexbox, en door het
  vette woord in de tekst werd elk stukje tekst een apart item op één rij. De tekst zit nu in één
  geheel, het icoon staat netjes op de eerste regel en krimpt niet meer mee. Geldt ook voor dezelfde
  uitleglijn in de statistieken.

## v0.31.12
- **Een uitgesloten speler mag niet vervangen worden — de app houdt zich daar nu aan.** Dat een rode
  kaart (ook de automatische na twee gele) de speler van het veld haalt, klopte al. Maar het plan wist
  niets van rood: hij stond nog in de geplande opstellingen, hij stond nog op de bank om aangetikt te
  worden, en in sommige gevallen zette de app hem bij de start van een volgend kwart zelfs terug op
  het veld. Nu blijft zijn plaats leeg en speelt de ploeg met een man minder — zoals de spelregels
  vragen.
- Concreet: hij verdwijnt uit de bank (in de wisselmodal, het pauzescherm, de planner en de
  planningskaart), uit de geplande opstellingen van de volgende kwarten en uit het wedstrijdplan-PDF.
  Een wissel die hem zou inbrengen wordt geweigerd met een duidelijke melding, en een opstelling die
  je vóór de kaart ingaf krijgt een waarschuwing: *'is uitgesloten (rode kaart) — zijn plaats blijft
  leeg'*.
- Ook een wissel die per ongeluk ná de kaart in de gebeurtenissen staat, zet hem niet meer terug op
  het veld. Verwijder je de kaart (verkeerd ingegeven), dan komt alles gewoon terug zoals het was.

## v0.31.11
- **Een kwart zonder eigen opstelling begint nu zichtbaar zoals het vorige *eindigt*.** De drie
  planningsschermen toonden de opstelling waarmee het vorige kwart *begon*, zonder de wissels die je
  daarin plande — terwijl het PDF van dezelfde wedstrijd, en de wedstrijd zelf, wél van het einde
  vertrokken. Planner, planningskaart, PDF en de wedstrijd geven nu alle vier hetzelfde antwoord.
- Daardoor loopt de keten door: pas je kwart 1 aan, dan volgen kwart 2, 3 en 4 automatisch, zolang je
  ze niet zelf invulde. Wandel je enkel door de reeks zonder iets te verslepen, dan wordt er niets
  vastgelegd en blijft die keten in stand.
- **De meldingen zeggen nu wat er echt gebeurt.** "begint met die van het kwart ervoor" was
  dubbelzinnig — begin of einde van dat kwart? Op drie plekken staat nu *'begint zoals het vorige
  eindigt, met de wissels die je daar doorvoert erin'*.
- De uitklapper *'Hoe werkt dit?'* maakt het onderscheid dat er echt is: **vul je een kwart in**, dan
  vergelijkt de app bij het einde van het vorige kwart het *werkelijke* veld met jouw plan en zet ze de
  nodige wissels klaar — ook als er iets heel anders gebeurde dan gepland. **Vul je het niet in**, dan
  zet ze niets klaar en loopt het gewoon door.

## v0.31.10
- **Stap 3 van een nieuwe wedstrijd heet nu "Startopstelling"** (bij meer dan één deel), met eronder
  één regel: *'Dit is de opstelling waarmee je begint. De opstelling van de volgende kwarten en de
  wissels geef je in de volgende stap in.'* Voordien stond dat alleen onderaan, en dan nog
  geformuleerd rond opslaan.
- **In het planningsvenster staat een uitklapper "Hoe werkt dit?"** die uitlegt wat de app zelf doet:
  sluit je een kwart af, dan vergelijkt ze het veld met je plan voor het volgende en zet ze de nodige
  wissels klaar in het pauzescherm; bij de start worden die automatisch doorgevoerd. Wissels die je
  voor *tijdens* een kwart plant, gaan niet vanzelf af — die voer je zelf door. En een kwart dat je
  niet invult, begint met de opstelling van het kwart ervoor.
- Bewust een uitklapper en geen pop-up: geen extra klik bij elke wedstrijd, en de uitleg blijft
  bereikbaar in plaats van na één keer *'niet meer weergeven'* voorgoed te verdwijnen.

## v0.31.9
- **Je ziet nu dat je op een speler kan tikken.** In de statistieken waren de spelersnamen al
  aanklikbaar (naar zijn persoonlijke statistieken), maar het enige signaal was de muisaanwijzer — op
  een telefoon dus niets. Bovenaan staat nu één regel *'Tik op een speler voor zijn persoonlijke
  statistieken'*, en elke aanklikbare rij krijgt een chevron (›) achteraan.
- Alleen voor ploegbeheerders: kijkers hebben geen spelerdetail en zien dus ook geen uitleg of
  chevrons. Rijen zonder detail (bv. *'Ploeg (geen tegendoel)'* bij de clean sheets) blijven zonder
  chevron.

## v0.31.8
- **Een nieuwe ploeg neemt het clublogo nu over.** Bij het aanmaken werd alleen de clubnáám op de
  ploeg gezet, niet het logo. Het logo belandde enkel op een ploeg wanneer je het in Clubbeheer
  opsloeg — en dan alleen op de ploegen die op dat moment bestonden. Een ploeg die je daarna aanmaakte
  bleef dus zonder logo, in de app én op elke PDF.
- **Bestaande ploegen herstellen zichzelf.** Merkt de app bij het openen van een ploeg dat het logo
  ontbreekt terwijl de club er een heeft, dan vult een clubbeheerder het bij. Eén keer, op de
  achtergrond — daarna zien ook de kijkers van die ploeg het logo. Je hoeft het logo dus niet opnieuw
  op te laden.
- **Terugval binnen dezelfde club:** kent je toestel het logo van een andere ploeg van dezelfde club,
  dan gebruikt het dat meteen — ook offline en ook als je geen beheerder bent. Een ploeg van een
  ándere club leent nooit een logo.

## v0.31.7
- **Het clublogo staat nu ook op het wedstrijdplan (PDF).** Het stond er in de code al sinds v0.23.0,
  op exact dezelfde plek als bij het verslag — maar het logo zelf komt uit een ophaalactie die aan het
  veld (traag of geen netwerk) kan mislukken. Net het wedstrijdplan maak je daar, terwijl je het
  verslag thuis op wifi maakt: zelfde code, ander moment, en dus enkel op het plan een lege plek.
- Het clublogo wordt daarom **per ploeg op het toestel bewaard** en dient als terugval. Elk document
  — wedstrijdplan, wedstrijdverslag en tornooiverslag — draagt het logo nu ook zonder bereik, en
  altijd dat van de juiste ploeg.

## v0.31.6
- **Een tornooi in de agenda ziet er niet langer uit als een geplande wedstrijd.** Het kaartje onder
  de kalender droeg de oranje rand en badge van een geplande wedstrijd — ook wanneer het tornooi al
  afgesloten was. Het heeft nu de **eigen tornooikleur** (groen), dezelfde als de stip in de kalender
  en de legende die er net boven staat.
- Een **afgesloten** tornooi krijgt er een badge *Afgesloten* bij en de vermelding *'· afgesloten'*
  in de onderregel — dezelfde woordkeuze als op het Tornooien-scherm. De kleur zegt dus wát het is,
  de badge in welke staat het is.

## v0.31.5
- **Van ploeg wisselen laadt de spelers meteen.** Het rooster stond in één lokale sleutel die enkel
  de actieve ploeg bevatte, en die werd pas overschreven zodra de cloud antwoordde. In dat gaatje —
  op traag 4G makkelijk enkele seconden — zag je de spelers van de *vorige* ploeg, of niemand. Elke
  ploeg heeft nu zijn eigen bewaarde spelerslijst op het toestel: bij een tweede bezoek staat ze er
  onmiddellijk, ook zonder bereik.
- **"Nog geen spelers" wordt niet meer gezegd als ze enkel nog moeten laden.** Zolang de lijst
  onderweg is staat er *'Spelers laden…'* — op het spelersscherm, in de selectiestap van een
  wedstrijd en bij de tornooiselectie. Enkel als de ploeg écht leeg is, zegt de app dat ook.
- Een **nieuwe wedstrijd of een nieuw tornooi** beginnen kan pas als de spelerslijst binnen is; je
  krijgt anders de vraag om het een paar seconden later opnieuw te proberen. Voordien kon zo'n
  wizard een lege of verkeerde selectie vastzetten die zich daarna niet meer herstelde.
- De **spelerslijst vult zich nu zelf aan** wanneer het rooster pas na het openen binnenkomt. Tijdens
  het bewerken gebeurt dat niet, zodat ingetypte wijzigingen nooit verloren gaan.
- **Vangnet tegen een verkeerde ploeg overschrijven:** een wijziging aan de spelers wordt niet meer
  gesynchroniseerd zolang de lijst van de actieve ploeg niet binnen is. Voordien kon de lijst van de
  vorige ploeg zo bij de nieuwe ploeg terechtkomen.

## v0.31.4
- **Kijkers zien de planning niet meer.** Onder *Planning* stonden de velddiagrammen per kwart, de
  bank en de geplande wissels — ook voor wie enkel meekijkt. Daar staat nu: *'De opstelling en
  geplande wissels zijn enkel zichtbaar voor ploegbeheerders.'* Dat het plan bestaat blijft dus
  zichtbaar; wat erin staat niet.
- Dat geldt **ook tijdens de wedstrijd**, in het tabblad *Opstelling*. Daar toonde hetzelfde blok de
  nog te spelen kwarten — net de gevoeligste informatie, want dat is wat er nog gaat gebeuren.
- Is er helemaal geen plan, dan blijft het blok weg zoals voorheen; er verschijnt geen melding over
  iets dat niet bestaat.
- Voor ploegbeheerders verandert er niets.

## v0.31.3
- **De bank staat nu ook op de opstellingsstap.** Onder het veld stond enkel *'Nog te plaatsen'*;
  wie je op **Wissel** gezet had, was hier onzichtbaar. Merkte je pas op dit scherm dat je iemand
  verkeerd aangeduid had, dan moest je terug naar de selectie. Nu tik je hem aan in de lijst **'Op
  de bank'** en daarna de speler op het veld die hij vervangt: die twee **ruilen van plaats**. Het
  veld blijft daardoor vanzelf even vol.
- **Het veld moet vol zijn voor je kan opslaan.** Bovenaan staat een teller (*8/8*), en opslaan met
  een half bezet veld wordt geweigerd. Heeft je ploeg minder spelers dan er plaatsen zijn — zeven
  voor 8v8 — dan volstaan die zeven; dat blijft dus gewoon werken.
- **Wie na het vullen van het veld overblijft, wordt automatisch bank.** Voorheen kon iemand als
  basisspeler zonder plaats achterblijven en dan nergens meer opduiken.
- **'Auto-plaats'** plaatst nog steeds enkel de basisspelers en laat de bank ongemoeid.
- Op de selectiestap wordt niet langer gevraagd of je verder wil met minder basisspelers dan
  plaatsen: dat vul je nu aan op de opstellingsstap, waar de bank bij staat.

## v0.31.2
- **Het terugpijltje brengt je weer waar je vandaan kwam.** Ging je bij een bestaande wedstrijd naar
  *Bewerken → Selectie* en tikte je bovenaan op ‹, dan belandde je in de wedstrijdgegevens — een
  scherm dat je nooit geopend had — en vroeg een tweede tik of je de wedstrijd wel wou bewaren. Nu
  keer je in één tik terug naar de wedstrijd. Hetzelfde geldt voor *Info bewerken* en voor het
  bewerken van een lopende wedstrijd, dat netjes naar het wedstrijdscherm terugkeert.
- Vanaf de opstellingsstap gaat ‹ eerst nog naar de selectie (dezelfde stap als '← Vorige (selectie
  aanpassen)') en dan pas terug naar de wedstrijd.
- **Er wordt enkel nog gevraagd of je wijzigingen mag laten vallen als je er ook echt maakte.** De
  app vergelijkt met hoe de selectie erbij lag toen je binnenkwam; deed je niets, dan ga je gewoon
  terug. De wedstrijd zelf blijft in beide gevallen zoals ze was — teruggaan slaat nooit iets op.
- **Verbeterd:** boven een bestaande wedstrijd stond *'Nieuwe wedstrijd · Selectie'*. Dat is nu
  *'Wedstrijd bewerken · Selectie'*.
- Bij een nieuwe wedstrijd verandert er niets: ‹ op de eerste stap vraagt nog steeds of je wil
  verlaten zonder bewaren.

## v0.31.1
- **Eén knop voor het wedstrijdplan.** Onder het veld stonden *'Opstelling per kwart wijzigen'* en
  *'Wissels plannen'* naast elkaar, elk met hun eigen scherm voor de helft van hetzelfde plan. Nu
  staat er **'Opstelling en wissels per kwart'**, die dezelfde reeks opent als bij het aanmaken.
  Hetzelfde geldt voor het item in het menu *Bewerken*. Gericht één kwart bijstellen doe je nog
  altijd met het **potlood** in de planningskaart.
- Wissels die je bewust op *'geen voorkeur — altijd beschikbaar'* zette, horen bij geen enkel kwart
  en komen dus in die reeks niet voor. Daarvoor verschijnt nu een aparte knop **'Wissels zonder vast
  kwart'** — enkel wanneer je er hebt.
- Het **potlood** naast het velddiagram doet onveranderd wat het deed: dat ene kwart openen om
  gericht bij te stellen, met 'Opslaan' en 'Sluiten' en de vraag bij niet-opgeslagen wijzigingen.
- **Verbeterd:** de melding bij het onderbreken van de reeks klopte niet wanneer een later kwart al
  een eigen opstelling had. Ze zei dan dat álle resterende kwarten deze opstelling overnemen. Nu
  worden enkel de kwarten zonder eigen opstelling genoemd, en staat er correct dat ze die van het
  kwart ervoor volgen. Hebben alle resterende kwarten al een eigen opstelling, dan verschijnt de
  melding niet meer.

## v0.31.0
- **Het wedstrijdplan bouw je nu kwart per kwart op, in de volgorde waarin het gespeeld wordt.** Na
  de startopstelling tik je op **'Verder → wissels en volgende kwarten'** en krijg je telkens
  hetzelfde scherm: bovenaan de opstelling waarmee dat kwart begint, eronder de **wissels tijdens
  dat kwart** met '+ Wissel' en '+ Positiewissel', en onderaan de knop naar het volgende kwart. De
  titel zegt waar je bent (*'Kwart 2 van 4'*).
- **Stop je onderweg, dan zegt de app wat er met de rest gebeurt:** *'Kwart 3 en 4 beginnen met
  dezelfde opstelling als kwart 2'*, met de keuze om toch verder te gaan. Dat gedrag bestond al —
  een kwart zonder eigen opstelling volgt het vorige — maar je moest het maar weten.
- Ook bij een wedstrijd van één blok kan je nu meteen de wissels voor dat blok klaarzetten; vroeger
  verscheen die stap enkel bij meer dan één deel.
- De knop **'← Vorige'** op de opstellingsstap heet nu **'← Vorige (selectie aanpassen)'**, zodat op
  voorhand duidelijk is waar hij naartoe gaat.
- Los een kwart bewerken vanuit het wedstrijdscherm blijft precies zoals het was, met 'Opslaan' en
  'Sluiten'. De opstelling wordt tussentijds bewaard zodra je in de reeks een wissel plant, zodat er
  niets tussenuit valt.

## v0.30.0
- **Je kan een selectie opslaan zonder al een opstelling te maken.** Onderaan de selectiestap staan
  nu twee uitwegen: **'Volgende → Opstelling'** om meteen door te gaan, of **'Opslaan zonder
  opstelling'** om enkel te bewaren wie er meespeelt. Dat laatste is wat je 's avonds wil wanneer de
  ploeg al rond is maar je nog niet weet wie waar begint. Geldt zowel bij een nieuwe wedstrijd als
  bij een wedstrijd die je eerder zonder selectie inplande.
- **Zolang er geen opstelling is, blijft het blok Planning weg** — een velddiagram zou daar spelers
  tonen die je nooit geplaatst hebt. In de plaats staat er **'Opstelling aanmaken'**, en zodra die
  er is verschijnt alles: de opstelling per kwart, de geplande wissels en het wedstrijdplan als PDF.
  De wedstrijd starten kan pas als er een opstelling is.
- **Bij het opslaan van de opstelling staat er nu bij wat dat betekent:** alle kwarten beginnen met
  die opstelling, en je past ze later enkel aan waar er iets verandert. Dat was al zo, maar het
  stond nergens — de knop 'Opstelling volgende delen' leek daardoor verplicht werk.
- Heeft een wedstrijd al een opstelling, dan verandert er niets: 'Selectie opslaan' laat bestaande
  plaatsen staan en geeft nieuwe basisspelers automatisch een vrije plek, zoals voorheen. Bestaande
  wedstrijden op je toestel merken niets van deze wijziging.

## v0.29.1
- **Het startscherm toont nu de twee eerstvolgende wedstrijden** in plaats van één. Met één
  wedstrijd zag je wel wat er aankomt, maar niet of er datzelfde weekend nog iets volgde. De kop
  heet dan *'Eerstvolgende wedstrijden'*; staat er maar één klaar, dan blijft alles zoals het was.
  Een lopende wedstrijd komt nog altijd bovenaan.

## v0.29.0
- **De geplande wissels bewerk je nu rechtstreeks in de planningskaart.** Naast de opstelling stond
  al een potlood; de wissels eronder waren enkel te lezen. Nu heeft elke geplande wissel en
  positiewissel er een **potlood** en een **kruisje** naast, en onder het lijstje staan **'+ Wissel'**
  en **'+ Positiewissel'** die er meteen een klaarzetten voor het kwart waar je naar kijkt. Het
  scherm *'Wissels plannen'* blijft bestaan en werkt onveranderd — dit is dezelfde planning, maar
  bij het kwart zelf.
- Na het aanpassen of toevoegen kom je terug in het planningsscherm waar je vandaan kwam, niet in
  het wisselmenu. Wijzig je in de keuzelijst alsnog het kwart, dan springt de kaart mee naar dat
  kwart, zodat je ziet waar je wissel terechtgekomen is.
- Tijdens de wedstrijd blijft de planning zoals ze was: daar is ze om na te kijken, niet om te
  herwerken.

## v0.28.0
- **De opstelling per kwart wijzig je nu met 'Opslaan' of 'Sluiten'.** Elke tik werd meteen bewaard,
  ook als je enkel aan het proberen was — en onderaan stond alleen 'Sluiten', wat het omgekeerde
  liet vermoeden. Nu blijven je wijzigingen in het scherm staan tot je op **Opslaan** drukt; met
  **Sluiten** gooi je ze weg. Heb je iets gewijzigd en sluit je toch, dan wordt eerst gevraagd wat
  er moet gebeuren. Ook 'Plan voor kwart N wissen' telt als een wijziging die je nog kan annuleren.
- **De knoppen onder het velddiagram staan in de volgorde waarin je plant:** eerst *'Opstelling per
  kwart wijzigen'*, dan *'Wissels plannen'*.
- **Een selectie kan je nu ook helemaal wissen.** Onder *Bewerken* staat bij een geplande wedstrijd
  **'Selectie wissen'**: dat haalt de selectie, de opstellingen per kwart en de geplande wissels
  weg. De wedstrijd zelf (tegenstander, datum, formaat) blijft staan en komt weer op *'selectie nog
  niet ingegeven'*, zodat je van nul kan herbeginnen zonder de wedstrijd te verwijderen en opnieuw
  aan te maken. Enkel zolang de wedstrijd nog niet gestart is.

## v0.27.1
- **Positiewissels op hetzelfde moment staan nu als één regel in het verloop, de PDF en de CSV.**
  Pauzepositiewissels (en positiewissels in dezelfde speelminuut) horen samen: *"A ruilt met B"*
  gevolgd door *"B ruilt met C"* is netto één herschikking. Elk event apart tonen liet een
  tussenstand zien die nooit op het veld gestaan heeft — in het verslag van kwart 4 stond bv.
  *"Marco naar 9, Iluca naar 10"* en daarna *"Theo naar 9, Marco naar 3"*, terwijl het gewoon
  *"Théo naar 9 · Marco naar 3 · Iluca naar 10"* was. De reeks wordt nu doorgerekend en per speler
  staat enkel het eindpunt; wie netto op zijn plek blijft, valt weg.
- De onderliggende events blijven apart opgeslagen (niets aan de data verandert); alleen de
  weergave voegt samen. Verwijderen wist de hele reeks in één keer — de losse delen hebben apart
  geen betekenis — met een bevestigingsvraag die de gecombineerde beweging toont.

## v0.27.0
- **Ook de knoppen 'Wissel' en 'Positiewissel' werken nu op het velddiagram.** Ze toonden nog rijen
  naamkaartjes, terwijl het tabblad *Opstelling* sinds v0.24.0 al met het veld werkte — twee
  manieren voor hetzelfde ding. Nu tik je overal hetzelfde: bij een wissel de speler op het veld die
  eraf gaat en dan wie er van de bank in komt, bij een positiewissel de speler die verplaatst en dan
  de plek waar hij naartoe gaat. Onderaan staat in gewone taal wat er gaat gebeuren
  (*"Dries komt voor Finn"*, *"Bram B. naar 9 CAM · Lars L. naar 5 LV"*) voor je bevestigt.
- De knoppen blijven bestaan omdat ze iets kunnen wat het veldtabblad niet kan: een wissel toevoegen
  aan een **kwart dat al gespeeld is** (via *Event toevoegen*). Het veld toont dan de opstelling van
  dát kwart. In de pauze wordt het net als vroeger een pauzewissel, met de opstelling van het
  volgende kwart op het veld.
- *Wissel na blessure* houdt zijn eigen scherm: daar is al bekend wie eraf gaat, dus hoef je alleen
  nog te kiezen wie invalt.

## v0.26.1
- **Overal waar een positiewissel getoond wordt, staat nu waar elke speler terechtkomt**:
  *"Bram Bal → 7 RM · Gust Geens → 5 LV"* in plaats van *"Bram Bal ↔ Gust Geens"*. Dat geldt voor
  het verloop op het scherm, de tijdlijn in de PDF, de CSV-export en de klaargezette wissels — en
  ook voor een gewone ruil van twee, niet alleen voor een keten. Bij oudere wedstrijden waarin de
  posities niet meegeschreven werden, blijft de oude vorm staan.
- **'Niet geselecteerd' staat niet meer in de PDF** van het wedstrijdverslag. Dat document gaat naar
  buiten en gaat over de wedstrijd die gespeeld is, niet over wie er die dag thuisbleef. Op het
  scherm blijft de groep gewoon staan, en *'Niet beschikbaar'* en *'Geselecteerd maar niet
  aanwezig'* blijven ook in de PDF — die zeggen iets over de wedstrijd zelf.

## v0.26.0
- **Klaargezette positiewissels lezen nu als bewegingen**, met de plek waar elke speler belandt:
  *"Bram B. naar 7 RM"*. Voordien stond er *"Emiel wisselt met Bram"*, en bij een keten van drie
  spelers stond er dan iemand twee keer in — dat las alsof er iets fout ging terwijl de uitkomst
  klopte. Nu krijgt elke speler die verhuist zijn eigen regel.
- Ze staan **samen in één blok** onder de kop *Positiewissels*, in plaats van elk in een eigen rij.
  Het kruisje wist ze allemaal tegelijk: bij een keten hoort dat zo — er één uithalen zou de rest op
  een onbedoelde plek achterlaten. De gewone wissels blijven wel elk hun eigen regel en kruisje
  houden.

## v0.25.2
- **Fout rechtgezet in het velddiagram van het verslag.** Gebeurde er een positiewissel tijdens een
  deel, dan verwisselde het diagram van een later deel twee spelers. Op het veld stond alles goed —
  het was de reconstructie die de opstelling opbouwt voor het verslag en de PDF. Ze sloeg
  positiewissels uit **vorige** delen over, terwijl die wel degelijk gebeurd waren; elke pauzewissel
  daarna bouwde dan verder op een verkeerde stand. Gevonden bij het nagaan van een simulatie, en
  nagerekend over 150 wedstrijden met wissels en positiewissels in elk deel: nu geen enkele
  afwijking meer tussen het diagram en de werkelijke veldbezetting.
- Positiewissels **binnen** het deel dat je bekijkt blijven buiten het diagram — dat toont de
  opstelling waarmee het deel begint. Een keeperwissel halverwege telt dus pas mee vanaf het
  volgende deel, precies zoals voordien.

## v0.25.1
- **De PDF van het wedstrijdverslag toont nu ook de positiewisselingen**, in een eigen kadertje
  onder de wissels van dat deel: *"11' Bram B. → 7 RM"*, met het positienummer en de code van de
  plek waar de speler naartoe ging. Elke positiewissel levert twee regels — beide spelers
  verhuizen. Het velddiagram toont enkel de opstelling waarmee een deel begint, dus zonder dit
  kadertje was nergens te zien dat iemand halverwege verschoof. Delen zonder positiewisselingen
  krijgen geen kader.

## v0.25.0
- **De opstelling die je voor een kwart tekende, staat vanaf de pauze vanzelf klaar.** Zodra je een
  kwart beëindigt, rekent de app uit welke wissels er nodig zijn om het volgende kwart met jouw
  opstelling te beginnen, en zet die klaar — je krijgt te zien wat het zijn. Voordien moest je daar
  in de pauze een knop voor indrukken; vergat je dat, dan begon het volgende kwart stil met wie het
  vorige eindigde, en leek je opstelling genegeerd.
- Je houdt de controle: de wissels staan gewoon in het pauzescherm, met een kruisje per regel om er
  één weg te halen, en je kan er op het veld nog bij tikken. Pas bij *Start kwart 2* worden ze
  doorgevoerd.
- **Wat je zelf al klaarzette, blijft met rust.** Stond er al iets klaar, dan raakt de app het niet
  aan — dat zou je handwerk wissen. De knop heet dan *'Geplande opstelling opnieuw toepassen'* en
  vervangt op jouw vraag alsnog alles door het plan.

## v0.24.0
- **Wisselen tijdens de wedstrijd doe je nu gewoon op het veld.** In het tabblad *Opstelling* staat
  onder het veld de **bank**, met de minst gespeelde speler eerst. Tik een bankspeler en dan een
  speler op het veld om te wisselen, of twee veldspelers om ze van plaats te ruilen — precies zoals
  je dat in de pauze al deed. Het verschil: tijdens het spel wordt het meteen een event, dus komt er
  eerst een bevestiging. De knoppen *Wissel* en *Positiewissel* blijven gewoon bestaan.

## v0.23.0
- **Nieuw: het wedstrijdplan als PDF.** Eén knop bij een geplande wedstrijd én tijdens de wedstrijd
  (onderaan het tabblad *Opstelling*). Per deel zie je **twee velddiagrammen** naast elkaar —
  *bij de start* en *na de geplande wissels* — met de wissels ertussen in twee kolommen (**out** met
  een rood pijltje omlaag, **in** met een groen omhoog), en de positiewissels daaronder. Onder elk
  veld staat de bank **van dat moment**. Voor een deel zonder geplande wissels staat er één veld.
- Er passen **twee delen op een pagina**, ook op de eerste met de kop erboven.
- **Een speler hernoemen in het rooster werkt nu door in bestaande wedstrijden.** Een wedstrijd
  bewaart zijn eigen kopie van de naam — dat blijft zo voor gasten en voor wie de ploeg intussen
  verliet — maar bij een naamcorrectie wordt die kopie overal meegetrokken: in de wedstrijden, bij
  de niet-beschikbare spelers en in de tornooiselecties. Je krijgt te zien in hoeveel wedstrijden
  het is aangepast. Rugnummers en posities blijven per wedstrijd staan, die mogen afwijken.
- Ook het scherm **Selectie** haalt de naam voortaan uit het rooster, zodat het opnieuw opslaan van
  een selectie een achtergebleven naam alsnog rechtzet.
- De **formatie** staat niet meer in het infokaartje van een geplande wedstrijd: ze hoort bij de
  opstelling, en daar staat ze ook (met het linkje om ze te wijzigen).
- Het plan rekent **door over de delen heen**: een wissel in kwart 1 werkt door in de opstelling van
  kwart 2, tenzij je voor dat kwart zelf een opstelling plande — die beschrijft een eindtoestand en
  gaat dus voor. Delen die al gespeeld zijn, tonen wat er écht stond.

## v0.22.0
- **Een geplande positiewissel wijst nu naar een plek, niet naar een speler.** Je zet klaar dat
  iemand *"naar positie 5"* gaat; wie daar op dát moment staat, neemt zijn plaats over. Voordien
  werd de tegenpartij al bij het plannen vastgelegd, en dat liep mis zodra een eerdere wissel uit
  hetzelfde kwart die plek aan iemand anders gaf — dan kreeg je een foutmelding over een speler die
  al van het veld was. Positiewissels die je vóór deze versie klaarzette, blijven werken zoals ze
  waren.
- **Wissels plan je per kwart.** 'Wissels plannen' heeft tabjes per deel (plus *Altijd* voor wat
  aan geen enkel deel hangt): je kiest het kwart bovenaan, ziet wat daar al klaarstaat, en alles wat
  je toevoegt hoort er meteen bij. De keuzelijst in het invoerscherm staat dan al **voorgevuld** op
  dat kwart — je hoeft niets te kiezen, maar je kan het nog bijstellen. Doe je dat, dan springt de
  lijst mee naar het kwart waar je wissel beland is.
- **De spelerslijst houdt rekening met wat je al plande.** Zet je voor kwart 2 eerst "A eruit, B
  erin" klaar, dan staat B daarna gewoon tussen de veldspelers wanneer je een volgende wissel of
  positiewissel voor dat kwart plant — en A niet meer. Voordien vertrok die lijst nog van de
  opstelling bij de *start* van het kwart, waardoor je je eigen invaller niet kon kiezen.
- **'Alle N doorvoeren'** werkt de hele lijst van een kwart in één keer af: eerst de wissels, dan de
  positiewissels. Die volgorde is precies wat het bovenstaande mogelijk maakt — een positiewissel
  naar "plaats 5" vindt zo de invaller die daar door een wissel uit diezelfde reeks net beland is.
  Elke regel houdt daarnaast zijn eigen knop, voor wanneer je ze één voor één wil nemen.

## v0.21.0
- **Een positiewissel kies je nu op de plek, niet op de tweede speler.** Je duidt aan wie
  verplaatst en daarna de **positie** waar hij naartoe gaat; wie daar staat, neemt zijn plaats over.
  Zoals een trainer het zegt: "jij gaat naar de 9". Je hoeft niet meer op te zoeken wie daar ook
  alweer stond. Geldt zowel voor een positiewissel tijdens de wedstrijd als voor eentje die je
  klaarzet.
- **Bij elk positienummer staat de code.** Bij 11v11: 1 DM · 2 RV · 3 CV · 4 CV · 5 LV · 6 CVM ·
  7 RA · 8 CM · 9 SP/CA · 10 CAM · 11 LA. Op een klein veld heten dezelfde nummers anders — daar is
  9 een CAM, 10 een CVM en zijn 7 en 11 middenvelders (RM/LM) in plaats van aanvallers. De knoppen
  staan op positienummer gesorteerd (1 achteraan, 9 vooraan) en tonen wie er nu op die plek staat.
- **Tijdens de wedstrijd wissel je posities ook gewoon door twee spelers op het veld aan te tikken**,
  net als in de pauze. Omdat dit meteen een event met een tijdstip wordt, volgt er wel altijd een
  bevestiging — in de pauze staat een misklik enkel klaar, tijdens het spel niet.
- Wat er opgeslagen wordt verandert niet: het blijft een gewone positiewissel tussen twee spelers,
  dus het verloop, de keeperminuten en het verslag werken precies zoals vroeger.

## v0.20.4
- **Een wissel voor een later deel kijkt nu naar dát deel.** Zette je een wissel klaar voor kwart 3,
  dan toonde het scherm nog altijd wie er bij de aftrap van de wedstrijd op het veld stond. Nu
  toont het wie er volgens de planning aan kwart 3 begint — kies je een ander kwart, dan schuiven de
  lijsten mee. Dezelfde correctie geldt voor de melding *"X staat niet op het veld"*: die keek naar
  de huidige stand en verscheen dus bij spelers die pas vanaf dat kwart meedoen.
- Geldt voor gewone wissels én positiewissels. Zonder gekozen deel blijft alles zoals het was: dan
  is de huidige veldbezetting het uitgangspunt.
- Het kopje onder het veld heet nu **'Geplande wissels tijdens dit kwart'** (of deze helft, of dit
  deel), zodat duidelijk is dat het om klaargezette wissels gaat.
- **'Herstel' bij een niet-aanwezige speler zet hem weer in de basis** zolang de wedstrijd nog niet
  begonnen is. Voordien bleef hij achter als basisspeler die tegelijk niet op het veld stond: de
  planning telde hem mee, de veldbezetting niet. Bij een wedstrijd die al loopt blijft hij bewust
  van het veld — daar hoort een echte wissel bij.

## v0.20.3
- **De wissels die je aan een deel koppelde, staan nu onder het veld van dát deel** — in de
  planningskaart van een geplande wedstrijd én in het blok *Planning* tijdens de wedstrijd. Blader
  je naar kwart 3, dan zie je de opstelling waarmee dat kwart begint, de bank, en daaronder de
  wissels die je voor kwart 3 klaarzette. Een wissel zonder gekozen deel staat er niet bij: die
  hoort nergens specifiek thuis en blijft in *Wissels plannen* staan.

## v0.20.2
- **Een geplande wissel hoort nu bij een deel.** Bij het klaarzetten kies je "voor kwart 3", en dan
  duikt die wissel ook pas in kwart 3 op met zijn knop **'Nu doorvoeren'**. In de andere delen blijft
  hij wel zichtbaar — je wil je hele plan kunnen zien — maar met het label *Gepland voor kwart 3*.
  Het telletje op de knop toont alleen nog wat je in dít deel kan doorvoeren. Kies je geen deel, dan
  is de wissel overal bruikbaar, net als vroeger; bestaande geplande wissels blijven dus werken.
- **Tijdens de wedstrijd zie je de planning voor wat nog komt.** Onderaan het tabblad **Opstelling**
  staat een blok *Planning* waarin je per nog te spelen deel het veld, de bank en de geplande
  wissels van dat deel bekijkt. Alleen-lezen — wijzigen doe je waar je dat al deed. Het blok
  verdwijnt zodra er niets meer te tonen valt.
- Bij een geplande wedstrijd staan **'Wissels plannen'** en **'Opstelling per kwart wijzigen'** als
  twee knoppen onder het veld, in die volgorde. Ze zijn daarmee uit het bewerkmenu gehaald: je zoekt
  ze terwijl je naar de opstelling kijkt, niet in een menu.
- **Een andere formatie wist je opstelling per deel.** Die stond immers op de plaatsen van de oude
  formatie, en leverde bij 'Geplande opstelling gebruiken' positiewissels op die niemand bedoeld
  had. Je krijgt de vraag zodra je een andere formatie kiest — annuleren laat alles staan — en de
  bevestiging volgt pas bij het opslaan.
- **De planning waarschuwt zelf als de selectie wijzigt.** Staat er iemand in je opstelling voor een
  volgend deel die intussen uit de selectie is of op *niet aanwezig* staat, dan zegt een kadertje
  onder de planning welk deel je moet nakijken en om wie het gaat. Markeer je iemand tijdens de
  wedstrijd als niet aanwezig, dan meld de app dat meteen. Het plan zelf blijft staan: wie zijn
  plaats inneemt, beslis jij.
- De melding *"N speler(s) uit het plan minder op het veld dan er nu staan"* is vervangen door
  *"Er komt niemand in de plaats voor X — hij blijft op het veld."*

## v0.20.0
- **De planning staat nu in het scherm zelf.** Bij een geplande wedstrijd vervangt één blok
  **Planning** de losse knop 'Opstelling per kwart' én de aparte blokken 'Opstelling' en 'Bank': je
  bladert met **‹ ›** door de delen, ziet per deel het veld met de bank die eronder meeschuift, en
  past dat deel aan met het **potlood** rechtsboven.
- **Ook kwart 1 pas je zo aan.** Het potlood werkt op élk deel, ook op de startopstelling — bank en
  veld tikken doet daar meteen ook wie start en wie op de bank begint. Bij een wedstrijd die al
  loopt is deel 1 alleen-lezen: er hangen dan al speelminuten en events aan die opstelling. De knop
  bovenaan heet daarom voortaan gewoon **'Selectie'** (namen, nummers, kapitein).
- **De wizard eindigt altijd op een ingeplande wedstrijd.** Na de opstelling kies je **'Plannen'**
  of **'Opstelling volgende kwarten'** — die laatste plant de wedstrijd in en opent meteen de
  planner voor deel 2. Diezelfde knop staat ook onder de planningskaart van een geplande wedstrijd.
  De knop 'Nu starten' is weg: je **start** een wedstrijd voortaan bewust vanuit het
  wedstrijdscherm, met dezelfde waarschuwing als vroeger.
- **Alles wat je aan een geplande wedstrijd kan doen zit onder één knop 'Bewerken'.** Die opent een
  menu met zes keuzes, elk met een regel uitleg: *Info bewerken* (tegenstander, datum, uur,
  formaat), *Selectie* (basis / wissel / NB), *Opstelling & formatie*, *Namen, nummers & notities*,
  *Geplande wissels* en *Snel resultaat invoeren*. Elk scherm doet nog één ding en eindigt op
  **Opslaan** — geen doorloop meer door de hele wizard om één veld te wijzigen. Wat spelers nodig
  heeft, staat uit zolang er nog geen selectie is.
- Het voorbereidingsscherm zelf houdt daardoor nog drie knoppen over: **starten**, **bewerken** en
  **verwijderen**, met de planning ertussen. Bij een wedstrijd zonder selectie staat *Selectie
  ingeven* er nog naast — dat is dan de volgende stap.
- Het selectiescherm opent voortaan **met je bestaande selectie al ingevuld**. Vroeger belandde je
  bij een wedstrijd die al een selectie had in 'Spelers bewerken' (namen en nummers), en begon het
  selectiescherm zelf met een leeg blad.
- Zet je iemand in de basis zonder plaats, dan krijgt hij er automatisch een — verzetten doe je
  daarna met het potlood. De **formatie** staat onderaan bij de opstelling van deel 1.
- **'Geplande wissels'** legt nu uit waarvoor het dient: een wissel **tijdens** een deel, op een
  moment dat jij kiest. Wie er bij de **start** van een deel staat, regel je met de planning.
- Herbewerk je een wedstrijd die al **loopt**, dan kom je na 'Opslaan' weer in het livescherm
  terecht in plaats van in het voorbereidingsscherm.
- **'Deel score'** staat niet meer in de weg tijdens de wedstrijd; die knop verschijnt zodra ze
  afgelopen is.
- **'Snel resultaat invoeren'** staat onderaan bij de andere zeldzame acties, en **'Gebruik als
  template'** is uit het voorbereidingsscherm verdwenen (bij een tornooiwedstrijd blijft 'Kloon als
  nieuwe tornooiwedstrijd' staan).

## v0.19.10
- **Nieuw: opstelling per deel vooraf plannen.** In het voorbereidingsscherm van een geplande
  wedstrijd staat nu **'Opstelling per kwart'** (of helft/deel). Per deel tik je een **bankspeler en
  dan een veldspeler** om te wisselen, of **twee veldspelers** om ze van plaats te wisselen — net
  zoals in de pauze. Elk deel begint als een kopie van het vorige, dus je past enkel aan wat
  verandert.
- **Vooraf nakijken:** in datzelfde scherm blader je met de tabjes bovenaan door de delen en zie je
  telkens het volledige veld met de bank eronder. Een deel waarvoor je zelf iets plande krijgt een
  stipje.
- **Gebruiken doe je zelf.** In de pauze verschijnt **'Geplande opstelling gebruiken'**. Dat scherm
  rekent uit welke wissels en positiewissels er nodig zijn om die opstelling te krijgen, toont ze,
  en zet ze klaar voor de start van het volgende deel — waar je ze nog kan aanpassen of weggooien.
  Er gebeurt nooit iets zonder dat jij erop drukt.
- Het omrekenen kiest het **kleinst mogelijke aantal wissels**: een invaller neemt bij voorkeur
  meteen de juiste plaats over, en spelers die enkel van plaats ruilen worden in zo weinig mogelijk
  positiewissels gegoten. Staat er iemand uit je plan intussen op afwezig, dan wordt dat gemeld en
  overgeslagen in plaats van stil doorgevoerd.
- **Op het velddiagram** tellen positiewissels die bij de **start** van een deel gebeuren voortaan
  mee — dat is precies wat een geplande opstelling is, dus je plan staat correct in het verslag.
  Positiewissels tijdens het spel blijven genegeerd, zoals sinds v0.19.2.
- Het menu **'Geplande wissels'** (v0.19.6) blijft ernaast bestaan voor losse wissels die je op
  eender welk moment doorvoert.

---

## v0.19.9
- **Opgelost:** een **afgesloten tornooi** bleef op het **startscherm** nog onder 'Gepland' staan,
  terwijl het in de tornooilijst wel al bij de gespeelde stond. Het blok 'eerstvolgende tornooi'
  keek enkel naar de datum. Nu verdwijnt een afgesloten tornooi daar meteen en schuift het
  eerstvolgende openstaande tornooi door; heropen je het, dan staat het er weer.

---

## v0.19.8
- **Nieuw: een tornooi afsluiten.** Onderaan de tornooipagina staat nu **'Tornooi afsluiten'**. Het
  tornooi verhuist dan naar de **gespeelde tornooien** — ongeacht de datum — en er kunnen geen
  wedstrijden meer bijkomen. Bovenaan zie je wanneer het afgesloten werd, en met **'Tornooi
  heropenen'** draai je het terug.
- Staan er bij het afsluiten nog **wedstrijden op gepland**, dan zegt het scherm er hoeveel, met de
  keuze om ze **meteen mee te verwijderen** of gewoon te laten staan.
- Naam, selectie en info van een afgesloten tornooi blijven gewoon **aanpasbaar** — je hoeft niet
  eerst te heropenen om iets recht te zetten. Enkel wedstrijden toevoegen en klonen valt weg.
- Voordien bepaalde alleen de **datum** waar een tornooi in de lijst stond: dat van vandaag bleef de
  hele dag onder 'Gepland' staan, en er was geen manier om het zelf op te bergen. Tornooien die je
  niet afsluit volgen die datumregel gewoon verder, dus aan bestaande tornooien verandert er niets.

---

## v0.19.7
- **Het velddiagram toont voortaan enkel de opstelling bij de start van dat deel.** Geen namen van
  vervangers meer onder de bollen, en geen kaartjes. De bollen tonen wat altijd klopt: positienummer,
  naam, de kapitein en de oranje doelman.
- **De wissels staan nu in een kader onder het veld**, met de minuut erbij: wie eraf ging (rood
  pijltje omlaag) en wie erin kwam (groen pijltje omhoog).
- **Wissels in dezelfde minuut staan samen op één regel** — de spelers die eraf gaan bij elkaar, de
  invallers bij elkaar. Een dubbele wissel is één beslissing en leest zo ook zo. Zijn het er veel,
  dan breken de namen netjes af binnen hun kolom.
- Reden: het diagram houdt sinds v0.19.2 bewust geen rekening met positiewisselingen. Een vervanger
  onder een bol hangen suggereerde dan een positie die hij misschien nooit gespeeld heeft. In het
  kader gaat het enkel over wie en wanneer, en dat klopt altijd.
- **Kaarten staan niet meer op het veld** — die vind je in de tijdlijn van de events, waar ook de
  minuut en de rest van het verloop staat. Hetzelfde geldt voor een positiewissel naar doel: die
  staat in de tijdlijn, niet meer bij het veld.
- De **PDF** krijgt exact hetzelfde kader als het scherm: dun kadertje, kopje **WISSELS**, en per
  regel de minuut met dezelfde rode en groene pijltjes (met lijnen getekend, want de PDF-lettertypes
  hebben geen pijlteken). Enkel de pijltjes zijn gekleurd; de namen staan in de gewone tekstkleur.
- **Spelersknoppen tonen nu dezelfde naam als op het veld:** voornaam met de beginletter van de
  familienaam. Vroeger stond daar enkel de familienaam, zodat je op het veld *Sam D.* las en in de
  wisselmodal *De Wit*. Geldt voor alle knoppen waar je een speler kiest — wissel, positiewissel,
  goal, assist, eigen doel, kaart, penalty, blessure, kapitein en de geplande wissels. Hebben twee
  spelers dezelfde voornaam, dan komen er letters bij (*Lars Mer.* naast *Lars Mee.*), net als op het
  velddiagram.

---

## v0.19.6
- **Nieuw: geplande wissels.** Je kan nu **wissels en positiewissels op voorhand klaarzetten** —
  al bij een geplande wedstrijd, en tijdens een lopend deel of in de pauze. Ze blijven staan tot jij
  ze doorvoert. Het menu opent met de knop **'Geplande wissels'** op het tabblad Wedstrijd en in het
  voorbereidingsscherm; het telletje op de knop toont hoeveel er klaarstaan.
- In dat menu pas je een klaargezette wissel aan (potlood), gooi je hem weg (×) of druk je op
  **'Nu doorvoeren'**. Loopt er een deel, dan komt de wissel meteen in het verloop. Zit je in de
  pauze, dan wordt hij klaargezet bij de start van het volgende deel. Vóór de aftrap kan je enkel
  klaarzetten — dat staat er ook bij.
- **Er gaat nooit iets vanzelf af.** Een klaargezette wissel blijft wachten, ook bij de start van een
  nieuw deel. De **pauze-opstelling** die je in het tabblad Opstelling maakt (bankspeler + veldspeler
  aantikken) verandert niet: die wordt nog altijd automatisch doorgevoerd bij de start van het
  volgende deel. Beide lijsten staan wel samen in dit ene menu, elk onder hun eigen kop, zodat je in
  één oogopslag ziet wat er klaarstaat.
- Is de situatie intussen veranderd — de speler is al gewisseld, staat niet meer op het veld of is
  afwezig gemarkeerd — dan zegt het menu waarom die wissel nu niet kan en verdwijnt de knop
  'Nu doorvoeren'. Wie afwezig gemarkeerd wordt, verdwijnt meteen uit de klaargezette lijst.

---

## v0.19.5
- **Nieuw:** een **keeperwissel is nu zichtbaar op het velddiagram**. Dat was de enige positiewissel
  die de tekening feitelijk onjuist maakte: de oranje bol op de doellijn beweerde dat die speler dat
  deel gekeept had, ook als hij al lang niet meer in doel stond.
- Gebeurde de keeperwissel **in de pauze**, dan staat de nieuwe doelman meteen oranje op de doellijn
  van dat deel, en de oude op de veldpositie die hij overnam. Gebeurde ze **tijdens** een deel, dan
  blijft dat deel tonen wie er bij de aftrap in doel stond — dat klopte immers — met een regeltje
  bij die bol: het handschoenicoon en de naam van wie overnam. Vanaf het volgende deel staat de
  nieuwe keeper gewoon op de doellijn.
- Alle **andere** positiewisselingen blijven zoals sinds v0.19.2: die verplaatsen niets op het
  diagram. Er kunnen ook geen bollen door overlappen — een positiewissel verwisselt twee plaatsen
  binnen dezelfde formatie.
- In de PDF staat zo'n regeltje als **'doel: naam'** in plaats van met het handschoenicoon: de
  PDF-lettertypes hebben dat teken niet.

---

## v0.19.4
- **Opgelost:** werd een speler tijdens hetzelfde deel **twee keer vervangen**, dan stonden beide
  vervangers achter elkaar op één regeltje onder zijn naam. Dat paste niet en werd afgekapt met
  puntjes. Ze staan nu **onder elkaar**, elk op hun eigen regeltje, in de volgorde waarin ze
  invielen. Zowel op het scherm als in de PDF.
- **Opgelost:** bij een speler helemaal onderaan het veld — in de praktijk de **doelman** — viel het
  wisselregeltje buiten het veld. Op het scherm werd het afgeknipt, in de PDF werd het zelfs op het
  wit naast het veld getekend. Dat gebeurde ook al bij één enkele wissel. Die regeltjes staan nu
  **naast de bol**, richting het midden van het veld, waar ze tegen de speler aan sluiten.
- Nagekeken op alle formaties van alle wedstrijdtypes (3v3 tot 11v11), met elke speler twee keer
  gewisseld: geen enkel naam- of wisselplaatje valt nog buiten het veld of wordt afgekapt.

---

## v0.19.3
- **Nieuw:** een **positiewissel achteraf toevoegen** bij een afgewerkte wedstrijd. Bij
  **'Event toevoegen'** staat nu een knop **Positiewissel**, naast Wissel. Je kiest eerst het deel
  (en optioneel de minuut), daarna de twee spelers. Enkel spelers die in dat deel op het veld
  stonden worden aangeboden — met iemand van de bank van positie wisselen betekent niets.
- **Nieuw:** een **bestaande positiewissel bewerken**. Via het potloodje in het verloop pas je nu
  ook aan **welke twee spelers** van positie wisselden, niet langer alleen de minuut. Twee keer
  dezelfde speler wordt geweigerd; de rest van de bewerking blijft dan onaangeroerd.
- Na zo'n toevoeging of aanpassing worden de posities en de **keeperminuten** opnieuw opgebouwd
  vanaf de startopstelling, zodat een keeperwissel die via een positiewissel gebeurde ook achteraf
  nog correct in de minuten belandt.
- De filter **'Wissels'** boven het verloop toont voortaan ook de positiewisselingen — anders vond
  je een net toegevoegde niet terug.
- Ter herinnering: het **velddiagram** toont sinds v0.19.2 enkel de startopstelling en de wissels.
  Een positiewissel die je hier toevoegt of aanpast verschijnt dus in het verloop en in de
  keeperminuten, maar verplaatst geen bollen op de tekening.

---

## v0.19.2
- **Opgelost:** op het **velddiagram in het wedstrijdverslag** konden spelers boven elkaar belanden
  of naast hun positie zweven, vooral bij een wedstrijd met veel wissels én positiewisselingen.
- Het diagram toont voortaan de **startopstelling met enkel de wissels erop toegepast**: een
  invaller neemt de plaats in van wie eraf ging. **Positiewisselingen tellen niet meer mee** in de
  tekening — die blijven gewoon in het wedstrijdverloop staan en tellen ook nog altijd mee voor de
  keeperminuten. Let wel: verandert een speler tijdens het deel van doel via een positiewissel, dan
  blijft op het diagram de oorspronkelijke doelman op de doellijn staan; de juiste keeper vind je in
  het verloop en bij 'Keeper(s)'.
- **Opgelost:** bij een wedstrijd van **één deel** (zoals vrijwel alle tornooiwedstrijden) werd het
  diagram helemaal niet gereconstrueerd — het toonde de basisspelers op hun *eindpositie*, inclusief
  een speler die al lang gewisseld was. Daar kwamen de dubbele bollen het duidelijkst naar boven.
  Nu loopt ook dat geval via dezelfde reconstructie, op het scherm én in de PDF.
- **Opgelost:** alles wat bij de start van een deel tegelijk werd doorgevoerd (pauzewissels en
  pauze-positiewissels) kreeg hetzelfde tijdstip, waardoor de reconstructie van een vroeger deel die
  gebeurtenissen in de verkeerde volgorde terugdraaide. Dat is nu sluitend, wat ook de
  keeperminuten na zo'n pauze correcter maakt.

---

## v0.19.1
- **Nieuw:** in **'Ploeg bewerken'** geef je nu **zoveel trainers en ploegverantwoordelijken in als
  je wil**. De limiet van drie trainers is weg, en de ploegverantwoordelijke — tot nu één enkel
  veld — kreeg dezelfde behandeling. Vul een naam in en tik op **'+ Nog een trainer'** of
  **'+ Nog een ploegverantwoordelijke'** voor de volgende; met het rode kruisje haal je er één weg.
- **Nieuw:** ook de **ploegverantwoordelijken** kies je nu per wedstrijd en per tornooi met een
  aanvinklijst, net zoals de trainers sinds v0.19.0. Wie niet in de ploeg staat, typ je in het vrije
  veld eronder (meerdere namen mogen, gescheiden door een komma).
- Bij een nieuwe wedstrijd of een nieuw tornooi staat voortaan de **eerste trainer én de eerste
  ploegverantwoordelijke** van de ploeg aangevinkt. Voordien werden bij de ploegverantwoordelijke
  alle namen tegelijk overgenomen.
- In het ploegoverzicht worden trainers en ploegverantwoordelijken **genummerd** zodra er meer dan
  één is; bij precies één blijft het gewoon "Trainer" en "Ploegverantw.".
- Opnieuw **geen wijziging aan het datamodel**: meerdere ploegverantwoordelijken zitten
  komma-gescheiden in hetzelfde veld `responsible`, zoals de trainers in `trainer`. Bestaande
  ploegen, wedstrijden en tornooien blijven onveranderd leesbaar.

## v0.19.0
- **Nieuw:** een wedstrijd kan door **meer dan één trainer** begeleid worden. Waar vroeger één
  trainer uit een keuzelijst kwam, staat nu een **aanvinklijst** met de trainers van de ploeg: vink
  er zoveel aan als er die dag bij zijn. Eronder blijft één vrij veld voor iemand die niet in het
  ploegrooster staat (ook daar mogen meerdere namen, gescheiden door een komma).
- Dat geldt op de drie plaatsen waar je trainers ingeeft: de **nieuwe-wedstrijdwizard** (onder
  '+ Meer details'), **'Info bewerken'** bij een lopende of geplande wedstrijd, en **stap 1 van een
  tornooi**. Bij een tornooiwedstrijd zelf blijft het ongewijzigd: die neemt de trainers van het
  tornooi over, zoals voordien.
- In het verslag, de PDF en het tornooioverzicht staat het label op **"Trainers"** zodra er meer dan
  één is, en anders gewoon op "Trainer".
- Onder de motorkap verandert er **niets aan het datamodel**: meerdere trainers zitten als één
  komma-gescheiden tekst in hetzelfde veld. Bestaande wedstrijden en tornooien blijven dus
  onveranderd leesbaar, en er is geen migratie nodig.

## v0.18.6
- **Nieuw:** een **Agenda** op het startscherm van de ploeg, als brede tegel onder de vier andere.
  Daar staan wedstrijden **en** tornooidagen samen op één kalender — het enige scherm waar dat zo
  is. Tik op een tornooidag en je gaat naar het tornooi, tik op een wedstrijd en je gaat naar de
  wedstrijd. De blokken "Eerstvolgende wedstrijd", "Laatst gespeeld" en "Eerstvolgende tornooi"
  blijven gewoon staan; de agenda is er om verder vooruit te kijken.
- Van een tornooi staat enkel de **dag** in de agenda, niet elke wedstrijd ervan apart — anders zou
  één tornooidag de kalender vullen.
- Beide kalenders openen op de **huidige maand**, ook als je de vorige keer verder gebladerd had.

## v0.18.5
- **Nieuw:** de wedstrijden kunnen nu ook als **kalender** getoond worden. Bovenaan het scherm staat
  een schakelaar **Lijst · Kalender**; je keuze wordt onthouden.
- De kalender toont een maand met een stip per wedstrijd: oranje voor gepland, rood voor live en
  grijs voor gespeeld. Tik een dag aan en je ziet die wedstrijden eronder; tik je niets aan, dan
  staat de hele maand op volgorde onder de kalender. Met de pijltjes blader je door de maanden.
- Net als de lijst in dat scherm toont de kalender **enkel losse wedstrijden** — tornooien horen bij
  hun eigen scherm.

## v0.18.4
- **Nieuw:** per ongeluk op **"Wedstrijd starten"** getikt? In het livescherm staat nu onder de
  startknop **"Toch nog niet gestart"**, die de wedstrijd terugzet naar gepland. Ze is dan ook niet
  langer live zichtbaar voor kijkers. Voordien was zo'n misklik in de app niet meer terug te
  draaien — de enige uitweg was de wedstrijd uitspelen of afsluiten.
- De knop verschijnt **alleen zolang er echt niets gebeurd is**: geen enkel deel gelopen en geen
  enkele gebeurtenis gelogd. Daarna zou terugzetten speelminuten en gebeurtenissen in een halve
  toestand achterlaten, en weigert de app het ook als je het langs een omweg probeert.

## v0.18.3
- **Gewijzigd:** een gast die afmeldt, verdwijnt nu ook **uit de ledenlijst**. Tot nu toe bleef hij
  daar als naamloze kijker staan ("(naam nog niet gekend)") nadat zijn account al weg was — een
  regel die naar niets meer verwees. Zijn lidmaatschap, eventuele beheeraanvraag en persoonlijke
  index-records worden nu opgeruimd vlak vóór het account zelf, want daarna staan de
  beveiligingsregels geen enkele wijziging meer toe.
- Diezelfde opruiming gebeurde al bij **Account verwijderen** in Instellingen. Beide gebruiken nu
  één gedeelde routine, zodat ze niet uit elkaar kunnen groeien. Wedstrijden en spelers van de
  ploeg blijven onaangeroerd — die zijn van de anderen.

## v0.18.2
- **Gewijzigd:** een **gast wordt bij het afmelden ook verwijderd**, niet enkel afgemeld. Zijn
  anonieme account is daarna toch onbruikbaar — er hangt geen e-mailadres aan om mee terug te keren —
  en bleef tot nu toe als leeg account achter. Bij elke nieuwe kijker kwam er zo weer een bij.
  Dit gebeurt uitsluitend bij een gast: een gewoon account wordt gewoon afgemeld, nooit verwijderd.
  Lukt het verwijderen niet, dan volgt gewoon afmelden, zodat niemand op dat scherm blijft hangen.
- Dit hangt bewust aan de **afmeldknop**, niet aan het sluiten van de app: die signalen vuren ook
  als je even naar een andere app kijkt, en op een iPhone komt er bij het wegvegen vaak helemaal
  geen signaal. Een gast die de app wegveegt zonder af te melden, laat dus nog steeds een account
  achter — dat kan alleen aan de serverkant opgeruimd worden.

## v0.18.1
- **Opgelost:** de **logo's in de PDF waren onscherp**. Drie oorzaken, alle drie aangepakt:
  - De naam "Match Delegate" in de voettekst was een *afbeelding* van tekst, pal naast de scherpe
    lettertekst van de clubnaam ernaast. Nu staat daar het pictogram als beeld met de naam als
    echte tekst — even scherp als de rest, op elke zoomstand en bij elke printer.
  - Logo's werden in één keer van hun volle grootte naar het eindformaat verkleind. De app doet dat
    nu in halveringsstappen, waardoor randen scherp blijven in plaats van te vervagen.
  - De resolutie ging van vier naar acht beeldpunten per punt (≈576 dpi).
- **Opgelost:** een PDF was daardoor onnodig zwaar. jsPDF bewaart afbeeldingen standaard
  ongecomprimeerd — een logo van 320 bij 320 kostte zo 400 KB aan ruwe beeldpunten. Alle
  afbeeldingen worden nu samengeperst: een wedstrijdverslag ging van 500 naar **80 KB**, dus ook
  lichter dan vóór deze reeks, en dat mét de dubbele resolutie.

## v0.18.0
- **Nieuw:** er is nu een **merkje met de naam erin**, in de opmaak van de opstartanimatie: het
  pictogram met "Match Delegate" (en bij de hoge versie de groene balk en "Manage · Track · Share").
  Tot nu toe bestond het merk enkel als los pictogram zonder naam, of als naam op een donkere tegel —
  die tegel werkte nergens op een licht blad. Vier bestanden: liggend en staand, elk in een versie
  voor een lichte en een donkere ondergrond.
- **Gewijzigd:** in de **voettekst van beide PDF's** staat nu dat liggende merkje. De naam zit in het
  beeld, dus in het midden staat enkel nog de clubnaam, met rechts de paginanummering.
- **Gewijzigd:** de titelpagina van de **handleiding-PDF** draagt nu dat staande merkje, in plaats
  van de naam en de baseline als losse tekstregels.
- **Opgelost:** op het **gastmodus-scherm** stond "Gastmodus" in witte letters op een lichte
  achtergrond — onleesbaar. Dat scherm heeft nu dezelfde kop als het aanmeldscherm (het logo op de
  fotoachtergrond met de naam eronder), en "Gastmodus" staat als gewone titel in de kaart eronder,
  net als "Welkom" bij het aanmelden. Meteen ook de donkere tegel weg die daar als enige nog stond.
- **Gewijzigd:** het logo op het aanmeld- en gastscherm is iets groter (110 → 128 px).

## v0.17.9
- **Gewijzigd:** in beide PDF's staat het **clublogo nu linksboven**, op de plaats waar eerder het
  MatchDelegate-logo stond. Een wedstrijd- of tornooiverslag is een document van de club, dus die
  hoort er als eerste te staan. Heeft de club geen logo, dan begint de titel gewoon op de marge.
- **Gewijzigd:** het **app-logo verhuisde naar de voettekst**, die nu uit drie delen bestaat: links
  het logo (op dezelfde marge als het clublogo bovenaan), in het midden "Match Delegate · clubnaam",
  rechts de paginanummering. Daar staat de transparante versie van het logo — de vierkante tegel met
  donkere achtergrond woog op wit papier zwaarder dan de club zelf.
- **Gewijzigd:** "app created by Tim Buyse" staat niet meer in de voettekst.

## v0.17.8
- **Opgelost:** het **clublogo stond wazig in de PDF**. Het werd op 40 bij 40 pixels getekend voor
  een vak van 40 bij 40 punten — dat is 72 dpi, precies de resolutie waarop een logo vervaagt zodra
  je inzoomt of afdrukt. Nu krijgt het vier pixels per punt (160 bij 160, ≈288 dpi), in de
  wedstrijd-PDF én het tornooiverslag. Het MatchDelegate-logo ernaast ging in dezelfde beweging van
  96 naar 160 pixels.
- **Gewijzigd:** een clublogo wordt bij het uploaden bewaard op **maximaal 512 pixels** in plaats van
  256, zodat er marge is voor scherpe weergave. Valt de PNG te groot uit, dan verkleint de app hem
  eerst een stap (384, dan 256) voor ze naar JPEG overschakelt: een logo hoort zijn doorzichtige
  achtergrond te houden, anders krijg je een witte blokrand op een donkere ondergrond. **Heb je je
  clublogo al ingesteld? Laad het opnieuw op** — wat er nu staat is nog de oude, kleinere versie.

## v0.17.7
- **Gewijzigd:** in het tornooiverslag staan **speeltijd en fair-play nu in één tabel** in plaats van
  twee lijsten onder elkaar met dezelfde namen. Per speler staan beide gemiddelden naast elkaar:
  *Gespeeld · Totaal speelminuten · Gem. per gespeelde match · Gem. per selectie*. Zo zie je in één
  oogopslag het verschil tussen "hoe lang speelde hij als hij speelde" en "hoeveel kwam hij aan
  spelen over de hele dag". De lijst staat gesorteerd met de minste speeltijd per selectie bovenaan.
- Een beheerder kan speelminuten en fair-play nog altijd **apart** tonen of verbergen voor kijkers:
  de kolom "Gem. per selectie" hoort bij fair-play, de rest bij de speelminuten, en de tabel past
  zich aan naargelang wat zichtbaar is.

## v0.17.6
- **Nieuw:** wijzig je de standaardduur van een tornooi, dan vraagt de app of de **al geplande
  wedstrijden** mee moeten. Ze somt op welke wedstrijden nu een andere duur hebben, zodat je ziet wat
  je overschrijft. Lopende en gespeelde wedstrijden blijven altijd ongemoeid — daar zijn de blokken
  al afgewerkt.
- **Opgelost in het tornooiverslag (scherm en PDF):**
  - De tabel **Speeltijd over de dag** heeft duidelijke kolomkoppen die op één regel passen:
    *Gespeelde wedstrijden · Totaal speelminuten · Gem. per gespeelde match*. Voordien brak
    "Gem./match" middenin een woord af, en die kop verzweeg bovendien dat de deler het aantal
    **gespeelde** wedstrijden is. Alle cijferkolommen zijn nu rechts uitgelijnd, koppen inbegrepen.
  - In de **fair-play-tabel** stond onder de kop "In selectie" de tekst "2 van 3 gespeeld" — twee
    gegevens onder één kop, waarvan het gespeelde deel al in de tabel erboven staat. Er staat nu
    enkel *Aantal keer geselecteerd*, met het gemiddelde per selectie ernaast.
  - **Doelpunten en assists** staan elk op een eigen regel in plaats van achter elkaar.
  - De **wedstrijdduur** staat nu ook in de kop van het tornooiverslag, en de puntenzin eronder
    herhaalt het schema niet meer (dat staat één regel hoger al).
- **Opgelost:** bij een wedstrijd van **één blok** ontbrak de **bankregel** onder het velddiagram in
  de PDF, terwijl het scherm ze wel toonde. Dat trof net tornooiwedstrijden, die vrijwel altijd uit
  één blok bestaan.

## v0.17.5
- **Gewijzigd:** op het **velddiagram** staat nu de **voornaam met de eerste letter van de
  familienaam** ("Maxim B.") in plaats van de familienaam. Dat is hoe een ploeg elkaar noemt, en op
  een jeugdploeg herken je zo sneller wie waar staat. Geldt overal waar het veld getekend wordt: in
  de app, in de wizard, in het verslag en in de PDF, inclusief de bankregel eronder en het naampje
  van wie inviel. Hebben twee spelers dezelfde voornaam én dezelfde beginletter (Lars Marysse naast
  Lars Meersman), dan komen er letters bij tot ze verschillen: "Lars Ma." en "Lars Me.".
- In **tabellen en lijsten** verandert er niets: de selectie, de spelerstabel, de doelpunten, de
  tijdlijn en de notities houden overal de volledige naam.
- **Nieuw:** de puntenverdeling van een tornooi kan een **gelijkspel met doelpunten anders belonen
  dan een 0-0**. Er staan nu vier vakjes (winst · gelijk mét doelpunten · gelijk 0-0 · verlies) en
  het verslag toont dan bijvoorbeeld "3/2/1/0". Vul je bij allebei hetzelfde in, dan blijft alles
  zoals het was en staat er gewoon "3/1/0". Bestaande tornooien rekenen ongewijzigd verder: een
  ontbrekende 0-0-waarde volgt vanzelf de gewone gelijkspelwaarde.

## v0.17.4
- **Nieuw:** een tornooi bepaalt nu ook de **standaardduur van zijn wedstrijden** — aantal blokken en
  duur per blok, naast het type wedstrijd dat er al stond. Dat is het principe van een tornooi: alle
  wedstrijden van de dag duren even lang, dus geef je het één keer in. Elke nieuwe wedstrijd neemt
  het over, met onder de velden de vermelding wat de standaard van de dag is — ook onder het
  **format** (8v8 bijvoorbeeld), dat al werd overgenomen zonder dat je zag waar het vandaan kwam;
  wijkt één wedstrijd af
  (een langere finale bijvoorbeeld), dan pas je dat gewoon in die wedstrijd aan. De duur staat ook op
  de tornooipagina en in het tornooiverslag.
- Tornooien van vóór deze versie hebben nog geen standaardduur en vallen terug op **1 blok van 20
  minuten** — exact wat de app tot nu toe bij elke nieuwe tornooiwedstrijd invulde, dus daar verandert
  niets aan. Zodra je zo'n tornooi bewerkt en opslaat, ligt de standaard vast.

## v0.17.3
- **Gewijzigd:** het label **"Ploegverantwoordelijke" heet in de infolijstjes overal "Ploegverantw."**,
  zoals het al stond in het wedstrijdverslag. Het stond nog voluit op de tornooipagina, in het
  tornooiverslag, in de geplande wedstrijd en in het ploegscherm, waar het voluit tegen de naam
  ernaast botst. In de invulvelden blijft het woord voluit staan — daar is plaats genoeg.

## v0.17.2
- **Opgelost:** **trainer en ploegverantwoordelijke van een tornooiwedstrijd komen nu van het tornooi
  zelf.** Ze werden bij het aanmaken van de wedstrijd één keer overgenomen, dus wie ze nadien in het
  tornooi wijzigde, zag dat in geen enkele wedstrijd terug — en via "Info bewerken" kon je ze per
  wedstrijd nog eens anders zetten ook. Op een tornooidag zijn ze voor alle wedstrijden dezelfde: je
  geeft ze één keer in bij het tornooi, en elke wedstrijd, elk verslag en elke PDF volgt. In "Info
  bewerken" staan ze bij een tornooiwedstrijd nu als leesregel, net zoals de locatie. Bestaande
  tornooiwedstrijden zijn meteen mee — er verandert niets aan de bewaarde gegevens.
- **Opgelost:** **"Gebruik als template" verdwijnt bij een tornooiwedstrijd.** Die knop maakte een
  losse wedstrijd zonder tornooi, wat op een tornooidag nooit de bedoeling is. In de plaats staat er
  nu **"Kloon als nieuwe tornooiwedstrijd"**, dezelfde actie als op de tornooipagina, zodat je er niet
  meer voor terug moet.
- **Opgelost:** bij het **bewerken** van een wedstrijd of tornooi heette de tweede knop nog altijd
  "Plannen zonder selectie" of "Opslaan zonder selectie", ook als er al lang een selectie ingevuld was.
  Er staat nu gewoon **"Opslaan"**.
- **Opgelost:** **"Gebruik als template" bij een gewone wedstrijd nam de opstelling niet mee.** De
  kloon viel altijd terug op de eerste formatie en opende met een leeg veld. Nu blijven formatie,
  posities, kapitein en gastlabels behouden, en spelers die deze wedstrijd niet meededen staan meteen
  in de lijst in plaats van enkel als "gast" toevoegbaar te zijn.

## v0.17.1
- **Gewijzigd:** de **QR-code van een uitnodiging wordt nu op het toestel zelf getekend** in plaats van
  opgehaald bij een externe dienst. Die dienst werkte niet zonder internet — net aan de zijlijn waar je
  iemand wil laten aansluiten — en viel tijdens het testen ook effectief een keer weg. Bovendien ging de
  uitnodigingslink, mét de geldige toegangscode, mee naar die server. De code is nu een scherpe tekening
  in plaats van een afbeelding, werkt offline, en als het tekenen toch mislukt blijft de bestaande
  terugval met code en link staan.
- **Nieuw:** de **onderhoudsmodus vraagt bevestiging bij het aanzetten**. Die ene tik sloot de app voor
  alle ploegen en alle kijkers, ook tijdens een lopende wedstrijd, en was de enige zware actie zonder
  drempel — een kijker verwijderen vroeg wel bevestiging, een ploeg verwijderen zelfs het wachtwoord.
  Uitzetten herstelt alles en blijft dus één tik.
- **Gewijzigd:** "Ploeg verwijderen" in het beheerscherm was een klein tekstlinkje, terwijl dezelfde
  actie in het tornooischerm een volwaardige knop is. Nu ook hier een echte rode knop.

## v0.17.0
- **Nieuw:** de **donkere modus kan de instelling van je toestel volgen**. In Instellingen staan nu drie
  keuzes: altijd licht, altijd donker, of "volg toestel", met de huidige stand van het toestel erbij
  vermeld. Altijd licht blijft bewust de standaard: wie de app enkel opent om mee te kijken, mag niet
  plots een ander uiterlijk krijgen omdat zijn telefoon op donker staat. Zet je toestel 's avonds
  vanzelf om, dan schakelt de app meteen mee, zonder herstart.
- **Opgelost:** in het selectiescherm zaten **Basis/Wissel/NB** tegen elkaar aan, waardoor een tik die
  een paar pixels afweek op de buurknop landde. Het zijn nu drie losse knopjes met ruimte ertussen; die
  ruimte komt uit een smaller rugnummervakje, zodat de rij niet breder wordt. Dezelfde knoppen stonden
  ook op een harde witte achtergrond en gaven in donkere modus witte blokken.
- **Opgelost:** de **verwijderknop bij een gebeurtenis was te klein** voor wat hij doet — tijdens een
  lopende wedstrijd haalt hij een speler van het veld of gooit hij een geplande wissel weg. Hij is
  merkbaar groter, net als de bewerkknop ernaast.
- **Gewijzigd:** in Instellingen werd "Ploeg uitnodigen, leden beheren of verwijderen" duidelijker als
  "Kijkers uitnodigen, beheren of verwijderen".

## v0.16.3
- **Opgelost:** de **ploegnaam werd in de kopbalk afgekapt** op courante telefoonbreedtes — op een smal
  scherm zelfs tot "U1...". De clubnaam onder de ploegnaam verschijnt nu pas op bredere schermen (hij
  staat toch voluit onderaan), het clublogo is iets kleiner en de naam krijgt alle ruimte die overblijft.
- **Opgelost:** op het **opstellingsveld in de wizard** werden lange familienamen afgekapt
  ("Franciszek Dabrow…"). Daar staat nu, net als op het live-veld en in het wedstrijdverslag, enkel de
  achternaam, met een initiaal erbij als twee spelers dezelfde achternaam hebben.
- **Opgelost:** na **"Plannen zonder selectie"** verdwenen "+ Speler van andere ploeg" en "+ Losse
  speler" uit het selectiescherm, waardoor je achteraf geen gastspeler meer kon toevoegen. Die knoppen
  blijven nu staan; enkel bij een tornooiwedstrijd zijn ze verborgen, want daar komen gasten via de
  tornooiselectie binnen.

## v0.16.2
- **Opgelost:** speelminuten werden op sommige plaatsen **afgekapt** en op andere **afgerond**.
  Daardoor stond dezelfde speler in het wedstrijdverslag op 9' en in het dagoverzicht van het tornooi
  op 10', las een wissel op exact 4 minuten als "3' · 20%" (20% van 20 min is 4') en stond in de
  statistieken "47' · gem. 48'/match". Alles rondt nu af, dus elk getal klopt met het getal ernaast.
  Geldt voor het verslag, het livescherm, de wissel- en pauzeschermen, beide PDF's, de CSV en de
  statistieken.
- **Opgelost:** in het tornooiverslag stond bij fair-play "1/3 **in selectie**", terwijl dat cijfer
  het aantal **gespeelde** wedstrijden is — wie de hele dag in de selectie zat maar één keer speelde,
  las dat als "ik stond er maar één keer bij". Er staat nu "1/3 gespeeld", net zoals in de PDF en in
  de seizoensstatistieken. Het gemiddelde ernaast blijft bewust per **selectie** gerekend: dat is net
  wat fair-play meet.

## v0.16.1
- **Gewijzigd:** de regel voor rugnummers is nu simpel: **een nummer wordt getoond als die speler er
  een heeft**. Het vinkje bij de ploeg regelt enkel het rooster (de kolom, de invoervakjes, sorteren
  op nummer) en of een *nieuwe* wedstrijd of tornooiselectie nummers overneemt. Een wedstrijd die al
  gespeeld is, draagt haar eigen nummers en blijft die tonen — dat is de waarheid van dát verslag.
  Daarmee is de aanpak van v0.16.0 teruggedraaid.
- **Nieuw:** knop **Rugnummers** op het wedstrijdverslag. Daar pas je de nummers van een afgewerkte
  wedstrijd aan of wis je ze in één tik ("Alle nummers wissen"). Bewust een apart venster: via
  "Spelers bewerken" kan je ook spelers verwijderen en lijnen wijzigen, en dat wil je op een
  gespeelde wedstrijd niet, want de events en statistieken hangen eraan.
- **Gewijzigd:** **élke spelerslijst staat nu alfabetisch op familienaam** — de speelminuten in het
  verslag, de spelerstabel in de PDF, de CSV, de bank bij de voorbereiding, "op het veld" en "bank"
  in het livescherm, en de spelersnotities. "Sorteer op naam" bij een ploeg sorteerde op *voornaam*
  en doet dat nu ook op familienaam. Klassementen (topschutters, meeste minuten, fair-play) en de
  bank in de pauze-opstelling ("minst gespeeld eerst") houden hun eigen orde.
- **Nieuw:** de spelerslijst van een ploeg is sorteerbaar op de drie kolommen die er staan: nummer,
  naam en voorkeurspositie. Op positie volgt hij de vaste volgorde Keeper → Spits, niet de alfabetische:
  zo leest die lijst als een opstelling.
- **Opgelost:** "Posities herplaatsen" stond op elk verslag, maar weigert zodra er een wissel of
  positiewissel gelogd is — bij een echt gespeelde wedstrijd was het dus een knop die enkel een
  foutmelding gaf. Ze heet nu **"Startopstelling herplaatsen"** en verschijnt enkel als het ook kan;
  anders staat er een regel die naar "Positiewissel" verwijst.
- **Opgelost:** in de spelersnotities stonden "#1", "#2" voor de namen, ook bij een ploeg zonder
  rugnummers.

## v0.16.0
Aanpak "geen rugnummers = nergens rugnummers, ook met terugwerkende kracht". **Teruggedraaid in
v0.16.1**: ze botste met de mogelijkheid om per wedstrijd tóch een nummer in te vullen (geleende
truitjes), want dat invoerveld werd dan een dode belofte.

## v0.15.0
- **Nieuw:** **rugnummers zijn optioneel per ploeg** — vinkje "Vaste rugnummers gebruiken" in het
  spelersbeheer. Bij jeugdploegen zijn vaste nummers vaak niet de norm. Staat het uit, dan verdwijnen
  de kolom Rugnr, de invoervakjes, de waarschuwing voor dubbele nummers en "sorteer op nummer", en
  neemt een nieuwe wedstrijd of tornooiselectie geen nummers meer over uit het rooster. Uitzetten
  **wist niets**: zet je het later weer aan, dan staat alles er nog. Per wedstrijd een nummer
  invullen blijft altijd mogelijk.
- **Opgelost:** een leeg rugnummer werd overal als **"?"** getoond. Nu verdwijnt het hele bolletje
  als er geen nummer is (een leeg gevuld rondje leest als een fout), en toont een spelerknop de naam
  groot i.p.v. een nummer.
- **Gewijzigd:** de bol op het velddiagram toont **enkel het positienummer**, ook in de PDF. Voordien
  viel hij bij een ontbrekend positienummer terug op het rugnummer, wat twee soorten cijfers door
  elkaar haalde.
- **Opgelost:** in de PDF's valt de kolom "#" weg als geen enkele speler van die wedstrijd een nummer
  heeft. De CSV houdt bewust zijn kolom "Nummer" met lege cellen: een export met een vaste
  kolomindeling blijft importeerbaar.

## v0.14.2
Laatste ronde uit de doorlichting van de tornooimodule — **daarmee is die volledig afgewerkt**.
- **Opgelost:** een speler die je pas later aan de tornooiselectie toevoegde, stond in de verslagen
  van de wedstrijden van vóór dat moment bij "niet geselecteerd". De app onthoudt nu wanneer iemand
  bij de selectie kwam.
- **Opgelost:** de kapitein ging verloren bij "Kloon als nieuwe wedstrijd".
- **Opgelost:** een tornooi dat (nog) niet gevonden werd, gaf een kale "Niet gevonden"-melding zonder
  weg terug; nu een echte lege staat met een knop naar de lijst.
- **Opgelost:** twee naamgenoten in dezelfde ploeg werden in de dagselectie samengevoegd tot één
  speler.
- **Opgelost:** stond iedereen op niet beschikbaar, dan kwam je in een selectiescherm zonder één
  speler terecht.
- **Opgelost:** een bewust leeggemaakt rugnummer viel bij het herbewerken van een tornooi terug op
  het nummer uit het rooster.
- **Verbeterd:** vierde groep "Niet geselecteerd" ook op de tornooipagina, clean sheets bij de
  cijfers bovenaan, de voetnoot over de scorevolgorde ook op het scherm, geen lege "0/0/0"-regel meer,
  het ploeg-label in de PDF-kop, "Tornooilocatie" in de CSV, en de tornooi-PDF is merkbaar sneller
  (de iconen worden één keer omgezet i.p.v. bij elke wedstrijd).
- **Opgelost:** een gast zag starttegels die voor hem toch niet werken; die zijn nu weg.

## v0.14.1
- **Opgelost:** het tornooiverslag verest zich nu ook wanneer een medebeheerder tijdens de dag iets
  wijzigt — voordien bleef je naar de oude cijfers kijken tot je het scherm verliet.
- **Opgelost:** het deelbericht meldt nu of er nog wedstrijden **niet afgewerkt** zijn. "1W · 1G · 1V"
  las in de ploeggroep anders als het volledige tornooi.
- **Opgelost:** een wedstrijd die je via "Snel resultaat" invoerde (score zonder speeltijd) verlaagde
  het fair-play-gemiddelde van iedereen. Zulke wedstrijden tellen nu niet meer mee in dat gemiddelde,
  maar wél als "in de selectie".
- **Opgelost:** de wedstrijden in de tornooi-PDF zijn doorlopend genummerd over de hele dag, gelijk
  aan wat op het scherm staat.
- **Opgelost:** wie je via "Spelers bewerken" aan een tornooiwedstrijd toevoegt, komt nu ook in de
  **tornooiselectie** van die dag — anders kreeg hij speelminuten zonder in de selectie te staan.
- **Opgelost:** een gastspeler verloor zijn label "gast" bij het klonen of herbewerken van een
  wedstrijd.
- **Opgelost:** bij een tornooiwedstrijd stond nog een thuis/uit-keuze; een tornooi is neutraal
  terrein, dus daar staat nu gewoon de locatie.
- **Opgelost:** koos je bij een tornooiwedstrijd "2 helften" na eerder 20 minuten, dan werd dat stil
  2 × 20 minuten. En het veld voor een vrije duur toont nu het ingevulde getal i.p.v. leeg "Vrij…".
- **Opgelost:** de wizard van een tornooiwedstrijd bracht je bij het teruggaan naar het startscherm
  i.p.v. naar het tornooi, en vroeg niets bij het verlaten van half ingevulde gegevens. Bij het
  bewerken van een tornooi vraagt de app dat nu enkel als er écht iets gewijzigd is.

## v0.14.0
- **Nieuw:** de **voorkeurspositie** van een speler is fijner geworden: Keeper, Verdediger (links,
  centraal, rechts), Middenvelder (verdedigend, centraal, aanvallend), Vleugelspeler (links, rechts)
  en Spits. Voordien was het de linienaam met enkel bij de verdediging een kant. Oude waarden blijven
  leesbaar en worden automatisch omgezet ("Aanval" wordt Spits — wie eigenlijk vleugelspeler is, zet
  je zelf om).
- **Verbeterd:** **Auto-plaats** gebruikt die verfijning. Een uitgesproken keuze (links, rechts,
  verdedigend, aanvallend) krijgt eerst zijn plek en "centraal" vult op — voordien bepaalde de
  volgorde in de spelerslijst waar iemand belandde. Bij een formatie met één spitspositie schuift een
  vleugelspeler naar de breedste vrije middenveldplek i.p.v. de spits te verdringen.
- De vier linies (Doel, Verdediging, Middenveld, Aanval) blijven ongewijzigd: formaties, het
  velddiagram en "posities per linie" in de statistieken werken zoals voordien.

## v0.13.0
- **Nieuw:** **filter op soort wedstrijd** in de statistieken én in het detail van een speler: alle
  wedstrijden (standaard), competitie, vriendschappelijk, beker of andere. De keuze geldt op beide
  schermen, zodat wie naar de bekerwedstrijden kijkt en dan op een speler tikt, daar hetzelfde ziet.
- **Nieuw:** het **seizoen staat nu altijd bovenaan** de statistieken, ook als er maar één seizoen
  is — dezelfde balk als in het spelerdetail. Deze cijfers gelden altijd over één seizoen, en zonder
  die regel leken ze over alles te gaan.
- **Opgelost:** een wedstrijd zonder datum werd door de alfabetische sortering het standaardseizoen,
  waardoor de statistiekenpagina leeg leek. "Onbekend" staat nu achteraan.
- **Opgelost:** het kadertje **Tornooien** in het spelerdetail was onbereikbaar wanneer een tornooi
  vóór de eerste wedstrijd van dat seizoen viel: dat seizoen bestond dan niet in de kiezer.

## v0.12.2
- **Opgelost:** **Wedstrijd heropenen** voegde altijd een deel toe. Sloot je per ongeluk te vroeg af,
  dan kreeg je een fantoomdeel in het verslag. De app vraagt nu waarom je heropent: *verkeerd
  afgesloten* hervat het laatste deel (zonder extra deel, en de tijd tussen het foute afsluiten en nu
  telt niemand als speeltijd), *verlenging* voegt een deel toe, en *nooit gestart* zet de wedstrijd
  terug op gepland.
- **Opgelost:** een wedstrijd die nooit gestart is, kon je stil afsluiten op 0-0; nu vraagt de app
  eerst, met de veilige uitweg vooraan.
- **Verbeterd:** de waarschuwing "ben je vergeten af te sluiten?" hangt nu aan de **lengte van het
  blok** (een kwart ervan, minimaal 3 minuten) i.p.v. aan een vaste 10 minuten. Bij blokken van 20
  minuten kon je zo 9 minuten te laat afsluiten — 45% extra speeltijd voor iedereen op het veld —
  zonder één waarschuwing.

## v0.12.1
- **Gewijzigd:** een tornooi hoort bij de ploeg waarin je het aanmaakt, dus die ploeg staat er nu als
  **vaste regel** i.p.v. als keuzelijst. Bij een bestaand tornooi was wisselen zelfs verkeerd: de al
  aangemaakte wedstrijden bleven bij de oude ploeg staan.
- **Opgelost:** kende de app het rooster van de ploeg even niet (bv. nog niet gesynchroniseerd), dan
  kon het bewaren van een tornooi de hele dagselectie **inclusief de redenen van afwezigheid** wissen,
  ook in de cloud. Nu blijft een bestaande selectie staan en zegt de app wat er scheelt.
- **Opgelost:** een speler die je tijdens de dag als afwezig markeerde, kon via het ongedaan maken van
  een actie of via de wisselknop tóch weer op het veld belanden.
- **Opgelost:** "ook niet beschikbaar voor de rest van het tornooi" deed stil niets bij een gastspeler
  of bij iemand die de ploeg intussen verliet; nu krijg je een eerlijke melding.

## v0.12.0
- **Opgelost (privacy):** wie **niet beschikbaar** was en **waarom** ("ziek", "blessure") stond in het
  deel van de tornooigegevens dat elk ploeglid kan lezen — ook een kijker of een gast, rechtstreeks
  uit de databank en dus buiten de app om. Voor minderjarigen is dat het gevoeligste stukje gegevens
  in de app. Dat deel verhuist nu naar hetzelfde beheerder-only pad als de wedstrijdnotities. Wat een
  kijker mag zien blijft ongewijzigd: wie meegaat is zichtbaar, wie niet gekozen of niet beschikbaar
  was niet. Bestaande tornooien worden automatisch omgezet.

## v0.11.3
- **Nieuw:** onderaan het tornooiverslag en het wedstrijdverslag staat nu voor beheerders een regel
  die zegt **wat een kijker daar níet ziet**, met een knop naar Statistieken om het aan te passen.
  Sinds v0.11.2 bepalen die oogjes ook de verslagen, maar in het verslag zelf was daar niets van te
  merken. Staat alles publiek, dan zegt de regel dat het verslag volledig zichtbaar is. Kijkers zien
  deze regel niet.

## v0.11.2
- **Opgelost:** je keuzes over wat kijkers mogen zien (de oogjes bij de statistieken) golden **niet**
  in het tornooiverslag en het wedstrijdverslag. Een ouder-kijker zag daar dus de speelminuten per
  speler, de rangschikking "wie speelde het minst", de kaarten en de volledige selectie met wie
  afwezig was en waarom — precies wat je in Statistieken had uitgezet. Die verslagen volgen nu
  dezelfde keuzes, op het scherm én in de PDF's (die een kijker kan downloaden). **Wie meegaat of
  meespeelde blijft altijd zichtbaar**; wie niet gekozen werd of niet beschikbaar was, volgt je
  keuze. Zet je een sectie publiek, dan verschijnt ze ook in de verslagen. Notities blijven zoals
  altijd enkel voor beheerders.
- **Opgelost:** een clubbeheerder die geen lid is van een ploeg, kon stil zonder beheerknoppen komen
  te zitten: zijn rechten hingen aan één gegevensoproep die na 4 seconden opgaf, zonder melding, en
  alleen een herstart hielp. De app probeert nu drie keer, onthoudt bij welke club een ploeg hoort
  (zodat je rechten de volgende keer meteen goed staan, ook bij een trage verbinding) en zegt het
  eerlijk als het echt niet lukt.

## v0.11.1
- **Opgelost:** beheer je meerdere ploegen, dan toonde de tornooilijst ook de tornooien van je
  **andere** ploeg. Ze waren daar zelfs bewerkbaar, en bij opslaan belandde die gegevens onder de
  ploeg die op dat moment actief was. De lijst laat nu enkel nog de tornooien van de actieve ploeg
  zien. Tornooien die (nog) bij geen enkele ploeg horen — pas aangemaakt, of van vóór de cloud —
  blijven zichtbaar, zodat er niets onbereikbaar wordt; die worden wel enkel lokaal bewaard en de app
  meldt dat.

## v0.11.0
- **Opgelost:** iemand als **niet aanwezig** markeren terwijl hij al gespeeld had, wiste stil zijn
  speelminuten — terwijl zijn doelpunten uit diezelfde wedstrijd wél bleven staan, er geen enkel
  event gelogd werd, er geen vervanger gevraagd werd (je speelde dus met 7 verder) en hij in het
  verslag nog op zijn positie op het veld stond. "Niet aanwezig" is bedoeld voor wie niet opdaagt,
  en dat blijft ongewijzigd. Maar staat of stond de speler op het veld, dan stelt de app nu eerst
  **"Blessure / verlaat het veld"** voor: die stopt zijn teller op het juiste moment (zijn 15
  gespeelde minuten blijven dus bewaard), logt een event en biedt meteen een vervanger aan. Wie hem
  écht per ongeluk in de selectie had gezet, kan nog altijd kiezen voor "Toch niet aanwezig", nu met
  de vermelding hoeveel minuten daarmee gewist worden.
- **Nieuw:** bij een tornooiwedstrijd kan je iemand in één beweging **ook voor de rest van het
  tornooi** op niet beschikbaar zetten. Voordien was zo'n afmelding enkel voor die ene wedstrijd:
  wie na wedstrijd 2 naar huis ging, stond in wedstrijd 4 automatisch weer in de basis en kreeg
  minuten toegeschreven die hij niet speelde.
- **Verbeterd:** de schermafbeeldingen in de handleiding waren te groot — ze werden zelfs opgeblazen
  tot boven hun eigen formaat, wat ze ook onscherp maakte. Ze staan nu op maximaal 300 px, en waar
  een pagina twee afbeeldingen heeft, komen die op een breed scherm naast elkaar (die pagina's zijn
  daardoor ongeveer 40% korter). Op een telefoon verandert er niets; inzoomen kan gewoon met een
  pinch.

## v0.10.0
Tweede ronde uit de doorlichting van de tornooimodule, plus één nieuwe functie die er tijdens het
nakijken uit voortkwam.
- **Nieuw: gastspelers in de tornooiselectie.** Je kan nu een **speler van een andere ploeg** of een
  **losse speler** toevoegen aan de selectie van een tornooi — dat kon voordien alleen per wedstrijd.
  Zo'n gast staat apart onder "Gastspelers" met zijn herkomst erbij, en verschijnt overal als
  "(gast · U11B)": in de dagselectie, het tornooiverslag, het deelbericht en beide PDF's. Hij blijft
  bewaard als je het tornooi later opnieuw opent, en zijn gastlabel gaat mee bij het toevoegen en
  klonen van wedstrijden. Voordien moest je zo iemand ofwel in je ploegkern zetten (waar hij dan in
  je seizoenscijfers bleef staan), ofwel per wedstrijd toevoegen, waarna hij in de speeltijd stond
  maar in geen enkele selectielijst.
- **Opgelost:** een tornooi bewerken liet spelers vallen die **niet meer in de ploegkern** stonden —
  bijvoorbeeld iemand die de ploeg verliet — terwijl zijn minuten en doelpunten in hetzelfde verslag
  bleven staan. Die spelers blijven nu in de dagselectie.
- **Opgelost:** "Selectie & opstelling" liep **vast** als er minder spelers meegingen dan het veld
  vraagt. Met 7 beschikbare spelers voor 8v8 bleef er "Kies exact 8 basisspelers (nu 7)" staan,
  zonder uitweg. Nu vraagt de app of je met 7 verder wil en blijft er simpelweg een positie leeg.
  Meer spelers opstellen dan het veld toelaat, blijft uiteraard geweigerd.
- **Opgelost:** een wedstrijd die je **vergeet af te sluiten** liet zijn klok gewoon doorlopen, zodat
  elke basisspeler er na twee uur ~140 minuten bij kreeg en de speeltijdtabel van de dag onbruikbaar
  werd. Drie dingen zijn aangepast: start je een volgende wedstrijd terwijl er nog een loopt, dan
  waarschuwt de app met het startuur erbij en kan je die eerst afsluiten; het correctieveld stelt bij
  een duidelijk vergeten klok de **voorziene** blokduur voor in plaats van de verstreken tijd (wie
  gewoon bevestigde, zette voordien die 140 minuten vast); en op het homescherm komt een melding met
  een afsluitknop zodra een wedstrijd een half uur voorbij zijn voorziene einde nog openstaat.

## v0.9.3
Eerste ronde uit de grondige doorlichting van de tornooimodule, vóór de veldtest van 16 augustus.
Dit zijn de drie zwaarste punten:
- **Opgelost:** een tornooi verwijderen maakte al zijn wedstrijden **onvindbaar**. Ze bleven wel
  bewaard, maar verdwenen uit de wedstrijdenlijst, van het homescherm en uit de statistieken —
  terwijl de bevestiging beloofde dat ze zouden blijven. Nu kan een tornooi met wedstrijden niet
  meer zomaar verwijderd worden: verwijder die eerst, of kies uitdrukkelijk **"Wedstrijden meteen
  ook verwijderen"**. Die weg vraagt je wachtwoord, waarschuwt dat het onomkeerbaar is, en bewaart
  eerst een back-up (met de notities en de volledige tornooigegevens) die de app-eigenaar kan
  terugvinden. Lukt die back-up niet, dan wordt er niets verwijderd.
- **Opgelost:** tornooien konden **stil verloren gaan**. Ze werden als één geheel naar de cloud
  geschreven en bij het terugkomen zonder meer over je eigen versie gekopieerd. Wie zonder
  verbinding een selectie of eindstand aanpaste en de app sloot vóór de synchronisatie, zag dat
  werk verdwijnen; en twee mensen die elk een tornooi toevoegden, wisten elkaars tornooi. Nu wordt
  elk tornooi apart bewaard en behoudt de app de recentste versie. *(Twee mensen die op hetzelfde
  moment hetzelfde tornooi bewerken: daar geldt nog steeds dat de laatste het haalt — zelfde
  afspraak als voor de klok tijdens een wedstrijd: laat één persoon registreren.)*
- **Opgelost:** bij een wedstrijd van **één blok** maakte "Wedstrijdinfo bewerken" er stil **3 delen**
  van, ook als je alleen het uur of de tegenstander aanpaste. Na 20 minuten kwam er dan "Einde
  deel 1" in plaats van "Einde match", verscheen de pauzewissel en bleef de wedstrijd op "live"
  staan (en dus buiten het tornooiverslag). De keuze **"1 blok"** staat nu ook in dat scherm.
- **Nieuw:** je kan een gewone wedstrijd nu ook in **één blok** laten spelen; dat kon voordien
  alleen bij een tornooiwedstrijd.

## v0.9.2
Naar boven gekomen bij het nalezen van de eerste echte PDF's:
- **Opgelost:** bij een wedstrijd van één blok stond er **"1 delen × 20 min"** in de PDF. Nu "1 deel".
- **Opgelost:** in de wedstrijd-PDF stond de **locatie twee keer** (in de datumregel én als "Locatie:"
  in de inforegel). Bij een tornooiwedstrijd zijn die immers gelijk; ze staat er nu één keer.
- **Verbeterd:** het tornooiblok in de wedstrijd-PDF herhaalde datum, locatie, format, trainer en
  ploegverantwoordelijke die al bovenaan stonden. Er blijft nu over wat het écht toevoegt:
  "Wedstrijd 3 van 4", de eindstand, de puntenverdeling en de dagselectie. Wijkt de datum of locatie
  van het tornooi af van die van de wedstrijd (bv. een verplaatste wedstrijd), dan komt ze er wel bij.
- **Opgelost:** in de tabel Uitslagen van de tornooi-PDF had de W/G/V-kolom geen kop, en met een kop
  wikkelde die over twee regels. De kolom is nu breed genoeg en heet **W/G/V**; de uitleg eronder is
  ingekort tot "Bij een tornooi staat de eigen ploeg altijd eerst."

## v0.9.1
- **Nieuw:** je kan de **puntenverdeling per tornooi zelf ingeven** — winst / gelijk / verlies, in de
  tornooi-info (stap 1 van de wizard), zowel bij het aanmaken als achteraf, bijvoorbeeld samen met de
  eindstand. Standaard 3/1/0, dus bestaande tornooien veranderen niet. Het verslag rekent ermee en
  noemt het schema erbij ("3 punten volgens 2/1/0"), op het scherm, in de PDF en in het deelbericht.
  Zet je alle drie op 0, dan verdwijnt de puntenregel volledig — voor een tornooi waar niet op punten
  gespeeld wordt. Wijkt het schema af van 3/1/0, dan staat het ook op de tornooipagina.
- **Opgelost:** bij een wedstrijd van **één** deel nam het velddiagram in de PDF een volledige pagina
  in. De eerste pagina bleef daardoor zo goed als leeg (enkel de info), de kop "Opstelling" stond
  alleen op een pagina en het veld kwam er onnodig groot achteraan. Oorzaak: bij één diagram was er
  geen tweede kolom die de hoogte begrensde, dus volgde die uit de volledige paginahoogte. Het veld
  vult nu de ruimte die op die pagina nog over is (met een bovengrens van iets meer dan een halve
  pagina), zodat de info en het veld samen op één pagina staan en de tabellen erna doorlopen. Is er te
  weinig ruimte over voor een leesbaar veld, dan begint het op de volgende pagina met die maat.
  Resultaat voor het testtornooi: een wedstrijdverslag gaat van 5 naar 3 pagina's en de tornooi-PDF
  van 19 naar 10. Wedstrijden met meerdere delen (twee of meer diagrammen) blijven ongewijzigd.

## v0.9.0
- **Nieuw: tornooiverslag als PDF.** In het tornooiverslag staat naast "Delen" nu een knop **PDF**.
  Die maakt hetzelfde dagoverzicht als op het scherm, in dezelfde opmaak als de wedstrijd-PDF: kop met
  clublogo's, dagresultaat, alle uitslagen met doelpuntenmakers, de dagselectie in vier groepen, een
  tabel speeltijd (met "2 van de 3" en de afmeldingen), een fair-play-tabel, doelpunten en assists,
  keeper(s) met clean sheets en kaarten. **Daarachter volgt elk wedstrijdverslag apart**, in volgorde
  en elk op een nieuwe pagina, met een kop "Wedstrijd 2 van 3", de uitslag en de wedstrijdinfo — dus
  zonder de tornooi-informatie te herhalen. Eén document met alles van die dag.
  Bestandsnaam: `datum_tornooinaam_tornooiverslag.pdf`.
- Intern: de wedstrijdsecties van de PDF (selectie, opstelling per deel, tussenstand, statistieken,
  keeper(s), spelers, foto's, notities, tijdlijn) zitten nu in één functie die zowel de losse
  wedstrijd-PDF als de tornooi-PDF gebruikt, met een gedeelde opmaaklaag (marges, sectiekoppen,
  tabellen, voettekst). Zo blijven beide PDF's automatisch hetzelfde ogen.
- **Nieuw:** de **wedstrijd-PDF van een tornooiwedstrijd** begint nu met een sectie **Tornooi**: naam,
  "Wedstrijd 2 van 4", datum, locatie, format, trainer, ploegverantwoordelijke, eindstand, en de
  dagselectie (geselecteerd · niet geselecteerd · niet beschikbaar). Een PDF wordt los doorgestuurd,
  dus die informatie hoort erin — op het scherm blijft ze op de tornooipagina staan. In het verslag op
  het scherm staat nu ook een regel **Tornooi** met de naam.
- **Nieuw:** de PDF gebruikt nu **dezelfde icoontjes als het scherm** in de volledige tijdlijn en bij
  de doelpunten in "Tussenstand per deel". De echte app-iconen worden daarvoor omgezet naar kleine
  afbeeldingen (jsPDF kan geen SVG tekenen), dus scherm en PDF blijven gelijk.

## v0.8.3
- **Verbeterd:** in het verslag (en de PDF) van een **tornooiwedstrijd** stond de volledige selectie
  nog eens opgesomd, terwijl die voor elke wedstrijd van dat tornooi dezelfde is. Die kaart valt nu
  weg; er blijft enkel over wat per wedstrijd kán verschillen, en enkel als het voorkomt: wie **niet
  aanwezig** was (bv. iemand die na twee wedstrijden naar huis ging) en, mocht de trainer toch iemand
  uitgevinkt hebben, wie niet voor die wedstrijd geselecteerd was. De volledige lijsten staan op de
  tornooipagina en in het tornooiverslag.
- **Verbeterd:** in de selectie staat nu ook een label **"Geselecteerd:"** vóór de namen — op de
  tornooipagina, in het tornooiverslag én in de kaart "Selectie" van een gewoon wedstrijdverslag (en
  de PDF daarvan), waar de eerste lijst zonder label stond en dus niet benoemd was.

## v0.8.2
- **Verbeterd:** op de tornooipagina stond bij Selectie enkel "10 spelers · 8v8". De **namen** staan
  er nu bij (met rugnummer, alfabetisch op familienaam), net als in het tornooiverslag.
- **Opgelost:** de lijsten "Niet beschikbaar" en "Niet geselecteerd" waren rechts uitgelijnd, wat
  onleesbaar werd zodra ze over meerdere regels liepen. Ze staan nu links, onder elkaar.
- **Verbeterd:** volgorde is nu selectie → niet geselecteerd → niet beschikbaar, zowel op de
  tornooipagina als in het tornooiverslag (daar met "geselecteerd maar niet aanwezig" direct na de
  selectie, want dat gaat wél over die dag).

## v0.8.1
- **Opgelost:** de uitslag van een tornooiwedstrijd stond omgekeerd. Een 3-1 winst las als "1-3", in
  de wedstrijdlijst, het verslag, de PDF en het deelbericht. Oorzaak: de locatie van een
  tornooiwedstrijd is de locatie van het tornooi ("Sportpark Aalter"), en alles wat niet letterlijk
  "Thuis" is, gold als uitwedstrijd — dus kwam je eigen score tweede. Een tornooi is neutraal
  terrein: je eigen ploeg staat er nu altijd eerst.
- **Opgelost:** de selectie in het tornooiverslag toonde drie groepen; de vierde — **Niet
  geselecteerd** (spelers uit het rooster die je bij de tornooiselectie niet aanduidde) — ontbrak.
  Nu staan alle vier de groepen er, net zoals in het wedstrijdverslag.
- **Opgelost:** bij wedstrijden van vóór v0.5.34 (die nog geen vaste ploegverwijzing hebben) bleef de
  groep **Niet geselecteerd** in het verslag en de PDF leeg. De ploeg wordt nu ook op naam gezocht,
  zoals elders in de app al gebeurde.
- **Verbeterd:** wie niet beschikbaar of niet geselecteerd is, geldt voor de hele tornooidag en stond
  daarom onnodig in elk wedstrijdverslag van dat tornooi. In het verslag van een tornooiwedstrijd
  staat nu enkel wat per wedstrijd verschilt: de selectie, wie niet aanwezig was, en wie **niet voor
  deze wedstrijd** geselecteerd was (uit de spelers die meegingen). De volledige lijsten staan op de
  tornooipagina — die heeft naast "Niet beschikbaar" nu ook een regel **Niet geselecteerd** — en in
  het tornooiverslag.
- **Verbeterd:** in "Speeltijd over de dag" stond bij een speler die zich voor één wedstrijd afmeldde
  "2/2 gespeeld", wat leest als "van de wedstrijden van dit tornooi". Er staat nu **"2 van de 3
  tornooiwedstrijden gespeeld · 1× niet aanwezig"**. De rekenregel blijft dezelfde: een wedstrijd
  waarvoor een speler zich afmeldde, drukt zijn gemiddelde niet — anders lijkt het alsof de trainer
  hem geen speelkansen gaf. Dat staat nu ook expliciet bij Fair-play, waar de teller "2/2 in
  selectie" heet.

## v0.8.0
- **Nieuw: tornooiverslag.** Op de tornooipagina staat een knop **Tornooiverslag** zodra er één
  wedstrijd afgewerkt is (ook voor kijkers). Het geeft het overzicht van de hele dag samen:
  dagresultaat (winst/gelijk/verlies, doelpunten, saldo, punten volgens 3/1/0), alle uitslagen op een
  rij met de doelpuntenmakers (tik erop om naar die wedstrijd te gaan), de dagselectie met de
  niet-beschikbare spelers en hun reden, de speeltijd van elke speler over de hele dag, een
  fair-play-lijstje (gemiddelde speeltijd per selectie, laagste bovenaan), doelpunten en assists,
  keeper(s) met clean sheets, kaarten, en de notities van de wedstrijden (enkel voor beheerders).
- **Nieuw:** knop **Dagoverzicht delen** — één blok tekst voor de ploeggroep met de uitslagen, de
  doelpuntenmakers en het dagresultaat.
- **Nieuw:** een tornooi heeft een optioneel veld **Eindstand** (bv. "3e van 8"). Dat vul je zelf in:
  de app kent de uitslagen van de andere ploegen niet, dus een echt klassement kan ze niet berekenen.
  De punten in het verslag gaan enkel over je eigen wedstrijden en zijn geen officiële stand.
- Bewust niet in het tornooiverslag: de opstelling per deel en de tijdlijn. Die staan al in het
  verslag en de PDF van elke wedstrijd apart, en zouden het dagoverzicht drie keer zo lang maken.
- De PDF-export van het tornooiverslag volgt in een volgende versie.

## v0.7.5
- **Opgelost:** bij een tornooi duidde je bij de selectie al aan wie meegaat en wie niet beschikbaar
  is (NB), maar in de wedstrijden van dat tornooi doken NB-spelers toch weer op in de selectielijst.
  Dat gebeurde bij "Selectie & opstelling", bij "Kloon als nieuwe wedstrijd" en bij "Bewerken" — bij
  dat laatste kwam zelfs de volledige ploegkern terug in de lijst, ook spelers die helemaal niet in
  de tornooiselectie zaten. In een tornooiwedstrijd zie je nu overal exact de spelers die meegaan.
- **Verbeterd:** in een tornooiwedstrijd heb je nog maar twee keuzes per speler: **Basis** of
  **Wissel**. De NB-knop is daar weg, want beschikbaarheid geef je één keer in bij de selectie van
  het tornooi. Nog eens op dezelfde knop tikken betekent nog altijd "niet geselecteerd voor deze
  wedstrijd" (bv. een speler die één wedstrijd rust).
- **Nieuw:** op de tornooipagina staat nu een regel **Niet beschikbaar** met de namen en de reden
  (ziek, geblesseerd, speelt elders…), zodat die informatie zichtbaar blijft.
- Een NB bij een tornooi telt niet als gemiste wedstrijd in de statistieken: één ziekmelding voor een
  tornooidag zou anders als vier gemiste wedstrijden gaan wegen.

## v0.7.4
- **Opgelost:** de handleiding-PDF liep uit tot 48 pagina's met paginagrote afbeeldingen en veel
  witruimte. De schermafbeeldingen werden over de volle breedte uitgerekt, waardoor ze hoger werden
  dan een A4 en elk een eigen pagina opeisten. Ze staan nu op een vaste hoogte (ongeveer 10,5 cm),
  twee naast elkaar, en er komt geen gedwongen pagina-einde meer na elke sectie. Resultaat: rond de
  13 pagina's zonder halflege bladen.

## v0.7.3
- **Verbeterd:** alle schermafbeeldingen in de handleiding zijn vernieuwd. Ze kwamen nog van eind
  juni en toonden onder meer het oude kruisje in de selectie, de oude beheerschermen en het oude
  wedstrijdverslag. De nieuwe beelden gebruiken een verzonnen testploeg, dus er staan geen echte
  namen in.
- **Nieuw:** er staan nu ook beelden bij de pauze-opstelling, de statistiekenpagina (met de
  oog-icoontjes), het tornooi, het homescherm en het aanmaken van een ploeg.
- **Opgelost:** stond een speler door een oudere of half bewerkte wedstrijd zowel in de selectie als
  in de afwezigenlijst, dan verscheen hij in het verslag in twee elkaar tegensprekende groepen. Wie
  in de selectie zat, wint nu.
- De handleiding-PDF gebruikt intern gecomprimeerde beelden, waardoor die download rond 900 KB
  blijft in plaats van meer dan 3 MB.

## v0.7.2
- **Nieuw:** de handleiding heeft een pagina **Statistieken**: wat elke sectie betekent, hoe fair-play
  gemeten wordt, hoe je met het oog-icoontje per sectie kiest wat kijkers mogen zien, wat er op de
  spelerdetailpagina staat, en dat tornooiwedstrijden niet meetellen.
- **Nieuw:** de pagina **Tornooi** was een placeholder en beschrijft nu de volledige flow: tornooi
  aanmaken, selectie voor de hele dag, wedstrijden toevoegen, klonen en het overzicht.
- **Verbeterd:** de pagina over het wedstrijdverslag legt nu uit wat er in het verslag en de PDF
  staat (de vier selectiegroepen, opstelling per deel met bank en kaarten, tussenstanden, tijdlijn),
  en waarschuwt dat "Posities herplaatsen" niet meer werkt zodra er wissels gebeurd zijn.
- **Verbeterd:** bij ploegbeheer staat nu de kant-voorkeur voor verdedigers (centraal/links/rechts) en
  de standaard wedstrijdvorm + opstelling per ploeg beschreven; bij de live wedstrijd hoe je iemand
  als niet aanwezig markeert.

## v0.7.1
- **Verbeterd:** de tekst in de PDF staat groter en is daardoor vlotter leesbaar op papier: de namen
  op het veld en de bankregel eronder (van 7,7 naar 9,3 pt), de inforegels in de kop, de
  selectielijst, de sectietitels, de spelerstabel en de tabellen met tussenstanden en tijdlijn. De
  eindscore en de wedstrijdtitel stonden al groot genoeg en blijven ongewijzigd. Het verslag blijft
  even lang.
- **Opgelost:** een lange notitie kon net te breed afbreken, omdat de regelbreedte op de oude
  lettergrootte berekend werd.

## v0.7.0
- **Nieuw:** wissels en positiewissels in de pauze regel je nu **door op het veld te tikken**, in het
  tabblad Opstelling (met een oranje stipje op dat tabblad zolang de pauze duurt). Tik een bankspeler
  en dan een speler op het veld om te wisselen, of tik twee spelers op het veld om ze van positie te
  wisselen. Je kan zoveel wijzigingen doen als je wil zonder telkens een venster te openen, en het
  veld toont meteen de opstelling van het volgende deel.
- **Verbeterd:** tik je opnieuw op een plek waar al een wissel gepland staat, dan pas je die aan in
  plaats van er een tweede bovenop te stapelen; kies je de oorspronkelijke speler terug, dan valt de
  wissel weg. Twee keer dezelfde positiewissel maakt ze ongedaan.
- **Verbeterd:** de bank staat gesorteerd op minst gespeeld, met de speelminuten erbij.
- **Verbeterd:** de zwevende knopjes voor een snelle notitie en "moment markeren" zijn tijdens de
  pauze verborgen — ze lagen over de bankspelers. Een notitie krijgt haar tijdstempel uit de
  gespeelde tijd, dus die is in de pauze hetzelfde als bij de start van het volgende deel.
- **Verwijderd:** de aparte vensters "Pauzewissel toevoegen" en "Positiewissel toevoegen". Tijdens het
  spel blijven de knoppen Wissel en Positie gewoon werken zoals voorheen.
- **Verbeterd (PDF):** de velddiagrammen staan weer vanaf de eerste pagina en mogen over twee
  pagina's lopen (bv. twee velden op pagina 1 en twee op pagina 2). Ze zijn daardoor bovendien
  breder — bij vier kwarten ongeveer een kwart groter dan in v0.6.3 — en pagina 1 blijft niet meer
  half leeg.
- **Verwijderd (PDF):** de legenderegel onder de velddiagrammen. Oranje keeper, positienummer,
  kapiteinsteken, wisselpijltjes en kaartjes spreken voor zich.
- **Verbeterd:** de bankregel onder een veld staat nu in dezelfde lettergrootte als de namen op het
  veld, en de titel heet "Opstelling per kwart" (of per helft/deel) i.p.v. "Startopstelling".

## v0.6.4
- **Opgelost:** in v0.6.3 werd er geen PDF meer gemaakt — het genereren liep stuk op een
  achtergebleven verwijzing naar de oude manier van kaarten tekenen.

## v0.6.3
- **Verbeterd:** de velddiagrammen in de PDF krijgen een eigen pagina en worden zo groot getekend
  als daarop past — bij vier kwarten een derde breder dan voorheen. De app kiest zelf de beste
  rij-indeling: één deel wordt één groot veld over de volle breedte, twee helften komen naast
  elkaar, drie of vier delen in twee rijen.
- **Nieuw:** onder elk velddiagram staat nu de **bank** van dat deel: wie in de selectie zat maar dat
  deel niet op het veld kwam. Wie inviel, zie je al op het veld staan bij de speler die hij verving.
- **Nieuw:** gele en rode kaarten staan nu ook op de velddiagrammen, als een kaartje achter de naam
  van de speler.
- **Verbeterd:** de vervanger wordt aangeduid met het wisselicoon van de app in plaats van met ».
- **Verwijderd:** de tabel "Opstelling per kwart" is weg, zowel uit de PDF als uit het verslag in de
  app. De velddiagrammen tonen nu dezelfde informatie (bank, wissels, kaarten) én laten zien waar
  iemand stond.

## v0.6.1
- **Verbeterd:** de aparte knop **NG** is weer weg — met vier knoppen werd de rij te breed op een
  smartphone. Niets aanduiden betekent gewoon "niet geselecteerd", en een tweede tik op Basis,
  Wissel of NB maakt je keuze weer ongedaan. Bovenaan de selectie staat dat nu ook uitgelegd.
  Geldt voor de wedstrijd- en de tornooiselectie; NB met reden blijft ongewijzigd.

## v0.6.0
- **Nieuw:** de selectie heeft nu vier duidelijke standen per speler: **Basis**, **Wissel**,
  **NG** (niet geselecteerd) en **NB** (niet beschikbaar, wat vroeger het kruisje was). Een tweede
  tik op de actieve stand doet niets meer, zodat je niet meer per ongeluk terugvalt op "niets
  aangeduid".
- **Nieuw:** bij **NB** kan je een reden kiezen — ziek, geblesseerd, speelt elders of andere reden.
  Dat is optioneel: geen reden kiezen werkt zoals voorheen.
- **Nieuw:** koos je **"speelt elders"**, dan telt die wedstrijd niet als gemiste wedstrijd in het
  aanwezigheidspercentage. De app deed dat al automatisch voor A/B-ploegen op dezelfde dag; nu kan
  je het ook zelf aangeven, bijvoorbeeld als die andere wedstrijd niet in de app staat.
- **Verbeterd:** het verslag en de PDF tonen de selectie in vier groepen: de selectie zelf, dan
  "Niet beschikbaar" (met de reden tussen haakjes), "Geselecteerd maar niet aanwezig" en
  "Niet geselecteerd".
- **Verbeterd:** "Afwezig" heet nu "Niet aanwezig" wanneer het gaat over iemand die wel geselecteerd
  was maar er niet was — minder scherp voor wie zich last minute afmeldt. De CSV-export gebruikt
  daar ook Basis/Wissel/Niet aanwezig.
- Ook de tornooiselectie werkt met NG/NB en een reden, en de handleiding is bijgewerkt.

## v0.5.48
- **Verbeterd:** onder de tabel "Opstelling per kwart" staat nu een legende die de positielabels
  uitlegt (KP = keeper, V/M/S = verdediging/middenveld/spits, L/C/R = links/centraal/rechts) — in
  de PDF en in het verslag in de app.

## v0.5.47
- **Verbeterd:** de wedstrijd-PDF is nu ongeveer 45x kleiner (van ~8 MB naar ~170 KB). De
  velddiagrammen worden getekend als echte PDF-vectoren in plaats van als foto's, dus ze blijven
  ook scherp als je inzoomt of afdrukt, en de rugnummers en namen zijn selecteerbare tekst.
- **Verbeterd:** de voettekst en een paginanummer ("2 / 3") staan nu op elke pagina van de PDF —
  voorheen enkel op de laatste.
- **Verbeterd:** de sectie Selectie toont nu rugnummers, staat op familienaam gesorteerd en
  vermeldt ook wie afwezig was en wie niet geselecteerd was.
- **Verbeterd:** de bank staat in de tabel "Opstelling per kwart" nu op één rij met de namen onder
  elkaar, i.p.v. rijen "Bank 1/2/3" waarin dezelfde rij per kwart van speler verwisselde.
- **Verbeterd:** bij elke tussenstand staat nu vermeld welke ploeg vooraan staat (thuis – uit), en
  de wedstrijdstatistieken lezen als "1 voor / 0 tegen" i.p.v. "1 – 0", dat op een score leek.
- **Verbeterd:** een doelpunt van de tegenstander heet nu "Doelpunt <ploegnaam>" i.p.v.
  "Tegendoel", in lijn met de andere gebeurtenissen die de ploegnaam vermelden.
- **Nieuw:** het wedstrijdverslag in de app toont nu ook de Selectie en de tabel
  "Opstelling per kwart" (zijwaarts schuifbaar, met de positiekolom vast in beeld) — die stonden
  tot nu enkel in de PDF.
- **Verbeterd:** namen onder de spelers op het veld krijgen een donker plaatje, zodat ze leesbaar
  blijven waar twee spelers dicht bij elkaar staan; in de PDF blijven ze binnen het veld.
- **Nieuw:** in de velddiagrammen staat bij een speler die tijdens dat deel gewisseld werd nu ook
  wie hem kwam vervangen ("» Hebbrecht"), en bij twee wissels op dezelfde plek de hele reeks
  ("» Segers » Deprez"). Zowel in de app als in de PDF.
- **Verbeterd:** de titel boven de velddiagrammen is nu "Startopstelling per kwart" (of per helft /
  per deel), want ze tonen de stand bij het begin van elk deel — niet één opstelling voor de
  hele wedstrijd.

## v0.5.46
- **Verbeterd:** in de tabel "Opstelling per kwart" van de wedstrijd-PDF staan nu de volledige
  namen (voorheen afgekort als "Voornaam A."); een markering zoals "(wissel uit)" staat op een
  eigen regel onder de naam.
- **Verbeterd:** in de volledige tijdlijn van de PDF staat de tussenstand nu naast het kwart
  i.p.v. eronder (de kop loopt over de volle breedte).
- **Verbeterd:** tabellen in de PDF worden zoveel mogelijk in één stuk gehouden — past een tabel
  met zijn titel niet meer op de pagina, dan schuift het geheel naar de volgende pagina, en een
  rij met meerdere regels wordt nooit middendoor geknipt.
- **Opgelost:** bij een uitwedstrijd stond de tussenstand in de PDF-tijdlijn omgekeerd (eigen
  ploeg eerst) — nu overal dezelfde volgorde: thuisploeg – uitploeg.

## v0.5.42 – v0.5.45
- **Nieuw:** de wedstrijd-PDF heeft een sectie **Selectie** (alfabetisch, zonder afwezigen) en een
  tabel **Opstelling per kwart** met per periode wie op welke veldpositie stond, de bank, en
  markeringen voor wissels, rood en blessure.
- **Verbeterd:** de tabel "Opstelling per kwart" staat vóór de velddiagrammen, en de diagrammen
  blijven als één blok samen op één pagina.
- **Opgelost:** de oranje lijn in de PDF-header liep soms door de infotekst bij een lange titel.

## v0.5.41
- **Verbeterd:** in 8v8 "2-3-2" kregen de centrale middenvelder en een aanvaller allebei
  bolnummer 10 — het duo voorin is nu 9/10 en de centrale middenvelder 8 (flanken blijven 11/7).
- **Opgelost:** een gearchiveerde ploeg bleef voor leden gewoon bruikbaar (o.a. na herstart) —
  leden worden nu naar het ploegkeuzescherm geleid; eigenaar/clubbeheerder behoudt toegang.
- **Opgelost:** een ploeg zonder leden was voor de eigenaar nergens te verwijderen — ze staat nu
  (met "geen leden") in het scherm "Alle gebruikers".
- **Opgelost:** het oog-icoon op de statistiekenpagina klapte alle openstaande secties dicht; en
  een mislukte zichtbaarheids-wijziging wordt nu gemeld en teruggedraaid i.p.v. stil genegeerd.
- **Opgelost:** de assist-telling verschilde tussen seizoensoverzicht, spelerdetail en carrière —
  overal geldt nu hetzelfde criterium (assist bij een echt doelpunt).
- **Opgelost:** doelpunten/kaarten van een intussen verwijderde speler klonterden samen in een
  anonieme "?"-rij die in Topschutters kon opduiken.
- **Opgelost:** het ongedaan maken of verwijderen van een kapiteinwissel herstelt nu ook de
  kapitein zelf.
- **Opgelost:** dubbeltik-gaten gedicht bij het verwijderen van ingeplande pauzewissels en bij
  "Wedstrijd heropenen" (gaf anders een extra fantoomdeel).
- **Opgelost:** de minuut van een pauzewissel is niet meer bewerkbaar (die vindt per definitie
  bij de deelstart plaats — een aangepaste minuut brak de speeltijdberekening).
- **Opgelost:** een kijker zag bij een falende verbinding kortstondig de beheerdersweergave van
  de statistieken; klikbare spelersrijen die voor kijkers nergens toe leidden zijn weggehaald.
- **Opgelost:** "Ploeg definitief verwijderen" controleert de rechten nu vóór er iets gewist
  wordt, en ruimt ook openstaande ploegbeheer-aanvragen mee op.
- **Opgelost:** back-up herstellen meldt een fout i.p.v. stil te blijven hangen; account-opkuis
  neemt nu ook de ploegvolgorde-voorkeur mee.
- **Verbeterd:** diverse kleinere punten (clubkopje niet meer boven club-loze ploegen, melding
  bij mislukte club-registratie van een nieuwe ploeg, correcte aanvraag-melding, handleiding-
  brondocument mee hernoemd naar "ploegbeheerder").

## v0.5.40
- **Opgelost:** de "Aantal blokken"-keuze bij een tornooimatch deed niets (de match bleef altijd
  1 blok, terwijl de selector "3 delen" toonde). Er is nu een expliciete "1 blok"-optie
  (standaard) en de keuze wordt echt toegepast.
- **Opgelost:** een tornooimatch herbewerken maakte er stil een gewone wedstrijd met 3 delen
  van (incl. ploegselector) — herbewerken blijft nu in tornooi-modus met het juiste aantal
  blokken.
- **Opgelost:** een wedstrijd herbewerken na het hernoemen van de ploeg verloor de koppeling
  met de spelerslijst — de ploeg wordt nu via de vaste ploeg-referentie gevonden.
- **Opgelost:** aangepaste tornooi-rugnummers gingen verloren bij het herbewerken van het
  tornooi.
- **Opgelost:** "Gebruik als template" bij een tornooimatch toont nu ook de squadspelers die
  in de bronmatch afwezig/niet geselecteerd waren (voorheen enkel via de gast-modal terug toe
  te voegen).
- **Opgelost:** eerst het format kiezen en daarna pas de ploeg zette het format stil terug naar
  de ploegstandaard.
- **Opgelost:** "Andere…" als competitie zonder ingevulde naam bewaarde de interne code
  "__other__" als competitienaam.

## v0.5.39
- **Verbeterd:** de spelerselectie legt het verschil nu duidelijk uit: **✗ afwezig** =
  onbeschikbaar/afgemeld (telt mee in het aanwezigheids-%), **niets aanduiden** = niet
  geselecteerd / niet overwogen (telt nergens in mee, bv. speler van de B-ploeg). Zelfde
  uitleg in de tornooiselectie.

## v0.5.38
- **Opgelost:** één wedstrijd zonder datum kon "Onbekend" tot standaardseizoen maken waardoor de
  statistieken leeg leken; "Onbekend" staat nu achteraan en de seizoenskeuze toont enkel seizoenen
  van de eigen ploeg.
- **Opgelost:** een speler die tijdens de wedstrijd "Niet aanwezig" gemarkeerd werd (no-show),
  telt in de statistieken nu als afwezig i.p.v. als geselecteerd met 0 minuten — hij staat dus
  niet meer bovenaan Fair-play alsof hij geen kansen kreeg.
- **Opgelost:** het carrière-overzicht ("eerder bij") werkt nu ook meteen na de éérste
  overzetting van een speler — zijn eerdere wedstrijden worden aan zijn blijvende spelers-id
  gekoppeld.
- **Verbeterd:** wijzigt een beheerder welke statistieken publiek zijn, dan zien kijkers met de
  app al open dat meteen (live), niet pas na herstart.
- **Verbeterd:** na "Speler overzetten" keer je terug naar het clubbeheer-scherm.

## v0.5.37
- **Opgelost:** een clubbeheerder die (zonder ploeglid te zijn) via Clubbeheer een ploeg opende,
  kreeg in die sessie geen wedstrijdnotities en geen badge bij openstaande ploegbeheer-aanvragen.
- **Opgelost:** account verwijderen ruimt nu ook het e-mailregister en de eigen
  clubbeheerder-vermeldingen op, en laat geen wees-aanvraag met naam/e-mail meer achter
  (vereist eenmalige publicatie van de bijgewerkte databaseregels).
- **Opgelost:** een fout wachtwoord bij account verwijderen toont nu ook bij nieuwere
  Firebase-versies de juiste melding.
- **Opgelost:** een ploeg vervoegen zonder internet meldt nu "Geen verbinding" i.p.v. stil te
  sluiten of "Code niet gevonden" te tonen.
- **Opgelost:** een afgemelde gebruiker kon via Handleiding → terug op een leeg startscherm
  belanden — alle schermen behalve aanmelden/handleiding sturen nu terug naar het aanmeldscherm.
- **Opgelost:** een clubbeheerder die geen ploeglid is, wordt niet meer als "Kijker" in de
  ledeninfo van de ploeg geregistreerd.

## v0.5.36
- **Opgelost:** een vergeten wissel achteraf toevoegen aan een afgelopen deel verstoorde de
  huidige opstelling en de keeperminuten — posities en keepers worden nu correct herrekend.
- **Opgelost:** bij het bewerken van een event in een uitgelopen (nog lopend) deel werd de
  minuut stil teruggezet naar de geplande deelduur; ook kon een event "in de toekomst" gezet
  worden. De grens is nu de werkelijk verstreken speeltijd.
- **Opgelost:** de foutieve 2e gele kaart verwijderen neemt nu ook de automatische rode kaart
  mee (zoals "Ongedaan maken" al deed); bij het omhangen van zo'n gele naar een andere speler
  verschijnt een waarschuwing.
- **Opgelost:** een keeperwissel via "Positiewissel" telt nu meteen mee in de keeperminuten.
- **Opgelost:** de duurcorrectie in "Wedstrijd afsluiten" werd genegeerd als het laatste deel
  al beëindigd was — ze wordt nu toegepast.
- **Opgelost:** een speler die tijdens de rust "Niet aanwezig" gemarkeerd wordt, wordt uit de
  ingeplande pauzewissels gehaald en niet meer het veld op gestuurd.
- **Verbeterd:** "Event toevoegen" met deel "Onbekend" plaatst het event nu echt onder "Overig"
  i.p.v. stil op de slotminuut van het laatste deel; een wissel vraagt om een concreet deel.
- **Verbeterd:** na een formatiewijziging met reeds gelogde wissels verschijnt geen doodlopende
  "posities herplaatsen"-knop meer, maar een verwijzing naar "Positiewissel".

## v0.5.35
- **Opgelost (belangrijk):** "Plannen zonder selectie" bij het bewerken van een bestaande
  wedstrijd wiste stil de volledige selectie, opstelling, events en notities — nu worden
  enkel de gewijzigde infovelden bijgewerkt en blijft de rest bewaard.
- **Opgelost (belangrijk):** "Opslaan zonder selectie" bij het bewerken van een bestaand
  tornooi wiste stil de tornooiselectie — die blijft nu behouden.
- **Opgelost:** twee snelle tikken op "Laatste actie ongedaan maken" konden ongemerkt twee
  events verwijderen — de knop is nu beveiligd tegen dubbeltikken.
- **Opgelost:** het eindsignaal (piep/trilling) bij het verstrijken van een deel klonk niet
  wanneer je op de tab Opstelling of Verloop stond — het werkt nu op alle tabbladen van de
  live wedstrijd.

## v0.5.34
- **Opgelost:** dubbeltik op "Ploeg permanent verwijderen" kon de veiligheidsback-up
  overschrijven — nu geblokkeerd tijdens het verwijderen.
- **Opgelost:** een club met "0 ploegen" was soms toch niet verwijderbaar (wees-verwijzingen
  van al verwijderde ploegen werden meegeteld) — die worden nu genegeerd en opgekuist.
- **Opgelost:** een nieuwe wedstrijd bewaart nu de ploeg-referentie mee, zodat het hernoemen
  van een ploeg bestaande wedstrijden niet meer in de war stuurt.
- **Opgelost:** een gastspeler die intussen tot de eigen ploeg hoort, komt niet meer dubbel
  in de selectie na een ploegwissel.
- **Opgelost:** de afwezigheidscorrectie voor A/B-ploegen werkt nu ook wanneer het ene record
  een rugnummer/rosterId heeft en het andere niet.
- **Opgelost:** een gast ziet op het startscherm enkel nog de live wedstrijden van de ploeg
  die hij volgt.
- **Verbeterd:** in de CSV-export heet "Thuis/Uit" nu ook zo, en de speellocatie (veldnaam)
  is toegevoegd als "Locatie".

## v0.5.33
- **Verbeterd:** namen met niet-westerse letters (bv. Turks ş/ğ, Pools ł/ć, Tsjechisch č/ř)
  worden in de PDF nu leesbaar weergegeven i.p.v. verkeerde tekens.
- **Opgelost:** "Posities herplaatsen" wordt geblokkeerd zodra er al wissels/positiewissels
  gebeurd zijn (dat verstoorde de opstelling per kwart); vóór de eerste wissel werkt het gewoon.

## v0.5.32
- **Verbeterd:** de app cachet geen mislukte downloads meer (voorkomt dat een tijdelijke fout
  blijft "hangen").
- **Opgelost:** "Gebruik als template" bij een tornooiwedstrijd behoudt nu de formatie én de
  opstelling.
- **Nieuw:** waarschuwing bij een dubbel rugnummer onder de geselecteerde spelers in de
  wedstrijd-wizard.

## v0.5.31
- **Opgelost:** bij "een tornooiwedstrijd plannen zonder opstelling" werd de gekozen blokduur
  genegeerd.
- **Verbeterd:** "Snel resultaat" waarschuwt nu als je meer doelpuntenmakers aanduidt dan de
  ingevulde eindstand, i.p.v. de score stil op te trekken.
- **Opgelost:** de overtime-piep werkt weer betrouwbaar wanneer meerdere beheerders meekijken.
- **Verbeterd:** PDF-opmaak: een lange titel overlapt de datumregel niet meer; een niet-afgesloten
  kwart toont een zinvolle duur i.p.v. "0 min".

## v0.5.30
- **Opgelost:** de onderhoudsmodus geldt nu ook voor gasten.
- **Opgelost:** een als "niet aanwezig" gemarkeerde speler krijgt 0 speelminuten, ook als hij
  eerder inviel.
- **Opgelost:** een bewerkte minuut van een event blijft binnen het juiste kwart.
- **Verbeterd:** diverse kleine schermkwesties ("Alle gebruikers" laadt niet oneindig meer,
  seizoensweergave bij een ontbrekende datum, dubbele-klik op "Nieuwe club", handleiding-tekst).

## v0.5.29
- **Verbeterd:** in de spelerslijst-editor is de ploegnaam niet meer bewerkbaar (dat deed daar
  niets); hernoemen gebeurt via **Beheer → "Naam ploeg wijzigen"**.

## v0.5.28
- **Verbeterd:** de rol "co-beheerder" heet overal consistent **"ploegbeheerder"**; een oud,
  verwarrend rol-label is opgeruimd.

## v0.5.27
- **Opgelost:** de clubkeuzelijst in "Mijn club beheren" toont voor elke club de echte naam
  i.p.v. een interne code.

## v0.5.26
- **Opgelost:** een wissel-event achteraf bewerken herberekent nu correct de veldposities;
  keeperminuten kloppen weer na het ongedaan maken/verwijderen van een wissel.

## v0.5.25
- **Opgelost:** een wissel achteraf toevoegen aan een afgelopen deel wordt correct geregistreerd
  i.p.v. stil een pauzewissel te worden.
- **Opgelost:** een tweede gele kaart ongedaan maken haalt ook de automatische rode kaart weg.
- **Opgelost:** een afwezig gemarkeerde speler belandt niet meer terug op het veld.

## v0.5.24
- **Nieuw:** extra beveiliging tegen dubbele registraties (positiewissel, afgekeurd doelpunt,
  snelle notitie) en tegen het per ongeluk heropenen van een afgesloten deel.
- **Opgelost (veiligheid):** een ploegnaam met speciale tekens kan geen ongewenste code meer
  uitvoeren in de beheerschermen.

## v0.5.23
- **Nieuw:** de standaardopstelling van een ploeg is nu zichtbaar in het ploegoverzicht.

## v0.5.22
- **Nieuw:** bij het aanmaken van een ploeg kies je een **standaard wedstrijdvorm** (bv. 11v11)
  en **standaard opstelling** (bv. 1-4-3-3). Die staan klaar bij een nieuwe wedstrijd en blijven
  per wedstrijd aanpasbaar; achteraf wijzigbaar via "Ploeg bewerken".

## v0.5.21
- **Opgelost:** bij het herbewerken van een geplande wedstrijd gaan afwezige en nog-niet-gekozen
  spelers niet meer verloren.
- **Opgelost:** statistieken van een andere ploeg op hetzelfde toestel lekken niet meer mee.

## v0.5.20
- **Nieuw:** statistieken zijn nu per sectie regelbaar voor kijkers. De ploegbeheerder kiest met
  een oog-icoon welke secties publiek zijn; bij de rest zien kijkers de melding
  "Meer statistieken enkel beschikbaar voor ploegbeheerders". Het individuele spelerdetail blijft
  voorbehouden aan beheerders.

## v0.5.19
- **Opgelost:** een reeks problemen met de clubbeheerder-rol (speler overzetten, ledenscherm,
  rol-behoud, notities-synchronisatie).
- **Opgelost:** de tornooi-selectie ("Selectie & opstelling") liep dood met een lege spelerslijst.
