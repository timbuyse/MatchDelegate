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
  return `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:12px">
    <button class="btn btn-pale btn-sm" style="width:auto;padding:6px 11px;margin:0" title="Filter" onclick="modalStatsFilter(${arg})">${icI(IC.filter)}</button>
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
  return `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:12px">
    <button class="btn btn-pale btn-sm" style="width:auto;padding:6px 11px;margin:0" title="Filter" onclick="modalStatsFilter([])">${icI(IC.filter)}</button>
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
  const sect = (k, summaryInner, bodyHtml) => { const pub = isPub(k); if (!isMgr && !pub) { hiddenCount++; return ''; } return `<details class="stat-acc" data-sk="${k}"${_openSecs.has(k) ? ' open' : ''}><summary>${summaryInner}${eyeCtrl(k)}</summary><div class="card">${bodyHtml}</div></details>`; };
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
  const attend = players.filter(p => attendTot(p) > 0).sort((a, b) => (attendMee(b) / attendTot(b)) - (attendMee(a) / attendTot(a)) || attendMee(b) - attendMee(a));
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
    + (attend.length ? sect('selected', `${icI(IC.clipboard)} Geselecteerd <span style="font-weight:400;text-transform:none;color:var(--txt2)">(in selectie / speeldagen sinds hij erbij is)</span>`, attend.map(p=>{const tot=attendTot(p);const mee=attendMee(p);const pct=tot?Math.round(mee/tot*100):0;
      // Afgemeld en niet-komen-opdagen apart onder de naam (Tims keuze, 25-08-2026) — enkel wanneer
      // er iets te melden is, anders krijgt elke rij een lege tweede regel.
      const redenen = [p.nb ? `${p.nb}× afgemeld` : '', p.noshow ? `${p.noshow}× niet komen opdagen` : ''].filter(Boolean).join(' · ');
      return `<div class="stat-row" ${prow(p)}><span style="flex:1">${esc(p.name)}${redenen ? `<small style="color:var(--txt2);display:block">${redenen}</small>` : ''}</span><span style="color:var(--txt2);font-size:13px">${mee}/${tot}</span><span style="font-weight:800;min-width:46px;text-align:right${pct<60?';color:var(--org)':''}">${pct}%</span></div>`;}).join('')) : '')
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
  const inTournamentSquad = t => tournamentSquadMee(t).some(s => rosterId ? s.srcId === rosterId : (s.name || '').trim() === name);
  const tInTeam = t => { if (!playerDetailTeamName) return true; const tm = teamById(t.teamId); return (tm && tm.name === playerDetailTeamName) || t.teamName === playerDetailTeamName; };
  // `trnIsConcept` erbij en niet `trnZichtbaar`: een tornooi in concept telt VOOR NIEMAND mee in de
  // cijfers, ook niet voor wie het ziet (Tims keuze — zie core.js). Anders zou het spelerdetail een
  // tornooi tonen dat in de seizoenscijfers nergens meegerekend is.
  const myTournaments = getTournaments().filter(t => !trnIsConcept(t) && tInTeam(t) && inTournamentSquad(t));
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
  const filterBar = seasons.length ? `<div class="filterbar"><select onchange="setPlayerDetailSeason(this.value)">
      ${seasons.map(s => `<option value="${s}" ${playerDetailSeason===s?'selected':''}>Seizoen ${s}</option>`).join('')}
    </select></div>` + spelerSoortKnopHtml(heeftCompSpeler) : '';
  // Een tornooi heeft geen "soort", dus bij een actieve soortfilter hoort dit kadertje er niet bij
  // (0 = het blok wordt niet gerenderd) — anders lees je een bekerfilter met tornooien erin.
  const tournamentCount = (kindFilter && kindFilter !== 'all') ? 0
    : myTournaments.filter(t => seasonOf(t) === playerDetailSeason).length;
  const tournamentBlock = tournamentCount
    ? `<div class="sec">${icI(IC.medal)} Tornooien</div><div class="card"><div class="stat-row"><span style="flex:1">Geselecteerd voor</span><span style="font-weight:800">${tournamentCount} ${tournamentCount===1?'tornooi':'tornooien'}</span></div></div>`
    : '';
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
    ${tournamentBlock}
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
    ${(resolvedGlobalId && ((mijnSpelerLinks && mijnSpelerLinks[resolvedGlobalId]) || magCarriereVanElkeSpeler())) ? `<button class="btn btn-pale" style="margin:10px 0" onclick="openMijnSpeler('${jsq(resolvedGlobalId)}','${jsq(name)}')">${icI(IC.idCard)} Volledige carrière — alle ploegen</button>` : ''}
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
    </div>`).join('')}</div>`;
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
      <p style="font-size:12px;color:var(--txt2);margin-bottom:12px">${isGuest ? 'Je kijkt mee als gast, zonder eigen account.' : esc(currentUser.email)}</p>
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
      <button class="btn btn-pale" style="margin-top:8px" onclick="confirmChangeEmail()">${icI(IC.mail)} E-mailadres wijzigen</button>
      <button class="btn btn-pale" style="margin-top:8px" onclick="confirmChangePassword()">${icI(IC.lock)} Wachtwoord wijzigen</button>`}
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
      • E-mailadres en naam van gebruikers (accounts)<br>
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
        <li>Vul je <b>e-mailadres</b> en een <b>wachtwoord</b> in.</li>
        <li>Tik op <b>'Registreren'</b>.</li>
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
      <p class="hdl-tip">Wachtwoord vergeten? Tik op <b>'Wachtwoord vergeten?'</b> en volg de instructies per e-mail.</p>
      <div class="sec">Waar je terechtkomt</div>
      {{img2}}
      <p>Volg je meer dan één ploeg, dan land je op <b>'Mijn ploegen'</b>: je ploegen gegroepeerd per club, met achter elke ploeg of je er beheerder of kijker van bent. Tik een ploeg aan en je zit in die ploeg — het <b>ploegscherm</b>, met de tegels en de eerstvolgende wedstrijd.</p>
      <p style="margin-top:10px">Van ploeg wisselen doe je met de knop <b>'Ploeg'</b> linksboven op het ploegscherm; die brengt je terug naar 'Mijn ploegen'. Het <b>tandwiel</b> rechtsboven staat op elk scherm en gaat naar je eigen instellingen: donkere modus, meldingen en je account. Daar vind je ook deze <b>handleiding</b> en de knop om je <b>af te melden</b>.</p>
      <div class="sec">Wat er nu loopt</div>
      <p>Wordt er op dit moment een wedstrijd bijgehouden bij een van je ploegen, dan staat ze in een klein kader bovenaan 'Mijn ploegen' onder het rode <b>Live</b>, met de stand erbij. Tik ze aan en je zit er meteen in — ook als je op dat ogenblik in een andere ploeg zat. De stand werkt zichzelf bij zolang je op dat scherm staat.</p>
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
      <p>Zodra er ergens een wedstrijd bezig is, verschijnt op <b>'Mijn ploegen'</b> een kadertje
        <b>Live</b> met een rood bolletje. Daar staat wat er op dít moment loopt, over al je ploegen
        heen — je hoeft dus niet eerst een ploeg te kiezen om te zien of er gevoetbald wordt.</p>
      <p>Tik op een kaartje en je zit meteen in die wedstrijd.</p>
      <ul class="hdl-list">
        <li><b>Loopt er niets, dan staat er niets.</b> Het kadertje komt en gaat vanzelf.</li>
        <li>Er passen er <b>twee</b>. Lopen er meer, dan staat er onderaan <b>'Nog 3 andere lopen ›'</b>
          en kom je op het volledige <b>Live</b>-scherm, waar ze allemaal onder elkaar staan.</li>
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
      <p>Als kijker zie je het homescherm met de tegels <b>Wedstrijden</b>, <b>Ploeg</b>, <b>Tornooien</b>, <b>Statistieken</b> en <b>Agenda</b>. Rechtsboven staat de knop <b>'Kijken'</b>. Je kan niets wijzigen.</p>
      <p>Bij <b>Statistieken</b> zie je de secties die de beheerder heeft vrijgegeven; de overige statistieken en het individuele spelersdetail blijven voorbehouden aan ploegbeheerders.</p>
      <div class="sec">Als ouder: de carrière van je eigen kind</div>
      <p>Ben je <b>gekoppeld aan een speler</b> — je eigen kind dus, of meerdere kinderen — dan staat hij op het ploegkeuzescherm onder <b>'Mijn spelers'</b>, met voor elk kind een eigen kaartje. Eén tik en je ziet <b>zijn hele carrière</b>: alle ploegen en seizoenen samen, met zijn doelpunten, assists, speeltijd en winst-gelijk-verlies. Tik op een ploeg en je ziet zijn wedstrijden daar: de datum, de tegenstander, de uitslag en wat hij deed.</p>
      <p>De carrière hoort bij de <b>speler</b> en niet bij een ploeg. Schuift je kind door naar een andere ploeg, dan neemt hij zijn wedstrijden mee en staan ze nog steeds bij elkaar. Je hoeft er niets voor te doen, en je hoeft niet bij elke ploeg waar hij speelde lid te blijven.</p>
      <p>Ben je ook lid van de ploeg van je kind, dan staat hij daarnaast als tegel op het startscherm van die ploeg, met zijn volledige spelerspagina: doelpunten, assists, speelminuten, het gemiddelde per wedstrijd, kaarten, keeperbeurten en de lijst van zijn wedstrijden.</p>
      <p>Wat je <b>niet</b> ziet: waarom iemand afgemeld was of niet kwam opdagen, en notities bij spelers. Dat blijft voor beheerders. Je ziet ook alleen de speler(s) waaraan je gekoppeld bent, niet die van andere ouders.</p>
      <div class="sec">Hoe word je gekoppeld?</div>
      <p>Op twee manieren, en beide gaan via de club:</p>
      <ul class="hdl-list">
        <li>Een <b>clubbeheerder</b> koppelt je aan je kind. Je hoeft er niets voor te doen, behalve dat je account al een ploeg van de club volgt.</li>
        <li>Je krijgt een <b>uitnodigingslink voor je kind</b>. Open ze, meld je aan of registreer je, en je volgt meteen de ploeg van je kind én bent aan hem gekoppeld.</li>
      </ul>
      <p class="hdl-tip">Er kunnen <b>meerdere accounts</b> aan één kind hangen — twee ouders, een grootouder — en één account kan aan meerdere kinderen hangen. Zie je 'Mijn spelers' niet, vraag het dan aan de clubbeheerder: de koppeling wordt door hem gelegd, niet door jezelf.</p>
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
      <p>Via de tegel <b>'Ploeg'</b> op het homescherm kom je op het <b>ploegscherm</b>: de spelers en wat standaard klaarstaat bij een nieuwe wedstrijd. Tik bovenaan op het <b>potlood</b> om iets te wijzigen — het kleurt groen zolang je aan het bewerken bent:</p>
      <ul class="hdl-list">
        <li><b>Ploegnaam</b>.</li>
        <li><b>Afgevaardigden</b> en <b>trainers</b> — zoveel als je er hebt. Vul een naam in en tik op <b>'+ Nog een trainer'</b> of <b>'+ Nog een afgevaardigde'</b> voor de volgende; met het rode kruisje haal je er één weg. Wie hier staat, kan je per wedstrijd en per tornooi aanvinken.</li>
        <li><b>Spelers</b> — rugnummer, voornaam, familienaam en voorkeurspositie. Sorteer op nummer of naam. Verwijder via het rode kruisje.</li>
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
      <p>Tik op de grote blauwe knop <b>'+ Nieuwe wedstrijd'</b> op het homescherm. De wizard heeft 3 stappen:</p>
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
      <p>Staat de kalender van je reeks al ergens klaar, dan hoef je ze niet wedstrijd per wedstrijd in te tikken. Ga naar <b>Wedstrijden</b> en tik op <b>'Kalender importeren'</b>. Er zijn twee wegen: rechtstreeks bij de voetbalbond, of uit een bestand.</p>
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
      <p>Moet bij tien wedstrijden hetzelfde veranderen — bijvoorbeeld het ploeg-label van <b>'B'</b> naar <b>'Zwart'</b> — dan hoef je die niet één per één te openen. Ga naar <b>Wedstrijden</b> en tik op <b>'Meerdere aanpassen'</b>.</p>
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
      <p>Op het scherm <b>Wedstrijden</b> staat <b>'Voorbereiding inlezen'</b>. Kies de PDF en de app zoekt zelf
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
        <li>Komt een geselecteerde speler niet opdagen? Tik in het tabblad <b>Opstelling</b> op het
          kruisje naast zijn naam en kies <b>'Niet aanwezig'</b>. Hij krijgt dan geen speelminuten en
          telt als gemiste wedstrijd; via <b>'Herstel'</b> draai je het terug.</li>
        <li>Gaat een speler onderweg <b>weg</b> — naar huis, of naar het tweede veld waar je ploeg op
          hetzelfde uur speelt? Kies dan bij datzelfde kruisje <b>'Vertrokken'</b>. Speelde hij al,
          dan stopt zijn teller op dat moment, blijven zijn gespeelde minuten staan en kan je meteen
          iemand inbrengen. Speelde hij nog niet, dan komt hij bij <b>'Niet aanwezig'</b> te staan met
          de vermelding <b>speelt elders</b>, en telt die wedstrijd niet als gemist — hij voetbalde
          immers wel, alleen niet hier.</li>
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
      <p>Open een gespeelde wedstrijd voor de volledige samenvatting: eindscore, wedstrijdinfo, opstelling en alle events. Per event kan je bewerken (potlood) of verwijderen (rood kruisje).</p>
      <p class="hdl-tip">Voegde je net iets toe, paste je net iets aan, of verwijderde je iets? Bovenaan de eventlijst staat dan <b>'Net toegevoegd'</b>, <b>'Net aangepast'</b> of <b>'Net verwijderd'</b>, met een knop om het in één tik terug te draaien. Bij een aanpassing komt de gebeurtenis weer te staan zoals ze ervoor stond; bij een verwijdering komt ze gewoon terug in het verloop, met de score en de opstelling erbij. Die knop geldt voor je laatste ingreep en verdwijnt zodra je de app opnieuw opent.</p>
      <p class="hdl-tip">Wiste je een <b>tweede gele kaart</b>, dan ging de automatisch gegeven rode mee — die komen samen terug.</p>
      <div class="sec">Twee gebeurtenissen op dezelfde minuut</div>
      <p>Staan er een <b>wissel</b> en een <b>positiewissel</b> op dezelfde minuut, dan maakt hun volgorde uit: de app bouwt de opstelling in die volgorde opnieuw op. Standaard is dat de volgorde waarin je ze intikte. Klopt die niet, dan staat er bij de tweede een <b>pijltje omhoog</b> om ze een plaats naar voren te zetten.</p>
      <p class="hdl-tip">Het pijltje staat er alleen waar het iets verandert. Bij een doelpunt of een kaart op dezelfde minuut doet de volgorde niets, dus daar zie je het niet. En een positiewissel kan nooit vóór de wissel staan die die speler net binnenbracht — hij stond er dan nog niet, en de app houdt dat tegen.</p>
      <p style="margin-top:10px">Bij de wedstrijdinfo staat <b>'Bijgehouden door'</b>: de naam van wie de wedstrijd langs de lijn volgde. Die wordt vastgelegd bij de aftrap en staat ook op de PDF. Bij een wedstrijd die je achteraf invulde staat er niets — daar hield niemand ze bij.</p>
      <p style="margin-top:10px">Vlak onder de eindscore staan <b>'Bewerken'</b> en <b>'Strafschoppen'</b>, met daaronder <b>'Delen'</b>, <b>'PDF'</b> en <b>'Export'</b>. Helemaal onderaan staat <b>'Wedstrijd verwijderen'</b>: dat haalt ze uit de lijst, maar ze blijft bewaard in de <b>Prullenmand</b> op het ploegscherm, dus een misklik is recht te zetten. Achter <b>'Bewerken'</b> zit alles wat je nog kan aanpassen:</p>
      <ul class="hdl-list">
        <li><b>'Info bewerken'</b> — tegenstander, datum, uur, scheidsrechter …</li>
        <li><b>'Uitslag aanpassen'</b> — enkel bij een wedstrijd die je niet live gevolgd hebt.</li>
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
        tijdlijn staan er gewoon — en <b>Delen</b>, <b>PDF</b> en <b>Export</b> blijven werken. Voor een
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
        <li>Tik op <b>'PDF'</b> voor een officieel wedstrijdverslag. De namen zijn selecteerbare tekst, dus je kan in de PDF zoeken.</li>
        <li>Tik op <b>'Delen'</b> om te delen via je toestel.</li>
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
        <li>Kies uit je tornooiselectie wie <b>mee</b> doet aan deze wedstrijd en zet de opstelling; wie je niet op het veld zet, begint op de bank. Daarna houd je de wedstrijd live bij zoals elke andere wedstrijd.</li>
      </ol>
      <p>Bij een gespeelde wedstrijd staat <b>'Kloon als nieuwe wedstrijd'</b>: dat neemt de formatie en de opstelling over, zodat je voor de volgende tegenstander enkel de naam en het uur hoeft in te vullen. Dezelfde knop staat in de wedstrijd zelf als <b>'Kloon als nieuwe tornooiwedstrijd'</b>.</p>
      <p class="hdl-tip">De wedstrijden staan altijd op <b>uur</b>, van eerst te spelen naar laatst — in welke volgorde je ze ook toevoegt. Wat al <b>gespeeld</b> is, schuift naar onderaan onder een eigen kopje, zodat bovenaan staat wat er nog komt. Vul je bij een wedstrijd geen uur in, dan komt die achteraan die dag.</p>
      <div class="sec">Iemand gaat vroeger naar huis</div>
      <p>Gaat een speler tijdens de dag weg — naar huis, of geblesseerd — meld hem dan meteen af voor
        de <b>rest van het tornooi</b>. Waar je hem ook van het veld haalt (het <b>×</b> naast zijn
        naam, <b>Meer</b>, of <b>Event toevoegen</b>), er staat telkens een vinkje
        <b>'Ook niet beschikbaar voor de rest van het tornooi'</b>. Zonder dat vinkje geldt de
        afmelding enkel voor die ene wedstrijd en staat hij bij de volgende gewoon weer in de
        selectie.</p>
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
        <li>De groene knop <b>'Beheer'</b> rechtsboven → <b>wie toegang heeft en de ploeg als geheel</b>. Daar staat <b>'Iemand uitnodigen'</b> (via link, QR-code of code van 6 tekens; wie via de link vervoegt komt binnen als <b>kijker</b>), <b>'Leden'</b> om iemand te promoveren of te degraderen en ploegbeheeraanvragen goed of af te keuren, en de <b>Prullenmand</b>.</li>
      </ul>
      <p class="hdl-tip">De <b>naam van de ploeg</b> staat daar niet bij: die wijzigt de <b>clubbeheerder</b>. De naam loopt door alle wedstrijden, de statistieken en de kalender van de bond, dus ze hoort bij de club — net als een ploeg aanmaken, archiveren en het clublogo. Moet ze anders, vraag het aan wie je club beheert.</p>
      <p class="hdl-tip">Een <b>uitnodiging vervalt na twee maanden</b>. In het uitnodigingsvenster staat
        tot wanneer ze geldig is; daarna maak je er met <b>'Nieuwe code'</b> een verse aan. De oude werkt
        dan niet meer.</p>
      <div class="sec">Een ouder koppelen aan zijn kind</div>
      <p>Dat doe je niet meer bij <b>'Leden'</b>: de knop 'Koppel aan speler' bestaat niet meer. Een ouder koppelen aan zijn kind gebeurt nu door de <b>clubbeheerder</b>, op clubniveau, zodat de koppeling bij de speler blijft ook als hij naar een andere ploeg doorschuift. Zie de pagina <b>'Als clubbeheerder'</b>, onder <b>'Spelers koppelen aan accounts'</b>.</p>
      <p>Wat een gekoppeld account ziet: de <b>hele carrière</b> van zijn kind, en — als hij lid is van jouw ploeg — de tegel en de spelerspagina binnen de ploeg. Niet waarom iemand afgemeld was of niet kwam opdagen, en geen notities: dat blijft beheerdersgebied. En hij ziet alleen zijn eigen kind, niet dat van een ander.</p>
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
      <div class="sec">Spelers koppelen aan accounts</div>
      <p>Een ouder (of grootouder) die de <b>carrière van een kind</b> wil volgen, koppel jij aan die speler. Dat gebeurt op clubniveau, dus niet bij een ploeg: de koppeling hangt aan de <b>speler</b> en blijft kloppen als hij doorschuift. In Clubbeheer staat onder <b>Trainers</b> het blok <b>Spelers</b>, met erin hoeveel spelers en accounts gekoppeld zijn. Tik op <b>'Spelers koppelen'</b> voor het koppelscherm.</p>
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
        <li><b>Van jou als gebruiker:</b> je naam en e-mailadres, om je aan te melden en om te tonen wie er toegang heeft tot een ploeg.</li>
        <li><b>De carrière van een speler:</b> per afgesloten wedstrijd een regel met enkel <b>zijn eigen</b> cijfers — de datum, de tegenstander, de uitslag, zijn speeltijd, doelpunten, assists en kaarten. Geen namen van andere spelers, geen notities, geen reden van afwezigheid. Die regels staan bij de <b>speler</b> en niet bij een ploeg, zodat ze bij elkaar blijven als hij doorschuift.</li>
      </ul>
      <p>Er wordt <b>geen</b> geboortedatum, adres, telefoonnummer of medisch gegeven bewaard, en er zitten <b>geen foto's</b> in de app.</p>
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
  const trnWeg = !!trnId && !(myTournaments || []).some(t => t.id === trnId);
  const trnInMand = trnWeg && ((tgvState || {}).tornooien || []).some(t => (t.tournament || {}).id === trnId || t.id === trnId);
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
function reportProblem() {
  const role = isOwner ? 'Eigenaar' : isClubAdmin ? 'Clubbeheerder' : isAdmin ? 'Ploegbeheerder' : isGuest ? 'Gast' : currentUser ? 'Kijker' : 'Niet aangemeld';
  const club = getClubName() || '';
  const subject = `MatchDelegate v${APP_VERSION} — probleem melden`;
  const infoLines = [`Versie: ${APP_VERSION}`, `Rol: ${role}`];
  if (club) infoLines.push(`Ploeg: ${club}`);
  infoLines.push(`Toestel: ${navigator.userAgent}`);
  const body = ['Beschrijf hieronder wat er misliep:', '', '', '---', ...infoLines].join('\n');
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
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:16px">Geef je wachtwoord in ter bevestiging:</p>
    <div class="fg fg-pwd"><input id="del-pwd" type="password" placeholder="wachtwoord"><button type="button" class="pwd-eye" onclick="togglePwd(this)" tabindex="-1">${icI(IC.eye)}</button></div>
    <div class="auth-err" id="del-err"></div>
    <button class="btn btn-red" onclick="doDeleteAccount()">Permanent verwijderen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}

async function doDeleteAccount() {
  const pwd = (document.getElementById('del-pwd') || {}).value || '';
  const err = document.getElementById('del-err');
  if (!pwd) { if (err) err.textContent = 'Geef je wachtwoord in.'; return; }
  if (err) err.textContent = 'Bezig...';
  try {
    const cred = firebase.auth.EmailAuthProvider.credential(currentUser.email, pwd);
    await currentUser.reauthenticateWithCredential(cred);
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
    if (err) err.textContent = (e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') ? 'Onjuist wachtwoord.' : 'Verwijderen mislukt. Probeer opnieuw.';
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

