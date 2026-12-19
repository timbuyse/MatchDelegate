// ===================== DETAIL VIEW =====================
function renderDetail() {
  if (!match) return '<div class="content"><p>Niet gevonden.</p></div>';
  // ENKEL WIE MAG SCHRIJVEN, SCHRIJFT (audit 25-08-2026). Deze reparatie van oude positienummers
  // liep bij élke tekening van dit scherm, zonder rolcontrole en zonder await: een kijker die een
  // verslag opende, schreef de wedstrijd weg en pushte ze naar de cloud (dbSave zet updatedAt, wat de
  // samenvoeging met een medebeheerder beïnvloedt). Nu alleen voor wie de wedstrijd mag bijhouden.
  if (magWijzigen(match) && ensurePosNums(match)) dbSave(match);
  const ro = !canLive(); // kijker of gast: alleen-lezen — zelfde maatstaf als het livescherm (25-08-2026)
  // TWEE VERSCHILLENDE VRAGEN, EN DAAROM TWEE VLAGGEN (v1.53.0).
  //   ro  = "ben je kijker of gast?"  -> bepaalt wat je te ZIEN en mee te NEMEN krijgt: je eigen
  //         notities, de spelernotities, de PDF en de export.
  //   vast = "mag je nog WIJZIGEN?"   -> bepaalt elke knop die iets aan de wedstrijd verandert.
  // Een vergrendelde wedstrijd zet enkel die tweede om. Je blijft dus je eigen notities zien en je
  // kan er nog altijd een PDF van maken — een slot gaat over wijzigen, niet over wat van jou is.
  const opSlot = matchVergrendeld(match);
  const vast = ro || opSlot;
  const mins = calcMinutes(match);
  // Heeft niemand ook maar één minuut? Dan valt de lijst met speelminuten weg (v2.21.0) — zie de
  // uitleg bij die sectie. Ook het bijschrift over de balkjes gaat dan weg: er staan geen balkjes.
  const geenMinuten = !Object.values(mins).some(v => v && v.ms > 0);
  // De regels van Wedstrijdinfo die écht ingevuld zijn. Hier en niet in de sjabloon hieronder, omdat
  // het antwoord twee keer nodig is: om ze te tonen, en om te weten of deze sectie dicht mag starten.
  const infoRijen = [['Tornooi', match.tournamentId ? ((tournamentById(match.tournamentId) || {}).name || '') : ''],['Ploeg-label',match.subteam],['Formatie',match.formation],[trainerLabel(matchTrainer(match)),matchTrainer(match)],[responsibleLabel(matchResponsible(match)),matchResponsible(match)],['Soort',match.competition],['Speeldag',match.matchday],['Scheidsrechter',match.referee],['Truikleur',match.jersey],['Adres',match.venue],['Terrein',match.terrein],['Kapitein(s)',allCaptains(match).map(id=>pName(match,id)).join(' | ')],['Bijgehouden door',match.bijgehoudenDoor]].filter(([k,v])=>v);
  const aantalEvents = eventsByQuarter(match).reduce((n, g) => n + (g.list || []).length, 0);
  // Hoeveel delen toont de opstellingssectie, en komen ze uit het plan? Zie verslagDelen.
  const vdelen = verslagDelen(match);
  const qSummary = match.quarters.map(q => {
    // getQElapsed kijkt ALTIJD naar het laatste blok (audit 25-08-2026). Voor een blok zonder
    // eindtijd dat niet het laatste is — een halverwege afgebroken of gesynchroniseerde wedstrijd —
    // stond hier dus de duur van een ánder blok. Enkel voor het laatste blok is de lopende tijd het
    // juiste antwoord; verder weten we het niet, en dan is een streepje eerlijker dan een getal.
    const isLaatsteBlok = q.num === (match.quarters[match.quarters.length - 1] || {}).num;
    const dur = q.endTime ? (q.endTime - q.startTime - (q.totalPaused || 0)) : (isLaatsteBlok ? getQElapsed(match) : null);
    // own_goal_them hoort erbij (audit 25-08-2026): recomputeScore telt een eigen doel van de
    // tegenstander als ons doelpunt, dus zonder dit type sprong de tussenstand van 0-0 naar 1-0
    // met een streepje in de doelpuntenkolom. Zelfde lijst als in de PDF hieronder.
    // OP SPEELTIJD SORTEREN (Tim, 30-08-2026). Deze lijst nam de volgorde van m.events zoals ze
    // opgeslagen staat, en dat is NIET de volgorde waarin er gescoord is: een doelpunt dat je
    // achteraf toevoegt wordt achteraan geplakt, en bij het samenvoegen van twee toestellen komen
    // events er ook achteraan bij. Gemeten op Tims eigen wedstrijd van 29-08-2026: kwart 2 toonde
    // "30'+2'" vóór "27'". De tijdlijn eronder had dit al goed (eventsByQuarter sorteert wél),
    // waardoor dezelfde twee doelpunten op één scherm in twee verschillende volgordes stonden.
    // De sortering is stabiel, dus twee doelpunten in dezelfde seconde houden hun onderlinge orde.
    const goals = match.events.filter(e => (e.type==='goal_us'||e.type==='goal_them'||e.type==='own_goal'||e.type==='own_goal_them'||(e.type.startsWith('penalty')&&e.scored)) && e.quarterNum === q.num)
      .sort((a, b) => (a.gameTimeMs ?? 0) - (b.gameTimeMs ?? 0));
    const cum = scoreUpToQuarter(match, q.num);
    // De stand van DIT blok erbij (audit 25-08-2026). Deze kaart toonde enkel de doorlopende stand,
    // en "1-1" alleen las als de score van dit kwart. De tijdlijn en beide PDF-plekken zetten er
    // daarom al "(dit kwart: x-y)" bij; precies deze kaart had die toevoeging niet gekregen.
    const vorige = q.num > 1 ? scoreUpToQuarter(match, q.num - 1) : { us: 0, them: 0 };
    const dit = { us: cum.us - vorige.us, them: cum.them - vorige.them };
    return `<div style="display:flex;align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid var(--bdr)">
      <div style="flex:0 0 auto"><div style="font-weight:800">${pAbbr(match)}${q.num}</div>${((dit.us || dit.them) && match.quarters.length > 1) ? `<div style="font-size:10px;color:var(--txt2);white-space:nowrap;font-variant-numeric:tabular-nums">${isAway(match) ? `${dit.them}-${dit.us}` : `${dit.us}-${dit.them}`}</div>` : ''}</div>
      <div style="font-weight:900;min-width:50px;font-variant-numeric:tabular-nums">${isAway(match) ? `${cum.them}–<span style="color:var(--grn)">${cum.us}</span>` : `<span style="color:var(--grn)">${cum.us}</span>–${cum.them}`}</div>
      ${/* evtLabelBasis en niet evtLabel (Tim, 30-08-2026): die laatste plakt sinds v1.23.3 de
           tussenstand achter elk doelpunt, en op déze kaart staat de stand al twee kolommen naar
           links — zowel doorlopend als "dit kwart". Hetzelfde cijfer drie keer op één regel is
           ruis, zeker op een telefoon. In de tijdlijn en het deelbericht blijft de stand wél staan;
           daar is er niets anders dat ze toont. Idem in de PDF-tabel hieronder. */ ''}
      ${/* DE DOELPUNTEN KRIJGEN DE RUIMTE, NIET DE DUUR (Tim, 26-09-2026: "die kolom minuten aanpassen
           is zo breed en die rechterkolom zo smal"). De duurkolom stond op `flex:1` en eiste dus al het
           overschot op voor drie woorden, terwijl de doelpunten — het enige wat hier écht staat —
           zich moesten behelpen met de rest. Nu omgekeerd: de duur is zo breed als ze nodig heeft, de
           doelpunten nemen de rest. Ze staan meteen ook LINKS uitgelijnd; rechts uitlijnen liet een
           naam die over twee regels brak als een rafelrand eindigen.
           WIENS DOELPUNT IS DIT (zelfde vraag van Tim). "Doelpunt Ben Heyerick" en "Doelpunt SV
           Wevelgem City" lezen op een telefoon als hetzelfde soort regel. Een gekleurd streepje links
           zegt het zonder één extra woord: groen voor ons, rood voor de tegenstander. Let op de twee
           soorten die tegen de verwachting in gaan — een owngoal van ONS telt voor HEN, en een
           owngoal van hen voor ons. */ ''}
      <div style="flex:1;min-width:0;font-size:13px">${goals.map(e => {
        const ons = (e.type === 'goal_us' || e.type === 'own_goal_them' || (e.type === 'penalty_us' && e.scored));
        return `<div style="display:flex;gap:7px;align-items:flex-start;margin:1px 0">
          <span style="flex:0 0 3px;align-self:stretch;min-height:14px;border-radius:2px;background:${ons ? 'var(--grn)' : 'var(--rd)'}"></span>
          ${/* HIER GEEN VET (Tim, 27-09-2026, nadat hij het gevraagd had en meteen zelf terugfloot:
               "daar staan alleen doelpunten, anders is alles vet"). In de tijdlijn werkt vet omdat een
               doelpunt er tussen wissels, kaarten en positiewisselingen staat; op deze kaart is élke
               regel een doelpunt, dus dan onderscheidt het niets meer. Het gekleurde streepje links doet
               hier het werk: groen voor ons, rood voor hen. */ ''}
          ${/* De minuut staat BUITEN het tekstblok (Tim, 27-09-2026). Anders zou de assist op de
               tweede regel uitlijnen onder de minuut in plaats van onder "Doelpunt" — en de minuut is
               niet altijd even breed ("3'" tegenover "30'+2'"), dus met een vaste insprong zou het
               bij de ene regel wel kloppen en bij de andere niet. Nu draagt het tekstblok zelf de
               hangende insprong; zie .kwart-doelpunt en .evt-assist in index.html. */ ''}
          <span style="color:var(--txt2);font-size:11px;flex:0 0 auto">${eventMinSummaryText(e, match)}</span>
          <span class="kwart-doelpunt" style="flex:1;min-width:0">${evtLabelBasis(e, match, true)}</span>
        </div>`;
      }).join('') || '<span style="color:var(--txt2)">–</span>'}</div>
      ${/* DE DUUR WEER RECHTS, ALS EIGEN KOLOM (Tim, 26-09-2026, na een eerste poging: "dit is niet
           mooi en handig, de rechterkolom mag iets smaller"). Ze stond even ONDER het kwartnummer om de
           doelpunten breder te maken, maar het pennetje is een knop van 36 px (bewust: een vingertop,
           zie .evt-edit) en die tilde de hele rij op — bij een kwart met één doelpunt werd de linkerkant
           hoger dan de inhoud. Terug rechts dus: de linkerkolom is weer twee regeltjes, de rij is zo
           hoog als haar doelpunten, en de doelpuntenkolom eindigt vóór de rand in plaats van ertegen.
           `flex:0 0 auto`, dus ze neemt wat ze nodig heeft en geen punt meer — dat was de fout die deze
           hele reeks begon.
           De duur is aanpasbaar zolang dit blok afgesloten is: je stopte te vroeg, of het liep langer
           door dan je afsloot. Zie modalKwartDuur — dat schuift ook de gebeurtenissen van de latere
           blokken mee, want gameTimeMs is cumulatieve speeltijd.
           canLive, niet canManage (audit 24-08-2026): modalKwartDuur zelf staat al op canLive, dus
           offline verdween enkel het pennetje — en dit is de énige plek in de app waar je de duur van
           een afgesloten blok kan rechtzetten. Precies langs de lijn, waar de verbinding wegvalt. */ ''}
      ${/* EEN APOSTROF EN EEN KLEINER PENNETJE (Tim, 27-09-2026). "16 min" plus een knop van 36 px
           nam bijna een derde van de regel in, terwijl de doelpunten ernaast moesten inschikken. Het
           minuutteken zegt hetzelfde in één teken — het staat zo ook overal in het verloop — en
           `evt-edit-klein` maakt de knop 28 px. Die maat is elders bewust 36 (een vingertop, zie de
           uitleg bij .evt-del): daar zit je midden in een lopende wedstrijd. Hier zit je rustig een
           blokduur na te kijken, en dan weegt de plaats op het scherm zwaarder. */ ''}
      <div style="flex:0 0 auto;display:flex;align-items:center;gap:4px;font-size:12px;color:var(--txt2);white-space:nowrap">${dur == null ? '–' : Math.round(dur / 60000) + "'"}${(!vast && q.endTime)
        ? `<button class="evt-edit evt-edit-klein no-print" onclick="modalKwartDuur(${q.num})" title="Duur aanpassen">${icI(IC.edit)}</button>` : ''}</div>
    </div>`;
  }).join('');

  const detailBack = match.tournamentId ? `goTournament('${match.tournamentId}')` : `go(matchTerug())`;
  // HET SLOTJE IN DE KOP (Tims keuze, 13-09-2026). Eén tik, en je ziet meteen óf een wedstrijd op slot
  // staat zonder een menu te moeten openen — het gesloten slot kleurt oranje, het open slot staat er
  // grijs. Enkel bij een AFGESLOTEN wedstrijd, en enkel voor wie mag bijhouden: voor een kijker
  // verandert er niets, die kon toch al niets wijzigen.
  // hdr-gear en niet hdr-btn: dat laatste is een gevulde oranje knop, en die schreeuwt hier te hard.
  const slotBtn = (canLive() && match.status === 'done')
    ? `<button class="hdr-gear no-print" onclick="toggleMatchSlot()" title="${opSlot ? 'Vergrendeld — tik om te ontgrendelen' : 'Vergrendelen: geen wijzigingen meer'}"${opSlot ? ' style="color:var(--org2)"' : ''}>${icI(opSlot ? IC.lock : IC.lockOpen)}</button>`
    : '';
  return `
  <div class="hdr"><button class="back" onclick="${detailBack}">‹</button>
    <div style="flex:1;min-width:0"><h1>${matchTitle(match)}</h1><div class="hdr-sub">${match.location} · ${matchWhen(match)} · ${match.matchType}</div></div>
    ${slotBtn}
  </div>
  ${/* De balk enkel voor wie het slot ook kán omzetten. Een kijker kon hier sowieso al niets
       wijzigen, dus "vergrendeld" zegt hem niets — het zou alleen maar de vraag oproepen wat hij
       fout deed. Zelfde reden als bij het slotje in de kop hierboven. */ ''}
  ${(opSlot && canLive()) ? `<div class="content" style="padding-bottom:0"><div class="viewer-banner">${icI(IC.lock)} <b>Vergrendeld.</b> Er zijn geen wijzigingen meer mogelijk. Tik het slotje bovenaan aan om dat weer open te zetten.</div></div>` : ''}
  <div class="content">
    <div class="card" style="text-align:center">
      <div style="font-size:13px;color:var(--txt2);margin-bottom:4px">Eindscore</div>
      ${/* De HELE eindscore kleurt naar de uitslag (Tim, 28-08-2026): groen gewonnen, rood verloren,
           var(--txt) bij een gelijkspel. Voordien stond ons cijfer altijd groen — ook na een 1-3 —
           en dat las als winst. Daarom ook scoreHtml zonder klasse: de groene 'grn' op ons cijfer
           zou de kleur van de uitslag overschrijven. */ ''}
      <div style="font-size:50px;font-weight:900;color:${resultaatKleur(match) || 'var(--txt)'}">${scoreHtml(match,'')}</div>
      ${/* De ploegnamen onder de score zijn weg (Tim, 30-11-2026): ze staan al in de kopbalk, en de kleur van de score zegt de uitslag. */ ''}
      ${forfaitVan(match) ? `<div style="margin-top:8px"><span class="badge badge-forfait" style="margin:0">${icI(IC.warn)} Forfait: ${esc(forfaitNaam(match))}</span></div>` : ""}
      ${/* De strafschoppenreeks staat ONDER de eindscore, niet erin: de wedstrijd eindigde op die
           stand, de reeks bepaalt enkel wie wint (zie shootoutSchoten in core.js). */ ''}
      ${/* toonShootout, niet heeftShootout (24-08-2026): enkel bij een gelijke stand. Na een
           verlenging waarin nog gescoord werd, stond hier "pen. 4-3" onder een 1-0. */ ''}
      ${toonShootout(match) ? `<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--bdr)">
        <div style="font-size:22px;font-weight:900">pen. ${esc(shootoutTxt(match))}</div>
        <div style="font-size:13px;color:var(--txt2)">${esc(shootoutZin(match))}</div>
      </div>` : ''}
    </div>
    ${/* De reeks zelf: per ploeg de bollen in volgorde, met de nemers eronder. */ ''}
    ${/* Deze sectie blijft op heeftShootout staan, ook bij een niet-gelijke stand: het is de ENIGE
         plek waar je een reeks kan aanpassen of wissen. Ze zou dus verdwijnen net wanneer je haar
         nodig hebt. Er komt wel een regel bij die zegt waarom ze niet in de uitslag staat. */ ''}
    ${!heeftShootout(match) ? '' : vsec('strafschoppen', `${icI(IC.penalty)} Strafschoppen`, `<div class="card">
        ${!toonShootout(match) ? `<div class="nudge" style="margin-bottom:10px">${icI(IC.warn)} De stand is niet gelijk (${esc(scoreTxt(match))}), dus deze reeks staat niet bij de uitslag. Een strafschoppenreeks beslist enkel een gelijkspel — wis ze hieronder als ze hier niet hoort.</div>` : ''}
        ${penaltyReeksHtml(match)}
        ${vast ? '' : shootoutSchotLijstHtml(match)}
        ${/* "Aanpassen" is weg (Tim, 29-10-2026): het potloodje hierboven doet nu alles per schot —
             aanpassen, wissen en toevoegen. Enkel de hele reeks wissen blijft hier staan. */ ''}
        ${vast ? '' : `<div style="margin-top:10px" class="no-print">
          <button class="btn btn-pale btn-sm" style="margin:0;width:100%" onclick="confirmWisShootout()">${icI(IC.trash)} Hele reeks wissen</button>
        </div>`}
      </div>`)}
    ${/* ÉÉN RIJ MET WAT JE MET DEZE WEDSTRIJD DOET (Tim, 30-08-2026). Hier stonden twee knoppen los
         onder elkaar — een strafschoppenreeks toevoegen en heropenen — en daaronder nog de rij
         delen/PDF/export. Dat las als drie losse zones, terwijl het gewoon één handeling per knop is.
         Ze staan nu in één rij die afbreekt op een smal scherm, met "Bewerken" erbij: dat is de knop
         die je hier het vaakst nodig hebt, en die stond helemaal onderaan.
         "Strafschoppenreeks toevoegen" is uit de ternary hierboven naar deze rij verhuisd; de sectie
         zelf blijft wél vlak onder de eindscore staan, want die hoort bij de uitslag.
         geenUitslag: zonder uitslag valt er niets met strafschoppen te beslissen (v1.6.0) — de 0-0 in
         de gegevens is daar geen gelijkspel maar "niet bijgehouden". Heropenen staat daar al in de
         groene rij hieronder, dus hier niet nog eens. */ ''}
    ${/* KORTE OPSCHRIFTEN, ZODAT DE DRIE OP ÉÉN LIJN PASSEN (Tim, 30-08-2026). "Strafschoppenreeks
         toevoegen" en "Wedstrijd heropenen" samen waren te breed: dan viel er altijd één naar een
         tweede regel. "Strafschoppen" en "Heropenen" zeggen hier hetzelfde — je staat op het scherm
         van één wedstrijd, dus "wedstrijd" en "reeks" voegen niets toe. Gemeten met de knoppen in het
         echte scherm: op 360 px (de smalste telefoon die vandaag nog telt) passen ze samen op 322 van
         de 328 px. Op een nog smaller toestel breekt de rij netjes af i.p.v. de tekst af te kappen —
         daarom flex-wrap en geen raster van drie vaste kolommen. */ ''}
    ${/* GELIJKE KOLOMMEN, ZODAT DE TWEE RIJEN OP ELKAAR UITKOMEN (Tim, 30-08-2026). Deze rij stond op
         flex met knoppen op tekstbreedte, de rij eronder op drie gelijke kolommen — dus lagen de
         scheidingen niet onder elkaar en las het als twee losse blokjes. Nu allebei een raster met
         evenveel gelijke kolommen als er knoppen zijn; bij een afgesloten wedstrijd zijn dat er drie
         boven én onder, en vallen ze samen. `min-width:0` is nodig omdat een rasterkolom anders niet
         onder de breedte van zijn inhoud krimpt en de rij tóch te breed wordt. */ ''}
    ${(() => {
      const stijl = 'margin:0;font-size:13px;padding:9px 4px;gap:5px;min-width:0';
      // BEWERKEN EN "PDF EN DELEN" NAAST ELKAAR, IN ÉÉN RIJ (Tim, 29-11-2026). Bewerken (enkel zolang het verslag niet
      // vast is) links; rechts de knop voor Delen, PDF en Export, enkel bij een wedstrijd mét uitslag. Een kijker heeft
      // enkel "Delen" (geen PDF, geen export), die rechtstreeks het bericht deelt.
      const knoppen = [];
      if (!vast) knoppen.push(`<button class="btn btn-pale btn-sm" style="${stijl}" onclick="modalDetailEditMenu()">${icI(IC.edit)} Bewerken</button>`);
      if (!geenUitslag(match)) knoppen.push(`<button class="btn btn-green btn-sm" style="${stijl}" onclick="${ro ? 'shareReport()' : 'modalDelenExport()'}">${icI(IC.share)} ${ro ? 'Delen' : 'PDF en delen'}</button>`);
      if (!knoppen.length) return '';
      // "Heropenen" STAAT NU IN HET BEWERKEN-MENU (Tim, 13-09-2026). Het is een bewerking zoals de
      // rest, en hier nam het een derde van een rij in beslag voor iets dat je zelden doet.
      // "Penalty's" en niet "Strafschoppen" (Tim, 30-08-2026). Zodra de drie knoppen even breed zijn
      // krijgt elk er 105 px op een telefoon van 360 px, en "Strafschoppen" heeft er 129 nodig — 24 px
      // te veel, dus niet op te lossen met een kleinere letter of minder marge binnen de knop.
      // "Strafschop" paste met één pixel speling, en dat breekt bij het eerste toestel met een ander
      // lettertype. "Penalty's" heeft 91 px nodig en staat er ruim in. De SECTIE en het venster heten
      // nog wél "Strafschoppen(reeks)": daar is plaats zat, en dat is de term die de app verder
      // overal gebruikt.
      // "PENALTY'S" STAAT NU IN HET BEWERKEN-MENU (Tim, 29-11-2026): na een gelijkspel vraagt de app er bij het
      // afsluiten al naar, dus een eigen knop op het verslag is overbodig. Zie modalDetailEditMenu.
      return `<div class="no-print" style="display:grid;grid-template-columns:repeat(${knoppen.length},1fr);gap:6px;margin-bottom:8px">${knoppen.join('')}</div>`;
    })()}
    ${/* "Export" (ruwe JSON/CSV) is enkel voor wie de wedstrijd beheert (audit 25-08-2026). Die rij
         stond buiten elke rolcontrole, en het JSON-bestand bevat de wedstrijd ONGEFILTERD: de
         notities, de notities per speler en de reden van afwezigheid — precies wat het scherm voor een
         kijker verbergt. */ ''}
    ${/* PDF NIET MEER VOOR EEN KIJKER (Tim, 01-09-2026: "enkel in de app kijken"). Tot hier bleef die
         knop staan omdat de PDF de oogjes respecteert. Tim wil hem toch weg: een kijker mag het
         verslag bekijken, niet meenemen. "Delen" blijft wél — dat is een tekstbericht met de uitslag,
         geen document, en een ouder mag de uitslag doorsturen. */ ''}
    ${/* ZONDER UITSLAG STAAN HIER ANDERE KNOPPEN (Tim, 24-08-2026). Delen, PDF en Export gaan over
         een verslag dat je doorstuurt — en er valt niets door te sturen van een wedstrijd waarvan
         niemand iets bijhield. Op precies dezelfde plek staan dan de twee dingen die je daar wél
         wil doen: alsnog een uitslag ingeven, of de wedstrijd heropenen. */ ''}
    ${/* NAAR HETZELFDE MENU ALS "AFRONDEN" (Tim, 30-08-2026). Deze knop ging rechtstreeks naar het
         uitslagvenster en sloeg de tweede manier — de wedstrijdinfo ophalen — dus over. Het is
         dezelfde vraag als op een geplande wedstrijd ("hoe vul ik deze gespeelde wedstrijd in?"), dus
         hoort er hetzelfde menu achter. De naam blijft wél zeggen wat je hier komt doen: bij een
         wedstrijd op "– . –" is een uitslag alsnog ingeven de reden waarom je kijkt. */ ''}
    ${geenUitslag(match) ? (vast ? '' : `<div class="no-print">
      ${/* "Heropenen" is mee naar het Bewerken-menu verhuisd (Tim, 13-09-2026), dus hier blijft één
           knop over — en dan is een raster van twee kolommen met een gat ernaast lelijker dan gewoon
           de volle breedte. */ ''}
      <button class="btn btn-green btn-sm" style="width:100%" onclick="modalQuickResult()">${icI(IC.bolt)} Alsnog een uitslag ingeven</button>
    </div>`) : ''}
    ${/* Delen, PDF en Export zitten sinds 29-11-2026 achter één knop ("PDF en delen", modalDelenExport) in de rij
         hierboven, naast Bewerken; een kijker heeft daar enkel "Delen". */ ''}
    ${vsec('info', 'Wedstrijdinfo', `<div class="card">
      ${infoRijen.map(([k,v])=>`<div class="stat-row"><span style="color:var(--txt2);min-width:120px">${k}</span><span style="font-weight:600">${esc(v)}</span></div>`).join('') || '<p style="color:var(--txt2);font-size:14px">Geen extra info ingevuld.</p>'}
      <div class="stat-row"><span style="color:var(--txt2);min-width:120px">${icI(IC.motm)} Man v/d match</span><span style="font-weight:600">${match.motmId?esc(pName(match,match.motmId)):'—'}</span>${vast?'':`<button class="btn btn-pale btn-sm no-print" style="margin-left:auto;width:auto" onclick="modalMotm()">Kiezen</button>`}</div>
      ${/* WIE ER HET LAATST AAN KWAM (Tim, 04-10-2026), met `no-print`: dit is huishouding tussen
           beheerders onderling, geen feit over de wedstrijd — het hoort niet op een blad dat je
           doorstuurt of afdrukt.
           Wedstrijden van vóór deze versie hebben geen naam bewaard; dan staat er enkel het tijdstip,
           en dat is nog altijd het antwoord op de helft van de vraag.

           ENKEL NOG VOOR DE CLUBBEHEERDER EN DE EIGENAAR (Tim, 17-10-2026). Het stond er voor elke
           ploegbeheerder, en dan leest het als toezicht tussen collega's onderling: twee
           afgevaardigden van dezelfde ploeg zien van elkaar wanneer ze er voor het laatst aan zaten.
           De vraag die deze regel moet beantwoorden — "wie heeft hier als laatste aan gewerkt" — is
           er een van wie over de ploegen heen kijkt, niet van wie naast je aan de lijn staat. */ ''}
      ${(match.updatedAt && (isClubAdmin || isOwner)) ? `<div class="stat-row no-print" style="border-top:1px solid var(--bdr);margin-top:6px;padding-top:8px">
        <span style="color:var(--txt2);min-width:120px">${icI(IC.edit)} Laatst bewerkt</span>
        <span style="font-weight:600">${match.updatedByNaam ? esc(match.updatedByNaam) + ' · ' : ''}${esc(bewerktTekst(match.updatedAt))}</span>
      </div>` : ''}
    </div>`, !infoRijen.length && !match.motmId)}
    ${/* DE VOLGORDE VAN HET VERSLAG (Tim, 01-10-2026): wie meedeed, dan wat er gebeurde, dan wat je
         erover schreef (eerst over de wedstrijd, dan over de spelers), en pas daarna waar ze stonden.
         De selectie stond hiervoor ná de notities, onder de statistieken; de spelernotities stonden
         helemaal onderaan bij de speelminuten. */ ''}
    ${selectionCardHtml(match)}
    ${(() => {
      const ev = match.events;
      // De tweede gele die rood werd, telt niet als gele kaart (Tims keuze, 17-10-2026) — zie
      // tweedeGeelIds in core.js. Hier in de teller zelf, zodat geen enkele regel het kan vergeten.
      const _op = tweedeGeelIds(match);
      const st = (type) => ev.filter(e => e.type === type && !_op.has(e.id)).length;
      const rows = [
        [icI(IC.corner) + ' Hoekschoppen', st('corner_us'),   st('corner_them')],
        [icI(IC.bolt)   + ' Vrije trappen', st('freekick_us'), st('freekick_them')],
        [icI(IC.penalty)+ ' Penalty\'s',   st('penalty_us'),  st('penalty_them')],
        // HET OOGJE 'cards' GELDT HIER NIET MEER (Tim, 01-10-2026, herziening van zijn keuze van
        // 25-08-2026). Dat oogje hoort bij de RANGLIJST in het seizoensoverzicht — "wie kreeg er dit
        // jaar de meeste kaarten", een oordeel over een kind dat je mag willen afschermen. Wat er in
        // ÉÉN wedstrijd gebeurde is iets anders: dat is een feit over die wedstrijd, net als een
        // doelpunt of een wissel, en het hoort in het verslag te staan. Het verbergen was bovendien
        // half: een rode kaart bleef zichtbaar in "met een man minder" bij de speelminuten en in het
        // wegvallen van die speler, zonder dat er ergens stond wát er gebeurd was.
        // De kolom 'Tegen' stond hier leeg zolang een kaart enkel voor een eigen speler kon: er was
        // niets te tellen. Nu een kaart voor een tegenspeler bestaat, hoort ze in deze tabel op
        // dezelfde plaats als de hoekschoppen en de penalty's.
        // Een kaart voor de TRAINER telt in de kolom 'Voor': ze is van onze kant. Ze hangt aan geen
        // enkele speler (eigen soort event, zie logCardTrainer), dus ze duikt nergens in een
        // spelerstelling op — hier hoort ze wél, want ze gebeurde in deze wedstrijd.
        [icI(IC.cardY)  + ' Gele kaarten', st('yellow_card') + st('yellow_card_trainer'), st('yellow_card_them')],
        [icI(IC.cardR)  + ' Rode kaarten', st('red_card')    + st('red_card_trainer'),    st('red_card_them')],
      ].filter(([,a,b]) => (Number(String(a).match(/\d+/)?.[0]||0) + Number(String(b).match(/\d+/)?.[0]||0)) > 0);
      if (!rows.length) return '';
      return vsec('stats', 'Wedstrijdstatistieken', `<div class="card">
        <div class="prow" style="opacity:.5;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;padding-bottom:4px">
          <div style="flex:1"></div><div style="min-width:90px;text-align:right">Voor</div><div style="min-width:70px;text-align:right">Tegen</div>
        </div>
        ${rows.map(([label,a,b])=>`<div class="stat-row"><span style="flex:1">${label}</span><span style="min-width:90px;text-align:right;font-weight:700">${a}</span><span style="min-width:70px;text-align:right;color:var(--txt2)">${b}</span></div>`).join('')}
      </div>`);
    })()}
    ${/* canLive, niet canManage (audit 25-08-2026): canManage is offline false, dus zonder verbinding
         verdween de notitiekaart — terwijl de knop om een snelle notitie te SCHRIJVEN aan de lijn wel
         werkt. Je typte dus in het niets: niet te lezen, niet te verbeteren tot je weer bereik had. */ ''}
    ${!canLive() ? '' : notitieKaartHtml(match, vast)}
    ${!canLive() ? '' : spelerNotitieKaartHtml(match)}
    ${/* GEEN VELD TEKENEN DAT WE NIET KUNNEN VULLEN (Tim, 31-08-2026). Een speler zonder plek belandt
         in renderPitch op zijn LIJN, verdeeld over de breedte — en omdat het wedstrijdblad van de bond
         geen posities geeft, kregen alle elf "Middenveld" en stonden ze als één rij shirts over elkaar.
         Dat leest als een defect terwijl het gewoon informatie is die niet bestaat. De kaart Selectie
         hierboven noemt iedereen al bij naam en nummer, dus er gaat niets verloren.
         De controle is niet "komt van de bond" maar "is er een opstelling": dit gold ook voor elke
         wedstrijd die je enkel afsloot zonder de spelers op het veld te zetten. */ ''}
    ${/* EN GEEN VELD TEKENEN DAT NIETS VOORSTELT (Tim, 18-10-2026). Er is wél een opstelling getekend,
         maar de klok liep nooit en bij het afsluiten koos je dat het plan niet meetelt. Dan beweerde
         dit diagram dat die elf daar stonden, terwijl het verslag er net onder zegt dat niemand
         speelminuten heeft. Nu beslist één keuze over allebei — zie verslagDelen in wizard-prep.js,
         dat hier dan nul delen teruggeeft. */ ''}
    ${/* DE KOP BELOOFT NIETS DAT ER NIET STAAT (Tim, 18-10-2026). "Opstelling per helft" hing ook
         boven een sectie zonder één getekende opstelling — de kop keek enkel naar het aantal delen,
         en dat zijn er bij een wedstrijd van het bondsblad gewoon twee. Ingeklapt las die regel dan
         als een opstelling per helft die achter het pijltje zou zitten. Staat er niets, dan heet ze
         gewoon "Opstelling". */ ''}
    ${vsec('opstelling', (heeftOpstelling(match) && vdelen.aantal > 1) ? `Opstelling per ${pSingLow(match)}` : 'Opstelling', !heeftOpstelling(match)
      ? `<div class="card"><p style="font-size:13px;color:var(--txt2);margin:0">${icI(IC.compass)} <b>Geen opstelling ingegeven.</b>${(match.events || []).some(e => e.bron === 'vv')
          ? ' Het wedstrijdblad van de bond zegt wél wie speelde, maar niet waar op het veld — dat staat er niet op.'
          : ' Deze wedstrijd is afgesloten zonder de spelers op het veld te zetten.'}${vast ? '' : ' Weet je ze nog? Dan kan je ze zelf tekenen via <b>Bewerken → Startopstelling ingeven</b>.'}</p></div>`
      : !vdelen.aantal
      ? `<div class="card"><p style="font-size:13px;color:var(--txt2);margin:0">${icI(IC.compass)} <b>Niet getoond.</b> Je had een opstelling klaargezet, maar niemand volgde de klok tijdens deze wedstrijd — ze hier tekenen zou een wedstrijd laten zien die misschien heel anders liep. Wie meeging, staat hierboven bij de selectie.${vast ? '' : ` Hoorde het plan wél te gelden? Zet dan bij <b>Uitslag aanpassen</b> het vinkje bij de speelminuten aan.`}</p></div>`
      : `<div class="card">${vdelen.uitPlan
          ? `<p style="font-size:12px;color:var(--txt2);margin:0 0 10px">${icI(IC.compass)} Dit zijn de ${pPlural(match)} en de wissels <b>zoals je ze had klaargezet</b>. Niemand volgde de klok tijdens deze wedstrijd, dus wat er écht op het veld gebeurde, is niet vastgelegd.</p>`
          : ''}${renderLineupCarousel(match)}</div>`, !heeftOpstelling(match) || !vdelen.aantal)}
    ${match.quarters.length ? vsec('perdeel', `Per ${pSingLow(match)}`, `<div class="card">${qSummary}</div>`) : ''}
    ${!statSectionVisible('minutes') ? '' : vsec('speelminuten', `Speelminuten${geenMinuten ? '' : ` <span style="font-weight:400;text-transform:none;color:var(--txt2)">(balk = % van de speeltijd · groen ≥75% · oranje ≥50% · rood &lt;50%)</span>`}`, `
    ${/* MET EEN MAN MINDER (Tims keuze, 24-08-2026). Na een rode kaart of een eenzijdige wissel
         klopten de minuten wel, maar nergens stond dát je een tijd met minder spelers speelde —
         terwijl dat de eerste vraag is als iemand de percentages nakijkt. Berekend uit de cijfers
         van de app zelf (calcMinutes), niet uit een eigen reconstructie van het veld. */ ''}
    ${/* (Hier stond van v1.8.0 tot v1.22.0 de regel "de minuten komen uit het wedstrijdplan", voor een
         wedstrijd die je enkel afsloot. Die minuten bestaan niet meer sinds Tims regel van
         29-08-2026 — zie calcMinutes in views-account.js — dus valt de melding ook weg. Wat je bij
         zo'n wedstrijd ziet, is iedereen op 0', en de zin hieronder legt uit waarom.) */ ''}
    ${/* DRIE GEVALLEN, EN ZE MOETEN VAN ELKAAR TE ONDERSCHEIDEN ZIJN (v1.28.0). Live gevolgd: geen
         melding, de minuten zijn gemeten. Achteraf ingegeven zonder blad: geen minuten. Achteraf
         ingegeven mét het wedstrijdblad van de bond: er zíjn minuten, maar ze komen van de wissels op
         dat blad en niet van iemand met een klok — dat hoort erbij te staan, anders lezen ze als
         gemeten tijd. Zie import-vv.js voor waar klokVanBlad vandaan komt. */ ''}
    ${/* VIER GEVALLEN SINDS v2.12.0: het vierde is "jij vinkte aan dat de minuten uit het plan mogen
         komen". Die staan dus wél in de cijfers, maar ze zijn gepland en niet gemeten — en precies
         daarom hoort het hier te staan, net als bij het blad van de bond. */ ''}
    ${planMinutenAan(match)
      ? `<p style="font-size:12px;color:var(--txt2);margin:-4px 0 8px">${icI(IC.timer)} De speelminuten komen uit het <b>wedstrijdplan</b>: ze zijn <b>gepland, niet gemeten</b>. Niemand volgde de klok; jij koos bij het afsluiten om het plan als speeltijd te bewaren.</p>`
      : match.klokVanBlad
      ? `<p style="font-size:12px;color:var(--txt2);margin:-4px 0 8px">${icI(IC.timer)} De speelminuten komen van het <b>officiële wedstrijdblad van de bond</b>: de wissels die daarop staan, met hun minuut. Niemand volgde de klok tijdens deze wedstrijd.</p>`
      : getGameTimeMs(match) === 0
      ? `<p style="font-size:12px;color:var(--txt2);margin:-4px 0 8px">${icI(IC.timer)} Deze wedstrijd is <b>niet live gevolgd</b>: de uitslag is achteraf ingegeven. Er zijn dus geen speelminuten — de selectie, de doelpunten en de assists tellen wél mee.</p>` : ''}
    ${(() => {
      const ms = minutenMetMinderMs(match);
      if (ms < 60000) return '';
      return `<p style="font-size:12px;color:var(--txt2);margin:-4px 0 8px">${icI(IC.warn)} Ongeveer <b>${Math.round(ms / 60000)} min</b> speelde je met minder spelers op het veld dan er plaatsen zijn.</p>`;
    })()}
    ${/* GEEN LIJST VAN NULLEN (Tim, 18-10-2026: "kan je dan niet best ook die namenlijst telkens met 0
         minuten gespeeld wegdoen?"). Staat er van niemand één minuut, dan was dit een kolom nullen
         naast elke naam — veertien regels die alleen maar herhalen wat de zin erboven al zegt, en die
         bovendien lezen alsof die spelers er niets van gebakken hebben. De zin blijft wél staan: die
         legt uit waarom er geen minuten zijn en wat er wél meetelt. Zelfde grens in de PDF. */ ''}
    ${geenMinuten ? '' : `<div class="card">
      <div class="prow" style="opacity:.5;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;padding-bottom:4px">
        ${/* Lege plaatshouder voor het rugnummerbolletje — enkel als er in deze wedstrijd effectief
             nummers staan, anders schuift deze kopregel op t.o.v. de rijen eronder. */ ''}
        ${match.players.some(p => pNum(p)) ? '<div class="pnum"></div>' : ''}
        <div style="flex:1">Speler</div>
        <div class="pmins" style="font-size:11px">Min · %</div>
      </div>
      ${(() => {
        const qData = calcMinutesPerQuarter(match);
        const abbr = pAbbr(match);
        // Alfabetisch op familienaam, zoals elke spelerslijst in de app (sortedByName).
        return sortedByName(match.players).map(p => {
          if (p.absent || !qData) return playerRowHtml(p, mins[p.id], !p.onField, getGameTimeMs(match));
          const parts = qData.qNums.map(qNum => {
            const ms = qData.result[p.id]?.[qNum] || 0;
            return `${abbr}${qNum}: ${deelMinTxt(ms)}`;
          });
          // De minuten per deel staan nu op dezelfde regel als de balk (kRegel), niet meer op een eigen regel eronder.
          return playerRowHtml(p, mins[p.id], !p.onField, getGameTimeMs(match), '', parts.join(' · '));
        }).join('');
      })()}
    </div>`}`, geenMinuten)}
    ${(() => {
      // Keeperminuten zijn speelminuten, dus ze volgen het oogje 'minutes' (Tims keuze, 25-08-2026).
      // De sectie Speelminuten hierboven doet dat al; deze stond er voor een kijker altijd, met
      // "Vincent: 40 min" erin terwijl de minuten net verborgen waren.
      if (!statSectionVisible('minutes')) return '';
      const km = keeperMinutes(match);
      if (!km || !Object.keys(km).length) return '';
      const rows = Object.entries(km).sort((a, b) => b[1] - a[1])
        .map(([pid, ms]) => `<div class="stat-row"><span style="color:var(--txt2);min-width:120px">${esc(pName(match, pid))}</span><span style="font-weight:600">${Math.round(ms / 60000)} min</span></div>`).join('');
      return vsec('keepers', 'Keeper(s)', `<div class="card">${rows}</div>`);
    })()}
    ${/* Het getal telt nu wat er ECHT staat (audit 25-08-2026): match.events.length bevat ook de
         begin- en eindmarkeringen van elk blok, die de tijdlijn niet toont — en voor een kijker
         vallen er nog meer weg. "Events (24)" boven een lijst van 16 regels klopt niet. */ ''}
    ${vsec('events', `Events (${aantalEvents})`, `<div class="card">${renderEventLog(match)}</div>`, !aantalEvents)}
    ${/* DEZELFDE MAATSTAF ALS DE REST VAN DIT SCHERM (rollentest 24-08-2026). Hier stond nog
         `match.fromCloud && (!isAdmin || viewerMode)`: een eigen formule die enkel afging bij een
         wedstrijd die uit de cloud kwam. Bij een LOKALE wedstrijd bleef deze hele zone dus staan in
         de kijkmodus — met Event toevoegen, Spelernotities, Info bewerken, heropenen en
         verwijderen. Precies dezelfde fout als die op 23-08-2026 in renderPrep rechtgezet is; dit
         scherm bleef toen staan. `ro` bovenaan deze functie is al !canLive(), en de notitiezone
         hierboven gebruikt die maatstaf ook. */ ''}
    ${/* HIER STAAT ENKEL NOG VERWIJDEREN (Tim, 29 en 30-08-2026). Onderaan stond elke bewerking als
         eigen knop onder elkaar — uitslag, event, spelernotities, info, rugnummers, startopstelling,
         template — met heropenen en verwijderen eronder. Alle bewerkingen zitten nu achter "Bewerken"
         bovenaan, en heropenen staat daar in dezelfde rij: het stond hier én daar, en twee wegen naar
         dezelfde knop is er één te veel. Verwijderen blijft wél apart hier: dat is het einde van het
         scherm, achter een rode lijn, waar je het verwacht en niet per ongeluk aantikt. */ ''}
    ${vast ? '' : `<div class="no-print">
      <div class="danger"><button class="btn btn-red" onclick="confirmDelete()">${icI(IC.trash)} Wedstrijd verwijderen</button></div>
    </div>`}
    ${viewerVisibilityHintHtml(['selected', 'minutes'])}
  </div>`;
}
// DE FOTO'S ZIJN ERUIT (Tims keuze, 24-08-2026). Teamfoto en actiefoto zijn nooit gebruikt en
// kostten onevenredig veel: een gsm-foto ging ONGEWIJZIGD de opslag in (gemeten: 3,8 MB per stuk,
// 7,6 MB voor één wedstrijd, tot 25 MB in het uiterste geval), en elke keer dat zo'n wedstrijd
// bewaard werd, ging dat hele blok mee door de opslag én door de kopie die de cloudsync maakt om
// de foto's er dan weer uit te gooien. De PDF gebruikte ze op zo'n 600 px breed.
// Wat blijft staan en waarom: in core.js worden foto's van vóór deze versie nog steeds uit het
// cloud-object gehaald (ze mogen daar nooit in belanden) en bij een echo bewaard (ze wissen zou
// gegevens van de gebruiker vernietigen zonder dat hij erom vroeg). Ze zijn dus onzichtbaar
// geworden, niet weggegooid.
// "Gebruik als template" hoort niet bij een tornooiwedstrijd: cloneMatch() maakt een LOSSE
// wedstrijd (geen tournamentId, geen tornooimodus), en dat is op een tornooidag nooit wat je wil.
// Daar bestaat "Kloon als nieuwe wedstrijd" voor, die de kloon in hetzelfde tornooi houdt — die
// bieden we hier ook aan, zodat je er niet voor terug moet naar de tornooipagina.
// HET SLOT OM- EN AFZETTEN (Tim, 13-09-2026). Bewust zonder bevestigingsvenster: het is met dezelfde
// tik weer ongedaan te maken, en een venster voor iets dat niets vernietigt is één tik te veel.
// canLive() en niet magWijzigen(): die laatste is bij een vergrendelde wedstrijd per definitie false,
// en dan zou je het slot er nooit meer af krijgen.
async function toggleMatchSlot() {
  const m = match;
  if (!m || !canLive()) return;
  if (m.status !== 'done') { showToast('Vergrendelen kan pas als de wedstrijd afgesloten is.', 'err'); return; }
  const aan = !matchVergrendeld(m);
  // `false` en niet het veld wissen: een ontbrekend veld en `false` betekenen hier hetzelfde, maar bij
  // het samenvoegen met een ander toestel is "uitdrukkelijk uit" ondubbelzinniger dan "staat er niet".
  m.vergrendeld = aan;
  // STIL BEWAREN (Tim, 04-10-2026): een slotje om- of afzetten is geen bewerking aan de wedstrijd,
  // dus het hoort de regel "Laatst bewerkt" niet te verzetten. Zie dbSave in core.js.
  await dbSave(m, { stil: true });
  render();
  showToast(aan
    ? 'Vergrendeld — er zijn geen wijzigingen meer mogelijk.'
    : 'Ontgrendeld — je kan de wedstrijd weer aanpassen.', 'ok');
}
// ===================== ELKE KAART VAN HET VERSLAG IS IN TE VOUWEN =====================
// Tim, 01-10-2026: "geef al die kaarten een uitvouwknop. Standaard uitgevouwd, maar je kan ze
// invouwen." Een verslag is lang, en wie elke week hetzelfde stuk zoekt wil de rest weg kunnen doen.
//
// Wat je dichtklapt, blijft dicht — ook de volgende keer en bij elke wedstrijd. Dat is bewust: het
// is een KIJKVOORKEUR van deze persoon op dit toestel, geen gegeven van de wedstrijd. Dus in de
// lokale opslag en niet in de wedstrijd zelf, en dus ook niet in de cloud.
//
// `<details>` doet het openklappen zelf, zonder JavaScript: dat werkt ook wanneer er iets anders in
// de app stukloopt, en het is wat de printweergave en de zoekfunctie van de browser verwachten.
// EEN NIEUWE SLEUTEL IN v2.23.2, en dat is geen schoonmaak maar een reparatie (Tim, 18-10-2026:
// "opstelling per kwart is altijd dicht"). Wat hier onder de oude naam stond, is bewaard ONDER DE
// OUDE REGEL — toen stond elke sectie standaard open en betekende een bewaarde sleutel enkel "deze
// klapte ik ooit weg". Klapte je in oktober de opstelling één keer dicht, dan bleef ze dicht bij
// élke wedstrijd, voor altijd, zonder dat ergens nog te zien was waarom. Sinds de standaard per
// sectie verschilt, is die oude voorraad niet meer te lezen zonder te raden. Dus één keer vergeten:
// iedereen begint bij de nieuwe standaard, en wat je daarna dichtklapt blijft gewoon dicht.
const VERSLAG_VOUW_KEY = 'voetbal_verslag_vouw';
try { localStorage.removeItem('voetbal_verslag_dicht'); } catch (e) {}
function verslagDicht() {
  try { return JSON.parse(localStorage.getItem(VERSLAG_VOUW_KEY) || '{}') || {}; } catch (e) { return {}; }
}
// OPENKLAPPEN WORDT NU OOK ONTHOUDEN (v2.23.0). Vroeger werd de sleutel bij het openklappen gewist,
// dus "open" en "nog nooit aangeraakt" zagen er hetzelfde uit. Dat kon niet meer sinds een lege
// sectie vanzelf dicht staat: klapte je ze open, dan stond ze de volgende keer weer dicht en leek
// het alsof je keuze genegeerd werd. Nu staat er 0 (open) of 1 (dicht). Oude opslag blijft kloppen:
// daar staat enkel een 1 in, en dat betekende en betekent dicht.
//
// ENKEL WAT AFWIJKT VAN DE STANDAARD WORDT BEWAARD, en daar hangt meer aan vast dan opruimen. Een
// `<details open>` die in de HTML geplakt wordt, stuurt bij het tekenen zélf een toggle: zonder deze
// regel schreef elk verslag dat je opende "open" weg voor elke sectie die toevallig gevuld was — en
// stond diezelfde sectie bij een andere wedstrijd, waar ze leeg is, alsnog open. Gemeten op
// 18-10-2026. Valt de waarde samen met de standaard, dan verdwijnt de sleutel dus gewoon.
function verslagVouw(sleutel, open, leeg) {
  const d = verslagDicht();
  if (open === !leeg) delete d[sleutel]; else d[sleutel] = open ? 0 : 1;
  try { localStorage.setItem(VERSLAG_VOUW_KEY, JSON.stringify(d)); } catch (e) {}
}
// `kop` mag HTML bevatten (de grijze bijschriften die er al stonden); `inhoud` is alles wat onder de
// kop hoort. Lege inhoud geeft lege uitvoer — zo blijft elke sectie zelf beslissen of ze er staat.
// `leeg` (Tim, 18-10-2026: "als er niks staat, kan je dat dan automatisch inklappen"): de sectie
// bestaat wel, maar er staat enkel "er is hier niets". Die begint dicht — de kop blijft staan, zodat
// je ze met één tik alsnog opent, en die keuze wordt onthouden zoals elke andere.
function vsec(sleutel, kop, inhoud, leeg) {
  if (!inhoud) return '';
  const keuze = verslagDicht()[sleutel];
  const open = keuze === undefined ? !leeg : !keuze;
  return `<details class="vsec"${open ? ' open' : ''} ontoggle="verslagVouw('${sleutel}', this.open, ${leeg ? 1 : 0})">
    <summary>${kop}</summary>
    ${inhoud}
  </details>`;
}

