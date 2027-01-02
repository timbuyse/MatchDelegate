// ===================== CONFIG =====================
const APP_VERSION = '3.0.148'; // MAJOR.MINOR.PATCH — 1.0 = uit de testfase, officieel live (23-08-2026)
const FEEDBACK_EMAIL = 'info@matchdelegate.be';
const MATCH_TYPES = {
  '3v3':  { field: 3,  lines: ['Doel','Verdediging','Aanval'] },
  '5v5':  { field: 5,  lines: ['Doel','Verdediging','Middenveld','Aanval'] },
  '8v8':  { field: 8,  lines: ['Doel','Verdediging','Middenveld','Aanval'] },
  '11v11':{ field: 11, lines: ['Doel','Verdediging','Middenveld','Aanval'] },
};
// SOORT WEDSTRIJD. Stond tot v0.58.1 in stats-settings.js en daarnaast nog eens letterlijk
// uitgeschreven in de wizard, het bewerkscherm, de kalenderimport en het bulk-bewerken — vier
// kopieën die na de eerste wijziging uit elkaar zouden lopen. Nu één lijst, hier in core.js omdat
// elk ander bestand hem nodig heeft (kaartje, filter, statistieken).
// Het veld `m.competition` blijft VRIJE TEKST: wat hieronder staat zijn de keuzes die de app
// aanbiedt, maar je mag via "Andere…" iets eigens invullen (bv. "Oefentornooi"). Alles wat niet in de
// lijst staat, valt onder 'other'. Tornooiwedstrijden dragen 'Tornooi' en horen ook bij 'other'.
//
// DE VERGELIJKING IS EXACT, hoofdletters inbegrepen (Tim, 27-09-2026). Zijn wedstrijden stonden deels
// als "WM CUP" en deels als "WM Cup" — met vrije tekst gebeurt dat vanzelf. Enkel de schrijfwijze die
// hier staat, telt als die soort; de rest valt onder "Andere". Voeg je hier iets toe waarvan er al
// wedstrijden bestaan, kijk dan eerst na hoe ze er precies in staan.
//
// "WM Cup" erbij op Tims vraag (27-09-2026). Hij staat ACHTERAAN, en dat is wat de keuzelijsten
// "boven Andere" oplevert: die plakken "Andere…" er zelf achter.
const MATCH_KINDS = ['Competitie', 'Vriendschappelijk', 'Beker', 'WM Cup'];
// HOE VIEL HET DOELPUNT (Tim, 27-09-2026: "een extra infopunt bij een doelpunt, bv. counter,
// individuele actie, collectieve aanval, hoekschop"). Zeven woorden: zijn vier plus de drie die er in
// de jeugd nog bij horen. Bewust een VASTE lijst en geen vrije tekst — aan de zijlijn tik je, je typt
// niet, en alleen met vaste woorden valt er later iets te tellen ("hoe vallen onze doelpunten, en hoe
// krijgen we ze tegen"). Het veld heet `wijze` en is OPTIONEEL: een wedstrijd zonder die keuze ziet
// er precies uit zoals voordien, en er verandert niets aan wat er al opgeslagen staat.
// Voor een doelpunt aan BEIDE kanten (Tims keuze): hoe je ze tegenkrijgt, is voor een trainer even
// veel waard. Niet bij een strafschop: die zegt zelf al hoe hij viel.
// "Rebound" erbij op Tims vraag (27-09-2026), achter Afstandsschot omdat hij daar meestal op volgt.
// Een woord bijzetten mag altijd: het veld is vrije tekst uit deze lijst, dus een doelpunt dat een
// ouder woord draagt blijft gewoon staan. Een woord WEGhalen is iets anders — dan blijven bestaande
// doelpunten dat woord dragen terwijl het nergens meer te kiezen valt.
const GOAL_WIJZEN = ['Counter', 'Individuele actie', 'Collectieve aanval', 'Hoekschop', 'Vrije trap', 'Ingooi', 'Afstandsschot', 'Rebound'];
// De regel die de statistieken er zélf bij zetten voor een gescoorde strafschop (v1.73.0). Staat
// bewust NIET in GOAL_WIJZEN: het is geen keuze die je aantikt, de app weet het al uit het event.
const WIJZE_PENALTY = 'Strafschop';
// En hetzelfde voor een owngoal (Tim, 09-10-2026: "wat ontbreekt bij de statistieken van doelpunten
// is owngoal, dat wordt wel geregistreerd dus zou ook moeten doorkomen"). Om exact dezelfde reden
// niet in GOAL_WIJZEN: de app weet het uit het soort gebeurtenis, er valt niets aan te tikken.
// Een owngoal van de tegenstander hoort bij "Gemaakt", een van onszelf bij "Tegen" — dezelfde kant
// als waar hij de score veranderde, zoals overal in deze app.
const WIJZE_OWNGOAL = 'Owngoal';
function matchKindOf(m) {
  const c = ((m && m.competition) || '').trim();
  return MATCH_KINDS.includes(c) ? c : 'other';
}
// De lijnen van een wedstrijd, met terugval op 8v8 als de wedstrijdvorm niet (meer) in MATCH_TYPES
// staat — bv. na het hernoemen of schrappen van een vorm, terwijl oude wedstrijden op de toestellen
// de oude tekst houden. Enkel voor keuzelijstjes: een lijnenlijst hoort geen scherm te doen crashen.
function matchLines(m) { return (MATCH_TYPES[m && m.matchType] || MATCH_TYPES['8v8']).lines; }
// Waar een speler ZONDER coördinaten getekend wordt, per lijn. Enkel weergave, en enkel voor oude of
// half ingevulde opstellingen: wie x/y heeft, staat op zijn roosterplek. Gelijk aan de rijen van
// POS_GRID hieronder, zodat zo'n speler niet tussen twee rijen valt.
const LINE_Y = { 'Doel': 91, 'Verdediging': 76, 'Middenveld': 46, 'Aanval': 16 };
// De codes bij de positienummers die computePosNum toekent (1 = doel, 2-5 verdediging, 6/8/10/11/7
// middenveld, 9 aanval). Het nummer zegt wélke plek, de code hoe die plek heet.
const POS_CODES_11 = {
  1: 'K', 2: 'RV', 3: 'CV', 4: 'CV', 5: 'LV', 6: 'CVM',
  7: 'RA', 8: 'CM', 9: 'SP/CA', 10: 'CAM', 11: 'LA',
};
// Op een klein veld heten dezelfde nummers anders: de "spits" is er een aanvallende middenvelder en
// de flanken zijn middenvelders i.p.v. aanvallers. 3, 4, 6 en 8 staan niet in de lijst die Tim
// opgaf omdat 8v8 ze zelden of nooit toekent (zie computePosNum); ze volgen daarom de grote tabel.
const POS_CODES_KLEIN = {
  1: 'K', 2: 'RV', 3: 'CV', 4: 'CV', 5: 'LV', 6: 'CVM',
  7: 'RM', 8: 'CM', 9: 'CAM', 10: 'CVM', 11: 'LM',
};
function posCode(n, matchType) {
  const tabel = matchType === '11v11' ? POS_CODES_11 : POS_CODES_KLEIN;
  return tabel[parseInt(n, 10)] || '';
}
// ===================== POSITIEROOSTER =====================
// 26 plekken op het veld: 5 kolommen x 5 rijen, plus de doelman. Hetzelfde rooster voor ELKE
// wedstrijdvorm — enkel het aantal spelers dat je moet plaatsen verschilt (8 bij 8v8, 11 bij 11v11).
// Dit vervangt op termijn de vaste slots per formatie (FORMATIONS): de formatie blijft bestaan als
// vertrekpunt en als naam in het verslag, maar je mag elke speler op elke plek zetten.
//
//  - `code` is de IDENTITEIT van een plek: uniek over de 26, en dat is wat een wedstrijd bewaart en
//    waarop een geplande positiewissel werkt. Zo kan er geen dubbelzinnigheid bestaan, wat met een
//    positieNUMMER niet lukt: er zijn 26 plekken en maar 11 klassieke nummers.
//  - `line` is een van de vier lijnen van de app. Die volgt uit de CODE en niet uit de rij: LW is een
//    flankaanvaller en LAM een middenvelder, ook al staan ze even hoog. De vier lijnen blijven de
//    vier lijnen, want daaraan hangen de statistiek "posities per linie", de PDF en LINE_Y.
//  - x/y liggen bewust binnen het bereik van de oude formatiecoördinaten (x 14..86, y 22..93), zodat
//    een bestaande opstelling op het rooster terug te vinden is (zie gridPlekVoor).
const POS_GRID = (() => {
  const KOL = [14, 32, 50, 68, 86];                       // links → rechts
  // De rijen liggen 15% van elkaar, en de doelman ligt op dezelfde afstand onder de verdediging. Die
  // 15% is precies wat een shirt plus het naamplaatje eronder nodig heeft (zie .pslot in index.html:
  // 18% van de veldbreedte, plus een label van een vaste 15px) — bij minder gaat een naam over het
  // shirt van de rij eronder. De aanval staat op de grote baklijn van de tegenstander (die loopt tot
  // y=15,6) en de doelman blijft diep genoeg om in zijn doelgebied te staan. De rijen lagen eerst
  // 14/14/14/16 van elkaar; die kleinste afstand van 14% was net wat de shirtgrootte begrensde.
  // Dit verschuift NIET welke plek een bestaande opstelling krijgt: binnen één lijn hebben alle plekken
  // dezelfde y, dus gridPlekVoor kiest daar op x.
  const RIJ = { aanval: 16, aanvMid: 31, midden: 46, verdMid: 61, verdediging: 76 };
  const D = 'Doel', V = 'Verdediging', M = 'Middenveld', A = 'Aanval';
  const rij = (y, codes, lijnen) => codes.map((code, i) => ({ code, line: lijnen[i], x: KOL[i], y }));
  return [
    ...rij(RIJ.aanval,      ['LFA', 'LCA', 'CA',  'RCA', 'RFA'], [A, A, A, A, A]),
    ...rij(RIJ.aanvMid,     ['LW',  'LAM', 'CAM', 'RAM', 'RW'],  [A, M, M, M, A]),
    ...rij(RIJ.midden,      ['LM',  'LCM', 'CM',  'RCM', 'RM'],  [M, M, M, M, M]),
    ...rij(RIJ.verdMid,     ['LVW', 'LVM', 'CVM', 'RVM', 'RVW'], [M, M, M, M, M]),
    ...rij(RIJ.verdediging, ['LV',  'LCV', 'CV',  'RCV', 'RV'],  [V, V, V, V, V]),
    { code: 'GK', line: D, x: 50, y: 91 },
  ];
})();
// Welke plek welk positienummer draagt, per wedstrijdvorm. Het nummer is enkel een LABEL: bij jeugd
// is de voorste écht "de 9" en de middenpositie "de 10", dus dat woord moet blijven bestaan. Er hangt
// geen bewaarde data aan — een wedstrijd bewaart de code — dus deze tabel is later veilig te wijzigen
// zonder migratie: geen opstelling verschuift, geen geplande wissel wordt ongeldig, geen verslag
// verandert. Plekken die hier niet in staan hebben geen nummer, en dat is de eerlijke uitkomst: voor
// LFA of RCM bestaat er geen nummer dat een trainer zou herkennen.
// Aantal genummerde plekken = aantal spelers op het veld: 8 bij 8v8, 11 bij 11v11.
const POS_NUMMERS = {
  klein:   { GK: 1, LV: 5, CV: 3, RV: 2, CVM: 10, LM: 11, RM: 7, CAM: 9 },
  '11v11': { GK: 1, LV: 5, LCV: 3, RCV: 4, RV: 2, CVM: 6, CM: 8, CAM: 10, LW: 11, CA: 9, RW: 7 },
};
// De plekken van een formatie MET hun nummer. Dit is de tabel die telt: per opstelling, elk nummer
// één keer, en elke plek van die opstelling heeft er een.
//
// Waarom per formatie en niet per wedstrijdvorm: een nummer hoort bij je ROL in die opstelling, niet
// bij een vast plekje op het gras. In een 4-3-3 is de linksbuiten de 11; in een 4-4-2 is de 11 een
// spits en de linkshalf de 8. Met één nummer per plek per wedstrijdvorm loopt dat onvermijdelijk vast
// — bij 2-3-2 kwamen 11 en 7 twee keer op het veld (LM/LW en RM/RW).
//
// De 11v11-cijfers volgen de Nederlands-Belgische traditie (1 keeper, 2 rechtsback, 3-4 centraal,
// 5 linksback, 6 en 8 middenveld, 10 aanvallende middenvelder, 7 rechts, 9 spits, 11 links). Voor 8v8
// bestaat er geen conventie: 'Dubbele ruit' is door Tim vastgelegd, de rest volgt daar consistent uit.
// Deze tabel is puur een LABEL: er hangt geen bewaarde data aan (een wedstrijd bewaart de code, en het
// nummer wordt bij het opslaan mee ingestempeld), dus later wijzigen kan zonder migratie.
const FORMATIE_NUMMERS = {
  '3v3': {
    // Deze formaties hebben geen doelman.
    'Driehoek 1-2': { CV: 3, LCA: 10, RCA: 9 },
    'Driehoek 2-1': { LCV: 5, RCV: 2, CA: 9 },
  },
  '5v5': {
    // De twee middenvelders staan op de HALVE kolommen en niet uiterst links/rechts: zo dicht bij de
    // zijlijn stonden ze verder uit elkaar dan de formatie ze tekent, en op een 5v5-veld verlies je
    // dan de verbinding tussen de vier veldspelers. De nummers 11 en 7 blijven bij die plekken horen.
    'Ruit (1-2-1)':   { GK: 1, CV: 3, LCM: 11, RCM: 7, CA: 9 },
    'Vierkant (2-2)': { GK: 1, LCV: 5, RCV: 2, LCA: 10, RCA: 9 },
  },
  '8v8': {
    'Dubbele ruit': { GK: 1, LV: 5, CV: 3, RV: 2, LM: 11, CVM: 10, RM: 7, CAM: 9 },
    // Een ruit heeft geen vlakke lijnen: de centrale middenvelder zakt weg (CVM) en er staat een punt
    // tussen middenveld en aanval (CAM). Precies dáárin verschilt hij van de 3-3-1 hieronder, die wél
    // twee vlakke rijen van drie heeft. Tot v0.35.0 stonden beide op exact dezelfde acht plekken,
    // waardoor ze op het veld niet uit elkaar te houden waren: dezelfde shirts lichtten op.
    '3-3-1':        { GK: 1, LV: 5, CV: 3, RV: 2, LM: 11, CM: 10, RM: 7, CA: 9 },
    // LM en RM houden 11 en 7 zoals in de ruit — zelfde plek, zelfde nummer, dat is rustiger voor de
    // spelers. De twee voorsten worden het klassieke spitsenduo 9 en 10, en CVM schuift van 10 naar 6:
    // in de ruit is hij de spelmaker, hier met twee spitsen de controleur.
    // Dat spitsenduo staat centraal vooraan (LCA/RCA) en niet op de vleugelplekken LW/RW: de formatie
    // tekent ze op de aanvalslijn dicht bij elkaar, en LW/RW liggen een rij lager tegen de zijlijn.
    '2-3-2':        { GK: 1, LV: 5, RV: 2, LM: 11, CVM: 6, RM: 7, LCA: 10, RCA: 9 },
  },
  '11v11': {
    '1-4-3-3':   { GK: 1, LV: 5, LCV: 3, RCV: 4, RV: 2, CVM: 6, CM: 8, CAM: 10, LW: 11, CA: 9, RW: 7 },
    '1-4-2-3-1': { GK: 1, LV: 5, LCV: 3, RCV: 4, RV: 2, CVM: 6, CM: 8, LW: 11, CAM: 10, RW: 7, CA: 9 },
    '1-4-4-2':   { GK: 1, LV: 5, LCV: 3, RCV: 4, RV: 2, LM: 11, LCM: 6, RCM: 8, RM: 7, LCA: 9, RCA: 10 },
    // De brede spelers van de vier zijn hier vleugelverdedigers: de rechtse krijgt daarom 2, het
    // traditionele nummer van de rechtsback. Zo houden de vleugelaanvallers 11 en 7.
    '1-3-4-3':   { GK: 1, LCV: 5, CV: 4, RCV: 3, LM: 11, LCM: 6, RCM: 8, RM: 2, LCA: 10, CA: 9, RCA: 7 },
  },
};
function formatieNummers(matchType, formatie) {
  const perVorm = FORMATIE_NUMMERS[matchType];
  return (perVorm && formatie && perVorm[formatie]) || null;
}
function gridPlek(code) { return POS_GRID.find(p => p.code === code) || null; }
// Het nummer van een plek. Eerst de tabel van de gekozen FORMATIE (daar is elk nummer uniek en heeft
// elke plek er een); zet je iemand op een plek buiten die formatie, dan valt het terug op de algemene
// tabel per wedstrijdvorm, en heeft die plek daar ook geen nummer, dan is er geen — en dat is de
// eerlijke uitkomst.
function gridNummer(code, matchType, formatie) {
  const perFormatie = formatieNummers(matchType, formatie);
  if (perFormatie && perFormatie[code]) return perFormatie[code];
  const tabel = matchType === '11v11' ? POS_NUMMERS['11v11'] : POS_NUMMERS.klein;
  return tabel[code] || null;
}
// Label voor een plek: de code, met het nummer erbij waar er een bestaat — voor keuzelijsten, de
// tijdlijn en het verslag, waar plaats is. In het shirt op het veld staat enkel het rugnummer.
function gridLabel(code, matchType, formatie) {
  const n = gridNummer(code, matchType, formatie);
  return n ? `${code} (${n})` : code;
}
// Zelfde, maar met de wedstrijd als context — zo hoeft een oproeper de wedstrijdvorm en de formatie
// niet zelf uit elkaar te plukken.
function matchGridNummer(m, code) { return gridNummer(code, m && m.matchType, m && m.formation); }
function matchGridLabel(m, code) { return gridLabel(code, m && m.matchType, m && m.formation); }
// Een bestaande opstelling op het rooster terugvinden. Bewust BINNEN de eigen lijn zoeken: in de
// dubbele ruit staat een verdediger op (24,65), en de dichtstbijzijnde roosterplek daar is LVM — een
// middenvelder. Zonder deze beperking zou zo'n speler stil van linie veranderen en daarmee de
// statistiek "posities per linie" en het verslag vervalsen. De speler bewaart zijn `line` al, dus die
// is de baas en x/y beslissen enkel welke plek binnen die lijn.
function gridPlekVoor(line, x, y) {
  const kandidaten = POS_GRID.filter(p => p.line === line);
  const lijst = kandidaten.length ? kandidaten : POS_GRID;
  if (typeof x !== 'number' || typeof y !== 'number') return lijst[Math.floor(lijst.length / 2)];
  let best = lijst[0], bestD = Infinity;
  for (const p of lijst) {
    const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}
// De code van een speler zoals hij nu op het veld staat. Nieuwe wedstrijden bewaren `posCodeVeld`;
// voor alles wat al bestaat leiden we ze af uit lijn + x/y. Nooit stil terugschrijven naar het
// wedstrijdobject — zie het datamodel-voorschrift in CLAUDE.md.
// ---------- De markering op een velddiagram ----------
// Een SHIRT en niet langer een bol. Eén functie voor alle drie de velden (de wizard, "posities
// herplaatsen" in het livescherm, en renderPitch voor de planner/het pauzescherm/het verslag), zodat
// ze niet uit elkaar kunnen groeien — dat was met .pslot en .pdot al gebeurd.
// Zelfde pad als IC.shirt, dus dezelfde vorm als het shirt-icoon in de knoppen en de tegels.
const SHIRT_PATH = 'M15 4l6 2v5h-3v8a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1v-8h-3v-5l6-2a3 3 0 0 0 6 0';
// `binnen` is het RUGNUMMER van de speler die er staat, niet het positienummer: een shirt vraagt om
// een rugnummer, en dat is het enige nummer dat de trainer én de spelers zelf gebruiken. Waar de
// speler staat, ís zijn positie. Gebruikt een ploeg geen rugnummers, dan blijft het shirt leeg en
// doet de naam eronder het werk. De positiecode staat onder een LEGE plek (zie `label`) en verdwijnt
// zodra er iemand op staat.
function shirtSvg(gevuld, keeper, binnen) {
  const fill = gevuld ? (keeper ? '#f5821f' : 'var(--blk)') : 'rgba(0,0,0,.18)';
  // Een lege plek krijgt een dunne VOLLE lijn. Een streepjeslijn stond er eerst, maar op 33 px (het
  // shirt van een niet-voorgestelde plek) is één streepje van 2 eenheden nog geen 3 px: dat wordt een
  // rafelige, ongelijke rand. Een dunne volle contour blijft rustig op elke grootte.
  const txt = (binnen != null && String(binnen) !== '')
    ? `<text x="12" y="16.6" text-anchor="middle" class="pmark-txt">${esc(String(binnen))}</text>` : '';
  return `<svg class="pmark-svg" viewBox="0 0 24 24" aria-hidden="true">`
    + `<path d="${SHIRT_PATH}" fill="${fill}" stroke="rgba(255,255,255,.88)" stroke-width="${gevuld ? 1.2 : 1}"/>`
    + `${txt}</svg>`;
}
// Een speler op een roosterplek zetten: x/y, de lijn, het positienummer (uit de tabel van de formatie
// van deze wedstrijd) en de code. Eén plek waar dat gebeurt, zodat een verhuizing overal — live, in de
// pauze, bij een terugspoeling — exact hetzelfde oplevert.
function zetOpGridPlek(p, plek, m) {
  if (!p || !plek) return p;
  p.x = plek.x; p.y = plek.y; p.line = plek.line;
  p.posNum = matchGridNummer(m, plek.code) || '';
  p.posCodeVeld = plek.code;
  return p;
}
// Zet speler `id` in de positiekaart `pos` (id -> {x,y,line,posNum}) op roosterplek `plek`, met de
// waarborg dat elke plek één bewoner houdt. Staat er al iemand anders (die volgens `staatEr` ook
// echt op het veld staat), dan RUILEN ze: de bewoner krijgt de oude plaats van de verhuizer, of —
// als die er geen had (speler die erbij komt) — de eerste vrije roosterplek, liefst op zijn eigen
// lijn. Waarom dit nodig is: een verhuizing-naar-lege-plek en een erbij-komer dragen een ABSOLUTE
// plek mee in hun event. Wordt de startopstelling naderhand rechtgezet (v0.54.0), dan kan die plek
// op dat moment bezet blijken, en zonder deze waarborg zette het event twee spelers op elkaar —
// het hardnekkigste beeld van 22-08-2026. Voor een gewone wedstrijd is dit een no-op: de plek was
// leeg toen het event ontstond.
function zetInPosKaart(m, pos, staatEr, id, plek) {
  let oud = (pos[id] && typeof pos[id].x === 'number') ? { ...pos[id] } : null;
  // Is zijn "oude" plaats dezelfde als de bestemming (verouderde bankpositie van een vorige stint
  // die toevallig het doel is), dan is er geen oude plaats om aan de bewoner te geven — anders
  // stuurde de ruil de bewoner naar exact de plek waar de verhuizer net ging staan.
  if (oud && oud.x === plek.x && oud.y === plek.y) oud = null;
  const bewoner = Object.keys(pos).find(x => x !== id && staatEr(x) && pos[x] && pos[x].x === plek.x && pos[x].y === plek.y);
  pos[id] = { x: plek.x, y: plek.y, line: plek.line, posNum: matchGridNummer(m, plek.code) || '', posCodeVeld: plek.code };
  if (!bewoner) return;
  // De oude plaats van de verhuizer alleen doorgeven als ze ook echt vrij is. Bij een speler die
  // van de BANK komt is pos[id] zijn verouderde plek van een vorige stint, en daar kan intussen
  // iemand anders staan — de bewoner daarheen sturen zette opnieuw twee spelers op één plek.
  if (oud) {
    const oudBezet = Object.keys(pos).some(x => x !== id && x !== bewoner && staatEr(x)
      && pos[x] && pos[x].x === oud.x && pos[x].y === oud.y);
    if (!oudBezet) { pos[bewoner] = oud; return; }
  }
  const bezet = new Set(Object.keys(pos)
    .filter(x => x !== bewoner && staatEr(x) && pos[x] && typeof pos[x].x === 'number')
    .map(x => pos[x].x + ',' + pos[x].y));
  const eigenLijn = POS_GRID.find(p => p.line === plek.line && !bezet.has(p.x + ',' + p.y));
  const vrij = eigenLijn || POS_GRID.find(p => !bezet.has(p.x + ',' + p.y));
  if (vrij) pos[bewoner] = { x: vrij.x, y: vrij.y, line: vrij.line, posNum: matchGridNummer(m, vrij.code) || '', posCodeVeld: vrij.code };
}
function spelerGridCode(p) {
  if (!p) return null;
  // x/y is de BRON, niet posCodeVeld. Elke roosterplek heeft unieke coördinaten, en x/y wordt overal
  // correct meegekopieerd: bij een wissel, een terugspoeling, een reconstructie. posCodeVeld had eerst
  // voorrang, en dan las een reconstructie die enkel x/y terugzette (positionsAtMatchStart) nog de
  // OUDE code — de plek van vóór de verhuizing. Het veld blijft wel meeschrijven: het documenteert de
  // bedoeling en dient als terugval voor een speler zonder coördinaten.
  if (typeof p.x === 'number' && typeof p.y === 'number') {
    const plek = gridPlekVoor(p.line, p.x, p.y);
    if (plek) return plek.code;
  }
  if (p.posCodeVeld && gridPlek(p.posCodeVeld)) return p.posCodeVeld;
  return null;
}
const PERIOD_TYPES = {
  'helften': { count: 2, sing: 'Helft', plural: 'helften', abbr: 'H' },
  'delen':   { count: 3, sing: 'Deel',  plural: 'delen',   abbr: 'D' },
  'kwarten': { count: 4, sing: 'Kwart', plural: 'kwarten', abbr: 'K' },
};
function pType(m) { return PERIOD_TYPES[m && m.periodKey] || PERIOD_TYPES['kwarten']; }
function pSing(m) { return pType(m).sing; }              // bv. "Kwart"
function pSingLow(m) { return pType(m).sing.toLowerCase(); } // bv. "kwart"
function pPlural(m) { return pType(m).plural; }          // bv. "kwarten"
function pAbbr(m) { return pType(m).abbr; }              // bv. "K"
// "DIT KWART" MAAR "DEZE HELFT" (Tim, 15-10-2026). Het is het kwart en het deel, maar de helft — en
// op acht plaatsen stond het met een vaste "dit" ervoor, wat bij een wedstrijd in helften "dit
// helft" gaf — in het verslag, in de PDF én in de drie vensters waar je een minuut ingeeft.
// Gebruik dit hulpje overal waar een aanwijzend voornaamwoord vóór de naam van een deel komt.
function pDit(m) { return pType(m).sing === 'Helft' ? 'deze' : 'dit'; }
// "2 delen" / "1 deel": bij een wedstrijd van één blok stond er anders "1 delen".
function pCount(m, n) { const c = n == null ? (m && m.numQuarters) : n; return `${c} ${c === 1 ? pSingLow(m) : pPlural(m)}`; }
// Redenen bij "niet beschikbaar" (NB) in de selectie — optioneel: geen reden blijft geldig.
// 'elders' is de ENIGE reden met een rekengevolg: die wedstrijd telt niet als gemist in het
// aanwezigheids-% (de speler voetbalde, alleen bij een andere ploeg). De rest is informatie.
const ABSENT_REASONS = [
  { key: 'ziek',     label: 'Ziek' },
  { key: 'blessure', label: 'Geblesseerd' },
  { key: 'gestraft', label: 'Gestraft' },     // Tim, 30-10-2026: een straf van de trainer, geen kwestie van kunnen
  { key: 'elders',   label: 'Speelt elders' },
  { key: 'ander',    label: 'Andere reden' },
];
function absentReasonLabel(key) { const r = ABSENT_REASONS.find(x => x.key === key); return r ? r.label : ''; }
// 10 minuten staat ook bij 'delen' (Tims vraag, 21-08-2026): bij de jongste ploegen is 3 x 10 een
// normale wedstrijdvorm. Deze lijst voedt zowel de wizard als de standaardinstelling van een ploeg.
const DURATIONS = { helften: [30, 45], delen: [10, 15, 20], kwarten: [10, 15, 20] };
const DUR_DEFAULT = { helften: 30, delen: 20, kwarten: 15 };
// Veelgebruikte formaties per wedstrijdtype. Slot = {line, x, y} (x,y in % van het veld; doel onderaan).
const D = 'Doel', V = 'Verdediging', M = 'Middenveld', A = 'Aanval';
const FORMATIONS = {
  '3v3': [
    { name: 'Driehoek 1-2', slots: [{line:V,x:50,y:66},{line:A,x:28,y:30},{line:A,x:72,y:30}] },
    { name: 'Driehoek 2-1', slots: [{line:V,x:30,y:66},{line:V,x:70,y:66},{line:A,x:50,y:30}] },
  ],
  '5v5': [
    { name: 'Ruit (1-2-1)', slots: [{line:D,x:50,y:90},{line:V,x:50,y:68},{line:M,x:26,y:46},{line:M,x:74,y:46},{line:A,x:50,y:24}] },
    { name: 'Vierkant (2-2)', slots: [{line:D,x:50,y:90},{line:V,x:30,y:66},{line:V,x:70,y:66},{line:A,x:30,y:34},{line:A,x:70,y:34}] },
  ],
  '8v8': [
    { name: 'Dubbele ruit', slots: [{line:D,x:50,y:92},{line:V,x:50,y:77},{line:V,x:24,y:65},{line:V,x:76,y:65},{line:M,x:50,y:50},{line:M,x:24,y:38},{line:M,x:76,y:38},{line:A,x:50,y:22}] },
    { name: '3-3-1', slots: [{line:D,x:50,y:92},{line:V,x:22,y:73},{line:V,x:50,y:75},{line:V,x:78,y:73},{line:M,x:22,y:48},{line:M,x:50,y:50},{line:M,x:78,y:48},{line:A,x:50,y:24}] },
    { name: '2-3-2', slots: [{line:D,x:50,y:92},{line:V,x:32,y:73},{line:V,x:68,y:73},{line:M,x:20,y:50},{line:M,x:50,y:52},{line:M,x:80,y:50},{line:A,x:32,y:26},{line:A,x:68,y:26}] },
  ],
  '11v11': [
    { name: '1-4-3-3', slots: [{line:D,x:50,y:93},{line:V,x:14,y:75},{line:V,x:38,y:78},{line:V,x:62,y:78},{line:V,x:86,y:75},{line:M,x:28,y:54},{line:M,x:50,y:44},{line:M,x:72,y:54},{line:A,x:22,y:26},{line:A,x:50,y:24},{line:A,x:78,y:26}] },
    { name: '1-4-2-3-1', slots: [{line:D,x:50,y:93},{line:V,x:14,y:75},{line:V,x:38,y:78},{line:V,x:62,y:78},{line:V,x:86,y:75},{line:M,x:36,y:60},{line:M,x:64,y:60},{line:M,x:20,y:40},{line:M,x:50,y:38},{line:M,x:80,y:40},{line:A,x:50,y:22}] },
    { name: '1-4-4-2', slots: [{line:D,x:50,y:93},{line:V,x:14,y:75},{line:V,x:38,y:78},{line:V,x:62,y:78},{line:V,x:86,y:75},{line:M,x:14,y:52},{line:M,x:38,y:52},{line:M,x:62,y:52},{line:M,x:86,y:52},{line:A,x:35,y:26},{line:A,x:65,y:26}] },
    { name: '1-3-4-3', slots: [{line:D,x:50,y:93},{line:V,x:26,y:77},{line:V,x:50,y:78},{line:V,x:74,y:77},{line:M,x:14,y:52},{line:M,x:38,y:54},{line:M,x:62,y:54},{line:M,x:86,y:52},{line:A,x:24,y:26},{line:A,x:50,y:24},{line:A,x:76,y:26}] },
  ],
};
// Enkel voor de samenvatting per linie in de statistiek "Posities". 'Doel' is hier GK, zoals de
// roosterplek van de doelman heet — anders stond er "K×2 · GK×2" naast elkaar in dezelfde regel.
const LINE_SHORT = { 'Doel': 'GK', 'Verdediging': 'V', 'Middenveld': 'M', 'Aanval': 'A' };
// Weergavelabel voor een lijn/positie — 'Doel' wordt getoond als 'Doelman', de opgeslagen waarde blijft 'Doel'.
const LINE_LABEL = { 'Doel': 'Doelman', 'Verdediging': 'Verdediging', 'Middenveld': 'Middenveld', 'Aanval': 'Aanval' };
function lineLabel(l) { return LINE_LABEL[l] || l; }
// ----- Voorkeurspositie van een speler in het rooster (p.pos + p.side) -----
// Fijner dan de vier lijnen hierboven: een vleugelspeler en een spits zitten beide in de lijn
// 'Aanval', en bij een middenvelder is de tweede keuze diepte (verdedigend/aanvallend) i.p.v. een
// kant. De LIJNEN zelf blijven bewust de vier bekende waarden — daaraan hangen de formaties, LINE_Y,
// het veldtekenen, beide PDF's en de statistiek "posities per linie". Elke positie hoort dus bij
// precies één lijn (posLine), en 'axis' zegt waarop de tweede keuze slaat op het veld:
// 'x' = breedte (links/rechts), 'y' = diepte (verdedigend/aanvallend).
const POSITIONS = {
  Keeper:        { line: 'Doel',        sideLabel: '',     axis: 'x', sides: {} },
  Verdediger:    { line: 'Verdediging', sideLabel: 'Kant', axis: 'x', sides: { links: 'Links', centraal: 'Centraal', rechts: 'Rechts' } },
  Middenvelder:  { line: 'Middenveld',  sideLabel: 'Rol',  axis: 'y', sides: { verdedigend: 'Verdedigend', centraal: 'Centraal', aanvallend: 'Aanvallend' } },
  Vleugelspeler: { line: 'Aanval',      sideLabel: 'Kant', axis: 'x', sides: { links: 'Links', rechts: 'Rechts' } },
  Spits:         { line: 'Aanval',      sideLabel: '',     axis: 'x', sides: {} },
};
// Vóór v0.14 werd de lijnnaam zelf als voorkeurspositie bewaard. Die waarden blijven leesbaar
// (rooster van een ander toestel dat nog niet opnieuw bewaard is, of een oude back-up): "Aanval"
// wordt Spits — wie eigenlijk vleugelspeler is, kiest de beheerder zelf.
const LEGACY_POS = { 'Doel': 'Keeper', 'Verdediging': 'Verdediger', 'Middenveld': 'Middenvelder', 'Aanval': 'Spits' };
function normPos(pos) { const p = (pos || '').trim(); return POSITIONS[p] ? p : (LEGACY_POS[p] || ''); }
function posMeta(pos) { return POSITIONS[normPos(pos)] || null; }
function posLine(pos) { const m = posMeta(pos); return m ? m.line : ''; }
function posSides(pos) { const m = posMeta(pos); return m ? m.sides : {}; }
function posSideLabel(pos) { const m = posMeta(pos); return m ? m.sideLabel : ''; }
function posSideValid(pos, side) { return !!posSides(pos)[side]; }
// ----- Een bewaarde opstelling terugzetten op het rooster (voor de pool van de wizard) -----
// Eén regel op één plek (audit 23-08-2026). Ze stond drie keer: bij het bewerken van een wedstrijd
// (waar ze goed was) en bij de twee kloonknoppen (waar ze nog een EXACTE match op x/y in de formatie
// zocht). Sinds v0.34.0 staan spelers op roosterplekken en de formatieslots op eigen coördinaten:
// die vallen in geen enkele formatie van geen enkel formaat samen, dus die zoektocht mislukte altijd
// en "Gebruik als template" opende met een leeg veld terwijl de code net het omgekeerde bedoelde.
// Voorrang aan de bewaarde plekcode; anders de dichtstbijzijnde plek BINNEN dezelfde lijn, want de
// lijn waarin iemand speelde is de baas (zie gridPlekVoor: zonder die beperking wordt een verdediger
// van de dubbele ruit stil een middenvelder). `entries` zijn pool-regels met _posCodeVeld/_line/_x/_y.
function poolPlekTerug(entries) {
  (entries || []).forEach(p => {
    const plek = (p._posCodeVeld && gridPlek(p._posCodeVeld)) ? gridPlek(p._posCodeVeld)
      : gridPlekVoor(p._line || posLine(p.pos) || 'Middenveld', p._x, p._y);
    p.slot = plek ? plek.code : null;
  });
  // Twee spelers op dezelfde plek kan niet: de eerste houdt de plek, de rest gaat naar de bank en kan
  // daar gewoon opnieuw geplaatst worden.
  const gezien = new Set();
  (entries || []).forEach(p => {
    if (!p.slot) return;
    if (gezien.has(p.slot)) { p.slot = null; p.sel = 'bank'; } else gezien.add(p.slot);
  });
}
// ----- Rugnummers zijn optioneel -----
// Bij jeugdploegen zijn vaste rugnummers niet de norm (wisselende truitjes), dus een ploeg kan ze
// uitzetten met `useNumbers: false`. Bestaande ploegen hebben dat veld niet en gebruiken ze dus wel.
// Los daarvan geldt overal: een nummer wordt enkel getoond als er ook echt een is. Voordien stond
// er "?" in elk bolletje en elke chip, wat las alsof er iets ontbrak of stuk was.
function teamUsesNumbers(team) { return !team || team.useNumbers !== false; }
// BELANGRIJK — de weergaveregel is "de SPELER is de baas": een nummer wordt getoond als die speler er
// een heeft. `useNumbers` regelt enkel het ROOSTER (kolom, invoervakjes, sorteren) en of een nieuwe
// wedstrijd/tornooiselectie nummers uit het rooster voorvult. Een al bestaande wedstrijd draagt haar
// eigen kopie van de nummers en blijft die tonen: dat is de waarheid van dát verslag. Wil je ze daar
// weg, dan wis je ze in de wedstrijd zelf via "Rugnummers" op het verslag.
// (Kort een ploeg-brede onderdrukking geprobeerd in v0.16.0 — teruggedraaid in v0.16.1: dan werd het
// per-wedstrijd invullen van een nummer een dode belofte.)
function pNum(p) { const n = (p && p.number != null) ? String(p.number).trim() : ''; return n; }
// Het rugnummerbolletje, of niets: een leeg gevuld bolletje leest als een fout.
function numDot(p, cls, stijl) { const n = pNum(p); return n ? `<div class="${cls}"${stijl ? ` style="${stijl}"` : ''}>${esc(n)}</div>` : ''; }
function numSpan(p, cls) { const n = pNum(p); return n ? `<span class="${cls}">${esc(n)}</span>` : ''; }
// Kopregel boven een selectielijst (.selrow): benoemt het smalle invoervakje vooraan, want een leeg
// vakje zonder label liet je gokken wat er in moet. De kolommen volgen exact de rij zelf: 40px voor
// het vakje, dan (in de wedstrijdwizard) 22px voor de kapiteinsknop, dan de naam.
function selRowHead(rest, metKapitein) {
  return `<div style="display:flex;align-items:flex-end;gap:10px;padding:0 0 6px;font-size:10px;font-weight:700;color:var(--txt2);text-transform:uppercase">
    <span style="width:40px;flex-shrink:0;text-align:center">Rugnr</span>
    ${metKapitein ? '<span style="width:22px;flex-shrink:0"></span>' : ''}
    <span style="flex:1">${rest || 'Speler'}</span></div>`;
}
// Voorkeurspositie + de gekozen kant/rol, voor weergave bij spelersbeheer en selectie.
function posDisplay(p) {
  const pos = normPos(p && p.pos);
  if (!pos) return '';
  const s = posSides(pos)[p.side];
  return s ? pos + ' · ' + s : pos;
}
// ----- Professionele lijn-iconen (SVG, erven kleur via currentColor) -----
const _svg = (b) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const IC = {
  ball: _svg('<circle cx="12" cy="12" r="9"/><path d="M12 7l4.76 3.45l-1.76 5.55h-6l-1.76-5.55z"/><path d="M12 7v-4m3 13l2.5 3m-.74-8.55l3.74-1.45m-11.44 7.05l-2.56 2.95m.74-8.55l-3.74-1.45"/>'),
  players: _svg('<circle cx="9" cy="8" r="3"/><path d="M3.5 19c0-3.3 2.5-5.4 5.5-5.4s5.5 2.1 5.5 5.4"/><circle cx="17.2" cy="9.2" r="2.3"/><path d="M15.4 13.9c2.7.1 4.6 2.2 4.6 4.8"/>'),
  shirt: _svg('<path d="M15 4l6 2v5h-3v8a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1v-8h-3v-5l6-2a3 3 0 0 0 6 0"/>'),
  trophy: _svg('<path d="M7 4.5h10V8a5 5 0 0 1-10 0V4.5z"/><path d="M7 6H4.6A2.4 2.4 0 0 0 7 9M17 6h2.4A2.4 2.4 0 0 1 17 9"/><path d="M12 13v3.5M9 20h6M10.2 20l.4-3.5h2.8l.4 3.5"/>'),
  medal: _svg('<path d="M12 4v3m-4-3v6m8-6v6"/><path d="M12 18.5l-3 1.5l.5-3.5l-2-2l3-.5l1.5-3l1.5 3l3 .5l-2 2l.5 3.5z"/>'),
  chart: _svg('<path d="M3 13a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z"/><path d="M15 9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z"/><path d="M9 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z"/><path d="M4 20h14"/>'),
  goal: _svg('<path d="M3 20V6h18v14" stroke-width="2.2"/><path d="M3 9.5h4M3 13h3M7 6v4M11 6v3M15 6v3"/><circle cx="15.5" cy="14.5" r="3" fill="currentColor" stroke="none"/>'),
  swap: _svg('<path d="M4 8.5h13M14 5.5l3 3-3 3"/><path d="M20 15.5H7M10 12.5l-3 3 3 3"/>'),
  cardY: _svg('<rect x="6.5" y="3.5" width="9.5" height="15" rx="1.6" transform="rotate(10 12 11)" fill="#eab308" stroke="#a16207" stroke-width="1.2"/>'),
  cardR: _svg('<rect x="6.5" y="3.5" width="9.5" height="15" rx="1.6" transform="rotate(10 12 11)" fill="#dc2626" stroke="#991b1b" stroke-width="1.2"/>'),
  // GEEL-ROOD ALS ÉÉN KAARTJE (v2.15.1). Zoals op het wedstrijdblad van de bond: het rode steekt
  // achter het gele uit. Twee losse kaartjes naast elkaar lazen als twee gebeurtenissen, terwijl het
  // er één is. Zelfde maten als de twee hierboven, enkel smaller en elk een kant op gedraaid zodat
  // ze samen even breed blijven als één gewoon kaartje.
  cardYR: _svg('<rect x="11.4" y="4" width="8.2" height="13" rx="1.4" transform="rotate(14 12 11)" fill="#dc2626" stroke="#991b1b" stroke-width="1.2"/><rect x="4.6" y="4" width="8.2" height="13" rx="1.4" transform="rotate(-8 12 11)" fill="#eab308" stroke="#a16207" stroke-width="1.2"/>'),
  penalty: _svg('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>'),
  corner: _svg('<path d="M7 21V3.5"/><path d="M7 4h9.5l-2.6 2.8L16.5 9.6H7z" fill="currentColor" stroke="none"/>'),
  injury: _svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8.5v7M8.5 12h7" stroke-width="2.4"/>'),
  more: _svg('<circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/>'),
  log: _svg('<path d="M5 4.5h14v15H5z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>'),
  shot: _svg('<circle cx="7.5" cy="14.5" r="3.5"/><path d="M10.5 11.5l7.5-7.5M14.5 4h4.5v4.5"/>'),
  save: _svg('<path d="M7 20V9a2 2 0 0 1 4 0v5"/><path d="M11 12.5a2 2 0 0 1 4 0v3.5"/><path d="M15 15.5a2 2 0 0 1 4 0V20"/>'),
  disallowed: _svg('<circle cx="12" cy="12" r="9"/><line x1="5.4" y1="5.4" x2="18.6" y2="18.6" stroke-width="2.2"/>'),
  calendar: _svg('<path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2z"/><path d="M16 3v4M8 3v4M4 11h16M8 15h2v2h-2z"/>'),
  history: _svg('<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 3"/>'),
  live: _svg('<circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="9.5" stroke-opacity=".35"/>'),
  done: _svg('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8 5-5.8"/>'),
  search: _svg('<circle cx="11" cy="10.5" r="7"/><line x1="16.5" y1="16" x2="21" y2="20.5"/>'),
  // Trechter: het gangbare filterteken. Zelfde lijnstijl als de rest (geen vulling, ronde uiteinden).
  filter: _svg('<path d="M4 5h16l-6.2 7.4v5.9l-3.6 2.2v-8.1z"/>'),
  assist: _svg('<path d="M5 12.5h11M13.5 8l3.5 4.5-3.5 4.5"/><circle cx="5" cy="12.5" r="2.5" fill="currentColor" stroke="none"/>'),
  timer: _svg('<circle cx="12" cy="13.5" r="8"/><path d="M12 9.5V14l2.5 2.5"/><path d="M9.5 3.5h5M12 3.5V6"/>'),
  balance: _svg('<path d="M12 4v17M4 6h16"/><path d="M6 6l-3 7h6l-3-7"/><path d="M18 6l-3 7h6l-3-7"/>'),
  compass: _svg('<circle cx="12" cy="12" r="9"/><path d="M12 4l3 8H9z" fill="currentColor" stroke="none"/><path d="M12 20l-3-8h6z" fill="currentColor" stroke="none" opacity=".4"/>'),
  clipboard: _svg('<path d="M9 2h6l1 3H8l1-3zM4 5h16a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 11h8M8 15h5"/>'),
  edit: _svg('<path d="M4 20l4-1L18.5 8.5a2.12 2.12 0 0 0-3-3L4 16z"/><path d="M15.5 5.5l3 3"/>'),
  motm: _svg('<polygon points="12,2.5 14.9,9 22,9 16.4,13.5 18.7,20.5 12,16.5 5.3,20.5 7.6,13.5 2,9 9.1,9" fill="currentColor" stroke="none" opacity=".85"/>'),
  keeper: _svg('<path d="M8 20.5V9a2 2 0 0 1 4 0v5"/><path d="M12 12.5a2 2 0 0 1 4 0v4"/><path d="M16 15.5a2 2 0 0 1 4 0v2a4.5 4.5 0 0 1-4.5 4.5H8.5A4.5 4.5 0 0 1 4 17.5v-2"/><path d="M4 15.5a2 2 0 0 1 4 0"/>'),
  admins: _svg('<circle cx="9" cy="7.5" r="3.2"/><path d="M3.5 19.5c0-3.2 2.5-5.2 5.5-5.2 1.1 0 2.1.3 3 .8"/><path d="M14.5 14l2 2 4-3.5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'),
  plus:   _svg('<path d="M12 4v16M4 12h16" stroke-width="2.2" stroke-linecap="round"/>'),
  shield: _svg('<path d="M12 3l8 3v5c0 4.5-3.5 8.5-8 9.5C7.5 19.5 4 15.5 4 11V6l8-3z"/>'),
  wrench: _svg('<path d="M14.7 3.3a5 5 0 0 0-6.3 6.3L3.3 14.7a2.3 2.3 0 0 0 3.2 3.2l5.1-5.1a5 5 0 0 0 6.3-6.3l-2.9 2.9-1.5-1.5 2.9-2.9z" fill="currentColor" stroke="none"/>'),
  trash:  _svg('<path d="M4 7h16M10 11v6M14 11v6"/><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12"/><path d="M9 7v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/>'),
  // Tabler "eraser" (outline), letterlijk overgenomen — het veld uitvegen en opnieuw opstellen.
  eraser: _svg('<path d="M19 20h-10.5l-4.21 -4.3a1 1 0 0 1 0 -1.41l10 -10a1 1 0 0 1 1.41 0l5 5a1 1 0 0 1 0 1.41l-9.2 9.3"/><path d="M18 13.3l-6.3 -6.3"/>'),
  share:  _svg('<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>'),
  link:    _svg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
  gear:    _svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  eye:     _svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="2.8"/>'),
  bolt:    _svg('<path d="M13 2L3 14h9l-1 8 10-12h-9z" fill="currentColor" stroke="none"/>'),
  home:    _svg('<path d="M3 10.5l9-7 9 7V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21V13h6v8"/>'),
  plane:   _svg('<path d="M21 3L3 11l7 3 9-7-7 9 3 7z" fill="currentColor" stroke="none"/>'),
  finish:  _svg('<path d="M4 3v18M4 3h12l-3 4.5 3 4.5H4"/>'),
  auto:    _svg('<circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'),
  captain: _svg('<circle cx="12" cy="12" r="9"/><path d="M15.5 9a5 5 0 1 0 0 6" stroke-width="2.2"/>'),
  warn:    _svg('<path d="M10.3 4L1.7 19a2 2 0 0 0 1.7 3h17.2a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0z"/><path d="M12 9v5"/><circle cx="12" cy="17.5" r=".8" fill="currentColor" stroke="none"/>'),
  close:   _svg('<path d="M18 6L6 18M6 6l12 12" stroke-width="2.2"/>'),
  grip:    _svg('<circle cx="9" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.4" fill="currentColor" stroke="none"/>'),
  check:   _svg('<path d="M4 13l5 5L20 7" stroke-width="2.4"/>'),
  copy:    _svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  // ---- Vervangers voor het Tabler-iconenfont (B15: ~1MB font weg voor 28 iconen) ----
  mail:      _svg('<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-14a2 2 0 0 1-2-2z"/><path d="M3 7l9 6l9-6"/>'),
  eyeOff:    _svg('<path d="M10.585 10.587a2 2 0 0 0 2.829 2.828"/><path d="M16.681 16.673a8.717 8.717 0 0 1-4.681 1.327c-3.6 0-6.6-2-9-6c1.272-2.12 2.712-3.678 4.32-4.674m2.86-1.146a9.055 9.055 0 0 1 1.82-.18c3.6 0 6.6 2 9 6c-.666 1.11-1.379 2.067-2.138 2.87"/><path d="M3 3l18 18"/>'),
  crown:     _svg('<path d="M12 6l4 6l5-4l-2 10h-14l-2-10l5 4z"/>'),
  qrcode:    _svg('<path d="M4 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z"/><path d="M7 17v.01M14 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z"/><path d="M7 7v.01M4 15a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z"/><path d="M17 7v.01M14 14h3M20 14v.01M14 14v3M14 20h3M17 17h3M20 17v3"/>'),
  hourglass: _svg('<path d="M6.5 7h11M6.5 17h11"/><path d="M6 20v-2a6 6 0 1 1 12 0v2a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1z"/><path d="M6 4v2a6 6 0 1 0 12 0v-2a1 1 0 0 0-1-1h-10a1 1 0 0 0-1 1z"/>'),
  playFilled:  _svg('<path d="M6 4v16a1 1 0 0 0 1.524.852l13-8a1 1 0 0 0 0-1.704l-13-8a1 1 0 0 0-1.524.852z" fill="currentColor" stroke="none"/>'),
  stopFilled:  _svg('<path d="M17 4h-10a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-10a3 3 0 0 0-3-3z" fill="currentColor" stroke="none"/>'),
  pauseFilled: _svg('<path d="M9 4h-2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-12a2 2 0 0 0-2-2z" fill="currentColor" stroke="none"/><path d="M17 4h-2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-12a2 2 0 0 0-2-2z" fill="currentColor" stroke="none"/>'),
  dot:       _svg('<path d="M7 3.34a10 10 0 1 1-4.995 8.984l-.005-.324l.005-.324a10 10 0 0 1 4.995-8.336z" fill="currentColor" stroke="none"/>'),
  moon:      _svg('<path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1-8.313-12.454z"/>'),
  bell:      _svg('<path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6"/><path d="M9 17v1a3 3 0 0 0 6 0v-1"/>'),
  lock:      _svg('<path d="M5 13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2z"/><path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0-2 0"/><path d="M8 11v-4a4 4 0 1 1 8 0v4"/>'),
  // lock-open uit dezelfde set als de rest (tabler-icons, outline). Broncode opgehaald, niet
  // nagetekend — zie de afspraak daarover. Verschilt van `lock` in precies één ding: de beugel staat
  // open (het derde pad loopt naar boven weg in plaats van dicht).
  lockOpen:  _svg('<path d="M5 13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2l0-6"/><path d="M11 16a1 1 0 1 0 2 0a1 1 0 1 0-2 0"/><path d="M8 11v-5a4 4 0 0 1 8 0"/>'),
  shieldLock: _svg('<path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1-8.5 15a12 12 0 0 1-8.5-15a12 12 0 0 0 8.5-3"/><path d="M12 11m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0"/><path d="M12 12l0 2.5"/>'),
  download:  _svg('<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/><path d="M7 11l5 5l5-5"/><path d="M12 4l0 12"/>'),
  upload:    _svg('<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/><path d="M7 9l5-5l5 5"/><path d="M12 4l0 12"/>'),
  undo:      _svg('<path d="M9 14l-4-4l4-4"/><path d="M5 10h11a4 4 0 1 1 0 8h-1"/>'),
  stopwatch: _svg('<circle cx="12" cy="13" r="7"/><path d="M14.5 10.5l-2.5 2.5"/><path d="M17 8l1-1"/><path d="M14 3h-4"/>'),
  table:     _svg('<path d="M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-14a2 2 0 0 1-2-2z"/><path d="M3 10h18M10 3v18"/>'),
  code:      _svg('<path d="M7 8l-4 4l4 4M17 8l4 4l-4 4M14 4l-4 16"/>'),
  fileText:  _svg('<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21h-10a2 2 0 0 1-2-2v-14a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z"/><path d="M9 9l1 0M9 13l6 0M9 17l6 0"/>'),
  archive:   _svg('<path d="M3 4h18v4h-18z"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-11"/><path d="M10 12h4"/>'),
  // Een spelerskaart: een kaartje met een poppetje en twee regeltjes ernaast (Tims keuze, 27-09-2026).
  // Staat op de tegel van een gekoppelde speler. Bewust NIET het staafjesteken van `chart`: dat staat
  // er vlak boven op de tegel Statistieken, en twee keer hetzelfde vlak onder elkaar leest slordig.
  // Niet nagetekend — de vorm komt uit dezelfde iconenfamilie als de rest, enkel de lijndikte van deze
  // set is overgenomen (zie _svg hierboven).
  idCard:    _svg('<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="9" cy="12" r="3"/><path d="M13 19a4 4 0 0 0-8 0"/><path d="M16 10h2M16 14h2"/>'),
};
const icI = ic => `<span class="ic-i">${ic}</span> `;
function tName(m) { return (m && m.teamName) || 'Sparta'; }
// PLOEGNAMEN OP VOLGORDE ZETTEN (Tim, 02-10-2026: "daar ziet hij ook 8 na 11").
// Jeugdploegen heten U8, U9, U10, U13 … en als gewone tekst komt "U10" vóór "U8": de vergelijking
// loopt teken per teken, en het cijfer 1 ligt nu eenmaal vóór 8. `numeric` laat ze de cijfers in een
// naam als één getal lezen, en dan staat de reeks zoals iedereen ze noemt. Eén functie voor élke lijst
// van ploegen die op naam staat — de clubpagina, de zusterploegen, de clubronde, de cijfers per ploeg
// en de live speeldag gebruiken ze allemaal, zodat ze nooit in een andere volgorde komen te staan.
function ploegNaamVgl(a, b) {
  return String(a || '').localeCompare(String(b || ''), 'nl', { numeric: true });
}
// Uitwedstrijd? Bepaalt overal enkel de weergave-volgorde: thuisploeg eerst in score, titel,
// tussenstanden en het deelbericht.
// Een TORNOOIWEDSTRIJD is neutraal terrein: er is geen thuisploeg, en de locatie van zo'n wedstrijd
// is de locatie van het tornooi ("Sportpark Aalter"), dus zou alles als uitwedstrijd gelezen worden
// en stond je eigen score overal tweede — een 3-1 winst las als "1-3". Eigen ploeg dus altijd eerst.
// Een tornooiwedstrijd is standaard neutraal (eigen ploeg eerst). Sinds 01-12-2026 kan je er per wedstrijd "Uit" kiezen:
// `tornooiUit: true`, optioneel veld; dan staat de tegenstander vooraan, zoals bij een uitwedstrijd.
function isAway(m) { return !!(m && (m.tournamentId ? m.tornooiUit === true : (m.location && m.location.toLowerCase() !== 'thuis'))); }
// DE FASE VAN EEN TORNOOIWEDSTRIJD (Tim, 27-12-2026): poule of een ronde van de eindronde. Optioneel veld
// `trnFase` op de wedstrijd met een van deze sleutels; ontbreekt het, dan is er niets gekozen en blijft alles zoals
// het was. Een onbekende sleutel (van een nieuwere versie) leest als "niets gekozen".
const TRN_FASES = [
  ['poule', 'Poulewedstrijd'], ['achtste', '1/8 finale'], ['kwart', 'Kwartfinale'], ['halve', 'Halve finale'],
  ['troost', 'Troostfinale (3e plaats)'], ['finale', 'Finale'], ['plaats', 'Plaatsingswedstrijd'],
];
function trnFaseNaam(m) { const f = (m && m.tournamentId && m.trnFase) ? TRN_FASES.find(x => x[0] === m.trnFase) : null; return f ? f[1] : ''; }
function trnFaseGroep(m) { return !trnFaseNaam(m) ? '' : m.trnFase === 'poule' ? 'poule' : 'eind'; }
function trnFaseOptiesHtml(cur) {
  return '<option value="">Niet ingevuld</option>' + TRN_FASES.map(([k, n]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${n}</option>`).join('');
}
function trnFaseZet(m, w) { if (TRN_FASES.some(x => x[0] === w)) m.trnFase = w; else delete m.trnFase; }
// TELT DEZE WEDSTRIJD MEE VOOR DE PUNTEN? (Tim, 27-12-2026) Standaard wel in de poule, niet in de eindronde. Zonder fase
// wel: zo blijven de punten van bestaande tornooien staan. `trnPunten` wordt enkel bewaard als je van die standaard afwijkt.
function trnPuntenStandaard(fase) { return !fase || fase === 'poule' || !TRN_FASES.some(x => x[0] === fase); }
function trnTeltPunten(m) { return typeof (m && m.trnPunten) === 'boolean' ? m.trnPunten : trnPuntenStandaard(m && m.trnFase); }
function trnPuntenZet(m, aan) { if (typeof aan === 'boolean' && aan !== trnPuntenStandaard(m.trnFase)) m.trnPunten = aan; else delete m.trnPunten; }
// Het vinkje, voor de wizard ('n') en Info bewerken ('ei'). Speelt het tornooi niet op punten, dan valt er niets te kiezen.
function trnPuntenVinkHtml(pre, trnId, aan) {
  const t = tournamentById(trnId);
  if (!t || !tournamentUsesPoints(t)) return '';
  return `<div class="fg"><label class="chkrow" style="margin-top:0;font-size:14px;color:var(--txt);text-transform:none;letter-spacing:0"><input id="${pre}-punten" type="checkbox" ${aan ? 'checked' : ''}> Telt mee voor de punten</label></div>`;
}
function trnFaseGewijzigd(pre) {
  const f = document.getElementById(pre + '-fase'), p = document.getElementById(pre + '-punten');
  if (f && p) p.checked = trnPuntenStandaard(f.value);
}
// Vulde iemand enkel "2" of "B" in, dan zegt dat op een kaartje niets: zet er "Terrein" voor.
function terreinTxt(m) { const t = String((m && m.terrein) || '').trim(); return /^(\d{1,3}\s?[a-z]?|[a-z]\s?\d{0,2})$/i.test(t) ? 'Terrein ' + t : t; }
// Verdeelt een lijst over poule, eindronde en de rest, in die volgorde; lege groepen vallen weg. `van` haalt de wedstrijd uit een item.
function trnFaseGroepen(items, van, eindEerst) {
  const g = x => trnFaseGroep(van ? van(x) : x);
  const volgorde = [['poule', 'Poulewedstrijden'], ['eind', 'Eindronde'], ['', 'Zonder fase']];
  if (eindEerst) volgorde.splice(0, 2, volgorde[1], volgorde[0]);
  return volgorde
    .map(([sleutel, lab]) => ({ sleutel, lab, items: (items || []).filter(x => g(x) === sleutel) })).filter(x => x.items.length);
}
function matchTitle(m) {
  const own = esc(tName(m)) + (m.subteam ? ` (${esc(m.subteam)})` : ''), opp = esc(m.opponent || '');
  return isAway(m) ? `${opp} vs ${own}` : `${own} vs ${opp}`;
}
// ---- Gespeeld zonder uitslag (v1.6.0) ----
// Nieuw optioneel veld `m.geenUitslag`. Voor een wedstrijd die wél gespeeld is maar waarvan de
// uitslag niet bijgehouden werd — een vriendschappelijke waar niemand de score noteerde. Ze stond
// tot nu voor eeuwig gevlagd als "niet afgesloten", terwijl ze gewoon voorbij is.
// Tims keuze (24-08-2026): ze telt als GESPEELD en verder niets — geen winst/gelijk/verlies, geen
// doelpunten voor of tegen, geen nul gehouden. Speelminuten tellen wél mee als je die toevallig
// bijhield. De score zelf blijft op 0-0 in de gegevens staan: alleen de weergave en de tellingen
// kijken naar deze vlag. Zo blijft een wedstrijd zonder het veld exact zoals voordien werken, en
// kan je later alsnog een echte uitslag ingeven (dan gaat de vlag weer weg).
//
// DE VLAG GELDT ENKEL VOOR EEN AFGESLOTEN WEDSTRIJD (Tim, 03-10-2026: "dit is een lopende wedstrijd
// maar de score toont niet"). Zijn wedstrijd stond op "– • –" terwijl ze liep. Oorzaak: de vlag was
// ooit gezet ("afsluiten zonder uitslag"), en nadien ging diezelfde wedstrijd weer live — via
// Heropenen, via "Te vroeg gestopt", of gewoon door ze alsnog te starten. Geen van die drie wegen
// wiste de vlag, en scoreHtml/scoreTxt keken enkel naar de vlag en niet naar de toestand.
// "Zonder uitslag" is een uitspraak OVER EEN AFGELOPEN wedstrijd; zolang er nog gespeeld wordt, is er
// geen uitslag om te ontbreken. Vandaar de toestand hier mee in de voorwaarde: dat herstelt meteen
// ook de wedstrijden waar de vlag al op staat, zonder dat er iets aan de gegevens moet veranderen.
// De drie wegen naar 'live' wissen de vlag nu bovendien zelf (wisGeenUitslag), zodat er ook niets
// blijft hangen.
function geenUitslag(m) { return !!(m && m.geenUitslag && m.status === 'done'); }
// Een wedstrijd die (opnieuw) gevolgd wordt, krijgt een echte uitslag — dan hoort de vlag weg.
function wisGeenUitslag(m) { if (m) delete m.geenUitslag; }
// ---- Kaart voor de staf (v1.99.5, uitgebreid in v1.99.6) ----
// De soorten heten `yellow_card_trainer` / `red_card_trainer`, want in de eerste versie kon zo'n kaart
// enkel naar de trainer. Toen de afgevaardigde erbij kwam, is er GEEN tweede soort bijgemaakt: dan
// zouden de kaarten die al vastlagen van soort moeten veranderen, en dat is precies wat deze app nooit
// doet. In plaats daarvan draagt het event een optioneel veld `wie`. Staat dat er niet, dan is het de
// trainer — zo blijft elke kaart van vóór deze versie exact leesbaar zoals ze bedoeld was.
// Lees de naam van de soort dus als "kaart voor de staf", en déze functie zegt voor wie.
function stafWoord(e) { return (e && e.wie === 'afgevaardigde') ? 'afgevaardigde' : 'trainer'; }
// DE NAAM ERBIJ, ALS LABEL (Tim, 04-10-2026: "kan je de kaart van de trainer niet op naam van de op
// dat moment aangeduide trainer zetten? Gewoon als label, niet als 'id'").
//
// BIJ HET TONEN GELEZEN, NIET OP DE GEBEURTENIS BEWAARD. De eerste versie schreef de naam mee bij
// het loggen, zoals `bijgehoudenDoor` dat doet. Tim meteen daarna: "als een trainer achteraf
// bijgewerkt wordt (omdat het oorspronkelijk fout stond) dan moet het wel automatisch bijgewerkt
// worden." En dat is hier de juiste keuze, want de naam staat op de WEDSTRIJD zelf (het veld Trainer
// of Afgevaardigde in de wedstrijdinfo) — niet in een ledenlijst die ook over andere wedstrijden
// gaat. Verbeter je die, dan volgt elke kaart van die wedstrijd vanzelf, en elke wedstrijd houdt
// gewoon haar eigen namen.
//
// Het blijft een LABEL: er wordt nergens naar een speler of een gebruiker verwezen, dus zo'n kaart
// komt nog altijd bij niemand op naam in de tellingen. Staat er geen naam in de wedstrijdinfo, dan
// blijft het bij de rol alleen — precies zoals elke kaart van vóór deze versie.
// VIA matchTrainer/matchResponsible, niet via m.trainer rechtstreeks: bij een tornooiwedstrijd staan
// die namen op het TORNOOI en is de kopie in de wedstrijd verouderd zodra je ze daar wijzigt.
//
// EN ENKEL BIJ ÉÉN NAAM. Die velden kunnen er meerdere dragen, door komma's gescheiden (zie
// staffList) — bij Tim staat er bij één U8P-wedstrijd "Kenny Dehaes, Maxim Verschuren". Welke van de
// twee die kaart kreeg, weet de app niet, en beide namen afdrukken zou een bewering zijn die nergens
// op steunt. Dan is de rol alleen het enige wat klopt.
// STAAT ER ÉÉN GEKOZEN? DIE WINT (v2.0.4). Bij meer dan één naam vraagt de app bij het loggen wie het
// was (zie modalStafKeuze) en bewaart dat antwoord op de gebeurtenis. Dat is een vaststelling van wie
// erbij stond, geen afgeleide — en dus het enige geval waarin de naam wél vastligt.
function stafNaam(e, m) {
  const gekozen = ((e && e.stafNaam) || '').trim();
  if (gekozen) return gekozen;
  if (!m) return '';
  const namen = staffList(stafWoord(e) === 'afgevaardigde' ? matchResponsible(m) : matchTrainer(m));
  return namen.length === 1 ? namen[0] : '';
}
function stafLabel(e, m) {
  const rol = stafWoord(e);
  const naam = stafNaam(e, m);
  return naam ? `${naam} (${rol})` : rol.charAt(0).toUpperCase() + rol.slice(1);
}
// Dezelfde twee vormen, maar voor midden in een zin ("Gele kaart …"): daar hoort de rol klein, net
// zoals "Gele kaart Jules V." geen hoofdletter krijgt.
function stafZin(e, m) {
  const rol = stafWoord(e);
  const naam = stafNaam(e, m);
  return naam ? `${naam} (${rol})` : rol;
}
const SCORE_LEEG = '–';
// Eén vorm voor "geen uitslag", overal hetzelfde: scherm, deelbericht, PDF en exportbestand.
// Een bolletje tussen twee streepjes (Tims keuze): het leest niet als een score van nul, en het
// scheidingsteken is duidelijk géén cijfer.
const SCORE_GEEN = `${SCORE_LEEG} • ${SCORE_LEEG}`;
// Score in thuisploeg-eerst volgorde. cls = CSS-klasse voor eigen score (groen).
function scoreHtml(m, cls) {
  const c = cls || 'us';
  if (geenUitslag(m)) return `<span style="opacity:.5">${SCORE_GEEN}</span>`;
  return isAway(m)
    ? `${m.scoreThem} – <span class="${c}">${m.scoreUs}</span>`
    : `<span class="${c}">${m.scoreUs}</span> – ${m.scoreThem}`;
}
// Platte tekst voor score (bv. in share/PDF-titel).
function scoreTxt(m) {
  if (geenUitslag(m)) return SCORE_GEEN;
  return isAway(m) ? `${m.scoreThem}-${m.scoreUs}` : `${m.scoreUs}-${m.scoreThem}`;
}
// ===================== STRAFSCHOPPENREEKS =====================
// Nieuw optioneel veld `m.shootout` (v0.58.1). Vorm:
//   { eerste: 'us'|'them', schoten: [ { ploeg:'us'|'them', raak:true|false, playerId:string|null } ] }
// Een wedstrijd zonder dit veld werkt exact zoals voordien — zelfde aanpak als startLineup en
// nextLineup: één accessor met een Array.isArray-guard, en nergens anders rechtstreeks lezen.
//
// BEWUST GEEN EVENTS. De bestaande types penalty_us/penalty_them tellen in recomputeScore
// automatisch mee in de wedstrijdscore; een reeks van tien strafschoppen zou van 1-1 een 6-5 maken.
// De reeks staat dus náást de score, precies zoals in het echte voetbal: de wedstrijd blijft 1-1,
// de reeks bepaalt wie wint. Bijkomend voordeel: een strafschop uit de reeks heeft geen speelminuut
// en geen kwart, en zou in elke tijdlijn en elke minutenberekening moeten worden weggefilterd.
function shootoutSchoten(m) {
  const s = m && m.shootout;
  return (s && Array.isArray(s.schoten)) ? s.schoten : [];
}
function heeftShootout(m) { return shootoutSchoten(m).length > 0; }
// Stand van de reeks. Altijd {us, them}, ongeacht thuis of uit.
function shootoutStand(m) {
  const st = { us: 0, them: 0 };
  for (const s of shootoutSchoten(m)) if (s.raak) st[s.ploeg === 'them' ? 'them' : 'us']++;
  return st;
}
// Wie won de reeks? null zolang het gelijk staat (of er geen reeks is) — de gebruiker beslist zelf
// wanneer de reeks afgelopen is, dus een gelijke stand betekent gewoon "nog niet beslist".
function shootoutWinnaar(m) {
  if (!heeftShootout(m)) return null;
  const st = shootoutStand(m);
  return st.us > st.them ? 'us' : st.them > st.us ? 'them' : null;
}
// De reeksstand in thuisploeg-eerst volgorde, zoals scoreTxt. "4-5".
function shootoutTxt(m) {
  const st = shootoutStand(m);
  return isAway(m) ? `${st.them}-${st.us}` : `${st.us}-${st.them}`;
}
// De volledige uitslag zoals ze overal geschreven hoort te worden: "1-1 · pen. 4-5". De reguliere
// stand blijft vooraan en onveranderd — dat is de uitslag van de wedstrijd — met de reeks erachter.
// Enkel bij een GELIJKE stand (audit 24-08-2026). Een strafschoppenreeks bestaat alleen om een
// gelijkspel te beslissen, en matchResultaat rekent ze ook enkel dan mee. Zonder deze voorwaarde
// bleef ze in het verslag en de PDF achter een gewijzigde stand staan: heropen je een afgesloten
// wedstrijd (verlenging) en valt er nog een doelpunt, dan las het verslag "1-0 · pen. 4-3". De reeks
// blijft wel bewaard in de gegevens — verdwijnt het doelpunt weer, dan staat ze er weer.
// MAG DE REEKS GETOOND WORDEN? Enkel bij een gelijke stand. Een strafschoppenreeks bestaat alleen om
// een gelijkspel te beslissen, en matchResultaat rekent ze ook enkel dan mee. Zonder deze voorwaarde
// bleef ze achter een gewijzigde stand staan: heropen je een afgesloten wedstrijd (verlenging) en
// valt er nog een doelpunt, dan las het verslag "1-0 · pen. 4-3".
// LET OP (24-08-2026): de voorwaarde zat eerst enkel in uitslagTxt hieronder — en die functie had
// GEEN ENKELE aanroeper. Elk van de vier weergaveplekken (beginscherm, verslag, PDF, "Deel score")
// deed zijn eigen `heeftShootout(m) ? ...`. Daarom staat de regel nu in deze helper, die ze alle vier
// gebruiken. De reeks blijft bewaard in de gegevens: verdwijnt dat doelpunt weer, dan staat ze er weer.
function toonShootout(m) {
  // Zonder uitslag is er geen gelijkspel om te beslissen, dus ook geen reeks om te tonen.
  return !geenUitslag(m) && heeftShootout(m) && (m.scoreUs || 0) === (m.scoreThem || 0);
}
function uitslagTxt(m) {
  return toonShootout(m) ? `${scoreTxt(m)} · pen. ${shootoutTxt(m)}` : scoreTxt(m);
}
// W / G / V vanuit het standpunt van de eigen ploeg, mét de reeks meegerekend. Tims keuze
// (23-08-2026): wie de strafschoppenreeks wint, heeft gewonnen — ook voor de tornooipunten en de
// seizoensstatistiek. Internationaal telt zo'n wedstrijd meestal als gelijkspel, maar bij de jeugd
// is de reeks wél de beslissing van de dag. De SCORE blijft ongemoeid (1-1 blijft 1-1), dus
// doelpuntensaldo en topschutters kloppen gewoon.
// FORFAIT (Tim, 30-11-2026): `m.forfait` is 'us' (wij geven forfait) of 'them' (de tegenstander geeft forfait); afwezig = geen forfait. Een
// OPTIONEEL veld, dus bestaande wedstrijden veranderen niet. De ploeg die forfait geeft, VERLIEST, ongeacht de score: die vult de beheerder zelf in
// (of niet), en blijft zoals ingevuld voor het doelpuntensaldo. Het forfait gaat voor alles, ook voor een wedstrijd zonder uitslag, want
// dit IS de uitslag.
function forfaitVan(m) { return (m && (m.forfait === 'us' || m.forfait === 'them')) ? m.forfait : null; }
function forfaitNaam(m) { const f = forfaitVan(m); return f === 'us' ? (m.teamName || 'Onze ploeg') : f === 'them' ? (m.opponent || 'Tegenstander') : ''; }
function matchResultaat(m) {
  if (!m) return 'G';
  if (forfaitVan(m) === 'us') return 'V';
  if (forfaitVan(m) === 'them') return 'W';
  // Geen uitslag bijgehouden = geen W, geen G, geen V. NULL en niet 'G', want een gelijkspel is een
  // uitspraak en dit is er net géén. Elke teller die op deze functie steunt, moet null overslaan —
  // zie de optellingen in stats-settings.js en views-account.js.
  if (geenUitslag(m)) return null;
  if (m.scoreUs > m.scoreThem) return 'W';
  if (m.scoreUs < m.scoreThem) return 'V';
  const w = shootoutWinnaar(m);
  return w === 'us' ? 'W' : w === 'them' ? 'V' : 'G';
}
// De kleur van een uitslag, vanuit ons standpunt: winst groen, verlies rood (Tim, 28-08-2026).
// Een gelijkspel en een wedstrijd zonder uitslag geven LEEG en niet een kleur — dan blijft staan
// wat er al stond, en dat verschilt per plek: de wedstrijdkaart is er zwart of wit (mi-score volgt
// het thema), het verslag gebruikt var(--txt). Zou hier een vaste kleur voor gelijkspel staan, dan
// brak één van de twee.
// Loopt over matchResultaat, de ENIGE bron voor W/G/V, dus een gewonnen strafschoppenreeks kleurt
// groen ook al staat de score gelijk.
// LET OP: de tornooifiche heeft een eigen resColor() (teams-tournaments.js) die een gelijkspel wél
// een kleur geeft — grijs, want daar staat de uitslag in een rij met grijze bijschriften. Verandert
// hier de kleur van winst of verlies, pas ze daar dan mee aan.
function resultaatKleur(m) {
  const r = matchResultaat(m);
  return r === 'W' ? 'var(--grn)' : r === 'V' ? 'var(--rd)' : '';
}
// Korte zin voor onder de score: "Testploeg wint na strafschoppen (4-5)".
function shootoutZin(m) {
  const w = shootoutWinnaar(m);
  if (!w) return heeftShootout(m) ? `Strafschoppen: ${shootoutTxt(m)} — nog niet beslist` : '';
  const naam = w === 'us' ? tName(m) : (m.opponent || 'de tegenstander');
  return `${naam} wint na strafschoppen (${shootoutTxt(m)})`;
}
// Speelminuten van één speler als getal om te tonen. ÉÉN regel voor de hele app: afronden.
// Voordien kapte de spelerslijst af (Math.floor) terwijl het dagoverzicht van een tornooi, de
// deel-kolommen en het percentage afrondden. Dezelfde speler stond dan op 9' in het
// wedstrijdverslag en 10' in het dagoverzicht, en een wissel op exact 4 min las als "3' · 20%"
// (20% van 20 min = 4'). Wijzig je dit, kijk dan ook naar `mn()` in teams-tournaments.js en
// stats-settings.js — die doen hetzelfde voor de totalen.
function playedMin(ms) { return Math.round((ms || 0) / 60000); }
// De speeltijd van één speler in één deel, zoals ze in het kwartoverzicht (scherm én PDF) staat.
// Onder de seconde = niet gespeeld: een echte wissel duurt nooit zo kort, dus wat daar overblijft is
// afrondingsruis van de kwartgrens zelf. Wedstrijden die vóór 29-08-2026 gespeeld zijn dragen dat
// flintertje nog in hun gegevens (zie de uitleg bij atBreak in addEvent) en lazen als "0'" in een
// deel waarin de speler op de bank zat; deze drempel toont ze alsnog als "—".
function deelMinTxt(ms) { return (ms || 0) >= 1000 ? playedMin(ms) + "'" : '—'; }
// Club/ploeg-branding (logo + naam), per toestel bewaard
function getClubName() { return localStorage.getItem('voetbal_club_name') || 'Mijn ploeg'; }
// Alle eigen sporen van één gebruiker uit de cloud halen: lidmaatschappen, aanvragen en de
// persoonlijke index-records. Gedeeld door "Account verwijderen" (Instellingen) en door het
// afmelden van een gast — anders lopen die twee opruimingen uit elkaar.
// Moet ALTIJD vóór user.delete() lopen: daarna bestaat auth.uid niet meer en weigeren de
// beveiligingsregels elke schrijfactie, waardoor de records als wees achterblijven.
// Data van de ploeg zelf (wedstrijden, spelers) blijft bewust staan; die is van de anderen.
async function wisEigenCloudSporen(uid) {
  if (!fbdb || !uid) return;
  // Ploegen uit het geheugen én uit de database: een gast die de app opnieuw opende, heeft
  // `userTeams` niet noodzakelijk gevuld, en dan zou zijn lidmaatschap blijven staan.
  let tids = Object.keys(userTeams || {});
  try {
    const s = await fbOnce(fbdb.ref('users/' + uid + '/teams'));
    tids = [...new Set(tids.concat(Object.keys(s.val() || {})))];
  } catch (e) {}
  for (const tid of tids) {
    try { await fbdb.ref('memberInfo/' + tid + '/' + uid).remove(); } catch (e) {}
    // teamAdminRequests VÓÓR het lidmaatschap wissen: de self-verwijder-regel vereist dat je nog
    // viewer bent — daarna wordt dit stil geweigerd en blijft een aanvraag met naam als wees achter.
    try { await fbdb.ref('teamAdminRequests/' + tid + '/' + uid).remove(); } catch (e) {}
    try { await fbdb.ref('teams/' + tid + '/members/' + uid).remove(); } catch (e) {}
  }
  for (const cid of Object.keys(myClubs || {})) {
    try { await fbdb.ref('clubs/' + cid + '/admins/' + uid).remove(); } catch (e) {}
  }
  try { await fbdb.ref('users/' + uid).remove(); } catch (e) {}
  // Naam/e-mail los van een ploeg. Uitnodigingscodes (invites/) blijven ongemoeid: die zijn niet
  // op uid geïndexeerd en verwijderen zou de actieve link van een hele ploeg kunnen breken.
  try { await fbdb.ref('usersByEmail/' + uid).remove(); } catch (e) {}
  try { await fbdb.ref('approvedAdmins/' + uid).remove(); } catch (e) {}
  try { await fbdb.ref('adminRequests/' + uid).remove(); } catch (e) {}
  try { await fbdb.ref('rejectedAdmins/' + uid).remove(); } catch (e) {}
  // Aanwezigheid en "laatst actief": ook sporen van deze persoon, en ze hebben geen zin meer zonder
  // account. presenceStop() haalt het briefje van dít toestel weg; de tak eronder ruimt eventuele
  // briefjes van andere toestellen op die nog niet verlopen waren.
  presenceStop();
  for (const tid of tids.concat([PRESENCE_GEEN_PLOEG])) {
    try { await fbdb.ref('presence/' + tid + '/' + uid).remove(); } catch (e) {}
  }
  try { await fbdb.ref('lastSeen/' + uid).remove(); } catch (e) {}
}
function getClubLogo() { return 'logo.png'; } // vast MatchDelegate-merklogo, niet wijzigbaar
// Zelfde merklogo zonder de donkere tegel eronder — losse bal, geen woordmerk. Gebruikt op de
// splash en in de app-header, waar de naam er in tekst naast staat.
const APP_LOGO_TRANSPARANT = 'logo_no_background.png';
// Merkje mét de naam erin, doorzichtig, in twee vormen en elk in een versie voor een lichte en een
// donkere ondergrond. Samengesteld uit hetzelfde pictogram; zie scratchpad/merkje.py.
//  - breed: pictogram + naam naast elkaar, voor smalle stroken zoals de voettekst van een PDF.
//    De naam is daar bewust groot t.o.v. het pictogram, anders is hij op 12 pt niet te lezen.
//  - hoog : pictogram, groene balk, naam en baseline onder elkaar — de opstartanimatie als beeld.
const APP_LOGO_BREED = 'logo_breed.png';
const APP_LOGO_BREED_DONKER = 'logo_breed_op_donker.png';
const APP_LOGO_HOOG = 'logo_hoog.png';
const APP_LOGO_HOOG_DONKER = 'logo_hoog_op_donker.png';
// Hoeveel pixels een logo in de PDF krijgt per PDF-punt. Eén punt is 1/72 inch, dus een logo dat
// even veel pixels als punten meekrijgt, staat op 72 dpi in het document: wazig zodra je inzoomt
// of afdrukt. Met 8 zit je op ≈576 dpi, ruim boven wat een printer zet, en blijft het logo ook bij
// stevig inzoomen scherp. Kost weinig: jsPDF neemt eenzelfde afbeelding maar één keer op, hoe vaak
// ze ook geplaatst wordt.
const PDF_LOGO_DICHTHEID = 8;
// jsPDF bewaart een afbeelding standaard ONGECOMPRIMEERD: 320×320 px kostte zo 300 KB ruwe pixels
// plus 100 KB voor het doorzichtigheidskanaal. Met deze vlag als `compression`-argument van
// addImage() gaat datzelfde logo door zlib en blijft er een fractie van over — bij vlakke kleuren
// zelfs een twintigste. Geef hem mee bij élke addImage, anders groeit een verslag met foto's en
// logo's snel naar een halve megabyte.
const PDF_BEELD_COMPRESSIE = 'SLOW';   // 'SLOW' = beste compressie; deze beelden zijn klein genoeg
// Clublogo van de actieve ploeg (data-URI), of leeg als de club er geen heeft. Valt terug op het
// laatst gekende logo van DEZE ploeg (per ploeg gecacht, zie rememberTeamClubLogo): activeClubLogo
// hangt aan de info-fetch, die aan het veld kan mislukken — en dan hoort een PDF niet plots zonder
// logo te verschijnen. Per ploeg, dus nooit het logo van een andere club.
function getActiveClubLogo() {
  if (activeClubLogo) return activeClubLogo;
  if (activeTeamId && teamClubLogos[activeTeamId]) return teamClubLogos[activeTeamId];
  // Laatste terugval: het logo van een ándere ploeg van DEZELFDE club. Eén club heeft één logo, dus
  // dit is nooit het verkeerde beeld — en het redt een ploeg waarvan het logo niet (of nog niet)
  // gedenormaliseerd is, zoals elke ploeg aangemaakt vóór v0.31.8. Enkel bij een gekende clubId.
  const cid = activeClubId || (activeTeamId && teamClubIds[activeTeamId]);
  if (cid) {
    for (const tid in teamClubLogos) if (teamClubIds[tid] === cid && teamClubLogos[tid]) return teamClubLogos[tid];
  }
  return '';
}
// Lees een afbeeldingsbestand in, verklein tot max `size` px en comprimeer tot een
// kleine data-URI (geschikt om in RTDB te bewaren). Behoudt transparantie (WebP, met PNG als
// terugval) bij bestanden mét alpha, anders JPEG voor een kleinere payload. Geeft een data-URI terug.
//
// DE BEWAARMAAT VOLGT DE PDF, niet een rond getal. Alle drie de PDF-koppen (tweemaal in
// detail-pdf.js, eenmaal in teams-tournaments.js) zetten het clublogo in een vak van 40×40 punten
// en vragen PDF_LOGO_DICHTHEID pixels per punt: 40 × 8 = 320 px. Minder bewaren maakt de PDF wazig,
// meer bewaren levert niets op — rasterizeToPngFit schaalt toch terug naar diezelfde 320.
// Wijzigt PDF_LOGO_DICHTHEID (of dat vak van 40 punten), dan hoort dit getal mee te wijzigen.
const CLUB_LOGO_PDF_VAK_PT = 40;
const CLUB_LOGO_MAX_PX = CLUB_LOGO_PDF_VAK_PT * PDF_LOGO_DICHTHEID;   // = 320
const CLUB_LOGO_MAX_URI = 120000; // ±88 KB — grens waarboven we liever verkleinen dan bewaren
// Kwaliteit van de WebP. Gemeten op twee doorzichtige logo's op 320 px (31-08-2026): het
// doorzichtigheidskanaal komt er pixel voor pixel identiek uit, de kleuren wijken gemiddeld 0,6%
// af van de PNG, en het bestand is drie tot vijf keer kleiner. Verliesvrij (kwaliteit 1) kan ook,
// maar een gedetailleerd logo werd zo 114 KB — over CLUB_LOGO_MAX_URI, dus dan zou het alsnog
// verkleind worden en dat kost méér scherpte dan deze compressie. Op 40 punten in de PDF zit er
// een achtvoudige overbemonstering op, dus van dat verschil is niets te zien.
const CLUB_LOGO_WEBP_KWALITEIT = 0.92;
// Maak een data-URI van dit canvas in `type` — en enkel als de browser hem écht in dat formaat
// gemaakt heeft. canvas.toDataURL('image/webp') geeft op een browser die geen WebP kan SCHRIJVEN
// (oudere Safari) stilzwijgend een PNG terug: geen fout, geen waarschuwing. Vertrouwen op wat we
// gevraagd hebben zou daar een als-WebP-bedoelde PNG opleveren; daarom lezen we de kop terug en
// geven we anders leeg terug, zodat de aanroeper netjes kan terugvallen.
function canvasNaarType(cv, type, kwaliteit) {
  let uri = '';
  try { uri = cv.toDataURL(type, kwaliteit); } catch (e) { return ''; }
  return uri.indexOf('data:' + type) === 0 ? uri : '';
}
function fileToClubLogoDataUri(file, size = CLUB_LOGO_MAX_PX) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) { reject(new Error('Geen afbeelding')); return; }
    const fr = new FileReader();
    fr.onerror = () => reject(new Error('Kon bestand niet lezen'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Ongeldige afbeelding'));
      img.onload = () => {
        const teken = maat => {
          const scale = Math.min(1, maat / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          return cv;
        };
        const isPng = /png/i.test(file.type);
        if (!isPng) { resolve(teken(size).toDataURL('image/jpeg', 0.82)); return; }
        // Een logo hoort transparant te blijven: JPEG zou er een witte blokrand van maken op een
        // donkere achtergrond. WebP houdt die doorzichtigheid én is bij hetzelfde aantal pixels een
        // veelvoud kleiner dan PNG (op een clubwapen van 256 px: 45 KB → 10 KB). Dat het bewaarde formaat
        // WebP is, deert de PDF niet: het logo gaat daar altijd eerst door rasterizeToPngFit, een
        // canvas, en komt er hoe dan ook als PNG uit. Kan de browser geen WebP schrijven, dan is
        // PNG op dezelfde maat de terugval — precies zoals het hiervoor altijd ging.
        // Past geen van beide (het logo gaat naar Firebase en wordt naar élke ploeg van de club
        // gekopieerd), dan liever een paar pixels kleiner dan die doorzichtigheid kwijt. Pas als het
        // dan nog niet past, wint de payload.
        for (const maat of [size, 256, 192]) {
          const cv = teken(maat);
          const webp = canvasNaarType(cv, 'image/webp', CLUB_LOGO_WEBP_KWALITEIT);
          if (webp && webp.length <= CLUB_LOGO_MAX_URI) { resolve(webp); return; }
          const uri = cv.toDataURL('image/png');
          if (uri.length <= CLUB_LOGO_MAX_URI) { resolve(uri); return; }
        }
        resolve(teken(size).toDataURL('image/jpeg', 0.82));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
function setupDone() { return !!localStorage.getItem('voetbal_setup_done'); }
// ===================== "WAT IS ER NIEUW" =====================
// Wie de app al gebruikte, krijgt één keer te zien wat er veranderd is. Bewust NIET bij elke versie:
// een melding die went, wordt weggeklikt zonder lezen. De sleutel hieronder is MAJOR.MINOR, en er
// gebeurt alleen iets voor een versie die in deze tabel staat — dus enkel wanneer Tim er een tekst
// voor geschreven en goedgekeurd heeft. Stond dit tot v1.11 op de major alleen (1 → 2), maar dan zou
// een verandering van dit formaat pas bij versie 2 verteld kunnen worden.
const RELEASE_NOTES = {
  // VERSIE 3.0 (Tim, 28-11-2026): het speler-object. De cijfers van een speler horen bij de speler en niet
  // bij een ploeg, een ouder koppelt aan zijn kind (door een beheerder of met een uitnodigingslink) en ziet
  // diens carrière over alle ploegen, en een ploeg verlaten kan zelf. Voor ÍEDEREEN (`ookKijkers`): een ouder
  // is het eerste publiek van deze tekst, en een beheerder leest in het tweede punt hoe hij koppelt.
  // De app opent sinds deze versie ook standaard op het ploegkeuzescherm; dat staat er als laatste punt bij
  // omdat iedereen het meteen merkt. Geen `handleiding`: er is nog geen pagina die dit samen dekt.
  '3.0': {
    titel: 'MatchDelegate 3.0',
    kop: 'Elke speler heeft zijn eigen carrière',
    ookKijkers: true,
    intro: 'Vanaf nu horen de cijfers van een speler bij de speler zelf, niet bij een ploeg. Schuift hij door naar een andere ploeg, dan neemt hij zijn wedstrijden, doelpunten en speeltijd mee.',
    kopPunten: 'Zo werkt het',
    punten: [
      'Ben je gekoppeld aan een speler, bijvoorbeeld je zoon of dochter? Dan zie je zijn hele carrière, over alle ploegen en seizoenen, op het ploegkeuzescherm onder “Mijn spelers”. Elk kind heeft zijn eigen kaartje.',
      'Gekoppeld worden kan op twee manieren: een clubbeheerder koppelt je bij Clubbeheer → Spelers koppelen, of je opent de uitnodigingslink voor die speler. Eén speler kan aan meerdere accounts hangen, bijvoorbeeld twee ouders.',
      'Een ploeg niet meer volgen kan nu zelf: Instellingen → Ploegen die ik volg → Verlaten. De carrière van je kind blijft zichtbaar.',
      'De app opent voortaan op het ploegkeuzescherm, met de wedstrijden van vandaag, je ploegen en je spelers. Liever rechtstreeks in je laatste ploeg? Zet dat bij Instellingen → Opstarten.',
    ],
  },
  // Voorstel van 29-10-2026, nog door Tim goed te keuren; het laatste punt is zijn eigen tekst. Dit is
  // de EERSTE tekst sinds 1.72 (27-09): alles uit 1.73–2.24 dat nooit aangekondigd werd, in vier
  // punten gebundeld — dit venster komt bij elke beheerder en een lange lijst wordt weggeklikt.
  // Bewust zonder `ookKijkers`: het gaat over wat een beheerder doet, niet over wat een ouder ziet.
  // Een kijker krijgt daarom zijn EIGEN, kortere tekst (`kijkers`, Tim 29-10-2026): enkel het deel over
  // het vandaag-scherm, want dat is het enige van de vier dat voor hem telt. Zie nieuwsBeheerder.
  // Geen `handleiding`: er is geen pagina die deze vier onderwerpen samen dekt.
  '2.24': {
    kijkers: {
      kop: 'Wat er vandaag bij je club speelt',
      intro: 'Je ziet nu in één oogopslag wat er vandaag bij de hele club gespeeld wordt, ook bij ploegen die je zelf niet volgt.',
      kopPunten: 'Zo werkt het',
      punten: [
        'Op “Mijn ploegen” staat het kadertje “Vandaag in mijn club”. Wat er bezig is, zie je meteen, met de stand erbij.',
        'Tik de regel eronder aan voor alle wedstrijden van vandaag: wat bezig is, al gespeeld is en nog komt. Met de pijltjes bovenaan blader je naar een andere dag.',
        'Bij een ploeg die je niet volgt lees je de stand en de tegenstander, maar open je de wedstrijd niet. Bij je eigen ploeg tik je er gewoon op.',
      ],
    },
    titel: 'Nieuw in MatchDelegate',
    kop: 'Veel nieuw sinds de vorige keer',
    intro: 'Sinds de vorige melding is er heel wat bijgekomen. Dit zijn vier dingen die je het vaakst zal merken.',
    kopPunten: 'Wat je nu kan',
    punten: [
      'Alles van vandaag in je club. Het kadertje “Vandaag in mijn club” op “Mijn ploegen” toont wat er bezig is. Tik de regel eronder aan en je ziet alle wedstrijden van vandaag bij je hele club: wat bezig is, al gespeeld is en nog komt. Met de pijltjes bovenaan blader je naar een andere dag.',
      'Kaarten voor de trainer en geel-rood. Op het kaartenscherm staan nu ook “Trainer” en “Afgev.”, voor een kaart aan de trainer of de afgevaardigde. Een tweede gele kaart wordt vanzelf rood en staat als één geel-rood kaartje in het verslag. Bij de tegenstander heeft de app daarvoor het rugnummer nodig.',
      'Speelminuten volgens het plan. Sluit je een wedstrijd af met enkel de uitslag, dan stond iedereen op 0 minuten. Staat er een opstelling en blokduur klaar, dan staat bij “Uitslag ingeven” nu het vinkje “Speelminuten volgens het plan bewaren” standaard aan. Die minuten zijn gepland en niet gemeten, en dat staat overal bij vermeld.',
      'Fouten achteraf rechtzetten. Een verkeerde speler in de selectie? Gebruik “Speler vervangen”: tijdens de wedstrijd (onder de spelerslijst) of na de wedstrijd (in het menu onder “Selectie aanpassen”, waar je ook een speler kan toevoegen of weghalen). Posities, speeltijd, doelpunten en kaarten schuiven mee naar de andere speler. Een strafschop verkeerd ingegeven? Tik in het verslag bij “Strafschoppen” op het potloodje om er een aan te passen, te wissen of toe te voegen.',
    ],
  },
  // Goedgekeurd door Tim, 27-09-2026. Dit venster komt bij ÍEDEREEN, dus de tekst spreekt allebei de
  // kanten aan: de ouder die het moet vragen, en de beheerder die het moet geven. Het eerste punt is
  // de handeling die de lezer zelf moet stellen — zonder die vraag gebeurt er niets, en dan zou de
  // melding enkel iets beloven dat niet vanzelf komt.
  // De knop "Meer uitleg" onderaan opent het hoofdstuk hieronder, op TITEL: hernoem je die pagina,
  // hernoem ze dan hier mee, anders valt de knop stil weg.
  '1.72': {
    titel: 'Nieuw in MatchDelegate',
    kop: 'Volg de cijfers van je eigen kind',
    handleiding: 'Als kijker',
    // Ook naar de kijkers, anders mist deze melding net haar publiek — zie magNieuwsZien.
    ookKijkers: true,
    intro: 'Een ouder kan vanaf nu de persoonlijke statistieken van zijn kind bekijken. Daarvoor moet je aan die speler gekoppeld worden — dat gebeurt niet vanzelf.',
    kopPunten: 'Hoe het werkt',
    punten: [
      'Vraag het aan je ploegbeheerder. Alleen hij kan de koppeling leggen; je kan dat zelf niet aanzetten. Heb je twee kinderen in dezelfde ploeg, dan mag dat ook.',
      'Daarna staat je kind op je startscherm. Eén tik op zijn naam en je ziet zijn doelpunten, assists, speelminuten, het gemiddelde per wedstrijd, winst-gelijk-verlies, kaarten en alle wedstrijden waarin hij speelde.',
      'Ben je ploegbeheerder? Bij Beheer → Leden staat naast elk lid de knop "Koppel aan speler" — ook naast jezelf, want een trainer is vaak zelf ouder. Wat een kijker daarna ziet, gaat enkel over zijn eigen kind: redenen van afwezigheid en notities blijven voor jou.',
    ],
  },
  // Goedgekeurd door Tim, 06-09-2026. Twee punten: de opstelling per kwart achteraf aanpassen staat
  // VOORAAN (zijn keuze), en het herschikte wedstrijdscherm plus de bevestigingen samen als tweede.
  // Er stond sinds 1.26 niets meer, dus dit is ook het eerste dat de gebruikers horen over het nieuwe
  // knoppenraster — en dát gaan ze zeker merken.
  // "Events" en niet "Verloop": in het VERSLAG heet dat blok Events (zie renderDetail); Verloop is de
  // naam van het tabblad op het wedstrijdscherm. Tim wees me daar terecht op.
  '1.46': {
    titel: 'Twee dingen zijn nieuw',
    kop: 'Pas de opstelling per kwart achteraf aan',
    intro: 'Achteraf moet je een fout kunnen rechtzetten. En tijdens een wedstrijd moet je snel kunnen mikken. Daar gaat deze versie over.',
    kopPunten: 'Wat je nu kan',
    punten: [
      'De opstelling van elk kwart achteraf aanpassen. Kijk in het verslag bij "Events": naast de startopstelling van elk kwart staat een potloodje. Tik het aan, je ziet het veld zoals dat kwart begon, en je zet het goed — net als in de pauze: een speler en dan een lege plek, twee spelers om te ruilen, of iemand van de bank om te wisselen. De speelminuten volgen mee.',
      'Het wedstrijdscherm is opgeruimd, en elke registratie wordt bevestigd. Alle knoppen staan vast in beeld, in drie rijen: hoekschop en vrije trap zaten verstopt onder "Meer" en staan nu vooraan, rode kaart en penalty hoef je niet meer open te klikken. "Wissel" brengt je naar het tabblad Opstelling, waar je met twee tikken wisselt: een bankspeler, dan een speler op het veld. En na elke registratie zie je een groene melding — "Doelpunt vastgelegd · Jan" — zodat je zonder te kijken weet dat je tik geland is.',
    ],
  },
  // DE TEKST VAN 1.15 STAAT HIER BEWUST NOG EENS IN (Tim, 31-08-2026). notesSleutel() valt terug op
  // de LAATSTE tekst van dezelfde major, dus zodra '1.26' bestaat krijgt niemand '1.15' nog te zien
  // — ook een nieuwe gebruiker niet. De trainersvoorbereiding is te belangrijk om zo stil te
  // verdwijnen, dus ze staat hier samen met het ophalen, als twee punten onder één kop.
  '1.26': {
    titel: 'Twee nieuwe features',
    kop: 'Laat de app invullen wat elders al ingetikt staat',
    handleiding: 'Voorbereiding van de trainer',
    intro: 'Op twee plaatsen bestaan je gegevens al: de wedstrijdvoorbereiding van je trainer in ProSoccerData, en de wedstrijdpagina van voetbalvlaanderen.be. Allebei kan je ze nu binnenhalen in plaats van alles over te tikken. Je krijgt telkens eerst te zien wat de app ervan begrepen heeft, en pas als jij akkoord gaat wordt er iets bewaard.',
    kopPunten: 'Wat je nu kan',
    punten: [
      'De voorbereiding van je trainer inlezen. Bij een wedstrijd staat de knop "Voorbereiding van de trainer (PDF)": je laadt het blad uit ProSoccerData op en de app zet je selectie, je opstelling en het wisselplan klaar. Namen hoeven niet exact gelijk te zijn, en staat er iemand van een andere ploeg van je club op, dan zoekt de app hem daar op en zet hem als gastspeler bij.',
      'Wedstrijdinfo ophalen. Een wedstrijd die je niet live gevolgd hebt, vul je aan met wat er op de wedstrijdpagina van voetbalvlaanderen.be staat: selectie, uitslag, kaarten, scheidsrechter, terrein, trainer en afgevaardigde. Je plakt de link, ziet eerst wat de app begrepen heeft, en beslist per stuk wat je overneemt. Wat je zelf al ingaf blijft staan, en spelers worden alleen toegevoegd, nooit weggehaald.',
      'Dat ophalen werkt enkel voor de bovenbouw, en pas zodra de bond het officiële wedstrijdblad verwerkt heeft. Lukt het niet, dan verandert er niets en vul je gewoon in met de hand.',
    ],
    hulp: 'Lukt het niet meteen? Stuur een berichtje naar Tim op 0497 10 44 57!',
  },
  '1.15': {
    titel: 'De voorbereiding van je trainer inlezen',
    kop: 'Een PDF uit ProSoccerData wordt je selectie, opstelling en wedstrijdplan',
    // De knop "Meer uitleg" onderaan de melding opent deze pagina van de handleiding. Op titel, dus
    // hernoem je die pagina, hernoem ze dan hier mee (anders valt de knop stil weg).
    handleiding: 'Voorbereiding van de trainer',
    intro: 'Werkt je trainer in ProSoccerData, dan hoef je zijn wedstrijdvoorbereiding niet langer over te tikken. Bij een geplande wedstrijd waar nog geen selectie is, staat de knop "Voorbereiding van de trainer (PDF)". Je laadt het blad op, je krijgt eerst te zien wat de app ervan begrepen heeft, en pas als jij akkoord gaat staat alles klaar: wie meegaat, wie start, waar iedereen staat en de wissels per moment. Daarna pas je alles gewoon nog aan zoals je gewend bent.',
    kopPunten: 'Goed om te weten',
    punten: [
      'Dit is voorlopig een demo-functie en vatbaar voor fouten — kijk het voorstel na vóór je het overneemt. Er wordt gewerkt aan de robuustheid',
      'Hoe je aan die PDF komt, staat stap voor stap op het scherm zelf en in de handleiding — die PDF maak je wel op een computer: in ProSoccerData op gsm of tablet is er geen printvenster',
      'Het bestand wordt op je eigen toestel gelezen: er gaat niets naar een server',
      'Namen hoeven niet exact gelijk te zijn — wat de app niet zeker weet, wijs je zelf aan',
      'Staat er iemand van een andere ploeg van je club op het blad, dan zoekt de app hem daar op en zet hem als gastspeler bij. Zijn speelminuten tellen dan ook mee in zijn eigen cijfers',
    ],
    // Vet onderaan de melding (Tims vraag, 28-08-2026): een demo-functie die bij iemand niet meteen
    // lukt, moet niet stil sneuvelen — dan is een berichtje sneller dan opgeven.
    hulp: 'Lukt het niet meteen? Stuur een berichtje naar Tim op 0497 10 44 57!',
  },
  '1.12': {
    titel: 'Wissels plannen werkt nu anders',
    kop: 'Je tekent de opstelling, de app bepaalt de wissels',
    intro: 'Wil je een wissel klaarzetten voor tijdens een kwart, dan geef je niet langer in wie eraf gaat en wie erin komt. Je tikt op het veld hoe de ploeg er tijdens dat kwart moet komen te staan — een speler naar een vrije plek, twee spelers die ruilen, iemand van de bank erin — en de app rekent zelf uit welke wissels en positiewissels daarvoor nodig zijn. Ze zet ze klaar en geeft een seintje op het moment zelf. Elk blok heeft daarvoor twee velden, met het tijdstip erop: Start, 7,5′, 15′, 22,5′ …',
    kopPunten: 'Ook goed om te weten',
    punten: [
      'De fouten bij het doorvoeren van wissels tijdens de pauze zijn eruit. Zette je er meerdere tegelijk klaar, dan kon de ploeg anders komen te staan dan het scherm beloofde',
      'Het wedstrijdplan toont ook wie er meeschuift door de wissel van iemand anders — op papier en op het scherm hetzelfde',
      'Onder de planning staat "Speeltijd volgens dit plan": per speler hoeveel hij volgens jouw plan zou spelen, ook in de PDF',
      'Eindigt een wedstrijd gelijk, dan vraagt de app of er strafschoppen volgden. Je duidt per schot aan wie neemt en of hij scoort; wie de reeks wint heeft gewonnen, en dat telt mee in de statistieken, de tornooistand, het verslag en de PDF',
    ],
  },
  '1': {
    titel: 'Versie 1.0 is er',
    kop: 'Strafschoppenreeks',
    intro: 'Eindigt een wedstrijd gelijk, dan vraagt de app of er strafschoppen volgden. Je duidt per schot aan wie neemt en of hij scoort — de bolletjes lopen op zoals op tv. Wie de reeks wint, heeft gewonnen: dat telt mee in je statistieken en in de tornooistand. De reeks komt ook in het verslag, de PDF en het deelbericht.',
    punten: [
      'Een filter in de wedstrijdenlijst: op soort, status, thuis of uit, en ploeglabel',
      'De soort wedstrijd (competitie, beker, vriendschappelijk) staat nu op elk wedstrijdkaartje',
      'De statistieken openen op je competitiewedstrijden in plaats van op alles',
      'Een blok dat je te vroeg afsloot, kan je hervatten alsof je nooit gestopt was',
      '"Ongedaan maken" vraagt eerst wát er weggaat, en laat je opstelling met rust',
    ],
  },
};
// De sleutel van een versie in RELEASE_NOTES: eerst MAJOR.MINOR ('1.12'), en anders de major alleen
// ('1') — zo blijft de tekst van 1.0 gelden voor wie die nog niet zag.
function majorVan(v) { return String(v || '').split('.')[0]; }
function notesSleutel(v) {
  const d = String(v || '').split('.');
  const mm = d[0] + '.' + (d[1] || '0');
  if (RELEASE_NOTES[mm]) return mm;
  // Geen eigen tekst voor deze versie: neem de LAATSTE tekst van dezelfde major, niet meteen de
  // major zelf. Anders krijgt wie de app al had maar nog nooit een melding zag, bij versie 1.13 de
  // tekst van 1.0 te lezen terwijl die van 1.12 actueler is. Beide zijn goedgekeurd, dus de nieuwste
  // is de juiste keuze.
  const zelfdeMajor = Object.keys(RELEASE_NOTES)
    .filter(k => k.indexOf(d[0] + '.') === 0)
    .sort((a, b) => parseInt(a.split('.')[1], 10) - parseInt(b.split('.')[1], 10));
  if (zelfdeMajor.length) return zelfdeMajor[zelfdeMajor.length - 1];
  return d[0];
}
// De opslag van vóór v1.16.0: één waarde met de laatst getoonde tekst. Wordt niet meer gelezen of
// geschreven — de teller hieronder heeft haar vervangen — maar blijft benoemd omdat ze op elk toestel
// nog in de opslag staat. Niet hergebruiken voor iets anders.
const MAJOR_GEZIEN_KEY = 'voetbal_major_gezien';
// ENKEL VOOR WIE ERGENS BEHEERT (Tims vraag, 27-08-2026). De melding gaat over wat je met de app
// kán doen — een wedstrijd plannen, wissels klaarzetten, afsluiten. Een ouder die enkel meekijkt,
// leest daar een lijst dingen die hij niet kan, en dat is precies de melding die je wegklikt zonder
// te lezen. Beheert hij érgens een ploeg of een club, dan hoort hij ze wel te zien: het gaat om zijn
// gereedschap, ook al kijkt hij bij deze ploeg enkel mee.
// viewerMode telt hier bewust niet mee: dat is een beheerder die tijdelijk als kijker kijkt, en die
// zou zijn enige kans op de melding verliezen.
// MAAR SOMS GAAT DE MELDING JUIST OVER EEN KIJKER (v1.72.1). De tekst van 1.72 vertelt een ouder dat
// hij de cijfers van zijn kind kan volgen en dat hij daarvoor bij zijn ploegbeheerder moet zijn —
// precies de mensen die door de regel hierboven zouden wegvallen. Een tekst kan daarom `ookKijkers`
// dragen; dan geldt de beperking niet. Zonder die vlag blijft alles zoals Tim het op 27-08 vroeg.
function magNieuwsZien() {
  if (isGuest) return false;
  const nt = RELEASE_NOTES[notesSleutel(APP_VERSION)];
  if (nt && nt.ookKijkers) return true;
  if (nt && nt.kijkers) return true;   // een tekst met een eigen kijkersversie: iedereen krijgt er een
  return nieuwsBeheerder();
}
// Wie telt hier als beheerder? Eén plek voor de regel, want ze beslist twee dingen: wie de melding
// krijgt (magNieuwsZien) en welke versie van de tekst hij leest (`kijkers` of de gewone).
function nieuwsBeheerder() {
  if (!cloudReady) return true;                                  // lokaal, zonder rollen: één gebruiker
  if (isOwner || Object.keys(myClubs || {}).length) return true;  // eigenaar of clubbeheerder
  return Object.values(userTeams || {}).some(r => r === 'admin'); // beheerder van eender welke ploeg
}
// ----- Hoe vaak een melding terugkomt (v1.16.0, Tims vraag 28-08-2026) -----
// Tot dan verscheen ze ÉÉN keer en daarna nooit meer: wie ze wegklikte terwijl hij met iets anders
// bezig was, heeft de functie nooit gezien. Nu komt ze bij elke start terug, met twee remmen erop:
// een vinkje "niet meer tonen" waarmee je er zelf van af bent, en een teller die er na drie keer
// vanzelf mee stopt — ook voor wie nooit iets aanvinkt. Anders zou een melding die iemand niet
// interesseert hem tot in de eeuwigheid blijven onderbreken.
const NIEUWS_MAX = 3;
// De nieuwe opslag, per tekst: { '1.15': { n: 2, klaar: true } }. `n` telt hoe vaak ze getoond is,
// `klaar` betekent "deze niet meer". BEWUST EEN NIEUWE SLEUTEL naast de oude: op de toestellen staat
// nog `voetbal_major_gezien`, en die laten we met rust. Gevolg is precies wat gevraagd werd — wie de
// melding van 1.15 al zag, krijgt ze na deze versie opnieuw, want voor de nieuwe teller is het de
// eerste keer. Vanaf hier telt enkel deze sleutel nog.
const NIEUWS_STATUS_KEY = 'voetbal_nieuws_status';
function nieuwsStatusAlles() {
  try { return JSON.parse(localStorage.getItem(NIEUWS_STATUS_KEY) || '{}') || {}; } catch (e) { return {}; }
}
function nieuwsStatus(sleutel) { return nieuwsStatusAlles()[sleutel] || {}; }
function nieuwsStatusZet(sleutel, patch) {
  try {
    const alles = nieuwsStatusAlles();
    alles[sleutel] = Object.assign({}, alles[sleutel], patch);
    localStorage.setItem(NIEUWS_STATUS_KEY, JSON.stringify(alles));
  } catch (e) { /* geen opslag: dan telt ze gewoon opnieuw, en dat is niet erg */ }
}
// Het vinkje schrijft METEEN weg, niet pas bij het sluiten. Deze modal gaat ook dicht door naast het
// venster te tikken (zie openModal), en dan zou een aangevinkt vakje stil verloren gaan.
function nieuwsNietMeerTonen(aan) {
  nieuwsStatusZet(notesSleutel(APP_VERSION), { klaar: !!aan });
  const el = document.getElementById('nieuws-vink-tekst');
  if (el) el.textContent = aan ? 'Deze melding komt niet meer terug.' : 'Niet meer tonen';
}
// "Meer uitleg" opent de handleiding op de pagina die bij deze melding hoort. Op TITEL en niet op
// nummer: er komen pagina's bij, en dan zou een nummer stil naar het verkeerde hoofdstuk wijzen.
// De handleiding woont in stats-settings.js, dat ná dit bestand geladen wordt — vandaar dat alles
// hier pas bij de aanroep opgezocht wordt (zie de waarschuwing over dispatchtabellen in CLAUDE.md).
function handleidingIndexVoor(titel) {
  if (!titel || typeof HANDLEIDING_PAGINAS === 'undefined') return -1;
  return HANDLEIDING_PAGINAS.findIndex(p => p.titel === titel);
}
async function nieuwsMeerUitleg(titel) {
  closeModal();
  const i = handleidingIndexVoor(titel);
  await go('handleiding');
  if (i > 0 && typeof hdlGo === 'function') hdlGo(i);
}
// ===================== NIEUWJAARSVUURWERK (Tim, 02-01-2027) =====================
// Eén keer per toestel, de eerste keer dat iemand de app opent, tot en met 31 januari 2027. Start zodra het opstartscherm weg is
// (hideSplash in detail-pdf.js), sluit met een tik of vanzelf na negen seconden. Niet terwijl er een wedstrijd loopt: dan wil je
// meteen kunnen ingeven, en komt het de volgende keer. Onthouden gebeurt pas na twee seconden, want de app kan zich bij een nieuwe
// versie meteen herladen. Enkel lokaal; er gaat niets naar de cloud.
const VUURWERK_KEY = 'voetbal_vuurwerk_2027';
async function vuurwerkAlsNodig() {
  try {
    const d = isoVandaag();
    if (d < '2027-01-01' || d > '2027-01-31' || localStorage.getItem(VUURWERK_KEY)) return;
    // Enkel een wedstrijd die NU bezig is: een oude die nooit afgesloten werd (van welke ploeg ook) hield het anders voorgoed tegen.
    if (db && (await dbAll()).some(m => m.status === 'live' && m.date === d && !looksForgotten(m) && !looksUnfinished(m))) return;
    toonVuurwerk();
  } catch (e) { /* een feestje mag het opstarten nooit storen */ }
}
function toonVuurwerk() {
  if (document.getElementById('vuurwerk')) return;
  const doos = document.createElement('div');
  doos.id = 'vuurwerk';
  doos.innerHTML = '<canvas aria-hidden="true"></canvas><div class="vw-tekst" role="status"><span>Happy</span><b>2027</b><small>Een sportief en gezond jaar gewenst!</small><em>MatchDelegate</em></div>';
  document.body.appendChild(doos);
  const cv = doos.querySelector('canvas'), g = cv.getContext('2d');
  const rustig = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, raf = 0, weg = false, vorige = performance.now(), volgende = 0;
  const maat = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  maat(); window.addEventListener('resize', maat);
  const onthoud = setTimeout(() => { try { localStorage.setItem(VUURWERK_KEY, '1'); } catch (e) {} }, 2000);
  const stop = () => {
    if (weg) return;
    weg = true; clearTimeout(einde); clearTimeout(onthoud);
    try { localStorage.setItem(VUURWERK_KEY, '1'); } catch (e) {}
    doos.classList.add('uit');
    setTimeout(() => { cancelAnimationFrame(raf); window.removeEventListener('resize', maat); doos.remove(); }, 600);
  };
  const einde = setTimeout(stop, rustig ? 5000 : 9000);
  doos.addEventListener('click', stop);
  if (rustig) return;   // wie bewegende beelden uitzet, krijgt enkel de wens
  const kleuren = [45, 140, 200, 330, 15, 280], pijlen = [], vonken = [];
  const knal = (x, y) => {
    const kleur = kleuren[Math.floor(Math.random() * kleuren.length)], n = 90, kracht = Math.min(w, h) * (0.55 + Math.random() * 0.35);
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 2 * i / n + Math.random() * 0.1, v = kracht * (i % 3 ? 1 : 0.55) * (0.85 + Math.random() * 0.3);
      vonken.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, duur: 1.2 + Math.random() * 0.7, kleur: i % 3 ? kleur : 45 });
    }
  };
  const beeld = nu => {
    const dt = Math.min((nu - vorige) / 1000, 0.05); vorige = nu;
    // Het vorige beeld uitvegen in plaats van wissen: zo krijgt elke vonk een staart.
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (nu >= volgende && !weg) {
      const doelY = h * (0.12 + Math.random() * 0.3);
      pijlen.push({ x: w * (0.15 + Math.random() * 0.7), y: h, doelY, v: (h - doelY) / 0.75 });
      volgende = nu + 260 + Math.random() * 380;
    }
    for (let i = pijlen.length - 1; i >= 0; i--) {
      const p = pijlen[i], oud = p.y; p.y -= p.v * dt;
      g.strokeStyle = 'hsl(45,100%,80%)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(p.x, oud); g.lineTo(p.x, p.y); g.stroke();
      if (p.y <= p.doelY) { pijlen.splice(i, 1); knal(p.x, p.y); }
    }
    const rem = Math.pow(0.18, dt);
    for (let i = vonken.length - 1; i >= 0; i--) {
      const s = vonken[i]; s.t += dt;
      if (s.t >= s.duur) { vonken.splice(i, 1); continue; }
      s.px = s.x; s.py = s.y; s.vx *= rem; s.vy = s.vy * rem + h * 0.12 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const rest = 1 - s.t / s.duur;
      g.strokeStyle = `hsla(${s.kleur},100%,${60 + rest * 20}%,${rest})`; g.lineWidth = 1 + rest * 1.8;
      g.beginPath(); g.moveTo(s.px, s.py); g.lineTo(s.x, s.y); g.stroke();
    }
    raf = requestAnimationFrame(beeld);
  };
  raf = requestAnimationFrame(beeld);
}
async function toonNieuwAlsNodig() {
  try {
    const huidig = notesSleutel(APP_VERSION);
    // BEWUST ZONDER IETS WEG TE SCHRIJVEN. Wordt een kijker later ploegbeheerder, dan hoort hij de
    // melding alsnog te krijgen; had hij ze hier "gezien", dan kwam ze nooit meer.
    if (!magNieuwsZien()) return;
    const st = nieuwsStatus(huidig);
    if (st.klaar || (st.n || 0) >= NIEUWS_MAX) return;
    const basis = RELEASE_NOTES[huidig];
    if (!basis) { nieuwsStatusZet(huidig, { klaar: true }); return; }
    // Een kijker leest de kijkersversie, als die er is: de gewone tekst met enkel zijn velden erover.
    const notes = (basis.kijkers && !nieuwsBeheerder()) ? Object.assign({}, basis, basis.kijkers, { handleiding: '' }) : basis;
    // Bestaande gebruiker? Dan is er al iets ingesteld of gespeeld. Wie de app voor het EERST
    // installeert krijgt niets: "nieuw sinds vorige keer" slaat dan nergens op.
    let bestaand = setupDone() || getTeamsV2().length > 0;
    if (!bestaand) { try { bestaand = (await dbAll()).length > 0; } catch (e) {} }
    if (!bestaand) { nieuwsStatusZet(huidig, { klaar: true }); return; }
    // De teller gaat omhoog bij het TONEN, niet bij het sluiten: wie wegklikt zonder te lezen, heeft
    // ze wel degelijk gezien, en anders zou de melding bij wegklikken eeuwig blijven terugkomen.
    const keer = (st.n || 0) + 1;
    nieuwsStatusZet(huidig, { n: keer });
    const hdlIndex = handleidingIndexVoor(notes.handleiding);
    openModal(`<h3>${icI(IC.medal)} ${esc(notes.titel)}</h3>
      <div class="card" style="margin:8px 0 12px;padding:12px 14px;border-left:4px solid var(--org)">
        <div style="font-weight:800;font-size:15px;margin-bottom:4px">${esc(notes.kop)}</div>
        <p style="font-size:14px;color:var(--txt2);margin:0">${esc(notes.intro)}</p>
      </div>
      ${(notes.punten || []).length ? `<div class="sec" style="margin-top:0">${esc(notes.kopPunten || 'Ook nieuw')}</div>
        <ul style="margin:0 0 14px;padding-left:20px;font-size:14px;color:var(--txt2);line-height:1.7">
          ${notes.punten.map(p => `<li>${esc(p)}</li>`).join('')}
        </ul>` : ''}
      ${notes.hulp ? `<p style="font-size:14px;font-weight:800;margin:0 0 14px">${esc(notes.hulp)}</p>` : ''}
      ${hdlIndex > 0 ? `<button class="btn btn-pale" style="margin-bottom:8px" onclick="nieuwsMeerUitleg('${jsq(notes.handleiding)}')">${icI(IC.clipboard)} Meer uitleg in de handleiding</button>` : ''}
      <label style="display:flex;align-items:center;gap:9px;justify-content:center;margin:0 0 12px;font-size:13px;color:var(--txt2);cursor:pointer">
        <input type="checkbox" onchange="nieuwsNietMeerTonen(this.checked)" style="width:17px;height:17px;accent-color:var(--grn);cursor:pointer">
        <span id="nieuws-vink-tekst">Niet meer tonen</span>
      </label>
      <button class="btn btn-green" onclick="closeModal()">${icI(IC.check)} Aan de slag</button>
      ${keer >= NIEUWS_MAX ? '<p style="font-size:11px;color:var(--txt2);text-align:center;margin:10px 0 0">Dit was de laatste keer dat we deze melding tonen.</p>' : ''}`);
  } catch (e) { /* een melding hoort nooit de app te breken */ }
}
// ----- Thema (kleuren passen zich aan het logo aan) -----
// BASISGROEN (Tim, 29-11-2026): het donkerdere #278247, in licht én donker, i.p.v. het oude #2f9e57. Een thema dat
// nog het OUDE standaardgroen draagt (applyTheme hieronder, ook bewaarde thema's op toestellen) schuift mee; een
// ploeg met een eigen hoofdkleur houdt die.
const GENERIC_THEME = { primary: '#278247', accent: '#2f74bd', dark: '#0f172a' };
const OUD_STANDAARD_GROEN = '#2f9e57';
function clamp255(n) { return Math.max(0, Math.min(255, Math.round(n))); }
function parseHex(h) { h = h.replace('#', ''); return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16) }; }
function toHex(r, g, b) { return '#' + [r,g,b].map(v => clamp255(v).toString(16).padStart(2,'0')).join(''); }
function mixHex(a, b, t) { const A = parseHex(a), B = parseHex(b); return toHex(A.r+(B.r-A.r)*t, A.g+(B.g-A.g)*t, A.b+(B.b-A.b)*t); }
function shade(hex, amt) { return amt < 0 ? mixHex(hex, '#000000', -amt) : mixHex(hex, '#ffffff', amt); }
function applyTheme(t) {
  t = t || GENERIC_THEME;
  if (t.primary && String(t.primary).toLowerCase() === OUD_STANDAARD_GROEN) t = Object.assign({}, t, { primary: GENERIC_THEME.primary });
  const s = document.documentElement.style, set = (k,v) => s.setProperty(k,v);
  set('--grn', t.primary); set('--grn2', shade(t.primary,-0.18)); set('--grnp', mixHex(t.primary,'#ffffff',0.88)); set('--grnb', mixHex(t.primary,'#ffffff',0.7));
  set('--org', t.accent); set('--org2', shade(t.accent,-0.15)); set('--orgp', mixHex(t.accent,'#ffffff',0.86)); set('--orgb', mixHex(t.accent,'#ffffff',0.66));
  set('--blk', t.dark); set('--blk2', mixHex(t.dark,'#ffffff',0.1)); set('--blk3', mixHex(t.dark,'#ffffff',0.2));
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = t.dark;
  if (typeof applyIcoonKleur === 'function') applyIcoonKleur();   // een eigen keuze blijft naast het ploegthema staan
}
function applyStoredTheme() { let t = null; try { t = JSON.parse(localStorage.getItem('voetbal_theme') || 'null'); } catch (e) {} applyTheme(t || GENERIC_THEME); }
// Donkere modus (per toestel). Drie standen in voetbal_dark:
//   '1'    = altijd donker
//   'auto' = volg de systeeminstelling van het toestel
//   '0' of niets = altijd licht — dit blijft bewust de STANDAARD. Wie de app enkel opent om mee te
//   kijken (ouders) mag niet plots een ander uiterlijk krijgen omdat zijn gsm op donker staat; wie
//   het wil, zet 'auto' zelf aan in Instellingen.
function darkPref() { const v = localStorage.getItem('voetbal_dark'); return (v === '1' || v === 'auto') ? v : '0'; }
function systemDark() { try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return false; } }
function darkOn() { const p = darkPref(); return p === '1' || (p === 'auto' && systemDark()); }
function applyDark() { document.body.classList.toggle('dark', darkOn()); if (typeof applyIcoonKleur === 'function') applyIcoonKleur(); }
function setDarkPref(v) { localStorage.setItem('voetbal_dark', v); applyDark(); render(); }
// KLEUR VAN DE PICTOGRAMMEN OP DE TEGELS (Tim, 29-11-2026), per toestel, zoals de donkere modus. Standaard
// ('' / niets bewaard) is ze ZWART in de lichte en WIT in de donkere modus (--ico-def in index.html). Groen en turkoois
// als standaard zijn op 29-11-2026 geprobeerd en teruggedraaid. Wie een andere kleur kiest bewaart een hex in
// voetbal_icoonkleur, die als --ico op de pagina komt. De pictogrammen op de tegels en in kopjes, uitklappers en
// kaarten lezen --ico (zie .tile .tile-fi in index.html).
// PER MODUS (Tim, 29-11-2026): leisteen enkel in de lichte modus (op een donker tegeltje zie je het niet) en een
// reeks pastelkleuren naast de felle. De derde waarde zegt waar de kleur bruikbaar is: 'beide', 'licht' of 'donker'.
const ICOON_KLEUREN = [
  ['', 'Standaard', 'beide'],
  ['#2563eb', 'Blauw', 'beide'], ['#278247', 'Groen', 'beide'], ['#0d9488', 'Turkoois', 'beide'], ['#7c3aed', 'Paars', 'beide'], ['#db2777', 'Roze', 'beide'],
  ['#dc2626', 'Rood', 'beide'], ['#ea580c', 'Oranje', 'beide'], ['#d97706', 'Amber', 'beide'],
  ['#93c5fd', 'Pastelblauw', 'beide'], ['#86efac', 'Pastelgroen', 'beide'], ['#c4b5fd', 'Pastellila', 'beide'],
  ['#f9a8d4', 'Pastelroze', 'beide'], ['#fca5a5', 'Pastelrood', 'beide'], ['#fdba74', 'Pastelperzik', 'beide'], ['#fde047', 'Pastelgeel', 'beide'],
  ['#475569', 'Leisteen', 'licht'],
  // Zwart (licht) en wit (donker) zijn de STANDAARD (zie --ico-def in index.html), dus geen apart bolletje meer.
];
// De kleuren die in de HUIDIGE modus kiesbaar zijn.
function icoonKleurenNu() { const d = darkOn(); return ICOON_KLEUREN.filter(k => k[2] === 'beide' || k[2] === (d ? 'donker' : 'licht')); }
// Een bewaarde kleur die in de huidige modus niet kiesbaar is (wit gekozen, daarna naar licht gewisseld), geldt
// niet: anders staat er wit op wit. Ze blijft bewaard en komt terug zodra je weer in de passende modus zit.
function icoonKleur() {
  try {
    const v = (localStorage.getItem('voetbal_icoonkleur') || '').toLowerCase();
    return (/^#[0-9a-f]{6}$/.test(v) && icoonKleurenNu().some(k => k[0] === v)) ? v : '';
  } catch (e) { return ''; }
}
function applyIcoonKleur() {
  const s = document.documentElement.style, c = icoonKleur();
  if (c) s.setProperty('--ico', c); else s.removeProperty('--ico');
}
function setIcoonKleur(c) {
  try { if (c) localStorage.setItem('voetbal_icoonkleur', c); else localStorage.removeItem('voetbal_icoonkleur'); } catch (e) {}
  applyIcoonKleur(); render();
}
// Staat de voorkeur op 'auto', dan moet de app meteen mee omschakelen wanneer het toestel 's avonds
// vanzelf naar donker gaat. Zonder deze listener zie je dat pas na een herstart van de app.
(function watchSystemDark() {
  if (!window.matchMedia) return;
  try {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => { if (darkPref() !== 'auto') return; applyDark(); if (typeof render === 'function') render(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange); // oudere WebKit (iOS < 14)
  } catch (e) {}
})();
// ----- Ploegen v2: {id, name, players:[{id,name,number,pos}]} -----
function getTeamsV2() { try { return JSON.parse(localStorage.getItem('voetbal_teams_v2') || '[]'); } catch (e) { return []; } }
// ---- Per speler stempelen en grafstenen zetten (v1.7.0) ----
// Het rooster ging als één blok naar de cloud én werd als één blok teruggelezen: bewerkten twee
// beheerders tegelijk, dan won de laatste en verdween het werk van de ander zonder één melding.
// (Dat is in juli al eens een echte kern kwijtgeraakt.) De VORM van de opgeslagen gegevens blijft
// hier bewust ongewijzigd — dat is de zwaarste soort wijziging in deze app. In de plaats krijgt
// elke speler die je wijzigt een `updatedAt`, en wie je verwijdert een grafsteen in
// `deletedPlayers`. applyCloudTeams voegt daarmee per speler samen, precies zoals de events van een
// wedstrijd dat al doen. Een rooster zonder die velden werkt exact zoals voordien: geen stempel =
// oudst, dus de kant die er wél een heeft wint, en dat is de kant die net bewerkt is.
function _stempelSpelers(nieuw, oud) {
  const nu = Date.now();
  const oudById = {};
  (oud || []).forEach(t => (t.players || []).forEach(p => { if (p && p.id) oudById[p.id] = p; }));
  (nieuw || []).forEach(t => {
    (t.players || []).forEach(p => {
      if (!p || !p.id) return;
      const v = oudById[p.id];
      // Enkel stempelen wat écht veranderde: anders is élke bewaring "de nieuwste" en voegt de
      // samenvoeging niets meer toe. De stempel zelf blijft buiten de vergelijking.
      const zonder = o => { const c = Object.assign({}, o); delete c.updatedAt; return JSON.stringify(c); };
      if (!v || zonder(v) !== zonder(p)) p.updatedAt = nu;
      else if (v.updatedAt) p.updatedAt = v.updatedAt;
    });
    // Wie uit de lijst verdween, krijgt een grafsteen — anders zet de samenvoeging hem terug vanaf
    // een toestel dat hem nog kent. Zelfde gedachte als deletedEventIds bij een wedstrijd.
    const nuIds = new Set((t.players || []).map(p => p && p.id).filter(Boolean));
    const oudeVanDezePloeg = (oud || []).find(x => x.id === t.id);
    const weg = ((oudeVanDezePloeg || {}).players || []).filter(p => p && p.id && !nuIds.has(p.id));
    if (weg.length) {
      t.deletedPlayers = Object.assign({}, t.deletedPlayers || {});
      weg.forEach(p => { t.deletedPlayers[p.id] = nu; });
    }
  });
  return nieuw;
}
// ----- Oud-spelers (v3.0.54) -----
// Een speler die de club verliet, gaat uit de kern maar blijft als record bewaard in `oudSpelers` van de ploeg:
// { <spelerId>: { p: {id, globalId, naam…}, at: ms, reden } }. Een OPTIONEEL veld, dus geen migratie: een ploeg
// zonder werkt zoals voordien. Met zijn id en globalId kan hij later teruggezet worden, en dan kloppen zijn
// wedstrijden, carrière en koppelingen weer.
function oudSamenvoegen(a, b) {
  const uit = {};
  [a, b].forEach(o => Object.keys(o || {}).forEach(id => {
    const e = o[id];
    if (!e || !e.p) return;
    if (!uit[id] || (e.at || 0) > (uit[id].at || 0)) uit[id] = e;
  }));
  return uit;
}
// De oud-spelers van één ploeg als lijst; wie intussen weer in de kern staat telt niet meer.
function oudSpelersVan(team) {
  const inKern = new Set(((team && team.players) || []).map(p => p && p.id).filter(Boolean));
  return Object.keys((team && team.oudSpelers) || {})
    .map(id => Object.assign({ id }, team.oudSpelers[id]))
    .filter(e => e.p && !inKern.has(e.id));
}
function saveTeamsV2(arr) {
  const gestempeld = _stempelSpelers(arr, getTeamsV2());
  localStorage.setItem('voetbal_teams_v2', JSON.stringify(gestempeld));
  cloudOnLocalTeamsSave(gestempeld);
}
function teamById(id) { return getTeamsV2().find(t => t.id === id) || null; }
// ----- Lijken twee namen op dezelfde persoon? -----
// Gebruikt door de dubbelcontrole bij het toevoegen van een speler aan een kern (zie
// dubbelsBijKern in teams-tournaments.js). Bewust NIET psdZelfdePersoon hergebruikt: dat is de
// vergelijking van de PSD-import, en die moet strenger zijn omdat ze zonder te vragen KOPPELT.
// Hier waarschuwen we enkel, dus een treffer te veel kost een tik en een treffer te weinig kost
// een dubbele speler. Twee dingen zijn daarom losser dan bij PSD:
//   - "bijna hetzelfde woord" telt tikfouten IN het woord mee (Peeters/Peters, Ibraham/Ibrahim);
//     PSD kijkt enkel naar een gedeeld begin en mist die twee dus.
//   - er hoeft nog maar ÉÉN woord letterlijk gelijk te zijn i.p.v. twee.
// De rest is hetzelfde idee: vergelijken op de VERZAMELING woorden, zodat "Van Glabeke Matteo" en
// "Matteo Van Glabeke" hetzelfde zijn, en elk woord van de kortste naam moet een partner vinden in
// de langste. Dat laatste is wat naamgenoten uit elkaar houdt: "Miel De Jaeger" en "De Jaegere
// Mathias Steven" delen een familienaam, maar "Miel" vindt niets en dus zwijgt de app.
function naamNorm(s) {
  // Accenttekens als code-punten schrappen, niet als letterlijke tekens in de broncode: die zijn
  // onzichtbaar en overleven niet elke tekstbewerking (zelfde reden als bij psdNorm).
  return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
// Het aantal tekens dat je moet toevoegen, weghalen of vervangen om van a naar b te gaan.
function naamAfstand(a, b) {
  if (a === b) return 0;
  let vorige = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const rij = [i];
    for (let j = 1; j <= b.length; j++) {
      rij[j] = Math.min(vorige[j] + 1, rij[j - 1] + 1, vorige[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    vorige = rij;
  }
  return vorige[b.length];
}
// Korte woorden blijven met rust: "Sam" en "Tom" schelen ook maar één letter, en dat zijn twee
// jongens. Vanaf zeven letters mag er een tweede tikfout in zitten.
function naamBijnaZelfdeWoord(a, b) {
  if (a === b) return true;
  const kortste = Math.min(a.length, b.length);
  if (kortste < 4 || Math.abs(a.length - b.length) > 2) return false;
  return naamAfstand(a, b) <= (kortste >= 7 ? 2 : 1);
}
function naamLijktOp(a, b) {
  const wa = naamNorm(a).split(' ').filter(Boolean), wb = naamNorm(b).split(' ').filter(Boolean);
  if (!wa.length || !wb.length) return false;
  if (wa.slice().sort().join(' ') === wb.slice().sort().join(' ')) return true;
  const kort = wa.length <= wb.length ? wa : wb, lang = wa.length <= wb.length ? wb : wa;
  const over = lang.slice();
  let exact = 0, samen = 0;
  for (const w of kort) {
    let i = over.indexOf(w);
    if (i >= 0) exact++;
    else i = over.findIndex(x => naamBijnaZelfdeWoord(w, x));
    if (i < 0) return false;
    samen++;
    over.splice(i, 1);
  }
  // Twee woorden die passen is genoeg. Staat er maar één woord ingevuld (enkel een voornaam, of
  // enkel een familienaam), dan moet dat ene woord wél letterlijk kloppen — anders zou "Jan" al bij
  // "Jon Vermeulen" gaan piepen.
  return samen >= 2 || exact === 1;
}
// ----- Rooster per ploeg: cache + "al geladen?"-vlag -----
// In cloudmodus bevat 'voetbal_teams_v2' enkel het rooster van de ACTIEVE ploeg: applyCloudTeams
// schrijft de hele sleutel over met wat de roster-listener binnenbrengt. Tussen het wisselen van
// ploeg en die eerste snapshot stond hier dus nog het rooster van de VORIGE ploeg (spelers van de
// verkeerde ploeg) of niets ("nog geen spelers" op een ploeg die er wél heeft). Twee dingen lossen
// dat op: een cache per ploeg zodat een tweede bezoek meteen klopt (ook offline), en een vlag die
// "leeg" van "nog niet geladen" onderscheidt — hetzelfde patroon als _trnSquadLoaded.
let rosterTeamId = null;   // voor welke ploeg staat het rooster in voetbal_teams_v2?
let rosterLoaded = false;  // is dat rooster bruikbaar? (cachetreffer of snapshot van de cloud)
function rosterCacheKey(teamId) { return 'voetbal_roster_' + teamId; }
function cacheRoster(teamId, arr) {
  if (!teamId) return;
  try { localStorage.setItem(rosterCacheKey(teamId), JSON.stringify(arr || [])); } catch (e) {}
}
function forgetRosterCache(teamId) {
  if (!teamId) return;
  try { localStorage.removeItem(rosterCacheKey(teamId)); } catch (e) {}
}
// Zet het laatst gekende rooster van deze ploeg klaar vóór het scherm rendert. Is er geen cache,
// dan liever leeg dan de lijst van een andere ploeg laten staan — rosterReady() zorgt ervoor dat
// die leegte als "laden…" gelezen wordt en niet als "geen spelers".
function hydrateRosterFromCache(teamId) {
  let arr = [];
  try { arr = JSON.parse(localStorage.getItem(rosterCacheKey(teamId)) || '[]'); } catch (e) { arr = []; }
  if (!Array.isArray(arr)) arr = [];
  localStorage.setItem('voetbal_teams_v2', JSON.stringify(arr));
  return arr.length > 0;
}
// Mag je op getTeamsV2() vertrouwen voor de actieve ploeg? Lokaal (zonder cloud) altijd.
function rosterReady() { return !cloudReady || (rosterLoaded && rosterTeamId === activeTeamId); }
// Tekst bij een lege spelerslijst: "laden…" zolang de cloud niet geantwoord heeft, en pas daarna
// het eerlijke "geen spelers". Zonder dit las een nog niet gesynct rooster als een leeg rooster.
function rosterEmptyText(txt) { return rosterReady() ? txt : 'Spelers laden…'; }
// ----- Kern van een ANDERE dan de actieve ploeg -----
// getTeamsV2() bevat enkel de kern van de actieve ploeg, terwijl de wedstrijden van álle ploegen op
// het toestel staan. Een wedstrijd van een niet-actieve ploeg was daardoor niet aan haar kern te
// koppelen — en het bewerkscherm gokte dan (incident 21-08-2026). Hier halen we die kern gewoon op.
// BELANGRIJK: nooit in 'voetbal_teams_v2' schrijven en nooit via saveTeamsV2 — die sleutel hoort bij
// de actieve ploeg en wegschrijven zou háár kern overschrijven. Dit blijft in het geheugen en is na
// een herlading weer weg; het is een leeshulp, geen tweede waarheid.
let vreemdeKernen = {};   // kern-id -> kernobject
function kernById(id) { return teamById(id) || vreemdeKernen[id] || null; }
async function zoekKernOp(kernId) {
  if (!kernId) return null;
  const gekend = kernById(kernId);
  if (gekend) return gekend;
  const ids = Object.keys(userTeams || {});
  // 1. Eerst de lokale caches: die staan er van elke ploeg die dit toestel al eens opende, dus dit
  //    werkt ook zonder verbinding en kost niets.
  for (const tid of ids) {
    let arr = [];
    try { arr = JSON.parse(localStorage.getItem(rosterCacheKey(tid)) || '[]'); } catch (e) { arr = []; }
    const hit = Array.isArray(arr) ? arr.find(t => t && t.id === kernId) : null;
    if (hit) { vreemdeKernen[kernId] = hit; return hit; }
  }
  // 2. Anders bij de cloud, ploeg per ploeg. Enkel de ploegen van deze gebruiker, dus een handvol.
  if (!cloudReady || !fbdb) return null;
  for (const tid of ids) {
    try {
      const v = (await fbOnce(fbdb.ref('teams/' + tid + '/roster'))).val();
      const arr = v ? (Array.isArray(v) ? v : Object.values(v)) : [];
      const hit = arr.find(t => t && t.id === kernId);
      if (hit) { vreemdeKernen[kernId] = hit; return hit; }
    } catch (e) {}
  }
  return null;
}
// ===================== EEN .XLSX SCHRIJVEN, ZONDER BIBLIOTHEEK =====================
// Spiegelbeeld van de lezer in import-cal.js: een .xlsx is een zip met XML erin. Voor het LEZEN pakt
// de browser deflate zelf uit; voor het SCHRIJVEN hoeft er niets gecomprimeerd te worden — een zip
// mag zijn bestanden ook onverpakt bevatten (methode 0), en Excel leest dat gewoon. Zo blijft er
// geen halve megabyte SheetJS in de app nodig.
// Waarden: getallen komen als getal in de cel, al de rest als tekst ("inline string", zodat er ook
// geen sharedStrings-tabel bij moet). Datums schrijf ik als tekst in jjjj-mm-dd — dat sorteert in
// Excel correct en spaart een hele opmaaktabel uit.
let _crcTab = null;
function _crc32(u8) {
  if (!_crcTab) {
    _crcTab = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); _crcTab[n] = c >>> 0; }
  }
  let c = 0xFFFFFFFF;
  for (let i = 0; i < u8.length; i++) c = _crcTab[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
// Zip met onverpakte bestanden. Geen zip64: onze bestanden blijven ver onder 4 GB.
function _zipOnverpakt(bestanden) {
  const enc = new TextEncoder();
  const delen = [], centraal = [];
  let offset = 0;
  bestanden.forEach(b => {
    const naam = enc.encode(b.naam), data = b.data;
    const crc = _crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0, true);
    lh.setUint16(8, 0, true);                       // methode 0 = onverpakt
    lh.setUint16(10, 0, true); lh.setUint16(12, 0, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true);
    lh.setUint16(26, naam.length, true); lh.setUint16(28, 0, true);
    delen.push(new Uint8Array(lh.buffer), naam, data);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true);
    cd.setUint16(8, 0, true); cd.setUint16(10, 0, true);
    cd.setUint16(12, 0, true); cd.setUint16(14, 0, true);
    cd.setUint32(16, crc, true); cd.setUint32(20, data.length, true); cd.setUint32(24, data.length, true);
    cd.setUint16(28, naam.length, true); cd.setUint16(30, 0, true); cd.setUint16(32, 0, true);
    cd.setUint16(34, 0, true); cd.setUint16(36, 0, true); cd.setUint32(38, 0, true);
    cd.setUint32(42, offset, true);
    centraal.push(new Uint8Array(cd.buffer), naam);
    offset += 30 + naam.length + data.length;
  });
  const cdStart = offset;
  let cdLen = 0; centraal.forEach(d => cdLen += d.length);
  const eocd = new DataView(new ArrayBuffer(22));
  eocd.setUint32(0, 0x06054b50, true);
  eocd.setUint16(8, bestanden.length, true); eocd.setUint16(10, bestanden.length, true);
  eocd.setUint32(12, cdLen, true); eocd.setUint32(16, cdStart, true);
  return new Blob([...delen, ...centraal, new Uint8Array(eocd.buffer)],
    { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function _xmlEsc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
    // Stuurtekens zijn niet toegelaten in XML en maken het bestand onleesbaar voor Excel.
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
}
function _kolomNaam(i) {   // 0 -> A, 25 -> Z, 26 -> AA
  let s = '';
  for (let n = i; ; n = Math.floor(n / 26) - 1) { s = String.fromCharCode(65 + (n % 26)) + s; if (n < 26) break; }
  return s;
}
function _bladXml(rijen) {
  const body = rijen.map((rij, r) => {
    const cellen = rij.map((waarde, c) => {
      if (waarde == null || waarde === '') return '';
      const ref = _kolomNaam(c) + (r + 1);
      const getal = typeof waarde === 'number' && isFinite(waarde);
      return getal ? `<c r="${ref}"><v>${waarde}</v></c>`
        : `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${_xmlEsc(waarde)}</t></is></c>`;
    }).join('');
    return `<row r="${r + 1}">${cellen}</row>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>`;
}
// bladen = [{ naam, rijen: [[...]] }]
function xlsxBlob(bladen) {
  const enc = new TextEncoder();
  const b = bladen.filter(x => x && x.rijen && x.rijen.length);
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${b.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`;
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
  // Bladnamen: Excel staat geen : \ / ? * [ ] toe en kapt af op 31 tekens.
  const veiligeNaam = n => String(n).replace(/[:\\/?*[\]]/g, '-').slice(0, 31);
  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${b.map((x, i) => `<sheet name="${_xmlEsc(veiligeNaam(x.naam))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${b.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${b.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="1"><fill><patternFill patternType="none"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs></styleSheet>`;
  const bestanden = [
    { naam: '[Content_Types].xml', data: enc.encode(contentTypes) },
    { naam: '_rels/.rels', data: enc.encode(rels) },
    { naam: 'xl/workbook.xml', data: enc.encode(workbook) },
    { naam: 'xl/_rels/workbook.xml.rels', data: enc.encode(wbRels) },
    { naam: 'xl/styles.xml', data: enc.encode(styles) },
  ];
  b.forEach((x, i) => bestanden.push({ naam: `xl/worksheets/sheet${i + 1}.xml`, data: enc.encode(_bladXml(x.rijen)) }));
  return _zipOnverpakt(bestanden);
}
// Horen twee wedstrijden bij dezelfde ploeg? Bij voorkeur via het stabiele teamId (sinds v0.5.34),
// met de teamName-fallback voor oudere wedstrijden. De matches-store is niet per ploeg gescheiden.
function sameTeamAsMatch(a, b) {
  if (!a || !b) return false;
  if (a.teamId && b.teamId) return a.teamId === b.teamId;
  return !!(a.teamName && a.teamName === b.teamName);
}
// Staat deze wedstrijd duidelijk vergeten open? Live, en de wandklok is meer dan een half uur
// voorbij het moment waarop het lopende blok had moeten eindigen. Zo blijft een normale rust of een
// blok dat wat uitloopt buiten schot, maar valt een wedstrijd die na de handdruk nooit afgesloten
// werd wél op — die laat zijn klok anders uren doorlopen.
const FORGOTTEN_MATCH_GRACE_MS = 30 * 60000;
// TWEE VERSCHILLENDE PROBLEMEN, bewust apart sinds v0.48.0. Voordien gold looksForgotten() ook voor
// een wedstrijd waarvan het laatste blok netjes afgesloten was: die kreeg dan de melding "de klok
// loopt door, wat de speelminuten vertekent" terwijl er niets liep. Dat is niet alleen onjuist, het
// maakt de melding ook ongeloofwaardig op de dag dat een klok wél doorloopt.
//  - looksForgotten(m)  = de klok tikt écht door: laatste blok gestart, niet gepauzeerd, niet
//                         afgesloten, en ruim voorbij zijn voorziene einde. Dringend: elke minuut
//                         die voorbijgaat komt bij de speelminuten van iedereen op het veld.
//  - looksUnfinished(m) = live, maar er loopt niets meer. Geen vertekende minuten, wel een verslag
//                         dat nog afgewerkt moet worden — en, sinds het vastloopgeval van
//                         22-08-2026, mogelijk een wedstrijd die vastzit (zie vastgelopenLive).
function laatsteQuarter(m) { const qs = (m && m.quarters) || []; return qs[qs.length - 1] || null; }
function klokLoopt(m) {
  const q = laatsteQuarter(m);
  return !!(q && q.startTime && !q.pausedAt && !q.endTime);
}
function looksForgotten(m) {
  if (!m || m.status !== 'live') return false;
  if (!klokLoopt(m)) return false;
  const q = laatsteQuarter(m);
  const nominal = (m.quarterDuration || 0) * 60000;
  return Date.now() > q.startTime + nominal + FORGOTTEN_MATCH_GRACE_MS;
}
// Live, maar de klok staat stil (pauze tussen de blokken, of alles afgesloten zonder de wedstrijd
// af te sluiten). Pas melden zodra de voorziene speeltijd van de hele wedstrijd ruim voorbij is:
// tijdens een gewone rust hoort hier niets te staan.
function looksUnfinished(m) {
  if (!m || m.status !== 'live') return false;
  if (klokLoopt(m)) return false;
  const q = laatsteQuarter(m);
  if (!q || !q.startTime) return false;
  const eind = q.endTime || (q.pausedAt || q.startTime);
  return Date.now() > eind + FORGOTTEN_MATCH_GRACE_MS;
}
// Tornooien (localStorage)
function getTournaments() { try { return JSON.parse(localStorage.getItem('voetbal_tournaments') || '[]'); } catch(e) { return []; } }
// LET OP: dit schrijft enkel lokaal, bewust ZONDER cloud-sync. Vroeger duwde deze functie de hele
// tornooi-array met één set() naar de cloud (last-writer-wins), waardoor een tornooi dat een ander
// toestel intussen toevoegde stil verdween. Gebruik saveTournament()/deleteTournament() voor alles
// wat ook moet syncen; blijft er ooit een aanroeper op deze functie hangen, dan synct die gewoon
// niet — veel veiliger dan de volledige cloudnode overschrijven.
function setTournamentsLocal(arr) { localStorage.setItem('voetbal_tournaments', JSON.stringify(arr)); }
function saveTournaments(arr) { setTournamentsLocal(arr); }
// Eén tornooi opslaan (lokaal + enkel dat ene child in de cloud), met een tijdstempel zodat
// applyCloudTournaments een recentere lokale versie kan herkennen. Zelfde patroon als dbSave().
function saveTournament(t) {
  if (!t || !t.id) return;
  t.updatedAt = Date.now();
  const arr = getTournaments();
  const i = arr.findIndex(x => x.id === t.id);
  if (i >= 0) arr[i] = t; else arr.push(t);
  setTournamentsLocal(arr);
  cloudOnLocalTournamentSave(t);
}
function deleteTournament(id) {
  if (!id) return;
  setTournamentsLocal(getTournaments().filter(t => t.id !== id));
  cloudOnLocalTournamentDelete(id);
}
function tournamentById(id) { return getTournaments().find(t => t.id === id) || null; }
// ---------------------------------------------------------------------------------------------
// CONCEPT: EEN TORNOOI DAT NOG NIET GEDEELD IS (Tim, 01-09-2026)
// ---------------------------------------------------------------------------------------------
// Waarvoor: even oefenen met de app, of een selectie klaarzetten die de andere trainers nog niet
// mogen zien. Zodra het tornooi begint haal je het vinkje weg en is alles gewoon van de ploeg.
//
// EERLIJK OVER WAT DIT IS: een gordijn in de app, geen slot in de databank. Het tornooi blijft in
// `teams/<ploeg>/tournaments` staan en is dus met een Firebase-client rechtstreeks te lezen door elk
// ploeglid. Tim weet dat en wil het zo (01-09-2026: "dan moet je al rechtstreeks in de firebase
// terecht maar dat gaat niemand doen"). Bij de schakelaar staat het er ook zo bij. Wil je er ooit een
// écht slot van maken, dan moet het tornooi naar een eigen tak met eigen regels — en dan moeten de
// WEDSTRIJDEN mee, want die staan in de gewone wedstrijdenlijst van de ploeg.
//
// NAAR BOVEN TOE BLIJFT ALLES ZICHTBAAR (Tims regel): de clubbeheerder van deze ploeg en de eigenaar
// van de app zien een concept wél, mét het label erbij. Anders ziet een clubbeheerder een tornooi dat
// voor de trainers niet bestaat, zonder te weten waarom.
function trnIsConcept(t) { return !!(t && t.concept); }
// Mag de huidige gebruiker dit tornooi zien?
function trnZichtbaar(t) {
  if (!trnIsConcept(t)) return true;
  // Zonder cloud is er één gebruiker op dit toestel; er valt niets voor iemand te verbergen.
  if (!cloudReady) return true;
  if (isOwner || isClubAdmin) return true;
  const uid = currentUser && currentUser.uid;
  // `conceptBy` leeg = van vóór deze versie of lokaal gezet: dan niet verbergen. Iets onvindbaar maken
  // is erger dan iets te veel tonen — zelfde afweging als in tournamentInActiveTeam.
  return !t.conceptBy || t.conceptBy === uid;
}
// Hoort deze wedstrijd bij een tornooi in concept? Zo ja, dan telt ze VOOR NIEMAND mee in de
// statistieken (Tims keuze) — ook niet voor wie het tornooi wél ziet. Twee mensen die verschillende
// cijfers zien voor dezelfde ploeg levert enkel "mijn statistieken kloppen niet"-vragen op.
function matchInConceptTornooi(m) {
  return !!(m && m.tournamentId && trnIsConcept(tournamentById(m.tournamentId)));
}
// Een tornooi is afgesloten zodra het expliciet afgesloten werd. Zonder dat veld (alle bestaande
// tornooien) valt het terug op de oude regel: de datum bepaalt of het bij de gespeelde hoort.
function tournamentClosed(t) { return !!(t && t.status === 'done'); }
// DE SELECTIE VAN EEN TORNOOI TELT PAS MEE ALS HET TORNOOI AFGESLOTEN IS (Tim, 29-11-2026: "een selectie voor een tornooi
// mag maar meetellen als dat tornooi is afgesloten, en dus achter de rug is"). Een loopend tornooi, of een nog niet
// gespeeld, telt dus niet als "tornooi gespeeld" in de carrière of op de spelerspagina; een concept evenmin.
function trnTeltMee(t) { return !!t && !trnIsConcept(t) && tournamentClosed(t); }
// Een wedstrijd die niet doorgaat: sinds v0.32.0 een vierde statuswaarde naast planned/live/done.
// Bewust géén apart vlaggetje: zo valt een geannuleerde wedstrijd vanzelf weg uit élke filter die op
// 'done' staat (statistieken, tornooistanden, uitslagen) én uit die op 'planned' (komende wedstrijd,
// "nog te spelen" in een tornooi). Alleen de weergave moet ze expliciet kennen.
// WELKE VAN TWEE GEBEURTENISSEN KOMT EERST? (Tim, 02-10-2026: "een wissel op minuut 5 en daarna een
// positiewissel op minuut 5, maar als er iets gewijzigd wordt, wisselen die soms van plaats.")
//
// De speeltijd is de eerste maatstaf, maar twee gebeurtenissen op dezelfde MINUUT krijgen exact
// dezelfde speeltijd — de app rekent een gekozen minuut om naar één getal. Welke dan eerst geldt,
// hing tot nu af van hun plaats in de lijst, en die plaats gaat verloren zodra de wedstrijd met de
// cloud samengevoegd wordt: wat de ene kant mist, wordt daar ACHTERAAN geplakt en dan op tijd
// gesorteerd. Bij gelijke tijd kwam het aangeplakte dus achteraan, ook als het er eerst stond. Welke
// van de twee omdraaide, hing er enkel van af welke het eerst bij de cloud aankwam — vandaar "soms".
//
// `realTime` is het moment waarop je de gebeurtenis INTIKTE, tot op de milliseconde, en elke
// gebeurtenis draagt het sinds het begin. Dat is de echte volgorde, en ze is op elk toestel dezelfde.
// Een gebeurtenis zonder realTime (heel oude gegevens) valt terug op 0 en houdt dus haar plaats.
function eventVolgorde(a, b) {
  return (((a && a.gameTimeMs) ?? 0) - ((b && b.gameTimeMs) ?? 0))
    || (((a && a.realTime) || 0) - ((b && b.realTime) || 0));
}
function matchCancelled(m) { return !!(m && m.status === 'cancelled'); }
// NIET AFGESLOTEN: een wedstrijd waarvan de datum voorbij is en die nooit afgewerkt werd (Tim,
// 23-08-2026). Zo'n wedstrijd was in de lijst niet te onderscheiden van een gewone geplande — zelfde
// oranje rand, zelfde badge "Gepland" — terwijl het net het geval is waar jij nog iets moet doen.
// Eén regel op één plek, want de lijst, het beginscherm en de kalenderstippen moeten alle drie
// hetzelfde zeggen. `live` valt er buiten: die heeft haar eigen rode toestand.
// Bewust `isoVandaag` en niet `vandaagISO`: die naam is in loadHome al een lokale const, en twee
// dingen met dezelfde naam in één gedeelde naamruimte is precies waar deze audit fouten vond.
// Eigen berekening (niet toISOString): die geeft de UTC-dag, dus tussen middernacht en 2 uur zou
// "vandaag" de vorige dag zijn — dezelfde reden als bij isoDagVan.
function isoVandaag() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
// SPEELMINUTEN UIT HET PLAN (v2.12.0, Tim 17-10-2026: "is er een optie dat we aanvinken
// 'speelminuten zoals in het plan', en dat die dan zo worden bewaard?").
//
// Van v1.8.0 tot v1.22.0 deed de app dit STIL en automatisch bij élke wedstrijd die je enkel
// afsloot. Tim heeft dat op 29-08-2026 teruggedraaid, met terugwerkende kracht: "die minuten kunnen
// gewoon niet correct berekend worden". Wat nu terugkomt is iets anders — een vinkje, dus een
// uitspraak die jij zelf doet, en overal waar die minuten verschijnen staat erbij dat ze uit het plan
// komen.
//
// DAAROM EEN NIEUW VELD EN NIET DE OUDE VLAG. Op wedstrijden uit die oude periode staat
// `minutenVolgensPlan` nog; zou de app dáárop kijken, dan zouden die allemaal ineens weer minuten
// tonen en was Tims beslissing van 29-08 stil ongedaan gemaakt. `planMinutenGekozen` zet enkel het
// vinkje van nu. Oude wedstrijden blijven dus op nul tot iemand ze zelf opnieuw afsluit.
function planMinutenAan(m) {
  return !!(m && m.planMinutenGekozen && m.planMinuten && Object.keys(m.planMinuten).length);
}
function matchNietAfgesloten(m) {
  if (!m || m.status === 'done' || m.status === 'live' || matchCancelled(m)) return false;
  return !!m.date && m.date < isoVandaag();
}
// Tornooiselectie uitlezen. Nieuw formaat: squad.players (elk met sel 'mee'/'absent'). Oud formaat:
// squad.base/bench/absent. Beide worden hier naar één lijst met een sel-veld genormaliseerd, zodat
// elke aanroeper dezelfde spelers ziet (vroeger stond die normalisatie 5x apart, met verschillen).
function tournamentSquadList(t) {
  const sq = (t && t.squad) || {};
  if (sq.players) return sq.players;
  return [
    ...(sq.base   || []).map(s => Object.assign({}, s, { sel: 'mee' })),
    ...(sq.bench  || []).map(s => Object.assign({}, s, { sel: 'mee' })),
    ...(sq.absent || []).map(s => Object.assign({}, s, { sel: 'absent' })),
  ];
}
// Wie effectief meegaat naar het tornooi. Beschikbaarheid (NB) geef je één keer in bij de
// tornooiselectie; enkel deze spelers mogen dus in de pool van een tornooiwedstrijd komen.
function tournamentSquadMee(t) { return tournamentSquadList(t).filter(s => s.sel !== 'absent'); }
// DE VOLGORDE VAN EEN TORNOOIDAG (v1.50.0, Tim: "rangschik de volgorde van de tornooiwedstrijden
// automatisch op datum/tijdstip van eerst te spelen naar laatst te spelen").
// HET UUR ZAT ER NIET IN. Er werd gesorteerd op datum en daarna op het moment waarop je de wedstrijd
// aanmaakte — en op één tornooidag hebben alle wedstrijden dezelfde datum, dus kwam dat neer op "in de
// volgorde waarin je ze invoerde". trnPlanRijen beweerde in zijn eigen commentaar al dat de rij op
// datum EN uur stond, en nummerde de wedstrijden ook zo ("wedstrijd 3"): dat klopte dus niet.
// ÉÉN BRON, want vier plaatsen tellen op deze rij: de tornooipagina, het tornooiverslag, het gedeelde
// bericht en de twee PDF's. Liepen die uit elkaar, dan verwijst "wedstrijd 3" op papier naar een
// andere wedstrijd dan op het scherm.
// Zonder uur valt hij terug op het aanmaakmoment, zodat een tornooi waarin niemand uren invulde
// precies blijft staan zoals het stond. Geen migratie nodig: dit leest bestaande velden, het schrijft
// niets.
function sorteerTornooiWedstrijden(arr) {
  // "9:00" WORDT "09:00" VOOR DE VERGELIJKING. De app schrijft zelf altijd twee cijfers (het
  // tijdveld van de browser en de voorvulling in addTournamentMatch doen dat), maar een uur dat uit
  // een kalenderimport komt hoeft dat niet — en dan zou 9:00 ná 10:00 vallen, want een tekencode is
  // geen kloktijd. Enkel voor het sorteren: het veld zelf blijft staan zoals het staat.
  const uur = m => {
    const t = (m && m.time) ? String(m.time).trim() : '';
    return /^\d:/.test(t) ? '0' + t : t;
  };
  return (arr || []).slice().sort((a, b) => {
    const dv = (a.date || '').localeCompare(b.date || '');
    if (dv) return dv;
    // EEN WEDSTRIJD ZONDER UUR KOMT ACHTERAAN DIE DAG: een gekend uur weegt zwaarder dan een
    // onbekend. Dit stond eerst met een schuintje ('~') als terugvaluur, omdat dat teken ná de
    // cijfers staat — maar localeCompare sorteert niet op tekencode: het volgt de taalregels, en die
    // zetten leestekens VÓÓR de cijfers. Gemeten: de wedstrijd zonder uur kwam bovenaan. Dus de
    // vraag hier expliciet stellen, en de uren onderling met < vergelijken (dat is wél tekencode, en
    // voor "HH:MM" is dat precies de kloktijd).
    const ua = uur(a), ub = uur(b);
    if (ua !== ub) {
      if (!ua) return 1;
      if (!ub) return -1;
      return ua < ub ? -1 : 1;
    }
    return (a.createdAt || 0) - (b.createdAt || 0);
  });
}
// DE LIJST OP DE TORNOOIPAGINA STAAT ANDERSOM: nieuwste bovenaan (Tim, 27-12-2026). Enkel die lijst; nummering, verslag en
// PDF's blijven op speelvolgorde. Een wedstrijd zonder uur blijft achteraan haar dag, want die is niet "de nieuwste".
function tornooiLijstNieuwsteEerst(arr) {
  const om = sorteerTornooiWedstrijden(arr).reverse();
  const dagen = [...new Set(om.map(m => m.date || ''))];
  return dagen.flatMap(d => { const l = om.filter(m => (m.date || '') === d); return l.filter(m => m.time).concat(l.filter(m => !m.time).reverse()); });
}
// Trainer en ploegverantwoordelijke van een tornooiwedstrijd komen van het TORNOOI, niet van de
// wedstrijd: op een tornooidag zijn ze voor alle wedstrijden dezelfde. Ze werden bij het aanmaken
// van de wedstrijd één keer gekopieerd, dus wie ze nadien in het tornooi wijzigde, zag dat nergens
// terug. Lees ze daarom altijd via deze twee helpers.
// De kopie in de wedstrijd (m.trainer / m.responsible) blijft bestaan als terugval — een kijker of
// een gewist tornooi levert hier geen tornooi op, en dan is de oude waarde nog altijd beter dan
// niets. Het datamodel verandert niet.
// TRAINERS EN AFGEVAARDIGDEN PER PLOEG BIJ EEN TORNOOI MET TWEE PLOEGEN (Tim, 18-12-2026).
// `t.trainer` en `t.responsible` blijven de volledige, komma-gescheiden lijst (zo blijft alles leesbaar).
// Nieuw en OPTIONEEL: `t.trainerPloeg` / `t.responsiblePloeg`, een kaart { 'naam in kleine letters': 'label' }.
// Wie er niet in staat (of een leeg label heeft) hoort bij beide ploegen. Een tornooi zonder die velden
// verandert niet.
function trnStaffKaart(t, soort) { return (t && t[soort === 'trn' ? 'trainerPloeg' : 'responsiblePloeg']) || null; }
// De lijst voor één ploeg (label), of de hele lijst als er geen label gevraagd wordt of geen kaart is.
function trnStaffVoor(t, soort, sub) {
  const lijst = soort === 'trn' ? t.trainer : t.responsible;
  const kaart = trnStaffKaart(t, soort);
  if (!sub || !kaart || (t.subteams || []).length !== 2) return lijst || '';
  return staffJoin(staffList(lijst).filter(n => { const l = kaart[n.toLowerCase()]; return !l || l === sub; }));
}
// Voor het scherm: "Zwart: Anna, Bram · Wit: Cas" zodra er een indeling is, anders gewoon de lijst.
function trnStaffTekst(t, soort) {
  const lijst = soort === 'trn' ? t.trainer : t.responsible;
  const kaart = trnStaffKaart(t, soort);
  if (!kaart || (t.subteams || []).length !== 2 || !staffList(lijst).some(n => kaart[n.toLowerCase()])) return lijst || '';
  return t.subteams.map(lab => lab + ': ' + (trnStaffVoor(t, soort, lab) || '—')).join(' · ');
}
function matchTrainer(m) {
  if (!m) return '';
  const t = m.tournamentId ? tournamentById(m.tournamentId) : null;
  if (t && t.trainer) return trnStaffVoor(t, 'trn', m.subteam);
  return m.trainer || '';
}
function matchResponsible(m) {
  if (!m) return '';
  const t = m.tournamentId ? tournamentById(m.tournamentId) : null;
  if (t && t.responsible) return trnStaffVoor(t, 'resp', m.subteam);
  return m.responsible || '';
}
// --- Meerdere trainers en ploegverantwoordelijken -----------------------------------------
// Een wedstrijd (of tornooi) kan door meer dan één trainer én meer dan één ploegverantwoordelijke
// begeleid worden. Ze zitten bewust in dezelfde velden `trainer` en `responsible` als één
// komma-gescheiden tekst: het datamodel verandert niet, bestaande wedstrijden, tornooien en ploegen
// blijven leesbaar, en een oudere app-versie of een kijker toont gewoon de hele tekst. Datzelfde
// geldt voor `team.responsible` in het rooster. Lees ze nooit als lijst uit zonder staffList().
function staffList(s) { return String(s || '').split(',').map(x => x.trim()).filter(Boolean); }
function staffJoin(arr) { return (arr || []).map(x => String(x || '').trim()).filter(Boolean).join(', '); }
// Enkelvoud of meervoud, naargelang er één of meer namen in het veld staan.
function trainerLabel(s) { return staffList(s).length > 1 ? 'Trainers' : 'Trainer'; }
// AFGEVAARDIGDE, NIET PLOEGVERANTWOORDELIJKE (Tim, 04-10-2026: "maak de naam overal Afgevaardigde").
// Dit draait de keuze van 25-08-2026 om, toen alles net "Ploegverantwoordelijke" werd. Het is het
// woord dat op het veld gebruikt wordt, en het is korter — wat op een telefoon scheelt.
// HET VELD IN DE GEGEVENS BLIJFT `responsible`: enkel de woorden op het scherm veranderen, zodat er
// niets te migreren valt.
function responsibleLabel(s) { return staffList(s).length > 1 ? 'Afgevaardigden' : 'Afgevaardigde'; }
// De namen die in het rooster van de ploeg staan — de aanvinkbare keuzes.
function teamTrainerNames(team) { return (((team || {}).trainers) || []).map(t => (t.name || '').trim()).filter(Boolean); }
function teamResponsibleNames(team) { return staffList((team || {}).responsible); }
// Keuzeveld: de namen uit het ploegrooster aanvinken, plus een vrij veld voor wie er niet in staat
// (daar mogen ook meerdere namen, gescheiden door komma's). `prefix` is het id-voorvoegsel van het
// scherm ('n' in de wedstrijdwizard, 'trn' bij een tornooi, 'ei' bij Info bewerken), `soort` is
// 'trn' voor trainers of 'resp' voor ploegverantwoordelijken.
const STAFF_KIND = {
  trn:  { label: 'Trainer(s)', een: 'trainer', hint: 'Meerdere trainers mogen: vink er meerdere aan, of scheid namen met een komma.' },
  resp: { label: 'Afgevaardigde(n)', een: 'afgevaardigde', hint: 'Meerdere afgevaardigden mogen: vink er meerdere aan, of scheid namen met een komma.' },
};
// GASTTRAINERS (Tim, 21-11-2026: "kan je geen gasttrainer kiezen uit een lijstje?"). `gasten` is een lijst
// { naam, ploeg } van trainers uit andere ploegen van de club (zie gastTrainerKeuzes). Ze staan in een eigen
// groep onder de trainers van de eigen ploeg en komen na het aanvinken in HETZELFDE veld terecht, met de
// naam zoals ze in hun eigen ploeg geschreven staan — dat is wat de trainerscijfers terugvinden. Een
// gekozen gast die niet (meer) in de lijst staat, valt zoals vroeger in het vrije veld.
function staffPickerHtml(prefix, soort, namen, current, gasten) {
  const k = STAFF_KIND[soort];
  const gekozen = staffList(current);
  const laag = gekozen.map(n => n.toLowerCase());
  const known = (namen || []).map(n => String(n || '').trim()).filter(Boolean);
  const gastLijst = (gasten || []).filter(g => g && g.naam && !known.some(x => naamNorm(x) === naamNorm(g.naam)));
  const bekend = [...known, ...gastLijst.map(g => g.naam)];
  const extra = gekozen.filter(n => !bekend.some(x => x.toLowerCase() === n.toLowerCase()));
  const boxes = known.map(n => `<label class="chkrow"><input type="checkbox" class="${prefix}-${soort}-cb" value="${esc(n)}" ${laag.includes(n.toLowerCase()) ? 'checked' : ''}> ${esc(n)}</label>`).join('');
  const gastBoxes = gastLijst.map(g => `<label class="chkrow"><input type="checkbox" class="${prefix}-${soort}-gcb" value="${esc(g.naam)}" ${laag.includes(g.naam.toLowerCase()) ? 'checked' : ''}> ${esc(g.naam)} <small style="color:var(--txt2)">· ${esc(g.ploeg)}</small></label>`).join('');
  const gastOpen = gastLijst.some(g => laag.includes(g.naam.toLowerCase()));
  return `<div class="fg"><label>${k.label}</label>
    ${boxes ? `<div class="trn-pick">${boxes}</div>` : ''}
    ${gastBoxes ? `<details style="margin-top:8px" ${gastOpen ? 'open' : ''}><summary style="cursor:pointer;font-size:13px;color:var(--txt2)">Gasttrainer van een andere ploeg</summary><div class="trn-pick" style="margin-top:6px">${gastBoxes}</div></details>` : ''}
    <input id="${prefix}-${soort}-other" type="text" value="${esc(extra.join(', '))}" placeholder="${known.length ? 'Andere ' + k.een + ' (optioneel)' : 'Naam ' + k.een + ' (optioneel)'}" autocomplete="off" style="margin-top:8px">
    <div style="font-size:11px;color:var(--txt2);margin-top:5px">${k.hint}</div>
  </div>`;
}
// Leest het keuzeveld hierboven terug uit. Staat het niet op dit scherm (bv. een tornooiwedstrijd,
// waar trainer en ploegverantwoordelijke van het tornooi komen), dan blijft de bestaande waarde
// ongemoeid.
function readStaffPicker(prefix, soort, fallback) {
  // De gewone vakjes ('-cb') en die van de gasttrainers ('-gcb') gaan samen in één veld.
  const boxes = Array.from(document.querySelectorAll('.' + prefix + '-' + soort + '-cb, .' + prefix + '-' + soort + '-gcb'));
  const other = document.getElementById(prefix + '-' + soort + '-other');
  if (!boxes.length && !other) return fallback || '';
  const namen = boxes.filter(b => b.checked).map(b => b.value);
  if (other) staffList(other.value).forEach(n => { if (!namen.some(x => x.toLowerCase() === n.toLowerCase())) namen.push(n); });
  return staffJoin(namen);
}
// De trainers van de ANDERE ploegen van de club, als keuzelijst voor een gasttrainer. Dezelfde bron als
// de gastspelers (clubZustersGekend): enkel voor een ploegbeheerder, en zonder nieuwe leesregel. Staat de
// lijst nog niet in het geheugen, dan geeft dit [] en haalt warmClubZusters ze op de achtergrond op; het
// scherm tekent zichzelf opnieuw zodra ze er is. `eigenNamen` zijn de trainers van de ploeg zelf: die staan
// al bovenaan en komen hier niet nog eens. Dezelfde persoon bij twee ploegen staat er één keer, met beide
// ploegen erbij.
function gastTrainerKeuzes(eigenNamen) {
  if (typeof clubZustersGekend !== 'function') return [];
  const lijst = clubZustersGekend();
  if (lijst === null) { if (typeof warmClubZusters === 'function') warmClubZusters(); return []; }
  const eigen = new Set((eigenNamen || []).map(naamNorm));
  const uit = new Map();
  lijst.forEach(t => teamTrainerNames(t).forEach(n => {
    const s = naamNorm(n);
    if (!s || eigen.has(s)) return;
    const x = uit.get(s) || { naam: n, ploegen: [] };
    if (t.name && !x.ploegen.includes(t.name)) x.ploegen.push(t.name);
    uit.set(s, x);
  }));
  return [...uit.values()].map(x => ({ naam: x.naam, ploeg: x.ploegen.join(', ') }))
    .sort((a, b) => a.naam.localeCompare(b.naam, 'nl'));
}
// De terugvalkopie in de wedstrijd bijwerken telkens ze bewaard wordt, zodat ze niet verouderd
// raakt tegenover het tornooi. Roep dit aan vlak vóór dbSave() van een tornooiwedstrijd.
function syncTournamentStaff(m) {
  if (!m || !m.tournamentId) return;
  const t = tournamentById(m.tournamentId); if (!t) return;
  m.trainer = trnStaffVoor(t, 'trn', m.subteam);
  m.responsible = trnStaffVoor(t, 'resp', m.subteam);
}
// Standaard wedstrijdduur van een tornooi: hoeveel blokken en hoe lang een blok duurt. Op een
// tornooidag ligt dat voor de hele dag vast, dus geef je het één keer bij het tornooi in en neemt
// elke nieuwe wedstrijd het over — afwijken per wedstrijd blijft mogelijk in de wedstrijdwizard.
// Tornooien van vóór v0.17.4 hebben deze velden niet en vallen terug op 1 blok van 20 minuten, de
// waarde die tot dan hardgecodeerd in addTournamentMatch stond. Geen migratie nodig.
const TRN_PERIODS_DEFAULT = { periodKey: 'delen', numQuarters: 1, quarterDuration: 20 };
function tournamentPeriods(t) {
  const p = t || {};
  const pk = PERIOD_TYPES[p.periodKey] ? p.periodKey : TRN_PERIODS_DEFAULT.periodKey;
  const nq = parseInt(p.numQuarters, 10);
  const qd = parseInt(p.quarterDuration, 10);
  return {
    periodKey: pk,
    numQuarters: Number.isFinite(nq) && nq > 0 ? nq : TRN_PERIODS_DEFAULT.numQuarters,
    quarterDuration: Number.isFinite(qd) && qd > 0 ? qd : TRN_PERIODS_DEFAULT.quarterDuration,
  };
}
// Leesbare weergave van die standaard, bv. "1 × 20 min" of "2 × 30 min".
function tournamentPeriodsLabel(t) {
  const p = tournamentPeriods(t);
  return `${p.numQuarters} × ${p.quarterDuration} min`;
}
// Puntenverdeling van een tornooi. Verschilt per tornooi: 3/1/0 is de standaard, maar 2/1/0 komt bij
// jeugdtornooien ook voor. Sommige tornooien belonen een gelijkspel MET doelpunten (1-1, 2-2) anders
// dan een 0-0 — vandaar de aparte `drawNil`. Die valt terug op `draw` wanneer hij ontbreekt, dus
// tornooien van vóór v0.17.5 rekenen exact zoals voorheen; tornooien van vóór v0.9.1 hebben helemaal
// geen `points`-veld en vallen terug op 3/1/0.
const TRN_POINTS_DEFAULT = { win: 3, draw: 1, loss: 0 };
function tournamentPoints(t) {
  const p = (t && t.points) || {};
  const num = (v, d) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= 0 ? n : d; };
  const draw = num(p.draw, TRN_POINTS_DEFAULT.draw);
  return {
    win: num(p.win, TRN_POINTS_DEFAULT.win),
    draw,
    drawNil: num(p.drawNil, draw),
    loss: num(p.loss, TRN_POINTS_DEFAULT.loss),
  };
}
// "3/1/0", of "3/2/1/0" wanneer een 0-0 anders telt dan een gelijkspel met doelpunten. Zolang die
// twee gelijk zijn blijft het driedelige schema staan — dat is wat iedereen kent.
function tournamentPointsLabel(t) {
  const p = tournamentPoints(t);
  return p.drawNil === p.draw ? `${p.win}/${p.draw}/${p.loss}` : `${p.win}/${p.draw}/${p.drawNil}/${p.loss}`;
}
// Uitleg die bij het schema hoort, zodat "3/2/1/0" leesbaar blijft.
function tournamentPointsLegend(t) {
  const p = tournamentPoints(t);
  return p.drawNil === p.draw ? 'winst/gelijk/verlies' : 'winst/gelijk met doelpunten/0-0/verlies';
}
// Alles op 0 = er wordt niet op punten gespeeld; dan laten we de puntenregel helemaal weg.
function tournamentUsesPoints(t) { const p = tournamentPoints(t); return (p.win + p.draw + p.drawNil + p.loss) > 0; }
function goTournament(id) { currentTournament = tournamentById(id); go('tournament'); }
// Score & opstelling herberekenen uit de events (na correctie/verwijdering)
function recomputeScore(m) {
  let us = 0, them = 0;
  for (const e of m.events) {
    if (e.type === 'goal_us' || e.type === 'own_goal_them') us++;
    else if (e.type === 'goal_them' || e.type === 'own_goal') them++;
    else if (e.type === 'penalty_us' && e.scored) us++;
    else if (e.type === 'penalty_them' && e.scored) them++;
  }
  m.scoreUs = us; m.scoreThem = them;
}
// Tussenstand t.e.m. een bepaald deel (kwart/helft/...).
function scoreUpToQuarter(m, qNum) {
  let us = 0, them = 0;
  for (const e of m.events) {
    if (e.quarterNum == null || e.quarterNum > qNum) continue;
    if (e.type === 'goal_us' || e.type === 'own_goal_them') us++;
    else if (e.type === 'goal_them' || e.type === 'own_goal') them++;
    else if (e.type === 'penalty_us' && e.scored) us++;
    else if (e.type === 'penalty_them' && e.scored) them++;
  }
  return { us, them };
}
// DE STAND ZOALS ZE NA DIT DOELPUNT OP HET BORD STOND (Tim, 30-08-2026). In de lijst met
// gebeurtenissen — en vooral in de PDF — stond wél wie er scoorde, maar niet hoe het er daarna
// voor stond; je moest zelf terugtellen.
//
// Welke events meetellen is exact dezelfde vraag als in recomputeScore hierboven: wijzig je daar
// iets, dan hier mee. Een GEMISTE strafschop verandert de stand niet en krijgt dus niets — daarom
// levert `kant` daar null op en niet 'us'/'them'.
//
// DE VOLGORDE IS OP gameTimeMs, met de plaats in de rij als tiebreak. Dat is dezelfde volgorde als
// waarin de lijst en de PDF de gebeurtenissen tonen (zie recomputeOnField en de tijdlijn), en de
// tiebreak is nodig omdat twee doelpunten in dezelfde minuut anders van volgorde kunnen wisselen —
// dan zou de stand in de lijst niet meer oplopen. Bewust niet de ruwe volgorde van m.events: een
// retroactief toegevoegd doelpunt wordt daar achteraan geplakt en zou de stand doen terugspringen.
function standNaEvent(m, e) {
  if (!m || !e || !Array.isArray(m.events)) return null;
  const kant = ev => ev.type === 'goal_us' || ev.type === 'own_goal_them' ? 'us'
    : ev.type === 'goal_them' || ev.type === 'own_goal' ? 'them'
    : ev.type === 'penalty_us' ? (ev.scored ? 'us' : null)
    : ev.type === 'penalty_them' ? (ev.scored ? 'them' : null)
    : null;
  if (!kant(e)) return null;
  const rij = m.events.map((ev, i) => ({ ev, i }))
    .sort((a, b) => ((a.ev.gameTimeMs ?? 0) - (b.ev.gameTimeMs ?? 0)) || (a.i - b.i));
  let us = 0, them = 0;
  for (const { ev } of rij) {
    const k = kant(ev);
    if (k === 'us') us++; else if (k === 'them') them++;
    if (ev === e || (ev.id && e.id && ev.id === e.id)) return { us, them };
  }
  return null;   // dit event zit niet (meer) in de lijst
}
// Klaar om achter een gebeurtenis te plakken; lege string voor alles wat de stand niet verandert.
// DEZELFDE KANT OP ALS HET SCOREBORD: scoreTxt draait de cijfers om bij een uitwedstrijd (thuisploeg
// vooraan), en een stand die de andere kant op staat dan de eindstand erboven leest als een fout.
function standAchterEvent(m, e) {
  const s = standNaEvent(m, e);
  if (!s) return '';
  return ' · ' + (isAway(m) ? `${s.them}-${s.us}` : `${s.us}-${s.them}`);
}
// De doelpunten van DIT blok alleen. Op het verslag stond enkel de tussenstand, en dat las als de
// score van dat blok — "K2 · 1–1" terwijl er in kwart 2 misschien niets gescoord werd. Dezelfde
// telregels als hierboven, dus één plek om ze te wijzigen.
function scoreInQuarter(m, qNum) {
  const nu = scoreUpToQuarter(m, qNum), voor = scoreUpToQuarter(m, qNum - 1);
  return { us: nu.us - voor.us, them: nu.them - voor.them };
}
// Uitgesloten spelers: wie een rode kaart kreeg (ook de automatische na twee gele, zie
// autoSecondYellow) mag niet meer op het veld komen en mag ook NIET vervangen worden — zijn plaats
// blijft leeg en de ploeg speelt met een man minder. Dat is een spelregel, geen voorkeur: overal
// waar een opstelling, een bank of een wissel iemand het veld op stuurt, hoort dit gecheckt te
// worden. Wordt de kaart weer verwijderd (verkeerd ingegeven), dan valt dit automatisch weg.
// ROOD NA TWEE KEER GEEL (v2.15.0). Tim, 17-10-2026, met het wedstrijdblad van de bond ernaast:
// "nu kunnen we 2 gele ingeven, of een rode, maar het moet een gele zijn die rood wordt."
//
// De app DEED dit al: een tweede gele kaart zet er sinds de audit van 25-08-2026 automatisch een rode
// naast, met `autoSecondYellow` erop (zie logCard). Wat ontbrak, is dat je het nergens kon ZIEN — dat
// merkje werd enkel gebruikt om de twee aan elkaar te koppelen bij het wissen. In de tijdlijn stonden
// een gele en een rode kaart als twee losse dingen, en op het blad van de bond is het één icoon.
//
// Vandaar deze ene vraag, die elke plek stelt die een kaart toont. Géén nieuw soort event: alles wat
// op 'red_card' filtert (de uitsluiting, de speelminuten, de statistieken, de PDF) blijft werken
// zoals het werkte. Een wedstrijd van vóór deze versie heeft dat merkje niet en leest dus gewoon als
// een rode kaart — wat ze toen ook was.
// OOK VOOR DE TEGENSTANDER (v2.15.2, Tim: "voor de tegenstander moet dit ook kunnen als je het
// nummer ingeeft"). Vandaar allebei de soorten hier; de rest van de app merkt er niets van.
function isTweedeGeel(e) { return !!(e && (e.type === 'red_card' || e.type === 'red_card_them') && e.autoSecondYellow); }
function roodWoord(e) { return isTweedeGeel(e) ? 'Rood na twee keer geel' : 'Rode kaart'; }
// WELKE GELE KAARTEN ZIJN OPGEGAAN IN EEN GEEL-ROOD (v2.16.0)?
// Tim, 17-10-2026, met het blad van de bond ernaast: "moet die tweede gele er nog staan, en geteld
// worden?" Op dat blad staat de eerste gele apart en ÍS het geel-rode icoon de tweede — twee regels,
// geen drie. En voor de telling koos hij aan te sluiten bij een schorsingstelling: de uitsluiting
// vervangt de kaarten van die wedstrijd, dus die tweede gele telt niet mee als gele kaart.
//
// GEEN NIEUW VELD EN GEEN MIGRATIE. Dit rekent uit wélke gele kaart bij wélke geel-rode hoort en
// geeft de EVENT-ID'S terug. Er verandert dus niets aan wat er opgeslagen staat, en de wedstrijden
// die er al zijn lezen meteen juist — ook die van vanmiddag.
//
// Welke gele hoort erbij: de LAATSTE van die speler (of dat rugnummer) op of vóór het moment van de
// rode. Elke rode claimt er precies één; door een invoerfout drie gele kaarten laten verdwijnen er
// dus niet stil twee.
//
// LET OP: wat de tweede gele HERKENT (logCard, logCardThem, het merkje op de kaartknop, het
// ontkoppelen bij het wissen) telt bewust de RAUWE gele kaarten. Zou dat hierlangs lopen, dan
// verdween de tweede uit zijn eigen telling en kon er een derde rode bij.
function tweedeGeelIds(m) {
  const uit = new Set();
  const events = (m && m.events) || [];
  for (const r of events) {
    if (!isTweedeGeel(r)) continue;
    const eigen = r.type === 'red_card';
    const soort = eigen ? 'yellow_card' : 'yellow_card_them';
    let beste = null;
    for (const e of events) {
      if (e.type !== soort || uit.has(e.id)) continue;
      if (eigen ? e.playerId !== r.playerId : !(r.oppNumber && e.oppNumber === r.oppNumber)) continue;
      if ((e.gameTimeMs || 0) > (r.gameTimeMs || 0)) continue;
      if (!beste || (e.gameTimeMs || 0) >= (beste.gameTimeMs || 0)) beste = e;
    }
    if (beste) uit.add(beste.id);
  }
  return uit;
}
// IS ER ÉCHT EEN KLOK GELOPEN TIJDENS DEZE WEDSTRIJD (v2.18.0)?
// Tim, 18-10-2026: "live gevolgd mag enkel zijn als er effectief een klok heeft gelopen tijdens die
// wedstrijd, en dus niet als er achteraf enkel een uitslag is ingegeven of de speeltijd enkel is
// binnengekomen via het wedstrijdblad van de RBFA."
//
// `getGameTimeMs(m) > 0` ALLEEN VOLSTAAT NIET, en dat is de val: het wedstrijdblad van de bond zet
// óók blokken met tijden op de wedstrijd (zie de klok van het blad in import-vv.js). Zo'n wedstrijd
// heeft dus speeltijd zonder dat er iemand aan de lijn stond — precies het verschil dat Tim wil zien.
// `klokVanBlad` is het merkje dat die import erop zet.
// Speelminuten uit het PLAN komen hier niet eens in de buurt: die laten de blokken leeg, dus
// getGameTimeMs geeft er nul (zie planMinutenAan).
function echtLiveGevolgd(m) { return !!m && !m.klokVanBlad && getGameTimeMs(m) > 0; }
function uitgeslotenIds(m) {
  return new Set(((m && m.events) || []).filter(e => e.type === 'red_card' && e.playerId).map(e => e.playerId));
}
function isUitgesloten(m, pid) { return !!pid && uitgeslotenIds(m).has(pid); }
// Hoeveel spelers er nog op het veld MOGEN staan: de wedstrijdvorm min de uitsluitingen. Een rode
// kaart betekent een man minder — die plaats mag niet opgevuld worden, ook niet van de bank. Overal
// waar iemand het veld op gezet wordt, hoort dit de bovengrens te zijn en niet de wedstrijdvorm zelf.
function veldPlaatsenNu(m) {
  const vorm = (MATCH_TYPES[m && m.matchType] || MATCH_TYPES['8v8']).field;
  return Math.max(0, vorm - uitgeslotenIds(m).size);
}
// Wie de wedstrijd VERLATEN heeft (naar huis, tweede veld) — een 'injury'-event met soort
// 'vertrokken', zie markLeftField/confirmInjury. Zo iemand is niet `absent`: hij was er wél en
// speelde mee, hij is enkel weg. Zonder deze lijst stond hij daarna bij élk volgend blok onder het
// velddiagram op de bank, alsof hij nog beschikbaar was (gemeld 22-08-2026).
// `voorDeel` = enkel wie al weg was bij de START van dat blok; zelfde tijdvenster als
// playersAtPeriodStart (een pauzegebeurtenis van dat blok hoort erbij). Zonder `voorDeel`: iedereen
// die ooit vertrok.
// `notReturning` (v1.4.0) hoort hier ook thuis: een ernstige blessure waarbij de afgevaardigde
// antwoordde dat de speler NIET meer terugkomt, is voor de rest van de wedstrijd hetzelfde feit als
// een vertrek — hij mag nergens meer opgesteld of ingewisseld worden. Bewust een apart veldje op het
// blessure-event en geen tweede event: in het verslag hoort er één regel te staan ("Ernstige
// blessure · X — komt niet meer terug"), niet twee. Bestaande wedstrijden kennen het veld niet en
// gedragen zich dus exact zoals voordien. Gemeten geval (24-08-2026): een speler ging in kwart 2
// geblesseerd van het veld en stond in kwart 3 zonder één woord weer opgesteld, omdat hij in het
// plan van de trainer stond.
function vertrokkenIds(m, voorDeel) {
  const uit = new Set();
  for (const e of (m && m.events) || []) {
    if (e.type !== 'injury' || !e.playerId) continue;
    if (e.injuryType !== 'vertrokken' && !e.notReturning) continue;
    if (voorDeel != null) {
      if (e.quarterNum == null) continue;
      if (!(e.quarterNum < voorDeel || (e.atBreak && e.quarterNum === voorDeel))) continue;
    }
    uit.add(e.playerId);
  }
  return uit;
}
function isVertrokken(m, pid) { return vertrokkenIds(m).has(pid); }
// Hoeveel speeltijd de ploeg met minder spelers op het veld stond dan er plaatsen zijn (v1.4.0).
// Bewust géén eigen reconstructie van het veld: dat is precies het soort nabouw dat later stil uit
// de pas gaat lopen met de app. In plaats daarvan het verschil tussen wat er MOEST gespeeld worden
// (plaatsen × speeltijd) en wat de app zelf optelt aan speelminuten. Speelde je met méér spelers
// dan plaatsen — dat mag, met waarschuwing — dan is het verschil negatief en geven we 0 terug.
// NIET BIJ EEN KLOK VAN HET WEDSTRIJDBLAD (v1.28.0). Deze berekening vergelijkt plaatsen × speeltijd
// met de som van de speelminuten, en dat klopt alleen wanneer élke speler die meedeed ook in de
// selectie staat. Bij een wedstrijd waarvan de minuten van het blad van de bond komen, is dat niet
// gegarandeerd: een naam die je niet aan een speler koppelde, doet mee op het blad maar zit niet in
// m.players — en dan meldt de app met grote zekerheid "90 min met minder spelers op het veld" terwijl
// er niets aan de hand was. Een echte man minder (rode kaart) staat gewoon bij de gebeurtenissen.
function minutenMetMinderMs(m) {
  if (m && m.klokVanBlad) return 0;
  const veldN = ((MATCH_TYPES[m && m.matchType] || {}).field) || 0;
  const tot = (m && m.quarters && m.quarters.length) ? getGameTimeMs(m) : 0;
  if (!veldN || !tot) return 0;
  try {
    const mins = calcMinutes(m);
    const som = Object.keys(mins).reduce((a, k) => a + ((mins[k] && mins[k].ms) || 0), 0);
    return Math.max(0, veldN * tot - som);
  } catch (e) { return 0; }
}
// ---- Minuut en seintje bij een klaargezette wissel (v1.4.0, gesplitst in v1.9.0) ----
// `vanafMin` = het moment binnen het blok waarop de wissel bedoeld is. Tot v1.9.0 deed dat veld twee
// dingen tegelijk: het legde het moment vast én het bepaalde of je een seintje kreeg. Wie geen
// melding wou, liet het leeg — en dan wist ook de speeltijdberekening het moment niet meer (zie
// planSpeeltijd). Sinds v1.9.0 staat het seintje in een eigen veld: `geenSein: true` voor wie het
// uitzet. Standaard is dus "wel een seintje", en bestaande wissels dragen `geenSein` niet — die
// gedragen zich exact zoals voordien, want mét minuut betekende altijd al "geef een seintje".
// Het blijft een HERINNERING, geen automaat: de wissel gaat pas af wanneer je hem zelf doorvoert.
// DE MINUUT TELT ZOALS DE REST VAN DE APP (Tims keuze, 25-08-2026). `vanafMin` is een minuutNUMMER,
// geen verstreken tijd: minuut 8 loopt van 7:00 tot 7:59 — precies wat gameMin() doet, en dus ook wat
// er in het verslag staat bij een doelpunt op 7:30 ("8'").
// TOT v1.9.0 BETEKENDE HET IETS ANDERS: de melding ging af op 8:00 verstreken, wat volgens de eigen
// telling van de app het begin van minuut 9 is. Dezelfde app noemde hetzelfde moment dus op twee
// plaatsen anders. Bijkomend voordeel van de rechtzetting: het seintje komt nu bij het BEGIN van de
// bedoelde minuut, dus je hebt een volle minuut om een spelonderbreking af te wachten in plaats van
// een melding op het moment dat de wissel al had moeten gebeuren.
// Vertaling naar verstreken tijd staat op één plek: vanafMinStartMs.
function vanafMinStartMin(s) { return Math.max(0, (s && s.vanafMin ? s.vanafMin : 1) - 1); }
// VOOR DE SPEELTIJD: HET MIDDEN VAN DIE MINUUT, NIET HET BEGIN (Tims vaststelling, 25-08-2026).
// Minuut 8 is een interval van 7:00 tot 8:00. Voor het SEINTJE nemen we het begin — dan heb je een
// volle minuut om een spelonderbreking af te wachten. Maar voor de speeltijdverdeling is dat scheef:
// bij een blok van 15 kreeg wie eraf ging 7 minuten en de invaller 8, terwijl je alleen weet dat de
// wissel érgens in minuut 8 valt. Het midden verdeelt dat eerlijk: 7,5 om 7,5.
// Zelfde redenering als bij een wissel zónder minuut, waar we de helft van het blok nemen: als je
// het exacte moment niet weet, is het midden de eerlijkste aanname.
function vanafMinSpeeltijd(s) { return Math.max(0, (s && s.vanafMin ? s.vanafMin : 1) - 0.5); }
function vanafMinChip(s) {
  if (!s || !s.vanafMin) return '';
  // Grijs wanneer er geen seintje bij hoort: de minuut klopt dan wel (en telt mee voor de
  // speeltijd), maar er komt tijdens het spel geen melding. Oranje zou dat wél beloven.
  const kleur = s.geenSein ? 'var(--txt2)' : 'var(--org)';
  return ` <span style="font-size:11px;font-weight:700;color:${kleur}">${s.vanafMin}'</span>`;
}
// Welke klaargezette wissels van het LOPENDE blok hun minuut bereikt hebben. Enkel tijdens het
// spel: in de pauze staat de klok stil en is een herinnering zinloos. Wissels waarvan het seintje
// uitgezet is, komen hier niet in — hun minuut telt enkel voor de speeltijdverdeling.
// Sinds v1.9.6 dragen ook geplande POSITIEWISSELS een minuut en een seintje (Tim bracht die knop
// terug). Ze staan naast elkaar in dezelfde lijsten, dus het zou vreemd zijn dat de ene wél een
// herinnering geeft en de andere niet. `soort` laat de aanroeper zien wat er klaarstaat.
function plannedSubsDue(m) {
  if (!m || m.quarterStatus !== 'running') return [];
  const min = getQElapsed(m) / 60000;
  const rijp = s => s.vanafMin && !s.geenSein && s.quarterNum === m.currentQuarter && min >= vanafMinStartMin(s);
  return [
    ...(m.plannedSubs || []).filter(rijp).map(s => Object.assign({ soort: 'sub' }, s)),
    ...(m.plannedPosSwaps || []).filter(rijp).map(s => Object.assign({ soort: 'swap' }, s)),
  ];
}
// Mag deze speler nu op het veld staan? Afwezig gemarkeerd of uitgesloten: nee.
function magOpHetVeld(m, p) { return !!p && !p.absent && !isUitgesloten(m, p.id); }
// Kan je deze speler NOG opstellen of inwisselen? Bovenop magOpHetVeld: wie de wedstrijd verlaten
// heeft (naar huis, tweede veld) is niet afwezig en niet uitgesloten — hij was er wél en speelde
// mee — maar je kan hem niet meer opstellen. Hij stond zelfs bovenaan elke banklijst, want die
// sorteren op minst gespeeld (gemeld 22-08-2026).
// BEWUST EEN APARTE FUNCTIE, niet in magOpHetVeld: die wordt ook gebruikt om het VERLEDEN te
// tekenen — de bewaarde startopstelling, het plan, de opstelling per blok in het verslag en de PDF.
// Iemand die in het laatste blok vertrok, hoort in de opstelling van blok 1 gewoon te blijven staan.
// `voorDeel` volgt hetzelfde tijdvenster als vertrokkenIds: laat je het weg, dan geldt "ooit
// vertrokken", wat voor het heden het juiste antwoord is (een vertrek in de toekomst bestaat niet).
function magNogMeedoen(m, p, voorDeel) {
  if (!magOpHetVeld(m, p)) return false;
  return !vertrokkenIds(m, voorDeel).has(p.id);
}
function recomputeOnField(m) {
  // Wie als "niet aanwezig" gemarkeerd is, staat nooit op het veld — wat de events ook zeggen.
  // De beginstand hield daar al rekening mee, maar de replay hieronder zette een speler die
  // eerder via een wissel inkwam er stil weer op. Zo stond iemand die al naar huis was na een
  // undoLast (of het verwijderen van een event) opnieuw op het veld én in de wisselmodal.
  const absent = new Set(m.players.filter(p => p.absent).map(p => p.id));
  // Uitgesloten spelers idem: zonder deze set zette een wissel die ná de rode kaart in de events
  // staat hem er stil weer op, en dan speelde de ploeg weer voltallig.
  const uit = uitgeslotenIds(m);
  const on = {}; m.players.forEach(p => on[p.id] = !!p.starting && !p.absent && !uit.has(p.id));
  for (const e of [...m.events].sort((a, b) => a.gameTimeMs - b.gameTimeMs)) {
    if (e.type === 'substitution') { if (e.playerOutId) on[e.playerOutId] = false; if (e.playerInId && !absent.has(e.playerInId) && !uit.has(e.playerInId)) on[e.playerInId] = true; }
    if (e.type === 'red_card' && e.playerId) on[e.playerId] = false;
    if (e.type === 'injury' && e.leavesField && e.playerId) on[e.playerId] = false;
  }
  m.players.forEach(p => p.onField = !!on[p.id]);
}
// Een wedstrijd kent drie toestanden vóór de aftrap: nog geen selectie, wel een selectie maar nog
// geen opstelling, en allebei. Die middelste bestaat sinds v0.30.0: je kan de selectie opslaan
// zonder de spelers al op het veld te zetten. De basisspelers staan dan gewoon in m.players
// (starting), maar zonder plaats (x/y), en de wedstrijd draagt het optionele vlaggetje
// `lineupPending`. Oudere wedstrijden hebben dat veld niet en gelden dus altijd als "opstelling
// ingegeven" — hun gedrag verandert nergens.
function heeftSelectie(m) { return !!(m && m.players && m.players.length); }
function heeftOpstelling(m) {
  if (!heeftSelectie(m)) return false;
  if (m.lineupPending) return false;
  // Terugval voor het geval het vlaggetje ontbreekt: zonder één basisspeler mét plaats is er
  // feitelijk geen opstelling om te tonen.
  return m.players.some(p => p.starting && typeof p.x === 'number');
}
// STAAT ER AL ÉÉN BASISSPELER OP EEN PLEK? (v1.30.0) Bijna hetzelfde als heeftOpstelling, maar zonder
// het `lineupPending`-vlaggetje: hier gaat het puur om de vraag of er al plaatsen INGEVULD zijn.
// Nodig omdat "Startopstelling herplaatsen" blokkeert zodra er wissels gelogd zijn — de posities van
// de aftrap dragen dan de reconstructie van de latere delen. Bij een wedstrijd waarvan de wissels van
// het wedstrijdblad van de bond komen, staat er nog géén enkele plek: dan valt er niets te
// corrumperen en vul je de opstelling voor de eerste keer in. Zie _epMag in live-match.js.
function heeftPlekkenOpHetVeld(m) {
  return !!(m && (m.players || []).some(p => p.starting && typeof p.x === 'number'));
}

// ===================== DATABASE =====================
const DB_NAME = 'voetbal_db', DB_VER = 1;
let db;
function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, DB_VER);
    r.onupgradeneeded = e => {
      const d = e.target.result;
      if (!d.objectStoreNames.contains('matches')) d.createObjectStore('matches', { keyPath: 'id' });
    };
    r.onsuccess = e => res(e.target.result);
    r.onerror = e => rej(e.target.error);
  });
}
function dbAll() {
  return new Promise((res, rej) => {
    const r = db.transaction('matches','readonly').objectStore('matches').getAll();
    r.onsuccess = e => res(e.target.result.sort((a,b) => b.createdAt - a.createdAt));
    r.onerror = e => rej(e.target.error);
  });
}
function dbGet(id) {
  return new Promise((res, rej) => {
    const r = db.transaction('matches','readonly').objectStore('matches').get(id);
    r.onsuccess = e => res(e.target.result);
    r.onerror = e => rej(e.target.error);
  });
}
// `opt.stil` = huishouding, géén bewerking aan het verslag (Tim, 04-10-2026: "als er enkel een
// slotje wordt opgezet, dan is dat niet nodig om dat te melden als laatst bijgewerkt"). Dan blijft
// het stempeltrio hieronder staan zoals het stond.
// DAT STEMPELTJE DOET TWEE DINGEN TEGELIJK, en net daarom is het hier goed om het met rust te laten:
// het voedt de regel "Laatst bewerkt" in het verslag, én het beslist bij het samenvoegen welke kopie
// wint (zie het offline-vangnet in applyCloudMatch). Een slotje niet stempelen betekent dus ook dat
// het geen voorrang krijgt op écht werk van een ander toestel. Het enige wat daarbij verloren kan
// gaan is het slotje zelf, en dat staat er met één tik weer op.
function dbSave(m, opt) {
  if (!(opt && opt.stil)) {
    m.updatedAt = Date.now();
    // WIE ER HET LAATST SCHREEF (v1.9.0). Nodig voor de waarschuwing "er is nog iemand met deze
    // wedstrijd bezig" — zie _andereBeheerder in applyCloudMatch. Bewust een gewoon veld op de
    // wedstrijd en geen aparte aanwezigheidsknoop: dat zou een nieuwe plek in de databank vragen
    // mét eigen rechtenregels, terwijl dit meelift op de schrijfweg die er al is. Oude wedstrijden
    // hebben het veld niet; dan gebeurt er simpelweg niets.
    if (typeof currentUser !== 'undefined' && currentUser && currentUser.uid) m.updatedBy = currentUser.uid;
    // EN ZIJN NAAM ERBIJ (Tim, 04-10-2026: "ik wil als ploegbeheerder zien bij een match wie hem laatst
    // bewerkt heeft en op welk tijdstip"). `updatedBy` hierboven is een gebruikerscode, en die is voor
    // een mens niets: wie ze wil omzetten naar een naam, moet de ledenlijst van de ploeg kunnen lezen —
    // en dat mag een kijker niet. Dus de naam zelf erbij, net als bij `bijgehoudenDoor` (zie
    // startQuarter in live-match.js) en om exact dezelfde reden. Het is meteen de naam van TOEN: wie
    // zich later hernoemt, herschrijft daarmee geen oude wedstrijd.
    // Geen naam gekend (bv. een gast)? Dan blijft het veld weg en toont het scherm enkel het tijdstip.
    const _naam = ((typeof currentUser !== 'undefined' && currentUser && currentUser.displayName) || '').trim();
    if (_naam) m.updatedByNaam = _naam;
  }
  const schrijf = () => new Promise((res, rej) => {
    const r = db.transaction('matches','readwrite').objectStore('matches').put(m);
    r.onsuccess = () => { cloudOnLocalMatchSave(m); res(); };
    r.onerror = e => rej(e.target.error);
  });
  // VÓÓR DE AFTRAP EERST DE VORIGE OPSTELLING BEWAREN (Tim, 11-11-2026: "ik heb net een opstelling
  // ingevuld maar er stond er al een in, en ik wil die terughalen"). Enkel voor een geplande wedstrijd
  // zonder blokken of gebeurtenissen: eens er gespeeld wordt, hangen minuten aan de spelers en is een
  // eenvoudige terugzetting niet meer veilig. Elke andere bewaring loopt zoals altijd meteen door.
  const wacht = !(opt && opt.zonderVorige) && (m.status || 'planned') === 'planned'
    && !(m.quarters || []).length && !(m.events || []).length;
  if (!wacht) return schrijf();
  return _bewaarVorigeOpstelling(m).catch(() => {}).then(schrijf);
}
// ---- Vorige opstelling terugzetten (v2.31.0) ----
// `m.vorigeOpstelling = { at, laatst, door, data }` — ÉÉN vorige versie, optioneel veld: oudere
// wedstrijden en oudere app-versies hebben het niet en lezen het niet. `data` is de selectie en de
// opstelling zoals ze waren (spelers met hun plekken, plan per deel, geplande wissels, formatie).
// Het zit in dbSave zodat elke weg ernaartoe gedekt is: de wizard, de planner, het PSD-blad en de
// import. Wijzigingen kort na elkaar (de planner bewaart per deel tussentijds) behouden de OORSPRONKELIJKE
// versie van voor die bewerking, anders zou je enkel het tussenstapje kunnen terugzetten.
const OPST_VORIGE_VENSTER_MS = 30 * 60000;
function _opstellingSnap(m) {
  const c = {
    players: jclone(m.players || []),
    formation: m.formation || null,
    captainId: m.captainId || null,
    lineupPending: !!m.lineupPending,
    absentPlayers: jclone(m.absentPlayers || []),
  };
  ['plannedLineups', 'plannedSubs', 'plannedPosSwaps'].forEach(k => { c[k] = m[k] ? jclone(m[k]) : null; });
  return c;
}
// Enkel wat bij de opstelling hoort telt: een naam of rugnummer wijzigen maakt geen nieuwe versie.
function _opstellingSig(c) {
  const plek = v => (v === undefined || v === null ? null : v);
  return JSON.stringify([
    (c.players || []).map(p => [p.id, !!p.starting, plek(p.x), plek(p.y), p.posCodeVeld || '']).sort(),
    c.formation, c.plannedLineups, c.plannedSubs, c.plannedPosSwaps,
  ]);
}
async function _bewaarVorigeOpstelling(m) {
  const oud = await dbGet(m.id);
  if (!oud || (oud.status || 'planned') !== 'planned') return;
  const oudSnap = _opstellingSnap(oud);
  if (!oudSnap.players.length) return;          // eerste keer invullen: er valt niets terug te zetten
  if (_opstellingSig(oudSnap) === _opstellingSig(_opstellingSnap(m))) return;
  const nu = Date.now();
  const v = m.vorigeOpstelling || oud.vorigeOpstelling;
  if (v && v.data && v.laatst && nu - v.laatst < OPST_VORIGE_VENSTER_MS) {
    m.vorigeOpstelling = Object.assign({}, v, { laatst: nu });
  } else {
    const naam = ((typeof currentUser !== 'undefined' && currentUser && currentUser.displayName) || '').trim();
    m.vorigeOpstelling = { at: nu, laatst: nu, door: naam, data: oudSnap };
  }
}
function vorigeOpstellingBeschikbaar(m) {
  return !!(m && m.vorigeOpstelling && m.vorigeOpstelling.data && (m.status || 'planned') === 'planned'
    && !(m.quarters || []).length && !(m.events || []).length);
}
function bevestigVorigeOpstelling() {
  const v = match && match.vorigeOpstelling; if (!v) return;
  const wanneer = new Date(v.at).toLocaleString('nl-BE', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  showConfirm(`De opstelling en selectie van vóór ${wanneer}${v.door ? ' (aangepast door ' + v.door + ')' : ''} terugzetten? De opstelling die er nu staat wordt de "vorige" — je kan dus weer wisselen.`,
    herstelVorigeOpstelling, 'Terugzetten');
}
async function herstelVorigeOpstelling() {
  const m = match;
  if (!m || !canManage()) return;
  if (!vorigeOpstellingBeschikbaar(m)) { showToast('Er is geen vorige opstelling om terug te zetten.', 'err'); return; }
  const d = m.vorigeOpstelling.data;
  const nu = _opstellingSnap(m);
  m.players = jclone(d.players);
  if (d.formation) m.formation = d.formation;
  m.captainId = d.captainId || null;
  m.absentPlayers = jclone(d.absentPlayers || []);
  if (d.lineupPending) m.lineupPending = true; else delete m.lineupPending;
  ['plannedLineups', 'plannedSubs', 'plannedPosSwaps'].forEach(k => { if (d[k]) m[k] = jclone(d[k]); else delete m[k]; });
  // Wisselen: de opstelling die je net verving wordt de "vorige". `laatst: 0` zodat een volgende
  // wijziging een nieuwe versie maakt in plaats van deze samen te voegen.
  const naam = ((typeof currentUser !== 'undefined' && currentUser && currentUser.displayName) || '').trim();
  m.vorigeOpstelling = { at: Date.now(), laatst: 0, door: naam, data: nu };
  await dbSave(m, { zonderVorige: true });
  closeModal(); render();
  showToast('Vorige opstelling teruggezet.', 'ok');
}
function dbDel(id) {
  // Eerst de wedstrijd lezen: de rijen van het speler-object moeten weten van wie ze weg moeten.
  return dbGet(id).catch(() => null).then(oud => new Promise((res, rej) => {
    const r = db.transaction('matches','readwrite').objectStore('matches').delete(id);
    r.onsuccess = () => { cloudOnLocalMatchDelete(id, oud); res(); };
    r.onerror = e => rej(e.target.error);
  }));
}
// Lokaal schrijven ZONDER naar de cloud te pushen (gebruikt door de cloud-listener zelf).
function dbPutLocal(m) {
  return new Promise((res, rej) => {
    const r = db.transaction('matches','readwrite').objectStore('matches').put(m);
    r.onsuccess = () => res();
    r.onerror = e => rej(e.target.error);
  });
}
function dbDelLocal(id) {
  return new Promise((res, rej) => {
    const r = db.transaction('matches','readwrite').objectStore('matches').delete(id);
    r.onsuccess = () => res();
    r.onerror = e => rej(e.target.error);
  });
}
// Wist alle lokaal gecachte ploeg-/wedstrijddata van dit toestel — nodig bij afmelden en
// accountverwijdering, anders blijft op een gedeeld/geleend toestel de volledige
// wedstrijdgeschiedenis, spelerslijst en clublogo staan voor de volgende gebruiker.
// Puur cosmetische toestelvoorkeuren (donkere modus, aftel-toggle, ...) blijven bewust staan
// — dat is geen persoons-/ploeggebonden data. Enkel lokaal (clear(), geen cloud-echo): de
// cloud-data van andere leden mag hierdoor niet verdwijnen.
async function clearLocalDeviceData(uid) {
  try {
    if (db) await new Promise(res => {
      const tx = db.transaction('matches', 'readwrite');
      tx.objectStore('matches').clear();
      tx.oncomplete = res; tx.onerror = res;
    });
  } catch (e) {}
  ['voetbal_teams_v2', 'voetbal_tournaments', 'voetbal_club_name', 'voetbal_club_logo',
   'voetbal_theme', 'voetbal_teamNames', 'voetbal_teamClubIds', 'voetbal_teamClubLogos', 'voetbal_setup_done',
   'voetbal_last_backup', 'voetbal_adminRequested', 'voetbal_adminApprovedSeen', 'voetbal_activeTeamId']
    .forEach(k => localStorage.removeItem(k));
  // Ook de per-ploeg roostercaches: die horen bij de vorige gebruiker.
  try {
    Object.keys(localStorage).filter(k => k.indexOf('voetbal_roster_') === 0).forEach(k => localStorage.removeItem(k));
  } catch (e) {}
  // En de bewaarde carrières van gekoppelde spelers (Mijn spelers, v3.0.4): gegevens over een kind, bij de
  // vorige gebruiker horen ze niet op dit toestel te blijven staan.
  try {
    Object.keys(localStorage).filter(k => k.indexOf('voetbal_carriere_') === 0).forEach(k => localStorage.removeItem(k));
  } catch (e) {}
  rosterTeamId = null; rosterLoaded = false;
  teamClubIds = {}; teamClubLogos = {};
  if (uid) localStorage.removeItem('voetbal_userTeams_' + uid);
  if (uid) localStorage.removeItem('voetbal_teamOrder_' + uid); // ploeg-id's van de vorige gebruiker
}

// ===================== CLOUD SYNC (Firebase) =====================
// Multi-ploeg model: elke ploeg is een eigen afgeschermde ruimte in Firebase.
// Beheerder (admin) kan schrijven, kijkers (viewer) kunnen alleen lezen.
// Toegang via uitnodigingscode per ploeg.
const FB_CONFIG = {
  apiKey: "AIzaSyByL7E3q7YH0hinfI7xRLl_QXHCZG4QywE",
  authDomain: "matchdelegate-v2.firebaseapp.com",
  databaseURL: "https://matchdelegate-v2-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "matchdelegate-v2",
  storageBucket: "matchdelegate-v2.firebasestorage.app",
  messagingSenderId: "950872304129",
  appId: "1:950872304129:web:e9d5b1e03a41bd9d9bae00"
};

let cloudReady = false, isAdmin = false, fbdb = null, fbauth = null;
let isGuest = false;       // anoniem ingelogde gast (beperkte toegang)
let viewerMode = false;    // beheerder kijkt als kijker (tijdelijk)
let activeTeamId = null;   // welke ploeg is actief
let currentUser = null;    // ingelogde Firebase user
let userTeams = {};        // { teamId: 'admin'|'viewer' }
let teamListeners = [];    // actieve Firebase .on() listeners
let knownLiveMatchIds = new Set(); // bijhouden welke matches al als 'live' gekend zijn
let teamNames = {};                // { teamId: naam } cache voor ploegselect
// Sentinel voor "we kennen de naam van de actieve ploeg nog niet" — NOOIT terugvallen op
// 'all' (ongefilterd) in loadHome()/loadMatches(), want de lokale matches-cache bevat
// wedstrijden van elke ploeg die ooit op dit toestel geopend werd. Deze waarde matcht
// bewust geen enkele echte m.teamName, dus toont tijdelijk niets i.p.v. een andere ploeg.
const UNKNOWN_TEAM_FILTER = '__unknown_team__';
let knownScores = {};              // { matchId: { us, them } } voor doelpunt-detectie
let ownerUid = null;       // uid van de maker/eigenaar (uniek, vastgelegd in /owner)
let isOwner = false;       // is de huidige gebruiker de eigenaar?
let isApprovedAdmin = false; // mag deze gebruiker ploegen aanmaken (eigenaar of goedgekeurd)?
let pendingAdminCount = 0; // aantal openstaande beheerdersaanvragen (enkel voor eigenaar)
let pendingCoAdminCount = 0; // openstaande ploegbeheer aanvragen voor actieve ploeg
let maintenanceActive = false; // is onderhoudsmodus actief?
// Clubmodel (fase 2): een club groepeert meerdere ploegen; de clubbeheerder beheert ze.
let myClubs = {};          // { clubId: 'admin' } — clubs die deze gebruiker beheert
let activeClubId = null;   // clubId van de actieve ploeg (afgeleid uit teams/{id}/info/clubId)
let activeClubName = '';   // gedenormaliseerde clubnaam van de actieve ploeg (teams/{id}/info/clubName)
let activeClubLogo = '';   // gedenormaliseerd clublogo (data-URI) van de actieve ploeg (teams/{id}/info/clubLogo)
let isClubAdmin = false;   // is de huidige gebruiker clubbeheerder van de actieve ploeg's club?
let activeStatsPublic = {}; // { sectieKey: bool } — welke statistieksecties de beheerder publiek zette (teams/{id}/info/statsPublic)
let teamClubNames = {};    // { teamId: clubName } — cache voor groepering op het ploegkeuzescherm
// { teamId: clubId } — nodig om isClubAdmin (myClubs[clubId]) SYNCHROON te kunnen bepalen bij het
// selecteren van een ploeg. Voordien hing dat volledig aan de info-fetch: liep die in een timeout,
// dan bleef een clubbeheerder-niet-ploeglid stil kijker tot een herstart. Bewaard in localStorage,
// zelfde patroon als voetbal_teamNames.
let teamClubIds = {};
function loadTeamClubIds() {
  try { const c = JSON.parse(localStorage.getItem('voetbal_teamClubIds') || '{}'); for (const k in c) if (!teamClubIds[k]) teamClubIds[k] = c[k]; } catch (e) {}
}
function rememberTeamClubId(teamId, clubId) {
  if (!teamId) return;
  if (clubId) teamClubIds[teamId] = clubId; else delete teamClubIds[teamId];
  try { localStorage.setItem('voetbal_teamClubIds', JSON.stringify(teamClubIds)); } catch (e) {}
}
// { teamId: clubLogo } — cache clublogo per ploeg (ploegkeuzescherm én de PDF's). Bewaard in
// localStorage, zelfde patroon als voetbal_teamClubIds en om dezelfde reden: activeClubLogo komt
// uit de info-fetch van fetchTeamInfo, en die kan op traag 4G in zijn timeout lopen of offline
// helemaal mislukken. Zonder deze cache droeg een PDF die je aan het veld maakte (typisch het
// wedstrijdplan, vlak na het openen van de app) géén clublogo, terwijl hetzelfde document thuis
// op wifi het wél had. Logo's zijn data-URI's van ±88 KB; bij een volle opslag valt deze cache
// terug op enkel de actieve ploeg (zie rememberTeamClubLogo).
let teamClubLogos = {};
function loadTeamClubLogos() {
  try { const c = JSON.parse(localStorage.getItem('voetbal_teamClubLogos') || '{}'); for (const k in c) if (!teamClubLogos[k]) teamClubLogos[k] = c[k]; } catch (e) {}
}
function rememberTeamClubLogo(teamId, logo) {
  if (!teamId) return;
  if (logo) teamClubLogos[teamId] = logo; else delete teamClubLogos[teamId];
  try { localStorage.setItem('voetbal_teamClubLogos', JSON.stringify(teamClubLogos)); }
  catch (e) {
    // Opslag vol (meerdere ploegen × ±88 KB): dan liever enkel het logo van deze ploeg bewaren
    // dan de hele cache verliezen. Het geheugen houdt de andere deze sessie nog wel.
    try { localStorage.setItem('voetbal_teamClubLogos', JSON.stringify(logo ? { [teamId]: logo } : {})); } catch (e2) {}
  }
}
let archivedTeams = {};    // { teamId: true } — gearchiveerde ploegen (verborgen uit de actieve lijsten)

function cloudAvailable() { return typeof firebase !== 'undefined'; }
function jclone(o) { return JSON.parse(JSON.stringify(o)); }

function teamRef(path) {
  if (!fbdb || !activeTeamId) return null;
  return fbdb.ref('teams/' + activeTeamId + (path ? '/' + path : ''));
}
// Notities apart van "matches" (zie database.rules.json): enkel beheerders mogen dit pad lezen,
// zodat kijkers/gasten notities niet via Firebase kunnen inzien, ook niet buiten de UI om.
function notesRef(path) {
  if (!fbdb || !activeTeamId) return null;
  return fbdb.ref('teamNotes/' + activeTeamId + (path ? '/' + path : ''));
}

let fbConnected = null; // null = nog onbekend, true/false = echte verbindingsstatus
let _fbOoitVerbonden = false; // was er al eens verbinding? (onderscheidt "herstel" van "eerste keer")
// PAS NA EEN TIJDJE "OFFLINE" ZEGGEN (v1.9.4). `.info/connected` gaat bij Firebase op false bij ELKE
// onderbreking van de verbinding — ook bij een hik van een seconde, en daarna herstelt hij zichzelf.
// Voor het bolletje op het wedstrijdscherm is dat prima: dat is een klein signaal dat mag flikkeren.
// Maar sinds v1.9.0 hangt ook de oranje balk op het startscherm eraan, en die verscheen daardoor bij
// elke korte hik. Tim meldde terecht dat hij "nogal veel" offline te zien kreeg.
// De banner volgt daarom een BEVESTIGDE toestand: de verbinding moet een aantal seconden weg blijven.
// Sinds 29-08-2026 geldt dat óók voor wat het toestel zelf over zijn netwerk zegt — dat sloeg de
// wachttijd voordien over, en dat was precies waarom de klacht terugkwam. Zie _offlineHerzie.
let fbOfflineBevestigd = false;
let _fbOfflineTimer = null;
const FB_OFFLINE_DREMPEL_MS = 8000;
// EEN KOUDE START MAG LANGER DUREN (29-08-2026). Firebase meldt bij het opstarten éérst "niet
// verbonden" en begint dan pas de lijn op te bouwen. Met één drempel van acht seconden verscheen
// de balk dus tijdens het gewone opstarten, terwijl er niets aan de hand was. Zolang er nog nooit
// verbinding geweest is, geldt daarom een ruimere marge.
const FB_OFFLINE_START_MS = 20000;
// Is er op DIT moment iets mis? Beide signalen tellen mee: de databank (.info/connected) en wat het
// toestel zelf over zijn netwerk zegt. `fbConnected === null` betekent "nog niets gehoord" en is
// bewust géén storing — dat is precies de toestand vlak na het opstarten.
function _offlineNu() { return fbConnected === false || navigator.onLine === false; }
function _zetOfflineBevestigd(v) {
  if (fbOfflineBevestigd === v) return;
  fbOfflineBevestigd = v;
  if (view === 'home') render();
}
// HET ENIGE PUNT WAAR DE BALK AAN- EN UITGAAT (29-08-2026). Voordien had elk signaal zijn eigen weg:
// de databank liep via de drempel hierboven, maar `navigator.onLine` werd rechtstreeks in de banner
// uitgelezen en sloeg die drempel dus over. Eén hik van het toestel — wifi naar 4G, een seconde
// niets — zette de balk meteen aan, precies de klacht die met v1.9.4 opgelost had moeten zijn.
// Tim meldde ze op 29-08-2026 opnieuw. Beide signalen lopen nu door dezelfde wachttijd.
function _offlineHerzie() {
  if (!_offlineNu()) {
    // Weer goed: meteen weg. Op goed nieuws hoeft niemand te wachten.
    if (_fbOfflineTimer) { clearTimeout(_fbOfflineTimer); _fbOfflineTimer = null; }
    _zetOfflineBevestigd(false);
    return;
  }
  if (_fbOfflineTimer || fbOfflineBevestigd) return;   // al aan het aftellen, of al gemeld
  const ms = _fbOoitVerbonden ? FB_OFFLINE_DREMPEL_MS : FB_OFFLINE_START_MS;
  _fbOfflineTimer = setTimeout(() => {
    _fbOfflineTimer = null;
    if (_offlineNu()) _zetOfflineBevestigd(true);
  }, ms);
}
// Laatste wijziging van een ánder toestel op een lopende wedstrijd: {matchId, when}. Gevuld door
// applyCloudMatch, uitgelezen door het livescherm (andereBeheerderActief). Bewust niet bewaard —
// het gaat over "nu, tijdens deze wedstrijd", niet over de geschiedenis.
let _andereBeheerder = null;
// Hoe lang na de laatste vreemde wijziging de melding blijft staan. Vijf minuten: lang genoeg om
// een blok te overbruggen waarin de ander even niets doet, kort genoeg om vanzelf te verdwijnen
// zodra hij gestopt is — zonder dat er iets weg te klikken valt.
const ANDERE_BEHEERDER_MS = 5 * 60000;
function andereBeheerderActief(m) {
  if (!m || !_andereBeheerder || _andereBeheerder.matchId !== m.id) return false;
  return (Date.now() - _andereBeheerder.when) < ANDERE_BEHEERDER_MS;
}
function cloudInit() {
  if (!cloudAvailable()) return;
  try {
    firebase.initializeApp(FB_CONFIG);
    fbdb = firebase.database();
    fbauth = firebase.auth();
    cloudReady = true;
    fbauth.onAuthStateChanged(onAuthChanged);
    // Verbindingsstatus voor het sync-dotje op het live-scherm (SDK is lokaal, dus
    // "SDK geladen" zegt niets meer over echte connectiviteit).
    fbdb.ref('.info/connected').on('value', s => {
      fbConnected = !!s.val();
      const d = document.getElementById('sync-dot');
      if (d) {
        d.className = 'sync-dot ' + (fbConnected ? 'on' : 'off');
        d.title = fbConnected ? 'Gesynchroniseerd met de cloud' : 'Offline — wijzigingen syncen zodra er verbinding is';
      }
      // De banner op het startscherm volgt de BEVESTIGDE toestand, niet elke hik — zie
      // fbOfflineBevestigd hierboven. Terug verbonden: meteen weg, want dan is er goed nieuws te
      // melden en hoeft niemand daarop te wachten.
      // TERUG verbonden → het aanwezigheidsbriefje opnieuw neerleggen. De afspraak "ruim dit op als
      // de lijn wegvalt" is bij het wegvallen zelf verbruikt, dus zonder dit staat er na de eerste
      // hik niets meer en verdwijnt dit toestel bij de volgende onderbreking niet meer uit de lijst.
      // Meteen ook de kans om het opnieuw te proberen als de regels intussen gepubliceerd zijn, en
      // presenceStart() i.p.v. enkel schrijven omdat met de laag ook het levensteken stilviel.
      // Enkel bij een HERSTEL: de allereerste verbinding handelt onAuthChanged af, en anders zou
      // elke app-start hetzelfde twee keer wegschrijven.
      const presHerstel = _fbOoitVerbonden;
      if (fbConnected) _fbOoitVerbonden = true;
      _offlineHerzie();
      if (fbConnected && presHerstel && currentUser) { _presUit = false; presenceStart(); }
    });
    // Klokverschil met de server. De aanwezigheidslijst vergelijkt tijdstempels die de SERVER zette
    // met de klok van dit toestel; zonder deze correctie zou een telefoon die verkeerd staat de hele
    // lijst als "verlopen" of juist als eeuwig online zien.
    fbdb.ref('.info/serverTimeOffset').on('value', s => { fbTijdVerschil = Number(s.val()) || 0; });
  } catch (e) { cloudReady = false; }
}

// ===================== AANWEZIGHEID =====================
// "Hoeveel mensen hebben de app nu open, en hoeveel volgen er een wedstrijd?" (Tims vraag,
// 29-08-2026). Er bestaat geen afsluitknop, en een browser die dichtgaat meldt zich niet af — het
// enige betrouwbare signaal is dat de VERBINDING wegvalt. Firebase kan dat zelf afhandelen: je legt
// vooraf vast wat er moet gebeuren zodra de lijn dood is (onDisconnect), en de server voert dat uit.
// Ook bij een lege batterij, een tunnel of een afgeknepen tabblad.
//
// WAT ER IN DE DATABANK KOMT — presence/<ploeg>/<uid>/<sessie>:
//   t = tijdstip van het laatste levensteken (servertijd), m = de wedstrijd die open staat,
//   l = staat die wedstrijd live, r = de rol (beheerder/kijker/gast).
// BEWUST GEEN NAAM. Een ploegbeheerder mag deze tak van zijn eigen ploeg lezen (daar hangt de
// volgersteller op het wedstrijdscherm aan), en die hoeft niet te weten wie er meekijkt — dat zijn
// ouders. Enkel de eigenaar zet er in zijn overzicht namen bij, via de gebruikersindex die hij toch
// al mag lezen.
//
// TELLEN GEBEURT PER PERSOON, NIET PER BRIEFJE. Twee tabbladen zijn één persoon, en na een herlaad-
// beurt blijft het oude briefje nog tot ongeveer een minuut staan (zo lang duurt het voor de server
// een gesloten socket opmerkt). Per sessie tellen zou dus structureel te hoog uitkomen.
const PRESENCE_HB_MS = 60000;        // levensteken: hoe vaak het tijdstip ververst wordt
const PRESENCE_VERS_MS = 180000;     // ouder dan dit telt niet meer mee (vangnet als onDisconnect faalt)
const PRESENCE_GEEN_PLOEG = '_geen'; // aangemeld, maar nog geen ploeg gekozen
let _presSessie = null;              // id van déze app-instantie (nieuw bij elke herlaadbeurt)
let _presRef = null;                 // waar dit toestel op dit moment ingeschreven staat
let _presTeam = null;
let _presTimer = null;
let _presSig = '';                   // laatst weggeschreven toestand, om nutteloze writes te sparen
let fbTijdVerschil = 0;              // klok van de server t.o.v. deze telefoon (.info/serverTimeOffset)
// ZOLANG DE REGELS NIET GEPUBLICEERD ZIJN, HOUDT DIT ZICH STIL. Het bestand database.rules.json
// gaat mee in de repo, maar Tim publiceert het met de hand in de Firebase-console — de app moet dus
// werken zonder. Firebase schrijft bij élke geweigerde poging zelf een waarschuwing in de console
// (dat kan een .catch() niet tegenhouden), en met een levensteken per minuut zou dat een gestage
// stroom worden. Eén weigering volstaat om te weten dat het nog niet aanstaat: daarna zwijgt de
// hele laag tot de volgende herverbinding of app-start.
let _presUit = false;
function presenceFout(e) {
  if (e && (e.code === 'PERMISSION_DENIED' || /permission/i.test(e.message || ''))) {
    _presUit = true;
    if (_presTimer) { clearInterval(_presTimer); _presTimer = null; }
  }
}

// Servertijd benaderd op dit toestel. De verse-drempel hierboven vergelijkt tijdstempels die de
// SERVER zette; een telefoon die tien minuten voorloopt zou anders iedereen als "weg" zien.
function presenceNu() { return Date.now() + fbTijdVerschil; }

// Wat dit toestel op dit moment aan het doen is. `view` en `match` staan in views-account.js, dat
// later laadt — op het moment dat deze functie draait, bestaan ze (nooit vanuit de top-level van
// dit bestand aanroepen).
function presenceGegevens() {
  const opWedstrijd = (view === 'live' || view === 'prep' || view === 'detail') && match;
  return {
    t: firebase.database.ServerValue.TIMESTAMP,
    m: opWedstrijd ? match.id : null,
    l: !!(opWedstrijd && match.status === 'live'),
    r: isGuest ? 'guest' : (isAdmin ? 'admin' : 'viewer'),
  };
}
function presenceSchrijf(force) {
  if (!cloudReady || !fbdb || !currentUser || _presUit) return;
  const team = activeTeamId || PRESENCE_GEEN_PLOEG;
  const g = presenceGegevens();
  const sig = team + '|' + (g.m || '') + '|' + g.l + '|' + g.r;
  // Van ploeg gewisseld: eerst het oude briefje weg, anders sta je in twee ploegen tegelijk online.
  if (_presRef && _presTeam !== team) presenceWeg();
  if (!force && _presRef && sig === _presSig) return; // niets veranderd → geen schrijfbeurt
  if (!_presSessie) _presSessie = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  _presSig = sig; _presTeam = team;
  try {
    const ref = fbdb.ref('presence/' + team + '/' + currentUser.uid + '/' + _presSessie);
    _presRef = ref;
    // Elke keer opnieuw vastleggen: een onDisconnect vervalt nadat hij afgegaan is, en na een
    // herverbinding moet de afspraak er weer staan.
    ref.onDisconnect().remove().catch(() => {});
    ref.set(g).catch(presenceFout);   // regels nog niet gepubliceerd → de laag legt zichzelf stil
  } catch (e) {}
}
function presenceWeg() {
  const r = _presRef;
  _presRef = null; _presTeam = null; _presSig = '';
  if (!r) return;
  try { r.onDisconnect().cancel().catch(() => {}); r.remove().catch(() => {}); } catch (e) {}
}
function presenceStart() {
  presenceSchrijf(true);
  schrijfLastSeen();
  schrijfGebruik();
  if (_presTimer) clearInterval(_presTimer);
  // Zelfde ritme voor de teller op het wedstrijdscherm: een briefje dat verloopt zonder dat de
  // server iets stuurt (toestel hard afgezet), verdwijnt zo vanzelf uit het getal. Het gebruiks-
  // briefje hangt aan hetzelfde ritme, maar schrijft enkel bij een nieuwe dag of een nieuw bezoek.
  _presTimer = setInterval(() => { presenceSchrijf(true); schrijfGebruik(); updateVolgersBadge(); }, PRESENCE_HB_MS);
}
function presenceStop() {
  if (_presTimer) { clearInterval(_presTimer); _presTimer = null; }
  presenceWeg();
}
// LAATST ACTIEF. Een momentopname zegt niets als je 's avonds kijkt; deze datum wel. Eén getal per
// account, geschreven bij het openen van de app. Gasten hebben geen account en horen hier niet:
// hun anonieme uid verandert bij elke installatie en zou de lijst vervuilen met wegwerp-accounts.
function schrijfLastSeen() {
  if (!fbdb || !currentUser || isGuest || _presUit) return;
  try { fbdb.ref('lastSeen/' + currentUser.uid).set(firebase.database.ServerValue.TIMESTAMP).catch(presenceFout); } catch (e) {}
}

// ===================== GEBRUIKSCIJFERS =====================
// "Hoeveel mensen gebruiken de app, en hoe vaak?" (Tim, 29-08-2026). "Laatst actief" hierboven
// bewaart één getal per account: het LAATSTE moment. Daarmee kan je tellen hoeveel accounts er deze
// week nog binnenkwamen, maar niet hoe VAAK, en gasten staan er bewust niet in. Voor sessies is er
// dus een tweede, even klein briefje nodig.
//
// WAT ER IN DE DATABANK KOMT — usage/<dag>/<soort>/<uid>/<sessie> = tijdstip (servertijd):
//   dag    = 2026-08-29, de dag zoals dit toestel ze kent (het publiek zit in één tijdzone)
//   soort  = 'a' voor een account, 'g' voor een gast. APART GEHOUDEN, en niet uit preutsheid: een
//            gast krijgt bij elke installatie een nieuw wegwerp-account, dus dat cijfer is wolliger
//            dan dat van de echte accounts. Bij elkaar optellen zou het geheel onbetrouwbaar maken.
//   sessie = één bezoek. Verder GEEN naam, geen ploeg, geen wedstrijd: dit is een teller, geen
//            logboek van wie wat deed.
// Uniek tellen doe je dan met een Set over de uid's (bezoekers) en een Set over de sessie-id's
// (sessies). Er hoeft dus nooit iets verhoogd of opgeteld te worden — dat zou mislopen zodra twee
// toestellen tegelijk schrijven, en het zou de cijfers stilletjes scheeftrekken.
//
// WAT IS ÉÉN SESSIE? Een bezoek, niet een laadbeurt van de pagina. Het id blijft in dít toestel
// bewaard en wordt hergebruikt zolang er niet langer dan een halfuur stilte was. Herladen, of even
// naar een andere app en terug, telt dus niet als een nieuw bezoek; morgen weer openen wel.
//
// Loopt een sessie over middernacht, dan komt er op de tweede dag een briefje bij met HETZELFDE
// sessie-id. "Sessies vandaag" klopt daardoor voor beide dagen, en over een week telt ze één keer.
const GEBRUIK_STIL_MS = 30 * 60000;    // zoveel stilte → het volgende bezoek is een nieuwe sessie
const GEBRUIK_DAGEN = 30;              // hoe ver het overzicht terugkijkt
// (Hier stond GEBRUIK_BEWAAR_DAGEN = 45: dagen ouder dan dat werden opgeruimd. Sinds v2.17.2 wordt
// er niets meer weggegooid — zie de uitleg bij opkuisGebruik in views-account.js.)
// Zelfde stilhoud-truc als bij de aanwezigheid hierboven: zolang de regels niet gepubliceerd zijn,
// weigert de databank elke schrijfbeurt én schrijft ze daar zelf een waarschuwing bij. Eén weigering
// volstaat om te weten dat het nog niet aanstaat; daarna zwijgt deze laag tot de volgende app-start.
let _gebruikUit = false;
let _gebruikPad = '';                  // laatst weggeschreven briefje, om nutteloze writes te sparen
function gebruikFout(e) {
  if (e && (e.code === 'PERMISSION_DENIED' || /permission/i.test(e.message || ''))) _gebruikUit = true;
  else _gebruikPad = '';               // gewone fout: bij het volgende levensteken opnieuw proberen
}
function gebruikDag(ts) {
  const d = new Date(ts), p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
// Het id van het huidige bezoek. Elke aanroep schuift de stilteklok op, dus zolang de app open staat
// (het levensteken tikt elke minuut) blijft het bezoek hetzelfde.
function gebruikSessie() {
  const nu = Date.now();
  let s = null;
  try { s = JSON.parse(localStorage.getItem('voetbal_sessie') || 'null'); } catch (e) {}
  if (!s || !s.id || !(nu - Number(s.t) < GEBRUIK_STIL_MS)) {
    s = { id: 's' + nu.toString(36) + Math.random().toString(36).slice(2, 8) };
  }
  s.t = nu;
  try { localStorage.setItem('voetbal_sessie', JSON.stringify(s)); } catch (e) {}
  return s.id;
}
// DE EIGENAAR TELT NIET MEE BIJ DE DADEN (Tim, 17-10-2026: "je moet mijn eigen gebruik als eigenaar
// niet meetellen in de cijfers"). Hij is de enige die deze cijfers leest, en hij opent de app het
// vaakst van iedereen — vooral tijdens het bouwen en testen. Zijn eigen gangen zouden elke lijn
// kleuren: elke ploeg waar hij even binnenkijkt lijkt actief, en de grafiek toont zijn werkdagen in
// plaats van die van de club.
//
// MAAR WÉL IN DE BEZOEKERSTELLER BOVENAAN (Tim, zelfde dag: "ik wil wel nog in die algemene
// gebruikscijfers staan die bovenaan staan, daar word ik toch maar als één unieke gebruiker geteld").
// Klopt: daar is hij één account van de zoveel, en dat vertekent niets. Daarom blijft `usage`
// gewoon schrijven en valt enkel `daden` weg. De scheidingslijn loopt dus niet door het
// wegschrijven, maar door WELKE tak.
//
// TWEE SLOTEN op die dadentak, met opzet. Hier wordt er niets meer weggeschreven, en bij het TELLEN
// valt zijn uid er nog eens uit (zie loadGebruikView). Dat tweede is wat telt: zijn briefjes van vóór
// deze versie staan er nog, en vlak na het aanmelden is nog niet geweten wie de eigenaar is — een
// briefje van die seconde glipt er anders alsnog door. Vandaar ook ownerUid naast isOwner.
function benIkDeEigenaar() {
  return !!(currentUser && (isOwner || (ownerUid && ownerUid === currentUser.uid)));
}
function schrijfGebruik() {
  if (!cloudReady || !fbdb || !currentUser || _gebruikUit) return;
  schrijfDaad('open');
  const pad = 'usage/' + gebruikDag(presenceNu()) + '/' + (isGuest ? 'g' : 'a')
    + '/' + currentUser.uid + '/' + gebruikSessie();
  if (pad === _gebruikPad) return;     // zelfde dag, zelfde bezoek → er valt niets nieuws te melden
  _gebruikPad = pad;
  try { fbdb.ref(pad).set(firebase.database.ServerValue.TIMESTAMP).catch(gebruikFout); } catch (e) {}
}

// ===================== WIE DOET WAT, PER DAG (v2.13.0) =====================
// De teller hierboven zegt HOEVEEL mensen de app openden. Ze zegt niet of iemand daarna ook een
// wedstrijd opende, en ze kent de ploeg niet — dus "welke ploegen gebruiken de app wekelijks, en
// waar neemt het gebruik af" is er niet uit te halen. Dat is precies wat Tim op 17-10-2026 vroeg,
// naar aanleiding van het meedenken van een vriend. Vandaar een TWEEDE briefje, met bewust andere
// afspraken dan de teller hierboven:
//
//   daden/<dag>/<daad>/<ploegId>/<uid> = { t: tijdstip, n: ploegnaam, r: rol }
//
// WAT ER WÉL IN STAAT, en waarom dat verdedigbaar is:
//   ploegId/n  de ploeg, niet de persoon en al zeker niet een kind. Zonder dit is de vraag "welke
//              ploegen gebruiken de app" niet te beantwoorden; dát is de hele vraag. De ploeg staat
//              als id in het pad (veilige sleutel) en als naam in de waarde, zodat het overzicht
//              leesbaar is zonder elke ploeg apart te moeten opzoeken.
//   r          de rol in één letter (zie gebruikRol). Nodig om "wie geeft er iets in" te kunnen
//              onderscheiden van "wie kijkt mee" — zonder dat is een kijker die niets ingeeft niet
//              te onderscheiden van een beheerder die niets ingeeft, en dat is een ander verhaal.
// WAT ER NIET IN STAAT: geen naam van een persoon, geen wedstrijd, geen speler, geen scherm, geen
// tijdstip van elke tik. Dit blijft een teller met twee kolommen erbij, geen logboek.
//
// ÉÉN BRIEFJE PER PERSOON PER DAAD PER DAG, niet per keer. Zo telt het MENSEN ("hoeveel
// verschillende mensen openden deze week een wedstrijd") en groeit de tak niet mee met hoe vaak
// iemand tikt. Tellen gaat met een Set over de uid's: er hoeft nooit iets verhoogd te worden — zie
// dezelfde redenering bij de teller hierboven.
//
// Wie op één dag bij twee ploegen werkt, krijgt onder elke ploeg een briefje. Dat is de bedoeling:
// hij is die dag in allebei actief geweest.
// (Ook DAAD_BEWAAR_DAGEN is weg sinds v2.17.2: er wordt niets meer opgeruimd. De maandweergave
// kijkt nog altijd 400 dagen terug — dat is hoe ver ze TOONT, niet hoe lang er bewaard wordt.)
// De vijf momenten. De volgorde is die van de trechter op het scherm: van "app open" naar "zelf iets
// ingegeven". Een daad erbij is één regel hier plus één aanroep van schrijfDaad.
const DADEN = {
  open:      'App geopend',
  wedstrijd: 'Wedstrijd geopend',
  verslag:   'Verslag bekeken',
  live:      'Live gevolgd',
  uitslag:   'Uitslag ingegeven',
};
const _daadGedaan = new Set();         // wat dit toestel vandaag al gemeld heeft (dag/daad/ploeg)
// De rol in één letter. Eigenaar vóór clubbeheerder vóór ploegbeheerder: wie meer mag, telt als het
// hoogste wat hij is, net zoals de app zelf zijn rechten bepaalt.
function gebruikRol() {
  if (isGuest) return 'g';
  // Een eigenaar schrijft enkel nog een briefje voor een ploeg waar hij zelf beheerder is (zie
  // schrijfDaad), en daar werkt hij als ploegbeheerder: zo staat hij niet als 'eigenaar' bij de rollen.
  if (isOwner) return (activeTeamId && (userTeams || {})[activeTeamId] === 'admin') ? 'b' : 'e';
  if (isClubAdmin) return 'c';
  if (isAdmin) return 'b';
  return 'k';
}
const GEEN_PLOEG = 'geen';             // sleutel voor wat buiten een ploeg gebeurt (gast, keuzescherm)
function schrijfDaad(daad) {
  if (!cloudReady || !fbdb || !currentUser || _gebruikUit || !DADEN[daad]) return;
  // DE EIGENAAR TELT ENKEL MEE IN PLOEGEN WAAR HIJ ZELF PLOEGBEHEERDER IS (Tim, 28-10-2026: "ik moet ook
  // terug zichtbaar zijn, maar niet als iemand die iets ingeeft in een ploeg, behalve bij de U11IP want
  // dat is mijn ploeg"). De eigenaar komt overal binnen en heeft overal beheerrechten; dat is geen
  // gebruik. Zijn eigen ploeg wél. Zie ook benIkDeEigenaar hierboven en telDaden.
  if (benIkDeEigenaar() && !(activeTeamId && (userTeams || {})[activeTeamId] === 'admin')) return;
  const dag = gebruikDag(presenceNu());
  const ploeg = activeTeamId || GEEN_PLOEG;
  const sleutel = dag + '/' + daad + '/' + ploeg;
  if (_daadGedaan.has(sleutel)) return;      // vandaag al gemeld voor deze ploeg
  _daadGedaan.add(sleutel);
  const naam = String(teamNames[activeTeamId] || '').slice(0, 60);
  try {
    fbdb.ref('daden/' + dag + '/' + daad + '/' + ploeg + '/' + currentUser.uid).set({
      t: firebase.database.ServerValue.TIMESTAMP, n: naam, r: gebruikRol(),
    }).catch(gebruikFout);
  } catch (e) {}
}
// Uit een presence-tak (één ploeg, of alles) halen wat we willen weten. Telt PERSONEN en negeert
// briefjes die te oud zijn. `matchId` meegeven om enkel de volgers van één wedstrijd te tellen.
function presenceTel(tak, matchId) {
  const grens = presenceNu() - PRESENCE_VERS_MS;
  const mensen = new Set(), opWedstrijd = new Set(), live = new Set();
  for (const uid in (tak || {})) {
    for (const sid in (tak[uid] || {})) {
      const s = tak[uid][sid] || {};
      if (!(Number(s.t) > grens)) continue;
      if (matchId && s.m !== matchId) continue;
      mensen.add(uid);
      if (s.m) opWedstrijd.add(uid);
      if (s.l) live.add(uid);
    }
  }
  return { mensen: mensen.size, opWedstrijd: opWedstrijd.size, live: live.size, uids: mensen };
}

// De aanwezigheid van de ACTIEVE ploeg, live meegelezen door cloudListen() (enkel voor beheerders).
// Voedt de volgersteller op het wedstrijdscherm.
let _presTeamData = {};
// Hoeveel ANDEREN hebben deze wedstrijd op dit moment open? Jezelf niet meetellen: je staat er zelf
// ook in, en "1 volgt mee" terwijl er niemand meekijkt is erger dan geen teller.
function volgersVanMatch(matchId) {
  if (!matchId) return 0;
  const t = presenceTel(_presTeamData, matchId);
  return Math.max(0, t.mensen - (currentUser && t.uids.has(currentUser.uid) ? 1 : 0));
}
// Het tellertje bijwerken zonder het hele scherm te hertekenen — net als het sync-bolletje. Tijdens
// een wedstrijd mag er niets knipperen of verspringen omdat er iemand komt meekijken.
function updateVolgersBadge() {
  const el = document.getElementById('live-volgers');
  if (!el || !match) return;
  const n = volgersVanMatch(match.id);
  el.innerHTML = n ? `${icI(IC.eye)}${n}` : '';
  el.title = n ? (n === 1 ? '1 persoon volgt deze wedstrijd mee' : n + ' mensen volgen deze wedstrijd mee') : '';
}

// once('value') met timeout: offline resolvet zo'n call nooit, waardoor de opstartflow
// eeuwig zou hangen (blanco scherm na de splash). Bij timeout → reject, zodat de
// bestaande try/catch-fallbacks (gecachte waarden) gebruikt worden.
function fbOnce(ref, ms = 4000) {
  return Promise.race([
    ref.once('value'),
    new Promise((_, reject) => setTimeout(() => reject(new Error('fb-timeout')), ms))
  ]);
}
// ENKEL DE SLEUTELS, NIET DE INHOUD.
// De Firebase-bibliotheek kent maar één manier om te weten wélke ploegen er bestaan: de tak `teams`
// in haar geheel binnenhalen — met alle wedstrijden en met het clublogo dat bij elke ploeg apart
// bewaard zit. Gemeten op de echte databank (29-08-2026): 786 KB binnen voor 2 KB die het scherm
// "Alle gebruikers" ook echt gebruikt. Op een zwakke verbinding haalde dat de wachttijd van fbOnce
// niet en bleef dat scherm op "Laden..." staan.
//
// Dezelfde databank heeft naast de websocket ook een gewone HTTP-kant, en die kan wél alleen de
// namen van de takken teruggeven (`?shallow=true`): een paar honderd bytes i.p.v. honderden KB.
// De beveiligingsregels gelden daar precies even hard — dit opent geen deur die anders dicht is,
// het vraagt gewoon minder op. De aanmelding gaat mee als `auth=`, de manier die Firebase daarvoor
// voorziet; met een kop i.p.v. een parameter zou de browser er een extra heen-en-weer bijdoen.
//
// Geeft null terug wanneer het niet lukt (geen netwerk, geen aanmelding, of de HTTP-kant is
// onbereikbaar), zodat de oproeper zelf kan beslissen wat hij dan toont. Nooit een uitzondering.
async function fbSleutels(pad, ms = 8000) {
  if (!fbdb || !currentUser || typeof fetch !== 'function') return null;
  let basis = '';
  try { basis = (firebase.app().options || {}).databaseURL || ''; } catch (e) { return null; }
  if (!basis) return null;
  const ctl = (typeof AbortController === 'function') ? new AbortController() : null;
  const t = setTimeout(() => { if (ctl) ctl.abort(); }, ms);
  try {
    const token = await currentUser.getIdToken();
    const url = basis.replace(/\/+$/, '') + '/' + pad + '.json?shallow=true&auth=' + encodeURIComponent(token);
    const res = await fetch(url, ctl ? { signal: ctl.signal, cache: 'no-store' } : { cache: 'no-store' });
    if (!res.ok) return null;
    const val = await res.json();
    // Een lege tak geeft null terug; dat is een geldig antwoord ("er is niets") en geen fout.
    if (val === null) return [];
    return (val && typeof val === 'object') ? Object.keys(val) : null;
  } catch (e) { return null; }
  finally { clearTimeout(t); }
}
// ÉÉN VELD ALS FILTER, OOK LANGS DE HTTP-KANT.
// Zelfde techniek en dezelfde reden als fbSleutels hierboven, maar nu met een filter in plaats van
// enkel de namen: geef me van deze tak alleen de kinderen waarvan `veld` gelijk is aan `waarde`.
// Gebruikt door het speeldagoverzicht om per ploeg de wedstrijden van vandaag op te vragen — gemeten
// op Tims back-up van 20-09-2026: een hele ploeg is 90 KB en groeit het seizoen door, één speeldag is
// nul tot een paar KB.
//
// WAAROM NIET DE GEWONE BIBLIOTHEEK. Die kan dit ook (orderByChild/equalTo), maar wanneer de
// databank geen zoekregel voor dat veld heeft, haalt ze stilletjes de HÉLE tak binnen en filtert ze
// pas op het toestel — precies wat we hier willen vermijden, en je ziet het nergens aan. De HTTP-kant
// doet dat niet: die antwoordt dan met een fout. Daarom is dit de veilige van de twee.
//
// Eén waarde, of een bereik: geef je `tot` mee, dan vraagt hij alles van `van` tot en met `tot`
// (dezelfde zoekregel, dus dat kost niets extra). Het vandaag-scherm vraagt één dag, met `van` en
// `tot` gelijk; tot v2.10.1 vroeg het in een weekend drie dagen tegelijk.
//
// Geeft terug: een object met de treffers (leeg object = niets gevonden), de tekst 'geen-zoekregel'
// wanneer de databank de zoekregel nog niet kent, en null bij elke andere tegenslag (geen netwerk,
// niet aangemeld, tak niet leesbaar). Nooit een uitzondering, net als fbSleutels.
async function fbZoek(pad, veld, van, tot, ms = 8000) {
  if (!fbdb || !currentUser || typeof fetch !== 'function') return null;
  let basis = '';
  try { basis = (firebase.app().options || {}).databaseURL || ''; } catch (e) { return null; }
  if (!basis) return null;
  const ctl = (typeof AbortController === 'function') ? new AbortController() : null;
  const t = setTimeout(() => { if (ctl) ctl.abort(); }, ms);
  try {
    const token = await currentUser.getIdToken();
    // orderBy, equalTo, startAt en endAt willen JSON: een tekstwaarde hoort tussen aanhalingstekens.
    const grens = (tot === undefined || tot === null || tot === van)
      ? '&equalTo=' + encodeURIComponent(JSON.stringify(van))
      : '&startAt=' + encodeURIComponent(JSON.stringify(van)) + '&endAt=' + encodeURIComponent(JSON.stringify(tot));
    const url = basis.replace(/\/+$/, '') + '/' + pad + '.json'
      + '?orderBy=' + encodeURIComponent(JSON.stringify(veld)) + grens
      + '&auth=' + encodeURIComponent(token);
    const res = await fetch(url, ctl ? { signal: ctl.signal, cache: 'no-store' } : { cache: 'no-store' });
    if (!res.ok) {
      // De databank zegt zelf waarom ze weigert. Enkel de ontbrekende zoekregel apart melden: die
      // gaat over vandaag en is op te lossen, de rest is gewoon pech.
      let tekst = '';
      try { tekst = JSON.stringify(await res.json()); } catch (e) {}
      return /index/i.test(tekst) ? 'geen-zoekregel' : null;
    }
    const val = await res.json();
    if (val === null) return {};
    return (val && typeof val === 'object') ? val : null;
  } catch (e) { return null; }
  finally { clearTimeout(t); }
}
// Zegt het toestel zelf iets over zijn netwerk, dan loopt dat langs dezelfde wachttijd als de
// databank — zie _offlineHerzie. Hertekenen gebeurt daar, en enkel wanneer de balk echt omslaat.
window.addEventListener('online', _offlineHerzie);
window.addEventListener('offline', _offlineHerzie);
// TERUG IN BEELD NA DE ACHTERGROND (29-08-2026). Een app die weggeklikt was, heeft daar sowieso zijn
// verbinding verloren; het oordeel dat intussen geveld is, zegt niets over nu. Zonder dit zag je bij
// het openen van de app de balk staan van een onderbreking die al voorbij was. Opnieuw beginnen
// tellen dus — behalve wanneer het toestel zelf zegt dat er géén netwerk is, want dan klopt ze.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (_fbOfflineTimer) { clearTimeout(_fbOfflineTimer); _fbOfflineTimer = null; }
  if (fbOfflineBevestigd && navigator.onLine !== false) _zetOfflineBevestigd(false);
  _offlineHerzie();
});

// Onderhoudsstatus lezen + live meeluisteren. Geldt voor élke geauthenticeerde gebruiker
// (ook een anonieme gast), zodat niemand tijdens onderhoud gewoon doorwerkt. De eigenaar wordt
// nooit geblokkeerd (die moet onderhoud kunnen uit-zetten).
async function initMaintenanceWatch() {
  if (window._maintenanceOff) { window._maintenanceOff(); window._maintenanceOff = null; }
  await new Promise(resolve => {
    const mRef = fbdb.ref('maintenance/active');
    const tmo = setTimeout(resolve, 4000); // offline: ga verder zonder maintenance-status
    mRef.once('value', snap => { maintenanceActive = !!snap.val(); clearTimeout(tmo); resolve(); });
    window._maintenanceOff = () => mRef.off('value');
    mRef.on('value', snap => {
      maintenanceActive = !!snap.val();
      if (view && view !== 'auth') {
        if (maintenanceActive && !isOwner) go('maintenance', undefined, true);
        else if (!maintenanceActive && view === 'maintenance') onAuthChanged(currentUser);
      }
    });
  });
}
// E-mail->uid index van de ingelogde gebruiker bijwerken. `verified` mág niet liegen: de rules
// dwingen af dat het exact overeenkomt met wat Firebase zelf over dit account weet. Dat is wat
// een aanstelling beschermt — je stelt een club-/ploegbeheerder aan OP e-mailadres, en zonder die
// controle kon iemand zich registreren met het adres van een ander en zo diens aanstelling opvangen.
function writeUserEmailIndex(user) {
  if (!fbdb || !user || !user.email) return;
  try {
    fbdb.ref('usersByEmail/' + user.uid).set({
      email: user.email, name: user.displayName || '', verified: !!user.emailVerified
    });
  } catch (e) {}
}
async function onAuthChanged(user) {
  if (window._hideSplash) window._hideSplash();
  currentUser = user;
  if (!user) {
    // Niet ingelogd → toon auth scherm (pending join blijft bewaard in localStorage)
    isAdmin = false; isGuest = false; viewerMode = false; activeTeamId = null; userTeams = {};
    ownerUid = null; isOwner = false; isApprovedAdmin = false; maintenanceActive = false;
    myClubs = {}; activeClubId = null; activeClubName = ''; isClubAdmin = false; archivedTeams = {};
    // De clubnamen en -logo's die voor DEZE gebruiker opgehaald zijn, horen niet bij de volgende die
    // zich op dit toestel aanmeldt. (views-account.js laadt later dan dit bestand, vandaar de wachter.)
    if (typeof clubNaamCache !== 'undefined') { clubNaamCache = {}; clubLogoCache = {}; }
    vreemdeKernen = {};   // opgehaalde kernen van andere ploegen horen niet bij een volgende gebruiker
    _clubZusters = null; _clubTeamIndex = {}; _clubLidIndex = {};   // idem voor de kernen van de zusterploegen
    if (window._maintenanceOff) { window._maintenanceOff(); window._maintenanceOff = null; }
    if (window._approvalOff) { window._approvalOff(); window._approvalOff = null; }
    stopTeamListeners(); listenAdminRequests(); presenceStop();
    if (typeof sluitGsmVenster === 'function') { sluitGsmVenster(); eigenGsm = ''; }
    await go('auth', undefined, true); return;
  }
  // Anonieme gast
  if (user.isAnonymous) {
    isGuest = true; isAdmin = false;
    presenceStart();
    ownerUid = null; isOwner = false; isApprovedAdmin = false;
    myClubs = {}; activeClubId = null; activeClubName = ''; isClubAdmin = false;
    // Onderhoudsmodus geldt ook voor gasten — anders werken die gewoon door tijdens onderhoud.
    await initMaintenanceWatch();
    if (maintenanceActive) { await go('maintenance', undefined, true); return; }
    // Pending join via QR/link afhandelen (ook voor een gast, zelfde als bij een ingelogde gebruiker)
    const pendingJoin = localStorage.getItem('voetbal_pending_join');
    if (pendingJoin) {
      localStorage.removeItem('voetbal_pending_join');
      const result = await joinTeamByToken(pendingJoin);
      if (result === 'ok') return;
      if (result) showToast(joinFoutTekst(result), 'err');
    }
    await loadUserTeams(user.uid);
    const teamIds = Object.keys(userTeams);
    if (teamIds.length === 0) { await go('guestjoin', undefined, true); return; }
    if (!activeTeamId || !userTeams[activeTeamId]) await selectTeam(teamIds[0]);
    return;
  }
  isGuest = false;
  // Aanwezigheid: dit toestel staat vanaf nu in de lijst, en de datum "laatst actief" wordt gezet.
  presenceStart();
  // E-mail->uid index van zichzelf wegschrijven (fase 3) zodat de app-eigenaar deze persoon later
  // op e-mailadres als clubbeheerder kan aanstellen, ook als hij (nog) geen ploeg vervoegd heeft.
  // Fire-and-forget; de rules laten enkel je eigen entry met je eigen e-mailadres toe.
  writeUserEmailIndex(user);
  // Ingelogd → laad eigenaar-status + ploegen van deze gebruiker
  await loadOwnerStatus(user);
  // Maintenance-listener pas hier registreren: gebruiker is nu authenticated,
  // anders annuleert Firebase de listener (auth != null regel) en herstelt die nooit.
  await initMaintenanceWatch();
  if (maintenanceActive && !isOwner) {
    await go('maintenance', undefined, true); return;
  }
  if (typeof gsmVragen === 'function') gsmVragen(user);   // bewust zonder await: mag het opstarten nooit ophouden
  await loadUserTeams(user.uid);
  maybeNotifyApproved();
  maybeNotifyRejected();
  // Live meeluisteren naar de eigen goedkeuringsstatus: de eigenaar keurt goed/af →
  // de aanvrager ziet het meteen, zonder app-herstart. Eerste waarde overslaan
  // (de opstartflow hierboven dekt die al af).
  if (window._approvalOff) { window._approvalOff(); window._approvalOff = null; }
  if (!isOwner) {
    const aRef = fbdb.ref('approvedAdmins/' + user.uid);
    const rRef = fbdb.ref('rejectedAdmins/' + user.uid);
    let aFirst = true, rFirst = true;
    const onApproved = s => {
      if (aFirst) { aFirst = false; return; }
      const was = isApprovedAdmin;
      isApprovedAdmin = !!s.val();
      if (isApprovedAdmin && !was) { maybeNotifyApproved(); if (view === 'teamselect' || view === 'beheer') render(); }
    };
    const onRejected = s => {
      if (rFirst) { rFirst = false; return; }
      if (s.exists()) maybeNotifyRejected();
    };
    aRef.on('value', onApproved);
    rRef.on('value', onRejected);
    window._approvalOff = () => { aRef.off('value', onApproved); rRef.off('value', onRejected); };
  }
  // Pending join via QR/link afhandelen
  const pendingJoin = localStorage.getItem('voetbal_pending_join');
  if (pendingJoin) {
    localStorage.removeItem('voetbal_pending_join');
    const result = await joinTeamByToken(pendingJoin);
    if (result === 'ok') return;
    if (result) showToast(joinFoutTekst(result), 'err');
    // val door naar de normale ploeg-laadflow hieronder i.p.v. hier vast te blijven zitten
  }
  const teamIds = Object.keys(userTeams);
  if (teamIds.length === 0) {
    await go('teamselect', undefined, true); return;
  }
  // WAAR LANDT DE APP (Tim, 02-10-2026: "als je maar één ploeg hebt, start de app dan in het
  // ploegscherm meteen? Zou eigenlijk op het keuzescherm moeten")? Allebei, en de wedstrijden
  // beslissen. Loopt er nú iets bij een van je ploegen, dan kom je binnen op 'Mijn ploegen' en zie je
  // het meteen staan. Is er niets aan de hand, dan ga je rechtstreeks je ploeg binnen, zoals het altijd
  // was — een afgevaardigde met één ploeg hoort bij elke start geen lijst van één rij weg te tikken.
  //
  // MET EEN HARDE GRENS AAN HET WACHTEN. Dit kost één vraag per ploeg aan de databank, en een opstart
  // mag daar niet op blijven hangen: komt het antwoord niet binnen de 700 ms, dan beslissen we zonder.
  // Dan sta je gewoon in je ploeg en wacht het kadertje tot je langskomt.
  //
  // EN NOOIT ACHTERAF ALSNOG VAN SCHERM WISSELEN. Het antwoord dat te laat komt, laten we vallen. Een
  // scherm dat verspringt terwijl je het al aan het lezen bent, is een storing en geen dienst.
  const looptErIets = async () => {
    if (!cloudReady || !fbdb || typeof speeldagOphalen !== 'function') return false;
    try { await Promise.race([speeldagOphalen(true), new Promise(r => setTimeout(r, 700))]); } catch (e) { return false; }
    return ((typeof _speeldag !== 'undefined' && _speeldag && _speeldag.rijen) || []).some(r => r.m.status === 'live');
  };
  const naarKeuzescherm = async () => { await preloadTeamNames(); await go('teamselect', undefined, true); };
  // STARTEN OP JE PLOEGENLIJST (Tim, 28-11-2026): standaard voor iedereen, tenzij je bij Instellingen →
  // Opstarten koos voor "Mijn ploeg". Enkel bij een verse start (nog geen actieve ploeg), net als de
  // herstelregel hieronder. Ook wie één ploeg heeft, ziet dus eerst de lijst.
  if (!activeTeamId && startSchermKeuze() === 'ploegen') { await naarKeuzescherm(); return; }
  if (teamIds.length === 1 && !activeTeamId) {
    if (await looptErIets()) { await naarKeuzescherm(); return; }
    await selectTeam(teamIds[0]); return;
  }
  // Meerdere ploegen: bij een verse app-start (activeTeamId nog null) de laatst gekozen
  // ploeg herstellen i.p.v. altijd op het ploegkeuzescherm te belanden.
  if (!activeTeamId) {
    const lastTeamId = localStorage.getItem('voetbal_activeTeamId');
    if (lastTeamId && userTeams[lastTeamId]) {
      if (await looptErIets()) { await naarKeuzescherm(); return; }
      await selectTeam(lastTeamId); return;
    }
  }
  if (!activeTeamId || !userTeams[activeTeamId]) {
    await preloadTeamNames();
    await go('teamselect', undefined, true); return;
  }
  updateCloudChip(); cloudRefreshUI();
}

// Eigenaar- en goedkeuringsstatus laden.
async function loadOwnerStatus(user) {
  ownerUid = null; isOwner = false; isApprovedAdmin = false; myClubs = {};
  if (!user || !fbdb) { listenAdminRequests(); return; }
  try {
    ownerUid = (await fbOnce(fbdb.ref('owner'))).val() || null;
    isOwner = !!(ownerUid && ownerUid === user.uid);
    if (isOwner) isApprovedAdmin = true;
    else isApprovedAdmin = !!(await fbOnce(fbdb.ref('approvedAdmins/' + user.uid))).val();
    // Clubs die deze gebruiker beheert (omgekeerde index, gezet bij aanstelling als clubbeheerder).
    try { myClubs = (await fbOnce(fbdb.ref('users/' + user.uid + '/clubs'))).val() || {}; } catch (e) { myClubs = {}; }
  } catch (e) { /* geen rechten / offline → standaard niet goedgekeurd */ }
  listenAdminRequests();
  laadMijnSpelerLinks(user);   // niet awaiten: een bijkomend overzicht mag het opstarten niet ophouden
}

// Live meeluisteren naar openstaande aanvragen (enkel eigenaar) voor de teller.
function onAdminReqValue(s) {
  const v = s.val() || {};
  pendingAdminCount = Object.keys(v).length;
  updateCloudChip();
  const b = document.getElementById('owner-req-btn');
  if (b) b.innerHTML = `${icI(IC.shield)} Beheerdersaanvragen` + (pendingAdminCount ? ` (${pendingAdminCount})` : '');
}
// DE LUISTERAAR STAAT UIT SINDS v1.9.2 (Tims keuze, 25-08-2026). De oude "beheerdersaanvraag" —
// systeembreed toestemming vragen om ploegen te mogen aanmaken — bestaat niet meer sinds het
// clubmodel: ploegen maak je aan via Clubbeheer en trainers worden uitgenodigd. De knop die het
// venster opende staat al sinds v0.5.12 niet meer in de pagina, maar dit hield bij elke opstart van
// de eigenaar nog wél een live verbinding open naar `adminRequests` — verkeer voor iets wat niemand
// nog kan indienen. Het afmelden blijft staan voor wie de luisteraar nog van een oude sessie heeft.
// De rest van de code (showAdminRequestsModal, de tellers, de rules) blijft bewust staan: die doet
// niets en breekt dus niets, en opruimen is hier ooit al eens stil de app gaan kosten.
function listenAdminRequests() {
  if (!fbdb) return;
  try { fbdb.ref('adminRequests').off('value', onAdminReqValue); } catch (e) {}
  pendingAdminCount = 0;
}

function onCoAdminReqValue(s) {
  const v = s.val() || {};
  pendingCoAdminCount = Object.keys(v).length;
  updateCloudChip();
}
function listenCoAdminRequests() {
  if (!fbdb || !activeTeamId) return;
  try { fbdb.ref('teamAdminRequests/' + activeTeamId).off('value', onCoAdminReqValue); } catch (e) {}
  pendingCoAdminCount = 0;
  if (isAdmin) { try { fbdb.ref('teamAdminRequests/' + activeTeamId).on('value', onCoAdminReqValue); } catch (e) {} }
}

// De maker legt zichzelf eenmalig vast als eigenaar (kan daarna niet meer overgenomen worden).
async function claimOwner() {
  if (!currentUser || !fbdb) return;
  try {
    const snap = await fbOnce(fbdb.ref('owner'));
    if (snap.exists()) { showToast('Er is al een eigenaar ingesteld.', 'err'); ownerUid = snap.val(); isOwner = (ownerUid === currentUser.uid); closeModal(); if (view === 'beheer') render(); return; }
    await fbdb.ref('owner').set(currentUser.uid);
    ownerUid = currentUser.uid; isOwner = true; isApprovedAdmin = true;
    listenAdminRequests();
    closeModal();
    if (view === 'beheer') render();
    showToast('Je bent nu ingesteld als eigenaar van MatchDelegate.', 'ok');
  } catch (e) {
    showToast('Eigenaar instellen mislukt, probeer opnieuw.', 'err');
  }
}

// Toon eenmalig een melding wanneer een eerdere aanvraag werd goedgekeurd.
function maybeNotifyApproved() {
  if (!isApprovedAdmin || isOwner) return;
  if (localStorage.getItem('voetbal_adminRequested') !== '1') return;
  if (localStorage.getItem('voetbal_adminApprovedSeen') === '1') return;
  localStorage.setItem('voetbal_adminApprovedSeen', '1');
  setTimeout(() => {
    openModal(`<h3>${icI(IC.done)} Aanvraag goedgekeurd</h3>
      <p style="text-align:center;color:var(--txt2);font-size:14px;margin-bottom:16px">Je hebt nu beheerdersrechten. Je kunt een eigen ploeg aanmaken via <b>Van ploeg wisselen → Nieuwe ploeg aanmaken</b>.</p>
      <button class="btn btn-green" onclick="closeModal();view='teamselect';render()">${icI(IC.plus)} Ploeg aanmaken</button>
      <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Later</button>`);
  }, 700);
}
async function maybeNotifyRejected() {
  if (!currentUser || !fbdb) return;
  if (localStorage.getItem('voetbal_adminRequested') !== '1') return;
  if (isApprovedAdmin) return;
  try {
    const [rejSnap, reqSnap] = await Promise.all([
      fbOnce(fbdb.ref('rejectedAdmins/' + currentUser.uid)),
      fbOnce(fbdb.ref('adminRequests/' + currentUser.uid)),
    ]);
    const wasRejected = rejSnap.exists();
    const stillPending = reqSnap.exists();
    if (!wasRejected && stillPending) return; // aanvraag loopt nog
    // Opruimen
    if (wasRejected) await fbdb.ref('rejectedAdmins/' + currentUser.uid).remove().catch(() => {});
    localStorage.removeItem('voetbal_adminRequested');
    localStorage.removeItem('voetbal_adminApprovedSeen');
    if (wasRejected) {
      setTimeout(() => {
        openModal(`<h3>Aanvraag geweigerd</h3>
          <p style="text-align:center;color:var(--txt2);font-size:14px;margin-bottom:16px">Je aanvraag om beheerder te worden is geweigerd. Je kan een nieuwe aanvraag indienen als je dit wil.</p>
          <button class="btn btn-org" onclick="closeModal();showRequestAdminModal()">Nieuwe aanvraag indienen</button>
          <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Sluiten</button>`);
      }, 700);
    }
    // Stilletjes resetten als aanvraag verdween zonder formele weigering
  } catch (e) {}
}

// Een gebruiker vraagt beheerdersrechten (ploegen mogen aanmaken) aan bij de eigenaar.
function showRequestAdminModal() {
  if (!currentUser) return;
  openModal(`<h3>Beheerder worden</h3>
    <p style="text-align:center;color:var(--txt2);font-size:14px;margin-bottom:14px">Om zelf een ploeg te kunnen aanmaken heb je toestemming nodig van de maker. Verstuur een aanvraag — je hoort het zodra ze goedgekeurd is.</p>
    <div class="auth-err" id="req-err"></div>
    <button class="btn btn-org" onclick="doRequestAdmin()">Aanvraag versturen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function doRequestAdmin() {
  const err = document.getElementById('req-err');
  if (!currentUser || !fbdb) return;
  if (err) err.textContent = 'Bezig...';
  try {
    await fbdb.ref('adminRequests/' + currentUser.uid).set({
      email: currentUser.email || '',
      name: currentUser.displayName || '',
      createdAt: Date.now()
    });
    // Onthoud dat we een aanvraag deden + reset "gezien" zodat de goedkeuring later getoond wordt
    localStorage.setItem('voetbal_adminRequested', '1');
    localStorage.removeItem('voetbal_adminApprovedSeen');
    // Bevestiging met e-mail-nudge: de maker krijgt geen automatische melding (geen
    // serverkant), dus bied aan om hem zelf even te verwittigen via e-mail.
    const mailSubject = encodeURIComponent('MatchDelegate: beheerdersaanvraag van ' + (currentUser.displayName || currentUser.email || ''));
    const mailBody = encodeURIComponent('Dag,\n\nIk heb zonet in MatchDelegate een aanvraag ingediend om beheerder te worden (zelf ploegen aanmaken).\n\nNaam: ' + (currentUser.displayName || '') + '\nE-mail: ' + (currentUser.email || '') + '\n\nKan je ze goedkeuren via App-beheer?\n\nBedankt!');
    openModal(`<h3>${icI(IC.done)} Aanvraag verstuurd</h3>
      <p style="text-align:center;color:var(--txt2);font-size:14px;margin-bottom:14px">Zodra de maker je goedkeurt zie je het meteen in de app verschijnen.<br><br>De maker krijgt <b>geen automatische melding</b> — verwittig hem gerust even zelf:</p>
      <a class="btn btn-org" style="display:block;text-decoration:none;text-align:center" href="mailto:${FEEDBACK_EMAIL}?subject=${mailSubject}&body=${mailBody}">${icI(IC.mail)} Verwittig de maker via e-mail</a>
      <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Sluiten</button>`);
  } catch (e) {
    if (err) err.textContent = 'Versturen mislukt, probeer opnieuw.';
  }
}

// Eigenaar: openstaande beheerdersaanvragen bekijken en goed-/afkeuren (als modal).
async function showAdminRequestsModal() {
  if (!isOwner || !fbdb) return;
  openModal(`<h3>${icI(IC.shield)} Beheerdersaanvragen</h3>
    <div id="adminreq-list"><p style="text-align:center;color:var(--txt2)">Laden...</p></div>
    <button class="btn btn-gray" style="margin-top:10px" onclick="closeModal()">Sluiten</button>`);
  await loadAdminRequestsList();
}
async function loadAdminRequestsList() {
  const el = document.getElementById('adminreq-list');
  if (!el) return;
  try {
    const snap = await fbOnce(fbdb.ref('adminRequests'));
    const reqs = snap.val() || {};
    const uids = Object.keys(reqs);
    if (!uids.length) { el.innerHTML = '<p style="text-align:center;color:var(--txt2)">Geen openstaande aanvragen.</p>'; return; }
    el.innerHTML = uids.map(uid => {
      const r = reqs[uid] || {};
      return `<div class="ts-team-row" style="cursor:default;margin-bottom:8px;flex-direction:column;align-items:stretch;gap:8px">
        <div><b>${esc(r.name || '(geen naam)')}</b><br><small style="color:var(--txt2)">${esc(r.email || '')}</small></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <button class="btn btn-green btn-sm" onclick="approveAdmin('${uid}')">${icI(IC.check)} Goedkeuren</button>
          <button class="btn btn-red btn-sm" onclick="rejectAdmin('${uid}')">${icI(IC.close)} Weigeren</button>
        </div></div>`;
    }).join('');
  } catch (e) {
    el.innerHTML = '<p style="text-align:center;color:var(--org2)">Kon de aanvragen niet laden.</p>';
  }
}
async function approveAdmin(uid) {
  if (!isOwner || !fbdb) return;
  try {
    const reqSnap = await fbOnce(fbdb.ref('adminRequests/' + uid));
    const req = reqSnap.val() || {};
    await fbdb.ref('approvedAdmins/' + uid).set({ approved: true, name: req.name || '', email: req.email || '' });
    await fbdb.ref('adminRequests/' + uid).remove();
    loadAdminRequestsList();
  } catch (e) { showToast('Goedkeuren mislukt, probeer opnieuw.', 'err'); }
}
async function rejectAdmin(uid) {
  if (!isOwner || !fbdb) return;
  try {
    await fbdb.ref('rejectedAdmins/' + uid).set({ rejectedAt: Date.now() });
    await fbdb.ref('adminRequests/' + uid).remove();
    loadAdminRequestsList();
  } catch (e) { showToast('Weigeren mislukt, probeer opnieuw.', 'err'); }
}

async function showApprovedAdminsModal() {
  if (!isOwner || !fbdb) return;
  openModal(`<h3>${icI(IC.admins)} Goedgekeurde beheerders</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">Deze personen mogen ploegen aanmaken. Klik "Intrekken" om hun recht te verwijderen — hun bestaande ploeg en data blijven bewaard.</p>
    <div id="approved-list"><p style="text-align:center;color:var(--txt2)">Laden...</p></div>
    <button class="btn btn-gray" style="margin-top:10px" onclick="closeModal()">Sluiten</button>`);
  try {
    const snap = await fbOnce(fbdb.ref('approvedAdmins'));
    const approved = snap.val() || {};
    const uids = Object.keys(approved);
    const el = document.getElementById('approved-list');
    if (!uids.length) { if (el) el.innerHTML = '<p style="text-align:center;color:var(--txt2)">Geen goedgekeurde beheerders.</p>'; return; }
    const users = await Promise.all(uids.map(async uid => {
      const entry = approved[uid];
      // Nieuw formaat: naam/email zit al in approvedAdmins
      if (typeof entry === 'object' && entry.name) return { uid, name: entry.name, email: entry.email || '' };
      // Oud formaat (true): haal naam op uit users-node (eigenaar heeft nu leesrecht)
      try {
        const s = await fbOnce(fbdb.ref('users/' + uid));
        const u = s.val() || {};
        return { uid, name: u.displayName || uid, email: u.email || '' };
      } catch (_) { return { uid, name: uid, email: '' }; }
    }));
    if (el) el.innerHTML = users.map(u => `
      <div class="ts-team-row" style="cursor:default;margin-bottom:8px">
        <span class="ts-name" style="font-size:15px"><b>${esc(u.name)}</b><br><small style="color:var(--txt2);font-weight:400">${esc(u.email)}</small></span>
        <button class="btn btn-red btn-sm" onclick="revokeAdmin('${u.uid}')">Intrekken</button>
      </div>`).join('');
  } catch (e) {
    const el = document.getElementById('approved-list');
    if (el) el.innerHTML = '<p style="text-align:center;color:var(--org2)">Kon de lijst niet laden.</p>';
  }
}

function ownerDeleteTeam(tid, naam) {
  if (!isOwner || !fbdb) return;
  openModal(`<h3>Ploeg verwijderen</h3>
    <p style="text-align:center;color:var(--rd);font-size:13px;margin-bottom:10px"><b>${esc(naam)}</b> — alle data gaat permanent verloren.</p>
    ${bevestigVeldHtml('owndel-pwd')}
    <div class="auth-err" id="owndel-err"></div>
    <button class="btn btn-red" onclick="doOwnerDeleteTeam('${tid}')">Permanent verwijderen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
let _teamDeleteBusy = false;
async function doOwnerDeleteTeam(tid) {
  if (!isOwner || !fbdb || !currentUser) return;
  const pwd = (document.getElementById('owndel-pwd') || {}).value || '';
  const err = document.getElementById('owndel-err');
  if (!pwd && heeftWachtwoord()) { if (err) err.textContent = 'Geef je wachtwoord in.'; return; }
  if (_teamDeleteBusy) return; // dubbeltik-guard: een 2e run zou de backup met null overschrijven
  _teamDeleteBusy = true;
  if (err) err.textContent = 'Bezig...';
  try {
    await herbevestigAccount(pwd);
    const [teamSnap, memberInfoSnap, teamNotesSnap] = await Promise.all([
      fbOnce(fbdb.ref('teams/' + tid)),
      fbOnce(fbdb.ref('memberInfo/' + tid)),
      fbOnce(fbdb.ref('teamNotes/' + tid)),
    ]);
    // Al verwijderd (bv. door een dubbeltik of een ander toestel)? Nooit de bestaande backup met
    // een leeg object overschrijven.
    if (!teamSnap.exists()) { showToast('Ploeg is al verwijderd.', 'ok'); closeModal(); return; }
    // Backup opslaan vóór verwijderen
    await fbdb.ref('deletedTeams/' + tid).set({
      deletedAt: Date.now(),
      deletedBy: currentUser.uid,
      deletedByEmail: currentUser.email || '',
      team: teamSnap.val(),
      memberInfo: memberInfoSnap.val(),
      teamNotes: teamNotesSnap.val(),
    });
    // Uitnodigingstoken direct verwijderen (een query over /invites is niet toegelaten door de rules)
    const info = (teamSnap.val() || {}).info || {};
    const token = info.inviteToken;
    if (token) { try { await fbdb.ref('invites/' + token).remove(); } catch (e) {} }
    await Promise.all([
      fbdb.ref('teams/' + tid).remove(),
      fbdb.ref('memberInfo/' + tid).remove(),
      fbdb.ref('teamAdminRequests/' + tid).remove(),
      fbdb.ref('teamNotes/' + tid).remove(),
    ]);
    // Club-index opkuisen (fase 2) zodat de ploeg niet als wees in Clubbeheer blijft staan.
    if (info.clubId) { try { await fbdb.ref('clubs/' + info.clubId + '/teams/' + tid).remove(); } catch (e) {} }
    showToast('Ploeg verwijderd.', 'ok');
    closeModal();
    // Ook het eigen lidmaatschap en de lokale caches opruimen: sinds v1.1.4 verwijdert de eigenaar
    // meestal vanuit Clubbeheer, en daar gaat het vaak om een ploeg die hij zélf volgt. Zonder dit
    // bleef ze in "Mijn ploegen" staan tot de volgende opstart ze als wees opruimde.
    if (activeTeamId === tid) { stopTeamListeners(); isAdmin = false; rosterLoaded = false; rosterTeamId = null; }
    if ((userTeams && userTeams[tid]) || activeTeamId === tid) pruneDeadTeam(tid);
    if (view === 'allusers') loadAllUsersView();
    if (view === 'clubbeheer') loadClubBeheerView();
  } catch (e) {
    if (err) err.textContent = e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential'
      ? 'Ongeldig wachtwoord.' : (googleFoutTekst(e.code) || 'Verwijderen mislukt, probeer opnieuw.');
  } finally { _teamDeleteBusy = false; }
}

async function revokeAdmin(uid) {
  if (!isOwner || !fbdb) return;
  showConfirm('Ben je zeker dat je de beheerdersrechten van deze persoon wil intrekken?', async () => {
    try {
      await fbdb.ref('approvedAdmins/' + uid).remove();
      showApprovedAdminsModal();
    } catch (e) { showToast('Intrekken mislukt, probeer opnieuw.', 'err'); }
  }, 'Intrekken');
}

// Een verwijderde/onbereikbare ploeg opruimen uit de lijst van de gebruiker.
function pruneDeadTeam(id) {
  delete userTeams[id];
  if (currentUser) fbdb.ref('users/' + currentUser.uid + '/teams/' + id).remove().catch(() => {});
  if (activeTeamId === id) { activeTeamId = null; localStorage.removeItem('voetbal_activeTeamId'); }
  forgetRosterCache(id); // geen rooster van een ploeg waar je niet meer bij hoort op dit toestel
  rememberTeamClubLogo(id, '');
  if (view === 'teamselect') render();
}

async function preloadTeamNames() {
  // Offline: val terug op eerder gecachte namen zodat het ploegkeuzescherm niet leeg oogt.
  try { const c = JSON.parse(localStorage.getItem('voetbal_teamNames') || '{}'); for (const k in c) if (!teamNames[k]) teamNames[k] = c[k]; } catch (e) {}
  const ids = Object.keys(userTeams);
  // Altijd verversen, ook als er al een (mogelijk verouderde) naam in de cache zit — anders
  // ziet een ander toestel een hernoemde ploeg nooit terug, zelfs niet na een refresh.
  await Promise.all(ids.map(async id => {
    try {
      const s = await fbOnce(fbdb.ref('teams/' + id + '/info/name'));
      if (s.exists()) teamNames[id] = s.val();
    } catch (e) {}
  }));
  try { localStorage.setItem('voetbal_teamNames', JSON.stringify(teamNames)); } catch (e) {}
}
async function loadUserTeams(uid) {
  let raw = null;
  try { raw = (await fbOnce(fbdb.ref('users/' + uid + '/teams'))).val(); }
  catch (e) { /* offline/timeout: val hieronder terug op de lokaal gecachte ploegenlijst */ }
  if (raw === null) raw = cachedUserTeams(uid);
  raw = raw || {};
  userTeams = {};
  await Promise.all(Object.keys(raw).map(async id => {
    try {
      const nameSnap = await fbOnce(fbdb.ref('teams/' + id + '/info/name'));
      if (!nameSnap.exists()) {
        // Ploeg bestaat niet meer → opruimen
        fbdb.ref('users/' + uid + '/teams/' + id).remove().catch(() => {});
        return;
      }
      // Werkelijke rol ophalen; val terug op gecachede rol als de read faalt
      let role = raw[id];
      try {
        const roleSnap = await fbOnce(fbdb.ref('teams/' + id + '/members/' + uid));
        if (roleSnap.exists()) {
          role = roleSnap.val();
          if (role !== raw[id]) fbdb.ref('users/' + uid + '/teams/' + id).set(role).catch(() => {});
        }
      } catch (e) { /* geen toegang tot members-node: gecachede rol gebruiken */ }
      userTeams[id] = role;
    } catch (e) {
      // Timeout = offline: ploeg behouden met gecachte rol. Andere fout (permissie): overslaan maar NIET verwijderen.
      if (e && e.message === 'fb-timeout') userTeams[id] = raw[id];
    }
  }));
  cacheUserTeams(uid, userTeams);
}

// Ploegenlijst + rollen lokaal cachen zodat een beheerder ook offline (na herstart)
// zijn ploeg en rechten behoudt. Enkel gebruikt als de cloud niet antwoordt.
function cacheUserTeams(uid, teams) {
  if (!uid || !teams || !Object.keys(teams).length) return;
  try { localStorage.setItem('voetbal_userTeams_' + uid, JSON.stringify(teams)); } catch (e) {}
}
function cachedUserTeams(uid) {
  try { return JSON.parse(localStorage.getItem('voetbal_userTeams_' + uid) || 'null'); } catch (e) { return null; }
}

// Volgorde waarin een gebruiker zijn ploegen op het ploegenkeuzescherm wil zien (drag-and-drop).
function getTeamOrder(uid) {
  try { return JSON.parse(localStorage.getItem('voetbal_teamOrder_' + uid) || '[]'); } catch (e) { return []; }
}
function saveTeamOrder(uid, order) {
  if (!uid) return;
  try { localStorage.setItem('voetbal_teamOrder_' + uid, JSON.stringify(order)); } catch (e) {}
}
// Past de bewaarde volgorde toe op een lijst team-ID's; nieuwe/onbekende ploegen komen achteraan.
function orderedTeamIds(ids) {
  if (!currentUser) return ids;
  const saved = getTeamOrder(currentUser.uid).filter(id => ids.includes(id));
  const rest = ids.filter(id => !saved.includes(id));
  return [...saved, ...rest];
}

async function selectTeam(teamId) {
  stopTeamListeners();
  // Zorg dat teamNames[] al gevuld is vóór go('home') rendert (bv. bij het herstellen van de
  // laatst actieve ploeg meteen na app-start) — anders valt de team-filter in loadHome()/
  // loadMatches()/cleanupOrphanMatches() terug op 'onbekend' en kan een andere ploeg's cache
  // even zichtbaar zijn. Zelfde synchrone cache-hydratie als preloadTeamNames().
  try { const c = JSON.parse(localStorage.getItem('voetbal_teamNames') || '{}'); for (const k in c) if (!teamNames[k]) teamNames[k] = c[k]; } catch (e) {}
  activeTeamId = teamId;
  // DE WEDSTRIJDFILTER HOORT BIJ ÉÉN PLOEG (Tim, 25-08-2026). Klik je op de melding "N wedstrijden
  // zijn niet afgesloten", dan staat de lijst gefilterd op die toestand. Wissel je daarna van ploeg,
  // dan bleef die filter staan en zag je bij de nieuwe ploeg een halve lijst zonder te weten waarom.
  // Zelfde gedachte als het rooster en de clubgegevens hieronder: wat van de vorige ploeg is, gaat
  // hier weg. De weergavekeuze (lijst of kalender) blijft wél staan — dat is een voorkeur, geen
  // filter. MATCH_FILTER_LEEG staat in views-account.js, dat later laadt dan dit bestand; op het
  // moment dat deze functie draait bestaat het wel, maar de wachter houdt het veilig.
  if (typeof MATCH_FILTER_LEEG !== 'undefined') matchFilter = { ...MATCH_FILTER_LEEG };
  // Rooster: meteen het laatst gekende van DEZE ploeg neerzetten en als "nog niet geladen" markeren
  // tot de roster-listener antwoordt. Zonder dit rendert go('home') hieronder nog met het rooster
  // van de vorige ploeg (of met niets, wat als "geen spelers" gelezen werd).
  // Een cachetreffer voor DEZE ploeg is meteen bruikbaar (en op het veld zonder bereik het enige
  // wat er is): de listener verrijkt hem straks. Enkel als er niets gecacht is blijft het rooster
  // "niet geladen" — dan is er ook echt geen spelersdata voor deze ploeg op dit toestel.
  rosterTeamId = teamId;
  rosterLoaded = hydrateRosterFromCache(teamId);
  // En de koppeling met je eigen speler(s) van déze ploeg, uit de opslag van dit toestel: zo staat
  // die tegel er meteen in plaats van een tel later, en tekent het scherm niet opnieuw zodra de
  // cloud hetzelfde antwoordt. Zie mijnSpelersOnthoud.
  mijnSpelersUitCacheZetten(teamId);
  isAdmin = (userTeams[teamId] === 'admin');
  // Club-context van de actieve ploeg. Owner is impliciet clubbeheerder overal.
  activeClubId = null; activeClubName = ''; activeClubLogo = ''; activeStatsPublic = {};
  isClubAdmin = isOwner;
  // Kennen we de club van deze ploeg al van een vorige keer? Dan isClubAdmin (en dus isAdmin)
  // meteen zetten, vóór cloudListen() en go('home'). Zo hangen de beheerknoppen en de
  // beheerder-only listeners niet langer aan een fetch die in een timeout kan lopen.
  // Enkel elevatie: myClubs wordt bij elke aanmelding vers opgehaald, dus een ingetrokken
  // clubbeheerdersrol kan hier nooit blijven hangen. Klopt de onthouden club niet meer, dan
  // corrigeert de fetch hieronder het alsnog (en de rules weigeren intussen elke schrijfactie).
  loadTeamClubIds();
  loadTeamClubLogos(); // laatst gekende clublogo's van dit toestel — vangnet voor getActiveClubLogo()
  const cachedClubId = teamClubIds[teamId];
  if (!isClubAdmin && cachedClubId && myClubs[cachedClubId]) {
    activeClubId = cachedClubId;
    if (teamClubNames[teamId]) activeClubName = teamClubNames[teamId];
    isClubAdmin = true;
    isAdmin = true;
  }
  localStorage.setItem('voetbal_activeTeamId', teamId);
  // Sla op dat deze user tot deze ploeg hoort (dubbele index voor snelle lookup). Enkel als hij
  // effectief een rol heeft: een clubbeheerder die geen ploeglid is, mag niet als 'viewer'
  // geregistreerd worden — anders staat de ploeg na herstart permanent als "Kijker" in Mijn ploegen.
  if (currentUser && userTeams[teamId]) fbdb.ref('users/' + currentUser.uid + '/teams/' + teamId).set(userTeams[teamId]);
  // Naam + e-mail registreren zodat de beheerder ziet wie vervoegd is. Enkel voor echte leden:
  // een clubbeheerder die geen ploeglid is, hoort niet als 'viewer' in memberInfo te belanden.
  if (userTeams[teamId]) writeMemberInfo(teamId, userTeams[teamId]);
  cloudListen();
  listenCoAdminRequests();
  // Aanwezigheid verhuist mee naar deze ploeg (het briefje bij de vorige wordt opgeruimd).
  presenceSchrijf(true);
  // Zorg dat setup overgeslagen wordt voor kijkers (club-data komt van de cloud)
  localStorage.setItem('voetbal_setup_done', '1');
  // teamNames[] kan deze ploeg nog niet kennen (bv. rechtstreeks via invite-link toegevoegd,
  // zonder ooit het ploegkeuzescherm — en dus preloadTeamNames() — te doorlopen), of een
  // verouderde (bv. ondertussen hernoemde) naam bevatten. Altijd verversen op de achtergrond
  // en enkel herrenderen als de naam echt gewijzigd is — tot de eerste fetch klaar is valt
  // loadHome()/loadMatches() terug op de bestaande (of UNKNOWN_TEAM_FILTER) waarde i.p.v. een
  // andere ploeg te tonen.
  // Info van de actieve ploeg in één fetch: naam (voor de filter/weergave) + club-context (fase 2):
  // clubId (welke club), clubName (gedenormaliseerd, ook leesbaar voor kijkers) en of de huidige
  // gebruiker daar clubbeheerder van is. Tot deze fetch klaar is valt isClubAdmin terug op isOwner.
  fetchTeamInfo(teamId);
  go('home');
}
// Ploeginfo ophalen mét herhaalpogingen. Voordien was dit één fbOnce met een stille catch: liep die
// in zijn timeout van 4 s (trage 4G op het veld), dan bleef een clubbeheerder-niet-ploeglid zonder
// enige melding kijker — geen "+ Nieuw tornooi", geen bewerkknoppen — tot een herstart. Dezelfde
// fetch bepaalt ook de clubnaam, het logo, statsPublic en de archief-check.
async function fetchTeamInfo(teamId, poging = 0) {
  const wachtMs = [0, 2000, 5000];
  if (poging >= wachtMs.length) {
    // Alle pogingen mislukt: eerlijk zeggen i.p.v. een uitgekleed scherm zonder uitleg.
    if (activeTeamId === teamId && (view === 'home' || view === 'matches')) {
      showToast('Kon de ploeggegevens niet ophalen — sommige beheerknoppen ontbreken mogelijk. Tik op Instellingen › Ploeg om opnieuw te proberen.', 'err');
    }
    return;
  }
  if (poging > 0) await new Promise(r => setTimeout(r, wachtMs[poging]));
  // Intussen van ploeg gewisseld of afgemeld? Dan niets meer doen — een late poging mag nooit de
  // club-context van een andere ploeg zetten.
  if (activeTeamId !== teamId || !currentUser || !fbdb) return;
  let s;
  try { s = await fbOnce(fbdb.ref('teams/' + teamId + '/info')); }
  catch (e) { return fetchTeamInfo(teamId, poging + 1); }
  {
    if (activeTeamId !== teamId || !s.exists()) return; // ondertussen van ploeg gewisseld
    const info = s.val() || {};
    activeClubId = info.clubId || null;
    activeClubName = info.clubName || '';
    activeClubLogo = info.clubLogo || '';
    activeStatsPublic = info.statsPublic || {};
    rememberTeamClubId(teamId, activeClubId); // ook wissen als de ploeg géén club (meer) heeft
    if (activeClubName) teamClubNames[teamId] = activeClubName;
    rememberTeamClubLogo(teamId, activeClubLogo); // ook op het toestel, voor de PDF's zonder bereik
    if (info.archived) archivedTeams[teamId] = true; else delete archivedTeams[teamId];
    isClubAdmin = isOwner || !!(activeClubId && myClubs[activeClubId]);
    // Staat mijn account als trainer gekoppeld in deze club? Bepaalt de tegel "Trainerscijfers".
    laadMijnTrainerKoppeling();
    // Ontbreekt het clublogo op deze ploeg terwijl de club er een heeft? Dan is ze aangemaakt vóór
    // v0.31.8 (createTeam nam het logo toen niet mee) of dateert ze van na de laatste keer dat het
    // logo opgeslagen werd. Een clubbeheerder vult het hier bij — één schrijfactie, en daarna zien
    // ook de kijkers van die ploeg het logo. Op de achtergrond: dit mag de ploegflow niet ophouden.
    if (!activeClubLogo && activeClubId && isClubAdmin) vulClubLogoAan(teamId, activeClubId);
    // De index waarop de leesregels van de zusterploegen steunen (v1.17.0). Enkel voor een ECHTE
    // ploegbeheerder — een clubbeheerder komt overal al binnen langs zijn eigen weg, en een kijker
    // hoort hier niets te kunnen. Op de achtergrond; niets wacht erop.
    if (activeClubId && userTeams[teamId] === 'admin') schrijfClubTeamIndex(teamId, activeClubId);
    // En de tweede index (v2.6.0): dezelfde gedachte, maar voor ELK lid van deze ploeg — ook een
    // kijker. Daarop steunt het vandaag-scherm, dat de wedstrijden van de hele club toont. Zie
    // schrijfClubLidIndex hieronder en users/$uid/clubLid in database.rules.json.
    if (activeClubId && userTeams[teamId]) schrijfClubLidIndex(teamId, activeClubId);
    // Gearchiveerde ploeg: gewone leden er niet gewoon in laten doorwerken (ze is uit alle
    // lijsten verborgen, maar werd bv. bij herstart via voetbal_activeTeamId weer actief).
    // Eigenaar/clubbeheerder mag er wél in (beheren/herstellen via Clubbeheer).
    if (info.archived && !isClubAdmin) {
      showToast('Deze ploeg is gearchiveerd door de club.', 'err');
      stopTeamListeners();
      activeTeamId = null;
      localStorage.removeItem('voetbal_activeTeamId');
      go('teamselect', undefined, true);
      return;
    }
    // Clubbeheerder beheert de ploegen van zijn club (fase 2d): behandel hem als beheerder van
    // deze ploeg, ook al is hij geen ploeglid. Verandert isAdmin → altijd herrenderen.
    const wasAdmin = isAdmin;
    // Uit de echte rol + de nu bekende club-context, in BEIDE richtingen: klopt de onthouden
    // clubId niet meer (ploeg verhuisd naar een andere club), dan moet de elevatie die hierboven
    // uit de cache kwam ook weer weg.
    isAdmin = (userTeams[teamId] === 'admin') || isClubAdmin;
    // Elevatie naar beheerder ná de initiële cloudListen(): de beheerder-only listeners
    // (o.a. teamNotes) zijn toen niet opgezet omdat isAdmin nog false was. Herstart ze nu,
    // net zoals onSelfRoleChanged bij een rolwijziging doet. Bij een degradatie idem, zodat
    // beheerder-only listeners netjes stoppen.
    if (isAdmin !== wasAdmin) { stopTeamListeners(); cloudListen(); listenCoAdminRequests(); }
    const changed = info.name && teamNames[teamId] !== info.name;
    if (info.name) { teamNames[teamId] = info.name; try { localStorage.setItem('voetbal_teamNames', JSON.stringify(teamNames)); } catch (e) {} }
    if (isAdmin !== wasAdmin || ((changed || activeClubName) && (view === 'home' || view === 'matches'))) render();
  }
}

// ----- Zusterploegen binnen dezelfde club (v1.17.0) -----
// Een ploegbeheerder mag sinds v1.17.0 de kern van de ANDERE ploegen van zijn eigen club inkijken,
// zodat hij een speler die komt meehelpen als gast kan bijzetten mét de koppeling naar die speler
// (i.p.v. hem als naamloze "losse speler" te typen, wat hem in de cijfers een tweede leven geeft).
// De beveiligingsregels kunnen niet over de ploegen van een gebruiker itereren; daarom deze index op
// uid, die zegt van welke ploeg binnen deze club hij beheerder is. De regels rekenen die bewering bij
// élke lezing na, dus een achtergebleven vermelding geeft geen toegang — zie database.rules.json.
let _clubTeamIndex = {};   // { 'clubId:teamId': true } — al geschreven in deze sessie
function schrijfClubTeamIndex(teamId, clubId) {
  if (!currentUser || !fbdb || !teamId || !clubId) return;
  const sleutel = clubId + ':' + teamId;
  if (_clubTeamIndex[sleutel]) return;
  _clubTeamIndex[sleutel] = true;
  // Stil bij een fout: mislukt dit, dan zijn de zusterploegen gewoon niet beschikbaar. Er hangt geen
  // enkele andere functie aan vast.
  try { fbdb.ref('users/' + currentUser.uid + '/clubTeam/' + clubId).set(teamId).catch(() => {}); } catch (e) {}
}
// DEZELFDE INDEX VOOR EEN GEWOON LID (v2.6.0). Hierop steunt het vandaag-scherm: het toont de
// wedstrijden van álle ploegen van je club, en de leesregels moeten kunnen nakijken dat je ergens in
// die club lid bent. Apart van de index hierboven gehouden omdat die beheerdersrecht blijft betekenen
// (zie users/$uid/clubLid in database.rules.json).
// Stil bij een fout, net als hierboven: mislukt dit, dan ziet die gebruiker enkel zijn eigen ploegen.
let _clubLidIndex = {};    // { 'clubId:teamId': true } — al geschreven in deze sessie
function schrijfClubLidIndex(teamId, clubId) {
  if (!currentUser || !fbdb || !teamId || !clubId) return Promise.resolve();
  const sleutel = clubId + ':' + teamId;
  if (_clubLidIndex[sleutel]) return Promise.resolve();
  _clubLidIndex[sleutel] = true;
  try { return fbdb.ref('users/' + currentUser.uid + '/clubLid/' + clubId).set(teamId).catch(() => {}); }
  catch (e) { return Promise.resolve(); }
}
// DE INDEX MOET ER STAAN VÓÓR HET VANDAAG-SCHERM IETS VRAAGT (v2.8.6, Tim 14-10-2026: "ik zie als
// kijker niet de geplande wedstrijden van mijn club", en bij navraag: van de andere ploegen van de
// club kwam er niets binnen).
//
// WAT ER MISLIEP. Hierboven wordt de index geschreven vanuit fetchTeamInfo, dus pas wanneer je een
// PLOEG OPENT. Het vandaag-scherm hangt aan het ploegkeuzescherm — en daar heb je net géén ploeg
// geopend. Wie de app start en meteen daarheen gaat, had die vermelding dus nog niet staan, en dan
// weigeren de leesregels hem de ploegen van zijn club. Zonder enige melding, want een geweigerde
// lezing telt in speeldagOphalen gewoon als "mislukt" en verdwijnt tussen de rest.
//
// EN WE MOETEN EERST WETEN BIJ WELKE CLUB ZIJN PLOEGEN HOREN. Dat bleek de echte kern van het
// probleem (v2.8.6 loste maar de helft op):
//   · `loadTeamClubIds()` — de onthouden clubs van dit toestel — werd ENKEL aangeroepen vanuit
//     selectTeam, dus bij het openen van een ploeg. Op het ploegkeuzescherm stond die lijst leeg.
//   · En op een toestel waar nog nooit een ploeg geopend was, staat er sowieso niets.
// Gevolg: geen enkele club bekend, dus vroeg de app niets op — en omdat er niets geprobeerd werd,
// kwam er ook geen foutmelding. Het scherm zei gewoon dat er vandaag niets op het programma stond.
//
// Daarom hieronder, in deze volgorde: de onthouden clubs inlezen, de ontbrekende bij de databank
// opvragen (één veldje per ploeg, en op je eigen ploeg mag je dat lezen), en dan pas de index
// schrijven. We WACHTEN op alles: de lezing die erna komt, steunt erop.
async function clubLidIndexBij() {
  loadTeamClubIds();
  const tids = Object.keys(userTeams || {});
  await Promise.all(tids.filter(tid => !teamClubIds[tid]).map(async tid => {
    if (!fbdb) return;
    try {
      const s = await fbOnce(fbdb.ref('teams/' + tid + '/info/clubId'));
      const cid = s && s.val();
      if (cid) rememberTeamClubId(tid, cid);
    } catch (e) { /* geen club bekend: dan blijft het bij je eigen ploegen */ }
  }));
  const taken = [];
  for (const tid of tids) {
    const cid = teamClubIds[tid];
    if (cid) taken.push(schrijfClubLidIndex(tid, cid));
  }
  if (taken.length) await Promise.all(taken);
}
// De ploegen van de eigen club, met hun kern. Eén keer per club opgehaald en daarna hergebruikt: dit
// zijn een paar lezingen over het net en de lijst wijzigt zelden binnen één sessie. De actieve ploeg
// valt er bij het teruggeven uit, niet bij het opbouwen — anders klopt de cache niet meer na een
// ploegwissel binnen dezelfde club.
let _clubZusters = null;   // { clubId, ploegen: [...] }
async function clubZusterPloegen() {
  if (!cloudReady || !fbdb || !activeClubId || !isAdmin) return [];
  if (!_clubZusters || _clubZusters.clubId !== activeClubId) {
    const clubId = activeClubId;
    let ids = [];
    try { ids = Object.keys((await fbOnce(fbdb.ref('clubs/' + clubId + '/teams'))).val() || {}); }
    catch (e) { return []; }   // geen rechten of geen net — dan gewoon geen zusterploegen
    const uit = [];
    // Lezen dat MAG mislukken. Van een zusterploeg is enkel wat hieronder opgevraagd wordt leesbaar,
    // en dan nog alleen met de regels van v1.17.3 erop. Zonder die regels — of bij een netwerkfout —
    // geeft dit `undefined` en werken we verder met wat we wél hebben, i.p.v. de ploeg te laten
    // vallen. Dat laatste was de fout van v1.17.2: één geweigerde lezing van `info` liet voor een
    // gewone ploegbeheerder de hele lijst leeglopen (hij mag `info` niet lezen, enkel `roster`).
    const leesStil = async pad => { try { return (await fbOnce(fbdb.ref(pad))).val(); } catch (e) { return undefined; } };
    await Promise.all(ids.map(async id => {
      try {
        // Een GEARCHIVEERDE ploeg hoort hier niet thuis: die is overal elders in de app verborgen
        // (ploegkeuzescherm, clublijst), dus ze mag ook niet als bron van gastspelers opduiken.
        // Kunnen we het niet lezen, dan sluiten we niets uit — liever een ploeg te veel dan geen.
        if (await leesStil('teams/' + id + '/info/archived')) return;
        const naamUitInfo = await leesStil('teams/' + id + '/info/name');
        const raw = (await fbOnce(fbdb.ref('teams/' + id + '/roster'))).val();
        if (!raw) return;
        // De roster-node bewaart een LIJST van ploegobjecten (zie cloudOnLocalTeamsSave). Welke is de
        // ploeg zelf? NIET op id vergelijken: het id van een KERN is een ander push-id dan dat van de
        // PLOEG — ze schelen één teken en worden milliseconden na elkaar aangemaakt door createTeam.
        // Dat verschil heeft eerder al tot een verkeerde conclusie geleid (incident 21-08-2026), en
        // in de echte clubdata van 28-08-2026 klopt het bij geen enkele ploeg. Dus: staat er maar één
        // ploeg in de lijst, dan is zij het; anders op naam, en pas als laatste "diegene met spelers".
        const arr = (Array.isArray(raw) ? raw : Object.values(raw)).filter(Boolean);
        const t = arr.length === 1 ? arr[0]
          : ((naamUitInfo && arr.find(x => x.name === naamUitInfo)) || arr.find(x => (x.players || []).length));
        if (!t) return;
        const players = Array.isArray(t.players) ? t.players.filter(Boolean) : [];
        if (!players.length) return;   // uit een ploeg zonder spelers valt niets te kiezen
        // De naam van de ploeg zelf gaat vóór die in de kern (een hernoeming werkt zo meteen door);
        // is ze niet leesbaar, dan valt hij terug op de naam die in de kern bewaard is.
        uit.push(Object.assign({}, t, { id, name: naamUitInfo || t.name || '(naamloze ploeg)', fromCloud: true, vanClub: true, players }));
      } catch (e) {}
    }));
    if (activeClubId !== clubId) return [];   // intussen van ploeg gewisseld
    uit.sort((a, b) => ploegNaamVgl(a.name, b.name));
    _clubZusters = { clubId, ploegen: uit };
  }
  return _clubZusters.ploegen.filter(t => t.id !== activeTeamId);
}
// Voor een scherm dat SYNCHROON moet weten of er zusterploegen zijn (de knop "+ Speler van andere
// ploeg" staat er enkel als er ook echt een andere ploeg IS). Geeft [] als er geen club is, null
// zolang de lijst nog niet opgehaald is, en anders de ploegen zelf.
let _clubZustersBezig = false;
function clubZustersGekend() {
  if (!cloudReady || !activeClubId || !isAdmin) return [];
  if (!_clubZusters || _clubZusters.clubId !== activeClubId) return null;
  return _clubZusters.ploegen.filter(t => t.id !== activeTeamId);
}
// Haal ze op de achtergrond op en teken het scherm opnieuw zodra ze er zijn. Eén keer per club.
function warmClubZusters() {
  if (_clubZustersBezig || clubZustersGekend() !== null) return;
  _clubZustersBezig = true;
  clubZusterPloegen().then(l => { _clubZustersBezig = false; if (l.length) render(); })
    .catch(() => { _clubZustersBezig = false; });
}

// Een ploeg zonder gedenormaliseerd clublogo bijwerken vanuit de clubnode. Enkel voor een
// clubbeheerder: die mag de clubs-node lezen en teams/{id}/info schrijven (zelfde pad als
// writeClubLogo). Stil bij een fout — dit is opkuiswerk, geen actie van de gebruiker.
async function vulClubLogoAan(teamId, clubId) {
  try {
    const logo = (await fbOnce(fbdb.ref('clubs/' + clubId + '/info/logo'))).val();
    if (!logo || activeTeamId !== teamId) return;   // geen clublogo, of intussen van ploeg gewisseld
    await fbdb.ref('teams/' + teamId + '/info/clubLogo').set(logo);
    if (activeTeamId !== teamId) return;
    activeClubLogo = logo;
    rememberTeamClubLogo(teamId, logo);
    if (view === 'home') render();                  // clubvoettekst onderaan het startscherm
  } catch (e) {}
}

// Naam + e-mail van een lid bewaren zodat de beheerder de kijkers kan zien.
// EEN DOOR DE EIGENAAR RECHTGEZETTE NAAM BLIJFT STAAN (v1.75.1). Deze functie loopt bij élke keuze
// van een ploeg en schreef daar `displayName` — wat de gebruiker zelf bij het registreren invulde.
// Zette de eigenaar zijn naam recht, dan wiste de eerstvolgende aanmelding die correctie stil weer
// uit. Nu kijkt ze eerst in `userNames/<uid>`: iedereen mag zijn EIGEN regel daar lezen (zie de
// rules), dus dit vraagt geen extra rechten. Mislukt die lees, dan blijft alles zoals het was.
async function writeMemberInfo(teamId, role) {
  if (!currentUser || !fbdb || !teamId) return;
  let naam = currentUser.displayName || '';
  try {
    const s = await fbOnce(fbdb.ref('userNames/' + currentUser.uid));
    const v = (s.val() || '').trim();
    if (v) naam = v;
  } catch (e) { /* regels nog niet live of geen leesrecht: gewoon zijn eigen naam */ }
  return fbdb.ref('memberInfo/' + teamId + '/' + currentUser.uid).set({
    email: currentUser.email || '',
    name: naam,
    // EEN GAST IS OOK EEN LID (v1.74.0). Wie een gastlink of gastcode gebruikt, wordt door
    // joinTeamByToken als gewoon 'viewer' ingeschreven — dat is hoe hij leesrecht op de wedstrijden
    // krijgt. Hij heeft geen naam en geen e-mailadres, dus hij belandde in de ledenlijst als
    // "(naam nog niet gekend)" en telde mee als kijker. Dit merkje laat die lijst hem gewoon Gast
    // noemen. Het staat in memberInfo en niet in members: daar laten de regels enkel 'viewer' toe,
    // en elke lezer van die tak rekent op 'admin' of iets anders.
    role: (currentUser.isAnonymous ? 'guest' : (role || 'viewer')),
    // Of dit e-mailadres bevestigd is. Een ploegbeheerder mag de e-mailindex niet lezen (die is
    // enkel voor de eigenaar), dus dit is zijn enige bron om te zien of de naam in zijn ledenlijst
    // ergens op steunt. De rules binden dit veld aan het token, net als in usersByEmail, zodat
    // niemand zichzelf hier als bevestigd kan neerzetten.
    verified: !!currentUser.emailVerified,
    joinedAt: Date.now()
  }).catch(() => {});
}

// ---- schrijven (enkel admins van de actieve ploeg) ----
// Cloud-write geweigerd/mislukt (permissie- of serverfout — offline wordt gewoon gebufferd):
// niet stil laten passeren maar de gebruiker verwittigen. Gedrosseld tegen toast-regen.
let _lastSyncFailAt = 0;
function _syncFail() {
  const now = Date.now();
  if (now - _lastSyncFailAt < 10000) return;
  _lastSyncFailAt = now;
  showToast('Synchronisatie mislukt — wijziging is wel lokaal bewaard.', 'err');
}
// WACHTER 3, AAN DE VERZENDKANT (Tim, 04-10-2026, na een verloren wedstrijdverslag van U8P).
// Wachter 1 in applyCloudMatch houdt tegen dat een LEGE kopie uit de cloud jouw volle versie
// overschrijft. Maar ze zit enkel op het ONTVANGEN: een toestel dat zelf niets heeft, mocht zijn
// leegte gewoon over de cloud schrijven, en dan was het verslag daar weg. Precies dat gebeurde op
// 04-10-2026: een toestel had de wedstrijd nog in de voorbereiding staan (opstelling getekend, nooit
// gestart), iemand anders volgde ze live op een ander toestel, en drie dagen later duwde het eerste
// toestel zijn versie door. Nul grafstenen, dus niets was bewust teruggenomen.
//
// WANNEER KIJKT DEZE WACHTER: bij elke wedstrijd ZONDER BLOKKEN.
//
// DE EERSTE VERSIE KEEK NAAR "HELEMAAL LEEG" — geen blokken én geen gebeurtenissen — en dat was te
// smal. Nog diezelfde dag liep een tweede wedstrijd schade op (U8P Zwart tegen KVK Avelgem): die kwam
// uit de samenvoeging met 48 gebeurtenissen maar nul blokken, want wachter 1 redt wél de
// gebeurtenissen en niet de blokken. Precies die vorm glipte er dan door, en een volgende bewaring zou
// een herstelde wedstrijd opnieuw stukmaken.
// NUL BLOKKEN IS HET SIGNAAL, niet de leegte: een gespeelde wedstrijd heeft altijd blokken. Staat er in
// de cloud wél een wedstrijd mét blokken, dan is wat hier staat per definitie een achterstand.
//
// EN "DRAAGT GRAFSTENEN" IS GEEN VRIJGELEIDE (bijgesteld op dezelfde dag, nadat de back-up het
// aantoonde). De tweede versie liet élke wedstrijd mét een grafsteen ongemoeid door, als teken van een
// bewuste terugname. Maar een grafsteen blijft voor altijd op de wedstrijd staan: wie tijdens de match
// één verkeerd gelogd doelpunt wist, zette de wachter daarmee permanent uit voor die wedstrijd.
// Precies dat had de Zwart-wedstrijd — 48 gebeurtenissen, nul blokken, één oude grafsteen — zodat ze
// alsnog door de nieuwe wachter heen zou schrijven.
// We beslissen daarom pas MET DE CLOUD IN DE HAND (zie _terugnameDektCloud): dekken onze grafstenen de
// gebeurtenissen die daar bij een blok horen, dan was het een echte terugname ("Opnieuw beginnen" en
// "Toch nog niet gestart" zetten er een op élk event dat ze weghalen) en mag het schrijven. Dekken ze
// er één van de achtenveertig, dan is het een achterstand. Die lezing gebeurde op dat punt toch al,
// dus het kost niets extra.
//
// WAT HET KOST. Eén extra vraag aan de databank, en enkel voor een wedstrijd zonder blokken — een
// wedstrijd die je aan het volgen bent heeft er altijd, en komt hier dus nooit langs. Een snel
// ingegeven uitslag (doelpunten zonder blokken) betaalt die vraag wel, en dat is precies goed: staat
// er in de cloud een volledig gevolgde versie, dan hoort die niet door een snelinvoer gewist te worden.
//
// GEEN ANTWOORD = GEWOON SCHRIJVEN. Offline, een trage verbinding of een geweigerde lezing mogen nooit
// een bewaring tegenhouden; dit is een vangnet, geen slot.
function cloudOnLocalMatchSave(m) {
  const r = teamRef('matches/' + m.id); if (!r || !isAdmin || !m || !m.id) return;
  try { spelerRijenSync(m); } catch (e) {}   // het speler-object, zie onder; nooit in de weg
  // OOK EEN KLOK DIE VAN EEN BLAD KOMT (m.klokVanBlad) is geen echte klok: ze mag een elders gevolgde wedstrijd niet overschrijven (v3.0.97).
  if (!((m.quarters || []).length) || m.klokVanBlad) { _cloudMatchSchrijfVoorzichtig(r, m); return; }
  _cloudMatchSchrijf(r, m);
}
// Verklaren onze grafstenen waarom wij geen blokken meer hebben? Een echte terugname wist élke
// gebeurtenis van de blokken die ze weghaalde, dus dan draagt ze een merkje voor elk event dat in de
// cloud nog bij een blok staat. Eén los merkje van een gewist doelpunt dekt die 48 niet.
// Komt er uit de cloud iets dat we niet kunnen lezen, dan vinden we geen dekking en nemen we de
// voorzichtige kant: niet schrijven.
function _terugnameDektCloud(m, cloud) {
  const tomb = new Set(m.deletedEventIds || []);
  if (!tomb.size) return false;
  const ev = cloud && cloud.events;
  const lijst = Array.isArray(ev) ? ev : (ev && typeof ev === 'object' ? Object.values(ev) : []);
  const inBlok = lijst.filter(e => e && e.id && e.quarterNum != null);
  if (!inBlok.length) return true;   // blokken zonder één gebeurtenis: niets om te dekken
  return inBlok.every(e => tomb.has(e.id));
}
async function _cloudMatchSchrijfVoorzichtig(r, m) {
  try {
    const s = await fbOnce(r, 4000);
    const cloud = s && s.val();
    const q = cloud && cloud.quarters;
    const blokken = Array.isArray(q) ? q.length : (q && typeof q === 'object' ? Object.keys(q).length : 0);
    if (blokken > 0 && !(cloud && cloud.klokVanBlad) && !_terugnameDektCloud(m, cloud)) {
      // Daar staat een wedstrijd die wél gespeeld is. Niet overschrijven, en meteen rechtzetten op dit
      // toestel ook: dan ziet degene die hier zat waarom er plots wél een verslag staat.
      await applyCloudMatch(m.id, cloud);
      showToast('Deze wedstrijd was elders al gevolgd — het verslag is teruggehaald in plaats van overschreven.', 'ok');
      return;
    }
  } catch (e) { /* geen antwoord: schrijven zoals voordien */ }
  _cloudMatchSchrijf(r, m);
}
function _cloudMatchSchrijf(r, m) {
  try {
    const c = jclone(m);
    // De fotofunctie is weg sinds v1.5.0, maar wedstrijden van vóór die versie kunnen nog een foto
    // dragen. Die mag nooit in Firebase belanden (base64, veel te groot voor de databank), dus dit
    // blijft staan zolang er zulke wedstrijden op toestellen kunnen staan.
    delete c.photo1; delete c.photo2;
    // Notities gaan niet mee in "matches" (leesbaar door elk teamlid) maar apart naar
    // "teamNotes" (enkel beheerders) — zie notesRef().
    const playerNotes = {};
    (c.players || []).forEach(p => { if (p.note) playerNotes[p.id] = p.note; delete p.note; });
    delete c.notes;
    // De notitie PER BLOK (v1.83.0) hoort op dezelfde plek als de andere twee: achter hetzelfde
    // beheerder-only pad, niet in "matches". Lege blokken gaan er niet in — een leeg veld in de
    // databank zegt niets en kost wel een regel.
    const deelNotes = {};
    Object.entries(c.notesPerDeel || {}).forEach(([k, v]) => { if (v && String(v).trim()) deelNotes[k] = String(v); });
    delete c.notesPerDeel;
    r.set(c).catch(_syncFail);
    const nr = notesRef(m.id);
    if (nr) {
      if (m.notes || Object.keys(playerNotes).length || Object.keys(deelNotes).length) {
        // `perDeelGekend` zegt: DIT toestel kent bloknotities. Zonder die vlag kan de ontvanger niet
        // zien of een ontbrekende `perDeel` betekent "er zijn er geen" of "de schrijver kende ze
        // niet" — Firebase bewaart een leeg object namelijk niet, dus allebei komen ze als
        // afwezig binnen. Een toestel met oudere code zou de notities dan stil wissen bij de
        // eerste de beste bewaring. Zie applyCloudNotes.
        nr.set({ notes: m.notes || '', players: playerNotes, perDeel: deelNotes, perDeelGekend: true }).catch(_syncFail);
      }
      else nr.remove().catch(_syncFail);
    }
  } catch (e) {}
}
function cloudOnLocalMatchDelete(id, oud) {
  const r = teamRef('matches/' + id); if (!r || !isAdmin || !id) return;
  try { r.remove().catch(_syncFail); } catch (e) {}
  try { const nr = notesRef(id); if (nr) nr.remove().catch(_syncFail); } catch (e) {}
  try { spelerRijenSync(Object.assign({}, oud || { id }, { status: 'weg' })); } catch (e) {}
}
// ===================== HET SPELER-OBJECT: DE CARRIÈRE PER SPELER (v2.40.0) =====================
// Tim, 28-11-2026: de cijfers van een speler horen bij de SPELER, niet bij een ploeg. Een ouder die aan
// hem gekoppeld is moet zijn hele carrière blijven zien, in welke ploeg hij ook speelt en ook als de ouder
// een ploeg verlaat. Zie database.rules.json (playerLinks, playerCareer) voor de vorm en de regels.
//
// ÉÉN RIJ PER GESPEELDE WEDSTRIJD, op het globalId van de speler: playerCareer/<globalId>/rows/<ploeg>/<wedstrijd>.
// Het is een KOPIE van wat al in de wedstrijd staat, bijgehouden op elk toestel van een beheerder dat de
// wedstrijd opslaat. Daarom: enkel afgesloten wedstrijden, geen tornooien (die tellen in de gewone cijfers
// ook niet mee), en enkel de cijfers van die ene speler — geen namen van anderen, geen notities.
//
// STIL BIJ EEN FOUT. Staan de regels nog niet gepubliceerd, of is er geen verbinding, dan faalt elke
// schrijfbeurt hier zonder melding en werkt de app zoals voordien: dit is een bijkomend overzicht en
// nooit een voorwaarde om een wedstrijd te kunnen bewaren.
const _spelerRijenGeschreven = {};   // wedstrijdId -> { globalId: json } — wat dit toestel al wegschreef
function spelerRijen(m) {
  const uit = {};
  if (!m || m.status !== 'done' || m.tournamentId) return uit;
  const mins = (typeof calcMinutes === 'function') ? calcMinutes(m) : {};
  const opgegaan = (typeof tweedeGeelIds === 'function') ? tweedeGeelIds(m) : new Set();
  const uitslag = !geenUitslag(m);
  const res = uitslag ? matchResultaat(m) : '';
  const geenMinutenGemeten = !Object.values(mins || {}).some(v => v && v.ms > 0);
  (m.players || []).forEach(p => {
    if (!p || !p.globalId || p.absent) return;
    let g = 0, a = 0, yc = 0, rc = 0;
    (m.events || []).forEach(e => {
      if ((e.type === 'goal_us' || (e.type === 'penalty_us' && e.scored)) && e.playerId === p.id) g++;
      if (e.type === 'goal_us' && e.assistId === p.id) a++;
      if (e.type === 'yellow_card' && e.playerId === p.id && !opgegaan.has(e.id)) yc++;
      if (e.type === 'red_card' && e.playerId === p.id) rc++;
    });
    const spms = (mins[p.id] && mins[p.id].ms) || 0;
    uit[p.globalId] = {
      d: m.date || '', t: m.teamName || '', o: m.opponent || '',
      u: uitslag ? (m.scoreUs || 0) : null, v: uitslag ? (m.scoreThem || 0) : null, r: res || '',
      ms: spms, g, a, yc, rc, gast: p.guest ? 1 : 0,
      k: (typeof matchKindOf === 'function') ? matchKindOf(m) : '',
    };
    // GESELECTEERD ZONDER GEMETEN MINUTEN (Tim, 01-12-2026): een wedstrijd met selectie en score maar zonder speelminuten voor
    // IEMAND (bv. overgenomen van het bondsblad) is voor de speler geen "niet gespeeld": hij zat in de selectie. `nm: 1` zegt
    // dat de minuten van deze wedstrijd niet gemeten zijn, zodat de carrière hem toch als gespeeld telt (zonder minuten).
    // Enkel bij een rij waar het geldt; een oudere rij zonder dit veld leest als vroeger.
    if (geenMinutenGemeten) uit[p.globalId].nm = 1;
    // STRAFSCHOPPEN EN DOELMAN (Tim, 29-11-2026): twee extra velden die enkel bij een rij komen als ze iets zeggen,
    // zodat een gewone rij even klein blijft en oudere rijen (zonder deze velden) gewoon "nul" lezen. Zelfde regels
    // als het spelerscherm van een ploeg (loadPlayerDetail): `pg` strafschoppen genomen (ook uit een reeks na de
    // wedstrijd), `ps` daarvan gescoord; `kp` stond in doel (en speelde), `cs` daarbij zonder tegendoelpunt en mét
    // uitslag (clean sheet). Een oudere wedstrijd zonder keeperByQ valt terug op de lijn "Doel".
    let pg = 0, ps = 0;
    (m.events || []).forEach(e => { if (e.type === 'penalty_us' && e.playerId === p.id) { pg++; if (e.scored) ps++; } });
    shootoutSchoten(m).forEach(s => { if (s.ploeg === 'us' && s.playerId === p.id) { pg++; if (s.raak) ps++; } });
    if (pg) { uit[p.globalId].pg = pg; if (ps) uit[p.globalId].ps = ps; }
    const metKeeperData = m.keeperByQ && Object.keys(m.keeperByQ).length;
    const wasKeeper = metKeeperData ? (typeof wasKeeperAtAll === 'function' && wasKeeperAtAll(m, p.id)) : p.line === 'Doel';
    if (spms > 0 && wasKeeper) { uit[p.globalId].kp = 1; if (m.scoreThem === 0 && uitslag) uit[p.globalId].cs = 1; }
  });
  return uit;
}
// TORNOOIEN IN DE CARRIÈRE (Tim, 29-11-2026): "hoeveel tornooien gespeeld in dat seizoen". Een tornooi is geen
// wedstrijd en telt niet in de gewone cijfers, dus het krijgt een EIGEN rij, herkenbaar aan `trn: 1`, onder dezelfde
// sleutel als de wedstrijden (playerCareer/<gid>/rows/<ploeg>/<tornooi-id>). Wie het overzicht leest, telt ze apart en
// houdt ze uit de wedstrijdcijfers. Zelfde regel als het spelerscherm: geselecteerd (niet afgemeld) in een tornooi dat
// geen concept is. `ploeg` is het rooster van de ploeg: de selectie verwijst naar rooster-id's (srcId), de carrière
// werkt met het globalId.
function spelerTornooiRijen(t, ploeg, ongeachtAfgesloten) {
  const uit = {};
  if (!t || trnIsConcept(t)) return uit;
  // Enkel een afgesloten tornooi telt (zie trnTeltMee). `ongeachtAfgesloten` dient om te weten WIE er een rij zou hebben,
  // zodat een rij van een tornooi dat (weer) open staat kan worden opgeruimd.
  if (!ongeachtAfgesloten && !tournamentClosed(t)) return uit;
  const spelers = (ploeg && Array.isArray(ploeg.players)) ? ploeg.players : Object.values((ploeg && ploeg.players) || {});
  tournamentSquadMee(t).forEach(s => {
    const p = spelers.find(x => x && x.id === s.srcId);
    if (p && p.globalId) uit[p.globalId] = { d: t.date || '', t: (ploeg && ploeg.name) || '', o: t.name || '', trn: 1 };
  });
  return uit;
}
const _spelerTrnGeschreven = {};   // tornooi-id -> { globalId: json } — wat dit toestel al wegschreef
const _spelerTrnOpgeruimd = {};    // tornooi-id -> true — rijen van een niet-meetellend tornooi zijn deze sessie al gewist
function spelerTornooiSync(t, weg) {
  if (!fbdb || !cloudReady || !isAdmin || !t || !t.id || !activeTeamId) return;
  const tid = activeTeamId;
  const ploeg = teamById(t.teamId) || getTeamsV2()[0] || null;
  const nu = weg ? {} : spelerTornooiRijen(t, ploeg);
  const voor = Object.assign({}, _spelerTrnGeschreven[t.id] || {});
  const nieuw = {};
  Object.keys(nu).forEach(gid => {
    const json = JSON.stringify(nu[gid]);
    nieuw[gid] = json;
    if (voor[gid] !== json) fbdb.ref('playerCareer/' + gid + '/rows/' + tid + '/' + t.id).set(nu[gid]).catch(() => {});
  });
  Object.keys(voor).forEach(gid => { if (!(gid in nu)) fbdb.ref('playerCareer/' + gid + '/rows/' + tid + '/' + t.id).remove().catch(() => {}); });
  // Een tornooi dat niet (meer) meetelt (nog open, heropend of concept): ook de rijen wissen die een ander toestel of een
  // vorige versie schreef. Eén keer per tornooi per sessie, zodat niet elke bewaring een reeks wisbeurten stuurt.
  if (!weg && !Object.keys(nu).length && !_spelerTrnOpgeruimd[t.id]) {
    _spelerTrnOpgeruimd[t.id] = true;
    try { Object.keys(spelerTornooiRijen(t, ploeg, true)).forEach(gid => { if (!(gid in voor)) fbdb.ref('playerCareer/' + gid + '/rows/' + tid + '/' + t.id).remove().catch(() => {}); }); } catch (e) {}
  }
  if (Object.keys(nu).length) delete _spelerTrnOpgeruimd[t.id];
  if (Object.keys(nieuw).length) _spelerTrnGeschreven[t.id] = nieuw; else delete _spelerTrnGeschreven[t.id];
}
// Houdt de rijen van deze ene wedstrijd bij: schrijft wat nieuw of gewijzigd is, en wist wat er niet meer
// bij hoort (een speler die uit de wedstrijd werd gehaald, de wedstrijd die verwijderd of heropend werd).
// Enkel wat dit toestel zelf al schreef kan het wissen; een rij van een andere sessie blijft tot de
// volgende volledige vulling (zie spelerRijenBijvullen).
function spelerRijenSync(m, tid) {
  if (!fbdb || !cloudReady || !isAdmin || !m || !m.id) return;
  tid = tid || activeTeamId; if (!tid) return;
  const nu = spelerRijen(m);
  const voor = Object.assign({}, _spelerRijenGeschreven[m.id] || {});
  // Een verwijderde wedstrijd: wis de rijen van iedereen die erin stond, ook als dit toestel ze niet zelf schreef.
  if (m.status === 'weg') (m.players || []).forEach(p => { if (p && p.globalId && !(p.globalId in voor)) voor[p.globalId] = 'x'; });
  const nieuw = {};
  Object.keys(nu).forEach(gid => {
    const json = JSON.stringify(nu[gid]);
    nieuw[gid] = json;
    if (voor[gid] !== json) fbdb.ref('playerCareer/' + gid + '/rows/' + tid + '/' + m.id).set(nu[gid]).catch(() => {});
  });
  Object.keys(voor).forEach(gid => {
    if (!(gid in nu)) fbdb.ref('playerCareer/' + gid + '/rows/' + tid + '/' + m.id).remove().catch(() => {});
  });
  if (Object.keys(nieuw).length) _spelerRijenGeschreven[m.id] = nieuw; else delete _spelerRijenGeschreven[m.id];
}
function cloudOnLocalTeamsSave(arr) {
  const r = teamRef('roster'); if (!r || !isAdmin) return;
  // Nooit pushen zolang het rooster van de ACTIEVE ploeg nog niet binnen is: in dat gaatje staat in
  // voetbal_teams_v2 nog de (gecachte) lijst van een vorige ploeg, en één set() zou daarmee het
  // rooster van deze ploeg overschrijven. Zelfde soort cross-team-vangnet als bij tornooien,
  // zie cloudOnLocalTournamentSave.
  if (!rosterReady()) {
    showToast('Spelers zijn nog niet geladen — deze wijziging is niet bewaard. Probeer opnieuw.', 'err');
    return;
  }
  try { r.set(jclone(arr || [])).catch(_syncFail); } catch (e) {}
}
// Per tornooi schrijven i.p.v. de hele array (zelfde reden als bij matches, zie B14/A3): met één
// set() van de volledige node wist de laatste schrijver stil de tornooien van een ander toestel.
function cloudOnLocalTournamentSave(t) {
  if (!t || !t.id) return;
  // Vangnet tegen een cross-team-write: teamRef schrijft altijd naar de ACTIEVE ploeg, dus een
  // tornooi van een andere ploeg (voetbal_tournaments is één globale sleutel) zou hier onder de
  // verkeerde ploeg belanden. Enkel blokkeren als we het rooster van de actieve ploeg echt kennen —
  // is dat nog niet gesynct, dan is teamById() nietszeggend en mag een legitieme write niet sneuvelen.
  const bekend = getTeamsV2();
  if (cloudReady && t.teamId && bekend.length && !bekend.some(x => x.id === t.teamId)) {
    showToast('Dit tornooi hoort bij een andere ploeg — lokaal bewaard, niet gesynchroniseerd.', 'err');
    return;
  }
  const r = teamRef('tournaments/' + t.id); if (!r || !isAdmin) return;
  try { spelerTornooiSync(t); } catch (e) {}   // de carrière van de spelers, zie spelerTornooiRijen; nooit in de weg
  try {
    const { pub, priv } = splitTournamentSquad(t);
    r.set(pub).catch(_syncFail);
    const sr = trnSquadRef(t.id);
    if (sr) {
      if (priv.length) sr.set({ players: priv, updatedAt: t.updatedAt || Date.now() }).catch(_syncFail);
      else sr.remove().catch(_syncFail);
    }
  } catch (e) {}
}
// De niet-beschikbare spelers van een tornooi, met hun reden ("ziek", "blessure", …), horen NIET
// in de "tournaments"-node: die zit onder teams/$teamId en is dus leesbaar voor élk ploeglid —
// ook een kijker of een gast met viewer-rol, rechtstreeks via Firebase, buiten de UI om. Voor
// minderjarigen is dat het gevoeligste stukje data in de app. Ze verhuizen daarom naar teamNotes
// (beheerder-only, zie notesRef/database.rules.json), exact zoals de wedstrijdnotities. Zo is er
// géén rules-wijziging nodig.
// Bijwerking die precies klopt met de statsPublic-keuze ("Geselecteerd" blijft publiek, de rest
// niet): "niet geselecteerd" staat nergens opgeslagen (= rooster min selectie), dus zodra de
// absent-lijst weg is kan een kijker die twee groepen ook ruw niet meer onderscheiden.
// Lokaal blijft alles gewoon in één tornooi-object staan.
function trnSquadRef(id) { return notesRef('tournamentSquad/' + id); }
function splitTournamentSquad(t) {
  const pub = jclone(t);
  const priv = [];
  const sq = pub.squad;
  if (sq) {
    if (Array.isArray(sq.players)) {
      sq.players = sq.players.filter(p => {
        if (p && p.sel === 'absent') { priv.push(p); return false; }
        return true;
      });
    }
    // Oud formaat (squad.base/bench/absent): ook hier de absent-lijst afsplitsen, anders zet een
    // tornooi van vóór de players-vorm bij het eerste terugpushen stil zijn redenen publiek.
    if (Array.isArray(sq.absent)) {
      sq.absent.forEach(p => { if (p) priv.push(Object.assign({}, p, { sel: 'absent' })); });
      delete sq.absent;
    }
  }
  return { pub, priv };
}
function cloudOnLocalTournamentDelete(id) {
  const r = teamRef('tournaments/' + id); if (!r || !isAdmin || !id) return;
  try { r.remove().catch(_syncFail); } catch (e) {}
  try { const sr = trnSquadRef(id); if (sr) sr.remove().catch(_syncFail); } catch (e) {}
  try { spelerTornooiSync({ id }, true); } catch (e) {}   // de carrièrerijen die dit toestel schreef, weer weg
}
// ---- lezen ----
function stopTeamListeners() {
  for (const { ref, event } of teamListeners) { try { ref.off(event); } catch (e) {} }
  teamListeners = [];
  knownLiveMatchIds = new Set();
  knownScores = {};
  _presTeamData = {};   // aanwezigheid hoort bij de ploeg waar we naar luisterden
  mijnSpelerIds = []; _mijnSpelerBasis = [];   // idem: de koppeling geldt per ploeg
}
// Bij het wisselen van ploeg meteen de laatst gekende koppeling van DIE ploeg neerzetten, zodat de
// tegel met de naam van je kind er staat vóór de cloud antwoordt. Zie mijnSpelersOnthoud.
function mijnSpelersUitCacheZetten(teamId) { mijnSpelerIds = mijnSpelersUitCache(teamId); _mijnSpelerBasis = mijnSpelerIds.slice(); }
// ===================== EEN KIJKER GEKOPPELD AAN ZIJN EIGEN SPELER(S) =====================
// Tim, 27-09-2026: "een kijker koppelen aan een speler van een ploeg, dus als ouder eigenlijk, zodat
// ze ook de statistieken van die speler kunnen zien." De koppeling staat in een EIGEN tak
// (`teams/<id>/memberPlayers/<uid>/<rosterId>: true`) en niet bij `members`: daar staat enkel het
// woord 'admin' of 'viewer' als waarde, en er een object van maken zou de regels én elke lezer breken.
//
// HET IS EEN GORDIJN, GEEN SLOT — zelfde eerlijkheid als bij de oogjes van de statistieken en bij het
// blokkeren van een kijker per wedstrijd: een kijker krijgt de wedstrijden van de ploeg volledig op
// zijn toestel. Dit bepaalt wat de app hém toont, niet wat er technisch op zijn telefoon staat.
//
// STIL LEEG BIJ EEN FOUT. Staan de regels nog niet gepubliceerd, dan weigert Firebase deze lees en
// blijft de lijst gewoon leeg: de ouder ziet dan geen tegel, en verder werkt alles zoals voordien.
// Zelfde vangnet als bij de aanwezigheidstak (zie hierboven).
let mijnSpelerIds = [];
// De koppelingen binnen DEZE ploeg zoals ze in teams/<id>/memberPlayers staan; mijnSpelerIds is die lijst plus
// wat uit de koppeling op spelerniveau volgt (zie mijnSpelersHerbereken).
let _mijnSpelerBasis = [];
function mijnSpelers() { return mijnSpelerIds.slice(); }
// KOPPELEN OP SPELERNIVEAU, AFGELEID IN DE PLOEG (Tim, 28-11-2026). "Mijn speler" binnen een ploeg is elke speler
// in haar kern waarvan het globalId in mijnSpelerLinks staat (playerLinks/<eigen uid>), plus wat de beheerder
// vroeger per ploeg koppelde (memberPlayers). Zo hoeft er bij een doorgeschoven speler niets opnieuw gekoppeld,
// en bestaat "Koppel aan speler" op ploegniveau niet meer. Enkel wat de APP toont (een gordijn, geen slot).
// Geeft terug of de lijst veranderde, zodat de aanroeper enkel dan hertekent.
function mijnSpelersHerbereken() {
  let afgeleid = [];
  try {
    if (activeTeamId && rosterReady() && mijnSpelerLinks && Object.keys(mijnSpelerLinks).length) {
      const kern = (getTeamsV2()[0] || {}).players || [];
      afgeleid = kern.filter(p => p && p.id && p.globalId && mijnSpelerLinks[p.globalId]).map(p => p.id);
    }
  } catch (e) { afgeleid = []; }
  const alle = [...new Set([...(_mijnSpelerBasis || []), ...afgeleid])];
  const zelfde = alle.length === mijnSpelerIds.length && alle.every(id => mijnSpelerIds.includes(id));
  mijnSpelerIds = alle;
  if (!zelfde) mijnSpelersOnthoud(activeTeamId, alle);
  return !zelfde;
}
// Waar start de app? STANDAARD op de ploegenlijst (Mijn ploegen) — Tims keuze van 28-11-2026, voor iedereen.
// Wie liever rechtstreeks in zijn laatst gekozen ploeg opent, zet dat bij Instellingen → Opstarten: dat
// bewaren we als 'ploeg'. Zonder keuze (of bij een opslagfout) geldt de lijst. Per toestel in de opslag,
// zoals het donkere thema.
const START_SCHERM_KEY = 'voetbal_startscherm';
function startSchermKeuze() { try { return localStorage.getItem(START_SCHERM_KEY) === 'ploeg' ? 'ploeg' : 'ploegen'; } catch (e) { return 'ploegen'; } }
function setStartScherm(v) { try { if (v === 'ploeg') localStorage.setItem(START_SCHERM_KEY, 'ploeg'); else localStorage.removeItem(START_SCHERM_KEY); } catch (e) {} render(); }
// DE SPELERS WAARAAN IK GEKOPPELD BEN, ONAFHANKELIJK VAN EEN PLOEG (v2.40.0). globalId -> { t: ploegId, n: naam },
// uit playerLinks/<eigen uid>. Zie database.rules.json. Stil leeg bij een fout of zolang de regels niet live zijn.
let mijnSpelerLinks = {};
// DE PLOEG VAN MIJN KIND IN MIJN LIJST ZETTEN (Tim, 27-12-2026). Koppelt een clubbeheerder een ouder aan een kind, dan wordt die ouder
// ook kijker van de ploeg (volgPloegVanKind in speler-object.js). De ploegenlijst van de ouder zelf (users/<uid>/teams) mag die
// clubbeheerder niet schrijven, dus dat doet de ouder hier bij het openen. We nemen ENKEL een bestaand lidmaatschap over en
// voegen nooit zelf iemand toe: wie wegging of geblokkeerd is, heeft er geen en komt dus niet terug.
// Kandidaten: de ploeg uit de koppeling, en één keer per dag de ploegen uit de carrière (een kind in twee ploegen).
async function kindPloegenBijzetten(user) {
  try {
    const gids = Object.keys(mijnSpelerLinks || {});
    if (!gids.length || !user || user.isAnonymous || !fbdb) return;
    const ids = new Set(gids.map(g => (mijnSpelerLinks[g] || {}).t).filter(Boolean));
    const dagKey = 'voetbal_kindploegen_' + user.uid, vandaag = new Date().toDateString();
    let gedaan = false; try { gedaan = localStorage.getItem(dagKey) === vandaag; } catch (e) {}
    if (!gedaan) {
      for (const g of gids) Object.keys((await fbOnce(fbdb.ref('playerCareer/' + g + '/rows'))).val() || {}).forEach(t => ids.add(t));
      try { localStorage.setItem(dagKey, vandaag); } catch (e) {}
    }
    let erbij = false;
    for (const tid of ids) {
      if (userTeams[tid]) continue;
      try {
        const rol = (await fbOnce(fbdb.ref('teams/' + tid + '/members/' + user.uid))).val();
        if (!rol || !currentUser || currentUser.uid !== user.uid || userTeams[tid]) continue;
        const naam = (await fbOnce(fbdb.ref('teams/' + tid + '/info/name'))).val(); if (!naam) continue;
        if (!currentUser || currentUser.uid !== user.uid) return;
        userTeams[tid] = rol; teamNames[tid] = naam; erbij = true;
        fbdb.ref('users/' + user.uid + '/teams/' + tid).set(rol).catch(() => {});
      } catch (e) {}
    }
    if (!erbij) return;
    cacheUserTeams(user.uid, userTeams);
    if (view === 'teamselect') render();
  } catch (e) { /* bijkomend: mag het opstarten nooit storen */ }
}
async function laadMijnSpelerLinks(user) {
  mijnSpelerLinks = {};
  if (!user || !fbdb) return;
  // Lukt het lezen niet (geen verbinding), dan de laatst bewaarde lijst van DIT account op dit toestel (v3.0.4),
  // zodat de kaartjes onder Mijn spelers er ook offline staan. Een verouderde lijst geeft nooit toegang: de
  // cijfers zelf komen alleen uit de cloud, of uit wat een eerder bezoek hier bewaarde.
  const cacheSleutel = 'voetbal_carriere_links_' + user.uid;
  try {
    mijnSpelerLinks = (await fbOnce(fbdb.ref('playerLinks/' + user.uid))).val() || {};
    try { localStorage.setItem(cacheSleutel, JSON.stringify(mijnSpelerLinks)); } catch (e) {}
  } catch (e) {
    try { mijnSpelerLinks = JSON.parse(localStorage.getItem(cacheSleutel) || '{}') || {}; } catch (e2) { mijnSpelerLinks = {}; }
  }
  kindPloegenBijzetten(user);   // niet awaiten
  // Enkel hertekenen als er echt iets is om te tonen (anders flitst het startscherm voor niets).
  const afgeleidVeranderd = mijnSpelersHerbereken();   // de speler(s) in de actieve ploeg volgen uit deze koppeling
  if ((Object.keys(mijnSpelerLinks).length || afgeleidVeranderd) && (view === 'home' || view === 'teamselect' || view === 'stats' || view === 'playerDetail')) render();
}
// DE KOPPELING WORDT ONTHOUDEN OP DIT TOESTEL (Tim, 04-10-2026: "de naam van de gekoppelde speler
// komt later" — "en ik zie toch nog die flits"). Dat was één en dezelfde zaak: de koppeling komt uit
// de cloud, en zodra ze binnen was liet de luisteraar het hele startscherm opnieuw tekenen, want er
// komt een tegel bij met de naam van het kind. Dát is wat er flitste.
// Nu staat de laatst gekende koppeling per ploeg in de opslag van dit toestel, net als de clubnaam en
// het clublogo (zie rememberTeamClubId). Bij het openen staat de tegel er dus meteen, en als de cloud
// hetzelfde antwoordt verandert er niets — dus wordt er ook niets opnieuw getekend.
// Enkel een geheugensteun voor de WEERGAVE: wat je mag zien, beslissen de databankregels bij élke
// lees. Een verouderde vermelding levert dus nooit toegang op.
const MIJN_SPELERS_KEY = 'voetbal_mijn_spelers';
function mijnSpelersCache() {
  try { return JSON.parse(localStorage.getItem(MIJN_SPELERS_KEY) || '{}') || {}; } catch (e) { return {}; }
}
function mijnSpelersOnthoud(teamId, ids) {
  if (!teamId) return;
  try {
    const c = mijnSpelersCache();
    if (ids && ids.length) c[teamId] = ids; else delete c[teamId];
    localStorage.setItem(MIJN_SPELERS_KEY, JSON.stringify(c));
  } catch (e) {}
}
function mijnSpelersUitCache(teamId) {
  const v = mijnSpelersCache()[teamId];
  return Array.isArray(v) ? v : [];
}
// Mag ik de persoonlijke pagina van deze speler openen? Een beheerder altijd; een kijker enkel voor
// de speler(s) waaraan hij gekoppeld is. Een gast nooit.
function magSpelerZien(rosterId) {
  if (isGuest) return false;
  if (canSeeStats()) return true;
  return !!rosterId && mijnSpelerIds.includes(rosterId);
}
// Hangt er voor MIJ een speler aan deze ploeg? Bepaalt of de tegel op het startscherm verschijnt.
// OOK VOOR EEN BEHEERDER (Tim, 27-09-2026: "je moet ook ploegbeheerders aan een speler kunnen
// koppelen natuurlijk"). Voor hem verandert de koppeling niets aan wat hij mág zien — hij komt via de
// statistieken bij elke speler — maar een trainer is vaak zelf ouder, en dan is die ene tik naar zijn
// eigen kind precies even handig. Wat hij op die pagina ziet, blijft de volledige beheerdersweergave.
function heeftGekoppeldeSpeler() { return !isGuest && mijnSpelerIds.length > 0; }
// ===================== EEN ACCOUNT GEKOPPELD AAN ZIJN TRAINERSNAAM =====================
// Tim, 21-11-2026: een trainer (dezelfde persoon als de ploegbeheerder) moet als trainer herkend
// worden en zijn EIGEN cijfers kunnen zien: hoeveel wedstrijden hij trainde, bij welke ploegen.
// De koppeling staat op CLUBNIVEAU (`clubs/<clubId>/trainers/<uid>`) en is een tekst met de namen
// waaronder hij in wedstrijden staat, komma-gescheiden zoals het veld `trainer` van een wedstrijd
// (bv. "Kenny Dehaes, K. Dehaes"). Enkel de eigenaar en de clubbeheerder leggen ze, en de beheerder
// kiest de naam zelf — zo moet de vrije tekst in een wedstrijd niet exact met het account kloppen.
//
// HET IS EEN GORDIJN, GEEN SLOT, net als bij mijnSpelerIds: de wedstrijden van de club zijn voor elk
// clublid leesbaar en daar staat de trainer al bij. De regel bepaalt wie de koppeling kent en dus
// wie in de app zijn cijfers krijgt. STIL LEEG BIJ EEN FOUT: staan de regels nog niet gepubliceerd,
// dan blijft dit gewoon leeg en verschijnt er geen tegel. Het datamodel van wedstrijden en ploegen
// verandert niet; dit is één nieuwe, optionele node.
let mijnTrainerNamen = '';
const MIJN_TRAINER_KEY = 'voetbal_mijn_trainer';
function _trainerCache() { try { return JSON.parse(localStorage.getItem(MIJN_TRAINER_KEY) || '{}') || {}; } catch (e) { return {}; } }
function heeftTrainerKoppeling() { return !isGuest && staffList(mijnTrainerNamen).length > 0; }
// Haalt de koppeling van DEZE gebruiker voor de club van de actieve ploeg op. Eerst de laatst gekende
// waarde uit het toestel (zodat de tegel er meteen staat, zonder flits), dan de cloud. Hertekent het
// startscherm enkel als er echt iets verandert — zie dezelfde les bij mijnSpelersOnthoud.
function laadMijnTrainerKoppeling() {
  const clubId = activeClubId;
  if (!clubId || !currentUser || isGuest || !fbdb) {
    if (mijnTrainerNamen) { mijnTrainerNamen = ''; if (view === 'home') render(); }
    return;
  }
  const uitCache = _trainerCache()[clubId] || '';
  if (uitCache !== mijnTrainerNamen) mijnTrainerNamen = uitCache;
  const uid = currentUser.uid;
  // once() met een tweede callback: zo schrijft Firebase bij een geweigerde lezing (regels nog niet
  // live) geen rode fout in de log. Zelfde reden als de memberPlayers-luisteraar hierboven.
  fbdb.ref('clubs/' + clubId + '/trainers/' + uid).once('value', s => {
    if (activeClubId !== clubId) return;   // intussen van club gewisseld
    const nieuw = typeof s.val() === 'string' ? s.val().trim() : '';
    try { const c = _trainerCache(); if (nieuw) c[clubId] = nieuw; else delete c[clubId]; localStorage.setItem(MIJN_TRAINER_KEY, JSON.stringify(c)); } catch (e) {}
    if (nieuw === mijnTrainerNamen) return;
    mijnTrainerNamen = nieuw;
    if (view === 'home') render();
  }, () => { /* geen leesrecht of geen net: de tegel blijft zoals ze was */ });
}
function cloudListen() {
  if (!cloudReady || !activeTeamId) return;
  const addL = (path, event, fn) => {
    const r = teamRef(path); r.on(event, fn);
    teamListeners.push({ ref: r, event });
  };
  // Matches: child-niveau i.p.v. één 'value'-listener op de hele node — zo stuurt één
  // event tijdens een live wedstrijd (bv. een goal) enkel díe ene wedstrijd door, niet
  // het volledige seizoen opnieuw (zie B14-analyse: schaalde met de totale historiek).
  const mRef = teamRef('matches');
  mRef.on('child_added', s => applyCloudMatch(s.key, s.val()));
  mRef.on('child_changed', s => applyCloudMatch(s.key, s.val()));
  mRef.on('child_removed', s => applyCloudMatchRemoved(s.key));
  teamListeners.push({ ref: mRef, event: 'child_added' }, { ref: mRef, event: 'child_changed' }, { ref: mRef, event: 'child_removed' });
  // Eenmalige opruimbeurt bij het (opnieuw) beginnen luisteren: lokale fromCloud-wedstrijden
  // die niet meer in de cloud staan (bv. verwijderd terwijl dit toestel volledig offline was)
  // worden hier nog opgeruimd — child_removed vangt dit enkel op voor toekomstige verwijderingen.
  // teamNames[activeTeamId] meegeven zodat enkel wedstrijden van DEZE ploeg opgeruimd worden —
  // anders wist dit ook de lokale cache van een andere ploeg op hetzelfde toestel.
  mRef.once('value').then(s => cleanupOrphanMatches(new Set(Object.keys(s.val() || {})), teamNames[activeTeamId])).catch(() => {});
  addL('roster',  'value', s => applyCloudTeams(s.val() || []));
  addL('club',    'value', s => applyCloudClub(s.val()));
  addL('tournaments', 'value', s => applyCloudTournaments(s.val() || {}));
  // statsPublic live volgen: een beheerder die secties (on)zichtbaar maakt voor kijkers bereikt
  // zo ook toestellen met de app al open — voordien werd dit enkel eenmalig in selectTeam gelezen
  // (en zag een kijker die snel doorklikte even de defaults i.p.v. de echte keuzes).
  addL('info/statsPublic', 'value', s => {
    activeStatsPublic = s.val() || {};
    if (view === 'stats') loadStats();
  });
  // Notities enkel ophalen als beheerder (kijkers/gasten mogen dit pad sowieso niet lezen).
  if (isAdmin) {
    const nr = notesRef();
    if (nr) { nr.on('value', s => applyCloudNotes(s.val() || {})); teamListeners.push({ ref: nr, event: 'value' }); }
  }
  // WIE VOLGT ER MEE (v1.19.0). Enkel voor wie de ploeg beheert: de rules laten deze tak ook enkel
  // door een ploeg- of clubbeheerder (en de eigenaar) lezen. Een kijker heeft er niets aan en hoeft
  // niet te weten wie er nog meekijkt. Bij een fout (rules nog niet gepubliceerd) blijft de teller
  // gewoon leeg — de tweede callback vangt dat af, anders schrijft Firebase een rode fout in de log.
  if (isAdmin && !isGuest) {
    const pRef = fbdb.ref('presence/' + activeTeamId);
    pRef.on('value', s => { _presTeamData = s.val() || {}; updateVolgersBadge(); },
             () => { _presTeamData = {}; });
    teamListeners.push({ ref: pRef, event: 'value' });
  }
  // Live meeluisteren naar de EIGEN rol: goedkeuring/degradatie/verwijdering komt zo
  // meteen door i.p.v. pas na een app-herstart. Eerste waarde (huidige rol bij het
  // selecteren van de ploeg) wordt genegeerd — enkel échte wijzigingen doen iets.
  if (currentUser && !isGuest) {
    let first = true;
    addL('members/' + currentUser.uid, 'value', s => {
      if (first) { first = false; return; }
      onSelfRoleChanged(s.val());
    });
  }
  // Aan welke speler(s) ben IK gekoppeld in deze ploeg? Rechtstreeks en niet via addL, omdat we hier
  // een tweede callback nodig hebben: zonder die vangt Firebase de weigering niet af en schrijft ze
  // een rode fout in de log terwijl er niets aan de hand is (rules nog niet live). Zie mijnSpelerIds.
  if (currentUser && !isGuest) {
    const spRef = teamRef('memberPlayers/' + currentUser.uid);
    if (spRef) {
      spRef.on('value', s => {
        const v = s.val() || {};
        const nieuw = Object.keys(v).filter(k => v[k]);
        _mijnSpelerBasis = nieuw;
        const zelfde = !mijnSpelersHerbereken();
        mijnSpelersOnthoud(activeTeamId, mijnSpelerIds);
        // ENKEL HERTEKENEN ALS ER ÉCHT IETS VERANDERT. Deze luisteraar vuurt meteen bij het openen van
        // een ploeg, en dan staat er doorgaans precies wat er uit de opslag al gezet was (zie
        // selectTeam). Een hertekening zou dan het hele scherm opnieuw opbouwen zonder dat er iets
        // wijzigt — net dat zag Tim flitsen.
        if (zelfde) return;
        // Het startscherm en de statistieken tonen hierdoor iets anders; de rest van de app niet.
        if (view === 'home' || view === 'stats' || view === 'playerDetail') render();
      }, () => { _mijnSpelerBasis = []; mijnSpelersHerbereken(); });
      teamListeners.push({ ref: spRef, event: 'value' });
    }
  }
}

// Eigen rol gewijzigd door een (andere) beheerder terwijl de app open staat.
function onSelfRoleChanged(role) {
  const tid = activeTeamId;
  if (!tid || !currentUser) return;
  if (!role) {
    // Clubbeheerder behoudt toegang via zijn club, ook al is hij geen ploeglid (meer):
    // niet degraderen of wegsturen.
    if (isClubAdmin) return;
    // Uit de ploeg verwijderd → netjes terug naar het ploegkeuzescherm.
    stopTeamListeners();
    delete userTeams[tid];
    cacheUserTeams(currentUser.uid, userTeams);
    activeTeamId = null; isAdmin = false;
    localStorage.removeItem('voetbal_activeTeamId');
    forgetRosterCache(tid); rosterLoaded = false; rosterTeamId = null;
    rememberTeamClubLogo(tid, '');
    showToast('Je bent uit deze ploeg verwijderd.', 'err');
    go('teamselect', undefined, true);
    return;
  }
  userTeams[tid] = role;
  cacheUserTeams(currentUser.uid, userTeams);
  fbdb.ref('users/' + currentUser.uid + '/teams/' + tid).set(role).catch(() => {});
  const wasAdmin = isAdmin;
  // Een clubbeheerder blijft beheerder van de ploeg, ook al zet een ploegbeheerder zijn
  // ploeglidmaatschap op 'viewer'.
  isAdmin = (role === 'admin') || isClubAdmin;
  if (isAdmin === wasAdmin) return;
  // Rolafhankelijke listeners heropstarten (notities, aanvragen-teller) en UI verversen.
  stopTeamListeners(); cloudListen(); listenCoAdminRequests(); updateCloudChip();
  showToast(isAdmin ? 'Goedgekeurd! Je bent nu ploegbeheerder van deze ploeg.' : 'Je rol is gewijzigd naar kijker.', isAdmin ? 'ok' : 'err');
  render();
}

// Ploegnaam kan al gewijzigd zijn op club-niveau (via doRenameTeam, of van vóór de fix
// daarvoor) terwijl de roster-naam (Spelers-pagina, tornooiwizard) en bestaande wedstrijden
// nog een oudere naam dragen. Wordt aangeroepen bij elke rename én bij elke club-data-load
// (applyCloudClub) zodat ook al langer bestaande, nooit-gemigreerde mismatches zichzelf
// herstellen zonder dat iemand opnieuw op "Naam wijzigen" moet klikken.
async function syncTeamNaming(newName, extraOldNames) {
  if (!newName) return;
  const oldNames = new Set([...(extraOldNames || []), ...getTeamsV2().map(t => t.name).filter(Boolean)]);
  oldNames.delete(newName);
  if (!oldNames.size) return;
  const localRoster = getTeamsV2();
  if (localRoster.length) { localRoster.forEach(t => { t.name = newName; }); saveTeamsV2(localRoster); }
  if (isAdmin && fbdb && activeTeamId) {
    try {
      const rosterSnap = await fbdb.ref('teams/' + activeTeamId + '/roster').once('value');
      const roster = rosterSnap.val();
      if (roster) {
        const updates = {};
        for (const rid in roster) updates[rid + '/name'] = newName;
        await fbdb.ref('teams/' + activeTeamId + '/roster').update(updates);
      }
    } catch (e) {}
  }
  const matches = await dbAll();
  let migrated = false;
  for (const m of matches) {
    if (oldNames.has(m.teamName)) { m.teamName = newName; await dbSave(m); migrated = true; }
  }
  // Tornooien dragen óók een gedenormaliseerde teamName (voor de lijst en het verslag). Die bleef
  // op de oude naam staan na een naamswijziging, zodat een tornooi in de lijst nog "U11IP" toonde
  // terwijl de ploeg intussen anders heet.
  const trns = getTournaments();
  let trnMigrated = false;
  for (const t of trns) {
    if (oldNames.has(t.teamName)) { t.teamName = newName; saveTournament(t); trnMigrated = true; }
  }
  if (trnMigrated && currentTournament && oldNames.has(currentTournament.teamName)) currentTournament.teamName = newName;
  if ((migrated || trnMigrated) && (view === 'home' || view === 'matches' || view === 'tournaments' || view === 'tournament')) render();
}
function applyCloudClub(val) {
  if (!val) return;
  if (val.name) {
    localStorage.setItem('voetbal_club_name', val.name);
    syncTeamNaming(val.name).catch(() => {});
  }
  if (val.logo) localStorage.setItem('voetbal_club_logo', val.logo);
  if (val.theme) localStorage.setItem('voetbal_theme', val.theme); else localStorage.removeItem('voetbal_theme');
  applyStoredTheme();
  // HERTEKENEN, NIET OPNIEUW NAVIGEREN (Tim, 13-09-2026: "als ik op een ploegscherm kom en ik klik op
  // terug dan moet ik twee keer terug gaan alvorens ik terug naar het ploegkeuzescherm ga").
  // Dit is een LISTENER op de clubgegevens van de actieve ploeg: hij vuurt meteen na cloudListen()
  // en daarna bij elke wijziging. Stond je op het beginscherm, dan deed hij go('home') — en go()
  // schrijft een stap in de geschiedenis van de browser. Je koos dus een ploeg, de clubinfo kwam een
  // tel later binnen, en er stond een tweede 'home' achter je. De eerste terugveeg bracht je dan naar
  // hetzelfde scherm (er verandert niets zichtbaars) en pas de tweede naar het ploegkeuzescherm.
  // Gemeten 13-09-2026: 3 stappen na het kiezen van een ploeg, 4 na de eerste keer dat de listener
  // vuurde, 5 na de tweede — dus met het logo dat apart binnenkomt liep het zelfs op tot drie tikken.
  // render() doet precies wat hier nodig was en niets meer: het bouwt het HELE scherm opnieuw op,
  // kop inbegrepen — en daar staan de clubnaam en het logo. cloudRefreshUI() volstaat hier níét, want
  // dat vult voor het beginscherm alleen het inhoudsblok (loadHome) en laat de kop ongemoeid. Dat is
  // ook de reden waarom hier ooit go('home') stond.
  // Voor 'setup' blijft het wél een echte navigatie: zodra de clubgegevens er zijn, is dat scherm af.
  if (view === 'home') render();
  else if (view === 'setup') go('home');
  else cloudRefreshUI();
}
// DE KLOK VAN EEN BLOK VOLGT ZIJN EIGEN START- EN EINDSIGNAAL (29-08-2026)
//
// De gebeurtenissen worden bij een samenvoeging van beide kanten verenigd; de blokken (m.quarters)
// komen integraal van wie het laatst schreef. Schreef die als laatste met een verouderde kopie, dan
// staat er een klok bij die nooit gelopen heeft. Gebeurd op een echte wedstrijd van 29-08-2026: vier
// blokken kregen de kloktijd van drie uur ná de wedstrijd, kwart 4 stond op 55 minuten.
//
// Elk 'quarter_start'-event draagt zijn eigen `realTime` — gezet in dezelfde tel als `q.startTime`,
// dus in een gezonde wedstrijd schelen die hooguit een paar milliseconden. Wijken ze uren af, dan is
// de klok van dat blok niet te vertrouwen en bouwen we ze terug op uit de events zelf. Dat is exact
// de handmatige reparatie die de wedstrijd van 29-08-2026 heeft rechtgezet.
//
// DE STARTTIJD IS DE TOETS, NIET DE EINDTIJD. "Duur aanpassen" (pasKwartDuurToe) verzet bewust
// `q.endTime` zonder het einde-event te verplaatsen — een eindtijd die afwijkt is dus een geldige
// correctie van de gebruiker en mag nooit teruggedraaid worden. De starttijd verzet niets in de app
// nadat het blok geopend is, dus die is het enige betrouwbare ijkpunt. Klopt de start, dan blijft
// het blok volledig ongemoeid.
const KLOK_AFWIJKING_MS = 60000;   // een minuut speling; echte schade is uren
function herstelKlokUitEvents(m) {
  if (!m || !Array.isArray(m.quarters) || !Array.isArray(m.events) || !m.quarters.length) return false;
  let veranderd = false;
  // HET VROEGSTE SIGNAAL WINT. Na zo'n replay staan er twee startsignalen voor hetzelfde blok: het
  // echte en dat van het toestel dat er nog eens doorheen tikte. Een blok begint wanneer het voor het
  // eerst begon, dus het vroegste is per definitie het echte en het latere de replay. In een gezonde
  // wedstrijd is er maar één en verandert dit niets — "toch nog niet gestart" wist het oude
  // startsignaal mét tombstone, dus daar ontstaat geen tweede.
  const vroegste = (num, type) => m.events.reduce((t, e) =>
    (e && e.type === type && e.quarterNum === num && e.realTime && (t === 0 || e.realTime < t)) ? e.realTime : t, 0);
  for (const q of m.quarters) {
    if (!q || q.num == null) continue;
    const start = vroegste(q.num, 'quarter_start');
    // Geen startsignaal (of een wedstrijd van vóór dat events een kloktijd droegen): niets te toetsen.
    if (!start) continue;
    if (Math.abs((q.startTime || 0) - start) <= KLOK_AFWIJKING_MS) continue;
    q.startTime = start;
    // De pauzes van dat blok zijn niet te reconstrueren; ze zaten in de klok die we net weggooien.
    q.totalPaused = 0; q.pausedAt = null;
    if (q.endTime) {
      const eind = vroegste(q.num, 'quarter_end');
      if (eind > start) q.endTime = eind;
      else {
        // Zonder einde-event (een blok dat nooit netjes afgesloten is) schatten we: de laatste
        // gebeurtenis van dat blok die nog BINNEN een plausibele duur valt — drie keer de voorziene
        // duur. Die grens is geen meting maar een filter: de gebeurtenissen van de replay liggen uren
        // verderop en zouden er anders een blok van drie uur van maken. Bewust de laatste binnen de
        // grens en niet "alles of niets": één gebeurtenis van de replay mag de échte laatste
        // gebeurtenis niet wegduwen. Ligt er niets binnen de grens, dan de voorziene duur.
        const nominaal = (m.quarterDuration || 15) * 60000;
        const grens = start + 3 * nominaal;
        const laatste = m.events.reduce((t, e) =>
          (e && e.quarterNum === q.num && e.realTime > t && e.realTime <= grens) ? e.realTime : t, 0);
        q.endTime = laatste > start ? laatste : start + nominaal;
      }
    }
    veranderd = true;
  }
  return veranderd;
}
// Verwerkt precies één wedstrijd uit de cloud (via child_added/child_changed) — zelfde
// logica als voorheen in de over-alles-lopende applyCloudMatches, maar nu per item, zodat
// één cloud-wijziging niet langer het hele seizoen opnieuw verwerkt (zie B14).
// ELK VELD WAARIN EEN GEBEURTENIS NAAR EEN SPELER VERWIJST. Eén lijst, want vergeet er één en je
// mist precies de verwijzingen die je zoekt — bij het herstel van 15-09-2026 was dat `assistId`, en
// dan blijven er vier doelpunten zonder assistgever achter terwijl alles "opgelost" lijkt.
// detail-pdf.js gebruikt dezelfde lijst (SEL_EVT_VELDEN); dit bestand laadt eerst.
// `fouledId` kwam erbij in v2.19.0: bij een vrije trap VOOR ons de speler op wie de fout gemaakt is
// (playerId blijft wie ze neemt). Hier bijzetten is geen formaliteit — vergeet je dat, dan blijft er
// bij het wissen van een speler een verwijzing naar hem achter en denkt het herstel dat alles klopt.
const EVENT_SPELER_VELDEN = ['playerId', 'playerInId', 'playerOutId', 'assistId', 'fromId', 'pA', 'pB', 'fouledId'];
// Naar welke spelers verwijzen de gebeurtenissen van deze wedstrijd?
function eventSpelerIds(m) {
  const uit = new Set();
  ((m && m.events) || []).forEach(e => EVENT_SPELER_VELDEN.forEach(v => { if (e && e[v]) uit.add(e[v]); }));
  return uit;
}
// ===================== EEN OUDERE KOPIE DIE TEVOORSCHIJN KOMT (v2.29.0) =====================
// Tim, 08-11-2026: "als er een lokale kopie is die ouder is dan van de persoon die hem live bijhield en
// die dan ineens tevoorschijn komt, kan hij dan niet gevraagd worden wat hij wil doen?"
//
// WAT ER VROEGER GEBEURDE. Heeft dit toestel een kopie met een NIEUWER tijdstip (`updatedAt`) dan wat
// uit de cloud binnenkomt, dan won die kopie stil en werd ze teruggeduwd (zie het offline-vangnet in
// applyCloudMatch). Dat klopt voor wie offline iets bijhield: de cloud loopt dan achter. Maar het
// tijdstip zegt enkel wélke kopie het laatst bewaard werd, niet welke VERDER gevorderd is. Een kopie
// die in de voorbereiding bleef staan en achteraf nog eens aangeraakt werd, heeft een nieuwer tijdstip
// dan de wedstrijd die iemand anders live volgde — en kon die zo overschrijven of overstemmen.
//
// WANNEER WE NU VRAGEN. Enkel wanneer de lokale kopie nieuwer is ÉN de cloud verder gevorderd is op een
// manier die niet samen te voegen valt (cloudVoorsprong): een hogere status (gepland → bezig → afgelopen)
// of meer / afgesloten blokken (speeltijd). Wie zelf live bijhoudt of offline bijhield, is altijd de
// verste, en krijgt dus nooit een vraag. Een bewuste terugname (opnieuw beginnen) ook niet:
// _terugnameDektCloud herkent die.
//
// WAT DE STANDAARD IS. Tot je kiest, geldt de CLOUD-versie, met de gebeurtenissen die enkel hier staan
// erbij (de gewone samenvoeging). Je lokale kopie gaat intussen in het geheugen opzij (_conflictLokaal),
// zodat "mijn kopie bewaren" ze kan terugzetten. Sluit je het venster zonder te kiezen, dan blijft de
// cloud-versie staan: dat is de kant waar niets verloren gaat dat iemand live bijhield.
const STATUS_RANG = { planned: 0, live: 1, done: 2 };
function cloudVoorsprong(lokaal, cloud) {
  const uit = [];
  const rang = s => STATUS_RANG[s] ?? 0;
  if (rang(cloud.status) > rang(lokaal.status)) uit.push('status');
  const qL = Array.isArray(lokaal.quarters) ? lokaal.quarters : [];
  const qC = Array.isArray(cloud.quarters) ? cloud.quarters : [];
  const afgesloten = (lijst, num) => { const q = lijst.find(x => x && x.num === num); return !!(q && q.endTime); };
  if (qC.length > qL.length || qC.some(q => q && q.endTime && !afgesloten(qL, q.num))) uit.push('klok');
  return uit;
}
const _conflictLokaal = new Map();   // matchId -> kopie van dit toestel, vóór de cloud erover ging
const _conflictCloud = new Map();    // matchId -> wat er uit de cloud kwam
const _conflictGezien = new Set();   // matchId|cloudStempel: niet twee keer vragen over dezelfde cloudversie
// Eén zin over een versie van de wedstrijd, in gebruikerstaal.
function conflictSamenvatting(x) {
  const delen = [];
  delen.push(x.status === 'done' ? 'afgelopen' : x.status === 'live' ? 'bezig' : 'gepland');
  if (typeof heeftPlekkenOpHetVeld === 'function' && heeftPlekkenOpHetVeld(x)) delen.push('startopstelling ingevuld');
  else if ((x.players || []).length) delen.push('selectie ingevuld');
  const heeftUitslag = x.status === 'done' && !x.geenUitslag;
  if (heeftUitslag) {
    const thuis = (typeof isAway === 'function' && isAway(x)) ? `${x.scoreThem || 0}-${x.scoreUs || 0}` : `${x.scoreUs || 0}-${x.scoreThem || 0}`;
    delen.push('uitslag ' + thuis);
  }
  const q = Array.isArray(x.quarters) ? x.quarters : [];
  const gespeeld = q.filter(z => z && z.endTime).length;
  delen.push(q.length ? `speeltijd bijgehouden (${gespeeld} ${gespeeld === 1 ? 'deel' : 'delen'} afgesloten)` : 'speeltijd niet bijgehouden');
  const n = (Array.isArray(x.events) ? x.events : []).length;
  delen.push(`${n} gebeurtenis${n === 1 ? '' : 'sen'}`);
  const wanneer = x.updatedAt ? new Date(x.updatedAt).toLocaleString('nl-BE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  if (wanneer) delen.push(`laatst bewerkt ${wanneer}${x.updatedByNaam ? ' door ' + x.updatedByNaam : ''}`);
  return delen.join(' · ');
}
// Het venster. Staat er al een ander venster open (je zit midden in iets), dan wachten we: een
// formulier dat je aan het invullen bent, mag hier niet door verdwijnen.
function conflictVraag(id, poging) {
  const lokaal = _conflictLokaal.get(id), cloud = _conflictCloud.get(id);
  if (!lokaal || !cloud) return;
  const modal = document.getElementById('modal');
  const bezet = !modal || !modal.classList.contains('hidden');
  if (bezet) { if ((poging || 0) < 40) setTimeout(() => conflictVraag(id, (poging || 0) + 1), 3000); return; }
  const titel = esc(lokaal.opponent || cloud.opponent || 'deze wedstrijd') + (lokaal.date ? ' (' + esc(lokaal.date.split('-').reverse().join('/')) + ')' : '');
  openModal(`<h3>${icI(IC.warn)} Twee versies van een wedstrijd</h3>
    <p style="font-size:14px;color:var(--txt2);margin-bottom:12px">Voor <b>${titel}</b> is de versie op dit toestel later bewerkt, maar de cloud is verder gevorderd.</p>
    <div class="card" style="margin-bottom:8px"><b>In de cloud</b><br><span style="font-size:13px;color:var(--txt2)">${esc(conflictSamenvatting(cloud))}</span></div>
    <div class="card" style="margin-bottom:12px"><b>Op dit toestel</b><br><span style="font-size:13px;color:var(--txt2)">${esc(conflictSamenvatting(lokaal))}</span></div>
    <button class="btn btn-green" onclick="conflictKies('${id}','cloud')">${icI(IC.check)} De cloud-versie houden (aanbevolen)</button>
    <p style="font-size:12px;color:var(--txt2);margin:4px 0 12px">Dat is wat nu al geldt. Gebeurtenissen die enkel op dit toestel staan, blijven erbij.</p>
    <button class="btn btn-red" onclick="conflictKies('${id}','vraag')">Mijn versie van dit toestel bewaren…</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="conflictKies('${id}','later')">Later beslissen</button>`);
}
function conflictKies(id, keuze) {
  if (keuze === 'later') { closeModal(); return; }   // de cloud-versie blijft intussen staan
  if (keuze === 'cloud') {
    _conflictLokaal.delete(id); _conflictCloud.delete(id);
    closeModal(); showToast('De cloud-versie blijft staan.', 'ok'); return;
  }
  const lokaal = _conflictLokaal.get(id), cloud = _conflictCloud.get(id);
  if (!lokaal || !cloud) { closeModal(); return; }
  if (keuze === 'vraag') {
    // Tweede stap, met de gevolgen erbij: dit is niet terug te draaien.
    const weg = [];
    if (cloud.status !== lokaal.status) weg.push('de status ("' + (cloud.status === 'done' ? 'afgelopen' : cloud.status === 'live' ? 'bezig' : 'gepland') + '")');
    if ((cloud.quarters || []).length > (lokaal.quarters || []).length) weg.push('de bijgehouden speeltijd en de delen van de cloud-versie');
    openModal(`<h3>${icI(IC.warn)} Je versie bewaren?</h3>
      <p style="font-size:14px;color:var(--txt2);margin-bottom:10px">Jouw kopie wordt naar de cloud gestuurd en <b>vervangt</b> wat daar staat, voor alle toestellen.</p>
      <div class="nudge" style="margin-bottom:12px">${icI(IC.warn)} <b>Bestaande gegevens gaan verloren</b>${weg.length ? ': ' + esc(weg.join(', ')) : ''}. Wie de wedstrijd live bijhield, ziet zijn gegevens verdwijnen. Dit kan je niet ongedaan maken.</div>
      <button class="btn btn-red" onclick="conflictKies('${id}','lokaal')">Ja, mijn versie vervangt de cloud</button>
      <button class="btn btn-gray" style="margin-top:8px" onclick="conflictVraag('${id}')">Terug</button>`);
    return;
  }
  if (keuze === 'lokaal') {
    (async () => {
      try {
        if (!isAdmin) { showToast('Enkel een ploegbeheerder kan dit.', 'err'); closeModal(); return; }
        // De versie van dit toestel zoals ze was, vóór de cloud erover ging. Nieuw tijdstip: dit is nu
        // het laatste woord, ook voor wie de oude cloud-versie nog op zijn toestel heeft staan.
        const k = jclone(lokaal);
        k.updatedAt = Date.now();
        if (typeof currentUser !== 'undefined' && currentUser) { k.updatedBy = currentUser.uid; if (currentUser.displayName) k.updatedByNaam = currentUser.displayName; }
        await dbPutLocal(k);
        const r = teamRef('matches/' + id);
        // Rechtstreeks schrijven: het voorzichtige pad (_cloudMatchSchrijfVoorzichtig) weigert een kopie
        // zonder blokken over een cloud mét blokken, en dat is hier net wat je bewust gekozen hebt.
        if (r) _cloudMatchSchrijf(r, k);
        if (typeof match !== 'undefined' && match && match.id === id) match = k;
        _conflictLokaal.delete(id); _conflictCloud.delete(id);
        closeModal(); cloudRefreshUI();
        showToast('Jouw versie staat nu in de cloud.', 'ok');
      } catch (e) { showToast('Bewaren mislukt, probeer opnieuw.', 'err'); }
    })();
  }
}
async function applyCloudMatch(id, m) {
  if (!db || !m) return;
  m.id = id; m.fromCloud = true;
  if (!Array.isArray(m.events)) m.events = [];
  if (!Array.isArray(m.players)) m.players = [];
  if (!Array.isArray(m.quarters)) m.quarters = [];
  // BEN IK VOOR DEZE WEDSTRIJD BUITENGESLOTEN? Dan houdt dit toestel er niets van bij. Dit staat
  // vóór de hele samenvoeging hieronder, want er valt niets samen te voegen: deze kopie hoort hier
  // niet te liggen. Enkel voor een kijker (matchGeblokkeerdVoorMij is onwaar voor wie de ploeg
  // beheert), en zonder één melding — zie de uitleg daar.
  // Wordt de blokkade later weer opgeheven, dan verandert de wedstrijd in de cloud en komt ze langs
  // dezelfde weg gewoon opnieuw binnen.
  if (matchGeblokkeerdVoorMij(m)) {
    await dbDelLocal(id);
    // Stond ze net open? Dan terug naar de lijst. Stil, via go() zodat geschiedenis en tellers
    // kloppen — dezelfde weg als de poortwachter in go() zelf.
    if (typeof match !== 'undefined' && match && match.id === id && ['prep', 'live', 'detail'].includes(view)) {
      match = null;
      go('matches', undefined, true);
    } else cloudRefreshUI(id);
    return;
  }
  const existing = await dbGet(id);
  // EEN NIEUWERE LOKALE KOPIE DIE ACHTER STAAT OP DE CLOUD? Dan vragen we wat je wil (zie het blok
  // "Een oudere kopie die tevoorschijn komt" hierboven) en geldt tot dan de cloud-versie: het
  // offline-vangnet hieronder slaat dit geval over. Enkel voor een beheerder, en één keer per cloudversie.
  let conflictVoorsprong = [];
  if (existing && isAdmin && (existing.updatedAt || 0) > (m.updatedAt || 0) && !_terugnameDektCloud(existing, m)) {
    conflictVoorsprong = cloudVoorsprong(existing, m);
    if (conflictVoorsprong.length) {
      const sleutel = id + '|' + (m.updatedAt || 0);
      if (!_conflictGezien.has(sleutel)) {
        _conflictGezien.add(sleutel);
        _conflictLokaal.set(id, jclone(existing));
        _conflictCloud.set(id, jclone(m));
        setTimeout(() => conflictVraag(id), 0);
      }
    }
  }
  // Offline-vangnet: is de lokale versie recenter bewerkt dan wat de cloud heeft
  // (bv. wedstrijd offline afgewerkt en app afgesloten vóór de sync kon gebeuren)?
  // Dan lokaal behouden en opnieuw pushen i.p.v. overschrijven met de oude cloud-versie.
  //
  // MAAR NOOIT DE GEBEURTENISSEN VAN DE ANDER WEGGOOIEN (29-08-2026). Dit vangnet nam de lokale
  // kopie integraal en liet het binnenkomende object vallen — inclusief events die hier niet
  // stonden. Een toestel dat zonder verbinding door een al gespeelde wedstrijd tikte, leerde dus
  // nooit iets: het wist niet dat die blokken elders al gespeeld waren, de wachter in startQuarter
  // kon niet afgaan, en bij het herverbinden won zijn klok. Zo raakte een echte wedstrijd op
  // 29-08-2026 zijn vier kwartkloktijden kwijt en stond elke pauzewissel dubbel.
  // De verhouding blijft wat ze was — de lokale kopie wint — maar de events worden verenigd, met
  // dezelfde tombstone-regel als de gewone merge hieronder: wat bewust gewist is, komt niet terug.
  //
  // NOOIT VOOR EEN LOKALE KOPIE ZONDER BLOKKEN TERWIJL ER BINNENKOMT MÉT BLOKKEN (04-10-2026).
  // Dit vangnet beschermt werk dat zonder verbinding gebeurde — en een kopie zonder blokken draagt
  // geen gespeelde wedstrijd, dus er valt niets te beschermen. Het stond bovendien VÓÓR wachter 1,
  // zodat die hier nooit aan bod kwam: een toestel dat de wedstrijd nog in de voorbereiding had staan
  // en toevallig een recenter tijdstip droeg, won van een wedstrijd die elders volledig gespeeld was.
  // Dat is precies de vorm die op 30-09 en 04-10-2026 twee verslagen kostte.
  //
  // EN HET MAAKTE SINDS v1.99.11 EEN LUS. Wachter 3 weigert zo'n kopie weg te schrijven en haalt de
  // cloudversie op; die komt hier binnen, dit vangnet verklaart de lokale kopie opnieuw tot winnaar,
  // duwt ze opnieuw door, wachter 3 weigert opnieuw… Gemeten: negen lezingen van de databank na
  // elkaar en geen einde in zicht. Hier overslaan breekt de lus bij de wortel; de gewone samenvoeging
  // hieronder kent de grafstenen en handelt een echte terugname correct af.
  const lokaalZonderBlokken = !!existing && !((existing.quarters || []).length) && !!((m.quarters || []).length);
  if (existing && isAdmin && !lokaalZonderBlokken && !conflictVoorsprong.length && (existing.updatedAt || 0) > (m.updatedAt || 0)) {
    if (!Array.isArray(existing.events)) existing.events = [];
    // Tombstones van beide kanten verenigen, net als bij de gewone merge hieronder. De vergelijking
    // gaat over de VERZAMELING en niet over de lijstlengte: een dubbel merkje in de lijst zou anders
    // een echt verschil kunnen maskeren. De unie is per definitie een superset van wat we hadden,
    // dus gelijke grootte betekent hier gelijke inhoud.
    const tombLokaal = new Set([...(m.deletedEventIds || []), ...(existing.deletedEventIds || [])]);
    const tombNieuw = tombLokaal.size !== new Set(existing.deletedEventIds || []).size;
    if (tombNieuw) existing.deletedEventIds = [...tombLokaal];
    const hier = new Set(existing.events.map(e => e && e.id));
    const erbij = (m.events || []).filter(e => e && e.id && !hier.has(e.id) && !tombLokaal.has(e.id));
    // Bracht de cloud een merkje voor een event dat wij nog hebben, dan moet dat hier ook weg —
    // anders blijft het staan op het toestel waar het net verwijderd had moeten worden.
    let gewijzigd = tombNieuw;
    if (erbij.length || tombNieuw) {
      existing.events = [...existing.events.filter(e => e && !tombLokaal.has(e.id)), ...erbij]
        .sort(eventVolgorde);
      recomputeScore(existing); recomputeOnField(existing);
      // Zelfde herbouw als bij de gewone merge verderop: zonder dit staat een invaller van het
      // andere toestel wel op het veld maar zonder plaats.
      try {
        if (typeof rebuildPositions === 'function' && typeof playersAtPeriodStart === 'function'
            && Array.isArray(existing.quarters) && existing.quarters.length) {
          rebuildPositions(existing, playersAtPeriodStart(existing, 1));
        }
      } catch (e) { /* een mislukte herbouw mag de sync nooit breken */ }
      gewijzigd = true;
    }
    // Ook hier de klok toetsen: net de events van de ander erbij, dus nu pas is te zien of onze
    // eigen blokken een kloktijd dragen die nooit gelopen heeft.
    if (herstelKlokUitEvents(existing)) gewijzigd = true;
    // Lokaal ook echt bewaren: anders leeft de vereniging enkel in de push en weet dít toestel
    // nog steeds van niets — precies het gat dat we hier dichten.
    if (gewijzigd) { await dbPutLocal(existing); cloudRefreshUI(id); }
    cloudOnLocalMatchSave(existing);
    return;
  }
  // Tombstones van beide kanten verenigen vóór de event-merge: een bewust verwijderd
  // event mag nooit "terugkomen" via een ander toestel of een oude back-up.
  const tomb = new Set([...(m.deletedEventIds || []), ...((existing && existing.deletedEventIds) || [])]);
  // EEN BLOK ZONDER START BESTAAT NIET (v1.4.1). De tombstones golden enkel voor de GEBEURTENISSEN;
  // de blokken (m.quarters) werden altijd integraal van de cloud overgenomen. Nam je een blok terug
  // ("Toch nog niet gestart") of begon je opnieuw, en schreef een tweede toestel daarna nog met zijn
  // verouderde gegevens, dan kwam het blok terug zonder zijn quarter_start: een kwart dat volgens de
  // gegevens nooit begonnen is, met speelminuten die niet meer kloppen. Gemeten met de
  // samenvoegtest van 24-08-2026; het gold ook al voor "Opnieuw beginnen", dus niet nieuw.
  // Welke blokken hun start kwijt zijn, moeten we WEL vóór het filteren vaststellen — daarna is het
  // event weg en weten we niet meer bij welk blok het hoorde.
  // De gewiste startgebeurtenissen zélf bijhouden (niet enkel hun bloknummer): staat er straks
  // blijkt dat het blok tóch gespeeld is, dan kunnen we ze alleen zó terugzetten.
  const gewisteStarts = tomb.size
    ? (m.events || []).filter(e => e.type === 'quarter_start' && tomb.has(e.id) && e.quarterNum != null)
    : [];
  if (tomb.size) {
    m.deletedEventIds = [...tomb];
    const before = m.events.length;
    m.events = m.events.filter(e => !tomb.has(e.id));
    if (m.events.length !== before) { recomputeScore(m); recomputeOnField(m); }
  }
  if (gewisteStarts.length) {
    // Blijft er in zo'n blok tóch nog een gebeurtenis over, dan heeft het andere toestel dat blok
    // wél degelijk gespeeld (bv. daar een doelpunt gelogd nadat jij het blok terugnam). Dan is het
    // terugnemen achterhaald: het blok blijft staan en zijn start komt terug. Nooit stil iemands
    // doelpunt weggooien om een blok te kunnen verwijderen.
    const nogInGebruik = new Set((m.events || []).filter(e => e.quarterNum != null).map(e => e.quarterNum));
    const terug = gewisteStarts.filter(e => nogInGebruik.has(e.quarterNum));
    const weg = new Set(gewisteStarts.filter(e => !nogInGebruik.has(e.quarterNum)).map(e => e.quarterNum));
    if (terug.length) {
      const terugIds = new Set(terug.map(e => e.id));
      m.deletedEventIds = (m.deletedEventIds || []).filter(id => !terugIds.has(id));
      m.events = [...m.events, ...terug].sort(eventVolgorde);
      recomputeScore(m); recomputeOnField(m);
    }
    if (weg.size) {
      m.quarters = (m.quarters || []).filter(q => !weg.has(q.num));
      if (m.keeperByQ) weg.forEach(q => { delete m.keeperByQ[q]; });
      // De teller van het huidige blok mee terugschuiven, anders wijst ze naar een blok dat er niet
      // meer is en staat het livescherm naar een leegte te kijken.
      const hoogste = (m.quarters || []).reduce((a, q) => Math.max(a, q.num || 0), 0);
      if ((m.currentQuarter || 0) > hoogste) {
        m.currentQuarter = hoogste;
        m.quarterStatus = hoogste ? 'between' : 'not_started';
        if (!hoogste && m.status === 'live') { m.status = 'planned'; delete m.startLineup; }
      }
    }
  }
  // ===== WACHTER 1: EEN WEDSTRIJD ZONDER BLOKKEN OVERSCHRIJFT ER GEEN MÉT BLOKKEN =====
  // (Tim, 15-09-2026. Een toestel dat deze wedstrijd nog in de VOORBEREIDING had staan, kreeg
  // ploegbeheerder-rechten en duwde die versie door: vier blokken naar nul, afgesloten naar gepland,
  // startopstelling weg. De gebeurtenissen overleefden wel — de merge hieronder doet zijn werk — maar
  // een wedstrijd met 44 gebeurtenissen en geen enkel blok toont een leeg verslag.)
  //
  // HET ONDERSCHEID ZIT IN DE GRAFSTENEN, en daarom werkt deze wachter. De twee wegen die een blok
  // écht terugnemen — "Opnieuw beginnen" (doResetMatch) en "Toch nog niet gestart"
  // (doTerugNaarPauze) — zetten een grafsteen op elk event dat ze weghalen. Een terugname brengt dus
  // per definitie merkjes mee die onze events dekken. De kapotte kopie van 15-09-2026 had er nul.
  // Blijft er na het filteren hierboven lokaal nog een gebeurtenis over die NIET getombsteend is,
  // terwijl de binnenkomende kopie geen enkel blok heeft, dan is dat geen terugname maar een
  // achterstand. Dan houden we wat we hebben en duwen we het terug.
  const lokaalLevend = (existing && Array.isArray(existing.events))
    ? existing.events.filter(e => e && e.id && !tomb.has(e.id)) : [];
  if (existing && lokaalLevend.length && (existing.quarters || []).length && !(m.quarters || []).length) {
    existing.deletedEventIds = [...tomb];
    // Wat de cloud wél heeft en wij niet, nemen we mee — we willen enkel de regressie tegenhouden,
    // niet het werk van de ander weggooien.
    const hier = new Set(existing.events.map(e => e && e.id));
    const erbij = (m.events || []).filter(e => e && e.id && !hier.has(e.id) && !tomb.has(e.id));
    if (erbij.length) {
      existing.events = [...existing.events.filter(e => e && !tomb.has(e.id)), ...erbij]
        .sort(eventVolgorde);
    }
    recomputeScore(existing); recomputeOnField(existing);
    await dbPutLocal(existing);
    // Enkel een beheerder kan terugduwen; bij een kijker blijft het bij "hou lokaal wat je hebt",
    // en dat is precies genoeg om te vermijden dat zijn scherm leegloopt.
    cloudOnLocalMatchSave(existing);
    cloudRefreshUI(id);
    return;
  }
  // Merge: lokale events die nog niet in de cloud zitten bewaren (co-admin conflict-fix)
  let eventsGemerged = false;
  if (existing && Array.isArray(existing.events) && existing.events.length) {
    const cloudEventIds = new Set(m.events.map(e => e.id));
    const localOnly = existing.events.filter(e => e.id && !cloudEventIds.has(e.id) && !tomb.has(e.id));
    if (localOnly.length) {
      m.events = [...m.events, ...localOnly].sort(eventVolgorde);
      recomputeScore(m); recomputeOnField(m);
      eventsGemerged = true;
      // De cloud mist events die wij wél hebben (andere beheerder overschreef ze met een
      // verouderd object) → gemergde versie terugpushen zodat alle toestellen convergeren.
      // Geen lus-gevaar: na de echo zijn er geen localOnly-events meer en stopt dit vanzelf.
      cloudOnLocalMatchSave(m);
    }
  }
  // ===== WACHTER 2: SPELERS NOOIT OVERNEMEN ALS DE GEBEURTENISSEN DAARDOOR IN HET NIETS WIJZEN =====
  // (Zelfde storing van 15-09-2026, en dit is de helft die de schade eigenlijk aanrichtte.) De
  // gebeurtenissen worden hierboven netjes verenigd, maar `m.players` komt INTEGRAAL van de andere
  // kant. Kwam die kopie uit de voorbereidingsfase, dan heeft de app daar de selectie opnieuw
  // opgebouwd en draagt elke speler een NIEUW id. Resultaat: 44 gebeurtenissen die verwijzen naar
  // negen spelers die niet meer in de lijst staan. De gegevens zijn er dan nog, maar het verslag is
  // leeg — geen doelpuntenmakers, geen speelminuten, geen opstelling. Precies wat Tim zag.
  //
  // Het zijn dezelfde kinderen; alleen de id's verschillen. Dekt ONZE lijst alle verwijzingen en die
  // van de ander niet, dan houden we de onze. Dat is de enige keuze die niets kapotmaakt: elke
  // verwijzing blijft geldig, en de namen zijn identiek.
  // Dan horen de startopstelling en de keeperminuten mee: die dragen dezelfde id's, dus ze los van
  // elkaar overnemen zou het gat gewoon verplaatsen.
  if (existing && Array.isArray(existing.players) && existing.players.length) {
    const nieuweIds = new Set((m.players || []).map(p => p && p.id));
    const wees = [...eventSpelerIds(m)].filter(pid => !nieuweIds.has(pid));
    if (wees.length) {
      const onzeIds = new Set(existing.players.map(p => p && p.id));
      if (wees.every(pid => onzeIds.has(pid))) {
        m.players = existing.players;
        if (Array.isArray(existing.startLineup) && existing.startLineup.length
          && !(m.startLineup || []).every(s => s && onzeIds.has(s.id))) m.startLineup = existing.startLineup;
        if (existing.keeperByQ) m.keeperByQ = existing.keeperByQ;
        recomputeOnField(m);
      }
    }
  }
  // OOK DE PLAATSEN HERBOUWEN (v1.6.2) — punt 22 van de openstaande lijst.
  // De gebeurtenissen mergen hierboven correct, maar `m.players` wordt integraal overgenomen van
  // wat er binnenkomt. Wisselden twee beheerders op hetzelfde moment, dan overleefden beide wissels
  // wél (recomputeOnField zet allebei de invallers op het veld), maar de invaller van het
  // "verliezende" toestel kwam er zonder PLAATS op te staan: x/y bleven leeg, want in het
  // binnengekomen spelersobject stond hij nog op de bank. Gemeten met twee echte toestellen op
  // 24-08-2026: acht spelers op het veld, beide wissels in het verloop, maar "Ilias@undefined".
  // Gevolg: hij ontbreekt op het velddiagram, in de PDF en in de positiestatistiek.
  // Herbouwen lost het volledig op (gemeten: Ilias komt terug op LV, de plek van wie hij verving).
  // Dit is exact dezelfde reconstructie die het verslag en de PDF gebruiken om een blok te tekenen,
  // dus ze kan per definitie geen andere waarheid opleveren dan wat er straks getoond wordt — in
  // het normale geval is het een no-op.
  // Twee aanleidingen: (1) we hebben net events samengevoegd, (2) er staat iemand op het veld
  // zonder plaats. Dat tweede maakt het zelfherstellend voor wedstrijden die al in die toestand
  // bewaard zijn.
  // DE KLOK RECHTZETTEN (29-08-2026). Staat hier, ná de event-merge: pas dan zijn alle start- en
  // eindsignalen van beide toestellen bij elkaar en is er iets om tegen te toetsen. In een gezonde
  // wedstrijd is dit een no-op; is er een blok met een kloktijd die nooit gelopen heeft, dan wordt ze
  // hier stil rechtgezet — óók bij wedstrijden die al beschadigd bewaard staan, want deze controle
  // loopt bij élke cloud-update en niet enkel wanneer er events samengevoegd zijn.
  const klokHersteld = herstelKlokUitEvents(m);
  const gatInOpstelling = (m.players || []).some(p => p.onField && typeof p.x !== 'number');
  if ((eventsGemerged || gatInOpstelling || klokHersteld) && Array.isArray(m.quarters) && m.quarters.length) {
    try {
      if (typeof rebuildPositions === 'function' && typeof playersAtPeriodStart === 'function') {
        rebuildPositions(m, playersAtPeriodStart(m, 1));
      }
    } catch (e) { /* een mislukte herbouw mag de sync nooit breken */ }
  }
  // Notities zitten niet (meer) in het cloud-object (zie cloudOnLocalMatchSave) — lokaal bewaarde
  // notities overnemen zodat ze niet verdwijnen tot de aparte teamNotes-listener ze aanvult.
  if (existing) {
    if (existing.notes && m.notes === undefined) m.notes = existing.notes;
    if (existing.notesPerDeel && m.notesPerDeel === undefined) m.notesPerDeel = existing.notesPerDeel;
    if (Array.isArray(existing.players)) {
      const noteMap = new Map(existing.players.filter(p => p.note).map(p => [p.id, p.note]));
      if (noteMap.size) m.players.forEach(p => { if (noteMap.has(p.id)) p.note = noteMap.get(p.id); });
    }
    // Foto's gaan bewust nooit naar de cloud (te groot voor RTDB) — lokale foto's overnemen zodat
    // de cloud-echo ze niet wist. De functie is weg sinds v1.5.0; dit blijft staan voor wedstrijden
    // van vóór die versie. Ze stilzwijgend laten wissen door een echo zou gegevens van de gebruiker
    // vernietigen zonder dat hij erom vroeg — ze zijn onzichtbaar geworden, niet weggegooid.
    if (existing.photo1 && m.photo1 === undefined) m.photo1 = existing.photo1;
    if (existing.photo2 && m.photo2 === undefined) m.photo2 = existing.photo2;
  }
  // ER IS NOG IEMAND MET DEZE WEDSTRIJD BEZIG (Tims keuze, 25-08-2026). Gebeurtenissen, blokken en
  // plaatsen worden netjes samengevoegd, maar alles wat NIET uit gebeurtenissen af te leiden is —
  // de klokstand en de wissels die je klaarzet — komt integraal van wie het laatst schreef. Twee
  // mensen die tegelijk bijhouden, kunnen elkaars pauze of klaargezette wissels dus stil wissen.
  // Tim koos ervoor dat niet technisch op te lossen maar zichtbaar te maken: aan de zijlijn is het
  // toch één iemand die het doet, en de verrassing is het echte probleem.
  // Enkel bij een LOPENDE wedstrijd, en enkel voor wie ze zelf mag bijhouden — een kijker kan niets
  // overschrijven. De echo van je eigen schrijfactie draagt jouw eigen uid en telt dus niet mee.
  //
  // ALLEEN BIJ EEN PLOEG DIE IN "JOUW PLOEGEN" STAAT (Tim, 12-10-2026: "ik krijg altijd een melding
  // dat er iemand anders met die wedstrijd bezig is, maar dat is ambetant"). `canLive()` hing hier
  // alleen aan `isAdmin`, en dat staat voor een clubbeheerder — en zeker voor de eigenaar — op élke
  // ploeg aan. Wie uit nieuwsgierigheid meekijkt bij een wedstrijd van een andere ploeg, kreeg dus
  // telkens te horen dat er iemand anders bezig is. Dat klopt ook: díé ander is de afgevaardigde die
  // het hoort te doen.
  // De melding gaat over "pas op, jullie zitten er samen in", en dat is enkel zinvol wanneer je die
  // ploeg ook echt volgt. `userTeams` is precies de lijst achter "Mijn ploegen".
  const eigenPloeg = !!(userTeams || {})[activeTeamId];
  if (m.status === 'live' && m.updatedBy && typeof currentUser !== 'undefined' && currentUser
      && m.updatedBy !== currentUser.uid && typeof canLive === 'function' && canLive() && eigenPloeg) {
    _andereBeheerder = { matchId: id, when: Date.now() };
  }
  await dbPutLocal(m);
  // Een rechtgezette klok ook terugduwen, zodat alle toestellen op dezelfde tijden uitkomen. Geen
  // lus-gevaar: na de echo klopt de klok en geeft herstelKlokUitEvents niets meer terug.
  // `updatedAt` blijft bewust ongemoeid — dit is een reparatie, geen bewerking van de gebruiker.
  if (klokHersteld) cloudOnLocalMatchSave(m);
  // Notificatie voor kijkers: toon eenmalig als wedstrijd live gaat
  if (!isAdmin && m.status === 'live' && !knownLiveMatchIds.has(id)) {
    knownLiveMatchIds.add(id);
    knownScores[id] = { us: m.scoreUs || 0, them: m.scoreThem || 0 };
    notifyLiveMatch(m);
  } else if (m.status !== 'live') {
    knownLiveMatchIds.delete(id);
    delete knownScores[id];
  } else if (!isAdmin && m.status === 'live' && knownScores[id]) {
    const prev = knownScores[id];
    const newUs = m.scoreUs || 0, newThem = m.scoreThem || 0;
    if (newUs > prev.us) notifyGoal(m, true, newUs, newThem);
    else if (newThem > prev.them) notifyGoal(m, false, newUs, newThem);
    knownScores[id] = { us: newUs, them: newThem };
  }
  cloudRefreshUI(id);
}
// Eén wedstrijd is uit de cloud verwijderd (bv. door een beheerder) — lokaal meenemen.
async function applyCloudMatchRemoved(id) {
  if (!db) return;
  const existing = await dbGet(id);
  if (existing && existing.fromCloud) await dbDelLocal(id);
  knownLiveMatchIds.delete(id);
  delete knownScores[id];
  cloudRefreshUI();
}
// Eenmalige opruimbeurt bij het starten van cloudListen(): lokale fromCloud-wedstrijden die
// niet (meer) in de huidige cloud-snapshot staan worden verwijderd. child_removed vangt dit
// enkel op voor verwijderingen die gebeuren TERWIJL dit toestel actief luistert; wat al weg
// was vóór het opnieuw verbinden (bv. na lang offline zijn) wordt hier ingehaald.
// teamName beperkt dit tot wedstrijden van de ploeg die nu aan het syncen is — de lokale
// 'matches'-store is niet per ploeg gescheiden, dus zonder deze check zou een ploegwissel
// ook de cache van een ANDERE ploeg op dit toestel wissen. Onbekende teamName (nog niet
// gesynct) → geen enkele match kan matchen, dus deze ronde wordt dan veilig overgeslagen.
async function cleanupOrphanMatches(cloudIds, teamName) {
  if (!db) return;
  const local = await dbAll();
  for (const m of local) { if (m.fromCloud && m.teamName === teamName && !cloudIds.has(m.id)) await dbDelLocal(m.id); }
}
// Notities komen via een apart, beheerder-only pad binnen (zie notesRef/database.rules.json)
// en worden hier teruggekoppeld naar de lokale match — nodig zodat een tweede beheerder
// (ander toestel) ze ook ziet, en na het wissen van lokale opslag.
async function applyCloudNotes(obj) {
  // Hetzelfde beheerder-only pad draagt ook de niet-beschikbare spelers van elk tornooi
  // (zie splitTournamentSquad) — die staan onder één vaste sleutel naast de wedstrijdnotities.
  applyCloudTournamentSquads((obj || {}).tournamentSquad || {});
  if (!db) return;
  for (const id of Object.keys(obj)) {
    if (id === 'tournamentSquad') continue;
    const n = obj[id]; if (!n) continue;
    const existing = await dbGet(id); if (!existing) continue;
    existing.notes = n.notes || '';
    // De notities per blok (v1.83.0). Wissen mag ALLEEN wanneer de schrijver ze kende: dan betekent
    // een ontbrekende `perDeel` echt "er zijn er geen". Schreef een toestel met oudere code (geen
    // `perDeelGekend`), dan laten we wat hier staat met rust — anders wist dat toestel bij elke
    // bewaring stil de bloknotities van iedereen.
    if (n.perDeel && Object.keys(n.perDeel).length) existing.notesPerDeel = n.perDeel;
    else if (n.perDeelGekend) delete existing.notesPerDeel;
    if (Array.isArray(existing.players) && n.players) {
      existing.players.forEach(p => { p.note = n.players[p.id] || ''; });
    }
    await dbPutLocal(existing);
  }
  cloudRefreshUI();
}
// Bewuste opt-in voor systeemmeldingen terwijl de PWA open maar op de achtergrond staat
// (bv. gebruiker wisselt naar een andere app tijdens een live wedstrijd) — enkel aan als
// de gebruiker dit zelf aanzette (toggle in Instellingen, echte tik = echte browserpermissie)
// ÉN de browserpermissie nog steeds 'granted' is (kan buiten de app om ingetrokken zijn).
function bgNotifOn() {
  return localStorage.getItem('voetbal_bgNotif') === '1' && typeof Notification !== 'undefined' && Notification.permission === 'granted';
}
async function toggleBgNotif() {
  if (!('Notification' in window)) return;
  if (bgNotifOn()) { localStorage.setItem('voetbal_bgNotif', '0'); render(); return; }
  if (Notification.permission === 'denied') {
    showToast('Meldingen staan geblokkeerd in je browserinstellingen. Zet ze daar terug aan.', 'err');
    return;
  }
  try {
    const perm = await Notification.requestPermission();
    if (perm === 'granted') { localStorage.setItem('voetbal_bgNotif', '1'); showToast('Meldingen bij doelpunten staan aan.', 'ok'); }
    else showToast('Geen toestemming gekregen voor meldingen.', 'err');
  } catch (e) { showToast('Meldingen inschakelen mislukt.', 'err'); }
  render();
}
function notifyLiveMatch(m) {
  const club = getClubName() || 'je ploeg';
  const opp = m.opponent ? ` — ${m.opponent}` : '';
  const title = `⚽ Live: ${club}${opp}`;
  const body = 'De wedstrijd is gestart. Tik om te volgen.';
  if (bgNotifOn()) {
    try { new Notification(title, { body, icon: 'logo.png', tag: 'live-' + m.id }); } catch (e) {}
  }
  // In-app banner als fallback (ook als notificaties uitstaan of geblokkeerd zijn)
  showLiveBanner(title, m.id);
}
function notifyGoal(m, scoredUs, newUs, newThem) {
  const club = getClubName() || tName(m);
  const home = !isAway(m);
  const usLabel = home ? club : m.opponent;
  const themLabel = home ? m.opponent : club;
  const usScore = home ? newUs : newThem;
  const themScore = home ? newThem : newUs;
  const title = scoredUs ? `⚽ GOAL! ${usLabel} ${usScore}–${themScore} ${themLabel}` : `⚽ Tegendoel — ${usLabel} ${usScore}–${themScore} ${themLabel}`;
  const body = scoredUs ? `${club} scoort!` : `${m.opponent} scoort.`;
  if (bgNotifOn()) {
    try { new Notification(title, { body, icon: 'logo.png', tag: 'goal-' + m.id, renotify: true }); } catch (e) {}
  }
  showGoalBanner(title, m.id, scoredUs);
}
function showGoalBanner(title, matchId, scoredUs) {
  let banner = document.getElementById('goal-notify-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'goal-notify-banner';
    document.body.appendChild(banner);
  }
  banner.style.cssText = `position:fixed;bottom:72px;left:50%;transform:translateX(-50%);background:${scoredUs ? 'var(--grn)' : '#dc2626'};color:#fff;padding:10px 18px;border-radius:12px;font-size:14px;font-weight:700;box-shadow:0 4px 16px rgba(0,0,0,.35);z-index:9000;cursor:pointer;max-width:320px;text-align:center;animation:splashFade .3s ease`;
  banner.textContent = title;
  banner.onclick = () => { banner.remove(); if (view !== 'live') go('live', matchId); };
  clearTimeout(banner._t);
  banner._t = setTimeout(() => banner && banner.remove(), 8000);
}
function showLiveBanner(title, matchId) {
  if (view === 'live' && match && match.id === matchId) return; // al op live scherm
  // COMPACT, LAAG EN MET EEN KRUISJE (Tim, 01-12-2026). De melding stond op drie regels midden onderin en lag over de
  // tekst van het verslag waar een kijker net las. Nu één regel tegen de onderrand (de titel krijgt puntjes als hij te
  // lang is), met "Volgen" om de wedstrijd te openen en een kruisje om hem weg te doen. Na 12 seconden verdwijnt hij nog
  // altijd vanzelf.
  let banner = document.getElementById('live-notify-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'live-notify-banner';
    banner.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:440px;margin:0 auto;box-sizing:border-box;background:var(--grn);color:#fff;padding:7px 7px 7px 14px;border-radius:12px;font-size:13px;font-weight:700;box-shadow:0 4px 16px rgba(0,0,0,.35);z-index:9000;cursor:pointer;display:flex;align-items:center;gap:10px;animation:splashFade .3s ease';
    document.body.appendChild(banner);
  }
  banner.innerHTML = `<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(title)}</span><span style="font-size:12px;font-weight:600;white-space:nowrap;opacity:.9">Volgen ›</span><button type="button" aria-label="Melding sluiten" style="flex:none;width:30px;height:30px;border:none;border-radius:8px;background:rgba(255,255,255,.22);color:#fff;font-size:15px;line-height:1;cursor:pointer;padding:0" onclick="event.stopPropagation();document.getElementById('live-notify-banner').remove()">✕</button>`;
  banner.onclick = () => { banner.remove(); go('live', matchId); };
  clearTimeout(banner._t);
  banner._t = setTimeout(() => banner && banner.remove(), 12000);
}
function applyCloudTeams(val) {
  const raw = Array.isArray(val) ? val : Object.values(val || {});
  // Firebase slaat [] op als null — normaliseer terug naar array, filter nulls
  const cloud = raw.filter(t => t && t.id).map(t => Object.assign({}, t, {
    players: Array.isArray(t.players) ? t.players : [],
    trainers: Array.isArray(t.trainers) ? t.trainers : [],
    fromCloud: true
  }));
  // PER SPELER SAMENVOEGEN (v1.7.0) — punt 3 van de openstaande lijst. Hier stond `const merged =
  // cloud`: wat binnenkwam verving het lokale rooster volledig. Bewerkte een tweede beheerder op
  // hetzelfde moment een ándere speler, dan was jouw wijziging weg zodra zijn versie binnenkwam —
  // zonder melding, en ook uit de cloud, want niemand pushte ze nog terug.
  // Nu per speler: de nieuwste stempel wint, wie de cloud niet kent maar wij wél blijft staan, en
  // wie een grafsteen heeft blijft weg. Daarna terugpushen zodat alle toestellen samenkomen —
  // dezelfde zelfherstellende lus als bij de gebeurtenissen van een wedstrijd.
  const lokaal = getTeamsV2();
  let moetTerug = false;
  const merged = cloud.map(ct => {
    const lt = lokaal.find(x => x.id === ct.id);
    if (!lt) return ct;
    const graven = Object.assign({}, lt.deletedPlayers || {}, ct.deletedPlayers || {});
    const perId = {};
    (ct.players || []).forEach(p => { if (p && p.id) perId[p.id] = p; });
    (lt.players || []).forEach(p => {
      if (!p || !p.id) return;
      const c = perId[p.id];
      if (!c) { perId[p.id] = p; moetTerug = true; return; }   // cloud kent hem niet: bewaren
      if ((p.updatedAt || 0) > (c.updatedAt || 0)) { perId[p.id] = p; moetTerug = true; }
    });
    Object.keys(graven).forEach(id => {
      // Een speler die je na het grafsteentje opnieuw toevoegde, mag niet alsnog weggegooid worden.
      if (perId[id] && (perId[id].updatedAt || 0) > graven[id]) return;
      if (perId[id]) { delete perId[id]; moetTerug = true; }
    });
    const spelers = Object.values(perId);
    // Oud-spelers (v3.0.54): per speler samenvoegen, de nieuwste stempel wint. Staat hij intussen weer in de kern
    // (teruggezet), dan is hij geen oud-speler meer. Wat dit toestel nog heeft en de cloud niet, of omgekeerd,
    // gaat terug zodat alle toestellen gelijk komen.
    const oud = oudSamenvoegen(lt.oudSpelers, ct.oudSpelers);
    Object.keys(oud).forEach(id => { if (perId[id]) delete oud[id]; });
    if (Object.keys(lt.oudSpelers || {}).some(id => oud[id] && !(ct.oudSpelers || {})[id])
      || Object.keys(ct.oudSpelers || {}).some(id => !oud[id])) moetTerug = true;
    return Object.assign({}, ct, { players: spelers }, Object.keys(graven).length ? { deletedPlayers: graven } : {},
      (ct.oudSpelers || Object.keys(oud).length) ? { oudSpelers: oud } : {});
  });
  // EEN NAAMCORRECTIE VAN EEN ANDER TOESTEL (Tims melding, 29-08-2026). Een wedstrijd bewaart zijn
  // eigen kopie van de naam — bewust, want een gastspeler of iemand die de ploeg verliet heeft geen
  // rooster meer om op terug te vallen. Die kopie wordt rechtgezet door hernoemSpelerInGegevens, maar
  // dat draaide enkel op het toestel waar je de naam typte (in saveTeamEdit). Kwam de correctie via de
  // cloud binnen, dan bleven de wedstrijden hier op de oude naam staan, en niets herstelde dat ooit
  // nog: de enige uitweg was de selectie van elke wedstrijd opnieuw opslaan.
  // Vergelijken vóór het wegschrijven, want daarna is de oude naam weg. Enkel een échte wijziging van
  // een niet-lege naam telt; een speler die de cloud nog niet kent (of net toegevoegd is) hoort hier
  // niet bij. Geen lus: dit schrijft wedstrijden, geen rooster, dus het roept zichzelf niet terug op.
  const hernoemdUitCloud = [];
  merged.forEach(t => {
    const lt = lokaal.find(x => x.id === t.id); if (!lt) return;
    const oud = {};
    (lt.players || []).forEach(p => { if (p && p.id) oud[p.id] = p; });
    (t.players || []).forEach(p => {
      if (!p || !p.id) return;
      const o = oud[p.id]; if (!o) return;
      const vroeger = (o.name || '').trim(), nu = (p.name || '').trim();
      if (vroeger && nu && vroeger !== nu) hernoemdUitCloud.push({ id: p.id, globalId: p.globalId, naam: p.name });
    });
  });
  localStorage.setItem('voetbal_teams_v2', JSON.stringify(merged));
  // Rooster van de actieve ploeg is nu écht binnen: vlag zetten (leeg betekent van hier af ook
  // echt "geen spelers") en apart cachen zodat een volgende wissel naar deze ploeg meteen klopt.
  rosterTeamId = activeTeamId;
  rosterLoaded = true;
  cacheRoster(activeTeamId, merged);
  // Nu de kern binnen is: wie hier aan mijn koppeling op spelerniveau hangt, is "mijn speler" (zie mijnSpelersHerbereken).
  if (mijnSpelersHerbereken() && (view === 'home' || view === 'stats' || view === 'playerDetail')) render();
  // Terugpushen wanneer wij iets hadden dat de cloud miste, zodat het andere toestel het ook krijgt.
  // NA het zetten van de vlaggen hierboven: cloudOnLocalTeamsSave weigert te schrijven zolang
  // rosterReady() onwaar is, en dat is precies wat die vlaggen bepalen.
  // Geen lus: na de echo is er niets meer dat enkel lokaal staat en stopt dit vanzelf.
  if (moetTerug && isAdmin) cloudOnLocalTeamsSave(merged);
  // De correctie zelf: enkel wedstrijden die nog niet begonnen zijn (zie de uitleg bij
  // hernoemSpelerInGegevens). Niet awaiten — dit is een achtergrondgebeurtenis en mag het tekenen van
  // het scherm niet ophouden. De guards vangen de vroegste snapshot op, die kan binnenkomen vóór de
  // databank open is of vóór teams-tournaments.js geladen is.
  if (hernoemdUitCloud.length && typeof db !== 'undefined' && db && typeof hernoemSpelerInGegevens === 'function') {
    hernoemSpelerInGegevens(hernoemdUitCloud, { enkelGepland: true })
      .then(n => { if (n) showToast(`Naam aangepast in ${n} geplande wedstrijd${n === 1 ? '' : 'en'}.`, 'ok'); })
      .catch(() => {});
  }
  cloudRefreshUI();
}
// Tornooien stonden vroeger als één array in de cloud en werden hier onvoorwaardelijk over de
// lokale versie gekopieerd. Wie offline een selectie of eindstand aanpaste en de app sloot vóór de
// sync kon gebeuren, zag zijn werk bij de volgende start stil overschreven door de oude
// cloudversie. Nu per id vergelijken op updatedAt, met dezelfde terugpush-logica als
// applyCloudMatch. Twee beheerders die tegelijk HETZELFDE tornooi bewerken blijven
// last-writer-wins (per tornooi, niet per veld) — bewust, zie groep D.
let _trnShapeMigrated = false;
let _trnSquadMigrated = false;
// Cache van het beheerder-only deel van de dagselectie (tornooi-id → NB-spelers), gevuld door
// applyCloudTournamentSquads. _trnSquadLoaded zegt of de teamNotes-snapshot al binnen is: zolang
// dat niet zo is mag een lege cache niet als "er zijn er geen" gelezen worden, anders zou een
// tornooi in dat tijdsvenster zijn NB-groep lijken te verliezen.
let cloudTrnSquad = {};
let _trnSquadLoaded = false;
// Het NB-deel komt via het aparte, beheerder-only pad binnen en wordt hier teruggekoppeld naar de
// lokale tornooien — nodig voor een tweede beheerder (ander toestel) en na het wissen van lokale
// opslag. Werkt in beide richtingen: aanvullen én weghalen wat elders geschrapt werd.
function applyCloudTournamentSquads(obj) {
  cloudTrnSquad = {};
  for (const id of Object.keys(obj || {})) {
    const raw = (obj[id] && obj[id].players) || [];
    cloudTrnSquad[id] = (Array.isArray(raw) ? raw : Object.values(raw))
      .filter(p => p && p.name)
      .map(p => Object.assign({}, p, { sel: 'absent' }));
  }
  _trnSquadLoaded = true;
  const arr = getTournaments();
  let changed = false;
  for (const t of arr) {
    // Enkel tornooien die uit de cloud komen: een zuiver lokaal tornooi (nooit gesynct) mag hier
    // niets verliezen, en het oude squad-formaat wordt pas bij de eerstvolgende save gesplitst.
    if (!t.fromCloud || !t.squad || !Array.isArray(t.squad.players)) continue;
    const priv = jclone(cloudTrnSquad[t.id] || []);
    const huidig = t.squad.players.filter(p => p && p.sel === 'absent');
    if (JSON.stringify(huidig) === JSON.stringify(priv)) continue;
    t.squad.players = [...t.squad.players.filter(p => !(p && p.sel === 'absent')), ...priv];
    changed = true;
  }
  if (changed) { setTournamentsLocal(arr); cloudRefreshUI(); } // lokaal-only: geen sync-lus
}
// De cloud-versie van een tornooi mist de NB-spelers (zie splitTournamentSquad). Aanvullen met wat
// we hebben: het beheerder-only pad zodra dat binnen is, anders de lokale versie zodat de NB-groep
// niet even uit het scherm verdwijnt tussen de twee listeners.
function withTournamentSquad(ct, lt) {
  const sq = ct.squad;
  if (!sq || !Array.isArray(sq.players)) return ct;
  if (sq.players.some(p => p && p.sel === 'absent')) return ct; // nog niet gesplitst tornooi
  const priv = _trnSquadLoaded
    ? (cloudTrnSquad[ct.id] || [])
    : (lt ? tournamentSquadList(lt).filter(p => p && p.sel === 'absent') : []);
  if (!priv.length) return ct;
  ct.squad = Object.assign({}, sq, { players: [...sq.players, ...jclone(priv)] });
  return ct;
}
function applyCloudTournaments(val) {
  const raw = (Array.isArray(val) ? val : Object.values(val || {})).filter(t => t && t.id);
  // Ontdubbelen op id, nieuwste wint. Nodig als vangnet voor de oude array-vorm: die had
  // numerieke sleutels, dus tijdens de migratie kan hetzelfde tornooi even twee keer in de node
  // staan en zou het anders dubbel in de lijst verschijnen.
  const cloudById = new Map();
  for (const t of raw) {
    const prev = cloudById.get(t.id);
    if (!prev || (t.updatedAt || 0) >= (prev.updatedAt || 0)) cloudById.set(t.id, t);
  }
  const local = getTournaments();
  const localById = new Map(local.map(t => [t.id, t]));
  const merged = [];
  const repush = [];
  const teSplitsen = [];
  for (const [id, ct] of cloudById) {
    const lt = localById.get(id);
    // Staat het NB-deel nog ín de publieke node? Dan is dit tornooi van vóór de splitsing.
    if (tournamentSquadList(ct).some(p => p && p.sel === 'absent')) teSplitsen.push(id);
    if (lt && isAdmin && (lt.updatedAt || 0) > (ct.updatedAt || 0)) {
      // Lokaal recenter bewerkt dan wat de cloud heeft → lokaal behouden en terugduwen.
      // Geen lus: na de echo zijn de tijdstempels gelijk en valt dit weg.
      merged.push(lt); repush.push(lt);
    } else {
      merged.push(withTournamentSquad(Object.assign({}, ct, { fromCloud: true }), lt));
    }
  }
  // Tornooien die nooit in de cloud stonden (zuiver lokale modus) blijven behouden.
  for (const lt of local) if (!cloudById.has(lt.id) && !lt.fromCloud) merged.push(lt);
  setTournamentsLocal(merged);
  repush.forEach(t => cloudOnLocalTournamentSave(t));
  // Eenmalige vormmigratie: de oude array-node één keer herschrijven als object gesleuteld op
  // tornooi-id, zodat de per-child writes hierboven niet naast de oude numerieke sleutels landen.
  if (!_trnShapeMigrated && isAdmin && Array.isArray(val) && raw.length) {
    _trnShapeMigrated = true;
    // Meteen in de gesplitste vorm herschrijven (pub, zonder de NB-spelers) — anders zou deze
    // set() de redenen van een oud tornooi opnieuw publiek zetten, net vóór de privacy-migratie
    // hieronder ze weer wegneemt.
    const byId = {};
    for (const [id, ct] of cloudById) byId[id] = splitTournamentSquad(ct).pub;
    const r = teamRef('tournaments');
    if (r) { try { r.set(byId).catch(_syncFail); } catch (e) {} }
  }
  // Eenmalige privacy-migratie: tornooien die de NB-spelers nog ín de publieke node hebben één keer
  // opnieuw wegschrijven — cloudOnLocalTournamentSave verhuist dat deel dan naar het beheerder-only
  // pad en wist het uit "tournaments". Via het gemergde object, zodat een lokaal recentere versie
  // wint. Geen lus: na de echo is de node schoon (en de vlag blokkeert een tweede ronde).
  if (isAdmin && !_trnSquadMigrated && teSplitsen.length) {
    _trnSquadMigrated = true;
    const byId = new Map(merged.map(t => [t.id, t]));
    teSplitsen.forEach(id => { const t = byId.get(id); if (t) cloudOnLocalTournamentSave(t); });
  }
  cloudRefreshUI();
}

// NIET HERTEKENEN ONDER EEN VINGER (Tim, 01-01-2027: "soms opent hij niet na de eerste klik"). Vervangt een verversing de lijst
// tussen het neerzetten en het loslaten van je vinger, dan is het kaartje weg en komt er geen klik. Een verversing uit de cloud
// wacht dus tot de vinger weg is, hoogstens anderhalve seconde (scrollen houdt de vinger soms lang op het scherm).
let _vingerSinds = 0, _vingerLos = 0;
if (typeof document !== 'undefined') {
  document.addEventListener('touchstart', () => { _vingerSinds = Date.now(); }, { passive: true, capture: true });
  ['touchend', 'touchcancel'].forEach(t => document.addEventListener(t, () => { _vingerSinds = 0; _vingerLos = Date.now(); }, { passive: true, capture: true }));
}
// Ook kort na het loslaten nog: de klik zelf komt pas daarna.
function vingerBezig() { const nu = Date.now(); return (!!_vingerSinds && nu - _vingerSinds < 1500) || nu - _vingerLos < 120; }
// BUNDELEN. Bij het openen van een ploeg komt elke wedstrijd apart binnen, en elk daarvan las alle wedstrijden opnieuw in en tekende
// de lijst opnieuw: bij 60 wedstrijden seconden gehaper, en net dan tik je. Nu hoogstens één verversing per kwart seconde.
// `id` = de wedstrijd die binnenkwam. Staat precies DIE open, dan verversen we meteen zoals altijd: een tweede beheerder mag nooit
// verder werken op een verouderd object (zie cloudRefreshNu).
let _verversTimer = null, _verversLaatst = 0;
function cloudRefreshUI(id) {
  const inWedstrijd = (view === 'detail' || view === 'live' || view === 'prep') && match;
  if (inWedstrijd && (!id || id === match.id)) { cloudRefreshNu(); return; }
  if (_verversTimer) return;
  const wacht = Math.max(vingerBezig() ? 120 : 0, 250 - (Date.now() - _verversLaatst));
  if (wacht <= 0) { _verversLaatst = Date.now(); cloudRefreshNu(); return; }
  const loop = () => {
    if (vingerBezig()) { _verversTimer = setTimeout(loop, 120); return; }
    _verversTimer = null; _verversLaatst = Date.now(); cloudRefreshNu();
  };
  _verversTimer = setTimeout(loop, wacht);
}
function cloudRefreshNu() {
  if (view === 'home') loadHome();
  else if (view === 'matches') loadMatches();
  else if (view === 'stats' && typeof loadStats === 'function') loadStats();
  else if (view === 'teams') render();
  // De spelerslijst is een momentopname (openTeam kloont naar editingTeam), dus een rooster dat pas
  // ná het openen binnenkwam bleef hier onzichtbaar tot je het scherm verliet. Enkel in de
  // overzichtsmodus verversen — in bewerkmodus zou een herrender ingetypte wijzigingen weggooien.
  else if (view === 'teamEdit' && editingTeam && !teamEditMode) {
    const arr = cloudReady ? getTeamsV2().filter(t => t.fromCloud) : getTeamsV2();
    // Na een ploegwissel bestaat het oude id niet meer; in de cloud is er precies één rooster.
    const vers = arr.find(t => t.id === editingTeam.id) || (cloudReady && arr.length === 1 ? arr[0] : null);
    if (vers) { editingTeam = jclone(vers); render(); }
  }
  else if (view === 'tournaments') render();
  // currentTournament is een momentopname: zonder verversen bleven de tornooipagina én het verslag
  // op de oude versie hangen wanneer een ander toestel het tornooi aanpaste. En het verslag had
  // helemaal geen branch, dus daar zag je een tweede beheerder wedstrijd 4 niet afsluiten.
  else if (view === 'tournament' || view === 'tournamentReport') {
    if (currentTournament) {
      const vers = tournamentById(currentTournament.id);
      if (vers) currentTournament = vers;
    }
    if (view === 'tournament') loadTournamentDetail(); else loadTournamentReport();
  }
  else if ((view === 'detail' || view === 'live' || view === 'prep') && match) {
    // Ook voor beheerders verversen (co-admin-fix): anders pusht een beheerder bij zijn
    // volgende actie een verouderd object en wist hij de events van de andere beheerder.
    // Niet verversen terwijl een popup openstaat — dat zou in-flight bewerkingen
    // (bv. "Spelers bewerken") stilletjes weggooien.
    const modalOpen = isAdmin && !document.getElementById('modal').classList.contains('hidden');
    // ENKEL TOEPASSEN ALS HET NOG DEZELFDE WEDSTRIJD IS (Tim, 28-10-2026: "ik tik op een wedstrijd en
    // kom op een eerder geopende terecht"). go() zet eerst het scherm en leest pas daarna de nieuwe
    // wedstrijd in; in die tussentijd start deze herlezing met het id van de VORIGE wedstrijd, en komt
    // ze na go() terug en zet de oude wedstrijd weer neer. Bij een tik op een andere ploeg komt er
    // altijd cloudverkeer binnen, vandaar dat het zo vaak gebeurde.
    const idNu = match.id;
    if (!modalOpen) dbGet(idNu).then(m => { if (m && match && match.id === idNu) { match = m; render(); } });
  }
}

// ---- rechten ----
// Offline bij het opstarten met een gekende cloud-ploeg: de rol (beheerder/kijker) kan niet
// geverifieerd worden zonder verbinding, dus geen beheerrechten geven tot die bevestigd is.
function offlineWithKnownCloudTeam() { return !cloudReady && !!localStorage.getItem('voetbal_activeTeamId'); }
function canManage() { return !isGuest && !viewerMode && !offlineWithKnownCloudTeam() && (!cloudReady || isAdmin); }
// EEN WEDSTRIJD BIJHOUDEN MAG ZONDER VERBINDING (Tims regel, 23-08-2026: "alles wat er live kan
// gebeuren moet je echt kunnen doen"). Dezelfde rolcontrole als canManage(), zonder de eis dat er
// verbinding is — precies de maatstaf die de schermen zelf al gebruiken (`ro`), zodat knop en
// handler eindelijk hetzelfde zeggen.
//
// Waarom dit veilig is: alles gaat eerst naar de lokale opslag, en pushen naar de cloud hangt aan de
// onthouden beheerdersrol (`isAdmin`, zie cloudOnLocalMatchSave en het offline-vangnet in
// applyCloudMatch). Wie geen beheerder is, schrijft dus lokaal en de server weigert de rest — net
// zoals vóór deze wijziging. Wat NIET hier hoort: wedstrijden of ploegen aanmaken, verwijderen,
// annuleren of hun basisgegevens wijzigen. Die blijven op canManage(), want daar is een verkeerde
// gecachete rol wél schadelijk en er is geen zijlijn-noodzaak.
//
// Gemeten vóór deze wijziging (audit 23-08-2026): zonder verbinding deden een veld-tik tijdens het
// spel, "Volgens plan", een geplande wissel bewerken, de blokduur rechtzetten, "Toch nog niet
// gestart", "Opnieuw beginnen", een event verplaatsen en de strafschoppenreeks via het verslag
// STIL niets — geen venster, geen melding. Precies wat je langs de lijn niet kan gebruiken.
function canLive() { return !isGuest && !viewerMode && (!cloudReady || isAdmin); }
// Het individuele SPELERDETAIL is enkel voor beheerders (zie de bocht naar 'home' in render()).
// Het seizoensoverzicht mag een kijker wél openen: welke blokken hij daar ziet, bepalen de oogjes
// hieronder (statSectionVisible). Deze regel zei eerder dat het overzicht óók enkel voor beheerders
// was — dat klopte niet meer met de code (vastgesteld bij de rollentest van 24-08-2026).
// Een GAST komt nergens: die wordt op elk scherm teruggestuurd naar de gastpagina.
// Anders dan canManage() blijft dit offline wél
// true, zodat een beheerder zijn stats ook zonder verbinding kan bekijken.
// Offline mét een gekende cloud-ploeg telt de gecachete rol (isAdmin uit localStorage): anders
// zag een KIJKER bij een falende SDK-load plots de volledige beheerdersweergave. Pure lokale
// modus (geen cloud-ploeg bekend) blijft alles tonen.
function canSeeStats() { return !isGuest && !viewerMode && (isAdmin || isOwner || (!cloudReady && !offlineWithKnownCloudTeam())); }
// Mag deze statistieksectie getoond worden aan wie nu kijkt? Beheerders zien alles; voor kijkers
// gelden de oogjes uit v0.5.20 (teams/{id}/info/statsPublic, standaard STATS_DEFAULT_PUBLIC).
// Eén plek voor die regel, want ze geldt nu op de statistiekenpagina, in het tornooiverslag en in
// het wedstrijdverslag — op het scherm én in de PDF's, die een kijker allemaal kan openen.
function statSectionVisible(key) { return canSeeStats() || statSectionPublic(key); }
// ---------------------------------------------------------------------------------------------
// WAT EEN KIJKER VAN EEN WEDSTRIJD MAG ZIEN (Tim, 01-09-2026)
// ---------------------------------------------------------------------------------------------
// Twee regels, en ze horen bij elkaar:
//
// 1. EEN GEPLANDE WEDSTRIJD OPENT EEN KIJKER NIET. Daar staat het plan: de selectie, de opstelling,
//    de wissels die je klaarzette. Dat is werk van de trainer en geen mededeling. Ze blijft wél in de
//    lijst staan — je moet kunnen zien dát er zaterdag gevoetbald wordt.
// 2. EEN GEPLANDE WEDSTRIJD KAN OOK HELEMAAL VERBORGEN WORDEN met `verborgenVoorKijkers`, voor wanneer
//    de wedstrijd zelf nog niet vaststaat.
//
// HET VLAGGETJE GELDT ENKEL IN DE PLANNINGSFASE (Tims regel). Zodra de wedstrijd start is ze zichtbaar
// voor iedereen. Dat staat daarom HIER in de leesregel en niet als opruiming bij het starten: status
// 'live' zetten gebeurt op drie plaatsen (startQuarter, doReopenMatch, doStartPlanned) en één daarvan
// vergeten zou een wedstrijd stil verborgen houden terwijl ze gespeeld wordt. Een vlaggetje dat na de
// aftrap blijft staan, doet vanaf dan gewoon niets meer.
function matchVerborgenVoorKijkers(m) {
  return !!(m && m.verborgenVoorKijkers && m.status === 'planned');
}
// ÉÉN KIJKER BUITEN ÉÉN WEDSTRIJD HOUDEN (Tim, 18-09-2026: "per persoon, maar ze mogen het niet
// weten"). `verborgenVoorKijkers` hierboven geldt voor ALLE kijkers en enkel zolang de wedstrijd nog
// niet begonnen is; dit is de tegenhanger per persoon, en die geldt in élke fase — anders duikt de
// wedstrijd bij de aftrap alsnog op bij wie ze net niet mag zien.
//
// ER KOMT NERGENS EEN MELDING. Geen grijze regel, geen "geen toegang": de wedstrijd staat gewoon niet
// in zijn lijst. Dat is Tims uitdrukkelijke vraag, en het is ook het enige wat werkt — een melding
// vertelt precies wat je wil verzwijgen.
//
// WAT DIT WEL EN NIET IS. De wedstrijden van een ploeg zijn in de databank leesbaar voor elk lid van
// die ploeg; dat is één regel die voor de hele ploeg geldt en er is geen manier om er per persoon één
// wedstrijd uit te lichten zonder de hele opslag om te bouwen. Het wegfilteren gebeurt dus op het
// toestel van de kijker, wat betekent dat dit lijstje mee naar dat toestel reist. Vandaar twee
// dingen: er staan gebruikerscodes in en geen namen (de namen staan in een tak die enkel beheerders
// lezen), en applyCloudMatch gooit de wedstrijd bij zo'n kijker ook echt van het toestel af in plaats
// van ze enkel te verbergen. Het blijft een gordijn en geen slot — zie de changelog van v1.57.0.
function matchKijkerGeblokkeerd(m, uid) { return false; }   // AFGESCHAFT (Tim, 20-12-2026): een kijker per wedstrijd uitsluiten bestaat niet meer; een oud veld kijkersGeblokkeerd wordt genegeerd.
// HIER STAAT BEWUST `isAdmin` EN NIET `canLive()`. Die laatste is onwaar zodra een beheerder in
// KIJKMODUS staat, en dan zou een beheerder die ooit kijker was — en dus nog in zo'n lijstje kan
// staan — zijn eigen wedstrijd van zijn toestel zien verdwijnen. Het gaat hier om de rol, niet om
// wat je op dit moment aan het bekijken bent.
function matchGeblokkeerdVoorMij(m) {
  if (!m || isAdmin || isOwner) return false;
  const uid = (typeof currentUser !== 'undefined' && currentUser) ? currentUser.uid : null;
  return matchKijkerGeblokkeerd(m, uid);
}
// EEN GESPEELDE WEDSTRIJD OP SLOT (Tim, 13-09-2026: "je zou als ploegbeheerder een wedstrijd moeten
// kunnen vergrendelen na dat hij gespeeld is ... dan kan je geen wijzigingen meer aanbrengen. Maar je
// kan ook makkelijk ontgrendelen").
//
// ENKEL BIJ EEN AFGESLOTEN WEDSTRIJD, en dat staat hier en niet bij de knop. Een slot op een
// wedstrijd die nog moet beginnen of nog bezig is, zou betekenen dat je ze langs de lijn niet meer
// kan bijhouden — precies wat deze app moet kunnen. Zet je een vergrendelde wedstrijd toch weer op
// "bezig" (Heropenen), dan valt het slot dus vanzelf weg; het vlaggetje blijft staan en telt weer
// zodra ze opnieuw afgesloten is.
// Een ontbrekend veld = niet vergrendeld, dus alle bestaande wedstrijden blijven zoals ze waren.
function matchVergrendeld(m) { return !!(m && m.vergrendeld && m.status === 'done'); }
// MAG IK DEZE WEDSTRIJD NOG WIJZIGEN? Dit is de maatstaf voor élke knop die iets aan de wedstrijd
// verandert — en bewust NIET voor wat er te zien of mee te nemen is.
//
// canLive() blijft wat het was: de ROL (beheerder van deze ploeg, niet in kijkmodus, geen gast). Het
// slot erin verwerken zou te ver dragen: canLive() bepaalt ook of een wedstrijd in de lijsten staat
// (matchZichtbaarVoorMij) en of je ze mag openen (matchOpenbaarVoorMij), en een vergrendelde
// wedstrijd zou dan uit je eigen lijst kunnen verdwijnen. Het bepaalt óók of je een PDF mag maken en
// of je eigen notities in beeld komen — en dat hoort een slot niet af te nemen: vergrendelen gaat
// over wijzigen, niet over wat van jou is.
function magWijzigen(m) { return canLive() && !matchVergrendeld(m); }
// GORDEL ÉN BRETELLEN, zoals bij de andere vensters. De knoppen zijn weg zodra het slot erop zit,
// maar een scherm dat nog van vóór het vergrendelen dateert — of de terugknop van de telefoon, of de
// console — mag er niet alsnog langs. Eén regel bovenaan elke handler die iets wegschrijft.
// Zegt ook wáárom er niets gebeurt: een tik die stil niets doet, leest als een defect.
function slotWeigert(m) {
  if (!matchVergrendeld(m || (typeof match !== 'undefined' ? match : null))) return false;
  showToast('Deze wedstrijd is vergrendeld. Tik het slotje bovenaan aan om ze te kunnen wijzigen.', 'err');
  return true;
}
// Mag wie nu kijkt deze wedstrijd in de lijsten zien staan? `canLive()` is hier de juiste maatstaf en
// niet `canManage()`: het gaat om de ROL (beheerder van deze ploeg, niet in kijkmodus, geen gast) en
// niet om of er verbinding is.
function matchZichtbaarVoorMij(m) { return canLive() || (!matchVerborgenVoorKijkers(m) && !matchGeblokkeerdVoorMij(m)); }
// En mag hij ze OPENEN? Alles wat hij in zijn lijst ziet staan (Tim, 10-10-2026: "sta toe dat
// kijkers toch op een wedstrijd kunnen klikken en dan het infoblok van een wedstrijd kunnen zien,
// niets meer").
//
// TOT v2.3.0 KON HIJ ENKEL EEN LOPENDE OF AFGESLOTEN WEDSTRIJD OPENEN (v1.37.0). Een geplande of
// afgelaste bleef een regel om te lezen, want die opent in het voorbereidingsscherm — en dat gaat
// over het plan. Wat er nu verandert is níét dit slot maar dát scherm: voor een kijker toont het
// enkel nog de wedstrijdgegevens, zonder opstelling en zonder wissels (zie renderPrep in
// wizard-prep.js). Daarmee valt de reden weg om hem er helemaal buiten te houden.
//
// De twee gordijnen blijven wél staan: een wedstrijd die voor kijkers verborgen is, of die voor déze
// kijker geblokkeerd is, gaat niet open. Die staan ook niet in zijn lijst, maar de terugknop van de
// telefoon en een oud scherm komen niet langs een lijst.
function matchOpenbaarVoorMij(m) {
  if (canLive()) return true;
  if (!m) return false;
  if (matchVerborgenVoorKijkers(m)) return false;
  if (matchGeblokkeerdVoorMij(m)) return false;
  return true;
}
// Enkel de keuze zelf, zonder de beheerder-uitzondering — nodig om een beheerder te kunnen vertellen
// wat een KIJKER hier wel en niet ziet.
function statSectionPublic(key) {
  if (key in activeStatsPublic) return !!activeStatsPublic[key];
  return !!(typeof STATS_DEFAULT_PUBLIC !== 'undefined' && STATS_DEFAULT_PUBLIC[key]);
}
// Hint onderaan een verslag, enkel voor beheerders: wat ziet een kijker hier níet, en waar wijzig je
// dat? De instelling staat bewust op één plek (de oogjes bij Statistieken, per ploeg) — dit maakt
// alleen vindbaar dát ze ook de verslagen bepaalt, want in het verslag zelf was daar niets van te
// zien.
const _VIEWER_HINT_LABELS = {
  minutes: 'de speelminuten', fairplay: 'de fair-play-lijst', cards: 'de kaarten',
  selected: 'wie niet geselecteerd of niet beschikbaar was',
};
function viewerVisibilityHintHtml(keys) {
  if (!canSeeStats()) return '';
  const verborgen = keys.filter(k => !statSectionPublic(k)).map(k => _VIEWER_HINT_LABELS[k] || k);
  const kern = verborgen.length
    ? `<b>Verborgen voor kijkers:</b> ${esc(verborgen.join(', '))}.`
    : 'Kijkers zien dit verslag volledig.';
  return `<p style="font-size:12px;color:var(--txt2);text-align:center;margin-top:16px;line-height:1.6">
    ${icI(IC.eye)} ${kern} Je past dat aan met de oogjes bij <b>Statistieken</b> (geldt voor alle verslagen van deze ploeg).
    <button class="btn btn-pale btn-sm no-print" style="margin-top:8px" onclick="go('stats')">${icI(IC.chart)} Naar Statistieken</button></p>`;
}

// ---- UI chip + account modal ----
function updateCloudChip() {
  const el = document.getElementById('cloud-chip');
  if (!el) return;
  // Voor een gast leidt deze chip nergens naartoe (het ploegscherm wordt door de guest-guard in
  // go() stil teruggeschreven naar 'home' — "Vraag ploegbeheer aan" is sowieso niet mogelijk
  // zonder eigen account) — dan liever niet tonen dan een knop die niets zichtbaars doet.
  if (!cloudReady || !activeTeamId || isGuest) { el.style.display = 'none'; return; }
  el.style.display = '';
  const effectiveAdmin = isAdmin && !viewerMode;
  const coBadge = (effectiveAdmin && pendingCoAdminCount) ? `<span class="req-badge">${pendingCoAdminCount}</span>` : '';
  // Weer "Beheer" (Tim, 23-08-2026). In v1.1.0 heette deze chip "Ploeg", omdat ze toen naar hetzelfde
  // scherm leidde als de tegel Ploeg — één bestemming met twee namen. Sinds die twee gesplitst zijn
  // (zie openSquad/teamScherm) leidt de chip naar het beheerdeel: mensen met toegang en de ploeg als
  // geheel. De verwarring waar v1.1.0 bang voor was, is intussen weg: Clubbeheer en App-beheer zijn
  // eigen schermen met hun eigen naam.
  // Sinds 30-11-2026 een ronde icoonknop (hdr-knop) in de kopbalk; de naam staat in de hulptekst.
  const naam = effectiveAdmin ? 'Beheer' : (isAdmin && viewerMode ? 'Kijkmodus' : 'Kijken');
  el.innerHTML = (effectiveAdmin ? icI(IC.shield) : icI(IC.eye)) + coBadge;
  el.title = naam; el.setAttribute('aria-label', naam);
  el.className = 'hdr-knop ' + (effectiveAdmin ? 'beheer' : 'kijk');
}
