// ===================== SEIZOENSSTATISTIEKEN =====================
let statsFilter = 'all', seasonFilter = null;
// null = de gebruiker koos nog niets, dus loadStats bepaalt de standaard (sinds v1.56.0: alle
// wedstrijden). Zie de uitleg daar.
let kindFilter = null; // soort wedstrijd — zie MATCH_KINDS in core.js
// Welke statistieksecties standaard zichtbaar zijn voor kijkers (vóór de beheerder iets kiest).
// De samenvattingskaart bovenaan staat hier niet in — die is altijd publiek.
// ===================== DE SPEELDAG-REGEL =====================
// ÉÉN plek voor "was deze speler die speeldag ergens opgesteld?" (Tims regel, 25-08-2026), gebruikt
// door de statistiekenpagina ÉN het spelerdetail. Die twee hadden elk hun eigen versie, en dat is
// precies hoe uitslagTxt een dode functie werd: een regel op één plek die de schermen niet volgden.
// De regel: wie binnen één dag ervoor of erna in de selectie van eender welke wedstrijd stond — ander
// ploeglabel, andere soort, andere ploeg — was die speeldag opgesteld en mist deze wedstrijd niet.
// Dekt A/B op dezelfde dag, A op zaterdag en B op zondag, en meespelen bij een andere ploeg, zonder
// dat er ergens een speeldag ingevuld moet worden.
// Op BEIDE sleutels indexeren (rosterId én naam): oude wedstrijden en losse spelers hebben geen
// rosterId, en dan zou de match op naam gemist worden.
//
// UITGESTELDE WEDSTRIJDEN (Tim, 27-08-2026). De datumregel dekt niet alles: staat de tweede wedstrijd
// van dezelfde speeldag naar woensdag verschoven, dan liggen de datums te ver uit elkaar. Daarom
// tellen twee wedstrijden óók als dezelfde speeldag wanneer er bij allebei hetzelfde in het veld
// SPEELDAG staat. Enkel binnen dezelfde ploeg, hetzelfde seizoen en dezelfde soort — "speeldag 5" van
// de beker is een andere dag dan "speeldag 5" van de competitie, en de nummering van een andere ploeg
// staat er los van. Is het veld bij één van de twee leeg, dan blijft alleen de datumregel over: er is
// dus niets verplicht in te vullen, het werkt enkel beter wanneer je het wél doet.
function speeldagSleutel(m) {
  // "5", "05" en " 5 " zijn hetzelfde nummer; wie er "Speeldag 5" van maakt, matcht met andere
  // wedstrijden waar hetzelfde staat.
  const nr = String((m && m.matchday) || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/\b0+(\d)/g, '$1');
  if (!nr) return null;
  const seiz = typeof seasonOf === 'function' ? seasonOf(m) : '';
  const soort = typeof matchKindOf === 'function' ? matchKindOf(m) : (m.competition || '');
  return `${m.teamId || ''}|${seiz}|${soort}|${nr}`;
}
// Deelt een lijst wedstrijden op in speeldagen volgens diezelfde regel: binnen één dag van elkaar, of
// hetzelfde ingevulde speeldagnummer. Twee wedstrijden die tegelijk gespeeld worden, zijn zo één
// speeldag — en dus één kans om geselecteerd te worden, niet twee.
//
// HOEVEEL ZO'N SPEELDAG VOOR ÉÉN SPELER WEEGT, staat hier NIET: dat is per speler (zie de telling in
// loadStats). Wie twee wedstrijden van dezelfde speeldag meespeelde, telt 2 van de 2; wie er één
// speelde 1 van de 1; wie er geen speelde 0 van de 1. Zo maakt het niet uit of die twee wedstrijden
// op zaterdag en zondag vallen of op zondag en een uitgestelde woensdag (Tim, 20-09-2026).
function speeldagGroepen(lijst) {
  const items = (lijst || []).filter(m => m && m.date);
  const ouder = items.map((_, i) => i);
  const zoek = i => { while (ouder[i] !== i) { ouder[i] = ouder[ouder[i]]; i = ouder[i]; } return i; };
  const DAG_MS = 86400000;
  const tijd = items.map(m => Date.parse(m.date + 'T00:00:00Z'));
  const sleutel = items.map(speeldagSleutel);
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const zelfdeDag = !isNaN(tijd[i]) && !isNaN(tijd[j]) && Math.abs(tijd[i] - tijd[j]) <= DAG_MS;
      const zelfdeNr = sleutel[i] && sleutel[i] === sleutel[j];
      if (!zelfdeDag && !zelfdeNr) continue;
      const ra = zoek(i), rb = zoek(j);
      if (ra !== rb) ouder[rb] = ra;
    }
  }
  const per = new Map();
  items.forEach((m, i) => { const k = zoek(i); if (!per.has(k)) per.set(k, []); per.get(k).push(m); });
  return [...per.values()].map(ms => ({ matches: ms, maxDatum: ms.map(x => x.date).sort().pop() }));
}
function bouwSpeeldagIndex(alle) {
  const sleutels = (rosterId, name) => [rosterId ? 'r:' + rosterId : null, 'n:' + (name || '').trim().toLowerCase()].filter(Boolean);
  const perSpeler = new Map();      // op welke datums stond hij in een selectie
  const perSpeelNr = new Map();     // en op welke ingevulde speeldagen
  for (const m of (alle || [])) {
    // Een wedstrijd van een tornooi in CONCEPT hoort hier niet in: anders geldt iemand die in zo'n
    // oefentornooi opgesteld stond als "die speeldag elders gespeeld", en mist hij de échte wedstrijd
    // van die dag niet meer. Een concept telt voor niemand mee (zie trnIsConcept in core.js).
    if (!m || !m.date || (typeof matchCancelled === 'function' && matchCancelled(m))) continue;
    if (typeof matchInConceptTornooi === 'function' && matchInConceptTornooi(m)) continue;
    const sd = speeldagSleutel(m);
    for (const p of (m.players || [])) {
      if (p.absent) continue;   // in de selectie staan maar niet komen opdagen is geen speeldag elders
      for (const k of sleutels(p.rosterId, p.name)) {
        if (!perSpeler.has(k)) perSpeler.set(k, new Set());
        perSpeler.get(k).add(m.date);
        if (sd) {
          if (!perSpeelNr.has(k)) perSpeelNr.set(k, new Set());
          perSpeelNr.get(k).add(sd);
        }
      }
    }
  }
  const DAG_MS = 86400000;
  // Neemt een wedstrijd (of, voor oudere aanroepen, enkel een datum). Met de wedstrijd erbij kan ook
  // het speeldagnummer vergeleken worden — zie de uitleg boven speeldagSleutel.
  return (rosterId, name, wedstrijdOfDatum) => {
    const m = (wedstrijdOfDatum && typeof wedstrijdOfDatum === 'object') ? wedstrijdOfDatum : null;
    const datum = m ? m.date : wedstrijdOfDatum;
    const sd = m ? speeldagSleutel(m) : null;
    if (sd) {
      for (const k of sleutels(rosterId, name)) {
        const set = perSpeelNr.get(k);
        if (set && set.has(sd)) return true;
      }
    }
    if (!datum) return false;
    // In UTC rekenen, niet in lokale tijd: `new Date('2026-09-12T00:00:00')` is middernacht híer, en
    // daar een dag bij optellen en dan via toISOString terug naar een datum gaf in de zomertijd
    // opnieuw 2026-09-12 (twee uur eerder in UTC). De zondagwedstrijd viel zo buiten de marge.
    const t = Date.parse(datum + 'T00:00:00Z');
    if (isNaN(t)) return false;
    for (const k of sleutels(rosterId, name)) {
      const set = perSpeler.get(k);
      if (!set) continue;
      for (const off of [-DAG_MS, 0, DAG_MS]) {
        if (set.has(new Date(t + off).toISOString().split('T')[0])) return true;
      }
    }
    return false;
  };
}
// De rijtjes van "Hoe de doelpunten vielen" — op de ploegpagina (loadStats) én op de pagina van één
// speler (loadPlayerDetail), dus hier op één plek. Aantallen en geen percentages (Tims keuze bij het
// ontwerp): bij twintig doelpunten zegt "39%" minder dan "7 van de 18". Het balkje geeft de
// verhouding, en dat volstaat om te zien wat eruit springt.
function wijzeRijen(kaart, kleur) {
  const lijst = Object.entries(kaart).sort((a, b) => b[1] - a[1]);
  if (!lijst.length) return '<p style="color:var(--txt2);font-size:14px">—</p>';
  const top = lijst[0][1] || 1;
  return lijst.map(([w, n]) => `<div class="stat-row"><span style="flex:1">${esc(w)}</span>`
    + `<span style="flex:0 0 90px;height:8px;border-radius:4px;background:var(--bdr);overflow:hidden;margin-right:10px"><span style="display:block;height:100%;width:${Math.round(n / top * 100)}%;background:${kleur}"></span></span>`
    + `<span style="font-weight:800;min-width:24px;text-align:right">${n}</span></div>`).join('');
}
// `goaltypes` staat standaard DICHT voor kijkers: hoe jullie doelpunten vallen en hoe je ze
// tegenkrijgt, is analyse voor de trainer en geen mededeling aan de ouders. Het oogje zet het open.
const STATS_DEFAULT_PUBLIC = { topscorers: true, assists: true, cleansheets: true, minutes: false, fairplay: false, cards: false, positions: false, selected: false, goaltypes: false };
// Beheerder zet een sectie publiek/privé voor kijkers. Opgeslagen in teams/{id}/info/statsPublic
// (leesbaar voor kijkers, schrijfbaar door beheerders). Lokaal meteen bijwerken + herrenderen.
function toggleStatPublic(key) {
  if (!canSeeStats() || !fbdb || !activeTeamId) return;
  const cur = (key in activeStatsPublic) ? !!activeStatsPublic[key] : !!STATS_DEFAULT_PUBLIC[key];
  activeStatsPublic[key] = !cur;
  // Mislukt de write (offline/permissie), draai de lokale flip terug en meld het — anders toont
  // dit toestel de nieuwe stand terwijl kijkers en de volgende sessie de oude zien.
  fbdb.ref('teams/' + activeTeamId + '/info/statsPublic/' + key).set(!cur).catch(() => {
    activeStatsPublic[key] = cur;
    showToast('Zichtbaarheid niet opgeslagen — controleer je verbinding en probeer opnieuw.', 'err');
    if (view === 'stats') loadStats();
  });
  loadStats();
}
function setStatsFilter(v) { statsFilter = v; loadStats(); }
function setSeasonFilter(v) { seasonFilter = v; loadStats(); }
// MATCH_KINDS en matchKindOf staan sinds v0.58.1 in core.js: het kaartje in de lijsten en de filter
// van de wedstrijdenlijst hebben ze ook nodig, en vier losse kopieën van dezelfde drie soorten lopen
// vroeg of laat uit elkaar. Tornooiwedstrijden komen hier nooit langs, die zitten al buiten de
// statistieken.
// null = nog niets gekozen (loadStats bepaalt dan de standaard). Kom je hier vóór dat gebeurde —
// bv. rechtstreeks in een spelerdetail — dan telt alles mee; een niet-gemaakte keuze mag nooit stil
// elke wedstrijd wegfilteren.
function kindMatches(m) { return !kindFilter || kindFilter === 'all' || matchKindOf(m) === kindFilter; }
// ===================== FILTERKNOP (seizoen + soort) =====================
// Sinds v0.58.1 zitten seizoen en soort achter één knop in plaats van als twee losse keuzelijsten
// bovenaan (Tim's keuze). Twee volle-breedte selects duwden de eigenlijke cijfers onder de vouw,
// terwijl je ze zelden wisselt. De knop toont wél altijd wáár je naar kijkt — "2025/2026 ·
// Competitie" — want een statistiek zonder dat kader is misleidend.
function statsFilterLabel() {
  const soort = (kindFilter === 'all') ? 'alle wedstrijden' : (kindFilter === 'other' ? 'andere soort' : kindFilter.toLowerCase());
  return `${seasonFilter || '—'} · ${soort}`;
}
// Een filtertekentje met daarnaast de actieve filters als kaartjes (Tim, 23-08-2026). Zo zie je in
// één oogopslag waar de cijfers over gaan — seizoen en soort staan er altijd, want die twee bepalen
// altijd wat je ziet. Tikken op het teken of op een kaartje opent hetzelfde paneel.
function statsFilterKnopHtml(seasons, heeftComp) {
  const arg = JSON.stringify(seasons || []).replace(/"/g, '&quot;');
  const soort = (!kindFilter || kindFilter === 'all') ? 'Alle wedstrijden' : (kindFilter === 'other' ? 'Andere' : kindFilter);
  const chip = t => `<span class="start-chip on" onclick="modalStatsFilter(${arg})">${esc(t)}</span>`;
  return `<div class="chip-rij">
    <button class="btn btn-pale ml-h" style="flex:none" title="Filter" onclick="modalStatsFilter(${arg})">${icI(IC.filter)} Filter</button>
    ${seasonFilter ? chip(seasonFilter) : ''}${chip(soort)}${statsSubteam !== 'all' ? chip('Ploeg ' + statsSubteam) : ''}${statsSnelSoortHtml(heeftComp)}
  </div>`;
}
// SNELKAARTJE COMPETITIE (Tim, 17-09-2026). De cijfers openen sinds v1.56.0 op ALLE wedstrijden van
// dit seizoen; wie enkel de competitie wil, zet dat hier met één tik om in plaats van via het
// filterpaneel. Staat de filter al op Competitie, dan brengt datzelfde plekje je terug naar alles —
// zo is het kaartje in beide richtingen dezelfde handeling, en niet een knop die maar één kant op
// werkt. Pale (zonder `on`), want dit is geen actieve filter maar een voorstel; de groene kaartjes
// ernaast tonen wél wat er nu geldt.
// Zonder competitiewedstrijden in beeld valt het weg: een snelkaartje naar een leeg scherm is geen
// snelkaartje. Het staat er dus niet in een seizoen dat nog moet beginnen.
function statsSnelSoortHtml(heeftComp) {
  if (kindFilter === 'Competitie') return `<span class="start-chip" onclick="setKindFilter('all')">Alle wedstrijden</span>`;
  return heeftComp ? `<span class="start-chip" onclick="setKindFilter('Competitie')">Competitie</span>` : '';
}
function modalStatsFilter(seasons) {
  const soorten = [['all', 'Alle wedstrijden'], ...MATCH_KINDS.map(k => [k, k]), ['other', 'Andere']];
  const ss = seasons || [];
  openModal(`<h3>${icI(IC.search)} Welke wedstrijden?</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">De cijfers hieronder gelden altijd voor één seizoen en één soort.</p>
    ${ss.length ? `<div class="fg"><label>Seizoen</label>
      <select onchange="setSeasonFilter(this.value);modalStatsFilter(${JSON.stringify(ss).replace(/"/g, '&quot;')})">
        ${ss.map(s => `<option value="${esc(s)}" ${seasonFilter === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
      </select></div>` : ''}
    <div class="fg"><label>Soort wedstrijd</label>
      <select onchange="setKindFilter(this.value);modalStatsFilter(${JSON.stringify(ss).replace(/"/g, '&quot;')})">
        ${soorten.map(([w, l]) => `<option value="${esc(w)}" ${kindFilter === w ? 'selected' : ''}>${esc(l)}</option>`).join('')}
      </select></div>
    ${statsSubteamOpties().length ? `<div class="fg"><label>Ploeglabel</label>
      <select onchange="setStatsSubteam(this.value);modalStatsFilter(${JSON.stringify(ss).replace(/"/g, '&quot;')})">
        <option value="all" ${statsSubteam === 'all' ? 'selected' : ''}>Alle</option>
        ${statsSubteamOpties().map(s => `<option value="${esc(s)}" ${statsSubteam === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
      </select></div>` : ''}
    ${(() => {
      const bron = (_statsBron || []).filter(m => seasonOf(m) === seasonFilter);
      const over = bron.filter(m => kindMatches(m) && (statsSubteam === 'all' || (m.subteam || '').trim() === statsSubteam));
      return `<p style="text-align:center;color:var(--txt2);font-size:12px;margin:2px 0 10px">${over.length} van de ${bron.length} gespeelde ${bron.length === 1 ? 'wedstrijd' : 'wedstrijden'} in dit seizoen${statsFilterActief() ? '' : ' · geen filter actief'}</p>`;
    })()}
    ${statsFilterActief() ? `<button class="btn btn-pale" onclick="wisStatsFilter()">${icI(IC.close)} Filter wissen</button>` : ''}
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
}
// Eén gedeelde keuze voor het seizoensoverzicht én het spelerdetail: wie naar de bekerwedstrijden
// kijkt en dan op een speler tikt, verwacht daar hetzelfde. Het seizoen blijft bewust wél per
// scherm (dat kan legitiem verschillen: een speler heeft niet in elk seizoen gespeeld).
function setKindFilter(v) { kindFilter = v; if (view === 'playerDetail') loadPlayerDetail(); else loadStats(); }
// Label voor de lege staat, zodat "niets te zien" niet als "geen wedstrijden" leest. Verdraagt de
// null-stand (nog niets gekozen): die komt hier normaal niet, maar een label hoort geen scherm te
// laten crashen.
// PLOEGLABEL-FILTER (audit 25-08-2026): de wedstrijdenlijst filtert al op subteam (A/B), de cijfers
// niet — een ploeg die in A én B speelt zag beide altijd samengeteld en kon dat nergens splitsen.
// `_statsBron` is waaruit het paneel zijn keuzes haalt en waarmee het het aantal toont, net zoals
// `_matchFilterBron` bij de wedstrijdenlijst.
let statsSubteam = 'all';
let _statsBron = [];
function setStatsSubteam(v) { statsSubteam = v || 'all'; loadStats(); }
function statsSubteamOpties() {
  return [...new Set((_statsBron || []).map(m => (m.subteam || '').trim()).filter(Boolean))].sort();
}
function statsFilterActief() { return (statsSubteam !== 'all' ? 1 : 0) + ((kindFilter && kindFilter !== 'all') ? 1 : 0); }
function wisStatsFilter() { statsSubteam = 'all'; kindFilter = 'all'; closeModal(); loadStats(); }
function kindLabelLow() { return (!kindFilter || kindFilter === 'all') ? 'alle wedstrijden' : (kindFilter === 'other' ? 'andere soort' : kindFilter.toLowerCase()); }
// In het spelerdetail staat de soort onder de seizoenskiezer, als knop met dezelfde tekst als op de
// statistiekenpagina. Het seizoen zit daar in zijn eigen kiezer, dus dit paneel toont enkel de soort.
function spelerSoortKnopHtml(heeftComp) {
  const soort = (!kindFilter || kindFilter === 'all') ? 'Alle wedstrijden' : (kindFilter === 'other' ? 'Andere' : kindFilter);
  return `<div class="chip-rij">
    <button class="btn btn-pale ml-h" style="flex:none" title="Filter" onclick="modalStatsFilter([])">${icI(IC.filter)} Filter</button>
    <span class="start-chip on" onclick="modalStatsFilter([])">${esc(soort)}</span>${statsSnelSoortHtml(heeftComp)}
  </div>`;
}
// Seizoen van een wedstrijd (Belgisch voetbalseizoen: juli–juni).
// ALLE PLEKKEN DIE IEMAND IN ÉÉN BLOK INGENOMEN HEEFT (Tim, 27-08-2026).
// De statistiek "Posities" telt per blok, niet per wedstrijd — anders zou wie drie kwarten centraal
// achterin stond en het laatste kwart spits speelde, hier als spits staan en verder niets. Dit
// vertrekt van de opstelling bij de START van het blok (playersAtPeriodStart, dezelfde bron als het
// velddiagram) en speelt daarna de wissels en positiewissels van dát blok af, zodat ook een invaller
// zijn plek krijgt. Per speler een verzameling codes: twee keer dezelfde plek in één blok telt één
// keer, twee verschillende plekken tellen allebei.
// Pauzewissels (atBreak) horen bij de overgang en zitten al in de start van het volgende blok.
const _plekkenCache = new WeakMap();
function plekkenInBlok(m, qNum) {
  let perMatch = _plekkenCache.get(m);
  if (!perMatch) { perMatch = new Map(); _plekkenCache.set(m, perMatch); }
  if (perMatch.has(qNum)) return perMatch.get(qNum);
  const uit = new Map();
  perMatch.set(qNum, uit);
  if (typeof playersAtPeriodStart !== 'function') return uit;
  const veld = playersAtPeriodStart(m, qNum).map(p => ({ ...p }));
  const noteer = p => {
    const c = p && spelerGridCode(p);
    if (!c) return;
    if (!uit.has(p.id)) uit.set(p.id, new Set());
    uit.get(p.id).add(c);
  };
  veld.forEach(noteer);
  const inBlok = (m.events || [])
    .filter(e => e.quarterNum === qNum && !e.atBreak && (e.type === 'substitution' || e.type === 'posSwap'))
    .sort((a, b) => (a.gameTimeMs || 0) - (b.gameTimeMs || 0));
  for (const e of inBlok) {
    if (e.type === 'substitution') {
      const idx = veld.findIndex(x => x.id === e.playerOutId);
      const inn = e.playerInId ? (m.players || []).find(x => x.id === e.playerInId) : null;
      if (idx < 0) continue;                       // eenzijdig erbij: geen plek om over te nemen
      if (!inn) { veld.splice(idx, 1); continue; }  // eraf zonder vervanger
      veld[idx] = Object.assign({}, inn, { x: veld[idx].x, y: veld[idx].y, line: veld[idx].line, posNum: veld[idx].posNum, posCodeVeld: veld[idx].posCodeVeld });
      noteer(veld[idx]);
    } else {
      const a = veld.find(x => x.id === e.pA);
      if (!a) continue;
      const b = e.pB ? veld.find(x => x.id === e.pB) : null;
      if (b) {
        const t = { x: a.x, y: a.y, line: a.line, posNum: a.posNum, posCodeVeld: a.posCodeVeld };
        a.x = b.x; a.y = b.y; a.line = b.line; a.posNum = b.posNum; a.posCodeVeld = b.posCodeVeld;
        b.x = t.x; b.y = t.y; b.line = t.line; b.posNum = t.posNum; b.posCodeVeld = t.posCodeVeld;
        noteer(a); noteer(b);
      } else if (e.naarPlek && gridPlek(e.naarPlek)) {
        zetOpGridPlek(a, gridPlek(e.naarPlek), m);
        noteer(a);
      }
    }
  }
  return uit;
}
function seasonOf(m) {
  const d = m.date ? new Date(m.date + 'T00:00:00') : (m.createdAt ? new Date(m.createdAt) : null);
  if (!d || isNaN(d.getTime())) return 'Onbekend';   // geen/ongeldige datum → geen "NaN/NaN"-seizoen
  const y = d.getFullYear(), start = d.getMonth() >= 6 ? y : y - 1;
  return `${start}/${start + 1}`;
}
// ÉÉN SPELER, ÉÉN RIJ — OOK NA "SPELERS DOORSCHUIVEN" (Tim, 28-11-2026). De statistieken groeperen op
// rosterId (het kernkenmerk), maar doorschuiven geeft een speler een NIEUW kernkenmerk in de nieuwe
// ploeg en houdt enkel zijn globalId. Morris Van Speybroeck speelde als gast bij U10IP met zijn oude
// U9P-kenmerk; na het doorschuiven was hij bij U10IP een nieuw kenmerk, en die gastwedstrijden telden
// niet bij zijn U10IP-rij maar stonden er los naast.
// Deze functie geeft de wedstrijden van één ploeg (op een KOPIE, de opgeslagen wedstrijden blijven
// ongemoeid) voor elke speler met een globalId hetzelfde rosterId: dat van zijn huidige plek in de kern
// van die ploeg, en anders het eerste dat in haar wedstrijden voorkomt. Zonder globalId, of zonder
// rosterId, verandert er niets. Matches van andere ploegen blijven zoals ze zijn, want de blokken
// "Ook gastspeler bij" en "Eigen ploeg" in het spelerdetail zoeken die juist op hun oorspronkelijk kenmerk.
// Afwezigen (NB) dragen geen globalId; die volgen via het kenmerk-naar-globalId dat de spelers van
// dezelfde ploeg verraden.
function rosterIdsSamenvoegen(all, teamNaam) {
  const inScope = m => m && (!teamNaam || m.teamName === teamNaam) && (m.players || []).some(p => p && p.globalId && p.rosterId);
  if (!(all || []).some(inScope)) return all;
  const kernVan = m => (m.teamId && kernById(m.teamId)) || getTeamsV2().find(t => t.name === m.teamName) || null;
  const doel = new Map();       // ploeg|globalId -> rosterId
  const ridNaarG = new Map();   // ploeg|rosterId -> globalId
  const sleutel = (m, x) => (m.teamName || '') + '|' + x;   // altijd op naam: niet elke wedstrijd heeft een teamId
  const oudNaarNieuw = new Map(); // ploeg|rosterId -> canoniek rosterId
  const volgorde = all.filter(inScope).sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.createdAt || 0) - (b.createdAt || 0));
  for (const m of volgorde) {
    const kern = kernVan(m);
    (kern ? (kern.players || []) : []).forEach(r => { if (r.globalId && r.id && !doel.has(sleutel(m, r.globalId))) doel.set(sleutel(m, r.globalId), r.id); });
    for (const p of m.players) {
      if (!p || !p.globalId || !p.rosterId) continue;
      if (!doel.has(sleutel(m, p.globalId))) doel.set(sleutel(m, p.globalId), p.rosterId);
      ridNaarG.set(sleutel(m, p.rosterId), p.globalId);
    }
  }
  for (const [sl, g] of ridNaarG) {
    const [ploeg, rid] = [sl.slice(0, sl.indexOf('|')), sl.slice(sl.indexOf('|') + 1)];
    const d = doel.get(ploeg + '|' + g);
    if (d && d !== rid) oudNaarNieuw.set(sl, d);
  }
  if (!oudNaarNieuw.size) return all;
  return all.map(m => {
    if (!m || (teamNaam && m.teamName !== teamNaam)) return m;
    const nieuw = rid => (rid && oudNaarNieuw.get(sleutel(m, rid))) || rid;
    const raakt = (m.players || []).some(p => p && p.rosterId && nieuw(p.rosterId) !== p.rosterId)
      || (m.absentPlayers || []).some(a => a && typeof a === 'object' && a.rosterId && nieuw(a.rosterId) !== a.rosterId);
    if (!raakt) return m;
    return Object.assign({}, m, {
      players: (m.players || []).map(p => (p && p.rosterId && nieuw(p.rosterId) !== p.rosterId) ? Object.assign({}, p, { rosterId: nieuw(p.rosterId) }) : p),
      absentPlayers: (m.absentPlayers || []).map(a => (a && typeof a === 'object' && a.rosterId && nieuw(a.rosterId) !== a.rosterId) ? Object.assign({}, a, { rosterId: nieuw(a.rosterId) }) : a),
    });
  });
}
async function loadStats() {
  const all0 = await dbAll();
  // In de cloud is de actieve ploeg de enige die telt (zie statsFilter hieronder); anders alles.
  const all = rosterIdsSamenvoegen(all0, cloudReady ? (teamNames[activeTeamId] || null) : null);
  const el = document.getElementById('stats-content');
  if (!el) return;
  const teams = [...new Set(all.map(m => m.teamName).filter(Boolean))].sort();
  // De lokale matches-store is niet per ploeg gescheiden (zie cleanupOrphanMatches in core.js) —
  // dus ook binnen een ploeg altijd expliciet filteren op de actieve ploeg, anders lekt de cache
  // van een andere ploeg op dit toestel mee in de statistieken.
  // Zoals loadHome()/loadMatches(): in de cloud altijd op de actieve ploeg filteren, nooit blind
  // 'all'. Is de naam nog niet gekend (net na refresh) of heeft de actieve ploeg nog geen eigen
  // wedstrijden in de cache, dan UNKNOWN_TEAM_FILTER (toont niets) i.p.v. de stats van een andere
  // ploeg op dit toestel te tonen.
  if (cloudReady) statsFilter = teamNames[activeTeamId] || UNKNOWN_TEAM_FILTER;
  else if (statsFilter !== 'all' && !teams.includes(statsFilter)) statsFilter = 'all';
  // Seizoenslijst uit dezelfde set als de stats zelf (afgewerkt, geen tornooi, actieve ploeg) —
  // anders staan er seizoenen van andere ploegen of geplande wedstrijden in de dropdown. En
  // 'Onbekend' (wedstrijd zonder datum) hoort achteraan, niet als default bovenaan: door de
  // alfabetische sort ('O' > cijfers) werd één datumloze wedstrijd anders het standaardseizoen
  // en leek de statistiekenpagina leeg.
  const candidates = all.filter(m => m.status === 'done' && !m.tournamentId && (statsFilter === 'all' || m.teamName === statsFilter));
  const seasons = [...new Set(candidates.map(seasonOf))].sort().reverse();
  const _unkIdx = seasons.indexOf('Onbekend');
  if (_unkIdx >= 0) { seasons.splice(_unkIdx, 1); seasons.push('Onbekend'); }
  // Geen "alle seizoenen" meer: spelers uit oudere wedstrijden (zonder rosterId, gematcht op
  // naam) en nieuwere wedstrijden (mét rosterId) kwamen anders dubbel in de lijst terecht, zie
  // getp() hieronder. Standaard het meest recente seizoen met een wedstrijd.
  if (!seasonFilter || !seasons.includes(seasonFilter)) seasonFilter = seasons[0] || null;
  // De seizoenskiezer staat er ook bij één seizoen (zelfde balk als in het spelerdetail): deze
  // cijfers gelden ALTIJD voor één seizoen, dus zonder die regel lijken ze over alles te gaan.
  // Bij één gespeelde wedstrijd in juni springt de pagina straks stil naar het nieuwe seizoen
  // zodra de eerste augustuswedstrijd afgewerkt is — dan moet zichtbaar zijn wélk seizoen je ziet.
  // Tornooiwedstrijden tellen niet mee in de algemene statistieken (zelfde aanpak als de "Wedstrijden"-lijst).
  // De soortfilter zit bewust NIET in `candidates` hierboven: de seizoenslijst mag niet verspringen
  // (of verdwijnen) omdat je even op "Beker" filtert — dan kon je niet meer terug van seizoen wisselen.
  // STANDAARD OP ALLE WEDSTRIJDEN (Tim, 17-09-2026; was sinds 23-08-2026 "Competitie"). Je opent de
  // cijfers om te zien wat je ploeg gedaan heeft, en dat is alles wat ze gespeeld heeft — een
  // oefenmatch of een bekeravond hoort daar niet stil buiten te vallen zonder dat je erom vroeg.
  // Wie enkel de competitie wil, staat één tik ver: `statsSnelSoortHtml` zet het kaartje klaar.
  // Enkel de EERSTE keer: zodra je zelf iets kiest, blijft die keuze staan zolang de app open is.
  if (kindFilter === null) kindFilter = 'all';
  _statsBron = candidates;
  // Voor het snelkaartje: heeft dit seizoen überhaupt competitiewedstrijden? Bewust op `candidates`
  // (dus vóór de soort- en ploeglabelfilter), anders verdwijnt het kaartje net wanneer je het nodig
  // hebt — namelijk terwijl je op een andere soort staat te kijken.
  const heeftComp = candidates.some(m => seasonOf(m) === seasonFilter && matchKindOf(m) === 'Competitie');
  const list = candidates.filter(m => seasonOf(m) === seasonFilter && kindMatches(m)
    && (statsSubteam === 'all' || (m.subteam || '').trim() === statsSubteam));
  // ZEG HET WANNEER ER WEDSTRIJDEN BUITEN VALLEN (audit 25-08-2026). `candidates` eist status 'done',
  // dus een wedstrijd waarvan de dag voorbij is maar die nooit afgesloten werd, telt nergens mee. Het
  // beginscherm heeft daar een eigen melding voor; hier stond niets, en dan is "Gespeeld: 12" naast
  // een kalender met 14 gespeelde wedstrijden het soort verschil waar iemand een uur naar zoekt.
  const nietAfgesloten = (typeof matchNietAfgesloten === 'function')
    ? all.filter(m => !m.tournamentId && (statsFilter === 'all' || m.teamName === statsFilter)
        && matchNietAfgesloten(m) && seasonOf(m) === seasonFilter && kindMatches(m)).length
    : 0;
  const nietAfgeslotenRegel = nietAfgesloten
    ? `<p style="font-size:12px;color:var(--org2,#b45309);margin:-4px 0 10px">${icI(IC.warn)} ${nietAfgesloten === 1 ? '1 wedstrijd is' : nietAfgesloten + ' wedstrijden zijn'} nooit afgesloten en ${nietAfgesloten === 1 ? 'telt' : 'tellen'} hier niet mee. Sluit ${nietAfgesloten === 1 ? 'ze' : 'ze allemaal'} af via het startscherm.</p>`
    : '';
  // Enkel bij meer dan één ploeg op dit toestel — zie dezelfde afweging in loadMatches.
  const filterBar = `${(!cloudReady && teams.length > 1) ? `<div class="filterbar"><select onchange="setStatsFilter(this.value)">
      <option value="all" ${statsFilter==='all'?'selected':''}>Alle ploegen</option>
      ${teams.map(t => `<option value="${esc(t)}" ${statsFilter===t?'selected':''}>${esc(t)}</option>`).join('')}
    </select></div>` : ''}${candidates.length ? statsFilterKnopHtml(seasons, heeftComp) : ''}`;
  if (!list.length) {
    const leeg = kindFilter === 'all'
      ? 'Nog geen wedstrijden.'
      : `Geen wedstrijden van soort "${esc(kindLabelLow())}" in seizoen ${esc(seasonFilter || '')}.`;
    el.innerHTML = filterBar + `<div class="empty"><div class="ei">${IC.chart}</div><p>${leeg}</p></div>`; return;
  }
  // Oudste eerst verwerken, zodat de weergavenaam van een speler steeds de meest recente is (bv. na een naamscorrectie).
  const sortedList = [...list].sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.createdAt || 0) - (b.createdAt || 0));
  let w = 0, d = 0, l = 0, gf = 0, ga = 0, cleanSheets = 0;
  // Hoeveel wedstrijden zonder uitslag? Die tellen wél bij Gespeeld maar niet bij W/G/V, dus zonder
  // dit getal tellen de drie vakjes niet op tot de noemer erboven en lijkt het scherm te rekenen
  // zoals het niet rekent (Tim, 17-10-2026: "10 gespeeld, 0 gelijk, 5 gewonnen, 3 verloren maar dat
  // telt dus niet op"). Het spelersblad zegt dit al bij zijn eigen W/G/V; de ploegpagina niet.
  let zonderUitslag = 0;
  let reeksen = 0, reeksenGewonnen = 0;   // strafschoppenreeksen (zie m.shootout in core.js)
  let gemetenAantal = 0;                  // wedstrijden met geregistreerde speeltijd — zie clean sheets
  const pl = {};
  // Groepeert op rosterId wanneer beschikbaar (stabiel over naamswijzigingen heen), anders op naam (oude matches, gasten).
  const getp = (rosterId, name, num) => {
    const nm = (name || 'Speler').trim();
    const k = rosterId || nm;
    // `absent` blijft de som (het spelerdetail rekent erop); daarnaast apart geteld (Tims keuze,
    // 25-08-2026): `nb` = vooraf afgemeld / niet beschikbaar, `noshow` = wél in de selectie maar niet
    // komen opdagen. "3× afgemeld, 1× niet komen opdagen" is voor een trainer een ander gesprek.
    const r = pl[k] || (pl[k] = { name: nm, rosterId: rosterId || null, number: num || '', goals: 0, assists: 0, ms: 0, yc: 0, rc: 0, mp: 0, cs: 0, squad: 0, timed: 0, fMs: 0, fTimed: 0, absent: 0, nb: 0, noshow: 0, lines: {}, plekken: {} });
    if (name) r.name = nm;
    if (num) r.number = num;
    return r;
  };
  // Onbekende speler-id's (speler achteraf uit de wedstrijd verwijderd) leveren null op i.p.v.
  // over alle wedstrijden samen te klonteren in één "?"-rij die in Topschutters kan opduiken.
  const getpById = (m, id) => { const p = m.players.find(x => x.id === id); if (p) return getp(p.rosterId, p.name, p.number); const nm = pName(m, id); return (nm && nm !== '?') ? getp(null, nm) : null; };
  // 2b (A/B-ploegen): wie op een bepaalde dag in de selectie van eender welke wedstrijd van deze
  // ploeg stond, mag voor die dag niet als afwezig geteld worden — anders drukt een ✗ bij ploeg A
  // het selectiepercentage terwijl de speler tegelijk bij ploeg B meespeelde. Sleutel = speler+datum.
  // A/B-correctie: wie op een dag geselecteerd was, mag die dag niet als afwezig tellen. Op BEIDE
  // sleutels indexeren (rosterId én naam), zodat het ook klopt als het ene record wél een rosterId
  // heeft en het andere niet (oude string-absents / losse spelers) — anders miste die match.
  // DE SPEELDAG-REGEL (Tims keuze, 25-08-2026). De oude correctie keek enkel naar dezelfde DATUM en
  // enkel binnen deze lijst (dus deze ploeg, dit seizoen, deze soort). Drie gevallen vielen er
  // buiten: de helft van de spelers in ploeglabel A en de andere helft in B, diezelfde verdeling met
  // A op zaterdag en B op zondag, en een speler die meedoet bij een ándere ploeg. Nu geldt: wie
  // binnen één dag ervoor of erna in de selectie van eender welke wedstrijd stond, was die speeldag
  // opgesteld en mist deze wedstrijd niet. Zo hoeft er nergens een speeldag ingevuld te worden.
  const opDezelfdeSpeeldagElders = bouwSpeeldagIndex(all);
  // Tellers voor het blok "Hoe de doelpunten vielen" — gevuld in de eventlus verderop.
  const wijzeVoor = {}, wijzeTegen = {};
  const wijzeTot = { voor: 0, tegen: 0 }, wijzeMet = { voor: 0, tegen: 0 };
  // Kaarten voor de staf, apart van de spelers — zie de eventlus verderop. Gegroepeerd op het LABEL
  // (de naam uit de wedstrijdinfo plus de rol, zie stafLabel in core.js): staat er bij de ene
  // wedstrijd een andere trainer dan bij de andere, dan krijgt elke naam zijn eigen regel in plaats
  // van op één hoop te belanden.
  const stafKaarten = {};   // label -> { naam, yc, rc }
  // Hoeveel wedstrijden leveren hun speelminuten uit het PLAN? Nodig voor de regel onder de
  // speelminuten: gepland is niet gemeten, en dat hoort erbij te staan zolang het zo is.
  let planWedstrijden = 0;
  // AFGEMELD TELT PER SPEELDAG, NIET PER WEDSTRIJD (Tim, 07-11-2026). Wie zich afmeldt voor twee
  // wedstrijden die op dezelfde dag vallen (twee ploegen tegelijk, of een uitgestelde wedstrijd met
  // hetzelfde speeldagnummer), was één keer afgemeld — hij kon er één dag niet bij zijn. Het percentage
  // rekende al zo (dagenGemist, hieronder); enkel de teller "N× afgemeld" telde per wedstrijd en gaf 2.
  // Zelfde indeling in speeldagen als dat percentage: speeldagGroepen.
  const dagVanWedstrijd = new Map();
  speeldagGroepen(sortedList).forEach((g, i) => g.matches.forEach(x => dagVanWedstrijd.set(x, i)));
  const afgemeldOpDag = new Set();
  for (const m of sortedList) {
    // GESPEELD ZONDER UITSLAG (v1.6.0): telt mee in het aantal gespeelde wedstrijden — daarvoor
    // staat ze in deze lijst — maar levert geen doelpunten en geen W/G/V. Zonder deze uitzondering
    // zou ze als 0-0 gelijkspel meegeteld worden, want dat is wat er in de gegevens staat.
    if (!geenUitslag(m)) {
      gf += m.scoreUs; ga += m.scoreThem;
      // Een gewonnen strafschoppenreeks telt als winst (matchResultaat in core.js). De doelpunten
      // hierboven blijven die van de wedstrijd zelf — een strafschop uit de reeks is geen doelpunt.
      { const r = matchResultaat(m); if (r === 'W') w++; else if (r === 'V') l++; else d++; }
      if (heeftShootout(m)) { reeksen++; if (shootoutWinnaar(m) === 'us') reeksenGewonnen++; }
    } else if (forfaitVan(m)) {
      // Een forfait ZONDER score is wél een uitslag (Tim, 30-11-2026): winst of verlies, geen doelpunten, en niet "zonder uitslag".
      if (forfaitVan(m) === 'them') w++; else l++;
    } else zonderUitslag++;
    const mins = calcMinutes(m);
    // Zelfde regel als in het tornooiverslag: een wedstrijd zonder geregistreerde speeltijd ("Snel
    // resultaat") telt wél als selectie, maar niet als noemer voor de fair-play-gemiddelden.
    const gemeten = getGameTimeMs(m) > 0;
    // (Van v1.8.0 tot v1.22.0 kon een afgesloten wedstrijd met een kwartverdeling in het plan hier
    // ook minuten leveren. Sinds Tims regel van 29-08-2026 niet meer — zie calcMinutes in
    // views-account.js — dus is een wedstrijd met gelopen klok weer de enige bron van speeltijd, en
    // ook de enige noemer voor de fair-play-gemiddelden.)
    //
    // SINDS v2.12.0 KOMT ER EEN TWEEDE BRON BIJ, maar enkel wanneer jij ze zelf aanvinkt bij het
    // afsluiten: de minuten van het wedstrijdplan. Die tellen mee — ook als noemer, anders zou zo'n
    // wedstrijd ieders fair-play-gemiddelde verdunnen terwijl er wél speeltijd geregistreerd staat.
    // Dat ze gepland zijn en niet gemeten, staat bij elk scherm waar ze verschijnen; zie planMinutenAan
    // in core.js en de regel onder de speelminutenlijst hieronder.
    const uitPlan = typeof planMinutenAan === 'function' && planMinutenAan(m);
    const heeftMinuten = gemeten || uitPlan;
    if (uitPlan) planWedstrijden++;
    // ALLEEN GEMETEN WEDSTRIJDEN (audit 25-08-2026). De ploegteller nam élke wedstrijd zonder
    // tegendoel mee, ook een "Snel resultaat" — maar de keeperregels eisen ms > 0, wat bij een
    // snelinvoer nooit waar is. Op dezelfde kaart stond dan "Ploeg 3/8" met keeperrijen die samen op
    // 2 kwamen, zonder uitleg. Nu dezelfde grens voor beide, en de noemer is het aantal wedstrijden
    // waarin er speeltijd bijgehouden is (`gemetenAantal`).
    // Ook hier telt een wedstrijd zonder uitslag niet mee — noch in de teller, noch in de noemer.
    if (gemeten && !geenUitslag(m)) { gemetenAantal++; if (m.scoreThem === 0) cleanSheets++; }
    for (const p of (m.players || [])) {
      // Reden "speelt elders" (weggeroepen naar de tweede wedstrijd van dezelfde ploeg, die op
      // hetzelfde uur loopt): hij voetbalde wel degelijk, alleen niet hier. Dus geen gemiste
      // wedstrijd én geen selectie met 0 minuten. Zelfde regel als bij een NB'er met die reden, en
      // net als daar vóór getp(), zodat deze wedstrijd hem ook geen lege regel bezorgt.
      if (p.absent && p.absentReason === 'elders') continue;
      const r = getp(p.rosterId, p.name, p.number); const ms = mins[p.id] ? mins[p.id].ms : 0;
      // EEN GASTSPELER HEEFT GEEN SELECTIEPERCENTAGE (Tim, 12-12-2026): hij hoort niet bij deze ploeg, dus "in hoeveel speeldagen zat hij in de selectie" slaat
      // nergens op — één keer meespelen zette hem op 100% en elke speeldag daarna telde als gemist. We onthouden of hij ooit als eigen speler voorkwam.
      if (p.guest) r.gast = true; else r.eigen = true;
      // No-show ("Niet aanwezig" tijdens de wedstrijd): telt als afwezig, niet als geselecteerd —
      // anders staat hij bovenaan Fair-play met 0' alsof de trainer hem geen kansen gaf, terwijl
      // hij zelf niet kwam opdagen. (selectedOnDate hierboven bevat hem wél, zodat een ✗ bij een
      // A/B-tegenhanger op dezelfde dag niet dubbel als afwezig telt.)
      if (p.absent) { r.absent++; r.noshow++; continue; }
      r.squad++;
      if (heeftMinuten) r.timed++;
      // Vertrokken of onderweg bijgekomen (Tims keuze, 25-08-2026): die wedstrijd telt gewoon mee,
      // maar het wordt bij zijn naam gezet. Zo'n speler heeft weinig minuten bij een volle wedstrijd
      // en klom daardoor naar de top van "Fair-play · minste speeltijd" — de lijst die juist moet
      // tonen wie meer kansen verdient. Nu zie je waarom zijn gemiddelde laag is.
      // VERTROKKEN TELT NIET MEE VOOR FAIR PLAY (Tim, 14-11-2026): wie ziek werd tijdens de opwarming
      // en in minuut 1 naar huis ging, kreeg 0 minuten en trok zijn eigen gemiddelde omlaag, terwijl
      // de trainer hem niets te verwijten valt. Zijn minuten blijven wél gewoon bij de speelminuten
      // (r.ms) staan; enkel de fair-play-gemiddelden rekenen met fMs/fTimed, zonder die wedstrijd.
      const weg = typeof isVertrokken === 'function' && isVertrokken(m, p.id);
      if (weg) r.vertrok = (r.vertrok || 0) + 1;
      else if (heeftMinuten) { r.fTimed++; r.fMs += ms; }
      if (p.addedDuringMatch) r.bijgekomen = (r.bijgekomen || 0) + 1;
      // Per PLEK bijhouden (CAM, RM, LCV …) en de linie erbij als samenvatting. "Middenveld 9×" zegt een
    // trainer niets; "CAM 5× · CM 3× · RM 1×" wel. Voor wedstrijden van vóór v0.34.0 bestaat de code
    // nog niet — spelerGridCode leidt ze dan af uit lijn + x/y, wat een benadering is op een rooster
    // van 26 plekken maar het seizoen wél leesbaar houdt.
    if (ms > 0) {
      r.mp++;
      // PER BLOK TELLEN, NIET ÉÉN KEER PER WEDSTRIJD (audit 25-08-2026). p.x/p.y is de plek waar hij
      // bij het EINDSIGNAAL stond — die wordt bij elke wissel en positiewissel overschreven. Wie drie
      // kwarten centraal achterin stond en het laatste kwart spits speelde, stond hier als spits, één
      // keer. Het opschrift belooft "hoe vaak per plek", en die gegevens bestaan: playersAtPeriodStart
      // geeft per blok wie waar begon. Lukt dat niet (oude wedstrijd zonder blokken), dan valt het
      // terug op de eindpositie zoals voorheen.
      // OOK WIE TIJDENS EEN BLOK INVALT (Tims vraag, 27-08-2026). Tot nu keek dit enkel naar de
      // opstelling bij de START van elk blok. Wie er tijdens een kwart inkwam, telde voor dat kwart
      // niet mee — en dat is net de speler die het minst speelt en het minst zichtbaar is. Nu levert
      // plekkenInBlok álle plekken die iemand in dat blok ingenomen heeft, één keer per plek: stond
      // hij aan de aftrap op CAM en schoof hij later naar CM, dan telt dat blok voor allebei.
      let geteld = false;
      for (const q of (m.quarters || [])) {
        if (!q || !q.num) continue;
        const codes = plekkenInBlok(m, q.num).get(p.id);
        if (!codes || !codes.size) continue;
        for (const c of codes) {
          r.plekken[c] = (r.plekken[c] || 0) + 1;
          const lijn = (gridPlek(c) || {}).line;
          if (lijn) r.lines[lijn] = (r.lines[lijn] || 0) + 1;
          geteld = true;
        }
      }
      if (geteld) { /* per blok geteld */ } else {
      r.lines[p.line] = (r.lines[p.line] || 0) + 1;
      const code = spelerGridCode(p);
      if (code) r.plekken[code] = (r.plekken[code] || 0) + 1;
      }
    }
      r.ms += ms;
      // keeperByQ (per-kwart bijgehouden, zie syncKeeper()) i.p.v. de eind-positie: anders krijgt
      // bij een keeperwissel tijdens de wedstrijd de verkeerde speler het clean-sheet-krediet.
      const wasKeeper = m.keeperByQ && Object.keys(m.keeperByQ).length ? wasKeeperAtAll(m, p.id) : p.line === 'Doel';
      // GEEN CLEAN SHEET ZONDER UITSLAG (v1.8.0). `scoreThem` staat bij zo'n wedstrijd op 0 omdat er
      // niets ingevuld is, niet omdat er niets tegen viel — je wéét eenvoudigweg niet of er
      // tegengescoord is. Zonder deze controle kreeg de keeper er een clean sheet bij terwijl de
      // ploegteller eronder op 0/0 bleef staan, want die telt alleen gemeten wedstrijden.
      if (ms > 0 && wasKeeper && m.scoreThem === 0 && !geenUitslag(m)) r.cs++;  // clean sheet voor de keeper
    }
    for (const a of (m.absentPlayers || [])) {
      const ab = typeof a === 'string' ? { name: a, rosterId: null } : a;
      if (opDezelfdeSpeeldagElders(ab.rosterId, ab.name, m)) continue; // die speeldag elders opgesteld → niet afwezig
      // Reden "speelt elders": de speler voetbalde wel, alleen bij een ploeg buiten deze
      // statistieken. Dat is dus geen gemiste wedstrijd — zelfde gedachte als de A/B-correctie
      // hierboven, maar dan handmatig aangegeven omdat die wedstrijd hier niet in de lijst zit.
      if (ab.reason === 'elders') continue;
      // Al afgemeld gerekend op deze speeldag (zie dagVanWedstrijd hierboven)? Dan niet nog eens.
      const dagSleutel = (ab.rosterId || (ab.name || 'Speler').trim()) + '|' + (dagVanWedstrijd.has(m) ? dagVanWedstrijd.get(m) : 'm:' + m.id);
      if (afgemeldOpDag.has(dagSleutel)) continue;
      afgemeldOpDag.add(dagSleutel);
      const r = getp(ab.rosterId, ab.name); r.absent++; r.nb++;
    }
    // De tweede gele die rood werd, telt NIET als gele kaart (Tims keuze, 17-10-2026): zo sluit de
    // telling aan bij een schorsingstelling, waar de uitsluiting de kaarten van die wedstrijd
    // vervangt. De rode telt wél. Zie tweedeGeelIds in core.js.
    const opgegaan = tweedeGeelIds(m);
    for (const e of m.events) {
      let r;
      // HOE DE DOELPUNTEN VIELEN (Tim, 27-09-2026) — het veld `wijze`, zie GOAL_WIJZEN in core.js.
      // In dezelfde lus als de rest, zodat er geen tweede doorloop over alle wedstrijden bijkomt.
      // Een owngoal telt aan de kant waar hij de score veranderde — dezelfde regel als overal elders.
      //
      // STRAFSCHOPPEN TELLEN HIER WÉL MEE (Tim, 27-09-2026: "niet bij het lijstje van een doelpunt,
      // maar wel bij de statistieken van hoe er gescoord wordt"). Ze krijgen geen keuze in het
      // goal-venster — een strafschop zegt zelf hoe hij viel — maar juist daardoor weet de app het
      // altijd, en dan hoort hij als eigen regel in dit overzicht. Hij telt dus ook als "ingevuld":
      // er valt niets meer aan te vullen. Een GEMISTE strafschop is geen doelpunt en blijft er buiten.
      // OWNGOALS KRIJGEN ÉÉN EIGEN REGEL, net als een strafschop (Tim, 09-10-2026) — zie
      // WIJZE_OWNGOAL in core.js. Tot hier telden ze enkel mee in de noemer: wie geen woordje aantikte
      // zag zijn owngoal nergens terug, en de voetnoot rekende hem bij "nog niet ingevuld" terwijl er
      // niets in te vullen valt. Een aangetikt woordje op een owngoal weegt dus niet meer mee in dit
      // lijstje; het blijft gewoon bij het doelpunt in het wedstrijdverslag staan.
      if (e.type === 'goal_us') { wijzeTot.voor++; if (e.wijze) { wijzeMet.voor++; wijzeVoor[e.wijze] = (wijzeVoor[e.wijze] || 0) + 1; } }
      if (e.type === 'own_goal_them') { wijzeTot.voor++; wijzeMet.voor++; wijzeVoor[WIJZE_OWNGOAL] = (wijzeVoor[WIJZE_OWNGOAL] || 0) + 1; }
      if (e.type === 'penalty_us' && e.scored) { wijzeTot.voor++; wijzeMet.voor++; wijzeVoor[WIJZE_PENALTY] = (wijzeVoor[WIJZE_PENALTY] || 0) + 1; }
      if (e.type === 'penalty_them' && e.scored) { wijzeTot.tegen++; wijzeMet.tegen++; wijzeTegen[WIJZE_PENALTY] = (wijzeTegen[WIJZE_PENALTY] || 0) + 1; }
      if (e.type === 'goal_them') { wijzeTot.tegen++; if (e.wijze) { wijzeMet.tegen++; wijzeTegen[e.wijze] = (wijzeTegen[e.wijze] || 0) + 1; } }
      if (e.type === 'own_goal') { wijzeTot.tegen++; wijzeMet.tegen++; wijzeTegen[WIJZE_OWNGOAL] = (wijzeTegen[WIJZE_OWNGOAL] || 0) + 1; }
      if (e.type === 'goal_us' && e.playerId) { if ((r = getpById(m, e.playerId))) r.goals++; if (e.assistId && (r = getpById(m, e.assistId))) r.assists++; }
      if (e.type === 'penalty_us' && e.scored && e.playerId && (r = getpById(m, e.playerId))) r.goals++;  // strafschopdoelpunt telt mee
      if (e.type === 'yellow_card' && e.playerId && !opgegaan.has(e.id) && (r = getpById(m, e.playerId))) r.yc++;
      if (e.type === 'red_card' && e.playerId && (r = getpById(m, e.playerId))) r.rc++;
      // KAARTEN VOOR DE STAF (Tim, 04-10-2026: "bij de statistieken ontbreekt ook een lijstje
      // kaarten"). Ze hangen aan geen enkele speler, dus ze kwamen in geen enkele spelersrij terecht —
      // en omdat het lijstje alleen verschijnt wanneer er een speler met een kaart is, bleef het bij
      // een kaart voor de trainer helemaal weg. Apart geteld, want ze hóren bij geen speler.
      if (e.type === 'yellow_card_trainer' || e.type === 'red_card_trainer') {
        const label = stafLabel(e, m);
        const s = stafKaarten[label] || (stafKaarten[label] = { naam: label, yc: 0, rc: 0 });
        if (e.type === 'red_card_trainer') s.rc++; else s.yc++;
      }
    }
  }
  const players = Object.values(pl);
  const pDetTeam = statsFilter !== 'all' ? statsFilter : '';
  const isMgr = canSeeStats();
  // Zichtbaarheid per sectie: beheerders zien alles + een oog-toggle per sectie; kijkers (en een
  // beheerder in viewerMode) zien enkel de publieke secties. Keuze staat in teams/{id}/info/statsPublic.
  const sp = activeStatsPublic || {};
  const isPub = k => (k in sp) ? !!sp[k] : !!STATS_DEFAULT_PUBLIC[k];
  let hiddenCount = 0;
  const eyeCtrl = k => { if (!isMgr) return ''; const pub = isPub(k); return `<span class="stat-eye${pub ? '' : ' off'}" title="${pub ? 'Zichtbaar voor kijkers — klik om te verbergen' : 'Verborgen voor kijkers — klik om te tonen'}" onclick="event.preventDefault();event.stopPropagation();toggleStatPublic('${k}')">${icI(pub ? IC.eye : IC.eyeOff)}</span>`; };
  // Open/dicht-stand van de secties overleven een her-render (bv. na een oog-toggle) — anders
  // klapt elke klik op een oogje alle openstaande secties dicht.
  const _openSecs = new Set([...el.querySelectorAll('details.stat-acc[data-sk][open]')].map(d => d.dataset.sk));
  // De kop wordt een kaartje: het icoon in een cirkel, de naam, en een eventuele uitleg tussen haakjes ("(hoe vaak per plek)") klein eronder.
  const kaartKop = s => {
    const m = s.match(/^<span class="ic-i">([\s\S]*?)<\/span>\s*([\s\S]*)$/);
    if (!m) return s;
    let titel = m[2], sub = '';
    const sm = titel.match(/\s*<span style="font-weight:400[^>]*>\(([\s\S]*?)\)<\/span>\s*$/);
    if (sm) { sub = sm[1]; titel = titel.slice(0, sm.index).trim(); }
    return `<span class="stat-ico ic-i">${m[1]}</span><span class="stat-kop"><span class="stat-titel">${titel}</span>${sub ? `<span class="stat-sub">${sub}</span>` : ''}</span>`;
  };
  const sect = (k, summaryInner, bodyHtml) => { const pub = isPub(k); if (!isMgr && !pub) { hiddenCount++; return ''; } return `<details class="stat-acc stat-kaart" data-sk="${k}"${_openSecs.has(k) ? ' open' : ''}><summary>${kaartKop(summaryInner)}${eyeCtrl(k)}</summary><div class="card">${bodyHtml}</div></details>`; };
  // Spelernamen enkel klikbaar (→ individueel spelerdetail) voor beheerders; kijkers krijgen geen detail.
  // data-link zet het chevron achter de rij (zie .stat-row[data-link] in index.html): zonder dat
  // teken was er nergens te zien dat achter een spelersnaam een persoonlijk detail zit.
  const prow = p => isMgr ? `data-link="1" style="cursor:pointer" onclick="openPlayerDetail('${jsq(p.name)}','${jsq(pDetTeam)}','${jsq(p.rosterId || '')}')"` : '';
  const topList = (arr, val, unit) => arr.length ? arr.map((p, i) => `<div class="stat-row" ${prow(p)}><span class="stat-rank">${i+1}</span><span style="flex:1">${esc(p.name)}</span><span style="font-weight:800">${val(p)}${unit}</span></div>`).join('') : '<p style="color:var(--txt2);font-size:14px">—</p>';
  const scorers = players.filter(p => p.goals > 0).sort((a, b) => b.goals - a.goals).slice(0, 10);
  const assisters = players.filter(p => p.assists > 0).sort((a, b) => b.assists - a.assists).slice(0, 10);
  // Beide lijsten vertrekken van GESELECTEERD, niet van gespeeld: een speler die wél in de selectie
  // stond maar 0 minuten kreeg (bank, niet ingevallen) hoort net zichtbaar te zijn — dat is het
  // eerlijkheids-signaal. Wie op ✗/niets stond zit niet in squad en blijft er terecht buiten.
  // Fair-play deelt echter door `timed` (wedstrijden waarin er ook echt tijd geregistreerd is): een
  // "Snel resultaat" heeft een score maar geen speeltijd en verlaagde zo het gemiddelde van iedereen.
  // GEPLAND IS NIET GEMETEN, en dat hoort te staan waar de cijfers staan (Tims keuze, 17-10-2026:
  // meetellen, maar overal gemerkt). Enkel wanneer er zulke wedstrijden in dit seizoen zitten —
  // anders is het een waarschuwing over iets dat er niet is.
  const planRegel = planWedstrijden
    ? `<p style="font-size:12px;color:var(--org2);margin:0 0 8px">${icI(IC.warn)} Bij ${planWedstrijden === 1 ? 'één wedstrijd' : planWedstrijden + ' wedstrijden'} komen de speelminuten uit het <b>wedstrijdplan</b>: gepland, niet gemeten.</p>`
    : '';
  const minutes = players.filter(p => p.squad > 0).sort((a, b) => b.ms - a.ms);
  const fairplay = players.filter(p => p.fTimed > 0).sort((a, b) => (a.fMs / a.fTimed) - (b.fMs / b.fTimed));
  const keepers = players.filter(p => p.cs > 0).sort((a, b) => b.cs - a.cs);
  const carded = players.filter(p => p.yc || p.rc).sort((a, b) => (b.yc + b.rc * 2) - (a.yc + a.rc * 2));
  const stafRijen = Object.values(stafKaarten).sort((a, b) => (b.yc + b.rc * 2) - (a.yc + a.rc * 2));
  const posList = players.filter(p => p.mp > 0 && Object.keys(p.lines).length).sort((a, b) => b.mp - a.mp);
  // De slotregel telt ENKEL de doelpunten waarvoor het ingevuld is (Tim, 27-09-2026). Zonder die zin
  // leest "Counter 5" als het volledige beeld, terwijl het er misschien negen waren.
  const wijzeIets = wijzeMet.voor + wijzeMet.tegen > 0;
  // Een kant die er niet is, laten we helemaal weg: bij een ploeg die nog geen tegendoelpunt kreeg
  // stond er "Tegen (0) —" met eronder "0 van 0 tegen", en dat is drie keer niets zeggen.
  const wijzeEerste = wijzeTot.voor ? 'Gemaakt' : 'Tegen';   // die kop hoort strak tegen de bovenrand
  const wijzeDeel = (kop, kaart, kleur, met, tot) => tot
    ? `<div class="sec"${kop === wijzeEerste ? ' style="margin-top:0"' : ''}>${kop} (${met})</div>${wijzeRijen(kaart, kleur)}` : '';
  const wijzeZin = [wijzeTot.voor ? `<b>${wijzeMet.voor} van ${wijzeTot.voor}</b> gemaakt` : '',
                    wijzeTot.tegen ? `<b>${wijzeMet.tegen} van ${wijzeTot.tegen}</b> tegen` : ''].filter(Boolean).join(', ');
  const wijzeBody = wijzeDeel('Gemaakt', wijzeVoor, 'var(--grn)', wijzeMet.voor, wijzeTot.voor)
    + wijzeDeel('Tegen', wijzeTegen, 'var(--rd)', wijzeMet.tegen, wijzeTot.tegen)
    + `<p style="font-size:12px;color:var(--txt2);margin-top:12px">Enkel de doelpunten waarbij ingevuld is hoe ze vielen: ${wijzeZin}. `
    + `Strafschoppen en owngoals worden vanzelf meegeteld — daar valt niets in te vullen.</p>`;
  // DE NOEMER VAN "GESELECTEERD" (Tims keuze, 25-08-2026). Was `squad + absent`, en dat zijn enkel de
  // wedstrijden waarvoor er íets over hem ingevuld was. Wie 5 van de 10 wedstrijden simpelweg niet
  // gekozen werd, stond zo op 5/5 = 100% — precies de speler die dit blok moet opsporen zag er
  // perfect uit. Nu: alle wedstrijden van deze ploeg (binnen de filters) vanaf de eerste waarin hij
  // voorkomt — iemand die in januari bij de ploeg kwam, krijgt september niet als gemist — en zonder
  // de wedstrijden waarop hij die speeldag elders opgesteld stond of afgemeld was met "speelt elders".
  // Dat startpunt zelf wordt buiten de filter om bepaald; zie het blok hieronder.
  // Wedstrijden zonder datum blijven buiten de noemer: zonder datum is er geen speeldag om tegen te
  // vergelijken.
  // VANAF WANNEER HOORT HIJ ERBIJ? DAT LEZEN WE BUITEN DE FILTER OM (Tim, 19-09-2026).
  // Dit liep over `sortedList`, dus over de wedstrijden die je filter toont. Stond je op "Competitie"
  // en speelde een speler eerst enkel vriendschappelijke wedstrijden mee, dan was de eerste
  // competitiewedstrijd waarin hij zat ook zijn "begin" — en werd elke competitiespeeldag daarvóór
  // overgeslagen alsof hij toen nog niet bij de ploeg was. Gemeten op Tims eigen gegevens: een speler
  // die op 22-08 al meespeelde, niet gekozen werd voor speeldag 1 en wel voor speeldag 2, stond op
  // 1/1 = 100% in plaats van 1/2.
  // Nu: de eerste vermelding over ALLE wedstrijden van deze ploeg in dit seizoen. De noemer zelf
  // blijft wél de gefilterde speeldagen — kijk je naar de competitie, dan tellen enkel
  // competitiespeeldagen mee. Enkel het startpunt komt van buiten de filter.
  // Dit kan geen spelers doen verschijnen die er niet stonden: de lijst hieronder loopt over `players`,
  // en die is opgebouwd uit de gefilterde wedstrijden. Het kan enkel de noemer van wie er al staat
  // vroeger laten beginnen.
  const spelerKey = (rosterId, name) => rosterId || (name || 'Speler').trim();
  const eersteDatum = new Map();
  for (const m of candidates) {
    if (!m.date || seasonOf(m) !== seasonFilter) continue;
    const noem = (rid, nm) => { const k = spelerKey(rid, nm); const b = eersteDatum.get(k); if (!b || m.date < b) eersteDatum.set(k, m.date); };
    for (const p of (m.players || [])) noem(p.rosterId, p.name);
    for (const a of (m.absentPlayers || [])) { const ab = typeof a === 'string' ? { name: a, rosterId: null } : a; noem(ab.rosterId, ab.name); }
  }
  // PER SPEELDAG, NIET PER WEDSTRIJD (Tim, 27-08-2026). Worden er twee wedstrijden tegelijk gespeeld,
  // dan is dat één kans om geselecteerd te worden — je kan er maar in één staan. Toch woog zo'n dag
  // verschillend: wie bij de ene meespeelde kwam op 1/1 (de andere wedstrijd werd hem niet
  // aangerekend, want hij was die dag elders opgesteld), maar wie bij géén van de twee gekozen werd,
  // kreeg 0/2. Nu telt de speeldag voor iedereen één keer: meegespeeld bij minstens één wedstrijd van
  // die dag = mee, anders gemist. Welke wedstrijden samen één speeldag vormen, bepaalt
  // speeldagGroepen: binnen één dag van elkaar, of hetzelfde ingevulde speeldagnummer.
  const speeldagen = speeldagGroepen(sortedList);
  const eldersGemeld = (g, k) => g.matches.some(m => (m.absentPlayers || [])
    .map(a => typeof a === 'string' ? { name: a, rosterId: null } : a)
    .some(a => spelerKey(a.rosterId, a.name) === k && a.reason === 'elders'));
  for (const r of players) {
    const k = spelerKey(r.rosterId, r.name);
    const vanaf = eersteDatum.get(k);
    if (!vanaf) { r.dagenMee = r.squad; r.dagenGemist = r.absent; continue; }
    let mee = 0, gemist = 0;
    for (const g of speeldagen) {
      if (g.maxDatum < vanaf) continue;
      // HOEVEEL WEDSTRIJDEN VAN DEZE SPEELDAG DEED HIJ MEE? (Tim, 20-09-2026: "voor hij die 2 keer
      // meedoet moet teller en noemer dan toch +2 gaan? Niet voor de andere spelers.")
      // Een speeldag kan meer dan één wedstrijd bevatten: twee ploegen die tegelijk spelen, een
      // zaterdag en een zondag, of een uitgestelde wedstrijd met hetzelfde speeldagnummer. Wie er
      // twee van meespeelde, kreeg tot nu evenveel krediet als wie er één speelde — en wie er geen
      // speelde, één gemiste dag. Nu weegt zo'n speeldag PER SPELER:
      //   · twee gespeeld -> 2 van de 2      · één gespeeld -> 1 van de 1      · geen -> 0 van de 1
      // Zo maakt het niet meer uit of die twee wedstrijden op zaterdag en zondag vallen dan wel op
      // zondag en een uitgestelde woensdag — het gaat om wat hij effectief deed.
      // Wie er geen speelde krijgt bewust ÉÉN gemiste dag en niet twee: hij is die ronde niet gekozen,
      // en dat is één keuze van de trainer. Dat was de hele reden om in speeldagen te rekenen
      // (v1.14.0): wie nergens gekozen werd, stond anders op 0/2 terwijl er maar één ronde was.
      const aantalMee = g.matches.filter(m => (m.players || []).some(p => spelerKey(p.rosterId, p.name) === k && !p.absent)).length;
      if (aantalMee) { mee += aantalMee; continue; }
      // Elders opgesteld of afgemeld met "speelt elders": geen gemiste kans, maar ook geen selectie.
      if (g.matches.some(m => opDezelfdeSpeeldagElders(r.rosterId, r.name, m))) continue;
      if (eldersGemeld(g, k)) continue;
      gemist++;
    }
    r.dagenMee = mee; r.dagenGemist = gemist;
  }
  const attendMee = p => (p.dagenMee != null ? p.dagenMee : p.squad);
  const attendTot = p => attendMee(p) + (p.dagenGemist != null ? p.dagenGemist : p.absent);
  // Gastspelers (enkel als gast voorgekomen) staan niet in dit blok (v3.0.107); zie de uitleg bij p.guest in de wedstrijdlus.
  const gasten = players.filter(p => p.gast && !p.eigen && p.squad > 0).sort((a, b) => b.squad - a.squad || a.name.localeCompare(b.name, 'nl'));
  const attend = players.filter(p => attendTot(p) > 0 && !(p.gast && !p.eigen)).sort((a, b) => (attendMee(b) / attendTot(b)) - (attendMee(a) / attendTot(a)) || attendMee(b) - attendMee(a));
  el.innerHTML = filterBar
    + nietAfgeslotenRegel
    + `<div class="card">
      ${/* TWEE RIJEN, EN DAT IS DE BEDOELING (Tim, 26-09-2026: "bij de statistieken staat zo breed het
           aantal verloren, maar ik wil dat even groot als gelijk en winst. Zet dan liever het aantal
           gespeelde even breed").
           Deze vier vakjes stonden in één `.stat-big`, die terugvouwt zodra ze niet passen — en met
           `min-width:90px` plus de tussenruimtes passen er op een telefoon maar drie. Het vierde,
           Verlies, viel dus alleen op een tweede regel en rekte daar over de volle breedte: het
           somberste cijfer kreeg het grootste vak. Nu staat Gespeeld bewust alleen bovenaan — dat is
           de noemer waar de drie andere zich toe verhouden — en delen Winst, Gelijk en Verlies de
           regel eronder in gelijke stukken. Zo hangt de indeling ook niet meer af van de
           schermbreedte. */ ''}
      <div class="stat-big" style="margin-bottom:10px">
        <div class="stat-box"><div class="v">${list.length}</div><div class="l">Gespeeld</div></div>
      </div>
      <div class="stat-big" style="margin-bottom:10px">
        <div class="stat-box"><div class="v" style="color:var(--grn)">${w}</div><div class="l">Winst</div></div>
        <div class="stat-box"><div class="v">${d}</div><div class="l">Gelijk</div></div>
        <div class="stat-box"><div class="v" style="color:var(--rd)">${l}</div><div class="l">Verlies</div></div>
      </div>
      ${/* WAAROM DE DRIE VAKJES NIET OPTELLEN TOT "GESPEELD" (Tim, 17-10-2026). Een wedstrijd die je
           afsloot zonder uitslag telt wél als gespeeld, maar heeft geen winnaar — ze als 0-0 bij
           "Gelijk" zetten zou een gelijkspel verzinnen dat niemand speelde. Zonder deze regel moet de
           lezer dat verschil zelf raden. Enkel tonen als er ook echt zo'n wedstrijd is; dezelfde
           gedachte (en bijna dezelfde zin) als op het spelersblad. */ ''}
      ${/* Niet beginnen met "X wedstrijden tellen hier niet mee": dat is woord voor woord de regel
           onder Clean sheets verderop, die over iets anders gaat. Twee bijna gelijke zinnen op één
           scherm laten je zoeken naar het verschil. */ ''}
      ${zonderUitslag ? `<p style="font-size:12px;color:var(--txt2);margin:-4px 0 10px;text-align:center">${zonderUitslag === 1 ? 'Eén wedstrijd is' : zonderUitslag + ' wedstrijden zijn'} afgesloten <b>zonder uitslag</b>. ${zonderUitslag === 1 ? 'Ze telt' : 'Ze tellen'} wél mee bij <b>Gespeeld</b>, maar ${zonderUitslag === 1 ? 'levert' : 'leveren'} geen winst, gelijkspel of verlies — ook geen doelpunten.</p>` : ''}
      <div class="stat-big">
        <div class="stat-box"><div class="v">${gf}</div><div class="l">Doelpunten voor</div></div>
        <div class="stat-box"><div class="v">${ga}</div><div class="l">Doelpunten tegen</div></div>
        <div class="stat-box"><div class="v">${gf-ga>=0?'+':''}${gf-ga}</div><div class="l">Saldo</div></div>
      </div>
      ${/* Strafschoppenreeksen: alleen tonen als er ook echt één genomen is — een regel met nullen
           bij een ploeg die nooit penalty's schiet, is ruis. De winst zit al in "Winst" hierboven
           (zie matchResultaat), hier staat waar die vandaan kwam. */ ''}
      ${reeksen ? `<div class="stat-row" style="margin-top:10px;border-top:1px solid var(--bdr);padding-top:10px">
        <span style="flex:1">${icI(IC.penalty)} Strafschoppenreeksen</span>
        <span style="font-weight:800">${reeksenGewonnen} van de ${reeksen} gewonnen</span>
      </div>` : ''}
    </div>`
    // Eén keer zeggen wat de chevrons hieronder betekenen. Enkel voor beheerders (kijkers hebben geen
    // spelerdetail) en enkel als er ook effectief spelersrijen zijn — een wedstrijd die via "Snel
    // resultaat" ingevoerd is, heeft er geen.
    + ((isMgr && players.length) ? `<p class="stat-hint">${icI(IC.shirt)}<span>Tik op een speler voor zijn persoonlijke statistieken.</span></p>` : '')
    + sect('topscorers', `${icI(IC.ball)} Topschutters`, topList(scorers, p => p.goals, ''))
    + sect('assists', `${icI(IC.assist)} Meeste assists`, topList(assisters, p => p.assists, ''))
    // Hier en niet onderaan: dit is het "hoe" achter de doelpunten die er net boven staan. Enkel
    // wanneer er ook echt iets ingevuld is — anders staat er bij elke ploeg die dit niet gebruikt een
    // leeg blok dat alleen maar vragen oproept.
    + (wijzeIets ? sect('goaltypes', `${icI(IC.goal)} Hoe de doelpunten vielen`, wijzeBody) : '')
    + sect('minutes', `${icI(IC.timer)} Meeste speelminuten`, planRegel + (minutes.length ? minutes.map((p,i)=>`<div class="stat-row" ${prow(p)}><span class="stat-rank">${i+1}</span><span style="flex:1">${esc(p.name)}<small style="color:var(--txt2);display:block">${p.mp > 0 ? `${p.mp} ${p.mp===1?'wedstrijd':'wedstrijden'} · gem. ${Math.round(p.ms/p.mp/60000)}'/match` : `${p.squad}× geselecteerd · niet gespeeld`}</small></span><span style="font-weight:800">${playedMin(p.ms)}'</span></div>`).join('') : '<p style="color:var(--txt2);font-size:14px">—</p>'))
    + sect('fairplay', `${icI(IC.balance)} Fair-play · minste speeltijd`, `<p style="font-size:12px;color:var(--txt2);margin-bottom:8px">Gemiddelde speeltijd per keer dat de speler in de selectie stond (bank inbegrepen) — zo zie je wie meer speelkansen verdient. Wie geselecteerd werd maar niet speelde, staat bovenaan met 0'. Een wedstrijd waarvan je enkel de uitslag ingaf telt hier niet mee: zonder gelopen klok is er niet uit af te leiden wie hoe lang speelde.</p>${planRegel}${fairplay.length ? fairplay.map(p=>{
      // (Hier stond van v1.8.0 tot v1.22.0 ook "N× speeltijd volgens het wedstrijdplan". Die minuten
      // bestaan niet meer sinds Tims regel van 29-08-2026, dus valt het merkje weg.)
      const merk = [p.vertrok ? `${p.vertrok}× vertrokken tijdens de wedstrijd (telt niet mee in het gemiddelde)` : '', p.bijgekomen ? `${p.bijgekomen}× onderweg bijgekomen` : ''].filter(Boolean).join(' · ');
      return `<div class="stat-row" ${prow(p)}><span style="flex:1">${esc(p.name)}${merk ? `<small style="color:var(--txt2);display:block">${merk}</small>` : ''}</span><span style="color:var(--txt2);font-size:13px">${p.mp}/${p.timed} gesp.</span><span style="font-weight:800;min-width:64px;text-align:right">${Math.round(p.fMs/p.fTimed/60000)}'/match</span></div>`;}).join('') : '<p style="color:var(--txt2);font-size:14px">—</p>'}`)
    + sect('cleansheets', `${icI(IC.save)} Clean sheets`, `<div class="stat-row"><span style="flex:1">Ploeg (geen tegendoel)</span><span style="font-weight:800">${cleanSheets}/${gemetenAantal}</span></div>${(list.length - gemetenAantal) > 0 ? `<p style="font-size:12px;color:var(--txt2);margin:6px 0 0">${list.length - gemetenAantal === 1 ? '1 wedstrijd telt' : (list.length - gemetenAantal) + ' wedstrijden tellen'} hier niet mee: daar is enkel de uitslag ingegeven of helemaal geen uitslag, dus er valt niet uit af te leiden of er tegengescoord is.</p>` : ''}${keepers.map(p=>`<div class="stat-row" ${prow(p)}><span style="flex:1">${esc(p.name)}</span><span style="font-weight:800">${p.cs}</span></div>`).join('')}`)
    // DE STAF STAAT ONDERAAN IN DEZELFDE LIJST, zonder chevron: er is geen spelersblad om naartoe te
    // gaan. De lijst verschijnt nu ook wanneer ENKEL de staf een kaart kreeg — voordien hing ze
    // volledig aan `carded`, en dat zijn alleen spelers.
    + ((carded.length || stafRijen.length) ? sect('cards', `${icI(IC.cardY)} Kaarten`,
        carded.map(p=>`<div class="stat-row" ${prow(p)}><span style="flex:1">${esc(p.name)}</span><span>${p.yc?icI(IC.cardY).repeat(p.yc):''}${p.rc?icI(IC.cardR).repeat(p.rc):''}</span></div>`).join('')
        + stafRijen.map(s=>`<div class="stat-row"><span style="flex:1">${esc(s.naam)}<small style="color:var(--txt2);display:block">telt niet mee bij een speler</small></span><span>${s.yc?icI(IC.cardY).repeat(s.yc):''}${s.rc?icI(IC.cardR).repeat(s.rc):''}</span></div>`).join('')) : '')
    + (posList.length ? sect('positions', `${icI(IC.compass)} Posities <span style="font-weight:400;text-transform:none;color:var(--txt2)">(hoe vaak per plek)</span>`,
      // ZEG ERBIJ HOE ER GETELD WORDT (Tim, 27-08-2026). Bij één wedstrijd stond er "GK×4" en dat
      // leest als een fout, tot je weet dat er per blok geteld wordt. Nu staat het er.
      `<p style="font-size:12px;color:var(--txt2);margin-bottom:8px">Geteld <b>per kwart of helft</b>, niet per wedstrijd: wie een hele wedstrijd van vier kwarten in doel stond, staat hier als <b>GK×4</b>. Wie tijdens een blok invalt of van plek verandert, telt voor dat blok mee op elke plek waar hij gestaan heeft.</p>`
      + posList.map(p=>{
      // Per PLEK, aflopend: "CAM×5 · CM×3 · RM×1". De linie staat eronder als samenvatting, want dat is
      // waar je in één oogopslag ziet of iemand vooral verdedigt of aanvalt. Heeft een speler nog geen
      // plekken (enkel oude wedstrijden waarvan de plaats niet te herleiden was), dan valt de rij terug
      // op de linies alleen — beter een grovere indeling dan een lege rij.
      const plekken = Object.entries(p.plekken || {}).sort((a,b)=>b[1]-a[1]).map(([c,n])=>`${c}×${n}`).join(' · ');
      const linies = Object.entries(p.lines).sort((a,b)=>b[1]-a[1]).map(([l,c])=>`${LINE_SHORT[l]||l}×${c}`).join(' · ');
      return `<div class="stat-row" ${prow(p)}><span style="flex:1">${esc(p.name)}${plekken && linies ? `<small style="color:var(--txt2);display:block">${linies}</small>` : ''}</span>`
        + `<span style="color:var(--txt2);font-size:13px">${plekken || linies}</span></div>`;
    }).join('')) : '')
    + ((attend.length || gasten.length) ? sect('selected', `${icI(IC.clipboard)} Geselecteerd <span style="font-weight:400;text-transform:none;color:var(--txt2)">(in selectie / speeldagen sinds hij erbij is)</span>`, attend.map(p=>{const tot=attendTot(p);const mee=attendMee(p);const pct=tot?Math.round(mee/tot*100):0;
      // Afgemeld en niet-komen-opdagen apart onder de naam (Tims keuze, 25-08-2026) — enkel wanneer
      // er iets te melden is, anders krijgt elke rij een lege tweede regel.
      const redenen = [p.nb ? `${p.nb}× afgemeld` : '', p.noshow ? `${p.noshow}× niet komen opdagen` : ''].filter(Boolean).join(' · ');
      return `<div class="stat-row" ${prow(p)}><span style="flex:1">${esc(p.name)}${redenen ? `<small style="color:var(--txt2);display:block">${redenen}</small>` : ''}</span><span style="color:var(--txt2);font-size:13px">${mee}/${tot}</span><span style="font-weight:800;min-width:46px;text-align:right${pct<60?';color:var(--org)':''}">${pct}%</span></div>`;}).join('') + gasten.map(p => `<div class="stat-row" ${prow(p)}><span style="flex:1">${esc(p.name)}<small style="color:var(--txt2);display:block">gastspeler</small></span><span style="font-weight:800;min-width:46px;text-align:right">${p.squad}×</span></div>`).join('')) : '')
    + ((!isMgr && hiddenCount > 0) ? `<p class="stat-locked">${icI(IC.eyeOff)} Meer statistieken enkel beschikbaar voor ploegbeheerders.</p>` : '')
    // SEIZOEN EXPORTEREN (Tims keuze, 25-08-2026). Dezelfde export als de clubexport, maar voor deze
    // ene ploeg — die zat tot nu enkel bij Clubbeheer, waar een gewone ploegbeheerder niet komt. Voor
    // hem bestond er alleen export per wedstrijd. Enkel voor wie de cijfers mag zien: een kijker
    // krijgt op het scherm al maar een deel, en dan hoort hij het volledige bestand ook niet te
    // kunnen downloaden. Onderaan, want het is geen dagelijkse handeling.
    + (isMgr ? `<button class="btn btn-pale" style="margin-top:18px" onclick="showPloegExport()">${icI(IC.download)} Seizoen exporteren (Excel of CSV)</button>` : '');
}

// ===================== SPELERSDETAIL =====================
let playerDetailName = null, playerDetailTeamName = null, playerDetailRosterId = null, playerDetailSeason = null, _playerDetailFrom = 'stats';
function openPlayerDetail(name, teamName, rosterId) {
  // Gordel én bretellen, samen met de poortwachter in go(): een beheerder mag elke speler openen, een
  // gekoppelde kijker (een ouder) enkel zijn eigen speler, een gast niemand. Zie magSpelerZien in
  // core.js. Deze test staat op het ROOSTERID en niet op de naam: twee spelers kunnen dezelfde naam
  // dragen, en dan zou een ouder met één tik in het dossier van een ander kind belanden.
  if (!magSpelerZien(rosterId || null)) return;
  name = (name || '').trim();
  if (!name) return;
  playerDetailName = name; playerDetailTeamName = teamName || null; playerDetailRosterId = rosterId || null; playerDetailSeason = null; _playerDetailFrom = view;
  _pdStack = [];   // een verse start: een eerdere ronde langs andere ploegen vervalt
  go('playerDetail');
}
// Dezelfde speler bekijken bij een ANDERE ploeg waar hij speelde (rij onder "Carrière"), zonder het
// scherm te verlaten: we wisselen enkel van ploeg en kenmerk en tekenen opnieuw. De vorige stand gaat
// op een stapeltje, zodat de terugknop naar de huidige ploeg terugkeert in plaats van het scherm te
// verlaten. Geen go() hier: dat zou een extra geschiedenisregel zetten die de globals niet herstelt.
let _pdStack = [];
function openPlayerDetailAndere(name, teamName, rosterId) {
  if (!magSpelerZien(rosterId || null)) return;
  name = (name || '').trim();
  if (!name) return;
  _pdStack.push({ name: playerDetailName, team: playerDetailTeamName, roster: playerDetailRosterId, season: playerDetailSeason });
  playerDetailName = name; playerDetailTeamName = teamName || null; playerDetailRosterId = rosterId || null; playerDetailSeason = null;
  loadPlayerDetail();
  window.scrollTo(0, 0);
}
function playerDetailTerug() {
  const v = _pdStack.pop();
  if (!v) { terug(_playerDetailFrom || 'stats'); return; }
  playerDetailName = v.name; playerDetailTeamName = v.team; playerDetailRosterId = v.roster; playerDetailSeason = v.season;
  loadPlayerDetail();
  window.scrollTo(0, 0);
}
function setPlayerDetailSeason(v) { playerDetailSeason = v; loadPlayerDetail(); }
async function loadPlayerDetail() {
  // Enkel de wedstrijden van DEZE ploeg worden samengevoegd (zie rosterIdsSamenvoegen): de wedstrijden
  // van andere ploegen houden hun oorspronkelijk kenmerk, daar steunen "Ook gastspeler bij" en de
  // carrière op.
  const all = rosterIdsSamenvoegen(await dbAll(), playerDetailTeamName || (cloudReady ? (teamNames[activeTeamId] || null) : null));
  const el = document.getElementById('player-detail-content');
  if (!el) return;
  const name = (playerDetailName || '').trim();
  const rosterId = playerDetailRosterId || null;
  const inTeam = m => !playerDetailTeamName || m.teamName === playerDetailTeamName;
  // Matcht bij voorkeur op het stabiele ploegrooster-id; oudere matches zonder rosterId vallen terug op naam.
  const findPlayer = m => {
    const players = m.players || [];
    if (rosterId) {
      const byId = players.find(p => p.rosterId === rosterId);
      if (byId) return byId;
    }
    return players.find(p => (p.name || '').trim() === name);
  };
  // Tornooiwedstrijden tellen niet mee bij gespeeld/doelpunten/etc. — die krijgen hieronder een apart "Tornooien"-kadertje.
  const allDone = all.filter(m => m.status === 'done' && !m.tournamentId && inTeam(m) && findPlayer(m));
  // globalId (blijvende speleridentiteit over ploegen heen, sinds de "Speler overzetten"-tool)
  // opzoeken via de eerste match waarin die al bewaard staat — voor het carrière-overzicht verderop.
  let resolvedGlobalId = null;
  for (const m of allDone) { const p = findPlayer(m); if (p && p.globalId) { resolvedGlobalId = p.globalId; break; } }
  // Tornooien waarvoor deze speler geselecteerd stond. Staan hier al vóór de seizoenslijst, omdat
  // die seizoenen mee in de dropdown moeten: bouwden we de lijst enkel uit gespeelde wedstrijden,
  // dan was een tornooi vóór de eerste wedstrijd van het seizoen onbereikbaar — het seizoen bestond
  // dan simpelweg niet in de kiezer, en het tornooiblok hieronder kwam nooit in beeld.
  // Of hij speelde er een wedstrijd: wie halfweg de dag wegging staat in de dagselectie op NB, maar was er wel (zie trnWegTekst).
  const inTournamentSquad = t => tournamentSquadMee(t).some(s => rosterId ? s.srcId === rosterId : (s.name || '').trim() === name)
    || all.some(m => { if (m.tournamentId !== t.id || m.status !== 'done') return false; const p = findPlayer(m); return !!p && !p.absent; });
  const tInTeam = t => { if (!playerDetailTeamName) return true; const tm = teamById(t.teamId); return (tm && tm.name === playerDetailTeamName) || t.teamName === playerDetailTeamName; };
  // `trnIsConcept` erbij en niet `trnZichtbaar`: een tornooi in concept telt VOOR NIEMAND mee in de
  // cijfers, ook niet voor wie het ziet (Tims keuze — zie core.js). Anders zou het spelerdetail een
  // tornooi tonen dat in de seizoenscijfers nergens meegerekend is.
  // En enkel een AFGESLOTEN tornooi (trnTeltMee, Tim 29-11-2026): een selectie voor een tornooi dat nog moet komen of loopt
  // telt niet mee.
  const myTournaments = getTournaments().filter(t => trnTeltMee(t) && tInTeam(t) && inTournamentSquad(t));
  const seasons = [...new Set([...allDone.map(seasonOf), ...myTournaments.map(seasonOf)])].sort().reverse();
  // 'Onbekend' achteraan, niet als default — zie loadStats().
  const _unkIdx2 = seasons.indexOf('Onbekend');
  if (_unkIdx2 >= 0) { seasons.splice(_unkIdx2, 1); seasons.push('Onbekend'); }
  // Geen "alle seizoenen" meer, zie loadStats() hierboven voor de reden (dubbele spelers
  // door rosterId- vs. naam-matching tussen oude en nieuwe wedstrijden). Standaard het meest
  // recente seizoen waarin deze speler écht een wedstrijd speelde — een seizoen dat enkel via een
  // tornooiselectie in de lijst staat, is wel kiesbaar maar geen goede startpagina (die zou leeg
  // ogen op één tornooiregel na). Zijn er helemaal geen gespeelde wedstrijden, dan valt hij terug
  // op het recentste seizoen uit de lijst.
  if (!playerDetailSeason || !seasons.includes(playerDetailSeason)) {
    const gespeeld = new Set(allDone.map(seasonOf));
    playerDetailSeason = seasons.find(s => gespeeld.has(s)) || seasons[0] || null;
  }
  // Het seizoen blijft hier een eigen keuze (een speler heeft niet in elk seizoen gespeeld), de
  // soort is dezelfde gedeelde keuze als op de statistiekenpagina — zie setKindFilter.
  // Het snelkaartje "Competitie" telt hier op de wedstrijden van DEZE speler in dit seizoen: staat
  // hij enkel op bekeravonden, dan is een tik naar de competitie een lege pagina.
  const heeftCompSpeler = allDone.some(m => seasonOf(m) === playerDetailSeason && matchKindOf(m) === 'Competitie');
  const filterBar = seasons.length ? `<div class="filterbar"><select class="ml-select" onchange="setPlayerDetailSeason(this.value)">
      ${seasons.map(s => `<option value="${s}" ${playerDetailSeason===s?'selected':''}>Seizoen ${s}</option>`).join('')}
    </select></div>` + spelerSoortKnopHtml(heeftCompSpeler) : '';
  // Een tornooi heeft geen "soort", dus bij een actieve soortfilter hoort dit kadertje er niet bij
  // (0 = het blok wordt niet gerenderd) — anders lees je een bekerfilter met tornooien erin.
  const tournamentCount = (kindFilter && kindFilter !== 'all') ? 0
    : myTournaments.filter(t => seasonOf(t) === playerDetailSeason).length;
  const tournamentBlock = tournamentCount
    ? `<div class="sec">${icI(IC.medal)} Tornooien</div><div class="card"><div class="stat-row"><span style="flex:1">Geselecteerd voor</span><span style="font-weight:800">${tournamentCount} ${tournamentCount===1?'tornooi':'tornooien'}</span></div></div>`
    : '';
  // DE CARRIÈREKNOP ALS KAARTJE direct onder de grote kaart (Tim, 30-11-2026), in dezelfde stijl als "Mijn spelers" op het ploegkeuzescherm.
  // Hij staat er voor wie aan deze speler gekoppeld is, en sinds v3.0.2 ook voor de eigenaar en de clubbeheerders (zie openMijnSpeler).
  const carriereKaart = (resolvedGlobalId && ((mijnSpelerLinks && mijnSpelerLinks[resolvedGlobalId]) || magCarriereVanElkeSpeler()))
    ? `<div class="ts-team-row kl kl-spelers" style="margin:12px 0 0" onclick="openMijnSpeler('${jsq(resolvedGlobalId)}','${jsq(name)}')"><span class="ts-team-tekst"><span class="ts-name">${icI(IC.idCard)} Volledige carrière</span><span class="ts-role viewer">alle ploegen en seizoenen</span></span><span class="ts-pijl">›</span></div>` : '';
  // Soortfilter op dezelfde manier als in loadStats: buiten de seizoenslijst gehouden, wél op de
  // wedstrijden zelf. Hij geldt hieronder ook voor de afwezigheidscorrectie en de gastoptredens,
  // anders zouden die uit wedstrijden van een ánder soort blijven meetellen.
  const doneList = allDone.filter(m => seasonOf(m) === playerDetailSeason && kindMatches(m));
  doneList.sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
  if (!doneList.length) {
    // `null` telt hier als "alle wedstrijden" (v1.72.0). kindFilter begint op null en wordt pas op
    // 'all' gezet door loadStats — maar een ouder komt via de tegel op het startscherm RECHTSTREEKS
    // op deze pagina, zonder de statistiekenpagina te openen. Zonder deze nuance las het bericht dan
    // `Geen wedstrijden van soort "alle wedstrijden"`, wat tegelijk raar en onwaar is.
    const leeg = (!kindFilter || kindFilter === 'all')
      ? `Nog geen gespeelde wedstrijden voor ${esc(name)}${playerDetailSeason?(' in seizoen '+playerDetailSeason):''}.`
      : `Geen wedstrijden van soort "${esc(kindLabelLow())}" voor ${esc(name)}${playerDetailSeason?(' in seizoen '+playerDetailSeason):''}.`;
    // Het tornooiblok hoort hier wél bij: een speler kan in een tornooiselectie staan in een seizoen
    // waarin nog geen enkele wedstrijd gespeeld is (bv. een tornooi vóór de competitiestart).
    // WIE ENKEL AFGEMELD STOND, KRIJGT NU ZIJN AFWEZIGHEDEN TE ZIEN (audit 25-08-2026). doneList eist
    // dat hij in `players` van de wedstrijd zat; een seizoen waarin hij alleen in `absentPlayers`
    // voorkomt gaf dus "nog geen gespeelde wedstrijden", terwijl de statistiekenpagina hem wél toont
    // (met 0%). Je klikte op een rij met informatie en landde op een leeg scherm.
    // Zonder gespeelde wedstrijden is er ook geen seizoen gekozen (de seizoenskiezer komt uit
    // allDone, en die is dan leeg) — dan mag er niet op seizoen gefilterd worden, anders blijft dit
    // blok altijd leeg. Precies het geval van een speler die enkel afgemeld stond (gemeten).
    const nbLijst = all.filter(m2 => m2.status === 'done' && !m2.tournamentId && inTeam(m2)
      && (!playerDetailSeason || seasonOf(m2) === playerDetailSeason) && kindMatches(m2)
      && (m2.absentPlayers || []).map(a => typeof a === 'string' ? { name: a, rosterId: null } : a)
        .some(ab => rosterId ? ab.rosterId === rosterId : (ab.name || '').trim() === name));
    // NIET VOOR EEN OUDER (v1.72.0). Dit blok zegt voor welke wedstrijden hij afgemeld stond, en dat
    // hoort bij de afwezigheidsredenen die altijd beheerdersgebied blijven — zie de handleiding onder
    // "Gegevens en privacy". Een gekoppelde kijker ziet de cijfers van zijn kind, niet deze lijst.
    const nbBlok = (nbLijst.length && canSeeStats()) ? `<div class="sec">${icI(IC.clipboard)} Niet beschikbaar</div><div class="card">
      <p style="font-size:13px;color:var(--txt2);margin:0 0 8px">${nbLijst.length === 1 ? 'Voor deze wedstrijd was' : 'Voor deze ' + nbLijst.length + ' wedstrijden was'} ${esc(name)} afgemeld. Gespeeld heeft hij dit seizoen nog niet.</p>
      ${nbLijst.sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(m2 => `<div class="stat-row"><span style="flex:1">${esc(m2.opponent || 'Wedstrijd')}</span><span style="color:var(--txt2);font-size:13px">${m2.date ? esc(fmtDate(new Date(m2.date + 'T00:00:00').getTime())) : ''}</span></div>`).join('')}
    </div>` : '';
    el.innerHTML = filterBar + `<div class="empty"><div class="ei">${IC.chart}</div><p>${leeg}</p></div>` + nbBlok + tournamentBlock; return;
  }
  let goals = 0, assists = 0, ms = 0, mp = 0, yc = 0, rc = 0, cs = 0, keeperApps = 0, squad = 0, absent = 0, number = '';
  // Strafschoppen van deze speler, tijdens de wedstrijd én in een reeks samengeteld (Tim, 23-08-2026):
  // voor een speler is het dezelfde vaardigheid en hetzelfde lef. In `penGescoord` zit dus zowel een
  // strafschopdoelpunt (dat óók bij zijn doelpunten telt) als een rake strafschop uit een reeks
  // (die nooit bij de doelpunten telt — de reeks staat buiten de score).
  let penGenomen = 0, penGescoord = 0;
  // WINST/GELIJK/VERLIES VAN DEZE SPELER (Tim, 19-09-2026). Geteld over de wedstrijden waarin hij
  // ÉCHT SPEELDE (pms > 0), dus dezelfde noemer als "Gespeeld" bovenaan dit scherm — niet over de
  // wedstrijden waarvoor hij enkel geselecteerd was. "Hij heeft gewonnen" gaat over meedoen; wie de
  // hele wedstrijd op de bank zat, heeft die winst niet gespeeld.
  // matchResultaat is de ENIGE bron voor W/G/V (zie core.js): een gewonnen strafschoppenreeks telt
  // dus ook hier als winst. Die functie geeft null bij een wedstrijd zonder uitslag, en die valt
  // hieronder apart — anders zou zo'n wedstrijd stil als gelijkspel meetellen.
  let pW = 0, pG = 0, pV = 0, pZonderUitslag = 0;
  const rows = [];
  // Hoe HIJ scoorde (Tim, 27-09-2026). Zijn eigen doelpunten, mét zijn gescoorde strafschoppen als
  // eigen regel — zelfde regel als op de ploegpagina, zie de uitleg bij WIJZE_PENALTY. Een strafschop
  // uit een REEKS na de wedstrijd telt niet: die staat buiten de score en is dus geen doelpunt.
  const pWijze = {}; let pWijzeTot = 0, pWijzeMet = 0;
  // Hoe vaak stond hij in welke linie? Enkel de terugval wanneer de kern geen voorkeurspositie kent.
  const lijnTel = {};
  for (const m of doneList) {
    const pl = findPlayer(m);
    if (!pl) continue;
    // No-show: telt als afwezig i.p.v. geselecteerd — zelfde semantiek als loadStats().
    if (pl.absent) { absent++; continue; }
    // HET RECENTSTE, NIET HET OUDSTE (Tim, 27-09-2026). `doneList` staat van nieuw naar oud, en deze
    // regel overschreef zichzelf bij elke ronde — dus wat bleef staan kwam uit zijn OUDSTE wedstrijd.
    // Op de ploegpagina is dat net omgekeerd geregeld, met een opmerking erbij dat de naam de
    // recentste moet zijn; hier was die nuance er nooit bij gekomen.
    if (!number && pl.number) number = pl.number;
    // De LIJN per wedstrijd tellen, voor het geval de kern geen voorkeurspositie kent — zie hieronder.
    if (pl.line) lijnTel[pl.line] = (lijnTel[pl.line] || 0) + 1;
    const mins = calcMinutes(m);
    const pms = mins[pl.id] ? mins[pl.id].ms : 0;
    let g = 0, a = 0, y = 0, r = 0;
    const opgegaan = tweedeGeelIds(m);   // tweede gele die rood werd telt niet mee — zie core.js
    for (const e of m.events) {
      if (e.type === 'goal_us' && e.playerId === pl.id) { g++; pWijzeTot++; if (e.wijze) { pWijzeMet++; pWijze[e.wijze] = (pWijze[e.wijze] || 0) + 1; } }
      if (e.type === 'penalty_us' && e.scored && e.playerId === pl.id) { g++; pWijzeTot++; pWijzeMet++; pWijze[WIJZE_PENALTY] = (pWijze[WIJZE_PENALTY] || 0) + 1; }
      // Zelfde assist-criterium als loadStats() (enkel bij een echt doelpunt) — anders spreken
      // het seizoensoverzicht en het spelerdetail elkaar tegen.
      if (e.type === 'goal_us' && e.assistId === pl.id) a++;
      if (e.type === 'yellow_card' && e.playerId === pl.id && !opgegaan.has(e.id)) y++;
      if (e.type === 'red_card' && e.playerId === pl.id) r++;
      if (e.type === 'penalty_us' && e.playerId === pl.id) { penGenomen++; if (e.scored) penGescoord++; }
    }
    // En de strafschoppen uit een reeks na de wedstrijd.
    for (const s of shootoutSchoten(m)) {
      if (s.ploeg === 'us' && s.playerId === pl.id) { penGenomen++; if (s.raak) penGescoord++; }
    }
    squad++;
    // keeperByQ i.p.v. eind-positie — zie toelichting bij wasKeeperAtAll().
    const wasKeeper = m.keeperByQ && Object.keys(m.keeperByQ).length ? wasKeeperAtAll(m, pl.id) : pl.line === 'Doel';
    // Zelfde regel als op de statistiekenpagina: zonder uitslag geen clean sheet (zie daar).
    if (pms > 0) {
      mp++; ms += pms;
      if (wasKeeper) { keeperApps++; if (m.scoreThem === 0 && !geenUitslag(m)) cs++; }
      const res = matchResultaat(m);
      if (res === 'W') pW++; else if (res === 'G') pG++; else if (res === 'V') pV++; else pZonderUitslag++;
    }
    goals += g; assists += a; yc += y; rc += r;
    rows.push({ m, pms, g, a, y, r });
  }
  // DEZELFDE NOEMER ALS DE STATISTIEKENPAGINA (audit 25-08-2026). Dit rekende alleen de wedstrijden
  // mee waarin hij in `absentPlayers` stond, en de A/B-correctie keek enkel naar exact dezelfde datum
  // binnen dezelfde ploeg en soort. Gevolg: dezelfde speler had hier een ánder percentage dan op de
  // statistiekenpagina, en wie simpelweg niet gekozen werd, kwam nergens in de noemer.
  // Nu: alle wedstrijden van deze ploeg (in dit seizoen en deze soort) vanaf de eerste waarin hij
  // voorkomt, min de speeldagen waarop hij elders opgesteld stond en min "speelt elders".
  const isHem = (rec) => rosterId ? rec.rosterId === rosterId : (rec.name || '').trim() === name;
  const ploegLijst = all.filter(m2 => m2.status === 'done' && !m2.tournamentId && inTeam(m2)
    && seasonOf(m2) === playerDetailSeason && kindMatches(m2) && m2.date);
  const speeldagElders = bouwSpeeldagIndex(all);
  // Het startpunt buiten de soortfilter om, net als op de statistiekenpagina (Tim, 19-09-2026): zie de
  // uitleg bij `eersteDatum` in loadStats. Deze twee schermen moeten hetzelfde percentage geven, dus
  // hier mag dezelfde vergissing niet blijven staan. De noemer hieronder blijft wél `ploegLijst`, dus
  // de gefilterde speeldagen.
  const seizoenLijst = all.filter(m2 => m2.status === 'done' && !m2.tournamentId && inTeam(m2)
    && seasonOf(m2) === playerDetailSeason && m2.date);
  const vermeld = seizoenLijst.filter(m2 => (m2.players || []).some(isHem)
    || (m2.absentPlayers || []).map(a => typeof a === 'string' ? { name: a, rosterId: null } : a).some(isHem));
  const vanaf = vermeld.length ? vermeld.map(m2 => m2.date).sort()[0] : null;
  // PER SPEELDAG, zelfde regel als op de statistiekenpagina (Tim, 27-08-2026): twee wedstrijden die
  // tegelijk gespeeld worden — of die hetzelfde speeldagnummer dragen omdat er één uitgesteld is —
  // zijn samen één kans om geselecteerd te worden. `squad` blijft het aantal WEDSTRIJDEN waarin hij
  // zat (dat cijfer staat elders op dit scherm); voor het percentage tellen we speeldagen.
  absent = 0;
  let dagenMee = 0;
  if (vanaf) {
    for (const g of speeldagGroepen(ploegLijst)) {
      if (g.maxDatum < vanaf) continue;
      // Per speler geteld, zelfde regel als op de statistiekenpagina — zie de uitleg daar. Deze twee
      // schermen horen hetzelfde percentage te geven.
      const aantalMee = g.matches.filter(m => (m.players || []).some(p => isHem(p) && !p.absent)).length;
      if (aantalMee) { dagenMee += aantalMee; continue; }
      if (g.matches.some(m => speeldagElders(rosterId, name, m))) continue;   // die speeldag elders
      const eldersGemeld = g.matches.some(m => {
        const rec = (m.absentPlayers || []).map(a => typeof a === 'string' ? { name: a, rosterId: null } : a).find(isHem);
        return rec && rec.reason === 'elders';
      });
      if (eldersGemeld) continue;
      absent++;
    }
  }
  const pct = (dagenMee + absent) ? Math.round(dagenMee / (dagenMee + absent) * 100) : null;
  // (De tornooitelling zelf staat bovenaan, samen met de seizoenslijst — zie myTournaments.)
  // Gastoptredens bij ANDERE ploegen opsporen — enkel via het stabiele rosterId (dat blijft
  // ploeg-overschrijdend hetzelfde bij een echte gastbeurt, zie addGuestsModal in wizard-prep.js);
  // op naam matchen zou spelers met dezelfde naam bij onverwante ploegen foutief kunnen samenvoegen.
  // Enkel wedstrijden van ploegen die dit toestel al lokaal kent zijn hier zichtbaar.
  // DRIE SOORTEN OPTREDENS BIJ EEN ÁNDERE PLOEG, en het scherm moet ze uit elkaar houden (Tim,
  // 19-09-2026). Open je dezelfde speler vanaf de ploeg waar hij net GAST was, dan draait alles om:
  // zijn eigen ploeg stond er dan als "ook gastspeler bij" én als "carrière", terwijl hij daar gewoon
  // in de kern zit en nooit verhuisd is. Wat de drie uit elkaar houdt:
  //   · hij staat in die wedstrijd als GAST genoteerd        -> hij ging daar helpen
  //   · geen gast, en HETZELFDE kernkenmerk als hier         -> dat is zijn eigen ploeg
  //   · geen gast, een ANDER kernkenmerk (zelfde globalId)   -> een vorige ploeg, dus carrière
  // Dat laatste klopt omdat "Speler overzetten" hem een nieuwe plek in de nieuwe kern geeft: de oude
  // wedstrijden houden het oude kenmerk, en enkel globalId verbindt de twee.
  const guestElsewhere = {};   // waar hij ging helpen
  const ownElsewhere = {};     // zijn eigen ploeg — enkel zichtbaar vanaf een ploeg waar hij gast was
  const andereKenmerk = {};    // ploegnaam -> { rid, g }: het kenmerk waarmee hij daar in de wedstrijd stond
  if (rosterId && playerDetailTeamName) {
    for (const m of all) {
      if (m.status !== 'done' || m.tournamentId || m.teamName === playerDetailTeamName) continue;
      if (seasonOf(m) !== playerDetailSeason || !kindMatches(m)) continue;
      const p = (m.players || []).find(x => x.rosterId === rosterId);
      if (!p) continue;
      const pot = p.guest ? guestElsewhere : ownElsewhere;
      pot[m.teamName] = (pot[m.teamName] || 0) + 1;
      if (!andereKenmerk[m.teamName]) andereKenmerk[m.teamName] = { rid: p.rosterId, g: p.globalId || null };
    }
  }
  const guestEntries = Object.entries(guestElsewhere).sort((a, b) => b[1] - a[1]);
  const ownEntries = Object.entries(ownElsewhere).sort((a, b) => b[1] - a[1]);
  // EEN WEG TERUG NAAR DIE ANDERE PLOEG (Tim, 28-11-2026). Komt je van zijn U10IP-pagina naar de pagina
  // bij zijn vorige ploeg (U9P), dan stond U10IP hier enkel als tekst onder "Ook gastspeler bij" — de
  // terugpijl kon terug, maar er was geen rij om naar U10IP te gaan. Nu opent elke zo'n rij zijn
  // pagina bij die ploeg, zoals de rijen onder "Carrière". Het kenmerk waarmee hij daar nu in de kern
  // staat (zelfde globalId) gaat voor; kennen we die kern niet, dan het kenmerk uit de wedstrijd zelf.
  const rijAndere = (t, inhoud) => {
    const k = andereKenmerk[t] || {};
    const kern = getTeamsV2().find(x => x.name === t);
    const inKern = kern && k.g ? (kern.players || []).find(r => r.globalId === k.g) : null;
    const rid = (inKern && inKern.id) || k.rid || '';
    const open = !!rid && magSpelerZien(rid);
    return `<div class="stat-row"${open ? ` style="cursor:pointer" onclick="openPlayerDetailAndere('${jsq(name)}','${jsq(t)}','${jsq(rid)}')"` : ''}>${inhoud}${open ? '<span style="color:var(--txt2);margin-left:8px">›</span>' : ''}</div>`;
  };
  // Carrière bij eerdere ploegen (na een formele overzetting via de eigenaarstool): matcht op
  // globalId, over ALLE seizoenen heen (i.t.t. guestElsewhere hierboven, dat bewust wél per
  // seizoen filtert — een overzetting hoort juist bij een seizoensovergang). Enkel wedstrijden
  // van na de invoering van globalId (geen retroactieve koppeling) en enkel ploegen die dit
  // toestel al lokaal kent zijn hier zichtbaar.
  const careerElsewhere = {};
  if (resolvedGlobalId && playerDetailTeamName) {
    for (const m of all) {
      if (m.status !== 'done' || m.tournamentId || m.teamName === playerDetailTeamName) continue;
      const p = (m.players || []).find(x => x.globalId === resolvedGlobalId);
      if (!p) continue;
      // EEN GASTOPTREDEN IS GEEN CARRIÈRE (Tim, 19-09-2026: "waarom staat dit er 2 keer"). Een speler
      // die één keer bij een andere ploeg van de club meespeelde, stond zowel onder "Ook gastspeler
      // bij" als onder "Carrière — eerder bij": het eerste blok zoekt op rosterId binnen dit seizoen,
      // dit blok op globalId over alle seizoenen, en één gastwedstrijd voldoet aan allebei. Sinds
      // gasten hun échte kenmerk meedragen (v1.17.0) is dat het normale geval geworden.
      // `p.guest` is precies het verschil tussen de twee: bij een carrière stond hij in de gewone
      // selectie van die ploeg, als gast niet.
      if (p.guest) continue;
      // En zijn EIGEN ploeg is evenmin een vorige ploeg. Bekeken vanaf een ploeg waar hij gast was,
      // zijn dat gewone wedstrijden zonder gastmerkje — de vorige regel vangt ze dus niet. Hetzelfde
      // kernkenmerk betekent dezelfde plek in dezelfde kern, en dus geen overzetting; die geeft hem
      // een nieuwe plek in de nieuwe kern. Ze staan hierboven onder "Eigen ploeg".
      if (rosterId && p.rosterId === rosterId) continue;
      const mins = calcMinutes(m);
      if (!(mins[p.id] && mins[p.id].ms > 0)) continue;
      const c = careerElsewhere[m.teamName] || (careerElsewhere[m.teamName] = { mp: 0, goals: 0, assists: 0, rosterId: null });
      // Het kenmerk dat HIJ in die oude ploeg droeg: de oude wedstrijden bewaren het, ook nu hij uit
      // dat rooster is verdwenen. Daarmee opent de rij hieronder zijn volledige pagina bij die ploeg.
      if (!c.rosterId && p.rosterId) c.rosterId = p.rosterId;
      c.mp++;
      for (const e of m.events) {
        if ((e.type === 'goal_us' || (e.type === 'penalty_us' && e.scored)) && e.playerId === p.id) c.goals++;
        if (e.type === 'goal_us' && e.assistId === p.id) c.assists++;
      }
    }
  }
  const careerEntries = Object.entries(careerElsewhere).sort((a, b) => b[1].mp - a[1].mp);
  // GEBRUIKT DEZE PLOEG RUGNUMMERS? (Tim, 27-09-2026: "ik zie een rugnummer, ook als ze geen
  // rugnummers gebruiken.") Het nummer hierboven komt uit de WEDSTRIJDEN, niet uit de kern — en een
  // wedstrijd houdt haar eigen kopie, ook nadat de ploeg de nummers uitzette. Dat is terecht op een
  // verslag (zie de uitleg bij teamUsesNumbers in core.js), maar dit is het seizoensoverzicht van een
  // speler: daar is "deze ploeg gebruikt geen nummers" gewoon het antwoord.
  // Op NAAM zoeken en niet op id: playerDetailTeamName ís een naam, en het id van een kern is niet dat
  // van de ploeg in de cloud (zie het incident van 21-08-2026). Kennen we de ploeg niet, dan tonen we
  // het nummer wel — niets weten is geen reden om iets te verbergen.
  const _pdTeam = getTeamsV2().find(t => (t.name || '') === playerDetailTeamName) || getTeamsV2()[0] || null;
  const toonNummer = (typeof teamUsesNumbers === 'function') ? teamUsesNumbers(_pdTeam) : true;
  // DE POSITIE ONDER ZIJN NAAM (Tim, 27-09-2026: "die positie zou toch de meest gespeelde moeten
  // zijn, of de voorkeurspositie die bij de spelerslijst staat"). Tot nu was het de linie uit één
  // willekeurige wedstrijd — de oudste, door de lus hierboven.
  // De VOORKEURSPOSITIE uit de kern wint: dat is een gemaakte keuze, ze staat er met dezelfde woorden
  // als in de spelerslijst (posDisplay), en ze verspringt niet wanneer je op seizoen of soort filtert.
  // Staat er geen, dan vertelt de app waar hij het VAAKST stond — met "Meestal" ervoor, zodat het niet
  // als een voorkeur leest. Bij een gelijk aantal wint de linie van zijn recentste wedstrijd: `lijnTel`
  // is in die volgorde gevuld en sorteren in JS is stabiel.
  // ENKEL DE POSITIE, ZONDER DE KANT OF DE ROL (Tim, 27-09-2026: "de extra info, rechts bijvoorbeeld,
  // moet er niet bij"). Bij spelersbeheer staat er `posDisplay` — "Verdediger · Rechts" — want daar
  // kies je die twee samen. Hier is het een bijschrift onder een naam, en dan is "Verdediger" wat je
  // wil weten; de kant maakt de regel alleen langer. Dus normPos en niet posDisplay.
  const _pdRoster = (_pdTeam && rosterId) ? ((_pdTeam.players || []).find(p => p.id === rosterId) || null) : null;
  const voorkeur = (_pdRoster && typeof normPos === 'function') ? normPos(_pdRoster.pos) : '';
  const vaakst = Object.keys(lijnTel).sort((a, b) => lijnTel[b] - lijnTel[a])[0] || '';
  const posTekst = voorkeur || (vaakst ? 'Meestal ' + vaakst : '');
  // De naam van de speler in de kopbalk i.p.v. het woord "Speler" (Tim, 30-11-2026).
  { const h1 = document.querySelector('.hdr h1'); if (h1) h1.innerHTML = icI(IC.shirt) + ' ' + esc(name); }
  el.innerHTML = filterBar + `
    <div class="card">
      <div style="text-align:center;margin-bottom:10px">
        <div style="font-size:20px;font-weight:800">${esc(name)}</div>
        <div style="font-size:13px;color:var(--txt2)">${(number && toonNummer) ? ('Rugnr. ' + esc(number) + (posTekst ? ' · ' : '')) : ''}${posTekst ? esc(posTekst) : ''}</div>
        ${playerDetailTeamName ? `<div style="font-size:12px;color:var(--txt2);margin-top:6px">Statistieken voor wedstrijden bij <b>${esc(playerDetailTeamName)}</b></div>` : ''}
      </div>
      <div class="stat-big">
        <div class="stat-box"><div class="v">${mp}</div><div class="l">Gespeeld</div></div>
        <div class="stat-box"><div class="v">${goals}</div><div class="l">Doelpunten</div></div>
        <div class="stat-box"><div class="v">${assists}</div><div class="l">Assists</div></div>
      </div>
      <div class="stat-big" style="margin-top:10px">
        <div class="stat-box"><div class="v">${playedMin(ms)}'</div><div class="l">Speeltijd</div></div>
        <div class="stat-box"><div class="v">${mp ? Math.round(ms / mp / 60000) : 0}'</div><div class="l">Gem./match</div></div>
        <div class="stat-box"><div class="v">${pct != null ? pct + '%' : '–'}</div><div class="l">Geselecteerd</div></div>
      </div>
      ${/* Zelfde drie vakjes, kleuren en woorden als de samenvatting van de ploeg bovenaan de
           statistiekenpagina — daar staat het over het seizoen, hier over deze speler. Enkel wanneer
           hij ook echt gespeeld heeft: drie nullen bij iemand met nul wedstrijden is ruis. */ ''}
      ${mp ? `<div class="stat-big" style="margin-top:10px">
        <div class="stat-box"><div class="v" style="color:var(--grn)">${pW}</div><div class="l">Winst</div></div>
        <div class="stat-box"><div class="v">${pG}</div><div class="l">Gelijk</div></div>
        <div class="stat-box"><div class="v" style="color:var(--rd)">${pV}</div><div class="l">Verlies</div></div>
      </div>
      ${/* Eén regel, met twee dingen erin. Het eerste zegt waarover deze drie cijfers gaan — zonder dat
           las "Winst 2" als twee van de zes wedstrijden van de ploeg. Het tweede staat er enkel bij
           wanneer er echt iets buiten valt: dan tellen de drie vakjes niet op tot "Gespeeld", en dan
           hoor je te weten waar dat verschil zit (zelfde gedachte als de regel over niet-afgesloten
           wedstrijden op de statistiekenpagina). */ ''}
      <p style="font-size:12px;color:var(--txt2);margin:8px 0 0;text-align:center">Over de ${mp === 1 ? 'wedstrijd' : mp + ' wedstrijden'} waarin hij effectief speelde.${pZonderUitslag ? ` ${pZonderUitslag === 1 ? 'Eén daarvan telt' : pZonderUitslag + ' daarvan tellen'} hier niet mee: geen uitslag bijgehouden.` : ''}</p>` : ''}
    </div>
    ${carriereKaart}
    ${/* Zijn eigen ploeg, en dus enkel te zien wanneer je hem opent bij een ploeg waar hij kwam
         helpen. Bewust bovenaan de drie: dat is het antwoord op "wie is deze jongen eigenlijk". */ ''}
    ${ownEntries.length ? `<div class="sec">${icI(IC.players)} Eigen ploeg</div><div class="card">${ownEntries.map(([t, c]) => rijAndere(t, `<span style="flex:1">${esc(t)}</span><span style="font-weight:800">${c} ${c===1?'wedstrijd':'wedstrijden'}</span>`)).join('')}
      <p style="font-size:12px;color:var(--txt2);margin:6px 0 0">Hij hoort bij ${ownEntries.length === 1 ? 'deze ploeg' : 'deze ploegen'} en kwam hier als gast meespelen.</p></div>` : ''}
    ${guestEntries.length ? `<div class="sec">${icI(IC.link)} Ook gastspeler bij</div><div class="card">${guestEntries.map(([t, c]) => rijAndere(t, `<span style="flex:1">${esc(t)}</span><span style="font-weight:800">${c} ${c===1?'wedstrijd':'wedstrijden'}</span>`)).join('')}</div>` : ''}
    ${/* Elke rij opent zijn VOLLEDIGE pagina bij die andere ploeg (apart van deze). Dezelfde pagina,
         dezelfde berekening: ze filtert op ploegnaam en op het kenmerk dat hij daar droeg. Heeft een
         kijker geen recht op dat kenmerk (magSpelerZien), dan blijft de rij gewoon tekst. Titel: niet
         "eerder bij", want vanaf de oude ploeg bekeken is de nieuwe ploeg de LATERE. */ ''}
    ${/* De knop staat er voor wie aan deze speler gekoppeld is, en sinds v3.0.2 ook voor de eigenaar en de
          clubbeheerders: zij lezen de carrière per ploeg (zie openMijnSpeler). */ ''}
    ${careerEntries.length ? `<div class="sec">${icI(IC.swap)} Carrière — andere ploeg</div><div class="card">${careerEntries.map(([t, c]) => {
      const open = magSpelerZien(c.rosterId || null);
      return `<div class="stat-row"${open ? ` style="cursor:pointer" onclick="openPlayerDetailAndere('${jsq(name)}','${jsq(t)}','${jsq(c.rosterId || '')}')"` : ''}><span style="flex:1">${esc(t)}</span><span style="color:var(--txt2);font-size:13px">${c.mp} ${c.mp===1?'wedstrijd':'wedstrijden'}${c.goals?` · ${c.goals} ${icI(IC.ball)}`:''}${c.assists?` · ${c.assists} ${icI(IC.assist)}`:''}</span>${open ? '<span style="color:var(--txt2);margin-left:8px">›</span>' : ''}</div>`;
    }).join('')}<p style="font-size:12px;color:var(--txt2);margin:6px 0 0">Enkel wedstrijden die op dit toestel staan.</p></div>` : ''}
    ${/* HOE HIJ SCOORDE (Tim, 27-09-2026: "zet het er misschien toch maar bij per speler, maar met een
         melding, enkel wanneer geregistreerd"). Ik had dit bij het ontwerp bewust weggelaten: een
         jeugdspeler maakt er een handvol per seizoen, en dan lees je ruis als een patroon. Daarom
         staat de regel eronder er ook echt: die zegt over hoeveel van zijn doelpunten het gaat, zodat
         "Counter 2" niet leest als zijn volledige verhaal.
         Enkel wanneer er iets ingevuld is — bij een speler zonder die woorden hoort hier niets. */ ''}
    ${pWijzeMet ? `<div class="sec">${icI(IC.goal)} Hoe hij scoorde</div><div class="card">
      ${wijzeRijen(pWijze, 'var(--grn)')}
      <p style="font-size:12px;color:var(--txt2);margin:8px 0 0">Enkel de doelpunten waarbij ingevuld is hoe ze vielen: <b>${pWijzeMet} van ${pWijzeTot}</b>. Strafschoppen worden vanzelf meegeteld.</p>
    </div>` : ''}
    ${/* Strafschoppen: tijdens de wedstrijd en in een reeks samengeteld. Enkel tonen wie er ooit
         één nam — anders staat er bij elke speler een lege rubriek. */ ''}
    ${penGenomen ? `<div class="sec">${icI(IC.penalty)} Strafschoppen</div><div class="card">
      <div class="stat-row"><span style="flex:1">Genomen</span><span style="font-weight:800">${penGenomen}</span></div>
      <div class="stat-row"><span style="flex:1">Gescoord</span><span style="font-weight:800">${penGescoord} <small style="color:var(--txt2);font-weight:400">van de ${penGenomen}</small></span></div>
      <p style="font-size:12px;color:var(--txt2);margin:6px 0 0">Tijdens de wedstrijd en in een strafschoppenreeks samengeteld.</p>
    </div>` : ''}
    ${(yc || rc) ? `<div class="sec">${icI(IC.cardY)} Kaarten</div><div class="card"><div class="stat-row"><span style="flex:1">Gele kaarten</span><span style="font-weight:800">${yc}</span></div><div class="stat-row"><span style="flex:1">Rode kaarten</span><span style="font-weight:800">${rc}</span></div></div>` : ''}
    ${keeperApps ? `<div class="sec">${icI(IC.save)} Als doelman</div><div class="card"><div class="stat-row"><span style="flex:1">Wedstrijden in doel</span><span style="font-weight:800">${keeperApps}</span></div><div class="stat-row"><span style="flex:1">Clean sheets</span><span style="font-weight:800">${cs}</span></div></div>` : ''}
    <div class="sec">${icI(IC.ball)} Wedstrijden</div>
    <div class="card">${rows.map(r => `<div class="stat-row" style="cursor:pointer" onclick="go('detail','${r.m.id}')">
      <span style="flex:1">
        <b style="font-size:14px">${esc(matchTitle(r.m))}</b>
        <small style="color:var(--txt2);display:block">${matchWhen(r.m)} · ${scoreTxt(r.m)}${r.g ? ` · ${icI(IC.goal)}×${r.g}` : ''}${r.a ? ` · ${icI(IC.assist)}×${r.a}` : ''}${r.y ? ` · ${icI(IC.cardY).repeat(r.y)}` : ''}${r.r ? ` · ${icI(IC.cardR).repeat(r.r)}` : ''}</small>
      </span>
      <span style="font-weight:800">${r.pms > 0 ? playedMin(r.pms) + "'" : '–'}</span>
    </div>`).join('')}</div>
    ${/* Het deeltje Tornooien staat helemaal onderaan (Tim, 30-11-2026). */ ''}${tournamentBlock}`;
}

// Het kleurenvenster voor de pictogrammen op de tegels (Instellingen → Weergave). Een tik op een kleur bewaart ze
// en sluit het venster. Per toestel; zie icoonKleur in core.js.
function icoonKleurVenster() {
  openModal(`<h3>${icI(IC.shirt)} Kleur van de pictogrammen</h3>
    <p style="font-size:13px;color:var(--txt2);margin-bottom:14px">Kies de kleur voor de pictogrammen op de tegels van het ploegscherm. Enkel op dit toestel. <b>Standaard</b> volgt de hoofdkleur van de ploeg.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-bottom:14px">${icoonKleurenNu().map(([c, n]) => {
      const gekozen = icoonKleur() === c;
      // Vinkje donker op een lichte (pastel)kleur, wit op een donkere: anders zie je het niet.
      const lum = c ? (parseInt(c.slice(1, 3), 16) * 0.299 + parseInt(c.slice(3, 5), 16) * 0.587 + parseInt(c.slice(5, 7), 16) * 0.114) : 0;
      return `<button type="button" title="${esc(n)}" aria-label="${esc(n)}" aria-pressed="${gekozen}" onclick="closeModal();setIcoonKleur('${c}')" style="width:44px;height:44px;border-radius:50%;border:${gekozen ? '3px solid var(--txt)' : '2px solid var(--bdr)'};background:${c || 'var(--ico-def)'};cursor:pointer;padding:0;display:inline-flex;align-items:center;justify-content:center;color:${c === '' ? (darkOn() ? '#171717' : '#fff') : (lum > 170 ? '#171717' : '#fff')};font-size:18px;font-weight:800">${c === '' ? 'A' : (gekozen ? '✓' : '')}</button>`;
    }).join('')}</div>
    <button class="btn btn-gray" onclick="closeModal()">Sluiten</button>`);
}
// ===================== SETUP / SETTINGS (club-branding) =====================
function renderSettings(isFirst) {
  return `
  <div class="hdr"><button class="back" onclick="terug(_settingsFrom||'home')">‹</button><h1>Instellingen</h1></div>
  <div class="content">
    ${(cloudReady && activeTeamId && isAdmin) ? `<p style="font-size:12px;color:var(--txt2);margin-bottom:14px">Kijkers uitnodigen, beheren of verwijderen? Dat doe je op het <b>ploegscherm</b>, bij "Mensen met toegang".</p>` : ''}
    <div class="sec">Weergave</div>
    <div class="card">
      <div><b style="font-size:15px">${icI(IC.moon)} Donkere modus</b><div style="font-size:12px;color:var(--txt2);margin-bottom:9px">Rustiger scherm, handig 's avonds. Met <b>Automatisch</b> volgt de app de instelling van je toestel${darkPref()==='auto'?` — nu ${systemDark()?'donker':'licht'}`:''}.</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${[['0','Uit'],['1','Aan'],['auto','Automatisch']].map(([v,l]) => `<span class="start-chip ${darkPref()===v?'on':''}" onclick="setDarkPref('${v}')">${l}</span>`).join('')}</div></div>
      ${/* Kleur van de pictogrammen op de tegels, per toestel. Een bolletje per kleur, het gekozen bolletje heeft
           een vinkje; "Standaard" volgt de hoofdkleur van de ploeg (groen bij de standaardkleuren). */ ''}
      <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--bdr);display:flex;align-items:center;gap:10px;cursor:pointer" onclick="icoonKleurVenster()" role="button" tabindex="0">
        <div style="flex:1;min-width:0"><b style="font-size:15px">${icI(IC.shirt)} Kleur van de pictogrammen</b>
          <div style="font-size:12px;color:var(--txt2)">Voor de pictogrammen op de tegels van het ploegscherm.</div></div>
        <span style="width:26px;height:26px;border-radius:50%;background:${icoonKleur() || 'var(--ico-def)'};border:2px solid var(--bdr);flex:none"></span>
        <span style="color:var(--txt2)">›</span>
      </div>
      ${(() => {
        // OPSTARTEN, BIJ WEERGAVE (v3.0.4): hoe de app er uitziet en waar ze opent hoort bij elkaar, en het stond
        // eerder onder Account. Zelfde chips als de donkere modus. Per toestel. Standaard "Mijn ploegen";
        // "Mijn laatste ploeg" opent rechtstreeks in de ploeg waar je het laatst was (en dan brengt het huisje je
        // ook naar die ploeg, zie thuisDoel).
        if (!cloudReady || isGuest || !currentUser) return '';
        const k = startSchermKeuze();
        return `<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--bdr)"><b style="font-size:15px">${icI(IC.home)} Opstarten</b>
          <div style="font-size:12px;color:var(--txt2);margin-bottom:9px">Waar opent de app op dit toestel? Het huisje brengt je daar ook naartoe.</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">${[['ploegen', 'Mijn ploegen'], ['ploeg', 'Mijn laatste ploeg']].map(([v, l]) => `<span class="start-chip ${k === v ? 'on' : ''}" onclick="setStartScherm('${v}')">${l}</span>`).join('')}</div></div>`;
      })()}
    </div>
    ${('Notification' in window) ? `<div class="sec">Meldingen</div>
    <div class="card">
      <div style="display:flex;align-items:center;gap:10px"><div style="flex:1"><b style="font-size:15px">${icI(IC.bell)} Melding bij doelpunt</b><div style="font-size:12px;color:var(--txt2)">Ook als de app op de achtergrond staat. Op iPhone/iPad enkel als de app op je beginscherm staat (iOS 16.4+).</div></div>
        <span class="start-chip ${bgNotifOn()?'on':''}" onclick="toggleBgNotif()">${bgNotifOn()?'Aan':'Uit'}</span></div>
    </div>` : ''}
    ${currentUser ? `<div class="sec">Account</div>
    <div class="card">
      <p style="font-size:15px;font-weight:700;margin-bottom:2px">${esc(currentUser.displayName || (isGuest ? 'Gast' : currentUser.email))}</p>
      <p style="font-size:12px;color:var(--txt2);margin-bottom:12px">${isGuest ? 'Je kijkt mee als gast, zonder eigen account.' : esc(currentUser.email) + (eigenGsm ? '<br>' + esc(eigenGsm) : '')}</p>
      ${(!isGuest && currentUser.email && !currentUser.emailVerified) ? `
      <div class="viewer-banner" style="background:var(--org-pale,#fff3e0);color:#b45309;border-color:#fbbf24;margin-bottom:12px;text-align:left">
        ${/* Twee dingen die deze tekst moet overleven. (1) Ze wordt ook gelezen door iemand die al
              ploegbeheerder is — de meeste trainers zijn dat, want ze komen binnen via een uitnodigingslink
              en worden daarna gepromoveerd; "zonder bevestiging kan je niet aangesteld worden" klonk voor
              hen als een dreiging dat ze rechten verliezen. (2) Accounts van vóór v0.37.0 hebben nooit een
              bevestigingsmail gekregen, dus "klik de link in de mail die we je stuurden" verwees hen naar
              iets dat niet bestaat. Geen datumlogica om die twee groepen te scheiden: één tekst die voor
              beide klopt is hier minder fragiel. */ ''}
        ${icI(IC.warn)} <b>E-mailadres nog niet bevestigd.</b> Klik de link in de bevestigingsmail, of stuur
        ze hieronder opnieuw als je er geen gekregen hebt — bestond je account al vóór deze stap, dan is er
        nooit een verstuurd. Wat je nu al bent, blijf je; bevestigen is nodig om later nieuw aangesteld te
        worden als ploeg- of clubbeheerder, en het laat anderen zien dat dit adres echt van jou is.</div>
      <button class="btn btn-pale" onclick="checkVerifiedNow(this)">${icI(IC.done)} Ik heb de link aangeklikt</button>
      <button class="btn btn-pale" style="margin-top:8px;margin-bottom:8px" onclick="resendVerification(this)">${icI(IC.mail)} Bevestigingsmail opnieuw sturen</button>` : ''}
      <button class="btn btn-pale" onclick="confirmChangeName()">${icI(IC.edit)} Naam wijzigen</button>
      ${isGuest ? '' : `
      <button class="btn btn-pale" style="margin-top:8px" onclick="modalGsm()">${icI(IC.edit)} ${eigenGsm ? 'Gsm-nummer wijzigen' : 'Gsm-nummer toevoegen'}</button>
      ${/* Wie enkel via Google aanmeldt, heeft hier geen wachtwoord; zijn adres hoort bij zijn Google-account. */ ''}
      ${!heeftWachtwoord() ? '<p style="font-size:12px;color:var(--txt2);margin:8px 0 0">Je meldt je aan met Google. Je e-mailadres en wachtwoord beheer je in je Google-account.</p>' : `
      <button class="btn btn-pale" style="margin-top:8px" onclick="confirmChangeEmail()">${icI(IC.mail)} E-mailadres wijzigen</button>
      <button class="btn btn-pale" style="margin-top:8px" onclick="confirmChangePassword()">${icI(IC.lock)} Wachtwoord wijzigen</button>`}`}
      <button class="btn btn-gray" style="margin-top:8px" onclick="cloudLogout()">Afmelden</button>
      ${isGuest ? '' : `<button class="btn btn-red" style="margin-top:8px" onclick="confirmDeleteAccount()">Account verwijderen</button>`}
    </div>` : ''}
    ${(() => {
      // MIJN PLOEGEN, MET EEN WEG ERUIT (v2.40.0). Enkel de ploegen die je als KIJKER volgt: een beheerder
      // verlaat een ploeg niet zo. Zie confirmPloegVerlaten in views-account.js.
      if (!cloudReady || isGuest || !currentUser) return '';
      const kijk = Object.keys(userTeams || {}).filter(t => userTeams[t] === 'viewer');
      if (!kijk.length) return '';
      return `<div class="sec">Ploegen die ik volg</div><div class="card">
        <p style="font-size:12px;color:var(--txt2);margin:0 0 8px">Ploegen die je volgt. Verlaat je er één, dan blijft de carrière van de speler aan wie je gekoppeld bent zichtbaar bij Mijn spelers.</p>
        ${kijk.map(t => `<div class="stat-row"><span style="flex:1">${esc(teamNames[t] || 'Ploeg')}</span><button class="btn btn-pale btn-sm" style="width:auto;margin:0" onclick="confirmPloegVerlaten('${jsq(t)}')">Verlaten</button></div>`).join('')}
      </div>`;
    })()}
    <div class="sec">Over de app</div>
    <div class="card">
      <div class="stat-row"><span style="color:var(--txt2)">Versie</span><span style="font-weight:700">${APP_VERSION}</span></div>
      ${isGuest ? '' : `<button class="btn btn-pale" style="margin-top:10px" onclick="go('nieuws')">${icI(IC.medal)} Wat is er nieuw</button>`}
      <button class="btn btn-pale" style="margin-top:${isGuest ? '10' : '8'}px" onclick="go('handleiding')">${icI(IC.clipboard)} Handleiding</button>
      <button class="btn btn-pale" style="margin-top:8px" onclick="reportProblem()">${icI(IC.mail)} Probleem melden</button>
      <button class="btn btn-pale" style="margin-top:8px" onclick="showPrivacyModal()">${icI(IC.shieldLock)} Privacyverklaring</button>
    </div>
    ${/* Heette "Back-up & herstel", maar dat botste met de Prullenmand: het één is overzetten naar
          een ander toestel, het ander is terughalen wat je verwijderde. Twee knoppen die allebei
          naar "iets van vroeger" klonken. De naam zegt nu wat het is — een bestand met wat er op
          DIT toestel staat — en verwijst door voor het andere geval. */ ''}
    ${canManage() ? `<div class="sec">Dit toestel</div>
    <div class="card">
      <p style="font-size:13px;color:var(--txt2);margin-bottom:10px">Een bestand met de wedstrijden en spelers die nu op dit toestel staan. Bedoeld om over te zetten naar een ander toestel.</p>
      <p style="font-size:12px;color:var(--txt2);margin-bottom:12px">Iets per ongeluk verwijderd? Dat haal je terug via de <b>Prullenmand</b> op het ploegscherm, niet hier.</p>
      ${(() => { const t = localStorage.getItem('voetbal_last_backup'); return `<p style="font-size:12px;color:${t?'var(--txt2)':'var(--org2)'};margin-bottom:10px">${t?('Laatste bestand: '+fmtDate(+t)):`${icI(IC.warn)} Nog geen bestand gedownload.`}</p>`; })()}
      <button class="btn btn-pale" onclick="exportBackup()">${icI(IC.download)} Bestand downloaden</button>
      <label class="file-btn" style="margin-top:8px">${icI(IC.upload)} Bestand inlezen<input type="file" accept="application/json,.json" onchange="importBackup(this)"></label>
    </div>` : ''}
  </div>`;
}

// ===================== WAT IS ER NIEUW — ALS PAGINA (v3.0.6) =====================
// De melding bij de opstart verschijnt maximaal drie keer en dan nooit meer. Wie ze weggeklikt heeft, kan ze hier
// teruglezen, samen met die van eerdere versies. Dezelfde teksten als de melding (RELEASE_NOTES in core.js), dus
// ze lopen nooit uit de pas. Wie de melding niet krijgt (een kijker bij een tekst voor beheerders) ziet die tekst
// hier ook niet; een tekst met een eigen kijkersversie toont die versie.
function nieuwsKaarten() {
  const beheerder = nieuwsBeheerder();
  return Object.keys(RELEASE_NOTES)
    .map(k => ({ k, basis: RELEASE_NOTES[k] }))
    .filter(x => beheerder || x.basis.ookKijkers || x.basis.kijkers)
    .sort((a, b) => {
      // Een sleutel is "MAJOR.MINOR", of enkel "MAJOR" ("1"): dan telt de minor als 0, anders landt "1" tussen 2.24 en 1.72.
      const delen = k => { const d = k.split('.'); return [parseInt(d[0], 10) || 0, parseInt(d[1], 10) || 0]; };
      const [am, an] = delen(a.k), [bm, bn] = delen(b.k);
      return bm - am || bn - an;
    })
    .map(x => ({ k: x.k, nt: (x.basis.kijkers && !beheerder) ? Object.assign({}, x.basis, x.basis.kijkers) : x.basis }));
}
function renderNieuws() {
  const kaarten = nieuwsKaarten();
  return `<div class="hdr"><button class="back" onclick="terug('settings')">‹</button><h1>${icI(IC.medal)} Wat is er nieuw</h1></div>
  <div class="content">
    ${kaarten.length ? kaarten.map(({ k, nt }) => `<div class="card" style="margin-bottom:14px">
      <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:6px"><b style="font-size:16px;flex:1">${esc(nt.titel || 'Nieuw')}</b><span style="font-size:12px;color:var(--txt2)">versie ${esc(k)}</span></div>
      <div style="font-weight:800;font-size:14px;margin-bottom:4px">${esc(nt.kop || '')}</div>
      <p style="font-size:14px;color:var(--txt2);margin:0 0 8px">${esc(nt.intro || '')}</p>
      ${(nt.punten || []).length ? `<div class="sec" style="margin-top:6px">${esc(nt.kopPunten || 'Ook nieuw')}</div>
        <ul style="margin:0;padding-left:20px;font-size:14px;color:var(--txt2);line-height:1.6">${nt.punten.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
    </div>`).join('') : `<p style="text-align:center;color:var(--txt2)">Nog niets om te tonen.</p>`}
    <p style="font-size:12px;color:var(--txt2);text-align:center">Je huidige versie: ${esc(APP_VERSION)}</p>
  </div>`;
}
// Bevestigingsmail opnieuw versturen. Knop wordt meteen uitgeschakeld: Firebase knijpt herhaalde
// aanvragen af, en twee tikken zou enkel een tweede mail-die-niet-komt opleveren.
async function resendVerification(btn) {
  if (!currentUser || currentUser.isAnonymous) return;
  const zet = (tekst, uit) => { if (!btn) return; btn.disabled = uit; btn.style.opacity = uit ? '.6' : ''; btn.innerHTML = icI(IC.mail) + ' ' + tekst; };
  zet('Bezig...', true);
  try {
    await currentUser.sendEmailVerification();
    showToast('Bevestigingsmail verstuurd naar ' + currentUser.email + '. Kijk ook in je spammap.', 'ok');
    zet('Mail verstuurd', true);
  } catch (e) {
    showToast(e && e.code === 'auth/too-many-requests'
      ? 'Er is er net al één verstuurd. Wacht even en kijk in je spammap.'
      : 'Versturen mislukt. Probeer het later opnieuw.', 'err');
    zet('Bevestigingsmail opnieuw sturen', false);
  }
}
// Of een adres bevestigd is, staat op twee plaatsen: in het gebruikersrecord (dat bepaalt of de
// herinnering verdwijnt) én in het token dat de app bij het aanmelden kreeg (dat bepaalt of de
// databank een wijziging aanvaardt). Klik je de link aan in je mailprogramma, dan lopen die twee
// niet mee: `reload()` verse't het record, maar het token blijft zeggen dat je niet bevestigd bent
// tot het vernieuwd wordt. Zonder die vernieuwing zou de herinnering verdwijnen terwijl de databank
// de bijwerking stil weigert — en bleef je onaanstelbaar. Vandaar `getIdToken(true)` ertussen.
async function refreshEmailVerified() {
  if (!currentUser || currentUser.isAnonymous || currentUser.emailVerified) return false;
  try {
    await currentUser.reload();
    if (!currentUser.emailVerified) return false;
    try { await currentUser.getIdToken(true); } catch (e) {}
    writeUserEmailIndex(currentUser);
    // Ook de ledeninformatie van de actieve ploeg, want daar leest de ploegbeheerder het.
    if (activeTeamId && userTeams && userTeams[activeTeamId]) writeMemberInfo(activeTeamId, userTeams[activeTeamId]);
    // Ook 'home': sinds v1.40.0 staat de herinnering daar ook, en wie de link in zijn mailprogramma
    // aanklikt en terugkomt (de visibilitychange hieronder) hoort ze dan meteen weg te zien gaan.
    if (view === 'settings' || view === 'setup' || view === 'home') render();
    return true;
  } catch (e) { return false; }
}
// Terugkomen uit je mailprogramma is genoeg: navigeren naar Instellingen hoeft niet. Doet niets
// zodra het adres bevestigd is (de functie stopt dan meteen), dus dit kost verder niets.
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshEmailVerified(); });
// Knop in de herinnering, voor wie niet wil wachten of niet ziet dat het al goed zit.
async function checkVerifiedNow(btn) {
  if (btn) { btn.disabled = true; btn.style.opacity = '.6'; btn.innerHTML = icI(IC.timer) + ' Bezig...'; }
  const ok = await refreshEmailVerified();
  if (ok) { showToast('Je e-mailadres is bevestigd. Bedankt!', 'ok'); return; }
  showToast('Nog niet bevestigd. Klik eerst de link in de mail aan; die kan even onderweg zijn.', 'err');
  if (btn) { btn.disabled = false; btn.style.opacity = ''; btn.innerHTML = icI(IC.done) + ' Ik heb de link aangeklikt'; }
}
function showPrivacyModal() {
  openModal(`<h3>${icI(IC.shieldLock)} Privacyverklaring</h3>
    <div style="font-size:13px;color:var(--txt2);line-height:1.7;text-align:left;max-height:60vh;overflow-y:auto;padding-right:4px">
      <p style="margin-bottom:10px"><b style="color:var(--txt)">Verwerkingsverantwoordelijke</b><br>
      Tim Buyse<br>
      <a href="mailto:${FEEDBACK_EMAIL}" style="color:var(--grn)">Contacteer ons via e-mail</a></p>

      <p style="margin-bottom:10px"><b style="color:var(--txt)">Doel van de app</b><br>
      MatchDelegate is een interne beheersapp voor sportploegen. Ze laat beheerders toe wedstrijden op te volgen, speelminuten bij te houden en spelersgegevens te beheren. De app is uitsluitend bedoeld voor intern gebruik.</p>

      <p style="margin-bottom:10px"><b style="color:var(--txt)">Welke gegevens verwerken we?</b><br>
      • E-mailadres, naam en gsm-nummer van gebruikers (accounts). Het gsm-nummer dient om je te kunnen contacteren over de app; enkel jijzelf en de maker van de app kunnen het zien. De maker kan zelf ook een nummer bij je account noteren; dat ziet niemand anders, en je kan het altijd opvragen of laten verwijderen<br>
      • Spelersgegevens: naam, rugnummer, positie, notities<br>
      • Wedstrijdgegevens: speelminuten, doelpunten, assists, gele en rode kaarten<br>
      • Teamlidmaatschappen en rollen (beheerder / kijker)</p>

      <p style="margin-bottom:10px"><b style="color:var(--txt)">Rechtsgrond</b><br>
      Gegevens worden verwerkt op basis van toestemming. Gebruikers registreren zich vrijwillig en voegen zelf spelersgegevens toe.</p>

      <p style="margin-bottom:10px"><b style="color:var(--txt)">Bewaartermijn</b><br>
      Gegevens worden bewaard zolang een account actief is. Bij verwijdering van een account worden de gekoppelde gegevens gewist.</p>

      <p style="margin-bottom:10px"><b style="color:var(--txt)">Verwerkers</b><br>
      De app maakt gebruik van <b>Firebase</b> (Google LLC) voor authenticatie en gegevensopslag. Gegevens worden opgeslagen op servers van Google binnen de Europese Economische Ruimte. Google treedt op als verwerker conform de GDPR.</p>

      <p style="margin-bottom:10px"><b style="color:var(--txt)">Jouw rechten</b><br>
      Als betrokkene heb je het recht op inzage, correctie en verwijdering van je gegevens. Je kunt je account zelf verwijderen via Instellingen → Account verwijderen. Voor andere vragen of verzoeken kun je <a href="mailto:${FEEDBACK_EMAIL}" style="color:var(--grn)">contact opnemen via e-mail</a>.</p>

      <p style="margin-bottom:4px"><b style="color:var(--txt)">Klachten</b><br>
      Je hebt het recht een klacht in te dienen bij de Gegevensbeschermingsautoriteit (GBA): <a href="https://www.gegevensbeschermingsautoriteit.be" style="color:var(--grn)" target="_blank">gegevensbeschermingsautoriteit.be</a></p>
    </div>
    <button class="btn btn-gray" style="margin-top:14px" onclick="closeModal()">Sluiten</button>`);
}