// ===================== DE NOTITIEKAART =====================
// ALLES BIJ ELKAAR, NETJES INGEDEELD (Tim, 01-10-2026: "ik wil de notities niet bij de kwarten zien
// staan bij de opstelling, maar in het veld notities. Wel goed ingedeeld: algemeen, kwart 1 …").
// Eén kaart met een kopje per stuk, en enkel de stukken die ook echt iets bevatten — een rij lege
// kopjes leest als werk dat nog moet gebeuren. Staat er nergens iets, dan blijft het bij de ene
// regel die er altijd stond.
//
// canLive (en niet canManage) is de maatstaf: zie de uitleg bij de aanroep. `vast` = vergrendelde
// wedstrijd — dan blijven de notities staan en valt enkel de knop weg (Tims keuze, 13-09-2026).
function notitieStukken(m) {
  const uit = [];
  if (m.notes && m.notes.trim()) uit.push({ kop: 'Algemeen', tekst: m.notes });
  Object.keys(m.notesPerDeel || {})
    .map(k => parseInt(k, 10)).filter(n => !isNaN(n)).sort((a, b) => a - b)
    .forEach(n => {
      const t = m.notesPerDeel[String(n)];
      if (t && String(t).trim()) uit.push({ kop: `${pSing(m)} ${n}`, tekst: String(t) });
    });
  return uit;
}
const BEHEERDERS_BIJSCHRIFT = '<span style="font-size:11px;font-weight:400;color:var(--txt2);text-transform:none">(enkel zichtbaar voor beheerders)</span>';
// ALTIJD OPEN, OOK ZONDER NOTITIES (Tim, 18-10-2026: "notities altijd open"). Dit is de enige lege
// sectie met een KNOP erin: achter een pijltje zou je eerst moeten openklappen om een notitie te
// kunnen schrijven. De andere vier melden enkel dat er niets is; deze nodigt uit om er iets te
// zetten. Vandaar geen `leeg` bij de vsec hieronder.
function notitieKaartHtml(m, vast) {
  const stukken = notitieStukken(m);
  const kopStijl = 'font-size:11px;font-weight:700;color:var(--txt2);text-transform:uppercase;letter-spacing:.6px;margin:0 0 3px';
  return vsec('notities', `Notities ${BEHEERDERS_BIJSCHRIFT}`, `<div class="card">
      ${stukken.length
        ? stukken.map((s, i) => `<div style="${i ? 'margin-top:12px;padding-top:12px;border-top:1px solid var(--bdr)' : ''}">
            <div style="${kopStijl}">${esc(s.kop)}</div>
            <p class="notes-txt" style="margin:0">${esc(s.tekst)}</p>
          </div>`).join('')
        : ''}
      ${!stukken.length
        // Geen notities: één regel met de knop ernaast i.p.v. een tekst en een knop onder elkaar (v3.0.61).
        ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><p class="notes-txt" style="color:var(--txt2);margin:0">Geen notities.</p>${vast ? '' : `<button class="btn btn-pale btn-sm no-print" style="width:auto;margin:0" onclick="modalNotes()">${icI(IC.edit)} Bewerken</button>`}</div>`
        : (vast ? '' : `<button class="btn btn-pale btn-sm no-print" style="margin-top:14px" onclick="modalNotes()">${icI(IC.edit)} Bewerken</button>`)}
    </div>`);
}
// EEN EIGEN KADER, METEEN ONDER DE NOTITIES (Tim, 01-10-2026). Bewust niet mee in de kaart hierboven:
// dit is een lijst namen met een regel per speler, en dat leest anders dan een lopende tekst.
function spelerNotitieKaartHtml(m) {
  const met = (m.players || []).filter(p => p.note);
  if (!met.length) return '';
  return vsec('spelernotities', `Notities per speler ${BEHEERDERS_BIJSCHRIFT}`, `<div class="card">
    ${met.map(p => `<div class="stat-row"><span style="color:var(--txt2);min-width:120px">${esc(p.name)}</span><span>${esc(p.note)}</span></div>`).join('')}
  </div>`);
}
function cloneMatchBtnHtml(m) {
  if (!m) return '';
  return m.tournamentId
    ? `<button class="btn btn-pale" style="margin-bottom:8px;width:100%" onclick="cloneTournamentMatch('${m.id}','${m.tournamentId}')">${icI(IC.copy)} Kloon als nieuwe tornooiwedstrijd</button>`
    : `<button class="btn btn-pale" style="margin-bottom:8px;width:100%" onclick="cloneMatch()">${icI(IC.copy)} Gebruik als template</button>`;
}
// ===================== BEWERKEN-MENU VAN EEN AFGEWERKTE WEDSTRIJD =====================
// Alles wat je aan een gespeelde wedstrijd nog kan wijzigen, achter één knop — dezelfde opzet als
// modalEditMatchMenu voor een geplande wedstrijd, en met dezelfde menuItemHtml. De volgorde volgt
// dezelfde gedachte: eerst wat er gebeurd is (uitslag, gebeurtenissen), dan de gegevens van de
// wedstrijd, dan wie meespeelde, dan waar ze stonden, en helemaal onderaan het klonen.
// PDF EN DELEN (Tim, 29-11-2026): de drie manieren om een verslag mee te nemen achter één knop. Elk item
// leidt naar de functie die er al voor bestond (shareReport, exportPDF, exportMatchModal); dit venster is enkel
// de wegwijzer. De rolcontroles zitten in die functies zelf; een kijker komt hier niet (zijn knop deelt rechtstreeks).
function modalDelenExport() {
  if (!match) return;
  openModal(`<h3>${icI(IC.share)} PDF en delen</h3>
    ${menuItemHtml(IC.share, 'Uitslag als bericht', 'Tekst met stand, doelpunten en kaarten, om door te sturen.', 'shareReport()')}
    ${menuItemHtml(IC.fileText, 'Verslag als PDF', 'Het volledige verslag als document.', 'exportPDF()')}
    ${canLive() ? menuItemHtml(IC.download, 'Gegevens exporteren', 'Excel/CSV of JSON, om te bewaren of te importeren.', 'exportMatchModal()') : ''}
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
}
function modalDetailEditMenu() {
  const m = match; if (!m || !magWijzigen(m)) return;   // gordel én bretellen, net als de andere vensters
  const heeftFormatie = (FORMATIONS[m.matchType] || []).length > 0;
  // `alGewisseld` bestaat niet meer als BLOKKADE (v1.47.0): het herplaatsen van de aftrap weigerde
  // zodra er gewisseld was, omdat het de latere delen niet herrekende. Sinds v1.46.0 doet het dat wél
  // (rebuildPositions + de latere grenzen opnieuw schrijven), dus dit item staat nooit meer grijs.
  openModal(`<h3>${icI(IC.edit)} Bewerken</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:4px">Wat wil je aanpassen?</p>
    ${/* DE UITSLAG ACHTERAF NOG WIJZIGEN (v1.6.0). Enkel wanneer er géén speeltijd bijgehouden is:
         bij een live gevolgde wedstrijd corrigeer je de score via de gebeurtenissen, en zou dit
         venster er doelpunten bovenop zetten. */ ''}
    ${/* `klokVanBlad` erbij (v1.28.0): op zo'n wedstrijd staat wél tijd, maar niet omdat iemand ze
         volgde — de klok komt van het wedstrijdblad van de bond. Zonder deze uitzondering verdween
         "Uitslag aanpassen" zodra je één keer speelminuten van het blad overnam, en dan was de score
         van een niet-gevolgde wedstrijd niet meer recht te zetten. */ ''}
    ${/* "INFO BEWERKEN" BOVENAAN (Tim, 13-09-2026). Het stond onder "Event toevoegen", terwijl de
         tegenstander, de datum of het uur rechtzetten veruit het vaakst is waarvoor je dit menu
         opent — en het enige item dat ook bij een wedstrijd zonder één gebeurtenis zin heeft. */ ''}
    ${menuItemHtml(IC.clipboard, 'Info bewerken', 'Tegenstander, datum, uur, scheidsrechter en de rest van de wedstrijdgegevens.', 'modalEditMatchInfo()')}
    ${(!m.tournamentId && !geenUitslag(m) && (getGameTimeMs(m) === 0 || m.klokVanBlad))
      ? menuItemHtml(IC.bolt, 'Uitslag aanpassen', 'De score en de doelpuntenmakers van deze wedstrijd rechtzetten.', 'modalQuickResult()') : ''}
    ${/* STRAFSCHOPPEN (Tim, 29-11-2026): verhuisd van een eigen knop op het verslag naar dit menu. Zelfde voorwaarde
         als die knop: een afgesloten wedstrijd mét uitslag en nog zonder reeks. */ ''}
    ${(m.status === 'done' && !geenUitslag(m) && !heeftShootout(m))
      ? menuItemHtml(IC.penalty, 'Strafschoppen', 'Een gelijkspel beslissen met een strafschoppenreeks, of de reeks alsnog ingeven.', 'shootoutVanuitVerslag()') : ''}
    ${/* FORFAIT (Tim, 30-11-2026): achteraf aangeven welke ploeg forfait gaf, of het weer weghalen. Niet bij een tornooiwedstrijd. */ ''}
    ${(m.status === 'done')
      ? menuItemHtml(IC.warn, 'Forfait', 'Aangeven dat een ploeg forfait gaf (die ploeg verliest), of het forfait weer weghalen.', 'modalForfait()') : ''}
    ${menuItemHtml(IC.log, 'Event toevoegen', 'Een doelpunt, kaart of andere gebeurtenis die je tijdens de wedstrijd gemist hebt.', 'modalAddPostEvent()')}
    ${/* Dezelfde ingang als bij een geplande wedstrijd (zie modalEditMatchMenu en import-vv.js).
         Juist hier hoort ze thuis: een wedstrijd die niemand volgde, wordt achteraf afgesloten en
         staat dan leeg terwijl de wedstrijdpagina intussen alles heeft. Vult enkel aan — wat er al
         staat, blijft staan tenzij je het zelf aanvinkt. */ ''}
    ${/* Grijs zonder verbinding: dit venster staat open zodra je mag bijhouden (canLive), maar
         ophalen kan enkel mét net. Zelfde reden als de knop "Bewerken" die op het
         voorbereidingsscherm wegvalt zonder verbinding. */ ''}
    ${menuItemHtml(IC.link, 'Wedstrijdinfo ophalen', canManage()
      ? 'Van de wedstrijdpagina op voetbalvlaanderen.be: selectie, uitslag, kaarten, scheidsrechter, terrein, trainer en afgevaardigde. Enkel de bovenbouw heeft zo\'n blad, en pas zodra de bond het verwerkt heeft.'
      : 'Kan niet zonder verbinding: hiervoor moet de wedstrijdpagina opgehaald worden.',
      'vvStart()', !canManage())}
    ${/* Enkel bij een gewone wedstrijd — zie de uitleg bij modalSelectieVerslag. */ ''}
    ${/* v2.28.0 (Tim, 05-11-2026): toevoegen, vervangen en weghalen staan samen onder één ingang. Het
         losse item "Speler vervangen" is hierheen verhuisd. Ook bij een tornooiwedstrijd bereikbaar,
         want vervangen kon daar al: enkel het WEGHALEN blijft er uit (zie _tekenSelectieVerslag). */ ''}
    ${menuItemHtml(IC.players, 'Selectie aanpassen', m.tournamentId
      ? 'Een speler toevoegen of vervangen. Iemand weghalen kan hier niet: bij een tornooi geldt één selectie voor de hele dag, die je op de tornooipagina aanpast.'
      : 'Een speler toevoegen, een verkeerde speler vervangen, of iemand weghalen die uiteindelijk niets deed.',
      'modalSelectieVerslag()')}
    ${/* Zelfde ingang als bij een geplande wedstrijd (modalEditMatchMenu) en als het oogje in de
         kopregel van het voorbereidingsscherm. Ook ná de wedstrijd zinvol: het verslag blijft anders
         gewoon leesbaar voor wie je er net buiten wou houden.
         Enkel voor de eigenaar (magKijkerBlokkeren): bij een gespeelde wedstrijd bestaat enkel nog het
         deel per persoon, en dat is aan hem voorbehouden. */ ''}
    ${(cloudReady && magKijkerBlokkeren()) ? menuItemHtml(IC.eye, 'Wie ziet deze wedstrijd?', 'Eén bepaalde kijker deze wedstrijd en dit verslag niet laten zien.', `modalWieZietWedstrijd('${m.id}')`) : ''}
    ${/* Enkel wanneer er ook echt een losse naam in staat — anders is het een menu-item dat bij elke
         wedstrijd belooft dat er iets recht te zetten valt. De kandidatenlijst rekent hier zonder de
         zusterploegen (die staan pas ná een cloud-lezing klaar), dus dit kan hooguit één item te veel
         tonen; het venster zelf meldt dan dat er niets te koppelen is. */ ''}
    ${gastKoppelKandidaten(m, clubZustersGekend() || []).length
      ? menuItemHtml(IC.link, 'Speler koppelen', 'Een losse naam in dit verslag alsnog aan de juiste speler hangen — bv. een gast die eigenlijk bij een andere ploeg van je club speelt.', 'modalGastKoppel()') : ''}
    ${menuItemHtml(IC.edit, 'Spelernotities', 'Een notitie per speler, enkel zichtbaar voor beheerders.', 'modalPlayerNotes()')}
    ${/* Rugnummers zijn een label, dus ook na de wedstrijd nog aanpasbaar — bv. om ze te wissen als
         de ploeg overstapt op spelen zonder vaste nummers. */ ''}
    ${/* NAMEN OOK NA DE WEDSTRIJD (Tim, 27-09-2026: een losse speler die achteraf gekoppeld werd,
         stond nog met enkel zijn voornaam op het verslag). Dit venster stond enkel in het bewerkmenu
         van een GEPLANDE wedstrijd, en daar kom je niet meer bij zodra ze gespeeld is — terwijl een
         naam rechtzetten juist dán aan de orde is. Zelfde venster, zelfde werking: het raakt enkel
         deze wedstrijd, niet het rooster van de ploeg. */ ''}
    ${menuItemHtml(IC.edit, 'Namen, nummers &amp; notities', 'Enkel voor deze wedstrijd: naam, rugnummer, kapitein en een notitie per speler.', 'modalEditPlayers()')}
    ${/* "Speler vervangen" (Tim, 29-10-2026) staat sinds v2.28.0 in "Selectie aanpassen" hierboven.
         De werking is ongewijzigd, zie modalVervangSpeler in live-match.js: enkel de identiteit op het
         spelersobject wisselt, het id — en dus plek, minuten en events — blijft. */ ''}
    ${menuItemHtml(IC.shirt, 'Rugnummers', 'Enkel de nummers van deze wedstrijd; het rooster van je ploeg blijft ongewijzigd.', 'modalMatchNumbers()')}
    ${/* "Startopstelling aanpassen" gaat over de AFTRAP. Sinds v1.47.0 mag dat altijd (de latere delen
         worden herrekend), en sinds v1.49.0 kan je er ook iemand van de bank inbrengen — vandaar
         "aanpassen" in plaats van "herplaatsen". */ ''}
    ${heeftFormatie ? menuItemHtml(IC.compass,
      heeftPlekkenOpHetVeld(m) ? 'Startopstelling aanpassen' : 'Startopstelling ingeven',
      heeftPlekkenOpHetVeld(m)
        ? `Zet de spelers van de aftrap op een andere plek, of wissel iemand van de bank erin. De ${pSingLow(m)}en erna volgen mee; wat je daar zelf koos blijft staan.`
        : 'Er staat nog niemand op het veld. Zet de basisspelers zelf op hun plek — het wedstrijdblad van de bond zegt niet waar ze stonden.',
      'modalEditPositions()') : ''}
    ${/* DE OPSTELLING VAN EEN LATER DEEL (v1.46.0, Tim: "ik heb per ongeluk bij kwart 3 gekozen voor
         'start als op kwart 2'"). Het item hierboven gaat over de AFTRAP en weigert zodra er
         gewisseld is; dit gaat over de grens tussen twee delen, en dat mag altijd — de wedstrijd
         wordt na het opslaan opnieuw afgespeeld. Enkel zichtbaar vanaf twee gespeelde delen, want
         bij één deel is de aftrap de enige opstelling die er is. */ ''}
    ${deelOpstellingDelen(m).length ? menuItemHtml(IC.shirt, 'Opstelling van een deel rechtzetten',
      `Zo begon een ${pSingLow(m)} volgens de app. Klopt dat niet — bv. omdat je bij de start "zoals het vorige ${pSingLow(m)}" koos — dan zet je het hier recht. De speelminuten volgen mee.`,
      'modalDeelOpstelling()') : ''}
    ${menuItemHtml(IC.copy, m.tournamentId ? 'Kloon als nieuwe tornooiwedstrijd' : 'Gebruik als template',
      m.tournamentId
        ? 'Een nieuwe wedstrijd in ditzelfde tornooi, met dezelfde selectie.'
        : 'Een nieuwe wedstrijd beginnen met dezelfde ploeg, selectie en opstelling.',
      m.tournamentId ? `cloneTournamentMatch('${m.id}','${m.tournamentId}')` : 'cloneMatch()')}
    ${/* HEROPENEN HOORT HIER (Tim, 13-09-2026). Het stond als eigen knop naast "Bewerken", waar het
         een derde van de rij innam voor iets dat je zelden doet — en bij een wedstrijd zonder uitslag
         stond het er zelfs twee keer. Onderaan het menu, want het is de zwaarste van de reeks: de
         wedstrijd gaat weer op "bezig" en de klok loopt verder.
         Enkel bij een AFGESLOTEN wedstrijd: een wedstrijd die al bezig is, valt niet te heropenen. */ ''}
    ${m.status === 'done' ? menuItemHtml(IC.live, 'Heropenen',
      'Zet deze wedstrijd terug op "bezig" om verder bij te houden. De klok loopt weer vanaf waar ze stond.',
      'confirmReopenMatch()') : ''}
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
}

// ===================== SELECTIE VAN EEN AFGEWERKTE WEDSTRIJD =====================
// WAAROM DIT BESTAAT (Tim, 29-08-2026). Wie met twee ploegen tegelijk speelt, neemt bewust een ruime
// selectie op: er kan er altijd één moeten oversteken. De spelers die uiteindelijk de hele tijd bij
// de andere wedstrijd bleven, tellen hier dan mee als "geselecteerd" — en drukken zo hun eigen
// speelminuten-gemiddelde en het selectiepercentage van de rest.
//
// "Selectie aanpassen" bestond enkel op een GEPLANDE wedstrijd (startSelectieWizard): daar mag je
// alles, want er hangt nog niets aan. Op een gespeelde wedstrijd kan dat niet — je zou iemand kunnen
// wissen die wél gespeeld heeft, en dan verwijzen zijn doelpunten en wissels naar een speler die niet
// meer bestaat. Vandaar dit smallere venster: het laat ALLEEN weghalen wie niets deed, en toont de
// anderen grijs met de reden erbij, zodat zichtbaar is dát het bewust niet kan.
//
// Weghalen betekent helemaal uit de wedstrijd (Tims keuze): de speler komt weer bij "niet
// geselecteerd" te staan, alsof hij nooit op de lijst stond. Bewust NIET naar "niet beschikbaar" —
// dat is een andere uitspraak (hij kon niet), en hier weet je enkel dat hij niet meegedaan heeft.
//
// NIET BIJ EEN TORNOOIWEDSTRIJD. Daar komt de selectie uit de dagselectie van het tornooi
// (tournamentSquadMee): één selectie voor alle wedstrijden van die dag, en de statistieken rekenen
// zo'n dag ook als één kans om geselecteerd te worden. Iemand uit één tornooiwedstrijd halen
// verandert dus niets aan zijn cijfers, en hem uit álle wedstrijden van die dag halen zou hem als
// "gemist" laten tellen terwijl hij wel degelijk mee was. Het menu-item staat er daarom grijs bij.

// Woorden voor wat er in het verloop op iemands naam staat. Bewust in gebruikerstaal.
// `freekick_them` hoort er sinds v1.92.0 bij: een vrije trap TEGEN ons kan onze speler noemen als
// degene die de fout maakte. Dat is de enige tegenstander-gebeurtenis die een eigen speler-id draagt;
// de andere (kaart, penalty, hoekschop tegen) dragen hooguit een rugnummer van hén.
const SEL_EVT_WOORD = {
  goal_us: 'doelpunt', own_goal: 'owngoal', substitution: 'wissel', posSwap: 'positiewissel',
  yellow_card: 'gele kaart', red_card: 'rode kaart', penalty_us: 'strafschop', freekick_us: 'vrije trap',
  freekick_them: 'fout', corner_us: 'hoekschop', injury: 'blessure', captain_change: 'kapiteinswissel',
  shot: 'doelpoging', save: 'redding', disallowed_us: 'afgekeurd doelpunt',
};
// Elk veld waarin een gebeurtenis naar een speler kan verwijzen. Ook playerOutId, assistId, fromId en
// pB horen erbij: dat zijn de plekken waar iemand als TWEEDE man in een gebeurtenis staat, en precies
// daar zou een verwijzing naar een gewiste speler achterblijven.
// Staat sinds 15-09-2026 in core.js als EVENT_SPELER_VELDEN: de samenvoeging heeft dezelfde lijst
// nodig, en twee kopieën die uit elkaar lopen is precies hoe je een veld vergeet.
const SEL_EVT_VELDEN = EVENT_SPELER_VELDEN;
// Wat heeft deze speler in deze wedstrijd op zijn naam staan? Een lege lijst = hij deed niets, en dan
// (en alleen dan) mag hij nog uit de selectie.
function selectieBezwaren(m, p, mins) {
  const uit = [];
  const ms = ((mins || {})[p.id] || {}).ms || 0;
  // Zelfde ondergrens als deelMinTxt: onder de seconde is afrondingsruis van een kwartgrens, geen
  // speeltijd. Anders blokkeerde een flintertje van 40 ms iemand die nooit op het veld stond.
  if (ms >= 1000) uit.push(`${playedMin(ms)} min gespeeld`);
  const woorden = new Set();
  for (const e of (m.events || [])) {
    for (const veld of SEL_EVT_VELDEN) {
      if (!e[veld] || e[veld] !== p.id) continue;
      woorden.add(veld === 'assistId' ? 'assist'
        : isTweedeGeel(e) ? 'rood na twee keer geel'
        : (SEL_EVT_WOORD[e.type] || 'gebeurtenis'));
      break;
    }
  }
  if (woorden.size) uit.push([...woorden].join(', '));
  // De strafschoppenreeks staat NIET in de events (zie m.shootout in core.js), dus apart nakijken:
  // wie een strafschop nam, deed wel degelijk mee.
  if (shootoutSchoten(m).some(s => s.playerId === p.id)) uit.push('strafschop in de reeks');
  if (m.captainId === p.id) uit.push('kapitein');
  if (m.motmId === p.id) uit.push('man van de match');
  if (typeof wasKeeperAtAll === 'function' && wasKeeperAtAll(m, p.id)) uit.push('stond in doel');
  return uit;
}
// ===================== EEN LOSSE NAAM ALSNOG AAN EEN SPELER HANGEN =====================
// Tim, 19-09-2026: "Er is een gast toegevoegd aan een wedstrijd van de U12 maar dat is een speler van
// de U11. Kan ik die achteraf koppelen?" Tot nu niet. Wie je met "Speler van een andere ploeg"
// bijzette, droeg het kenmerk van die speler meteen mee; wie je als "Losse speler" intikte, bleef
// voor de app een aparte persoon — en zijn optreden kwam dus nooit op zijn eigen spelerspagina
// terecht. De enige reparatie die bestond, zit in de dubbeldetectie bij het aanvullen van een KERN,
// en die raakt bewust alleen wedstrijden van de ploeg waaraan je toevoegt (zie dubbelKoppelWedstrijden
// in teams-tournaments.js). Voor dit geval — een wedstrijd van DEZE ploeg met daarin iemand van een
// zusterploeg — was er niets.
//
// Enkel wedstrijden van de actieve ploeg, en dat is hier vanzelf zo: dit venster hangt aan het
// verslag dat je open hebt. Die grendel is belangrijk genoeg om te benoemen — dbSave() zet een
// wedstrijd altijd bij de ACTIEVE ploeg, dus schrijven in de wedstrijd van een andere ploeg zou ze
// van ploeg laten verspringen.
let _gkSt = null;   // { matchId, spelerId, ploegId }
// Wie in deze wedstrijd hangt aan niets? Dat is niet "heeft geen rosterId": een losse speler uit de
// wizard krijgt wél een id, alleen hoort dat bij niemand. De toets is dus of dat id terugkomt in een
// kern die we kennen — de eigen ploeg of een zusterploeg.
function gastKoppelKandidaten(m, zusters) {
  const eigen = teamById(m.teamId) || (getTeamsV2().find(t => t.name === m.teamName) || null);
  const gekend = new Set();
  ((eigen && eigen.players) || []).forEach(p => { if (p && p.id) gekend.add(p.id); });
  (zusters || []).forEach(t => (t.players || []).forEach(p => { if (p && p.id) gekend.add(p.id); }));
  return (m.players || []).filter(p => p && (!p.rosterId || !gekend.has(p.rosterId)));
}
async function modalGastKoppel() {
  const m = match; if (!m || !magWijzigen(m)) return;
  openModal(`<h3>${icI(IC.link)} Speler koppelen</h3><p style="text-align:center;color:var(--txt2);margin:16px 0">Ploegen laden…</p>`);
  let zusters = [];
  try { zusters = await clubZusterPloegen(); } catch (e) {}
  _gkSt = { matchId: m.id, spelerId: null, ploegId: null, zusters };
  _gkTeken();
}
function _gkTeken() {
  const m = match; if (!m || !_gkSt) return;
  const slot = `<button class="btn btn-gray" style="margin-top:10px" onclick="_gkSt=null;closeModal()">Sluiten</button>`;
  const kand = gastKoppelKandidaten(m, _gkSt.zusters);
  if (!kand.length) {
    openModal(`<h3>${icI(IC.link)} Speler koppelen</h3>
      <p style="text-align:center;color:var(--txt2);font-size:13px;margin:16px 0">Iedereen in deze wedstrijd hangt al aan een speler uit je eigen kern of uit een andere ploeg van je club. Er valt hier niets te koppelen.</p>` + slot);
    return;
  }
  // STAP 1 — om wie gaat het?
  if (!_gkSt.spelerId) {
    openModal(`<h3>${icI(IC.link)} Speler koppelen</h3>
      <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">Deze namen staan los in dit verslag: de app kent ze niet als een speler uit een kern. Hang je er een aan de juiste speler, dan telt deze wedstrijd mee op <b>zijn</b> spelerspagina.</p>
      ${kand.map(p => `<div class="ts-team-row" style="cursor:default;flex-direction:column;align-items:stretch;gap:8px">
        <div><b>${esc(p.name || 'Speler')}</b>${p.fromName ? `<br><small style="color:var(--txt2)">${esc(p.fromName)}</small>` : ''}</div>
        <div><button class="btn btn-pale btn-sm" style="width:auto;margin:0" onclick="_gkKiesSpeler('${p.id}')">${icI(IC.link)} Koppelen</button></div>
      </div>`).join('')}` + slot);
    return;
  }
  // STAP 2 — aan wie?
  const sp = (m.players || []).find(p => p.id === _gkSt.spelerId);
  if (!sp) { _gkSt.spelerId = null; _gkTeken(); return; }
  const eigen = teamById(m.teamId) || (getTeamsV2().find(t => t.name === m.teamName) || null);
  // De eigen ploeg staat er ook bij: een losse naam kan evengoed iemand uit je eigen kern zijn die
  // met de hand ingetikt is. Dan is hij geen gast en hoort dat merkje weg — zie _gkDoe.
  const ploegen = [...(eigen && (eigen.players || []).length ? [{ id: eigen.id, name: (eigen.name || m.teamName || 'Eigen ploeg') + ' (eigen ploeg)', players: eigen.players, eigen: true }] : []), ..._gkSt.zusters];
  if (!ploegen.length) {
    openModal(`<h3>${icI(IC.link)} ${esc(sp.name || 'Speler')}</h3>
      <p style="text-align:center;color:var(--txt2);font-size:13px;margin:16px 0">We vinden geen ploegen om uit te kiezen. Zonder verbinding met je club kunnen de kernen van de andere ploegen niet opgehaald worden.</p>
      <button class="btn btn-gray" onclick="_gkSt.spelerId=null;_gkTeken()">Terug</button>` + slot);
    return;
  }
  if (!ploegen.some(t => t.id === _gkSt.ploegId)) _gkSt.ploegId = ploegen[0].id;
  const t = ploegen.find(x => x.id === _gkSt.ploegId);
  // Wie al aan deze wedstrijd hangt, valt weg: hem nog eens koppelen zou dezelfde speler twee keer in
  // één selectie zetten.
  const bezet = new Set((m.players || []).filter(p => p.id !== sp.id).map(p => p.rosterId).filter(Boolean));
  const vrij = (t.players || []).filter(p => !bezet.has(p.id));
  openModal(`<h3>${icI(IC.link)} ${esc(sp.name || 'Speler')}</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">Wie is dit? De naam in dit verslag blijft staan zoals ze is — enkel de koppeling wordt gelegd.</p>
    <div class="fg"><label>Ploeg</label><select onchange="_gkSt.ploegId=this.value;_gkTeken()">${ploegen.map(x => `<option value="${esc(x.id)}" ${x.id === t.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
    ${vrij.length ? pgGrid(vrij.map(p => pgBtn(p, 'addp-pb', `_gkDoe('${p.id}')`)).join(''))
      : `<p style="text-align:center;color:var(--txt2);font-size:13px;margin:4px 0 14px">Iedereen van deze ploeg zit al in deze wedstrijd.</p>`}
    <button class="btn btn-gray" style="margin-top:8px" onclick="_gkSt.spelerId=null;_gkTeken()">Terug</button>` + slot);
}
function _gkKiesSpeler(id) { if (_gkSt) { _gkSt.spelerId = id; _gkTeken(); } }
async function _gkDoe(rosterId) {
  const m = match; if (!m || !_gkSt) return;
  if (slotWeigert(m)) return;
  if (!magWijzigen(m)) { showToast('Enkel een ploegbeheerder kan dit wijzigen.', 'err'); return; }
  const sp = (m.players || []).find(p => p.id === _gkSt.spelerId);
  const eigen = teamById(m.teamId) || (getTeamsV2().find(t => t.name === m.teamName) || null);
  const ploegen = [...(eigen ? [{ id: eigen.id, name: eigen.name || m.teamName || '', players: eigen.players || [], eigen: true }] : []), ..._gkSt.zusters];
  const t = ploegen.find(x => x.id === _gkSt.ploegId);
  const r = t && (t.players || []).find(p => p.id === rosterId);
  if (!sp || !r) { showToast('Die speler staat niet meer in het rooster.', 'err'); return; }
  // DE NAAM: VRAGEN, NIET STIL OVERSCHRIJVEN (Tim, 27-09-2026). Een losse speler die als "Theo"
  // ingetikt was, bleef na het koppelen "Theo" heten terwijl de kern "Théo Leytens" zegt — en op een
  // afgesloten verslag was dat nergens meer recht te zetten. Stil overnemen is óók fout: soms staat er
  // met opzet een roepnaam. Dus één vraag, enkel wanneer de namen echt verschillen.
  // showConfirm kent maar één knop naast Annuleer, en hier zijn er twee gelijkwaardige antwoorden —
  // dus een eigen venster. De keuze blijft in _gkSt staan tot je ze maakt.
  if ((sp.name || '').trim() && (r.name || '').trim() && sp.name.trim() !== r.name.trim()) {
    _gkSt.klaar = { spelerId: sp.id, rosterId: r.id, ploegId: t.id };
    openModal(`<h3>${icI(IC.link)} Welke naam?</h3>
      <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:14px">In dit verslag staat <b>${esc(sp.name)}</b>, in de kern van ${esc(t.name || 'die ploeg')} staat <b>${esc(r.name)}</b>. De koppeling gebeurt hoe dan ook; dit gaat enkel over de naam die in dit verslag blijft staan.</p>
      <button class="btn btn-green" onclick="_gkNaam(true)">${icI(IC.check)} ${esc(r.name)} overnemen</button>
      <button class="btn btn-pale" style="margin-top:8px" onclick="_gkNaam(false)">${esc(sp.name)} laten staan</button>
      <button class="btn btn-gray" style="margin-top:8px" onclick="_gkTeken()">Terug</button>`);
    return;
  }
  await _gkSchrijf(m, sp, r, t, false);
}
function _gkNaam(overnemen) {
  const m = match; if (!m || !_gkSt || !_gkSt.klaar) return;
  const { spelerId, rosterId, ploegId } = _gkSt.klaar;
  const sp = (m.players || []).find(p => p.id === spelerId);
  const eigen = teamById(m.teamId) || (getTeamsV2().find(x => x.name === m.teamName) || null);
  const ploegen = [...(eigen ? [{ id: eigen.id, name: eigen.name || m.teamName || '', players: eigen.players || [], eigen: true }] : []), ..._gkSt.zusters];
  const t = ploegen.find(x => x.id === ploegId);
  const r = t && (t.players || []).find(p => p.id === rosterId);
  if (!sp || !r) { showToast('Die speler staat niet meer in het rooster.', 'err'); return; }
  _gkSchrijf(m, sp, r, t, overnemen);
}
// Het eigenlijke wegschrijven van een koppeling, los van de vraag over de naam hierboven.
async function _gkSchrijf(m, sp, r, t, naamOvernemen) {
  if (naamOvernemen && (r.name || '').trim()) sp.name = r.name.trim();
  sp.rosterId = r.id;
  if (r.globalId) sp.globalId = r.globalId; else delete sp.globalId;
  // Het GASTMERKJE volgt de ploeg waaraan je koppelt. Bij een zusterploeg blijft "gast" staan met haar
  // naam erbij; blijkt het iemand uit je eigen kern, dan is hij geen gast en hoort dat merkje weg.
  if (t.eigen) { delete sp.guest; delete sp.fromName; }
  else { sp.guest = true; sp.fromName = t.name || ''; }
  await dbSave(m);
  _gkSt = null;
  closeModal(); render();
  showToast(`${sp.name || 'Speler'} is gekoppeld aan ${r.name}${t.eigen ? '' : ' van ' + (t.name || 'een andere ploeg')}.`, 'ok');
}
let _selWeg = null;   // werkkopie: de id's die je in dit venster uit de selectie wil halen
function modalSelectieVerslag() {
  const m = match; if (!m || !canLive()) return;
  // Bij een tornooiwedstrijd opent dit venster ook (v2.28.0), maar zonder het weghalen: zie
  // _tekenSelectieVerslag.
  // Hier leegmaken en niet enkel bij "Annuleren": je kan dit venster ook sluiten door naast het kader
  // te tikken, en dan blijft je keuze staan. Zo begint elke opening met een schone lei.
  _selWeg = new Set();
  _nbWijz = {};
  _tekenSelectieVerslag();
}
// Toevoegen en vervangen vanuit "Selectie aanpassen" (v2.28.0). Dezelfde keuzevensters als op het
// livescherm (modalAddPlayerLive / modalVervangSpeler in live-match.js), dus dezelfde werking: een
// speler uit het rooster, uit een andere ploeg van de club, of een losse speler.
function modalSelectieToevoegen() {
  const m = match; if (!m || !canLive() || slotWeigert(m)) return;
  _selWeg = null; _nbWijz = {}; _vervangId = null;
  modalAddPlayerLive();
}
function modalSelectieVervangen() {
  const m = match; if (!m || !canLive() || slotWeigert(m)) return;
  _selWeg = null; _nbWijz = {}; _vervangId = null;
  modalVervangSpeler();
}
function _tekenSelectieVerslag() {
  const m = match; if (!m || !_selWeg) return;
  // Bij een tornooi geldt één dagselectie voor alle wedstrijden (zie de uitleg bij modalSelectieVerslag):
  // toevoegen en vervangen mogen, weghalen en "niet beschikbaar" niet.
  if (m.tournamentId) {
    openModal(`<h3>${icI(IC.players)} Selectie aanpassen</h3>
      <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">Bij een tornooiwedstrijd geldt één selectie voor de hele dag. Iemand <b>weghalen</b> doe je op de tornooipagina; hier kan je een speler toevoegen of vervangen.</p>
      <button class="btn btn-pale" onclick="modalSelectieToevoegen()">${icI(IC.plus)} Speler toevoegen</button>
      <button class="btn btn-pale" style="margin-top:8px" onclick="modalSelectieVervangen()">${icI(IC.swap)} Speler vervangen</button>
      <button class="btn btn-gray" style="margin-top:8px" onclick="_selWeg=null;_nbWijz={};closeModal()">Sluiten</button>`);
    return;
  }
  const mins = calcMinutes(m);
  let kanAantal = 0;
  const rijen = sortedByName(m.players).map(p => {
    const bezwaren = selectieBezwaren(m, p, mins);
    const naam = `${esc(p.number ? p.number + ' ' : '')}${esc(p.name || 'Speler')}`;
    if (bezwaren.length) {
      return `<div class="selrow" style="opacity:.5">
        <div class="nm">${naam}<small>${esc(bezwaren.join(' · '))}</small></div>
      </div>`;
    }
    kanAantal++;
    const weg = _selWeg.has(p.id);
    return `<div class="selrow">
      <div class="nm" style="${weg ? 'text-decoration:line-through;color:var(--txt2)' : ''}">${naam}<small>${p.absent ? 'niet aanwezig' : 'niets gedaan in deze wedstrijd'}</small></div>
      <div class="seg">
        <button class="${weg ? '' : 'basis'}" onclick="_selWegZet('${p.id}',false)" title="Blijft in de selectie">Mee</button>
        <button class="${weg ? 'absent' : ''}" onclick="_selWegZet('${p.id}',true)" title="Uit de selectie halen">Weg</button>
      </div></div>`;
  }).join('');
  const gekozen = _selWeg.size;
  // ACHTERAF EEN REDEN GEVEN AAN WIE NIET MEE WAS (Tim, 30-10-2026: "ik speel de match, en nadien wil ik
  // een jongen die niet mee was toch nog op NB zetten met een reden"). Twee groepen: wie al op niet
  // beschikbaar staat (de reden wijzigen of weghalen) en wie niet geselecteerd was (op NB zetten).
  // Wie in de selectie zat, staat hierboven en blijft daar: dit raakt hem niet.
  const gr = matchSelectionGroups(m);
  _nbRijen = [...gr.notAvailable.map(p => ({ ...p, nb: true })), ...gr.notSelected.map(p => ({ ...p, nb: false }))];
  // Wat je kiest blijft in het venster staan (`_nbWijz`) tot je op Bewaren tikt; Annuleren gooit het weg.
  const nbRij = (r, i) => {
    const st = _nbWijz[_nbSleutel(r)];
    const cur = st ? st.waarde : (r.nb ? (r.reason || '') : '');
    return `<div class="selrow"><div class="nm"${st ? ' style="font-weight:700"' : ''}>${esc(r.number ? r.number + ' ' : '')}${esc(r.name || 'Speler')}</div>
    <select class="abs-reason" onchange="_nbZet(${i},this.value)" aria-label="Reden niet beschikbaar">
      <option value="" ${cur === '' ? 'selected' : ''}>${r.nb ? 'geen reden' : 'niet geselecteerd'}</option>
      ${ABSENT_REASONS.map(a => `<option value="${a.key}" ${cur === a.key ? 'selected' : ''}>${a.label}</option>`).join('')}
      ${r.nb ? `<option value="__weg" ${cur === '__weg' ? 'selected' : ''}>terug naar niet geselecteerd</option>` : ''}
    </select></div>`;
  };
  const nbAantal = Object.keys(_nbWijz).length;
  const nbBlok = (titel, nb) => {
    const lijst = _nbRijen.map((r, i) => ({ r, i })).filter(x => x.r.nb === nb);
    return lijst.length ? `<p style="font-weight:700;font-size:13px;margin:16px 0 6px">${titel}</p>${lijst.map(x => nbRij(x.r, x.i)).join('')}` : '';
  };
  const nbHtml = nbBlok('Niet beschikbaar', true) + nbBlok('Niet geselecteerd — kies een reden om hem op niet beschikbaar te zetten', false);
  openModal(`<h3>${icI(IC.players)} Selectie aanpassen</h3>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px">
      <button class="btn btn-pale btn-sm" style="margin:0" onclick="modalSelectieToevoegen()">${icI(IC.plus)} Speler toevoegen</button>
      <button class="btn btn-pale btn-sm" style="margin:0" onclick="modalSelectieVervangen()">${icI(IC.swap)} Speler vervangen</button>
    </div>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">Hieronder kan je spelers <b>weghalen</b> die in deze wedstrijd <b>niets gedaan hebben</b>: geen speelminuut en geen enkele gebeurtenis op hun naam. Wie wél meespeelde staat grijs, met de reden erbij.</p>
    ${kanAantal ? '' : `<div class="nudge" style="margin-bottom:12px">${icI(IC.warn)} Iedereen in deze selectie heeft meegespeeld of staat ergens in het verslag. Er valt hier dus niemand weg te halen.</div>`}
    <div>${rijen || `<p style="color:var(--txt2);font-size:14px">Deze wedstrijd heeft geen selectie.</p>`}</div>
    ${nbHtml}
    ${nbAantal ? `<button class="btn btn-green" style="margin-top:12px" onclick="_nbBewaar()">${icI(IC.check)} ${nbAantal === 1 ? 'Wijziging' : nbAantal + ' wijzigingen'} bewaren</button>` : ''}
    <button class="btn ${gekozen ? 'btn-red' : 'btn-gray'}" style="margin-top:${nbAantal ? 8 : 12}px" ${gekozen ? 'onclick="confirmSelectieVerslag()"' : 'disabled'}>${icI(IC.trash)} ${gekozen ? `${gekozen} ${gekozen === 1 ? 'speler' : 'spelers'} weghalen` : 'Niemand gekozen om weg te halen'}</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="_selWeg=null;_nbWijz={};closeModal()">Annuleren</button>`);
}
// Een speler achteraf op niet beschikbaar zetten, zijn reden wijzigen, of hem terugzetten naar niet
// geselecteerd. Het schrijft enkel in m.absentPlayers — dezelfde lijst als de selectiestap van de
// wizard — en raakt m.players niet. Staat hij daar niet in, dan kan hij ook niet op NB komen: dit venster
// toont enkel wie buiten de selectie valt. De reden 'elders' haalt die speeldag uit zijn
// selectiepercentage (zie ABSENT_REASONS); de andere redenen zijn informatie voor het verslag.
// Wat je kiest wordt eerst in het venster verzameld (`_nbWijz`) en pas bij "Bewaren" weggeschreven, of
// samen met het weghalen van spelers hieronder. Annuleren gooit het weg. (Eerst bewaarde elke keuze
// meteen, en dan klopte "Annuleren" niet meer en was er niets te bevestigen — Tim, 30-10-2026.)
let _nbRijen = [];
let _nbWijz = {};     // sleutel -> { r: rij, waarde: gekozen reden | '__weg' }
function _nbSleutel(r) { return r.rosterId || ('n:' + (r.name || '')); }
function _nbZet(i, waarde) {
  const m = match, r = _nbRijen[i];
  if (!m || !r || !_selWeg) return;
  const sleutel = _nbSleutel(r);
  // Terug op wat er al stond = geen wijziging meer.
  const huidig = r.nb ? (r.reason || '') : '';
  if (waarde === huidig) delete _nbWijz[sleutel]; else _nbWijz[sleutel] = { r, waarde };
  _tekenSelectieVerslag();
}
// De verzamelde wijzigingen in de wedstrijd zetten (nog zonder bewaren). Geeft terug hoeveel het er waren.
function _nbToepas(m) {
  const lijst = Array.isArray(m.absentPlayers) ? m.absentPlayers : [];
  let n = 0;
  for (const { r, waarde } of Object.values(_nbWijz)) {
    const bij = lijst.findIndex(a => {
      const x = typeof a === 'string' ? { name: a, rosterId: null } : a;
      return r.rosterId ? x.rosterId === r.rosterId : x.name === r.name;
    });
    if (waarde === '__weg') {
      if (bij < 0) continue;
      lijst.splice(bij, 1);
    } else if (bij >= 0) {
      const x = lijst[bij];
      if (typeof x === 'string') lijst[bij] = { name: x, rosterId: null, reason: waarde };
      else x.reason = waarde;
    } else {
      lijst.push({ name: r.name, rosterId: r.rosterId || null, reason: waarde });
    }
    n++;
  }
  m.absentPlayers = lijst;
  _nbWijz = {};
  return n;
}
async function _nbBewaar() {
  const m = match;
  if (!m || !_selWeg || !Object.keys(_nbWijz).length) return;
  if (!magWijzigen(m)) { if (matchVergrendeld(m)) slotWeigert(m); return; }
  const n = _nbToepas(m);
  recomputeScore(m); recomputeOnField(m);
  await dbSave(m);
  _selWeg = null;
  closeModal(); render();
  showToast(n === 1 ? 'Wijziging bewaard.' : `${n} wijzigingen bewaard.`, 'ok');
}
function _selWegZet(id, weg) {
  if (!_selWeg) return;
  if (weg) _selWeg.add(id); else _selWeg.delete(id);
  _tekenSelectieVerslag();
}
// Bevestigen mét de namen erbij: uit een gespeelde wedstrijd is een speler niet in twee tikken terug
// te zetten (daarvoor moet je ze heropenen), dus dit is geen keuze die je per ongeluk maakt.
function confirmSelectieVerslag() {
  const m = match; if (!m || !_selWeg || !_selWeg.size) return;
  const namen = m.players.filter(p => _selWeg.has(p.id)).map(p => p.name || 'Speler');
  openModal(`<h3>Uit de selectie halen?</h3>
    <p style="text-align:center;margin-bottom:8px"><b>${esc(namen.join(', '))}</b></p>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:16px">${namen.length === 1 ? 'Hij komt' : 'Ze komen'} bij <b>niet geselecteerd</b> te staan, alsof ${namen.length === 1 ? 'hij' : 'ze'} nooit op de lijst ${namen.length === 1 ? 'stond' : 'stonden'} — ook in de statistieken. Terugzetten kan alleen door de wedstrijd te heropenen.</p>
    <button class="btn btn-red" onclick="saveSelectieVerslag()">${icI(IC.check)} Ja, weghalen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="_tekenSelectieVerslag()">Terug</button>`);
}
async function saveSelectieVerslag() {
  const m = match; if (!m || !canLive() || !_selWeg || !_selWeg.size) return;
  // Opnieuw nakijken vóór het schrijven: het venster kan open blijven staan terwijl een
  // medebeheerder een doelpunt of een wissel op deze speler bijzet (de cloudsync werkt dat scherm
  // bij). Wie intussen wél iets op zijn naam heeft, blijft gewoon staan.
  const mins = calcMinutes(m);
  const weg = new Set(m.players.filter(p => _selWeg.has(p.id) && !selectieBezwaren(m, p, mins).length).map(p => p.id));
  const geweigerd = _selWeg.size - weg.size;
  _selWeg = null;
  if (!weg.size) {
    // De verzamelde NB-wijzigingen gaan niet verloren omdat er niemand meer weg mocht.
    if (_nbToepas(m)) await dbSave(m);
    closeModal(); render(); showToast('Niemand weggehaald — die spelers staan intussen wél in het verslag.', 'err'); return;
  }
  const namen = m.players.filter(p => weg.has(p.id)).map(p => p.name || 'Speler');
  m.players = m.players.filter(p => !weg.has(p.id));
  // Alles opruimen wat nog naar hem verwees. Gebeurtenissen zitten er niet bij — die zijn hierboven
  // net de reden waarom iemand NIET weg mag — maar het wedstrijdplan wel: dat blijft op een
  // afgesloten wedstrijd staan en zou anders naar een speler wijzen die niet meer bestaat. Zelfde
  // opruiming als bij "niet aanwezig melden" in het livescherm (doMarkAbsent).
  if (Array.isArray(m.plannedSubs)) m.plannedSubs = m.plannedSubs.filter(s => !weg.has(s.inId) && !weg.has(s.outId));
  if (Array.isArray(m.plannedPosSwaps)) m.plannedPosSwaps = m.plannedPosSwaps.filter(s => !weg.has(s.pA) && !weg.has(s.pB));
  if (Array.isArray(m.pendingSubs)) m.pendingSubs = m.pendingSubs.filter(s => !weg.has(s.inId) && !weg.has(s.outId));
  if (Array.isArray(m.pendingPosSwaps)) m.pendingPosSwaps = m.pendingPosSwaps.filter(s => !weg.has(s.pA) && !weg.has(s.pB));
  if (Array.isArray(m.nextLineup)) m.nextLineup = m.nextLineup.filter(e => !weg.has(e.id));
  if (m.plannedLineups) {
    for (const k of Object.keys(m.plannedLineups)) {
      m.plannedLineups[k] = (m.plannedLineups[k] || []).filter(e => !weg.has(e.id));
    }
  }
  // De NB-wijzigingen uit hetzelfde venster gaan in één keer mee.
  _nbToepas(m);
  // Vaste volgorde vóór het bewaren (zie CLAUDE.md): de afgeleide stand en het veld volgen de events.
  recomputeScore(m); recomputeOnField(m);
  await dbSave(m);
  closeModal(); render();
  showToast(`${namen.join(', ')} ${namen.length === 1 ? 'staat' : 'staan'} niet meer in de selectie van deze wedstrijd.${geweigerd ? ' Eén of meer anderen bleven staan: die hebben intussen wél iets op hun naam.' : ''}`, 'ok');
}

function cloneMatch() {
  if (!canManage() || !match) return;
  const src = match;
  // Eigen guard naast het verbergen van de knop: een tornooiwedstrijd klonen loopt via
  // cloneTournamentMatch, anders belandt de kloon buiten het tornooi.
  if (src.tournamentId) { cloneTournamentMatch(src.id, src.tournamentId); return; }
  const team = teamById(src.teamId);
  const matchType = src.matchType || '11v11';
  // Formatie-index uit de bewaarde formatienaam halen. Hier stond `src.formationIndex`, een veld dat
  // niet op een wedstrijdobject bestaat: elke kloon viel dus terug op de eerste formatie.
  const fi = Math.max(0, (FORMATIONS[matchType] || []).findIndex(f => f.name === src.formation));
  const pool = (src.players || []).map(p => ({
    pid: uid(),
    // p.id is het speler-id BINNEN de wedstrijd, geen rooster-id: als srcId gebruiken koppelde de
    // speler aan niets en liet buildPool/finishWizard hem als losse naam achter.
    srcId: p.rosterId || null,
    srcGlobalId: p.globalId || null,
    name: p.name, number: p.number,
    pos: p.pos || p.line || '',
    side: p.side || '',
    fromName: p.guest ? (p.fromName || '') : (src.teamName || (team ? team.name : '')),
    guest: !!p.guest,
    sel: p.starting ? 'basis' : 'bank',
    // _posCodeVeld en _line erbij: poolPlekTerug() zet de speler eerst op zijn bewaarde roosterplek
    // en valt enkel terug op x/y binnen zijn lijn als die er niet is.
    slot: null, _x: p.x, _y: p.y, _posCodeVeld: p.posCodeVeld || spelerGridCode(p) || null, _line: p.line || '',
  }));
  // Spelers die deze wedstrijd niet meededen alsnog in de pool als 'none', zoals editMatchWizard
  // doet — anders waren ze in de kloon enkel via de gast-modal (fout gelabeld als gast) terug te
  // halen.
  const usedSrc = new Set(pool.map(p => p.srcId).filter(Boolean));
  (team ? team.players || [] : []).forEach(r => {
    if (usedSrc.has(r.id)) return;
    pool.push({ pid: uid(), srcId: r.id, srcGlobalId: r.globalId || null, name: r.name, number: r.number || '', pos: r.pos || '', side: r.side || '', fromName: team.name, guest: false, sel: 'none', slot: null });
  });
  wiz = {
    step: 1,
    teamId: src.teamId || (team ? team.id : ''),
    opponent: '', subteam: src.subteam || '',
    date: new Date().toISOString().split('T')[0],
    time: src.time || '10:00',
    location: src.location || 'Thuis',
    matchType,
    periodKey: src.periodKey || 'kwarten',
    quarterDuration: src.quarterDuration || 25,
    numQuarters: src.numQuarters || 4,
    competition: src.competition || '',
    matchday: '',
    referee: src.referee || '',
    jersey: src.jersey || '',
    venue: src.venue || '', terrein: src.terrein || '',
    trainer: src.trainer || '',
    responsible: src.responsible || '',
    pool, poolTeamId: src.teamId || '',
    formationIndex: fi,
    selPlace: null,
  };
  // Basisspelers terugzetten op hun roosterplek, met dezelfde regel als bij het bewerken van een
  // wedstrijd (poolPlekTerug in core.js). Hier stond een exacte match op x/y in de formatie: die
  // mislukte sinds v0.34.0 altijd, dus stap 3 opende met een leeg veld — precies wat deze regels
  // moesten voorkomen (audit 23-08-2026).
  poolPlekTerug(wiz.pool.filter(p => p.sel === 'basis'));
  // Kapitein meenemen: de eerste pool-entries volgen de volgorde van src.players.
  if (src.captainId) {
    const ci = (src.players || []).findIndex(p => p.id === src.captainId);
    if (ci >= 0 && wiz.pool[ci]) wiz.captainPid = wiz.pool[ci].pid;
  }
  go('new');
}
function confirmDelete() {
  if (slotWeigert()) return;
  // Verwijderen hoort bij beheren, niet bij een wedstrijd volgen: het vraagt dus een verbinding.
  // Deze controle ontbrak, waardoor de rode knop offline als ENIGE gewoon doorging terwijl Bewerken
  // en Annuleren daar stil niets deden (audit 23-08-2026). Ook een eigen melding in plaats van een
  // stille weigering, want een knop die niets zegt laat je drie keer tikken.
  if (!canManage()) { showToast(offlineWithKnownCloudTeam() ? 'Geen verbinding — verwijderen kan pas weer met verbinding.' : 'Enkel een ploegbeheerder kan een wedstrijd verwijderen.', 'err'); return; }
  // Met een cloudverbinding bewaart de app eerst een kopie (zie deleteCurrentMatch) en kan je ze meteen terugzetten
  // via de melding, of later via de prullenmand. Zonder, geen kopie en dus ook geen weg terug.
  const terugzetbaar = cloudReady && fbdb && activeTeamId && isAdmin;
  openModal(`<h3>Wedstrijd verwijderen?</h3>
    <p style="text-align:center;color:var(--txt2);margin-bottom:16px">${terugzetbaar ? 'Je kan ze daarna nog terugzetten: meteen via de melding onderaan, of later via de prullenmand.' : 'Dit kan niet ongedaan gemaakt worden.'}</p>
    <button class="btn btn-red" onclick="deleteCurrentMatch()">${icI(IC.trash)} Ja, verwijderen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function deleteCurrentMatch() {
  if (!canManage()) return;   // tweede slot: de handler weigert zelf, ook als de knop ergens blijft staan
  const m = match;
  if (!m) { closeModal(); return; }
  // Vangnet: back-up naar de cloud vóór de echte verwijdering, zodat een misklik herstelbaar
  // blijft (zelfde patroon als deletedTeams bij ploeg verwijderen). Enkel zinvol voor
  // cloud-wedstrijden — een zuiver lokale wedstrijd heeft toch nooit een cloud-spoor.
  if (cloudReady && fbdb && activeTeamId && isAdmin) {
    // DE NOTITIES IN HUN EIGEN OPVANG. Ze stonden in dezelfde try als de back-up zelf, dus een
    // mislukte lezing sloeg de HELE back-up over — terwijl de wedstrijd prima te bewaren was.
    // fbOnce() i.p.v. ruwe once('value'): offline zonder gecachte waarde resolvet die nooit, en een
    // try/catch vangt dat niet op (geen reject, gewoon een eeuwig hangende await). fbOnce() gooit
    // bij timeout wél. Zonder notities verder gaan is hier de juiste keuze: liever een back-up met
    // één ontbrekend stuk dan geen back-up.
    let notes = null;
    try {
      const nr = notesRef(m.id);
      const snap = nr ? await fbOnce(nr) : null;
      notes = snap ? snap.val() : null;
    } catch (e) { /* zonder notities verder */ }
    // EERST BEWAREN, PAS DAARNA WISSEN (Tim, 04-10-2026). Mislukte deze schrijfpoging, dan werd dat
    // hier stil opgevangen en verdween de wedstrijd tóch — zonder vangnet, terwijl het herstelscherm
    // doet geloven dat er altijd eentje is. Zelfde keuze als bij "Opnieuw beginnen": liever een
    // wedstrijd die blijft staan dan een die onherstelbaar weg is.
    try {
      await fbdb.ref('deletedMatches/' + activeTeamId + '/' + m.id).set({
        deletedAt: Date.now(),
        deletedBy: currentUser ? currentUser.uid : null,
        deletedByEmail: (currentUser && currentUser.email) || '',
        match: jclone(m),
        notes,
      });
    } catch (e) {
      closeModal();
      showToast('Er kon geen veiligheidskopie bewaard worden — de wedstrijd is daarom niet verwijderd. Probeer het straks opnieuw.', 'err');
      return;
    }
  }
  const kopieGemaakt = !!(cloudReady && fbdb && activeTeamId && isAdmin);
  const tid = activeTeamId, mid = m.id, opp = m.opponent || 'Wedstrijd';
  // Een wedstrijd uit een tornooi verwijderen brengt je terug naar dat tornooi, niet naar het ploegscherm (Tim, 01-12-2026).
  const trnId = m.tournamentId;
  await dbDel(m.id); match = null; closeModal();
  if (trnId && tournamentById(trnId)) goTournament(trnId); else go('home');
  // Meteen terugdraaien kan: de kopie staat in de prullenmand (v3.0.6).
  if (kopieGemaakt) showToastActie(`"${opp}" verwijderd`, 'Ongedaan maken', () => wedstrijdTerugzetten(tid, mid));
}
// Een net verwijderde wedstrijd terugzetten vanuit haar kopie in de prullenmand, zonder omweg langs dat scherm.
// Zelfde stappen als tgvHerstelWedstrijd (stats-settings.js): eerst de kopie weg, dan de wedstrijd terugschrijven;
// lokaal niets schrijven, de listener brengt ze binnen.
async function wedstrijdTerugzetten(tid, mid) {
  if (!fbdb || !tid || !mid) return;
  try {
    const entry = (await fbOnce(fbdb.ref('deletedMatches/' + tid + '/' + mid))).val();
    if (!entry || !entry.match) { showToast('De kopie van deze wedstrijd is niet meer te vinden. Kijk in de prullenmand.', 'err'); return; }
    const m = Object.assign({}, entry.match); delete m.fromCloud;
    await fbdb.ref('deletedMatches/' + tid + '/' + mid).remove();
    await fbdb.ref('teams/' + tid + '/matches/' + m.id).set(m);
    if (entry.notes) { try { await fbdb.ref('teamNotes/' + tid + '/' + m.id).set(entry.notes); } catch (e) {} }
    showToast('Wedstrijd teruggezet.', 'ok');
  } catch (e) { showToast('Terugzetten mislukt. Kijk in de prullenmand.', 'err'); }
}

// ===================== PDF EXPORT =====================
// Rasterizeert een afbeeldingsbron (pad, data-URL, of SVG-tekst als data-URI) naar een
// PNG data-URL op de gevraagde pixelgrootte — nodig omdat jsPDF geen SVG kan tekenen.
// Geeft null terug bij een fout i.p.v. te crashen (een ontbrekende foto mag de PDF niet breken).
// Verkleinen in halveringsstappen. Eén grote sprong (bv. 320 naar 48 px) laat de browser maar een
// handvol bronpixels bemonsteren: randen worden zacht en dunne lijnen verdwijnen half. Door telkens
// te halveren tot vlak boven de doelmaat middelt elke stap netjes uit en blijft het beeld scherp.
function _verkleinStapsgewijs(img, doelW, doelH) {
  let cv = document.createElement('canvas');
  cv.width = img.width || doelW; cv.height = img.height || doelH;
  let ctx = cv.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0);
  while (cv.width / 2 >= doelW && cv.height / 2 >= doelH) {
    const k = document.createElement('canvas');
    k.width = Math.max(doelW, Math.round(cv.width / 2));
    k.height = Math.max(doelH, Math.round(cv.height / 2));
    const kc = k.getContext('2d');
    kc.imageSmoothingQuality = 'high';
    kc.drawImage(cv, 0, 0, k.width, k.height);
    cv = k;
  }
  const eind = document.createElement('canvas');
  eind.width = doelW; eind.height = doelH;
  const ec = eind.getContext('2d');
  ec.imageSmoothingQuality = 'high';
  ec.drawImage(cv, 0, 0, doelW, doelH);
  return eind;
}
function rasterizeToPng(src, w, h) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try { resolve(_verkleinStapsgewijs(img, w, h).toDataURL('image/png')); }
      catch (e) { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
// Als rasterizeToPng, maar behoudt de beeldverhouding binnen een max-vak. Geeft
// { uri, w, h } terug (of null) zodat jsPDF de afbeelding onvervormd kan plaatsen.
// `w`/`h` zijn de maten in PDF-PUNTEN; `dichtheid` bepaalt hoeveel pixels daarachter zitten
// (zie PDF_LOGO_DICHTHEID in js/core.js).
function rasterizeToPngFit(src, maxW, maxH, dichtheid = 1) {
  return new Promise(resolve => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(maxW / img.width, maxH / img.height, 1) || 1;
        const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
        const canvas = _verkleinStapsgewijs(img, Math.max(1, Math.round(w * dichtheid)),
                                                 Math.max(1, Math.round(h * dichtheid)));
        resolve({ uri: canvas.toDataURL('image/png'), w, h });
      } catch (e) { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
// Welk icoon hoort bij welk soort gebeurtenis — dezelfde toewijzing als evtLabel() op het scherm.
// Wijzig je daar het icoon van een gebeurtenis, pas het hier ook aan.
const PDF_EVT_ICON = {
  goal_us: 'goal', goal_them: 'goal', own_goal: 'goal', own_goal_them: 'goal',
  corner_us: 'corner', corner_them: 'corner', substitution: 'swap', posSwap: 'compass',
  posSwapReeks: 'compass',
  yellow_card: 'cardY', red_card: 'cardR',
  yellow_card_them: 'cardY', red_card_them: 'cardR',
  yellow_card_trainer: 'cardY', red_card_trainer: 'cardR',
  penalty_us: 'penalty', penalty_them: 'penalty',
  freekick_us: 'bolt', freekick_them: 'bolt', injury: 'injury', shot_us: 'shot', shot_them: 'shot',
  save_us: 'save', save_them: 'save', disallowed_us: 'disallowed', disallowed_them: 'disallowed',
  captain_change: 'captain', quarter_start: 'playFilled', quarter_end: 'stopFilled',
};
// De iconen van de gebeurtenissen als kleine PNG's, klaar voor doc.addImage(). jsPDF kan geen SVG
// tekenen, dus rasteriseren we de ECHTE app-iconen (i.p.v. ze in de PDF na te tekenen): zo blijven
// scherm en PDF hetzelfde. Eén keer per PDF opgebouwd, enkel voor de soorten die effectief voorkomen.
// `currentColor` moet een echte kleur worden, want in een <img> erft een SVG geen tekstkleur.
// Cache over PDF's heen: de iconen zijn altijd dezelfde 64×64 PNG's. Bij een tornooi-PDF van 8
// wedstrijden werd dezelfde set ~16 keer opnieuw gerasterizeerd (elke ronde een <img>-load plus een
// canvas), wat op een telefoon merkbaar traag was. Eén Map volstaat; ze wordt nooit ongeldig, want
// de iconen zitten in de code en veranderen enkel met een app-update (en dan is de pagina nieuw).
const _pdfIconCache = new Map();
async function pdfEventIcons(events) {
  const icons = {};
  const keys = [...new Set((events || []).map(pdfEvtIconKey).filter(k => k && IC[k]))];
  for (const k of keys) {
    if (!_pdfIconCache.has(k)) {
      const svg = IC[k]
        .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" ')
        .replace(/currentColor/g, '#374151');
      _pdfIconCache.set(k, await rasterizeToPng('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), 64, 64));
    }
    icons[k] = _pdfIconCache.get(k);
  }
  return icons;
}
// Het icoon hangt aan het soort event, met één uitzondering: een vertrek is geen blessure en krijgt
// het kruisje, hetzelfde teken als op het scherm en op de knop waarmee je het registreert.
function pdfEvtIconKey(e) {
  if (!e) return null;
  if (e.type === 'injury' && e.injuryType === 'vertrokken') return 'close';
  return PDF_EVT_ICON[e.type] || null;
}
function pdfEventIcon(icons, e) { const k = pdfEvtIconKey(e); return (k && icons[k]) || null; }
// Verhouding van het velddiagram (326 x 504 eenheden, zoals de veldweergave op het scherm).
const PITCH_PDF_RATIO = 504 / 326;
// Tekent het velddiagram als ECHTE PDF-vectoren i.p.v. een ingebedde PNG. Voordien werd
// een SVG-versie van het veld naar een PNG van 652x1008 px gerasterizeerd en op ~150 pt geplaatst (~313 dpi):
// vier kwarten maakten de PDF ~8 MB groot en de namen waren geïnterpoleerd/onscherp. Vectoren
// zijn enkele KB's, blijven scherp bij elke zoom en de rugnummers/namen worden doorzoekbare tekst.
// Geometrie is 1-op-1 dezelfde als de veldweergave op het scherm (pitchLines()/.pitch in
// views-account.js resp. index.html) zodat scherm en PDF hetzelfde veld tonen; wijzig je daar de
// afmetingen, pas dan ook deze constanten aan.
// Pijltje omlaag (speler eraf) of omhoog (speler erin) voor het wisselkader in de PDF. Met lijnen
// getekend omdat de PDF-fonts (WinAnsi) geen pijlglief hebben.
function pijlPdf(doc, x, midY, s, kleur, omlaag) {
  doc.setDrawColor(...kleur); doc.setLineWidth(Math.max(0.3, s * 0.1));
  // Zelfde vorm als de icoontjes op het scherm (IC.download / IC.upload): een pijl met een bakje
  // eronder. Punt van de pijl omlaag = speler eraf, omhoog = speler erin.
  const bak = midY + s * 0.4, punt = bak - s * 0.16, top = midY - s * 0.42, head = s * 0.22;
  doc.line(x - s * 0.28, bak, x + s * 0.28, bak);
  doc.line(x, top, x, punt);
  if (omlaag) { doc.line(x - head, punt - head, x, punt); doc.line(x + head, punt - head, x, punt); }
  else { doc.line(x - head, top + head, x, top); doc.line(x + head, top + head, x, top); }
}
// Een speelkaartje (geel of rood) voor het kader onder het veld. Zelfde vorm als IC.cardY/IC.cardR op
// het scherm: een staand rechthoekje, licht gekanteld. jsPDF kent geen SVG, dus hier als rechthoek
// met dezelfde vulling en randkleur.
function kaartPdf(doc, x, midY, s, rood, tweedeGeel) {
  const b = s * 0.52, h = s * 0.82;
  const teken = (kleur, rand, dx, breedte) => {
    doc.setFillColor(...kleur); doc.setDrawColor(...rand);
    doc.setLineWidth(Math.max(0.25, s * 0.07));
    doc.roundedRect(x - breedte / 2 + dx, midY - h / 2, breedte, h, s * 0.1, s * 0.1, 'FD');
  };
  // GEEL-ROOD ALS ÉÉN KAARTJE, net als op het scherm (IC.cardYR in core.js): het rode steekt achter
  // het gele uit. jsPDF kan niet draaien zoals de SVG, dus hier twee smallere kaartjes die elkaar
  // overlappen — op deze grootte leest dat hetzelfde. Het rode eerst, zodat het gele er vóór komt.
  if (tweedeGeel) {
    const sm = b * 0.78;
    teken([220, 38, 38], [153, 27, 27], sm * 0.42, sm);
    teken([234, 179, 8], [161, 98, 7], -sm * 0.3, sm);
    return;
  }
  teken(rood ? [220, 38, 38] : [234, 179, 8], rood ? [153, 27, 27] : [161, 98, 7], 0, b);
}
// Het shirt van shirtSvg() (core.js) als jsPDF-pad, zodat de PDF dezelfde markering tekent als het
// scherm. jsPDF kent geen SVG-paden, dus het silhouet staat hier als reeks relatieve segmenten,
// vertrekkend van het startpunt (15,4) in een vak van 24x24 — dezelfde coördinaten als het SVG-pad.
// Twee bewuste vereenvoudigingen: de afrondingen van 1 eenheid onderaan zijn rechte hoekjes (op deze
// schaal onzichtbaar) en de halsboog is met vier korte lijntjes benaderd. De som van alle dx en dy is
// nul, dus de vorm sluit exact.
const SHIRT_PAD_PDF = [[6, 2], [0, 5], [-3, 0], [0, 9], [-12, 0], [0, -9], [-3, 0], [0, -5], [6, -2],
  [1.5, 2.5], [1.5, 0.7], [1.5, -0.7], [1.5, -2.5]];
function drawShirtPdf(doc, cx, cy, hoogte, style) {
  // Het silhouet loopt van x 3..21 en y 4..20, dus het middelpunt van het vak ligt op (12,12) en het
  // startpunt (15,4) op (+3,-8) daarvan. Hoogte 16 eenheden -> schaal = hoogte / 16.
  const s = hoogte / 16;
  doc.lines(SHIRT_PAD_PDF, cx + 3 * s, cy - 8 * s, [s, s], style, true);
}
function drawPitchPdf(doc, m, players, x0, y0, w, capId, qNum) {
  // R = de halve hoogte van het shirt in veldeenheden. Meegegroeid met het scherm (v0.34.1, waar de
  // markering 18% van de veldbreedte werd): op papier bleef het shirt anders merkbaar kleiner dan in
  // de app, en het verslag hoort hetzelfde veld te tonen als het scherm.
  const W = 320, H = 480, R = 19;
  const PAW = 189, PAD = 75, GAW = 86, GAD = 25, CCR = 43, PENY = 50, CR = 8, RX = 8;
  const S = w / 326;                       // eenheden -> punten
  const ux = u => x0 + (u + 3) * S;        // viewBox begint op x=-3
  const uy = v => y0 + (v + 12) * S;       // ... en op y=-12
  const L = n => n * S;
  // Gras: basisvlak in de donkere tint, daarbovenop de lichtere banen. De banen worden geklemd
  // tot binnen de afronding, zodat er geen vierkante hoekjes buiten de ronde rand vallen.
  doc.setFillColor(27, 128, 64);
  doc.roundedRect(ux(0), uy(0), L(W), L(H), L(RX), L(RX), 'F');
  doc.setFillColor(30, 148, 73);
  for (let top = 30; top < H; top += 60) {
    const a = Math.max(top, RX), b = Math.min(top + 30, H - RX);
    if (b > a) doc.rect(ux(0), uy(a), L(W), L(b - a), 'F');
  }
  // Belijning
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(L(2.5)); doc.roundedRect(ux(0), uy(0), L(W), L(H), L(RX), L(RX), 'S');
  doc.setLineWidth(L(2));
  doc.line(ux(0), uy(H / 2), ux(W), uy(H / 2));
  doc.circle(ux(W / 2), uy(H / 2), L(CCR), 'S');
  doc.rect(ux((W - PAW) / 2), uy(0), L(PAW), L(PAD), 'S');
  doc.rect(ux((W - PAW) / 2), uy(H - PAD), L(PAW), L(PAD), 'S');
  doc.rect(ux((W - GAW) / 2), uy(0), L(GAW), L(GAD), 'S');
  doc.rect(ux((W - GAW) / 2), uy(H - GAD), L(GAW), L(GAD), 'S');
  doc.setFillColor(255, 255, 255);
  doc.circle(ux(W / 2), uy(H / 2), L(3), 'F');
  doc.circle(ux(W / 2), uy(PENY), L(3), 'F');
  doc.circle(ux(W / 2), uy(H - PENY), L(3), 'F');
  // Hoekbogen: jsPDF kan geen losse boog tekenen, dus benaderen met een kwartcirkel in lijnstukjes.
  const arc = (cx, cy, from) => {
    const pts = [];
    for (let i = 0; i <= 6; i++) { const a = from + (i / 6) * (Math.PI / 2); pts.push([ux(cx + Math.cos(a) * CR), uy(cy + Math.sin(a) * CR)]); }
    for (let i = 1; i < pts.length; i++) doc.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
  };
  arc(0, 0, 0); arc(W, 0, Math.PI / 2); arc(0, H, -Math.PI / 2); arc(W, H, Math.PI);
  // Spelers: zelfde plaatsingsregels als renderPitch (x/y indien gekend, anders verdeeld over de lijn).
  const pts = [];
  // Op de roosterplek tekenen, net als renderPitch: de 26 plekken liggen altijd op dezelfde hoogte, en
  // een wedstrijd van vóór v0.34.0 draagt nog de coördinaten van een formatieslot die daar net naast
  // vallen. De bewaarde x/y blijft ongemoeid — dit is enkel weergave.
  const bezetteP = new Set();
  players.filter(p => typeof p.x === 'number' && typeof p.y === 'number').forEach(p => {
    const plek = (typeof gridPlek === 'function') ? gridPlek(spelerGridCode(p)) : null;
    const opRooster = plek && !bezetteP.has(plek.code);
    if (opRooster) bezetteP.add(plek.code);
    pts.push({ p, x: opRooster ? plek.x : p.x, y: opRooster ? plek.y : p.y });
  });
  const byLine = {};
  players.filter(p => !(typeof p.x === 'number' && typeof p.y === 'number')).forEach(p => { (byLine[p.line] = byLine[p.line] || []).push(p); });
  Object.entries(byLine).forEach(([line, ps]) => {
    const yy = LINE_Y[line] != null ? LINE_Y[line] : 50, n = ps.length;
    ps.forEach((p, i) => pts.push({ p, x: n === 1 ? 50 : 18 + i * (64 / (n - 1)), y: yy }));
  });
  // Zie renderPitch: ontdubbelen over de hele wedstrijdselectie, zodat een invaller met dezelfde
  // voornaam in het wisselplaatje eronder ook zijn letter krijgt.
  const dns = fieldDisplayNames((m && m.players && m.players.length) ? m.players : pts.map(({ p }) => p));
  // 12 eenheden (i.p.v. 10) voor de namen: op papier las 10 te klein. Het nummer in de bol blijft
  // op 13 — groter past niet binnen de bol (radius 15).
  const numSize = Math.max(5, L(13)), nameSize = Math.max(4.5, L(12));
  // Naamplaatje tekenen, horizontaal binnen het veld geklemd: bij een speler op de flank zou een
  // lange naam anders buiten het diagram uitsteken en (in de 2x2-weergave) over het veld ernaast
  // lopen. Op het scherm valt dat weg door de overflow van .pitch, in de PDF clipt niets.
  const chip = (txt, cx, top, size, color, icoW = 0, tailW = 0) => {
    doc.setFontSize(size);
    const tw = doc.getTextWidth(txt) + icoW + tailW, pad = size * 0.3, half = tw / 2 + pad;
    const lx = Math.min(Math.max(cx, ux(0) + half), ux(W) - half);
    doc.setFillColor(12, 14, 12);
    let gs = null;
    try { gs = new doc.GState({ opacity: 0.5 }); doc.setGState(gs); } catch (e) { gs = null; }
    doc.roundedRect(lx - half, top, tw + pad * 2, size * 1.35, size * 0.25, size * 0.25, 'F');
    if (gs) { try { doc.setGState(new doc.GState({ opacity: 1 })); } catch (e) {} }
    doc.setTextColor(...color);
    doc.text(txt, lx - half + pad + icoW, top + size);
    return { bottom: top + size * 1.35, icoX: lx - half + pad, midY: top + size * 0.68,
             tailX: lx - half + pad + icoW + doc.getTextWidth(txt) };
  };
  for (const { p, x, y } of pts) {
    const cx = ux(x / 100 * W), cy = uy(y / 100 * H);
    doc.setFillColor(...(p.line === 'Doel' ? [245, 130, 31] : [16, 16, 16]));
    doc.setDrawColor(255, 255, 255); doc.setLineWidth(L(2));
    drawShirtPdf(doc, cx, cy, L(2 * R), 'FD');
    doc.setTextColor(255, 255, 255); doc.setFont(undefined, 'bold');
    doc.setFontSize(numSize);
    // Het RUGNUMMER, net als op het scherm (zie pitchDot en shirtSvg): sinds v0.34.0 staat het
    // positienummer niet meer op een veld, want met 26 roosterplekken en 11 klassieke nummers kan
    // een nummer een plek niet meer aanduiden. Rugnummers zijn optioneel per ploeg — dan blijft de
    // bol leeg met enkel de naam eronder. De VORM is hier nog een bol en op het scherm een shirt;
    // dat is bewust nog niet gelijkgetrokken (een shirt tekenen in jsPDF is eigen werk).
    const bolTekst = pNum(p);
    if (bolTekst) doc.text(bolTekst, cx, cy + numSize * 0.35, { align: 'center' });
    // Naam op een donker plaatje: wit-op-gras liep in elkaar over waar twee bollen dicht bij
    // elkaar staan (zelfde reden als de .pdot-lbl-achtergrond op het scherm).
    // Enkel de naam onder de bol: wissels staan in het kader onder het veld (zie pdfMatchBody),
    // kaarten in de tijdlijn. Zelfde keuze als pitchDot() op het scherm.
    const label = (dns.get(p.id) || _firstName(p.name || '')) + (capId === p.id ? ' ©' : '');
    chip(label, cx, cy + L(R) + nameSize * 0.25, nameSize, [255, 255, 255]);
  }
  doc.setTextColor(23, 23, 23); doc.setFont(undefined, 'normal'); doc.setLineWidth(0.75);
}

// Selectie van een wedstrijd in vier groepen, gesorteerd op familienaam. Gedeeld door de PDF en
// het verslag op het scherm, zodat beide altijd hetzelfde tonen.
//  - selected       : kern + wissels (met rugnummer)
//  - notAvailable   : NB in de selectie (m.absentPlayers), eventueel met reden
//  - notPresent     : wél geselecteerd, maar tijdens de wedstrijd als niet aanwezig gemarkeerd
//  - notSelected    : NG — rosterspelers die niet in de wedstrijd zaten (leeg als de ploeg weg is)
// Bij een TORNOOIWEDSTRIJD gelden twee uitzonderingen, want beschikbaarheid en tornooiselectie geef
// je één keer voor de hele dag in en zijn dus identiek voor elke wedstrijd (ze staan op de
// tornooipagina en in het tornooiverslag):
//  - notAvailable blijft leeg — NB hoort bij het tornooi, niet bij de wedstrijd (v0.7.5)
//  - notSelected  = enkel wie meeging naar het tornooi maar deze wedstrijd niet speelde, i.p.v. de
//    hele ploegkern (anders stonden de NB'ers en de niet-opgeroepen spelers in elk wedstrijdverslag)
function matchSelectionGroups(m) {
  const byLast = (a, b) => _lastName(a.name || '').localeCompare(_lastName(b.name || ''), 'nl');
  // Een rugnummer wordt getoond als de speler er een heeft — de wedstrijd draagt haar eigen kopie
  // mee, en die blijft de waarheid voor dát verslag. Wil je ze weg, dan wis je ze in de wedstrijd
  // zelf ("Rugnummers" op het verslag); de ploeginstelling regelt enkel het rooster en wat er in
  // een nieuwe wedstrijd voorgevuld wordt.
  const num = p => p.number || '';
  // `added` en `reason` dragen de twee dingen mee die tijdens de wedstrijd aan de selectie kunnen
  // veranderen: wie pas na de aftrap bijgekomen is, en waarom iemand niet (meer) meespeelde.
  // `left`/`leftReason`: wie de wedstrijd verliet (v0.52.0) — zie vertrokkenIds in core.js.
  const wegEvents = new Map();
  (m.events || []).forEach(e => {
    if (e.type === 'injury' && e.injuryType === 'vertrokken' && e.playerId && !wegEvents.has(e.playerId)) wegEvents.set(e.playerId, e);
  });
  const pick = p => ({ name: p.name || '', number: num(p), rosterId: p.rosterId || null, guest: !!p.guest,
    added: !!p.addedDuringMatch, reason: p.absentReason || '',
    left: wegEvents.has(p.id), leftReason: (wegEvents.get(p.id) || {}).reason || '' });
  const selected = m.players.filter(p => !p.absent).map(pick).sort(byLast);
  const notPresent = m.players.filter(p => p.absent).map(pick).sort(byLast);
  // Ploeg bij voorkeur via het stabiele m.teamId (sinds v0.5.34), met dezelfde naam-fallback als
  // editMatchWizard: wedstrijden van vóór die versie hebben geen teamId, en zonder ploeg bleef de
  // groep "Niet geselecteerd" daar onterecht leeg.
  const team = typeof teamById === 'function'
    ? (teamById(m.teamId) || (typeof getTeamsV2 === 'function' ? (getTeamsV2().find(t => t.name === m.teamName) || null) : null))
    : null;
  const trn = (m.tournamentId && typeof tournamentById === 'function') ? tournamentById(m.tournamentId) : null;
  if (trn) {
    const known = new Set();
    [...selected, ...notPresent].forEach(p => { if (p.rosterId) known.add(p.rosterId); known.add(p.name); });
    // Wie pas ná deze wedstrijd aan de dagselectie toegevoegd is (addedAt), hoort hier niet: hij
    // stond dan onder "Niet voor deze wedstrijd geselecteerd" terwijl hij er nog niet eens bij was.
    // Squad-entries van vóór dit veld hebben geen addedAt en blijven dus gewoon meegerekend.
    const naDezeMatch = s => s.addedAt && m.createdAt && s.addedAt > m.createdAt;
    const notSelected = tournamentSquadMee(trn)
      .filter(s => !known.has(s.srcId) && !known.has(s.name) && !naDezeMatch(s) && trnSpelerInPloeg(s, m.subteam))
      .map(s => ({ name: s.name || '', number: num(s), rosterId: s.srcId || null, guest: !!s.guest, fromName: s.fromName || '' })).sort(byLast);
    return { selected, notAvailable: [], notPresent, notSelected };
  }
  const notAvailable = [];
  for (const a of (m.absentPlayers || [])) {
    const rec = typeof a === 'string' ? { name: a, rosterId: null, reason: '' } : { name: a.name || '', rosterId: a.rosterId || null, reason: a.reason || '' };
    if (!rec.name) continue;
    // Ook tegen `selected` ontdubbelen: staat iemand per ongeluk zowel in de wedstrijdselectie als
    // in de afwezigenlijst (kan door een oude of half bewerkte wedstrijd), dan zou hij in twee
    // elkaar tegensprekende groepen verschijnen. Wie effectief in de selectie zat, wint.
    const dup = [...selected, ...notPresent, ...notAvailable].some(x => (rec.rosterId && x.rosterId === rec.rosterId) || x.name === rec.name);
    if (dup) continue;
    // NB'ers uit de selectiestap dragen geen rugnummer mee — dat staat enkel in de kern van de
    // ploeg, dus daar opzoeken zodat de lijst er niet half genummerd uitziet.
    const r = ((team && team.players) || []).find(p => (rec.rosterId && p.id === rec.rosterId) || p.name === rec.name);
    notAvailable.push({ name: rec.name, number: (r && r.number) || '', rosterId: rec.rosterId, reason: rec.reason });
  }
  notAvailable.sort(byLast);
  const known = new Set();
  [...selected, ...notPresent, ...notAvailable].forEach(p => { if (p.rosterId) known.add(p.rosterId); known.add(p.name); });
  const notSelected = ((team && team.players) || [])
    .filter(p => !known.has(p.id) && !known.has(p.name))
    .map(p => ({ name: p.name || '', number: num(p), rosterId: p.id })).sort(byLast);
  return { selected, notAvailable, notPresent, notSelected };
}
// Naam met rugnummer ervoor, voor de selectielijsten ("7 Wout Coppens"); bij een NB'er komt de
// eventuele reden erachter tussen haakjes ("13 Lars Marysse (speelt elders)").
// Eén opmaakpunt voor alle spelerslijsten (tornooipagina, verslag, deelbericht en beide PDF's).
// Een gastspeler krijgt zijn herkomst mee, zodat hij nergens als eigen ploegspeler leest.
function nameWithNum(p) {
  const bits = [];
  if (p.guest) bits.push('gast' + (p.fromName ? ' · ' + p.fromName : ''));
  // Bijgekomen na de aftrap (laatkomer, of iemand die kwam bijspringen vanaf een tweede veld):
  // vermelden, anders leest zijn lagere speeltijd als een keuze van de trainer.
  if (p.added) bits.push('bijgekomen');
  // Spiegelbeeld van 'bijgekomen', om dezelfde reden: anders leest zijn lagere speeltijd als een
  // keuze van de trainer terwijl hij de wedstrijd verliet.
  if (p.left) bits.push('vertrokken' + (p.leftReason ? ': ' + p.leftReason : ''));
  if (p.reason) bits.push(absentReasonLabel(p.reason).toLowerCase());
  return (p.number ? p.number + ' ' : '') + p.name + (bits.length ? ` (${bits.join(', ')})` : '');
}
// De selectiegroepen als [label, namen]-blokken, in vaste volgorde. Eén bron voor het verslag op
// het scherm en de PDF-sectie.
function selectionBlocks(m, voorPdf) {
  const g = matchSelectionGroups(m);
  // Derde element = "hoofdlijst": bepaalt in de PDF de tekstkleur (zwart voor de selectie, grijs voor
  // de nevengroepen). Vroeger hing die kleur af van "heeft dit blok een label", maar sinds de
  // selectie zelf ook "Geselecteerd:" als label heeft, zou dat de namen grijs maken.
  const blocks = [];
  // Bij een TORNOOIWEDSTRIJD is de selectie voor elke wedstrijd van die dag dezelfde (je duidt ze één
  // keer aan voor het hele tornooi), net als "niet beschikbaar" en "niet geselecteerd" — die staan op
  // de tornooipagina en in het tornooiverslag. Hier blijft dus enkel wat per wedstrijd kán afwijken:
  // wie niet aanwezig was (bv. na twee wedstrijden naar huis) en, als de trainer toch iemand uitvinkte,
  // wie niet voor deze wedstrijd geselecteerd was. Is er geen afwijking, dan valt de kaart weg.
  // Wie meegespeeld heeft mag een kijker altijd zien; wie niet gekozen werd of niet beschikbaar was
  // (met reden) volgt de statsPublic-keuze 'selected' — zelfde regel als het tornooiverslag en de
  // statistiekenpagina. Geldt hier in één keer voor het scherm (selectionCardHtml) én de PDF.
  const nevengroepen = statSectionVisible('selected');
  if (m.tournamentId) {
    // MAAR VOOR EEN GEPLANDE TORNOOIWEDSTRIJD WEL (Tim, 15-12-2026): zolang ze niet gespeeld is, wil je op het
    // scherm van die wedstrijd zien wie er meegaat — ook als de opstelling nog niet gemaakt is.
    if (m.status === 'planned' && g.selected.length) blocks.push(['Geselecteerd:', g.selected, true]);
    // Zonder label: de sectiekop is hier al "Niet aanwezig (n)".
    if (nevengroepen && g.notPresent.length) blocks.push(['', g.notPresent, true]);
    // "Niet voor deze wedstrijd geselecteerd" staat niet meer in het verslag (Tim, 16-12-2026), net als bij een gewone wedstrijd.
    return { groups: g, blocks };
  }
  if (g.selected.length) blocks.push(['Geselecteerd:', g.selected, true]);
  if (nevengroepen && g.notAvailable.length) blocks.push(['Niet beschikbaar:', g.notAvailable]);
  if (nevengroepen && g.notPresent.length) blocks.push(['Geselecteerd maar niet aanwezig:', g.notPresent]);
  // "Niet geselecteerd" staat niet meer in het verslag, noch op het scherm, noch in de PDF (Tim, 03-12-2026): wie die dag thuisbleef hoort niet bij de wedstrijd.
  return { groups: g, blocks };
}
// Selectiekaart voor het verslag op het scherm — zelfde inhoud als de PDF-sectie 'Selectie'.
function selectionCardHtml(m) {
  const { groups, blocks } = selectionBlocks(m);
  if (!blocks.length) return '';
  // Bij een tornooiwedstrijd staat hier enkel nog de afwijking op de tornooiselectie, dus is een kop
  // "Selectie (8)" misleidend.
  // Kop op de ZICHTBARE blokken baseren: bij een tornooiwedstrijd blijven voor een kijker enkel de
  // nevengroepen over, en die kunnen verborgen zijn — dan is "Niet aanwezig (1)" boven een lege
  // kaart misleidend (de kaart valt dan trouwens al weg via de blocks.length-check hierboven).
  const toontNotPresent = blocks.some(b => b[1] === groups.notPresent);
  const title = (m.tournamentId && toontNotPresent) ? `Niet aanwezig (${groups.notPresent.length})` : `Selectie (${groups.selected.length})`;
  // POTLOODJE VOOR DE BEHEERDER (Tim, 15-12-2026): bij een geplande wedstrijd (ook een tornooiwedstrijd) de selectie meteen aanpassen, zonder via het menu Bewerken.
  const pen = (m.status === "planned" && canManage() && typeof startSelectieWizard === "function")
    ? `<button class="evt-edit plan-pen" style="float:right;margin:0 0 4px 8px" onclick="startSelectieWizard()" title="Selectie aanpassen" aria-label="Selectie aanpassen">${icI(IC.edit)}</button>` : "";
  return vsec("selectie", title, `<div class="card">${pen}
      ${blocks.map(([lbl, list]) => `<p style="font-size:14px;line-height:1.6;margin-bottom:6px">${lbl ? `<span style="color:var(--txt2)">${esc(lbl)}</span> ` : ''}${esc(list.map(nameWithNum).join(', '))}</p>`).join('')}
    </div>`);
}
// Thuis- en uitploeg bij naam: elke tussenstand wordt als "thuis – uit" weergegeven, dus bij een
// uitwedstrijd staat de eigen ploeg tweede. Zonder deze namen erbij is dat niet af te leiden.
function homeName(m) { return isAway(m) ? m.opponent : tName(m); }
function awayName(m) { return isAway(m) ? tName(m) : m.opponent; }

// ===================== GEDEELDE PDF-OPMAAK =====================
// Paginamaten, cursor (L.y), sectiekoppen, pagina-einden en tabellen die als één blok bij elkaar
// blijven. Gedeeld door de wedstrijd-PDF (exportPDF) en de tornooi-PDF (exportTournamentPDF), zodat
// beide er identiek uitzien en een wijziging aan de opmaak op één plek gebeurt.
function createPdfLayout(doc) {
  const Ctor = window.jspdf.jsPDF;
  const L = { PW: 595.28, PH: 841.89, MG: 40, CW: 595.28 - 80, y: 40 };
  L.ensure = need => { if (L.y + need > L.PH - L.MG) { doc.addPage(); L.y = L.MG; } };
  // `need` = hoogte van wat direct ná de kop komt: zo blijft een sectiekop nooit alleen
  // onderaan een pagina staan met zijn inhoud op de volgende.
  L.heading = (text, need = 0) => {
    L.ensure(30 + need);
    doc.setFont(undefined, 'bold'); doc.setFontSize(12); doc.setTextColor(107, 114, 128);
    doc.text(String(text).toUpperCase(), L.MG, L.y);
    L.y += 5; doc.setDrawColor(229, 231, 235); doc.setLineWidth(0.75); doc.line(L.MG, L.y, L.MG + L.CW, L.y);
    L.y += 16; doc.setTextColor(23, 23, 23);
  };
  // Meet de hoogte van een autoTable door hem in een wegwerp-document te tekenen (autoTable
  // heeft geen "meet-alleen"-modus). Geeft null als de tabel niet op één pagina past —?" dan is
  // samenhouden onmogelijk en mag hij gewoon splitsen.
  L.measureTable = opts => {
    try {
      const tmp = new Ctor({ unit: 'pt', format: 'a4' });
      tmp.autoTable({ ...opts, startY: L.MG });
      const pages = tmp.getNumberOfPages ? tmp.getNumberOfPages() : tmp.internal.getNumberOfPages();
      if (pages > 1) return null;
      return tmp.lastAutoTable.finalY - L.MG;
    } catch (e) { return null; }
  };
  // Tekent een tabel (met optionele sectiekop) als één samenhangend blok: past kop + tabel niet
  // meer op deze pagina, dan schuift het geheel naar een nieuwe pagina i.p.v. afgekapt te worden.
  // rowPageBreak:'avoid' voorkomt bovendien dat een meerregelige rij middendoor geknipt wordt.
  // `note` = grijze toelichtingsregel tussen kop en tabel (bv. welke ploeg als eerste staat).
  L.tableBlock = (title, opts, gapAfter = 24, note = '') => {
    const full = { margin: { left: L.MG, right: L.MG, top: L.MG, bottom: L.MG }, rowPageBreak: 'avoid', ...opts };
    const h = L.measureTable(full);
    // Een lange toelichting moet afbreken i.p.v. voorbij de rechtermarge te lopen —?" dus vooraf
    // opsplitsen en de hoogte meerekenen.
    let noteLines = [];
    if (note) { doc.setFont(undefined, 'normal'); doc.setFontSize(9.5); noteLines = doc.splitTextToSize(note, L.CW); }
    const headH = (title ? 30 : 0) + noteLines.length * 12 + (note ? 4 : 0);
    if (h != null && L.y + headH + h > L.PH - L.MG) { doc.addPage(); L.y = L.MG; }
    if (title) L.heading(title);
    if (noteLines.length) {
      doc.setFont(undefined, 'normal'); doc.setFontSize(9.5); doc.setTextColor(107, 114, 128);
      for (const ln of noteLines) { doc.text(ln, L.MG, L.y); L.y += 12; }
      L.y += 4; doc.setTextColor(23, 23, 23);
    }
    doc.autoTable({ ...full, startY: L.y });
    L.y = doc.lastAutoTable.finalY + gapAfter;
  };
  // Sectiekop met vrije tekst eronder (wikkelt en respecteert pagina-einden).
  L.textBlock = (title, txt, size = 11) => {
    if (!txt) return;
    doc.setFont(undefined, 'normal'); doc.setFontSize(size);
    const lines = doc.splitTextToSize(txt, L.CW);
    L.heading(title, Math.min(lines.length, 4) * 15);
    doc.setFont(undefined, 'normal'); doc.setFontSize(size); doc.setTextColor(23, 23, 23);
    for (const ln of lines) { L.ensure(15); doc.text(ln, L.MG, L.y); L.y += 15; }
    L.y += 12;
  };
  // Voettekst + paginanummer op ELKE pagina: één losse doc.text() na het opbouwen belandt enkel op
  // de pagina die dan actief is (de laatste).
  // Drie delen: links het app-merkje (op dezelfde marge als het clublogo bovenaan), in het midden
  // de clubnaam, rechts de paginanummering. Het app-logo stond vroeger linksboven; die plek is nu
  // voor de club, want het verslag is een clubdocument.
  // `merk` is optioneel en komt van rasterizeToPngFit: { uri, w, h } in punten — enkel het
  // PICTOGRAM. De naam zetten we ernaast als echte PDF-tekst, niet als afbeelding: een gerasterde
  // letter blijft zacht naast de vectortekst van de clubnaam en het paginanummer, ook op 576 dpi.
  // Vet, hoofdletters en ruim gespatieerd, zodat het samen als één merkje leest.
  L.footer = (merk) => {
    const total = doc.getNumberOfPages ? doc.getNumberOfPages() : doc.internal.getNumberOfPages();
    const basis = L.PH - 20;               // tekstlijn van de voettekst
    for (let pg = 1; pg <= total; pg++) {
      doc.setPage(pg);
      let x = L.MG;
      if (merk) {
        // Verticaal rond de tekstlijn centreren, zodat pictogram en tekst op één hoogte lezen.
        try { doc.addImage(merk.uri, 'PNG', x, basis - merk.h + 2.5, merk.w, merk.h, 'appmerk', PDF_BEELD_COMPRESSIE); } catch (e) {}
        x += merk.w + 5;
      }
      doc.setFont(undefined, 'bold'); doc.setFontSize(8); doc.setTextColor(120, 128, 138);
      if (doc.setCharSpace) doc.setCharSpace(0.7);
      doc.text('MATCHDELEGATE', x, basis);
      if (doc.setCharSpace) doc.setCharSpace(0);
      doc.setFont(undefined, 'normal'); doc.setFontSize(9); doc.setTextColor(156, 163, 175);
      const club = activeClubName || getClubName();
      if (club) doc.text(club, L.PW / 2, basis, { align: 'center' });
      doc.text(`${pg} / ${total}`, L.MG + L.CW, basis, { align: 'right' });
    }
  };
  return L;
}
// Alle secties óver de wedstrijd zelf in een bestaand document tekenen: selectie, opstelling per
// deel, tussenstand, statistieken, keeper(s), spelers, foto's, notities en de tijdlijn. Gebruikt door
// de wedstrijd-PDF én door de tornooi-PDF, die na het dagoverzicht elke wedstrijd toevoegt. De kop
// (logo's, titel, score) en het tornooiblok staan bij de aanroeper: die verschillen per document.
async function pdfMatchBody(doc, L, m) {
  const { PW, PH, MG, CW } = L;
  const ensure = L.ensure, heading = L.heading, tableBlock = L.tableBlock;
  const mins = calcMinutes(m);
  const qData = calcMinutesPerQuarter(m);
  // Zelfde teller als in het verslag: de tweede gele die rood werd, telt niet mee als gele kaart.
  const _opPdf = tweedeGeelIds(m);
  const stat = (type) => m.events.filter(e => e.type === type && !_opPdf.has(e.id)).length;

  // ---- Selectie (kern + bank, dan de afwezigen en wie niet geselecteerd was) ----
  // Bij een tornooiwedstrijd bevat dit enkel de afwijking op de tornooiselectie (zie selectionBlocks),
  // dus krijgt de sectie daar een passende kop; zonder afwijking valt ze helemaal weg.
  const selGroups = selectionBlocks(m, true);
  const selBlocks = selGroups.blocks;
  if (selBlocks.length) {
    doc.setFont(undefined, 'normal'); doc.setFontSize(11.5);
    const wrapped = selBlocks.map(([lbl, list]) => doc.splitTextToSize((lbl ? lbl + ' ' : '') + list.map(nameWithNum).join(', '), CW));
    const selTitle = (m.tournamentId && selBlocks.some(b => b[1] === selGroups.groups.notPresent)) ? 'Niet aanwezig' : 'Selectie';
    heading(selTitle, wrapped.reduce((n, w) => n + w.length * 15, 0) + (selBlocks.length - 1) * 4);
    for (let i = 0; i < wrapped.length; i++) {
      doc.setFont(undefined, 'normal'); doc.setFontSize(11.5);
      doc.setTextColor(...(selBlocks[i][2] ? [23, 23, 23] : [107, 114, 128]));
      for (const line of wrapped[i]) { ensure(15); doc.text(line, MG, L.y); L.y += 15; }
      L.y += 4;
    }
    doc.setTextColor(23, 23, 23);
    L.y += 8;
  }

  // De tabel "Opstelling per <deel>" staat niet meer in de PDF: de velddiagrammen tonen sinds
  // v0.6.3 zelf de bank per deel en de kaarten/blessures, dus ze overlapte volledig. In het
  // verslag op het scherm blijft ze wel staan (daar is geen pagina-beperking).

  // ---- Opstelling (diagram = afbeelding, rest van het PDF blijft tekst) ----
  // `heeftOpstelling` erbij (v1.30.0): zonder één ingevulde plek tekende de PDF hetzelfde rijtje
  // shirts over elkaar als het scherm. Zelfde reden, zelfde grens — zie de uitleg in renderDetail.
  // Zelfde bron als het scherm (v2.12.1): gelopen delen, of anders het plan wanneer je bij het
  // afsluiten koos dat de speelminuten uit het plan mogen komen. Zie verslagDelen in wizard-prep.js.
  // NUL DELEN = GEEN DIAGRAM (v2.21.0, zelfde grens als het scherm): niets bijgehouden en het plan
  // telt niet mee. De PDF zwijgt hier dan helemaal; de selectie staat er al volledig in.
  const vd = verslagDelen(m);
  if (m.players.some(p => p.starting) && heeftOpstelling(m) && vd.aantal) {
    const numQ = vd.aantal;
    // pitchPlayersAtPeriodStart i.p.v. de rauwe m.players: startopstelling + wissels, zonder
    // positiewisselingen (zie de toelichting bij die functie). Ook het één-blok-geval loopt via de
    // reconstructie, anders staan de basisspelers er op hun finale positie — met overlappende
    // bollen bij een wedstrijd met wissels én positiewissels.
    // captainAtStartOfQuarter i.p.v. m.captainId (audit 25-08-2026): m.captainId is de kapitein van
    // NU, en die wordt bij elke kapiteinswissel overschreven. Bij een wedstrijd van één blok — de
    // gewone vorm van een tornooiwedstrijd — zette de PDF dus de LAATSTE kapitein op de
    // startopstelling, terwijl het scherm de eerste toont. Nu volgen beide dezelfde bron.
    const items = numQ <= 1
      ? [{ q: null, ps: pitchPlayersAtPeriodStart(m, m.quarters.length ? 1 : undefined), capId: m.quarters.length ? captainAtStartOfQuarter(m, 1) : m.captainId }]
      : Array.from({ length: numQ }, (_, i) => { const q = i + 1; return { q, ps: verslagVeldVanDeel(m, q, vd.uitPlan), capId: captainAtStartOfQuarter(m, q) }; });
    // De diagrammen lopen gewoon mee in de tekst en mogen over twee pagina's vloeien (bv. twee
    // velden op pagina 1 en twee op pagina 2). De breedte volgt uit de PAGINABREEDTE, niet uit de
    // resterende hoogte: een eigen pagina liet pagina 1 halfleeg en maakte de velden kleiner dan
    // nodig. Ze tonen sinds v0.6.3 ook de bank per deel en de kaarten, waardoor de aparte tabel
    // "Opstelling per <deel>" overbodig werd.
    const labelH = items[0].q != null ? 14 : 0;
    // Onder elk veld: eerst de wissels van dat deel, dan de bank. De wissels stonden vroeger als
    // plaatjes bij de bollen; ze staan nu apart omdat het diagram geen positiewisselingen volgt
    // (zie periodSubList). Pijltjes zijn hier tekst: de PDF-fonts (WinAnsi) hebben geen pijlglief.
    const onderLines = items.map(it => {
      // Bij één blok is it.q null (er is geen "Deel 1"-label nodig), maar de wissels en de bank
      // horen er wél bij: op het scherm staan ze onder hetzelfde diagram, en in de PDF vielen ze
      // daardoor stil weg — net bij tornooiwedstrijden, die vrijwel altijd uit één blok bestaan.
      const q = it.q != null ? it.q : (m.quarters && m.quarters.length ? 1 : null);
      const names = q != null ? (vd.uitPlan ? planBankNamen(m, it.ps, q) : periodBenchNames(m, q)) : [];
      return {
        wissels: q != null ? (vd.uitPlan ? planSubRijen(m, q) : periodSubList(m, q)) : [],
        // "naar" i.p.v. een pijl: de PDF-fonts (WinAnsi) kennen → niet, en "->" leest als een typefout.
        // De planzinnen schrijven zelf al "naar", dus die hebben hier niets extra nodig.
        posw: q != null ? (vd.uitPlan ? planPosRijen(m, q) : periodPosSwapList(m, q, 'naar')) : [],
        // De kaarten van dit deel, zelfde kader als op het scherm (Tim, 01-10-2026). Een plan kent
        // geen kaarten: je plant er geen.
        kaarten: (q != null && !vd.uitPlan) ? periodCardList(m, q) : [],
        bank: names.length ? ('Bank: ' + names.join(', ')) : '',
      };
    });
    const heeftBank = onderLines.some(o => o.bank);
    const gap = 12;
    const perRow = items.length === 1 ? 1 : (items.length <= 4 ? 2 : 3);
    // Bankregel in dezelfde lettergrootte als de namen op het veld (zie nameSize in drawPitchPdf:
    // 10 eenheden van de 326 brede viewBox), zodat de bank niet als bijzaak leest.
    const benchSize0 = Math.max(7, ((CW - (perRow - 1) * gap) / perRow) / 326 * 12);
    // Hoogte onder het veld = de wisselregels (hoogste blok bepaalt de rijhoogte) + de bank, die
    // over twee regels mag lopen.
    // Hoeveel TEKSTregels neemt het kader in? Een dubbele wissel staat op één regel, maar een lange
    // namenlijst breekt af. Font en kolombreedte schalen allebei mee met de veldbreedte, dus dit
    // aantal is hetzelfde als bij het effectief tekenen verderop; +1 regel speling voor de
    // ondergrens op de lettergrootte bij heel smalle velden.
    const schatBreedte = (CW - (perRow - 1) * gap) / perRow;
    // Een positiewisselregel loopt over de volle breedte naast de minuut — één splitTextToSize op
    // wat er na de minuut overblijft.
    const schatPoswRegels = (posw, size, breedte) => {
      if (!posw || !posw.length) return 0;
      doc.setFont(undefined, 'normal'); doc.setFontSize(size);
      const pad = size * 0.5, sp = size * 0.35;
      const minW = Math.max(...posw.map(w => doc.getTextWidth(w.min))) + sp * 2;
      const kol = Math.max(size * 6, breedte - pad * 2.8 - minW - size);
      return posw.reduce((n, w) => n + doc.splitTextToSize(w.tekst, kol).length, 0);
    };
    const schatRegels = (wissels, size, breedte) => {
      if (!wissels.length) return 0;
      doc.setFont(undefined, 'normal'); doc.setFontSize(size);
      const pad = size * 0.5, pijlW = size * 0.95, sp = size * 0.35;
      const minW = Math.max(...wissels.map(w => doc.getTextWidth(w.min))) + sp * 2;
      const kol = Math.max(size * 3, (breedte - pad * 2.8 - minW) / 2 - pijlW - sp);
      return wissels.reduce((n, w) => n + Math.max(
        doc.splitTextToSize(w.out.join(', '), kol).length,
        doc.splitTextToSize(w.in.join(', '), kol).length), 0);
    };
    // Een kaartregel is altijd één regel: één naam naast de minuut, nooit een lijst.
    const maxWissels = Math.max(0, ...onderLines.map(o =>
      schatRegels(o.wissels, benchSize0, schatBreedte) + schatPoswRegels(o.posw, benchSize0, schatBreedte)
      + (o.kaarten || []).length
      + ((o.wissels.length || o.posw.length || (o.kaarten || []).length) ? 1 : 0)));
    // Kader: binnenmarge + kopregel + één regel per wissel; daaronder eventueel de bank (2 regels).
    const kaderH0 = maxWissels ? (benchSize0 * 1.0 + benchSize0 * 1.35 + maxWissels * benchSize0 * 1.45) : 0;
    const benchH = kaderH0 + (heeftBank ? benchSize0 * 2.6 : 0) + (maxWissels || heeftBank ? 6 : 0);
    const availH = (PH - MG * 2) - labelH - benchH - 14;
    // Eén enkel diagram (wedstrijd van één deel) mag de pagina niet opeisen. Zonder tweede kolom
    // volgde de hoogte uit de vólle paginahoogte: het veld vulde dan een hele pagina, de kop
    // "Opstelling" bleef alleen achter op de pagina ervóór en alles erna schoof door.
    // Nu vult het de ruimte die op DEZE pagina nog over is (met een bovengrens van iets meer dan de
    // halve pagina), zodat de info erboven en het veld samen op één pagina staan en de tabellen
    // erna gewoon doorlopen. Blijft er te weinig over voor een leesbaar veld, dan begint het op een
    // nieuwe pagina met die bovengrens als maat.
    // DIT GOLD ENKEL VOOR ÉÉN DIAGRAM, EN DAT WAS DE FOUT (Tim, 26-09-2026: "heel vaak is enkel de
    // selectie op de eerste pagina zichtbaar en de velddiagrammen niet").
    // Bij meerdere delen werd de maat altijd uit de VOLLE paginahoogte afgeleid, wat ook maar de
    // ruimte was die er op dit moment nog over was. Een rij van twee velden werd zo 549 punten hoog,
    // terwijl er onder de selectie nog 542 over waren — 28 punten tekort, dus het hele blok sprong
    // naar de volgende pagina en pagina 1 bleef met de selectie alleen achter. Gemeten op Tims eigen
    // wedstrijden: U11IP en U17G van 19-09 hadden allebei een pagina 1 van nog geen 2 KB.
    // Nu volgt de maat voor élk aantal diagrammen de ruimte die er op DEZE pagina nog is, met een
    // ondergrens zodat een veld nooit onleesbaar klein wordt. Past die ondergrens niet meer, dan
    // begint het blok alsnog op een nieuwe pagina — met de gewone maat.
    // Eén maat voor alle rijen: ze wordt hier één keer bepaald, dus een tweede rij op een volgende
    // pagina krijgt dezelfde velden als de eerste. Twee formaten door elkaar leest als een fout.
    const cap = items.length === 1 ? Math.min(availH, (PH - MG * 2) * 0.55) : availH;
    const rest = (PH - MG) - L.y - 30 - labelH - benchH - 14;   // 30 = hoogte van de sectiekop
    // Bij één diagram ligt de ondergrens hoger: dat veld staat alleen op zijn rij en mag niet als
    // postzegel op een halflege pagina eindigen.
    const ondergrens = items.length === 1 ? 300 : 260;
    const maxImgH = rest >= ondergrens ? Math.min(cap, rest) : cap;
    const imgW = Math.min((CW - (perRow - 1) * gap) / perRow, maxImgH / PITCH_PDF_RATIO);
    const imgH = imgW * PITCH_PDF_RATIO;
    const benchSize = Math.max(7, imgW / 326 * 12), benchLineH = benchSize * 1.25;
    const rowH = imgH + labelH + benchH + 14;
    // "Startopstelling per kwart/helft/deel": de diagrammen tonen de stand bij de START van elke
    // periode (formatie staat al in de inforegel bovenaan, dus niet dubbel vermelden).
    // Kop en eerste rij samenhouden, anders blijft de kop alleen onderaan een pagina staan.
    ensure(21 + rowH);
    // Dat dit het PLAN is en niet wat er gebeurde, moet in de kop staan: de velden eronder zien er
    // verder precies hetzelfde uit als bij een live gevolgde wedstrijd.
    heading((items.length > 1 ? `Opstelling per ${pSingLow(m)}` : 'Opstelling') + (vd.uitPlan ? ' — volgens het plan' : ''));
    for (let i = 0; i < items.length; i += perRow) {
      const rowItems = items.slice(i, i + perRow);
      ensure(rowH);   // rij past niet meer op deze pagina → in haar geheel naar de volgende
      // Per rij centreren: een laatste rij met minder diagrammen (bv. 2+1 bij drie delen) staat
      // dan netjes in het midden i.p.v. links tegen de marge.
      const rowWidth = rowItems.length * imgW + (rowItems.length - 1) * gap;
      let x = MG + (CW - rowWidth) / 2;
      for (const it of rowItems) {
        if (it.q != null) {
          doc.setFont(undefined, 'bold'); doc.setFontSize(10); doc.setTextColor(107, 114, 128);
          doc.text(`${pSing(m)} ${it.q}`.toUpperCase(), x + imgW / 2, L.y, { align: 'center' });
        }
        drawPitchPdf(doc, m, it.ps, x, L.y + labelH, imgW, it.capId, it.q != null ? it.q : (m.quarters.length ? 1 : undefined));
        // Onder het veld hetzelfde kader als op het scherm (.pitch-subs): dun kadertje, kopje
        // WISSELS, en per regel de minuut, een rood pijltje omlaag met wie eraf ging en een groen
        // pijltje omhoog met wie erin kwam. Enkel de pijltjes gekleurd; namen in gewone tekstkleur.
        const onder = onderLines[items.indexOf(it)];
        let oy = L.y + labelH + imgH + 6;
        if (onder.wissels.length || onder.posw.length || (onder.kaarten || []).length) {
          const pad = benchSize * 0.5, kopH = benchSize * 1.35, rijH = benchSize * 1.45;
          const pijlW = benchSize * 0.95, sp = benchSize * 0.35;
          doc.setFont(undefined, 'normal'); doc.setFontSize(benchSize);
          // De minuutkolom is zo breed als de breedste minuut van ÁLLE soorten regels.
          const alleMin = [...onder.wissels, ...onder.posw, ...(onder.kaarten || [])].map(w => w.min);
          const minW = Math.max(...alleMin.map(x => doc.getTextWidth(x))) + sp * 2;
          // Twee even brede kolommen; te lange namenlijsten breken af i.p.v. het kader uit te
          // duwen. Zelfde gedrag als de twee flex-kolommen op het scherm.
          const kol = Math.max(benchSize * 3, (imgW - pad * 2.8 - minW) / 2 - pijlW - sp);
          const rijen = onder.wissels.map(w => ({
            soort: 'sub', min: w.min, ms: w.ms || 0,
            uit: doc.splitTextToSize(w.out.join(', '), kol),
            in: doc.splitTextToSize(w.in.join(', '), kol),
          })).map(r => ({ ...r, n: Math.max(r.uit.length, r.in.length) }));
          const poswRijen = (onder.posw || []).map(w => ({ soort: 'pos', min: w.min, ms: w.ms || 0, regels: doc.splitTextToSize(w.tekst, Math.max(benchSize * 6, imgW - pad * 2.8 - minW - benchSize)) }))
            .map(r => ({ ...r, n: r.regels.length }));
          // `· 2e geel` achter de naam bij rood na twee keer geel: in de PDF is er geen plaats voor een
          // tweede kaartje naast het eerste, en dit zegt hetzelfde in drie tekens.
          // Het kaartje zegt het al (kaartPdf tekent geel-rood als één), maar de woorden staan er ook
          // bij: een PDF belandt bij mensen die de app niet kennen en dat icoontje nooit gezien hebben.
          const kaartRijen = (onder.kaarten || []).map(k => ({ soort: 'kaart', min: k.min, ms: k.ms || 0, rood: k.rood, tweede: k.tweede, naam: k.naam + (k.tweede ? ' · 2e geel' : ''), n: 1 }));
          // Alle soorten door elkaar op tijd, net als op het scherm: een positiewissel op 8' hoort
          // boven een wissel op 12', en een kaart op 10' daartussen.
          const alleRijen = [...rijen, ...poswRijen, ...kaartRijen].sort((a, b) => (a.ms || 0) - (b.ms || 0));
          const kaderH = pad + kopH + alleRijen.reduce((h, r) => h + r.n * rijH, 0);
          doc.setDrawColor(229, 231, 235); doc.setLineWidth(0.6);
          doc.roundedRect(x, oy, imgW, kaderH, 3, 3, 'S');
          doc.setFont(undefined, 'bold'); doc.setFontSize(benchSize * 0.85); doc.setTextColor(107, 114, 128);
          // Zelfde kop als op het scherm: één soort krijgt zijn eigen naam, meer soorten samen krijgen
          // één woord dat altijd klopt.
          // "GEPLANDE WISSELS" wanneer dit deel uit het plan komt — zelfde onderscheid als op het
          // scherm (zie renderPitch). Zonder dat woord lezen ze als wissels die echt gebeurd zijn.
          const kopNamen = [onder.wissels.length && (vd.uitPlan ? 'GEPLANDE WISSELS' : 'WISSELS'),
            (onder.kaarten || []).length && 'KAARTEN',
            onder.posw.length && (vd.uitPlan ? 'GEPLANDE POSITIEWISSELS' : 'POSITIEWISSELS')].filter(Boolean);
          doc.text(kopNamen.length === 1 ? kopNamen[0]
            : kopNamen.length === 2 ? kopNamen.join(' EN ') : 'WAT ER GEBEURDE', x + pad * 1.4, oy + pad + benchSize * 0.75);
          doc.setFont(undefined, 'normal'); doc.setFontSize(benchSize);
          let ry = oy + pad + kopH;
          for (const r of alleRijen) {
            if (r.soort === 'pos') {
              // POSITIEWISSELS IN HETZELFDE KADER (Tim, 27-08-2026). Ze stonden hier bewust niet, met
              // als redenering dat ze al in de tijdlijn verderop staan. Maar het zijn ook wissels, en
              // wie het verslag per kwart leest, kijkt naar dit kader — niet naar een tijdlijn twee
              // bladzijden verder. Eén regel per moment met het EINDpunt van elke speler, over de
              // volle breedte want er is geen eraf/erin.
              doc.setTextColor(107, 114, 128); doc.text(r.min, x + pad * 1.4, ry + benchSize * 0.7);
              doc.setTextColor(23, 23, 23);
              r.regels.forEach((ln, li) => doc.text(ln, x + pad * 1.4 + minW, ry + benchSize * 0.7 + li * rijH));
              ry += r.n * rijH;
              continue;
            }
            if (r.soort === 'kaart') {
              // Eén regel over de volle breedte: het kaartje, dan de naam. Geen eraf/erin, dus geen
              // twee kolommen — zelfde vorm als een positiewissel.
              doc.setTextColor(107, 114, 128); doc.text(r.min, x + pad * 1.4, ry + benchSize * 0.7);
              kaartPdf(doc, x + pad * 1.4 + minW + pijlW * 0.4, ry + benchSize * 0.42, benchSize, r.rood, r.tweede);
              doc.setTextColor(23, 23, 23);
              doc.text(r.naam, x + pad * 1.4 + minW + pijlW, ry + benchSize * 0.7);
              ry += rijH;
              continue;
            }
            // Tekst staat op de basislijn (ry + benchSize*0.7); het optische midden van de letters
            // ligt daar ongeveer 0,28 boven — daar hoort het pijltje.
            const midY = ry + benchSize * 0.42;
            const xMin = x + pad * 1.4, xUit = xMin + minW, xIn = xUit + pijlW + sp + kol + sp;
            doc.setTextColor(107, 114, 128); doc.text(r.min, xMin, ry + benchSize * 0.7);
            doc.setTextColor(23, 23, 23);
            pijlPdf(doc, xUit + pijlW * 0.4, midY, benchSize, [220, 38, 38], true);
            pijlPdf(doc, xIn + pijlW * 0.4, midY, benchSize, [47, 158, 87], false);
            r.uit.forEach((ln, li) => doc.text(ln, xUit + pijlW, ry + benchSize * 0.7 + li * rijH));
            r.in.forEach((ln, li) => doc.text(ln, xIn + pijlW, ry + benchSize * 0.7 + li * rijH));
            ry += r.n * rijH;
          }
          oy += kaderH + 4;
        }
        if (onder.bank) {
          doc.setFont(undefined, 'normal'); doc.setFontSize(benchSize); doc.setTextColor(107, 114, 128);
          doc.splitTextToSize(onder.bank, imgW).slice(0, 2).forEach((ln, li) => doc.text(ln, x + imgW / 2, oy + benchSize + li * benchLineH, { align: 'center' }));
        }
        doc.setTextColor(23, 23, 23);
        x += imgW + gap;
      }
      L.y += rowH;
    }
    // Geen legende onder de diagrammen: oranje keeper, positienummer, ©, wisselpijltjes en de
    // kaartjes spreken voor zich (Tims beslissing) — dat scheelt ook een regel op de pagina.
    L.y += 4;
  }

  // ---- Tussenstand per periode ----
  if (m.quarters.length) {
    const goalIcons = await pdfEventIcons(m.events);
    const goalsPerRow = [];
    const rows = m.quarters.map(q => {
      const dur = q.endTime ? Math.round((q.endTime - q.startTime - (q.totalPaused || 0)) / 60000) : (m.quarterDuration || 0);
      const cum = scoreUpToQuarter(m, q.num);
      // Tussenstand met eronder wat er in dit blok zelf gebeurde: "1 – 1" alleen las als de score
      // van dit blok, terwijl het de totale stand is. Altijd, ook bij 0–0 (zelfde regel als op het
      // scherm sinds 22-08): het ontbreken las als een gat.
      const dit = scoreInQuarter(m, q.num);
      const cumText = (isAway(m) ? `${cum.them} – ${cum.us}` : `${cum.us} – ${cum.them}`)
        + `\n(${pDit(m)} ${pSingLow(m)}: ${isAway(m) ? `${dit.them} – ${dit.us}` : `${dit.us} – ${dit.them}`})`;
      // own_goal_them erbij — zelfde reden als op het scherm (audit 25-08-2026).
      // Sorteren en evtLabelPlainBasis om dezelfde twee redenen als op het scherm hierboven: de
      // opslagvolgorde is niet de scorevolgorde, en de tussenstand staat hier al in een eigen kolom.
      // Sorteren VÓÓR goalsPerRow.push, want de iconen die per regel getekend worden lezen die
      // lijst en moeten dus dezelfde volgorde hebben als de tekst.
      const evts = m.events.filter(e => (e.type === 'goal_us' || e.type === 'goal_them' || e.type === 'own_goal' || e.type === 'own_goal_them' || (e.type.startsWith('penalty') && e.scored)) && e.quarterNum === q.num)
        .sort((a, b) => (a.gameTimeMs ?? 0) - (b.gameTimeMs ?? 0));
      goalsPerRow.push(evts);
      const gs = evts.map(e => `${e.gameTimeMs != null ? eventMinSummaryText(e, m) + ' ' : ''}${evtLabelPlainBasis(e, m)}`).join('\n') || '–';
      return [`${pAbbr(m)}${q.num}`, cumText, `${dur} min`, gs];
    });
    tableBlock(`Tussenstand per ${pSingLow(m)}`, { head: [[pSing(m), 'Tussenstand', 'Duur', 'Doelpunten']], body: rows,
      styles: { fontSize: 10, cellPadding: 5, valign: 'top' }, headStyles: { fillColor: [245, 246, 245], textColor: [107, 114, 128], fontStyle: 'bold' },
      // Ruimte links in de doelpuntenkolom voor het icoon per regel.
      columnStyles: { 3: { cellPadding: { top: 5, right: 5, bottom: 5, left: 21 } } },
      didDrawCell: data => {
        if (data.section !== 'body' || data.column.index !== 3) return;
        const evts = goalsPerRow[data.row.index] || [];
        const lines = Array.isArray(data.cell.text) ? data.cell.text : [];
        if (!evts.length || !lines.length) return;
        const fs = (data.cell.styles && data.cell.styles.fontSize) || 10;
        const lineH = fs * 1.15, s = 9;
        // Een doelpunt met assist kan over twee regels wikkelen, dus het icoon van doelpunt i staat
        // niet zomaar op regel i: per doelpunt zelf uitrekenen hoeveel regels het inneemt, met
        // dezelfde breedte en lettergrootte als autoTable gebruikt. Klopt de som niet met het
        // werkelijke aantal regels, dan laten we de iconen liever weg dan ze verkeerd te zetten.
        data.doc.setFont(undefined, 'normal'); data.doc.setFontSize(fs);
        const avail = data.cell.width - 21 - 5;
        const spans = evts.map(e => data.doc.splitTextToSize(`${e.gameTimeMs != null ? eventMinSummaryText(e, m) + ' ' : ''}${evtLabelPlain(e, m)}`, avail).length);
        if (spans.reduce((a, b) => a + b, 0) !== lines.length) return;
        let line = 0;
        for (let i = 0; i < evts.length; i++) {
          const png = pdfEventIcon(goalIcons, evts[i]);
          if (png) {
            // Geen eigen alias: het icoon verschilt per gebeurtenis, en jsPDF leidt er zelf een af
            // uit de afbeelding, zodat hetzelfde icoon toch maar één keer in het bestand komt.
            try { data.doc.addImage(png, 'PNG', data.cell.x + 5, data.cell.y + 5 + line * lineH + (lineH - s) / 2, s, s, undefined, PDF_BEELD_COMPRESSIE); } catch (e) {}
          }
          line += spans[i];
        }
      } },
      24, `Tussenstand: ${homeName(m)} – ${awayName(m)}`);
  }

  // ---- Wedstrijdstatistieken ----
  // Expliciet "voor / tegen" i.p.v. "1 – 0": dat las als een tussenstand, en dan is de volgorde
  // bij een uitwedstrijd (waar de score omgewisseld staat) dubbelzinnig.
  const vt = (a, b) => `${stat(a)} voor / ${stat(b)} tegen`;
  const pdfStats = [
    [stat('corner_us') + stat('corner_them'), `Hoekschoppen: ${vt('corner_us', 'corner_them')}`],
    [stat('freekick_us') + stat('freekick_them'), `Vrije trappen: ${vt('freekick_us', 'freekick_them')}`],
    [stat('penalty_us') + stat('penalty_them'), `Penalty's: ${vt('penalty_us', 'penalty_them')}`],
    // Zelfde lijn als op het scherm (Tim, 01-10-2026): het oogje 'cards' geldt enkel voor de ranglijst
    // in het seizoensoverzicht, niet voor wat er in deze ene wedstrijd gebeurde.
    // Kaarten voor de tegenstander staan er in dezelfde 'voor / tegen'-vorm als de regels hierboven,
    // maar enkel wanneer ze er zijn: bij de meeste wedstrijden is er geen, en dan zou "0 tegen" de
    // regel enkel langer maken.
    // Een kaart voor de TRAINER telt mee aan onze kant (zie de tabel in het verslag): ze hangt aan geen
    // speler, maar ze gebeurde wel.
    [stat('yellow_card') + stat('red_card') + stat('yellow_card_trainer') + stat('red_card_trainer')
      + stat('yellow_card_them') + stat('red_card_them'),
      (stat('yellow_card_them') + stat('red_card_them'))
        ? `Geel: ${stat('yellow_card') + stat('yellow_card_trainer')} voor / ${stat('yellow_card_them')} tegen · Rood: ${stat('red_card') + stat('red_card_trainer')} voor / ${stat('red_card_them')} tegen`
        : `Geel: ${stat('yellow_card') + stat('yellow_card_trainer')} · Rood: ${stat('red_card') + stat('red_card_trainer')}`],
  ].filter(([n]) => n > 0);
  if (pdfStats.length) {
    heading('Wedstrijdstatistieken', 17);
    doc.setFont(undefined, 'normal'); doc.setFontSize(11); doc.setTextColor(23, 23, 23);
    doc.text(pdfStats.map(([, t]) => t).join('   ·   '), MG, L.y, { maxWidth: CW });
    L.y += 26;
  }

  // ---- Keeper(s) ----
  const keeperMs = keeperMinutes(m);
  if (keeperMs && Object.keys(keeperMs).length) {
    heading('Keeper(s)', 17);
    doc.setFont(undefined, 'normal'); doc.setFontSize(11); doc.setTextColor(23, 23, 23);
    const keeperText = Object.entries(keeperMs)
      .sort((a, b) => b[1] - a[1])
      .map(([pid, ms]) => `${pName(m, pid)}: ${Math.round(ms / 60000)} min`)
      .join('   ·   ');
    doc.text(keeperText, MG, L.y, { maxWidth: CW });
    L.y += 26;
  }

  // ---- Spelers ----
  // GEEN KOLOM NULLEN (Tim, 18-10-2026, zelfde vraag als op het scherm). Heeft niemand ook maar één
  // minuut, dan valt de kolom met de speeltijd weg; de rest van deze tabel — doelpunten, assists,
  // kaarten, wie er niet bij was — blijft wél staan, want die zegt nog iets. Op het scherm verdwijnt
  // de hele lijst, hier enkel de kolom: daar gaat het om een lijst die alleen minuten toont, hier om
  // een tabel die veel meer draagt. "Niet aanwezig" stond in diezelfde kolom en verhuist dan naar de
  // naam.
  const geenMin = !Object.values(mins).some(v => v && v.ms > 0);
  const qCols = (qData && !geenMin) ? qData.qNums.map(qNum => `${pAbbr(m)}${qNum}`) : [];
  const minCol = geenMin ? [] : ['Totaal'];
  // De '#'-kolom valt weg als geen enkele speler een rugnummer heeft: rugnummers zijn optioneel
  // (zie teamUsesNumbers), en een kolom met louter lege cellen is enkel ruis.
  const anyNum = m.players.some(p => pNum(p));
  const numCol = anyNum ? ['#'] : [];
  const numCell = p => anyNum ? [pNum(p)] : [];
  const playerHead = [...numCol, 'Naam', ...minCol, ...qCols, 'Goals', 'Assists', 'Geel', 'Rood'];
  const absentRowIdx = new Set();
  const playerRows = sortedByName(m.players).map((p, idx) => {
    if (p.absent) { absentRowIdx.add(idx); return [...numCell(p), (p.name || '') + (geenMin ? ' (niet aanwezig)' : ''), ...(geenMin ? [] : ['Niet aanwezig']), ...qCols.map(() => ''), '', '', '', '']; }
    const min = mins[p.id] ? playedMin(mins[p.id].ms) : 0;
    const g = m.events.filter(e => (e.type === 'goal_us' || (e.type === 'penalty_us' && e.scored)) && e.playerId === p.id).length;
    const a = m.events.filter(e => e.type === 'goal_us' && e.assistId === p.id).length;
    const yc = m.events.filter(e => e.type === 'yellow_card' && e.playerId === p.id && !_opPdf.has(e.id)).length;
    const rc = m.events.filter(e => e.type === 'red_card' && e.playerId === p.id).length;
    const qVals = qCols.length ? qData.qNums.map(qNum => deelMinTxt(qData.result[p.id]?.[qNum] || 0)) : [];
    return [...numCell(p), p.name || '', ...(geenMin ? [] : [`${min}'`]), ...qVals, g || '', a || '', yc || '', rc || ''];
  });
  // Iets minder celvulling zodat de 12 kolommen bij een grotere letter nog naast elkaar passen.
  // Deze tabel bevat de speelminuten per speler (en wie niet aanwezig was), dus ze volgt dezelfde
  // statsPublic-keuze als de sectie Speelminuten op het scherm — een kijker kan deze PDF downloaden.
  if (statSectionVisible('minutes')) tableBlock('Spelers', { head: [playerHead], body: playerRows,
    styles: { fontSize: 9.5, cellPadding: 4 }, headStyles: { fillColor: [245, 246, 245], textColor: [107, 114, 128], fontStyle: 'bold' },
    didParseCell: data => { if (data.section === 'body' && absentRowIdx.has(data.row.index)) data.cell.styles.textColor = [156, 163, 175]; } },
    24,
    // Zelfde meldingen als op het scherm. Eerst dat er geen speelminuten zijn (dat geldt voor de
    // hele tabel), dan de man-minder-noot; de tabel neemt één notitieregel, dus ze staan samen.
    (() => {
      const uitPlan = m.klokVanBlad
        ? 'De speelminuten komen van het officiële wedstrijdblad van de bond: de wissels die daarop staan, met hun minuut. Niemand volgde de klok tijdens deze wedstrijd.'
        : getGameTimeMs(m) === 0
        ? 'Niet live gevolgd — de uitslag is achteraf ingegeven, dus er zijn geen speelminuten. Selectie, doelpunten en assists tellen wel mee.' : '';
      const ms = minutenMetMinderMs(m);
      const minder = ms >= 60000 ? `Ongeveer ${Math.round(ms / 60000)} min met minder spelers op het veld dan er plaatsen zijn.` : '';
      return [uitPlan, minder].filter(Boolean).join(' ');
    })());

  // (De fotosectie is eruit — zie de uitleg bovenaan dit bestand bij het weggehaalde photoSectionHtml.)

  // ---- Notities (enkel beheerder) ----
  // canLive: een PDF zonder notities was het gevolg van canManage offline (audit 25-08-2026).
  // Eén kop, met daaronder een vet tussenkopje per stuk — dezelfde indeling als de notitiekaart op
  // het scherm (zie notitieKaartHtml), zodat wie het verslag en de PDF naast elkaar legt hetzelfde
  // leest. Lege stukken staan er niet in.
  const notStukken = canLive() ? notitieStukken(m) : [];
  if (notStukken.length) {
    // Lettergrootte instellen vóór splitTextToSize, anders wordt er op de verkeerde maat gewikkeld.
    doc.setFont(undefined, 'normal'); doc.setFontSize(11); doc.setTextColor(23, 23, 23);
    const eerste = doc.splitTextToSize(notStukken[0].tekst, CW);
    heading('Notities', Math.min(eerste.length + 1, 5) * 15);
    for (const s of notStukken) {
      ensure(30);
      doc.setFont(undefined, 'bold'); doc.setFontSize(10); doc.setTextColor(90, 90, 90);
      doc.text(s.kop.toUpperCase(), MG, L.y); L.y += 14;
      doc.setFont(undefined, 'normal'); doc.setFontSize(11); doc.setTextColor(23, 23, 23);
      for (const line of doc.splitTextToSize(s.tekst, CW)) { ensure(15); doc.text(line, MG, L.y); L.y += 15; }
      L.y += 6;
    }
    L.y += 4;
  }
  const notedPlayers = m.players.filter(p => p.note);
  if (canLive() && notedPlayers.length) {
    heading('Notities per speler', 15);
    doc.setFont(undefined, 'normal'); doc.setFontSize(11); doc.setTextColor(23, 23, 23);
    for (const p of notedPlayers) {
      const lines = doc.splitTextToSize(`${p.name}: ${p.note}`, CW);
      for (const line of lines) { ensure(15); doc.setFont(undefined, 'normal'); doc.setFontSize(11); doc.text(line, MG, L.y); L.y += 15; }
    }
    L.y += 10;
  }

  // ---- Volledige tijdlijn ----
  // Met dezelfde icoontjes als op het scherm: een lege smalle kolom houdt de plaats vrij, het icoon
  // zelf wordt in didDrawCell getekend (autoTable kan geen afbeelding in celtekst zetten).
  const evtIcons = await pdfEventIcons(m.events);
  // KAARTEN BLIJVEN IN DE TIJDLIJN STAAN (Tim, 01-10-2026). Tot vandaag verdwenen ze hier zodra het
  // oogje 'cards' uit stond — maar dat oogje gaat over de ranglijst van het seizoen, niet over wat er
  // in deze wedstrijd gebeurde. Zie de uitleg bij de wedstrijdstatistieken hierboven.
  // EEN KIJKER ZIET IN DE PDF NIET MEER DAN OP HET SCHERM (audit 25-08-2026). renderEventLog laat
  // voor wie alleen mag lezen de blokmarkeringen en de positiewisselingen weg (HIDDEN_FOR_VIEWER);
  // de PDF-tijdlijn filterde niets. Zelfde lijst, zelfde grens: canLive() bepaalt of je meekijkt of
  // meewerkt. Voor een beheerder verandert er niets.
  const _kijker = !canLive();
  const _verbergen = new Set(_kijker ? ['posSwap'] : []);
  const timelineGroups = eventsByQuarter(m).map(g => _verbergen.size
    ? Object.assign({}, g, { list: (g.list || []).filter(e => !_verbergen.has(e.type)) })
    : g);
  timelineGroups.forEach((g, gi) => {
    // Tussenstand in dezelfde volgorde als overal elders: bij een uitwedstrijd staat de eigen
    // ploeg tweede (thuisploeg – uitploeg), zoals de eindscore en de tabel hierboven.
    const cumText = !g.cum ? '' : (isAway(m) ? `${g.cum.them}–${g.cum.us}` : `${g.cum.us}–${g.cum.them}`);
    // Idem als in de tussenstandtabel: de totale stand, plus wat er in dit blok zelf gebeurde —
    // altijd, ook bij 0–0.
    const ditQ = g.qn == null ? null : scoreInQuarter(m, g.qn);
    const ditText = ditQ
      ? ` (${pDit(m)} ${pSingLow(m)}: ${isAway(m) ? `${ditQ.them}–${ditQ.us}` : `${ditQ.us}–${ditQ.them}`})` : '';
    const head = g.qn == null ? 'Overig' : `${pSing(m)} ${g.qn}${cumText ? ` — tussenstand ${cumText}${ditText}` : ''}`;
    // Positiewisselingen op hetzelfde moment als één regel — zie groepeerPosSwaps.
    // En de pauzewissels samengevouwen tot één "Startopstelling"-regel, net als op het scherm (zie
    // isBreakLineupEvent): bij een jeugdploeg zijn dat tientallen regels per blok waarin de
    // doelpunten en kaarten verdronken. De events zelf blijven onaangeroerd — enkel de weergave.
    const lijst = groepeerPosSwaps(g.list).filter(e => g.qn == null || !isBreakLineupEvent(e));
    const startTekst = g.qn == null ? '' : startLineupTekst(m, g.qn);
    // rowEvents loopt gelijk met rows: het icoon wordt op rij-INDEX opgezocht in didDrawCell, dus
    // de startopstellingsregel (die geen event is) moet daar een leeg vakje innemen. Zonder deze
    // parallelle lijst schoof elk icoon een rij op.
    // Pauzegebeurtenissen (bv. een speler die de wedstrijd verliet) VÓÓR de startopstelling en met
    // 'rust' als tijdstip: het gebeurde er letterlijk voor, en in de rust loopt geen klok — zelfde
    // volgorde als op het scherm.
    const rows = [], rowEvents = [];
    const rij = e => { rows.push([e.atBreak ? 'rust' : eventMinTijd(e, m), '', evtLabelPlain(e, m)]); rowEvents.push(e); };
    lijst.filter(e => e.atBreak).forEach(rij);
    if (startTekst) { rows.push(['', '', startTekst]); rowEvents.push(null); }
    const rest = lijst.filter(e => !e.atBreak);
    if (rest.length) rest.forEach(rij);
    else if (!rows.length) { rows.push(['', '', 'Geen events']); rowEvents.push(null); }
    // Kopcel over alle kolommen: anders wordt de titel in de smalle minuut-kolom (60 pt)
    // gewikkeld en komt de tussenstand ónder het kwart te staan i.p.v. ernaast.
    tableBlock(gi === 0 ? `Volledige tijdlijn (${m.events.length} events)` : null,
      { head: [[{ content: head, colSpan: 3 }]], body: rows, showHead: 'firstPage',
        styles: { fontSize: 10, cellPadding: 4.5 }, headStyles: { fillColor: [241, 243, 245], textColor: [23, 23, 23], fontStyle: 'bold' },
        columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 18 } },
        didDrawCell: data => {
          if (data.section !== 'body' || data.column.index !== 1) return;
          const png = pdfEventIcon(evtIcons, rowEvents[data.row.index]);
          if (!png) return;
          const s = 11;
          try { data.doc.addImage(png, 'PNG', data.cell.x + 3, data.cell.y + (data.cell.height - s) / 2, s, s, undefined, PDF_BEELD_COMPRESSIE); } catch (e) {}
        } }, 10,
      gi === 0 ? `Doorlopende wedstrijdtijd · tussenstand: ${homeName(m)} – ${awayName(m)}` : '');
  });

}

