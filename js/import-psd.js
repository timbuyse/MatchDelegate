// ===================== TRAINERSVOORBEREIDING INLEZEN (PDF) =====================
// De trainer zet zijn selectie en zijn opstelling per kwart in ProSoccerData en drukt dat af als
// "wedstrijdvoorbereiding". Dat blad bevat precies wat de afgevaardigde hier anders met de hand
// intikt: wie meegaat, wie start, waar iedereen staat, en hoe de ploeg er bij elk volgend moment
// hoort te staan. Dit bestand leest zo'n PDF, laat je het resultaat eerst nakijken en zet het dan
// klaar als een gewone selectie + opstelling + wedstrijdplan.
//
// ER KOMT NIETS NIEUWS IN HET DATAMODEL BIJ. De import vult wiz (de wizard) en roept finishWizard
// aan, en schrijft daarna het plan weg langs _schrijfPlanDraft — exact dezelfde weg als wanneer je
// alles met de hand ingeeft. Een ingelezen wedstrijd is achteraf niet te onderscheiden van een
// getikte, en alles blijft gewoon bewerkbaar.
//
// GEEN EXTERNE BIBLIOTHEEK, om dezelfde reden als bij de kalenderimport (zie import-cal.js): een
// PDF-lezer als pdf.js weegt anderhalve megabyte, en dat is veel voor een app die offline op een
// telefoon aan de zijlijn moet starten. Het kan hier zonder, omdat deze PDF's uit de printfunctie
// van de browser komen (Skia/PDF): platte objecten, FlateDecode-streams die de browser zelf kan
// uitpakken (DecompressionStream), en fonts met een ToUnicode-tabel waarmee de tekst terug te
// vinden is. Wat we nodig hebben is enkel TEKST MET COÖRDINATEN — geen tekeningen, geen kleuren,
// geen afbeeldingen. Past een bestand niet in dat stramien, dan zeggen we dat eerlijk in plaats van
// half te raden.
//
// GEMETEN OP DRIE ECHTE BLADEN (28-08-2026). Niets hieronder leunt op vaste pixelwaarden: de rijen en
// kolommen worden per blad uit de gevonden posities afgeleid, en de opstelling wordt herkend aan het
// PATROON (hoeveel spelers per rij, van achter naar voor) en niet aan waar een naam toevallig staat.
// Dat bleek nodig ook, want die drie bladen verschillen meer dan je zou denken:
//   1. 8v8, vier momenten, twee bladzijden, afgedrukt uit Chrome op Windows.
//   2. 8v8, acht momenten, vier bladzijden, idem.
//   3. 5v5, vijf momenten, ALLES OP ÉÉN LANGE BLADZIJDE, bewaard vanaf een Mac.
// Dat derde blad brak vier aannames tegelijk, en elk van de vier is hieronder opgelost:
//   - Het is geen Chrome/Skia-bestand maar een macOS/Quartz-bestand. De fonts dragen geen
//     ToUnicode-tabel maar een gewone codering (MacRoman), en de tekst staat tussen HAAKJES in
//     plaats van als hexadecimale cijfers. Er kwam dus geen letter uit. Zie psdContentItems.
//   - /Resources stond niet in de pagina zelf maar als verwijzing naar een eigen object, waardoor
//     de fonts niet gevonden werden. Zie psdResources.
//   - De momenten staan niet in één rij naast elkaar maar in een RASTER van drie kolommen breed en
//     twee rijen hoog. Een blok wordt daarom in twee richtingen begrensd.
//   - De shirtjes op het veld zijn daar één groot lettertype in plaats van losse tekens, waardoor
//     ze de koppen van drie blokken aan elkaar plakten. Zie psdRegels en psdFontInfo.

// Toestand van het importscherm. Leeft enkel zolang je op dat scherm bent.
let psdSt = null;

// ---------------------------------------------------------------------------------------------
// 1. DE PDF LEZEN — tekst met coördinaten, meer niet
// ---------------------------------------------------------------------------------------------

// Bytes als tekst waarin we met reguliere expressies kunnen zoeken. Latin-1 houdt één byte = één
// teken, dus een positie in deze tekst is meteen de bytepositie — dat hebben we nodig om een stream
// er weer uit te knippen. In stukken, want String.fromCharCode kapt op een te lange argumentenlijst.
function psdLatin1(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return s;
}

// Een FlateDecode-stream is een zlib-stroom (mét kop), niet de rauwe deflate die in een zip zit —
// vandaar 'deflate' hier en 'deflate-raw' in de kalenderimport.
async function psdInflateMet(u8, formaat) {
  const ds = new DecompressionStream(formaat);
  const buf = await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer();
  return new Uint8Array(buf);
}
// DecompressionStream is STRENGER dan de meeste zlib-implementaties: één byte te veel achteraan en
// de hele stroom faalt. En één byte te veel is precies wat er in een PDF staat — tussen de laatste
// byte van de stream en het woord 'endstream' staat een regeleinde. Vandaar dat we de staart
// afknippen, en bij een mislukking nog een paar bytes korter proberen. De laatste poging is
// 'deflate-raw': een enkele maker schrijft de zlib-kop niet mee.
//
// `lengte` IS DE OPGEGEVEN /Length EN GAAT VOOR (Tim, 21-09-2026: "deze pdf wordt niet goed
// ingelezen"). Het afknippen van de staart is een gok, en die gok kan er een ECHTE byte af halen:
// eindigt de ingepakte stroom zelf op een spatie of een regeleinde, dan knipt hij daar gewoon in. Op
// Tims blad van 21-09 gebeurde dat bij de middelste pagina — /Length 6374, de laatste byte een
// spatie, dus de gok kwam op 6373 uit en geen enkele van de varianten hierna probeerde nog 6374. Die
// pagina viel stil weg en de wissels van 15', 30' en 45' met haar. Of dat gebeurt, hangt volledig van
// het toeval af; hetzelfde blad van een andere wedstrijd las wél goed.
// Het veld zelf mag een verwijzing naar een ander object zijn ("/Length 15 0 R") en is dan geen
// getal — vandaar dat de aanroeper enkel een RECHTSTREEKS getal doorgeeft, en dat het gissen als
// terugval blijft staan.
async function psdInflate(u8, lengte) {
  let eind = u8.length;
  while (eind > 0 && [0x0a, 0x0d, 0x20, 0x09, 0x00].includes(u8[eind - 1])) eind--;
  // Ook een paar bytes LANGER dan de gok proberen, voor het geval /Length ontbreekt of niet klopt.
  const kandidaten = [];
  if (Number.isFinite(lengte) && lengte > 0 && lengte <= u8.length) kandidaten.push(lengte);
  [eind, u8.length, eind + 1, eind + 2, eind - 1, eind - 2].forEach(n => {
    if (n > 0 && n <= u8.length && !kandidaten.includes(n)) kandidaten.push(n);
  });
  const fouten = [];
  for (const formaat of ['deflate', 'deflate-raw']) {
    for (const n of kandidaten) {
      try { return await psdInflateMet(u8.subarray(0, n), formaat); } catch (e) { fouten.push(e); }
    }
  }
  throw fouten[0] || new Error('Kon een deel van de PDF niet uitpakken.');
}

// Waar elk object begint. Het anker op een regeleinde houdt toevallige "12 0 obj" IN een
// binaire stream buiten: die staat nooit netjes aan het begin van een regel.
function psdObjecten(s) {
  const uit = {};
  const re = /[\r\n](\d+)\s+(\d+)\s+obj\b/g;
  let m;
  while ((m = re.exec(s))) uit[parseInt(m[1], 10)] = re.lastIndex;
  return uit;
}
function psdBody(s, off, nr) {
  const st = off[nr];
  if (st === undefined) return '';
  const e = s.indexOf('endobj', st);
  return s.slice(st, e < 0 ? undefined : e);
}
// De inhoud van een stream-object, uitgepakt. /Length wordt bewust NIET gebruikt: dat mag een
// verwijzing naar een ander object zijn, en 'endstream' zoeken werkt in beide gevallen.
async function psdStream(s, u8, off, nr) {
  const st = off[nr];
  if (st === undefined) return null;
  const e = s.indexOf('endobj', st);
  const body = s.slice(st, e < 0 ? undefined : e);
  const i = body.indexOf('stream');
  if (i < 0) return null;
  let j = i + 6;
  if (body.substr(j, 2) === '\r\n') j += 2;
  else if (body[j] === '\n' || body[j] === '\r') j += 1;
  const k = body.lastIndexOf('endstream');
  const bytes = u8.subarray(st + j, st + (k < 0 ? body.length : k));
  const kop = body.slice(0, i);
  // Enkel een RECHTSTREEKS getal: "/Length 15 0 R" verwijst naar een ander object en zegt hier niets.
  const lm = kop.match(/\/Length\s+(\d+)(?!\s+\d+\s+R)/);
  if (/\/FlateDecode/.test(kop)) {
    try { return await psdInflate(bytes, lm ? parseInt(lm[1], 10) : null); } catch (e2) { return null; }
  }
  return bytes;
}

// De ToUnicode-tabel van een font: van glyphnummer naar leesbare tekst. Zonder deze tabel zijn de
// tekststrings in de PDF betekenisloze nummers.
function psdCMap(txt) {
  const uit = {};
  let blk;
  const reChar = /beginbfchar([\s\S]*?)endbfchar/g;
  while ((blk = reChar.exec(txt))) {
    const re = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
    let p;
    while ((p = re.exec(blk[1]))) {
      let t = '';
      for (let i = 0; i < p[2].length; i += 4) t += String.fromCharCode(parseInt(p[2].substr(i, 4), 16));
      uit[parseInt(p[1], 16)] = t;
    }
  }
  const reRange = /beginbfrange([\s\S]*?)endbfrange/g;
  while ((blk = reRange.exec(txt))) {
    const re = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
    let p;
    while ((p = re.exec(blk[1]))) {
      const lo = parseInt(p[1], 16), hi = parseInt(p[2], 16), dst = parseInt(p[3], 16);
      // Een reeks van duizenden zou een subset-font niet hebben; de grens vangt een verkeerd
      // gelezen tabel af zonder het geheugen vol te schrijven.
      for (let k = lo; k <= hi && k - lo < 4096; k++) uit[k] = String.fromCharCode(dst + k - lo);
    }
  }
  return uit;
}

function psdMul(a, b) {
  return [
    a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3],
    a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3],
    a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5],
  ];
}