let _jspdfLoading = null;
// Laadt jsPDF + autoTable (~450KB) pas bij een effectieve PDF-export, niet bij elke opstart.
function loadJsPDF() {
  if (window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API.autoTable) return Promise.resolve();
  if (_jspdfLoading) return _jspdfLoading;
  _jspdfLoading = new Promise((resolve, reject) => {
    const s1 = document.createElement('script');
    s1.src = 'pdf/jspdf.umd.min.js';
    s1.onload = () => {
      const s2 = document.createElement('script');
      s2.src = 'pdf/jspdf.plugin.autotable.min.js';
      s2.onload = () => resolve();
      s2.onerror = () => reject(new Error('jspdf.plugin.autotable.min.js niet geladen'));
      document.head.appendChild(s2);
    };
    s1.onerror = () => reject(new Error('jspdf.umd.min.js niet geladen'));
    document.head.appendChild(s1);
  });
  return _jspdfLoading;
}


// De spelerskern van ÁLLE ploegen van deze gebruiker, elk bij zijn eigen ploeg. Vóór versie 3 zat er
// maar één kern in een back-up — die van de ploeg die op dat moment open stond — terwijl de
// wedstrijden van alle ploegen er wél in zaten. Wie via het tandwieltje een back-up nam, wist dus
// niet wiens spelers hij meenam, en bij het terugzetten niet wiens spelers hij overschreef.
async function backupKernen() {
  const uit = [];
  for (const tid of Object.keys(userTeams || {})) {
    let arr = [];
    // De actieve ploeg staat in de gewone sleutel; de andere in hun eigen cache van een eerder bezoek.
    if (tid === activeTeamId) arr = getTeamsV2();
    if (!arr.length) { try { arr = JSON.parse(localStorage.getItem(rosterCacheKey(tid)) || '[]'); } catch (e) { arr = []; } }
    if (!Array.isArray(arr)) arr = [];
    // Nooit op dit toestel geopend? Dan bij de cloud halen, zodat een back-up compleet is en niet
    // afhangt van waar je toevallig al geweest bent.
    if (!arr.length && cloudReady && fbdb) {
      try {
        const v = (await fbOnce(fbdb.ref('teams/' + tid + '/roster'))).val();
        arr = v ? (Array.isArray(v) ? v : Object.values(v)) : [];
      } catch (e) { arr = []; }
    }
    uit.push({ teamId: tid, teamName: teamNames[tid] || '', rol: userTeams[tid] || '', kernen: arr });
  }
  return uit;
}
async function exportBackup() {
  const matches = await dbAll();
  const ploegen = await backupKernen();
  const data = { app: 'voetbal', version: 3, exportedAt: Date.now(), matches, ploegen,
    settings: { countdown: localStorage.getItem('voetbal_countdown'),
      tournaments: localStorage.getItem('voetbal_tournaments') } };
  // Wat er in dit bestand zit, meteen zeggen — anders weet je pas bij het terugzetten wat je hebt.
  const nP = ploegen.filter(p => (p.kernen || []).length).length;
  showToast(`Back-up: ${matches.length} ${matches.length === 1 ? 'wedstrijd' : 'wedstrijden'}, spelers van ${nP} ${nP === 1 ? 'ploeg' : 'ploegen'}.`, 'ok');
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `voetbal-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  localStorage.setItem('voetbal_last_backup', String(Date.now()));
}
function importBackup(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = e => {
    let data;
    try { data = JSON.parse(e.target.result); } catch (err) { showToast('Ongeldig back-upbestand.', 'err'); return; }
    // Losse wedstrijd?
    if (data && data.app === 'voetbal-match' && data.match) {
      // EERST DE PLOEG CONTROLEREN (audit 25-08-2026). Deze ingang nam de wedstrijd over met háár
      // eigen teamId/teamName, terwijl cloudOnLocalMatchSave altijd naar de ACTIEVE ploeg schrijft —
      // zonder de cross-team-wachter die de tornooivariant wél heeft. Een wedstrijd van U9 kon zo in
      // de cloud van U13 belanden. Het herstelscherm vraagt netjes een doelploeg; deze niet.
      // Zelfde regel als bij een wedstrijd die in de verkeerde ploeg is aangemaakt (Tim, 24-08-2026):
      // weigeren in plaats van verhuizen. Wissel van ploeg en lees het bestand daar opnieuw in.
      const bestandPloeg = (data.match.teamName || '').trim();
      const huidigePloeg = cloudReady ? (teamNames[activeTeamId] || '') : '';
      const lokaleNamen = (typeof getTeamsV2 === 'function' ? getTeamsV2() : []).map(t => (t.name || '').trim());
      const past = cloudReady
        ? (!!bestandPloeg && bestandPloeg === (huidigePloeg || '').trim())
        : (!bestandPloeg || lokaleNamen.includes(bestandPloeg));
      if (!past) {
        openModal(`<h3>${icI(IC.warn)} Andere ploeg</h3>
          <p style="text-align:left;color:var(--txt2);margin-bottom:14px">Dit bestand hoort bij <b>${esc(bestandPloeg || 'een onbekende ploeg')}</b>${cloudReady ? `, en je staat nu in <b>${esc(huidigePloeg || 'geen ploeg')}</b>` : ''}. Een wedstrijd hoort bij één ploeg, dus we zetten ze niet zomaar over.</p>
          <p style="text-align:left;color:var(--txt2);font-size:13px;margin-bottom:14px">Wissel eerst naar ${esc(bestandPloeg || 'de juiste ploeg')} en lees het bestand daar opnieuw in.</p>
          <button class="btn btn-gray" onclick="closeModal()">Sluiten</button>`);
        input.value = ''; return;
      }
      pendingRestore = { matches: [data.match], settings: null, single: true };
      openModal(`<h3>Wedstrijd importeren?</h3>
        <p style="text-align:center;color:var(--txt2);margin-bottom:16px"><b>${esc(data.match.teamName||'')} vs ${esc(data.match.opponent||'')}</b><br>Deze wordt toegevoegd aan je bestaande wedstrijden.</p>
        <button class="btn btn-green" onclick="doRestore('merge')">＋ Toevoegen</button>
        <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
      input.value = ''; return;
    }
    if (!data || data.app !== 'voetbal' || !Array.isArray(data.matches)) { showToast('Dit lijkt geen geldige voetbal-back-up.', 'err'); return; }
    pendingRestore = data;
    herstelBouwGroepen();
    go('herstel');
    input.value = '';
  };
  reader.readAsText(f);
}

