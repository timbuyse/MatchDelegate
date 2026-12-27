// ===================== HET SPELER-OBJECT: SCHERMEN EN BEHEER (v3.0.5) =====================
// Verhuisd uit views-account.js (dat al bijna 9000 regels telde): alles wat bij de carrière per speler hoort.
//   · Mijn spelers — de carrière van de gekoppelde kinderen over alle ploegen (renderMijnSpelers, openMijnSpeler)
//   · Een ploeg verlaten (confirmPloegVerlaten)
//   · Spelercarrières bijwerken — de eenmalige/herhaalbare vulling door de eigenaar (spelerRijenBijvullen)
//   · Spelers koppelen op clubniveau, met filters en uitnodigingslinks (renderSpelerKoppel, sk*)
//   · Het blok Spelers bij Clubbeheer (clubSpelersBlokHtml)
// Het rijen bijhouden zelf (spelerRijen, spelerRijenSync) en de koppeling afleiden (mijnSpelersHerbereken) staan
// in core.js. LAADVOLGORDE: dit bestand laadt na views-account.js en vóór stats-settings.js en detail-pdf.js; de
// views-tabel (views.mijnspelers, views.spelerkoppel) staat in detail-pdf.js. Alles hierin wordt pas bij gebruik
// aangeroepen, dus er hangt niets aan de volgorde binnen één bestand.