// De tekenopdrachten van één pagina. We volgen enkel wat de PLAATS van tekst bepaalt: de
// grafische toestand (q/Q/cm), de tekstmatrix (BT/Tm/Td/TD/T*/TL) en het tonen zelf (Tj/TJ/'/").
// Alles wat tekent — lijnen, vlakken, afbeeldingen — negeren we; de shirtjes op het veld zijn voor
// ons alleen interessant door de naam die eronder staat.
// De tekens 128-255 van de twee enkelbyte-coderingen die in de praktijk voorkomen. Een PDF van een
// Mac (Quartz) gebruikt MacRoman, een van Windows meestal WinAnsi; onder 128 zijn ze allebei gelijk
// aan ASCII. Zonder deze tabellen wordt "Théo" een "Th‰o" — en dan koppelt de naam niet meer.
const PSD_MACROMAN = 'ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›ﬁﬂ‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ';
const PSD_WINANSI = '€�‚ƒ„…†‡ˆ‰Š‹Œ�Ž��‘’“”•–—˜™š›œ�žŸ ¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ';
function psdByteNaarTeken(b, encoding) {
  if (b < 128) return String.fromCharCode(b);
  const tab = encoding === 'mac' ? PSD_MACROMAN : encoding === 'win' ? PSD_WINANSI : null;
  return tab ? tab[b - 128] : String.fromCharCode(b);
}
// Een tekst tussen haakjes uit een PDF. De escapes zijn die van de PDF-specificatie: \n \r \t \b \f,
// een haakje of backslash die letterlijk bedoeld is, een regeleinde dat er niet staat, en \ddd voor
// een byte in octaal — dat laatste is precies hoe een accent in dit soort bestanden geschreven wordt.
function psdLiteralBytes(s) {
  const uit = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c !== '\\') { uit.push(s.charCodeAt(i) & 0xff); continue; }
    const n = s[++i];
    if (n === undefined) break;
    if (n === 'n') uit.push(10);
    else if (n === 'r') uit.push(13);
    else if (n === 't') uit.push(9);
    else if (n === 'b') uit.push(8);
    else if (n === 'f') uit.push(12);
    else if (n === '\n') { /* regelvervolg: niets */ }
    else if (n === '\r') { if (s[i + 1] === '\n') i++; }
    else if (n >= '0' && n <= '7') {
      let oc = n;
      while (oc.length < 3 && s[i + 1] >= '0' && s[i + 1] <= '7') oc += s[++i];
      uit.push(parseInt(oc, 8) & 0xff);
    } else uit.push(s.charCodeAt(i) & 0xff);
  }
  return uit;
}
const PSD_TOK = /<[0-9A-Fa-f\s]*>|\((?:\\[\s\S]|[^\\()])*\)|\[|\]|[-+]?[0-9.]+|\/[^\s/[\]<>(){}]+|[A-Za-z'"*]+/g;
function psdContentItems(content, fonts, hoogte) {
  const uit = [];
  let ctm = [1, 0, 0, 1, 0, 0], tm = [1, 0, 0, 1, 0, 0], tlm = tm.slice();
  let font = null, tf = 1, leading = 0;
  const stack = [];
  let ops = [];
  const getal = t => { const v = parseFloat(t); return isFinite(v) ? v : 0; };
  // Van code naar leesbaar teken, voor één font. De ToUnicode-tabel wint altijd — die staat er net
  // om dit te kunnen. Zonder tabel is het de codering van het font (MacRoman/WinAnsi/ASCII).
  const tekenVan = (f, code) => {
    if (f && f.cmap && f.cmap[code] !== undefined) return f.cmap[code];
    if (f && f.diff && f.diff[code] !== undefined) return f.diff[code];
    return psdByteNaarTeken(code, f ? f.enc : null);
  };
  const toon = () => {
    const f = (font && fonts[font]) || null;
    // Shirtjes, bolletjes en ander tekenwerk dat als "tekst" in het bestand staat, laten we hieronder
    // weg: een veld vol shirts zou anders als een spelersnaam gelezen worden. Zie psdFontInfo. Ze
    // schuiven de schrijfpositie wél op, dus we rekenen ze gewoon mee.
    const breed = !!(f && f.tweeByte);
    let txt = '';
    // Hoe ver schuift de schrijfpositie op door wat hier getekend wordt? In em, dus nog zonder de
    // lettergrootte. Blijft 0 als het font zijn breedtes niet meegeeft; dan valt psdRegels terug op
    // de schatting, net als vroeger.
    let adv = 0;
    const opschuiven = code => {
      if (!f || !f.breedtes) return;
      const w = f.breedtes[code - f.eerste];
      if (typeof w === 'number' && isFinite(w)) adv += w * f.schaal;
    };
    for (const o of ops) {
      if (o[0] === '<') {
        const hx = o.slice(1, -1).replace(/\s/g, '');
        const stap = breed ? 4 : 2;
        for (let i = 0; i + stap <= hx.length; i += stap) {
          const code = parseInt(hx.substr(i, stap), 16);
          txt += tekenVan(f, code); opschuiven(code);
        }
      } else if (o[0] === '(') {
        // Een gewone tekst tussen haakjes. Bij een tweebyte-font (Identity-H) horen de bytes per
        // twee gelezen te worden, ook hier.
        const bs = psdLiteralBytes(o.slice(1, -1));
        if (breed) { for (let i = 0; i + 2 <= bs.length; i += 2) { const c = (bs[i] << 8) | bs[i + 1]; txt += tekenVan(f, c); opschuiven(c); } }
        else for (const b of bs) { txt += tekenVan(f, b); opschuiven(b); }
      } else if (/^[-+.\d]/.test(o)) {
        // De getallen in een TJ-reeks trekken de letters naar elkaar toe (in duizendsten van een em).
        adv -= (parseFloat(o) || 0) / 1000;
      }
    }
    const M = psdMul(tm, ctm);
    const size = Math.abs(tf) * Math.sqrt(M[0] * M[0] + M[1] * M[1]) || 10;
    if (!(f && f.decoratief) && txt.trim()) {
      uit.push({ x: M[4], y: hoogte - M[5], text: txt, size, font: font || '', type3: !!(f && f.type3), adv: adv * size });
    }
    // EN DAN OPSCHUIVEN. Een PDF hoeft niet voor elke letter te zeggen waar ze staat: zet hij er twee
    // na elkaar, dan hoort de tweede vanzelf achter de eerste te komen. Dat deed de app niet, en op
    // het blad van Gullegem viel dat zwaar op — daar staan "d", "u" en "c" van Balduccio alle drie op
    // dezelfde plek, dus de naam brak midden in een woord. Zonder letterbreedtes schuift er niets op,
    // precies zoals vroeger; bladen die vandaag goed gelezen worden, veranderen dus niet.
    if (adv) tm = psdMul([1, 0, 0, 1, adv * tf, 0], tm);
  };
  let t;
  PSD_TOK.lastIndex = 0;
  while ((t = PSD_TOK.exec(content))) {
    const tok = t[0];
    if (/^[-+]?[0-9.]|^\/|^\[|^\]|^<|^\(/.test(tok)) { ops.push(tok); continue; }
    if (tok === 'q') stack.push(ctm.slice());
    else if (tok === 'Q') { if (stack.length) ctm = stack.pop(); }
    else if (tok === 'cm' && ops.length >= 6) ctm = psdMul(ops.slice(-6).map(getal), ctm);
    else if (tok === 'BT') { tm = [1, 0, 0, 1, 0, 0]; tlm = tm.slice(); }
    else if (tok === 'Tf' && ops.length >= 2) { font = ops[ops.length - 2].slice(1); tf = getal(ops[ops.length - 1]); }
    else if (tok === 'TL' && ops.length >= 1) leading = getal(ops[ops.length - 1]);
    else if (tok === 'Tm' && ops.length >= 6) { tm = ops.slice(-6).map(getal); tlm = tm.slice(); }
    else if ((tok === 'Td' || tok === 'TD') && ops.length >= 2) {
      if (tok === 'TD') leading = -getal(ops[ops.length - 1]);
      tlm = psdMul([1, 0, 0, 1, getal(ops[ops.length - 2]), getal(ops[ops.length - 1])], tlm); tm = tlm.slice();
    } else if (tok === 'T*') { tlm = psdMul([1, 0, 0, 1, 0, -leading], tlm); tm = tlm.slice(); }
    else if (tok === 'Tj' || tok === 'TJ') toon();
    else if (tok === "'" || tok === '"') { tlm = psdMul([1, 0, 0, 1, 0, -leading], tlm); tm = tlm.slice(); toon(); }
    ops = [];
  }
  return uit;
}

// Losse stukjes tekst weer tot leesbare regels plakken. Een PDF knipt één woord in stukken zodra de
// letterafstand verspringt ("T" · ". Le" · "ytens"), dus zonder deze stap vind je geen enkele naam
// terug. Twee stukken horen bij elkaar als ze op dezelfde regel staan én het tweede begint waar het
// eerste ongeveer eindigt. Die breedte schatten we uit de lettergrootte (~0,55 em gemiddeld); bewust
// aan de krappe kant, want twee kolommen aan elkaar plakken is erger dan één woord in twee stukken.
// ALLEEN STUKKEN VAN DEZELFDE SOORT PLAKKEN. Twee stukken die toevallig even hoog staan maar in een
// ander lettertype of een andere grootte gezet zijn, horen niet bij elkaar — dat is een kop naast een
// naam, geen woord in stukken. Zonder deze voorwaarde plakten op een blad met alles op één pagina de
// koppen van drie blokken aan elkaar tot één onleesbare regel ("Minuut 15'Minuut 30'Minuut 45'"),
// omdat er grote sierletters tussen stonden waarvan de geschatte breedte het gat overbrugde.
// TWEE NAMEN DIE TEGEN ELKAAR AAN STAAN (Tim, 01-10-2026, blad Sparta Petegem - Vsv Gent). Links
// onderaan het veld zet PSD twee spelers soms zó dicht bij elkaar dat er geen witruimte tussen valt:
// "M. Van Leuve…" eindigt op x=85,0 en "M. De Jaeger" begint op x=85,4. De breedteschatting hieronder
// kan dat niet zien en plakte er één naam van — waarna die rij een speler te weinig telde, het patroon
// op geen enkele formatie paste en het hele blad geweigerd werd.
//
// Een naam op het veld heeft altijd dezelfde vorm: één initiaal, een punt, dan de achternaam. Begint
// een volgend stukje tekst zó, dan is het een NIEUWE naam en nooit het vervolg van de vorige — binnen
// één naam komt die vorm geen tweede keer voor. Dat is de hele regel. Bewust NIET aan de
// breedteschatting zelf raken: die bepaalt ook of "an Leuve" en "…" nog bij "M. V" horen, en strakker
// zetten zou die juist uit elkaar trekken.
function psdNieuweNaamBegint(t) { return /^[A-ZÀ-Þ]\.\s?[A-ZÀ-Þ]/.test(t || ''); }
// Hoe breed staat deze tekst er ongeveer? Tot v1.88.2 was dit één gemiddelde van 0,55 em per teken,
// en dat is te krap voor de brede letters. Op hetzelfde blad viel de kop "Wisselspelers" daardoor in
// twee stukken uiteen — "W" op x=44, "isselspelers" op x=50,3, terwijl de schatting op 50,0 uitkwam.
// Drie tienden van een punt, en de app zag de kop niet meer: zonder haar horen de wisselspelers bij
// het veld en telde elk blok zestien spelers. Een W is nu eenmaal bijna drie keer zo breed als een i.
function psdBreedte(t, size) {
  let n = 0;
  for (const c of String(t || '')) {
    if (/[mwMW]/.test(c)) n += 0.80;
    else if (/[A-ZÀ-Þ0-9]/.test(c)) n += 0.68;
    else if (/[iljft.,:;'! ]/.test(c)) n += 0.30;
    else n += 0.52;
  }
  return n * size;
}
// EEN WOORD DAT OVER MEERDERE LETTERTYPES VERDEELD STAAT (Tim, 14-10-2026, blad van Gullegem). Daar
// is élke letter een tekenprogrammaatje, en de browser verdeelt ze over een stuk of zeven fonts naar
// gelang welke vormen bij elkaar in een pakketje pasten: "Game" staat als G-a in het ene, m in het
// tweede, e weer in het eerste. De voorwaarde "zelfde lettertype" hieronder knipte dat woord dus in
// drieën, en zo de hele pagina in losse letters. Staan beide stukjes in zo'n tekenfont, dan zegt de
// fontnaam niets en laten we die voorwaarde vallen; de hoogte, de grootte en de breedteschatting
// bewaken het dan alleen. Op een blad dat vandaag werkt verandert er niets: daar is een Type3-font
// net het tekenwerk (de shirtjes), en dat wordt hierboven al overgeslagen.
// EN DE SPATIES, die er bij zo'n blad niet staan. Wie elke letter apart tekent, tekent de spatie niet
// mee: hij schuift gewoon een eindje op. Tussen "Van" en "Speybroeck" is dat anderhalve punt op een
// letter van zeven — te weinig om op het oog te zien, genoeg om te meten. Daarom kijken we hier per
// letter: schuift de volgende verder op dan deze letter breed is, dan stond er een spatie. Enkel op
// dit pad; op een blad met gewone lettertypes blijft alles zoals het was.
function psdRegels(items) {
  const rij = items.slice().sort((a, b) => (Math.round(a.y * 2) - Math.round(b.y * 2)) || (a.x - b.x));
  const uit = [];
  for (const it of rij) {
    const v = uit[uit.length - 1];
    const los = !!(v && v.type3 && it.type3);
    const zelfdeSoort = v && (v.font === it.font || los);
    // Per letter meten (losse letters) of over het hele stuk (gewone tekst).
    const spatie = v ? 0.25 * v.size : 0;
    const gat = v ? it.x - (los ? v.laatsteX : v.x) : 0;
    const verwacht = !v ? 0 : los ? (v.laatsteAdv || psdBreedte(v.laatste, v.size)) : psdBreedte(v.text, v.size);
    const past = !v ? false : los ? gat <= verwacht + 1.6 * spatie : gat <= verwacht + 0.35 * v.size;
    if (v && Math.abs(v.y - it.y) < 1.5 && zelfdeSoort && Math.abs(v.size - it.size) < 0.6
        && past && !psdNieuweNaamBegint(it.text)) {
      if (los && gat > verwacht + 0.5 * spatie) v.text += ' ';
      v.text += it.text;
      v.laatste = it.text; v.laatsteX = it.x; v.laatsteAdv = it.adv;
      continue;
    }
    uit.push({ x: it.x, y: it.y, text: it.text, size: it.size, font: it.font, type3: it.type3, laatste: it.text, laatsteX: it.x, laatsteAdv: it.adv });
  }
  return uit;
}

// Alles wat we van één font moeten weten om zijn tekst te kunnen lezen.
//  - tweeByte: een Type0-font (Identity-H) schrijft twee bytes per teken, een gewoon font één.
//  - cmap:     de ToUnicode-tabel, als het font er een heeft. Die wint altijd.
//  - enc:      anders de codering waarmee de bytes bedoeld zijn (MacRoman op een Mac, WinAnsi op
//              Windows). Onder 128 maakt het niet uit; daarboven wel, en daar zitten net de accenten.
//  - diff:     losse tekens die het font zelf hernoemt (/Differences). Alleen de namen die een
//              gewoon teken voorstellen nemen we over.
//  - decoratief: dit font tekent geen tekst maar plaatjes — de shirtjes op het veld. Zulke "letters"
//              moeten we overslaan, anders leest een rij shirts als een spelersnaam. Twee soorten
//              komen voor: een Type3-font (de afdruk uit Chrome) en een font dat letterlijk
//              'shirt' heet (de afdruk vanaf een Mac).
async function psdFontInfo(s, u8, off, nr) {
  const fo = psdBody(s, off, nr);
  const basis = (fo.match(/\/BaseFont\s*\/([^\s/>]+)/) || [, ''])[1];
  const info = {
    tweeByte: /\/Subtype\s*\/Type0\b/.test(fo),
    enc: /\/MacRomanEncoding\b/.test(fo) ? 'mac' : /\/WinAnsiEncoding\b/.test(fo) ? 'win' : null,
    cmap: null, diff: null,
    // Een naam die het weggeeft, telt meteen. Over Type3 beslissen we pas onderaan, als we zijn
    // vertaaltabel gelezen hebben — zie daar.
    decoratief: /shirt|icon|glyphicons|fontawesome/i.test(basis),
  };
  // De échte letterbreedtes, als het font ze meegeeft. Een gewoon blad heeft ze niet nodig — daar
  // staan hele woorden in één stuk — maar een blad waarop elke letter apart getekend wordt, valt of
  // staat ermee: alleen zo weet je of de volgende letter aansluit of dat er een spatie tussen stond.
  // De lijst staat per lettercode vanaf /FirstChar, en /FontMatrix zegt in welke maat ze geschreven is.
  const wm = fo.match(/\/Widths\s*\[([^\]]*)\]/);
  info.breedtes = wm ? wm[1].trim().split(/\s+/).map(parseFloat) : null;
  info.eerste = parseInt((fo.match(/\/FirstChar\s+(\d+)/) || [, '0'])[1], 10);
  info.schaal = Math.abs(parseFloat((fo.match(/\/FontMatrix\s*\[\s*([-\d.]+)/) || [, '0.001'])[1])) || 0.001;
  const md = fo.match(/\/Differences\s*\[([\s\S]*?)\]/);
  if (md) {
    info.diff = {};
    let code = 0;
    const re = /(\d+)|\/([^\s/\][]+)/g;
    let d;
    while ((d = re.exec(md[1]))) {
      if (d[1]) { code = parseInt(d[1], 10); continue; }
      const naam = d[2];
      // Glyphnamen die een gewoon teken voorstellen: 'a', 'eacute', 'uni00E9', 'space'. Alles wat
      // daar niet in past (zoals 'shirt') laten we leeg — dan valt het teken weg in plaats van als
      // letter mee te tellen.
      let ch = '';
      if (naam.length === 1) ch = naam;
      else if (/^uni([0-9A-Fa-f]{4})$/.test(naam)) ch = String.fromCharCode(parseInt(naam.slice(3), 16));
      else if (naam === 'space') ch = ' ';
      info.diff[code] = ch;
      code++;
    }
  }
  const tu = fo.match(/\/ToUnicode\s+(\d+)\s+0\s+R/);
  if (tu) {
    const cm = await psdStream(s, u8, off, parseInt(tu[1], 10));
    if (cm) info.cmap = psdCMap(psdLatin1(cm));
  }
  // EEN TYPE3-FONT IS NIET VANZELF TEKENWERK (Tim, 14-10-2026, met een blad van Gullegem). Die regel
  // stond er omdat shirtjes en bolletjes als Type3-glyphs in het blad zitten, en een veld vol shirts
  // mag niet als spelersnaam gelezen worden. Maar sommige bladen zijn volledig in Type3 gezet — elke
  // letter is daar een tekenprogrammaatje — en dan sloeg de app het hele document over. Ze vond dan
  // "geen leesbare tekst" terwijl er niets aan scheelde.
  //
  // De vraag is dus niet hoe het font gemaakt is, maar of het ECHTE TEKST voorstelt. Staat er een
  // vertaaltabel die gewone tekens oplevert, dan is het tekst. Een shirtglyph komt daar niet door:
  // die draagt geen vertaling, of ze wijst naar het privégebied van Unicode (U+E000-U+F8FF) —
  // precies waar tekenfonts hun symbolen zetten.
  //
  // LEESTEKENS ZIJN TEKST. Deze toets vroeg eerst om een letter of een cijfer, en dat kostte op het
  // blad van Gullegem meteen een heel font: daar staan de punt, de dubbele punt en het koppelteken
  // in een font apart. Zonder die was "M." geen "M." meer — en net aan dat punt herkent de app waar
  // de ene spelersnaam eindigt en de volgende begint.
  info.type3 = /\/Subtype\s*\/Type3\b/.test(fo);
  if (!info.decoratief && info.type3) {
    const echt = tabel => Object.values(tabel || {}).some(ch => {
      if (!ch || !ch.trim()) return false;
      const c = ch.codePointAt(0);
      if (c >= 0xE000 && c <= 0xF8FF) return false;          // privégebied = symbolen
      return c >= 0x20 && c !== 0x7F;                         // alles wat je kan zien, telt
    });
    info.decoratief = !(echt(info.cmap) || echt(info.diff));
  }
  return info;
}
// Het woordenboek waarin een pagina haar fonts opzoekt. /Resources mag inline in de pagina staan
// (de afdruk uit Chrome) OF een verwijzing naar een eigen object zijn (de afdruk vanaf een Mac), en
// mag bovendien van de bovenliggende /Pages geërfd worden. Alleen de eerste vorm werd gelezen,
// waardoor zo'n Mac-bestand helemaal geen fonts had en er dus geen letter uitkwam.
// `diepte` begrenst het klimmen langs /Parent: een beschadigd bestand kan naar zichzelf verwijzen,
// en dan zou dit eindeloos doorgaan. Drie niveaus is ruim — een paginaboom is in de praktijk plat.
function psdResources(s, off, body, diepte) {
  const ref = body.match(/\/Resources\s+(\d+)\s+0\s+R/);
  if (ref) return psdBody(s, off, parseInt(ref[1], 10));
  const inline = body.match(/\/Resources\s*(<<[\s\S]*)/);
  if (inline) return inline[1];
  const par = body.match(/\/Parent\s+(\d+)\s+0\s+R/);
  if (par && (diepte || 0) < 3) {
    const pb = psdBody(s, off, parseInt(par[1], 10));
    if (pb) return psdResources(s, off, pb, (diepte || 0) + 1);
  }
  return '';
}

const PSD_MAX_BYTES = 20 * 1024 * 1024;
// De pagina's van een PDF als regels tekst met hun plaats op het blad.
async function psdLeesPdf(arrayBuffer) {
  const u8 = new Uint8Array(arrayBuffer);
  if (u8.length > PSD_MAX_BYTES) throw new Error('Dat bestand is te groot om in te lezen.');
  const s = psdLatin1(u8);
  if (s.slice(0, 1024).indexOf('%PDF') < 0) throw new Error('Dit is geen PDF-bestand.');
  if (/\/Encrypt\b/.test(s)) throw new Error('Deze PDF is beveiligd met een wachtwoord.');
  const off = psdObjecten(s);
  // Objecten die in een ObjStm verpakt zitten kunnen we niet vinden met de scan hierboven. De
  // printfunctie van de browser maakt die niet, maar een PDF die door een ander programma opnieuw
  // opgeslagen is wel — en dan is het eerlijker om dat te zeggen dan om een halve opstelling te tonen.
  if (/\/ObjStm\b/.test(s) && !Object.keys(off).length) throw new Error('Deze PDF is op een manier opgeslagen die we niet kunnen lezen.');
  const paginas = [];
  let paginaObjecten = 0;
  const nrs = Object.keys(off).map(n => parseInt(n, 10)).sort((a, b) => a - b);
  for (const nr of nrs) {
    const body = psdBody(s, off, nr);
    if (!/\/Type\s*\/Page\b/.test(body) || /\/Type\s*\/Pages\b/.test(body)) continue;
    paginaObjecten++;
    const mb = body.match(/\/MediaBox\s*\[\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*\]/);
    const hoogte = mb ? parseFloat(mb[2]) : 842;
    // De fonts van deze pagina.
    const fonts = {};
    const fm = psdResources(s, off, body).match(/\/Font\s*<<([\s\S]*?)>>/);
    if (fm) {
      const re = /\/([\w.]+)\s+(\d+)\s+0\s+R/g;
      let f;
      while ((f = re.exec(fm[1]))) fonts[f[1]] = await psdFontInfo(s, u8, off, parseInt(f[2], 10));
    }
    // /Contents komt in DRIE vormen voor, en de derde ontbrak hier (Tim, 14-10-2026, met een blad van
    // Gullegem):
    //   1. één verwijzing naar een stream:            /Contents 14 0 R
    //   2. een reeks die bij de pagina zelf staat:    /Contents [ 151 0 R  14 0 R ]
    //   3. een verwijzing naar een object dat ZÉLF die reeks is:  /Contents 153 0 R  →  153 = [ ... ]
    // Bij die derde zocht de app een stream in object 153, vond er geen, en hield er stil mee op — de
    // hele PDF leek dan "zonder leesbare tekst", terwijl er niets mis mee was.
    const cm = body.match(/\/Contents\s+(?:(\d+)\s+0\s+R|\[([^\]]*)\])/);
    let content = '';
    const erbij = async nr => { const b = await psdStream(s, u8, off, nr); if (b) content += psdLatin1(b) + '\n'; };
    const reeks = async txt => { const re = /(\d+)\s+0\s+R/g; let c; while ((c = re.exec(txt))) await erbij(parseInt(c[1], 10)); };
    if (cm && cm[1]) {
      const nr = parseInt(cm[1], 10);
      await erbij(nr);
      // Niets gevonden? Dan is dit vorm 3: het object is geen stream maar de reeks zelf.
      if (!content) {
        const inhoudsBody = psdBody(s, off, nr);
        if (!/\bstream\b/.test(inhoudsBody)) {
          const am = inhoudsBody.match(/\[([^\]]*)\]/);
          if (am) await reeks(am[1]);
        }
      }
    } else if (cm && cm[2]) {
      await reeks(cm[2]);
    }
    if (content) paginas.push({ regels: psdRegels(psdContentItems(content, fonts, hoogte)) });
  }
  if (!paginas.length) throw new Error('We vinden geen leesbare tekst in deze PDF.');
  // EEN HALF BLAD IS ERGER DAN GEEN BLAD (Tim, 21-09-2026). Viel er een pagina uit, dan las de app
  // gewoon door: je kreeg de selectie en de startopstelling, en de wissels van de ontbrekende pagina
  // verdwenen zonder één woord. Op het scherm is dat niet te zien — je weet niet dat er iets miste.
  // Nu stopt het hier, met de vraag om het door te sturen: dat is precies hoe deze fout gevonden is.
  if (paginas.length < paginaObjecten) {
    const weg = paginaObjecten - paginas.length;
    throw new Error(`We konden ${weg === 1 ? 'één pagina' : weg + ' pagina\'s'} van dit blad niet uitpakken (van de ${paginaObjecten}). Overnemen met een pagina minder zou een onvolledig wedstrijdplan geven. Stuur het bestand door, dan kijken we wat eraan scheelt.`);
  }
  return paginas;
}

// ---------------------------------------------------------------------------------------------
// 2. HET BLAD BEGRIJPEN
// ---------------------------------------------------------------------------------------------

// Weg met accenten, hoofdletters en dubbele spaties, zodat "Théo" en "Theo" hetzelfde zijn.
function psdNorm(s) {
  // De accenttekens worden als code-punten geschrapt (\u0300-\u036f) en niet als letterlijke
  // tekens in de broncode: die zijn onzichtbaar en overleven niet elke tekstbewerking.
  return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
// Kan dit een spelersnaam zijn? Een vangnet tegen het tekenwerk op het veld: de shirtjes staan als
// "letters" in het bestand, en een rij van vijf shirts naast elkaar zou anders als een naam gelezen
// worden. Ze worden meestal al opgevangen doordat hun font als decoratief herkend wordt
// (zie psdFontInfo); dit vangt de rest af — één enkel teken, of hetzelfde teken herhaald ('aaaa').
function psdLijktOpNaam(t) {
  const v = (t || '').trim();
  if (v.length < 2) return false;
  if (!/[A-Za-zÀ-ÿ]/.test(v)) return false;
  const zonderSpaties = v.replace(/\s/g, '');
  if (zonderSpaties && /^(.)\1*$/.test(zonderSpaties)) return false;
  return true;
}
// De voettekst van de afdruk (datum, adres van de pagina, paginanummer) hoort nergens bij.
function psdIsVoettekst(r) {
  return /prosoccerdata|^https?:|^\d+\s*\/\s*\d+$/i.test(r.text.trim()) || /^\d{2}-\d{2}-\d{4}/.test(r.text.trim());
}

// De selectietabel op de eerste pagina: een kop met "Naam" en "Geboortedatum", en daaronder één rij
// per speler met vinkjes in de kolommen C (kapitein), GK (doelman), P (speelt) en S (wisselspeler).
function psdLeesTabel(regels) {
  const kop = regels.find(r => /^Naam$/i.test(r.text.trim()));
  const dat = regels.find(r => /^Geboortedatum$/i.test(r.text.trim()) && Math.abs(r.y - (kop || {}).y) < 2);
  if (!kop || !dat) return null;
  const opKop = regels.filter(r => Math.abs(r.y - kop.y) < 2);
  const kolom = letter => { const r = opKop.find(x => x.text.trim() === letter && x.x > dat.x); return r ? r.x : null; };
  const kols = { C: kolom('C'), GK: kolom('GK'), P: kolom('P'), S: kolom('S') };
  const rechts = Math.max(dat.x, ...Object.values(kols).filter(v => v !== null));
  const rijen = [];
  for (const r of regels) {
    if (r.y <= kop.y + 2 || psdIsVoettekst(r)) continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.text.trim())) continue;   // de geboortedatum merkt een spelersrij
    if (Math.abs(r.x - dat.x) > 40) continue;
    const opRij = regels.filter(x => Math.abs(x.y - r.y) < 3);
    // DE KOLOM "Nº" VOOR DE NAAM (Tim, 04-09-2026). PSD zet er sinds kort het rugnummer in, links
    // van de naam: kop "Nº" op x=36, "Naam" op x=55. Dat nummer viel binnen de marge van 25 rond de
    // naamkolom en stond in het bestand VOOR de naam, dus `find` gaf het nummer terug als naam —
    // één speler heette "0". Erger dan het lijkt: de naam op het getekende veld ("S. Lossy") kan die
    // rij dan niet meer terugvinden (psdVeldNaamNaarSpeler), dus de speler kwam nergens op het veld
    // te staan. Je kon hem in de lijst nog koppelen, maar zijn plaats was al weg.
    // Twee zeven i.p.v. een smallere marge: de naam moet op een NAAM lijken (psdLijktOpNaam weigert
    // elk nummer, ook "12" of "99"), en van wat overblijft nemen we wat het dichtst bij de kop staat.
    // Zo maakt het niet uit of het nummer vóór of na de naam in het bestand staat, en blijft een blad
    // zónder die kolom lezen zoals voordien.
    const naam = opRij.filter(x => Math.abs(x.x - kop.x) < 25 && x.x < dat.x - 20 && psdLijktOpNaam(x.text))
      .sort((a, b) => Math.abs(a.x - kop.x) - Math.abs(b.x - kop.x))[0];
    if (!naam) continue;
    const kruis = k => kols[k] !== null && opRij.some(x => /^[xX✓v]$/.test(x.text.trim()) && Math.abs(x.x - kols[k]) < 10);
    // Het rugnummer uit die kolom Nº, als het er staat (Tim, 04-09-2026: "als ze op het blad zijn,
    // mag de app ze overnemen voor die wedstrijd"). We zoeken op VORM en niet op de kolomkop: een
    // getal van één of twee cijfers, links van de naam. Zo maakt het niet uit hoe PSD die kop precies
    // spelt ("Nº", "N°", "Nr") of dat hij hem ooit weglaat.
    // NUL IS GEEN RUGNUMMER. Op het blad waarmee dit bovenkwam had één speler een 0 en de acht andere
    // niets — dat is wat PSD afdrukt voor een 0 die in de club-administratie is blijven staan, niet
    // een shirt met 0 erop. Overnemen zou die ene speler "#0" geven in de keuzelijsten en de PDF.
    const nr = opRij.filter(x => x.x < naam.x - 5 && /^\d{1,2}$/.test(x.text.trim()))
      .sort((a, b) => b.x - a.x)[0];
    const nummer = (nr && nr.text.trim() !== '0') ? nr.text.trim() : '';
    rijen.push({ naam: naam.text.trim(), nummer, geboren: r.text.trim(), kapitein: kruis('C'), keeper: kruis('GK'), speelt: kruis('P'), wissel: kruis('S') });
  }
  return rijen.length ? { spelers: rijen, rechterrand: rechts } : null;
}

// Een opstellingsblok: de namen op het veld, gegroepeerd in rijen van achter naar voor.
// `namen` zijn de tekstregels die bij dit blok horen, zonder de wisselspelers eronder.
function psdBlokRijen(namen) {
  const gesorteerd = namen.slice().sort((a, b) => b.y - a.y);   // onderaan (eigen doel) eerst
  const rijen = [];
  for (const n of gesorteerd) {
    const laatste = rijen[rijen.length - 1];
    // De rijen van PSD liggen ruim uit elkaar (een halve shirthoogte is al meer dan dit), dus een
    // vaste marge volstaat om te bepalen of twee namen op dezelfde hoogte staan.
    if (laatste && Math.abs(laatste[0].y - n.y) < 12) laatste.push(n);
    else rijen.push([n]);
  }
  rijen.forEach(r => r.sort((a, b) => a.x - b.x));   // binnen een rij van links naar rechts
  return rijen;
}

// De roosterplekken van een formatie, in dezelfde vorm als psdBlokRijen: rijen van achter naar voor,
// elke rij van links naar rechts. Dit is waar de app haar spelers zet (formatieVoorstel), niet de
// ruwe formatiecoördinaten — precies daarom is het vergelijkbaar met wat PSD tekent.
function psdFormatieRijen(form, matchType) {
  const plekken = [...formatieVoorstel(form, matchType)].map(gridPlek).filter(Boolean);
  const perY = {};
  plekken.forEach(p => { (perY[p.y] = perY[p.y] || []).push(p); });
  return Object.keys(perY).map(Number).sort((a, b) => b - a).map(y => perY[y].slice().sort((a, b) => a.x - b.x));
}

// Welke roosterplekken horen bij deze getekende opstelling? Eerst proberen we de FORMATIE te
// herkennen: hoeveel spelers per rij, van achter naar voor. Dat patroon is voor elke opstelling van
// een wedstrijdvorm anders (dubbele ruit 1-3-1-2-1, 3-3-1 dus 1-3-3-1, 2-3-2 dus 1-2-1-2-2), dus
// herkennen we ze eenduidig — en dan landen de spelers exact op de plekken die de app zelf zou
// voorstellen, met de juiste positienummers erbij.
function psdPlekkenVoorRijen(rijen, matchType) {
  const patroon = rijen.map(r => r.length).join('-');
  const forms = FORMATIONS[matchType] || [];
  const treffers = [];
  forms.forEach((f, i) => {
    const fr = psdFormatieRijen(f, matchType);
    if (fr.map(r => r.length).join('-') === patroon) treffers.push({ index: i, form: f, rijen: fr });
  });
  if (treffers.length) {
    const t = treffers[0];
    const codes = [];
    rijen.forEach((rij, ri) => rij.forEach((n, ci) => codes.push({ naam: n, code: t.rijen[ri][ci].code })));
    return { codes, formatieIndex: t.index, formatieNaam: t.form.name, zeker: treffers.length === 1 };
  }
  // Geen enkele formatie past. Dan leggen we de rijen zelf op het rooster: de onderste rij met één
  // speler is de doelman, de rest wordt van achter naar voor over de rijen van het rooster verdeeld,
  // en binnen een rij zo symmetrisch mogelijk. Minder mooi dan een herkende formatie, maar het levert
  // een bruikbare opstelling op die je daarna gewoon kan verslepen.
  const RIJ_Y = [76, 61, 46, 31, 16];
  const KOL = [14, 32, 50, 68, 86];
  const kolommenVoor = n => (n >= 5 ? KOL : n === 4 ? [14, 32, 68, 86] : n === 3 ? [14, 50, 86] : n === 2 ? [14, 86] : [50]);
  const codes = [];
  let veldRijen = rijen;
  if (rijen.length && rijen[0].length === 1) {
    codes.push({ naam: rijen[0][0], code: 'GK' });
    veldRijen = rijen.slice(1);
  }
  veldRijen.forEach((rij, ri) => {
    // De rijen proportioneel over de vijf rijen van het rooster spreiden, zodat een opstelling met
    // drie lijnen niet allemaal achterin belandt.
    const y = RIJ_Y[veldRijen.length <= 1 ? 2 : Math.round(ri * (RIJ_Y.length - 1) / (veldRijen.length - 1))];
    const kols = kolommenVoor(rij.length);
    rij.forEach((n, ci) => {
      const plek = POS_GRID.find(p => p.y === y && p.x === kols[Math.min(ci, kols.length - 1)]);
      if (plek) codes.push({ naam: n, code: plek.code });
    });
  });
  return { codes, formatieIndex: null, formatieNaam: null, zeker: false };
}

// Het hele blad omzetten in: de selectie, en per moment een opstelling.
// `blokken` krijgt per moment de minuut (null voor de startopstelling), de namen per plek en de
// wisselspelers die eronder vermeld staan.
// De kop van het blad: "Game Racing Club Harelbeke - Sparta Petegem Deinze", "Date 2026-10-31",
// "Time 09:30" (gemeten op een blad van 04-11-2026). Apart van de rest omdat de wedstrijd er al uit te
// halen valt vóór je weet bij WELKE wedstrijd van de app het blad hoort (psdStartLos).
function psdLeesKop(paginas) {
  const p1 = paginas[0].regels;
  const veld = (label) => {
    const r = p1.find(x => x.text.trim().toLowerCase() === label);
    if (!r) return '';
    const naast = p1.filter(x => Math.abs(x.y - r.y) < 2 && x.x > r.x + 10).sort((a, b) => a.x - b.x)[0];
    return naast ? naast.text.trim() : '';
  };
  return { titel: veld('game'), datum: veld('date'), tijd: veld('time') };
}
function psdLeesVoorbereiding(paginas, matchType) {
  const p1 = paginas[0].regels;
  const wedstrijd = psdLeesKop(paginas);

  const tabel = psdLeesTabel(p1);
  if (!tabel) throw new Error('We vinden op dit blad geen spelerslijst met geboortedata. Is dit wel een wedstrijdvoorbereiding uit ProSoccerData?');

  const blokken = [];
  paginas.forEach((pg, pi) => {
    // De koppen "Minuut 15'" bakenen de blokken af. Ze staan naast elkaar in KOLOMMEN, en wanneer er
    // meer momenten zijn dan er naast elkaar passen ook in meerdere RIJEN onder elkaar — dat gebeurt
    // zodra de trainer het blad als één lange pagina bewaart in plaats van als vier bladzijden.
    // Vandaar dat een blok in twee richtingen begrensd wordt: links tot de volgende kop op dezelfde
    // hoogte, onder tot de eerstvolgende rij koppen.
    // Links begint een blok net VÓÓR zijn eigen kop en loopt het tot net vóór de volgende: het midden
    // tussen twee koppen nemen zou fout zijn, want de veldjes zijn smaller dan de ruimte ertussen.
    const alleKoppen = pg.regels.filter(r => /^Minuut\s*[\d]/i.test(r.text.trim()))
      .map(r => ({ x: r.x, y: r.y, minuut: parseFloat(r.text.replace(',', '.').match(/[\d.]+/)[0]) }));
    // De koppen in rijen groeperen: alles wat ongeveer even hoog staat, hoort bij dezelfde rij.
    const kopRijen = [];
    alleKoppen.slice().sort((a, b) => a.y - b.y).forEach(k => {
      const laatste = kopRijen[kopRijen.length - 1];
      if (laatste && Math.abs(laatste[0].y - k.y) < 20) laatste.push(k);
      else kopRijen.push([k]);
    });
    kopRijen.forEach(r => r.sort((a, b) => a.x - b.x));
    const grenzen = [];
    kopRijen.forEach((rij, ri) => {
      const onder = ri + 1 < kopRijen.length ? kopRijen[ri + 1][0].y - 10 : Infinity;
      rij.forEach((k, i) => grenzen.push({
        minuut: k.minuut, y: k.y, totY: onder,
        van: k.x - 15,
        tot: i + 1 < rij.length ? rij[i + 1].x - 15 : Infinity,
      }));
    });
    // De startopstelling staat op de eerste pagina naast de spelerslijst en heeft geen kop. Ze is te
    // herkennen aan haar plaats: rechts van de tabel, en boven de eerste rij "Minuut"-koppen. Die
    // bovengrens is nodig zodra alles op één pagina staat: zonder haar slokte de startopstelling ook
    // de rechterkolom van de blokken eronder op.
    if (pi === 0) {
      grenzen.unshift({
        minuut: null, y: 0, van: tabel.rechterrand + 20, tot: Infinity,
        totY: kopRijen.length ? kopRijen[0][0].y - 10 : Infinity,
      });
    }

    for (const g of grenzen) {
      // Andere koppen kunnen in het bereik van dit blok vallen; die horen er niet bij.
      const inBlok = pg.regels.filter(r => r.x >= g.van && r.x < g.tot && r.y > g.y + 5 && r.y < g.totY
        && !psdIsVoettekst(r) && !/^Minuut\s*[\d]/i.test(r.text.trim()));
      const wisselKop = inBlok.find(r => /^wisselspelers$/i.test(r.text.trim()));
      const namen = inBlok.filter(r => (!wisselKop || r.y < wisselKop.y - 3) && !/^wisselspelers$/i.test(r.text.trim())
        && psdLijktOpNaam(r.text));
      // EEN RUGNUMMER IS GEEN WISSELSPELER (Tim, 14-10-2026, blad van Gullegem). Staat er een nummer
      // bij de spelers, dan zet PSD dat als los cijfer vóór de naam — en dan kwam "0" als elfde
      // wisselspeler in de lijst, waar de app dan vergeefs een speler bij zocht.
      const bank = wisselKop ? inBlok.filter(r => r.y > wisselKop.y - 3 && !/^wisselspelers$/i.test(r.text.trim())
        && !/^[\d.\-\/]+$/.test(r.text.trim())).map(r => r.text.trim()) : [];
      if (namen.length < 2) continue;
      const rijen = psdBlokRijen(namen);
      const plekken = psdPlekkenVoorRijen(rijen, matchType);
      blokken.push({
        minuut: g.minuut, pagina: pi + 1,
        veldNamen: plekken.codes.map(c => ({ tekst: c.naam.text.trim(), code: c.code })),
        bank, formatieIndex: plekken.formatieIndex, formatieNaam: plekken.formatieNaam, formatieZeker: plekken.zeker,
        patroon: rijen.map(r => r.length).join('-'),
      });
    }
  });
  // Op volgorde van de wedstrijd: de startopstelling eerst, daarna oplopend in de tijd.
  blokken.sort((a, b) => (a.minuut === null ? -1 : b.minuut === null ? 1 : a.minuut - b.minuut));
  // GEEN OPSTELLING IS GEEN REDEN OM HET BLAD TE WEIGEREN (Tim, 01-10-2026: "als er een fout zit in
  // de opstellingen, toch de selectie alleen kunnen opslaan"). Hier stond een throw, en die gooide
  // ook de spelerslijst weg — terwijl die er wél staat en op zichzelf bruikbaar is. Het voorstelscherm
  // zegt nu dat er geen opstelling gevonden is en biedt de selectie apart aan.
  return { wedstrijd, selectie: tabel.spelers, blokken };
}

// ---------------------------------------------------------------------------------------------
// 3. NAMEN KOPPELEN
// ---------------------------------------------------------------------------------------------

// PSD schrijft in de lijst "Achternaam Voornaam" en in het veld "V. Achternaam", terwijl de kern hier
// "Voornaam Achternaam" bewaart. Vergelijken doen we daarom op de VERZAMELING woorden: dan maakt de
// volgorde niet uit en botst "Van Den Broeke Jérôme" niet met "Jérôme Van Den Broeke".
// Twee namen zijn "bijna hetzelfde woord" als ze een flink stuk begin delen en ongeveer even lang
// zijn. Dat vangt de spellingverschillen die tussen PSD en de kern echt voorkomen — "Broeke" tegen
// "Broecke" — zonder twee verschillende spelers op elkaar te laten lijken: vier gelijke letters aan
// het begin is voor korte namen als "Loman" en "Lossy" al te veel gevraagd.
function psdBijnaZelfdeWoord(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 2 || Math.min(a.length, b.length) < 4) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i >= 4;
}
function psdZelfdePersoon(a, b) {
  const wa = psdNorm(a).split(' ').filter(Boolean), wb = psdNorm(b).split(' ').filter(Boolean);
  if (!wa.length || !wb.length) return false;
  if (wa.slice().sort().join(' ') === wb.slice().sort().join(' ')) return true;
  // Eén van beide mag korter zijn (PSD schrijft "Reyes Henao Julio Cesar", de kern "Julio Reyes"),
  // zolang élk woord van de kortste een partner heeft in de langste én er minstens twee LETTERLIJK
  // gelijk zijn — anders zou één gedeelde achternaam, of twee vage gelijkenissen, al volstaan.
  const kort = wa.length <= wb.length ? wa : wb, lang = wa.length <= wb.length ? wb : wa;
  const over = lang.slice();
  let exact = 0;
  for (const w of kort) {
    let i = over.indexOf(w);
    if (i >= 0) exact++;
    else i = over.findIndex(x => psdBijnaZelfdeWoord(w, x));
    if (i < 0) return false;
    over.splice(i, 1);
  }
  return exact >= 2;
}
// De afgekorte veldnaam ("B. Van Speybr…") terugvinden in de spelerslijst van hetzelfde blad. De
// naam kan afgeknipt zijn, dus we zoeken op wat er staat als BEGIN van de achternaam, met de
// voorletter als tweede controle.
function psdVeldNaamNaarSpeler(tekst, spelers) {
  const t = tekst.replace(/[.…]+$/, '').trim();
  const m = t.match(/^([A-Za-zÀ-ÿ])\.\s*(.+)$/);
  const letter = m ? psdNorm(m[1]) : '';
  const rest = psdNorm(m ? m[2] : t);
  if (!rest) return -1;
  const kandidaten = [];
  spelers.forEach((s, i) => {
    const n = psdNorm(s.naam);
    if (n.indexOf(rest) < 0) return;
    if (letter && !n.split(' ').some(w => w[0] === letter)) return;
    kandidaten.push(i);
  });
  return kandidaten.length === 1 ? kandidaten[0] : -1;
}