let pendingRestore = null;
// ===================== TERUGGEVONDEN: wat er per ongeluk gewist is =====================
// De back-ups van een verwijderde wedstrijd, ploeg of tornooi bestonden al in de databank, maar waren
// enkel via de Firebase-console te bekijken — dus in de praktijk onbereikbaar. Hier staan ze.
// Wat waar staat: `deletedMatches/{ploeg}/{id}` met `match` (+ `notes`) bij een wedstrijd, of met
// `tournament` bij een tornooi; `deletedTeams/{ploeg}` met de volledige ploeg, en dat is enkel voor de
// eigenaar leesbaar. Er is geen tombstone-lijst: een verwijdering ís "staat niet meer in de cloud",
// dus terugzetten is gewoon terugschrijven.
let tgvState = null;   // { wedstrijden:[], tornooien:[], ploegen:[], fouten:[] }
// Heet sinds v1.1.0 "Prullenmand" en hangt aan de ploeg (ploegscherm → Prullenmand), met voor de
// eigenaar dezelfde ingang in App-beheer voor de verwijderde ploegen. Als "Teruggevonden" stond ze
// in het oude Beheer-scherm, dat er anders uitzag naargelang je via het ploegscherm of via de
// ploegenlijst binnenkwam — vandaar dat ze eens wel en dan weer niet leek te bestaan.
let _tgvFrom = 'home';
function renderTeruggevonden() {
  setTimeout(loadTeruggevonden, 0);
  return `<div class="hdr"><button class="back" onclick="terug(_tgvFrom||'home')">‹</button><h1>${icI(IC.history)} Prullenmand</h1></div>
    <div class="content" id="tgv-content"><p style="text-align:center;color:var(--txt2)">Zoeken…</p></div>`;
}
async function loadTeruggevonden() {
  const el = document.getElementById('tgv-content');
  if (!el || !fbdb) { if (el) el.innerHTML = '<p style="text-align:center;color:var(--txt2)">Hiervoor is een internetverbinding nodig.</p>'; return; }
  const wedstrijden = [], tornooien = [], ploegen = [];
  // Per ploeg waar je beheerder van bent. Een leesfout (bv. een ploeg waar je toch geen rechten op
  // hebt) mag het scherm niet breken — dan tonen we die ploeg simpelweg niet.
  for (const tid of Object.keys(userTeams || {})) {
    let val = null;
    try { val = (await fbOnce(fbdb.ref('deletedMatches/' + tid))).val(); } catch (e) { continue; }
    Object.entries(val || {}).forEach(([id, e]) => {
      const basis = { tid, id, ploeg: teamNames[tid] || tid, wanneer: e.deletedAt || 0, door: e.deletedByEmail || '' };
      if (e && e.match) wedstrijden.push({ ...basis, match: e.match, notes: e.notes || null, tornooi: e.tournament || null });
      else if (e && e.tournament) tornooien.push({ ...basis, tornooi: e.tournament });
    });
  }
  if (isOwner) {
    try {
      const val = (await fbOnce(fbdb.ref('deletedTeams'))).val() || {};
      Object.entries(val).forEach(([tid, e]) => {
        if (e && e.team) ploegen.push({ tid, naam: ((e.team.info || {}).name) || tid, wanneer: e.deletedAt || 0,
          door: e.deletedByEmail || '', aantalWedstrijden: Object.keys(e.team.matches || {}).length, entry: e });
      });
    } catch (e) {}
  }
  const opTijd = (a, b) => (b.wanneer || 0) - (a.wanneer || 0);
  wedstrijden.sort(opTijd); tornooien.sort(opTijd); ploegen.sort(opTijd);
  tgvState = { wedstrijden, tornooien, ploegen };
  const wanneer = w => w ? fmtDate(w) : 'onbekend wanneer';
  const regel = (titel, onder, knop) => `<div class="ts-team-row" style="cursor:default;flex-direction:column;align-items:stretch;gap:6px">
    <div><b>${titel}</b><br><small style="color:var(--txt2)">${onder}</small></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${knop}</div></div>`;
  const wHtml = wedstrijden.map((w, i) => regel(
    `${esc(w.match.opponent || '(geen tegenstander)')}`,
    `${esc(w.ploeg)} · ${esc(matchWhen(w.match))} · gewist ${esc(wanneer(w.wanneer))}${w.door ? ' door ' + esc(w.door) : ''}${w.tornooi ? ' · hoorde bij tornooi ' + esc(w.tornooi.name || '') : ''}`,
    `<button class="btn btn-green btn-sm" onclick="tgvHerstelWedstrijd(${i})">Terugzetten</button>
     <button class="btn btn-red btn-sm" onclick="tgvWisWedstrijd(${i})">${icI(IC.trash)} Definitief wissen</button>`)).join('');
  const tHtml = tornooien.map((t, i) => regel(
    `${esc(t.tornooi.name || '(naamloos tornooi)')}`,
    `${esc(t.ploeg)}${t.tornooi.date ? ' · ' + esc(fmtDate(new Date(t.tornooi.date + 'T00:00:00').getTime())) : ''} · gewist ${esc(wanneer(t.wanneer))}${t.door ? ' door ' + esc(t.door) : ''}`,
    `<button class="btn btn-green btn-sm" onclick="tgvHerstelTornooi(${i})">Terugzetten</button>
     <button class="btn btn-red btn-sm" onclick="tgvWisTornooi(${i})">${icI(IC.trash)} Definitief wissen</button>`)).join('');
  const pHtml = ploegen.map((p, i) => regel(
    `${esc(p.naam)}`,
    `${p.aantalWedstrijden} ${p.aantalWedstrijden === 1 ? 'wedstrijd' : 'wedstrijden'} · gewist ${esc(wanneer(p.wanneer))}${p.door ? ' door ' + esc(p.door) : ''}`,
    `<button class="btn btn-green btn-sm" onclick="tgvHerstelPloeg(${i})">Ploeg terugzetten</button>
     <button class="btn btn-red btn-sm" onclick="tgvWisPloeg(${i})">${icI(IC.trash)} Definitief wissen</button>`)).join('');
  const leeg = !wedstrijden.length && !tornooien.length && !ploegen.length;
  el.innerHTML = leeg
    ? `<div class="empty" style="padding:24px 0"><div class="ei">${IC.done}</div><p>Niets gewist om terug te vinden.</p></div>`
    : `<p style="font-size:13px;color:var(--txt2);margin-bottom:12px">Wat hier staat, is verwijderd maar bewaard. Terugzetten brengt het volledig terug: gebeurtenissen, opstelling en notities inbegrepen. Wil je iets écht kwijt, dan wis je het <b>definitief</b> — dat kan daarna niet meer teruggehaald worden.</p>
      ${wedstrijden.length ? `<div class="sec">${icI(IC.ball)} Wedstrijden (${wedstrijden.length})</div><div class="card">${wHtml}</div>` : ''}
      ${tornooien.length ? `<div class="sec">${icI(IC.medal)} Tornooien (${tornooien.length})</div><div class="card">${tHtml}</div>` : ''}
      ${ploegen.length ? `<div class="sec">${icI(IC.players)} Ploegen (${ploegen.length})</div><div class="card">${pHtml}</div>
        <p style="font-size:12px;color:var(--txt2);margin-top:6px">Een ploeg terugzetten brengt ook haar spelers, wedstrijden, leden en notities terug. De oude uitnodigingslink werkt niet meer — maak een nieuwe aan.</p>` : ''}`;
}
async function tgvHerstelWedstrijd(i) {
  const w = (tgvState || {}).wedstrijden ? tgvState.wedstrijden[i] : null;
  if (!w || !fbdb) return;
  // ZEG HET ALS HET TORNOOI OOK WEG IS (audit 25-08-2026). De regel in de prullenmand vermeldt netjes
  // "hoorde bij tornooi X", maar dat tornooi wordt hier niet mee teruggezet: de wedstrijd komt dan
  // terug met een verwijzing naar iets dat niet meer bestaat. Het tornooischerm vangt dat op met een
  // duidelijke melding en twee uitwegen, dus het loopt niet dood — maar je hoort het te weten vóór je
  // terugzet, en of het tornooi zelf nog in de prullenmand staat.
  const trnId = w.match.tournamentId;
  const trnInMand = !!trnId && ((tgvState || {}).tornooien || []).some(t => t.tid === w.tid && t.id === trnId);
  // De lokale tornooilijst is die van de ACTIEVE ploeg. Voor een andere ploeg zeggen we enkel iets als het tornooi in de prullenmand staat.
  const trnWeg = !!trnId && (trnInMand || w.tid === activeTeamId) && !getTournaments().some(t => t.id === trnId);
  const extra = !trnWeg ? '' : (trnInMand
    ? ' Let op: het tornooi waar deze wedstrijd bij hoorde staat óók in de prullenmand. Zet eerst dat tornooi terug, dan hangt ze er weer aan.'
    : ' Let op: het tornooi waar deze wedstrijd bij hoorde bestaat niet meer. Ze komt terug als losse wedstrijd.');
  showConfirm(`"${jsq(w.match.opponent || 'Wedstrijd')}" terugzetten bij ${jsq(w.ploeg)}?${jsq(extra)}`, async () => {
    try {
      const m = { ...w.match }; delete m.fromCloud;
      // Eerst de back-up weg, dan terugschrijven: staat de wedstrijd er weer terwijl de back-up nog
      // bestaat, dan zou een tweede tik ze een tweede keer "herstellen" over een intussen bewerkte
      // versie heen.
      await fbdb.ref('deletedMatches/' + w.tid + '/' + w.id).remove();
      await fbdb.ref('teams/' + w.tid + '/matches/' + m.id).set(m);
      if (w.notes) { try { await fbdb.ref('teamNotes/' + w.tid + '/' + m.id).set(w.notes); } catch (e) {} }
      // Lokaal niets schrijven: hoort de wedstrijd bij de actieve ploeg, dan brengt de listener ze
      // meteen binnen. Hoort ze bij een ándere ploeg, dan zou een lokale kopie bij de eerstvolgende
      // synchronisatie juist opgeruimd worden — precies het mechanisme dat vandaag een wedstrijd van
      // een toestel haalde.
      showToast(w.tid === activeTeamId ? 'Wedstrijd teruggezet.' : `Teruggezet bij ${w.ploeg}. Open die ploeg om ze te zien.`, 'ok');
      loadTeruggevonden();
    } catch (e) { showToast('Terugzetten mislukt, probeer opnieuw.', 'err'); }
  }, 'Terugzetten', 'btn-green');
}
async function tgvHerstelTornooi(i) {
  const t = (tgvState || {}).tornooien ? tgvState.tornooien[i] : null;
  if (!t || !fbdb) return;
  showConfirm(`Tornooi "${jsq(t.tornooi.name || '')}" terugzetten?`, async () => {
    try {
      await fbdb.ref('deletedMatches/' + t.tid + '/' + t.id).remove();
      saveTournament(t.tornooi);   // lokaal + het ene child in de cloud
      showToast('Tornooi teruggezet.', 'ok');
      loadTeruggevonden();
    } catch (e) { showToast('Terugzetten mislukt, probeer opnieuw.', 'err'); }
  }, 'Terugzetten', 'btn-green');
}
async function tgvHerstelPloeg(i) {
  const p = (tgvState || {}).ploegen ? tgvState.ploegen[i] : null;
  if (!p || !fbdb || !isOwner) return;
  showConfirm(`Ploeg "${jsq(p.naam)}" volledig terugzetten, met haar spelers, wedstrijden en leden?`, async () => {
    try {
      const e = p.entry;
      await fbdb.ref('teams/' + p.tid).set(e.team);
      if (e.memberInfo) { try { await fbdb.ref('memberInfo/' + p.tid).set(e.memberInfo); } catch (x) {} }
      if (e.teamNotes) { try { await fbdb.ref('teamNotes/' + p.tid).set(e.teamNotes); } catch (x) {} }
      // De omgekeerde index: zonder deze regel staat de ploeg er wel, maar ziet niemand ze in
      // "Mijn ploegen" — ook de leden niet.
      for (const [uid2, rol] of Object.entries((e.team || {}).members || {})) {
        try { await fbdb.ref('users/' + uid2 + '/teams/' + p.tid).set(rol); } catch (x) {}
      }
      // DE CLUB-INDEX HOORT ER OOK BIJ (Tim, 13-09-2026: een teruggezette testploeg stond wél in zijn
      // ploegkeuzescherm maar niet in Clubbeheer, "ik kan ook nergens die ploeg wissen").
      // Een ploeg staat op twee plaatsen: bij de ploeg zelf `info.clubId`, en bij de club een lijstje
      // van haar ploegen. Verwijderen haalde die tweede netjes weg (zie doOwnerDeleteTeam), maar
      // terugzetten schreef ze niet terug. De ploeg bestond dus wél en de leden zagen ze ook, maar
      // Clubbeheer bouwt zijn lijst op uit dat clublijstje — en daar stond ze niet meer in. Gevolg:
      // nergens te archiveren en nergens te verwijderen.
      // De back-up bevat de hele ploeg, dus `info.clubId` staat er gewoon in.
      const clubId = ((e.team || {}).info || {}).clubId;
      if (clubId) { try { await fbdb.ref('clubs/' + clubId + '/teams/' + p.tid).set(true); } catch (x) {} }
      await fbdb.ref('deletedTeams/' + p.tid).remove();
      showToast('Ploeg teruggezet. Herlaad de app om ze te zien.', 'ok');
      loadTeruggevonden();
    } catch (err) { showToast('Terugzetten mislukt, probeer opnieuw.', 'err'); }
  }, 'Terugzetten', 'btn-green');
}
// ---- Definitief wissen uit de prullenmand ----------------------------------------------------
// De prullenmand was een eenrichtingsstraat: alles wat er ooit in belandde, bleef er staan. Wissen is
// hier gewoon het back-upknooppunt verwijderen — exact wat "Terugzetten" als eerste stap al doet, dus
// het vraagt geen ruimere rechten dan wat een beheerder (resp. de eigenaar bij een ploeg) al heeft.
// Bewust GEEN tweede back-up: dan zou "definitief" niet definitief zijn.
async function tgvWisWedstrijd(i) {
  const w = (tgvState || {}).wedstrijden ? tgvState.wedstrijden[i] : null;
  if (!w || !fbdb) return;
  showConfirm(`"${jsq(w.match.opponent || 'Wedstrijd')}" van ${jsq(w.ploeg)} definitief wissen? Daarna is ze onherroepelijk weg — ook terugzetten kan dan niet meer.`, async () => {
    try {
      await fbdb.ref('deletedMatches/' + w.tid + '/' + w.id).remove();
      showToast('Definitief gewist.', 'ok');
      loadTeruggevonden();
    } catch (e) { showToast('Wissen mislukt, probeer opnieuw.', 'err'); }
  }, 'Definitief wissen');
}
async function tgvWisTornooi(i) {
  const t = (tgvState || {}).tornooien ? tgvState.tornooien[i] : null;
  if (!t || !fbdb) return;
  showConfirm(`Tornooi "${jsq(t.tornooi.name || '')}" definitief wissen? Daarna is het onherroepelijk weg — ook terugzetten kan dan niet meer.`, async () => {
    try {
      await fbdb.ref('deletedMatches/' + t.tid + '/' + t.id).remove();
      showToast('Definitief gewist.', 'ok');
      loadTeruggevonden();
    } catch (e) { showToast('Wissen mislukt, probeer opnieuw.', 'err'); }
  }, 'Definitief wissen');
}
async function tgvWisPloeg(i) {
  const p = (tgvState || {}).ploegen ? tgvState.ploegen[i] : null;
  if (!p || !fbdb || !isOwner) return;
  // Zwaarste van de drie: hier hangt de volledige ploeg aan (spelers, wedstrijden, leden, notities).
  showConfirm(`Ploeg "${jsq(p.naam)}" definitief wissen, met haar ${p.aantalWedstrijden} ${p.aantalWedstrijden === 1 ? 'wedstrijd' : 'wedstrijden'}, spelers en notities? Dit is onomkeerbaar.`, async () => {
    try {
      await fbdb.ref('deletedTeams/' + p.tid).remove();
      showToast('Ploeg definitief gewist.', 'ok');
      loadTeruggevonden();
    } catch (e) { showToast('Wissen mislukt, probeer opnieuw.', 'err'); }
  }, 'Definitief wissen');
}