// ===================== MIJN SPELERS: DE CARRIÈRE OVER ALLE PLOEGEN (v2.40.0) =====================
// Tim, 28-11-2026: de cijfers van een speler horen bij de speler, niet bij een ploeg. Dit scherm leest
// het speler-object (playerLinks → playerCareer, zie database.rules.json en spelerRijen in core.js) en
// werkt dus ook voor een ouder die geen lid meer is van de ploeg waar zijn zoon speelde, of van de ploeg
// waar hij nu speelt. Meerdere accounts per speler kan, en meerdere spelers per account ook.
// ÉÉN KIND PER KAARTJE (Tim, 28-11-2026): een tik op de kaart van één speler toont enkel zíjn carrière, niet die
// van alle gekoppelde kinderen. `_mijnSpelerKeuze` is het globalId van die ene speler; zonder (de tegel bij meerdere
// kinderen) staan ze er allemaal.
let _mijnSpelerKeuze = null;
// Een EIGENAAR of CLUBBEHEERDER kan de carrière van elke speler van zijn club openen (v3.0.2), ook zonder aan hem
// gekoppeld te zijn: dan geeft de aanroeper ook de naam mee en leest het scherm de rijen per ploeg van de club
// (zie loadMijnSpelersView). `_mijnSpelerBeheer` onthoudt dat die speler zo geopend werd.
let _mijnSpelerBeheer = null;
function magCarriereVanElkeSpeler() { return !isGuest && (isOwner || Object.keys(myClubs || {}).length > 0); }
function openMijnSpeler(gid, naam) {
  _mijnSpelerKeuze = gid || null;
  _mijnSpelerBeheer = (gid && naam && !(mijnSpelerLinks || {})[gid] && magCarriereVanElkeSpeler()) ? { gid, naam } : null;
  go('mijnspelers');
}
function renderMijnSpelers() {
  if (isGuest) return `<div class="hdr"><button class="back" onclick="terug('home')">‹</button><h1>Mijn spelers</h1></div><div class="content"><p style="text-align:center;color:var(--txt2)">Geen toegang.</p></div>`;
  setTimeout(loadMijnSpelersView, 0);
  const een = _mijnSpelerBeheer ? { n: _mijnSpelerBeheer.naam } : (_mijnSpelerKeuze && mijnSpelerLinks && mijnSpelerLinks[_mijnSpelerKeuze]);
  return `<div class="hdr"><button class="back" onclick="terug('home')">‹</button><h1>${icI(IC.idCard)} ${een ? esc(een.n || 'Speler') : 'Mijn spelers'}</h1></div>
  <div class="content" id="mijnspelers-content"><div class="empty"><div class="ei">${IC.timer}</div><p>Laden...</p></div></div>`;
}
function _carriereSeizoen(d) { return (typeof seasonOf === 'function') ? seasonOf({ date: d }) : 'Onbekend'; }
// WIE WON, DUIDELIJK (Tim, 29-11-2026): enkel de stand kleurt (groen bij winst, rood bij verlies, gelijk blijft
// zwart, zoals overal in de app, zie resultaatKleur). Een eerste versie had er ook een W/G/V-bolletje vooraan bij,
// maar dat was te veel kleur en is weer weggehaald.
// DE KOLOMMEN STAAN VAST (zelfde dag): stand, minuten, doelpunten en assists hebben elk een eigen kolom (.carr-rij in
// index.html), ook als een cel leeg is. Anders sprong de stand heen en weer naargelang er een doelpunt bij stond.
// De bron is het veld `r` van de rij — dat komt uit matchResultaat, dus een gewonnen strafschoppenreeks is
// daar al een W. Een oudere rij zonder `r` maar mét stand rekent het hier uit; zonder stand: geen bolletje.
// Of het een winst na strafschoppen was, staat niet in de rij en kan hier dus niet getoond worden.
function carriereRes(r) {
  if (r.r === 'W' || r.r === 'G' || r.r === 'V') return r.r;
  if (r.u == null || r.v == null) return '';
  return r.u > r.v ? 'W' : r.u < r.v ? 'V' : 'G';
}
function carriereKleur(res) { return res === 'W' ? 'var(--grn)' : res === 'V' ? 'var(--rd)' : 'inherit'; }
// ===== HET CARRIÈREOVERZICHT: ÉÉN UITKLAPKAART PER SEIZOEN (Tim, 29-11-2026) =====
// Het zag er anders uit dan het statistiekenscherm van een speler bij één ploeg. Nu: per seizoen een uitklapkaart,
// met rechts een kort overzicht (gespeeld, doelpunten, assists) en erin dezelfde negen vakjes als op het spelerscherm
// (Gespeeld, Doelpunten, Assists / Speeltijd, Gem./match, Geel · rood / Winst, Gelijk, Verlies), daaronder de
// wedstrijden, per ploeg als de speler dat seizoen bij meer dan één speelde. Geen totaal "over alle ploegen en
// seizoenen samen" meer, en geen filter: een carrière leest als een reeks seizoenen.
// WAT ER NIET IS: een carrièrerij bevat enkel datum, ploeg, tegenstander, uitslag, speeltijd, doelpunten, assists,
// kaarten, gast en soort. "Geselecteerd %", posities en "Hoe hij scoorde" staan er dus niet in en kunnen hier niet.
// TORNOOIRIJEN (`trn: 1`, zie spelerTornooiRijen in core.js) tellen hier NIET mee bij de wedstrijdcijfers: ze worden
// apart geteld (`tr`). Ook strafschoppen (`pg`, `ps`) en doelman (`kp`, `cs`) komen uit de rij; een oudere rij zonder
// die velden leest als nul.
function carSom(l) {
  const w0 = l.filter(r => !r.trn);
  // GESPEELD = minuten gemeten OF geselecteerd in een wedstrijd waarvan de minuten niet gemeten zijn (`nm`, zie spelerRijen in
  // core.js; Tim, 01-12-2026). De speeltijd en het gemiddelde tellen enkel de wedstrijden mét minuten (`mm`).
  const gespeeld = w0.filter(r => (r.ms || 0) > 0 || r.nm);
  const metMin = w0.filter(r => (r.ms || 0) > 0);
  const som = k => w0.reduce((x, r) => x + (r[k] || 0), 0);
  const res = gespeeld.map(carriereRes);
  return { mp: gespeeld.length, mm: metMin.length, g: som('g'), a: som('a'), ms: som('ms'), yc: som('yc'), rc: som('rc'),
    pg: som('pg'), ps: som('ps'), kp: som('kp'), cs: som('cs'), tr: l.filter(r => r.trn).length,
    w: res.filter(x => x === 'W').length, gl: res.filter(x => x === 'G').length, v: res.filter(x => x === 'V').length };
}
function carWedstrijdRijHtml(r) {
  const res = carriereRes(r);
  return `<div class="stat-row carr-rij"><span class="carr-wie">${esc(fmtDateShortCarriere(r.d).slice(0, 5))} · ${esc(r.o || '—')}${r.gast ? ' <small style="color:var(--txt2)">(gast)</small>' : ''}</span><span class="carr-stand" style="color:${carriereKleur(res)}">${r.u == null ? '—' : esc(r.u + '-' + r.v)}</span><span class="carr-kol">${(!r.ms && r.nm) ? '–' : Math.round((r.ms || 0) / 60000) + "'"}</span><span class="carr-ga">${r.g ? `<span>${r.g} ${icI(IC.ball)}</span>` : ''}${r.a ? `<span>${r.a} ${icI(IC.assist)}</span>` : ''}</span></div>`;
}
// `metTitel`: de naam boven de seizoenen. Enkel nodig wanneer er meer dan één speler op het scherm staat; bij één
// speler staat de naam al in de kopbalk en stond hij er dubbel (Tim, 29-11-2026).
function carriereSpelerHtml(gid, link, rijenPerPloeg, metTitel) {
  const rijen = [];
  Object.keys(rijenPerPloeg || {}).forEach(tid => Object.keys(rijenPerPloeg[tid] || {}).forEach(mid => rijen.push(Object.assign({ tid, mid }, rijenPerPloeg[tid][mid]))));
  const titel = metTitel ? `<div class="sec">${icI(IC.idCard)} ${esc((link && link.n) || 'Speler')}</div>` : '';
  if (!rijen.length) return titel + `<div class="card"><p style="margin:0;font-size:13px;color:var(--txt2)">Nog geen wedstrijden bewaard voor deze speler. Dat vult zich zodra een beheerder een wedstrijd afsluit.</p></div>`;
  const perSeizoen = {};
  rijen.forEach(r => { (perSeizoen[_carriereSeizoen(r.d)] = perSeizoen[_carriereSeizoen(r.d)] || []).push(r); });
  const vak = (v, l, stijl) => `<div class="stat-box"><div class="v"${stijl ? ` style="${stijl}"` : ''}>${v}</div><div class="l">${l}</div></div>`;
  let html = '';
  Object.keys(perSeizoen).sort().reverse().forEach(sz => {
    const l = perSeizoen[sz], s = carSom(l);
    const perPloeg = {};
    l.filter(r => !r.trn).forEach(r => { const t = r.t || 'Ploeg'; (perPloeg[t] = perPloeg[t] || []).push(r); });
    const ploegen = Object.keys(perPloeg).sort();
    // Extra regels onder de vakjes, enkel als ze iets zeggen: tornooien, strafschoppen en doelman (zelfde woorden als
    // het spelerscherm van een ploeg).
    const rijtje = (ico, kop, delen) => `<div class="carr-extra"><span>${icI(ico)} ${kop}</span><span>${delen}</span></div>`;
    const extra = [
      s.tr ? rijtje(IC.medal, 'Tornooien', `<b>${s.tr}</b> ${s.tr === 1 ? 'tornooi' : 'tornooien'}`) : '',
      s.pg ? rijtje(IC.penalty, 'Strafschoppen', `<b>${s.ps}</b> gescoord van de <b>${s.pg}</b>`) : '',
      s.kp ? rijtje(IC.save, 'Als doelman', `<b>${s.kp}</b> ${s.kp === 1 ? 'wedstrijd' : 'wedstrijden'} · <b>${s.cs}</b> clean ${s.cs === 1 ? 'sheet' : 'sheets'}`) : '',
    ].join('');
    const vakken = s.mp
      ? `<div class="stat-big">${vak(s.mp, 'Gespeeld')}${vak(s.g, 'Doelpunten')}${vak(s.a, 'Assists')}</div>
         <div class="stat-big" style="margin-top:10px">${vak(s.mm ? Math.round(s.ms / 60000) + "'" : '–', 'Speeltijd')}${vak(s.mm ? Math.round(s.ms / s.mm / 60000) + "'" : '–', 'Gem./match')}${vak(`${s.yc} · ${s.rc}`, 'Geel · rood')}</div>
         <div class="stat-big" style="margin-top:10px">${vak(s.w, 'Winst', 'color:var(--grn)')}${vak(s.gl, 'Gelijk')}${vak(s.v, 'Verlies', 'color:var(--rd)')}</div>`
      : `<p style="margin:0;font-size:13px;color:var(--txt2);text-align:center">In dit seizoen nog niet gespeeld.</p>`;
    const wedstrijden = ploegen.map(t => {
      const w = perPloeg[t].slice().sort((a, b) => (b.d || '').localeCompare(a.d || ''));
      return `<div class="carr-ploeg">${esc(t)}${ploegen.length > 1 ? ` <span style="font-weight:400;color:var(--txt2)">· ${carSom(w).mp} gespeeld</span>` : ''}</div>${w.map(carWedstrijdRijHtml).join('')}`;
    }).join('');
    // ÉÉN SEIZOEN: OPEN, MEER: DICHT (Tim, 29-11-2026). Met één seizoen valt er niets te kiezen, dus meteen de cijfers.
    const enigSeizoen = Object.keys(perSeizoen).length === 1;
    html += `<details class="card carr-acc" style="margin-bottom:8px"${enigSeizoen ? ' open' : ''}><summary><span style="flex:1;min-width:0"><b style="font-size:16px">Seizoen ${esc(sz)}</b><span style="display:block;color:var(--txt2);font-size:13px;margin-top:2px">${s.mp} gespeeld${s.g ? ` · ${s.g} ${icI(IC.ball)}` : ''}${s.a ? ` · ${s.a} ${icI(IC.assist)}` : ''}</span><span class="carr-hint">Tik om het seizoen te zien</span></span></summary>
      <div style="margin-top:12px">${vakken}</div>
      ${extra ? `<div style="margin-top:10px">${extra}</div>` : ''}
      <div style="margin-top:12px">${wedstrijden}</div>
    </details>`;
  });
  return titel + html;
}
function fmtDateShortCarriere(d) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : (d || ''); }
async function loadMijnSpelersView() {
  const el = document.getElementById('mijnspelers-content'); if (!el) return;
  if (!fbdb || !currentUser) { el.innerHTML = `<p style="text-align:center;color:var(--txt2)">Geen verbinding.</p>`; return; }
  // BEHEERDER OP EEN SPELER DIE HIJ NIET VOLGT (v3.0.2): de rijen staan per ploeg, en de regels laten de eigenaar en
  // de clubbeheerder ze per ploeg lezen. Dus: de ploegen van zijn club(s) opsommen en die ploegen één voor één
  // vragen. Zonder koppeling aan de speler is er geen andere weg.
  if (_mijnSpelerBeheer) {
    const { gid, naam } = _mijnSpelerBeheer;
    try {
      let clubIds = Object.keys(myClubs || {});
      if (isOwner && !clubIds.length) clubIds = Object.keys((await fbOnce(fbdb.ref('clubs'))).val() || {});
      const tids = new Set();
      for (const c of clubIds) Object.keys((await fbOnce(fbdb.ref('clubs/' + c + '/teams'))).val() || {}).forEach(t => tids.add(t));
      const rijen = {};
      await Promise.all([...tids].map(async tid => {
        try { const v = (await fbOnce(fbdb.ref('playerCareer/' + gid + '/rows/' + tid))).val(); if (v) rijen[tid] = v; } catch (e) { /* geen recht of offline voor deze ploeg: overslaan */ }
      }));
      if (view !== 'mijnspelers') return;
      el.innerHTML = carriereSpelerHtml(gid, { n: naam }, rijen, false);
    } catch (e) {
      el.innerHTML = `<div class="card"><p style="margin:0;font-size:13px;color:var(--txt2)">Deze carrière is nog niet beschikbaar. Staan de nieuwe beveiligingsregels al gepubliceerd?</p></div>`;
    }
    return;
  }
  try {
    mijnSpelerLinks = (await fbOnce(fbdb.ref('playerLinks/' + currentUser.uid))).val() || {};
  } catch (e) { /* de lijst van daarnet blijft gelden */ }
  const alle = Object.keys(mijnSpelerLinks || {});
  // Eén gekozen speler: enkel die. Is hij (nog) niet in je lijst, dan val je terug op iedereen.
  const gids = (_mijnSpelerKeuze && alle.includes(_mijnSpelerKeuze)) ? [_mijnSpelerKeuze] : alle;
  if (!gids.length) { el.innerHTML = `<div class="card"><p style="margin:0;font-size:14px;color:var(--txt2)">Er is nog geen speler aan jouw account gekoppeld. Vraag de clubbeheerder om je aan je kind te koppelen, of om een uitnodigingslink voor hem.</p></div>`; return; }
  let html = '';
  for (const gid of gids) {
    let rijen = null, uitCache = 0;
    const cacheSleutel = 'voetbal_carriere_' + gid;
    try {
      rijen = (await fbOnce(fbdb.ref('playerCareer/' + gid + '/rows'))).val() || {};
      // Het laatst geziene overzicht van dit kind op dit toestel bewaren (v3.0.4), voor wie later zonder
      // verbinding kijkt. Wordt bij afmelden gewist (zie clearLocalDeviceData).
      try { localStorage.setItem(cacheSleutel, JSON.stringify({ at: Date.now(), rijen })); } catch (e) { /* vol of geblokkeerd: dan geen kopie */ }
    } catch (e) {
      rijen = null;
      try { const c = JSON.parse(localStorage.getItem(cacheSleutel) || 'null'); if (c && c.rijen) { rijen = c.rijen; uitCache = c.at || 1; } } catch (e2) {}
    }
    if (view !== 'mijnspelers') return;   // intussen weggeklikt
    html += rijen === null
      ? `<div class="sec">${icI(IC.idCard)} ${esc((mijnSpelerLinks[gid] || {}).n || 'Speler')}</div><div class="card"><p style="margin:0;font-size:13px;color:var(--txt2)">Deze carrière is nog niet beschikbaar. Controleer je verbinding en probeer opnieuw.</p></div>`
      : (uitCache ? `<div class="viewer-banner" style="margin:0 0 10px;text-align:left">${icI(IC.warn)} Geen verbinding: dit is het overzicht van ${esc(new Date(uitCache).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long' }))}.</div>` : '')
        + carriereSpelerHtml(gid, mijnSpelerLinks[gid], rijen, gids.length > 1);
  }
  el.innerHTML = html;
}
// ===================== EEN PLOEG VERLATEN (v2.40.0) =====================
// Een kijker (een ouder) kan zichzelf uit een ploeg halen. De regels lieten dat al toe (`members/<uid>`:
// "een lid mag zijn eigen lidmaatschap altijd weer verwijderen"); er was enkel nergens een knop. Beheerders
// verlaten een ploeg niet zo: die hebben een eigen weg, en de ploeg zou anders zonder beheerder vallen.
//
// DE CARRIÈRE VAN ZIJN ZOON BLIJFT. Is hij aan een speler van die ploeg gekoppeld, dan moet die koppeling
// ook als speler-object bestaan (playerLinks), anders verliest hij met de ploeg de weg naar zijn cijfers.
// Bestaat dat niet (de regels staan nog niet live, of de eenmalige vulling is nog niet gedraaid), dan
// weigeren we het verlaten en zeggen waarom — liever niet verlaten dan zonder het te weten kwijt zijn.
// Volgorde: eerst wat enkel kan zolang hij lid is (memberInfo), het lidmaatschap als laatste.
async function confirmPloegVerlaten(tid) {
  if (!currentUser || !fbdb || !tid) return;
  if (userTeams[tid] === 'admin') { showToast('Beheerders verlaten een ploeg niet zo. Vraag een andere beheerder of de eigenaar.', 'err'); return; }
  const naam = teamNames[tid] || 'deze ploeg';
  let gekoppeld = [], zonderObject = [];
  try {
    const mp = (await fbOnce(fbdb.ref('teams/' + tid + '/memberPlayers/' + currentUser.uid))).val() || {};
    const rids = Object.keys(mp).filter(k => mp[k]);
    if (rids.length) {
      const rv = (await fbOnce(fbdb.ref('teams/' + tid + '/roster'))).val();
      const kern = (Array.isArray(rv) ? rv : Object.values(rv || {}))[0] || {};
      rids.forEach(rid => {
        const p = (kern.players || []).find(x => x.id === rid);
        if (!p) return;
        gekoppeld.push(p.name);
        if (!p.globalId || !mijnSpelerLinks[p.globalId]) zonderObject.push(p.name);
      });
    }
  } catch (e) { showToast('Kon niet nagaan of je gekoppelde spelers hebt. Probeer opnieuw.', 'err'); return; }
  if (zonderObject.length) {
    openModal(`<h3>${icI(IC.warn)} Even wachten</h3>
      <p style="text-align:center;color:var(--txt2);font-size:14px;margin-bottom:16px">Je bent gekoppeld aan <b>${esc(zonderObject.join(', '))}</b>, maar de carrière van ${zonderObject.length === 1 ? 'deze speler' : 'deze spelers'} is nog niet apart bewaard. Verlaat je ${esc(naam)} nu, dan raak je er de cijfers van kwijt. Vraag een beheerder om het eerst in orde te brengen.</p>
      <button class="btn btn-gray" onclick="closeModal()">Begrepen</button>`);
    return;
  }
  openModal(`<h3>${icI(IC.logout || IC.close)} ${esc(naam)} verlaten?</h3>
    <p style="text-align:center;color:var(--txt2);font-size:14px;margin-bottom:${gekoppeld.length ? '10' : '16'}px">Je volgt deze ploeg dan niet meer en ze verdwijnt uit je lijst. Je kan later opnieuw volgen met een uitnodigingslink.</p>
    ${gekoppeld.length ? `<p style="text-align:center;color:var(--grn2);font-size:13px;margin-bottom:16px">${icI(IC.check)} De carrière van <b>${esc(gekoppeld.join(', '))}</b> blijft zichtbaar bij Mijn spelers.</p>` : ''}
    <button class="btn btn-red" onclick="doPloegVerlaten('${jsq(tid)}')">${icI(IC.check)} Ja, verlaat ${esc(naam)}</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function doPloegVerlaten(tid) {
  closeModal();
  if (!currentUser || !fbdb || userTeams[tid] === 'admin') return;
  const uid = currentUser.uid;
  try {
    // Naam en e-mail gaan weg, enkel het tijdstip van vertrek blijft: zo zet een koppeling aan zijn kind hem niet vanzelf terug
    // (zie volgPloegVanKind). Bij opnieuw volgen overschrijft writeMemberInfo dit.
    try { await fbdb.ref('memberInfo/' + tid + '/' + uid).set({ left: Date.now() }); } catch (e) {}
    await fbdb.ref('teams/' + tid + '/members/' + uid).remove();
    fbdb.ref('users/' + uid + '/teams/' + tid).remove().catch(() => {});
    delete userTeams[tid];
    if (activeTeamId === tid) {
      stopTeamListeners(); activeTeamId = null; isAdmin = false; rosterLoaded = false; rosterTeamId = null;
      showToast('Ploeg verlaten.', 'ok');
      await go('teamselect', undefined, true);
    } else { showToast('Ploeg verlaten.', 'ok'); render(); }
  } catch (e) { showToast('Verlaten mislukt, probeer opnieuw.', 'err'); }
}
// ===================== SPELER-OBJECT VULLEN (eenmalig, eigenaar) =====================
// De rijen (playerCareer) en de koppelingen (playerLinks) bestaan pas vanaf v2.40.0 en worden vanaf dan
// bijgehouden bij elke wedstrijd en elke koppeling. Dit vult het verleden aan: elke afgesloten wedstrijd van
// elke ploeg van de club(s), en elke koppeling per ploeg (memberPlayers) die nog geen speler-object heeft.
// Enkel de eigenaar, en enkel op zijn knop. Kan zonder gevolgen opnieuw: het schrijft telkens dezelfde rij.
// Het schrijft enkel naar de twee nieuwe takken; wedstrijden en ploegen blijven ongemoeid.
async function spelerRijenBijvullen() {
  if (!isOwner || !fbdb) return;
  const knop = document.getElementById('btn-speler-vullen');
  const zet = t => { if (knop) { knop.disabled = true; knop.innerHTML = icI(IC.timer) + ' ' + t; } };
  let rijen = 0, links = 0, fouten = 0, ploegen = 0, opgeruimd = 0;
  try {
    zet('Ploegen opzoeken…');
    const clubs = (await fbOnce(fbdb.ref('clubs'))).val() || {};
    const tids = [], clubVan = {};
    Object.keys(clubs).forEach(c => Object.keys((clubs[c] || {}).teams || {}).forEach(t => { tids.push(t); clubVan[t] = c; }));
    for (const tid of tids) {
      ploegen++;
      zet(`Ploeg ${ploegen} van ${tids.length}…`);
      const [mv, rv, mp, miS, tv] = await Promise.all([
        fbOnce(fbdb.ref('teams/' + tid + '/matches')), fbOnce(fbdb.ref('teams/' + tid + '/roster')), fbOnce(fbdb.ref('teams/' + tid + '/memberPlayers')),
        fbOnce(fbdb.ref('memberInfo/' + tid)).catch(() => null),
        fbOnce(fbdb.ref('teams/' + tid + '/tournaments')).catch(() => null),
      ]);
      const memberInfo = (miS && miS.val()) || {};
      const verwacht = {};   // globalId -> Set van wedstrijd-id's waarvoor een rij hoort te bestaan (zie het opruimen hieronder)
      const kern = (() => { const v = rv.val(); return (Array.isArray(v) ? v : Object.values(v || {}))[0] || {}; })();
      // Wedstrijden uit de cloud hebben dezelfde vorm als lokaal, op de arrays na die Firebase soms als object geeft.
      const lijst = (v => Object.values(v || {}))(mv.val());
      for (const m0 of lijst) {
        const m = Object.assign({}, m0, {
          players: Array.isArray(m0.players) ? m0.players : Object.values(m0.players || {}),
          events: Array.isArray(m0.events) ? m0.events : Object.values(m0.events || {}),
          quarters: Array.isArray(m0.quarters) ? m0.quarters : Object.values(m0.quarters || {}),
        });
        const nu = spelerRijen(m);
        for (const gid of Object.keys(nu)) {
          (verwacht[gid] = verwacht[gid] || new Set()).add(m.id);
          try { await fbdb.ref('playerCareer/' + gid + '/rows/' + tid + '/' + m.id).set(nu[gid]); rijen++; } catch (e) { fouten++; }
        }
      }
      // DE TORNOOIEN ERBIJ (Tim, 29-11-2026): per tornooi een eigen rij (trn:1) voor elke geselecteerde speler, zie
      // spelerTornooiRijen. De selectie van een tornooi kan door Firebase als object terugkomen i.p.v. een array.
      for (const t0 of Object.values((tv && tv.val()) || {})) {
        if (!t0 || !t0.id) continue;
        const alsLijst = v => Array.isArray(v) ? v : Object.values(v || {});
        const sq = t0.squad ? Object.assign({}, t0.squad) : t0.squad;
        if (sq) ['players', 'base', 'bench', 'absent'].forEach(k => { if (sq[k]) sq[k] = alsLijst(sq[k]); });
        const t = Object.assign({}, t0, { squad: sq });
        let nuT = {};
        try { nuT = spelerTornooiRijen(t, { name: kern.name, players: kern.players }); } catch (e) { nuT = {}; }
        for (const gid of Object.keys(nuT)) {
          (verwacht[gid] = verwacht[gid] || new Set()).add(t.id);
          try { await fbdb.ref('playerCareer/' + gid + '/rows/' + tid + '/' + t.id).set(nuT[gid]); rijen++; } catch (e) { fouten++; }
        }
      }
      // OPRUIMEN (v3.0.5): een rij die er niet meer hoort — de wedstrijd werd heropend of verwijderd op een ander
      // toestel, of de speler werd uit de wedstrijd gehaald — blijft anders eeuwig staan, want enkel het toestel dat
      // de rij schreef kan ze wissen. Per speler van deze ploeg (kern + wedstrijden) lezen we wat er voor deze
      // ploeg staat en wissen wat niet in de verse lijst zit. Een speler die nergens meer voorkomt (niet in de kern,
      // niet in een wedstrijd) vinden we hier niet; dat is een restje dat niet in de weg zit.
      const kandidaten = new Set([...Object.keys(verwacht), ...(kern.players || []).map(p => p && p.globalId).filter(Boolean)]);
      await Promise.all([...kandidaten].map(async gid => {
        try {
          const bestaand = (await fbOnce(fbdb.ref('playerCareer/' + gid + '/rows/' + tid))).val() || {};
          const goed = verwacht[gid] || new Set();
          for (const mid of Object.keys(bestaand)) {
            if (goed.has(mid)) continue;
            await fbdb.ref('playerCareer/' + gid + '/rows/' + tid + '/' + mid).remove(); opgeruimd++;
          }
        } catch (e) { fouten++; }
      }));
      const mpv = mp.val() || {};
      for (const uid of Object.keys(mpv)) {
        for (const rid of Object.keys(mpv[uid] || {}).filter(k => mpv[uid][k])) {
          const p = (kern.players || []).find(x => x.id === rid);
          if (!p || !p.globalId) continue;
          try { await fbdb.ref('playerLinks/' + uid + '/' + p.globalId).set({ t: tid, n: p.name || '' }); links++; } catch (e) { fouten++; }
          // En de spiegel voor het overzicht van de beheerder (Spelers koppelen), zie renderSpelerKoppel.
          try {
            const mi = memberInfo[uid] || {}; const rec = { p: p.name || '', t: tid };
            const accNaam = mi.name || mi.email || ''; if (accNaam) rec.a = accNaam;
            await fbdb.ref('clubs/' + clubVan[tid] + '/spelerKoppelingen/' + p.globalId + '/' + uid).set(rec);
          } catch (e) { fouten++; }
        }
      }
    }
    showToast(fouten ? `Klaar met ${fouten} fouten (${rijen} rijen, ${links} koppelingen, ${opgeruimd} opgeruimd). Staan de nieuwe regels live?` : `Klaar: ${rijen} wedstrijdrijen en ${links} koppelingen${opgeruimd ? `, ${opgeruimd} verouderde rijen opgeruimd` : ""}.`, fouten ? "err" : "ok");
  } catch (e) { showToast('Vullen mislukt: ' + (e && e.message ? e.message : 'onbekende fout') + '. Staan de nieuwe regels live?', 'err'); }
  if (knop) { knop.disabled = false; knop.innerHTML = icI(IC.chart) + ' Spelercarrières bijwerken'; }
}
// ===================== SPELERS KOPPELEN OP CLUBNIVEAU (v2.41.0) =====================
// Tim, 28-11-2026: een account aan een speler koppelen hoort op het hoogste niveau te gebeuren, niet binnen
// een ploeg. Eigenaar en clubbeheerder kiezen hier een speler uit ALLE ploegen van de club en daarna een of
// meer accounts uit de mensen die een ploeg van de club volgen. Meerdere accounts per speler kan (twee
// ouders, een grootouder), en een account kan aan meerdere spelers hangen.
//
// WAT ER GESCHREVEN WORDT. De koppeling zelf bij het account (playerLinks/<uid>/<globalId>, enkel door dat
// account leesbaar) en, voor het overzicht van de beheerder, een spiegel op clubniveau
// (clubs/<club>/spelerKoppelingen/<globalId>/<uid>) — zie database.rules.json. Is het account lid van de
// ploeg waar de speler staat, dan wordt ook de koppeling binnen die ploeg (teams/<id>/memberPlayers) gelegd,
// zodat de tegel en de spelerspagina binnen die ploeg blijven werken zoals voordien.
//
// WAT HET NIET KAN: een account zoeken dat nergens lid van is. Een clubbeheerder mag de gebruikersnodes niet
// lezen, dus enkel wie al een ploeg van de club volgt is hier te kiezen. Een uitnodigingslink per speler
// komt later (bewust uitgesteld).
let _sk = null;   // { clubId, spelers: [{gid, naam, ploegen: [{tid, tnaam, rid}]}], accounts: {uid: {naam, email, ploegen: [tid]}}, koppelingen: {gid: {uid: {...}}} }
let _skZoek = '', _skStartZoek = '';
function renderSpelerKoppel() {
  const clubIds = Object.keys(myClubs || {});
  const clubId = (_clubBeheerId && (isOwner || myClubs[_clubBeheerId])) ? _clubBeheerId : (clubIds[0] || null);
  if (!clubId || !(isOwner || myClubs[clubId])) return `<div class="hdr"><button class="back" onclick="terug('clubbeheer')">‹</button><h1>Spelers koppelen</h1></div><div class="content"><p style="text-align:center;color:var(--txt2)">Geen toegang.</p></div>`;
  setTimeout(() => loadSpelerKoppel(clubId), 0);
  return `<div class="hdr"><button class="back" onclick="terug('clubbeheer')">‹</button><h1>${icI(IC.idCard)} Spelers koppelen</h1></div>
  <div class="content"><p style="font-size:13px;color:var(--txt2);margin:0 0 12px">Koppel een account aan een speler, onafhankelijk van de ploeg. Het account ziet dan de carrière van die speler bij <b>Mijn spelers</b> en wordt <b>kijker van zijn ploeg</b>, ook als hij doorschuift. Je kiest uit de mensen die een ploeg van de club volgen.</p>
  <div id="spelerkoppel-content"><div class="empty"><div class="ei">${IC.timer}</div><p>Laden...</p></div></div></div>`;
}
async function loadSpelerKoppel(clubId) {
  const el = document.getElementById('spelerkoppel-content'); if (!el || !fbdb) return;
  // Elke keer dat je het scherm opent begin je zonder filters; enkel vanaf de spelerszoeker (spelerZoekKoppelen) staat
  // de gezochte naam al in het zoekveld.
  _skZoek = _skStartZoek || ''; _skStartZoek = ''; _skPloeg = ''; _skZonder = false;
  _skModus = 'speler'; _skAccZoek = ''; _skAccZonder = false;
  try {
    const g = async p => (await fbOnce(fbdb.ref(p))).val();
    const clubTeams = (await g('clubs/' + clubId + '/teams')) || {};
    const koppelingen = (await g('clubs/' + clubId + '/spelerKoppelingen')) || {};
    const uitnodigingen = (await g('clubs/' + clubId + '/spelerUitnodigingen').catch(() => null)) || {};
    // Enkel de eigenaar mag deze lijst lezen; ze dient om verwijderde accounts niet meer voor te stellen (skNietVolgend).
    const bestaand = isOwner ? await g('usersByEmail').catch(() => null) : null;
    const spelers = {}, accounts = {}, geweerd = {}, weg = {};
    for (const tid of Object.keys(clubTeams)) {
      const [info, rv, members, mi, rem] = await Promise.all([
        g('teams/' + tid + '/info').catch(() => null), g('teams/' + tid + '/roster').catch(() => null),
        g('teams/' + tid + '/members').catch(() => null), g('memberInfo/' + tid).catch(() => null), g('teams/' + tid + '/removed').catch(() => null),
      ]);
      if (info && info.archived) continue;   // een gearchiveerde ploeg telt hier niet mee
      const kern = (Array.isArray(rv) ? rv : Object.values(rv || {}))[0];
      if (!kern) continue;
      const tnaam = kern.name || (info && info.name) || tid;
      (kern.players || []).forEach(p => {
        if (!p || !p.globalId) return;
        const s = spelers[p.globalId] || (spelers[p.globalId] = { gid: p.globalId, naam: p.name || '', ploegen: [] });
        s.ploegen.push({ tid, tnaam, rid: p.id });
      });
      geweerd[tid] = rem || {};
      weg[tid] = {}; Object.keys(mi || {}).forEach(u => { if ((mi[u] || {}).left) weg[tid][u] = true; });
      Object.keys(members || {}).forEach(uid => {
        const a = accounts[uid] || (accounts[uid] = { uid, naam: '', email: '', ploegen: [], rollen: {} });
        const i = (mi || {})[uid] || {};
        if (i.name && !a.naam) a.naam = i.name;
        if (i.email && !a.email) a.email = i.email;
        if (i.verified) a.bevestigd = true;
        a.ploegen.push(tid); a.rollen[tid] = members[uid];
      });
    }
    // Op FAMILIENAAM gesorteerd, zoals elke spelerslijst in de app (byLastNameNl); voornaam als tiebreaker.
    _sk = { clubId, spelers: Object.values(spelers).sort((a, b) => byLastNameNl({ name: a.naam }, { name: b.naam })), accounts, koppelingen, uitnodigingen, geweerd, weg, bestaand };
    tekenSpelerKoppel();
  } catch (e) {
    if (el) el.innerHTML = `<div class="card"><p style="margin:0;font-size:13px;color:var(--txt2)">Kon de spelers en accounts niet laden. Probeer opnieuw.</p></div>`;
  }
}
// ===================== GEKOPPELD = OOK KIJKER VAN DE PLOEG (Tim, 27-12-2026) =====================
// Een account dat aan een kind hangt, volgt voortaan ook de ploeg(en) waar dat kind in de kern staat. Tot dan zag een ouder
// enkel de carrière, tenzij hij via een uitnodigingslink binnenkwam. Schrijven mag enkel de clubbeheerder of de eigenaar
// (regels bij teams/<id>/members), dus dit blijft binnen de club. Wie al lid is, houdt zijn rol.
// NIET VANZELF TERUG: wie geblokkeerd is (removed) nooit, en wie zelf wegging (memberInfo.left) enkel met `ookWeggegaan`.
// Geeft 'al' | 'nieuw' | 'geblokkeerd' | 'weggegaan' | 'fout'.
async function volgPloegVanKind(tid, uid, wie, ookWeggegaan) {
  try {
    if ((await fbOnce(fbdb.ref('teams/' + tid + '/members/' + uid))).exists()) return 'al';
    if ((await fbOnce(fbdb.ref('teams/' + tid + '/removed/' + uid))).exists()) return 'geblokkeerd';
    const mi = (await fbOnce(fbdb.ref('memberInfo/' + tid + '/' + uid))).val() || {};
    if (mi.left && !ookWeggegaan) return 'weggegaan';
    await fbdb.ref('teams/' + tid + '/members/' + uid).set('viewer');
    try {
      await fbdb.ref('memberInfo/' + tid + '/' + uid).update({ name: (wie && wie.naam) || '', email: (wie && wie.email) || '',
        role: 'viewer', verified: !!(wie && wie.bevestigd), joinedAt: Date.now(), left: null });
    } catch (e) { /* enkel de naam in de ledenlijst; die vult de app van de ouder zelf aan */ }
    // De eigen ploegenlijst van de ouder: enkel de eigenaar mag die schrijven. Koppelt een clubbeheerder, dan vult de app van de
    // ouder ze zelf aan bij het openen (kindPloegenBijzetten in core.js).
    if (isOwner) { try { await fbdb.ref('users/' + uid + '/teams/' + tid).set('viewer'); } catch (e) {} }
    return 'nieuw';
  } catch (e) { return 'fout'; }
}
function volgStatusTekst(st, tnaam) {
  return st === 'nieuw' ? ` Volgt nu ook ${tnaam}.` : st === 'geblokkeerd' ? ` Let op: geblokkeerd bij ${tnaam}, dus volgt die ploeg niet.`
    : st === 'weggegaan' ? ` Verliet ${tnaam} zelf, dus niet opnieuw toegevoegd.` : st === 'fout' ? ` Toevoegen aan ${tnaam} lukte niet.` : '';
}
// Een kijker weer uit de ploeg halen, zonder blokkade. Raakt nooit een beheerder aan.
async function stopVolgenPloeg(tid, uid) {
  const ref = fbdb.ref('teams/' + tid + '/members/' + uid);
  if ((await fbOnce(ref)).val() !== 'viewer') return false;
  await ref.remove();
  try { await fbdb.ref('memberInfo/' + tid + '/' + uid).remove(); } catch (e) {}
  if (isOwner) { try { await fbdb.ref('users/' + uid + '/teams/' + tid).remove(); } catch (e) {} }
  return true;
}
// NA HET DOORSCHUIVEN: wie aan een van deze spelers gekoppeld is, volgt ook de nieuwe ploeg; de oude blijft staan. De koppeling
// wijst daarna naar de nieuwe ploeg, zodat de app van de ouder ze vindt. `spelers` = [{ gid, rid, naam }].
// `vanTid` = de oude ploeg: enkel wie die volgde gaat mee. Wie daar geblokkeerd werd of wegging, komt zo niet langs de nieuwe
// ploeg weer binnen. Zonder `vanTid` (bij ongedaan maken): enkel de koppeling terugwijzen, niemand toevoegen.
async function kinderenMeeVolgen(tid, spelers, vanTid) {
  const uit = { nieuw: [], fouten: 0 };
  try {
    const cid = (await fbOnce(fbdb.ref('teams/' + tid + '/info/clubId'))).val(); if (!cid) return uit;
    const volgden = vanTid ? ((await fbOnce(fbdb.ref('teams/' + vanTid + '/members'))).val() || {}) : {};
    for (const s of spelers) {
      const kop = (await fbOnce(fbdb.ref('clubs/' + cid + '/spelerKoppelingen/' + s.gid))).val() || {};
      for (const uid of Object.keys(kop)) {
        const st = !volgden[uid] ? '' : await volgPloegVanKind(tid, uid, { naam: (kop[uid] || {}).a || '' });
        if (st === 'nieuw') uit.nieuw.push(uid); else if (st === 'fout') uit.fouten++;
        try {
          await fbdb.ref('playerLinks/' + uid + '/' + s.gid).update({ t: tid, n: s.naam || '' });
          await fbdb.ref('clubs/' + cid + '/spelerKoppelingen/' + s.gid + '/' + uid + '/t').set(tid);
          if (s.rid && (st === 'nieuw' || st === 'al')) await fbdb.ref('teams/' + tid + '/memberPlayers/' + uid + '/' + s.rid).set(true);
        } catch (e) {}
      }
    }
  } catch (e) { uit.fouten++; }
  return uit;
}
// WIE IS GEKOPPELD MAAR VOLGT DE PLOEG NOG NIET? Voor de koppelingen van vóór v3.0.144. Eén regel per account en ploeg.
function skNietVolgend() {
  const per = new Map();
  for (const s of _sk.spelers) {
    const kop = _sk.koppelingen[s.gid] || {};
    for (const uid of Object.keys(kop)) {
      if (_sk.bestaand && !_sk.bestaand[uid]) continue;   // account bestaat niet meer (enkel de eigenaar kan dat zien)
      const a = _sk.accounts[uid] || {}, b = (_sk.bestaand || {})[uid] || {};
      for (const p of s.ploegen) {
        if ((a.ploegen || []).includes(p.tid)) continue;
        const k = uid + '/' + p.tid;
        const r = per.get(k) || { uid, tid: p.tid, tnaam: p.tnaam, naam: a.naam || (kop[uid] || {}).a || b.name || b.email || _skAccountNaam(uid, kop[uid]),
          email: a.email || b.email || '', bevestigd: !!(a.bevestigd || b.verified), kinderen: [], rids: [],
          blok: !!((_sk.geweerd[p.tid] || {})[uid]), weg: !!((_sk.weg[p.tid] || {})[uid]) };
        r.kinderen.push(s.naam); r.rids.push(p.rid); per.set(k, r);
      }
    }
  }
  return [...per.values()].sort((x, y) => x.naam.localeCompare(y.naam, 'nl'));
}
function skNietVolgendKaart() {
  const n = new Set(skNietVolgend().filter(r => !r.blok && !r.weg).map(r => r.uid)).size;
  return n ? `<div class="nudge" style="margin-bottom:12px"><b>${n} ${n === 1 ? 'gekoppeld account volgt' : 'gekoppelde accounts volgen'}</b> de ploeg van het kind nog niet.
    <button class="btn btn-orgpale btn-sm" style="margin-top:8px;width:100%" onclick="skNietVolgendVenster()">Bekijken en toevoegen</button></div>` : '';
}
let _skNV = [];
function skNietVolgendVenster() {
  _skNV = skNietVolgend();
  openModal(`<h3>${icI(IC.players)} Volgen de ploeg nog niet</h3>
    <p style="font-size:13px;color:var(--txt2);margin-bottom:10px">Wie je aangevinkt laat, wordt kijker van de ploeg van het kind.</p>
    <div style="max-height:46vh;overflow-y:auto">${_skNV.map((r, i) => `<label class="stat-row" style="cursor:pointer;gap:10px;align-items:center${r.blok ? ';opacity:.6' : ''}"><input type="checkbox" class="sk-nv" data-i="${i}" ${r.blok ? 'disabled' : r.weg ? '' : 'checked'} onchange="skNietVolgendTel()" style="width:18px;height:18px;flex:none;accent-color:var(--grn)"><span style="flex:1;min-width:0;overflow-wrap:anywhere"><b>${esc(r.naam)}</b><small style="display:block;color:var(--txt2)">${esc(r.kinderen.join(', '))} · ${esc(r.tnaam)}</small>${r.blok ? '<small style="display:block;color:var(--org2)">geblokkeerd bij deze ploeg</small>' : r.weg ? '<small style="display:block;color:var(--org2)">verliet deze ploeg zelf</small>' : ''}</span></label>`).join('')}</div>
    <button class="btn btn-green" id="sk-nv-btn" style="margin-top:12px" onclick="skNietVolgendDoe()"></button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
  skNietVolgendTel();
}
function skNietVolgendTel() {
  const n = document.querySelectorAll('.sk-nv:checked').length, b = document.getElementById('sk-nv-btn');
  if (b) { b.textContent = n ? `${n} toevoegen als kijker` : 'Niemand aangevinkt'; b.disabled = !n; }
}
async function skNietVolgendDoe() {
  const b = document.getElementById('sk-nv-btn'); if (!_sk || !fbdb || !b || b.disabled) return;
  const lijst = [...document.querySelectorAll('.sk-nv:checked')].map(x => _skNV[Number(x.dataset.i)]).filter(Boolean);
  b.disabled = true; b.textContent = 'Bezig...';
  let ok = 0, mis = 0;
  for (const r of lijst) {
    const st = await volgPloegVanKind(r.tid, r.uid, r, true);
    if (st !== 'nieuw' && st !== 'al') { mis++; continue; }
    ok++; skAccountVolgt(r.uid, r.tid, r);
    for (const rid of r.rids) { try { await fbdb.ref('teams/' + r.tid + '/memberPlayers/' + r.uid + '/' + rid).set(true); } catch (e) {} }
  }
  closeModal(); tekenSpelerKoppel();
  showToast(mis ? `${ok} toegevoegd, ${mis} niet gelukt.` : `${ok} toegevoegd als kijker.`, mis ? 'err' : 'ok');
}
// Het scherm bijhouden zonder alles opnieuw te laden.
function skAccountVolgt(uid, tid, wie) {
  const a = _sk.accounts[uid] || (_sk.accounts[uid] = { uid, naam: (wie && wie.naam) || '', email: (wie && wie.email) || '', ploegen: [], rollen: {} });
  if (!a.ploegen.includes(tid)) { a.ploegen.push(tid); a.rollen[tid] = 'viewer'; }
}
function _skAccountNaam(uid, k) {
  const a = (_sk && _sk.accounts[uid]) || {};
  return a.naam || (k && k.a) || a.email || ('Onbekend account #' + String(uid).slice(-4));
}
// FILTERS OP HET KOPPELSCHERM (v3.0.3). Een club heeft honderden spelers: zonder filter scrol je 24.000 px. Naast
// het zoekveld: één ploeg kiezen, en enkel de spelers tonen die nog GEEN account hebben (wie er nog moet gebeuren).
let _skPloeg = '', _skZonder = false;
function skGefilterd() {
  const q = (_skZoek || '').trim().toLowerCase();
  return _sk.spelers.filter(s =>
    (!q || s.naam.toLowerCase().includes(q) || s.ploegen.some(p => (p.tnaam || '').toLowerCase().includes(q)))
    && (!_skPloeg || s.ploegen.some(p => p.tid === _skPloeg))
    && (!_skZonder || !Object.keys(_sk.koppelingen[s.gid] || {}).length));
}
// EERST EEN ACCOUNT, DAN HET KIND (Tim, 29-11-2026). Het koppelscherm startte altijd bij de speler. Nu staat er bovenaan
// een schakelaar "Per speler | Per account": per account zoek je een account op en zeg je welke kinderen eraan hangen.
// Het koppelen zelf is dezelfde functie (skKoppel / skOntkoppel) als de weg per speler.
let _skModus = 'speler', _skAccZoek = '', _skAccZonder = false, _skKindZoek = '';
function skZetModus(m) { _skModus = m === 'account' ? 'account' : 'speler'; tekenSpelerKoppel(); }
// De kinderen die aan een account hangen, uit het overzicht op clubniveau.
function skKinderenVan(uid) {
  return _sk.spelers.filter(s => (_sk.koppelingen[s.gid] || {})[uid]);
}
function skAccountenGefilterd() {
  const q = (_skAccZoek || '').trim().toLowerCase();
  return Object.values(_sk.accounts)
    .filter(a => a.naam || a.email)   // naamloos = een gast of iemand die de app nooit opende, zie skToonAccounts
    .filter(a => !q || (a.naam || '').toLowerCase().includes(q) || (a.email || '').toLowerCase().includes(q))
    .filter(a => !_skAccZonder || !skKinderenVan(a.uid).length)
    .sort((a, b) => (a.naam || a.email || '~').localeCompare(b.naam || b.email || '~', 'nl'));
}
function tekenAccountLijst() {
  const el = document.getElementById('sk-lijst'); if (!el || !_sk) return;
  const lijst = skAccountenGefilterd();
  const teller = document.getElementById('sk-teller');
  if (teller) {
    const zonder = lijst.filter(a => !skKinderenVan(a.uid).length).length;
    teller.textContent = `${lijst.length} ${lijst.length === 1 ? 'account' : 'accounts'}${_skAccZonder ? '' : ` · ${zonder} zonder kind`}`;
  }
  if (!lijst.length) { el.innerHTML = `<p style="text-align:center;color:var(--txt2);font-size:14px">Geen accounts gevonden.</p>`; return; }
  el.innerHTML = `<div class="card">${lijst.slice(0, 120).map(a => {
    const kids = skKinderenVan(a.uid);
    const ploegNamen = a.ploegen.map(tid => { for (const s of _sk.spelers) { const p = s.ploegen.find(x => x.tid === tid); if (p) return p.tnaam; } return ''; }).filter(Boolean);
    return `<div class="stat-row" style="cursor:pointer" data-link="1" onclick="skOpenAccount('${jsq(a.uid)}')"><span style="flex:1;min-width:0">${esc(a.naam || a.email)}<small style="display:block;color:var(--txt2)">${esc([a.naam ? a.email : '', [...new Set(ploegNamen)].join(' · ')].filter(Boolean).join(' · '))}</small></span>${kids.length ? `<span style="color:var(--grn2);font-size:13px;font-weight:700">${kids.length} ${kids.length === 1 ? 'kind' : 'kinderen'}</span>` : ''}</div>`;
  }).join('')}${lijst.length > 120 ? `<p style="font-size:12px;color:var(--txt2);margin:8px 0 0">Enkel de eerste 120 getoond; zoek verder op naam of e-mail.</p>` : ''}</div>`;
}
function skOpenAccount(uid) {
  const a = _sk && _sk.accounts[uid]; if (!a) return;
  const kids = skKinderenVan(uid);
  openModal(`<h3>${icI(IC.idCard)} ${esc(a.naam || a.email)}</h3>
    ${a.naam && a.email ? `<p style="text-align:center;color:var(--txt2);font-size:12px;margin:-6px 0 12px">${esc(a.email)}</p>` : ''}
    <div class="sec" style="margin-top:0">Gekoppelde kinderen</div>
    ${kids.length ? kids.map(s => `<div class="stat-row"><span style="flex:1;min-width:0">${esc(s.naam)}<small style="display:block;color:var(--txt2)">${esc(s.ploegen.map(p => p.tnaam).join(' · '))}</small></span><button class="btn btn-gray btn-sm" style="width:auto;margin:0" onclick="skOntkoppel('${jsq(s.gid)}','${jsq(uid)}')">Ontkoppelen</button></div>`).join('') : `<p style="color:var(--txt2);font-size:13px;margin:0 0 4px">Nog geen kind.</p>`}
    <div class="sec">Kind toevoegen</div>
    <div class="fg" style="margin-bottom:8px"><input type="text" placeholder="Zoek een speler of ploeg…" oninput="_skKindZoek=this.value;skToonKinderen('${jsq(uid)}')"></div>
    <div id="sk-kinderen" style="max-height:34vh;overflow-y:auto"></div>
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
  _skKindZoek = '';
  skToonKinderen(uid);
}
function skToonKinderen(uid) {
  const el = document.getElementById('sk-kinderen'); if (!el || !_sk) return;
  const q = (_skKindZoek || '').trim().toLowerCase();
  // Pas bij een zoekterm tonen: een club heeft honderden spelers, en een lijst van alles is hier geen hulp.
  if (!q) { el.innerHTML = `<p style="color:var(--txt2);font-size:13px;margin:0">Typ een naam of een ploeg om een speler te vinden.</p>`; return; }
  const kandidaten = _sk.spelers.filter(s => !(_sk.koppelingen[s.gid] || {})[uid])
    .filter(s => s.naam.toLowerCase().includes(q) || s.ploegen.some(p => (p.tnaam || '').toLowerCase().includes(q)));
  el.innerHTML = kandidaten.length
    ? kandidaten.slice(0, 40).map(s => `<div class="stat-row" style="cursor:pointer" onclick="skKoppel('${jsq(s.gid)}','${jsq(uid)}')"><span style="flex:1;min-width:0">${esc(s.naam)}<small style="display:block;color:var(--txt2)">${esc(s.ploegen.map(p => p.tnaam).join(' · '))}</small></span><span style="color:var(--grn2);font-weight:700">+</span></div>`).join('')
    : `<p style="color:var(--txt2);font-size:13px;margin:0">Geen spelers gevonden.</p>`;
}
function tekenSpelerKoppel() {
  const el = document.getElementById('spelerkoppel-content'); if (!el || !_sk) return;
  const schakelaar = skNietVolgendKaart() + `<div class="tgl" style="margin:0 0 10px"><button type="button" class="${_skModus === 'speler' ? 'act' : ''}" onclick="skZetModus('speler')">Per speler</button><button type="button" class="${_skModus === 'account' ? 'act' : ''}" onclick="skZetModus('account')">Per account</button></div>`;
  if (_skModus === 'account') {
    el.innerHTML = schakelaar + `<div class="fg" style="margin-bottom:8px"><input type="text" placeholder="Zoek een account op naam of e-mail…" value="${esc(_skAccZoek)}" oninput="_skAccZoek=this.value;tekenAccountLijst()"></div>
      <label style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--txt2);cursor:pointer;margin-bottom:10px"><input type="checkbox" ${_skAccZonder ? 'checked' : ''} onchange="_skAccZonder=this.checked;tekenAccountLijst()" style="width:17px;height:17px;accent-color:var(--grn)"> Nog zonder kind</label>
      <p id="sk-teller" style="font-size:12px;color:var(--txt2);margin:0 0 8px"></p><div id="sk-lijst"></div>`;
    tekenAccountLijst();
    return;
  }
  const ploegen = new Map();
  _sk.spelers.forEach(s => s.ploegen.forEach(p => ploegen.set(p.tid, p.tnaam)));
  const opties = [...ploegen.entries()].sort((a, b) => ploegNaamVgl(a[1], b[1]));
  el.innerHTML = schakelaar + `<div class="fg" style="margin-bottom:8px"><input type="text" placeholder="Zoek een speler of ploeg…" value="${esc(_skZoek)}" oninput="_skZoek=this.value;tekenSpelerKoppelLijst()"></div>
    <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap">
      <select style="flex:1;min-width:140px" onchange="_skPloeg=this.value;tekenSpelerKoppelLijst()" aria-label="Ploeg">
        <option value="">Alle ploegen</option>${opties.map(([tid, naam]) => `<option value="${esc(tid)}" ${_skPloeg === tid ? 'selected' : ''}>${esc(naam)}</option>`).join('')}
      </select>
      <label style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--txt2);cursor:pointer"><input type="checkbox" ${_skZonder ? 'checked' : ''} onchange="_skZonder=this.checked;tekenSpelerKoppelLijst()" style="width:17px;height:17px;accent-color:var(--grn)"> Nog zonder account</label>
    </div>
    <p id="sk-teller" style="font-size:12px;color:var(--txt2);margin:0 0 8px"></p><div id="sk-lijst"></div>`;
  tekenSpelerKoppelLijst();
}
function tekenSpelerKoppelLijst() {
  const el = document.getElementById('sk-lijst'); if (!el || !_sk) return;
  const lijst = skGefilterd();
  // De teller: hoeveel je ziet, en hoeveel daarvan nog geen account hebben.
  const teller = document.getElementById('sk-teller');
  if (teller) {
    const zonder = lijst.filter(s => !Object.keys(_sk.koppelingen[s.gid] || {}).length).length;
    teller.textContent = `${lijst.length} ${lijst.length === 1 ? 'speler' : 'spelers'}${_skZonder ? '' : ` · ${zonder} zonder account`}`;
  }
  if (!lijst.length) { el.innerHTML = `<p style="text-align:center;color:var(--txt2);font-size:14px">Geen spelers gevonden.</p>`; return; }
  el.innerHTML = `<div class="card">${lijst.map(s => {
    const n = Object.keys(_sk.koppelingen[s.gid] || {}).length;
    return `<div class="stat-row" style="cursor:pointer" data-link="1" onclick="skOpenSpeler('${jsq(s.gid)}')"><span style="flex:1;min-width:0">${esc(s.naam)}<small style="display:block;color:var(--txt2)">${esc(s.ploegen.map(p => p.tnaam).join(' · '))}</small></span>${n ? `<span style="color:var(--grn2);font-size:13px;font-weight:700">${n} ${n === 1 ? 'account' : 'accounts'}</span>` : ''}</div>`;
  }).join('')}</div>`;
}
let _skAccountZoek = '';
function skOpenSpeler(gid) {
  const s = _sk && _sk.spelers.find(x => x.gid === gid); if (!s) return;
  const kop = _sk.koppelingen[gid] || {};
  const gekoppeld = Object.keys(kop);
  openModal(`<h3>${icI(IC.idCard)} ${esc(s.naam)}</h3>
    <p style="text-align:center;color:var(--txt2);font-size:12px;margin:-6px 0 12px">${esc(s.ploegen.map(p => p.tnaam).join(' · '))}</p>
    <div class="sec" style="margin-top:0">Gekoppelde accounts</div>
    ${gekoppeld.length ? gekoppeld.map(uid => `<div class="stat-row"><span style="flex:1;min-width:0">${esc(_skAccountNaam(uid, kop[uid]))}${(_sk.accounts[uid] || {}).email ? `<small style="display:block;color:var(--txt2)">${esc(_sk.accounts[uid].email)}</small>` : ''}</span><button class="btn btn-gray btn-sm" style="width:auto;margin:0" onclick="skOntkoppel('${jsq(gid)}','${jsq(uid)}')">Ontkoppelen</button></div>`).join('') : `<p style="color:var(--txt2);font-size:13px;margin:0 0 4px">Nog niemand.</p>`}
    <div class="sec">Account toevoegen</div>
    <div class="fg" style="margin-bottom:8px"><input type="text" placeholder="Zoek op naam of e-mail…" oninput="_skAccountZoek=this.value;skToonAccounts('${jsq(gid)}')"></div>
    <div id="sk-accounts" style="max-height:34vh;overflow-y:auto"></div>
    ${skUitnodigingenHtml(gid)}
    <div class="sec">Nog geen account bij de club?</div>
    <p style="font-size:12px;color:var(--txt2);margin:0 0 8px">Maak een uitnodigingslink voor ${esc(s.naam)}. Wie de link opent, volgt ${esc(s.ploegen[0].tnaam)} en is meteen aan ${esc(s.naam)} gekoppeld. Ook voor wie al een account heeft.</p>
    <button class="btn btn-orgpale" onclick="skUitnodiging('${jsq(gid)}')">${icI(IC.link)} Uitnodigingslink maken</button>
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
  _skAccountZoek = '';
  skToonAccounts(gid);
}
function skToonAccounts(gid) {
  const el = document.getElementById('sk-accounts'); if (!el || !_sk) return;
  const kop = _sk.koppelingen[gid] || {};
  const q = (_skAccountZoek || '').trim().toLowerCase();
  const kandidaten = Object.values(_sk.accounts).filter(a => !kop[a.uid])
    .filter(a => !q || (a.naam || '').toLowerCase().includes(q) || (a.email || '').toLowerCase().includes(q))
    .sort((a, b) => (a.naam || a.email || '~').localeCompare(b.naam || b.email || '~', 'nl'));
  // Wie geen naam en geen e-mail heeft is meestal een gast of iemand die de app nooit opende (zie de
  // ledenlijst); die staan niet in de kijk.
  const zichtbaar = kandidaten.filter(a => a.naam || a.email).slice(0, 60);
  el.innerHTML = zichtbaar.length ? zichtbaar.map(a => `<div class="stat-row" style="cursor:pointer" onclick="skKoppel('${jsq(gid)}','${jsq(a.uid)}')"><span style="flex:1;min-width:0">${esc(a.naam || a.email)}${a.naam && a.email ? `<small style="display:block;color:var(--txt2)">${esc(a.email)}</small>` : ''}</span><span style="color:var(--grn2);font-weight:700">+</span></div>`).join('')
    : `<p style="color:var(--txt2);font-size:13px;margin:0">Geen accounts gevonden.</p>`;
}
async function skKoppel(gid, uid) {
  if (!_sk || !fbdb) return;
  const s = _sk.spelers.find(x => x.gid === gid); const a = _sk.accounts[uid]; if (!s || !a) return;
  const eerste = s.ploegen[0];
  const accNaam = a.naam || a.email || '';
  try {
    await fbdb.ref('playerLinks/' + uid + '/' + gid).set({ t: eerste.tid, n: s.naam });
  } catch (e) { showToast('Koppelen lukt nog niet. Waarschijnlijk staan de nieuwe regels nog niet live.', 'err'); return; }
  try {
    const rec = { p: s.naam, t: eerste.tid }; if (accNaam) rec.a = accNaam;
    await fbdb.ref('clubs/' + _sk.clubId + '/spelerKoppelingen/' + gid + '/' + uid).set(rec);
    (_sk.koppelingen[gid] = _sk.koppelingen[gid] || {})[uid] = rec;
  } catch (e) { showToast('De koppeling is gelegd, maar staat nog niet in het overzicht. Staan de nieuwe regels live?', 'err'); }
  // Gekoppeld = ook kijker van de ploeg(en) van het kind. Lukt dat niet, dan zegt de melding waarom.
  let volgt = '', letOp = false;
  for (const p of s.ploegen) {
    if (a.ploegen.includes(p.tid)) continue;
    const st = await volgPloegVanKind(p.tid, uid, a);
    if (st === 'nieuw' || st === 'al') skAccountVolgt(uid, p.tid, a); else letOp = true;
    volgt += volgStatusTekst(st, p.tnaam);
  }
  // Binnen de ploeg(en) waar dit account lid is en de speler staat: ook daar koppelen, zodat de tegel en de
  // spelerspagina in die ploeg werken zoals voordien. Best effort, de koppeling hierboven is de bron.
  for (const p of s.ploegen) {
    if (!a.ploegen.includes(p.tid)) continue;
    try { await fbdb.ref('teams/' + p.tid + '/memberPlayers/' + uid + '/' + p.rid).set(true); } catch (e) {}
  }
  showToast(`${accNaam || 'Account'} is gekoppeld aan ${s.naam}.${volgt}`, letOp ? 'err' : 'ok');
  skNaKoppelen(gid, uid);
}
// Na koppelen of ontkoppelen: het venster en de lijst van de weg waarlangs je kwam opnieuw tekenen.
function skNaKoppelen(gid, uid) {
  tekenSpelerKoppel();   // ook de kaart bovenaan (wie volgt de ploeg nog niet) en de lijst
  if (_skModus === 'account') skOpenAccount(uid); else skOpenSpeler(gid);
}
// EEN UITNODIGINGSLINK PER SPELER (Tim, 28-11-2026). Dezelfde link en QR als de uitnodiging voor een ploeg
// (invites/<code>, ?join=<code>, 60 dagen geldig), met er de speler bij: wie ze opent volgt de ploeg van die speler
// én wordt aan hem gekoppeld (joinTeamByToken → spelerUitnodigingAanvaarden). Zo hoeft een ouder niet eerst
// ergens lid te zijn, en kunnen twee ouders dezelfde link gebruiken. De code is per speler; de uitnodiging voor
// de hele ploeg blijft ongemoeid.
async function skUitnodiging(gid) {
  if (!_sk || !fbdb || !currentUser) return;
  const s = _sk.spelers.find(x => x.gid === gid); if (!s) return;
  const ploeg = s.ploegen[0];
  const token = genInviteToken();
  const nu = Date.now();
  try {
    await fbdb.ref('invites/' + token).set({ teamId: ploeg.tid, createdBy: currentUser.uid, createdAt: nu, gid, p: s.naam });
  } catch (e) { showToast('De uitnodiging maken lukt nog niet. Staan de nieuwe regels live?', 'err'); return; }
  // De lijst voor de beheerder (clubs/<club>/spelerUitnodigingen): zonder die lijst zie je later niet meer welke
  // links er lopen en kan je ze niet intrekken. Faalt dit, dan werkt de link wel, maar staat ze niet in de lijst.
  const rec = { g: gid, p: s.naam, t: ploeg.tid, at: nu };
  try { await fbdb.ref('clubs/' + _sk.clubId + '/spelerUitnodigingen/' + token).set(rec); (_sk.uitnodigingen = _sk.uitnodigingen || {})[token] = rec; }
  catch (e) { showToast('De link werkt, maar staat nog niet in je lijst met uitnodigingen. Staan de nieuwe regels live?', 'err'); }
  skToonLink(gid, token, nu);
}
// De link van een uitnodiging (opnieuw) tonen: QR, code en delen. Dient voor een net gemaakte én voor een lopende.
function skToonLink(gid, token, aangemaakt) {
  const s = _sk && _sk.spelers.find(x => x.gid === gid); if (!s) return;
  const ploeg = s.ploegen[0];
  const url = 'https://timbuyse.github.io/MatchDelegate/?join=' + token;
  const tekst = 'Volg ' + s.naam + ' via MatchDelegate (' + ploeg.tnaam + '). Open de link of gebruik code ' + token + '.';
  const tot = new Date((aangemaakt || Date.now()) + INVITE_GELDIG_MS).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' });
  const qr = qrSvg(url);
  openModal(`<h3>${icI(IC.link)} Uitnodiging — ${esc(s.naam)}</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">${qr ? 'Scan de QR-code of deel de link.' : 'Deel de link of de code hieronder.'} Wie ze opent volgt <b>${esc(ploeg.tnaam)}</b> en wordt aan <b>${esc(s.naam)}</b> gekoppeld.</p>
    ${qr ? `<div style="display:flex;justify-content:center;margin-bottom:12px">${qr}</div>` : ''}
    <div class="invite-code" style="margin-bottom:8px">${token}</div>
    <p style="text-align:center;font-size:12px;color:var(--txt2);margin:0 0 10px">Geldig tot <b>${esc(tot)}</b>.</p>
    <button class="btn btn-green" onclick="(navigator.share ? navigator.share({title:'MatchDelegate',url:'${url}',text:'${tekst.replace(/'/g, "\\'")}'}) : navigator.clipboard.writeText('${url}').then(()=>showToast('Link gekopieerd!','ok')))">${icI(IC.share)} Delen / Link kopiëren</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="skOpenSpeler('${jsq(gid)}')">Terug</button>`);
}
// De lopende en verlopen uitnodigingen van één speler, in het venster van die speler. Per uitnodiging: tot wanneer
// ze geldt, hoeveel mensen ze al gebruikten (de koppelingen die haar code dragen), de link opnieuw tonen, en
// INTREKKEN — dat verwijdert de uitnodiging, zodat wie de link nog niet gebruikte er niet meer mee binnenkomt.
// Wie er al mee binnenkwam blijft gekoppeld; ontkoppelen doe je bovenaan bij de accounts.
function skUitnodigingenHtml(gid) {
  const lijst = Object.entries((_sk && _sk.uitnodigingen) || {}).filter(([, r]) => r && r.g === gid).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  if (!lijst.length) return '';
  const koppelingen = Object.values((_sk.koppelingen && _sk.koppelingen[gid]) || {});
  return `<div class="sec">Uitnodigingen</div>` + lijst.map(([code, r]) => {
    const verlopen = (Date.now() - (r.at || 0)) > INVITE_GELDIG_MS;
    const tot = new Date((r.at || 0) + INVITE_GELDIG_MS).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long' });
    const n = koppelingen.filter(k => k && k.i === code).length;
    return `<div class="stat-row" style="flex-wrap:wrap;gap:6px;${verlopen ? 'opacity:.6' : ''}"><span style="flex:1;min-width:120px"><b style="letter-spacing:1px">${esc(code)}</b><small style="display:block;color:var(--txt2)">${verlopen ? 'verlopen op' : 'geldig tot'} ${esc(tot)}${n ? ` · ${n} ${n === 1 ? 'account' : 'accounts'} gekoppeld` : ' · nog niet gebruikt'}</small></span>
      ${verlopen ? '' : `<button class="btn btn-pale btn-sm" style="width:auto;margin:0" onclick="skToonLink('${jsq(gid)}','${jsq(code)}',${r.at || 0})">Link</button>`}
      <button class="btn btn-gray btn-sm" style="width:auto;margin:0;color:var(--rd)" onclick="skIntrekken('${jsq(gid)}','${jsq(code)}')">Intrekken</button></div>`;
  }).join('');
}
function skIntrekken(gid, code) {
  showConfirm('Deze uitnodiging intrekken? Wie de link nog niet gebruikte, kan er niet meer mee binnen. Wie er al mee binnenkwam, blijft gekoppeld.', async () => {
    try { await fbdb.ref('invites/' + code).remove(); }
    catch (e) { showToast('Intrekken mislukt, probeer opnieuw.', 'err'); return; }
    try { await fbdb.ref('clubs/' + _sk.clubId + '/spelerUitnodigingen/' + code).remove(); } catch (e) {}
    if (_sk.uitnodigingen) delete _sk.uitnodigingen[code];
    showToast('Uitnodiging ingetrokken.', 'ok');
    skOpenSpeler(gid);
  }, 'Intrekken', 'btn-red');
}
async function skOntkoppel(gid, uid) {
  if (!_sk || !fbdb) return;
  const s = _sk.spelers.find(x => x.gid === gid); if (!s) return;
  try {
    await fbdb.ref('playerLinks/' + uid + '/' + gid).remove();
  } catch (e) { showToast('Ontkoppelen mislukt, probeer opnieuw.', 'err'); return; }
  try { await fbdb.ref('clubs/' + _sk.clubId + '/spelerKoppelingen/' + gid + '/' + uid).remove(); } catch (e) {}
  if (_sk.koppelingen[gid]) delete _sk.koppelingen[gid][uid];
  for (const p of s.ploegen) { try { await fbdb.ref('teams/' + p.tid + '/memberPlayers/' + uid + '/' + p.rid).remove(); } catch (e) {} }
  showToast('Ontkoppeld.', 'ok');
  // De kijker blijft standaard kijker: hij kan de ploeg ook om een andere reden volgen. We vragen het wel meteen. Niet voor een
  // beheerder, en niet voor een ploeg waar nog een ander kind van hem in de kern staat.
  const a = _sk.accounts[uid] || { ploegen: [], rollen: {} };
  const kan = s.ploegen.filter(p => a.ploegen.includes(p.tid) && (a.rollen || {})[p.tid] === 'viewer'
    && !skKinderenVan(uid).some(k => k.ploegen.some(x => x.tid === p.tid)));
  if (!kan.length) { skNaKoppelen(gid, uid); return; }
  _skWeg = { gid, uid, tids: kan.map(p => p.tid) };
  openModal(`<h3>${icI(IC.players)} Ook uit de ploeg halen?</h3>
    <p style="text-align:center;color:var(--txt2);font-size:14px;margin-bottom:16px"><b>${esc(_skAccountNaam(uid))}</b> is niet meer gekoppeld aan ${esc(s.naam)}, maar is nog kijker van <b>${esc(kan.map(p => p.tnaam).join(' en '))}</b>.</p>
    <button class="btn btn-green" onclick="skNaKoppelen(_skWeg.gid,_skWeg.uid)">Blijft kijker</button>
    <button class="btn btn-orgpale" style="margin-top:8px" onclick="skUitPloegHalen()">Uit de ploeg halen</button>`);
}
let _skWeg = null;
async function skUitPloegHalen() {
  const w = _skWeg; if (!w || !_sk || !fbdb) return;
  _skWeg = null;   // dubbele tik
  const a = _sk.accounts[w.uid];
  try {
    for (const tid of w.tids) {
      if (!(await stopVolgenPloeg(tid, w.uid))) continue;
      if (a) { a.ploegen = a.ploegen.filter(t => t !== tid); delete a.rollen[tid]; }
    }
    showToast('Uit de ploeg gehaald.', 'ok');
  } catch (e) { showToast('Uit de ploeg halen mislukt, probeer opnieuw.', 'err'); }
  skNaKoppelen(w.gid, w.uid);
}