// ---------------------------------------------------------------------------------------------
// 4. DE MOMENTEN OP DE BLOKKEN VAN DE WEDSTRIJD LEGGEN
// ---------------------------------------------------------------------------------------------

// PSD noemt een moment bij de minuut waarop het ingaat: 15' is het begin van het tweede kwart van
// vijftien, 7' is het wisselmoment halverwege het eerste. De app kent per blok precies die twee
// momenten (de start, en één moment halverwege), dus de minuut vertelt ons welk van de twee het is.
// De minuten zijn afgerond (PSD schrijft 7' en 22' voor 7,5 en 22,5), vandaar de ruime marge.
function psdMomentNaarDeel(minuut, duur, aantalDelen) {
  if (minuut === null) return { deel: 1, na: false };
  if (!duur) return null;
  const q = minuut / duur;
  const rond = Math.round(q);
  // Een moment op de grens van twee delen (15', 30', 45' bij delen van 15) is het BEGIN van het volgende deel; elk ander moment valt
  // erin. De marge is een halve minuut: 46' is dus een wisselmoment in het vierde deel en niet de start ervan (v3.0.131, "Merelbeke"-blad).
  const isStart = Math.abs(minuut - rond * duur) <= 0.5;
  const deel = isStart ? rond + 1 : Math.floor(q) + 1;
  if (deel < 1 || deel > aantalDelen) return null;
  if (deel === 1 && isStart) return { deel: 1, na: false };
  return { deel, na: !isStart, rel: minuut - (deel - 1) * duur };
}
function psdMomentLabel(m, moment, blok) {
  if (blok.minuut === null) return 'Startopstelling';
  const naam = `${blok.minuut}'`;
  if (!moment) return `${naam} — valt buiten de wedstrijd`;
  const deelWoord = typeof pSingLow === 'function' ? pSingLow(m) : 'kwart';
  return moment.na ? `${naam} — tijdens ${deelWoord} ${moment.deel}` : `${naam} — begin van ${deelWoord} ${moment.deel}`;
}

