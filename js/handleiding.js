// ===================== DE HANDLEIDING (eigen bestand sinds v3.0.10) =====================
// Verhuisd uit stats-settings.js, waar ze bijna duizend regels tekst innam naast de statistieken en de instellingen.
// Hierin: de pagina's zelf (HANDLEIDING_PAGINAS, op titel te vinden via handleidingIndexVoor in core.js), het
// scherm met zijn tabs (renderHandleiding, hdlGo) en de PDF-export (exportHandleidingPDF, met de lazy te laden
// schermafbeeldingen). De views-tabel (views.handleiding) staat in views-account.js. Laadvolgorde: na
// stats-settings.js en vóór teams-tournaments.js; alles wordt pas bij gebruik aangeroepen. Een nieuwe pagina
// toevoegen is een object toevoegen aan HANDLEIDING_PAGINAS; de volgorde in de lijst is de volgorde op het scherm.

// ===================== HANDLEIDING =====================
const HANDLEIDING_PAGINAS = [
  {
    titel: 'De app installeren',
    inhoud: `
      <p>Surf naar <a href="https://timbuyse.github.io/MatchDelegate/" target="_blank" style="color:var(--grn)">timbuyse.github.io/MatchDelegate</a> om de app te openen in je browser.</p>
      <div class="sec">iPhone / iPad (iOS)</div>
      <ol class="hdl-list">
        <li>Open de app in <b>Safari</b>.</li>
        <li>Tik onderaan op het <b>deelknopje</b> (vierkantje met pijl omhoog).</li>
        <li>Kies <b>'Zet op beginscherm'</b>.</li>
        <li>Tik op <b>'Voeg toe'</b>.</li>
      </ol>
      <div class="sec">Android</div>
      <ol class="hdl-list">
        <li>Open de app in <b>Chrome</b>.</li>
        <li>Tik rechtsboven op de <b>drie puntjes</b> (⋮).</li>
        <li>Kies <b>'Toevoegen aan startscherm'</b>.</li>
        <li>Tik op <b>'Toevoegen'</b>.</li>
      </ol>
      <p class="hdl-tip">Tip: door de app te installeren laad je ze sneller en heb je een betere ervaring dan via de browser.</p>
    `
  },
  {
    titel: 'Account aanmaken & aanmelden',
    img: 'handleiding/screenshots/01_aanmelden.png',
    img2: 'handleiding/screenshots/03_homescherm.png',
    inhoud: `
      <div class="sec">Account aanmaken</div>
      <ol class="hdl-list">
        <li>Open MatchDelegate en tik op het tabblad <b>'Registreren'</b>.</li>
        <li>Vul je <b>voornaam</b>, je <b>achternaam</b>, je <b>e-mailadres</b>, je <b>gsm-nummer</b> en een <b>wachtwoord</b> in. Je gsm-nummer ziet enkel de maker van de app.</li>
        <li>Tik op <b>'Account aanmaken'</b>.</li>
        <li>Je bent meteen aangemeld.</li>
        <li>Je krijgt een <b>bevestigingsmail</b>: klik die link één keer aan. De app werkt ook zonder,
          maar zolang je adres niet bevestigd is, kan je niet als ploeg- of clubbeheerder aangesteld
          worden. Mail niet gevonden? Kijk in je spammap, of stuur ze opnieuw via
          <b>Instellingen → Account</b>.</li>
      </ol>
      <div class="sec">Aanmelden</div>
      <ol class="hdl-list">
        <li>Open MatchDelegate — het <b>'Aanmelden'</b>-tabblad is standaard actief.</li>
        <li>Vul je <b>e-mailadres</b> en <b>wachtwoord</b> in.</li>
        <li>Tik op <b>'Aanmelden'</b>.</li>
      </ol>
      ${GOOGLE_AANMELDEN ? "<p>Heb je een Google-account, dan kan het ook met <b>'Verder met Google'</b>: zonder apart wachtwoord, en je e-mailadres is meteen bevestigd. De eerste keer vraagt de app nog je gsm-nummer.</p>" : ''}
      <p class="hdl-tip">Wachtwoord vergeten? Tik op <b>'Wachtwoord vergeten?'</b> en volg de instructies per e-mail.</p>
      <div class="sec">Waar je terechtkomt</div>
      {{img2}}
      <p>Volg je meer dan één ploeg, dan land je op <b>'Mijn ploegen'</b>: je ploegen gegroepeerd per club, met achter elke ploeg of je er beheerder of kijker van bent. Tik een ploeg aan en je zit in die ploeg — het <b>ploegscherm</b>, met de tegels en de eerstvolgende wedstrijd.</p>
      <p style="margin-top:10px">Van ploeg wisselen doe je met de <b>blauwe ronde knop</b> rechtsboven op het ploegscherm (een <b>huisje</b>, of twee pijltjes als je het ploegscherm als startscherm koos); die brengt je terug naar 'Mijn ploegen'. Het <b>tandwiel</b> rechtsboven staat op elk scherm en gaat naar je eigen instellingen: donkere modus, meldingen en je account. Daar vind je ook deze <b>handleiding</b> en de knop om je <b>af te melden</b>.</p>
      <div class="sec">Wat er nu loopt</div>
      <p>Wordt er op dit moment een wedstrijd bijgehouden bij een van je ploegen, dan staat er bovenaan, onder <b>'Vandaag in mijn club'</b>, een kaartje met een rood bolletje: <b>'Nu bezig · 1 wedstrijd'</b>. Tik erop en je ziet de stand van wat er loopt, en van daaruit open je de wedstrijd — ook als je op dat ogenblik in een andere ploeg zat. De stand werkt zichzelf bij zolang je op dat scherm staat.</p>
      <p style="margin-top:10px">Er staan er hoogstens twee in dat kader. Lopen er meer, dan staat eronder <b>'Nog 3 andere lopen'</b> — die regel brengt je naar het scherm <b>Live</b>, waar ze allemaal staan. Is er niets bezig, dan staat er ook niets: dit kader gaat enkel over wat er op dit moment gespeeld wordt.</p>
      <p class="hdl-tip">Een wedstrijd die nog moet beginnen, kan je als kijker wel zien staan maar niet openen — net als in de wedstrijdenlijst. Zodra ze begint, kan je ze volgen.</p>
    `
  },
  {
    titel: 'Rollen in de app',
    img: 'handleiding/screenshots/26_jouw_ploegen.png',
    inhoud: `
      <p>MatchDelegate is opgebouwd rond <b>clubs</b>: een club groepeert meerdere ploegen. Op <b>'Mijn ploegen'</b> staan jouw ploegen dan ook onder hun club, met achter elke ploeg welke rol je er hebt. De rollen:</p>
      <div class="hdl-rol"><b>Kijker</b><span>Een ploeg volgen en live wedstrijden bekijken</span></div>
      <div class="hdl-rol"><b>Ploegbeheerder</b><span>Beheert één ploeg: wedstrijden aanmaken en live bijhouden, spelers beheren, leden uitnodigen (ook trainer/afgevaardigde genoemd)</span></div>
      <div class="hdl-rol"><b>Clubbeheerder</b><span>Beheert een volledige club: ploegen aanmaken en archiveren, trainers uitnodigen, spelers doorschuiven tussen ploegen, ouders aan hun kind koppelen, het clublogo instellen en de ploegen aan de voetbalbond koppelen</span></div>
      <p style="margin-top:14px">Na registratie start je als <b>kijker</b>. Je kan daarna:</p>
      <ul class="hdl-list">
        <li>Een ploeg volgen via een uitnodiging (link, QR-code of code).</li>
        <li>Ploegbeheer aanvragen bij een ploegbeheerder van een ploeg die je al volgt.</li>
      </ul>
      <p style="margin-top:14px">Nieuwe ploegen worden niet meer los aangemaakt: dat doet de <b>clubbeheerder</b> binnen zijn club. Wil je een ploeg opstarten? Contacteer de clubbeheerder — die maakt de ploeg aan en nodigt jou uit als ploegbeheerder.</p>
      <p style="margin-top:14px">Daarnaast bestaan er twee bijzondere rollen die de meeste gebruikers nooit zelf zullen zijn:</p>
      <div class="hdl-rol"><b>Eigenaar</b><span>Systeembreed, één per app-installatie — maakt clubs aan en stelt clubbeheerders aan</span></div>
      <div class="hdl-rol"><b>Gast</b><span>Volgt enkel live wedstrijden via een gastlink, zonder eigen account</span></div>
    `
  },
  {
    titel: 'Live — wat er nu loopt',
    img: 'handleiding/screenshots/31_live.png',
    inhoud: `
      <p>Zodra er ergens een wedstrijd bezig is, verschijnt bovenaan het scherm, onder <b>'Vandaag in mijn club'</b>, een kaartje
        met een rood bolletje: <b>'Nu bezig · 2 wedstrijden'</b>. Daar staat wat er op dít moment loopt, over al je ploegen
        heen — je hoeft dus niet eerst een ploeg te kiezen om te zien of er gevoetbald wordt.</p>
      <p>Tik op het kaartje en je ziet alle wedstrijden van vandaag; tik daar op een wedstrijd en je zit meteen in die wedstrijd.</p>
      <ul class="hdl-list">
        <li><b>Loopt er niets, dan staat er geen 'Nu bezig'-kaartje.</b> Het komt en gaat vanzelf.</li>
        <li>Eronder staat het kaartje met het aantal wedstrijden van vandaag (bijvoorbeeld <b>'3 geplande, 2 gespeelde wedstrijden'</b>).
          Tik erop voor het volledige scherm, waar ze allemaal onder elkaar staan.</li>
        <li>Bovenaan dat scherm staat de <b>week als strook</b>, van maandag tot zondag. Onder elke dag staan <b>stipjes</b> voor zijn wedstrijden
          (oranje gepland, turkoois gespeeld, rood bezig). <b>Tik op een dag</b> om hem te bekijken; met <b>‹ ›</b> blader je per week; <b>'Kies datum'</b> opent de
          kalender voor een andere dag.</li>
        <li>Het ververst zichzelf: de stand en de stand van zaken lopen mee zolang je kijkt.</li>
      </ul>
      {{img}}
      <div class="sec">Wat je ziet, hangt af van je rol</div>
      <ul class="hdl-list">
        <li>Beheer je een <b>club</b>, dan zie je elke ploeg van die club — ook de ploegen die je zelf
          niet volgt. Dat is net het punt: op een zaterdagvoormiddag zie je in één blik wat er op de
          terreinen bezig is.</li>
        <li>Anders zie je de wedstrijden van de <b>ploegen die je volgt</b>.</li>
      </ul>
      <p>Een wedstrijd die een beheerder voor de kijkers verborgen hield, staat er niet bij — en wie
        voor één wedstrijd buitengesloten is, ziet die hier evenmin. Dezelfde regels als in de
        wedstrijdenlijst.</p>
      <p class="hdl-tip">Volg je met een <b>gastlink</b>, zonder eigen account? Dan heb je dit kadertje
        niet: een gastlink hoort bij één wedstrijd en brengt je er meteen naartoe.</p>
    `
  },
  {
    titel: 'Als kijker',
    img: 'handleiding/screenshots/04_homescherm_kijker.png',
    inhoud: `
      <p>Als kijker zie je het homescherm met de tegels <b>Agenda</b> (je wedstrijden), <b>Ploeg</b>, <b>Tornooien</b> en <b>Statistieken</b>. Rechtsboven staat de knop <b>'Kijken'</b>. Je kan niets wijzigen.</p>
      <p>Bij <b>Statistieken</b> zie je de secties die de beheerder heeft vrijgegeven; de overige statistieken en het individuele spelersdetail blijven voorbehouden aan ploegbeheerders.</p>
      <p>Ben je <b>ouder</b> van een speler? Lees dan ook de pagina <b>'Als ouder'</b>: daar staat hoe je de carrière van je kind volgt en hoe je aan hem gekoppeld wordt.</p>
      <p>Een <b>geplande</b> wedstrijd zie je wél in de lijst — je weet dus dat er zaterdag gevoetbald wordt — maar je kan ze niet openen: daarachter zit het werk van de trainer. Zodra de wedstrijd <b>begint</b> kan je ze volgen, en een <b>afgesloten</b> wedstrijd kan je gewoon openen en nalezen.</p>
      <p>Bij een wedstrijd die bezig is staat onder de stand de <b>klok</b> van het blok dat loopt, met het balkje eronder dat aangeeft hoe ver het gevorderd is. Tik op <b>Optellen</b> om te wisselen naar <b>Aftellen</b>, dan zie je hoeveel er nog rest. Die keuze geldt enkel op jouw toestel.</p>
      <p>Van een verslag kan je <b>geen PDF</b> maken; dat kan enkel een ploegbeheerder. Bekijken in de app kan wel, en de knop <b>Delen</b> stuurt de uitslag als bericht door.</p>
      <p>Een beheerder kan een geplande wedstrijd ook <b>helemaal verbergen</b> zolang ze nog niet vaststaat. Dan staat ze niet in je lijst. Bij de aftrap verschijnt ze automatisch.</p>
      <div class="sec">Een ploeg volgen</div>
      <p>De beheerder deelt een uitnodiging als <b>link</b>, <b>QR-code</b> of <b>code van 6 tekens</b> (letters en cijfers).</p>
      <ul class="hdl-list">
        <li><b>Via link:</b> tik op de link. De ploeg komt vanzelf in je lijst zodra je aangemeld bent.</li>
        <li><b>Via QR-code:</b> scan de code — verder hetzelfde als bij een link.</li>
        <li><b>Via code:</b> tik op <b>'Ploeg volgen via code'</b> → voer de code van 6 tekens in.</li>
      </ul>
      <p class="hdl-tip">Een uitnodiging is <b>twee maanden geldig</b>. Werkt een link niet meer, vraag
        de ploegbeheerder dan om een nieuwe — hij maakt er in één tik een aan.</p>
      <p>Na het volgen kom je op <b>'Mijn ploegen'</b> terecht, met de nieuwe ploeg in je lijst. Is de uitnodiging <b>voor een speler</b> (zie hierboven), dan sta je er ook meteen als 'Mijn spelers' bij.</p>
      <div class="sec">Een ploeg verlaten</div>
      <p>Volg je een ploeg niet meer? Ga naar <b>Instellingen → Ploegen die ik volg</b> en tik bij de ploeg op <b>'Verlaten'</b>. Ze verdwijnt uit je lijst. Later opnieuw volgen kan met een uitnodiging.</p>
      <p class="hdl-tip">Ben je aan een speler van die ploeg gekoppeld, dan blijft zijn <b>carrière zichtbaar</b> bij 'Mijn spelers', ook als je de ploeg verlaat. Is zijn carrière nog niet apart bewaard, dan laat de app je de ploeg nog niet verlaten en zegt waarom: vraag het dan aan de clubbeheerder. Beheerders verlaten een ploeg niet op deze manier.</p>
      <div class="sec">De balk onderaan</div>
      <p>Onderaan 'Mijn ploegen' zweeft een balk. Het <b>vraagteken</b> rechts opent een klein menu: de <b>Handleiding</b>, <b>Wat is er nieuw</b> en <b>Vraag of opmerking mailen</b> (een mail naar ons, met je versie en rol al erbij). Het <b>vergrootglas</b> links, om een speler te zoeken, staat er alleen voor wie ergens beheert.</p>
      <div class="sec">Waar de app opent</div>
      <p>De app opent standaard op <b>'Mijn ploegen'</b>: je ploegen, wat er vandaag speelt en je spelers. Het <b>huisje</b> rechtsboven brengt je er op elk scherm naartoe terug. Liever rechtstreeks in je laatste ploeg? Kies dan bij <b>Instellingen → Opstarten</b> voor <b>'Mijn laatste ploeg'</b>; het huisje brengt je dan naar het startscherm van die ploeg. Die keuze geldt enkel op dit toestel.</p>
      <div class="sec">Live wedstrijd bekijken</div>
      <ol class="hdl-list">
        <li>Ga naar <b>'Wedstrijden'</b> en tik op een lopende wedstrijd.</li>
        <li>Je ziet de score en alle events in real time.</li>
      </ol>
      <p class="hdl-tip">MatchDelegate stuurt momenteel geen pushmeldingen als de app gesloten is. Houd de app open tijdens de wedstrijd om alles live mee te volgen.</p>
    `
  },
  {
    titel: 'Als ouder',
    inhoud: `
      <p>Ben je <b>ouder</b> van een speler? Dan volg je meestal een ploeg als <b>kijker</b> (zie de pagina <b>'Als kijker'</b>), en daarnaast ben je aan je kind <b>gekoppeld</b>. Dat geeft je zijn eigen carrière, ook als hij van ploeg verandert.</p>
      <div class="sec">De carrière van je kind</div>
      <p>Ben je <b>gekoppeld aan een speler</b> — je eigen kind dus, of meerdere kinderen — dan staat hij op het ploegkeuzescherm onder <b>'Mijn spelers'</b>, met voor elk kind een eigen kaartje. Eén tik en je ziet <b>zijn carrière per seizoen</b>, nieuwste bovenaan. Tik op een seizoen en je ziet dezelfde vakjes als op het spelerscherm van de ploeg: gespeeld, doelpunten, assists, speeltijd, gemiddelde per wedstrijd, gele en rode kaarten, en winst-gelijk-verlies. Onder de vakjes staat, wanneer het van toepassing is, het aantal <b>tornooien</b> van dat seizoen (een tornooi telt pas mee zodra het is <b>afgesloten</b>), zijn <b>strafschoppen</b> (genomen en gescoord) en wat hij <b>als doelman</b> deed (wedstrijden in doel en clean sheets). Daaronder staan zijn wedstrijden van dat seizoen: de datum, de tegenstander, de uitslag en wat hij deed, per ploeg als hij dat seizoen bij meer dan één speelde.</p>
      <p>De carrière hoort bij de <b>speler</b> en niet bij een ploeg. Schuift je kind door naar een andere ploeg, dan neemt hij zijn wedstrijden mee en staan ze nog steeds bij elkaar. Je hoeft er niets voor te doen, en je hoeft niet bij elke ploeg waar hij speelde lid te blijven.</p>
      <p>Ben je ook lid van de ploeg van je kind, dan staat hij daarnaast als tegel op het startscherm van die ploeg, met zijn volledige spelerspagina: doelpunten, assists, speelminuten, het gemiddelde per wedstrijd, kaarten, keeperbeurten en de lijst van zijn wedstrijden.</p>
      <p>Wat je <b>niet</b> ziet: waarom iemand afgemeld was of niet kwam opdagen, en notities bij spelers. Dat blijft voor beheerders. Je ziet ook alleen de speler(s) waaraan je gekoppeld bent, niet die van andere ouders.</p>
      <div class="sec">Hoe word je gekoppeld?</div>
      <p>Op twee manieren, en beide gaan via de club:</p>
      <ul class="hdl-list">
        <li>Een <b>clubbeheerder</b> koppelt je aan je kind. Je hoeft er niets voor te doen, behalve dat je account al een ploeg van de club volgt. Je wordt dan ook meteen <b>kijker van de ploeg van je kind</b>. Zie je ze nog niet, open de app dan opnieuw.</li>
        <li>Je krijgt een <b>uitnodigingslink voor je kind</b>. Open ze, meld je aan of registreer je, en je volgt meteen de ploeg van je kind én bent aan hem gekoppeld.</li>
      </ul>
      <p class="hdl-tip">Er kunnen <b>meerdere accounts</b> aan één kind hangen — twee ouders, een grootouder — en één account kan aan meerdere kinderen hangen. Zie je 'Mijn spelers' niet, vraag het dan aan de clubbeheerder: de koppeling wordt door hem gelegd, niet door jezelf.</p>
      <div class="sec">Wedstrijden in je agenda</div>
      <p>Bij <b>Wedstrijden</b>, in de weergave <b>Kalender</b>, staat bovenaan <b>'Zet in mijn agenda'</b>. Je kiest zelf welke geplande wedstrijden en tornooien van de ploeg die je open hebt naar je agenda gaan (met een snelle keuze per ploeglabel); je telefoon opent dan zijn agenda en voegt ze toe. Het is een <b>kopie van nu</b>; verschuift een wedstrijd later, dan moet je opnieuw downloaden. De wedstrijden worden dan bijgewerkt in plaats van dubbel gezet.</p>
    `
  },
  {
    titel: 'Ploegbeheer aanvragen',
    img: 'handleiding/screenshots/13_cobeheer_aanvragen.png',
    inhoud: `
      <p>Ben je kijker en wil je wedstrijden kunnen beheren? Vraag ploegbeheer aan:</p>
      <ol class="hdl-list">
        <li>Tik rechtsboven op <b>'Kijken'</b>, of op de tegel <b>'Ploeg'</b>. Je komt op het ploegscherm.</li>
        <li>Tik onderaan, bij <b>'Meedoen'</b>, op <b>'Vraag ploegbeheer aan'</b>.</li>
        <li>De beheerder krijgt een melding en keurt je aanvraag goed of af.</li>
        <li>Zodra goedgekeurd, krijg je toegang als ploegbeheerder.</li>
      </ol>
      <p class="hdl-tip">Je kan enkel ploegbeheerder worden van een ploeg waarvan je al kijker bent.</p>
    `
  },
  {
    titel: 'Ploeg & spelers beheren',
    img: 'handleiding/screenshots/10_ploeg_bewerken.png',
    inhoud: `
      <p>Via de tegel <b>'Ploeg'</b> op het homescherm kom je op het <b>ploegscherm</b>: de spelers en wat standaard klaarstaat bij een nieuwe wedstrijd. Tik bovenaan op de groene knop <b>'Bewerken'</b> om iets te wijzigen — zolang je aan het bewerken bent, staat er <b>'Klaar met bewerken'</b>:</p>
      <ul class="hdl-list">
        <li><b>Ploegnaam</b>.</li>
        <li><b>Afgevaardigden</b> en <b>trainers</b> — zoveel als je er hebt. Vul een naam in en tik op <b>'+ Nog een trainer'</b> of <b>'+ Nog een afgevaardigde'</b> voor de volgende; met het rode kruisje haal je er één weg. Wie hier staat, kan je per wedstrijd en per tornooi aanvinken.</li>
        <li><b>Spelers</b> — rugnummer, voornaam, familienaam en voorkeurspositie. Sorteer op nummer of naam. Verwijder via het rode kruisje: er opent een venster. Heeft de speler de club <b>verlaten</b>? Kies dan <b>'Vertrokken uit de club'</b>, eventueel met een reden, en sla de ploeg op: hij gaat uit de kern en komt bij <b>Oud-spelers</b>, met zijn wedstrijden, statistieken en carrière nog intact. Dat scherm vind je onder het blokje <b>Spelers</b> van Clubbeheer en via 'Oud-spelers van deze ploeg' op het bewerkscherm. Je kan er zoeken en een speler <b>terugzetten</b>. Geef je later iemand met dezelfde naam opnieuw in, dan stelt de app voor om hem terug te zetten.</li>
        <li><b>Kant bij een verdediger</b> — kies je <b>Verdediging</b> als voorkeurspositie, dan kan je er <b>Centraal</b>, <b>Links</b> of <b>Rechts</b> bij zetten. Dat staat bij zijn naam in de selectie, zodat je hem bij de opstelling op de juiste flank zet.</li>
        <li><b>Standaard voor nieuwe wedstrijden</b> — stel per ploeg in met welke <b>vorm</b> (bv. 8v8) en welke <b>formatie</b> je meestal speelt, en ook het <b>aantal blokken</b> en de <b>duur per blok</b>. Een U8 speelt geen vier kwarten van een kwartier, en zo hoef je dat niet bij elke wedstrijd opnieuw bij te stellen. Staat jouw speelduur niet in de lijst, kies dan <b>'Vrij…'</b> en tik het aantal minuten in.</li>
      </ul>
      <p class="hdl-tip">Een nieuwe wedstrijd én een ingelezen kalender nemen die instellingen over; per wedstrijd kan je ze nog altijd wijzigen. Bestaande ploegen zonder instelling houden vier kwarten van 15 minuten tot je het aanpast.</p>
    `
  },
  {
    titel: 'Wedstrijd aanmaken',
    img: 'handleiding/screenshots/06_nieuwe_wedstrijd_stap1.png',
    inhoud: `
      <p>Open de tegel <b>'Agenda'</b> op het homescherm en tik bovenaan op de blauwe knop <b>'+ Nieuwe wedstrijd'</b>. De wizard heeft 3 stappen:</p>
      <div class="sec">Stap 1 — Wedstrijd</div>
      <ul class="hdl-list">
        <li><b>Tegenstander</b>, <b>Datum</b> en <b>Startuur</b>.</li>
        <li><b>Thuis of uit</b>: kies Thuismatch of Uitmatch.</li>
        <li><b>Format</b>: bv. 8 tegen 8, 11 tegen 11.</li>
        <li><b>Aantal blokken</b>: bv. 4 kwarten, 2 helften.</li>
        <li><b>Duur van een blok</b>: speelduur in minuten.</li>
        <li>Het <b>adres</b> staat meteen onder <b>Thuis of uit</b>: straat, nummer en gemeente, zodat iedereen weet waar hij moet zijn. Het <b>terrein</b> ("terrein 2", "kunstgras B") staat bij de details hieronder — dat heb je pas ter plaatse nodig.</li>
        <li>Optioneel: tik op <b>'+ Meer details'</b> voor scheidsrechter, terrein, trainer(s), afgevaardigde(n), enz. Bij de trainers en de afgevaardigden vink je aan wie er die wedstrijd bij is — er mogen er meerdere zijn, en wie niet in de ploeg staat typ je in het vrije veld eronder.</li>
      </ul>
      <p class="hdl-tip">Wil je de wedstrijd alvast inplannen en de selectie later invullen? Tik op
        <b>'Opslaan zonder selectie'</b>. Elke stap van de wizard heeft zo'n knop: bovenaan gaat het
        naar de volgende stap, eronder sla je op en vul je dát onderdeel later in. Op de selectiestap
        heet die knop dus <b>'Opslaan zonder opstelling'</b>.</p>
    `
  },
  {
    titel: 'Kalender importeren',
    img: 'handleiding/screenshots/24_kalender_importeren.png',
    img2: 'handleiding/screenshots/24b_kalender_lijst.png',
    inhoud: `
      <p>Staat de kalender van je reeks al ergens klaar, dan hoef je ze niet wedstrijd per wedstrijd in te tikken. Ga naar <b>Wedstrijden</b>, tik naast <b>'+ Nieuwe wedstrijd'</b> op <b>'⋯'</b> en kies <b>'Kalender importeren'</b>. Er zijn twee wegen: rechtstreeks bij de voetbalbond, of uit een bestand.</p>
      <div class="sec">Rechtstreeks bij de voetbalbond</div>
      <p>De snelste weg, en je hoeft niets te downloaden. Elke ploeg wordt <b>één keer</b> aan haar ploeg bij de bond gekoppeld, en daarna haalt de app de kalender zelf op — het volledige seizoen, altijd de actuele versie.</p>
      <p><b>Dat koppelen doet de clubbeheerder</b>, voor de hele club in één beweging. Het is geen instelling per ploeg: net als de clubnaam en het clublogo hoort ze bij de club, en zo hoeven twintig ploegbeheerders niet elk hetzelfde clubnummer op te zoeken. Ben je zelf geen clubbeheerder en is je ploeg nog niet gekoppeld, dan zegt het importscherm dat — vraag het aan wie je club beheert.</p>
      <ul class="hdl-list">
        <li>Ga naar <b>Clubbeheer</b> → <b>'Ploegen van de voetbalbond'</b>.</li>
        <li>Zoek je club op <b>rbfa.be</b>. In het adres van je clubpagina staat het <b>clubnummer</b>: rbfa.be/nl/club/<b>1641</b>/ploegen. Dat nummer tik je in (het volledige adres plakken mag ook), en de app toont je clubnaam en stamnummer zodat je meteen ziet of het klopt.</li>
        <li>Daarna staan <b>alle ploegen van de bond naast die van de app</b>. Je zegt per bondsploeg bij welke ploeg in de app ze hoort. Zo hoef je nooit een ploegnummer over te typen — en kan er dus ook geen verkeerd nummer ingetikt worden.</li>
        <li>Bestaat die ploeg bij ons nog niet, kies dan <b>'Ploeg aanmaken in de app'</b>. Handig bij het begin van een seizoen, wanneer er dertig ploegen bij de bond staan en nog geen enkele in de app.</li>
        <li>Is één ploeg bij de bond in <b>twee reeksen</b> gesplitst — bij ons één ploeg, daar een A en een B in een andere poule — dan wijs je ze <b>allebei</b> naar dezelfde ploeg. Beide kalenders komen samen in één lijst, en je geeft elk het <b>ploeg-label</b> waarmee je ze in de app van elkaar houdt.</li>
      </ul>
      <p>Op het ploegscherm zie je onder <b>'Kalender van de voetbalbond'</b> waaraan een ploeg gekoppeld is. Dat staat er om na te kijken; aanpassen gebeurt in Clubbeheer.</p>
      <p class="hdl-tip">Deze weg geeft nog iets extra: bij elke wedstrijd komt haar <b>wedstrijdnummer</b> mee. Wil je later <b>'Wedstrijdinfo ophalen'</b> gebruiken bij een wedstrijd die je niet live volgde, dan hoef je daar geen link meer te gaan zoeken — de app weet al welke wedstrijd het is en één tik volstaat.</p>
      <p>Wat er langs deze weg <b>niet</b> meekomt, is het <b>terrein</b>: dat staat niet in de kalender van de bond. Een import laat een terrein dat je zelf ingaf dus altijd staan, en bij 'Wedstrijdinfo ophalen' komt het achteraf wel mee.</p>
      <p>Wedstrijden die bij de bond al gespeeld zijn, krijgen in de lijst het merkje <b>'Bij de bond gespeeld'</b> met de uitslag erbij. Ze komen wel als <b>geplande</b> wedstrijd binnen: een uitslag zonder verslag is voor de app geen gespeelde wedstrijd. Wil je die aanvullen, gebruik dan 'Wedstrijdinfo ophalen'.</p>
      <p class="hdl-tip">Vink je een wedstrijd uit omdat je ze niet wil, zet dan onder de groene knop het vinkje <b>'niet meer aanbieden'</b>. Anders staat ze de volgende keer gewoon weer in de lijst — uitvinken betekent op zich enkel "nu niet". Wat je zo laat liggen, komt bij een volgende kalender onderaan bij <b>'Eerder overgeslagen'</b> te staan, uitgevinkt, met een knop om ze toch weer aan te bieden. Dat werkt bij de kalender van de bond en bij een agendabestand; bij een Excel of CSV is er geen vast kenmerk per wedstrijd, dus daar valt het niet te onthouden.</p>
      <div class="sec">Uit een bestand</div>
      <ul class="hdl-list">
        <li>Een <b>agenda</b> (<b>.ics</b>) — op Foot24 staat bij je reeks een knop om de kalender als agenda te downloaden. Dit is de gemakkelijkste weg: de app haalt er zelf datum, uur, tegenstander, thuis of uit en het adres van het terrein uit.</li>
        <li>Een <b>tabel</b> (<b>.xlsx</b> of <b>.csv</b>) — bijvoorbeeld een kalender die je club zelf rondstuurt. Foot24 biedt enkel de agenda aan, dus hiervoor heb je een andere bron nodig. De app raadt zelf welke kolom de datum, het uur en de tegenstander bevat; onder <b>'Kolommen van het bestand'</b> zet je dat recht als ze het verkeerd voorstelt.</li>
      </ul>
      <div class="sec">Voor je importeert</div>
      {{img2}}
      <ul class="hdl-list">
        <li>Bovenaan kies je één keer het <b>format</b>, het <b>aantal blokken</b> en de <b>blokduur</b>. Die staan in geen enkele kalender, dus ze gelden voor alles wat je nu inleest — per wedstrijd blijven ze nadien aanpasbaar. Bij een bestand kies je daar ook de <b>ploeg</b> en de <b>soort</b>; komt de kalender van de bond, dan staan die al vast (de ploeg door de koppeling, de soort per wedstrijd uit de reeks — competitie, beker of vriendschappelijk).</li>
        <li>Speelt je ploeg in twee delen (A en B), dan hoort daar een <b>ploeg-label</b> bij. Bij een bestand leest de app dat uit de reeksnaam ('U11 A' wordt label <b>A</b>), en lees je daarna de kalender van de andere ploeg in, wijzig dan enkel dat veld. Komt de kalender van de bond, dan staat het label per wedstrijd vast en hoef je niets te doen — ook niet als je beide reeksen in één keer inleest.</li>
        <li>In de lijst vink je aan wat erbij mag. Tik op het bolletje <b>Thuis</b> of <b>Uit</b> om dat om te zetten als het verkeerd staat. (Bij de bondskalender klopt dat altijd: die zegt het met een ploegnummer in plaats van met een naam.)</li>
        <li>Wedstrijden die al in de app staan, dragen <b>'Staat er al'</b> en zijn <b>niet</b> aangevinkt. Vink je er toch een aan, dan worden alleen de tegenstander, de datum, het uur, thuis/uit en de plaats bijgewerkt — je selectie, je opstelling en je plan blijven staan. Handig bij een verschoven kalender. Een wedstrijd die al <b>gespeeld</b> is of <b>loopt</b>, zegt dat er ook bij, en <b>'Alles aan'</b> laat die met rust.</li>
      </ul>
      <p class="hdl-tip">Een bondssite schrijft clubnamen voluit ('SPORTKRING ROESELARE') waar jij ze kort intikte ('SK Roeselare'). De app herkent dat als dezelfde wedstrijd en zet dat erbij. Past er die dag geen enkele wedstrijd bij, maar staat er wel één, dan krijg je een waarschuwing ('Ook Olsa Brakel (B) op deze dag') en blijft de regel aangevinkt — jij beslist.</p>
      <p>Er wordt niets bewaard tot je onderaan op de groene knop tikt. Reclame en aankondigingen die in zo'n agenda meekomen, laat de app zelf vallen.</p>
    `
  },
  {
    titel: 'Meerdere wedstrijden aanpassen',
    img: 'handleiding/screenshots/25_meerdere_aanpassen.png',
    inhoud: `
      <p>Moet bij tien wedstrijden hetzelfde veranderen — bijvoorbeeld het ploeg-label van <b>'B'</b> naar <b>'Zwart'</b> — dan hoef je die niet één per één te openen. Ga naar <b>Wedstrijden</b>, tik naast <b>'+ Nieuwe wedstrijd'</b> op <b>'⋯'</b> en kies <b>'Meerdere aanpassen'</b>.</p>
      <ol class="hdl-list">
        <li><b>Zoek eerst</b> in de zoekbalk om je lijst korter te maken, bijvoorbeeld op de tegenstander of het label.</li>
        <li><b>Vink aan</b> welke wedstrijden mee moeten. <b>'Alles in de lijst'</b> volgt je zoekterm, dus wat je weggefilterd hebt, wordt ook niet aangevinkt.</li>
        <li>Tik op <b>'Aanpassen…'</b> en kies <b>één</b> ding: ploeg-label, soort wedstrijd, terrein, truikleur, trainer of afgevaardigde. Op <b>geplande</b> wedstrijden ook de wedstrijdvorm, het aantal blokken en de blokduur.</li>
        <li>Je krijgt een <b>nakijkscherm</b>: bij hoeveel wedstrijden wat verandert, met de lijst erbij en per wedstrijd de waarde die er nu staat. Wat al goed stond, wordt overgeslagen.</li>
      </ol>
      <p>Onderaan dat keuzelijstje staat ook <b>'Afsluiten zonder uitslag'</b>. Daarmee zet je in één beweging een reeks wedstrijden op <b>gespeeld</b> zonder score — net als met de knop per wedstrijd. Handig na een reeks vriendschappelijke wedstrijden waar niemand de uitslag noteerde: die blijven anders voor altijd als <b>niet afgesloten</b> staan.</p>
      <p class="hdl-tip">Dit werkt enkel op een <b>geplande</b> wedstrijd waarvan de dag voorbij is. Een wedstrijd die je al afsloot, een geannuleerde, een tornooiwedstrijd of een waarin al doelpunten staan, blijft onaangeroerd — de app zegt vooraf hoeveel er dus afvallen. Zo'n afsluiting telt mee in het aantal wedstrijden, maar niet bij winst, gelijk of verlies, en er komen geen speelminuten bij.</p>
      <p class="hdl-tip">Fout gedaan? Bovenaan de wedstrijdenlijst staat daarna <b>'Ongedaan maken'</b>, dat de oude waarden terugzet. Eén stap terug, tot een dag na de wijziging, en enkel bij de ploeg waar je de wijziging deed.</p>
      <p>De ploeg, de tegenstander, de datum, het uur en thuis/uit kan je hier <b>niet</b> wijzigen, en ook niets rond selectie, opstelling of gebeurtenissen. Dat blijft per wedstrijd — één misklik over tien wedstrijden is daar te riskant.</p>
      <p style="margin-top:10px">Bij een gespeelde wedstrijd blijven de wedstrijdvorm en de blokken buiten bereik: die bepalen mee de speelminuten, en die van een gespeelde wedstrijd horen niet meer te bewegen. Zitten er zulke wedstrijden in je selectie, dan zegt de app vooraf hoeveel er dus niet meewijzigen.</p>
    `
  },
  {
    titel: 'Selectie & opstelling',
    img: 'handleiding/screenshots/07_selectie.png',
    img2: 'handleiding/screenshots/08_opstelling.png',
    inhoud: `
      <div class="sec">Stap 2 — Selectie</div>
      <p>Deze stap gaat enkel over <b>wie je meeneemt</b>. Duid je een speler niet aan, dan is hij
        <b>niet geselecteerd</b>: hij telt nergens mee in de statistieken. Verder kan je per speler
        kiezen (nog eens tikken maakt de keuze ongedaan):</p>
      <ul class="hdl-list">
        <li><b style="color:#4caf50">Mee</b> — doet mee aan deze wedstrijd. Of hij start of op de bank
          begint, bepaal je bij de opstelling.</li>
        <li><b style="color:#f44336">NB</b> — niet beschikbaar (ziek, geblesseerd, afgemeld …). Telt
          mee als gemiste wedstrijd in het aanwezigheidspercentage. Je kan er een <b>reden</b> bij
          kiezen; koos je <b>'speelt elders'</b>, dan telt die wedstrijd niet als gemist — de speler
          voetbalde immers, alleen bij een andere ploeg.</li>
      </ul>
      <p>Gaat er meestal toch iedereen mee? Bovenaan staan twee snelknoppen: <b>'Allemaal mee'</b> zet
        je hele kern in de selectie, en <b>'Vorige selectie'</b> neemt over wie er de vorige keer bij
        was. Daarna duid je enkel nog de afwezigen aan met <b>NB</b>.</p>
      <p>Niet in de lijst? Voeg toe via <b>'+ Losse speler'</b> of <b>'+ Speler van andere ploeg'</b>.</p>
      <p>Onderaan kies je zelf hoe ver je gaat: <b>'Opslaan zonder opstelling'</b> bewaart enkel wie
        er meespeelt — handig als je de ploeg al kent maar nog niet wie waar begint. De wedstrijd
        staat dan ingepland en toont een knop <b>'Opstelling aanmaken'</b> voor later. Wil je meteen
        verder, tik dan op <b>'Volgende → Opstelling'</b>.</p>
      <p class="hdl-tip">Twijfel je nog over de selectie, of wil je ze helemaal opnieuw doen? Duid
        niemand aan (of haal iedereen weg) en tik op <b>'Opslaan zonder opstelling'</b>. De app vraagt
        dan of je de wedstrijd wil bewaren <b>zonder selectie</b> om die later in te vullen. Stond er
        al een opstelling per blok of klaargezette wissels, dan zegt ze erbij dat die mee verdwijnen —
        die horen immers bij spelers die er dan niet meer zijn. Bij een <b>lopende</b> wedstrijd kan
        dit niet: gebruik daar <b>'Niet aanwezig'</b>, zo blijven de gespeelde minuten bewaard.</p>
      <p class="hdl-tip">Zolang er geen opstelling is, blijft het blok <b>Planning</b> weg en kan je
        de wedstrijd niet starten — er is dan immers nog niemand op het veld gezet.</p>
      <div class="sec">Stap 3 — Opstelling</div>
      {{img2}}
      <p>Kies bovenaan een <b>formatie</b>. Het veld begint leeg: tik een speler aan uit de lijst
        eronder, dan een vrije positie op het veld.</p>
      <p>De formatie is een <b>voorstel, geen keurslijf</b>: de plekken die erbij horen worden groter
        getekend, maar je mag iedereen op eender welke plek van het veld zetten. Kies je een andere
        formatie, dan verhuist er niemand — er lichten enkel andere plekken op.</p>
      <p class="hdl-tip">Zet je de spelers heel anders dan de gekozen formatie — bijvoorbeeld drie
        spitsen terwijl <b>Dubbele ruit</b> er één heeft — dan zegt de app dat één keer bij het
        opslaan. Je kan gewoon doorgaan; het is enkel een spiegel. De reden: de <b>naam</b> van de
        formatie komt in het verslag, het wedstrijdplan en de PDF, en die zou moeten kloppen met wat
        er op het veld stond. Eén speler die een rij opschuift levert geen melding op.</p>
      <p>Die lijst onder het veld bevat je hele selectie behalve wie al op het veld staat. Zolang het
        veld niet vol is, heet ze <b>'Nog op het veld te zetten'</b>; zodra het vol is, is exact
        diezelfde lijst je <b>bank</b> — <b>wie je niet op het veld zet, staat automatisch op de
        bank</b>. Wil je nadien nog ruilen: tik een <b>bankspeler</b> aan en dan de speler op het veld
        die hij vervangt. Met <b>'Veld leegmaken'</b> zet je iedereen terug in de lijst.</p>
      <p>Bovenaan zie je <b>hoeveel spelers er op het veld staan</b> (bij 8v8 dus 8/8). Opslaan kan
        pas als het veld vol is. Heb je minder spelers dan er plaatsen zijn — zeven voor 8v8 —
        dan volstaat het die zeven op te stellen. Wie na het vullen overblijft, komt automatisch op
        de bank.</p>
      <p>Tik op <b>'Plannen'</b> om de wedstrijd op te slaan: <b>alle kwarten beginnen dan met deze
        opstelling</b>, en je past ze later enkel aan waar er iets verandert.</p>
      <p>Met <b>'Verder → wissels en volgende kwarten'</b> bouw je het plan kwart per kwart op. Je
        krijgt telkens hetzelfde scherm: bovenaan de opstelling waarmee dat kwart begint, eronder de
        <b>wissels tijdens dat kwart</b> (met <b>'+ Wissel'</b>), en
        onderaan de knop naar het volgende kwart. Stop je onderweg, dan zegt de app welke kwarten de
        laatste opstelling overnemen — bijwerken kan altijd nog via <b>Planning</b> in het
        wedstrijdscherm.</p>
      <p>De wedstrijd is in beide gevallen al ingepland; <b>starten</b> doe je later in het
        wedstrijdscherm.</p>
      <p>Onder de planning staat <b>'Speeltijd volgens dit plan'</b>: per speler hoeveel hij volgens
        het plan zou spelen, in delen en in minuten, met de minst spelende speler opgelicht. Zo zie je
        vóór de aftrap of de verdeling klopt. De <b>geplande wissels tellen mee op hun minuut</b>, dus
        wie halverwege een deel invalt krijgt een half deel — vandaar dat er <b>2,5 van 4</b> kan
        staan. Het staat ook in het <b>wedstrijdplan (PDF)</b>, dat je bovenaan naast de kop
        <b>Planning</b> vindt.</p>
      <p class="hdl-tip">De opstelling van elk deel pas je nadien nog aan met het <b>potlood</b> in het
        blok <b>Planning</b> van de geplande wedstrijd — ook die van kwart 1. In datzelfde blok staan
        onder het veld de wissels die je voor dat kwart klaarzette: met het <b>potlood</b> pas je er
        een aan, met het <b>kruisje</b> haal je hem weg, en met <b>'+ Wissel'</b> of
        <b>'+ Positiewissel'</b> zet je er een bij voor precies dat kwart.</p>
      <div class="sec">Wissel of positiewissel?</div>
      <p>Twee verschillende dingen, en het verschil zit in wie er verandert:</p>
      <ul class="hdl-list">
        <li><b>Wissel</b> — iemand van de bank komt erin, iemand van het veld gaat eraf.</li>
        <li><b>Positiewissel</b> — een speler die al op het veld staat, gaat naar een andere plek. Je
          kiest hem en tikt daarna op het veld de plek aan. Staat daar op dat moment iemand, dan neemt
          die zijn plaats over; is de plek leeg, dan verhuist hij er gewoon naartoe. <b>Het veld toont
          meteen hoe het er daarna uitziet</b>, dus je ziet wat je plant.</li>
      </ul>
      <p class="hdl-tip">Zet je er méér dan één klaar, dan kunnen er meer spelers verschuiven dan je
        aanduidde: ruil je A met B en daarna A met C, dan schuift <b>B</b> ook mee. Onder de wissels
        staat daarom <b>'Zo staat het veld erna'</b> met per speler waar hij belandt — en datzelfde
        staat in het wedstrijdplan-PDF, want dat is het blad dat je aan de zijlijn leest.</p>
      <p>Allebei krijgen ze een <b>minuut</b> en een <b>seintje</b>, en allebei gaan ze <b>nooit
        vanzelf af</b> — jij kiest het moment waarop het spel het toelaat.</p>
      <p class="hdl-tip">Verwar dit niet met de <b>opstelling van een deel</b>. Die zegt waar iedereen
        bij de <b>start</b> van dat deel staat, en die teken je op het veld. Een wissel of
        positiewissel gaat over wat er <b>tijdens</b> dat deel verandert.</p>
      <div class="sec">Nadien nog iets wijzigen?</div>
      <p>Bij een geplande wedstrijd zit alles achter de knop <b>'Bewerken'</b>. Daar kies je wat je
        wil aanpassen:</p>
      <ul class="hdl-list">
        <li><b>Info bewerken</b> — tegenstander, datum, uur, formaat en de rest van de gegevens.</li>
        <li><b>Selectie</b> — wie meegaat en wie niet beschikbaar is. Een speler die je toevoegt komt
          op de bank; wil je hem in de basis, zet hem dan bij de opstelling op het veld. Haal je
          iemand weg die op het veld stond, dan vraagt de app om de opstelling aan te vullen.</li>
        <li><b>Opstelling &amp; wissels</b> — het hele plan, kwart per kwart.</li>
        <li><b>Namen, nummers &amp; notities</b> — enkel voor deze ene wedstrijd.</li>
        <li><b>Uitslag ingeven</b> — de wedstrijd niet live volgen, enkel de uitslag ingeven.</li>
        <li><b>Wedstrijdinfo ophalen</b> — de wedstrijd aanvullen met wat er op de wedstrijdpagina van
          voetbalvlaanderen.be staat: selectie, uitslag, kaarten, scheidsrechter, terrein, trainer en
          afgevaardigde. Zie <b>Wedstrijdverslag &amp; PDF</b> voor hoe dat werkt.</li>
        <li><b>Selectie wissen</b> — helemaal opnieuw beginnen: de selectie, de opstellingen per
          kwart en de geplande wissels gaan weg, de wedstrijd zelf blijft staan.</li>
      </ul>
      <p>Onder het veld staat <b>'Opstelling &amp; wissels aanpassen'</b>: dat is dezelfde reeks als bij
        het aanmaken, waarin je kwart per kwart de opstelling en de wissels nakijkt. Wil je gericht
        één kwart bijstellen, gebruik dan het <b>potlood</b> in het blok <b>Planning</b>; daar
        blijven je wijzigingen pas bewaard als je op <b>'Opslaan'</b> tikt, en met <b>'Sluiten'</b>
        laat je ze vallen.</p>
      <p>Een <b>positiewissel</b> geef je in door een speler te kiezen en daarna op het veld de
        <b>plek</b> aan te tikken waar hij naartoe gaat. Staat daar op dat moment iemand, dan neemt
        die zijn plaats over — ook als dat door een eerdere wissel intussen iemand anders is. Kies je
        een <b>lege plek</b>, dan verhuist hij er gewoon naartoe; handig als je met een man minder
        speelt na een rode kaart. Tijdens de match voer je ze één voor één door, of allemaal samen
        met <b>'Alle N doorvoeren'</b>.</p>
      <p class="hdl-tip">Kies je bij een wissel <b>'geen voorkeur — altijd beschikbaar'</b>, dan hoort
        hij bij geen enkel kwart. Zulke wissels staan apart onder <b>'Wissels zonder vast kwart'</b>,
        een knop die enkel verschijnt als je er hebt.</p>
      <p class="hdl-tip">Bij elke geplande wissel staat een <b>minuut</b>, al ingevuld op het midden
        van het deel — <b>minuut 8</b> bij een deel van 15, <b>minuut 11</b> bij een deel van 20.
        Zegt de trainer "wissel hem rond de tiende minuut", dan zet je die er gewoon in. Het is
        dezelfde telling als in het verslag: <b>minuut 8 loopt van 7:00 tot 8:00</b>. Die minuut
        bepaalt mee de speeltijdverdeling hierboven, dus laat ze staan ook als je ze niet nodig hebt.</p>
      <p class="hdl-tip">Daarnaast staat een vinkje <b>'Geef me een seintje bij het begin van die
        minuut'</b>, standaard aan. Bij minuut 8 krijg je de melding dus op <b>7:00</b> — een volle
        minuut om een spelonderbreking af te wachten. De knop <b>'Geplande wissels'</b> springt er dan
        ook uit. Zet je het vinkje uit, dan telt de minuut nog steeds mee voor de speeltijd maar blijft
        het stil; de minuut staat dan grijs in plaats van oranje. De wissel gaat nooit vanzelf af: jij
        kiest het moment waarop het spel het toelaat.</p>
      <p class="hdl-tip">Tijdens de wedstrijd vind je die planning terug onderaan het tabblad
        <b>Opstelling</b>: per nog te spelen deel het veld, de bank en de wissels die je voor dat
        deel klaarzette.</p>
      <div class="sec">Wedstrijd gaat niet door</div>
      <p>Onderaan de geplande wedstrijd staat <b>'Wedstrijd annuleren'</b> — voor een match die
        afgelast wordt zonder ooit gespeeld te zijn. Je mag er een korte reden bij zetten (bv.
        "onbespeelbaar terrein"), maar dat hoeft niet. De wedstrijd blijft in de agenda en in de
        wedstrijdenlijst staan met de vermelding <b>Geannuleerd</b>: ze staat dus niet bij de komende
        wedstrijden, niet bij de uitslagen, en telt nergens mee in de statistieken.</p>
      <p class="hdl-tip">Annuleren is omkeerbaar: je selectie en je hele plan blijven bewaard, en met
        <b>'Annulering ongedaan maken'</b> staat de wedstrijd weer op gepland zoals ze was. Gaat ze
        echt nooit door, dan is <b>'Wedstrijd verwijderen'</b> nog altijd de definitieve weg.</p>
      <div class="sec">Wel gespeeld, maar niet gevolgd</div>
      <p>Bij een vriendschappelijke volgt soms niemand de wedstrijd in de app. Zo'n wedstrijd blijft
        anders voor altijd als <b>'niet afgesloten'</b> op je startscherm staan. Daarvoor is de knop
        <b>'Uitslag ingeven'</b>, bovenaan het wedstrijdscherm naast <b>Bewerken</b> — en helemaal
        onderaan nog eens, ook als je nooit een selectie ingaf.</p>
      <p class="hdl-tip">Speel je in de <b>bovenbouw</b>, dan kan je de uitslag ook bij de bond
        ophalen in plaats van ze te tikken: <b>Bewerken → 'Wedstrijdinfo ophalen'</b>. Dat haalt de
        selectie, de uitslag, de kaarten en de rest van de wedstrijdpagina, en je hebt er verbinding
        voor nodig.</p>
      <p>In het uitslagvenster kies je nog eens:</p>
      <ul class="hdl-list">
        <li><b>Met uitslag:</b> vul de eindstand in. De wedstrijd telt volledig mee — winst, gelijk of
          verlies, en het doelpuntenverschil.</li>
        <li><b>Zonder uitslag:</b> de wedstrijd staat als <b>gespeeld</b> met <b>– . –</b> in plaats van
          een score. Ze telt mee in je <b>aantal wedstrijden</b>, maar niet bij winst, gelijk, verlies,
          doelpunten of nul gehouden. Zo vertekent ze je cijfers niet.</li>
        <li><b>Forfait:</b> gaf een ploeg forfait, kies dan <b>'Forfait: …'</b> met de naam van die ploeg. Die ploeg
          <b>verliest</b>, de andere wint. De score blijft wat je invult (of laat je leeg, dan beslist enkel het forfait).
          Bij de wedstrijd staat een rood kaartje <b>'Forfait: naam'</b>, ook in het verslag, de pdf en het bericht met de uitslag.
          Achteraf kan het via <b>Bewerken → 'Forfait'</b>. Ook bij een tornooiwedstrijd: die ploeg verliest en de andere wint, en dat telt mee in de punten van het tornooi.</li>
      </ul>
      <p>Gaf je een selectie in, dan kan je onder <b>'Doelpuntenmakers aanduiden'</b> ook zeggen wie
        scoorde; die doelpunten tellen dan mee bij de spelers. Zonder selectie staat die lijst er niet,
        want er valt niemand aan te duiden.</p>
      <div class="sec">En de speelminuten?</div>
      <p>Dat hangt af van hoever je plan stond, en het venster zegt vooraf wat er gaat gebeuren:</p>
      <ul class="hdl-list">
        <li><b>Alleen een selectie:</b> er komen geen speelminuten bij. Wie meeging zegt niet wie hoe
          lang speelde.</li>
        <li><b>Een opstelling per blok</b> (of geplande wissels): de app rekent uit wie hoeveel speelde
          en telt dat mee. In het verslag en bij <b>Fair-play</b> staat erbij dat die minuten uit het
          wedstrijdplan komen, zodat je weet waar het getal op steunt.</li>
      </ul>
      <p class="hdl-tip">Bedenk je je later? Op het verslag van zo'n wedstrijd staat <b>'Alsnog een
        uitslag ingeven'</b>. En omgekeerd kan ook: een ingegeven uitslag terug op – . – zetten.</p>
    `
  },
  {
    titel: 'Voorbereiding van de trainer',
    inhoud: `
      <div style="background:var(--bg);border-left:3px solid #f5821f;padding:10px 12px;border-radius:0 8px 8px 0;font-size:13px;color:var(--txt2);margin-bottom:14px">
        <b style="color:var(--txt)">Dit is voorlopig een demo-functie</b> en vatbaar voor fouten. Kijk het
        voorstel na vóór je het overneemt — je krijgt alles eerst te zien. Er wordt gewerkt aan de robuustheid.
      </div>
      <p>Werkt je trainer in <b>ProSoccerData</b>, dan staat op zijn wedstrijdvoorbereiding alles wat je hier
        anders met de hand intikt: wie meegaat, wie start, waar iedereen staat, en hoe de ploeg er bij elk
        volgend moment hoort te staan. Dat blad kan je inlezen in plaats van alles over te tikken.</p>
      <div class="sec">Eerst het blad, dan de wedstrijd</div>
      <p>Op het scherm <b>Wedstrijden</b> vind je <b>'Voorbereiding inlezen'</b> achter de knop <b>'⋯'</b> naast <b>'+ Nieuwe wedstrijd'</b>. Kies de PDF en de app zoekt zelf
        de wedstrijd erbij, op de datum en de tegenstander in de kop van het blad. Past er maar één wedstrijd,
        dan ga je meteen naar het voorstel; past er niets of meer dan één, dan kies je zelf. Alleen geplande
        wedstrijden van de ploeg waarin je zit komen in aanmerking.</p>
      <div class="sec">Of vanuit de wedstrijd zelf</div>
      <p>Open een <b>geplande wedstrijd</b> waar nog <b>geen selectie</b> is ingegeven. Onder de knoppenrij
        staat <b>'Voorbereiding van de trainer (PDF)'</b>. Is er al een selectie, dan is die knop weg: het
        inlezen zou ze vervangen, en dat mag niet per ongeluk gebeuren. Wil je toch opnieuw beginnen, wis de
        selectie dan eerst via <b>Bewerken → Selectie wissen</b>.</p>
      <div class="sec">Aan die PDF geraken</div>
      <p>Dit doe je <b>op een computer</b>: in ProSoccerData op je gsm of tablet is er geen printvenster, dus
        raak je daar niet aan een PDF. Het inlezen zelf doe je daarna wel gewoon op het toestel waar je de PDF
        bij de hand hebt.</p>
      <ol class="hdl-list">
        <li>Ga <b>op een computer</b> naar <b>ProSoccerData</b> als afgevaardigde of trainer.</li>
        <li>Klik op een <b>geplande wedstrijd</b>.</li>
        <li>Kies rechtsbovenaan <b>'Bekijk wedstrijdvoorbereiding'</b>.</li>
        <li>Klik in het venster dat verschijnt op het <b>printicoon</b> en bewaar het document als <b>PDF</b>.</li>
        <li>Die PDF laad je hier op.</li>
      </ol>
      <p class="hdl-tip">Het bestand wordt op je eigen toestel gelezen. Er gaat niets naar een server, en het
        werkt dus ook zonder verbinding.</p>
      <div class="sec">Wat je eerst te zien krijgt</div>
      <p>Er wordt nog niets bewaard. Je krijgt een voorstel met drie delen:</p>
      <ul class="hdl-list">
        <li>De <b>wedstrijd</b> die op het blad staat. Klopt de datum of de tegenstander niet met de wedstrijd
          die je open hebt, dan zegt de app dat — waarschijnlijk heb je het verkeerde blad te pakken.</li>
        <li>De <b>selectie</b>: links de naam zoals ProSoccerData ze schrijft, rechts wie dat is in jouw kern.
          De namen hoeven niet exact gelijk te zijn. Wat de app niet zeker weet, wijs je zelf aan in de
          keuzelijst; iemand die niet mee hoort te gaan zet je op <b>'niet meenemen'</b>.</li>
        <li>De <b>opstelling per moment</b>, met de positienummers erbij. Een naam die niet gekoppeld raakte
          staat in het rood: koppel die eerst, anders blijft zijn plaats leeg.</li>
      </ul>
      <p>Pas als je op <b>'Alles overnemen'</b> tikt, wordt er iets bewaard.</p>
      <p class="hdl-tip">Lukt de <b>opstelling</b> niet — ze staat niet op het blad, of de app krijgt ze niet gelezen — dan kan je nog altijd <b>'Enkel de selectie overnemen'</b>. Je spelerslijst staat dan klaar met de rugnummers en de kapitein erbij, en de opstelling maak je zelf in het veldscherm. Dat scheelt nog steeds het meeste tikwerk.</p>
      <div class="sec">Wat er dan klaarstaat</div>
      <p>Een gewone selectie, een gewone opstelling en een gewoon wedstrijdplan — niet te onderscheiden van
        wat je zelf zou ingeven, en dus achteraf gewoon aan te passen. De momenten van het blad komen op de
        juiste plaats terecht: bij vier kwarten van vijftien minuten is <b>15'</b> de start van kwart 2, en
        <b>7'</b> het wisselmoment halverwege kwart 1.</p>
      <p style="margin-top:10px">De wissels zelf staan niet op dat blad — de trainer tekent enkel hoe de ploeg
        er op elk moment staat. De app leidt er zelf uit af wie erin en eruit gaat en wie er meeschuift,
        precies zoals wanneer je in de planning zelf een veld tekent.</p>
      <p style="margin-top:10px">De <b>formatie</b> wordt herkend aan de vorm van de opstelling en mee
        ingevuld. Herkent de app die vorm niet, dan zet ze de spelers zo goed mogelijk neer en zegt ze dat
        erbij — kijk de opstelling in dat geval zeker na.</p>
      <div class="sec">Een speler van een andere ploeg</div>
      <p>Komt er iemand van een <b>andere ploeg van je club</b> meehelpen en zet de trainer die op het blad,
        dan herkent de app dat: ze zoekt die naam ook op in de kernen van je andere ploegen en zet hem bij
        als <b>gastspeler</b>, met de koppeling naar de speler zoals hij daar bekendstaat. Zijn speelminuten
        en doelpunten van deze wedstrijd tellen daardoor ook mee in <b>zijn eigen</b> cijfers — je ziet dat
        bij hem terug als een optreden bij een andere ploeg.</p>
      <p style="margin-top:10px">In het voorstel staat bij zo'n speler uit welke ploeg hij komt, en onderaan wordt
        het nog eens apart gemeld. Weet de app het niet zeker, dan kies je hem zelf: de keuzelijst toont dan
        ook de spelers van je andere ploegen, netjes per ploeg gegroepeerd.</p>
      <p class="hdl-tip">Dit blijft <b>binnen je eigen club</b>, en enkel bij ploegen waar jij beheerder van
        bent. Speelt er iemand mee van een andere club, dan kan de app hem nergens terugvinden. Kies dan
        <b>'+ als losse speler toevoegen'</b>: hij komt op het wedstrijdblad en in het verslag, maar zonder
        koppeling — zijn minuten tellen dus nergens anders mee.</p>
      <div class="sec">Wat er niet in zit</div>
      <ul class="hdl-list">
        <li>Wie <b>niet beschikbaar</b> is. Het blad zegt wie meegaat, niet wie ziek of geblesseerd thuis
          bleef. Vul dat nadien aan via <b>Selectie</b>, anders klopt het aanwezigheidspercentage niet.</li>
        <li>De <b>wedstrijdgegevens</b> zelf — uur, terrein, soort, truikleur. Die blijven staan zoals ze in
          de app stonden; enkel de selectie, de opstelling en het plan komen van het blad.</li>
      </ul>
      <p class="hdl-tip">Loopt er iets mis met een blad? Bewaar die PDF. Met het bestand erbij is zo'n
        probleem meestal snel recht te zetten.</p>
    `
  },
  {
    titel: 'Live wedstrijd bijhouden',
    img: 'handleiding/screenshots/09_live_wedstrijd.png',
    img2: 'handleiding/screenshots/09b_pauze_opstelling.png',
    inhoud: `
      <ol class="hdl-list">
        <li>Tik op <b>'Start wedstrijd'</b>.</li>
        <li>Registreer events via de negen knoppen:<br>
          <b>Goal</b> · <b>Wissel</b> · <b>Hoekschop</b><br>
          <b>Gele kaart</b> · <b>Blessure</b> · <b>Vrije trap</b><br>
          <b>Rode kaart</b> · <b>Penalty</b> · <b>Meer</b><br>
          <span style="color:var(--txt2)">Onder <b>Meer</b> zitten de dingen die je zelden nodig hebt: een speler die de wedstrijd verlaat, een afgekeurd doelpunt en de kapitein wijzigen.</span>
        </li>
        <li><b>Wissel</b> brengt je naar het tabblad <b>Opstelling</b>, want daar gebeurt alles met
          plaatsen. Bovenaan dat tabblad staat <b>'‹ Wedstrijd'</b> om weer terug te keren.</li>
        <li>Onderaan het <b>Goal</b>-venster staat <b>'Hoe viel het?'</b> met een rijtje woorden:
          <b>Counter</b>, <b>Individuele actie</b>, <b>Collectieve aanval</b>, <b>Hoekschop</b>,
          <b>Vrije trap</b>, <b>Ingooi</b>, <b>Afstandsschot</b> en <b>Rebound</b>. Eén tik, of je
          laat het staan — het is optioneel en houdt je aan de zijlijn niet op. Nog eens tikken op
          hetzelfde woord zet het weer af. Het kan ook bij een <b>tegendoelpunt</b>; bij een
          strafschop staat het er niet, die zegt zelf al hoe hij viel — in de statistieken krijgt hij
          wél een eigen regel, zonder dat jij iets moet aanduiden. Vergeten? Je vult het achteraf
          in met het potloodje bij dat doelpunt in het verloop. De app telt die woorden op bij de
          statistieken — zie <b>Statistieken</b>.</li>
        <li>Het venster <b>Vrije trap</b> vraagt eerst <b>voor wie</b>. Daaronder staat
          <b>'Waarom?'</b> met <b>Buitenspel</b> en <b>Fout</b>, en een veldje waarin je zelf iets kan
          intikken — <i>hands</i>, <i>terugspeelbal</i>, <i>scheidsrechter in de weg</i>. Daarna tik je
          een speler aan: bij een vrije trap <b>voor</b> je ploeg is dat wie ze neemt, bij een vrije
          trap <b>tegen</b> je ploeg wie de fout maakte. Alles is optioneel — met <b>'niet ingeven'</b>
          leg je enkel het moment vast, en dat is één tik. Achteraf pas je het aan met het potloodje in
          het verloop.</li>
        <li><b>In de rust</b> regel je wissels en positiewissels in het tabblad <b>Opstelling</b> (er
          staat dan een oranje stipje bij): tik een <b>bankspeler</b> en dan een <b>speler op het
          veld</b> om te wisselen, of tik <b>twee spelers op het veld</b> om ze van positie te
          wisselen. Tik je een speler op het veld en dan een <b>lege plek</b>, dan verhuist hij
          daarnaartoe zonder ruil. Het veld toont meteen de opstelling van het volgende deel, en alles wordt
          doorgevoerd zodra je dat deel start.</li>
        <li>Met <b>'Notitie'</b> schrijf je in één zin op wat je opvalt. Die komt te staan bij het
          <b>deel dat loopt</b>, met de kloktijd ervoor — tik je tijdens kwart 2, dan staat ze bij
          kwart 2. In de rust is er geen deel bezig; dan komt ze bij de algemene notities. Het
          venster zegt telkens waar ze landt.</li>
        <li>De puntjes tonen de wedstrijddelen. De timer loopt per deel.</li>
        <li>Navigeer onderaan tussen <b>Wedstrijd</b>, <b>Opstelling</b> en <b>Verloop</b>.</li>
        <li>Komt een geselecteerde speler niet opdagen, of gaat hij onderweg <b>weg</b> — naar huis, of
          naar het tweede veld waar je ploeg op hetzelfde uur speelt? Onderaan het tabblad
          <b>Opstelling</b> staat <b>'Speler weghalen'</b>. Kies de speler en dan wat er aan de hand is:
          <b>'Niet aanwezig'</b> (hij krijgt geen speelminuten en telt als gemiste wedstrijd; via
          <b>'Herstel'</b> draai je het terug), of <b>'Vertrokken'</b>. Speelde hij al, dan stopt zijn teller
          op dat moment, blijven zijn gespeelde minuten staan en kan je meteen iemand inbrengen. Speelde hij
          nog niet, dan komt hij bij 'Niet aanwezig' te staan met de vermelding <b>speelt elders</b>, en telt
          die wedstrijd niet als gemist. Dezelfde keuze vind je ook bij <b>Meer</b> ('Speler verlaat de
          wedstrijd') en, bij een blessure, achter de knop <b>Blessure</b>.</li>
        <li>Komt er iemand <b>bij</b> — een laatkomer, of iemand die van dat tweede veld komt
          bijspringen? Onderaan het tabblad <b>Opstelling</b> staat <b>'Speler bijzetten'</b>. Kies
          hem uit je ploeg (of voeg hem toe als losse speler); hij komt op de <b>bank</b> en je brengt
          hem in met een gewone wissel. Zijn speeltijd start pas wanneer hij effectief het veld op
          gaat, en bij zijn naam komt <b>bijgekomen</b> te staan — in de app, in het verslag en in de
          PDF — zodat later duidelijk is waarom hij minder minuten heeft.</li>
        <li>In het tabblad <b>Opstelling</b> regel je wissels rechtstreeks op het veld: tik een
          <b>bankspeler</b> en dan een <b>speler op het veld</b> om te wisselen, of <b>twee
          veldspelers</b> om ze van plaats te wisselen. Je krijgt telkens een bevestiging en het
          wordt meteen doorgevoerd. Het kan ook via de knoppen <b>'Wissel'</b> en <b>'Meer'</b> →
          <b>'Positiewissel'</b>; daar tik je op het veld de <b>plek</b> aan waar de speler naartoe
          gaat, ook als die leeg is.</li>
        <li>Was je <b>nog niet klaar met de opstelling</b> toen het kwart al startte? Doe de wissel of
          de positiewissel gewoon, en vink in dat venster <b>'Dit hoorde bij de opstelling van dit
          kwart'</b> aan. Dan komt het niet als aparte regel in het verloop en kloppen de speelminuten.
          Dat vinkje staat er alleen de eerste minuten na de aftrap, want verderop in een kwart is een
          wissel gewoon een wissel. Merk je het pas later, dan kan het nog altijd: tik in het verloop
          op het <b>potlood</b> bij die wissel en kies <b>'Dit hoorde bij de opstelling van …'</b>.</li>
        <li>Gaat een speler er <b>ernstig geblesseerd</b> af, dan vraagt de app of hij nog terugkomt.
          Antwoord je <b>nee</b>, dan wordt hij nergens meer opgesteld of ingewisseld — ook niet
          wanneer hij in het plan van de trainer staat voor een volgend deel. Bij kramp of een lichte
          blessure wordt er niets gevraagd; staat zo iemand later toch weer in de opstelling, dan
          meldt de rust dat. Je hoeft daarna <b>geen aparte wissel</b> in te geven: zodra de blessure
          vastligt, vraagt de app zelf wie er in zijn plaats komt.</li>
        <li>Bij een <b>gele of rode kaart</b> kies je eerst voor wie: je eigen ploeg of de tegenstander.
          Bij je eigen ploeg staan ook je <b>bankspelers</b> in de lijst — met het merkje 'bank' — want
          een kaart voor protest vanaf de bank bestaat. Achteraan in dat raster staan nog twee kaartjes:
          <b>Trainer</b> en <b>Afgev.</b> Zo'n kaart komt in het verslag en in de PDF, maar ze komt bij
          niemand op naam en telt dus nergens mee bij de kaarten van een speler.</li>
        <li>Tik op <b>'Afsluiten'</b> om de wedstrijd te beëindigen. Daarna verschijnt <b>'Deel score'</b> om de uitslag te delen.</li>
      </ol>
      {{img2}}
      <p class="hdl-tip">Onder <b>Wedstrijdinfo</b> in het verslag staat <b>'Laatst bewerkt'</b>: wie er
        het laatst iets aan veranderde en wanneer. Die regel is er voor wie over de ploegen heen kijkt,
        dus alleen de <b>clubbeheerder</b> ziet ze. Ze staat niet op de PDF.</p>
      <p class="hdl-tip">Fout geregistreerd? Verwijder events via het tabblad <b>'Verloop'</b>, of tik
        op het <b>potlood</b> naast een gebeurtenis om de speler of de minuut aan te passen.</p>
      <p class="hdl-tip">Te vroeg op <b>'Start'</b> getikt? De eerste twee minuten van een deel staat
        er <b>'Toch nog niet gestart'</b> onder de klok. Je komt terug in de rust, met de opstelling
        die je klaarzette nog klaar. Te vroeg <b>afgefloten</b>? Dan staat er <b>'Te vroeg gestopt —
        verder in deel X'</b>.</p>
      <p class="hdl-tip">Staat de klok stil, dan kleurt ze op en staat er <b>PAUZE</b> onder — zo zie
        je in één blik dat er geen tijd loopt.</p>
      <p class="hdl-tip">Vergat je de klok te stoppen op het einde van een blok? In de rust staat
        <b>'Duur van [blok] aanpassen'</b> met de gelopen tijd erin. Zet je die recht, dan schuiven de
        gebeurtenissen van de latere blokken netjes mee. Achteraf kan het ook nog, via het potlood
        naast de blokduur in het verslag.</p>
      <p class="hdl-tip">Zijn er meerdere ploegbeheerders? Dat kan: registreren twee mensen op
        hetzelfde moment elk een doelpunt of een wissel, dan blijven ze allebei bewaard, en een
        toestel dat even zonder verbinding zat verliest niets. Wat wél één persoon moet doen, is de
        <b>klok bedienen</b> en de <b>wissels klaarzetten</b> — die worden niet samengevoegd, dus daar
        wint wie het laatst opslaat. Datzelfde geldt voor dezelfde gebeurtenis <b>aanpassen of
        wissen</b>. Merkt de app dat er nog iemand met deze wedstrijd bezig is, dan zegt ze het
        bovenaan het scherm; spreek dan even af wie ze bijhoudt.</p>
      <p class="hdl-tip">Bovenaan het startscherm staat een melding zodra je <b>offline</b> bent —
        ook wanneer je toestel wél verbinding lijkt te hebben maar er niets doorkomt, zoals op de
        wifi van een kantine. Je kan gewoon verder werken: alles wordt bewaard en gaat weg zodra er
        weer verbinding is.</p>
      <div class="sec">Twee wedstrijden op hetzelfde uur</div>
      <p>Bij de jongste reeksen speelt dezelfde ploeg vaak twee wedstrijden tegelijk, met twee groepjes
        op twee terreinen. Dat kan gewoon: elke wedstrijd wordt apart bijgehouden, ook wanneer beide
        toestellen met <b>hetzelfde account</b> aangemeld zijn. Op elk toestel zie je de stand van de
        andere wedstrijd meelopen, en de speelminuten van beide tellen bij dezelfde spelers op.</p>
      <p>Eén toestel per wedstrijd is wel de regel: laat twee mensen nooit dezelfde wedstrijd bedienen.
        En sluit elke wedstrijd af zodra ze gedaan is — een wedstrijd die blijft openstaan, laat haar
        klok doorlopen en geeft die spelers veel te veel minuten.</p>
      <p class="hdl-tip">Start je de tweede wedstrijd terwijl de eerste loopt, dan zegt de app niets —
        tenzij er iets fout dreigt te gaan: de andere wedstrijd staat al veel te lang open, of er
        staan spelers in beide selecties. In dat laatste geval krijg je hun namen te zien, want die
        zouden op twee klokken tegelijk speeltijd krijgen.</p>
    `
  },
  {
    titel: 'Wedstrijdverslag & PDF',
    img: 'handleiding/screenshots/11_wedstrijd_detail_2.png',
    img2: 'handleiding/screenshots/12_wedstrijd_detail_2.png',
    inhoud: `
      <p>Open een gespeelde wedstrijd voor de volledige samenvatting: eindscore, wedstrijdinfo, opstelling en alle events. Per event tik je op het potlood: in dat venster kan je het event bewerken of onderaan verwijderen.</p>
      <p class="hdl-tip">Voegde je net iets toe, paste je net iets aan, of verwijderde je iets? Bovenaan de eventlijst staat dan <b>'Net toegevoegd'</b>, <b>'Net aangepast'</b> of <b>'Net verwijderd'</b>, met een knop om het in één tik terug te draaien. Bij een aanpassing komt de gebeurtenis weer te staan zoals ze ervoor stond; bij een verwijdering komt ze gewoon terug in het verloop, met de score en de opstelling erbij. Die knop geldt voor je laatste ingreep en verdwijnt zodra je de app opnieuw opent.</p>
      <p class="hdl-tip">Wiste je een <b>tweede gele kaart</b>, dan ging de automatisch gegeven rode mee — die komen samen terug.</p>
      <div class="sec">Twee gebeurtenissen op dezelfde minuut</div>
      <p>Staan er een <b>wissel</b> en een <b>positiewissel</b> op dezelfde minuut, dan maakt hun volgorde uit: de app bouwt de opstelling in die volgorde opnieuw op. Standaard is dat de volgorde waarin je ze intikte. Klopt die niet, dan staat er bij de tweede een <b>pijltje omhoog</b> om ze een plaats naar voren te zetten.</p>
      <p class="hdl-tip">Het pijltje staat er alleen waar het iets verandert. Bij een doelpunt of een kaart op dezelfde minuut doet de volgorde niets, dus daar zie je het niet. En een positiewissel kan nooit vóór de wissel staan die die speler net binnenbracht — hij stond er dan nog niet, en de app houdt dat tegen.</p>
      <p style="margin-top:10px">Bij de wedstrijdinfo staat <b>'Bijgehouden door'</b>: de naam van wie de wedstrijd langs de lijn volgde. Die wordt vastgelegd bij de aftrap en staat ook op de PDF. Bij een wedstrijd die je achteraf invulde staat er niets — daar hield niemand ze bij.</p>
      <p style="margin-top:10px">Vlak onder de eindscore staan naast elkaar <b>'Bewerken'</b> en <b>'PDF en delen'</b>. Achter die tweede knop zitten het bericht met de uitslag, de <b>PDF</b> en de <b>export</b> (Excel/CSV of JSON). Helemaal onderaan staat <b>'Wedstrijd verwijderen'</b>: dat haalt ze uit de lijst, maar ze blijft bewaard in de <b>Prullenmand</b> op het ploegscherm, dus een misklik is recht te zetten. Achter <b>'Bewerken'</b> zit alles wat je nog kan aanpassen:</p>
      <ul class="hdl-list">
        <li><b>'Info bewerken'</b> — tegenstander, datum, uur, scheidsrechter …</li>
        <li><b>'Uitslag aanpassen'</b> — enkel bij een wedstrijd die je niet live gevolgd hebt.</li>
        <li><b>'Strafschoppen'</b> — een gelijkspel beslissen met een reeks, of de reeks alsnog ingeven. Bij het afsluiten van een gelijkspel vraagt de app er ook al naar.</li>
        <li><b>'Event toevoegen'</b> — voeg achteraf nog een event toe.</li>
        <li><b>'Wedstrijdinfo ophalen'</b> — vul een wedstrijd aan met wat er op de wedstrijdpagina staat.</li>
        <li><b>'Selectie aanpassen'</b> — haal spelers uit de selectie die uiteindelijk niets deden. Een speler die niet geselecteerd was, zet je er ook achteraf op <b>niet beschikbaar</b> met een reden.</li>
        <li><b>'Spelernotities'</b> en <b>'Rugnummers'</b> — per speler, enkel voor deze wedstrijd.</li>
        <li><b>'Startopstelling aanpassen'</b> — verzet de spelers van de aftrap, of wissel iemand van de bank erin.</li>
        <li><b>'Opstelling van een deel rechtzetten'</b> — pas de opstelling van een later blok aan.</li>
        <li><b>'Gebruik als template'</b> — een nieuwe wedstrijd met dezelfde ploeg en opstelling.</li>
        <li><b>'Heropenen'</b> — zet de wedstrijd weer op live, bv. als je te vroeg affloot.</li>
      </ul>
      <div class="sec">Een wedstrijd vergrendelen</div>
      <p>Ben je met een verslag klaar, dan kan je het <b>op slot zetten</b>: tik het <b>slotje</b> rechts
        bovenaan het verslag aan. Alle bewerkknoppen verdwijnen — de potloodjes, de kruisjes,
        'Bewerken', 'Event toevoegen' en 'Wedstrijd verwijderen' — zodat je er met een misklik niets
        meer aan verandert. Handig wanneer je een verslag nog vaak opent om iets op te zoeken.</p>
      <p class="hdl-tip">Het is geen slot op de gegevens maar een rem voor jezelf: <b>dezelfde tik zet
        het weer open</b>. Wat je ziet blijft volledig — je notities, de spelernotities en de hele
        tijdlijn staan er gewoon — en <b>PDF en delen</b> blijft werken. Voor een
        kijker verandert er niets: die kon toch al niets wijzigen. Vergrendelen kan pas zodra de
        wedstrijd afgesloten is.</p>
      <div class="sec">Een opstelling achteraf aanpassen</div>
      <p>Elke opstelling is achteraf recht te zetten, ook al zijn er wissels gebeurd. De snelste weg
        loopt via <b>Events</b>: naast de startopstelling van elk blok staat een <b>potloodje</b>. Tik
        het aan en je ziet het veld zoals dat blok begon; je zet het goed zoals in de rust — een
        speler en dan een lege plek, twee spelers om te ruilen, of iemand van de bank om te wisselen.</p>
      <p class="hdl-tip">De app rekent daarna de rest van de wedstrijd opnieuw door, dus <b>de
        speelminuten volgen mee</b>. Blokken waar je zelf een opstelling koos, blijven eruitzien zoals
        ze eruitzagen; een blok waar je <b>'zoals het vorige'</b> koos, volgt je aanpassing mee. Botst
        het met een wissel die later tijdens het spel gebeurde, dan zegt de app welke — en er verandert
        dan niets.</p>
      <div class="sec">Iemand uit de selectie halen</div>
      <p>Speel je met twee ploegen tegelijk, dan neem je vaak een ruimere selectie op dan er nodig is. Wie uiteindelijk de hele tijd bij de andere wedstrijd bleef, telt hier anders mee als <b>geselecteerd</b>. Met <b>'Selectie aanpassen'</b> haal je hem er achteraf alsnog uit: hij komt weer bij <b>niet geselecteerd</b> te staan, ook in de statistieken.</p>
      <p class="hdl-tip">Je kan enkel spelers weghalen die in deze wedstrijd <b>niets gedaan hebben</b>: geen speelminuut en geen enkele gebeurtenis op hun naam. Wie wél meespeelde staat grijs, met de reden erbij. Bij een <b>tornooiwedstrijd</b> kan het niet — daar geldt één selectie voor de hele dag, die je op de tornooipagina aanpast.</p>
      <div class="sec">Een wedstrijd aanvullen van de wedstrijdpagina</div>
      <p>Van een wedstrijd die niemand live gevolgd heeft, staat er achteraf vaak meer op de openbare wedstrijdpagina van <b>voetbalvlaanderen.be</b> dan in je app. Met <b>'Wedstrijdinfo ophalen'</b> — je vindt het achter <b>Bewerken</b>, zowel bij een geplande als bij een gespeelde wedstrijd — plak je het adres van die pagina en haalt de app op wat ze kan: de <b>selectie</b>, de <b>uitslag</b> met de doelpuntenmakers, de <b>kaarten</b>, de <b>scheidsrechter</b>, het <b>terrein</b>, de <b>trainer</b> en de <b>afgevaardigde</b>.</p>
      <p><b>Waar vind je die pagina?</b> Op <b>voetbalvlaanderen.be</b> klik je door naar je <b>club</b>, dan naar de juiste <b>ploeg</b>, en dan naar de <b>wedstrijd</b> zelf. Je zit goed wanneer je de uitslag ziet met daaronder de opstellingen van beide ploegen. Het adres van zo'n pagina eindigt op een wedstrijdnummer, zoiets als <b>voetbalvlaanderen.be/wedstrijd/7630157</b>.</p>
      <p>Dat adres plak je in de app. Op een telefoon tik je bovenaan in de adresbalk van je browser en kies je <b>kopiëren</b>; de deelknop van je browser werkt net zo goed. Opkuisen hoeft niet — staat er nog tekst rond de link, dan haalt de app het nummer er zelf uit. En ken je het wedstrijdnummer, dan mag je dat ook gewoon intikken.</p>
      <p>Je krijgt eerst te zien wat de app begrepen heeft, met per stuk een vinkje en per naam een keuzelijst om hem aan de juiste speler van je kern te hangen. Pas als je op <b>'Overnemen'</b> tikt, wordt er iets bewaard.</p>
      <p>Staat er bij een gegeven al iets anders dan op de pagina, zoals de <b>trainer</b>, de <b>scheidsrechter</b> of het <b>adres</b>, dan staat het vinkje <b>standaard aan</b>: het blad wint, en je ziet er bij staan wat er nu staat. Wil je het eigen gegeven houden, vink het dan uit. Enkel <b>datum</b>, <b>uur</b> en <b>soort</b> blijven standaard staan zoals je ze zelf hebt ingegeven.</p>
      <p><b>Dit is er voor de bovenbouw.</b> Daar wordt een wedstrijdblad ingevuld. Bij de jongste reeksen worden er geen uitslagen, rangschikkingen of opstellingen bijgehouden, dus valt er niets op te halen — die vul je gewoon zelf in met <b>'Uitslag zelf ingeven'</b>.</p>
      <p><b>En pas zodra het blad verwerkt is.</b> De opstellingen en de uitslag verschijnen op die pagina wanneer de bond het officiële wedstrijdblad verwerkt heeft, niet meteen na het laatste fluitsignaal. Kom je er te vroeg, dan zegt de app dat er nog geen spelers op de pagina staan; probeer het dan een paar dagen later opnieuw.</p>
      <p class="hdl-tip">Wat je zelf al ingaf, blijft staan tenzij je het vinkje uitdrukkelijk aanzet. Spelers worden alleen <b>toegevoegd</b>, nooit weggehaald. De opstelling per deel, de wissels en de speelminuten staan niet op die pagina en blijven handwerk. Lukt het ophalen niet — de pagina is van de voetbalbond, niet van deze app — dan verandert er niets en vul je gewoon in zoals altijd.</p>
      <div class="sec">Meerdere wedstrijden tegelijk</div>
      <p>Op het wedstrijdenscherm staat <b>'Bij de bond nakijken'</b>. Die knop loopt je openstaande wedstrijden af en zegt bij welke er intussen iets klaarstaat — handig, want de bond verwerkt een blad vaak pas dagen later. Daarna kan je ze in één beweging afhandelen met <b>'Alle … overnemen'</b>.</p>
      <p>Je krijgt dan eerst een <b>overzicht</b>, met de wedstrijden in twee groepen. Staat elke naam van het blad eenduidig in je kern, dan valt er niets te kiezen en mag die wedstrijd in één keer mee; je ziet per wedstrijd wat er zou binnenkomen. Is er iets twijfelachtigs — een naam die niet in je kern staat, of een blad dat niet bij die wedstrijd lijkt te horen — dan houdt ze haar eigen scherm. Er wordt pas iets bewaard als je bevestigt.</p>
      <p>Wat jouw oog nodig heeft, loop je daarna af als een <b>rij</b>: bovenaan staat <b>'1 / 3'</b>, en na elke bevestiging komt de volgende vanzelf. Met <b>'Deze overslaan'</b> ga je verder zonder er iets aan te veranderen.</p>
      <div class="sec">Wat staat er in het verslag?</div>
      {{img2}}
      <ul class="hdl-list">
        <li><b>Selectie</b> in vier groepen: wie in de selectie zat, wie <b>niet beschikbaar</b> was (met de reden erbij), wie <b>geselecteerd was maar niet aanwezig</b>, en wie <b>niet geselecteerd</b> was. Kwam iemand pas tijdens de wedstrijd bij de selectie, dan staat <b>bijgekomen</b> achter zijn naam; vertrok hij naar een ander veld, dan staat er <b>speelt elders</b>.</li>
        <li><b>Opstelling per deel</b> — een veld per kwart (of helft) met de stand bij de <b>start</b> van dat deel. Onder elk veld staat een kadertje met wat er in dat deel gebeurde, op volgorde van de klok: de <b>wissels</b> (rood pijltje eraf, groen pijltje erin), de <b>kaarten</b> met het gele of rode kaartje bij de naam, en de <b>positiewissels</b>. Daaronder staat de bank van dat deel.</li>
        <li><b>Tussenstand per deel</b>, wedstrijdstatistieken, keeperminuten, een spelerstabel met speelminuten per deel, en de volledige tijdlijn.</li>
      </ul>
      <p class="hdl-tip"><b>Elke kaart kan dicht.</b> Tik op de titel en de kaart vouwt in; het pijltje erachter zegt of ze open staat. Alles staat standaard open, en wat jij dichtklapt blijft dicht — ook bij een volgende wedstrijd. Dat is een instelling van jouw toestel, dus je ploeggenoten merken er niets van.</p>
      <div class="sec">Notities</div>
      <p>Er zijn er <b>drie soorten</b>, en ze zijn alle drie enkel voor beheerders — een kijker of een ouder ziet ze nergens:</p>
      <ul class="hdl-list">
        <li><b>Algemeen</b> — voor wat over de wedstrijd als geheel gaat.</li>
        <li><b>Per deel</b> — één stuk per kwart of helft. Wat je tijdens de wedstrijd met de knop <b>'Notitie'</b> intikt, komt hier vanzelf terecht, bij het deel dat op dat moment liep.</li>
        <li><b>Per speler</b> — via <b>Bewerken → Spelernotities</b>.</li>
      </ul>
      <p>Het algemene stuk en de stukken per deel staan samen in de kaart <b>Notities</b>, elk onder hun eigen kopje; je vult ze in met <b>'Bewerken'</b> daar. De notities per speler staan in een eigen kaart eronder. In de PDF staat alles in dezelfde volgorde.</p>
      <p class="hdl-tip">Een kopje verschijnt alleen wanneer er ook echt iets staat. Schreef je enkel iets bij kwart 3, dan zie je dus alleen <b>Kwart 3</b> — geen rij lege vakjes.</p>
      <div class="sec">PDF & delen</div>
      <ul class="hdl-list">
        <li>Tik op <b>'PDF en delen'</b> en kies <b>'Verslag als PDF'</b> voor een officieel wedstrijdverslag. De namen zijn selecteerbare tekst, dus je kan in de PDF zoeken.</li>
        <li>Kies <b>'Uitslag als bericht'</b> om te delen via je toestel (een kijker heeft enkel de knop <b>'Delen'</b>).</li>
        <li>Kies <b>'Gegevens exporteren'</b> voor een Excel/CSV- of JSON-bestand.</li>
        <li>Tik op <b>'Deel score'</b> voor de stand.</li>
      </ul>
    `
  },
  {
    titel: 'Statistieken',
    img: 'handleiding/screenshots/14_statistieken.png',
    inhoud: `
      <p>Via de tegel <b>Statistieken</b> op het homescherm zie je het overzicht van je ploeg per seizoen. Bovenaan staat een samenvattingskaart (gespeeld, gewonnen, gelijk, verloren, doelpunten); daaronder staan de secties die je open- en dichtklapt door op de titel te tikken.</p>
      <ul class="hdl-list">
        <li><b>Topschutters</b> en <b>Assists</b>.</li>
        <li><b>Clean sheets</b> — per keeper, op basis van de minuten die hij effectief in doel stond.</li>
        <li><b>Meeste speelminuten</b> en <b>Fair-play · minste speeltijd</b> — die tweede rekent de <i>gemiddelde</i> speeltijd per selectie, dus wie vaak geselecteerd wordt maar weinig speelt, staat bovenaan. Bedoeld om eerlijke speelkansen op te volgen.</li>
        <li><b>Geselecteerd</b> — in hoeveel procent van de <b>speeldagen</b> een speler in de selectie zat. Speel je met twee ploegen tegelijk, dan is dat samen één speeldag: je kan maar in één van beide staan. Wedstrijden horen bij dezelfde speeldag als ze op dezelfde dag of het weekend rond elkaar vallen, of als je er hetzelfde nummer bij <b>Speeldag</b> invulde — handig wanneer er één uitgesteld wordt naar de week erna. Speelde iemand er <b>twee van dezelfde speeldag</b>, dan telt dat ook als twee: bij hem staat er dan 2 van de 2, bij wie er één speelde 1 van de 1, en bij wie niet gekozen werd 0 van de 1. Wie <b>NB</b> stond, telt als gemiste speeldag, behalve met de reden 'speelt elders'.</li>
        <li><b>Hoe de doelpunten vielen</b> — twee lijstjes, <b>Gemaakt</b> en <b>Tegen</b>, met per woord hoeveel doelpunten er zo vielen. Het gaat over wat je bij een doelpunt aantikt in het <b>Goal</b>-venster (zie <b>Live wedstrijd bijhouden</b>). <b>Strafschoppen</b> krijgen er vanzelf een eigen regel: die hoef je niet aan te tikken, de app weet het al. Onderaan staat hoeveel doelpunten het écht over gaat — vul je het maar bij de helft in, dan zie je dat meteen. Dit blok verschijnt alleen als er iets in te zien valt.</li>
        <li><b>Posities</b> en <b>Kaarten</b>.</li>
      </ul>
      <div class="sec">Welke wedstrijden tellen mee?</div>
      <p>Bovenaan staan kaartjes met het <b>seizoen</b> en de <b>soort wedstrijd</b>. Je opent altijd op het huidige seizoen met <b>alle wedstrijden</b> erin. Ernaast staat het kaartje <b>Competitie</b>: één tik en je ziet enkel de competitiecijfers, nog een tik op <b>Alle wedstrijden</b> en je bent terug. Achter het filtertekentje kan je ook op beker, vriendschappelijk of een ploeglabel filteren.</p>
      <div class="sec">Wat mag een kijker zien?</div>
      <p>Bij elke sectie staat voor jou als beheerder een <b>oog-icoontje</b>. Tik erop om die sectie vrij te geven aan kijkers, of ze weer privé te zetten. Standaard zijn Topschutters, Assists en Clean sheets publiek en de rest privé. Een kijker ziet onderaan de melding dat er meer statistieken bestaan voor ploegbeheerders. Het <b>individuele spelersdetail</b> blijft altijd voorbehouden aan ploegbeheerders.</p>
      <p class="hdl-tip">Die oogjes gaan over <b>dit scherm</b>: de cijfers over een heel seizoen. Wat er in één wedstrijd gebeurde, staat altijd in het verslag van die wedstrijd — ook een gele of rode kaart. Het verschil is bewust: dat iemand in de 23e minuut geel kreeg, is een feit over die wedstrijd, terwijl een ranglijst van wie er dit seizoen de meeste kaarten pakte iets is dat je mag willen afschermen.</p>
      <div class="sec">Per speler</div>
      <p>Tik op een speler voor zijn detailpagina: doelpunten, assists, speelminuten, kaarten, keeperbeurten en zijn aanwezigheid. Vulde je bij zijn doelpunten in hoe ze vielen, dan staat er ook <b>'Hoe hij scoorde'</b>, met eronder over hoeveel van zijn doelpunten het gaat — bij een handvol doelpunten zegt zo'n lijstje nog weinig, en dat hoor je te zien. Onderaan staat <b>'Carrière — eerder bij'</b>: wedstrijden bij een vorige ploeg, voor spelers die via <b>'Spelers doorschuiven'</b> verhuisd zijn. Bovenaan dat blok staat de knop <b>'Volledige carrière — alle ploegen'</b>, voor wie aan de speler gekoppeld is en voor de clubbeheerder en de eigenaar: één overzicht van zijn wedstrijden over alle ploegen en seizoenen.</p>
      <div class="sec">Seizoen exporteren</div>
      <p>Onderaan staat <b>'Seizoen exporteren'</b>. Je kiest een seizoen en krijgt de cijfers van je
        ploeg als <b>Excel</b> (zes tabbladen: Overzicht, Spelers, Spelers per ploeg, Wedstrijden,
        Speeltijd en Tornooiwedstrijden) of los als <b>CSV</b> — de speeltijd per speler, of de
        wedstrijdenlijst. Handig om de speeltijd van een heel seizoen mee te nemen naar een gesprek
        met de TVJO of met een ouder.</p>
      <p class="hdl-tip">Tornooiwedstrijden staan in een eigen tabblad en tellen niet mee in de
        speeltijd: een tornooidag is vijf wedstrijdjes van tien minuten, en die zouden elk gemiddelde
        vertekenen. Spelernotities en kwetsuurdetails zitten er bewust <b>niet</b> in — in een bestand
        dat rondgestuurd wordt, horen die niet thuis.</p>
      <p class="hdl-tip"><b>Tornooiwedstrijden tellen niet mee</b> in deze statistieken — net zoals ze in een aparte lijst staan. Wel wordt geteld in hoeveel tornooien een speler in de selectie zat.</p>
    `
  },
  {
    titel: 'Tornooien',
    img: 'handleiding/screenshots/15_tornooi.png',
    inhoud: `
      <p>Een tornooi bundelt meerdere korte wedstrijden op één dag, met één selectie voor de hele dag. Je vindt het via de tegel <b>Tornooien</b> op het homescherm.</p>
      <div class="sec">Stap 1 — Tornooi aanmaken</div>
      <ul class="hdl-list">
        <li><b>Naam</b> (bv. Paastornooi Gent), <b>ploeg</b>, <b>datum</b> en <b>locatie</b>.</li>
        <li><b>Type wedstrijd</b> — de vorm waarin je die dag speelt (bv. 5v5 of 8v8).</li>
        <li><b>Aantal blokken</b> en <b>duur van een blok</b> — de standaardduur van de dag (tornooiwedstrijden zijn vaak één blok van 10 of 15 minuten). Elke nieuwe wedstrijd neemt ze over; wijkt er één af, dan pas je dat in die wedstrijd zelf aan.</li>
        <li><b>Trainer(s)</b> en <b>afgevaardigde(n)</b>. Vink aan wie er die dag bij is — er mogen er meerdere zijn — of typ een naam die niet in de ploeg staat. Die gelden voor élke wedstrijd van het tornooi: je geeft ze hier één keer in en past ze ook hier aan.</li>
      </ul>
      <div class="sec">Stap 2 — Selectie voor de hele dag</div>
      <p>Duid per speler aan of hij <b>Mee</b> is naar het tornooi, of <b>NB</b> (niet beschikbaar, met een reden naar keuze). Wie je niet aanduidt, is niet geselecteerd. Je kan hier ook per speler het rugnummer voor die dag aanpassen.</p>
      <p class="hdl-tip">Zonder selectie kan je nog geen wedstrijden toevoegen — de app waarschuwt je en biedt meteen de knop om ze in te geven.</p>
      <div class="sec">Wedstrijden toevoegen</div>
      <ol class="hdl-list">
        <li>Open het tornooi en tik op <b>'+ Wedstrijd toevoegen'</b>.</li>
        <li>Vul de <b>tegenstander</b> en het <b>uur</b> in. Het aantal blokken en de duur staan al ingevuld volgens de standaard van het tornooi; wijkt deze wedstrijd af, dan pas je ze hier aan.</li>
        <li>Optioneel: kies de <b>fase</b> (poulewedstrijd, 1/8, kwart- of halve finale, troostfinale, finale of plaatsingswedstrijd) en vul het <b>terrein</b> in. Is dat pas later bekend, dan vul je het aan via <b>Info bewerken</b> bij de wedstrijd. Met het vinkje <b>'Telt mee voor de punten'</b> kies je of de wedstrijd meetelt: bij een poulewedstrijd staat het standaard aan, in de eindronde af.</li>
        <li>Kies uit je tornooiselectie wie <b>mee</b> doet aan deze wedstrijd en zet de opstelling; wie je niet op het veld zet, begint op de bank. Daarna houd je de wedstrijd live bij zoals elke andere wedstrijd.</li>
      </ol>
      <p>Bij een gespeelde wedstrijd staat <b>'Kloon als nieuwe wedstrijd'</b>: dat neemt de formatie en de opstelling over, zodat je voor de volgende tegenstander enkel de naam en het uur hoeft in te vullen. Dezelfde knop staat in de wedstrijd zelf als <b>'Kloon als nieuwe tornooiwedstrijd'</b>.</p>
      <p class="hdl-tip">Zodra er een fase ingevuld is, staan de wedstrijden onder kopjes: <b>Eindronde</b> bovenaan en <b>Poulewedstrijden</b> eronder. Het tornooiverslag toont dan ook de stand voor elk apart.</p>
      <p class="hdl-tip">De <b>nieuwste</b> wedstrijd staat altijd bovenaan, volgens datum en uur, in welke volgorde je ze ook toevoegt. Wat al <b>gespeeld</b> is, schuift naar onderaan onder een eigen kopje, zodat bovenaan staat wat er nog komt. Vul je bij een wedstrijd geen uur in, dan komt die achteraan die dag.</p>
      <div class="sec">Iemand gaat vroeger naar huis</div>
      <p>Gaat een speler tijdens de dag weg — naar huis, of geblesseerd — meld hem dan meteen af voor
        de <b>rest van het tornooi</b>. Waar je hem ook van het veld haalt (<b>Speler weghalen</b>, <b>Meer</b> of <b>Event toevoegen</b>), er staat telkens een vinkje
        <b>'Ook niet beschikbaar voor de rest van het tornooi'</b>. Zonder dat vinkje geldt de
        afmelding enkel voor die ene wedstrijd en staat hij bij de volgende gewoon weer in de
        selectie. In het tornooiverslag blijft hij bij de dagselectie staan, met erbij tijdens welke wedstrijd hij wegging.</p>
      <div class="sec">Overzicht</div>
      <p>Bovenaan het tornooi zie je de info en het aantal geselecteerde spelers; zodra er wedstrijden gespeeld zijn, komt daar de balans (gewonnen, gelijk, verloren, doelpunten) bij. Onderaan kan je het hele tornooi verwijderen; het blijft bewaard in de <b>Prullenmand</b> op het ploegscherm.</p>
      <p class="hdl-tip">Tornooiwedstrijden staan apart: ze verschijnen niet in de gewone wedstrijdenlijst en tellen niet mee in de seizoensstatistieken. Wel wordt bijgehouden in hoeveel tornooien een speler in de selectie zat.</p>
    `
  },
  {
    titel: 'Als ploegbeheerder',
    img: 'handleiding/screenshots/05_beheer.png',
    img2: 'handleiding/screenshots/05b_beheer_toegang.png',
    inhoud: `
      <p>Eén ploeg heeft <b>twee schermen</b>, en de knop waarmee je erin gaat bepaalt welk:</p>
      <ul class="hdl-list">
        <li>De tegel <b>'Ploeg'</b> op het startscherm → <b>de ploeg zelf</b>: de spelerslijst, de trainers en afgevaardigden, en wat standaard klaarstaat bij een nieuwe wedstrijd. Tik op het <b>potlood</b> bovenaan om er iets aan te wijzigen; het kleurt groen zolang bewerken aanstaat.</li>
        <li>De <b>groene ronde knop met het schild</b> rechtsboven (hulptekst: Beheer) → <b>wie toegang heeft en de ploeg als geheel</b>. Daar staat <b>'Iemand uitnodigen'</b> (via link, QR-code of code van 6 tekens; wie via de link vervoegt komt binnen als <b>kijker</b>), <b>'Leden'</b> om iemand te promoveren of te degraderen en ploegbeheeraanvragen goed of af te keuren, en de <b>Prullenmand</b>.</li>
      </ul>
      <p class="hdl-tip">De <b>naam van de ploeg</b> staat daar niet bij: die wijzigt de <b>clubbeheerder</b>. De naam loopt door alle wedstrijden, de statistieken en de kalender van de bond, dus ze hoort bij de club — net als een ploeg aanmaken, archiveren en het clublogo. Moet ze anders, vraag het aan wie je club beheert.</p>
      <p class="hdl-tip">Een <b>uitnodiging vervalt na twee maanden</b>. In het uitnodigingsvenster staat
        tot wanneer ze geldig is; daarna maak je er met <b>'Nieuwe code'</b> een verse aan. De oude werkt
        dan niet meer.</p>
      <div class="sec">Een ouder koppelen aan zijn kind</div>
      <p>Een ouder koppelen aan zijn kind kan je niet zelf: dat doet de <b>clubbeheerder</b>, op clubniveau, zodat de koppeling bij de speler blijft ook als hij naar een andere ploeg doorschuift. Wel kan je bij <b>'Leden'</b>, bij een account dat nog geen kind volgt, op <b>'Kind koppelen'</b> tikken en het kind van jouw ploeg kiezen. Als ploegbeheerder is dat een <b>voorstel</b>: de clubbeheerder keurt het goed. Tot dan staat er bij het account <b>'Voorstel in afwachting'</b>, met de mogelijkheid om het in te trekken. Een account aan een <b>trainer</b> koppelen kan alleen de clubbeheerder. Ben je zelf clubbeheerder (of eigenaar), dan staat er bij een account <b>'Kind koppelen'</b>: dat koppelt meteen, zonder voorstel. En alleen een clubbeheerder of de eigenaar kan een <b>ploegbeheerder verwijderen</b> uit de ploeg. Zie de pagina <b>'Als clubbeheerder'</b>, onder <b>'Spelers koppelen aan accounts'</b>.</p>
      <p>Wat een gekoppeld account ziet: de <b>hele carrière</b> van zijn kind, en, omdat hij door de koppeling ook kijker van jouw ploeg wordt, de tegel en de spelerspagina binnen de ploeg. Zo kunnen er in je ledenlijst kijkers staan die je niet zelf uitnodigde. Niet waarom iemand afgemeld was of niet kwam opdagen, en geen notities: dat blijft beheerdersgebied. En hij ziet alleen zijn eigen kind, niet dat van een ander.</p>
      <p class="hdl-tip">Wil je een ouder uitnodigen die nog geen account heeft? Vraag de clubbeheerder om een <b>uitnodigingslink voor de speler</b>: wie ze opent, volgt jouw ploeg en is meteen aan het kind gekoppeld. Staat er bij een lid 'Volgt: …' onder zijn naam, dan is dat een oudere koppeling per ploeg.</p>
      <div class="sec">Leden zonder naam</div>
      <p>Onderaan de ledenlijst staat soms <b>'N zonder naam'</b>, dichtgeklapt. Daar zitten twee soorten mensen in: <b>gasten</b> die een wedstrijd volgden via een gastlink, en mensen die op een uitnodiging tikten maar de app nooit openden. Allebei hebben ze geen naam en geen e-mailadres, dus ze zijn van buitenaf niet te onderscheiden — vandaar één hoekje voor de twee.</p>
      <p>Je hoeft daar <b>niets</b> mee te doen. Ze zien wat een kijker ziet, en ze staan apart zodat je ledenlijst leesbaar blijft. Eén gastlink levert er trouwens één op <b>per toestel</b>, dus bij een ploeg waar veel ouders live meekijken loopt dat vanzelf op.</p>
      <p class="hdl-tip">Wil je opruimen, doe dat dan liefst tussen twee seizoenen. <b>Verwijderen blokkeert dat toestel</b>: die persoon raakt ook met een geldige gastlink niet meer binnen, tot je zijn toegang herstelt bij <b>'Eerder verwijderd'</b>. Midden in het seizoen sta je dan plots een ouder buiten te zetten die zondag gewoon wil meekijken.</p>
      <p class="hdl-tip">Verwijder je iemand bij <b>'Leden'</b>, dan is dat <b>blijvend</b>: hij kan
        zichzelf niet opnieuw toevoegen, ook niet met een oude uitnodigingslink. Onderaan de ledenlijst
        staat <b>'Eerder verwijderd'</b> met wie je weerde en wanneer — daar zet je met één tik de
        toegang weer open als je je bedenkt.</p>
      {{img2}}
      <p>Onderaan elk van de twee staat de knop naar het andere, dus je hoeft niet eerst terug naar het startscherm.</p>
      <p>In de <b>Prullenmand</b> blijven verwijderde wedstrijden en tornooien bewaard. Je ziet er wat er gewist is, wanneer en door wie, en zet het in één tik volledig terug: gebeurtenissen, opstelling en notities inbegrepen. Wil je iets écht kwijt, dan staat er naast elke regel ook <b>'Definitief wissen'</b> — dat haalt de bewaarde kopie weg en is niet meer terug te draaien.</p>
      <p class="hdl-tip">Als ploegbeheerder kan je alles voor je ploeg: wedstrijden aanmaken, live bijhouden, spelers beheren en PDF's genereren.</p>
      <p style="margin-top:10px">Op het startscherm staat een blok <b>'Niet afgesloten'</b>: wedstrijden waarvan de dag voorbij is en die nooit gestart of nooit beëindigd werden. Die staan niet meer bij 'Eerstvolgende' — daar horen ze niet — maar ze verdwijnen ook niet, want er hangt een verslag aan dat nog afgewerkt moet worden. Het blok staat dichtgeklapt met het aantal erin; tik het open om te zien wat je ermee kan doen.</p>
      <p style="margin-top:10px">Een <b>nieuwe ploeg</b> aanmaken doe je niet zelf — dat doet de clubbeheerder binnen de club (zie de volgende pagina). Contacteer de clubbeheerder van je club.</p>
    `
  },
  {
    titel: 'Als clubbeheerder',
    img: 'handleiding/screenshots/02_ploeg_toevoegen.png',
    img2: 'handleiding/screenshots/30_clubronde.png',
    inhoud: `
      <p>Een <b>clubbeheerder</b> beheert alle ploegen van één club. De eigenaar stelt je aan als clubbeheerder. Alles wat over de club gaat, staat op één scherm: <b>Clubbeheer</b>.</p>
      <p>Je raakt er langs drie wegen, en ze komen alle drie op hetzelfde scherm uit:</p>
      <ul class="hdl-list">
        <li>de <b>groene clubbalk</b> boven je ploegen op <b>'Mijn ploegen'</b> — de dagelijkse weg. Beheer je een club waarvan je zelf geen ploeg volgt, dan staat die gewoon als een eigen balk onder je ploegen, met haar naam erop;</li>
        <li>vanuit een <b>ploeg</b>: op het beheerscherm van die ploeg staat onderaan <b>'&lt;club&gt; beheren'</b>, zodat je niet eerst terug moet;</li>
        <li>beheer je <b>meerdere clubs</b>, dan wissel je bovenaan het clubscherm van club zonder ergens terug te gaan.</li>
      </ul>
      <div class="sec">Wat er nu loopt bij je club</div>
      <p>Iedereen heeft dit kader bovenaan <b>'Mijn ploegen'</b>, maar voor jou gaat het over de <b>hele club</b> in plaats van over de ploegen die je zelf volgt — ook de ploegen die je niet volgt staan erin. Er passen er twee; lopen er meer, dan brengt de regel <b>'Nog 3 andere lopen'</b> je naar het scherm <b>Live</b> met allemaal.</p>
      <p style="margin-top:10px">Tik een wedstrijd aan en je zit erin; de app wisselt onderweg zelf van ploeg. Zolang je kijkt, werkt de stand zichzelf bij; met <b>'Verversen'</b> haal je ze meteen op.</p>
      <p class="hdl-tip">Loopt er niets, dan staat er niets — dit gaat enkel over wat er op dit moment gespeeld wordt. Wil je weten wat er vandaag nog komt, kijk dan in de kalender van een ploeg.</p>
      <div class="sec">Ploegen beheren</div>
      <ul class="hdl-list">
        <li><b>'Nieuwe ploeg in deze club'</b> — maak een ploeg aan binnen je club. Vink aan of je zelf het dagelijks beheer doet (dan verschijnt de ploeg ook in 'Mijn ploegen'). Dit is de enige plek waar een ploeg gemaakt wordt.</li>
        <li><b>Tik een ploeg aan</b> — ga naar het ploegscherm van die ploeg, met haar wedstrijden, spelers en leden. Daar zit ook de <b>naam van de ploeg</b>: tik op <b>'Beheer'</b> en dan op <b>'Naam wijzigen'</b>. Alleen jij kan dat — een ploegbeheerder ziet die knop niet.</li>
        <li>Achter het menu <b>'⋯'</b> bij elke ploeg staan de zeldzamere handelingen. <b>'Archiveren'</b> — zet een ploeg weg zonder ze te verwijderen; ze verdwijnt uit de actieve lijsten maar behoudt alle gegevens en kan hersteld worden. Dit is wat je wil bij een ploeg die niet meer speelt.</li>
        <li>Ook in dat menu: <b>'Verwijderen'</b> — definitief wissen. Deze knop staat grijs: enkel de maker van de app kan dat. Vraag het aan hem als het echt moet.</li>
      </ul>
      <p class="hdl-tip">Aanmaken, archiveren en verwijderen van een hele ploeg staan alle drie hier, in Clubbeheer — niet op het ploegscherm zelf. Zo kan niemand tijdens het dagelijkse werk per ongeluk een ploeg wissen. Om dezelfde reden is ook de <b>ploegnaam</b> van jou en niet van de ploegbeheerder.</p>
      <div class="sec">De ploegen aan de voetbalbond koppelen</div>
      <p>Dit is de eerste zet bij de opstart van een club, en het scheelt je nadien veel werk: tik in Clubbeheer op <b>'Ploegen van de voetbalbond'</b>. Je geeft één keer je <b>clubnummer</b> en zegt dan per ploeg van de bond bij welke ploeg in de app ze hoort. Bestaat die er nog niet, dan laat je ze meteen aanmaken.</p>
      <p>Daarna haalt elke ploegbeheerder zijn kalender op met één tik, zonder ergens iets te downloaden — en bij elke wedstrijd komt haar wedstrijdnummer mee, waardoor <b>'Wedstrijdinfo ophalen'</b> achteraf geen link meer nodig heeft. Komt er in de loop van het seizoen een ploeg bij, dan open je dit scherm opnieuw en koppel je alleen die.</p>
      <p class="hdl-tip">Alleen jij kan dit: een ploegbeheerder ziet op zijn ploegscherm wél aan welke bondsploeg zijn ploeg hangt, maar kan het niet wijzigen. Een koppeling hoort bij de club, net als de clubnaam en het clublogo — anders zoeken twintig mensen hetzelfde clubnummer op, met twintig kansen om de verkeerde ploeg aan te vinken.</p>
      <div class="sec">Een trainer uitnodigen</div>
      <ol class="hdl-list">
        <li>Open de ploeg met <b>'Openen'</b>, tik op de tegel <b>'Ploeg'</b> en dan bij <b>'Mensen met toegang'</b> op <b>'Iemand uitnodigen'</b>.</li>
        <li>Bezorg de trainer de <b>uitnodigingslink</b> (of QR-code / code). Hij komt eerst binnen als kijker.</li>
        <li>Ga naar <b>'Leden'</b> en <b>promoveer</b> hem tot ploegbeheerder.</li>
      </ol>
      <div class="sec">Spelers doorschuiven</div>
      <p>Elk seizoen schuiven de lichtingen door. Tik in Clubbeheer op <b>'Spelers doorschuiven'</b>, kies <b>van</b> welke ploeg <b>naar</b> welke, en vink aan wie meegaat — met <b>'Allemaal'</b> als snelkoppeling. Je krijgt eerst te zien wie meegaat en hoeveel spelers achterblijven.</p>
      <ul class="hdl-list">
        <li><b>Iedereen houdt zijn verleden.</b> Op de spelerspagina blijft onder <b>'Carrière — eerder bij'</b> staan wat hij bij zijn vorige ploeg deed. Zijn oude wedstrijden blijven bij die ploeg, met zijn naam erin.</li>
        <li><b>Doe het niet met de hand.</b> Tik je een speler in de nieuwe ploeg opnieuw in, dan is dat voor de app een nieuwe persoon en blijft zijn carrière-overzicht leeg. Gebruik altijd dit scherm.</li>
        <li><b>Begin bij de oudste ploeg</b> — eerst U12 naar U13, dan U11 naar U12, en zo verder. Omgekeerd staan er even twee lichtingen in één lijst en moet je bij het aanvinken opletten.</li>
        <li>Wie <b>stopt</b>, gaat niet mee: die haal je daarna uit de spelerslijst bij <b>Ploeg</b> — en ook dat kan je daar ongedaan maken.</li>
      </ul>
      <p class="hdl-tip">Fout doorgeschoven? Meteen na de beurt staat er <b>'Ongedaan maken'</b>, dat beide spelerslijsten exact terugzet.</p>
      <p>Na het schrijven leest de app beide lijsten terug. Staat een speler nog bij de bronploeg, of ontbreekt hij bij de doelploeg, dan krijg je een melding in plaats van 'overgezet'. Staat dezelfde persoon al in de doelploeg, dan komt er geen tweede record bij. De statistieken voegen een doorgeschoven speler samen tot één rij.</p>
      <p>Wie aan een doorgeschoven speler <b>gekoppeld</b> is en de oude ploeg volgde, volgt vanaf dan ook de nieuwe ploeg. De oude ploeg blijft in zijn lijst staan; verlaten kan hij ze zelf.</p>
      <div class="sec">Spelers koppelen aan accounts</div>
      <p>Een ouder (of grootouder) die de <b>carrière van een kind</b> wil volgen, koppel jij aan die speler. Dat gebeurt op clubniveau, dus niet bij een ploeg: de koppeling hangt aan de <b>speler</b> en blijft kloppen als hij doorschuift. In Clubbeheer staat onder <b>Trainers</b> het blok <b>Spelers</b>, met erin hoeveel spelers en accounts gekoppeld zijn. Tik op <b>'Spelers koppelen'</b> voor het koppelscherm.</p>
      <p>Een gekoppeld account wordt ook <b>kijker</b> van elke ploeg waar het kind in de kern staat. Volgt iemand die ploeg nog niet, dan staat dat bovenaan het koppelscherm, met een lijst om ze in één keer toe te voegen. Wie geblokkeerd is of de ploeg zelf verliet, komt er niet vanzelf weer bij. Bij <b>'Ontkoppelen'</b> vraagt de app of het account kijker blijft.</p>
      <p>Je kan het ook <b>omgekeerd</b>: bovenaan het koppelscherm kies je <b>'Per account'</b>. Dan zoek je een account op naam of e-mail (met het vinkje <b>'Nog zonder kind'</b> zie je wie nog niemand heeft) en voeg je daar het kind aan toe, of haal je er een af.</p>
      <p>Ook <b>ploegbeheerders</b> kunnen een koppeling <b>voorstellen</b> (bij 'Leden' van hun ploeg). Zulke voorstellen staan bij Clubbeheer → Spelers, in de kop van het blok ("· 2 voorstellen"). Bij elk voorstel zie je het account, het kind en wie het voorstelde, en of het account al aan een ander kind hangt. <b>Goedkeuren</b> legt de koppeling, <b>Afwijzen</b> wist het voorstel. Dit werkt pas nadat de nieuwe beveiligingsregels gepubliceerd zijn.</p>
      <ul class="hdl-list">
        <li>Je ziet <b>alle spelers van alle ploegen</b> van de club. Zoek op naam of ploeg, kies één ploeg, of vink <b>'Nog zonder account'</b> aan om enkel wie nog niemand heeft te zien. De spelers staan gesorteerd op familienaam en bovenaan staat hoeveel je ziet.</li>
        <li>Tik op een speler: bovenaan staan zijn <b>gekoppelde accounts</b> (met <b>'Ontkoppelen'</b>), eronder kies je er een bij. Je kan kiezen uit de mensen die een ploeg van de club volgen. <b>Meerdere accounts</b> per speler kan.</li>
        <li>Is het account lid van de ploeg van de speler, dan werken ook de tegel en de spelerspagina binnen die ploeg meteen.</li>
      </ul>
      <p><b>Een ouder zonder account?</b> Tik bij de speler op <b>'Uitnodigingslink maken'</b>. Je krijgt een link, QR-code en code, twee maanden geldig. Wie ze opent, meldt zich aan of registreert zich, volgt de ploeg van het kind en is meteen aan hem gekoppeld. Meerdere mensen kunnen dezelfde link gebruiken, bijvoorbeeld twee ouders.</p>
      <p>Bij de speler staan onder <b>'Uitnodigingen'</b> alle links die je maakte: tot wanneer ze gelden, hoeveel accounts ze al gebruikten, en de knoppen <b>'Link'</b> (opnieuw tonen of delen) en <b>'Intrekken'</b>. Trek je een link in, dan kan wie ze nog niet gebruikte er niet meer mee binnen; wie er al mee binnenkwam, blijft gekoppeld tot jij hem bovenaan ontkoppelt.</p>
      <p class="hdl-tip">Wil je zelf de carrière van een speler zien, ook zonder gekoppeld te zijn? Open zijn spelerspagina via de statistieken en tik op <b>'Volledige carrière — alle ploegen'</b>. Dat kan enkel de clubbeheerder en de eigenaar.</p>
      <div class="sec">Clubronde — over alle ploegen heen</div>
      {{img2}}
      <p>Alles in de app hangt normaal aan de ploeg die je open hebt. Met <b>'Clubronde'</b> werk je over je hele club tegelijk. Je krijgt per ploeg één regel, rechtstreeks uit de databank — ook van ploegen die je op dit toestel nooit opende: hoeveel wedstrijden er zijn, hoeveel er <b>niet afgesloten</b> zijn, hoeveel er <b>zonder uitslag</b> staan en hoeveel er <b>geen wedstrijdnummer</b> van de bond hebben. Met <b>'Openen'</b> spring je meteen in die ploeg.</p>
      <p>Daaronder staan drie rondes. Elke ronde toont eerst wat ze van plan is; er wordt pas iets bewaard als je bevestigt.</p>
      <p><b>'Kalenders ophalen'</b> gaat bij elke gekoppelde ploeg de kalender van de bond af en zoekt de wedstrijden die nog niet in de app staan. Je krijgt ze per ploeg te zien, elk met een <b>vinkje</b>: zo kies je per ploeg wat er mee moet en wat niet. Het vinkje naast de ploegnaam zet die hele ploeg in één tik aan of uit. Deze ronde <b>voegt alleen toe</b>: een wedstrijd die al in de app staat blijft onaangeraakt, ook als het uur bij de bond intussen veranderde. Dat werk je bij in die ploeg zelf, waar je het ziet.</p>
      <p>Naast elke voorgestelde wedstrijd staat <b>bij welke ploeg ze terechtkomt</b>. Deelt de bond er een in bij de verkeerde ploeg, kies dan de juiste uit het lijstje: alle ploegen van je club staan erin, ook die zonder koppeling met de bond. De app kijkt dan na dat ze daar niet al staat, en bij de ploeg waar de bond ze had, komt ze een volgende ronde niet meer terug.</p>
      <p class="hdl-tip">Wat je <b>uitvinkt</b>, komt een volgende ronde niet meer terug — net als bij het inlezen van een kalender in de ploeg zelf. En wat je dáár liet liggen, blijft hier ook liggen. Wil je van een ploeg <b>geen enkele</b> wedstrijd? Vink ze allemaal uit en bevestig met <b>'Geen enkele toevoegen'</b>: zonder die bevestiging onthoudt de app je keuze niet, en staan ze er de volgende keer gewoon weer.</p>
      <p><b>'Wedstrijdnummers bijplaatsen'</b> zet het <b>wedstrijdnummer</b> van de bond bij de wedstrijden die er nog geen hebben. Je ziet eerst per ploeg welke wedstrijd welk nummer krijgt. Datum, uur en tegenstander blijven staan zoals jij ze hebt — er gaat enkel een nummer bij.</p>
      <p class="hdl-tip">Dat nummer is wat <b>'Wedstrijdinfo ophalen'</b> nodig heeft om het wedstrijdblad te vinden. Eén ronde en je ploegbeheerders hoeven nergens meer een link te gaan zoeken.</p>
      <p>De app koppelt op drie dingen tegelijk: de <b>dag</b>, de <b>tegenstander</b> en de <b>ploeg</b>. Klopt één daarvan niet, dan krijgt die wedstrijd niets — een nummer op de verkeerde wedstrijd is erger dan geen nummer. Onder de voorstellen staat daarom <b>'Hier kan er geen nummer bij'</b>, met per wedstrijd de reden: niets in de kalender op die dag, een andere tegenstander dan de bond heeft staan, of een andere ploeg. Zet het recht in die ploeg en draai de ronde opnieuw.</p>
      <p><b>'Wedstrijdbladen ophalen'</b> kijkt bij de bond na wat er op het blad staat van de wedstrijden waarvan de datum voorbij is en die nooit afgewerkt werden, over alle ploegen heen. Een wedstrijd die je zélf afsloot met <b>'geen uitslag'</b> hoort daar niet bij: daar heb je al over beslist, en anders zouden het elke ronde dezelfde zijn die de plaatsen innemen. Wil je er toch nog eens bij, dan kan dat in die ploeg zelf met <b>'Bij de bond nakijken'</b>. Elke nagekeken wedstrijd komt in één van drie lijsten terecht.</p>
      <ul class="hdl-list">
        <li><b>In één keer</b> — elke naam van het blad komt eenduidig terug in de kern van die ploeg. Daar valt niets te kiezen, dus die mogen samen mee: uitslag, wedstrijdgegevens, selectie, kaarten en speelminuten.</li>
        <li><b>Jouw oog nodig</b> — met de reden erbij. Tik een wedstrijd aan en je komt rechtstreeks op haar voorstelscherm terecht: de app wisselt zelf naar die ploeg en neemt het blad mee dat ze net ophaalde. Staan er meer van dezelfde ploeg, dan loop je ze af als een <b>rij</b> met <b>'Alle … nakijken'</b>.</li>
        <li><b>Nog niets bij de bond</b> — het blad staat er nog niet, het nummer wordt niet herkend, of het ophalen lukte niet. Hier valt nu niets te doen: de bond verwerkt een blad soms dagen na het laatste fluitsignaal. Draai de ronde later nog eens.</li>
      </ul>
      <p class="hdl-tip">De bond wordt per wedstrijd apart bevraagd, dus deze ronde kijkt tot twee maanden terug en stopt na honderd wedstrijden. Zijn het er meer, dan staat dat onderaan en draai je ze straks nog eens.</p>
      <div class="sec">Cijfers per ploeg</div>
      <p>Eén regel per ploeg van je club, voor het lopende seizoen: hoeveel wedstrijden gespeeld, winst-gelijk-verlies, doelpunten voor en tegen, en de <b>gemiddelde speeltijd</b> van een speler in een wedstrijd waarin hij meedeed. Onderaan staat de club samen. Handig om in één blik te zien waar de speeltijd scheef zit; tornooien tellen niet mee.</p>
      <div class="sec">Clubexport (Excel)</div>
      <p>Met <b>'Clubexport'</b> haal je de cijfers van <b>alle</b> ploegen van je club op — ook van ploegen die je op dit toestel nooit opende. Je kiest eerst het <b>seizoen</b>. Het bestand heeft zes tabbladen:</p>
      <ul class="hdl-list">
        <li><b>Spelers</b> — één regel per speler, met zijn speeltijd over al zijn ploegen samen. Dit is de tabel voor de vraag <i>"heeft dit kind genoeg gevoetbald?"</i>, ook als hij halfweg het seizoen van ploeg veranderde.</li>
        <li><b>Spelers per ploeg</b> — dezelfde speler opgesplitst per ploeg, voor de vraag <i>"hoe is de speeltijd in mijn ploeg verdeeld?"</i>.</li>
        <li><b>Overzicht</b>, <b>Wedstrijden</b>, <b>Speeltijd</b> (de ruwe tabel per speler per wedstrijd) en <b>Tornooiwedstrijden</b>.</li>
      </ul>
      <p><b>Tornooiwedstrijden staan apart</b> en tellen niet mee in de speeltijd: een tornooidag is vijf wedstrijdjes van tien minuten, en die zouden elk gemiddelde vertekenen. Je vindt het aantal tornooien terug in het Overzicht.</p>
      <p class="hdl-tip">Spelernotities en kwetsuurdetails zitten er bewust <b>niet</b> in. In de app zijn die enkel voor beheerders; in een bestand dat rondgestuurd wordt, zijn ze dat niet meer.</p>
      <div class="sec">Back-up van de hele club</div>
      <p>Daarnaast staat er <b>'Back-up van de hele club'</b>. Dat is iets anders dan de Excel: die is om te <b>lezen</b>, de back-up is om terug te <b>zetten</b>. Ze haalt van elke ploeg van de club de spelers, de wedstrijden en de tornooien op — ook van ploegen die niet bij <b>'Mijn ploegen'</b> staan — en levert hetzelfde soort bestand als de gewone back-up bij <b>Instellingen → Gegevens overzetten</b>.</p>
      <p>Terugzetten gaat langs diezelfde weg, met <b>'Bestand inlezen'</b>. Daar kies je per ploeg wat er terug moet. Eén ding om te weten: een ploeg die niet bij <b>'Mijn ploegen'</b> staat, geldt daar als een vreemde ploeg — je kan haar wedstrijden dan alleen aan een andere ploeg toewijzen. Zet ze dus eerst bij je ploegen (in Clubbeheer, met de knop <b>'Bij mijn ploegen'</b>), en zet daarna terug.</p>
      <p class="hdl-tip">Anders dan de Excel bevat dit bestand <b>wél</b> de notities bij wedstrijden en spelers: een back-up die de helft mist, is geen back-up. Het gaat dus om gegevens over kinderen — bewaar het zoals je een ledenlijst bewaart, en stuur het niet zomaar door.</p>
      <div class="sec">Extra</div>
      <ul class="hdl-list">
        <li><b>Clublogo</b> — stel bovenaan in Clubbeheer het clublogo in. Het verschijnt bij je club op 'Mijn ploegen', onderaan de ploegpagina en in de wedstrijd-PDF.</li>
      </ul>
    `
  },
  {
    // GEGEVENS EN PRIVACY (Tims keuze van 25-08-2026, punt 3 van zijn lijst). Het gaat om kinderen,
    // dus dit hoort in de handleiding te staan en niet enkel in een juridische tekst die niemand
    // opent. De derde alinea is de eerlijke: een kijker KRIJGT de wedstrijdgegevens volledig op zijn
    // toestel, ook al toont het scherm ze niet. Dat blijft zo (Tims keuze: laten zoals het is), maar
    // het hoort er dan wel bij te staan — anders belooft de app een scheiding die er niet is.
    titel: 'Gegevens en privacy',
    inhoud: `
      <p>Deze app houdt gegevens bij over <b>kinderen</b>. Hieronder staat wat er precies bewaard wordt, waar het staat en wie het kan zien.</p>
      <div class="sec">Wat de app bewaart</div>
      <ul class="hdl-list">
        <li><b>Van een speler:</b> zijn naam, en als je ze invult een rugnummer, een positie en een voorkeurszijde.</li>
        <li><b>Per wedstrijd:</b> of hij in de selectie zat, waar hij stond, hoeveel hij speelde, zijn doelpunten, assists en kaarten — en wat jij zelf intikt: de reden van afwezigheid, een notitie bij een speler, een notitie bij de wedstrijd.</li>
        <li><b>Van jou als gebruiker:</b> je naam en e-mailadres, om je aan te melden en om te tonen wie er toegang heeft tot een ploeg. En je <b>gsm-nummer</b>, om je te kunnen contacteren over de app: dat zien enkel jijzelf en de maker van de app, niet je ploegbeheerder. De maker kan ook zelf een nummer bij je account noteren. Wijzigen kan bij <b>Instellingen → Account</b>.</li>
        <li><b>De carrière van een speler:</b> per afgesloten wedstrijd een regel met enkel <b>zijn eigen</b> cijfers — de datum, de tegenstander, de uitslag, zijn speeltijd, doelpunten, assists en kaarten. Geen namen van andere spelers, geen notities, geen reden van afwezigheid. Die regels staan bij de <b>speler</b> en niet bij een ploeg, zodat ze bij elkaar blijven als hij doorschuift.</li>
      </ul>
      <p>Van spelers wordt <b>geen</b> geboortedatum, adres, telefoonnummer of medisch gegeven bewaard, en er zitten <b>geen foto's</b> in de app.</p>
      <div class="sec">Waar het staat</div>
      <p>Alles staat op de <b>toestellen</b> van de mensen die de ploeg volgen. Meld je je aan, dan staat het daarnaast ook in de <b>databank van de app</b>, zodat medebeheerders en kijkers dezelfde wedstrijd zien. Zonder verbinding werkt de app gewoon door en gaat alles later alsnog door.</p>
      <div class="sec">Wie wat ziet</div>
      <ul class="hdl-list">
        <li><b>Ploegbeheerders</b> zien alles van hun ploeg.</li>
        <li><b>Kijkers</b> zien op hun scherm enkel wat jij vrijgeeft. Bij <b>Statistieken</b> bepaal je met de <b>oogjes</b> welke onderdelen zij te zien krijgen; notities bij spelers en redenen van afwezigheid blijven altijd voor beheerders.</li>
        <li><b>De carrière van een speler</b> zien de accounts die <b>aan hem gekoppeld</b> zijn (meestal zijn ouders), de clubbeheerder en de eigenaar. Een gekoppeld account ziet ze ook als het geen lid meer is van de ploeg waar de speler speelde. Wie een koppeling wil laten verwijderen, vraagt het aan de clubbeheerder: die ontkoppelt het account bij Clubbeheer → Spelers koppelen.</li>
      </ul>
      <p class="hdl-tip"><b>Belangrijk om te weten:</b> een kijker krijgt de wedstrijden van je ploeg wel <b>volledig op zijn toestel</b> binnen — zijn scherm toont niet alles, maar de gegevens zijn er. Geef toegang dus enkel aan mensen die je vertrouwt, en haal iemand weg bij <b>Leden</b> zodra hij er niet meer bij hoort. Wie je verwijdert, kan er ook met een oude uitnodiging niet opnieuw in.</p>
      <div class="sec">Wat je zelf kan doen</div>
      <ul class="hdl-list">
        <li>Een <b>speler verwijderen</b> uit de ploeg bij <b>Ploeg</b>. Zijn naam blijft staan in wedstrijden die al gespeeld zijn — dat is de geschiedenis van die wedstrijd.</li>
        <li>Een <b>wedstrijd verwijderen</b> onderaan het verslag. Dan verdwijnt ook alles wat erin stond.</li>
        <li>Een <b>ploeg archiveren of laten verwijderen</b> via Clubbeheer.</li>
        <li>Vragen over de gegevens van je kind gaan naar de <b>afgevaardigde of de club</b>: zij beheren de ploeg, niet de app.</li>
      </ul>
    `
  },
];