// Wedstrijd-PDF: écht, doorzoekbaar PDF via jsPDF (geen screenshot/rasterbeeld van de pagina).
// Enkel het veld-opstellingsdiagram wordt als afbeelding ingevoegd (het is een tekening,
// geen tekst) — alle tabellen en tekst hieronder zijn selecteerbare/doorzoekbare PDF-tekst.
// ===================== WEDSTRIJDPLAN (PDF) =====================
// Het plan op papier, voor op de bank: per deel de opstelling waarmee je begint en — als je voor
// dat deel wissels klaarzette — de opstelling zoals ze eruitziet nadat je die doorvoert, met de
// wissels ertussen. Bewust zonder minuut erbij: de app voert niets vanzelf door (jij drukt zelf op
// "Nu" of "Alle N doorvoeren"), dus elk tijdstip zou meer beloven dan het waarmaakt.
// De opstelling waarmee deel q begint. Bij een gespeeld of lopend deel: wat er écht stond. Anders
// het plan — en dat is cumulatief: een wissel in kwart 1 werkt door in kwart 2, tenzij je voor dat
// kwart een eigen opstelling plande (die beschrijft een eindtoestand en wint dus).
function planStartVanDeel(m, q) {
  if ((m.quarters || []).length >= q) return pitchPlayersAtPeriodStart(m, q);
  const eigen = (m.plannedLineups || {})[q];
  // Uitgesloten spelers eruit: een opstelling die vóór de rode kaart ingegeven werd, mag hem niet
  // alsnog op papier op het veld zetten — zijn plaats blijft leeg (zie magOpHetVeld in core.js).
  if (eigen && eigen.length) return plannedLineupPlayers(m, eigen).filter(p => magOpHetVeld(m, p));
  if (q <= 1) return plannedLineupPlayers(m, plannedLineupBase(m, 1));
  return _pasGeplandToe(m, planStartVanDeel(m, q - 1).map(p => ({ ...p })), q - 1, null);
}
// De wissels van dat deel, apart van de positiewissels: op papier zijn het twee verschillende
// dingen (wie het veld op en af gaat versus wie van plaats verandert) en ze lezen ook anders —
// een wissel krijgt de pijltjes eraf/erin, een positiewissel is één regel.
function planWisselsVanDeel(m, q) {
  return (m.plannedSubs || []).filter(s => s.quarterNum === q)
    .map(s => ({ uit: fieldName(m, s.outId), in: fieldName(m, s.inId) }));
}
// WAT ER NETTO VERSCHUIFT, NIET DE LOSSE INSTRUCTIES (Tim, 25-08-2026). Twee klaargezette
// positiewissels kunnen drie spelers verplaatsen: ruil A met B, daarna A met C. A eindigt op C's
// plek, C op B's oude plek, B op A's oorspronkelijke — en die derde staat nergens als instructie.
// Wie het wedstrijdplan aan de zijlijn leest, moet zien wat er echt gebeurt, niet wat je intikte.
// plannedSwapNetto rekent de reeks door en geeft per speler zijn eindpunt; bij één losse
// verschuiving levert dat exact dezelfde regel op als vroeger, dus daar verandert niets.
function planPosWisselsVanDeel(m, q) {
  const netto = (typeof plannedSwapNetto === 'function') ? plannedSwapNetto(m, q) : [];
  if (netto.length) return netto.map(x => `${fieldName(m, x.id)} naar ${x.label}`);
  // Terugval voor de oudere vormen die plannedSwapNetto niet kan doorrekenen (een plan met een vaste
  // tegenpartij of enkel een positienummer, van vóór v0.34.0).
  return (m.plannedPosSwaps || []).filter(s => s.quarterNum === q).map(s => {
    if (s.naarPlek) return `${fieldName(m, s.pA)} naar ${matchGridLabel(m, s.naarPlek)}`;
    if (s.naarPos) {
      const code = posCode(s.naarPos, m.matchType);
      return `${fieldName(m, s.pA)} naar ${s.naarPos}${code ? ' ' + code : ''}`;
    }
    return s.pB ? `${fieldName(m, s.pA)} met ${fieldName(m, s.pB)}` : '';
  }).filter(Boolean);
}
// Wissels in 3 delen (m.wisselDelen === 3, v3.0.126): drie velden naast elkaar — start, na het eerste en na het
// tweede wisselmoment. De wissels van een moment staan ONDER het veld dat daarbij hoort: wat er gebeurt om 5' onder
// het veld "Na 5'", wat er om 10' onder "Na 10'". Drie velden van deze breedte vullen precies de pagina.
function pdfPlanDeelBlokDrie(doc, L, m, q, kopTekst) {
  const { MG, CW } = L;
  const gap = 8;
  const veldW = (CW - 2 * gap) / 3;
  const veldH = veldW / 326 * 480;
  const start = planStartVanDeel(m, q);
  const mid = _pasGeplandToe(m, start.map(p => ({ ...p })), q, { eerste: true });
  const einde = _pasGeplandToe(m, start.map(p => ({ ...p })), q, null);
  const capId = captainAtStartOfQuarter(m, q);
  const lab = planBlokTijdLabels(m, q);
  const bankTekst = veld => {
    const opVeld = new Set(veld.map(p => p.id));
    const bank = sortedByName((m.players || []).filter(p => magOpHetVeld(m, p) && !opVeld.has(p.id)));
    return bank.length ? 'Bank: ' + bank.map(p => fieldName(m, p.id)).join(', ') : 'Geen bankspelers.';
  };
  doc.setFontSize(8.5);
  const velden = [start, mid, einde];
  const bankL = velden.map(v => doc.splitTextToSize(bankTekst(v), veldW));
  const bankH = Math.max(...bankL.map(b => b.length)) * 10 + 6;
  const swapTekst = s => s.naarPlek ? `${fieldName(m, s.pA)} naar ${matchGridLabel(m, s.naarPlek)}`
    : s.naarPos ? `${fieldName(m, s.pA)} naar ${s.naarPos}` : s.pB ? `${fieldName(m, s.pA)} met ${fieldName(m, s.pB)}` : '';
  const regelsVoor = eerste => [
    ...(m.plannedSubs || []).filter(s => s.quarterNum === q && wisselIsEerste(m, s) === eerste).map(s => `${fieldName(m, s.inId)} voor ${fieldName(m, s.outId)}`),
    ...(m.plannedPosSwaps || []).filter(s => s.quarterNum === q && wisselIsEerste(m, s) === eerste).map(swapTekst).filter(Boolean),
  ];
  // Onder veld 2 de wissels van het eerste moment, onder veld 3 die van het tweede; onder de start staat niets.
  const tekst = [[], doc.splitTextToSize('', veldW), []];
  tekst[1] = regelsVoor(true).flatMap(r => doc.splitTextToSize('• ' + r, veldW));
  tekst[2] = regelsVoor(false).flatMap(r => doc.splitTextToSize('• ' + r, veldW));
  const wisselH = 16 + Math.max(tekst[1].length, tekst[2].length, 1) * 11;
  L.ensure(6 + veldH + 20 + bankH + wisselH + 12);
  L.heading(kopTekst, 6 + veldH + 20 + bankH + wisselH);
  const yVeld = L.y;
  const kop = ['BIJ DE START', `NA ${lab.mid}`, `NA ${lab.na}`];
  velden.forEach((v, i) => {
    const x = MG + i * (veldW + gap);
    doc.setFont(undefined, 'bold'); doc.setFontSize(9); doc.setTextColor(107, 114, 128);
    doc.text(kop[i], x + veldW / 2, yVeld, { align: 'center' });
    drawPitchPdf(doc, m, v, x, yVeld + 6, veldW, capId, q);
    doc.setFont(undefined, 'normal'); doc.setFontSize(8.5); doc.setTextColor(107, 114, 128);
    doc.text(bankL[i], x, yVeld + 6 + veldH + 20);
  });
  const ty = yVeld + 6 + veldH + 20 + bankH + 4;
  [1, 2].forEach(i => {
    const x = MG + i * (veldW + gap);
    doc.setFont(undefined, 'bold'); doc.setFontSize(9); doc.setTextColor(245, 130, 31);
    doc.text(`Wissels na ${i === 1 ? lab.mid : lab.na}`, x, ty);
    doc.setFont(undefined, 'normal'); doc.setFontSize(8.5); doc.setTextColor(23, 23, 23);
    (tekst[i].length ? tekst[i] : ['—']).forEach((r, k) => doc.text(r, x, ty + 12 + k * 11));
  });
  L.y = ty + wisselH;
}
// ÉÉN BLOK VAN HET PLAN OP PAPIER, als eigen functie (v1.36.0). Stond tot dan als de body van de
// `for (let q ...)`-lus in exportWedstrijdplanPDF. Het tornooiplan hieronder tekent exact hetzelfde
// blok, maar per WEDSTRIJD in plaats van per deel — en negentig regels zorgvuldige opmaak twee keer
// onderhouden loopt gegarandeerd uit elkaar. `kopTekst` is het enige wat verschilt: "Kwart 2" in het
// wedstrijdplan, "Wedstrijd 3 · 11:00 · Olsa Brakel" in het tornooiplan.
function pdfPlanDeelBlok(doc, L, m, q, kopTekst) {
  // Bij wissels in 3 delen en iets om te wisselen: drie velden naast elkaar.
  if (wisselDelen(m) === 3 && ((m.plannedSubs || []).some(s => s.quarterNum === q) || (m.plannedPosSwaps || []).some(s => s.quarterNum === q))) return pdfPlanDeelBlokDrie(doc, L, m, q, kopTekst);
  const { MG, CW } = L;
  // De breedte is zo gekozen dat er ALTIJD twee delen op een pagina passen — ook op de eerste, waar de
  // kop al ruimte inneemt. Per deel kost dit ongeveer 73 pt naast het veld (kop, labels, bank,
  // witruimte); bij 168 pt breed is een veld 247 pt hoog, dus twee delen ≈ 640 pt tegenover de ~680 pt
  // die er onder de kop overblijft.
  const veldW = 168;
  const veldH = veldW / 326 * 480;
  const midX = MG + veldW, midW = CW - veldW * 2;
  const bankW = veldW;
  // Elke opstelling heeft zijn eigen bank: wie op dát moment niet op het veld staat. De bank onder het
  // linkerveld is dus een andere dan die onder het rechterveld — precies de spelers die door de
  // wissels van plaats ruilden.
  const bankTekst = veld => {
    const opVeld = new Set(veld.map(p => p.id));
    const bank = sortedByName((m.players || []).filter(p => magOpHetVeld(m, p) && !opVeld.has(p.id)));
    return bank.length ? 'Bank: ' + bank.map(p => fieldName(m, p.id)).join(', ') : 'Geen bankspelers.';
  };
  const start = planStartVanDeel(m, q);
  const wissels = planWisselsVanDeel(m, q);
  const posWissels = planPosWisselsVanDeel(m, q);
  const iets = wissels.length || posWissels.length;
  // Enkel een tweede veld als er iets te wisselen valt: anders staat er twee keer hetzelfde.
  const na = iets ? _pasGeplandToe(m, start.map(p => ({ ...p })), q, null) : null;
  const capId = captainAtStartOfQuarter(m, q);
  // Hoeveel regels neemt de bank in? Bepaalt mee of dit deel nog op de pagina past.
  doc.setFontSize(8.5);
  const bankL = doc.splitTextToSize(bankTekst(start), bankW);
  const bankR = na ? doc.splitTextToSize(bankTekst(na), bankW) : [];
  const bankH = Math.max(bankL.length, bankR.length) * 10 + 6;
  L.ensure(6 + veldH + 20 + bankH + (na ? 10 : 28));
  L.heading(kopTekst, 6 + veldH + 20 + bankH);
  const yVeld = L.y;
  const xL = na ? MG : MG + (CW - veldW) / 2;
  const xR = MG + CW - veldW;
  if (na) {
    doc.setFont(undefined, 'bold'); doc.setFontSize(9); doc.setTextColor(107, 114, 128);
    doc.text('BIJ DE START', xL + veldW / 2, yVeld, { align: 'center' });
    doc.text('NA DE GEPLANDE WISSELS', xR + veldW / 2, yVeld, { align: 'center' });
  }
  drawPitchPdf(doc, m, start, xL, yVeld + 6, veldW, capId, q);
  if (na) drawPitchPdf(doc, m, na, xR, yVeld + 6, veldW, capId, q);

  // ---- Tussen de twee velden: wat er gebeurt ----
  if (na) {
    const size = 8.5, regelH = 10.5, kopH = 12;
    // Twee kolommen: links wie eraf gaat, rechts wie erin komt. Zo lees je een wissel als één
    // beweging i.p.v. als twee regels onder elkaar. De kolommen zijn niet half-om-half verdeeld maar
    // precies zo breed als de langste naam, en het geheel staat gecentreerd tussen de twee velden —
    // anders plakt de linkerkolom tegen het veld met een gat in het midden.
    const naamB = midW / 2 - 16;
    doc.setFontSize(size);
    const wRegels = wissels.map(w => ({
      uit: doc.splitTextToSize(w.uit, naamB), in: doc.splitTextToSize(w.in, naamB),
    }));
    const breedste = rs => Math.max(0, ...rs.map(r => doc.getTextWidth(r)));
    const bUit = Math.max(0, ...wRegels.map(w => breedste(w.uit)));
    const bIn = Math.max(0, ...wRegels.map(w => breedste(w.in)));
    const kolGap = 12, pijlB = 8;
    const blokB = pijlB + bUit + kolGap + pijlB + bIn;
    const x0 = midX + Math.max(3, (midW - blokB) / 2);
    const pxUit = x0, nxUit = x0 + pijlB;
    const pxIn = x0 + pijlB + bUit + kolGap, nxIn = pxIn + pijlB;
    const pRegels = posWissels.map(t => doc.splitTextToSize(t, midW - 6));
    let blokH = 14;                                 // de kop "Geplande wissels"
    if (wRegels.length) blokH += 10 + wRegels.reduce((n, w) => n + Math.max(w.uit.length, w.in.length) * regelH + 3, 0);
    if (pRegels.length) blokH += kopH + pRegels.reduce((n, r) => n + r.length * regelH, 0) + 3;
    let ty = yVeld + 6 + Math.max(0, (veldH - blokH) / 2) + 10;
    doc.setFont(undefined, 'bold'); doc.setFontSize(9); doc.setTextColor(245, 130, 31);
    doc.text('Geplande wissels', midX + midW / 2, ty, { align: 'center' });
    ty += 14;
    if (wRegels.length) {
      // Kolomkopjes, zodat ook zonder de kleur van de pijltjes duidelijk is wat wat is.
      doc.setFont(undefined, 'bold'); doc.setFontSize(6.5); doc.setTextColor(107, 114, 128);
      doc.text('OUT', nxUit, ty);
      doc.text('IN', nxIn, ty);
      ty += 10;
      doc.setFont(undefined, 'normal'); doc.setFontSize(size);
      wRegels.forEach(w => {
        // Rood pijltje omlaag = eraf, groen omhoog = erin. Zelfde vorm als elders in de PDF.
        doc.setTextColor(23, 23, 23);
        pijlPdf(doc, pxUit, ty - 3, size, [220, 38, 38], true);
        doc.text(w.uit, nxUit, ty);
        pijlPdf(doc, pxIn, ty - 3, size, [22, 163, 74], false);
        doc.text(w.in, nxIn, ty);
        ty += Math.max(w.uit.length, w.in.length) * regelH + 3;
      });
    }
    if (pRegels.length) {
      doc.setFont(undefined, 'bold'); doc.setFontSize(7.5); doc.setTextColor(107, 114, 128);
      doc.text('POSITIEWISSELS', midX + midW / 2, ty, { align: 'center' });
      ty += kopH;
      doc.setFont(undefined, 'normal'); doc.setFontSize(size); doc.setTextColor(23, 23, 23);
      pRegels.forEach(r => { doc.text(r, midX + midW / 2, ty, { align: 'center' }); ty += r.length * regelH; });
    }
  }

  // ---- Bank onder elk veld ----
  // Ruim onder het diagram: op een vorige versie plakte de bankregel tegen het veld.
  const by = yVeld + 6 + veldH + 20;
  doc.setFont(undefined, 'normal'); doc.setFontSize(8.5); doc.setTextColor(107, 114, 128);
  doc.text(bankL, xL, by);
  if (na) doc.text(bankR, xR, by);
  // NIET BIJ EEN DEEL DAT AL GESPEELD IS (v1.36.0). Het veld toont dan de ECHTE opstelling
  // (planStartVanDeel valt voor een gespeeld blok terug op pitchPlayersAtPeriodStart), maar de
  // wissellijst leest nog altijd `plannedSubs`. Bij een wedstrijd waar wél gewisseld is maar niets
  // gepland stond, beweerde deze regel dus "geen wissels" naast een veld dat het tegendeel laat zien.
  // Zelfde toets als planStartVanDeel gebruikt om "gespeeld" te bepalen.
  if (!na && (m.quarters || []).length < q) {
    doc.setFontSize(9);
    doc.text('Geen wissels gepland voor dit deel.', MG + CW / 2, by + Math.max(1, bankL.length) * 10 + 8, { align: 'center' });
  }
  L.y = by + bankH + (na ? 10 : 20);
}
async function exportWedstrijdplanPDF() {
  const m = match; if (!m) return;
  showToast('PDF wordt gemaakt...', 'ok');
  try { await loadJsPDF(); } catch (e) { showToast('PDF-bibliotheek laden mislukt. Controleer je verbinding.', 'err'); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const _docText = doc.text.bind(doc);
  doc.text = (text, ...rest) => _docText(Array.isArray(text) ? text.map(t => typeof t === 'string' ? pdfSafe(t) : t) : (typeof text === 'string' ? pdfSafe(text) : text), ...rest);
  const L = createPdfLayout(doc);
  const { PW, MG, CW } = L;

  // ---- Kop ----
  const clubLogo = await rasterizeToPngFit(getActiveClubLogo(), 40, 40, PDF_LOGO_DICHTHEID);
  if (clubLogo) { try { doc.addImage(clubLogo.uri, 'PNG', MG, L.y, clubLogo.w, clubLogo.h, 'clublogo', PDF_BEELD_COMPRESSIE); } catch (e) {} }
  const kopInspring = clubLogo ? clubLogo.w + 10 : 0;
  const tx = MG + kopInspring, tw = CW - kopInspring;
  const voetLogo = await rasterizeToPngFit(APP_LOGO_TRANSPARANT, 13, 13, PDF_LOGO_DICHTHEID);
  doc.setFont(undefined, 'bold'); doc.setFontSize(15); doc.setTextColor(23, 23, 23);
  const titel = isAway(m) ? `${m.opponent} vs ${tName(m)}` : `${tName(m)} vs ${m.opponent}`;
  const titelRegels = doc.splitTextToSize(`Wedstrijdplan · ${titel}`, tw);
  doc.text(titelRegels, tx, L.y + 13);
  doc.setFont(undefined, 'normal'); doc.setFontSize(11); doc.setTextColor(107, 114, 128);
  let my = L.y + 13 + (titelRegels.length - 1) * 16 + 14;
  const meta = doc.splitTextToSize(`${matchWhen(m)} · ${m.location} · ${m.matchType} · ${pCount(m)} × ${m.quarterDuration} min · ${m.formation || ''}`.replace(/ · $/, ''), tw);
  doc.text(meta, tx, my);
  my += meta.length * 13;
  L.y = Math.max(L.y + 56, my + 4);
  doc.setDrawColor(245, 130, 31); doc.setLineWidth(2); doc.line(MG, L.y, MG + CW, L.y);
  L.y += 22;

  // ---- Per deel ----
  // Twee velden naast elkaar met de wissels ertussen; de opmaak staat in pdfPlanDeelBlok, dat het
  // tornooiplan hieronder óók gebruikt.
  const totaal = plannedPartsCount(m);
  for (let q = 1; q <= totaal; q++) pdfPlanDeelBlok(doc, L, m, q, `${pSing(m)} ${q}`);

  // ---- Speeltijd volgens dit plan (v1.4.0) ----
  // Dezelfde tabel als op het planscherm, met dezelfde berekening (planSpeeltijdRijen), zodat het
  // blad dat je meeneemt naar het veld niet iets anders zegt dan de app. Enkel zinvol bij meer dan
  // één blok: bij één blok speelt iedereen op het veld gewoon dat ene blok.
  if (totaal > 1) {
    const rijen = planSpeeltijdRijen(m);
    if (rijen.length) {
      const duur = m.quarterDuration || 0;
      const laagst = rijen[rijen.length - 1].blokken, hoogst = rijen[0].blokken;
      L.tableBlock('Speeltijd volgens dit plan', {
        head: [['Speler', pPlural(m), duur ? 'Minuten' : '']],
        // planBlokTekst: sinds v1.9.0 kan een speler een halve blok halen (hij valt in of gaat eruit
        // midden in een blok), en die schrijven we met een komma — zoals op het scherm.
        body: rijen.map(r => [r.naam, `${planBlokTekst(r.blokken)} van ${totaal}`, duur ? `${r.min}'` : '']),
        styles: { fontSize: 9.5, cellPadding: 4 },
        headStyles: { fillColor: [245, 246, 245], textColor: [107, 114, 128], fontStyle: 'bold' },
        // Wie het minst speelt, kleurt op — zelfde signaal als op het scherm, zonder oordeel.
        didParseCell: data => {
          if (data.section === 'body' && hoogst !== laagst && rijen[data.row.index] && rijen[data.row.index].blokken === laagst) {
            data.cell.styles.textColor = [180, 83, 9];
          }
        }
      }, 24, `Hoeveel elke speler volgens dit plan zou spelen, met de geplande wissels meegerekend op hun minuut.`
        + ((m.plannedSubs || []).some(s => s.quarterNum && !(s.vanafMin > 0))
          ? ` Voor een wissel zonder eigen minuut rekenen we op de helft van het ${pSingLow(m)}.` : '')
        + ` Geplande wissels gaan nooit vanzelf af — dit is het plan, niet de wedstrijd.`);
    }
  }

  L.footer(voetLogo);
  const bestand = pdfMatchBestandsnaam(m, 'wedstrijdplan');
  doc.save(`${bestand}.pdf`);
}

// ---------------------------------------------------------------------------------------------
// HET TORNOOIPLAN OP PAPIER (Tim, 01-09-2026)
// ---------------------------------------------------------------------------------------------
// Wat het wedstrijdplan is voor één wedstrijd, is dit voor een tornooidag: alle wedstrijdplannen
// achter elkaar, en achteraan de speeltijd van alle wedstrijden samen. Eén blad dat mee naar de
// kantine gaat. GEEN scherm: het plannen zelf blijft per wedstrijd, dit is enkel de uitdraai.
//
// HERGEBRUIK, GEEN TWEEDE OPMAAK. Elk blok wordt getekend door pdfPlanDeelBlok, dezelfde functie als
// het wedstrijdplan — anders lopen twee bijna identieke lay-outs na de eerste wijziging uit elkaar.
// De nummering volgt exact de volgorde van loadTournamentDetail, zodat "Wedstrijd 3" in deze PDF
// dezelfde is als de 3 in "Speeltijd over het tornooi" op het scherm.
async function exportTornooiplanPDF(id) {
  const t = (typeof tournamentById === 'function' && tournamentById(id)) || currentTournament;
  if (!t) { showToast('Dit tornooi is niet gevonden.', 'err'); return; }
  // Een tornooi in concept van iemand anders hoort ook niet als PDF naar buiten te kunnen.
  if (typeof trnZichtbaar === 'function' && !trnZichtbaar(t)) return;
  showToast('PDF wordt gemaakt...', 'ok');
  try { await loadJsPDF(); } catch (e) { showToast('PDF-bibliotheek laden mislukt. Controleer je verbinding.', 'err'); return; }
  let alle = [];
  try { alle = (await dbAll()).filter(Boolean); } catch (e) { alle = []; }
  const matches = sorteerTornooiWedstrijden(alle.filter(x => x.tournamentId === t.id));
  if (!matches.length) { showToast('Dit tornooi heeft nog geen wedstrijden om in een plan te zetten.', 'err'); return; }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  // Zelfde vangnet als in de andere PDF's: alles wat het lettertype niet kent, eerst door pdfSafe.
  const _docText = doc.text.bind(doc);
  doc.text = (text, ...rest) => _docText(Array.isArray(text) ? text.map(x => typeof x === 'string' ? pdfSafe(x) : x) : (typeof text === 'string' ? pdfSafe(text) : text), ...rest);
  const L = createPdfLayout(doc);
  const { MG, CW } = L;

  // ---- Kop ----
  const clubLogo = await rasterizeToPngFit(getActiveClubLogo(), 40, 40, PDF_LOGO_DICHTHEID);
  if (clubLogo) { try { doc.addImage(clubLogo.uri, 'PNG', MG, L.y, clubLogo.w, clubLogo.h, 'clublogo', PDF_BEELD_COMPRESSIE); } catch (e) {} }
  const kopInspring = clubLogo ? clubLogo.w + 10 : 0;
  const tx = MG + kopInspring, tw = CW - kopInspring;
  const voetLogo = await rasterizeToPngFit(APP_LOGO_TRANSPARANT, 13, 13, PDF_LOGO_DICHTHEID);
  doc.setFont(undefined, 'bold'); doc.setFontSize(15); doc.setTextColor(23, 23, 23);
  const titelRegels = doc.splitTextToSize(`Tornooiplan · ${t.name || 'Tornooi'}`, tw);
  doc.text(titelRegels, tx, L.y + 13);
  doc.setFont(undefined, 'normal'); doc.setFontSize(11); doc.setTextColor(107, 114, 128);
  let my = L.y + 13 + (titelRegels.length - 1) * 16 + 14;
  const team = (typeof teamById === 'function' && teamById(t.teamId)) || null;
  const metaDelen = [
    t.date ? fmtDate(new Date(t.date + 'T00:00:00').getTime()) : '',
    t.location || '', team ? team.name : (t.teamName || ''),
    `${matches.length} ${matches.length === 1 ? 'wedstrijd' : 'wedstrijden'}`,
    (typeof trnStaffTekst === 'function' ? trnStaffTekst(t, 'trn') : t.trainer) || '',
  ].filter(Boolean);
  const meta = doc.splitTextToSize(metaDelen.join(' · '), tw);
  doc.text(meta, tx, my);
  my += meta.length * 13;
  L.y = Math.max(L.y + 56, my + 4);
  doc.setDrawColor(245, 130, 31); doc.setLineWidth(2); doc.line(MG, L.y, MG + CW, L.y);
  L.y += 22;

  // ---- Per wedstrijd, en binnen een wedstrijd per deel ----
  // Een tornooiwedstrijd is meestal één blok; heeft ze er meer, dan komt het deelnummer erbij zodat
  // de kop nooit twee keer hetzelfde zegt.
  const planGroepen = (typeof trnPlanGroepen === 'function') ? trnPlanGroepen(t, matches) : [{ lab: '', matches }];
  planGroepen.forEach(grp => grp.matches.forEach((m, i) => {
    const nr = i + 1;
    const uitslag = (m.status === 'done' && !geenUitslag(m))
      ? ` · ${isAway(m) ? `${m.scoreThem}-${m.scoreUs}` : `${m.scoreUs}-${m.scoreThem}`}`
      : '';
    const kopBasis = [grp.lab, `Wedstrijd ${nr}`, (m.time || '').trim(), (m.opponent || '').trim()].filter(Boolean).join(' · ') + uitslag;
    const delen = plannedPartsCount(m);
    for (let q = 1; q <= delen; q++) {
      pdfPlanDeelBlok(doc, L, m, q, delen > 1 ? `${kopBasis} — ${pSing(m)} ${q}` : kopBasis);
    }
  }));

  // ---- Speeltijd over het tornooi ----
  // Dezelfde cijfers als het blok op de tornooifiche (trnPlanRijen), zodat het blad dat je meeneemt
  // niet iets anders zegt dan de app. Gespeeld en gepland blijven twee kolommen: een plan naast
  // gemeten tijd optellen zou het plan als gemeten tijd laten lezen.
  if (typeof trnPlanRijen === 'function') planGroepen.forEach(grp => {
    const matches = grp.matches;
    const rijen = trnPlanRijen(matches);
    if (rijen.length) {
      const nGespeeld = matches.filter(m => m.status === 'done').length;
      const nTeGaan = matches.length - nGespeeld;
      const kolommen = ['Speler', 'Basis'];
      if (nGespeeld) kolommen.push('Gespeeld');
      if (nTeGaan) kolommen.push('Gepland');
      if (nGespeeld && nTeGaan) kolommen.push('Samen');
      kolommen.push('Per wedstrijd');
      L.tableBlock(grp.lab ? `Speeltijd over het tornooi — ${grp.lab}` : 'Speeltijd over het tornooi', {
        head: [kolommen],
        body: rijen.map(r => {
          const rij = [r.naam, `${r.basis}/${r.mee}`];
          if (nGespeeld) rij.push(`${r.gespeeldMin}'`);
          if (nTeGaan) rij.push(`${r.geplandMin}'`);
          if (nGespeeld && nTeGaan) rij.push(`${r.totaalMin}'`);
          // De spreiding over de dag, met een sterretje bij wat nog gepland is — in een PDF is er geen
          // kleurverschil om op te vallen, dus staat het er als teken bij, met de uitleg eronder.
          rij.push(r.perWed.map(w => `${w.nr}: ${w.min}'${w.gespeeld ? '' : '*'}`).join('  '));
          return rij;
        }),
        styles: { fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [245, 246, 245], textColor: [107, 114, 128], fontStyle: 'bold' },
      }, 24, `Per speler hoe vaak hij in de basis staat en hoeveel hij speelt over de ${matches.length === 1 ? 'wedstrijd' : matches.length + ' wedstrijden'} van dit tornooi.`
        + (nTeGaan ? ` De minuten met een sterretje zijn gepland, niet gespeeld: geplande wissels gaan nooit vanzelf af.` : ''));
    }
  });

  L.footer(voetLogo);
  const naam = (t.name || 'tornooi').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();
  doc.save(`tornooiplan-${naam || 'tornooi'}${t.date ? '-' + t.date : ''}.pdf`);
}

async function exportPDF() {
  const m = match; if (!m) return;
  // Gordel én bretellen (zoals elders in dit bestand): de knop is voor een kijker weg, dit is het slot.
  if (!canLive()) { showToast('Een PDF maken kan enkel een ploegbeheerder. Je kan het verslag hier in de app bekijken.', 'err'); return; }
  showToast('PDF wordt gemaakt...', 'ok');
  try { await loadJsPDF(); } catch (e) { showToast('PDF-bibliotheek laden mislukt. Controleer je verbinding.', 'err'); return; }

  // `venue` alleen erbij als het iets toevoegt: bij een tornooiwedstrijd is de locatie gelijk aan
  // m.location, dat al in de metaregel hierboven staat — dan stond ze er twee keer.
  const sameVenue = (m.venue || '').trim().toLowerCase() === (m.location || '').trim().toLowerCase();
  const infoBits = [m.subteam && ('Ploeg: ' + m.subteam), m.formation && ('Opstelling: ' + m.formation), m.competition, m.matchday && ('Speeldag ' + m.matchday), matchTrainer(m) && (trainerLabel(matchTrainer(m)) + ': ' + matchTrainer(m)), matchResponsible(m) && (responsibleLabel(matchResponsible(m)) + ': ' + matchResponsible(m)), m.referee && ('Scheidsrechter: ' + m.referee), m.jersey && ('Truikleur: ' + m.jersey), (m.venue && !sameVenue) && ('Adres: ' + m.venue), m.terrein && ('Terrein: ' + m.terrein), allCaptains(m).length && ('Kapitein(s): ' + allCaptains(m).map(id => pName(m, id)).join(' | ')), m.bijgehoudenDoor && ('Bijgehouden door: ' + m.bijgehoudenDoor)].filter(Boolean);

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  // Alle PDF-tekst automatisch WinAnsi-veilig maken (zie pdfSafe). Dekt ook autoTable, dat de
  // celtekst intern via doc.text tekent.
  const _docText = doc.text.bind(doc);
  doc.text = (text, ...rest) => _docText(Array.isArray(text) ? text.map(t => typeof t === 'string' ? pdfSafe(t) : t) : (typeof text === 'string' ? pdfSafe(text) : text), ...rest);
  const L = createPdfLayout(doc);
  const { PW, PH, MG, CW } = L;
  const ensure = L.ensure, heading = L.heading, tableBlock = L.tableBlock;

  // ---- Header ----
  // Het CLUBlogo staat linksboven: dit is een document van de club. Het app-logo is naar de
  // voettekst verhuisd (zie L.footer). Heeft de club geen logo, dan begint de titel gewoon op de
  // marge — er komt geen vervangend logo in de plaats.
  const clubLogo = await rasterizeToPngFit(getActiveClubLogo(), 40, 40, PDF_LOGO_DICHTHEID);
  if (clubLogo) { try { doc.addImage(clubLogo.uri, 'PNG', MG, L.y, clubLogo.w, clubLogo.h, 'clublogo', PDF_BEELD_COMPRESSIE); } catch (e) {} }
  const kopInspring = clubLogo ? clubLogo.w + 10 : 0;
  const tx = MG + kopInspring, tw = CW - kopInspring;
  // Enkel het pictogram voor de voettekst; de naam komt daar als tekst naast (zie L.footer).
  const voetLogo = await rasterizeToPngFit(APP_LOGO_TRANSPARANT, 13, 13, PDF_LOGO_DICHTHEID);
  doc.setFont(undefined, 'bold'); doc.setFontSize(15); doc.setTextColor(23, 23, 23);
  const title = isAway(m) ? `${m.opponent} vs ${tName(m)}` : `${tName(m)} vs ${m.opponent}`;
  const titleLines = doc.splitTextToSize(title, tw);
  doc.text(titleLines, tx, L.y + 13);
  doc.setFont(undefined, 'normal'); doc.setFontSize(11); doc.setTextColor(107, 114, 128);
  // Metaregels net onder de (mogelijk meerregelige) titel plaatsen i.p.v. op vaste offsets,
  // zodat een lange titel de datum-/inforegel niet overlapt en de header-hoogte meegroeit.
  // Ook deze regels kunnen door maxWidth over meerdere regels wikkelen — my moet dan met
  // het werkelijke aantal regels opschuiven, anders komt de oranje lijn door de tekst.
  let my = L.y + 13 + (titleLines.length - 1) * 16 + 14;
  const metaLines = doc.splitTextToSize(`${matchWhen(m)} · ${m.location} · ${m.matchType} · ${pCount(m)} × ${m.quarterDuration} min`, tw);
  doc.text(metaLines, tx, my);
  my += metaLines.length * 13;
  if (infoBits.length) {
    const infoLines = doc.splitTextToSize(infoBits.join(' · '), tw);
    doc.text(infoLines, tx, my);
    my += infoLines.length * 13;
  }
  L.y = Math.max(L.y + 56, my + 4);
  doc.setDrawColor(245, 130, 31); doc.setLineWidth(2); doc.line(MG, L.y, MG + CW, L.y);
  L.y += 26;

  // ---- Score ----
  doc.setFont(undefined, 'bold'); doc.setFontSize(30); doc.setTextColor(23, 23, 23);
  doc.text(geenUitslag(m) ? SCORE_GEEN
    : (isAway(m) ? `${m.scoreThem} – ${m.scoreUs}` : `${m.scoreUs} – ${m.scoreThem}`), PW / 2, L.y + 24, { align: 'center' });
  L.y += 46;
  // Een forfait staat onder de score (Tim, 30-11-2026): wie forfait gaf.
  if (forfaitVan(m)) {
    doc.setFont(undefined, 'bold'); doc.setFontSize(12); doc.setTextColor(185, 28, 28);
    doc.text(`Forfait: ${forfaitNaam(m)}`, PW / 2, L.y - 8, { align: 'center' });
    doc.setTextColor(23, 23, 23); L.y += 12;
  }
  // Strafschoppenreeks onder de score: de stand en wie ze won. De score zelf blijft de uitslag van
  // de wedstrijd — zie shootoutSchoten in core.js.
  if (toonShootout(m)) {   // enkel bij een gelijke stand — zie toonShootout in core.js
    doc.setFont(undefined, 'bold'); doc.setFontSize(14);
    doc.text(`na strafschoppen ${shootoutTxt(m)}`, PW / 2, L.y, { align: 'center' });
    L.y += 16;
    const zin = shootoutZin(m);
    if (zin) {
      doc.setFont(undefined, 'normal'); doc.setFontSize(10); doc.setTextColor(110, 110, 110);
      doc.text(zin, PW / 2, L.y, { align: 'center' });
      doc.setTextColor(23, 23, 23);
      L.y += 16;
    }
    // De nemers, als één regel: bij de jeugd wil je zien wie er durfde.
    const nemers = shootoutSchoten(m).filter(s => s.ploeg === 'us' && s.playerId)
      .map(s => `${fieldName(m, s.playerId)} ${s.raak ? 'v' : 'x'}`).join(' · ');
    if (nemers) {
      doc.setFont(undefined, 'normal'); doc.setFontSize(9); doc.setTextColor(110, 110, 110);
      // L.MG, niet L.M (audit 25-08-2026): createPdfLayout levert MG. `PW - 2 * undefined` is NaN, en
      // dan kan splitTextToSize niet afbreken — bij veel nemers liep die regel over beide marges heen.
      for (const regel of doc.splitTextToSize(nemers, PW - 2 * L.MG)) { doc.text(regel, PW / 2, L.y, { align: 'center' }); L.y += 11; }
      doc.setTextColor(23, 23, 23);
      L.y += 6;
    }
  }
  if (m.motmId) {
    doc.setFont(undefined, 'bold'); doc.setFontSize(12);
    doc.text(`Man van de match: ${pName(m, m.motmId)}`, PW / 2, L.y, { align: 'center' });
    L.y += 20;
  }

  // ---- Tornooi (enkel bij een tornooiwedstrijd) ----
  // Een PDF wordt los doorgestuurd, dus hier hoort wél de tornooi-informatie en de dagselectie in:
  // die staan sinds v0.7.5/v0.8.3 bewust op tornooiniveau en dus niet meer in de wedstrijd zelf.
  const pdfTrn = m.tournamentId ? tournamentById(m.tournamentId) : null;
  if (pdfTrn) {
    const pos = await tournamentMatchPosition(pdfTrn.id, m.id);
    const tg = tournamentSelectionGroups(pdfTrn);
    // Enkel wat de inforegels bovenaan nog niet zeggen: datum, locatie, format, trainer en
    // ploegverantwoordelijke van het tornooi staan daar al (ze zijn gelijk aan die van de wedstrijd).
    // Wijkt de datum of locatie van het tornooi toch af — bv. een wedstrijd die verplaatst werd —
    // dan komt ze er wel bij staan.
    const eq = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase();
    const trnBits = [
      pos.total ? `Wedstrijd ${pos.index} van ${pos.total}` : '',
      (pdfTrn.date && !eq(pdfTrn.date, m.date)) ? fmtDate(new Date(pdfTrn.date + 'T00:00:00').getTime()) : '',
      (pdfTrn.location && !eq(pdfTrn.location, m.location)) ? pdfTrn.location : '',
      pdfTrn.standing && ('Eindstand: ' + pdfTrn.standing),
      tournamentUsesPoints(pdfTrn) ? `Punten: ${tournamentPointsLabel(pdfTrn)} (${tournamentPointsLegend(pdfTrn)})` : '',
    ].filter(Boolean);
    const trnGroups = [['Geselecteerd:', tg.mee, true], ['Niet geselecteerd:', tg.notSelected, false], ['Niet beschikbaar:', tg.absent, false]]
      .filter(g => g[1].length);
    doc.setFont(undefined, 'normal'); doc.setFontSize(11);
    const bitLines = trnBits.length ? doc.splitTextToSize(trnBits.join(' · '), CW) : [];
    const grpLines = trnGroups.map(([lbl, list]) => doc.splitTextToSize(lbl + ' ' + list.map(nameWithNum).join(', '), CW));
    heading(`Tornooi · ${pdfTrn.name || ''}`, bitLines.length * 13 + 6 + grpLines.reduce((n, w) => n + w.length * 15 + 4, 0));
    doc.setFont(undefined, 'normal'); doc.setFontSize(11); doc.setTextColor(107, 114, 128);
    for (const ln of bitLines) { ensure(13); doc.text(ln, MG, L.y); L.y += 13; }
    if (bitLines.length && grpLines.length) L.y += 6;
    for (let i = 0; i < grpLines.length; i++) {
      doc.setFont(undefined, 'normal'); doc.setFontSize(11);
      doc.setTextColor(...(trnGroups[i][2] ? [23, 23, 23] : [107, 114, 128]));
      for (const ln of grpLines[i]) { ensure(15); doc.text(ln, MG, L.y); L.y += 15; }
      L.y += 4;
    }
    doc.setTextColor(23, 23, 23);
    L.y += 12;
  }

  await pdfMatchBody(doc, L, m);

  L.footer(voetLogo);

  // Eigen (niet-HTML-ge-esc'te) bestandsnaam i.p.v. matchTitle() — die is voor de HTML-<title>
  // en zou HTML-entities (&amp; e.d.) letterlijk in de bestandsnaam laten verschijnen.
  const fileTitle = pdfMatchBestandsnaam(m);
  doc.save(`${fileTitle}.pdf`);
  // Eigen bevestiging i.p.v. te vertrouwen op de (soms afwezige) native downloadmelding van
  // de browser: door de await's hierboven is het korte "rechtstreeks door een tik"-venster
  // van de browser vaak al verstreken tegen dat doc.save() draait, waardoor sommige mobiele
  // browsers (vooral Android Chrome) de download stil uitvoeren zonder eigen meldingsbalk.
  showToast(`PDF gedownload: ${fileTitle}.pdf`, 'ok');
}

// ===================== HELPERS =====================
// De bestandsnaam van een wedstrijd-PDF, zonder extensie. Formaat: datum_thuisploeg_vs_uitploeg,
// zodat een map met PDF's chronologisch sorteert; `deel` schuift er een woord tussen (bv.
// 'wedstrijdplan') voor de andere PDF van dezelfde wedstrijd.
// Het ploeglabel hangt vást aan de eigen ploegnaam (U11IP_Groen), waar die in het paar ook staat:
// speelt de ploeg in twee delen tegelijk tegen dezelfde tegenstander, dan leverden datum +
// ploegnamen anders twee keer exact dezelfde bestandsnaam op, en werd de tweede download
// overschreven of van een "(1)" voorzien.
// Datum zonder streepjes en spaties als underscore (Tims keuze, 29-08-2026): een telefoon kort een
// lange naam af in de downloadlijst, dus hoe korter de naam, hoe meer ervan overblijft om twee
// wedstrijden van dezelfde dag te onderscheiden.
function pdfMatchBestandsnaam(m, deel) {
  const lab = ((m && m.subteam) || '').trim();
  const eigen = tName(m) + (lab ? '_' + lab : '');
  const teg = (m && m.opponent) || '';
  const paar = isAway(m) ? `${teg}_vs_${eigen}` : `${eigen}_vs_${teg}`;
  return [((m && m.date) || '').replace(/-/g, ''), deel, paar].filter(Boolean).join('_')
    .replace(/\s+/g, '_')                 // geen spaties in de bestandsnaam
    .replace(/[\\/:*?"<>|]/g, '-')        // tekens die geen enkel bestandssysteem toelaat
    .replace(/_+/g, '_').replace(/^_|_$/g, '');
}

function esc(s) {
  if (s == null) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
// Escaped voor gebruik binnen een enkel-gequote JS-stringliteral in een inline onclick-attribuut.
function jsq(s) { return esc(String(s == null ? '' : s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")); }
// jsPDF's standaardfonts ondersteunen enkel WinAnsi (CP1252). Tekens daarbuiten (Turks ş/ğ, Pools
// ł/ć, Tsjechisch č/ř, ...) zouden als verkeerde glyphs renderen. We laten alles wat CP1252 wél
// kan (é, ü, ç, ñ, š, ž, œ, ...) ongemoeid en translitereren enkel de rest naar een leesbare
// ASCII-benadering (ş→s, ł→l, ğ→g), i.p.v. een volledig Unicode-font in te bedden (fors qua omvang).
const _CP1252_EXTRA = new Set([...'‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ€']);
const _PDF_TRANSLIT = { 'ł':'l','Ł':'L','đ':'d','Đ':'D','ı':'i','İ':'I','ħ':'h','Ħ':'H','ŧ':'t','Ŧ':'T','ĸ':'k','ŉ':'n','ə':'e' };
function pdfSafe(s) {
  if (s == null) return '';
  return [...String(s)].map(ch => {
    if (ch.codePointAt(0) <= 0xFF || _CP1252_EXTRA.has(ch)) return ch;  // in CP1252 → ongemoeid
    const norm = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');   // accent strippen (ş→s, č→c, ğ→g)
    if (norm && norm.charCodeAt(0) <= 0x7F) return norm;
    return _PDF_TRANSLIT[ch] || '?';
  }).join('');
}

// ===================== INIT =====================
async function init() {
  db = await openDB();
  applyStoredTheme(); applyDark();
  // ?join=TOKEN uit URL opvangen (QR-code flow)
  const joinParam = new URLSearchParams(window.location.search).get('join');
  if (joinParam) {
    localStorage.setItem('voetbal_pending_join', joinParam.trim().toUpperCase());
    window.history.replaceState({}, '', window.location.pathname);
  }
  tornooiLinkOpvangen(); tornooiLinkAfwachten();
  view = 'home';
  // Splash blijft zichtbaar tot auth klaar is; toon spinner na 2 sec als Firebase traag is.
  //
  // DE ONDERGRENS STOND OP TWEE SECONDEN (Tim, 12-10-2026: "kunnen we iets doen aan de opstart van
  // de app op smartphone?"). Die wachttijd gold óók wanneer alles al na een halve seconde klaar was.
  //
  // NIET ZOMAAR NAAR NUL. Tim wil juist de animatie van de app zien ("alles zoveel mogelijk zoals de
  // animatie van de app zelf"), en die duurde 1,4 s: de groene balk loopt vol en daarna verschijnt de
  // naam. Verdween het scherm eerder, dan zag je die animatie nét niet af — erger dan wachten.
  // Daarom is de animatie zélf ingekort (zie splashBar en splashFade in index.html): ze is nu na
  // 750 ms rond. Deze grens ligt daar een haar achter, zodat ze altijd volledig speelt.
  // De spinner houdt zijn eigen tijd van twee seconden aan: dat is het enige moment waarop dit
  // scherm nog iets te melden heeft, namelijk dat de verbinding traag is.
  const SPLASH_MIN_MS = 900;
  let _splashGone = false, _authReady = false, _minTimeDone = false;
  const _doHideSplash = () => {
    if (_splashGone || !_authReady || !_minTimeDone) return;
    _splashGone = true;
    const s = document.getElementById('splash');
    if (s) { s.style.transition = 'opacity .4s ease'; s.style.opacity = '0'; setTimeout(() => s && s.remove(), 420); }
  };
  window._hideSplash = function() { _authReady = true; _doHideSplash(); };
  setTimeout(() => { _minTimeDone = true; _doHideSplash(); }, SPLASH_MIN_MS);
  // De spinner houdt zijn eigen tijd aan: pas ná twee seconden wachten is er iets te melden.
  setTimeout(() => {
    if (!_splashGone) { const sp = document.getElementById('splash-spinner'); if (sp) sp.style.display = 'block'; }
  }, 2000);
  cloudInit();
  // ?v=APP_VERSION zorgt dat de SW-cache automatisch meeloopt met de app-versie (B16):
  // een gewijzigde registratie-URL laat de browser het script als "nieuw" behandelen,
  // zonder dat CACHE in sw.js nog apart handmatig bijgehouden moet worden.
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js?v=' + APP_VERSION).catch(() => {});
  // Offline fallback: als Firebase niet klaar is, splash na 3 sec verbergen
  if (!cloudReady) setTimeout(() => { if (window._hideSplash) window._hideSplash(); }, 3000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && view === 'live' && match) {
      const q = match.quarters[match.quarters.length - 1];
      if (q && q.startTime && !q.pausedAt && !q.endTime) requestWake();
    }
  });
  // Als Firebase niet beschikbaar is (offline), val terug op lokale modus
  if (!cloudReady) {
    if (!setupDone()) { await go('setup', undefined, true); return; }
    const all = await dbAll();
    const live = all.find(m => m.status === 'live');
    if (live) { match = live; view = 'live'; startTimer(); }
    render();
  }
  // Met cloud: onAuthChanged() neemt de flow over zodra Firebase reageert
}
views.beheer = renderBeheer;
views.clubbeheer = renderClubBeheer;
views.clubsadmin = renderClubsAdmin;
views.allusers = renderAllUsers;
views.online = renderOnline;
views.gebruik = renderGebruik;
views.nieuws = renderNieuws;
views.mijnspelers = renderMijnSpelers;
views.spelerkoppel = renderSpelerKoppel;
views.feedbackbeheer = renderFeedbackBeheer;
views.trainerkoppel = renderTrainerKoppel;
views.oudspelers = renderOudSpelers;
views.kijkwedstrijd = viewKijkWedstrijd;
views.teams = renderTeamsList;
views.teamEdit = renderTeamEdit;
views.tournaments = renderTournamentList;
views.tournament = renderTournament;
views.tournamentReport = renderTournamentReport;
views.tournamentNew = renderTournamentNew;
views.prep = renderPrep;
views.new = renderNew;
// Niet aan de wizard beginnen zolang het rooster van de actieve ploeg niet binnen is: stap 1 kiest
// de ploeg uit getTeamsV2() en stap 2 bouwt de pool daaruit één keer op (poolTeamId-guard), dus een
// nog niet gesynct rooster zou een lege of zelfs een verkeerde selectie vastzetten.
function newMatch() {
  if (!canManage()) return;
  if (!rosterReady()) { showToast('Spelers zijn nog aan het laden — probeer het over een paar seconden opnieuw.', 'err'); return; }
  startWizard(); go('new');
}
init();