// ---------------------------------------------------------------------------------------------
// 5. HET SCHERM
// ---------------------------------------------------------------------------------------------

// STAAT ER AL IETS? (Tim, 30-08-2026). Het blad van de trainer VERVANGT de selectie en de
// opstelling — psdOvernemen legt ze langs finishWizard opnieuw aan. Zolang de knop enkel op een lege
// wedstrijd stond, kon dat niemand verrassen; nu ze altijd bereikbaar is, hoort de vraag hier: vóór
// je een bestand gaat zoeken, niet erna. Het is een waarschuwing, geen punt van geen terugkeer —
// tot je op het voorstelscherm "Overnemen" tikt, wordt er niets bewaard, en dat staat er ook bij.
function psdBevestigOverschrijven() {
  const m = match;
  // "de opstelling" en "de opstelling per kwart" zijn hetzelfde ding op twee niveaus; naast elkaar
  // opsommen leest als twee dingen. Vandaar één zin die zegt hoever het gaat.
  const opst = heeftOpstelling(m)
    ? (plannedLineupCount(m) ? `de opstelling, ook die per ${pSingLow(m)}` : 'de opstelling')
    : (plannedLineupCount(m) ? `de opstelling per ${pSingLow(m)}` : '');
  const stukken = [
    `de selectie (${(m.players || []).length} speler${(m.players || []).length === 1 ? '' : 's'})`,
    opst,
    plannedCount(m) ? `${plannedCount(m)} geplande wissel${plannedCount(m) === 1 ? '' : 's'}` : '',
  ].filter(Boolean);
  showConfirm(`Het blad van de trainer <b>vervangt</b> wat er nu in deze wedstrijd staat: ${stukken.join(', ')}.` +
    `<br><br>Je krijgt eerst te zien wat we van het blad begrepen hebben. Er wordt pas iets vervangen wanneer je daar op <b>Overnemen</b> tikt.`,
    () => psdStart(true), 'Blad inlezen', 'btn-green');
}
function psdStart(bevestigd) {
  if (!match) return;
  if (!canManage()) { showToast('Enkel een beheerder kan een voorbereiding inlezen.', 'err'); return; }
  if (!rosterReady()) { showToast('Spelers zijn nog aan het laden — probeer het over een paar seconden opnieuw.', 'err'); return; }
  if (!bevestigd && heeftSelectie(match)) { psdBevestigOverschrijven(); return; }
  // `los`   : { losId: naam } — namen van het blad die je als losse speler bijzet (v1.17.0)
  // `zusters`: de andere ploegen van de eigen club, met hun kern, om een naam ook dáár te zoeken
  psdSt = { fase: 'kies', fout: '', bezig: false, matchId: match.id, bestand: '', lezing: null, koppel: {}, los: {}, zusters: [], waarschuwingen: [] };
  go('importpsd');
}
function psdTerug() { const id = psdSt && psdSt.matchId; psdSt = null; go('prep', id); }
function psdAnderBestand() { if (!psdSt) return; psdSt.fase = 'kies'; psdSt.lezing = null; psdSt.fout = ''; render(); }
function psdRender() {
  const el = document.getElementById('psd-content');
  if (!el) { render(); return; }
  el.innerHTML = psdBodyHtml();
}