let hdlPagina = 0;
function renderHandleiding(p) {
  hdlPagina = p;
  const pagina = HANDLEIDING_PAGINAS[p];
  const totaal = HANDLEIDING_PAGINAS.length;
  const tabs = HANDLEIDING_PAGINAS.map((pg, i) =>
    `<button class="hdl-tab${i === p ? ' active' : ''}" onclick="hdlGo(${i})">${pg.titel}</button>`
  ).join('');
  const shot = src => `<img src="${src}" class="hdl-img" onerror="this.style.display='none'">`;
  // EEN BEELD BIJ ZIJN EIGEN UITLEG (Tim, 25-08-2026). Alle beelden stonden in één rij bovenaan, ook
  // op pagina's met twee — dus las je eerst twee schermafbeeldingen en pas daarna waar ze over gaan.
  // Zet je ergens in de tekst `{{img2}}` (of `{{img}}`), dan verhuist dat beeld naar precies die
  // plek en valt het bovenaan weg. Zonder zo'n aanduiding verandert er niets.
  const inhoudRuw = pagina.inhoud || '';
  const inline = sleutel => inhoudRuw.indexOf('{{' + sleutel + '}}') >= 0;
  const bovenaan = (pagina.img && !inline('img') ? shot(pagina.img) : '')
    + (pagina.img2 && !inline('img2') ? shot(pagina.img2) : '');
  const imgs = bovenaan ? `<div class="hdl-shots">${bovenaan}</div>` : '';
  const inhoud = inhoudRuw
    .replace('{{img}}', pagina.img ? `<div class="hdl-shots hdl-shots-inline">${shot(pagina.img)}</div>` : '')
    .replace('{{img2}}', pagina.img2 ? `<div class="hdl-shots hdl-shots-inline">${shot(pagina.img2)}</div>` : '');
  const pdfKnop = p === 0 ? `<button class="btn btn-pale" style="margin-bottom:16px;width:100%" onclick="exportHandleidingPDF()">${icI(IC.clipboard)} Download handleiding als PDF</button>` : '';
  return `
    <div class="hdr"><button class="back" onclick="terug('settings')">‹</button><h1>${icI(IC.clipboard)} Handleiding</h1></div>
    <div class="content" style="padding:0">
      <div class="hdl-tabs">${tabs}</div>
      <div class="hdl-body">
        ${pdfKnop}
        <h2 class="hdl-titel">${pagina.titel}</h2>
        ${imgs}
        ${inhoud}
        <div class="hdl-nav">
          ${p > 0 ? `<button class="btn btn-pale" onclick="hdlGo(${p-1})">‹ Vorige</button>` : '<span></span>'}
          <span style="font-size:13px;color:var(--txt2)">${p+1} / ${totaal}</span>
          ${p < totaal-1 ? `<button class="btn btn-green" onclick="hdlGo(${p+1})">Volgende ›</button>` : '<span></span>'}
        </div>
      </div>
    </div>`;
}
function hdlGo(p) {
  document.getElementById('app').innerHTML = renderHandleiding(p);
  // render() slaat het tekenen over wanneer het dezelfde HTML oplevert als de vorige keer (zie daar).
  // Deze pagina schrijft búiten render() in #app, dus die vergelijking klopt daarna niet meer: een
  // volgende render() met de HTML van vóór de handleiding zou overgeslagen worden en dan bleef deze
  // pagina staan. Vandaar het geheugen wissen.
  _laatsteHtml = null;
  window.scrollTo(0, 0);
  document.getElementById('app').scrollTop = 0;
}