// ===================== TERUGZETTEN, PER PLOEG =====================
// Vroeger waren er twee knoppen: "samenvoegen" of "alles vervangen". Die tweede wiste ALLE
// wedstrijden van ALLE ploegen op het toestel en overschreef bovendien de spelerslijst — en dat is
// het plekje van de ploeg die op dat moment open staat. Het tandwieltje staat op elk scherm, dus je
// wist zelden in welke ploeg je zat. Nu kies je per ploeg wat er terug moet.
let herstelGroepen = [];   // [{ naam, wedstrijden:[], kernen:[], teamId, mijn, aan, mode, naarNaam }]
function herstelBouwGroepen() {
  const d = pendingRestore || {};
  // Groeperen op ploegNAAM: dat is waarop de lijsten filteren en dus wat bepaalt of je een wedstrijd
  // te zien krijgt. De ploegverwijzing is er wel, maar die verschilt per toestel en per ploeg-versie.
  const perNaam = new Map();
  (d.matches || []).forEach(m => {
    const naam = (m.teamName || '').trim() || '(zonder ploegnaam)';
    if (!perNaam.has(naam)) perNaam.set(naam, []);
    perNaam.get(naam).push(m);
  });
  // Welke ploegen zijn van MIJ? Op naam vergelijken, want de wedstrijden dragen een naam.
  const mijnNamen = new Map();   // naam -> teamId
  Object.keys(userTeams || {}).forEach(tid => { const n = (teamNames[tid] || '').trim(); if (n) mijnNamen.set(n, tid); });
  const kernenUitBestand = new Map();
  (d.ploegen || []).forEach(p => { if ((p.teamName || '').trim()) kernenUitBestand.set(p.teamName.trim(), p.kernen || []); });
  let tornooien = [];
  try { tornooien = JSON.parse((d.settings || {}).tournaments || '[]') || []; } catch (e) { tornooien = []; }
  herstelGroepen = [...perNaam.entries()].map(([naam, wedstrijden]) => {
    const teamId = mijnNamen.get(naam) || null;
    // Enkel een ploeg waarvan ik BEHEERDER ben, kan een spelerskern terugkrijgen: bij een kijker
    // weigert de databank die schrijfactie, en dan mislukt het stil.
    const mag = teamId && userTeams[teamId] === 'admin';
    return { naam, wedstrijden, teamId, mijn: !!teamId, magKern: !!mag,
      kernen: kernenUitBestand.get(naam) || [],
      tornooien: tornooien.filter(t => t.teamId && teamId && t.teamId === teamId),
      aan: !!teamId, mode: 'add', naarNaam: '' };
  }).sort((a, b) => (b.mijn - a.mijn) || a.naam.localeCompare(b.naam));
}
function herstelZet(i, veld, waarde) {
  const g = herstelGroepen[i]; if (!g) return;
  g[veld] = veld === 'aan' ? !g.aan : waarde;
  render();
}
function renderHerstel() {
  const d = pendingRestore;
  if (!d) return `<div class="hdr"><button class="back" onclick="terug('settings')">‹</button><h1>Back-up terugzetten</h1></div>
    <div class="content"><p style="text-align:center;color:var(--txt2)">Geen bestand geladen.</p></div>`;
  const mijnOpties = Object.keys(userTeams || {}).filter(tid => userTeams[tid] === 'admin')
    .map(tid => teamNames[tid] || '').filter(Boolean).sort();
  const dat = d.exportedAt ? fmtDate(d.exportedAt) : 'onbekende datum';
  const kaart = (g, i) => {
    const nW = g.wedstrijden.length, nS = (g.kernen || []).length ? ((g.kernen[0].players || []).length) : 0;
    const nT = (g.tornooien || []).length;
    const info = `${nW} ${nW === 1 ? 'wedstrijd' : 'wedstrijden'}`
      + (nS ? ` · ${nS} ${nS === 1 ? 'speler' : 'spelers'}` : '') + (nT ? ` · ${nT} ${nT === 1 ? 'tornooi' : 'tornooien'}` : '');
    if (!g.mijn) {
      // Kan de app niet onderscheiden: verwijderd, of bestaat nog maar jij hoort er niet meer bij.
      // Een ploeg waar je geen lid van bent, mag je niet eens lezen — dus één eerlijke formulering.
      return `<div class="card" style="margin-bottom:10px;border-left:3px solid var(--org)">
        <b style="font-size:15px">${esc(g.naam)}</b>
        <div style="font-size:13px;color:var(--txt2);margin:2px 0 8px">${info}</div>
        <p style="font-size:13px;color:var(--org2);margin:0 0 10px">Deze ploeg zit niet bij mijn ploegen. Haar spelers kunnen niet terug.</p>
        <div class="fg" style="margin-bottom:0"><label>Wedstrijden toewijzen aan</label>
          <select onchange="herstelZet(${i},'naarNaam',this.value)">
            <option value="" ${g.naarNaam===''?'selected':''}>Overslaan</option>
            ${mijnOpties.map(n => `<option value="${esc(n)}" ${g.naarNaam===n?'selected':''}>${esc(n)}</option>`).join('')}
          </select></div>
      </div>`;
    }
    return `<div class="card ${g.aan ? '' : ''}" style="margin-bottom:10px;${g.aan ? 'border-left:3px solid var(--grn)' : 'opacity:.7'}">
      <div style="display:flex;align-items:flex-start;gap:10px">
        <div class="bulk-vink ${g.aan ? '' : ''}" style="${g.aan ? 'background:var(--grn);border-color:var(--grn)' : ''}" onclick="herstelZet(${i},'aan')">${g.aan ? icI(IC.done) : ''}</div>
        <div style="flex:1" onclick="herstelZet(${i},'aan')">
          <b style="font-size:15px">${esc(g.naam)}</b>
          <div style="font-size:13px;color:var(--txt2)">${info}</div>
        </div>
      </div>
      ${g.aan ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
        <span class="start-chip ${g.mode==='add'?'on':''}" onclick="herstelZet(${i},'mode','add')">Toevoegen wat ontbreekt</span>
        <span class="start-chip ${g.mode==='replace'?'on':''}" onclick="herstelZet(${i},'mode','replace')">Volledig terugzetten</span>
      </div>
      <p style="font-size:12px;color:var(--txt2);margin:8px 0 0">${g.mode === 'add'
        ? 'Enkel wedstrijden die je niet meer hebt. Spelers en bestaande wedstrijden blijven staan.'
        : `Wedstrijden van <b>${esc(g.naam)}</b> worden vervangen door die uit het bestand${g.magKern && (g.kernen||[]).length ? ', en ook de spelerskern' : ''}. Andere ploegen blijven ongemoeid.${!g.magKern && (g.kernen||[]).length ? ' Je bent geen beheerder van deze ploeg, dus de spelers blijven zoals ze zijn.' : ''}`}</p>` : ''}
    </div>`;
  };
  const teDoen = herstelGroepen.filter(g => (g.mijn && g.aan) || (!g.mijn && g.naarNaam));
  return `<div class="hdr"><button class="back" onclick="terug('settings')">‹</button><h1>${icI(IC.upload)} Back-up terugzetten</h1></div>
    <div class="content">
      <p style="font-size:13px;color:var(--txt2);margin-bottom:12px">Bestand van <b>${esc(dat)}</b> · ${(d.matches||[]).length} wedstrijden in totaal. Kies per ploeg wat er terug moet. Wat je niet aanvinkt, blijft exact zoals het nu is.</p>
      ${herstelGroepen.map(kaart).join('')}
      ${teDoen.length ? `<button class="btn btn-org" onclick="herstelVoerUit()">${icI(IC.done)} Terugzetten</button>` : `<p style="font-size:13px;color:var(--txt2)">Vink aan wat je terug wil.</p>`}
      <button class="btn btn-gray" style="margin-top:8px" onclick="go('settings')">Annuleren</button>
    </div>`;
}
async function herstelVoerUit() {
  const d = pendingRestore; if (!d) return;
  let toegevoegd = 0, vervangen = 0, kernen = 0, verplaatst = 0;
  const schoon = m => { const c = { ...m }; delete c.fromCloud; return c; };
  for (const g of herstelGroepen) {
    // Ploeg die niet van mij is: enkel wedstrijden, en enkel als je een doelploeg koos.
    if (!g.mijn) {
      if (!g.naarNaam) continue;
      const tid = Object.keys(userTeams).find(t => (teamNames[t] || '').trim() === g.naarNaam);
      const kern = tid === activeTeamId ? (getTeamsV2()[0] || null) : null;
      for (const m of g.wedstrijden) {
        const c = schoon(m);
        c.teamName = g.naarNaam;
        // De ploegverwijzing meenemen als we ze kennen; anders leegmaken in plaats van de oude,
        // niet-bestaande verwijzing te laten staan (die maakt de wedstrijd onbewerkbaar).
        c.teamId = kern ? kern.id : '';
        recomputeScore(c); recomputeOnField(c);
        try { await dbSave(c); verplaatst++; } catch (e) {}
      }
      continue;
    }
    if (!g.aan) continue;
    // De verwijzing naar de spelerslijst gelijkzetten met de kern die we voor deze ploeg kennen.
    // Bij een echte back-up klopt die al (wedstrijden en kern komen van hetzelfde toestel), maar
    // klopt ze niet, dan is zo'n wedstrijd niet bewerkbaar — en dat is precies wat we vandaag
    // hebben opgelost. Kennen we geen kern, dan laten we de verwijzing zoals ze is.
    const kernId = ((g.kernen || [])[0] || {}).id || (g.teamId === activeTeamId ? ((getTeamsV2()[0] || {}).id || '') : '');
    const metKern = m => { const c = schoon(m); if (kernId) c.teamId = kernId; return c; };
    if (g.mode === 'replace') {
      // Enkel de wedstrijden van DEZE ploeg wissen, op naam — precies de verzameling die je in de
      // lijst van die ploeg ziet. Andere ploegen worden niet aangeraakt.
      const bestaand = (await dbAll()).filter(m => ((m.teamName || '').trim() || '(zonder ploegnaam)') === g.naam);
      for (const m of bestaand) { try { await dbDelLocal(m.id); } catch (e) {} }
      for (const m of g.wedstrijden) {
        const c = metKern(m); recomputeScore(c); recomputeOnField(c);
        try { await dbSave(c); vervangen++; } catch (e) {}
      }
      if (g.magKern && (g.kernen || []).length) {
        try {
          cacheRoster(g.teamId, g.kernen);
          if (g.teamId === activeTeamId) saveTeamsV2(g.kernen);
          else if (fbdb) await fbdb.ref('teams/' + g.teamId + '/roster').set(g.kernen);
          kernen++;
        } catch (e) {}
      }
    } else {
      const ids = new Set((await dbAll()).map(m => m.id));
      for (const m of g.wedstrijden) {
        if (ids.has(m.id)) continue;
        const c = metKern(m); recomputeScore(c); recomputeOnField(c);
        try { await dbSave(c); toegevoegd++; } catch (e) {}
      }
    }
    for (const t of (g.tornooien || [])) { try { saveTournament(t); } catch (e) {} }
  }
  pendingRestore = null; herstelGroepen = [];
  const stukjes = [];
  if (toegevoegd) stukjes.push(`${toegevoegd} toegevoegd`);
  if (vervangen) stukjes.push(`${vervangen} teruggezet`);
  if (verplaatst) stukjes.push(`${verplaatst} toegewezen`);
  if (kernen) stukjes.push(`${kernen} ${kernen === 1 ? 'spelerskern' : 'spelerskernen'}`);
  showToast(stukjes.length ? stukjes.join(', ') + '.' : 'Niets gewijzigd.', 'ok');
  go('home');
}
async function doRestore(mode) {
  const data = pendingRestore;
  if (!data) return;
  try {
  // fromCloud strippen: anders ruimt de cloud-listener herstelde wedstrijden die niet
  // (meer) in de cloud staan meteen weer op. Hersteld = lokaal; staat de wedstrijd tóch
  // nog in de cloud, dan wint die versie vanzelf (zelfde id). Pas bij een latere
  // bewerking door een beheerder gaat ze opnieuw naar de cloud van de actieve ploeg.
  const incoming = (data.matches || []).map(m => { const c = { ...m }; delete c.fromCloud; return c; });
  const norm = s => (s || '').trim().toLowerCase();
  // DE 'replace'-TAK IS OPGERUIMD (audit 25-08-2026). Ze wiste de matches-store en zette daarna de
  // instellingen terug uit `data.settings` — maar exportBackup schrijft die sleutels sinds versie 3
  // niet meer weg. Op een moderne back-up deed setOrDel dus localStorage.removeItem op de clubnaam,
  // het clublogo, de SPELERSKERN (voetbal_teams_v2) en het thema. Onbereikbaar (de enige aanroeper is
  // doRestore('merge')), maar dat is precies het soort code dat iemand later "weer aanzet".
  // Komt er ooit opnieuw een volledige-vervangingsmodus, dan hoort ze bij een back-up die die
  // sleutels ook echt meeschrijft.
  if (mode === 'replace') {
    showToast('Volledig vervangen bestaat niet meer — de back-up wordt samengevoegd.', 'err');
    mode = 'merge';
  }
  {   // het samenvoegen (de enige modus die overblijft)
    // Samenvoegen: enkel wedstrijden toevoegen die nog niet bestaan (op id).
    const existing = await dbAll();
    const ids = new Set(existing.map(m => m.id));
    const toAdd = incoming.filter(m => !ids.has(m.id));
    if (toAdd.length) await new Promise((res, rej) => { const tx = db.transaction('matches', 'readwrite'); const st = tx.objectStore('matches'); toAdd.forEach(m => st.put(m)); tx.oncomplete = () => res(); tx.onerror = () => rej(); });
    // Ploegen samenvoegen (op naam) indien aanwezig in de back-up.
    if (data.settings && data.settings.teamsV2) {
      let inc = []; try { inc = JSON.parse(data.settings.teamsV2) || []; } catch (e) {}
      const cur = getTeamsV2(); const keys = new Set(cur.map(t => norm(t.name)));
      inc.forEach(t => { if (!keys.has(norm(t.name))) { cur.push(t); keys.add(norm(t.name)); } });
      saveTeamsV2(cur);
    }
    if (data.settings && data.settings.tournaments) {
      let incT = []; try { incT = JSON.parse(data.settings.tournaments) || []; } catch(e) {}
      const curT = getTournaments(); const tIds = new Set(curT.map(t => t.id));
      incT.forEach(t => { if (!tIds.has(t.id)) { curT.push(t); tIds.add(t.id); } });
      localStorage.setItem('voetbal_tournaments', JSON.stringify(curT));
    }
  }
  localStorage.setItem('voetbal_setup_done', '1');
  pendingRestore = null;
  closeModal(); match = null; applyStoredTheme(); applyDark(); go('home');
  const cloudNote = (cloudReady && activeTeamId) ? ' (als lokale wedstrijden)' : '';
  setTimeout(() => showToast((mode === 'replace' ? 'Back-up hersteld' : 'Back-ups samengevoegd') + cloudNote, 'ok'), 100);
  } catch (e) {
    // Falende IndexedDB-write: modal sluiten en duidelijk melden i.p.v. een stille unhandled rejection.
    closeModal();
    showToast('Herstellen mislukt — er is niets (of slechts gedeeltelijk) hersteld. Probeer opnieuw.', 'err');
  }
}
// Opent de mailapp met een voorgevuld probleemrapport (versie, rol, ploeg, toestel).
function reportProblem(soort) {
  const vraag = soort === 'vraag';   // vanuit het vraagteken op het ploegkeuzescherm: een vraag of opmerking
  const role = isOwner ? 'Eigenaar' : isClubAdmin ? 'Clubbeheerder' : isAdmin ? 'Ploegbeheerder' : isGuest ? 'Gast' : currentUser ? 'Kijker' : 'Niet aangemeld';
  const club = getClubName() || '';
  const subject = `MatchDelegate v${APP_VERSION} — ${vraag ? 'vraag of opmerking' : 'probleem melden'}`;
  const infoLines = [`Versie: ${APP_VERSION}`, `Rol: ${role}`];
  if (club) infoLines.push(`Ploeg: ${club}`);
  infoLines.push(`Toestel: ${navigator.userAgent}`);
  const body = [vraag ? 'Stel hieronder je vraag of laat je opmerking achter:' : 'Beschrijf hieronder wat er misliep:', '', '', '---', ...infoLines].join('\n');
  window.location.href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function confirmChangeEmail() {
  openModal(`<h3>E-mailadres wijzigen</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:14px">Je krijgt een bevestigingsmail op je <b>nieuwe</b> adres. Pas nadat je die link aanklikt, wordt je e-mailadres aangepast. Je rol en ploegen blijven behouden.</p>
    <div class="fg"><label>Nieuw e-mailadres</label><input id="ce-email" type="email" placeholder="nieuw@example.com"></div>
    <div class="fg fg-pwd"><label>Huidig wachtwoord</label><input id="ce-pwd" type="password" placeholder="wachtwoord"><button type="button" class="pwd-eye" onclick="togglePwd(this)" tabindex="-1">${icI(IC.eye)}</button></div>
    <div class="auth-err" id="ce-err"></div>
    <button class="btn btn-green" onclick="doChangeEmail()">Bevestigingsmail versturen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function doChangeEmail() {
  const email = (document.getElementById('ce-email') || {}).value || '';
  const pwd = (document.getElementById('ce-pwd') || {}).value || '';
  const err = document.getElementById('ce-err');
  if (!email.trim()) { if (err) err.textContent = 'Geef een nieuw e-mailadres in.'; return; }
  if (!pwd) { if (err) err.textContent = 'Geef je huidige wachtwoord in.'; return; }
  if (err) err.textContent = 'Bezig...';
  try {
    const cred = firebase.auth.EmailAuthProvider.credential(currentUser.email, pwd);
    await currentUser.reauthenticateWithCredential(cred);
    await currentUser.verifyBeforeUpdateEmail(email.trim());
    closeModal();
    showToast('Bevestigingsmail verstuurd naar ' + email.trim() + '. Klik de link in die mail (kijk ook in spam).', 'ok');
  } catch (e) {
    if (err) err.textContent = (e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') ? 'Onjuist wachtwoord.'
      : e.code === 'auth/invalid-email' ? 'Ongeldig e-mailadres.'
      : e.code === 'auth/email-already-in-use' ? 'Dit e-mailadres is al in gebruik.'
      : 'Wijzigen mislukt, probeer opnieuw.';
  }
}

function confirmChangePassword() {
  openModal(`<h3>${icI(IC.lock)} Wachtwoord wijzigen</h3>
    <div class="fg fg-pwd"><label>Huidig wachtwoord</label><input id="cp-old" type="password" autocomplete="current-password" placeholder="huidig wachtwoord"><button type="button" class="pwd-eye" onclick="togglePwd(this)" tabindex="-1">${icI(IC.eye)}</button></div>
    <div class="fg fg-pwd"><label>Nieuw wachtwoord</label><input id="cp-new" type="password" autocomplete="new-password" placeholder="min. 6 tekens"><button type="button" class="pwd-eye" onclick="togglePwd(this)" tabindex="-1">${icI(IC.eye)}</button></div>
    <div class="fg fg-pwd"><label>Nieuw wachtwoord bevestigen</label><input id="cp-new2" type="password" autocomplete="new-password" placeholder="herhaal nieuw wachtwoord"><button type="button" class="pwd-eye" onclick="togglePwd(this)" tabindex="-1">${icI(IC.eye)}</button></div>
    <div class="auth-err" id="cp-err"></div>
    <button class="btn btn-green" onclick="doChangePassword()">Wachtwoord wijzigen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function doChangePassword() {
  const oldPwd = (document.getElementById('cp-old') || {}).value || '';
  const newPwd = (document.getElementById('cp-new') || {}).value || '';
  const newPwd2 = (document.getElementById('cp-new2') || {}).value || '';
  const err = document.getElementById('cp-err');
  if (!oldPwd) { if (err) err.textContent = 'Geef je huidig wachtwoord in.'; return; }
  if (newPwd.length < 6) { if (err) err.textContent = 'Nieuw wachtwoord moet minstens 6 tekens zijn.'; return; }
  if (newPwd !== newPwd2) { if (err) err.textContent = 'De twee nieuwe wachtwoorden zijn niet gelijk.'; return; }
  if (err) err.textContent = 'Bezig...';
  try {
    const cred = firebase.auth.EmailAuthProvider.credential(currentUser.email, oldPwd);
    await currentUser.reauthenticateWithCredential(cred);
    await currentUser.updatePassword(newPwd);
    closeModal();
    showToast('Wachtwoord succesvol gewijzigd.', 'ok');
  } catch (e) {
    if (err) err.textContent = (e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') ? 'Huidig wachtwoord is onjuist.'
      : e.code === 'auth/weak-password' ? 'Nieuw wachtwoord moet minstens 6 tekens zijn.'
      : 'Wijzigen mislukt, probeer opnieuw.';
  }
}

function confirmChangeName() {
  openModal(`<h3>${icI(IC.edit)} Naam wijzigen</h3>
    <div class="fg"><label>Nieuwe naam</label><input id="cn-name" type="text" value="${esc(currentUser.displayName || '')}" placeholder="Jouw naam" autocomplete="off"></div>
    <div class="auth-err" id="cn-err"></div>
    <button class="btn btn-green" onclick="doChangeName()">Opslaan</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function doChangeName() {
  const name = ((document.getElementById('cn-name') || {}).value || '').trim();
  const err = document.getElementById('cn-err');
  if (!name) { if (err) err.textContent = 'Geef een naam in.'; return; }
  if (err) err.textContent = 'Bezig...';
  try {
    await currentUser.updateProfile({ displayName: name });
    await fbdb.ref('users/' + currentUser.uid).update({ displayName: name });
    closeModal(); render();
  } catch (e) { if (err) err.textContent = 'Er ging iets mis, probeer opnieuw.'; }
}

function confirmDeleteAccount() {
  openModal(`<h3>Account verwijderen</h3>
    <p style="text-align:center;color:var(--txt2);margin-bottom:16px;font-size:14px">Je account wordt permanent verwijderd. Je ploegen en data in de cloud blijven bewaard voor andere leden.</p>
    ${bevestigVeldHtml('del-pwd')}
    <div class="auth-err" id="del-err"></div>
    <button class="btn btn-red" onclick="doDeleteAccount()">Permanent verwijderen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}

async function doDeleteAccount() {
  const pwd = (document.getElementById('del-pwd') || {}).value || '';
  const err = document.getElementById('del-err');
  if (!pwd && heeftWachtwoord()) { if (err) err.textContent = 'Geef je wachtwoord in.'; return; }
  if (err) err.textContent = 'Bezig...';
  try {
    await herbevestigAccount(pwd);
    const uid = currentUser.uid;
    // Eigen sporen opruimen vóór het account zelf weg is; team- en wedstrijddata van anderen
    // blijft bewust bestaan (zie de bevestigingstekst). Zelfde routine als bij het afmelden van
    // een gast, zodat beide paden niet uit elkaar kunnen lopen.
    await wisEigenCloudSporen(uid);
    await currentUser.delete();
    await clearLocalDeviceData(uid);
    closeModal();
    activeTeamId = null; userTeams = {}; isAdmin = false; viewerMode = false;
  } catch (e) {
    if (err) err.textContent = (e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') ? 'Onjuist wachtwoord.' : (googleFoutTekst(e.code) || 'Verwijderen mislukt. Probeer opnieuw.');
  }
}

// ---- Naam van ploeg wijzigen ----
function showRenameTeamModal() {
  // HERNOEMEN MAG ENKEL DE CLUBBEHEERDER (Tim, 04-09-2026). Tot v1.37.1 mocht elke ploegbeheerder
  // van DEZE ploeg het (isAdmin). Nu isClubAdmin: de clubbeheerder van de club waar deze ploeg in
  // zit, en de eigenaar van de app (die is overal impliciet clubbeheerder, zie fetchTeamInfo).
  // Let op de valkuil: binnen een ploeg van zijn club is een clubbeheerder ÓÓK isAdmin
  // (`isAdmin = (userTeams[teamId] === 'admin') || isClubAdmin` in core.js), dus isAdmin is hier
  // geen bruikbaar onderscheid meer — het is waar voor allebei.
  // Deze controle staat er náást het weglaten van de knop in renderTeamOverview: de knop is de deur,
  // dit is het slot. Wat er NIET is: een regel in database.rules.json — een ploegbeheerder mag
  // teams/$teamId/info/name daar nog schrijven (de .write op teamniveau). Tim koos daar bewust voor
  // (04-09-2026): het scherm is dicht, en langs de databank komt een trainer niet.
  if (!isClubAdmin || !activeTeamId || !fbdb) return;
  const current = getClubName() || '';
  openModal(`<h3>${icI(IC.edit)} Naam ploeg wijzigen</h3>
    <div class="fg"><label>Nieuwe naam</label><input id="rename-team-input" type="text" value="${esc(current)}" autofocus></div>
    <div class="auth-err" id="rename-team-err"></div>
    <button class="btn btn-org" id="rename-team-btn" onclick="doRenameTeam()">Opslaan</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function doRenameTeam() {
  const input = document.getElementById('rename-team-input');
  const err = document.getElementById('rename-team-err');
  const btn = document.getElementById('rename-team-btn');
  const name = (input ? input.value : '').trim();
  if (!name) { if (err) err.textContent = 'Geef een naam in.'; return; }
  if (err) err.textContent = 'Bezig...';
  if (btn) btn.disabled = true;
  const oldClubName = getClubName() || '';
  try {
    await fbdb.ref('teams/' + activeTeamId + '/info/name').set(name);
    await fbdb.ref('teams/' + activeTeamId + '/club/name').set(name);
    localStorage.setItem('voetbal_club_name', name);
    teamNames[activeTeamId] = name;
    // Zonder deze persist valt de in-memory cache na een refresh terug op de oude naam
    // (zie preloadTeamNames/selectTeam in core.js), en blijft de ploegenkeuze-pagina de
    // oude naam tonen.
    try { localStorage.setItem('voetbal_teamNames', JSON.stringify(teamNames)); } catch (e) {}
    // Roster-naam (Spelers-pagina, tornooiwizard) en bestaande wedstrijden dragen een apart
    // naamveld dat nooit automatisch meeliep met de club-naam — zie syncTeamNaming (core.js).
    await syncTeamNaming(name, [oldClubName]);
    closeModal();
    render();
  } catch (e) {
    if (err) err.textContent = 'Er ging iets mis, probeer opnieuw.';
    if (btn) btn.disabled = false;
  }
}

// ---- Hele ploeg (Firebase-team) verwijderen ----
// De knop stond tot v1.1.3 onderaan het ploegscherm (confirmDeleteCloudTeam/doDeleteCloudTeam,
// hier verwijderd). Sinds v1.1.4 gebeurt dat uitsluitend in Clubbeheer, naast Archiveren, via
// ownerDeleteTeam() in core.js — het hoort bij de club, net als een ploeg aanmaken. Voor een
// clubbeheerder staat die knop daar grijs: de databankregels laten enkel de eigenaar hard
// verwijderen, hij archiveert.