function renderImportPsd() {
  if (!psdSt || !match) {
    return `<div class="hdr"><button class="back" onclick="terug('matches')">‹</button><h1>${icI(IC.upload)} Voorbereiding inlezen</h1></div>
      <div class="content"><div class="empty"><div class="ei">${IC.upload}</div>
        <p>Een voorbereiding inlezen kan enkel een ploegbeheerder, vanuit een geplande wedstrijd.</p></div>
        <button class="btn btn-pale" onclick="go('matches')">Naar de wedstrijden</button></div>`;
  }
  return `<div class="hdr"><button class="back" onclick="psdTerug()">‹</button><h1>${icI(IC.upload)} Voorbereiding inlezen</h1></div>
    <div class="content" id="psd-content">${psdBodyHtml()}</div>`;
}
function psdBodyHtml() { return psdSt.fase === 'na' ? psdVoorstelHtml() : psdKiesHtml(); }

// De weg naar dat PDF-bestand staat er stap voor stap bij (Tims tekst, 28-08-2026). Wie hier voor het
// eerst komt, weet niet dat de knop in PSD "Bekijk wedstrijdvoorbereiding" heet en dat je pas via het
// printvenster van de browser aan een PDF raakt — en zonder die weg is de hele functie onbruikbaar.
// Dat printvenster bestaat enkel op een computer: in de PSD-app op gsm of tablet raak je niet aan een
// PDF, dus staat de computer in stap 1 én als aparte regel onder de stappen (28-08-2026).
const PSD_STAPPEN = [
  'Ga <b>op een computer</b> naar <b>ProSoccerData</b> als afgevaardigde of trainer.',
  'Klik op een <b>geplande wedstrijd</b>.',
  'Kies rechtsbovenaan <b>"Bekijk wedstrijdvoorbereiding"</b>.',
  'Klik in het venster dat verschijnt op het <b>printicoon</b> en bewaar het document als <b>PDF</b>.',
  'Die PDF laad je hieronder op.',
];
function psdKiesHtml() {
  return `
    <div class="card" style="border-left:4px solid var(--org)">
      <div style="font-weight:800;font-size:15px;margin-bottom:4px">${icI(IC.warn)} Demo-functie</div>
      <p style="font-size:13px;color:var(--txt2);margin:0">Dit is een <b>demo-functie</b> en vatbaar voor fouten. Er wordt gewerkt aan de robuustheid. Kijk het voorstel dus na vóór je het overneemt — je krijgt alles eerst te zien.</p>
    </div>

    <div class="sec">Hoe werkt dit?</div>
    <div class="card">
      <p style="font-size:14px;color:var(--txt2);margin:0 0 10px">Werkt je trainer in ProSoccerData, dan staat op zijn wedstrijdvoorbereiding alles wat je hier anders met de hand intikt: de selectie, de opstelling en de wissels per moment.</p>
      <ol style="margin:0;padding-left:20px;font-size:14px;color:var(--txt2);line-height:1.8">
        ${PSD_STAPPEN.map(s => `<li>${s}</li>`).join('')}
      </ol>
      <p style="font-size:13px;color:var(--txt2);margin:10px 0 0"><b>De PDF maak je op een computer.</b> In ProSoccerData op je gsm of tablet is er geen printvenster, dus raak je daar niet aan een PDF. Het inlezen hieronder doe je daarna wel gewoon op het toestel waar je de PDF bij de hand hebt.</p>
    </div>

    <div class="sec">Bestand</div>
    <div class="card">
      <div class="fg" style="margin:0"><label>De PDF van de wedstrijdvoorbereiding</label>
        <input id="psd-file" type="file" accept=".pdf,application/pdf" onchange="psdBestand(this)"
               style="width:100%;padding:10px;border:2px dashed var(--bdr);border-radius:8px;font-size:14px;background:var(--card);color:var(--txt)"></div>
      ${psdSt.fout ? `<div style="margin-top:10px;padding:10px 12px;border-radius:8px;background:rgba(220,60,60,.12);color:var(--rd);font-size:14px;font-weight:600">${icI(IC.warn)}${esc(psdSt.fout)}</div>` : ''}
      ${psdSt.bezig ? '<p style="font-size:13px;color:var(--txt2);margin:14px 0 0">Bezig met lezen…</p>' : ''}
      <p style="font-size:13px;color:var(--txt2);margin:14px 0 0">Er wordt nog niets bewaard: je krijgt eerst te zien wat we van het blad begrepen hebben, en pas daarna zet je het klaar. Het bestand blijft op je eigen toestel.</p>
    </div>`;
}