let _hdlScreenshotsLoading = null;
// Laadt handleiding-screenshots.js (792KB base64) pas wanneer echt nodig, niet bij elke opstart.
function loadHandleidingScreenshots() {
  if (Object.keys(HANDLEIDING_SCREENSHOTS).length > 0) return Promise.resolve();
  if (_hdlScreenshotsLoading) return _hdlScreenshotsLoading;
  _hdlScreenshotsLoading = new Promise(resolve => {
    const s = document.createElement('script');
    s.src = 'handleiding-screenshots.js';
    s.onload = () => resolve();
    s.onerror = () => { console.info('handleiding-screenshots.js niet gevonden'); resolve(); };
    document.head.appendChild(s);
  });
  return _hdlScreenshotsLoading;
}
async function exportHandleidingPDF() {
  showToast('PDF wordt voorbereid...', '');
  await loadHandleidingScreenshots();
  const heeftScreenshots = Object.keys(HANDLEIDING_SCREENSHOTS).length > 0;
  // Schermafbeeldingen zijn telefoonbeelden (verhouding ongeveer 1:2,17). Met `width:100%` werden ze
  // in een body van 780 px ruim 40 cm hoog — hoger dan een A4 — waardoor elk beeld een eigen pagina
  // opeiste en de PDF tot ~48 pagina's uitdijde. Daarom een vaste HOOGTE met vrije breedte: twee
  // beelden passen dan naast elkaar en blijven op papier ongeveer 4,9 bij 10,5 cm.
  function imgTag(key, style) {
    if (!key) return '';
    const k = key.replace('handleiding/screenshots/', '').replace('.png', '');
    const src = HANDLEIDING_SCREENSHOTS[k];
    if (!src) return '';
    return `<img src="${src}" style="height:10.5cm;width:auto;border-radius:8px;border:1px solid #e5e7eb;display:block${style ? ';' + style : ''}">`;
  }

  const secties = HANDLEIDING_PAGINAS.map((pg, i) => {
    // Zelfde regel als op het scherm: een beeld dat in de tekst aangeduid staat met {{img2}} komt
    // daar te staan en niet bovenaan (zie renderHandleiding).
    const ruw = pg.inhoud || '';
    const inline = s => ruw.indexOf('{{' + s + '}}') >= 0;
    const imgs = (pg.img && !inline('img') ? imgTag(pg.img) : '') + (pg.img2 && !inline('img2') ? imgTag(pg.img2) : '');
    const inhoud = ruw
      .replace('{{img}}', pg.img ? `<div class="shots">${imgTag(pg.img)}</div>` : '')
      .replace('{{img2}}', pg.img2 ? `<div class="shots">${imgTag(pg.img2)}</div>` : '');
    return `
      <div class="sectie${i < HANDLEIDING_PAGINAS.length - 1 ? ' page-break' : ''}">
        <h2>${i + 1}. ${pg.titel}</h2>
        ${imgs ? `<div class="shots">${imgs}</div>` : ''}
        ${inhoud}
      </div>`;
  }).join('');

  const html = `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8">
    <title>MatchDelegate — Handleiding</title>
    <style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{font-family:Arial,sans-serif;color:#171717;padding:32px;max-width:780px;margin:0 auto;font-size:14px;line-height:1.6}
      h1.titel{font-size:28px;font-weight:900;margin-bottom:4px}
      .subtitel{font-size:14px;color:#6b7280;margin-bottom:32px;letter-spacing:1px}
      h2{font-size:18px;font-weight:700;margin:24px 0 10px;color:#111;border-bottom:2px solid #e5e7eb;padding-bottom:6px}
      .sec{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:#6b7280;margin:16px 0 6px}
      p{margin-bottom:8px}
      ol,ul{padding-left:20px;margin:8px 0}
      li{margin-bottom:4px}
      .hdl-rol{background:#f9fafb;border-radius:8px;padding:10px 12px;margin-bottom:8px}
      .hdl-rol b{display:block;font-size:15px;margin-bottom:2px}
      .hdl-rol span{color:#6b7280;font-size:13px}
      .hdl-tip{background:#f0fdf4;border-left:3px solid #22c55e;padding:8px 12px;border-radius:0 8px 8px 0;font-size:13px;color:#374151;margin-top:12px}
      .hdl-list{padding-left:20px;margin:8px 0;line-height:1.8;font-size:14px}
      .hdl-list li{margin-bottom:4px}
      .sectie{margin-bottom:40px}
      /* Twee schermafbeeldingen naast elkaar; ze mogen niet over een paginagrens vallen. */
      .shots{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap;margin:12px 0}
      .page-break{page-break-after:auto}
      a{color:#16a34a}
      @media print{
        body{padding:16px}
        /* Geen gedwongen pagina-einde per sectie: dat gaf een halfleeg blad na elke sectie (met de
           14 secties en 16 beelden liep de PDF zo tot 48 pagina's op). De tekst loopt nu door;
           koppen blijven bij hun inhoud en een beeldenblok wordt niet in twee gesneden. */
        h2{page-break-after:avoid}
        img{page-break-inside:avoid}
        .shots{page-break-inside:avoid}
        .sectie{page-break-inside:auto}
        @page{margin:14mm}
      }
    </style>
  </head><body>
    ${/* Het merkje bevat pictogram, naam én baseline, dus die twee tekstregels staan hier niet meer
          apart. Absolute URL: deze HTML wordt in een leeg venster geschreven en heeft daar geen
          eigen basispad om een relatieve verwijzing tegen af te zetten. */ ''}
    <img src="${new URL(APP_LOGO_HOOG, location.href).href}" alt="MatchDelegate" style="width:190px;height:auto;margin:0 auto 28px;display:block">
    <h1 style="font-size:22px;margin-bottom:32px">Gebruikershandleiding</h1>
    ${!heeftScreenshots ? '<p style="color:#ef4444;margin-bottom:24px">⚠ Screenshots niet beschikbaar. Draai eerst <code>node handleiding/generate-b64.js</code> om ze toe te voegen.</p>' : ''}
    ${secties}
    <p style="margin-top:40px;font-size:12px;color:#9ca3af;text-align:center;border-top:1px solid #e5e7eb;padding-top:16px">MatchDelegate · App created by Tim Buyse</p>
  </body></html>`;

  const w = window.open('', '_blank');
  if (!w) { showToast('Sta pop-ups toe om de PDF te maken.', 'err'); return; }
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 800);
}