// SPELERS, naast TRAINERS (Tim, 28-11-2026: "kan je niet twee keer iets gelijkaardigs doen?"). Zelfde inklapbare
// blok met een samenvatting in de kop, maar zonder de lijst: een club heeft honderden spelers. Het koppelen zelf
// gebeurt op een eigen scherm (renderSpelerKoppel). De tellers komen uit het overzicht op clubniveau
// (clubs/<club>/spelerKoppelingen: <globalId> -> { <uid> -> … }), dat de knop "Spelercarrières bijwerken" aanvult.
// ===================== EEN KIND VOORSTELLEN, DE CLUBBEHEERDER KEURT GOED (Tim, 29-11-2026) =====================
// Op de ledenlijst van een ploeg kan een PLOEGBEHEERDER bij een account dat nog geen kind volgt een kind voorstellen.
// Dat is een voorstel, geen koppeling: het staat in clubs/<club>/spelerVerzoeken/<ploeg>/<uid> = { g: globalId,
// p: spelernaam, a: accountnaam, d: voorsteller, dn: naam voorsteller, at } en de clubbeheerder (of de eigenaar) beslist in
// Clubbeheer → Spelers: Goedkeuren legt de echte koppeling (dezelfde als op het koppelscherm), Afwijzen wist het voorstel.
// Een clubbeheerder zelf koppelt rechtstreeks op het koppelscherm. Zie de regels in database.rules.json.
async function modalKindVoorstellen(uid) {
  if (!currentUser || !fbdb || !activeTeamId || !activeClubId) return;
  const kern = (getTeamsV2()[0] || {}).players || [];
  const lijst = kern.filter(p => p && p.globalId).slice().sort(byLastNameNl);
  let naam = '';
  try { const mi = (await fbOnce(fbdb.ref('memberInfo/' + activeTeamId + '/' + uid))).val() || {}; naam = mi.name || mi.email || ''; } catch (e) {}
  openModal(`<h3>${icI(IC.shirt)} Kind koppelen</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">Welk kind van deze ploeg hoort bij <b>${esc(naam || 'dit account')}</b>? Je stuurt een <b>voorstel</b>: de clubbeheerder keurt het goed voor het echt gekoppeld is.</p>
    <div style="max-height:46vh;overflow-y:auto">${lijst.length ? lijst.map(p => `<div class="stat-row" style="cursor:pointer" onclick="kindVoorstellen('${jsq(uid)}','${jsq(p.id)}')"><span style="flex:1">${esc(p.name || '')}</span><span style="color:var(--grn2);font-weight:700">+</span></div>`).join('') : '<p style="color:var(--txt2);font-size:13px">Geen spelers in de kern van deze ploeg.</p>'}</div>
    <button class="btn btn-gray" style="margin-top:12px" onclick="showMembersModal()">Annuleren</button>`);
}
async function kindVoorstellen(uid, rid) {
  const p = ((getTeamsV2()[0] || {}).players || []).find(x => x && x.id === rid);
  if (!p || !p.globalId || !currentUser || !fbdb) return;
  let a = '';
  try { const mi = (await fbOnce(fbdb.ref('memberInfo/' + activeTeamId + '/' + uid))).val() || {}; a = mi.name || mi.email || ''; } catch (e) {}
  const rec = { g: p.globalId, p: p.name || '', d: currentUser.uid, at: Date.now() };
  if (a) rec.a = a;
  if (currentUser.displayName) rec.dn = currentUser.displayName;
  try {
    await fbdb.ref('clubs/' + activeClubId + '/spelerVerzoeken/' + activeTeamId + '/' + uid).set(rec);
  } catch (e) { showToast('Voorstellen lukt nog niet. Waarschijnlijk staan de nieuwe regels nog niet live — probeer later opnieuw.', 'err'); return; }
  showToast(`Voorstel verstuurd: ${p.name} bij ${a || 'dit account'}. De clubbeheerder keurt het goed.`, 'ok');
  showMembersModal();
}
async function verzoekIntrekken(uid) {
  if (!fbdb || !activeTeamId || !activeClubId) return;
  try { await fbdb.ref('clubs/' + activeClubId + '/spelerVerzoeken/' + activeTeamId + '/' + uid).remove(); } catch (e) { showToast('Intrekken mislukt, probeer opnieuw.', 'err'); return; }
  showToast('Voorstel ingetrokken.', 'ok');
  showMembersModal();
}
// De kant van de clubbeheerder: het lijstje in Clubbeheer → Spelers. `verzoeken` = { <ploegId>: { <uid>: record } }.
let _clubVerzoeken = {};   // 'ploegId/uid' -> record, voor Goedkeuren en Afwijzen
function clubVerzoekenHtml(clubId, verzoeken, koppelingen) {
  _clubVerzoeken = {};
  const rijen = [];
  Object.keys(verzoeken || {}).forEach(tid => Object.keys((verzoeken || {})[tid] || {}).forEach(uid => {
    const r = verzoeken[tid][uid]; if (!r || !r.g) return;
    _clubVerzoeken[tid + '/' + uid] = r;
    // Heeft dit account al een kind? Dan zeg ik het erbij; de clubbeheerder beslist of het er een bij komt.
    const al = Object.keys(koppelingen || {}).filter(gid => ((koppelingen[gid] || {})[uid])).map(gid => (koppelingen[gid][uid] || {}).p).filter(Boolean);
    // .ml-row: dezelfde donkere kaartachtergrond als de ledenlijst; .ts-team-row alleen is lichtgroen met lichte tekst in
    // donkere modus (Tim, 29-11-2026: "niet goed leesbaar").
    rijen.push(`<div class="ts-team-row ml-row" style="cursor:default;flex-direction:column;align-items:stretch;gap:6px;margin-bottom:8px">
      <div style="font-size:14px"><b>${esc(r.a || 'Een account')}</b> → <b>${esc(r.p || '')}</b></div>
      <div style="font-size:12px;color:var(--txt2)">Voorgesteld${r.dn ? ' door ' + esc(r.dn) : ''}${r.at ? ' op ' + esc(new Date(r.at).toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' })) : ''}</div>
      ${al.length ? `<div style="font-size:12px;color:var(--org2)">${icI(IC.warn)} Dit account is al gekoppeld aan ${al.map(esc).join(', ')}.</div>` : ''}
      <div style="display:flex;gap:6px"><button class="btn btn-green btn-sm" style="flex:1;margin:0" onclick="verzoekGoedkeuren('${jsq(clubId)}','${jsq(tid)}','${jsq(uid)}')">${icI(IC.check)} Goedkeuren</button><button class="btn btn-gray btn-sm" style="flex:1;margin:0" onclick="verzoekAfwijzen('${jsq(clubId)}','${jsq(tid)}','${jsq(uid)}')">Afwijzen</button></div>
    </div>`);
  }));
  return { aantal: rijen.length, html: rijen.length ? `<div class="sec" style="margin-top:4px">${icI(IC.hourglass)} Voorstellen (${rijen.length})</div>${rijen.join('')}` : '' };
}
// De echte koppeling leggen: dezelfde drie schrijfbeurten als op het koppelscherm (skKoppel). Enkel voor een clubbeheerder
// of de eigenaar (de regels laten niemand anders toe). Geeft false terug als de eerste, doorslaggevende schrijfbeurt mislukt.
async function koppelSpelerAanAccount(clubId, tid, uid, gid, naam, accNaam, rid) {
  try { await fbdb.ref('playerLinks/' + uid + '/' + gid).set({ t: tid, n: naam || '' }); }
  catch (e) { showToast('Koppelen lukt nog niet. Waarschijnlijk staan de nieuwe regels nog niet live.', 'err'); return false; }
  try { const rec = { p: naam || '', t: tid }; if (accNaam) rec.a = accNaam; await fbdb.ref('clubs/' + clubId + '/spelerKoppelingen/' + gid + '/' + uid).set(rec); }
  catch (e) { showToast('De koppeling is gelegd, maar staat nog niet in het overzicht. Staan de nieuwe regels live?', 'err'); }
  // Normaal is dit account al lid; ging het intussen weg of is het geblokkeerd, dan blijft dat zo.
  await volgPloegVanKind(tid, uid, { naam: accNaam || '' });
  // Binnen de ploeg zelf ook koppelen, zodat de tegel en de spelerspagina daar meteen werken (best effort, zoals skKoppel).
  try {
    let id = rid;
    if (!id) {
      const rv = (await fbOnce(fbdb.ref('teams/' + tid + '/roster'))).val();
      const kern = (Array.isArray(rv) ? rv : Object.values(rv || {}))[0] || {};
      const sp = (kern.players || []).find(x => x && x.globalId === gid);
      id = sp && sp.id;
    }
    if (id) await fbdb.ref('teams/' + tid + '/memberPlayers/' + uid + '/' + id).set(true);
  } catch (e) {}
  return true;
}
async function verzoekGoedkeuren(clubId, tid, uid) {
  const r = _clubVerzoeken[tid + '/' + uid]; if (!r || !fbdb) return;
  if (!(await koppelSpelerAanAccount(clubId, tid, uid, r.g, r.p, r.a, null))) return;
  try { await fbdb.ref('clubs/' + clubId + '/spelerVerzoeken/' + tid + '/' + uid).remove(); } catch (e) {}
  showToast(`${r.a || 'Account'} is gekoppeld aan ${r.p}.`, 'ok');
  render();
}
// SNELKOPPELING VOOR EEN CLUBBEHEERDER OF DE EIGENAAR (Tim, 29-11-2026): op de ledenlijst staat bij hen "Kind koppelen",
// en dat koppelt METEEN, zonder voorstel en zonder goedkeuring: zij zijn zelf degene die goedkeurt.
async function modalKindKoppelen(uid) {
  if (!currentUser || !fbdb || !activeTeamId || !activeClubId || !magTrainersKoppelen()) return;
  const kern = (getTeamsV2()[0] || {}).players || [];
  const lijst = kern.filter(p => p && p.globalId).slice().sort(byLastNameNl);
  let naam = '';
  try { const mi = (await fbOnce(fbdb.ref('memberInfo/' + activeTeamId + '/' + uid))).val() || {}; naam = mi.name || mi.email || ''; } catch (e) {}
  openModal(`<h3>${icI(IC.shirt)} Kind koppelen</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">Welk kind van deze ploeg hoort bij <b>${esc(naam || 'dit account')}</b>? Het wordt <b>meteen</b> gekoppeld.</p>
    <div style="max-height:46vh;overflow-y:auto">${lijst.length ? lijst.map(p => `<div class="stat-row" style="cursor:pointer" onclick="kindKoppelen('${jsq(uid)}','${jsq(p.id)}')"><span style="flex:1">${esc(p.name || '')}</span><span style="color:var(--grn2);font-weight:700">+</span></div>`).join('') : '<p style="color:var(--txt2);font-size:13px">Geen spelers in de kern van deze ploeg.</p>'}</div>
    <button class="btn btn-gray" style="margin-top:12px" onclick="showMembersModal()">Annuleren</button>`);
}
async function kindKoppelen(uid, rid) {
  if (!magTrainersKoppelen() || !fbdb) return;
  const p = ((getTeamsV2()[0] || {}).players || []).find(x => x && x.id === rid);
  if (!p || !p.globalId) return;
  let a = '';
  try { const mi = (await fbOnce(fbdb.ref('memberInfo/' + activeTeamId + '/' + uid))).val() || {}; a = mi.name || mi.email || ''; } catch (e) {}
  if (!(await koppelSpelerAanAccount(activeClubId, activeTeamId, uid, p.globalId, p.name || '', a, p.id))) return;
  showToast(`${a || 'Account'} is gekoppeld aan ${p.name}.`, 'ok');
  showMembersModal();
}
async function verzoekAfwijzen(clubId, tid, uid) {
  if (!fbdb) return;
  try { await fbdb.ref('clubs/' + clubId + '/spelerVerzoeken/' + tid + '/' + uid).remove(); } catch (e) { showToast('Afwijzen mislukt, probeer opnieuw.', 'err'); return; }
  showToast('Voorstel afgewezen.', 'ok');
  render();
}
function clubSpelersBlokHtml(clubId, koppelingen, uitnodigingen, verzoeken) {
  const vz = clubVerzoekenHtml(clubId, verzoeken, koppelingen);
  const lopend = Object.values(uitnodigingen || {}).filter(r => r && (Date.now() - (r.at || 0)) <= INVITE_GELDIG_MS).length;
  const perSpeler = Object.values(koppelingen || {}).filter(o => o && typeof o === 'object');
  const spelers = perSpeler.filter(o => Object.keys(o).length).length;
  const koppelingenTotaal = perSpeler.reduce((n, o) => n + Object.keys(o).length, 0);
  const kopTekst = spelers
    ? `(${spelers} ${spelers === 1 ? 'speler' : 'spelers'} · ${koppelingenTotaal} ${koppelingenTotaal === 1 ? 'koppeling' : 'koppelingen'})`
    : '(nog geen)';
  // Wachten er voorstellen op een beslissing, dan staat dat in de kop, zodat je het ziet zonder te openen.
  const vzKop = vz.aantal ? ` <span style="font-weight:700;text-transform:none;color:var(--org2)">· ${vz.aantal} ${vz.aantal === 1 ? 'voorstel' : 'voorstellen'}</span>` : '';
  return `<details class="stat-acc" style="margin-top:12px"${_clubBeheerOpen.has('spelers') ? ' open' : ''} ontoggle="clubBeheerVouw('spelers', this.open)"><summary>Spelers <span style="font-weight:400;text-transform:none;color:var(--txt2)">${kopTekst}</span>${vzKop}</summary><div class="card" style="margin-top:8px">
    ${vz.html}
    <p style="color:var(--txt2);font-size:14px;margin:0 0 4px">${spelers
      ? `${spelers} ${spelers === 1 ? 'speler heeft' : 'spelers hebben'} een gekoppeld account (${koppelingenTotaal} ${koppelingenTotaal === 1 ? 'koppeling' : 'koppelingen'} in totaal). Een gekoppeld account ziet de carrière van zijn kind bij Mijn spelers.`
      : 'Nog geen enkele speler is aan een account gekoppeld.'}${lopend ? ` Er ${lopend === 1 ? 'loopt' : 'lopen'} <b>${lopend}</b> ${lopend === 1 ? 'uitnodigingslink' : 'uitnodigingslinks'} voor spelers; je ziet en trekt ze in bij de speler zelf.` : ''}</p>
    <button class="btn btn-pale" style="margin-top:10px" onclick="_clubBeheerId='${jsq(clubId)}';go('spelerkoppel')">${icI(IC.idCard)} Spelers koppelen</button>
    <button class="btn btn-pale" style="margin-top:8px" onclick="oudSpelersOpen('${jsq(clubId)}',null)">${icI(IC.history)} Oud-spelers</button>
    <p style="font-size:12px;color:var(--txt2);margin:8px 0 0">Kies een speler uit alle ploegen van de club en koppel er een of meer accounts aan, of maak een uitnodigingslink voor een ouder die nog geen account heeft. De koppeling hangt aan de speler en blijft kloppen als hij doorschuift.</p>
  </div></details>`;
}
// ===================== ZOEKEN NAAR EEN SPELER (v3.0.7) =====================
// Tim, 28-11-2026 (punt 13): vanaf het ploegkeuzescherm naar een speler zoeken, over ploegen heen.
// WIE HET KAN. De eigenaar en de clubbeheerders: alle spelers van hun club(s), want zij lezen de kern van elke ploeg.
// Een ploegbeheerder (trainer): de spelers van de ploegen die hij beheert, plus de zusterploegen van zijn club voor
// zover de regels hem die kern laten lezen (hetzelfde recht als bij een gastspeler bijzetten). Een ouder of kijker niet:
// die ziet enkel zijn eigen kinderen bij Mijn spelers, en heeft geen zoekveld nodig.
// WANNEER HET LAADT. Pas bij de eerste letters die je tikt, niet bij het openen van het scherm: bij een club met 26
// ploegen zijn dat 26 leesbeurten. Het resultaat blijft tien minuten in het geheugen (niet in de opslag: het gaat over
// kinderen) en gaat weg bij een andere gebruiker. Stil bij een geweigerde lezing: wat niet leesbaar is, ontbreekt.
let _szBron = null;      // { uid, at, spelers: [{ gid, naam, norm, ploegen: [{ tid, tnaam, rid, clubId }] }] }
let _szQuery = '', _szBezig = false, _szResultaat = [];
const SZ_GELDIG_MS = 10 * 60 * 1000;
function magSpelerZoeken() {
  if (!cloudReady || isGuest || !currentUser) return false;
  return isOwner || Object.keys(myClubs || {}).length > 0 || Object.values(userTeams || {}).some(r => r === 'admin');
}
async function laadSpelerZoekBron() {
  if (_szBron && _szBron.uid === (currentUser && currentUser.uid) && (Date.now() - _szBron.at) < SZ_GELDIG_MS) return _szBron;
  if (_szBezig) return null;
  _szBezig = true;
  try {
    const leesStil = async pad => { try { return (await fbOnce(fbdb.ref(pad))).val(); } catch (e) { return undefined; } };
    const teams = new Map();   // tid -> clubId (of '')
    let clubIds = Object.keys(myClubs || {});
    if (isOwner && !clubIds.length) clubIds = Object.keys((await leesStil('clubs')) || {});
    const lees = async c => { Object.keys((await leesStil('clubs/' + c + '/teams')) || {}).forEach(t => { if (!teams.has(t) || !teams.get(t)) teams.set(t, c); }); };
    for (const c of clubIds) await lees(c);
    // De eigen beheerde ploegen, en de zusterploegen via hun club (die lijst mag een ploegbeheerder lezen).
    const adminTids = Object.keys(userTeams || {}).filter(t => userTeams[t] === 'admin');
    adminTids.forEach(t => { if (!teams.has(t)) teams.set(t, (teamClubIds || {})[t] || ''); });
    for (const c of new Set(adminTids.map(t => (teamClubIds || {})[t]).filter(Boolean))) if (!clubIds.includes(c)) await lees(c);
    const perGid = new Map();
    await Promise.all([...teams.keys()].map(async tid => {
      if (await leesStil('teams/' + tid + '/info/archived')) return;   // een gearchiveerde ploeg telt niet mee
      const v = await leesStil('teams/' + tid + '/roster');
      const kern = (Array.isArray(v) ? v : Object.values(v || {}))[0];
      if (!kern) return;
      const tnaam = kern.name || tid;
      (kern.players || []).forEach(p => {
        if (!p || !(p.name || p.firstName)) return;
        const naam = (p.name || ((p.firstName || '') + ' ' + (p.lastName || '')).trim());
        const sleutel = p.globalId || ('id:' + tid + ':' + p.id);
        const s = perGid.get(sleutel) || { gid: p.globalId || null, naam, norm: naamNorm(naam), ploegen: [] };
        s.ploegen.push({ tid, tnaam, rid: p.id, clubId: teams.get(tid) || '' });
        perGid.set(sleutel, s);
      });
    }));
    _szBron = { uid: currentUser && currentUser.uid, at: Date.now(), spelers: [...perGid.values()] };
    return _szBron;
  } finally { _szBezig = false; }
}
function spelerZoekFilter(q) {
  if (!_szBron) return [];
  const delen = naamNorm(q).split(' ').filter(Boolean);
  if (!delen.length) return [];
  return _szBron.spelers
    .filter(s => delen.every(d => s.norm.includes(d) || s.ploegen.some(p => naamNorm(p.tnaam).includes(d))))
    .sort((a, b) => byLastNameNl({ name: a.naam }, { name: b.naam }));
}
function spelerZoekRijenHtml() {
  const q = (_szQuery || '').trim();
  if (q.length < 2) return '';
  if (!_szBron) return `<p style="font-size:13px;color:var(--txt2);margin:8px 2px">Spelers laden…</p>`;
  _szResultaat = spelerZoekFilter(q);
  if (!_szResultaat.length) return `<p style="font-size:13px;color:var(--txt2);margin:8px 2px">Geen speler gevonden voor “${esc(q)}”.</p>`;
  const toon = _szResultaat.slice(0, 30);
  return `<div class="card" style="padding:2px 14px;margin-top:8px">${toon.map((s, i) => `<div class="stat-row" style="cursor:pointer;padding:9px 0" data-link="1" onclick="spelerZoekOpen(${i})"><span style="flex:1;min-width:0">${esc(s.naam)}<small style="display:block;color:var(--txt2)">${esc(s.ploegen.map(p => p.tnaam).join(' · '))}</small></span></div>`).join('')}</div>
    <p style="font-size:12px;color:var(--txt2);margin:6px 2px 0">${_szResultaat.length > toon.length ? `De eerste ${toon.length} van ${_szResultaat.length} — tik meer letters.` : `${_szResultaat.length} ${_szResultaat.length === 1 ? 'speler' : 'spelers'}`}</p>`;
}
// Het ingangetje: enkel een klein, bleek vergrootglas onderaan het ploegkeuzescherm (Tim: "te opzichtig" was een
// zoekveld bovenaan). Het zoeken gebeurt in een venster; het veld en de uitslag worden apart bijgewerkt
// (spelerZoek), niet door het hele venster te hertekenen: dan verliest het veld zijn focus bij elke letter.
function spelerZoekKnopHtml() {
  if (!magSpelerZoeken()) return '';
  // VAST LINKSONDER (lay-outronde 29-11-2026): het knopje hing midden in de lege ruimte onder "Mijn spelers" en
  // schoof met de lijst mee. Nu staat het vast linksonder, naast de regel "MatchDelegate · App created by", met
  // een effen achtergrond en een lichte schaduw zodat het geen inhoud doorlaat als die eronder scrolt.
  return `<div style="position:fixed;left:16px;bottom:16px;z-index:20"><button type="button" onclick="spelerZoekVenster()" title="Zoek een speler" aria-label="Zoek een speler" style="width:42px;height:42px;border-radius:50%;border:1px solid var(--bdr);background:var(--card);box-shadow:0 2px 8px rgba(0,0,0,.25);color:var(--txt2);display:flex;align-items:center;justify-content:center;cursor:pointer">${icI(IC.search)}</button></div>`;
}
function spelerZoekVenster() {
  openModal(`<h3>${icI(IC.search)} Zoek een speler</h3>
    <div class="fg" style="margin:0 0 6px"><input id="sz-veld" type="search" inputmode="search" autocomplete="off" placeholder="Naam of ploeg…" value="${esc(_szQuery)}" oninput="spelerZoek(this.value)" aria-label="Zoek een speler"></div>
    <div id="sz-uitslag" style="max-height:52vh;overflow-y:auto">${spelerZoekRijenHtml()}</div>
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
  setTimeout(() => { const v = document.getElementById('sz-veld'); if (v) { v.focus(); } }, 50);
  if ((_szQuery || '').trim().length >= 2) spelerZoek(_szQuery);   // terug uit een speler: de uitslag staat er meteen weer
}
async function spelerZoek(waarde) {
  _szQuery = waarde || '';
  const vul = () => { const el = document.getElementById('sz-uitslag'); if (el) el.innerHTML = spelerZoekRijenHtml(); };
  vul();
  if ((_szQuery || '').trim().length < 2) return;
  if (!_szBron || (Date.now() - _szBron.at) >= SZ_GELDIG_MS || _szBron.uid !== (currentUser && currentUser.uid)) {
    try { await laadSpelerZoekBron(); } catch (e) { /* geen verbinding: dan blijft het bij "Spelers laden…" */ }
    vul();
  }
}
// Een speler uit de uitslag: wat kan je ermee? Elke actie staat er enkel als jij ze mag.
function spelerZoekOpen(i) {
  const s = _szResultaat[i]; if (!s) return;
  const knoppen = [];
  s.ploegen.forEach(p => {
    const kanOpenen = !!userTeams[p.tid] || isOwner || (p.clubId && myClubs && myClubs[p.clubId]);
    if (kanOpenen) knoppen.push(`<button class="btn btn-pale" style="margin-top:8px" onclick="closeModal();spelerZoekOpenPloeg('${jsq(p.tid)}','${jsq(p.clubId || '')}')">${icI(IC.players)} Open ${esc(p.tnaam)}</button>`);
  });
  if (s.gid && magCarriereVanElkeSpeler()) knoppen.push(`<button class="btn btn-pale" style="margin-top:8px" onclick="closeModal();openMijnSpeler('${jsq(s.gid)}','${jsq(s.naam)}')">${icI(IC.idCard)} Volledige carrière — alle ploegen</button>`);
  const clubId = (s.ploegen.find(p => p.clubId) || {}).clubId;
  if (s.gid && clubId && (isOwner || (myClubs && myClubs[clubId]))) knoppen.push(`<button class="btn btn-pale" style="margin-top:8px" onclick="closeModal();spelerZoekKoppelen('${jsq(clubId)}','${jsq(s.naam)}')">${icI(IC.link)} Koppelen aan een account</button>`);
  openModal(`<h3>${icI(IC.idCard)} ${esc(s.naam)}</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin:-6px 0 6px">${esc(s.ploegen.map(p => p.tnaam).join(' · '))}</p>
    ${knoppen.join('') || '<p style="text-align:center;color:var(--txt2);font-size:14px">Voor deze speler is hier niets te openen.</p>'}
    <button class="btn btn-gray" style="margin-top:12px" onclick="spelerZoekVenster()">Terug naar zoeken</button>`);
}
async function spelerZoekOpenPloeg(tid, clubId) {
  if (userTeams[tid]) { await selectTeam(tid); return; }
  // Een ploeg die je enkel via je clubrol beheert: dezelfde weg als "Openen" bij Clubbeheer.
  if (clubId) _clubBeheerId = clubId;
  await openTeamFromClub(tid);
}
function spelerZoekKoppelen(clubId, naam) { _clubBeheerId = clubId; _skStartZoek = naam; go('spelerkoppel'); }
// ===================== OUD-SPELERS (v3.0.54) =====================
// Tim, 30-11-2026: spelers die de club verlaten hebben moeten niet verloren gaan, en moeten herkend worden als ze
// terugkomen of opnieuw ingegeven worden. Het record staat in `oudSpelers` van hun laatste ploeg (zie core.js,
// oudSamenvoegen/oudSpelersVan), met id en globalId, dus wedstrijden, carrière en koppelingen blijven kloppen.
// APART SCHERM met zoekveld (Tim: "moet overzichtelijk blijven"): per club voor de eigenaar en clubbeheerders, per
// ploeg (enkel de eigen lijst) voor wie er niet bij kan. Het zoeken gebeurt op de lijst in het geheugen; enkel de
// lijst wordt hertekend, zodat het veld zijn focus houdt.
let _os = { clubId: null, tid: null, lijst: null, q: '', bezig: false };
let _osZicht = [];
function oudSpelersOpen(clubId, tid) {
  _os = { clubId: clubId || null, tid: tid || null, lijst: null, q: '', bezig: false };
  go('oudspelers');
}
function oudDatum(at) { return at ? new Date(at).toLocaleDateString('nl-BE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''; }
function renderOudSpelers() {
  const club = !!_os.clubId;
  const mag = club ? (isOwner || (myClubs && myClubs[_os.clubId])) : !!_os.tid;
  const kop = `<div class="hdr"><button class="back" onclick="terug('${club ? 'clubbeheer' : 'teamEdit'}')">‹</button><h1>${icI(IC.history)} Oud-spelers</h1></div>`;
  if (!mag) return `${kop}<div class="content"><p style="text-align:center;color:var(--txt2)">Geen toegang.</p></div>`;
  if (_os.lijst === null) setTimeout(oudSpelersLaad, 0);
  return `${kop}<div class="content">
    <p style="font-size:13px;color:var(--txt2);margin:0 0 12px">Spelers die de club verlaten hebben. Hun wedstrijden, statistieken en carrière blijven bewaard. Geef je dezelfde speler later opnieuw in, dan herkent de app hem hier.</p>
    <div class="fg" style="margin:0 0 8px"><input id="os-veld" type="search" inputmode="search" autocomplete="off" placeholder="Zoek op naam, ploeg of reden…" value="${esc(_os.q)}" oninput="oudSpelersZoek(this.value)" aria-label="Zoek een oud-speler"></div>
    <div id="os-lijst">${oudSpelersLijstHtml()}</div></div>`;
}
async function oudSpelersLaad() {
  if (_os.bezig || _os.lijst !== null) return;
  _os.bezig = true;
  try {
    let lijst = [];
    if (_os.tid) {
      const t = teamById(_os.tid);
      if (t) lijst = oudSpelersVan(t).map(e => Object.assign({}, e, { tid: t.id, tnaam: t.name || '', clubId: '' }));
    } else if (fbdb) {
      const leesStil = async pad => { try { return (await fbOnce(fbdb.ref(pad))).val(); } catch (e) { return undefined; } };
      const tids = Object.keys((await leesStil('clubs/' + _os.clubId + '/teams')) || {});
      await Promise.all(tids.map(async tid => {
        if (await leesStil('teams/' + tid + '/info/archived')) return;
        const v = await leesStil('teams/' + tid + '/roster');
        const arr = (Array.isArray(v) ? v : Object.values(v || {})).filter(Boolean);
        const kern = arr.find(x => (x.players || []).length || x.oudSpelers) || arr[0];
        if (!kern) return;
        const naamUitInfo = await leesStil('teams/' + tid + '/info/name');
        oudSpelersVan(kern).forEach(e => lijst.push(Object.assign({}, e, { tid, tnaam: naamUitInfo || kern.name || tid, clubId: _os.clubId })));
      }));
    }
    lijst.sort((a, b) => byLastNameNl({ name: a.p.name || '' }, { name: b.p.name || '' }));
    _os.lijst = lijst;
  } catch (e) { _os.lijst = []; }
  finally { _os.bezig = false; }
  const el = document.getElementById('os-lijst'); if (el) el.innerHTML = oudSpelersLijstHtml();
}
function oudSpelersZoek(v) {
  _os.q = v || '';
  const el = document.getElementById('os-lijst'); if (el) el.innerHTML = oudSpelersLijstHtml();
}
function oudSpelersLijstHtml() {
  if (_os.lijst === null) return `<p style="font-size:13px;color:var(--txt2);margin:8px 2px">Laden…</p>`;
  const delen = naamNorm(_os.q || '').split(' ').filter(Boolean);
  _osZicht = _os.lijst.filter(e => !delen.length || delen.every(d => naamNorm((e.p.name || '') + ' ' + (e.tnaam || '') + ' ' + (e.reden || '')).includes(d)));
  if (!_os.lijst.length) return `<div class="card" style="text-align:center;color:var(--txt2);font-size:14px">Nog geen oud-spelers. Haal je op het ploegscherm een speler weg, dan kan je hem daar als <b>vertrokken uit de club</b> markeren.</div>`;
  if (!_osZicht.length) return `<p style="font-size:13px;color:var(--txt2);margin:8px 2px">Geen oud-speler gevonden voor “${esc(_os.q)}”.</p>`;
  const toon = _osZicht.slice(0, 40);
  return `<div class="card" style="padding:2px 14px">${toon.map((e, i) => `<div class="stat-row" style="cursor:pointer;padding:9px 0" data-link="1" onclick="oudSpelerOpen(${i})"><span style="flex:1;min-width:0">${esc(e.p.name || 'Speler')}<small style="display:block;color:var(--txt2)">Laatst bij ${esc(e.tnaam || '?')} · vertrokken ${esc(oudDatum(e.at))}${e.reden ? ' · ' + esc(e.reden) : ''}</small></span></div>`).join('')}</div>
    <p style="font-size:12px;color:var(--txt2);margin:6px 2px 0">${_osZicht.length > toon.length ? `De eerste ${toon.length} van ${_osZicht.length} — tik meer letters.` : `${_osZicht.length} ${_osZicht.length === 1 ? 'oud-speler' : 'oud-spelers'}${_osZicht.length < _os.lijst.length ? ' van ' + _os.lijst.length : ''}`}</p>`;
}
function oudSpelerOpen(i) {
  const e = _osZicht[i]; if (!e) return;
  const knoppen = [];
  if (!_os.tid && !userTeams[e.tid] && !isOwner && !(e.clubId && myClubs && myClubs[e.clubId])) { /* niets te doen */ }
  else if (canManage() || !cloudReady) knoppen.push(`<button class="btn btn-org" style="margin-top:8px" onclick="oudSpelerTerugzetten(${i})">${icI(IC.history)} Terugzetten in ${esc(e.tnaam || 'de ploeg')}</button>`);
  if (e.p.globalId && magCarriereVanElkeSpeler()) knoppen.push(`<button class="btn btn-pale" style="margin-top:8px" onclick="closeModal();openMijnSpeler('${jsq(e.p.globalId)}','${jsq(e.p.name || '')}')">${icI(IC.idCard)} Volledige carrière</button>`);
  openModal(`<h3>${icI(IC.idCard)} ${esc(e.p.name || 'Speler')}</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin:-6px 0 6px">Laatst bij ${esc(e.tnaam || '?')} · vertrokken ${esc(oudDatum(e.at))}${e.reden ? ' · ' + esc(e.reden) : ''}</p>
    ${knoppen.join('')}
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
}
async function oudSpelerTerugzetten(i) {
  const e = _osZicht[i]; if (!e) return;
  closeModal();
  // Enkel de ploeg waarin je nu werkt kan hier teruggeschreven worden: het rooster gaat naar de actieve ploeg. Op
  // het scherm van één ploeg is `tid` al het id van haar kern; bij de clublijst is het het cloud-id van de ploeg, en
  // zoeken we de kern in de lokale lijst op via de oud-speler zelf.
  const kern = _os.tid ? teamById(e.tid) : (e.tid === activeTeamId ? getTeamsV2().find(x => x.oudSpelers && x.oudSpelers[e.id]) : null);
  if (kern) {
    _os.lijst = (_os.lijst || []).filter(x => !(x.tid === e.tid && x.id === e.id));
    spelersTerugzetten(kern.id, [e.p]);
    return;
  }
  showToast(`Open eerst ${e.tnaam || 'die ploeg'}, en zet hem daar terug bij Oud-spelers.`, 'ok');
  await spelerZoekOpenPloeg(e.tid, e.clubId || _os.clubId || '');
}