async function psdBestand(inp) {
  const f = inp && inp.files && inp.files[0];
  if (!f || !psdSt) return;
  psdSt.fout = ''; psdSt.bezig = true; psdSt.bestand = f.name; psdRender();
  try {
    const buf = await f.arrayBuffer();
    const paginas = await psdLeesPdf(buf);
    await psdVerwerk(paginas);
  } catch (e) {
    psdSt.fout = (e && e.message) || 'Dit bestand konden we niet lezen.';
  }
  psdSt.bezig = false;
  render();
}
// Het ingelezen blad bij de wedstrijd in `match` leggen en de namen koppelen. Gedeeld door de gewone
// weg (eerst de wedstrijd, dan het blad) en door psdStartLos (eerst het blad, dan de wedstrijd).
async function psdVerwerk(paginas) {
  const m = match;
  psdSt.lezing = psdLeesVoorbereiding(paginas, MATCH_TYPES[m.matchType] ? m.matchType : '8v8');
  // De kernen van de zusterploegen erbij halen vóór we koppelen (v1.17.0): een naam op het blad die
  // niet in de eigen kern staat, is vaak een speler die van een andere ploeg van de club komt
  // meehelpen. Mislukt dit (geen club, geen rechten, geen net), dan koppelen we gewoon zoals
  // voordien — enkel tegen de eigen kern.
  try { psdSt.zusters = await clubZusterPloegen(); } catch (e) { psdSt.zusters = []; }
  psdKoppelAutomatisch();
  psdSt.fase = 'na';
}

// ---------------------------------------------------------------------------------------------
// EERST HET BLAD, DAN DE WEDSTRIJD (Tim, 04-11-2026)
// ---------------------------------------------------------------------------------------------
// Vroeger moest je eerst de juiste wedstrijd openen en dan het blad kiezen; kies je daar de verkeerde
// wedstrijd, dan leest ze het blad in bij een andere tegenstander. De kop van het blad zegt welke
// wedstrijd het is (datum + de twee clubs), dus de app zoekt die zelf op. Wat daarna gebeurt is het
// gewone voorstelscherm: je ziet eerst wat ze begrepen heeft en er wordt niets bewaard voor je
// bevestigt.
//
// OP DE KOP, NIET OP DE PLOEG: er staat geen ploegnaam (U11IP zwart of groen) op het blad, enkel de
// clubs. We zoeken dus enkel in de wedstrijden van de actieve ploeg; staan er daar meerdere, dan kies
// je zelf. Alleen GEPLANDE wedstrijden komen in aanmerking: een voorbereiding inlezen in een
// afgewerkte wedstrijd is zinloos.
let _psdLos = null;   // { paginas, kop, kandidaten }
function psdDatumIso(s) {
  s = String(s || '').trim();
  let r = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (r) return `${r[1]}-${r[2]}-${r[3]}`;
  r = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
  return r ? `${r[3]}-${r[2].padStart(2, '0')}-${r[1].padStart(2, '0')}` : '';
}
// "Racing Club Harelbeke - Sparta Petegem Deinze" -> ['Racing Club Harelbeke', 'Sparta Petegem Deinze']
function psdKopClubs(titel) { return String(titel || '').split(/\s+-\s+/).map(x => x.trim()).filter(Boolean); }
function psdLosKandidaten(kop, alle) {
  const dag = psdDatumIso(kop.datum);
  const clubs = psdKopClubs(kop.titel);
  const eigen = teamNames[activeTeamId] || null;
  const opDag = alle.filter(m => !m.tournamentId && (m.status || 'planned') === 'planned' && m.date === dag
    && (!cloudReady || !eigen || m.teamName === eigen));
  const opTegenstander = opDag.filter(m => clubs.some(c => impZelfdeClub(c, m.opponent) || impNorm(c) === impNorm(m.opponent)));
  return { opDag, opTegenstander };
}
function psdStartLos() {
  if (!canManage()) { showToast('Enkel een beheerder kan een voorbereiding inlezen.', 'err'); return; }
  _psdLos = null;
  openModal(`<h3>${icI(IC.upload)} Voorbereiding inlezen</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">Kies de PDF van de wedstrijdvoorbereiding uit ProSoccerData. De app zoekt zelf de wedstrijd erbij.</p>
    <input id="psd-los-file" type="file" accept=".pdf,application/pdf" onchange="psdLosBestand(this)"
      style="width:100%;padding:10px;border:2px dashed var(--bdr);border-radius:8px;font-size:14px;background:var(--card);color:var(--txt)">
    <div id="psd-los-uit" style="margin-top:10px;font-size:13px"></div>
    <details style="margin-top:10px;font-size:13px;color:var(--txt2)"><summary style="cursor:pointer">Hoe maak ik die PDF?</summary>
      <ol style="margin:8px 0 0;padding-left:20px;line-height:1.7">${PSD_STAPPEN.slice(0, 4).map(s => `<li>${s}</li>`).join('')}</ol></details>
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Annuleren</button>`);
}
function psdLosMelding(html, fout) {
  const el = document.getElementById('psd-los-uit');
  if (el) el.innerHTML = `<div style="padding:10px 12px;border-radius:8px;${fout ? 'background:rgba(220,60,60,.12);color:var(--rd);font-weight:600' : 'color:var(--txt2)'}">${html}</div>`;
}
async function psdLosBestand(inp) {
  const f = inp && inp.files && inp.files[0];
  if (!f) return;
  psdLosMelding('Bezig met lezen…');
  try {
    const paginas = await psdLeesPdf(await f.arrayBuffer());
    const kop = psdLeesKop(paginas);
    if (!psdDatumIso(kop.datum)) throw new Error('We vinden op dit blad geen datum. Is dit wel een wedstrijdvoorbereiding uit ProSoccerData?');
    const { opDag, opTegenstander } = psdLosKandidaten(kop, await dbAll());
    _psdLos = { paginas, kop, bestand: f.name };
    const kies = opTegenstander.length ? opTegenstander : opDag;
    if (opTegenstander.length === 1) { psdLosGa(opTegenstander[0].id); return; }
    const wat = `${esc(kop.titel || 'Dit blad')} · ${esc(kop.datum)}${kop.tijd ? ' · ' + esc(kop.tijd) : ''}`;
    if (!kies.length) {
      psdLosMelding(`<b>${wat}</b><br>Er staat geen geplande wedstrijd op die dag bij deze ploeg. Maak de wedstrijd eerst aan (of haal de kalender op) en probeer het dan opnieuw.`, true);
      return;
    }
    psdLosMelding(`<b>${wat}</b><br>${opTegenstander.length ? 'Meerdere wedstrijden passen' : 'Geen wedstrijd met deze tegenstander, wel op die dag'}. Welke bedoel je?` +
      kies.map(m => `<button class="btn btn-pale" style="margin-top:8px;text-align:left;display:block;width:100%" onclick="psdLosGa('${m.id}')">${esc(m.date)}${m.time ? ' · ' + esc(m.time) : ''} · ${esc(m.opponent || '?')}</button>`).join(''));
  } catch (e) {
    psdLosMelding(esc((e && e.message) || 'Dit bestand konden we niet lezen.'), true);
  }
}
async function psdLosGa(id) {
  const los = _psdLos; if (!los) return;
  const m = await dbGet(id);
  if (!m) { showToast('Die wedstrijd bestaat niet meer.', 'err'); return; }
  closeModal();
  if (!rosterReady()) { showToast('Spelers zijn nog aan het laden — probeer het over een paar seconden opnieuw.', 'err'); return; }
  match = m;
  const verder = async () => {
    psdSt = { fase: 'kies', fout: '', bezig: true, matchId: m.id, bestand: los.bestand, lezing: null, koppel: {}, los: {}, zusters: [], waarschuwingen: [] };
    go('importpsd');
    try { await psdVerwerk(los.paginas); } catch (e) { psdSt.fout = (e && e.message) || 'Dit bestand konden we niet lezen.'; }
    psdSt.bezig = false;
    _psdLos = null;
    render();
  };
  if (heeftSelectie(m)) {
    // Zelfde waarschuwing als bij de gewone weg, maar nu mét de wedstrijd erbij: de app koos ze zelf.
    showConfirm(`Dit blad hoort bij <b>${esc(m.opponent || 'deze wedstrijd')}</b> op ${esc(m.date)}. Het <b>vervangt</b> de selectie en de opstelling die daar nu in staan.` +
      `<br><br>Je krijgt eerst te zien wat we van het blad begrepen hebben. Er wordt pas iets vervangen wanneer je daar op <b>Overnemen</b> tikt.`,
      verder, 'Blad inlezen', 'btn-green');
  } else {
    await verder();
  }
}

// Elke naam van het blad aan een speler van de kern hangen. Wat eenduidig is doen we zelf; de rest
// laat je hieronder met een keuzelijst aanwijzen.
function psdKoppelAutomatisch() {
  const team = kernById(match.teamId) || getTeamsV2().find(t => t.name === match.teamName);
  const roster = (team && team.players) || [];
  // Alle spelers van de zusterploegen als één lijst, met hun ploeg erbij (v1.17.0).
  const zusterSpelers = [];
  (psdSt.zusters || []).forEach(t => (t.players || []).forEach(p => zusterSpelers.push({ p, t })));
  const gebruikt = new Set();
  psdSt.koppel = {};
  psdSt.lezing.selectie.forEach((s, i) => {
    // Enkel wie de trainer ook ECHT indeelt. Een naam die wel in de lijst staat maar zonder vinkje
    // in P of S, en die ook nergens op een veld verschijnt, is niet geselecteerd — die zou anders
    // stil op de bank belanden terwijl het scherm hem als "niet ingedeeld" toont. Hij blijft wel in
    // de lijst staan, zodat je hem er met de keuzelijst alsnog bij kan halen.
    if (!s.speelt && !s.wissel && !psdStaatOpEenVeld(i)) { psdSt.koppel[i] = ''; return; }
    const kand = roster.filter(r => !gebruikt.has(r.id) && psdZelfdePersoon(r.name, s.naam));
    if (kand.length === 1) { psdSt.koppel[i] = kand[0].id; gebruikt.add(kand[0].id); return; }
    if (kand.length > 1) { psdSt.koppel[i] = ''; return; }   // twijfel in de eigen kern: zelf aanwijzen
    // Niets in de eigen kern: dan de zusterploegen af. Even streng — enkel bij precies één treffer,
    // anders wijs je hem beter zelf aan. Hij komt als GASTSPELER binnen, dus met de koppeling naar
    // de speler zoals hij in die andere ploeg bekendstaat.
    const zk = zusterSpelers.filter(z => !gebruikt.has(z.p.id) && psdZelfdePersoon(z.p.name, s.naam));
    if (zk.length === 1) { psdSt.koppel[i] = zk[0].p.id; gebruikt.add(zk[0].p.id); }
    else psdSt.koppel[i] = '';
  });
}
// De speler achter een koppeling terugvinden in de zusterploegen: geeft { p, t } of null.
function psdZusterSpeler(id) {
  for (const t of (psdSt.zusters || [])) {
    const p = (t.players || []).find(x => x && x.id === id);
    if (p) return { p, t };
  }
  return null;
}
// Komt de speler op rij `i` van de lijst ergens in een opstelling voor?
function psdStaatOpEenVeld(i) {
  return (psdSt.lezing.blokken || []).some(b => b.veldNamen.some(v => psdVeldNaamNaarSpeler(v.tekst, psdSt.lezing.selectie) === i));
}
function psdZetKoppel(i, id) {
  if (!psdSt) return;
  // "+ als losse speler toevoegen": we maken hier ter plekke een speler van de naam die op het blad
  // staat. Hij hoort bij deze ene wedstrijd, krijgt het merkje "gast" en komt niet in de kern —
  // precies zoals de knop "Losse speler" bij het samenstellen van een selectie.
  if (id === '__los__') {
    const naam = ((psdSt.lezing.selectie[i] || {}).naam || '').trim();
    if (!naam) { showToast('Deze naam konden we niet van het blad lezen.', 'err'); return; }
    id = 'los_' + uid();
    psdSt.los[id] = naam;
  }
  // Een eerder aangemaakte losse speler die je weer loslaat, hoeft niet te blijven rondslingeren.
  const vorige = psdSt.koppel[i];
  if (vorige && vorige !== id && psdSt.los[vorige]) delete psdSt.los[vorige];
  // Dezelfde speler twee keer koppelen kan niet: die zou dan op twee plaatsen tegelijk staan.
  if (id) Object.keys(psdSt.koppel).forEach(k => { if (k !== String(i) && psdSt.koppel[k] === id) psdSt.koppel[k] = ''; });
  psdSt.koppel[i] = id;
  psdRender();
}

function psdVoorstelHtml() {
  const m = match;
  const lz = psdSt.lezing;
  const team = kernById(m.teamId) || getTeamsV2().find(t => t.name === m.teamName);
  const roster = (team && team.players) || [];
  const duur = m.quarterDuration || 0;
  const delen = plannedPartsCount(m);
  const veldGroot = (MATCH_TYPES[m.matchType] || {}).field || 8;

  // --- klopt dit blad bij deze wedstrijd? ---
  const controles = [];
  if (lz.wedstrijd.datum && m.date && lz.wedstrijd.datum !== m.date) controles.push(`Het blad is van <b>${esc(lz.wedstrijd.datum)}</b>, deze wedstrijd staat op <b>${esc(m.date)}</b>.`);
  if (lz.wedstrijd.titel && m.opponent && psdNorm(lz.wedstrijd.titel).indexOf(psdNorm(m.opponent).split(' ')[0] || 'x') < 0)
    controles.push(`Op het blad staat <b>${esc(lz.wedstrijd.titel)}</b>, deze wedstrijd is tegen <b>${esc(m.opponent)}</b>.`);

  // --- de selectie ---
  const gekoppeld = i => psdSt.koppel[i] || '';
  const start = lz.blokken.find(b => b.minuut === null);
  const startIdx = new Set();
  if (start) start.veldNamen.forEach(v => { const i = psdVeldNaamNaarSpeler(v.tekst, lz.selectie); if (i >= 0) startIdx.add(i); });
  const selHtml = lz.selectie.map((s, i) => {
    const id = gekoppeld(i);
    const rol = startIdx.has(i) ? 'basis' : (s.wissel || s.speelt ? 'bank' : '');
    const opties = roster.map(r => `<option value="${esc(r.id)}" ${id === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('');
    // De kernen van de andere ploegen van de club, elk in hun eigen groepje (v1.17.0). Wie je hier
    // kiest komt als gastspeler binnen, mét de koppeling naar die speler — zo telt zijn optreden
    // ook mee in zijn eigen cijfers, i.t.t. een losse speler.
    const zusterOpties = (psdSt.zusters || []).filter(t => (t.players || []).length).map(t =>
      `<optgroup label="${esc(t.name)}">${t.players.map(p => `<option value="${esc(p.id)}" ${id === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</optgroup>`).join('');
    // Al aangemaakt als losse speler? Dan hoort die keuze zelf ook in de lijst te staan, anders kan
    // de keuzelijst hem niet als het gekozene tonen.
    const losGekozen = psdSt.los[id] ? `<option value="${esc(id)}" selected>${esc(psdSt.los[id])} — losse speler</option>` : '';
    const zuster = psdZusterSpeler(id);
    return `<div class="stat-row" style="align-items:center;gap:8px">
      <span style="flex:1;min-width:0">
        ${/* Staat er een rugnummer op het blad, dan zie je het hier vóór de naam: het wordt straks
             overgenomen voor deze wedstrijd, dus het hoort in het voorstel te staan. */ ''}
        ${s.nummer ? `<span style="font-weight:800;color:var(--txt2);margin-right:5px">${esc(s.nummer)}</span>` : ''}
        <span style="font-weight:600">${esc(s.naam)}</span>
        ${rol === 'basis' ? '<span style="font-size:11px;font-weight:700;color:var(--grn);margin-left:6px">BASIS</span>' : rol === 'bank' ? '<span style="font-size:11px;font-weight:700;color:var(--txt2);margin-left:6px">BANK</span>' : ''}
        ${s.keeper ? `<span style="font-size:11px;color:var(--txt2);margin-left:6px">${esc('doelman')}</span>` : ''}
        ${s.kapitein ? `<span style="font-size:11px;color:var(--org);margin-left:6px">kapitein</span>` : ''}
        ${zuster ? `<span style="font-size:11px;color:var(--org);margin-left:6px">gast · ${esc(zuster.t.name)}</span>` : psdSt.los[id] ? `<span style="font-size:11px;color:var(--org);margin-left:6px">losse speler</span>` : ''}
      </span>
      <select onchange="psdZetKoppel(${i}, this.value)" style="max-width:52%;font-size:13px;padding:5px 6px">
        <option value="">— niet meenemen —</option>${opties}${zusterOpties}${losGekozen}
        <option value="__los__">+ als losse speler toevoegen</option>
      </select>
    </div>`;
  }).join('');
  const aantalGekoppeld = lz.selectie.filter((s, i) => gekoppeld(i)).length;
  const nietGekoppeld = lz.selectie.filter((s, i) => !gekoppeld(i)).length;

  // --- de momenten ---
  const momentRijen = lz.blokken.map(b => {
    const mm = psdMomentNaarDeel(b.minuut, duur, delen);
    const namen = b.veldNamen.map(v => {
      const i = psdVeldNaamNaarSpeler(v.tekst, lz.selectie);
      const ok = i >= 0 && gekoppeld(i);
      const nm = i >= 0 ? lz.selectie[i].naam : v.tekst;
      return `<span style="white-space:nowrap;${ok ? '' : 'color:var(--rd);font-weight:700'}">${esc(matchGridLabel(m, v.code))}: ${esc(nm)}</span>`;
    }).join('<span style="color:var(--bdr)"> · </span>');
    return `<div style="padding:8px 0;border-bottom:1px solid var(--bdr)">
      <div style="font-weight:700;font-size:14px">${esc(psdMomentLabel(m, mm, b))}${mm ? '' : ` <span style="color:var(--rd)">${icI(IC.warn)}</span>`}</div>
      <div style="font-size:12px;color:var(--txt2);margin-top:3px;line-height:1.7">${namen}</div>
    </div>`;
  }).join('');

  // --- wat we niet konden ---
  // De overschrijving staat hier nog eens, want dít is het scherm waarop je op Overnemen tikt — de
  // waarschuwing bij het openen (psdBevestigOverschrijven) ligt dan al een bestandskeuze achter je.
  const waar = [];
  if (heeftSelectie(m)) waar.push(`Deze wedstrijd heeft al een <b>selectie van ${(m.players || []).length} speler${(m.players || []).length === 1 ? '' : 's'}</b>${heeftOpstelling(m) ? ' en een opstelling' : ''}. Overnemen <b>vervangt</b> die door wat hierboven staat.`);
  const onbekend = new Set();
  lz.blokken.forEach(b => b.veldNamen.forEach(v => {
    const i = psdVeldNaamNaarSpeler(v.tekst, lz.selectie);
    if (i < 0 || !gekoppeld(i)) onbekend.add(v.tekst);
  }));
  if (onbekend.size) waar.push(`Deze namen van het veld vinden we niet terug in je kern: <b>${[...onbekend].map(esc).join(', ')}</b>. Koppel ze hierboven — kies de juiste speler, of <b>+ als losse speler toevoegen</b> voor iemand die niet in de kern staat. Doe je dat niet, dan blijft die plaats leeg.`);
  // Wie uit een zusterploeg komt, staat hieronder nog eens samen: dat is een keuze met gevolgen (hij
  // komt als gast in het verslag en telt mee in zijn eigen cijfers), dus die mag je niet ontgaan.
  const uitZuster = lz.selectie.map((s, i) => psdZusterSpeler(gekoppeld(i))).filter(Boolean);
  if (uitZuster.length) waar.push(`${uitZuster.length === 1 ? 'Eén speler komt' : uitZuster.length + ' spelers komen'} uit een andere ploeg van je club (${[...new Set(uitZuster.map(z => z.t.name))].map(esc).join(', ')}). ${uitZuster.length === 1 ? 'Hij wordt' : 'Ze worden'} als <b>gastspeler</b> bijgezet.`);
  if (start && start.formatieIndex === null) waar.push(`De opstelling (${esc(start.patroon)}) komt niet overeen met een formatie van ${esc(m.matchType)}. We zetten de spelers zo goed mogelijk op het veld — kijk de opstelling daarna zeker na.`);
  else if (start && !start.formatieZeker) waar.push(`Meerdere formaties hebben dezelfde vorm; we nemen <b>${esc(start.formatieNaam)}</b>. Je kan die achteraf wijzigen.`);
  if (start && start.veldNamen.length !== veldGroot) waar.push(`Het blad zet <b>${start.veldNamen.length}</b> spelers op het veld, deze wedstrijd is <b>${esc(m.matchType)}</b> (${veldGroot} spelers).`);
  lz.blokken.forEach(b => { if (b.minuut !== null && !psdMomentNaarDeel(b.minuut, duur, delen)) waar.push(`Het moment <b>${b.minuut}'</b> valt buiten deze wedstrijd (${delen} × ${duur} min) en wordt overgeslagen.`); });
  if (!duur) waar.push('Deze wedstrijd heeft geen bloklengte, dus we kunnen de momenten niet plaatsen. Enkel de selectie en de startopstelling worden overgenomen.');

  if (!lz.blokken.length) waar.push('We vinden op dit blad <b>geen enkele opstelling</b> — alleen de spelerslijst. Je kan de selectie wel overnemen en de opstelling daarna zelf maken.');
  else if (!start) waar.push('We vinden op dit blad <b>geen startopstelling</b> (wel latere momenten). Je kan de selectie overnemen en de opstelling daarna zelf maken.');

  const kanOvernemen = aantalGekoppeld > 0 && start && start.veldNamen.length >= Math.min(veldGroot, aantalGekoppeld);
  // DE SELECTIE STAAT LOS VAN DE OPSTELLING (Tim, 01-10-2026). Loopt het veld mis — geen startopstelling,
  // te weinig namen, een patroon dat nergens op past — dan is de spelerslijst daarom nog niet fout. Die
  // overnemen scheelt het meeste tikwerk, en de opstelling maak je daarna in twee minuten zelf.
  const kanSelectie = aantalGekoppeld > 0;

  return `
    ${/* De herinnering hoort ook hier, want dít is het scherm waarop je beslist om over te nemen. */ ''}
    <div class="card" style="border-left:4px solid var(--org)">
      <p style="font-size:13px;color:var(--txt2);margin:0">${icI(IC.warn)} <b>Demo-functie.</b> Kijk hieronder na of alles klopt vóór je overneemt — vooral de koppeling van de namen en de opstelling per moment.</p>
    </div>
    ${controles.length ? `<div class="card" style="border-left:4px solid var(--org)">
      <div style="font-weight:700;margin-bottom:6px">${icI(IC.warn)} Hoort dit blad bij deze wedstrijd?</div>
      ${controles.map(c => `<p style="font-size:13px;color:var(--txt2);margin:0 0 4px">${c}</p>`).join('')}
    </div>` : ''}

    <div class="sec">Wedstrijd op het blad</div>
    <div class="card">
      <div class="stat-row"><span style="color:var(--txt2);min-width:110px">Wedstrijd</span><span style="font-weight:600">${esc(lz.wedstrijd.titel || '—')}</span></div>
      <div class="stat-row"><span style="color:var(--txt2);min-width:110px">Datum</span><span style="font-weight:600">${esc(lz.wedstrijd.datum || '—')}${lz.wedstrijd.tijd ? ' · ' + esc(lz.wedstrijd.tijd) : ''}</span></div>
      <div class="stat-row"><span style="color:var(--txt2);min-width:110px">Bestand</span><span style="font-weight:600">${esc(psdSt.bestand)}</span></div>
    </div>

    <div class="sec">Selectie (${aantalGekoppeld} van ${lz.selectie.length})</div>
    <div class="card">
      <p style="font-size:13px;color:var(--txt2);margin:0 0 8px">Links staat de naam van het blad, rechts wie dat is in jouw kern. Klopt er een niet, zet ze dan zelf goed.</p>
      ${selHtml}
      ${nietGekoppeld ? `<p style="font-size:13px;color:var(--rd);font-weight:600;margin:10px 0 0">${icI(IC.warn)} ${nietGekoppeld} naam${nietGekoppeld === 1 ? '' : 'en'} nog niet gekoppeld.</p>` : ''}
    </div>

    <div class="sec">Opstelling per moment</div>
    <div class="card">${momentRijen || `<p style="font-size:13px;color:var(--txt2);margin:0">Geen opstelling gevonden op dit blad.</p>`}</div>

    ${waar.length ? `<div class="card" style="border-left:4px solid var(--org)">
      <div style="font-weight:700;margin-bottom:6px">${icI(IC.warn)} Even nakijken</div>
      ${waar.map(w => `<p style="font-size:13px;color:var(--txt2);margin:0 0 6px">${w}</p>`).join('')}
    </div>` : ''}

    <button class="btn btn-green" ${kanOvernemen ? 'onclick="psdOvernemen()"' : 'disabled style="opacity:.5"'}>${icI(IC.check)} Alles overnemen</button>
    ${/* Twee keer een style-attribuut zou betekenen dat het tweede genegeerd wordt (het eerste wint),
         en dan staat een uitgeschakelde knop er gewoon zwart bij. Daarom één style. */ ''}
    <button class="btn ${kanOvernemen ? 'btn-pale' : 'btn-green'}" style="margin-top:8px${kanSelectie ? '' : ';opacity:.5'}" ${kanSelectie ? 'onclick="psdOvernemen(false, true)"' : 'disabled'}>${icI(IC.players)} Enkel de selectie overnemen</button>
    <p style="font-size:12px;color:var(--txt2);margin:8px 0 0;text-align:center">${kanOvernemen
      ? 'Met de tweede knop neem je alleen de spelerslijst over; de opstelling maak je dan zelf.'
      : 'De opstelling kan niet overgenomen worden, de spelerslijst wel — die maakt het meeste tikwerk goed.'}</p>
    <button class="btn btn-pale" style="margin-top:12px" onclick="psdAnderBestand()">Ander bestand kiezen</button>
    <p style="font-size:12px;color:var(--txt2);margin-top:10px;text-align:center">Na het overnemen kan je alles gewoon aanpassen: de selectie, de opstelling en elk moment van het plan.</p>`;
}

// ---------------------------------------------------------------------------------------------
// 6. OVERNEMEN
// ---------------------------------------------------------------------------------------------
// In twee stappen, en in deze volgorde: eerst de selectie en de startopstelling langs de wizard
// (finishWizard schrijft m.players precies zoals de app dat overal verwacht), daarna het plan langs
// _schrijfPlanDraft — dezelfde weg als de planningskaart, dus de geplande wissels worden vanzelf
// afgeleid uit de opstellingen die het blad geeft.
// `bevestigd` komt van het venster hieronder: er stond een plaats open en je hebt gezegd dat dat mag.
// Opnieuw vanaf het begin binnenkomen kan zonder gevolgen — tot finishWizard wordt er niets bewaard.
// `enkelSelectie`: alleen de spelerslijst, zonder opstelling en zonder plan. Daarmee blijft dit blad
// bruikbaar wanneer het veld niet te lezen valt — de wedstrijd draagt dan `lineupPending`, precies
// zoals wanneer je in de wizard op de selectiestap opslaat (zie saveSelectionOnly).
async function psdOvernemen(bevestigd, enkelSelectie) {
  if (!psdSt || !match) return;
  const lz = psdSt.lezing;
  const m0 = match;
  const duur = m0.quarterDuration || 0;
  const delen = plannedPartsCount(m0);
  const start = lz.blokken.find(b => b.minuut === null);
  if (!start && !enkelSelectie) { showToast('Geen startopstelling op het blad.', 'err'); return; }

  // Van een naam op het veld naar de rooster-id waaraan hij gekoppeld is.
  const rosterIdVan = tekst => {
    const i = psdVeldNaamNaarSpeler(tekst, lz.selectie);
    return i >= 0 ? (psdSt.koppel[i] || '') : '';
  };

  // BLIJFT ER EEN PLAATS OPEN? Vraag dat hier, vóór er ook maar iets gebouwd wordt. Voordien liep dit
  // door tot de opstellingscontrole in finishWizard, en die weigerde met "zet 8 spelers op het veld" —
  // een melding zonder uitweg, want in dit scherm staat geen veld. Nu zeggen we wie het is en wat je
  // eraan kan doen, en wie toch doorgaat krijgt de opstelling mét dat gat (dat mag).
  const veldGroot = (MATCH_TYPES[m0.matchType] || {}).field || 8;
  const gekoppeldOpVeld = enkelSelectie ? 0 : new Set(start.veldNamen.map(v => rosterIdVan(v.tekst)).filter(Boolean)).size;
  if (enkelSelectie) {
    if (!lz.selectie.some((s, i) => psdSt.koppel[i])) { showToast('Er is nog geen enkele naam gekoppeld.', 'err'); return; }
  } else if (!gekoppeldOpVeld) { showToast('Geen enkele speler van de opstelling kon gekoppeld worden.', 'err'); return; }
  if (!enkelSelectie && gekoppeldOpVeld < veldGroot && !bevestigd) {
    const missend = start.veldNamen.filter(v => !rosterIdVan(v.tekst)).map(v => {
      const i = psdVeldNaamNaarSpeler(v.tekst, lz.selectie);
      return i >= 0 ? lz.selectie[i].naam : v.tekst;
    });
    const open = veldGroot - gekoppeldOpVeld;
    showConfirm(`Er ${gekoppeldOpVeld === 1 ? 'staat' : 'staan'} maar <b>${gekoppeldOpVeld} van de ${veldGroot}</b> spelers op het veld.` +
      (missend.length ? ` Niet gekoppeld: <b>${missend.map(esc).join(', ')}</b>.` : '') +
      `<br><br>Ga je door, dan ${open === 1 ? 'blijft die plaats' : 'blijven die plaatsen'} leeg — je vult ${open === 1 ? 'ze' : 'die'} daarna zelf aan bij de opstelling. Wil je liever eerst koppelen, kies dan <b>Annuleer</b>: bij zo'n naam kan je ook <b>+ als losse speler toevoegen</b> kiezen.`,
      () => psdOvernemen(true), 'Toch overnemen', 'btn-green');
    return;
  }

  await editMatchWizard(m0);
  if (!wiz) { showToast('De ploeg van deze wedstrijd kon niet geladen worden.', 'err'); return; }

  // 1. Iedereen op 'none', daarna de selectie van het blad erop leggen. Behalve de NB's die er al
  //    stonden (Tim, 22-11-2026): die gaf je bewust in, dus ze blijven NB — tenzij het blad de speler
  //    wél in de selectie of opstelling zet, want dan is hij er blijkbaar toch bij (zie hieronder).
  const reedsNB = new Map(wiz.pool.filter(p => p.sel === 'absent').map(p => [p.pid, p.absentReason || '']));
  wiz.pool.forEach(p => { p.sel = reedsNB.has(p.pid) ? 'absent' : 'none'; p.slot = null; if (p.sel !== 'absent') p.absentReason = ''; });
  // Wie niet uit de eigen kern komt, staat nog niet in de selectielijst van de wizard: de losse
  // spelers en de gasten uit een zusterploeg erbij zetten (v1.17.0). Dit gebeurt NA editMatchWizard,
  // want die bouwt de lijst opnieuw op. Dezelfde velden als de knoppen "Losse speler" en "Speler van
  // andere ploeg" gebruiken, zodat ze verderop volstrekt gewone bank- of basisspelers zijn.
  Object.keys(psdSt.los || {}).forEach(lid => {
    if (wiz.pool.some(p => p.srcId === lid)) return;
    wiz.pool.push({ pid: uid(), srcId: lid, name: psdSt.los[lid], number: '', pos: '', fromName: 'Losse speler', guest: true, sel: 'none', slot: null });
  });
  Object.keys(psdSt.koppel).forEach(k => {
    const z = psdZusterSpeler(psdSt.koppel[k]);
    if (!z || wiz.pool.some(p => p.srcId === z.p.id)) return;
    wiz.pool.push({ pid: uid(), srcId: z.p.id, srcGlobalId: z.p.globalId || null, name: z.p.name, number: z.p.number || '', pos: z.p.pos || '', side: z.p.side || '', fromName: z.t.name, guest: true, sel: 'none', slot: null });
  });
  const poolOp = id => wiz.pool.find(p => p.srcId === id);
  lz.selectie.forEach((s, i) => {
    const rid = psdSt.koppel[i];
    if (!rid) return;
    const p = poolOp(rid);
    if (!p) return;
    p.sel = 'bank'; p.absentReason = '';   // stond hij als NB, dan is hij er volgens het blad toch bij
    // Het rugnummer van het blad, ENKEL VOOR DEZE WEDSTRIJD (Tim, 04-09-2026). Het gaat op de
    // pool-regel staan en die wordt in finishWizard de speler van deze wedstrijd — de kern blijft
    // onaangeroerd. Zo hoeft een ploeg rugnummers niet aan te zetten om ze op één blad te gebruiken,
    // en overschrijft een blad zonder nummers ook niets: staat er geen nummer, dan blijft wat de
    // speler in de kern al had gewoon staan.
    if (s.nummer) p.number = s.nummer;
  });
  // 2. De startopstelling: wie op het veld staat wordt 'basis' en krijgt zijn roosterplek.
  if (!enkelSelectie) {
    start.veldNamen.forEach(v => {
      const p = poolOp(rosterIdVan(v.tekst));
      if (p) { p.sel = 'basis'; p.slot = v.code; }
    });
    if (start.formatieIndex !== null) wiz.formationIndex = start.formatieIndex;
  }
  // 3. De kapitein, als het blad er een aanduidt. Die hoort bij de SELECTIE, dus ook zonder opstelling.
  const kap = lz.selectie.findIndex(s => s.kapitein);
  if (kap >= 0 && psdSt.koppel[kap]) { const p = poolOp(psdSt.koppel[kap]); if (p) wiz.captainPid = p.pid; }

  const opVeld = wiz.pool.filter(p => p.sel === 'basis' && p.slot).length;
  if (!enkelSelectie && !opVeld) { wiz = null; showToast('Geen enkele speler van de opstelling kon gekoppeld worden.', 'err'); return; }
  if (enkelSelectie && !wiz.pool.some(p => p.sel === 'bank')) { wiz = null; showToast('Er is niemand om in de selectie te zetten.', 'err'); return; }

  // formatieBevestigd = true: het blad IS de opstelling, dus een venster dat vraagt of we het echt
  // zo bedoelen zou hier alleen maar in de weg staan. veldMagOnvolledig: enkel wanneer er hierboven
  // uitdrukkelijk bevestigd is dat er een plaats openblijft.
  // Enkel de selectie: dezelfde weg als "Opslaan" op de selectiestap van de wizard — niemand krijgt
  // een plaats en de wedstrijd draagt `lineupPending` tot je de opstelling maakt.
  const m = enkelSelectie
    ? await finishWizard(false, true)
    : await finishWizard(false, false, true, opVeld < veldGroot);
  if (!m) return;   // finishWizard weigerde en heeft zelf al gemeld waarom

  // 4. De volgende momenten als plan. De speler-id's bestaan nu pas, dus we zoeken ze hier op.
  const spelerOp = rid => (m.players || []).find(p => p.rosterId === rid);
  const naarEntries = blok => blok.veldNamen.map(v => {
    const sp = spelerOp(rosterIdVan(v.tekst));
    const plek = gridPlek(v.code);
    if (!sp || !plek) return null;
    return { id: sp.id, x: plek.x, y: plek.y, line: plek.line, posNum: matchGridNummer(m, v.code) || '', posCodeVeld: v.code };
  }).filter(Boolean);

  let aantal = 0, overgeslagen = 0;
  _planLineupDraft = {};
  _planNaDraft = {};
  _planMidDraft = {};
  // De wisselmomenten (alles wat geen begin van een deel is) per deel verzamelen: hun AANTAL bepaalt hoeveel keer er in dat deel
  // gewisseld wordt (0×, 1× of 2×), en hun minuut wordt de minuut van de wissel (v3.0.131).
  const naPerDeel = {};
  const blokken = (enkelSelectie ? [] : lz.blokken).filter(b => b.minuut !== null).slice().sort((a, b) => a.minuut - b.minuut);
  for (const b of blokken) {
    const mm = psdMomentNaarDeel(b.minuut, duur, delen);
    if (!mm) { overgeslagen++; continue; }
    const entries = naarEntries(b);
    if (!entries.length) { overgeslagen++; continue; }
    if (mm.na) (naPerDeel[mm.deel] = naPerDeel[mm.deel] || []).push({ entries, rel: mm.rel });
    else _planLineupDraft[mm.deel] = entries;
    aantal++;
  }
  const perDeelAantal = {}, minuten = {};
  for (let k = 1; k <= delen; k++) {
    const lijst = (naPerDeel[k] || []).sort((a, b) => a.rel - b.rel);
    if (lijst.length > 2) overgeslagen += lijst.length - 2;
    const gebruikt = lijst.slice(0, 2);
    perDeelAantal[k] = gebruikt.length;
    if (gebruikt.length === 1) { _planNaDraft[k] = gebruikt[0].entries; minuten[k] = [Math.round(gebruikt[0].rel) + 1, null]; }
    if (gebruikt.length === 2) { _planMidDraft[k] = gebruikt[0].entries; _planNaDraft[k] = gebruikt[1].entries; minuten[k] = [Math.round(gebruikt[0].rel) + 1, Math.round(gebruikt[1].rel) + 1]; }
  }
  if (aantal && !enkelSelectie) {
    // Het blad bepaalt hoeveel keer er per deel gewisseld wordt; een deel zonder wisselmoment op het blad krijgt 0×, met de wissels van een eerder plan eruit.
    const kaart = {};
    for (let k = 1; k <= delen; k++) kaart[k] = perDeelAantal[k] || 0;
    for (const t of [m, match]) {
      if (!t || t.id !== m.id) continue;
      t.wisselPerDeel = kaart;
      t.plannedSubs = (t.plannedSubs || []).filter(s => !(kaart[s.quarterNum] === 0)); if (!t.plannedSubs.length) delete t.plannedSubs;
      t.plannedPosSwaps = (t.plannedPosSwaps || []).filter(s => !(kaart[s.quarterNum] === 0)); if (!t.plannedPosSwaps.length) delete t.plannedPosSwaps;
    }
    _planWisselMinuten = minuten;
  }
  if (aantal) {
    await _schrijfPlanDraft();
  } else {
    _planLineupDraft = null; _planNaDraft = null; _planMidDraft = null;
  }
  _planWisselMinuten = null;

  psdSt = null;
  await go('prep', m.id);
  const nSel = (m.players || []).length;
  showToast(enkelSelectie
    ? `Selectie ingelezen: ${nSel} speler${nSel === 1 ? '' : 's'}. De opstelling maak je zelf.`
    : `Voorbereiding ingelezen: ${opVeld} in de basis${aantal ? `, ${aantal} moment${aantal === 1 ? '' : 'en'} in het plan` : ''}${overgeslagen ? ` (${overgeslagen} overgeslagen)` : ''}.`);
}
