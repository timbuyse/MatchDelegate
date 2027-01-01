// ===================== APP-BEHEER (view) =====================
// Alles wat over de HELE app gaat: clubs en clubbeheerders, alle gebruikers, de prullenmand met
// verwijderde ploegen, en de onderhoudsmodus. Enkel voor de eigenaar.
//
// Tot v1.0.4 heette dit scherm "Beheer" en had het TWEE inhouden in één view: kwam je via het
// homescherm, dan beheerde je de actieve ploeg; kwam je via de ploegenlijst, dan zag je de
// eigenaarstools. Welke van de twee je kreeg hing af van een onzichtbare schakelaar
// (_beheerContext). Dat was de grootste bron van verwarring in de app: drie knoppen die "Beheer"
// of "Beheren" heetten en telkens iets anders deden. Het ploeggedeelte is verhuisd naar het
// ploegscherm (renderTeamOverview in teams-tournaments.js), waar het bij de spelers hoort.
function renderBeheer() {
  // Eigenaar: eenmalig claimen (enkel als nog niet ingesteld)
  const ownerBlock = !ownerUid
    ? `<div class="sec">Eigenaar</div><div class="card"><button class="btn btn-org" onclick="claimOwner()"><span class="ic-i" style="font-size:1.1em">${IC.crown}</span> Ik ben de maker (eigenaar instellen)</button></div>`
    : '';

  const toolsBlock = (isOwner && !viewerMode) ? `
    <div class="card">
      ${/* Heet sinds v1.82.0 gewoon "Clubs": het scherm is een lijst geworden, en wat je met één club
            doet — beheerders inbegrepen — staat op het clubscherm zelf. */''}
      <button class="btn btn-dark" onclick="go('clubsadmin')">${icI(IC.players)} Clubs</button>
      ${/* Eén ingang voor de drie gebruikersschermen; wisselen doe je met de tabbalk daarbinnen. */''}
      <button class="btn btn-dark" style="margin-top:8px" onclick="go('allusers')">${icI(IC.chart)} Gebruikers &amp; gebruik</button>
      <button class="btn btn-dark" style="margin-top:8px" onclick="go('feedbackbeheer')">${icI(IC.medal)} Feedback</button>
      ${cloudReady ? `<button class="btn btn-dark" style="margin-top:8px" onclick="_tgvFrom='beheer';go('teruggevonden')">${icI(IC.history)} Prullenmand</button>` : ''}
    </div>
    <div class="sec">${icI(IC.wrench)} Onderhoud</div>
    <div class="card">
      <p style="font-size:13px;color:var(--txt2);margin:0 0 10px">Staat dit aan, dan ziet iedereen een melding en kan er niets gewijzigd worden.</p>
      <button class="btn" style="background:${maintenanceActive?'#b91c1c':'#1e3a2f'};color:${maintenanceActive?'#fef2f2':'#86efac'};border:1.5px solid ${maintenanceActive?'#ef4444':'#2f9e57'}" onclick="toggleMaintenance()">${maintenanceActive?`${icI(IC.wrench)} Onderhoud UIT-zetten`:`${icI(IC.wrench)} Onderhoud AAN-zetten`}</button>
    </div>
    ${/* SPELERCARRIÈRES BIJWERKEN (v3.0.4; heette "Speler-object vullen"). Een zeldzame onderhoudstaak, dus niet
          tussen de dagelijkse knoppen bovenaan maar onderaan, naast het onderhoud. Zie spelerRijenBijvullen. */ ''}
    ${cloudReady ? `<div class="sec">${icI(IC.chart)} Gegevens</div>
    <div class="card">
      <p style="font-size:13px;color:var(--txt2);margin:0 0 10px">Zet de afgesloten wedstrijden en de koppelingen opnieuw door naar de carrière van elke speler. Nodig na het publiceren van nieuwe regels, of als ergens een overzicht onvolledig lijkt. Veilig om opnieuw te doen.</p>
      <button class="btn btn-pale" id="btn-speler-vullen" onclick="spelerRijenBijvullen()">${icI(IC.chart)} Spelercarrières bijwerken</button>
    </div>` : ''}` : (ownerUid ? `
    <div class="card"><p style="color:var(--txt2);font-size:14px;margin:0">Dit scherm is enkel voor de maker van de app.</p></div>` : '');

  return `<div class="hdr"><button class="back" onclick="terug(_beheerFrom||'teamselect')">‹</button><h1>${icI(IC.shield)} App-beheer</h1></div>
  <div class="content">
    ${ownerBlock}
    ${toolsBlock}
  </div>`;
}

// ===================== CLUBBEHEER (view) =====================
// Apart scherm voor de clubbeheerder: overzicht van de ploegen van zijn club, een ploeg
// aanmaken binnen de club, en per ploeg doorklikken naar het gewone ploegbeheer (waar de
// uitnodigingslink + ledenbeheer al zit). Werkt onder de huidige rules volledig voor de
// eigenaar; het niet-eigenaar clubbeheerder-pad vergt de fijnmazige rules van fase 2d.
let _clubBeheerId = null;
// De naam van een club die je beheert zonder er zelf een ploeg van te volgen. Die staat in geen
// enkele ploeg-info op dit toestel, dus ze wordt apart opgehaald (zie loadTeamSelect).
let clubNaamCache = {};
// En haar logo, langs dezelfde weg en om dezelfde reden. Een lege tekst betekent "opgehaald, de club
// heeft er geen"; `undefined` betekent "nog niet gevraagd" — zonder dat verschil zou de app het bij
// elke tekening opnieuw gaan halen, en een logo is een data-URI van tientallen KB.
let clubLogoCache = {};
// Waar je vandaan kwam, zodat de terugknop je terugbrengt in plaats van je altijd op Mijn ploegen te
// zetten (zelfde patroon als _settingsFrom en _tgvFrom — zie de projectnotities).
let _clubBeheerFrom = 'teamselect';
// ALLES STANDAARD DICHT (Tim, 21-11-2026: "die schermen met ploegen en trainers zijn lang, laat die standaard
// inklappen"; daarna mocht de ploegenlijst open staan, maar op 29-11-2026: "klap in het clubbeheerscherm alle
// zaken standaard in, dus ook de ploegenlijst"). Clubbeheerders, Ploegen, Trainers, Spelers en Extra staan
// dicht bij het openen van het scherm.
// Dezelfde uitklapopmaak als op de statistiekenpagina (.stat-acc). De set zegt wat OPEN staat en
// onthoudt je keuze zolang de app openstaat: na ontkoppelen of bewaren tekent het scherm opnieuw en
// moet een blok dan niet terugspringen naar zijn beginstand terwijl je ermee bezig bent. Klap je de
// ploegen dicht, dan blijven ze dicht.
const _clubBeheerOpen = new Set();
function clubBeheerVouw(sleutel, open) { if (open) _clubBeheerOpen.add(sleutel); else _clubBeheerOpen.delete(sleutel); }
function naarClubbeheer(cid, vanaf) { _clubBeheerId = cid || null; _clubBeheerFrom = vanaf || 'teamselect'; go('clubbeheer'); }
function renderClubBeheer() {
  setTimeout(loadClubBeheerView, 0);
  // Niet `terug` noemen: zo heet de functie van de terugpijl hieronder, en die willen we hier niet
  // overschaduwen.
  const terugDoel = (_clubBeheerFrom === 'clubsadmin' && isOwner) ? 'clubsadmin' : (_clubBeheerFrom || 'teamselect');
  return `<div class="hdr"><button class="back" onclick="terug('${terugDoel}')">‹</button><h1>${icI(IC.players)} Clubbeheer</h1></div>
  <div class="content" id="clubbeheer-content"><div class="empty"><div class="ei">${IC.timer}</div><p>Laden...</p></div></div>`;
}
// DE EIGENAAR ZIET ALLE CLUBS (v1.82.0). Tot hier werkte dit scherm uitsluitend op `myClubs`, de
// clubs waar je als beheerder op staat. Een verse club heeft nog geen enkele beheerder, dus die zat
// in niemands lijst — ook niet in die van de eigenaar — en zei hier "Je beheert momenteel geen club".
// Dat was de val van v1.41.0, die we toen met een tweede knop op een tweede scherm omzeilden. Nu is
// ze bij de bron weg: de eigenaar haalt de clublijst op, iedereen anders krijgt zijn eigen clubs.
async function clubBeheerIds() {
  const eigen = Object.keys(myClubs || {});
  if (!isOwner) return eigen;
  const alle = await fbSleutels('clubs');          // enkel namen, zonder de logo's mee te slepen
  if (!alle || !alle.length) return eigen;
  // De eigen clubs vooraan: dat zijn de clubs waar hij dagelijks in zit.
  return [...eigen, ...alle.filter(id => !eigen.includes(id))];
}
async function loadClubBeheerView() {
  const el = document.getElementById('clubbeheer-content');
  if (!el || !fbdb) return;
  const clubIds = await clubBeheerIds();
  if (!clubIds.length) { el.innerHTML = '<div class="card"><p style="color:var(--txt2);font-size:14px;margin:0">Je beheert momenteel geen club.</p></div>'; return; }
  const clubId = (_clubBeheerId && clubIds.includes(_clubBeheerId)) ? _clubBeheerId : clubIds[0];
  _clubBeheerId = clubId;
  try {
    // NIET OP HET CLUBLOGO WACHTEN (v1.22.x). `clubs/{id}` in één keer ophalen sleept het logo mee —
    // tientallen KB waar dit scherm alleen een miniatuur van toont, terwijl al de rest erop wacht.
    // Naam, beheerders en ploegenlijst apart; het logo schuift na de opbouw in zijn kaartje (zie
    // vulClubLogoKaart onderaan dit blok).
    const leesClub = async (pad, leeg) => {
      try { const v = (await fbOnce(fbdb.ref('clubs/' + clubId + '/' + pad))).val(); return (v === null || v === undefined) ? leeg : v; }
      catch (e) { return leeg; }
    };
    const [clubNaamRuw, clubAdmins, clubTeams, clubTrainers, clubSpelerKoppelingen, clubSpelerUitnodigingen, clubSpelerVerzoeken] = await Promise.all([
      leesClub('info/name', ''), leesClub('admins', {}), leesClub('teams', {}), leesClub('trainers', {}),
      leesClub('spelerKoppelingen', {}), leesClub('spelerUitnodigingen', {}), leesClub('spelerVerzoeken', {}),
    ]);
    const clubName = clubNaamRuw || 'Mijn club';
    const teamIds = Object.keys(clubTeams);
    // Altijd vers de naam ophalen (niet op de cache vertrouwen): zo weten we of de ploeg nog
    // bestaat. Een ploeg die verwijderd is laat anders een wees-indexregel achter (info bestaat
    // niet meer) — die tonen we niet én kuisen we meteen op uit clubs/{id}/teams.
    //
    // NIET DE HELE INFO-NODE (v1.22.x). Daar zit ook `clubLogo` in, en dat is een afbeelding van
    // tientallen KB die bij élke ploeg apart bewaard zit. Twaalf ploegen betekende dus twaalf keer
    // hetzelfde logo binnenhalen voor twee veldjes. Nu enkel de naam en het archiefvinkje.
    const fetched = await Promise.all(teamIds.map(async tid => {
      try {
        const [nameSnap, archSnap] = await Promise.all([
          fbOnce(fbdb.ref('teams/' + tid + '/info/name')),
          fbOnce(fbdb.ref('teams/' + tid + '/info/archived')),
        ]);
        if (nameSnap.exists()) return { id: tid, name: nameSnap.val() || '', archived: !!archSnap.val(), exists: true };
        // "Bestaat niet meer" hing vroeger aan de info-node; nu aan de naam. Voor het tonen maakt dat
        // niets uit, maar het opkuisen hieronder VERWIJDERT een indexregel — daarom kijkt een ploeg
        // zonder naam nog één keer de info-node zelf na vóór we die conclusie trekken. Dat gebeurt
        // bijna nooit, dus het kost in de praktijk geen extra ophaalbeurt.
        const bestaat = (await fbOnce(fbdb.ref('teams/' + tid + '/info'))).exists();
        return { id: tid, name: bestaat ? '' : null, archived: !!archSnap.val(), exists: bestaat };
      }
      catch (e) { return { id: tid, name: teamNames[tid] || '', archived: !!archivedTeams[tid], exists: true }; } // bij een fout (bv. offline) niet opkuisen
    }));
    const dead = fetched.filter(r => !r.exists);
    for (const r of dead) { try { await fbdb.ref('clubs/' + clubId + '/teams/' + r.id).remove(); } catch (e) {} }
    // Cache bijwerken zodat teamselect meteen klopt.
    fetched.filter(r => r.exists).forEach(r => { if (r.archived) archivedTeams[r.id] = true; else delete archivedTeams[r.id]; });
    const live = fetched.filter(r => r.exists).map(r => ({ id: r.id, name: r.name || '(naamloze ploeg)', archived: r.archived }));
    live.sort((a, b) => ploegNaamVgl(a.name, b.name));
    const rows = live.filter(r => !r.archived);
    const archivedRows = live.filter(r => r.archived);
    // Namen van álle beheerde clubs ophalen zodat de keuzelijst niet terugvalt op de clubId (code)
    // voor de niet-actieve clubs (de actieve naam kennen we al via clubName). Enkel bij >1 club.
    const clubNamesById = { [clubId]: clubName };
    if (clubIds.length > 1) {
      await Promise.all(clubIds.filter(id => id !== clubId).map(async id => {
        try { const s = await fbOnce(fbdb.ref('clubs/' + id + '/info/name')); clubNamesById[id] = s.val() || id; }
        catch (e) { clubNamesById[id] = id; }
      }));
    }
    // Wie beheert deze club? Namen zijn "best effort": usersByEmail is owner-only, dus een
    // clubbeheerder valt terug op de ledeninformatie van zijn eigen clubploegen en anders op de
    // ruwe id. Een naam die ontbreekt mag dit scherm niet doen falen.
    const clubAdminUids = Object.keys(clubAdmins || {});
    const clubAdminNamen = {};
    if (clubAdminUids.length) {
      let ube = {};
      try { ube = (await fbOnce(fbdb.ref('usersByEmail'))).val() || {}; } catch (e) {}
      clubAdminUids.forEach(u => { const i = ube[u]; if (i && (i.name || i.email)) clubAdminNamen[u] = i.name || i.email; });
      const ontbreekt = clubAdminUids.filter(u => !clubAdminNamen[u]);
      if (ontbreekt.length) {
        await Promise.all(teamIds.map(async tid => {
          try {
            const mi = (await fbOnce(fbdb.ref('memberInfo/' + tid))).val() || {};
            ontbreekt.forEach(u => { const i = mi[u]; if (i && (i.name || i.email) && !clubAdminNamen[u]) clubAdminNamen[u] = i.name || i.email; });
          } catch (e) {}
        }));
      }
    }
    const clubSelector = clubIds.length > 1
      ? `<div class="fg"><label>Club</label><select onchange="_clubBeheerId=this.value;loadClubBeheerView()">${clubIds.map(id => `<option value="${esc(id)}" ${id === clubId ? 'selected' : ''}>${esc(clubNamesById[id] || id)}</option>`).join('')}</select></div>`
      : '';
    // TRAINERS PER PLOEG (21-11-2026). De trainerslijst van een ploeg staat in haar kern
    // (`roster[0].trainers`), en een clubbeheerder leest die al (teams/$teamId in de regels). Een
    // ploeg die niet te lezen valt, laat enkel háár regel weg: het blok blijft staan voor de rest.
    const trainersPerPloeg = await Promise.all(rows.map(async r => {
      try {
        const kern = normalizeRosterArray((await fbOnce(fbdb.ref('teams/' + r.id + '/roster'))).val())[0] || null;
        return { id: r.id, naam: r.name, trainers: teamTrainerNames(kern) };
      } catch (e) { return { id: r.id, naam: r.name, trainers: [], fout: true }; }
    }));
    el.innerHTML = `
      ${clubSelector}
      ${clubLogoCardHtml(clubId, '', 'loadClubBeheerView()', false)}
      ${/* DE TWEE HANDELINGEN BOVEN DE LIJST (Tim, 31-08-2026). Ze stonden eronder, en met dertien
            ploegen betekende dat scrollen langs de hele lijst om een ploeg toe te voegen of de
            bondskoppeling te openen. Het zijn juist de dingen die je bij de OPSTART van een club het
            eerst nodig hebt, en daarna nog maar zelden — dus ze horen bovenaan, waar je ze ziet
            zonder te zoeken. De lijst eronder is om te lezen en per ploeg iets te doen.
            "Ploegen van de voetbalbond" staat in import-cal.js; dit bestand laadt vóór dat bestand,
            maar de aanroep gebeurt pas bij het aantikken, dus dat mag (zie CLAUDE.md). */ ''}
      <div style="display:grid;gap:8px;margin-bottom:16px">
        <button class="btn btn-green" style="margin:0" onclick="showCreateTeamModal('${clubId}')">${icI(IC.plus)} Nieuwe ploeg in deze club</button>
        <button class="btn btn-pale" style="margin:0" onclick="rbfaClubKoppelOpen('${clubId}')">${icI(IC.link)} Ploegen van de voetbalbond</button>
        ${/* De clubronde: werken over alle ploegen heen in plaats van ploeg per ploeg (v1.84.0).
              Staat in import-cal.js, dat ná dit bestand laadt — de aanroep gebeurt pas bij het
              aantikken, dus dat mag (zie CLAUDE.md). */''}
        <button class="btn btn-pale" style="margin:0" onclick="clubRondeOpen('${clubId}')">${icI(IC.clipboard)} Clubronde — wat staat er open</button>
      </div>
      ${/* CLUBBEHEERDERS, BOVENAAN EN INGEKLAPT (Tim, 21-11-2026). Het is de kortste lijst en de
            context bij de rest — wie beheert deze club — dus ze staat boven de ploegen, en dicht zoals
            de ploegen en de trainers. AANSTELLEN GEBEURT HIER (v1.82.0): tot dan stond er een knop die
            je naar een ánder scherm stuurde om daar dezelfde club nog eens op te zoeken. Voor een
            clubbeheerder blijft het een leeslijst: wie de club beheert, bepaalt de maker van de app. */ ''}
      <details class="stat-acc" style="margin-top:4px"${_clubBeheerOpen.has('beheerders') ? ' open' : ''} ontoggle="clubBeheerVouw('beheerders', this.open)"><summary>Clubbeheerders <span style="font-weight:400;text-transform:none;color:var(--txt2)">(${clubAdminUids.length})</span></summary>
      <div class="card" style="margin-top:8px">
        ${clubAdminUids.length
          ? clubAdminUids.map(u => `<div class="stat-row"><span style="flex:1">${esc(clubAdminNamen[u] || u)}</span>${(currentUser && u === currentUser.uid) ? '<span class="ts-role admin">jij</span>' : ''}${isOwner ? `<button class="btn btn-pale btn-sm" style="width:auto;margin:0;color:var(--rd)" onclick="removeClubAdmin('${clubId}','${u}')">Verwijderen</button>` : ''}</div>`).join('')
          : '<p style="color:var(--txt2);font-size:14px;margin:0">Nog geen clubbeheerder.</p>'}
        ${isOwner
          ? `<button class="btn btn-pale" style="margin-top:10px" onclick="showAppointClubAdmin('${clubId}')">${icI(IC.plus)} Clubbeheerder aanstellen</button>`
          : '<p style="font-size:12px;color:var(--txt2);margin-top:10px">Een clubbeheerder wordt aangesteld door de maker van de app.</p>'}
      </div>
      </details>
      <details class="stat-acc" style="margin-top:12px"${_clubBeheerOpen.has('ploegen') ? ' open' : ''} ontoggle="clubBeheerVouw('ploegen', this.open)"><summary>${esc(clubName)} <span style="font-weight:400;text-transform:none;color:var(--txt2)">(${rows.length} ${rows.length === 1 ? 'ploeg' : 'ploegen'})</span></summary>
      <div class="card" style="margin-top:8px">
        ${/* COMPACTE RIJEN (v3.0.9, Tim: "doe eerst 1"). Elke ploeg had vijf knoppen onder haar naam: bij 26 ploegen
              was dit blok 3400 px hoog en stonden er 130 knoppen. Nu één regel per ploeg: de naam, "Openen" (wat je
              dagelijks doet) en een menu "⋯" met de zeldzame dingen — in of uit Mijn ploegen, archiveren, een
              ploegbeheerder aanstellen, verwijderen. Zie clubPloegMenu. */ ''}
        ${/* De HELE RIJ opent de ploeg (v3.0.9, Tim: "doe de rij zelf aantikbaar"); het ⋯-menu houdt zijn eigen tik
              (stopPropagation) en het pijltje zegt dat de rij aanklikbaar is — zie ook de ploegen op 'Mijn ploegen'. */ ''}
        ${rows.length ? rows.map(t =>`<div style="display:flex;align-items:center;gap:8px;padding:2px 0 2px 2px;border-bottom:1px solid var(--bdr);cursor:pointer;min-height:38px" onclick="openTeamFromClub('${t.id}')">
          <div style="flex:1;min-width:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.name)}${userTeams[t.id] ? ` <span title="Staat in Mijn ploegen" style="font-weight:400;color:var(--grn);font-size:12px">${icI(IC.check)}</span>` : ''}</div>
          <button class="btn btn-gray btn-sm" style="width:auto;margin:0;padding:3px 12px;min-height:0;line-height:1.2" onclick="event.stopPropagation();clubPloegMenu('${t.id}','${jsq(t.name)}')" title="Meer" aria-label="Meer voor ${esc(t.name)}">⋯</button><span aria-hidden="true" style="color:var(--txt2);font-size:18px;line-height:1;opacity:.55;margin-right:2px">›</span>
        </div>`).join('') : '<p style="color:var(--txt2);font-size:14px;margin:0">Nog geen ploegen in deze club.</p>'}
      </div>
      <p style="font-size:12px;color:var(--txt2);margin-top:10px">Tik een ploeg aan om er trainers of afgevaardigden bij te zetten. Dat doe je op het ploegscherm zelf, bij "Mensen met toegang".</p>
      </details>
      ${/* TRAINERS (21-11-2026). Wie als trainer aan een account gekoppeld is, met zijn cijfers één tik
            ver. De naam is de tekst van de koppeling zelf: een clubbeheerder mag de gebruikersnodes
            niet lezen, dus een naam bij het account opzoeken kan hier niet. Koppelen doe je bij een
            ploegbeheerder onder "Mensen met toegang". */ ''}
      ${clubTrainersBlokHtml(clubId, trainersPerPloeg, clubTrainers)}
      ${/* SPELERS (28-11-2026). Het zusterblok van Trainers: een account aan een speler hangen, op clubniveau en
            dus onafhankelijk van de ploeg waarin de speler staat. Een club heeft honderden spelers, dus geen lijst
            hier maar een samenvatting, en het koppelen zelf op een eigen scherm (renderSpelerKoppel). */ ''}
      ${clubSpelersBlokHtml(clubId, clubSpelerKoppelingen, clubSpelerUitnodigingen, clubSpelerVerzoeken)}
      <details class="stat-acc" style="margin-top:12px"${_clubBeheerOpen.has('extra') ? ' open' : ''} ontoggle="clubBeheerVouw('extra', this.open)"><summary>Extra</summary>
      <div style="margin-top:8px">
      ${isOwner ? `<button class="btn btn-pale" style="margin-bottom:8px" onclick="renameClub('${clubId}','${jsq(clubName)}')">${icI(IC.edit)} Club hernoemen</button>` : ''}
      ${rows.length >= 2 ? `<button class="btn btn-pale" onclick="go('playertransfer')">${icI(IC.swap)} Spelers doorschuiven (binnen club)</button>` : ''}
      <button class="btn btn-pale" style="margin-top:8px" onclick="showClubCijfers('${clubId}')">${icI(IC.chart)} Cijfers per ploeg</button>
      <button class="btn btn-pale" style="margin-top:8px" onclick="showClubExport('${clubId}')">${icI(IC.download)} Clubexport (Excel)</button>
      ${/* De back-up staat naast de Excel maar is iets anders: die eerste is om te LEZEN (een bestuur,
            een draaitabel), deze is om terug te ZETTEN. Vandaar het zinnetje eronder — zonder dat
            lijken het twee knoppen voor hetzelfde. */''}
      <button class="btn btn-pale" style="margin-top:8px" onclick="clubBackup('${clubId}')">${icI(IC.download)} Back-up van de hele club</button>
      <p style="font-size:12px;color:var(--txt2);margin-top:6px">De Excel is om te lezen; de back-up is om terug te zetten. Allebei halen ze <b>alle</b> ploegen van de club op, ook die niet bij "Mijn ploegen" staan.</p>
      </div></details>
      ${archivedRows.length ?`<div class="sec" style="margin-top:20px">Gearchiveerd (${archivedRows.length})</div>
      <div class="card">
        ${archivedRows.map(t => `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--bdr)">
          <span style="flex:1;font-size:14px;color:var(--txt2)">${esc(t.name)}</span>
          <button class="btn btn-pale btn-sm" style="width:auto;margin:0" onclick="unarchiveTeam('${t.id}')">Herstellen</button>
        </div>`).join('')}
        <p style="font-size:12px;color:var(--txt2);margin-top:8px">Gearchiveerde ploegen zijn verborgen uit de actieve lijsten maar behouden al hun gegevens.</p>
      </div>` : ''}
      ${/* Een club wissen staat onderaan en enkel voor de eigenaar, met dezelfde voorwaarde als op het
            oude scherm: er mag geen ploeg meer in zitten, ook geen gearchiveerde. */''}
      ${isOwner ? ((rows.length + archivedRows.length) === 0
        ? `<button style="margin-top:22px;background:none;border:none;color:var(--rd);font-size:13px;font-weight:700;cursor:pointer;padding:0;display:flex;align-items:center;gap:6px" onclick="deleteClub('${clubId}','${jsq(clubName)}')">${icI(IC.trash)} Club verwijderen</button>`
        : `<p style="font-size:12px;color:var(--txt2);margin-top:22px">Een club kan enkel verwijderd worden als er geen ploegen meer in zitten, ook geen gearchiveerde.</p>`) : ''}`;
    vulClubLogoKaart(clubId, 'loadClubBeheerView()');   // komt na, zie daar
  } catch (e) {
    el.innerHTML = '<div class="card"><p style="color:var(--org2);font-size:14px;margin:0">Kon de club niet laden. Probeer opnieuw.</p></div>';
  }
}
// HET MENU "⋯" BIJ EEN PLOEG IN CLUBBEHEER (v3.0.9). Alles wat je met een ploeg doet buiten haar openen. Dezelfde
// handelingen als vroeger de losse knoppen, met dezelfde voorwaarden:
//   · in of uit Mijn ploegen (jezelf als beheerder bij die ploeg zetten of weghalen);
//   · archiveren (de ploeg verdwijnt uit de lijsten, alles blijft bewaard);
//   · een kijker of ploegbeheerder aanstellen — enkel de eigenaar: dat kiest uit de accountlijst en die leest de gebruikersindex,
//     die enkel hij mag lezen;
//   · verwijderen — enkel de eigenaar. Voor een clubbeheerder staat de knop er grijs, mét uitleg bij het aantikken,
//     want de databankregels laten enkel de maker van de app een ploeg hard verwijderen. Een dode knop zonder
//     uitleg laat je zoeken waarom er niets gebeurt.
function clubPloegMenu(tid, naam) {
  const inMijn = !!userTeams[tid];
  openModal(`<h3>${icI(IC.players)} ${esc(naam)}</h3>
    <button class="btn btn-pale" style="margin-top:8px" onclick="closeModal();toggleClubTeamMembership('${tid}')">${inMijn ? 'Uit mijn ploegen halen' : 'Bij mijn ploegen zetten'}</button>
    <button class="btn btn-pale" style="margin-top:8px" onclick="closeModal();archiveTeam('${tid}','${jsq(naam)}')">${icI(IC.archive)} Archiveren</button>
    ${isOwner ? `<button class="btn btn-pale" style="margin-top:8px" onclick="closeModal();showAppointTeamAdmin('${tid}','${jsq(naam)}')">${icI(IC.shield)} Iemand aanstellen</button>` : ''}
    ${isOwner
      ? `<button class="btn btn-red" style="margin-top:8px" onclick="closeModal();ownerDeleteTeam('${tid}','${jsq(naam)}')">${icI(IC.trash)} Verwijderen</button>`
      : `<button class="btn" style="margin-top:8px;background:#f1f1f1;color:var(--txt2);opacity:.7;cursor:not-allowed" onclick="showToast('Definitief verwijderen kan enkel de maker van de app. Gebruik Archiveren: de ploeg verdwijnt uit de lijsten en alle gegevens blijven bewaard.','err')">${icI(IC.trash)} Verwijderen</button>`}
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
}
async function openTeamFromClub(tid) {
  // Clubbeheerder klikt een clubploeg open. Sinds v1.1.0 landt hij op het ploegscherm zelf (met de
  // wedstrijden, de tegels en de volgende match) in plaats van meteen in een beheerscherm — de
  // knop heet daarom "Openen" en niet meer "Beheren". Alles over die ploeg staat één tik verder,
  // achter de tegel Ploeg.
  await selectTeam(tid);
  // Optimistisch: we komen uit het clubbeheer van deze club, dus toon meteen de beheercontroles
  // (selectTeam bevestigt dit ook async via isClubAdmin → isAdmin).
  if (_clubBeheerId && myClubs && myClubs[_clubBeheerId] && !isAdmin) {
    isAdmin = true;
    // De initiële cloudListen() in selectTeam draaide nog zonder beheerder-rechten (geen
    // teamNotes-listener, geen aanvraag-badge). Herstart de listeners hier meteen — de async
    // elevatie in selectTeam slaat dat pad anders over, omdat isAdmin door deze optimistische
    // set al true is tegen de tijd dat de info-fetch resolvet (wasAdmin-check).
    stopTeamListeners(); cloudListen(); listenCoAdminRequests();
    // ENKEL HERTEKENEN, NIET OPNIEUW NAVIGEREN. `selectTeam` hierboven eindigt zelf met go('home');
    // hier stond nóg een go('home') om na de elevatie mét de beheercontroles te tekenen. Dat waren
    // twee stappen in de geschiedenis, en dus twee keer terugvegen om uit een clubploeg te raken
    // (Tim, 04-10-2026). Deze ene opruiming staat los van de wachter die teruggedraaid is: er wordt
    // niets anders genavigeerd, alleen een overbodige stap minder gezet.
    render();
  }
}
// Hybride (fase 2d): de clubbeheerder voegt zichzelf toe aan / haalt zichzelf weg uit een clubploeg
// als ploegbeheerder (lid). Zo verschijnt de ploeg wel/niet in zijn eigen "Mijn ploegen"; zijn
// rolgebaseerde clubtoegang blijft hoe dan ook bestaan. Enkel zijn eigen lidmaatschap (self-write).
async function toggleClubTeamMembership(tid) {
  if (!fbdb || !currentUser) return;
  const uid = currentUser.uid;
  try {
    if (userTeams[tid]) {
      await fbdb.ref('teams/' + tid + '/members/' + uid).remove();
      await fbdb.ref('users/' + uid + '/teams/' + tid).remove();
      try { await fbdb.ref('memberInfo/' + tid + '/' + uid).remove(); } catch (e) {}
      delete userTeams[tid];
      showToast('Uit mijn ploegen gehaald.', 'ok');
    } else {
      await fbdb.ref('teams/' + tid + '/members/' + uid).set('admin');
      await fbdb.ref('users/' + uid + '/teams/' + tid).set('admin');
      writeMemberInfo(tid, 'admin');
      userTeams[tid] = 'admin';
      showToast('Toegevoegd aan mijn ploegen.', 'ok');
    }
    // Offline-cache bijwerken, anders toont een offline-herstart een net verwijderd/toegevoegd
    // lidmaatschap verkeerd tot de volgende online load.
    if (currentUser) cacheUserTeams(currentUser.uid, userTeams);
    loadClubBeheerView();
  } catch (e) { showToast('Wijzigen mislukt, probeer opnieuw.', 'err'); }
}
// Archiveren (fase 2d schijf 3): een ploeg "wegzetten" zonder ze te verwijderen — ze verdwijnt uit
// de actieve lijsten maar behoudt alle gegevens. Dit is een gewone ploeg-aanpassing (info/archived),
// dus de clubbeheerder mag het (i.t.t. hard verwijderen, dat bij de eigenaar/maker blijft).
function archiveTeam(tid, naam) {
  if (!fbdb) return;
  showConfirm('Ploeg "' + esc(naam) + '" archiveren? Ze verdwijnt uit de actieve lijsten maar alle gegevens blijven bewaard. Je kan ze later herstellen.', async () => {
    try {
      await fbdb.ref('teams/' + tid + '/info/archived').set(true);
      archivedTeams[tid] = true;
      showToast('Ploeg gearchiveerd.', 'ok');
      loadClubBeheerView();
    } catch (e) { showToast('Archiveren mislukt, probeer opnieuw.', 'err'); }
  }, 'Archiveren', 'btn-org');
}
async function unarchiveTeam(tid) {
  if (!fbdb) return;
  try {
    await fbdb.ref('teams/' + tid + '/info/archived').remove();
    delete archivedTeams[tid];
    showToast('Ploeg hersteld.', 'ok');
    loadClubBeheerView();
  } catch (e) { showToast('Herstellen mislukt, probeer opnieuw.', 'err'); }
}

// ===================== CLUBS BEHEREN (eigenaar, fase 3) =====================
// Owner-scherm: clubs aanmaken, hernoemen en een clubbeheerder aanstellen. Vervangt het
// migratiescript-trucje. Aanstellen zet clubs/{id}/admins/{uid}=true én de omgekeerde index
// users/{uid}/clubs/{id}='admin' (die de app in loadOwnerStatus als myClubs leest).
function renderClubsAdmin() {
  if (!isOwner) return `<div class="hdr"><button class="back" onclick="terug('beheer')">‹</button><h1>Clubs beheren</h1></div><div class="content"><p style="text-align:center;color:var(--txt2)">Geen toegang.</p></div>`;
  setTimeout(loadClubsAdminView, 0);
  return `<div class="hdr"><button class="back" onclick="terug('beheer')">‹</button><h1>${icI(IC.players)} Clubs beheren</h1></div>
  <div class="content" id="clubsadmin-content"><div class="empty"><div class="ei">${IC.timer}</div><p>Laden...</p></div></div>`;
}
async function loadClubsAdminView() {
  const el = document.getElementById('clubsadmin-content');
  if (!el || !isOwner || !fbdb) return;
  try {
    // NIET OP DE LOGO'S WACHTEN (v1.22.x). `clubs` in één keer ophalen betekent ook élk clublogo
    // meenemen — tientallen KB per club voor een miniatuur van 44 pixels. Al de rest van dit scherm
    // stond daarop te wachten, en op een zwakke verbinding bleef het daardoor op "Laden..." staan.
    // Nu komt eerst alles wat tekst is (naam, beheerders, ploegen) en schuiven de logo's er na de
    // opbouw in, elk apart. Lukt de sleutellijst niet, dan valt het terug op de oude weg.
    let clubsVal = null;
    let clubIds = await fbSleutels('clubs');
    if (!clubIds) { clubsVal = (await fbOnce(fbdb.ref('clubs'))).val() || {}; clubIds = Object.keys(clubsVal); }
    const clubData = {};
    await Promise.all(clubIds.map(async cid => {
      if (clubsVal) {
        const c = clubsVal[cid] || {};
        clubData[cid] = { naam: (c.info && c.info.name) || '', admins: c.admins || {}, teams: c.teams || {}, logo: (c.info && c.info.logo) || '', logoGekend: true };
        return;
      }
      const lees = async (pad, leeg) => { try { const v = (await fbOnce(fbdb.ref(pad))).val(); return (v === null || v === undefined) ? leeg : v; } catch (e) { return leeg; } };
      const [naam, admins, teams] = await Promise.all([
        lees('clubs/' + cid + '/info/name', ''),
        lees('clubs/' + cid + '/admins', {}),
        lees('clubs/' + cid + '/teams', {}),
      ]);
      clubData[cid] = { naam: naam || '', admins, teams, logo: '', logoGekend: false };
    }));
    // Namen/e-mails van gebruikers samenstellen uit usersByEmail (elke ingelogde gebruiker) +
    // memberInfo (fallback voor wie enkel als ploeglid bekend is), zodat aangestelde clubbeheerders
    // met naam getoond worden i.p.v. een ruwe uid.
    // Beide bronnen apart en veerkrachtig ophalen: als usersByEmail nog niet leesbaar is (bv. rules
    // nog niet gepubliceerd) mag dat het scherm niet breken — dan valt userMap terug op memberInfo.
    const userMap = {};
    let miVal = {}, ubeVal = {};
    try { miVal = (await fbOnce(fbdb.ref('memberInfo'))).val() || {}; } catch (e) {}
    try { ubeVal = (await fbOnce(fbdb.ref('usersByEmail'))).val() || {}; } catch (e) {}
    Object.values(miVal).forEach(team => Object.entries(team || {}).forEach(([uid, info]) => { if (!userMap[uid]) userMap[uid] = { name: (info && info.name) || '', email: (info && info.email) || '' }; }));
    Object.entries(ubeVal).forEach(([uid, info]) => { userMap[uid] = { name: (info && info.name) || (userMap[uid] && userMap[uid].name) || '', email: (info && info.email) || (userMap[uid] && userMap[uid].email) || '' }; });
    // En bovenop dat alles: een naam die de eigenaar zelf rechtzette. Zelfde voorrang als bij Alle
    // gebruikers en Nu online — zie modalGebruikerNaam. Enkel de eigenaar mag deze tak lezen, dus bij
    // een weigering blijft het gewoon bij de naam uit de index.
    let unVal = {};
    try { unVal = (await fbOnce(fbdb.ref('userNames'))).val() || {}; } catch (e) {}
    Object.entries(unVal).forEach(([uid, n]) => { const s = (n || '').trim(); if (s) userMap[uid] = Object.assign({ email: '' }, userMap[uid], { name: s }); });
    const userName = uid => { const u = userMap[uid]; return u ? (u.name || u.email || uid) : uid; };
    // Ploegnamen van alle clubploegen ophalen (voor de per-ploeg aanstel-knoppen). Verwijderde
    // ploegen (naam niet gevonden) laten we weg — die tellen ook niet mee voor "leeg" bij verwijderen.
    const allTeamIds = [];
    clubIds.forEach(cid => Object.keys(clubData[cid].teams || {}).forEach(t => allTeamIds.push(t)));
    const teamNameMap = {};
    await Promise.all([...new Set(allTeamIds)].map(async t => {
      try { const s = await fbOnce(fbdb.ref('teams/' + t + '/info/name')); teamNameMap[t] = s.exists() ? (s.val() || t) : null; }
      catch (e) { teamNameMap[t] = t; }
    }));
    // DIT SCHERM IS EEN LIJST GEWORDEN (v1.82.0, Tim: "je gaat er naartoe via de clubnaam boven mijn
    // ploegen en via de blauwe knop, maar je komt elders terecht — dat moet geïntegreerd worden").
    // Er waren twee schermen die allebei over een club gingen: dit, en Clubbeheer. Ze overlapten in
    // het logo, de ploegenlijst en "nieuwe ploeg", maar elk kon ook iets wat de andere niet kon — dus
    // geen van beide was de grote broer. Nu is dit de LIJST (welke clubs bestaan er) en is Clubbeheer
    // HET clubscherm (wat doe ik met deze club). Alles wat over één club gaat, staat daar.
    const clubsHtml = clubIds.length ? clubIds.map(cid => {
      const c = clubData[cid];
      const nm = c.naam || '(naamloze club)';
      const teamIds = Object.keys(c.teams || {}).filter(t => teamNameMap[t] !== null);
      const nTeams = teamIds.length;
      const admins = Object.keys(c.admins || {});
      const namen = admins.map(uid => esc(userName(uid)));
      return `<div class="card" style="margin-bottom:12px;cursor:pointer" onclick="naarClubbeheer('${cid}','clubsadmin')">
        <div style="display:flex;align-items:center;gap:10px">
          <span id="ca-logo-${cid}" style="flex-shrink:0">${clubsAdminLogoCel(cid, c.logo, c.logoGekend)}</span>
          <span style="flex:1;min-width:0">
            <span style="display:block;font-weight:800;font-size:16px">${esc(nm)}</span>
            <span style="display:block;font-size:13px;color:var(--txt2)">${nTeams} ${nTeams === 1 ? 'ploeg' : 'ploegen'} · ${namen.length ? namen.join(', ') : 'nog geen clubbeheerder'}</span>
          </span>
          <span style="color:var(--grn2);font-size:19px;font-weight:700;flex-shrink:0">›</span>
        </div>
      </div>`;
    }).join('') : '<p style="color:var(--txt2);font-size:14px">Nog geen clubs.</p>';
    el.innerHTML = `
      <button class="btn btn-green" onclick="showCreateClubModal()">${icI(IC.plus)} Nieuwe club aanmaken</button>
      <div class="sec" style="margin-top:16px">Clubs</div>
      ${clubsHtml}`;
    // De logo's komen na. Bewust NIET afgewacht: het scherm staat er al en is al bruikbaar. Is de
    // gebruiker intussen weg, dan bestaat het vakje niet meer en gebeurt er gewoon niets.
    // Een ruimere wachttijd dan de gewone vier seconden, want dit is het enige zware stuk.
    clubIds.filter(cid => !clubData[cid].logoGekend).forEach(async cid => {
      let logo = '';
      try { logo = (await fbOnce(fbdb.ref('clubs/' + cid + '/info/logo'), 20000)).val() || ''; } catch (e) { return; }
      const cel = document.getElementById('ca-logo-' + cid);
      if (cel) cel.innerHTML = clubsAdminLogoCel(cid, logo, true);
    });
  } catch (e) {
    el.innerHTML = '<div class="card"><p style="color:var(--org2);font-size:14px;margin:0">Kon de clubs niet laden. Probeer opnieuw.</p></div>';
  }
}
// Het logo-vakje van één club in "Clubs beheren". `gekend` is false zolang het logo nog onderweg is:
// dan staat er een leeg kadertje en nog geen knop, want of het "Toevoegen" of "Wijzigen" moet zeggen,
// weten we op dat moment nog niet.
// Enkel nog het beeldje: instellen doe je op het clubscherm zelf (v1.82.0), waar het al stond.
function clubsAdminLogoCel(cid, logo, gekend) {
  if (!gekend) return `<span style="display:inline-block;width:44px;height:44px;border-radius:8px;background:var(--bg2,#f3f4f6);border:1px solid var(--bdr)"></span>`;
  return logo
    ? `<img src="${logo}" alt="" style="width:44px;height:44px;object-fit:contain;border-radius:8px;background:#fff;border:1px solid var(--bdr);display:block">`
    : `<span style="display:flex;width:44px;height:44px;border-radius:8px;background:var(--bg2,#f3f4f6);border:1px dashed var(--bdr);align-items:center;justify-content:center;color:var(--txt2)">${IC.shield}</span>`;
}
// ÉÉN CLUBSCHERM, TWEE VENSTERS DIE ERNAAR KIJKEN (v1.82.0). De handelingen hieronder (hernoemen,
// een beheerder aanstellen, een club verwijderen) staan sinds deze versie op allebei de schermen:
// in de lijst van de eigenaar én op het clubscherm zelf. Ze mogen dus niet meer vast op één van de
// twee hertekenen — anders zie je je eigen wijziging niet gebeuren.
function clubSchermHertekenen() {
  if (view === 'clubbeheer') loadClubBeheerView();
  else if (view === 'clubsadmin') loadClubsAdminView();
}
function showCreateClubModal() {
  openModal(`<h3>${icI(IC.plus)} Nieuwe club</h3>
    <div class="fg"><label>Naam van de club</label><input id="new-club-name" type="text" placeholder="bv. KFC Voorbeeld" autofocus></div>
    <div class="auth-err" id="cc-err"></div>
    <button class="btn btn-green" id="cc-btn" onclick="doCreateClub()">Aanmaken</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function doCreateClub() {
  if (!isOwner || !fbdb || !currentUser) return;
  const name = ((document.getElementById('new-club-name') || {}).value || '').trim();
  const err = document.getElementById('cc-err');
  if (!name) { if (err) err.textContent = 'Geef een naam in.'; return; }
  if (err) err.textContent = 'Bezig...';
  const btn = document.getElementById('cc-btn'); if (btn) btn.disabled = true;
  try {
    const cid = fbdb.ref('clubs').push().key;
    await fbdb.ref('clubs/' + cid).set({ info: { name, logo: '', createdBy: currentUser.uid, createdAt: Date.now() }, admins: {}, teams: {} });
    closeModal(); clubSchermHertekenen();
  } catch (e) { if (err) err.textContent = 'Aanmaken mislukt. Probeer opnieuw.'; if (btn) btn.disabled = false; }
}
function renameClub(cid, current) {
  openModal(`<h3>${icI(IC.edit)} Club hernoemen</h3>
    <div class="fg"><label>Naam van de club</label><input id="rename-club-name" type="text" value="${esc(current)}" autofocus></div>
    <div class="auth-err" id="rc-err"></div>
    <button class="btn btn-green" onclick="doRenameClub('${cid}')">Opslaan</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function doRenameClub(cid) {
  if (!isOwner || !fbdb) return;
  const name = ((document.getElementById('rename-club-name') || {}).value || '').trim();
  const err = document.getElementById('rc-err');
  if (!name) { if (err) err.textContent = 'Geef een naam in.'; return; }
  if (err) err.textContent = 'Bezig...';
  try {
    await fbdb.ref('clubs/' + cid + '/info/name').set(name);
    // Gedenormaliseerde clubName op alle ploegen van de club bijwerken (fase 2f).
    const teamIds = Object.keys((await fbOnce(fbdb.ref('clubs/' + cid + '/teams'))).val() || {});
    for (const tid of teamIds) { try { await fbdb.ref('teams/' + tid + '/info/clubName').set(name); } catch (e) {} }
    closeModal(); clubSchermHertekenen();
  } catch (e) { if (err) err.textContent = 'Hernoemen mislukt. Probeer opnieuw.'; }
}
// ----- Clublogo (instelbaar door eigenaar én clubbeheerder) -----
// Mag de huidige gebruiker het logo van deze club wijzigen? Eigenaar overal, clubbeheerder
// enkel van zijn eigen club(s).
function canEditClubLogo(cid) { return !!(isOwner || (cid && myClubs[cid])); }
// Schrijf het logo naar clubs/{cid}/info/logo én denormaliseer het naar teams/{tid}/info/clubLogo
// van alle ploegen van de club (zodat kijkers het zien, net als clubName). Leeg = verwijderen.
async function writeClubLogo(cid, dataUri) {
  if (!cid || !fbdb) return;
  await fbdb.ref('clubs/' + cid + '/info/logo').set(dataUri || null);
  const teamIds = Object.keys((await fbOnce(fbdb.ref('clubs/' + cid + '/teams'))).val() || {});
  for (const tid of teamIds) { try { await fbdb.ref('teams/' + tid + '/info/clubLogo').set(dataUri || null); } catch (e) {} }
  // Actieve-ploeg-cache meteen bijwerken zodat lopende schermen kloppen.
  if (activeClubId === cid) activeClubLogo = dataUri || '';
  for (const tid of teamIds) rememberTeamClubLogo(tid, dataUri || '');
}
// Kies een afbeelding, verklein/comprimeer ze en bewaar ze als clublogo. onDone() na afloop.
function pickClubLogo(cid, onDone) {
  if (!canEditClubLogo(cid)) return;
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => {
    const file = inp.files && inp.files[0];
    if (!file) return;
    try {
      const uri = await fileToClubLogoDataUri(file);   // standaardmaat: zie CLUB_LOGO_MAX_PX
      await writeClubLogo(cid, uri);
      if (onDone) onDone();
    } catch (e) { alert('Kon het logo niet instellen: ' + (e.message || 'onbekende fout')); }
  };
  inp.click();
}
async function removeClubLogo(cid, onDone) {
  if (!canEditClubLogo(cid)) return;
  if (!confirm('Clublogo verwijderen?')) return;
  try { await writeClubLogo(cid, ''); if (onDone) onDone(); }
  catch (e) { alert('Kon het logo niet verwijderen.'); }
}
// Herbruikbaar logo-kaartje voor de beheerschermen. `reloadCall` is een JS-expressie (string)
// die het scherm herlaadt na een wijziging (bv. "loadClubBeheerView()").
// `gekend` is false zolang het logo nog onderweg is: dan staat er een leeg kadertje en nog geen knop,
// want of die "Toevoegen" of "Wijzigen" moet zeggen, weten we op dat moment nog niet. Zie
// vulClubLogoKaart hieronder — het scherm hoeft niet op die tientallen KB te wachten.
function clubLogoCardHtml(cid, logo, reloadCall, gekend) {
  const rc = (reloadCall || '').replace(/"/g, '&quot;');
  const wacht = (gekend === false);
  const preview = wacht
    ? `<div style="width:56px;height:56px;border-radius:8px;background:var(--bg2,#f3f4f6);border:1px solid var(--bdr)"></div>`
    : (logo
      ? `<img src="${logo}" alt="Clublogo" style="width:56px;height:56px;object-fit:contain;border-radius:8px;background:#fff;border:1px solid var(--bdr)">`
      : `<div style="width:56px;height:56px;border-radius:8px;background:var(--bg2,#f3f4f6);border:1px dashed var(--bdr);display:flex;align-items:center;justify-content:center;color:var(--txt2)">${IC.shield}</div>`);
  return `<div class="card" id="club-logo-kaart-${cid}" style="display:flex;align-items:center;gap:12px">
    ${preview}
    <div style="flex:1">
      <div style="font-weight:600;font-size:14px">Clublogo</div>
      <div style="font-size:12px;color:var(--txt2)">${wacht ? 'Laden...' : (logo ? 'Wordt getoond op de ploegpagina en in de PDF.' : 'Nog geen logo ingesteld.')}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px">
      ${wacht ? '' : `<button class="btn btn-pale btn-sm" style="width:auto;margin:0;white-space:nowrap" onclick="pickClubLogo('${cid}',()=>{${rc}})">${logo ? 'Wijzigen' : 'Toevoegen'}</button>
      ${logo ? `<button class="btn btn-pale btn-sm" style="width:auto;margin:0;white-space:nowrap" onclick="removeClubLogo('${cid}',()=>{${rc}})">Verwijderen</button>` : ''}`}
    </div>
  </div>`;
}
// Haalt het clublogo op en schuift het in de kaart die clubLogoCardHtml al neerzette. Bewust niet
// afgewacht door de oproeper: het scherm staat er al. Is de gebruiker intussen weg, dan bestaat de
// kaart niet meer en gebeurt er niets. Ruimere wachttijd dan de gewone vier seconden, want dit is
// het enige zware stuk van zo'n scherm.
async function vulClubLogoKaart(cid, reloadCall) {
  let logo = '';
  try { logo = (await fbOnce(fbdb.ref('clubs/' + cid + '/info/logo'), 20000)).val() || ''; } catch (e) { return; }
  const kaart = document.getElementById('club-logo-kaart-' + cid);
  if (!kaart) return;
  const vers = document.createElement('div');
  vers.innerHTML = clubLogoCardHtml(cid, logo, reloadCall, true);
  if (vers.firstElementChild) kaart.replaceWith(vers.firstElementChild);
}
// ---- Een account kiezen uit de lijst (Tim, 27-12-2026) ----
// Aanstellen vroeg een volledig e-mailadres, terwijl de eigenaar de accountlijst (`usersByEmail`) sowieso mag lezen en die ook
// al opgehaald werd om het adres op te zoeken. Nu kies je gewoon iemand uit die lijst. Enkel voor de eigenaar: de regels laten
// niemand anders die lijst lezen. Gedeeld door de ploeg- en de clubaanstelling.
let _kiesAcc = null;   // { lijst: [{uid, naam, email, bevestigd, rol}], idx, uid }
function accountKiezerHtml() {
  return `<div class="fg" id="acc-zoek-rij" style="margin-bottom:8px"><input id="acc-zoek" type="search" placeholder="Zoek op naam of e-mail..." autocomplete="off" autocapitalize="off" oninput="accountKiezerTeken()"></div>
    <div id="acc-lijst" style="margin-bottom:12px"><p style="text-align:center;color:var(--txt2);font-size:13px">Laden...</p></div>`;
}
// `rollen` = belofte met { uid: rol } van wie er al bij hoort, zodat dat in de lijst staat. Mislukt die, dan enkel zonder dat label.
async function accountKiezerLaad(rollen) {
  const mijn = _kiesAcc = { lijst: null, idx: {}, uid: null };
  try {
    const [idx, namen, al] = await Promise.all([
      fbOnce(fbdb.ref('usersByEmail')).then(x => x.val() || {}),
      fbOnce(fbdb.ref('userNames')).then(x => x.val() || {}).catch(() => ({})),
      Promise.resolve(rollen).then(x => x || {}).catch(() => ({})),
    ]);
    if (_kiesAcc !== mijn) return;   // intussen een ander venster geopend
    mijn.idx = idx;
    mijn.lijst = Object.keys(idx).filter(u => idx[u]).map(u => ({ uid: u, naam: String(namen[u] || idx[u].name || '').trim(), email: String(idx[u].email || ''),
      bevestigd: emailBevestigd(idx[u]), rol: al[u] || '' }))
      .sort((a, b) => (a.naam || a.email).localeCompare(b.naam || b.email, 'nl'));
  } catch (e) {
    const el = document.getElementById('acc-lijst');
    if (_kiesAcc === mijn && el) el.innerHTML = '<p style="text-align:center;color:var(--red);font-size:13px">De accounts konden niet geladen worden. Controleer je verbinding en open dit venster opnieuw.</p>';
    return;
  }
  accountKiezerTeken();
}
function accountKies(uid) {
  if (!_kiesAcc) return;
  _kiesAcc.uid = uid || null;
  ['ap-err', 'apt-err'].forEach(id => { const e = document.getElementById(id); if (e) e.textContent = ''; });
  accountKiezerTeken();
}
function accountKiezerTeken() {
  const el = document.getElementById('acc-lijst'), rij = document.getElementById('acc-zoek-rij');
  if (!el || !_kiesAcc || !_kiesAcc.lijst) return;
  const regel = a => `<span style="flex:1;min-width:0;text-align:left;overflow-wrap:anywhere"><b>${esc(a.naam || a.email || 'Zonder naam')}</b>${a.naam && a.email ? `<br><small style="color:var(--txt2)">${esc(a.email)}</small>` : ''}${a.bevestigd ? '' : '<br><small style="color:var(--org2)">e-mailadres niet bevestigd</small>'}</span>${a.rol ? `<small style="color:var(--txt2);white-space:nowrap">al ${esc(a.rol)}</small>` : ''}`;
  const stijl = 'display:flex;align-items:center;gap:8px;width:100%;padding:10px 12px;font-size:14px;color:var(--txt);';
  const gekozen = _kiesAcc.uid && _kiesAcc.lijst.find(a => a.uid === _kiesAcc.uid);
  if (rij) rij.style.display = gekozen ? 'none' : '';
  if (gekozen) {
    el.innerHTML = `<div style="${stijl}border:2px solid var(--grn);border-radius:10px;background:var(--card)">${regel(gekozen)}<button type="button" class="btn btn-gray btn-sm" style="width:auto;margin:0" onclick="accountKies('')">Wijzig</button></div>`;
    return;
  }
  const plat = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const woorden = plat((document.getElementById('acc-zoek') || {}).value || '').split(/\s+/).filter(Boolean);
  const hits = _kiesAcc.lijst.filter(a => { const h = plat(a.naam + ' ' + a.email); return woorden.every(w => h.includes(w)); });
  el.innerHTML = hits.length
    ? `<div style="max-height:38vh;overflow-y:auto;border:1px solid var(--bdr);border-radius:10px">${hits.map((a, i) => `<button type="button" style="${stijl}background:var(--card);border:0;${i ? 'border-top:1px solid var(--bdr);' : ''}cursor:pointer" onclick="accountKies('${jsq(a.uid)}')">${regel(a)}</button>`).join('')}</div>`
    : '<p style="text-align:center;color:var(--txt2);font-size:13px">Geen account gevonden. De persoon moet zich eerst één keer registreren.</p>';
}
function showAppointClubAdmin(cid) {
  openModal(`<h3>${icI(IC.shield)} Clubbeheerder aanstellen</h3>
    ${accountKiezerHtml()}
    <div class="auth-err" id="ap-err"></div>
    <button class="btn btn-green" onclick="doAppointClubAdmin('${cid}')">Aanstellen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
  accountKiezerLaad(fbOnce(fbdb.ref('clubs/' + cid + '/admins')).then(x => { const v = x.val() || {}, uit = {}; Object.keys(v).forEach(u => { uit[u] = 'clubbeheerder'; }); return uit; }));
}
// Een aanstelling op e-mailadres mag enkel naar iemand die dat adres bewezen heeft. Zonder deze
// controle kon iemand zich registreren met het adres van de TVJO en de aanstelling opvangen die
// voor de TVJO bedoeld was. De index wordt bij elke aanmelding herschreven, dus een oude entry
// zonder `verified`-veld hoort hier ook bij "nog niet bevestigd" — vandaar de tweede zin.
function emailBevestigd(entry) { return !!(entry && entry.verified); }
const NIET_BEVESTIGD_MSG = 'Dit e-mailadres is nog niet bevestigd. Vraag de persoon om de link in de '
  + 'bevestigingsmail aan te klikken en daarna de app opnieuw te openen. Staat die mail er niet meer, '
  + 'dan kan hij een nieuwe versturen via Instellingen → Account.';
// ---- EENMALIGE HERINNERING OP HET STARTSCHERM (Tim, 04-09-2026) ----
// Tim wou een niet-bevestigd adres opnieuw laten bevestigen door de betrokkenen. Zélf een
// bevestigingsmail versturen kán niet: Firebase laat die enkel aanvragen dóór wie op dat moment
// aangemeld is (en de console heeft er geen knop voor). De knop bestaat dus al — in Instellingen →
// Account — maar daar komt een trainer nooit. Daarom vraagt de app het hier zelf, één keer.
//
// "Ze mogen dat wel maar éénmalig zien, ok?" — dus afvinken zodra het IN BEELD komt, en niet pas als
// er op geklikt wordt. Daarin verschilt dit van het welkomstkaartje van een kijker hieronder in
// loadHome, dat terugkomt tot je op "Begrepen" tikt. `_mailNudge` houdt het binnen deze sessie in
// beeld staan, ook als het scherm hertekent: verdween het bij de eerste hertekening, dan was
// "éénmalig" in de praktijk "nooit".
const MAIL_NUDGE_KEY = 'voetbal_mailnudge';
let _mailNudge = null;
function mailNudgeNodig() {
  // Niets beslissen zolang de gebruiker nog niet gekend is — anders vinken we het af vóór er iemand
  // is en heeft niemand het ooit gezien.
  if (!cloudReady || !currentUser || currentUser.isAnonymous || isGuest) return false;
  if (!currentUser.email || currentUser.emailVerified) return false;
  if (_mailNudge !== null) return _mailNudge;
  // Een account van vijf minuten oud heeft zijn mail net bij het registreren gekregen; die hoeft geen
  // herinnering, en het zou de ENE keer die we hebben verspillen aan het minst nuttige moment.
  // Onleesbare of ontbrekende datum: dan wél tonen — het gaat net om de oude accounts.
  const gemaakt = Date.parse(((currentUser.metadata || {}).creationTime) || '');
  if (gemaakt && Date.now() - gemaakt < 24 * 3600e3) return false;
  let gezien = '';
  try { gezien = localStorage.getItem(MAIL_NUDGE_KEY) || ''; } catch (e) {}
  _mailNudge = gezien !== currentUser.uid;   // per account, zodat een tweede account op dit toestel ook één keer krijgt
  if (_mailNudge) { try { localStorage.setItem(MAIL_NUDGE_KEY, currentUser.uid); } catch (e) {} }
  return _mailNudge;
}
function mailNudgeWeg(btn) {
  _mailNudge = false;
  const kaart = btn && btn.closest ? btn.closest('.card') : null;
  if (kaart) kaart.remove(); else render();
}
function mailNudgeHtml() {
  if (!mailNudgeNodig()) return '';
  return `<div class="card" style="border-left:4px solid #fbbf24;margin-bottom:16px">
    <div style="font-size:15px;font-weight:700;margin-bottom:6px">${icI(IC.mail)} Bevestig je e-mailadres</div>
    <p style="font-size:13px;color:var(--txt2);margin-bottom:10px">Er is nog niet op de bevestigingslink geklikt voor <b>${esc(currentUser.email)}</b> — misschien heb je nooit een mail gekregen. Bevestigen laat de anderen zien dat dit adres echt van jou is, en is nodig om later aangesteld te worden als ploeg- of clubbeheerder.</p>
    <button class="btn btn-org btn-sm" onclick="resendVerification(this)">${icI(IC.mail)} Stuur me de mail</button>
    <button class="btn btn-gray btn-sm" style="margin-top:8px" onclick="mailNudgeWeg(this)">Niet nu</button>
    <p style="font-size:11px;color:var(--txt2);margin:10px 0 0">Je ziet deze vraag maar één keer. Later kan je ze altijd nog versturen via Instellingen → Account.</p>
  </div>`;
}

async function doAppointClubAdmin(cid) {
  if (!isOwner || !fbdb) return;
  const uid = (_kiesAcc || {}).uid, idx = (_kiesAcc || {}).idx || {};
  const err = document.getElementById('ap-err');
  if (!uid || !idx[uid]) { if (err) err.textContent = 'Kies eerst een account.'; return; }
  if (err) err.textContent = 'Bezig...';
  try {
    if (!emailBevestigd(idx[uid])) { if (err) err.innerHTML = NIET_BEVESTIGD_MSG; return; }
    await fbdb.ref('clubs/' + cid + '/admins/' + uid).set(true);
    await fbdb.ref('users/' + uid + '/clubs/' + cid).set('admin');
    closeModal(); clubSchermHertekenen();
  } catch (e) { if (err) err.textContent = 'Aanstellen mislukt. Zijn de rules gepubliceerd?'; }
}
function removeClubAdmin(cid, uid) {
  if (!isOwner || !fbdb) return;
  showConfirm('Deze clubbeheerder verwijderen?', async () => {
    try {
      await fbdb.ref('clubs/' + cid + '/admins/' + uid).remove();
      try { await fbdb.ref('users/' + uid + '/clubs/' + cid).remove(); } catch (e) {}
      clubSchermHertekenen();
    } catch (e) { showToast('Verwijderen mislukt.', 'err'); }
  }, 'Verwijderen');
}
// Club verwijderen (enkel app-eigenaar, enkel een LEGE club). Kuist ook de omgekeerde index van
// elke clubbeheerder op (users/{uid}/clubs/{cid}).
function deleteClub(cid, naam) {
  if (!isOwner || !fbdb) return;
  showConfirm('Club "' + esc(naam) + '" verwijderen? Dit kan enkel als er geen ploegen meer in zitten.', async () => {
    try {
      const c = (await fbOnce(fbdb.ref('clubs/' + cid))).val() || {};
      // Enkel ploegen die écht nog bestaan tellen; wees-index-entries van reeds verwijderde ploegen
      // negeren (en meteen opkuisen), zodat een club met "0 ploegen" in de UI ook echt verwijderbaar is.
      const teamIds = Object.keys(c.teams || {});
      const liveTeams = [];
      for (const tid of teamIds) {
        try {
          if ((await fbOnce(fbdb.ref('teams/' + tid + '/info'))).exists()) liveTeams.push(tid);
          else { try { await fbdb.ref('clubs/' + cid + '/teams/' + tid).remove(); } catch (e) {} }
        } catch (e) { liveTeams.push(tid); } // leesfout → voorzichtig, niet opkuisen
      }
      if (liveTeams.length > 0) { showToast('Deze club bevat nog ploegen. Verwijder of verplaats die eerst.', 'err'); return; }
      const admins = Object.keys(c.admins || {});
      for (const uid of admins) { try { await fbdb.ref('users/' + uid + '/clubs/' + cid).remove(); } catch (e) {} }
      await fbdb.ref('clubs/' + cid).remove();
      if (myClubs) delete myClubs[cid];
      showToast('Club verwijderd.', 'ok');
      // Sta je op het scherm van die club, dan valt er niets meer te hertekenen: terug naar de lijst.
      if (view === 'clubbeheer' && _clubBeheerId === cid) { _clubBeheerId = null; go(isOwner ? 'clubsadmin' : 'teamselect'); return; }
      clubSchermHertekenen();
    } catch (e) { showToast('Verwijderen mislukt, probeer opnieuw.', 'err'); }
  }, 'Verwijderen');
}
// Iemand rechtstreeks aanstellen, gekozen uit de accountlijst (enkel app-eigenaar), als KIJKER of als PLOEGBEHEERDER (Tim,
// 25-12-2026). Zet de persoon als lid van de ploeg + de omgekeerde index, zodat de ploeg meteen bij hem verschijnt.
// Kijker staat voorgekozen: de rol met de minste rechten hoort de standaard te zijn.
let _aptRol = 'viewer';
function aptZetRol(rol) {
  _aptRol = rol === 'admin' ? 'admin' : 'viewer';
  const beheer = _aptRol === 'admin';
  const kies = (id, aan) => { const el = document.getElementById(id); if (el) { el.classList.toggle('on', aan); el.setAttribute('aria-pressed', String(aan)); } };
  kies('apt-viewer', !beheer); kies('apt-admin', beheer);
  const uitleg = document.getElementById('apt-uitleg');
  if (uitleg) uitleg.textContent = beheer ? 'Kan wedstrijden aanmaken en bewerken, en leden beheren.' : 'Kan de ploeg volgen, maar niets wijzigen.';
  const btn = document.getElementById('apt-btn');
  if (btn) btn.textContent = beheer ? 'Aanstellen als ploegbeheerder' : 'Toevoegen als kijker';
}
function showAppointTeamAdmin(tid, teamNaam) {
  openModal(`<h3>${icI(IC.shield)} Iemand aanstellen</h3>
    <p style="font-size:13px;color:var(--txt2);margin-bottom:10px">Voor <b>${esc(teamNaam || 'deze ploeg')}</b>.</p>
    ${accountKiezerHtml()}
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" class="start-chip" id="apt-viewer" onclick="aptZetRol('viewer')">${icI(IC.eye)} Kijker</button>
      <button type="button" class="start-chip" id="apt-admin" onclick="aptZetRol('admin')">${icI(IC.shield)} Ploegbeheerder</button>
    </div>
    <p id="apt-uitleg" style="font-size:12px;color:var(--txt2);margin:8px 0 10px"></p>
    <div class="auth-err" id="apt-err"></div>
    <button class="btn btn-green" id="apt-btn" onclick="doAppointTeamAdmin('${tid}')"></button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
  aptZetRol('viewer');
  accountKiezerLaad(fbOnce(fbdb.ref('teams/' + tid + '/members')).then(x => { const v = x.val() || {}, uit = {}; Object.keys(v).forEach(u => { uit[u] = v[u] === 'admin' ? 'ploegbeheerder' : 'kijker'; }); return uit; }));
}
async function doAppointTeamAdmin(tid) {
  if (!isOwner || !fbdb) return;
  const rol = _aptRol;   // nu vastleggen: tijdens het opzoeken kan er nog op de andere keuze getikt worden
  const uid = (_kiesAcc || {}).uid, idx = (_kiesAcc || {}).idx || {};   // vastleggen, zoals de rol
  const err = document.getElementById('apt-err');
  if (!uid || !idx[uid]) { if (err) err.textContent = 'Kies eerst een account.'; return; }
  if (err) err.textContent = 'Bezig...';
  try {
    // Een KIJKER mag ook met een onbevestigd adres (Tim, 25-12-2026); een ploegbeheerder niet, want die kan wijzigen.
    // De ledenlijst toont bij zo'n kijker gewoon "e-mailadres niet bevestigd".
    if (rol === 'admin' && !emailBevestigd(idx[uid])) { if (err) err.innerHTML = NIET_BEVESTIGD_MSG; return; }
    // Een ploegbeheerder hier niet stil tot kijker maken: dat is een degradatie, en die hoort bewust in de ledenlijst te gebeuren.
    const huidig = (await fbOnce(fbdb.ref('teams/' + tid + '/members/' + uid))).val();
    if (rol === 'viewer' && huidig === 'admin') { if (err) err.textContent = 'Deze persoon is al ploegbeheerder van deze ploeg. Wil je er een kijker van maken, doe dat dan via Leden.'; return; }
    await fbdb.ref('teams/' + tid + '/members/' + uid).set(rol);
    await fbdb.ref('users/' + uid + '/teams/' + tid).set(rol);
    // Stond hij op de lijst van geweerde leden (v1.9.2), dan haalt deze aanstelling hem eraf: je
    // voegt hem zonet zélf toe, dus de blokkade tegen zelf-toevoegen slaat nergens meer op.
    fbdb.ref('teams/' + tid + '/removed/' + uid).remove().catch(() => {});
    // DE LEDENLIJST METEEN LATEN KLOPPEN (Tims vraag, 25-08-2026). Tot hier zette een aanstelling
    // enkel de rol. De ledeninformatie per ploeg — waar de ledenlijst naam, e-mail én "bevestigd"
    // uit leest — schrijft de persoon zélf, en pas wanneer hij díé ploeg opent. Tot dan viel de
    // lijst terug op zijn accountgegevens: die leveren wel een naam en een adres, maar geen
    // bevestigingsvinkje. Gevolg: "e-mailadres niet bevestigd" bij iemand die je net aanstelde —
    // terwijl dat onmogelijk is, want de controle hierboven laat een onbevestigd adres niet door.
    // "Weet ik nog niet" werd dus als "niet bevestigd" getoond, precies bij de knop waar je op die
    // melding zou aarzelen. We vullen het nu meteen in uit de e-mailindex, waar het al klopt.
    // De rules laten dit toe: de eigenaar mag op memberInfo/$teamId schrijven, en `verified` is
    // enkel aan het token gebonden wanneer je je EIGEN entry schrijft (zie database.rules.json).
    // update() en niet set(): stond hij er al in als kijker, dan blijft joinedAt bewaard.
    try {
      const bron = idx[uid] || {};
      const miRef = fbdb.ref('memberInfo/' + tid + '/' + uid);
      const bestaand = (await fbOnce(miRef)).val();
      const velden = { email: bron.email || '', name: bron.name || '', role: rol, verified: !!bron.verified };
      if (!bestaand) velden.joinedAt = Date.now();
      await miRef.update(velden);
    } catch (e) { /* de aanstelling zelf is gelukt; een mislukte ledenlijst-aanvulling mag dat niet terugdraaien */ }
    closeModal();
    showToast(rol === 'admin' ? 'Ploegbeheerder aangesteld.' : (huidig ? 'Deze persoon was al kijker.' : 'Kijker toegevoegd.'), 'ok');
    clubSchermHertekenen();
  } catch (e) { if (err) err.textContent = 'Aanstellen mislukt. Zijn de rules gepubliceerd?'; }
}
// ===================== ALLE GEBRUIKERS (view) =====================
// Systeembreed overzicht van alle gebruikers per ploeg, voor de eigenaar. Vervangt de
// vroegere showAllUsersModal()-modal door een apart scherm: schaalt beter bij veel ploegen
// dankzij een zoekveld en per-ploeg inklapbare secties i.p.v. één lange platte lijst.
// DRIE SCHERMEN, ÉÉN PLEK (Tim, 24-11-2026). Alle gebruikers, Nu online en de Gebruikscijfers zijn drie
// views, maar ze horen bij elkaar: "wie zijn er", "wie zijn er nu" en "hoeveel komen er". Vroeger had
// elk een eigen knop op App-beheer en kon je van het ene enkel nog naar een ander via een kleine link.
// Daarom staat bovenaan elk van de drie dezelfde tabbalk. Wisselen vervangt de huidige stap in de
// geschiedenis (go met _histReplace), zodat de terugpijl altijd naar App-beheer leidt en niet door
// de tabs terugloopt. De views blijven apart bestaan: elk heeft zijn eigen laad- en stopgedrag
// (zie stopOnlineWatch in go).
const BEHEER_GEBRUIK_TABS = [['allusers', 'Gebruikers', 'players'], ['online', 'Nu online', 'eye'], ['gebruik', 'Cijfers', 'chart']];
function beheerGebruikTabs(actief) {
  return `<div class="seg" style="margin-bottom:14px" role="tablist">${BEHEER_GEBRUIK_TABS.map(([v, naam, ic]) =>
    `<button role="tab" aria-selected="${v === actief}" style="flex:1;padding:10px 6px;${v === actief ? 'background:var(--grn);color:#fff' : ''}" onclick="${v === actief ? '' : `go('${v}',undefined,true)`}">${icI(IC[ic])} ${naam}</button>`).join('')}</div>`;
}
function renderAllUsers() {
  if (!isOwner) return `<div class="hdr"><button class="back" onclick="terug('beheer')">‹</button><h1>${icI(IC.players)} Alle gebruikers</h1></div><div class="content"><p style="text-align:center;color:var(--txt2)">Geen toegang.</p></div>`;
  setTimeout(loadAllUsersView, 0);
  return `<div class="hdr"><button class="back" onclick="terug('beheer')">‹</button><h1>${icI(IC.players)} Gebruikers</h1></div>
  <div class="content">
    ${beheerGebruikTabs('allusers')}
    <div class="fg" style="margin-bottom:16px"><input id="allusers-search" type="text" placeholder="Zoek op naam of e-mail..." oninput="filterAllUsersView(this.value)"></div>
    <div id="allusers-view-list"><p style="text-align:center;color:var(--txt2)">Laden...</p></div>
  </div>`;
}
// PLOEGEN DIE NERGENS ANDERS TE ZIEN ZIJN (Tim, 11-09-2026). Dit is de rest die overblijft nadat de
// indeling per ploeg van dit scherm verdween: een lijst per gebruiker bestaat uit mensen, dus een
// ploeg ZONDER LEDEN valt er per definitie buiten, en een ploeg ZONDER CLUB staat ook niet in
// Clubbeheer — dat scherm bouwt zijn lijst op uit de ploegenlijst van een club.
// Het zijn dus precies de twee gevallen die anders stil verdwijnen. Enkel de uitzonderingen staan
// hier; een gewone ploeg met leden hoort in deze lijst niet thuis en staat er ook niet in.
// Dichtgeklapt en onderaan: het is een opkuislijst, geen dagelijkse kost. Staat er niets in, dan
// verschijnt het blokje helemaal niet.
// LOSGERAAKT VAN ZIJN CLUB is de derde soort (Tim, 13-09-2026). Een ploeg staat op twee plaatsen: bij
// de ploeg zelf staat bij welke club ze hoort, en bij de club staat een lijstje van haar ploegen.
// Raken die twee uit elkaar — wat gebeurde bij het terugzetten uit de prullenmand — dan draagt de
// ploeg haar clubnaam gewoon nog mee, maar kent de club haar niet meer. Ze staat dan wél in "Jouw
// ploegen" en níét in Clubbeheer, en is dus nergens te archiveren of te verwijderen.
// De toets is daarom `inClubLijst` (staat ze in het lijstje van de club) en niet "kennen we de naam
// van haar club" — met die tweede vraag valt zo'n ploeg juist door de mazen.
function allUsersLegePloegenHtml(d) {
  const inLijst = d.inClubLijst || new Set();
  const rijen = (d.ploegen || []).map(p => {
    const leden = Object.keys(p.members || {}).length;
    const clubNaam = d.clubVanPloeg[p.tid] || '';
    const losgeraakt = !inLijst.has(p.tid);
    if (leden && !losgeraakt) return null;              // gewone ploeg: hoort hier niet
    const redenen = [];
    if (!leden) redenen.push('geen leden');
    if (losgeraakt) redenen.push(clubNaam ? `staat niet in de ploegenlijst van ${clubNaam}` : 'in geen enkele club');
    return { tid: p.tid, naam: p.naam || p.tid, clubNaam, redenen,
      herstelClubId: losgeraakt ? ((d.eigenClubId || {})[p.tid] || '') : '' };
  }).filter(Boolean).sort((a, b) => ((a.clubNaam ? a.clubNaam + ' · ' : '') + a.naam)
    .localeCompare((b.clubNaam ? b.clubNaam + ' · ' : '') + b.naam, 'nl'));
  if (!rijen.length) return '';
  // De herstelknop enkel wanneer de ploeg zélf nog zegt bij welke club ze hoort. Weet ze dat niet
  // meer, dan valt er niets te herstellen zonder te gokken — en dat doen we niet met andermans data.
  const html = rijen.map(r => `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--bdr)">
    <span style="flex:1;min-width:0;font-size:14px"><b>${esc((r.clubNaam ? r.clubNaam + ' · ' : '') + r.naam)}</b><br><small style="color:var(--org2)">${esc(r.redenen.join(' · '))}</small></span>
    ${r.herstelClubId ? `<button class="btn btn-pale btn-sm" style="width:auto;margin:0;flex-shrink:0" onclick="herstelClubKoppeling('${r.tid}','${r.herstelClubId}','${jsq(r.naam)}')">${icI(IC.link)} Terug in de club</button>` : ''}
  </div>`).join('');
  const zoekBlob = (rijen.map(r => ((r.clubNaam ? r.clubNaam + ' ' : '') + r.naam).toLowerCase()).join(' | ') + ' | lege ploeg zonder club').toLowerCase();
  return `<details class="card allusers-team" data-search="${esc(zoekBlob)}" style="margin-bottom:12px">
    <summary style="display:flex;align-items:center;gap:8px;cursor:pointer">
      <span style="flex:1;font-size:13px;font-weight:700;color:var(--txt2);text-transform:uppercase;letter-spacing:.5px">Ploegen zonder leden of los van hun club <span style="font-weight:400;text-transform:none">(${rijen.length})</span></span>
    </summary>
    <div style="margin-top:10px">
      <p style="color:var(--txt2);font-size:12px;margin:0 0 8px">Deze ploegen komen in geen enkele lijst hierboven voor, en een ploeg die niet in de ploegenlijst van haar club staat, staat ook niet in <b>Clubbeheer</b> — daar is ze dus niet te archiveren of te verwijderen. Met <b>Terug in de club</b> zet je dat recht; daarna staat ze gewoon weer in Clubbeheer.</p>
      ${html}
    </div>
  </details>`;
}
// De koppeling herstellen: de ploeg terug in de ploegenlijst van haar eigen club schrijven. Meer is
// het niet — de ploeg zelf wist altijd al bij welke club ze hoorde, enkel de lijst aan de clubkant
// was haar kwijt. Zelfde schrijfactie als bij het aanmaken van een ploeg (zie doCreateTeam), dus er
// is geen enkele wijziging aan de rechten voor nodig.
async function herstelClubKoppeling(tid, clubId, naam) {
  if (!isOwner || !fbdb || !tid || !clubId) return;
  try {
    await fbdb.ref('clubs/' + clubId + '/teams/' + tid).set(true);
    showToast(`"${naam}" staat weer bij haar club. Je vindt ze nu in Clubbeheer.`, 'ok');
    loadAllUsersView();
  } catch (e) {
    showToast('Terugzetten in de club mislukt. Probeer het opnieuw.', 'err');
  }
}
// Alles in één beweging open- of dichtklappen — met veel ploegen scheelt dat een hoop getik.
function allUsersToggleAll(open) {
  document.querySelectorAll('.allusers-team').forEach(sec => { sec.open = !!open; });
  const b = document.getElementById('allusers-toggle');
  if (b) b.setAttribute('onclick', `allUsersToggleAll(${open ? 'false' : 'true'})`);
  if (b) b.innerHTML = open ? 'Alles dichtklappen' : 'Alles openklappen';
}
// LAATST ACTIEF (v1.19.0). Een momentopname ("nu online") zegt niets als je 's avonds kijkt; deze
// datum wel. Ze wordt geschreven telkens iemand de app opent — dus enkel vanáf deze versie, en dat
// staat er ook bij: wie sindsdien niet meer opende, heeft hier geen datum, en dat betekent niet dat
// hij nooit gebruiker was.
let _lastSeenVal = {};
function lastSeenTekst(ts) {
  const t = Number(ts);
  if (!t) return '';
  const nu = presenceNu();
  const min = Math.floor((nu - t) / 60000);
  if (min < 2) return 'nu in de app';
  if (min < 60) return min + ' min geleden';
  const d = new Date(t);
  const uur = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const dagen = Math.floor((new Date(nu).setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 86400000);
  if (dagen === 0) return 'vandaag om ' + uur;
  if (dagen === 1) return 'gisteren om ' + uur;
  if (dagen < 7) return dagen + ' dagen geleden';
  return d.toLocaleDateString('nl-BE', { day: 'numeric', month: 'short', year: 'numeric' });
}
// WANNEER IS ER VOOR HET LAATST AAN GERAAKT (Tim, 04-10-2026: "wie hem laatst bewerkt heeft en op
// welk tijdstip"). Bewust NIET lastSeenTekst hierboven: die zegt bij iets recents "nu in de app", en
// dat is het antwoord op een andere vraag. Hier staat het uur er altijd bij — daar ging de vraag over
// — en de dag ervoor verschuift mee: vandaag, gisteren, of de datum.
function bewerktTekst(ts) {
  const t = Number(ts);
  if (!t) return '';
  const d = new Date(t);
  const uur = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const dagen = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 86400000);
  if (dagen === 0) return 'vandaag om ' + uur;
  if (dagen === 1) return 'gisteren om ' + uur;
  return d.toLocaleDateString('nl-BE', { day: 'numeric', month: 'short', year: 'numeric' }) + ' om ' + uur;
}
function lastSeenRegel(uid) {
  const t = _lastSeenVal[uid];
  return t ? ` · <span style="color:var(--txt2)">laatst actief: ${lastSeenTekst(t)}</span>` : '';
}
// OP NAAM OF OP LAATST ACTIEF (Tim, 11-09-2026). Eén sorteerfunctie voor alle drie de lijsten op dit
// scherm — de mensen binnen een ploeg, de kaarten per gebruiker, en de accounts zonder ploeg — want
// een schakelaar die maar op één van de drie werkt, leest als een defect.
//
// WIE GEEN DATUM HEEFT, GAAT ACHTERAAN, en dat is geen detail: "laatst actief" bestaat pas sinds
// v1.19.0, dus een leeg veld betekent "sindsdien niet meer geopend", niet "nooit gebruiker geweest".
// Bovenaan zetten zou dus precies de verkeerde mensen vooraan zetten.
// Binnen dezelfde datum (of zonder datum) valt het terug op de naam, zodat de volgorde stabiel is.
//
// DE ROL IS GEEN SORTEEROPTIE MEER. Tot hier stonden de ploegbeheerders binnen een ploeg bovenaan;
// Tim koos bij het bouwen van deze schakelaar bewust enkel naam en laatst actief. Het rolbadge staat
// nog altijd naast elke naam, dus er gaat niets verloren.
// Het scherm opent op laatst actief (Tim, 19-10-2026): bij ~50 accounts is "wie was er recent" de
// gewone vraag, niet "wie heet er A".
let allUsersSort = 'actief';     // 'naam' | 'actief'
function allUsersSorteer(lijst) {
  const sleutel = u => ((u && (u.naam || u.email)) || '').trim();
  return (lijst || []).slice().sort((a, b) => {
    if (allUsersSort === 'actief') {
      const ta = Number(_lastSeenVal[a.uid]) || 0, tb = Number(_lastSeenVal[b.uid]) || 0;
      if (ta !== tb) return tb - ta;                     // recentst eerst, zonder datum achteraan
    }
    const ka = sleutel(a), kb = sleutel(b);
    // Naamloos én zonder e-mailadres gaat naar achteren: een lege sleutel sorteert vooraan, en dan
    // opent de lijst met "(geen naam)" — het minst nuttige wat er staat.
    if (!ka !== !kb) return ka ? -1 : 1;
    return ka.localeCompare(kb, 'nl');
  });
}
function allUsersZetSort(s) {
  allUsersSort = (s === 'actief') ? 'actief' : 'naam';
  allUsersTeken();
}
// ÉÉN KAART PER PERSOON, EN VERDER NIETS (Tim, 11-09-2026: "die indeling per ploeg mag daar weg").
// Het scherm was oorspronkelijk per ploeg opgebouwd, en dan lees je iemand die bij vijf ploegen zit
// vijf keer — terwijl de vraag aan de telefoon bijna altijd "wat ziet díe persoon eigenlijk?" is.
// v1.33.0 maakte er een schakelaar van; sinds v1.52.0 is de per-ploeg-kant helemaal weg, samen met
// de aparte sectie "Accounts zonder ploeg" (die mensen staan nu gewoon tussen de kaarten, met het
// merkje "geen ploeg").
//
// DIT KOST GEEN ENKELE EXTRA OPHAALBEURT. Alles wat deze indeling nodig heeft, staat al in wat
// loadAllUsersView ophaalt: `memberInfo` (naam + e-mail per ploeg), `members` (de rol), `lastSeen`,
// de clubnamen en `usersByEmail` (ook wie bij géén ploeg zit). Het is dus puur hergroeperen. Zo
// blijft de zuinigheid van v1.22.x overeind (786 KB → een paar KB).
//
// DE OPGEHAALDE GEGEVENS WORDEN BEWAARD, NIET DE KANT-EN-KLARE HTML (v1.51.0). Tot dan bouwde het
// laden de lijst één keer op als tekst. Dat kon niet blijven zodra er op naam of op laatst actief
// gesorteerd kan worden: dan verandert de INHOUD bij elke tik. Nu bewaren we de ruwe gegevens en
// wordt de HTML bij elke tekening opnieuw samengesteld — nog altijd zonder één extra ophaalbeurt.
let _allUsersData = null;        // de ruwe gegevens van het laatste laden — zie allUsersTeken
// ALLEEN OPHALEN WAT DIT SCHERM TOONT (v1.22.x).
// Tot hier begon dit scherm met één `teams`-oproep: de hele ploegenboom. Gemeten op de echte
// databank (29-08-2026): 786 KB binnengehaald voor 2 KB die er ook echt op het scherm belandt —
// 404 KB wedstrijden, 341 KB clublogo (hetzelfde logo staat bij elk van de twaalf ploegen apart),
// 30 KB kernen. Op een goede lijn duurde dat een halve seconde; op een zwakke mobiele verbinding
// liep het over de wachttijd van fbOnce en bleef het scherm op "Laden..." staan.
//
// Wat dit scherm van een ploeg nodig heeft, is drie dingen: de naam, de club en wie er lid is. Die
// worden nu apart opgehaald — samen een paar KB. De lijst van ploegen zelf komt uit fbSleutels
// (enkel de namen van de takken, zie core.js).
async function loadAllUsersView() {
  const el = document.getElementById('allusers-view-list');
  if (!el || !isOwner || !fbdb) return;
  try {
    // Eén hulpje voor "lezen, en bij een fout gewoon leeg teruggeven". Een enkele mislukte tak mag
    // nooit het hele scherm doen kantelen — dat was ook de opzet van de oude losse try/catch'en.
    const stil = async (pad, leeg) => {
      try { const v = (await fbOnce(fbdb.ref(pad))).val(); return (v === null || v === undefined) ? leeg : v; }
      catch (e) { return leeg; }
    };

    // RONDE 1 — wat er bestaat, en alles wat in één beweging kan.
    // `memberInfo` in zijn geheel vervangt de twaalf aparte oproepen van vroeger: de eigenaar mag de
    // hele tak lezen en ze bevat enkel namen en e-mailadressen (een paar KB).
    let ubeGelukt = true;
    const [teamKeys, clubKeys, miAlle, lastSeen, ube, goedgekeurd, aanvragen, userNames] = await Promise.all([
      fbSleutels('teams'),
      fbSleutels('clubs'),
      stil('memberInfo', {}),
      // Faalt dit (regels nog niet gepubliceerd), dan blijft het overzicht gewoon zonder datums staan.
      stil('lastSeen', {}),
      fbOnce(fbdb.ref('usersByEmail')).then(s => s.val() || {}).catch(() => { ubeGelukt = false; return {}; }),
      stil('approvedAdmins', {}),
      stil('adminRequests', {}),
      // DOOR DE EIGENAAR RECHTGEZETTE NAMEN (v1.75.0). Zie userNamesOverride hieronder. `stil`, dus
      // staan de regels voor deze tak nog niet gepubliceerd, dan blijft het overzicht werken zoals
      // voordien — je ziet dan gewoon de naam uit de accountindex.
      stil('userNames', {}),
    ]);
    _lastSeenVal = lastSeen || {};

    // RONDE 2 — de clubs. Per club enkel de naam, de beheerders en de ploegenlijst; het clublogo
    // (tientallen KB) blijft waar het is, want dit scherm toont het niet.
    const clubs = {};
    await Promise.all((clubKeys || []).map(async cid => {
      const [naam, admins, ploegen] = await Promise.all([
        stil('clubs/' + cid + '/info/name', ''),
        stil('clubs/' + cid + '/admins', {}),
        stil('clubs/' + cid + '/teams', {}),
      ]);
      clubs[cid] = { naam: naam || '', admins, ploegen };
    }));
    // Wie beheert érgens een club? Dat verklaart waarom iemand zonder ploeg tóch in de app zit.
    const clubBeheerders = new Set();
    Object.values(clubs).forEach(c => Object.keys(c.admins || {}).forEach(u => clubBeheerders.add(u)));
    // Van welke club is deze ploeg? Uit de ploegenlijst van de club, zodat de clubnaam maar één keer
    // per club opgehaald wordt in plaats van één keer per ploeg.
    const clubVanPloeg = {};
    Object.values(clubs).forEach(c => Object.keys(c.ploegen || {}).forEach(t => { clubVanPloeg[t] = c.naam; }));

    // EEN PLOEG ZONDER CLUB MAG NIET STIL WEGVALLEN. Dit is het enige scherm waar de eigenaar zo'n
    // ploeg — of een ploeg zonder leden — nog ziet staan; Clubbeheer bouwt zijn lijst per club op en
    // kent ze dus niet. Daarom is de bron van de ploegenlijst `teams` zelf en niet de ploegenlijst
    // van de clubs; de sectie zegt het er zelf bij. Lukt dat opvragen niet, dan
    // vallen we terug op wat we zonder die lijst kennen (ploegen met ledeninformatie + ploegen die in
    // een club zitten) en zegt het scherm er met zoveel woorden bij dat er ploegen kunnen ontbreken.
    const ploegenVolledig = Array.isArray(teamKeys);
    let teamIds = teamKeys;
    if (!ploegenVolledig) {
      const uit = new Set(Object.keys(miAlle || {}));
      Object.keys(clubVanPloeg).forEach(t => uit.add(t));
      teamIds = Array.from(uit);
    }

    // RONDE 3 — per ploeg: de naam en de ledenlijst. `members` is de enige plek waar de rol echt
    // klopt: promoveren en degraderen schrijven alleen daar, niet in de ledeninformatie.
    const ploegen = await Promise.all(teamIds.map(async tid => {
      const [naam, members] = await Promise.all([
        stil('teams/' + tid + '/info/name', ''),
        stil('teams/' + tid + '/members', {}),
      ]);
      return { tid, naam, members };
    }));
    // WIE STAAT ER VOLGENS DE CLUB IN HAAR PLOEGENLIJST? Dat is iets ánders dan "we kennen de naam
    // van zijn club", en precies dat verschil is de storing van 13-09-2026: een teruggezette ploeg
    // draagt haar clubnaam gewoon nog mee, maar staat niet meer in het lijstje van de club. Hier
    // vastleggen, vóór de terugval hieronder die naam van de ploegkant aanvult — anders is het
    // onderscheid weg en lijkt zo'n ploeg gewoon netjes bij haar club te horen.
    const inClubLijst = new Set(Object.keys(clubVanPloeg));
    // Een ploeg die wél een club heeft maar (nog) niet in de ploegenlijst van die club staat, zou
    // hierboven zonder clubnaam blijven. Zeldzaam, dus halen we die naam pas op als het gebeurt —
    // en meteen ook het clubnummer, want daarmee is de koppeling te herstellen.
    const eigenClubId = {};
    await Promise.all(ploegen.filter(p => !inClubLijst.has(p.tid)).map(async p => {
      const [cn, cid] = await Promise.all([
        stil('teams/' + p.tid + '/info/clubName', ''),
        stil('teams/' + p.tid + '/info/clubId', ''),
      ]);
      if (cn) clubVanPloeg[p.tid] = cn;
      if (cid) eigenClubId[p.tid] = cid;
    }));

    // WORDT DE APP GEBRUIKT? Dat stond hier als twee losse getallen ("vandaag/deze week actief"),
    // terwijl "Nu online" een scherm verderop zat. Alles wat over het gebruik van de app gaat, staat
    // nu bij elkaar op één scherm (renderGebruik) — hier blijft de weg ernaartoe. Deze lijst gaat
    // over WIE er is; die over HOEVEEL er komen.
    const gebruik = '';   // de weg naar de cijfers is nu de tabbalk bovenaan (beheerGebruikTabs)
    const waarschuwing = ploegenVolledig ? '' :
      `<div class="card" style="margin-bottom:12px;border-left:3px solid var(--org)"><p style="font-size:13px;color:var(--txt2);margin:0">De ploegenlijst kon niet opgevraagd worden. Hieronder staan enkel de ploegen die we langs een andere weg kennen — <b>er kunnen ploegen ontbreken</b>. Herlaad het scherm om het opnieuw te proberen.</p></div>`;
    const kop = gebruik + waarschuwing;
    _gsmDoorEigenaar = null; Object.keys(_gsmVanGebruiker).forEach(k => delete _gsmVanGebruiker[k]);   // vers laden = ook de nummers opnieuw
    _allUsersData = { kop, ploegen, miAlle, clubVanPloeg, inClubLijst, eigenClubId, ube, ubeGelukt, goedgekeurd, aanvragen, clubBeheerders, userNames: userNames || {} };
    allUsersTeken();
  } catch (e) {
    console.error('loadAllUsersView fout:', e);
    el.innerHTML = `<p style="text-align:center;color:var(--org2)">Kon de gebruikers niet laden. Probeer opnieuw.</p>`;
  }
}
// De sorteerschakelaar plus "Alles openklappen". Wordt bij elke tekening opnieuw gemaakt zodat de
// actieve kant meeloopt met `allUsersSort`.
function allUsersKopBalkHtml() {
  const sbtn = (s, label) => `<button type="button" class="${allUsersSort === s ? 'act' : ''}" onclick="allUsersZetSort('${s}')">${label}</button>`;
  // EIGEN REGEL VOOR DE SCHAKELAAR. Naast "Alles openklappen" hield elke kant maar ~85 px over en brak
  // het langste opschrift over twee regels (gemeten op 375 px). Nu volle breedte, en de openklap-knop
  // eronder rechts — waar ze vóór v1.33.0 ook stond.
  return `<div class="tgl" style="margin:0 0 8px">${sbtn('naam', 'Op naam')}${sbtn('actief', 'Op laatst actief')}</div>
  <div style="display:flex;justify-content:flex-end;margin-bottom:10px">
    <button class="btn btn-pale btn-sm" id="allusers-toggle" style="width:auto;margin:0" onclick="allUsersToggleAll(true)">Alles openklappen</button>
  </div>`;
}
function allUsersTeken() {
  const el = document.getElementById('allusers-view-list');
  if (!el || !_allUsersData) return;
  const d = _allUsersData;
  // De ploegen zonder leden of zonder club staan ONDERAAN, en alleen als ze bestaan: het is een
  // opkuislijst, geen dagelijkse kost. Zie allUsersLegePloegenHtml.
  el.innerHTML = d.kop + allUsersKopBalkHtml() + allUsersPerGebruikerHtml(d) + allUsersLegePloegenHtml(d);
  // De zoekterm hoort te blijven staan bij het hertekenen: je zoekt iemand, wisselt van sortering en
  // wil hem daar ook zien. Het veld staat buiten de hertekende lijst, dus we passen het filter opnieuw toe.
  const zoek = document.getElementById('allusers-search');
  if (zoek && zoek.value) filterAllUsersView(zoek.value);
}

// ÉÉN KAART PER PERSOON — sinds v1.52.0 de enige indeling van dit scherm; zie de uitleg bij
// `_allUsersData`. De accountindex (`usersByEmail`) krijgt voorrang op `memberInfo` voor naam en
// e-mail: die index wordt bij élke aanmelding herschreven, terwijl de ledeninformatie van een ploeg
// dateert van het moment dat iemand lid werd. Wie bij géén enkele ploeg zit, komt uit diezelfde
// index en staat gewoon tussen de andere kaarten met het merkje "geen ploeg" — daarvoor bestond tot
// v1.51.0 een aparte sectie onderaan.
function allUsersPerGebruikerHtml(d) {
  const per = new Map();
  const zorg = uid => {
    if (!per.has(uid)) per.set(uid, { uid, naam: '', email: '', bevestigd: true, ploegen: [] });
    return per.get(uid);
  };
  (d.ploegen || []).forEach(p => {
    const info = (d.miAlle && d.miAlle[p.tid]) || {};
    const titel = (d.clubVanPloeg[p.tid] ? d.clubVanPloeg[p.tid] + ' · ' : '') + (p.naam || p.tid);
    Object.keys(p.members || {}).forEach(uid => {
      const u = zorg(uid);
      if (!u.naam) u.naam = (info[uid] || {}).name || '';
      if (!u.email) u.email = (info[uid] || {}).email || '';
      // Het gastmerkje van v1.74.0. Iemand die één keer als gast binnenkwam maar later een echt
      // account gebruikt, blijft gewoon staan waar hij hoort: naam en e-mail wegen hieronder zwaarder.
      if ((info[uid] || {}).role === 'guest') u.gast = true;
      u.ploegen.push({ titel, rol: p.members[uid] });
    });
  });
  // De accountindex vult aan: verse naam en e-mail, plus iedereen die bij géén enkele ploeg zit.
  if (d.ubeGelukt) {
    Object.keys(d.ube || {}).forEach(uid => {
      const v = d.ube[uid] || {};
      const u = zorg(uid);
      if (v.name) u.naam = v.name;
      if (v.email) u.email = v.email;
      u.bevestigd = !!v.verified;
    });
  }
  // EEN DOOR JOU RECHTGEZETTE NAAM WINT (Tim, 27-09-2026: "als eigenaar de naam van een gebruiker
  // kunnen wijzigen"). Hij moet ná de accountindex komen: die wordt bij élke aanmelding herschreven
  // met wat de gebruiker zelf in zijn profiel zette, dus zonder deze volgorde zou jouw correctie bij
  // zijn volgende aanmelding stil weer verdwijnen. Zie modalGebruikerNaam.
  Object.keys(d.userNames || {}).forEach(uid => {
    const n = (d.userNames[uid] || '').trim();
    if (n) { const u = zorg(uid); u.naam = n; u.naamAangepast = true; }
  });
  // Op naam of op laatst actief, naargelang de schakelaar — zie allUsersSorteer.
  const lijst = allUsersSorteer([...per.values()]);
  // NAAMLOZE ACCOUNTS ONDERAAN, SAMEN (Tim, 27-09-2026) — dezelfde opkuis als in de ledenlijst van een
  // ploeg (v1.74.0), en om dezelfde reden: wie een gastlink gebruikt, krijgt een echt account en dus
  // een eigen kaart, en het is er één per toestel. Zonder naam én zonder e-mailadres valt er over zo
  // iemand niets te zeggen, dus hij hoort niet tussen de mensen die je wél kent.
  const isNaamloos = u => !u.naam && !u.email;
  const kaarten = lijst.map(u => {
    // Beheerder eerst, dan op naam: bij iemand met tien ploegen wil je meteen zien waar hij mag schrijven.
    const ploegen = u.ploegen.slice().sort((a, b) =>
      (a.rol === 'admin' ? 0 : 1) - (b.rol === 'admin' ? 0 : 1) || a.titel.localeCompare(b.titel, 'nl'));
    const nAdmin = ploegen.filter(p => p.rol === 'admin').length;
    const nKijk = ploegen.length - nAdmin;
    const merken = [
      u.uid === (currentUser && currentUser.uid) ? '<span class="ts-role admin">jijzelf</span>' : '',
      (d.clubBeheerders && d.clubBeheerders.has(u.uid)) ? `<span class="ts-role admin">${icI(IC.shield)} Clubbeheerder</span>` : '',
      (d.goedgekeurd || {})[u.uid] ? `<span class="ts-role admin">${icI(IC.check)} Mag ploegen aanmaken</span>` : '',
      (d.aanvragen || {})[u.uid] ? `<span class="ts-role viewer">${icI(IC.hourglass)} Aanvraag open</span>` : '',
    ].filter(Boolean).join(' ');
    // "NIET BEVESTIGD" PAS ALS JE DE KAART OPENT (Tim, 27-09-2026: "staat in mijn weg bij alle
    // gebruikers"). Op de dichtgeklapte regel stond het achter élk adres van iemand die zich nooit
    // via de mail bevestigd heeft, en dat zijn er veel — het duwde de e-mail weg en maakte de lijst
    // onrustig terwijl het zelden iets is waar je nú iets mee doet. Het hoort thuis waar je het wél
    // nodig hebt: vlak vóór je iemand promoveert, en dan sta je met de kaart open.
    const adres = (u.email ? esc(u.email)
      : '<span style="color:var(--org2)">geen e-mailadres bekend</span>') + lastSeenRegel(u.uid);
    const nietBevestigd = (u.email && !u.bevestigd)
      ? `<p style="font-size:12px;color:var(--org2);margin:0 0 8px">${icI(IC.warn)} Dit e-mailadres is nooit bevestigd. De naam hierboven steunt dus op niets — hou daar rekening mee vóór je deze persoon rechten geeft.</p>` : '';
    const telBadge = ploegen.length
      ? `<span class="ts-role ${nAdmin ? 'admin' : 'viewer'}" style="flex-shrink:0">${ploegen.length} ${ploegen.length === 1 ? 'ploeg' : 'ploegen'}</span>`
      : `<span class="ts-role viewer" style="flex-shrink:0">geen ploeg</span>`;
    const rijen = ploegen.length
      ? ploegen.map(p => `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--bdr)">
          <span style="flex:1;font-size:14px">${esc(p.titel)}</span>
          ${p.rol === 'admin'
            ? `<span class="ts-role admin">${icI(IC.edit)} Ploegbeheerder</span>`
            : `<span class="ts-role viewer">${icI(IC.eye)} Kijker</span>`}
        </div>`).join('')
      : `<p style="color:var(--txt2);font-size:13px;margin:0">Bij geen enkele ploeg — deze persoon ziet dus nog niets in de app.</p>`;
    const samenvatting = ploegen.length
      ? `<p style="color:var(--txt2);font-size:12px;margin:0 0 8px">${nAdmin ? nAdmin + '× ploegbeheerder' : ''}${(nAdmin && nKijk) ? ' · ' : ''}${nKijk ? nKijk + '× kijker' : ''}</p>`
      : '';
    // Zonder naam én zonder e-mail: dan is de gebruikerscode het enige waarmee je twee van die
    // accounts uit elkaar houdt — zelfde kenmerk als in de ledenlijst van een ploeg.
    const naamloos = isNaamloos(u);
    const kenmerk = '#' + String(u.uid).slice(-6);
    const toonNaam = u.naam || (naamloos ? (u.gast ? 'Gast' : 'Onbekend account') : '(geen naam)');
    const zoekBlob = ((u.naam || '') + ' ' + (u.email || '') + ' ' + (naamloos ? kenmerk + ' gast ' : '')
      + ploegen.map(p => p.titel).join(' ') + (ploegen.length ? '' : ' zonder ploeg')).toLowerCase();
    return `<details class="card allusers-team" data-search="${esc(zoekBlob)}" style="margin-bottom:12px"${naamloos ? '' : ` data-uid="${esc(u.uid)}" ontoggle="gebruikerGsmLaden(this,'${jsq(u.uid)}')"`}>
      <summary style="display:flex;align-items:center;gap:8px;cursor:pointer">
        ${/* GEEN MERKJE BIJ DE NAAM (Tim, 27-09-2026: "waarom staat daar nu bij, door jou gezet").
             Het stond er om te kunnen zien welke namen van jou komen en welke uit iemands registratie
             — maar dat is net de vraag die je stelt op het moment dat je op "Naam wijzigen" tikt, en
             dáár staat al met zoveel woorden wat hij zelf invulde. In de lijst maakt het de regel
             alleen langer. `naamAangepast` blijft bestaan voor wie het later wél ergens nodig heeft. */ ''}
        <span style="flex:1;min-width:0;font-size:14px"><b>${esc(toonNaam)}</b>${naamloos ? ` <small style="color:var(--txt2);font-weight:400;font-family:monospace">${esc(kenmerk)}</small>` : ''}<br><small style="color:var(--txt2)">${naamloos ? (u.gast ? 'volgt mee via een gastlink' : 'geen naam en geen e-mailadres') + lastSeenRegel(u.uid) : adres}</small></span>
        ${telBadge}
      </summary>
      <div style="margin-top:10px">
        ${naamloos ? '' : '<p data-gsm style="font-size:13px;color:var(--txt2);margin:0 0 8px">Gsm-nummer laden…</p>'}
        ${merken ? `<div style="margin-bottom:8px">${merken}</div>` : ''}
        ${nietBevestigd}${samenvatting}${rijen}
        <button class="btn btn-pale btn-sm" style="margin-top:10px;width:100%" onclick="modalGebruikerNaam('${u.uid}')">${icI(IC.edit)} Naam wijzigen</button>
        ${!naamloos && (d.ube || {})[u.uid] ? `<button data-gsm-knop class="btn btn-pale btn-sm" style="display:none;margin-top:8px;width:100%" onclick="modalGebruikerGsm('${jsq(u.uid)}')"></button>` : ''}
      </div>
    </details>`;
  });
  // De naamlozen samen onderaan, in één uitklapper. `kaarten` volgt de volgorde van `lijst`, dus de
  // twee lijstjes hieronder blijven allebei gesorteerd zoals de schakelaar het vraagt.
  const gewoon = kaarten.filter((_, i) => !isNaamloos(lijst[i]));
  const naamloosKaarten = kaarten.filter((_, i) => isNaamloos(lijst[i]));
  const noot = d.ubeGelukt ? '' :
    `<div class="card" style="margin-bottom:12px;border-left:3px solid var(--org)"><p style="font-size:13px;color:var(--txt2);margin:0">De gebruikersindex kon niet gelezen worden, dus deze lijst toont <b>enkel wie bij minstens één ploeg zit</b>. Accounts zonder ploeg ontbreken.</p></div>`;
  const naamloosBlok = naamloosKaarten.length ? `<details class="nudge nudge-fold allusers-naamloos" style="margin-bottom:12px">
    <summary>${icI(IC.eye)} <b>${naamloosKaarten.length} zonder naam</b></summary>
    <div class="nudge-body"><p style="font-size:12px;color:var(--txt2);margin:0 0 10px">Accounts zonder naam én zonder e-mailadres: gasten die een wedstrijd volgden via een gastlink, en mensen die zich registreerden maar nooit verder geraakten. Eén per toestel, dus bij een club waar veel ouders live meekijken loopt dat op.</p>${naamloosKaarten.join('')}</div>
  </details>` : '';
  return noot + (gewoon.length ? gewoon.join('') : (naamloosKaarten.length ? '' : '<p style="text-align:center;color:var(--txt2)">Nog geen gebruikers.</p>')) + naamloosBlok;
}

// ===================== DE NAAM VAN EEN GEBRUIKER RECHTZETTEN (eigenaar) =====================
// Tim, 27-09-2026. Namen komen uit de accountindex, en die vult de gebruiker zélf in bij het
// registreren — daar staat geregeld een roepnaam, een half adres of niets. Als eigenaar kan je dat nu
// rechtzetten voor je eigen overzicht.
//
// EEN APARTE TAK, want de accountindex is niet te overschrijven: de regels laten daar enkel de
// gebruiker zelf toe, en met goede reden (hij bindt het e-mailadres aan het token). `userNames/<uid>`
// is dus een laagje ernaast: jij schrijft, en bij het tonen wint het van de index.
//
// WAT HET NIET DOET: het verandert niets aan de naam die de gebruiker zelf in zijn profiel ziet, en
// niets aan de ledenlijst van een ploeg — die leest `memberInfo`. Het is jouw notitie bij zijn
// account, geen hernoeming.
function modalGebruikerNaam(uid) {
  if (!isOwner || !fbdb || !uid) return;
  const d = _allUsersData || {};
  const huidig = ((d.userNames || {})[uid] || '').trim();
  const uitIndex = (((d.ube || {})[uid] || {}).name || '').trim();
  openModal(`<h3>${icI(IC.edit)} Naam wijzigen</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">Zoals hij in <b>Alle gebruikers</b> getoond wordt. ${uitIndex ? `Hij registreerde zich als <b>${esc(uitIndex)}</b>.` : 'Hij vulde zelf geen naam in.'}</p>
    <div class="fg"><label>Naam</label><input id="gn-naam" type="text" value="${esc(huidig || uitIndex)}" placeholder="Voornaam Naam" autocomplete="off"></div>
    <p style="font-size:12px;color:var(--txt2);margin:0 0 10px">Dit verandert niets aan wat de gebruiker zelf in zijn profiel ziet, en niets aan de ledenlijst van een ploeg. Het is jouw naam bij dit account.</p>
    <button class="btn btn-green" onclick="bewaarGebruikerNaam('${uid}')">${icI(IC.check)} Bewaren</button>
    ${huidig ? `<button class="btn btn-pale" style="margin-top:8px" onclick="bewaarGebruikerNaam('${uid}', true)">${icI(IC.undo)} Terug naar zijn eigen naam</button>` : ''}
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
  setTimeout(() => { const i = document.getElementById('gn-naam'); if (i) { i.focus(); i.select(); } }, 50);
}
async function bewaarGebruikerNaam(uid, wissen) {
  if (!isOwner || !fbdb || !uid) return;
  const naam = wissen ? '' : ((document.getElementById('gn-naam') || {}).value || '').trim();
  if (!wissen && !naam) { showToast('Geef een naam in.', 'err'); return; }
  try {
    await fbdb.ref('userNames/' + uid).set(naam || null);
    // OOK METEEN IN DE LEDENLIJST VAN ZIJN PLOEGEN (Tim, 27-09-2026: "ja ik wil dat ook"). Een
    // ploegbeheerder leest `memberInfo`, niet deze tak — en hij mag deze tak ook niet lezen, want dan
    // kon iedereen met een account de namen van de hele app opvragen. Daarom duwen we de naam hier
    // naar de plek waar zijn lijst toch al kijkt. De eigenaar mag daar schrijven (zie de regels op
    // memberInfo/$teamId), dus dit vraagt geen enkel extra recht.
    // Blijft staan bij zijn volgende aanmelding: writeMemberInfo leest sindsdien eerst `userNames`.
    // Wis je de naam, dan zetten we terug wat hij zélf bij het registreren invulde.
    const vanRegistratie = ((( _allUsersData || {}).ube || {})[uid] || {}).name || '';
    const teZetten = naam || vanRegistratie;
    const zijnPloegen = ((_allUsersData || {}).ploegen || []).filter(p => (p.members || {})[uid]);
    let mislukt = 0;
    for (const p of zijnPloegen) {
      try { await fbdb.ref('memberInfo/' + p.tid + '/' + uid + '/name').set(teZetten); }
      catch (e) { mislukt++; }
      const mi = ((_allUsersData.miAlle || {})[p.tid] || {})[uid];
      if (mi) mi.name = teZetten;
    }
    if (_allUsersData) {
      _allUsersData.userNames = _allUsersData.userNames || {};
      if (naam) _allUsersData.userNames[uid] = naam; else delete _allUsersData.userNames[uid];
    }
    // "Nu online" haalt die namen één keer op en houdt ze bij; zonder dit zag je daar tot de volgende
    // app-start nog de oude naam staan.
    _onlineEigenNamen = null;
    closeModal(); allUsersTeken();
    const waar = zijnPloegen.length ? ` Ook in de ledenlijst van ${zijnPloegen.length === 1 ? 'zijn ploeg' : 'zijn ' + zijnPloegen.length + ' ploegen'}.` : '';
    if (mislukt) showToast(`Naam aangepast, maar bij ${mislukt} ${mislukt === 1 ? 'ploeg' : 'ploegen'} lukte het niet — daar staat nog de oude.`, 'err');
    else showToast((naam ? 'Naam aangepast.' : 'Zijn eigen naam staat er weer.') + waar, 'ok');
  } catch (e) {
    // Meestal: de regels voor deze tak staan nog niet gepubliceerd. Zeg dat in gewone woorden.
    showToast('Opslaan lukt nog niet. Waarschijnlijk staan de nieuwe regels nog niet live.', 'err');
  }
}
// Filtert de secties op naam/e-mail; een matchende sectie klapt open, de rest verdwijnt.
function filterAllUsersView(q) {
  const query = (q || '').trim().toLowerCase();
  let raakInNaamloos = false;
  document.querySelectorAll('.allusers-team').forEach(sec => {
    const isMatch = !query || (sec.getAttribute('data-search') || '').includes(query);
    sec.style.display = isMatch ? '' : 'none';
    if (query && isMatch) {
      sec.open = true;
      if (sec.closest('.allusers-naamloos')) raakInNaamloos = true;
    }
  });
  // Zit de gezochte persoon in het hoekje "zonder naam", dan moet dat open — anders zoek je iemand
  // en krijg je een leeg scherm terwijl hij er wel degelijk staat. Zonder zoekterm gaat het weer dicht.
  const vouw = document.querySelector('.allusers-naamloos');
  if (vouw) { vouw.style.display = (query && !raakInNaamloos) ? 'none' : ''; if (query) vouw.open = raakInNaamloos; else vouw.open = false; }
}
// ===================== NU ONLINE (view) =====================
// Het overzicht waar Tim naar vroeg (29-08-2026): hoeveel mensen hebben de app nu open, en hoeveel
// van hen volgen een wedstrijd. Leest de aanwezigheidstak die core.js bijhoudt (zie daar voor het
// hoe en waarom) en beweegt live mee zolang dit scherm open staat.
//
// EERLIJK OVER WAT HET IS: een benadering. Een toestel dat afgezet wordt verdwijnt pas wanneer de
// server de dode verbinding opmerkt (tot ongeveer een minuut), en een telefoon die in de broekzak
// verdwijnt kan de verbinding laten vallen terwijl de persoon nog aan het kijken is. Daarom staat
// die uitleg ook op het scherm zelf en niet enkel hier.
let _onlineRef = null;        // actieve listener op de presence-tak
let _onlineLaatste = null;    // laatste snapshot, om te kunnen hertekenen zonder nieuw event
let _onlineTimer = null;      // hertekenen zodat verlopen briefjes vanzelf uit het beeld gaan
let _onlineNamen = null;      // uid -> {name, email}, eenmalig uit de gebruikersindex
let _onlineEigenNamen = null; // uid -> naam die de eigenaar rechtzette; wint van de index hierboven
let _onlineTeamInfo = {};     // teamId -> {naam, club}
let _onlineMatchNaam = {};    // teamId/matchId -> tegenstander
function renderOnline() {
  if (!isOwner) return `<div class="hdr"><button class="back" onclick="terug('beheer')">‹</button><h1>Nu online</h1></div>
    <div class="content"><p style="text-align:center;color:var(--txt2)">Geen toegang.</p></div>`;
  setTimeout(startOnlineWatch, 0);
  return `<div class="hdr"><button class="back" onclick="terug('beheer')">‹</button><h1>${icI(IC.eye)} Nu online</h1></div>
  <div class="content">${beheerGebruikTabs('online')}<div id="online-content"><div class="empty"><div class="ei">${IC.timer}</div><p>Laden...</p></div></div></div>`;
}
function stopOnlineWatch() {
  if (_onlineRef) { try { _onlineRef.off('value'); } catch (e) {} _onlineRef = null; }
  if (_onlineTimer) { clearInterval(_onlineTimer); _onlineTimer = null; }
  _onlineLaatste = null;
}
async function startOnlineWatch() {
  if (!isOwner || !fbdb) return;
  stopOnlineWatch();
  // Namen komen uit de gebruikersindex — dezelfde bron als "Alle gebruikers", en de enige plaats
  // waar naam en uid samen staan. In de aanwezigheidstak zelf staat bewust geen naam.
  if (!_onlineNamen) {
    try { _onlineNamen = (await fbOnce(fbdb.ref('usersByEmail'))).val() || {}; } catch (e) { _onlineNamen = {}; }
  }
  // EN DE NAMEN DIE JIJ RECHTZETTE (Tim, 27-09-2026: "hier staat nog altijd de naam zoals hij is
  // ingegeven"). Dit scherm las enkel de accountindex, en daarin staat wat iemand zelf invulde — bij
  // de een een roepnaam, bij de ander gewoon zijn e-mailadres. Zelfde voorrang als bij Alle
  // gebruikers, zie modalGebruikerNaam. Stil bij een fout: dan blijft het zoals het was.
  if (!_onlineEigenNamen) {
    try { _onlineEigenNamen = (await fbOnce(fbdb.ref('userNames'))).val() || {}; } catch (e) { _onlineEigenNamen = {}; }
  }
  if (view !== 'online') return;   // intussen weggeklikt
  _onlineRef = fbdb.ref('presence');
  _onlineRef.on('value',
    s => { _onlineLaatste = s.val() || {}; tekenOnline(); },
    () => {
      const el = document.getElementById('online-content');
      if (el) el.innerHTML = `<div class="card"><p style="margin:0;color:var(--txt2);font-size:14px">Dit overzicht is nog niet beschikbaar. De beveiligingsregels met de aanwezigheidstak moeten eerst gepubliceerd worden in de Firebase-console.</p></div>`;
    });
  // Een briefje verloopt zonder dat de databank iets stuurt (toestel hard afgezet). Zonder deze
  // klok zou zo iemand tot de volgende wijziging in het beeld blijven staan.
  _onlineTimer = setInterval(() => { if (view === 'online') tekenOnline(); }, 30000);
}
// Ploegnaam en tegenstander erbij halen voor wat er nú in beeld staat — gericht, dus niet de hele
// ploegenboom (daar hangen alle wedstrijden van alle seizoenen aan). Eén keer per ploeg/wedstrijd;
// zodra er iets nieuws binnen is, wordt er opnieuw getekend.
async function vulOnlineNamen(teamIds, matchSleutels) {
  let iets = false;
  await Promise.all([
    ...teamIds.map(async tid => {
      if (_onlineTeamInfo[tid]) return;
      try {
        const info = (await fbOnce(fbdb.ref('teams/' + tid + '/info'))).val() || {};
        _onlineTeamInfo[tid] = { naam: info.name || tid, club: info.clubName || '' };
        iets = true;
      } catch (e) {}
    }),
    ...matchSleutels.map(async sleutel => {
      if (_onlineMatchNaam[sleutel]) return;
      const [tid, mid] = sleutel.split('/');
      try {
        const opp = (await fbOnce(fbdb.ref('teams/' + tid + '/matches/' + mid + '/opponent'))).val();
        _onlineMatchNaam[sleutel] = opp || '—';
        iets = true;
      } catch (e) {}
    }),
  ]);
  if (iets && view === 'online') tekenOnline();
}
function tekenOnline() {
  const el = document.getElementById('online-content');
  if (!el || !_onlineLaatste) return;
  const grens = presenceNu() - PRESENCE_VERS_MS;
  const alles = _onlineLaatste;
  // Per ploeg één regel per PERSOON (niet per toestel): twee tabbladen of een net herladen pagina
  // zijn één mens. Van zijn briefjes telt het meest sprekende: een geopende wedstrijd wint.
  const perPloeg = {};
  let totaal = 0, totaalWedstrijd = 0, totaalLive = 0;
  const teTonenTeams = [], teTonenMatches = [];
  for (const tid in alles) {
    const personen = [];
    for (const uid in (alles[tid] || {})) {
      // Welk briefje spreekt het meest? Een lopende wedstrijd wint van een geopende wedstrijd, en
      // die wint van "gewoon in de app". Pas bij gelijke stand telt het nieuwste. Zonder die
      // rangorde zei een tweede tabblad dat net ververst was "in de app" over iemand die op zijn
      // eerste tabblad de wedstrijd aan het volgen is.
      const gewicht = s => (s.l ? 4 : 0) + (s.m ? 2 : 0);
      let beste = null;
      for (const sid in (alles[tid][uid] || {})) {
        const s = alles[tid][uid][sid] || {};
        if (!(Number(s.t) > grens)) continue;
        if (!beste || gewicht(s) > gewicht(beste) ||
            (gewicht(s) === gewicht(beste) && Number(s.t) > Number(beste.t))) beste = s;
      }
      if (!beste) continue;
      personen.push({ uid, s: beste });
      totaal++;
      if (beste.m) { totaalWedstrijd++; teTonenMatches.push(tid + '/' + beste.m); }
      if (beste.l) totaalLive++;
    }
    if (!personen.length) continue;
    perPloeg[tid] = personen;
    if (tid !== PRESENCE_GEEN_PLOEG) teTonenTeams.push(tid);
  }
  vulOnlineNamen(teTonenTeams, teTonenMatches);

  if (!totaal) {
    el.innerHTML = `<div class="card" style="text-align:center">
      <p style="margin:0;font-size:15px">Er heeft op dit moment niemand de app open.</p>
      <p style="margin:8px 0 0;color:var(--txt2);font-size:13px">Dit scherm beweegt vanzelf mee zodra iemand de app opent.</p>
    </div>${onlineVoetnoot()}`;
    return;
  }
  const kop = `<div class="card" style="display:flex;gap:10px;text-align:center">
    <div style="flex:1">
      <div style="font-size:30px;font-weight:800;line-height:1.1">${totaal}</div>
      <div style="font-size:12px;color:var(--txt2)">${totaal === 1 ? 'persoon heeft' : 'mensen hebben'} de app open</div>
    </div>
    <div style="flex:1;border-left:1px solid var(--bdr)">
      <div style="font-size:30px;font-weight:800;line-height:1.1;color:${totaalWedstrijd ? 'var(--grn2)' : 'inherit'}">${totaalWedstrijd}</div>
      <div style="font-size:12px;color:var(--txt2)">${totaalWedstrijd === 1 ? 'volgt' : 'volgen'} een wedstrijd${totaalLive ? ` <span style="color:var(--grn2)">(${totaalLive} live bezig)</span>` : ''}</div>
    </div>
  </div>`;

  const rolBadge = r => r === 'admin' ? `<span class="ts-role admin">${icI(IC.edit)} Beheerder</span>`
    : r === 'guest' ? `<span class="ts-role viewer">${icI(IC.eye)} Gast</span>`
    : `<span class="ts-role viewer">${icI(IC.eye)} Kijker</span>`;
  const secties = Object.keys(perPloeg).sort((a, b) => {
    if (a === PRESENCE_GEEN_PLOEG) return 1;
    if (b === PRESENCE_GEEN_PLOEG) return -1;
    return perPloeg[b].length - perPloeg[a].length;
  }).map(tid => {
    const info = _onlineTeamInfo[tid] || {};
    const titel = tid === PRESENCE_GEEN_PLOEG
      ? 'Aangemeld, nog geen ploeg gekozen'
      : (info.club ? esc(info.club) + ' · ' : '') + esc(info.naam || tid);
    const rijen = perPloeg[tid].map(({ uid, s }) => {
      const acc = (_onlineNamen && _onlineNamen[uid]) || null;
      const eigen = ((_onlineEigenNamen && _onlineEigenNamen[uid]) || '').trim();
      const naam = s.r === 'guest' ? 'Meekijker met een uitnodigingscode'
        : (eigen || (acc && acc.name) || (acc && acc.email) || '(naam onbekend)');
      const opp = s.m ? _onlineMatchNaam[tid + '/' + s.m] : null;
      const bezig = !s.m ? 'in de app'
        : (s.l ? `${icI(IC.ball)} volgt de lopende wedstrijd${opp && opp !== '—' ? ' tegen ' + esc(opp) : ''}`
               : `bekijkt de wedstrijd${opp && opp !== '—' ? ' tegen ' + esc(opp) : ''}`);
      return `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--bdr)">
        <span style="flex:1;font-size:14px"><b>${esc(naam)}</b><br><small style="color:${s.l ? 'var(--grn2)' : 'var(--txt2)'}">${bezig}</small></span>
        ${rolBadge(s.r)}
      </div>`;
    }).join('');
    return `<div class="card" style="margin-bottom:12px">
      <div style="font-size:13px;font-weight:700;color:var(--txt2);text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px">${titel} <span style="font-weight:400;text-transform:none">(${perPloeg[tid].length})</span></div>
      ${rijen}
    </div>`;
  }).join('');
  el.innerHTML = kop + secties + onlineVoetnoot();
}
function onlineVoetnoot() {
  return `<p style="font-size:12px;color:var(--txt2);margin:14px 0 0">Een toestel verschijnt zodra de app geopend wordt en verdwijnt wanneer de verbinding wegvalt — dat merkt de databank tot ongeveer een minuut later. Een telefoon die in een broekzak verdwijnt of het bereik verliest, valt tijdelijk uit de lijst. Tel dit dus als een goede benadering, niet als een exact bezoekersaantal.</p>`;
}

// ===================== GEBRUIKSCIJFERS (view) =====================
// "Wordt de app gebruikt?" — alles wat dat beantwoordt op één plek: hoeveel mensen er nu online
// zijn, en over een dag, een week en een maand hoeveel verschillende bezoekers er waren en hoeveel
// bezoeken ze samen brachten. Voordien stonden die brokken op twee schermen: "Nu online" apart, en
// "vandaag/deze week actief" onderaan bij Alle gebruikers.
//
// ACCOUNTS EN GASTEN STAAN NAAST ELKAAR, NIET OPGETELD. Een gast is een ouder die via een link
// meekijkt; die krijgt bij elke installatie een nieuw wegwerp-account. Twee gasten kunnen dus
// dezelfde persoon zijn, en één gast die zijn app opnieuw installeert telt er twee. Dat getal zegt
// wel iets over hoe druk het is, maar niet hoeveel mensen het zijn — en daarom mag het nooit in
// hetzelfde getal terechtkomen als de accounts, waar één mens één account is.
//
// De cijfers komen uit de gebruikstak die core.js bijhoudt (zie daar voor het hoe en waarom).
const GEBRUIK_VENSTERS = [['Vandaag', 1], ['Laatste 7 dagen', 7], ['Laatste 30 dagen', 30]];
function renderGebruik() {
  if (!isOwner) return `<div class="hdr"><button class="back" onclick="terug('beheer')">‹</button><h1>Gebruikscijfers</h1></div>
    <div class="content"><p style="text-align:center;color:var(--txt2)">Geen toegang.</p></div>`;
  setTimeout(loadGebruikView, 0);
  return `<div class="hdr"><button class="back" onclick="terug('beheer')">‹</button><h1>${icI(IC.chart)} Gebruikscijfers</h1></div>
  <div class="content">${beheerGebruikTabs('gebruik')}<div id="gebruik-content"><div class="empty"><div class="ei">${IC.timer}</div><p>Laden...</p></div></div></div>`;
}
// Uit de ruwe gebruikstak halen wat één venster (het aantal dagen tot en met vandaag) opgeleverd
// heeft. De dagsleutels zijn 2026-08-29, dus ze vergelijken als tekst geeft dezelfde volgorde als
// vergelijken als datum — daar hangt de filter hieronder aan.
// IEDEREEN TELT HIER MEE, OOK DE EIGENAAR (Tim, 17-10-2026). Deze teller zegt hoeveel verschillende
// mensen de app openden, en daar is hij één account van de zoveel — dat vertekent niets. Enkel bij de
// DADEN hieronder valt hij weg, want daar kleurt hij wél elke lijn. Zie benIkDeEigenaar in core.js.
function telGebruik(ruw, dagen, nu) {
  const vanaf = gebruikDag(nu - (dagen - 1) * 86400000);
  const uit = { a: { mensen: new Set(), sessies: new Set() }, g: { mensen: new Set(), sessies: new Set() } };
  for (const dag in (ruw || {})) {
    if (dag < vanaf) continue;
    for (const soort in uit) {
      const tak = (ruw[dag] || {})[soort] || {};
      for (const uid in tak) {
        uit[soort].mensen.add(uid);
        // Eén sessie die over middernacht liep, staat op twee dagen met hetzelfde id: de Set houdt
        // er één van over, wat klopt zodra je over meer dan één dag kijkt.
        for (const sid in (tak[uid] || {})) uit[soort].sessies.add(sid);
      }
    }
  }
  return uit;
}
// Uit de dadentak halen wat één venster opgeleverd heeft. Twee antwoorden tegelijk, uit dezelfde
// lezing: hoeveel verschillende MENSEN deden elke daad, en hoeveel verschillende mensen waren er per
// PLOEG actief (welke daad dan ook). Overal Sets over uid's — er wordt nooit iets opgeteld, zodat
// twee toestellen van dezelfde persoon niet als twee mensen tellen.
// De dagsleutels zijn 2026-10-17, dus als tekst vergelijken geeft dezelfde volgorde als als datum.
// De rollen van hoog naar laag, zodat iemand die beheerder is van de ene ploeg en kijker van de
// andere, als het hoogste telt wat hij is. Zie gebruikRol in core.js voor de letters.
const ROL_RANG = { e: 5, c: 4, b: 3, k: 2, g: 1 };
// TELT DE EIGENAAR MEE IN DEZE PLOEG? Enkel waar hij zelf ploegbeheerder is (Tim, 28-10-2026). Dit
// scherm is er enkel voor de eigenaar, dus `userTeams` is die van hem. Zijn briefjes van vóór v2.13.1
// voor andere ploegen blijven er staan, maar tellen zo niet mee.
function eigenaarTeltIn(ploegId) { return (userTeams || {})[ploegId] === 'admin'; }
const ROL_WOORD = { e: 'Eigenaar', c: 'Clubbeheerders', b: 'Ploegbeheerders', k: 'Kijkers', g: 'Gasten' };
// `magPloeg` (v2.20.0) zegt of een ploeg meetelt — zo filtert de clubkiezer álles wat hieruit komt,
// zonder dat er iets extra gemeten moest worden. Niet meegegeven = alles telt mee.
function telDaden(ruw, dagen, nu, negeer, magPloeg) {
  const vanaf = gebruikDag(nu - (dagen - 1) * 86400000);
  const perDaad = {}, perPloeg = {}, rolVan = {}, dagenVan = {};
  const mag = magPloeg || (() => true);
  for (const daad in DADEN) perDaad[daad] = new Set();
  for (const dag in (ruw || {})) {
    if (dag < vanaf) continue;
    for (const daad in (ruw[dag] || {})) {
      for (const ploeg in (ruw[dag][daad] || {})) {
        if (!mag(ploeg)) continue;        // buiten de gekozen club
        for (const uid in (ruw[dag][daad][ploeg] || {})) {
          // De eigenaar telt enkel mee in een ploeg waar hijzelf beheerder is, en dan als ploegbeheerder.
          const eigenaar = uid === negeer;
          if (eigenaar && !eigenaarTeltIn(ploeg)) continue;
          if (perDaad[daad]) perDaad[daad].add(uid);
          // De naam komt uit het briefje zelf, zodat het overzicht ook ploegen kan tonen waar de
          // eigenaar niet in zit. Het laatst gelezen briefje wint — bij een hernoemde ploeg zie je
          // dus de nieuwste naam, wat is wat je wil.
          const p = perPloeg[ploeg] || (perPloeg[ploeg] = { naam: '', mensen: new Set(), laatst: '' });
          const b = ruw[dag][daad][ploeg][uid] || {};
          if (b.n) p.naam = b.n;
          p.mensen.add(uid);
          // De laatste dag waarop deze ploeg iets deed. Dagsleutels zijn 2026-10-17, dus als tekst
          // vergelijken geeft dezelfde volgorde als als datum.
          if (dag > p.laatst) p.laatst = dag;
          // ROL PER PERSOON, EN HET HOOGSTE WAT HIJ IS (v2.17.0). Iemand kan beheerder zijn van de ene
          // ploeg en kijker van de andere; hem bij allebei tellen zou meer mensen geven dan er zijn.
          const rang = ROL_RANG[eigenaar ? 'b' : b.r] || 0;   // oude briefjes van de eigenaar dragen nog 'e'
          if (rang > (rolVan[uid] || 0)) rolVan[uid] = rang;
          // Op hoeveel verschillende DAGEN was deze persoon actief? Dat zegt of iemand één keer
          // binnenkeek of de app echt gebruikt.
          (dagenVan[uid] || (dagenVan[uid] = new Set())).add(dag);
        }
      }
    }
  }
  // De rollen pas hier omzetten naar lijstjes: tijdens de lus staat enkel het hoogste getal vast.
  const perRol = {};
  for (const letter in ROL_RANG) perRol[letter] = new Set();
  for (const uid in rolVan) {
    const letter = Object.keys(ROL_RANG).find(l => ROL_RANG[l] === rolVan[uid]);
    if (letter) perRol[letter].add(uid);
  }
  // Hoe vaak komt iemand terug: één dag, een paar dagen, of bijna elke week.
  const terug = { een: 0, paar: 0, vaak: 0 };
  for (const uid in dagenVan) {
    const n = dagenVan[uid].size;
    if (n >= 5) terug.vaak++; else if (n >= 2) terug.paar++; else terug.een++;
  }
  return { perDaad, perPloeg, perRol, terug, dagenVan };
}
// ---- De grafiek: evolutie per dag of per maand (v2.13.0) ----
// Tim: "kan je dat ook niet in een grafiekje of zo weergeven, evolutie per dag of per maand". Een
// tabel met drie vensters zegt hoeveel, niet of het stijgt of zakt — en die laatste vraag is de hele
// reden dat dit gemeten wordt.
//
// EEN DAG ZONDER IEMAND IS EEN LEGE PLEK, GEEN ONTBREKENDE BALK. Daarom worden alle dagen van het
// venster opgevuld; zonder dat schuiven drukke dagen tegen elkaar en lijkt elke week even druk.
// TWEE TONEN IN ÉÉN BALK en niet twee balken naast elkaar: de vraag is niet "hoeveel van elk" maar
// "hoeveel van de mensen die er waren, deden ook iets" — dat lees je binnen één balk af.
let _gebruikClub = '';                 // '' = alle clubs, anders een clubId (v2.20.0)
function zetGebruikClub(cid) { if (cid !== _gebruikClub) { _gebruikClub = cid; _geschiedenis = null; loadGebruikView(); } }
let _gebruikEenheid = 'dag';           // 'dag' (30 dagen) of 'maand' (12 maanden)
let _gebruikRuim = null;               // de ruimere lezing voor de maandweergave, één keer per bezoek
function zetGebruikEenheid(e) { if (e !== _gebruikEenheid) { _gebruikEenheid = e; loadGebruikView(); } }
function gebruikMaand(iso) { return String(iso || '').slice(0, 7); }
function maandLabel(ym) {
  const M = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  return M[Number(String(ym).slice(5, 7)) - 1] || ym;
}
function gebruikReeks(ruw, eenheid, nu, negeer, magPloeg) {
  const mag = magPloeg || (() => true);
  const vakken = [], index = {};
  const maak = (sleutel, label) => { const v = { sleutel, label, mensen: new Set() }; vakken.push(v); index[sleutel] = v; return v; };
  if (eenheid === 'maand') {
    const d = new Date(nu);
    for (let i = 11; i >= 0; i--) {
      const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
      const s = m.getFullYear() + '-' + String(m.getMonth() + 1).padStart(2, '0');
      maak(s, maandLabel(s));
    }
  } else {
    for (let i = GEBRUIK_DAGEN - 1; i >= 0; i--) {
      const s = gebruikDag(nu - i * 86400000);
      maak(s, s.slice(8));
    }
  }
  for (const dag in (ruw || {})) {
    const v = index[eenheid === 'maand' ? gebruikMaand(dag) : dag];
    if (!v) continue;
    for (const daad in (ruw[dag] || {})) {
      for (const ploeg in (ruw[dag][daad] || {})) {
        if (!mag(ploeg)) continue;        // buiten de gekozen club
        for (const uid in (ruw[dag][daad][ploeg] || {})) {
          if (uid === negeer && !eigenaarTeltIn(ploeg)) continue;   // zie telDaden
          v.mensen.add(uid);
        }
      }
    }
  }
  return vakken.map(v => ({ label: v.label, mensen: v.mensen.size }));
}
// De balkjes als gewone SVG — geen bibliotheek, geen bouwstap, zoals overal in deze app. De breedte
// volgt het kader (viewBox), dus het schaalt mee op elke telefoon.
function gebruikGrafiekHtml(reeks) {
  const top = Math.max(1, ...reeks.map(v => v.mensen));
  const B = 300, H = 76, gap = reeks.length > 20 ? 1.2 : 3;
  const bw = (B - gap * (reeks.length - 1)) / reeks.length;
  const y = n => H - (n / top) * H;
  const balken = reeks.map((v, i) => {
    const x = i * (bw + gap);
    // Een lege plek krijgt een dun streepje op de grondlijn: zo zie je dát er een dag is, zonder dat
    // het op één persoon lijkt.
    if (!v.mensen) return `<rect x="${x.toFixed(2)}" y="${H - 0.6}" width="${bw.toFixed(2)}" height="0.6" fill="var(--bdr)"/>`;
    const hTot = H - y(v.mensen), hWerk = v.werk ? H - y(v.werk) : 0;
    // Optionele middelste laag (enkel de wedstrijdgeschiedenis): tussen "alles" en "live".
    const hMid = v.midden ? H - y(v.midden) : 0;
    return `<rect x="${x.toFixed(2)}" y="${y(v.mensen).toFixed(2)}" width="${bw.toFixed(2)}" height="${hTot.toFixed(2)}" fill="var(--grn2)" opacity=".35"/>`
      + (hMid ? `<rect x="${x.toFixed(2)}" y="${(H - hMid).toFixed(2)}" width="${bw.toFixed(2)}" height="${hMid.toFixed(2)}" fill="var(--grn2)" opacity=".7"/>` : '')
      + (hWerk ?`<rect x="${x.toFixed(2)}" y="${(H - hWerk).toFixed(2)}" width="${bw.toFixed(2)}" height="${hWerk.toFixed(2)}" fill="var(--grn)"/>` : '');
  }).join('');
  // Niet elk label passen: om de zoveel balken één, anders lopen de cijfers over elkaar.
  const om = Math.ceil(reeks.length / 8);
  const labels = reeks.map((v, i) => (i % om === 0 || i === reeks.length - 1)
    ? `<text x="${(i * (bw + gap) + bw / 2).toFixed(2)}" y="${H + 9}" text-anchor="middle" font-size="7" fill="var(--txt2)">${esc(v.label)}</text>` : '').join('');
  return `<div style="display:flex;align-items:flex-start;gap:8px">
      <div style="font-size:11px;color:var(--txt2);min-width:16px;text-align:right;line-height:1">${top}<div style="margin-top:${H - 14}px">0</div></div>
      <svg viewBox="0 -2 ${B} ${H + 14}" style="flex:1;min-width:0;height:96px" preserveAspectRatio="none" aria-hidden="true">${balken}${labels}</svg>
    </div>`;
}
// Hoeveel mensen hebben op dit moment de app open? Eén momentopname (het scherm "Nu online" luistert
// live mee; hier volstaat een enkele lezing). Telt PERSONEN: twee tabbladen zijn één mens.
// Ook hier telt iedereen mee, de eigenaar inbegrepen: dit is een momentopname van wie er nú zit, en
// dat is een feit — hij staat er op dat moment zelf bij. Zelfde grens als bij telGebruik hierboven.
function telNuOnline(alles) {
  const grens = presenceNu() - PRESENCE_VERS_MS;
  const mensen = new Set();
  for (const tid in (alles || {})) {
    for (const uid in (alles[tid] || {})) {
      for (const sid in (alles[tid][uid] || {})) {
        if (Number(((alles[tid][uid] || {})[sid] || {}).t) > grens) { mensen.add(uid); break; }
      }
    }
  }
  return mensen.size;
}
// ---- DE ECHTE GESCHIEDENIS: DE WEDSTRIJDEN ZELF (v2.17.2) ----
// Tim: "kan je de historische gegevens daar ook in steken als die er zijn." De tellers op dit scherm
// beginnen pas bij hun eigen publicatie, maar de WEDSTRIJDEN staan er al sinds de app bestaat. En ze
// zeggen eigenlijk meer: een ploeg die twintig wedstrijden invoerde, gebruikt de app — hoe vaak
// iemand ze opendeed is daar maar een afgeleide van.
//
// ACHTER EEN KNOP, want dit is een ZWARE lezing: de wedstrijden van élke ploeg van élke club, en dat
// is bij Tims cijfers al gauw een paar MB. Dat hoort niet bij elk bezoek aan dit scherm te gebeuren.
// Bewust lichter dan clubExportOphalen: enkel de matches-tak, niet de hele ploeg (daar hangen de
// kernen aan, en die hebben we hier niet nodig).
let _geschiedenis = null;      // null = nog niet opgehaald
let _geschiedenisBezig = false;
let _geschiedenisFout = '';
const GESCH_MAANDEN = 24;      // hoe ver de grafiek terugkijkt
async function gebruikGeschiedenisOphalen() {
  if (_geschiedenisBezig || !isOwner || !fbdb) return;
  _geschiedenisBezig = true; _geschiedenisFout = '';
  loadGebruikView();
  try {
    const clubs = (await fbOnce(fbdb.ref('clubs'))).val() || {};
    const tids = new Set();
    // Enkel de gekozen club, als er een gekozen is (v2.20.0). Scheelt meteen ook een hoop lezen: bij
    // één club van dertien ploegen haal je niet de wedstrijden van alle andere clubs binnen.
    Object.entries(clubs).forEach(([cid, c]) => {
      if (_gebruikClub && cid !== _gebruikClub) return;
      Object.keys((c && c.teams) || {}).forEach(t => tids.add(t));
    });
    const perPloeg = {}, perMaand = {};
    for (const tid of tids) {
      let wed = {};
      // ÉÉN PLOEG MAG DE REST NIET MEESLEUREN. Het ging hier eerst enkel om een leesfout, maar de
      // verwerking hieronder kan óók struikelen over een wedstrijd met een rare vorm — en dan was
      // het hele overzicht weg in plaats van één ploeg. Vandaar dat de verwerking mee in deze try zit.
      try {
        wed = (await fbOnce(fbdb.ref('teams/' + tid + '/matches'))).val() || {};
      } catch (e) { continue; }   // geen leesrecht of leesfout: die ploeg valt weg, de rest niet
      try {
      // DOOR cloudWedstrijdVeilig, ALTIJD (v2.17.3 — hier ging het mis: "m.quarters is not
      // iterable"). Firebase bewaart geen lege lijst, dus een wedstrijd die je enkel afsloot komt
      // terug ZONDER quarters, en een lijst met gaten komt terug als object. getGameTimeMs doet
      // `for (const q of m.quarters)` en loopt daarop stuk. De gewone weg vangt dat op in
      // applyCloudMatch; wie rechtstreeks leest, moet het zelf doen. Zie de uitleg bij die functie —
      // daar staat exact dit geval beschreven, en ik ben er alsnog ingetrapt.
      Object.values(wed).filter(Boolean).map(cloudWedstrijdVeilig).forEach(m => {
        if (!m.date || m.tournamentId) return;   // zonder datum valt er niets te plaatsen; tornooien apart
        const p = perPloeg[tid] || (perPloeg[tid] = { naam: m.teamName || '', n: 0, live: 0, opst: 0, eerste: '', laatste: '' });
        if (m.teamName) p.naam = m.teamName;
        if (m.status !== 'done') return;         // enkel wat écht gespeeld is
        p.n++;
        const live = echtLiveGevolgd(m);
        if (live) p.live++;
        // ENKEL DE OPSTELLING INGEGEVEN (Tim, 28-10-2026: "de app wordt ook gebruikt om de opstelling
        // in te geven, maar de wedstrijd niet live bij te houden, omdat dat voor de RBFA niet nodig is
        // om een uitslag te hebben"). Een ploeg zoals U9G stond zo op nul terwijl ze de app voor elke
        // wedstrijd gebruikt. Telt enkel wat NIET live gevolgd is, zodat de twee niet overlappen.
        const opst = !live && heeftOpstelling(m);
        if (opst) p.opst++;
        if (!p.eerste || m.date < p.eerste) p.eerste = m.date;
        if (m.date > p.laatste) p.laatste = m.date;
        const ym = String(m.date).slice(0, 7);
        const mnd = perMaand[ym] || (perMaand[ym] = { n: 0, live: 0, opst: 0 });
        mnd.n++; if (live) mnd.live++; if (opst) mnd.opst++;
      });
      } catch (e) { /* één ploeg met een onleesbare wedstrijd: de rest telt gewoon door */ }
    }
    _geschiedenis = { perPloeg, perMaand, ploegen: tids.size };
  } catch (e) {
    _geschiedenisFout = (e && e.message) || 'Het ophalen is niet gelukt.';
  } finally {
    _geschiedenisBezig = false;
    loadGebruikView();
  }
}
// ER WORDT NIETS MEER OPGERUIMD (v2.17.2, Tim: "waarom gegevens vergeten na X weken? Hou die
// gewoon"). Hier stond een opkuis die dagen ouder dan zes weken (bezoeken) of ruim een seizoen
// (daden) weggooide. Die voorzichtigheid hield geen steek toen ik de rekening maakte:
//   · bij vijftig gebruikers groeit de bezoekteller met een paar MB per jaar, de dadentak met minder,
//     tegenover een gratis limiet van een gigabyte — zelfs bij vijfhonderd gebruikers duurt het jaren;
//   · en het KOST niets bij het lezen, want elk scherm haalt enkel het venster op dat het toont
//     (orderByKey().startAt(...)). Meer bewaren maakt het ophalen dus niet zwaarder.
// Weggegooide gegevens komen nooit terug; een jaar later vergelijken wél. GEEN opkuis meer bijbouwen
// zonder Tim te vragen — dit is zijn beslissing van 17-10-2026.
//
// De functie blijft bestaan omdat loadGebruikView haar aanroept; ze doet enkel niets meer.
async function opkuisGebruik() { /* bewust leeg — zie de uitleg hierboven */ }
async function loadGebruikView() {
  const el = document.getElementById('gebruik-content');
  if (!el || !isOwner || !fbdb) return;
  const nu = presenceNu();
  // JOUW EIGEN GEBRUIK VALT UIT DE DADEN, MAAR NIET UIT DE TELLER BOVENAAN (Tim, 17-10-2026).
  // Bovenaan ben je één uniek account van de zoveel; in de drie blokken daaronder zou je elke lijn
  // kleuren. Sinds v2.13.1 schrijft de app je daden niet meer weg, maar die van daarvóór staan er nog
  // — en dit scherm draait per definitie bij jou. Zie benIkDeEigenaar in core.js.
  const negeer = (currentUser && currentUser.uid) || ownerUid || null;
  // Enkel de dagen die getoond worden ophalen. Zonder deze grens zou elk bezoek aan dit scherm de
  // hele geschiedenis binnentrekken.
  let ruw = null;
  try { ruw = (await fbOnce(fbdb.ref('usage').orderByKey().startAt(gebruikDag(nu - (GEBRUIK_DAGEN - 1) * 86400000)))).val() || {}; }
  catch (e) { ruw = null; }   // regels nog niet gepubliceerd → terugval op "laatst actief", zie onder
  // De dadentak apart (v2.13.0): dezelfde vensters, maar ze beantwoordt andere vragen — wat mensen
  // dóen, en welke ploegen actief zijn. Enkel het getoonde venster ophalen, net als hierboven.
  // Hoe ver terug? De tabellen kijken altijd dertig dagen; staat de grafiek op maanden, dan is er een
  // jaar nodig. Er wordt dus enkel méér opgehaald wanneer je daar zelf om vraagt.
  let daden = null;
  const vanafDag = gebruikDag(nu - (_gebruikEenheid === 'maand' ? 400 : GEBRUIK_DAGEN - 1) * 86400000);
  try { daden = (await fbOnce(fbdb.ref('daden').orderByKey().startAt(vanafDag))).val() || {}; }
  catch (e) { daden = null; }   // regels nog niet gepubliceerd → de blokken hieronder blijven weg
  // ---- PER CLUB (v2.20.0, Tim: "die gebruikscijfers zouden per club verdeeld moeten zijn, dus
  // bovenaan een selectievenster van de club") ----
  // De briefjes dragen de PLOEG, niet de club. Dat hoeft ook niet: de clublijst zegt welke ploeg bij
  // welke club hoort, en die lezing is klein. Daardoor werkt deze indeling meteen ook op alles wat er
  // al geteld is — er moest niets bijgemeten worden.
  let clubNaam = {}, ploegClub = {};
  try {
    const clubs = (await fbOnce(fbdb.ref('clubs'))).val() || {};
    Object.entries(clubs).forEach(([cid, c]) => {
      clubNaam[cid] = ((c && c.info && c.info.name) || cid);
      Object.keys((c && c.teams) || {}).forEach(tid => { ploegClub[tid] = cid; });
    });
  } catch (e) { clubNaam = {}; ploegClub = {}; }
  // Staat de gekozen club er niet meer (verwijderd, of geen leesrecht), val dan terug op alles —
  // anders staar je naar een leeg scherm zonder te weten waarom.
  if (_gebruikClub && !clubNaam[_gebruikClub]) _gebruikClub = '';
  const magPloeg = pid => !_gebruikClub || ploegClub[pid] === _gebruikClub;
  let online = null;
  try { online = telNuOnline((await fbOnce(fbdb.ref('presence'))).val() || {}); } catch (e) {}
  // DE NOEMER (v2.17.0, Tim: "kan er nog meer data en detail op die pagina?"). "18 actief" zegt weinig
  // zonder te weten of er 20 of 200 accounts zijn. usersByEmail is de lijst van iedereen die ooit met
  // een e-mailadres aanmeldde — dus precies "accounts", zonder de gasten. Mislukt de lezing, dan valt
  // die ene regel gewoon weg.
  let accounts = null;
  try { accounts = Object.keys((await fbOnce(fbdb.ref('usersByEmail'))).val() || {}).length; } catch (e) {}
  // Terugval: "laatst actief" bewaart per account het laatste bezoek. Voor het AANTAL BEZOEKERS in
  // een periode is dat even juist (wie deze week kwam, heeft een datum van deze week); voor sessies
  // en voor gasten kan het niets zeggen. Beter dan een leeg scherm zolang de regels niet live zijn.
  // ALTIJD LEZEN SINDS v2.17.1 (Tim: "kan je de historische gegevens daar ook in steken als die er
  // zijn"). Deze tak loopt terug tot v1.19.0 (augustus 2026) en is de ENIGE echte geschiedenis die de
  // app over haar gebruikers heeft: de sessieteller bewaart maar zes weken en de dadentak begint pas
  // vandaag. Eén getal per account, dus ook bij vijftig accounts is het een kleine lezing.
  try { _lastSeenVal = (await fbOnce(fbdb.ref('lastSeen'))).val() || {}; } catch (e) { _lastSeenVal = {}; }
  const lsTijden = ruw === null ? Object.values(_lastSeenVal).map(Number).filter(Boolean) : [];

  const kolTitel = (t, sub) => `<div style="font-size:11px;color:var(--txt2)">${sub}</div><div style="font-size:22px;font-weight:800;line-height:1.15">${t}</div>`;
  const rijen = GEBRUIK_VENSTERS.map(([label, dagen]) => {
    const vanafMs = new Date(nu - (dagen - 1) * 86400000).setHours(0, 0, 0, 0);
    const t = ruw === null ? null : telGebruik(ruw, dagen, nu);
    // De streep vóór de gastenkolom loopt door tot in de cijfers: zonder die scheiding leest een rij
    // als vier getallen op een hoop, en juist dat ze niet bij elkaar horen is hier het punt.
    const cel = (v, streep) => `<td style="text-align:center;padding:8px 2px;font-size:20px;font-weight:800${streep ? ';border-left:1px solid var(--bdr)' : ''}">${v}</td>`;
    const leeg = (streep) => `<td style="text-align:center;padding:8px 2px;font-size:16px;color:var(--txt2)${streep ? ';border-left:1px solid var(--bdr)' : ''}">—</td>`;
    return `<tr style="border-top:1px solid var(--bdr)">
      <td style="padding:8px 6px 8px 0;font-size:13px;color:var(--txt2)">${label}</td>
      ${t ? cel(t.a.mensen.size) : cel(lsTijden.filter(x => x >= vanafMs).length)}
      ${t ? cel(t.a.sessies.size) : leeg()}
      ${t ? cel(t.g.mensen.size, true) : leeg(true)}
      ${t ? cel(t.g.sessies.size) : leeg()}
    </tr>`;
  }).join('');

  const nogNiet = ruw === null ? `<div class="card" style="margin-bottom:12px">
    <p style="margin:0;font-size:14px">De sessieteller is nog niet beschikbaar: de beveiligingsregels met de gebruikstak moeten eerst gepubliceerd worden in de Firebase-console.</p>
    <p style="margin:8px 0 0;color:var(--txt2);font-size:13px">Zolang dat niet gebeurd is, staat hieronder wat er wél geweten is: hoeveel accounts de app in die periode nog openden. Sessies en gasten blijven leeg.</p>
  </div>` : '';

  // "18 actief" zegt weinig zonder te weten van hoeveel. Enkel tonen wanneer we de lijst konden
  // lezen én er iets te delen valt; anders staat er een breuk met een gat erin.
  const actiefMaand = ruw === null ? null : telGebruik(ruw, GEBRUIK_DAGEN, nu).a.mensen.size;
  const noemerRegel = (accounts && actiefMaand != null) ? `<p style="font-size:13px;color:var(--txt2);margin:10px 0 0;text-align:center">
    <b style="font-size:16px;color:var(--txt)">${actiefMaand}</b> van je <b>${accounts}</b> accounts ${actiefMaand === 1 ? 'was' : 'waren'} de laatste 30 dagen actief.</p>` : '';
  // De clubkiezer bovenaan. Enkel bij MEER dan één club: met één club is het een keuzelijst zonder
  // keuze, en die kost enkel plaats. Zelfde afweging als de ploegfilter in de wedstrijdenlijst.
  const clubIds = Object.keys(clubNaam).sort((a, b) => (clubNaam[a] || '').localeCompare(clubNaam[b] || '', 'nl'));
  const clubKiezer = clubIds.length > 1 ? `<div class="fg" style="margin:0 0 12px">
    <label>Club</label>
    <select onchange="zetGebruikClub(this.value)">
      <option value="" ${_gebruikClub ? '' : 'selected'}>Alle clubs</option>
      ${clubIds.map(cid => `<option value="${esc(cid)}" ${_gebruikClub === cid ? 'selected' : ''}>${esc(clubNaam[cid])}</option>`).join('')}
    </select></div>` : '';
  // WAT NIET PER CLUB TE SPLITSEN VALT, en waarom dat eerlijk moet staan: de bezoekersteller, "nu
  // online" en "laatst binnengekomen" komen uit takken die GEEN ploeg bijhouden (usage, presence,
  // lastSeen). Die cijfers onder een clubnaam tonen zou ze iets laten beweren wat ze niet weten.
  // Dus vallen ze weg zodra je een club kiest, met één regel die zegt waarom.
  const clubGekozen = !!_gebruikClub;
  const clubBeperking = clubGekozen ? `<div class="card" style="margin-bottom:12px">
    <p style="margin:0;font-size:13px;color:var(--txt2)">${icI(IC.warn)} <b>Bezoekers, nu online en 'laatst binnengekomen' staan hier niet.</b> Die tellingen houden geen ploeg bij, dus ze zijn niet per club te splitsen. Kies <b>Alle clubs</b> om ze te zien.</p>
  </div>` : '';
  const onlineKaart = `<div class="card" style="margin-bottom:12px;display:flex;align-items:center;gap:12px">
    <div style="text-align:center;min-width:64px">
      <div style="font-size:30px;font-weight:800;line-height:1.1;color:${online ? 'var(--grn2)' : 'inherit'}">${online === null ? '—' : online}</div>
      <div style="font-size:11px;color:var(--txt2)">nu online</div>
    </div>
    <div style="flex:1">
      <p style="margin:0 0 8px;font-size:13px;color:var(--txt2)">${online === null ? 'Kon niet gelezen worden.' : (online === 1 ? 'Eén persoon heeft de app op dit moment open.' : `${online} mensen hebben de app op dit moment open.`)}</p>
      <button class="btn btn-pale btn-sm" style="width:auto;margin:0" onclick="go('online')">${icI(IC.eye)} Wie zijn dat?</button>
    </div>
  </div>`;

  // ---- Wat mensen doen, en per ploeg (v2.13.0) ----
  // DE TRECHTER IS GEEN ECHTE TRECHTER, en dat moet op het scherm staan. Elk getal is "zoveel
  // verschillende mensen deden dit in deze periode"; het is niet gevolgd per persoon van stap naar
  // stap. Wie het zo leest, trekt de juiste conclusie ("van de 40 die de app openden, openden er 12
  // een wedstrijd") zonder te doen alsof we weten dat het dezelfde twaalf zijn.
  const daadTel = daden === null ? null : GEBRUIK_VENSTERS.map(([, dagen]) => telDaden(daden, dagen, nu, negeer, magPloeg));
  // ZEG HET WANNEER DE TAK NOG NIET LEESBAAR IS. Zonder deze kaart verdwijnen de twee blokken hieronder
  // gewoon, en dan lijkt de app stuk terwijl er enkel nog een regel gepubliceerd moet worden. Dit is
  // precies het geval dat zich voordoet zodra deze versie live staat en de regels nog niet.
  const daadNogNiet = daden !== null ? '' : `<div class="card" style="margin-top:20px">
    <p style="margin:0;font-size:14px">${icI(IC.warn)} <b>Wat mensen doen</b> en <b>Per ploeg</b> zijn nog niet beschikbaar: de beveiligingsregels met de dadentak moeten eerst gepubliceerd worden in de Firebase-console.</p>
    <p style="margin:8px 0 0;color:var(--txt2);font-size:13px">De app meet intussen wel al: zodra de regels live staan, verschijnen de cijfers vanaf die dag. Wat er vóór de publicatie gebeurde, is niet bewaard.</p>
  </div>`;
  // ÉÉN REGEL BLIJFT STAAN, de rest gaat in het uitklapblok onderaan (Tim, 17-10-2026: "zet al die
  // informatie in een inklapbaar iets, zodat dat niet het scherm vervuilt"). Déze mag niet weggevouwen
  // worden: zonder ze leest de kolom als een trechter waarin dezelfde mensen van stap naar stap gaan,
  // en dat dragen de cijfers niet. Een verkeerde conclusie is erger dan een regel ruis.
  const daadBlok = !daadTel ? '' : `<div class="sec" style="margin-top:20px">${icI(IC.log)} Wat mensen doen</div>
    <div class="card">
      <p style="margin:0 0 6px;font-size:11px;color:var(--txt2)">verschillende mensen per periode — geen trechter per persoon</p>
      <table style="width:100%;border-collapse:collapse">
        <thead><tr style="font-size:11px;color:var(--txt2)"><th></th>
          ${GEBRUIK_VENSTERS.map(([label]) => `<th style="font-weight:400;padding:0 2px 4px">${esc(label.replace('Laatste ', ''))}</th>`).join('')}
        </tr></thead>
        <tbody>${Object.keys(DADEN).map((daad, i) => `<tr style="border-top:1px solid var(--bdr)">
          <td style="padding:8px 6px 8px ${i === 0 ? '0' : '10px'};font-size:13px;color:var(--txt2)">${esc(DADEN[daad])}</td>
          ${daadTel.map(t => `<td style="text-align:center;padding:8px 2px;font-size:20px;font-weight:800">${t.perDaad[daad].size}</td>`).join('')}
        </tr>`).join('')}</tbody>
      </table>
    </div>
    </div>`;
  // De grafiek: hetzelfde cijfer, maar als verloop. Hier zie je of het stijgt of wegzakt.
  const reeks = !daadTel ? null : gebruikReeks(daden, _gebruikEenheid, nu, negeer, magPloeg);
  const knop = (e, lbl) => `<button class="btn ${_gebruikEenheid === e ? 'btn-green' : 'btn-pale'} btn-sm" style="width:auto;margin:0;padding:4px 12px" onclick="zetGebruikEenheid('${e}')">${lbl}</button>`;
  const grafiekBlok = !reeks ? '' : `<div class="sec" style="margin-top:20px">${icI(IC.chart)} Verloop</div>
    <div class="card">
      <div style="display:flex;gap:6px;margin-bottom:10px">${knop('dag', 'Per dag')}${knop('maand', 'Per maand')}</div>
      ${gebruikGrafiekHtml(reeks)}
      <div style="display:flex;gap:14px;margin-top:10px;font-size:11px;color:var(--txt2)">
        <span><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--grn2);opacity:.35;margin-right:4px"></span>actief</span>
      </div>
    </div>`;
  // NIEUW DEZE WEEK: wie er deze week was en de drie weken daarvóór niet. Berekend binnen de dertig
  // dagen die we toch al inlazen, dus zonder extra lezing. Pas zinvol wanneer er ook ouder gebruik te
  // zien is — anders is iederéén "nieuw" en zegt het getal niets. Vandaar de laatste voorwaarde.
  // ---- DE GESCHIEDENIS DIE ER WÉL IS (v2.17.1) ----
  // De sessieteller bewaart zes weken, de dadentak begint pas bij het publiceren van haar regels.
  // `lastSeen` loopt terug tot augustus 2026: één getal per account, het laatste moment dat hij de
  // app opende. Daarmee is wél te zien wie er afgehaakt is — en dat is precies de vraag die je bij
  // een piloot stelt. Geen namen op dit scherm: dat staat bij "Alle gebruikers".
  // Wie in de accountlijst staat maar nergens in lastSeen, heeft de app na het registreren nooit
  // geopend. Dat is een eigen groep en de interessantste van allemaal.
  const historieBlok = (() => {
    const tijden = Object.entries(_lastSeenVal || {}).filter(([uid]) => uid !== negeer)
      .map(([, t]) => Number(t)).filter(Boolean);
    if (!tijden.length) return '';
    const dag = 86400000;
    const groep = [
      ['Deze week', t => t >= nu - 7 * dag],
      ['Deze maand', t => t >= nu - 30 * dag && t < nu - 7 * dag],
      ['Eén tot drie maanden geleden', t => t >= nu - 92 * dag && t < nu - 30 * dag],
      ['Langer dan drie maanden geleden', t => t < nu - 92 * dag],
    ].map(([lbl, f]) => ({ lbl, n: tijden.filter(f).length })).filter(r => r.n);
    // De accounts die nergens in lastSeen staan: geregistreerd en nooit teruggekomen.
    const nooit = (accounts != null) ? Math.max(0, accounts - tijden.length - (negeer && (_lastSeenVal || {})[negeer] ? 1 : 0)) : 0;
    const tot = tijden.length + nooit;
    const rij = (lbl, n, rood) => `<div class="stat-row"><span style="flex:1${rood ? ';color:var(--rd)' : ''}">${lbl}</span><span style="font-weight:800;min-width:40px;text-align:right">${n}</span><span style="min-width:52px;text-align:right;color:var(--txt2);font-size:13px">${Math.round(n / tot * 100)}%</span></div>`;
    return `<div class="sec" style="margin-top:20px">${icI(IC.history)} Wanneer ze voor het laatst binnenkwamen</div>
    <div class="card">
      ${groep.map(r => rij(r.lbl, r.n, /Langer/.test(r.lbl))).join('')}
      ${nooit ? rij('Nooit geopend na het registreren', nooit, true) : ''}
    </div>
    <p style="font-size:12px;color:var(--txt2);margin:8px 0 0">Dit loopt terug tot <b>augustus 2026</b>, verder dan de tellers hierboven: die beginnen pas bij het publiceren van hun regels. Vanaf nu wordt er niets meer opgeruimd, dus die tellers groeien mee.</p>`;
  })();

  // De wedstrijdgeschiedenis: achter een knop, want het leest élke ploeg van élke club.
  const geschBlok = (() => {
    const kop = `<div class="sec" style="margin-top:20px">${icI(IC.calendar)} Wedstrijden per maand</div>`;
    if (_geschiedenisBezig) return kop + `<div class="card"><p style="margin:0;font-size:14px;color:var(--txt2)">${icI(IC.timer)} Bezig met ophalen…</p></div>`;
    if (!_geschiedenis) return kop + `<div class="card">
      <p style="margin:0 0 10px;font-size:13px;color:var(--txt2)">De tellers hierboven beginnen pas bij hun eigen publicatie. De <b>wedstrijden</b> staan er al sinds het begin — en die zeggen eigenlijk meer: een ploeg die twintig wedstrijden invoerde, gebruikt de app.</p>
      <p style="margin:0 0 10px;font-size:12px;color:var(--txt2)">${icI(IC.warn)} Dit haalt de wedstrijden van <b>elke ploeg van elke club</b> op. Dat is een zware lezing van een paar MB, dus het gebeurt enkel wanneer je het vraagt.</p>
      ${_geschiedenisFout ? `<p style="margin:0 0 10px;font-size:13px;color:var(--rd)">${esc(_geschiedenisFout)}</p>` : ''}
      <button class="btn btn-pale btn-sm" style="width:auto;margin:0" onclick="gebruikGeschiedenisOphalen()">${icI(IC.history)} Geschiedenis ophalen</button>
    </div>`;
    const { perPloeg, perMaand } = _geschiedenis;
    const maanden = Object.keys(perMaand).sort();
    if (!maanden.length) return kop + `<div class="card"><p style="margin:0;font-size:14px;color:var(--txt2)">Geen afgewerkte wedstrijden met een datum gevonden.</p></div>`;
    // Alle maanden tussen de oudste en nu opvullen, zodat een stille maand een gat is en geen
    // ontbrekende balk — zelfde reden als bij het verloop hierboven.
    const reeks = [];
    const start = new Date(maanden[0] + '-01T12:00:00'), eind = new Date(nu);
    let cur = new Date(eind.getFullYear(), eind.getMonth() - (GESCH_MAANDEN - 1), 1);
    if (cur < start) cur = new Date(start.getFullYear(), start.getMonth(), 1);
    while (cur <= eind) {
      const ym = cur.getFullYear() + '-' + String(cur.getMonth() + 1).padStart(2, '0');
      const v = perMaand[ym] || { n: 0, live: 0, opst: 0 };
      // Drie lagen in één balk: alle wedstrijden, daarbinnen die waar de app voor gebruikt werd
      // (live of opstelling), daarbinnen die live gevolgd werden.
      reeks.push({ label: maandLabel(ym), mensen: v.n, midden: v.live + v.opst, werk: v.live });
      cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
    }
    const tot = Object.values(perMaand).reduce((a, v) => a + v.n, 0);
    const totLive = Object.values(perMaand).reduce((a, v) => a + v.live, 0);
    const totOpst = Object.values(perMaand).reduce((a, v) => a + (v.opst || 0), 0);
    // OP LIVE GEVOLGDE WEDSTRIJDEN, NIET OP HET TOTAAL (Tim, 18-10-2026). Dat is het cijfer waar het
    // om gaat: een ploeg kan twintig uitslagen ingetikt hebben en nog nooit aan de lijn gestaan
    // hebben. Zo staan de ploegen die de app écht gebruiken bovenaan, en de nullen onderaan bij
    // elkaar. Het totaal blijft de tweede sleutel, de naam de derde.
    const rijen = Object.entries(perPloeg).map(([, p]) => p).filter(p => p.n)
      .sort((a, b) => (b.live + b.opst) - (a.live + a.opst) || b.live - a.live || b.n - a.n || ploegNaamVgl(a.naam || '', b.naam || ''));
    const kort = iso => iso ? iso.split('-').reverse().slice(0, 2).join('/') + '/' + iso.slice(2, 4) : '—';
    return kop + `<div class="card">
      ${gebruikGrafiekHtml(reeks)}
      <div style="display:flex;gap:14px;margin-top:10px;font-size:11px;color:var(--txt2)">
        <span><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--grn2);opacity:.35;margin-right:4px"></span>wedstrijden</span>
        <span><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--grn2);opacity:.7;margin-right:4px"></span>met opstelling</span>
        <span><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--grn);margin-right:4px"></span>live gevolgd</span>
      </div>
    </div>
    <p style="font-size:12px;color:var(--txt2);margin:8px 0 0"><b>${tot}</b> afgewerkte ${tot === 1 ? 'wedstrijd' : 'wedstrijden'} over ${_geschiedenis.ploegen} ${_geschiedenis.ploegen === 1 ? 'ploeg' : 'ploegen'}: <b>${totLive}</b> live gevolgd en nog eens <b>${totOpst}</b> waarvan enkel de opstelling in de app is ingegeven. Tornooiwedstrijden staan er niet in.</p>
    ${/* DE LAATSTE BALK IS DE LOPENDE MAAND (Tim, 18-10-2026: "wedstrijden in de maand, het deel dat
         nog komt kan nog niet gevolgd zijn"). Hij telt enkel wat er AL gespeeld is — wat later deze
         maand nog op het programma staat, is niet afgewerkt en komt er dus niet in. Dat die balk
         daardoor lager staat, is geen terugval maar een maand die nog loopt, en dat hoort erbij. */ ''}
    <p style="font-size:12px;color:var(--txt2);margin:6px 0 0">${icI(IC.timer)} De laatste balk is <b>deze maand tot vandaag</b>: wat er later nog op het programma staat, is nog niet gespeeld en telt dus nog niet mee.</p>
    ${rijen.length ? `<div class="card" style="margin-top:10px">
      <div class="prow" style="opacity:.5;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;padding-bottom:4px">
        <div style="flex:1"></div><div style="min-width:44px;text-align:right">totaal</div><div style="min-width:44px;text-align:right">opstel.</div><div style="min-width:44px;text-align:right">live</div>
      </div>
      ${rijen.map(p => `<div class="stat-row" style="align-items:flex-start">
        <span style="flex:1;min-width:0">${esc(p.naam || 'Onbekende ploeg')}<small style="color:var(--txt2);display:block">${esc(kort(p.eerste))} — ${esc(kort(p.laatste))}</small></span>
        <span style="min-width:44px;text-align:right;font-weight:800">${p.n}</span>
        <span style="min-width:44px;text-align:right;color:var(--txt2)">${p.opst}</span>
        <span style="min-width:44px;text-align:right;color:${(p.live || p.opst) ? 'var(--txt2)' : 'var(--rd)'}">${p.live}</span>
      </div>`).join('')}
    </div>` : ''}`;
  })();

  const nieuwRegel = (() => {
    if (!daadTel) return '';
    const dezeWeek = daadTel[1].dagenVan, maand = daadTel[2].dagenVan;
    const grens = gebruikDag(nu - 6 * 86400000);
    const ouder = new Set();
    for (const uid in maand) { for (const d of maand[uid]) if (d < grens) { ouder.add(uid); break; } }
    const tot = Object.keys(dezeWeek).length;
    const nieuw = Object.keys(dezeWeek).filter(uid => !ouder.has(uid)).length;
    if (!tot || !ouder.size) return '';
    return `<p style="font-size:12px;color:var(--txt2);margin:8px 0 0">Van de ${tot} ${tot === 1 ? 'persoon' : 'mensen'} die deze week actief ${tot === 1 ? 'was' : 'waren'}, ${nieuw === 1 ? 'zagen we er één' : `zagen we er ${nieuw}`} de drie weken daarvóór niet.</p>`;
  })();

  // ---- Wie zijn het, en hoe vaak komen ze terug (v2.17.0) ----
  // "Twaalf mensen actief" zegt niet of dat twaalf kijkers zijn of twaalf afgevaardigden. En het zegt
  // niet of ze één keer binnenkeken of elke week komen. Allebei stond al in de briefjes.
  const wieBlok = !daadTel ? '' : (() => {
    const rollen = Object.keys(ROL_RANG).filter(l => daadTel.some(t => t.perRol[l].size));
    if (!rollen.length) return '';
    return `<div class="sec" style="margin-top:20px">${icI(IC.admins)} Wie het zijn</div>
    <div class="card">
      <p style="margin:0 0 6px;font-size:11px;color:var(--txt2)">iedereen telt één keer, als het hoogste wat hij is</p>
      <table style="width:100%;border-collapse:collapse">
        <thead><tr style="font-size:11px;color:var(--txt2)"><th></th>
          ${GEBRUIK_VENSTERS.map(([label]) => `<th style="font-weight:400;padding:0 2px 4px">${esc(label.replace('Laatste ', ''))}</th>`).join('')}
        </tr></thead>
        <tbody>${rollen.map(l => `<tr style="border-top:1px solid var(--bdr)">
          <td style="padding:8px 6px 8px 0;font-size:13px;color:var(--txt2)">${esc(ROL_WOORD[l] || l)}</td>
          ${daadTel.map(t => `<td style="text-align:center;padding:8px 2px;font-size:20px;font-weight:800">${t.perRol[l].size}</td>`).join('')}
        </tr>`).join('')}</tbody>
      </table>
    </div>`;
  })();
  const terugBlok = !daadTel ? '' : (() => {
    const t = daadTel[daadTel.length - 1].terug;
    const tot = t.een + t.paar + t.vaak;
    if (!tot) return '';
    const rij = (lbl, n) => `<div class="stat-row"><span style="flex:1">${lbl}</span><span style="font-weight:800;min-width:40px;text-align:right">${n}</span><span style="min-width:52px;text-align:right;color:var(--txt2);font-size:13px">${Math.round(n / tot * 100)}%</span></div>`;
    return `<div class="sec" style="margin-top:20px">${icI(IC.history)} Hoe vaak ze terugkomen · laatste 30 dagen</div>
    <div class="card">
      ${rij('Eén dag', t.een)}${rij('Twee tot vier dagen', t.paar)}${rij('Vijf dagen of meer', t.vaak)}
    </div>`;
  })();
  // GEEN KOLOM "GAF IETS IN" MEER (Tim, 28-10-2026: "misschien moeten we die gewoon weglaten"). Ze telde
  // enkel live volgen en een uitslag ingeven, en miste daardoor de ploegen die de app voor de opstelling
  // gebruiken: die stonden op nul terwijl ze de app wel degelijk gebruiken. Wat een ploeg ingeeft staat
  // bij de wedstrijdgeschiedenis (live en opstelling), waar het uit de wedstrijden zelf komt.
  // Per ploeg: gesorteerd op wie het meest actief is, plus
  // wanneer die ploeg voor het laatst iets deed en of het stijgt of zakt (7 dagen tegenover 30).
  // DAT LAATSTE IS HET SIGNAAL waar dit hele scherm voor gemaakt is: welke ploeg valt stil.
  const dagenGeleden = iso => {
    if (!iso) return null;
    const d = new Date(iso + 'T12:00:00'), vandaag = new Date(nu);
    return Math.max(0, Math.round((vandaag.setHours(12, 0, 0, 0) - d.getTime()) / 86400000));
  };
  const week = daadTel ? daadTel[1] : null;   // GEBRUIK_VENSTERS[1] = laatste 7 dagen
  const ploegRijen = !daadTel ? [] : Object.entries(daadTel[daadTel.length - 1].perPloeg)
    .map(([id, p]) => ({ id, naam: p.naam || (id === GEEN_PLOEG ? 'Buiten een ploeg' : 'Onbekende ploeg'),
      mensen: p.mensen.size, geleden: dagenGeleden(p.laatst),
      deze: (week && week.perPloeg[id]) ? week.perPloeg[id].mensen.size : 0 }))
    .sort((a, b) => b.mensen - a.mensen || ploegNaamVgl(a.naam, b.naam));
  const laatstTxt = n => n == null ? '' : n === 0 ? 'vandaag' : n === 1 ? 'gisteren' : `${n} dagen geleden`;
  const ploegBlok = !daadTel ? '' : `<div class="sec" style="margin-top:20px">${icI(IC.players)} Per ploeg · laatste 30 dagen</div>
    ${ploegRijen.length ? `<div class="card">
      <div class="prow" style="opacity:.5;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;padding-bottom:4px">
        <div style="flex:1"></div><div style="min-width:52px;text-align:right">deze week</div><div style="min-width:52px;text-align:right">30 dagen</div>
      </div>
      ${ploegRijen.map(r => `<div class="stat-row" style="align-items:flex-start">
        <span style="flex:1;min-width:0">${esc(r.naam)}${r.geleden != null ? `<small style="color:${r.geleden >= 14 ? 'var(--rd)' : 'var(--txt2)'};display:block">laatst ${esc(laatstTxt(r.geleden))}</small>` : ''}</span>
        <span style="min-width:52px;text-align:right;font-weight:800;color:${r.deze ? 'inherit' : 'var(--txt2)'}">${r.deze}</span>
        <span style="min-width:52px;text-align:right;font-weight:800">${r.mensen}</span>
      </div>`).join('')}
    </div>`
    : `<div class="card"><p style="margin:0;font-size:14px;color:var(--txt2)">Nog geen ploegen in deze periode.</p></div>`}`;

  // ---- Alle uitleg samen, dichtgevouwen (Tim, 17-10-2026) ----
  // Er stond onder elk blok een paragraaf, en samen waren dat zes alinea's tegenover vier tabellen:
  // het scherm las als een handleiding met cijfers ertussen in plaats van omgekeerd. Alles staat er
  // nog, maar achter één regel — dezelfde `.more-details` als elders in de app, dus het klapt open
  // zonder JavaScript en blijft werken als er iets anders misloopt.
  // De twee kaarten over niet-gepubliceerde regels blijven WEL staan: die vragen een handeling van
  // jou, en dat is geen uitleg.
  const u = (kop, tekst) => `<p style="font-size:12px;color:var(--txt2);margin:10px 0 0"><b>${kop}</b> ${tekst}</p>`;
  const uitlegBlok = `<details class="more-details" style="margin-top:20px">
    <summary>Hoe lees je deze cijfers?</summary>
    ${u('Jij telt mee bovenaan, en in de drie blokken daaronder enkel in je eigen ploegen.', 'In de bezoekersteller ben je één uniek account van de zoveel; dat vertekent niets. Bij <i>Wat mensen doen</i>, <i>Verloop</i> en <i>Per ploeg</i> tel je enkel mee in een ploeg waar je zelf ploegbeheerder van bent, als ploegbeheerder. Waar je als eigenaar even binnenkijkt, val je weg: jij opent de app het vaakst van iedereen, dus daar zou elke lijn je eigen werkdagen tonen in plaats van die van de clubs.')}
    ${u('Bezoekers en sessies.', 'Bezoekers is hoeveel verschillende mensen de app openden; wie drie keer kwam, telt één keer. Sessies is hoe vaak ze ze openden. Sluiten en binnen het halfuur opnieuw openen blijft hetzelfde bezoek, dus herladen telt niet als een tweede keer.')}
    ${u('Gasten staan apart en zijn een ruwer cijfer.', 'Een gast kijkt mee via een uitnodigingslink zonder eigen account. Hij krijgt er bij elke installatie automatisch een nieuw, dus dezelfde ouder kan er meer dan één keer in staan — bij accounts is één mens één account.')}
    ${u('Wat mensen doen is geen trechter per persoon.', 'Elk getal is hoeveel verschillende mensen dat in die periode minstens één keer deden. Dat er twaalf een wedstrijd openden, betekent niet dat het twaalf van de veertig zijn die de app openden.')}
    ${u('Het verloop.', 'Hoeveel verschillende mensen er die dag of maand actief waren. Een lege dag is een streepje op de grondlijn.')}
    ${u('Wie het zijn.', 'Iedereen telt één keer, als het hoogste wat hij is: wie beheerder is van de ene ploeg en kijker van de andere, staat enkel bij de beheerders.')}
    ${u('Hoe vaak ze terugkomen.', 'Op hoeveel verschillende dagen iemand de app opende in de laatste dertig. Eén dag is iemand die kwam kijken; vijf of meer is iemand die ze echt gebruikt.')}
    ${u('Per ploeg.', 'Dit is iedereen die de app in die ploeg opende, deze week en de laatste dertig dagen. Wat een ploeg zelf ingeeft, zie je bij <i>Wedstrijden per maand</i>. <b>Laatst</b> is de laatste dag waarop er iets gebeurde; vanaf veertien dagen kleurt dat rood.')}
    ${u('Vanaf wanneer.', 'Geteld vanaf de dag dat de app deze versie kreeg en de regels gepubliceerd werden. Wie sindsdien niet meer opende, staat er niet in; dat betekent niet dat hij de app niet gebruikt. <b>Er wordt niets meer opgeruimd</b>: wat ooit geteld is, blijft staan, zodat je over een jaar kan vergelijken.')}
    ${u('Wanneer ze voor het laatst binnenkwamen.', 'Dit ene blok loopt wél terug tot augustus 2026: de app bewaart per account het laatste moment dat hij ze opende. Wie in de accountlijst staat maar daar nergens in, heeft de app na het registreren nooit meer geopend.')}
    ${u('Wedstrijden per maand.', 'Dat is de langste geschiedenis die er is: ze loopt terug tot de eerste wedstrijd die ooit ingevoerd werd. Per ploeg staan de eerste en de laatste wedstrijd erbij. Tornooiwedstrijden blijven erbuiten, want een tornooidag is vijf korte wedstrijdjes en zou het beeld vertekenen.')}
    ${u('Wat telt als live gevolgd?', 'Enkel een wedstrijd waarbij er écht een klok liep aan de lijn. Een wedstrijd waarvan je achteraf de uitslag ingaf telt niet mee, en een wedstrijd waarvan de speelminuten van het officiële wedstrijdblad komen ook niet — daar stond niemand met een klok, ook al staat er speeltijd op.')}
    ${u('En wat is "opstelling"?', 'Een afgewerkte wedstrijd die niet live gevolgd werd, maar waarvoor wel een opstelling met plaatsen op het veld is ingegeven. Dat is ook gebruik van de app: voor de bond is een live uitslag niet nodig, dus veel ploegen gebruiken de app enkel om de opstelling te maken. Zo een wedstrijd telt dus in één van de twee kolommen, nooit in allebei. Alleen een selectie zonder opstelling telt in geen van beide.')}
  </details>`;

  const bezoekersBlok = clubGekozen ? '' : onlineKaart + nogNiet + `<div class="card">
    <table style="width:100%;border-collapse:collapse">
      <thead>
        <tr>
          <th></th>
          <th colspan="2" style="padding:0 2px 4px;font-size:12px;font-weight:700;color:var(--txt2);text-transform:uppercase;letter-spacing:.5px">Accounts</th>
          <th colspan="2" style="padding:0 2px 4px;font-size:12px;font-weight:700;color:var(--txt2);text-transform:uppercase;letter-spacing:.5px;border-left:1px solid var(--bdr)">Gasten</th>
        </tr>
        <tr style="font-size:11px;color:var(--txt2)">
          <th></th>
          <th style="font-weight:400;padding-bottom:4px">bezoekers</th>
          <th style="font-weight:400;padding-bottom:4px">sessies</th>
          <th style="font-weight:400;padding-bottom:4px;border-left:1px solid var(--bdr)">bezoekers</th>
          <th style="font-weight:400;padding-bottom:4px">sessies</th>
        </tr>
      </thead>
      <tbody>${rijen}</tbody>
    </table>
  </div>${noemerRegel}`;
  el.innerHTML = clubKiezer + clubBeperking + bezoekersBlok
  + daadNogNiet + daadBlok + nieuwRegel + grafiekBlok + wieBlok + terugBlok + ploegBlok
  + (clubGekozen ? '' : historieBlok) + geschBlok + uitlegBlok;
  opkuisGebruik();
}

// ===================== CLUBEXPORT =====================
// Twee vragen zitten hierachter: "kunnen we onze gegevens eruit krijgen als we stoppen" (een bestuur)
// en "geef me de speeltijd van de hele club" (een TVJO). Eén tabel met één regel per speler per
// wedstrijd beantwoordt beide: het is hun volledige uitvoer én de basis voor elke draaitabel.
// Bewust uit de CLOUD en niet van dit toestel: lokaal staan enkel de ploegen die je ooit opende, en
// dan zou de uitvoer afhangen van waar je toevallig geweest bent — dezelfde scheefheid die we bij de
// back-up hebben weggehaald.
// Bewust ZONDER notities: spelernotities en de gebeurtenis "kwetsuur" kunnen dingen over kinderen
// bevatten. In de app zijn die beheerder-only; in een CSV die naar een bestuur gemaild wordt niet meer.
function csvBestand(naam, rijen) {
  const esc2 = v => (v == null ? '' : String(v).replace(/"/g, '""'));
  const csv = '﻿' + rijen.map(r => r.map(c => `"${esc2(c)}"`).join(';')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = naam;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
// Alle ploegen van de club met hun kern en hun wedstrijden. Per ploeg apart, met voortgang op het
// scherm: bij vier ploegen van 36 wedstrijden duurt dit even, en een scherm dat stilstaat leest als
// een app die vastloopt.
// EEN WEDSTRIJD UIT DE CLOUD MIST SOMS EEN LIJST (Tim, 28-09-2026: "Cijfers per ploeg geeft altijd
// 'Ophalen mislukt'"). Firebase bewaart geen lege lijst, dus een wedstrijd zónder gebeurtenissen,
// zónder selectie of zónder blokken komt terug zonder dat veld. Op de gewone weg vangt
// applyCloudMatch dat op (zie core.js), maar de clubschermen lezen rechtstreeks en sloegen die stap
// over — waarna getGameTimeMs stukloopt op `for (const q of m.quarters)` en calcMinutes op
// `for (const p of m.players)`.
//
// Eén wedstrijd volstond: een uitslag die iemand zelf intikte heeft geen klok, en een 0-0 ook geen
// gebeurtenissen. Precies de wedstrijden die je achteraf invult, dus in een club van dertien ploegen
// is er altijd wel een. Het scherm zei enkel "Ophalen mislukt" en hield de reden voor zich.
//
// Ook een LIJST die als object terugkomt hoort hier thuis: Firebase maakt daar een object van zodra
// de sleutels niet netjes 0,1,2,… zijn.
function cloudWedstrijdVeilig(m) {
  const lijst = v => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []);
  const c = { ...m };
  c.events = lijst(c.events);
  c.players = lijst(c.players);
  c.quarters = lijst(c.quarters);
  return c;
}
async function clubExportOphalen(clubId, meld) {
  const clubTeams = (await fbOnce(fbdb.ref('clubs/' + clubId + '/teams'))).val() || {};
  const ids = Object.keys(clubTeams);
  const uit = [];
  for (let i = 0; i < ids.length; i++) {
    const tid = ids[i];
    if (meld) meld(`Ploeg ${i + 1} van ${ids.length} ophalen…`);
    try {
      const t = (await fbOnce(fbdb.ref('teams/' + tid))).val() || {};
      const kern = normalizeRosterArray(t.roster)[0] || null;
      if (!kern || !kern.name) continue;   // ploeg zonder kern-node: naam onbekend, overslaan
      uit.push({ id: tid, naam: kern.name, spelers: kern.players || [],
        tornooien: t.tournaments || {},
        wedstrijden: Object.values(t.matches || {}).filter(Boolean).map(cloudWedstrijdVeilig) });
    } catch (e) { /* geen leesrecht of leesfout: die ploeg valt weg, de rest niet */ }
  }
  return uit;
}
// ===================== BACK-UP VAN DE HELE CLUB =====================
// Tim, 28-09-2026: "een back-up maken kan, maar dan enkel van de ploegen waar je beheerder van bent.
// Als clubeigenaar zou je er ook een moeten kunnen maken van de ganse club, ook van ploegen die niet
// bij 'mijn ploegen' staan."
//
// De gewone back-up (zie exportBackup in stats-settings.js) neemt de wedstrijden van DIT TOESTEL en
// de kernen van JOUW ploegen. Voor een clubbeheerder is dat precies de scheefheid die we bij de
// clubexport al weghaalden: wat erin zit, hangt af van waar je toevallig geweest bent.
//
// Deze weg leest álles bij de databank op, per ploeg van de club, en levert een bestand in HETZELFDE
// formaat als de gewone back-up — zodat "Back-up terugzetten" het gewoon leest. Dezelfde leesrechten
// als de clubexport; aan de databankregels verandert er niets.
//
// MET DE NOTITIES. Die staan bewust apart van de wedstrijden (teamNotes, enkel voor beheerders — zie
// notesRef in core.js), dus een back-up die enkel `matches` leest, laat ze stil vallen. Bij de
// clubexport is dat de bedoeling (een Excel gaat naar een bestuur); bij een back-up zou het betekenen
// dat je pas bij het terugzetten merkt dat de notities weg zijn.
async function clubBackupOphalen(clubId, meld) {
  const clubTeams = (await fbOnce(fbdb.ref('clubs/' + clubId + '/teams'))).val() || {};
  const ids = Object.keys(clubTeams);
  const ploegen = [], matches = [], tornooien = [], mislukt = [];
  for (let i = 0; i < ids.length; i++) {
    const tid = ids[i];
    if (meld) meld(`Ploeg ${i + 1} van ${ids.length} ophalen…`);
    try {
      const t = (await fbOnce(fbdb.ref('teams/' + tid))).val() || {};
      const kernen = normalizeRosterArray(t.roster);
      const naam = ((t.info || {}).name || (kernen[0] || {}).name || '').trim();
      if (!naam) continue;                       // ploeg zonder naam: niets om terug te zetten
      // De notities per wedstrijd terugleggen waar ze vandaan komen.
      let notities = {};
      try { notities = (await fbOnce(fbdb.ref('teamNotes/' + tid))).val() || {}; } catch (e) { notities = {}; }
      Object.values(t.matches || {}).filter(Boolean).forEach(m => {
        // Ook hier de ontbrekende lijsten aanvullen: zonder dat loopt het TERUGZETTEN stuk, want
        // herstelVoerUit draait recomputeScore en recomputeOnField over elke wedstrijd.
        const c = cloudWedstrijdVeilig(m);
        const n = notities[m.id];
        if (n) {
          if (n.notes) c.notes = n.notes;
          // Ook de notities per blok (v1.83.0) — die staan op dezelfde plek en horen dus in de
          // back-up, anders mist ze precies het stuk dat je achteraf niet meer kan reconstrueren.
          if (n.perDeel && Object.keys(n.perDeel).length) c.notesPerDeel = n.perDeel;
          const pn = n.players || {};
          if (Object.keys(pn).length) c.players = (c.players || []).map(p => (pn[p.id] ? { ...p, note: pn[p.id] } : p));
        }
        matches.push(c);
      });
      Object.values(t.tournaments || {}).filter(Boolean).forEach(x => tornooien.push(x));
      ploegen.push({ teamId: tid, teamName: naam, rol: 'admin', kernen });
    } catch (e) { mislukt.push(tid); }
  }
  return { ploegen, matches, tornooien, mislukt };
}
async function clubBackup(clubId) {
  if (!fbdb || !(isOwner || (myClubs || {})[clubId])) return;
  openModal(`<h3>${icI(IC.download)} Back-up van de club</h3>
    <p id="cb-melding" style="font-size:13px;color:var(--txt2);text-align:left">Gegevens van alle ploegen ophalen…</p>
    <button class="btn btn-gray" style="margin-top:10px" onclick="closeModal()">Annuleren</button>`);
  const meld = t => { const el = document.getElementById('cb-melding'); if (el) el.textContent = t; };
  try {
    // DE NAAM VAN DÉZE CLUB, niet die van de actieve ploeg (Tim, 28-09-2026: hij had een back-up van
    // de verkeerde club te pakken). Beheer je meerdere clubs, dan kies je er hier een in de lijst
    // bovenaan, en die hoeft niet de club van je actieve ploeg te zijn.
    let clubNaam = '';
    try { clubNaam = ((await fbOnce(fbdb.ref('clubs/' + clubId + '/info/name'))).val() || '').trim(); } catch (e) { clubNaam = ''; }
    if (!clubNaam) clubNaam = activeClubName || '';
    const { ploegen, matches, tornooien, mislukt } = await clubBackupOphalen(clubId, meld);
    if (!ploegen.length) { meld('Geen ploegen gevonden waarvan je de gegevens mag lezen.'); return; }
    // Zelfde vorm als exportBackup (versie 3), zodat "Back-up terugzetten" dit bestand zonder
    // uitzondering leest. `tournaments` gaat als TEKST mee — zo leest herstelBouwGroepen het ook.
    const data = {
      app: 'voetbal', version: 3, exportedAt: Date.now(), bron: 'club',
      club: { id: clubId, naam: clubNaam },
      matches, ploegen,
      settings: { tournaments: JSON.stringify(tornooien) },
    };
    // De clubnaam in de bestandsnaam: twee back-ups van dezelfde dag zijn anders niet uit elkaar te
    // houden. Alles wat geen letter of cijfer is wordt een streepje, zodat elk besturingssysteem
    // ermee overweg kan.
    const slug = clubNaam.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    const naam = `matchdelegate-back-up-${slug ? slug + '-' : ''}${new Date().toISOString().slice(0, 10)}.json`;
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = naam;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    const spelers = ploegen.reduce((n, p) => n + (p.kernen || []).reduce((k, x) => k + ((x.players || []).length), 0), 0);
    openModal(`<h3>${icI(IC.check)} Back-up gedownload</h3>
      ${clubNaam ? `<p style="text-align:center;font-weight:700;margin:-4px 0 10px">${esc(clubNaam)}</p>` : ''}
      <div style="text-align:left;font-size:14px">
        <div class="stat-row"><span style="flex:1;color:var(--txt2)">Ploegen</span><b>${ploegen.length}</b></div>
        <div class="stat-row"><span style="flex:1;color:var(--txt2)">Wedstrijden</span><b>${matches.length}</b></div>
        <div class="stat-row"><span style="flex:1;color:var(--txt2)">Spelers</span><b>${spelers}</b></div>
        ${tornooien.length ? `<div class="stat-row"><span style="flex:1;color:var(--txt2)">Tornooien</span><b>${tornooien.length}</b></div>` : ''}
      </div>
      ${mislukt.length ? `<p style="font-size:13px;color:var(--rd);margin-top:10px;text-align:left">${icI(IC.warn)} ${mislukt.length} ${mislukt.length === 1 ? 'ploeg is' : 'ploegen zijn'} niet opgehaald (leesfout of geen rechten). Probeer het straks opnieuw.</p>` : ''}
      <p style="font-size:12px;color:var(--txt2);margin-top:10px;text-align:left">Dit bestand bevat ook de <b>notities</b> bij wedstrijden en spelers, en dus namen van kinderen. Bewaar het zoals je een ledenlijst bewaart.</p>
      <p style="font-size:12px;color:var(--txt2);margin-top:8px;text-align:left">Terugzetten doe je via <b>Instellingen → Gegevens overzetten → Bestand inlezen</b>. Een ploeg die niet bij <b>Mijn ploegen</b> staat, zet je daar eerst bij — anders kan je haar wedstrijden alleen aan een andere ploeg toewijzen.</p>
      <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
  } catch (e) { meld(clubFoutTekst(e)); }
}

// De gegevens worden één keer opgehaald en hier bewaard; vroeger haalde elke knop alles opnieuw op.
let ceState = null;   // { clubId, ploegen, seizoen }
function ceSeizoenen(ploegen) {
  const s = new Set();
  ploegen.forEach(pl => (pl.wedstrijden || []).forEach(m => { if (m && !m.tournamentId) s.add(seasonOf(m)); }));
  return [...s].sort().reverse();
}
// Tornooiwedstrijden horen NIET bij de competitiecijfers: een tornooidag is vijf wedstrijdjes van tien
// minuten, en die samen met een competitiewedstrijd in één tabel maakt "gemiddelde minuten per
// wedstrijd" waardeloos. De statistieken in de app laten ze al buiten; de export deed dat niet.
// Ze verdwijnen daarom naar hun eigen tabblad in plaats van uit het bestand.
function ceMatches(pl, tornooi) {
  const sz = (ceState || {}).seizoen || 'alle';
  return (pl.wedstrijden || []).filter(m => m && (!!m.tournamentId === !!tornooi)
    && (sz === 'alle' || seasonOf(m) === sz));
}
// Eén doorloop over de gespeelde wedstrijden die per speler optelt. De sleutel bepaalt of je een
// speler over zijn ploegen samen ziet (voor "heeft dit kind genoeg gevoetbald?") of per ploeg
// (voor "hoe is de speeltijd in mijn ploeg verdeeld?").
function ceSpelerTotalen(ploegen, sleutelFn) {
  const per = new Map();
  ploegen.forEach(pl => {
    ceMatches(pl, false).filter(m => m.status === 'done').forEach(m => {
      const mins = calcMinutes(m), evts = m.events || [], seizoen = seasonOf(m);
      const opgegaan = tweedeGeelIds(m);   // tweede gele die rood werd telt niet mee — zie core.js
      (m.players || []).forEach(p => {
        const k = sleutelFn(p, pl, seizoen);
        if (!per.has(k)) per.set(k, { naam: p.name || '', seizoen, ploegen: new Set(), nummers: new Set(),
          selecties: 0, gespeeld: 0, ms: 0, doelpunten: 0, assists: 0, geel: 0, rood: 0, keeper: 0, afwezig: 0, nietOpgedaagd: 0 });
        const r = per.get(k);
        r.ploegen.add(pl.naam);
        if (p.number) r.nummers.add(String(p.number));
        // AUDIT 25-08-2026 — `p.absent` is de speler die WEL in de selectie stond maar niet kwam
        // opdagen. Die belandde in de kolom "Niet beschikbaar", terwijl wie zich vooraf afmeldde
        // (m.absentPlayers) daar nergens in stond: die array werd hier niet gelezen. Twee tabbladen in
        // hetzelfde bestand gaven dus een ander antwoord op "hoe vaak was hij er niet". Nu twee
        // kolommen, zoals Tim ook op de statistiekenpagina koos (afgemeld vs. niet komen opdagen).
        if (p.absent) { r.nietOpgedaagd++; return; }
        r.selecties++;
        const ms = (mins[p.id] || {}).ms || 0;
        if (ms > 0) { r.gespeeld++; r.ms += ms; }
        // Een strafschopdoelpunt is een doelpunt (de app en het tornooiverslag tellen het mee), dus
        // hier ook — anders stond dezelfde speler in het clubbestand op 3 en in de app op 4.
        r.doelpunten += evts.filter(e => (e.type === 'goal_us' || (e.type === 'penalty_us' && e.scored)) && e.playerId === p.id).length;
        r.assists += evts.filter(e => e.type === 'goal_us' && e.assistId === p.id).length;
        r.geel += evts.filter(e => e.type === 'yellow_card' && e.playerId === p.id && !opgegaan.has(e.id)).length;
        r.rood += evts.filter(e => e.type === 'red_card' && e.playerId === p.id).length;
        if (wasKeeperAtAll(m, p.id)) r.keeper++;
      });
      // Wie zich vooraf afmeldde staat in absentPlayers, niet in players — zie hierboven. "Speelt
      // elders" is geen gemiste wedstrijd (zelfde regel als in de app).
      (m.absentPlayers || []).forEach(a => {
        const ab = typeof a === 'string' ? { name: a, rosterId: null } : a;
        if (ab.reason === 'elders') return;
        const k = sleutelFn({ id: null, rosterId: ab.rosterId, globalId: ab.globalId, name: ab.name }, pl, seizoen);
        if (!per.has(k)) per.set(k, { naam: ab.name || '', seizoen, ploegen: new Set(), nummers: new Set(),
          selecties: 0, gespeeld: 0, ms: 0, doelpunten: 0, assists: 0, geel: 0, rood: 0, keeper: 0, afwezig: 0, nietOpgedaagd: 0 });
        const r = per.get(k);
        r.ploegen.add(pl.naam);
        r.afwezig++;
      });
    });
  });
  return [...per.values()].sort((a, b) => (b.seizoen || '').localeCompare(a.seizoen || '')
    || a.naam.localeCompare(b.naam, 'nl'));
}
function ceSpelerRij(r) {
  const min = Math.round(r.ms / 60000);
  return [r.seizoen, r.naam, [...r.ploegen].join(', '), [...r.nummers].join(', '),
    r.selecties, r.gespeeld, r.afwezig, r.nietOpgedaagd || 0, min,
    r.gespeeld ? Math.round(min / r.gespeeld) : 0,
    r.selecties ? Math.round(min / r.selecties) : 0,
    r.doelpunten, r.assists, r.geel, r.rood, r.keeper];
}
const CE_SPELER_KOP = ['Seizoen', 'Speler', 'Ploeg(en)', 'Rugnummer(s)', 'Geselecteerd', 'Gespeeld',
  'Niet beschikbaar', 'Niet komen opdagen', 'Totale minuten', 'Gem. per gespeelde wedstrijd', 'Gem. per selectie',
  'Doelpunten', 'Assists', 'Geel', 'Rood', 'Keeperbeurten'];
// Per speler per seizoen, over al zijn ploegen samen. Bij de leeftijdsrotatie van Voetbal Vlaanderen
// verhuist een speler middenin het seizoen; enkel per ploeg tonen zou hem in beide ploegen te weinig
// laten spelen. Samenvoegen gebeurt op het blijvende spelersnummer — een speler die met de hand in de
// nieuwe ploeg ingetikt is (i.p.v. via "Spelers doorschuiven") blijft dus twee personen, net zoals zijn
// carrière-overzicht dan leeg blijft.
// AUDIT 25-08-2026 — de terugval was `p.name`, ZONDER ploeg. Twee verschillende kinderen met dezelfde
// naam in bv. U9 en U13 werden daardoor één regel, met hun minuten, doelpunten en selecties bij elkaar
// opgeteld — in het bestand dat naar een bestuur gaat, en precies in de tabel die de vraag "heeft dit
// kind genoeg gevoetbald?" moet beantwoorden. De bedoeling stond hierboven al goed beschreven
// (samenvoegen op het blijvende spelersnummer, anders twee personen); de sleutel deed iets anders.
// Nu: globalId als die er is, anders het spelersnummer uit de kern van die ploeg. Dat is per ploeg
// uniek, dus naamgenoten blijven gescheiden en de kolom "Ploeg(en)" laat zien wie wie is.
// CORRECTIE op v1.2.3 (25-08-2026): daar stond `p.id` als terugval, en dat is het spelers-id BINNEN
// ÉÉN WEDSTRIJD — elke wedstrijd maakt nieuwe id's. Gevolg: elke speler kreeg een regel per wedstrijd
// in plaats van één per seizoen. Mijn test van toen gebruikte een verzonnen vast id, dus het leek te
// werken; met echte gegevens niet. Het stabiele kenmerk binnen een ploeg is `rosterId` (de speler in
// de kern), en dat is per ploeg uniek — dus naamgenoten in twee ploegen blijven gescheiden en twee
// naamgenoten binnen één ploeg ook.
function ceSpelerSleutel(p, pl) {
  if (p.globalId) return 'g:' + p.globalId;
  const ploeg = (pl && pl.naam) ? pl.naam : '';
  if (p.rosterId) return 'r:' + ploeg + '|' + p.rosterId;
  return 'n:' + ploeg + '|' + (p.name || '');
}
function clubExportSpelerRijen(ploegen) {
  return [CE_SPELER_KOP].concat(
    ceSpelerTotalen(ploegen, (p, pl, seizoen) => seizoen + '|' + ceSpelerSleutel(p, pl)).map(ceSpelerRij));
}
// En dezelfde speler per ploeg: dat is de vraag van de trainer van één ploeg.
function clubExportSpelerPerPloegRijen(ploegen) {
  return [CE_SPELER_KOP].concat(
    ceSpelerTotalen(ploegen, (p, pl, seizoen) => seizoen + '|' + pl.naam + '|' + ceSpelerSleutel(p, pl)).map(ceSpelerRij));
}
function clubExportSpeeltijdRijen(ploegen, tornooi) {
  const rijen = [['Ploeg', 'Ploeg-label', 'Seizoen', 'Datum', 'Uur', 'Tegenstander', 'Thuis/uit', 'Soort',
    'Speler', 'Rugnummer', 'Minuten', 'Basis of bank', 'Beschikbaar', 'Doelpunten', 'Assists', 'Geel', 'Rood', 'Keeper']];
  ploegen.forEach(pl => {
    // Enkel gespeelde wedstrijden: een geplande wedstrijd heeft nul minuten en zou elk gemiddelde
    // vertekenen. Wat er nog aankomt, staat in het wedstrijdenbestand.
    ceMatches(pl, tornooi).filter(m => m.status === 'done').forEach(m => {
      const mins = calcMinutes(m);
      const evts = m.events || [];
      const opgegaan = tweedeGeelIds(m);   // tweede gele die rood werd telt niet mee — zie core.js
      const gemeen = [pl.naam, m.subteam || '', seasonOf(m), m.date || '', m.time || '',
        m.opponent || '', m.location || '', m.competition || ''];
      (m.players || []).forEach(p => {
        const ms = (mins[p.id] || {}).ms || 0;
        rijen.push(gemeen.concat([
          p.name || '', p.number || '',
          Math.round(ms / 60000),
          p.starting ? 'Basis' : 'Bank',
          p.absent ? 'Niet gespeeld (afwezig)' : 'Beschikbaar',
          evts.filter(e => e.type === 'goal_us' && e.playerId === p.id).length,
          evts.filter(e => e.type === 'goal_us' && e.assistId === p.id).length,
          evts.filter(e => e.type === 'yellow_card' && e.playerId === p.id && !opgegaan.has(e.id)).length,
          evts.filter(e => e.type === 'red_card' && e.playerId === p.id).length,
          wasKeeperAtAll(m, p.id) ? 'ja' : '',
        ]));
      });
      // Wie niet beschikbaar was, hoort er ook in: dat is de noemer waarmee je ziet of iemand
      // structureel te weinig speelt of gewoon vaak niet kon. Oude data bewaart die als tekst,
      // nieuwere als een record — beide vormen aanvaarden.
      (m.absentPlayers || []).forEach(a => {
        const naam = typeof a === 'string' ? a : (a && a.name) || '';
        if (!naam) return;
        rijen.push(gemeen.concat([naam, '', 0, '', 'Niet beschikbaar', 0, 0, 0, 0, '']));
      });
    });
  });
  return rijen;
}
function clubExportWedstrijdRijen(ploegen) {
  const rijen = [['Ploeg', 'Ploeg-label', 'Seizoen', 'Datum', 'Uur', 'Tegenstander', 'Thuis/uit', 'Terrein',
    'Soort', 'Format', 'Blokken', 'Duur per blok', 'Status', 'Doelpunten voor', 'Doelpunten tegen']];
  ploegen.forEach(pl => {
    ceMatches(pl, false).forEach(m => {
      if (!m) return;
      const status = m.status === 'done' ? 'Gespeeld' : m.status === 'live' ? 'Bezig'
        : m.status === 'cancelled' ? 'Geannuleerd' : 'Gepland';
      const gespeeld = m.status === 'done';
      rijen.push([pl.naam, m.subteam || '', seasonOf(m), m.date || '', m.time || '', m.opponent || '',
        m.location || '', m.venue || '', m.terrein || '', m.competition || '', m.matchType || '',
        m.numQuarters || '', m.quarterDuration || '', status,
        // Gespeeld zonder uitslag: leeg laten, niet 0 — anders leest het exportbestand als 0-0.
        (gespeeld && !geenUitslag(m)) ? (m.scoreUs != null ? m.scoreUs : '') : '',
        (gespeeld && !geenUitslag(m)) ? (m.scoreThem != null ? m.scoreThem : '') : '']);
    });
  });
  return rijen;
}
function clubExportOverzichtRijen(ploegen) {
  const sz = (ceState || {}).seizoen || 'alle';
  const rijen = [['Clubexport', activeClubName || ''],
    ['Gemaakt op', new Date().toISOString().slice(0, 10)],
    ['Seizoen', sz === 'alle' ? 'alle seizoenen' : sz], [],
    ['Ploeg', 'Spelers in de kern', 'Wedstrijden', 'Gespeeld', 'Gepland', 'Tornooien', 'Wedstrijden in tornooien']];
  ploegen.forEach(pl => {
    const w = ceMatches(pl, false), t = ceMatches(pl, true);
    // Aantal tornooien: bij voorkeur uit de tornooilijst van de ploeg zelf, want een tornooi zonder
    // wedstrijden zou anders niet meegeteld worden. Anders terugvallen op de tornooien die we in de
    // wedstrijden tegenkomen.
    const uitLijst = Object.values(pl.tornooien || {}).filter(x => x && (sz === 'alle' || seasonOf(x) === sz)).length;
    const uitWedstrijden = new Set(t.map(m => m.tournamentId)).size;
    rijen.push([pl.naam, (pl.spelers || []).length, w.length,
      w.filter(m => m.status === 'done').length, w.filter(m => m.status === 'planned').length,
      Math.max(uitLijst, uitWedstrijden), t.length]);
  });
  rijen.push([], ['Tornooiwedstrijden staan apart: hun korte wedstrijdjes zouden de gemiddelden van de competitie vertekenen.'],
    ['Spelernotities en kwetsuurdetails zitten bewust niet in dit bestand.']);
  return rijen;
}
// Eerst ophalen, dán kiezen: pas na het ophalen weet de app welke seizoenen er zijn. Zo hoeft er ook
// niet per knop opnieuw opgehaald te worden.
// ===================== CIJFERS PER PLOEG (CLUBBEHEER) =====================
// Tims keuze 25-08-2026: er bestond in de app géén enkel clubbreed cijfer — Clubbeheer toonde
// ploegnamen en verder niets, dus een clubbeheerder moest het exportbestand in Excel openen om te
// zien of er ergens iets scheefloopt. Eén regel per ploeg volstaat.
// Bewust achter een knop: dit haalt de wedstrijden van álle ploegen van de club op (dezelfde weg als
// de clubexport, met dezelfde leesrechten). Dat automatisch doen bij het openen van Clubbeheer zou
// dat scherm elke keer laten wachten op de databank.
async function showClubCijfers(clubId) {
  if (!fbdb || !(isOwner || (myClubs || {})[clubId])) return;
  openModal(`<h3>${icI(IC.chart)} Cijfers per ploeg</h3>
    <p id="cc-melding" style="font-size:13px;color:var(--txt2);text-align:left">Gegevens van alle ploegen ophalen…</p>
    <button class="btn btn-gray" style="margin-top:10px" onclick="closeModal()">Annuleren</button>`);
  const meld = t => { const el = document.getElementById('cc-melding'); if (el) el.textContent = t; };
  try {
    const ploegen = await clubExportOphalen(clubId, meld);
    if (!ploegen.length) { meld('Geen ploegen gevonden waarvan je de gegevens mag lezen.'); return; }
    // Eén seizoen, zoals overal in de app: het meest recente met een gespeelde wedstrijd.
    const seizoenen = ceSeizoenen(ploegen);
    const sz = seizoenen[0] || 'alle';
    const rijen = ploegen.map(pl => {
      const ms = (pl.wedstrijden || []).filter(m => m && !m.tournamentId && m.status === 'done'
        && (sz === 'alle' || seasonOf(m) === sz));
      let w = 0, g = 0, v = 0, voor = 0, tegen = 0, minuten = 0, beurten = 0;
      for (const m of ms) {
        const r = matchResultaat(m);          // ENIGE bron voor W/G/V — rekent een gewonnen reeks als winst
        // null = gespeeld zonder uitslag (v1.6.0): wél in het aantal wedstrijden, maar geen W/G/V
        // en geen doelpunten. Zonder deze test landde ze in de else-tak, dus bij de gelijke spelen.
        if (r) {
          if (r === 'W') w++; else if (r === 'V') v++; else g++;
          voor += (m.scoreUs || 0); tegen += (m.scoreThem || 0);
        }
        const mins = calcMinutes(m);
        for (const p of (m.players || [])) {
          const pm = (mins[p.id] || {}).ms || 0;
          if (pm > 0) { minuten += pm; beurten++; }
        }
      }
      return { naam: pl.naam, aantal: ms.length, w, g, v, voor, tegen,
        gem: beurten ? Math.round(minuten / beurten / 60000) : 0 };
    }).sort((a, b) => ploegNaamVgl(a.naam, b.naam));
    const totaal = rijen.reduce((a, r) => ({ aantal: a.aantal + r.aantal, w: a.w + r.w, g: a.g + r.g, v: a.v + r.v }), { aantal: 0, w: 0, g: 0, v: 0 });
    openModal(`<h3>${icI(IC.chart)} Cijfers per ploeg</h3>
      <p style="font-size:12px;color:var(--txt2);text-align:left;margin-bottom:10px">Seizoen <b>${esc(sz)}</b> · gespeelde wedstrijden, zonder tornooien. "Gem." is de gemiddelde speeltijd van een speler in een wedstrijd waarin hij meedeed.</p>
      <div style="text-align:left">
        ${rijen.map(r => `<div class="stat-row"><span style="flex:1">${esc(r.naam)}${r.aantal ? '' : ' <small style="color:var(--txt2)">nog niets gespeeld</small>'}</span>
          <span style="font-variant-numeric:tabular-nums;color:var(--txt2);font-size:13px;min-width:96px;text-align:right">${r.aantal ? `${r.w}-${r.g}-${r.v} · ${r.voor}:${r.tegen}` : '—'}</span>
          <span style="font-variant-numeric:tabular-nums;font-weight:700;min-width:58px;text-align:right">${r.aantal ? r.gem + ' min' : ''}</span></div>`).join('')}
        <div class="stat-row" style="border-top:1px solid var(--bdr);margin-top:6px;padding-top:8px">
          <span style="flex:1;font-weight:700">Club samen</span>
          <span style="font-variant-numeric:tabular-nums;color:var(--txt2);font-size:13px;min-width:96px;text-align:right">${totaal.aantal} wedstrijden</span>
          <span style="font-variant-numeric:tabular-nums;font-weight:700;min-width:58px;text-align:right">${totaal.w}-${totaal.g}-${totaal.v}</span></div>
      </div>
      <button class="btn btn-pale" style="margin-top:12px" onclick="showClubExport('${clubId}')">${icI(IC.download)} Alles in een Excel-bestand</button>
      <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Sluiten</button>`);
  } catch (e) { meld(clubFoutTekst(e)); }
}
// ZEG WAT ER MISGING. "Ophalen mislukt" hield de reden voor zich, en dan blijft er niets over dan het
// opnieuw proberen — terwijl het net nooit vanzelf goed komt (zie cloudWedstrijdVeilig). De melding
// van de fout erbij, kort, zodat een volgende keer meteen duidelijk is waar het vastliep.
function clubFoutTekst(e) {
  const m = (e && e.message) ? String(e.message) : '';
  if (m === 'fb-timeout') return 'De databank antwoordde niet op tijd. Kijk je verbinding na en probeer opnieuw.';
  return 'Ophalen mislukt. Sluit dit venster en probeer opnieuw.' + (m ? ` (${m})` : '');
}
async function showClubExport(clubId) {
  if (!fbdb || !(isOwner || (myClubs || {})[clubId])) return;
  openModal(`<h3>${icI(IC.download)} Clubexport</h3>
    <p id="ce-melding" style="font-size:13px;color:var(--txt2);text-align:left">Gegevens van alle ploegen ophalen…</p>
    <button class="btn btn-gray" style="margin-top:10px" onclick="closeModal()">Annuleren</button>`);
  const meld = t => { const el = document.getElementById('ce-melding'); if (el) el.textContent = t; };
  try {
    const ploegen = await clubExportOphalen(clubId, meld);
    if (!ploegen.length) { meld('Geen ploegen gevonden waarvan je de gegevens mag lezen.'); return; }
    const seizoenen = ceSeizoenen(ploegen);
    ceState = { clubId, ploegen, seizoen: seizoenen[0] || 'alle' };
    ceVenster();
  } catch (e) { meld(clubFoutTekst(e)); }
}
// EXPORT VAN JE EIGEN PLOEG (Tims keuze, 25-08-2026). De clubexport hierboven zit bij Clubbeheer, en
// daar komt een gewone ploegbeheerder niet. Voor hem bestond er enkel export PER WEDSTRIJD: wilde hij
// de speeltijd van een heel seizoen in Excel, dan moest hij dertig bestanden samenvoegen of het aan
// de clubbeheerder vragen. Dat is precies het cijfer dat een trainer meeneemt naar een gesprek.
//
// Hergebruikt het volledige apparaat van de clubexport (ceState, ceVenster, doClubExport en alle
// clubExport*Rijen-functies) met één ploeg in de lijst. De gegevens komen hier NIET uit Firebase maar
// uit wat er lokaal staat — een ploegbeheerder mag `clubs/{id}/teams` niet lezen, en zo werkt het
// meteen ook zonder verbinding. De vorm is identiek aan wat clubExportOphalen oplevert.
async function showPloegExport() {
  if (!canSeeStats()) return;
  const kern = (typeof getTeamsV2 === 'function' ? getTeamsV2() : [])[0] || null;
  // DE NAAM EERST, HET ID NIET (Tims melding, 27-08-2026). Hier stond een filter op
  // `m.teamId === activeTeamId`, en die gaf ALTIJD NUL: `activeTeamId` is het id van de PLOEG
  // (een push-key als `-OvsVr0sXAIrjQ9fMBlo`), terwijl een wedstrijd het id van haar SPELERSKERN
  // draagt (`mqoa89dwfqp61w65js`). Die twee worden milliseconden na elkaar aangemaakt en lijken op
  // elkaar, maar ze zijn niet uitwisselbaar — zie het incident van 21-08-2026, waar dezelfde
  // verwarring me al eens op een verkeerd spoor zette.
  // De statistiekenpagina lost dit al jaren op met de NAAM (`teamNames[activeTeamId]`), en dat is
  // meteen de juiste bron: het is exact het veld dat op elke wedstrijd staat. Het id blijft als
  // tweede kans staan voor wedstrijden zonder naam.
  const naam = teamNames[activeTeamId] || (kern && kern.name) || 'Ploeg';
  let wedstrijden = [];
  try { wedstrijden = (await dbAll()).filter(Boolean); } catch (e) {}
  // Enkel de wedstrijden van DEZE ploeg: de lokale opslag is niet per ploeg gescheiden (zie
  // cleanupOrphanMatches), dus zonder deze filter zouden wedstrijden van een andere ploeg op
  // hetzelfde toestel mee in het bestand belanden.
  const eigen = wedstrijden.filter(m => (m.teamName && m.teamName === naam) || (!m.teamName && m.teamId && m.teamId === activeTeamId));
  // Een tornooi in CONCEPT hoort niet in een bestand dat naar een bestuur gaat: het telt voor niemand
  // mee (zie trnIsConcept in core.js). Zijn wedstrijden vallen daarmee ook weg — ze zijn enkel via hun
  // tornooi te herkennen, dus dat gebeurt hieronder op `tournamentId`.
  const tornooien = {};
  try { (getTournaments() || []).forEach(t => { if (t && t.id && !trnIsConcept(t)) tornooien[t.id] = t; }); } catch (e) {}
  const zonderConcept = eigen.filter(m => !matchInConceptTornooi(m));
  const ploegen = [{ id: activeTeamId || 'lokaal', naam, spelers: (kern && kern.players) || [], tornooien, wedstrijden: zonderConcept }];
  const seizoenen = ceSeizoenen(ploegen);
  ceState = { clubId: null, ploegen, seizoen: seizoenen[0] || 'alle', ploegModus: true };
  ceVenster();
}
function ceZetSeizoen(v) { if (ceState) { ceState.seizoen = v; ceVenster(); } }
function ceVenster() {
  const s = ceState; if (!s) return;
  const seizoenen = ceSeizoenen(s.ploegen);
  const w = s.ploegen.reduce((n, pl) => n + ceMatches(pl, false).length, 0);
  const t = s.ploegen.reduce((n, pl) => n + ceMatches(pl, true).length, 0);
  // Eén venster voor twee gevallen: de clubexport (alle ploegen, uit de databank) en de export van je
  // eigen ploeg (lokaal, sinds v1.9.3). Alleen de kop, de inleiding en de telregel verschillen — de
  // knoppen en de bestanden zijn identiek, en dat hoort ook zo: het is dezelfde export.
  const ploegModus = !!s.ploegModus;
  openModal(`<h3>${icI(IC.download)} ${ploegModus ? 'Seizoen exporteren' : 'Clubexport'}</h3>
    <p style="font-size:13px;color:var(--txt2);text-align:left;margin-bottom:10px">${ploegModus
      ? `De cijfers van <b>${esc(s.ploegen[0].naam)}</b> in één bestand, om mee te nemen naar een gesprek of zelf mee te rekenen.`
      : 'Alle ploegen van deze club, rechtstreeks uit de databank — dus ook ploegen die je op dit toestel nooit opende.'}</p>
    <div class="fg"><label>Seizoen</label>
      <select onchange="ceZetSeizoen(this.value)">
        ${seizoenen.map(z => `<option value="${esc(z)}" ${s.seizoen === z ? 'selected' : ''}>${esc(z)}</option>`).join('')}
        <option value="alle" ${s.seizoen === 'alle' ? 'selected' : ''}>Alle seizoenen</option>
      </select></div>
    <p style="font-size:13px;text-align:left;margin:0 0 12px">${ploegModus ? '' : `<b>${s.ploegen.length}</b> ${s.ploegen.length === 1 ? 'ploeg' : 'ploegen'} · `}<b>${w}</b> ${w === 1 ? 'wedstrijd' : 'wedstrijden'}${t ? ` · <b>${t}</b> in tornooien` : ''}</p>
    <button class="btn btn-org" onclick="doClubExport('excel')">${icI(IC.table)} Excel — alles in één bestand</button>
    <p style="font-size:12px;color:var(--txt2);text-align:left;margin:6px 0 14px">Zes tabbladen: <b>Overzicht</b>, <b>Spelers</b> (per speler, over zijn ploegen samen), <b>Spelers per ploeg</b>, <b>Wedstrijden</b>, <b>Speeltijd</b> en <b>Tornooiwedstrijden</b>.</p>
    <div class="sec" style="margin-top:0">Of los, als CSV</div>
    <button class="btn btn-pale" onclick="doClubExport('speeltijd')">${icI(IC.table)} Speeltijd per speler</button>
    <button class="btn btn-pale" style="margin-top:6px" onclick="doClubExport('wedstrijden')">${icI(IC.table)} Wedstrijdenlijst</button>
    <p style="font-size:12px;color:var(--txt2);text-align:left;margin:6px 0 12px">Tornooiwedstrijden staan apart en tellen niet mee in de speeltijd: hun korte wedstrijdjes zouden je gemiddelden vertekenen. Spelernotities en kwetsuurdetails zitten er bewust niet in.</p>
    <div id="ce-melding" style="font-size:13px;color:var(--org2);min-height:18px;text-align:left"></div>
    <button class="btn btn-gray" style="margin-top:6px" onclick="closeModal()">Sluiten</button>`);
}
function ceDownload(naam, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = naam;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function doClubExport(soort) {
  const s = ceState; if (!s) return;
  const meld = t => { const el = document.getElementById('ce-melding'); if (el) el.textContent = t; };
  const dag = new Date().toISOString().slice(0, 10);
  const sz = s.seizoen === 'alle' ? 'alle-seizoenen' : s.seizoen.replace('/', '-');
  // Bestandsnaam naar de ploeg in ploegmodus: "u11ip-export-2026-2027-…" zegt meer dan de clubnaam
  // wanneer er maar één ploeg in zit.
  const club = ((s.ploegModus ? (s.ploegen[0] || {}).naam : activeClubName) || 'club').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  try {
    if (soort === 'excel') {
      const bladen = [
        { naam: 'Overzicht', rijen: clubExportOverzichtRijen(s.ploegen) },
        { naam: 'Spelers', rijen: clubExportSpelerRijen(s.ploegen) },
        { naam: 'Spelers per ploeg', rijen: clubExportSpelerPerPloegRijen(s.ploegen) },
        { naam: 'Wedstrijden', rijen: clubExportWedstrijdRijen(s.ploegen) },
        { naam: 'Speeltijd', rijen: clubExportSpeeltijdRijen(s.ploegen, false) },
        { naam: 'Tornooiwedstrijden', rijen: clubExportSpeeltijdRijen(s.ploegen, true) },
      ];
      ceDownload(`${club}-export-${sz}-${dag}.xlsx`, xlsxBlob(bladen));
      meld(`${bladen[1].rijen.length - 1} spelers · ${bladen[3].rijen.length - 1} wedstrijden · ${bladen[5].rijen.length - 1} regels tornooi.`);
    } else if (soort === 'speeltijd') {
      const rijen = clubExportSpeeltijdRijen(s.ploegen, false);
      csvBestand(`${club}-speeltijd-${sz}-${dag}.csv`, rijen);
      meld(`${rijen.length - 1} regels.`);
    } else {
      const rijen = clubExportWedstrijdRijen(s.ploegen);
      csvBestand(`${club}-wedstrijden-${sz}-${dag}.csv`, rijen);
      meld(`${rijen.length - 1} wedstrijden.`);
    }
  } catch (e) { meld('Bestand maken mislukt. Probeer opnieuw.'); }
}
// ===================== SPELER OVERZETTEN (eigenaarstool) =====================
// Verplaatst een speler permanent van de roster van de ene ploeg naar een andere (bv. een
// jeugdspeler die na een seizoen doorschuift naar een oudere leeftijdscategorie), met behoud
// van een blijvende speleridentiteit (globalId) zodat het carrière-overzicht in
// loadPlayerDetail() (stats-settings.js) de wedstrijden bij beide ploegen kan samenbrengen.
// De clubbeheerder mag dit binnen de ploegen van zijn eigen club (fase 2c; voorheen owner-only).
let ptState = null;
function renderPlayerTransfer() {
  // Speler overzetten is een club-operatie (binnen de ploegen van één club) — toegankelijk voor
  // de clubbeheerder (de eigenaar is dat ook voor zijn club). Gescoped op _clubBeheerId.
  const clubIds = Object.keys(myClubs || {});
  if (!clubIds.length) return '<div class="hdr"><button class="back" onclick="terug(\'clubbeheer\')">‹</button><h1>Spelers doorschuiven</h1></div><div class="content"><p style="text-align:center;color:var(--txt2)">Geen toegang.</p></div>';
  setTimeout(loadPlayerTransferView, 0);
  return `<div class="hdr"><button class="back" onclick="terug('clubbeheer')">‹</button><h1>${icI(IC.swap)} Spelers doorschuiven</h1></div>
  <div class="content" id="playertransfer-content"><p style="text-align:center;color:var(--txt2)">Laden...</p></div>`;
}
// teams/{id}/roster staat in Firebase soms als array (via de gewone lokale sync,
// cloudOnLocalTeamsSave), soms als object met een push-id-sleutel (een ploeg net aangemaakt via
// de admin-aanmaakflow in showRequestAdminModal — zie createNewCloudTeam). Beide vormen normaliseren
// naar een array, zodat lezen én terugschrijven (doTransferPlayer) consistent werken.
function normalizeRosterArray(val) {
  if (!val) return [];
  return Array.isArray(val) ? val : Object.values(val);
}
async function loadPlayerTransferView() {
  const el = document.getElementById('playertransfer-content');
  if (!el || !fbdb) return;
  const clubIds = Object.keys(myClubs || {});
  if (!clubIds.length) return;
  const clubId = (_clubBeheerId && myClubs[_clubBeheerId]) ? _clubBeheerId : clubIds[0];
  try {
    // Via de club-index i.p.v. een globale /teams-lezing: dat laatste is enkel voor de eigenaar
    // leesbaar, terwijl clubs/{id}/teams door de clubbeheerder gelezen mag worden (vooruit-
    // compatibel met fase 2d). Enkel ploegen van DEZE club, zodat een transfer binnen de club blijft.
    const clubTeams = (await fbOnce(fbdb.ref('clubs/' + clubId + '/teams'))).val() || {};
    const teamIds = Object.keys(clubTeams);
    const teams = (await Promise.all(teamIds.map(async id => {
      try {
        const t = (await fbOnce(fbdb.ref('teams/' + id))).val() || {};
        const rosterArr = normalizeRosterArray(t.roster);
        const roster = rosterArr[0] || null;
        // Ook ploegen zonder spelers tonen (bv. net aangemaakt) — enkel zonder roster-node (naam onbekend) overslaan.
        return { id, name: roster && roster.name, players: (roster && roster.players) || [] };
      } catch (e) { return null; }
    }))).filter(t => t && t.name).sort((a, b) => ploegNaamVgl(a.name, b.name));
    if (teams.length < 2) { el.innerHTML = '<p style="text-align:center;color:var(--txt2)">Je hebt minstens twee ploegen in deze club nodig om een speler over te zetten.</p>'; return; }
    ptState = { teams, srcTeamId: teams[0].id, dstTeamId: '', gekozen: new Set() };
    el.innerHTML = renderPlayerTransferForm();
  } catch (e) {
    el.innerHTML = '<p style="text-align:center;color:var(--org2)">Kon de ploegen niet laden. Probeer opnieuw.</p>';
  }
}
function playerLabel(p) { return ((p.firstName || '') + ' ' + (p.lastName || '')).trim() || p.name || '(naamloos)'; }
function renderPlayerTransferForm() {
  const s = ptState; if (!s) return '';
  const srcTeam = s.teams.find(t => t.id === s.srcTeamId);
  const players = srcTeam ? srcTeam.players : [];
  const dstOptions = s.teams.filter(t => t.id !== s.srcTeamId);
  if (!dstOptions.some(t => t.id === s.dstTeamId)) s.dstTeamId = (dstOptions[0] || {}).id || '';
  return `
    <div class="card">
      <div class="fg"><label>Van ploeg</label>
        <select onchange="ptSrcChange(this.value)">${s.teams.map(t => `<option value="${esc(t.id)}" ${s.srcTeamId===t.id?'selected':''}>${esc(t.name)}</option>`).join('')}</select></div>
      <div class="fg" style="margin-bottom:0"><label>Naar ploeg</label>
        ${dstOptions.length ? `<select onchange="ptState.dstTeamId=this.value">${dstOptions.map(t => `<option value="${esc(t.id)}" ${s.dstTeamId===t.id?'selected':''}>${esc(t.name)}</option>`).join('')}</select>` : '<p style="color:var(--txt2);font-size:13px;margin:0">Geen andere ploeg beschikbaar.</p>'}</div>
    </div>
    ${ptUndoHtml()}
    ${/* Vinkjes en geen keuzelijstje: bij een seizoensovergang gaan er vijftien spelers samen mee, en
         één speler kiezen is dan hetzelfde als er één aanvinken. Er blijft altijd iemand achter — wie
         stopt, of wie een jaar in dezelfde categorie blijft — dus "allemaal" mag geen automatisme zijn. */ ''}
    <div class="sec">Wie gaat mee? (${s.gekozen.size}/${players.length})</div>
    <div class="card">
      ${players.length ? `<div style="display:flex;gap:6px;margin-bottom:10px">
        <button class="btn btn-pale btn-sm" style="width:auto;margin:0" onclick="ptAlle(true)">Allemaal</button>
        <button class="btn btn-gray btn-sm" style="width:auto;margin:0" onclick="ptAlle(false)">Niemand</button>
      </div>
      ${sortedByName(players.map(p => ({ ...p, name: playerLabel(p) }))).map(p => `
        ${/* EIGEN RIJSTIJL, NIET .ts-team-row (Tim, 29-11-2026: "op een donker scherm niet zichtbaar, lichte
             tekst op licht kaartje"). .ts-team-row is de ploegkaart: lichtgroen, ook in donkere modus, en
             enkel de ploegnaam krijgt daar een donkere tekstkleur. Een gewone spelersnaam erin werd dus
             lichte tekst op een licht vlak. .pt-rij volgt het thema (zie index.html). */ ''}
        <div class="pt-rij${s.gekozen.has(p.id) ? ' aan' : ''}" onclick="ptToggle('${p.id}')">
          <div class="bulk-vink" style="margin-right:0;${s.gekozen.has(p.id) ? 'background:var(--grn);border-color:var(--grn)' : ''}">${s.gekozen.has(p.id) ? icI(IC.done) : ''}</div>
          <span style="flex:1;font-size:15px">${esc(playerLabel(p))}</span>
          ${p.number ? `<span style="font-size:13px;color:var(--txt2)">${esc(p.number)}</span>` : ''}
        </div>`).join('')}`
      : `<p style="color:var(--txt2);font-size:14px;margin:0">Deze ploeg heeft nog geen spelers.</p>`}
    </div>
    <button class="btn btn-green" onclick="confirmTransferPlayer()">${icI(IC.swap)} Overzetten</button>
    <p style="font-size:12px;color:var(--txt2);margin-top:10px">Wie je aanvinkt, verdwijnt uit de spelerslijst van de bronploeg en komt bij de doelploeg. Zijn wedstrijden en statistieken bij de bronploeg blijven behouden, en op zijn spelerspagina blijft "Carrière — eerder bij" werken.<br><br>Wie achterblijft en gestopt is, haal je uit de spelerslijst via <b>Spelers</b> — daar kan je dat ook ongedaan maken.</p>`;
}
function ptToggle(id) {
  if (!ptState) return;
  if (ptState.gekozen.has(id)) ptState.gekozen.delete(id); else ptState.gekozen.add(id);
  const el = document.getElementById('playertransfer-content');
  if (el) el.innerHTML = renderPlayerTransferForm();
}
function ptAlle(aan) {
  if (!ptState) return;
  const src = ptState.teams.find(t => t.id === ptState.srcTeamId);
  ptState.gekozen = new Set(aan ? (src ? src.players.map(p => p.id) : []) : []);
  const el = document.getElementById('playertransfer-content');
  if (el) el.innerHTML = renderPlayerTransferForm();
}
function ptSrcChange(val) {
  ptState.srcTeamId = val; ptState.gekozen = new Set();
  if (ptState.dstTeamId === val) ptState.dstTeamId = '';
  // Enkel het formulier herbouwen met de al-geladen ptState — een volledige render() zou
  // via renderPlayerTransfer() opnieuw loadPlayerTransferView() triggeren, dat ptState.srcTeamId
  // meteen terug op de eerste ploeg (België) zou zetten en de keuze onmogelijk maakte.
  const el = document.getElementById('playertransfer-content');
  if (el) el.innerHTML = renderPlayerTransferForm();
}
function confirmTransferPlayer() {
  const s = ptState;
  if (!s || !s.gekozen.size) { showToast('Vink aan wie meegaat.', 'err'); return; }
  if (!s.dstTeamId || s.dstTeamId === s.srcTeamId) { showToast('Kies een andere doelploeg.', 'err'); return; }
  const srcTeam = s.teams.find(t => t.id === s.srcTeamId);
  const dstTeam = s.teams.find(t => t.id === s.dstTeamId);
  if (!srcTeam || !dstTeam) return;
  const mee = srcTeam.players.filter(p => s.gekozen.has(p.id));
  const blijft = srcTeam.players.length - mee.length;
  openModal(`<h3>${icI(IC.swap)} ${mee.length === 1 ? 'Speler' : mee.length + ' spelers'} overzetten?</h3>
    <p style="font-size:14px;margin-bottom:10px">Van <b>${esc(srcTeam.name)}</b> naar <b>${esc(dstTeam.name)}</b>.</p>
    <div style="max-height:35vh;overflow-y:auto;text-align:left;font-size:13px;border:1px solid var(--bdr);border-radius:8px;padding:8px;margin-bottom:10px">
      ${sortedByName(mee.map(p => ({ ...p, name: playerLabel(p) }))).map(p => `<div style="padding:2px 0">${esc(playerLabel(p))}</div>`).join('')}
    </div>
    <p style="font-size:13px;color:var(--txt2);margin-bottom:14px">${blijft
      ? `${blijft} ${blijft === 1 ? 'speler blijft' : 'spelers blijven'} bij ${esc(srcTeam.name)}.`
      : `De spelerslijst van ${esc(srcTeam.name)} wordt daarmee leeg.`} Wedstrijden en statistieken blijven bij beide ploegen zoals ze zijn.</p>
    <button class="btn btn-green" onclick="doTransferPlayer()">${icI(IC.check)} Ja, overzetten</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
// Eén stap terug na een doorschuifbeurt: de twee spelerslijsten zoals ze waren. Bewust met dezelfde
// vervaltermijn als bij het bulk aanpassen — een knop van vorige week die belooft iets ongedaan te
// maken, is verwarrender dan nuttig.
const PT_UNDO_KEY = 'voetbal_kern_undo';
function ptUndoBeschikbaar() {
  try {
    const u = JSON.parse(localStorage.getItem(PT_UNDO_KEY) || 'null');
    if (!u || !u.src || !u.dst) return null;
    if (Date.now() - (u.when || 0) > 24 * 60 * 60 * 1000) return null;
    return u;
  } catch (e) { return null; }
}
function ptUndoHtml() {
  const u = ptUndoBeschikbaar();
  if (!u) return '';
  return `<div class="nudge" style="margin-bottom:12px">${icI(IC.history)} <b>${u.aantal} ${u.aantal === 1 ? 'speler' : 'spelers'}</b> doorgeschoven van ${esc(u.srcNaam)} naar ${esc(u.dstNaam)}.
    <button class="btn btn-orgpale btn-sm" style="margin-top:8px;width:100%" onclick="ptUndo()">Ongedaan maken</button>
    <button class="btn btn-gray btn-sm" style="margin-top:6px;width:100%" onclick="ptUndoVergeten()">Sluiten</button></div>`;
}
function ptUndoVergeten() { try { localStorage.removeItem(PT_UNDO_KEY); } catch (e) {} const el = document.getElementById('playertransfer-content'); if (el) el.innerHTML = renderPlayerTransferForm(); }
async function ptUndo() {
  const u = ptUndoBeschikbaar();
  if (!u || !fbdb) return;
  try {
    await Promise.all([
      fbdb.ref('teams/' + u.srcId + '/roster').set(u.src),
      fbdb.ref('teams/' + u.dstId + '/roster').set(u.dst),
    ]);
    try { localStorage.removeItem(PT_UNDO_KEY); } catch (e) {}
    // Ook de kijkers die er door het doorschuiven bijkwamen weer weg, en de koppelingen terug naar de oude ploeg.
    for (const u2 of new Set(u.volgers || [])) { try { await stopVolgenPloeg(u.dstId, u2); } catch (e) {} }
    if ((u.gids || []).length) {
      const oud = (normalizeRosterArray(u.src)[0] || {}).players || [];
      await kinderenMeeVolgen(u.srcId, u.gids.map(gid => { const p = oud.find(x => x.globalId === gid); return p ? { gid, rid: p.id, naam: p.name || '' } : null; }).filter(Boolean));
    }
    showToast('Teruggezet.', 'ok');
    loadPlayerTransferView();
  } catch (e) { showToast('Terugzetten mislukt, probeer opnieuw.', 'err'); }
}
async function doTransferPlayer() {
  const s = ptState;
  // Speler overzetten is een club-operatie: eigenaar of clubbeheerder (spiegelt de UI-gate in
  // renderPlayerTransfer, die op myClubs gate't). De rules dwingen de fijne club-scoping af.
  if (!s || !fbdb || !(isOwner || Object.keys(myClubs || {}).length)) return;
  closeModal();
  try {
    const [srcSnap, dstSnap] = await Promise.all([
      fbOnce(fbdb.ref('teams/' + s.srcTeamId + '/roster')),
      fbOnce(fbdb.ref('teams/' + s.dstTeamId + '/roster')),
    ]);
    // Normaliseren naar array (zie normalizeRosterArray hierboven) — en in dat array-formaat
    // terugschrijven, ook als de ploeg tot nu toe het object-formaat had. Beide vormen worden
    // door elke lezer (hier, loadPlayerTransferView, applyCloudTeams) al tolerant ingelezen.
    const srcRoster = normalizeRosterArray(srcSnap.val()), dstRoster = normalizeRosterArray(dstSnap.val());
    if (!srcRoster[0] || !dstRoster[0]) {
      showToast('Kon de ploegdata niet laden, probeer opnieuw.', 'err'); return;
    }
    const gekozen = [...s.gekozen];
    const mee = (srcRoster[0].players || []).filter(p => gekozen.includes(p.id));
    if (!mee.length) { showToast('Spelers niet gevonden, probeer opnieuw.', 'err'); return; }
    // De twee lijsten bewaren zoals ze NU zijn, vóór we ze wijzigen — dat is de stap terug.
    const undo = { when: Date.now(), aantal: mee.length,
      srcId: s.srcTeamId, dstId: s.dstTeamId,
      srcNaam: (s.teams.find(t => t.id === s.srcTeamId) || {}).name || '',
      dstNaam: (s.teams.find(t => t.id === s.dstTeamId) || {}).name || '',
      src: jclone(srcRoster), dst: jclone(dstRoster) };
    // Eén nieuw record per speler: een verse lokale id in de doelploeg, maar hetzelfde blijvende
    // globalId — dát is wat "Carrière — eerder bij" laat werken.
    const zonderGlobalId = [];
    // Staat dezelfde persoon (zelfde globalId) al in de doelploeg, dan komt er geen tweede record bij:
    // dat zou hem dubbel in de lijst zetten. Hij verdwijnt dan enkel uit de bronploeg.
    const alInDoel = new Set((dstRoster[0].players || []).map(p => p.globalId).filter(Boolean));
    const nieuwe = [];
    mee.forEach(p => {
      const globalId = p.globalId || uid();
      if (!p.globalId) zonderGlobalId.push({ oudId: p.id, globalId });
      if (alInDoel.has(globalId)) return;
      nieuwe.push(Object.assign({}, p, { id: uid(), globalId }));
    });
    srcRoster[0].players = (srcRoster[0].players || []).filter(p => !gekozen.includes(p.id));
    // DE GRAFSTEEN (28-11-2026) — dit was de echte oorzaak van "Morris staat nog in beide ploegen".
    // applyCloudTeams voegt per speler samen en bewaart wie de cloud niet kent maar het toestel wél
    // ("cloud kent hem niet: bewaren"), tenzij er een grafsteen is. Zonder grafsteen zette elk toestel
    // dat de speler nog in zijn cache had hem bij het openen van de app terug in de bronploeg. De
    // gewone verwijderknop zet die steen via saveTeamsV2 (_stempelSpelers); hier schreven we de lijst
    // rechtstreeks weg en sloegen dat over. Zelfde vorm als _stempelSpelers: speler-id -> tijdstip.
    srcRoster[0].deletedPlayers = Object.assign({}, srcRoster[0].deletedPlayers || {});
    gekozen.forEach(id => { srcRoster[0].deletedPlayers[id] = Date.now(); });
    dstRoster[0].players = (dstRoster[0].players || []).concat(nieuwe);
    // Eén schrijfbeurt per ploeg, niet één per speler: bij vijftien spelers zou dat vijftien keer
    // dezelfde lijst overschrijven, met evenveel kansen om er halfweg uit te vallen.
    await Promise.all([
      fbdb.ref('teams/' + s.srcTeamId + '/roster').set(srcRoster),
      fbdb.ref('teams/' + s.dstTeamId + '/roster').set(dstRoster),
    ]);
    try { localStorage.setItem(PT_UNDO_KEY, JSON.stringify(undo)); } catch (e) {}
    // NALEZEN (28-11-2026). Bij Morris Van Speybroeck stond hij na het doorschuiven in de doelploeg én
    // nog in de bronploeg, zonder dat iets dat meldde: de schrijfbeurt gaf geen fout, maar de
    // bronlijst bleek achteraf niet bijgewerkt. Daarom lezen we beide lijsten terug en zeggen we het
    // hardop als het niet klopt, in plaats van "overgezet" te melden over iets half.
    // Eén herstelpoging voor de bronploeg; lukt dat niet, dan een duidelijke melding.
    const klopt = async () => {
      const [a, b] = await Promise.all([fbOnce(fbdb.ref('teams/' + s.srcTeamId + '/roster')), fbOnce(fbdb.ref('teams/' + s.dstTeamId + '/roster'))]);
      const sp = (normalizeRosterArray(a.val())[0] || {}).players || [];
      const dp = (normalizeRosterArray(b.val())[0] || {}).players || [];
      const nogBron = sp.filter(p => gekozen.includes(p.id)).length;
      const inDoel = new Set(dp.map(p => p.globalId));
      const ontbreekt = mee.filter(p => !inDoel.has(p.globalId || (zonderGlobalId.find(z => z.oudId === p.id) || {}).globalId)).length;
      return { nogBron, ontbreekt };
    };
    let controle = await klopt();
    if (controle.nogBron) {
      try { await fbdb.ref('teams/' + s.srcTeamId + '/roster').set(srcRoster); } catch (e) {}
      controle = await klopt();
    }
    if (controle.nogBron || controle.ontbreekt) {
      showToast(`Let op: ${controle.nogBron ? controle.nogBron + ' speler(s) staan nog bij de bronploeg' : ''}${controle.nogBron && controle.ontbreekt ? ' en ' : ''}${controle.ontbreekt ? controle.ontbreekt + ' ontbreken bij de doelploeg' : ''}. Controleer de spelerslijsten.`, 'err');
      loadPlayerTransferView();
      return;
    }
    // Carrière-backfill: had de speler nog geen globalId, dan dragen zijn historische wedstrijden
    // bij de bronploeg het zonet gegenereerde id ook niet — en blijft "Carrière — eerder bij" bij
    // een eerste overzetting leeg. Best-effort: het globalId terugschrijven in elke wedstrijd van
    // de bronploeg waarin hij (op rosterId) meespeelde. Een fout hier breekt de overzetting niet.
    // Eén doorloop over de wedstrijden voor álle spelers die nog geen globalId hadden, niet één
    // doorloop per speler.
    if (zonderGlobalId.length) {
      try {
        const msnap = await fbOnce(fbdb.ref('teams/' + s.srcTeamId + '/matches'));
        const matches = msnap.val() || {};
        for (const mid of Object.keys(matches)) {
          const players = matches[mid] && matches[mid].players;
          if (!Array.isArray(players)) continue;
          let changed = false;
          players.forEach(p => {
            if (!p || p.globalId) return;
            const hit = zonderGlobalId.find(z => z.oudId === p.rosterId);
            if (hit) { p.globalId = hit.globalId; changed = true; }
          });
          if (changed) await fbdb.ref('teams/' + s.srcTeamId + '/matches/' + mid + '/players').set(players);
        }
      } catch (e) {}
    }
    // Wie aan een van deze spelers gekoppeld is, volgt ook de nieuwe ploeg (kinderenMeeVolgen in speler-object.js). Een fout hier
    // breekt het doorschuiven niet. Wie erbij kwam, onthouden we voor "Ongedaan maken".
    const inDoelNu = dstRoster[0].players || [];
    const gids = mee.map(p => p.globalId || (zonderGlobalId.find(z => z.oudId === p.id) || {}).globalId).filter(Boolean);
    const spelersMee = gids.map(gid => { const p = inDoelNu.find(x => x.globalId === gid) || {}; return { gid, rid: p.id, naam: p.name || '' }; });
    const volg = await kinderenMeeVolgen(s.dstTeamId, spelersMee, s.srcTeamId);
    undo.volgers = volg.nieuw; undo.gids = gids;
    try { localStorage.setItem(PT_UNDO_KEY, JSON.stringify(undo)); } catch (e) {}
    const n = mee.length, nv = new Set(volg.nieuw).size;
    showToast(`${n} ${n === 1 ? 'speler' : 'spelers'} overgezet.${nv ? ` ${nv} ${nv === 1 ? 'gekoppeld account volgt' : 'gekoppelde accounts volgen'} nu ook ${undo.dstNaam || 'de nieuwe ploeg'}.` : ''}${volg.fouten ? ' Niet elk gekoppeld account kon toegevoegd worden; kijk na bij Spelers koppelen.' : ''}`, volg.fouten ? 'err' : 'ok');
    // Op het scherm blijven: de knop "Ongedaan maken" staat hier, en bij een seizoensovergang
    // schuif je meestal meteen de volgende ploeg door.
    loadPlayerTransferView();
  } catch (e) {
    showToast('Overzetten mislukt, probeer opnieuw.', 'err');
  }
}
// NIET MEER BEREIKBAAR VANUIT DE APP sinds v1.6.1 — de schakelaar is weg (zie de uitleg in
// teams-tournaments.js). De functie blijft bestaan voor het testharnas, dat een kijker nabootst
// zonder tweede account. Met een argument kan je hem uitdrukkelijk aan- of uitzetten.
function toggleViewerMode(aan) {
  viewerMode = (aan === undefined) ? !viewerMode : !!aan;
  closeModal();
  updateCloudChip();
  if (view === 'live' || view === 'detail' || view === 'home' || view === 'beheer') render();
}
function cloudLogout() {
  clearLocalDeviceData(currentUser ? currentUser.uid : null);
  // Eerst uit de aanwezigheidslijst, dán afmelden: na het afmelden weigeren de regels het wissen en
  // zou dit toestel nog tot een minuut als "online" blijven staan.
  presenceStop();
  try { fbauth.signOut(); } catch (e) {}
  activeTeamId = null; userTeams = {}; isAdmin = false; isGuest = false; viewerMode = false;
  closeModal();
}
// Afmelden. Een GAST wordt bovendien verwijderd i.p.v. enkel afgemeld: zijn anonieme account is
// daarna toch onbruikbaar (er hangt geen e-mailadres aan om mee terug te keren) en bleef anders als
// wees in Firebase staan — bij elke nieuwe gast komt er dan weer een bij.
// Enkel bij `isAnonymous`: een gewoon account verwijderen zou de gebruiker zijn toegang kosten.
// Bewust gekoppeld aan deze knop en niet aan het sluiten van de app: de signalen daarvoor
// (visibilitychange, pagehide) vuren ook als iemand even naar een andere app kijkt, en op iOS komt
// er bij het wegvegen vaak helemaal geen signaal.
async function authDoSignOut() {
  const user = currentUser;
  const uid = user ? user.uid : null;
  const wasGast = !!(user && user.isAnonymous);
  clearLocalDeviceData(uid);
  presenceStop();   // zie cloudLogout: opruimen kan enkel zolang je nog aangemeld bent
  const afmelden = () => { try { fbauth.signOut(); } catch (e) {} };
  if (wasGast) {
    // Eerst zijn lidmaatschap en index-records opruimen — daarna mag het niet meer, want zonder
    // account weigeren de regels elke schrijfactie en blijft hij als naamloze kijker in de
    // ledenlijst staan. Pas daarna het account zelf. Mislukt dat, dan gewoon afmelden: een gast
    // mag hier nooit op vastlopen.
    try { await wisEigenCloudSporen(uid); } catch (e) {}
    try { await user.delete(); } catch (e) { afmelden(); }
  } else {
    afmelden();
  }
  activeTeamId = null; userTeams = {}; isAdmin = false; isGuest = false; viewerMode = false;
}

// Cryptografisch sterke uitnodigingscode (6 tekens, A-Z0-9) i.p.v. Math.random(),
// die niet ontworpen is voor beveiligingsdoeleinden.
function genInviteToken() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => chars[b % chars.length]).join('');
}
// ---- Ploeg aanmaken ----
// `stil` (optioneel, achtste parameter) is er voor wie MEERDERE ploegen in één beweging aanmaakt:
// het slaat de schermsprong onderaan over. Zonder dat sprong de app bij twintig ploegen twintig keer
// van scherm (of, bij joinAsMember, twintig keer van actieve ploeg — met elke keer een herlaadbeurt
// van kern en wedstrijden). Zie rbfaCkToepassen in import-cal.js.
//
// GEEFT HET NIEUWE PLOEG- EN KERN-ID TERUG. Wie meteen iets op die verse ploeg wil schrijven, hoeft
// de kern dan niet eerst terug te gaan ophalen. Zuiver toevoegend: geen enkele bestaande aanroeper
// leest de teruggeefwaarde.
async function createTeam(name, clubId, joinAsMember, defaultMatchType, defaultFormation, defaultPeriodKey, defaultQuarterDuration, stil) {
  if (joinAsMember === undefined) joinAsMember = true; // standaard: maker wordt ploegbeheerder (lid)
  if (!currentUser || !fbdb) return null;
  name = (name || '').trim(); if (!name) return null;
  // Standaard wedstrijdvorm + opstelling (staan klaar bij een nieuwe wedstrijd, per wedstrijd aanpasbaar).
  const dMatchType = MATCH_TYPES[defaultMatchType] ? defaultMatchType : '8v8';
  const dForms = FORMATIONS[dMatchType] || [];
  const dFormation = dForms.some(f => f.name === defaultFormation) ? defaultFormation : (dForms[0] ? dForms[0].name : '');
  // Aantal blokken + blokduur horen ook bij de ploeg (sinds v0.45.0). Ongeldig of niets meegegeven:
  // 4 kwarten van 15, precies wat er vroeger vast in de wizard stond.
  const dPeriodKey = PERIOD_TYPES[defaultPeriodKey] ? defaultPeriodKey : 'kwarten';
  const dDur = Number(defaultQuarterDuration) > 0 ? Number(defaultQuarterDuration) : (DUR_DEFAULT[dPeriodKey] || 15);
  const teamId = fbdb.ref('teams').push().key;
  const uid = currentUser.uid;
  const token = genInviteToken();
  const initialRosterId = fbdb.ref('teams/' + teamId + '/roster').push().key;
  const info = { name, createdBy: uid, createdAt: Date.now(), inviteToken: token };
  if (clubId) {
    info.clubId = clubId; // clubmodel: koppel meteen aan de club (fase 2)
    // Clubnaam gedenormaliseerd op de ploeg zetten (fase 2f) zodat ook kijkers — die de clubs-node
    // niet mogen lezen — de clubnaam zien in de header en de groepering op het ploegkeuzescherm.
    try { const cn = (await fbOnce(fbdb.ref('clubs/' + clubId + '/info/name'))).val(); if (cn) info.clubName = cn; } catch (e) {}
    // Het clublogo hoort hier om exact dezelfde reden bij. Voordien stond enkel de naam hier en kwam
    // het logo alleen op een ploeg terecht via writeClubLogo(), die over de ploegen loopt die op dat
    // moment bestaan — een ploeg die je daarna aanmaakte, bleef dus zonder logo (in de app én op elke
    // PDF) tot iemand het logo opnieuw opsloeg.
    try { const cl = (await fbOnce(fbdb.ref('clubs/' + clubId + '/info/logo'))).val(); if (cl) info.clubLogo = cl; } catch (e) {}
  }
  await fbdb.ref('teams/' + teamId).set({
    info,
    // Hybride (fase 2d): de clubbeheerder kan kiezen om de ploeg zelf mee te beheren (als lid) of
    // niet (puur via zijn clubrol). Bij niet-lid blijft members leeg tot een trainer aangesteld wordt.
    members: joinAsMember ? { [uid]: 'admin' } : {},
    club: { name, logo: '', theme: null },
    // useNumbers: false — een nieuwe ploeg start zonder vaste rugnummers (v0.55.0). LET OP: die
    // regel leeft op TWEE aanmaakwegen: hier (cloud, "Nieuwe ploeg in deze club") en in newTeam()
    // (lokaal scherm). De eerste versie zette hem enkel lokaal, en Tim maakt ploegen via de club
    // aan — het vinkje stond dus gewoon weer aan (gemeld 22-08-2026).
    roster: { [initialRosterId]: { id: initialRosterId, name, players: [], trainers: [], defaultMatchType: dMatchType, defaultFormation: dFormation, defaultPeriodKey: dPeriodKey, defaultQuarterDuration: dDur, useNumbers: false, fromCloud: true } }
  });
  // Registreer de ploeg in de club-index. Faalt dit stil én is de maker geen lid (joinAsMember
  // uit), dan zou de ploeg nergens zichtbaar zijn — meld het dan minstens.
  if (clubId) { try { await fbdb.ref('clubs/' + clubId + '/teams/' + teamId).set(true); } catch (e) { showToast('Ploeg aangemaakt, maar registreren in de club mislukte — herlaad Clubbeheer en probeer opnieuw.', 'err'); } }
  // Sla uitnodigingstoken ook op als directe lookup (geen query nodig bij vervoegen)
  await fbdb.ref('invites/' + token).set({ teamId, createdBy: uid, createdAt: Date.now() });
  if (joinAsMember) {
    await fbdb.ref('users/' + uid + '/teams/' + teamId).set('admin');
    userTeams[teamId] = 'admin';
    // `stil`: bij het aanmaken van een reeks ploegen NIET van actieve ploeg wisselen. Dat wisselen
    // trekt kern en wedstrijden opnieuw binnen, dus twintig keer wisselen kost twintig herlaadbeurten
    // — en aan het eind sta je toch in de laatst aangemaakte ploeg in plaats van waar je was.
    if (!stil) await selectTeam(teamId);
  } else if (!stil) {
    // Clubbeheerder beheert de ploeg via zijn clubrol, niet als lid → terug naar het cluboverzicht,
    // waar de nieuwe ploeg nu verschijnt.
    // Aangemaakt vanuit App-beheer → Clubs? Dan dáár blijven en enkel hertekenen. Naar Clubbeheer
    // sturen zou de eigenaar op "Je beheert momenteel geen club" doen belanden, want dat scherm werkt
    // op myClubs — precies het gat dat deze knop komt dichten.
    if (view === 'clubsadmin') loadClubsAdminView();
    else go('clubbeheer');
  }
  return { teamId, rosterId: initialRosterId };
}

// ---- Ploeg vervoegen via uitnodigingscode ----
// Twee maanden (Tims keuze, 25-08-2026). Lang genoeg dat een ouder de link rustig kan opvolgen,
// kort genoeg dat een doorgestuurde link van vorig seizoen niet meer werkt.
const INVITE_GELDIG_DAGEN = 60;
const INVITE_GELDIG_MS = INVITE_GELDIG_DAGEN * 24 * 60 * 60 * 1000;
function inviteVerlopen(inv) {
  const c = inv && inv.createdAt;
  if (!c) return false;   // geen datum bekend → laten werken, zie de toelichting bij joinTeamByToken
  return (Date.now() - c) > INVITE_GELDIG_MS;
}
function inviteGeldigTot(inv) {
  const c = inv && inv.createdAt;
  if (!c) return '';
  return new Date(c + INVITE_GELDIG_MS).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' });
}
// Eén tekst per uitkomst van joinTeamByToken, want ze wordt op vier plaatsen gelezen (de opstartflow
// tweemaal, het codeveld op het gastscherm en het venster "Ploeg volgen via code"). Stond die tekst
// op elke plek apart, dan kreeg je bij een nieuwe uitkomst — zoals 'verlopen' en 'geweerd' in
// v1.9.2 — op drie van de vier plaatsen de verkeerde melding ("geen verbinding").
function joinFoutTekst(result) {
  if (result === 'not_found') return 'Code niet gevonden. Controleer de code en probeer opnieuw.';
  if (result === 'verlopen') return 'Deze uitnodiging is verlopen. Vraag de ploegbeheerder om een nieuwe link of code.';
  if (result === 'geweerd') return 'Je hebt geen toegang meer tot deze ploeg. Neem contact op met de ploegbeheerder.';
  return 'Geen verbinding — controleer je internet en probeer opnieuw.';
}
async function joinTeamByToken(token) {
  if (!currentUser || !fbdb) return null;
  token = (token || '').trim().toUpperCase();
  // fbOnce() i.p.v. een ruwe once('value'): offline resolvet die nooit, waardoor de hele
  // opstartflow (onAuthChanged) hier voor altijd zou blijven hangen (eeuwig blanco scherm
  // na de splash) — zie de fbOnce-toelichting in core.js.
  let snap;
  try { snap = await fbOnce(fbdb.ref('invites/' + token)); } catch (e) { return 'offline'; }
  if (!snap.exists()) return 'not_found';
  const teamId = snap.val().teamId;
  if (!teamId) return 'not_found';
  // UITNODIGINGEN VERLOPEN (Tims keuze, 25-08-2026: twee maanden). Een link van vorig seizoen werkte
  // vandaag nog. Uitnodigingen van vóór deze versie dragen wél een createdAt — dat veld bestaat al
  // sinds het begin — maar ontbreekt het toch, dan laten we de link werken: iemand buitensluiten op
  // een gegeven dat er niet is, is de verkeerde kant om te vergissen.
  if (inviteVerlopen(snap.val())) return 'verlopen';
  const uid = currentUser.uid;
  // Bewust verwijderd door een beheerder? Dan niet opnieuw binnenlaten. De Firebase-regels weigeren
  // de schrijfactie ook, maar zonder deze controle zou je enkel een kale foutmelding krijgen.
  try { if ((await fbOnce(fbdb.ref('teams/' + teamId + '/removed/' + uid))).exists()) return 'geweerd'; }
  catch (e) { /* geen leesrecht of offline: de regels vangen het alsnog op */ }
  let existing;
  try { existing = await fbOnce(fbdb.ref('teams/' + teamId + '/members/' + uid)); } catch (e) { return 'offline'; }
  if (!existing.exists()) {
    await fbdb.ref('teams/' + teamId + '/members/' + uid).set('viewer');
    await fbdb.ref('users/' + uid + '/teams/' + teamId).set('viewer');
    userTeams[teamId] = 'viewer';
  } else {
    const role = existing.val();
    userTeams[teamId] = role;
    // Cache herstellen (kan leeg zijn na een bug of herinstallatie)
    await fbdb.ref('users/' + uid + '/teams/' + teamId).set(role).catch(() => {});
  }
  // EEN UITNODIGING PER SPELER (v2.42.0): naast het volgen van de ploeg ook meteen aan die speler gekoppeld.
  const uitn = snap.val() || {};
  if (uitn.gid) await spelerUitnodigingAanvaarden(teamId, token, uitn);
  // NA HET VOLGEN NAAR HET STARTSCHERM, NIET IN DE PLOEG (Tim, 28-11-2026: de app opent bij iedereen op het
  // scherm waar je je ploegen, de wedstrijden van vandaag en je spelers ziet). De nieuwe ploeg staat daar nu
  // in de lijst. Enkel een GAST gaat wel rechtstreeks de ploeg in: die heeft dat scherm niet (zie
  // GUEST_ALLOWED_VIEWS) en volgt één wedstrijd of ploeg via een link.
  if (isGuest) await selectTeam(teamId);
  else { await preloadTeamNames(); await go('teamselect', undefined, true); }
  return 'ok';
}
// Legt de koppeling op spelerniveau voor wie via een uitnodiging PER SPELER binnenkomt: playerLinks (het
// account zelf, met de code van de uitnodiging zodat de regels ze kunnen nakijken) en de spiegel voor het
// overzicht van de beheerder. Wie al gekoppeld is, blijft zoals hij was. Een fout houdt het volgen van de
// ploeg niet tegen: de ouder is binnen, enkel de koppeling ontbreekt, en dat zeggen we.
async function spelerUitnodigingAanvaarden(teamId, token, inv) {
  try {
    const uid = currentUser.uid, gid = inv.gid;
    const bestaat = (await fbOnce(fbdb.ref('playerLinks/' + uid + '/' + gid))).exists();
    if (!bestaat) {
      await fbdb.ref('playerLinks/' + uid + '/' + gid).set({ t: teamId, n: inv.p || '', i: token });
      try {
        const cid = (await fbOnce(fbdb.ref('teams/' + teamId + '/info/clubId'))).val();
        if (cid) {
          const rec = { p: inv.p || '', t: teamId, i: token };
          const accNaam = currentUser.displayName || currentUser.email || ''; if (accNaam) rec.a = accNaam;
          await fbdb.ref('clubs/' + cid + '/spelerKoppelingen/' + gid + '/' + uid).set(rec);
        }
      } catch (e) { /* het overzicht van de beheerder is bijzaak */ }
    }
    mijnSpelerLinks[gid] = mijnSpelerLinks[gid] || { t: teamId, n: inv.p || '' };
    showToast(`Je bent gekoppeld aan ${inv.p || 'de speler'}.`, 'ok');
  } catch (e) {
    showToast('Je volgt de ploeg, maar het koppelen aan de speler lukte niet. Vraag de beheerder om het te controleren.', 'err');
  }
}

// ---- Uitnodigingslink tonen ----
// QR-code lokaal tekenen met de meegeleverde generator (qr/qrcode.js). Vroeger kwam dit plaatje van
// api.qrserver.com: dat werkte niet zonder internet — net aan de zijlijn waar je iemand wil laten
// aansluiten — en het stuurde de uitnodigings-URL mét geldige code naar een externe server.
// Levert een SVG (scherp op elk scherm, geen canvas nodig). Faalt de generator of ontbreekt hij,
// dan geeft dit een lege string terug en toont de modal de bestaande tekstfallback met code + link.
function qrSvg(data, px) {
  if (typeof qrcode !== 'function') return '';
  try {
    const qr = qrcode(0, 'M'); // 0 = automatisch de kleinste passende versie
    qr.addData(data);
    qr.make();
    const size = px || 180;
    return `<div style="width:${size}px;height:${size}px;background:#fff;border-radius:10px;padding:6px;box-sizing:border-box" role="img" aria-label="QR-code uitnodiging">
      ${qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div>`;
  } catch (e) { console.error('qrSvg:', e); return ''; }
}
async function showInviteModal(teamId) {
  // Bepaal welke ploeg: meegegeven of actieve ploeg
  const tid = teamId || activeTeamId;
  if (!tid) return;

  // Als beheerder meerdere ploegen heeft, toon eerst een keuze
  const adminTeams = Object.entries(userTeams).filter(([, role]) => role === 'admin');
  if (!teamId && !activeTeamId && adminTeams.length > 1) {
    // Laad namen van alle beheerde ploegen
    openModal(`<h3>${icI(IC.link)} Kies een ploeg</h3>
      <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">Voor welke ploeg wil je de uitnodigingscode delen?</p>
      <div id="invite-team-list"><p style="text-align:center;color:var(--txt2)">Laden...</p></div>
      <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
    const listEl = document.getElementById('invite-team-list');
    if (listEl) {
      const items = await Promise.all(adminTeams.map(async ([id]) => {
        try { const s = await fbOnce(fbdb.ref('teams/' + id + '/info/name')); return { id, name: s.val() || id }; }
        catch (e) { return { id, name: id }; }
      }));
      if (listEl) listEl.innerHTML = items.map(t =>
        `<button class="btn btn-pale" style="margin-bottom:8px" onclick="showInviteModal('${t.id}')">${esc(t.name)}</button>`
      ).join('');
    }
    return;
  }

  // Haal token op en zorg dat het ook in /invites/ staat
  let info, token, inv = null, autoNieuw = false;
  try {
    const infoSnap = await fbOnce(fbdb.ref('teams/' + tid + '/info'));
    info = infoSnap.val() || {};
    token = info.inviteToken || '???';
    // Zorg dat /invites/{token} bestaat (voor ploegen aangemaakt vóór deze fix)
    const invSnap = await fbOnce(fbdb.ref('invites/' + token));
    if (!invSnap.exists() && currentUser) {
      inv = { teamId: tid, createdBy: currentUser.uid, createdAt: Date.now() };
      await fbdb.ref('invites/' + token).set(inv);
    } else inv = invSnap.val();
    // EEN VERLOPEN CODE VERVANGT ZICHZELF (Tim, 08-11-2026: "kan de app niet automatisch een nieuwe
    // maken als die vervallen is?"). Dit venster is het moment waarop je een link deelt, dus hier
    // zorgen we dat ze geldig is. Enkel voor een beheerder: de regels laten niemand anders een
    // uitnodiging schrijven, en een ouder die een oude link opent kan dus niets aanmaken (die krijgt
    // de melding "verlopen" en vraagt het aan jou). De oude code blijft in /invites staan, zodat zo'n
    // ouder "verlopen" leest en niet "niet gevonden". Eerst de nieuwe uitnodiging wegschrijven en pas
    // dan de ploeg erheen laten wijzen: mislukt het halverwege, dan blijft de oude toestand heel.
    // Lukt het niet (offline), dan verandert er niets: het venster toont de verlopen code zoals
    // voorheen, met de knop om zelf een nieuwe te maken.
    if (isAdmin && currentUser && inv && inviteVerlopen(inv)) {
      try {
        const nieuwToken = genInviteToken();
        const verse = { teamId: tid, createdBy: currentUser.uid, createdAt: Date.now() };
        await fbdb.ref('invites/' + nieuwToken).set(verse);
        await fbdb.ref('teams/' + tid + '/info/inviteToken').set(nieuwToken);
        token = nieuwToken; inv = verse; autoNieuw = true;
      } catch (e) { /* blijft verlopen tonen, zie hierboven */ }
    }
  } catch (e) {
    showToast('Kon de uitnodiging niet laden (geen verbinding). Probeer het later opnieuw.', 'err');
    return;
  }
  const teamName = info.name || 'Ploeg';
  // GELDIGHEID TONEN (v1.9.2). Een uitnodiging vervalt sinds deze versie na twee maanden. Dat moet
  // je zien vóór je ze deelt, niet pas wanneer een ouder meldt dat de link niet werkt. Zonder datum
  // in de uitnodiging (oude ploegen) zeggen we niets: dan vervalt ze ook niet.
  const verlopenNu = inviteVerlopen(inv);
  const geldigTot = inviteGeldigTot(inv);
  const nieuwRegel = autoNieuw
    ? `<p style="text-align:center;font-size:12px;color:var(--org2);font-weight:600;margin:0 0 6px">${icI(IC.warn)} De vorige code was verlopen, dus er is automatisch een nieuwe aangemaakt. Oude links werken niet meer: deel deze opnieuw.</p>`
    : '';
  const geldigRegel = nieuwRegel + (verlopenNu
    ? `<p style="text-align:center;font-size:12px;color:var(--org2);font-weight:600;margin:0 0 10px">${icI(IC.warn)} Deze uitnodiging is verlopen. Maak hieronder een nieuwe code aan.</p>`
    : (geldigTot ? `<p style="text-align:center;font-size:12px;color:var(--txt2);margin:0 0 10px">Geldig tot <b>${esc(geldigTot)}</b>. Daarna maakt de app zelf een nieuwe code aan zodra je dit venster opent.</p>` : ''));

  const joinUrl = 'https://timbuyse.github.io/MatchDelegate/?join=' + token;
  const shareText = 'Volg ' + teamName + ' via MatchDelegate. Open de link of gebruik code ' + token + '.';
  const qr = qrSvg(joinUrl);
  openModal(`<h3>${icI(IC.link)} Uitnodiging — ${esc(teamName)}</h3>
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">${qr ? 'Scan de QR-code of deel de link.' : 'Deel de link of de code hieronder.'} Werkt ook voor mensen zonder account.</p>
    ${qr ? `<div id="invite-qr-wrap" style="display:flex;justify-content:center;margin-bottom:12px">${qr}</div>`
         : `<p style="text-align:center;color:var(--org2);font-size:12px;margin-bottom:8px">${icI(IC.warn)} QR-code niet beschikbaar — gebruik de code of link hieronder.</p>`}
    <div class="invite-code" style="margin-bottom:8px${verlopenNu ? ';opacity:.5' : ''}">${token}</div>
    ${geldigRegel}
    <button class="btn btn-green" onclick="(navigator.share ? navigator.share({title:'MatchDelegate',url:'${joinUrl}',text:'${shareText.replace(/'/g,"\\'")}'}):navigator.clipboard.writeText('${joinUrl}').then(()=>showToast('Link gekopieerd!','ok')))">${icI(IC.share)} Delen / Link kopiëren</button>
    ${isAdmin ? `<button class="btn btn-orgpale" style="margin-top:8px" onclick="confirmRegenerateInviteToken('${tid}')">${icI(IC.warn)} Nieuwe code genereren (oude wordt ongeldig)</button>` : ''}
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Sluiten</button>`);
}
function confirmRegenerateInviteToken(tid) {
  openModal(`<h3>${icI(IC.warn)} Nieuwe uitnodigingscode?</h3>
    <p style="text-align:center;color:var(--txt2);font-size:14px;margin-bottom:16px">De huidige code/link werkt daarna niet meer. Gebruik dit als een oude code per ongeluk verspreid raakte.</p>
    <button class="btn btn-org" onclick="doRegenerateInviteToken('${tid}')">${icI(IC.warn)} Nieuwe code genereren</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="showInviteModal('${tid}')">Annuleren</button>`);
}
async function doRegenerateInviteToken(tid) {
  if (!isAdmin || !tid || !fbdb) return;
  try {
    const infoSnap = await fbOnce(fbdb.ref('teams/' + tid + '/info'));
    const oldToken = (infoSnap.val() || {}).inviteToken;
    const newToken = genInviteToken();
    await fbdb.ref('teams/' + tid + '/info/inviteToken').set(newToken);
    await fbdb.ref('invites/' + newToken).set({ teamId: tid, createdBy: currentUser.uid, createdAt: Date.now() });
    if (oldToken) await fbdb.ref('invites/' + oldToken).remove().catch(() => {});
    showToast('Nieuwe code gegenereerd.', 'ok');
  } catch (e) { showToast('Genereren mislukt, probeer opnieuw.', 'err'); }
  showInviteModal(tid);
}

// ---- Kijker vraagt ploegbeheer aan ----
function confirmRequestCoAdmin() {
  openModal(`<h3>${icI(IC.edit)} Ploegbeheer aanvragen</h3>
    <p style="color:var(--txt2);font-size:14px;margin-bottom:16px">Je vraagt de beheerder van <b>${esc(getClubName() || 'deze ploeg')}</b> om ploegbeheerder te worden. De beheerder moet dit eerst goedkeuren voordat je wedstrijden kan aanmaken of bewerken.</p>
    <button class="btn btn-green" onclick="closeModal();requestCoAdmin()">Aanvraag versturen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function requestCoAdmin() {
  const tid = activeTeamId;
  if (!tid || !currentUser || !fbdb) return;
  const ref = fbdb.ref('teamAdminRequests/' + tid + '/' + currentUser.uid);
  let snap;
  try { snap = await fbOnce(ref); }
  catch (e) { showToast('Kon niet controleren of er al een aanvraag loopt (geen verbinding). Probeer later opnieuw.', 'err'); return; }
  if (snap.exists()) { showToast('Je aanvraag is al verstuurd. Wacht op goedkeuring van de beheerder.', 'err'); return; }
  try {
    await ref.set({ name: currentUser.displayName || '', email: currentUser.email || '', requestedAt: Date.now() });
    showToast('Aanvraag verstuurd. De beheerder ziet ze bij het openen van de app (Leden).', 'ok');
  } catch (e) { showToast('Aanvraag mislukt, probeer opnieuw.', 'err'); }
}

// ---- Kijkers van de actieve ploeg tonen (enkel beheerder) ----
// Hoe de ledenlijst gerangschikt staat. 'rol' is de oude volgorde (beheerders eerst) en blijft de
// standaard; 'naam' sorteert op achternaam. Niet bewaard tussen sessies — zelfde afweging als bij de
// filter op de wedstrijdenlijst: een volgorde die je bij het openen niet ziet staan, verwart.
let membersSort = 'rol';
function setMembersSort(s) { membersSort = (s === 'naam') ? 'naam' : 'rol'; showMembersModal(); }
async function showMembersModal() {
  const tid = activeTeamId;
  if (!tid || !isAdmin) return;
  const teamName = getClubName() || 'deze ploeg';
  const sbtn = (s, l) => `<button type="button" class="${membersSort === s ? 'act' : ''}" onclick="setMembersSort('${s}')">${l}</button>`;
  openModal(`<h3>${icI(IC.players)} Leden — ${esc(teamName)}</h3>
    <div class="tgl" style="margin:0 0 8px">${sbtn('rol', 'Op rol')}${sbtn('naam', 'Op achternaam')}</div>
    <div class="fg" style="margin-bottom:10px"><input id="members-search" type="text" placeholder="Zoek op naam of e-mail..." oninput="filterMembersList(this.value)"></div>
    <div id="members-list"><p style="text-align:center;color:var(--txt2)">Laden...</p></div>
    <button class="btn btn-gray" style="margin-top:10px" onclick="closeModal()">Sluiten</button>`);
  try {
    const [miSnap, memSnap] = await Promise.all([
      fbOnce(fbdb.ref('memberInfo/' + tid)),
      fbOnce(fbdb.ref('teams/' + tid + '/members')),
    ]);
    // Aanvragen apart en tolerant: als deze read faalt (bv. rechtenkwestie) mag dat de rest
    // van de ledenlijst niet laten falen — dan tonen we gewoon geen openstaande aanvragen.
    const reqSnap = await fbOnce(fbdb.ref('teamAdminRequests/' + tid)).catch(() => null);
    // De koppelingen kijker → speler. Even tolerant als de aanvragen hierboven: staan de regels nog
    // niet gepubliceerd, dan blijft dit leeg en toont de lijst gewoon geen gekoppelde spelers.
    const mpSnap = await fbOnce(fbdb.ref('teams/' + tid + '/memberPlayers')).catch(() => null);
    // De koppelingen account → trainer van de hele club. Enkel voor wie ze mag leggen (eigenaar of
    // clubbeheerder); een gewone ploegbeheerder leest deze tak niet en ziet hier dus niets van.
    const trSnap = magTrainersKoppelen() ? await fbOnce(fbdb.ref('clubs/' + activeClubId + '/trainers')).catch(() => null) : null;
    const trainersMap = (trSnap && trSnap.val()) || {};
    const info = miSnap.val() || {};
    const members = memSnap.val() || {};
    const requests = (reqSnap && reqSnap.val()) || {};
    const memberPlayers = (mpSnap && mpSnap.val()) || {};
    // De VOORSTELLEN voor een kind van deze ploeg (zie modalKindVoorstellen in speler-object.js). Even tolerant als de
    // rest: staan de regels nog niet live, dan blijft dit leeg en toont de lijst geen voorstellen.
    const vzSnap = activeClubId ? await fbOnce(fbdb.ref('clubs/' + activeClubId + '/spelerVerzoeken/' + tid)).catch(() => null) : null;
    const verzoeken = (vzSnap && vzSnap.val()) || {};
    // De kern van deze ploeg, om een roosterid als naam te kunnen tonen. ALLEEN voor de ACTIEVE
    // ploeg: het id van een kern is niet hetzelfde als het ploeg-id in de cloud (ze schelen één
    // teken — zie het incident van 21-08-2026), dus daarop zoeken geeft stil de verkeerde lijst.
    // In cloud-modus staat de kern van de actieve ploeg altijd vooraan. Opent een clubbeheerder de
    // leden van een ándere ploeg, dan is die kern hier niet en blijft het koppelen daar dicht.
    const kernLijst = (tid === activeTeamId ? (getTeamsV2()[0] || {}).players : null) || [];
    // Haal ontbrekende memberInfo op via users-node (enkel voor leden zonder info)
    const missingUids = Object.keys(members).filter(u => !info[u]);
    await Promise.all(missingUids.map(async u => {
      try {
        const s = await fbOnce(fbdb.ref('users/' + u));
        const d = s.val();
        if (d) info[u] = { name: d.displayName || d.name || '', email: d.email || '' };
      } catch (e) {}
    }));
    // OP ROL OF OP ACHTERNAAM (Tim, 27-09-2026). "Op rol" is wat het altijd was: beheerders eerst.
    // "Op achternaam" gebruikt dezelfde regel als elke spelerslijst in de app (byLastNameNl): op de
    // FAMILIENAAM, met de voornaam als tiebreaker — zo zoek je een naam altijd op dezelfde plaats.
    // Wie geen naam heeft, zakt daar naar onderen; die regels verhuizen toch naar de uitklapper.
    const memberNaam = u => ((info[u] || {}).name || '').trim();
    const uids = Object.keys(members).sort((a, b) => membersSort === 'naam'
      ? (memberNaam(a) ? 0 : 1) - (memberNaam(b) ? 0 : 1) || byLastNameNl({ name: memberNaam(a) }, { name: memberNaam(b) })
      : (members[a] === 'admin' ? 0 : 1) - (members[b] === 'admin' ? 0 : 1));
    // NAAMLOZE LEDEN APART (Tim, 27-09-2026, met een schermafbeelding van zijn ledenlijst: "die
    // hebben daar geen meerwaarde"). Wie een GASTLINK gebruikt, wordt door joinTeamByToken als gewoon
    // 'viewer' ingeschreven — zo krijgt hij leesrecht — maar hij heeft geen naam en geen e-mailadres.
    // Hij bleef dus voorgoed als "(naam nog niet gekend)" in de lijst staan en telde mee als kijker,
    // en het is er één PER TOESTEL. Dezelfde regel kan ook iemand zijn die op een uitnodiging tikte en
    // de app daarna nooit opende; van buitenaf zijn die twee niet te onderscheiden.
    // Vandaar: wie een merkje 'guest' draagt heet Gast (zie writeMemberInfo, vanaf v1.74.0), en al wie
    // naam én e-mail mist, verhuist naar een uitklapper onderaan — mét zijn knoppen, zodat opruimen
    // kan wanneer jij dat wil.
    const rijen = uids.map(uid => {
      const role = members[uid];
      const mi = info[uid] || {};
      const isGast = mi.role === 'guest';
      const naamloos = !mi.name && !mi.email;
      // ZEG NIET TWEE KEER DAT ER NIETS IS (Tim, 27-09-2026: "naam niet gekend en mailadres niet
      // gekend, dat is toch logisch bij gasten"). In de uitklapper hieronder is élke regel naamloos —
      // dat twee keer per regel herhalen is ruis. In de plaats: wat hij wél is, plus een kort
      // kenmerk uit zijn gebruikerscode. Dat laatste is het enige waarmee je twee naamloze regels uit
      // elkaar houdt, en het is ook wat je terugvindt bij "Eerder verwijderd" als je er een weghaalt.
      const kenmerk = '#' + String(uid).slice(-6);
      const naam = mi.name || (isGast ? 'Gast' : 'Onbekend lid');
      const email = mi.email || (isGast ? 'volgt mee via een gastlink' : 'gast, of iemand die de app nooit opende');
      const badge = role === 'admin'
        ? `<span class="ts-role admin">${icI(IC.edit)} Ploegbeheerder</span>`
        : isGast
          ? `<span class="ts-role viewer">${icI(IC.eye)} Gast</span>`
          : `<span class="ts-role viewer">${icI(IC.eye)} Kijker</span>`;
      // Onbevestigd adres = de naam hierboven steunt op niets. Geen blokkade (jij gaf zelf de
      // uitnodiging en kent de persoon meestal), maar je hoort het wel te zien vóór je promoveert.
      // Bij een naamloze regel zeggen we het NIET: daar staat toch geen naam die ergens op steunt, en
      // een waarschuwing over een adres dat niet bestaat leest als een probleem dat het niet is.
      const bevestigd = !!mi.verified || naamloos;
      // GEKOPPELDE SPELERS (v1.72.0). OOK BIJ EEN BEHEERDER (Tim, 27-09-2026): een trainer of
      // afgevaardigde is vaak zelf ouder. Voor hem verandert het niets aan wat hij mág zien — dat is
      // al alles — maar hij krijgt zijn kind wel als tegel op zijn startscherm, één tik ver.
      // De knop staat er alleen wanneer de kern van deze ploeg hier bekend is — zie kernLijst.
      const gekoppeld = Object.keys((memberPlayers[uid] || {})).filter(k => memberPlayers[uid][k]);
      // ENKEL SPELERS DIE ER NOG ZIJN (v3.0.3). Een oude koppeling per ploeg naar een speler die doorschoof, wees
      // naar een kenmerk dat niet meer in de kern staat en gaf "Volgt: (speler niet meer in de kern)" — ruis die
      // een beheerder nergens kon opruimen. Zo'n weeskoppeling doet niets meer (de koppeling op spelerniveau
      // heeft haar vervangen), dus ze verschijnt hier niet. Ook als de kern van een andere ploeg hier niet
      // bekend is, staat er niets in plaats van een rij van onbekenden.
      const gekoppeldeNamen = gekoppeld.map(r => ((kernLijst.find(p => p.id === r) || {}).name || '')).filter(Boolean);
      const koppelRegel = gekoppeldeNamen.length
        ? `<div style="font-size:12px;color:var(--txt2)">${icI(IC.shirt)} Volgt: <b>${gekoppeldeNamen.map(esc).join(', ')}</b></div>` : '';
      // GEEN KNOP "KOPPEL AAN SPELER" MEER OP PLOEGNIVEAU (Tim, 28-11-2026). Een account aan een speler koppelen
      // gebeurt nu op clubniveau (Clubbeheer → Spelers koppelen) en geldt voor de speler, ook als hij doorschuift;
      // binnen de ploeg volgt "mijn speler" daaruit (zie mijnSpelersHerbereken in core.js). De regel hierboven
      // met wie het account volgt blijft, als uitleg.
      // "KIND VOORSTELLEN" (Tim, 29-11-2026): een ploegbeheerder kan voor een account dat nog geen kind volgt een kind
      // VOORSTELLEN; de clubbeheerder keurt het goed in Clubbeheer → Spelers.
      const vz = verzoeken[uid];
      const vzRegel = vz && vz.p
        ? `<div style="font-size:12px;color:var(--txt2)">${icI(IC.hourglass)} Voorstel in afwachting: <b>${esc(vz.p)}</b> <span style="text-decoration:underline;cursor:pointer;margin-left:6px" onclick="verzoekIntrekken('${jsq(uid)}')">Intrekken</span></div>` : '';
      // Voor een clubbeheerder of de eigenaar is het een SNELKOPPELING ("Kind koppelen", meteen, zonder goedkeuring; ook
      // een tweede kind kan), voor een gewone ploegbeheerder een VOORSTEL (enkel als er nog geen kind gekoppeld is).
      const koppelBtn = (!vz && !naamloos && kernLijst.length && activeClubId)
        ? (magTrainersKoppelen()
          ? `<button class="btn btn-pale btn-sm" onclick="modalKindKoppelen('${jsq(uid)}')">${icI(IC.shirt)} Kind koppelen</button>`
          : (!gekoppeldeNamen.length ? `<button class="btn btn-pale btn-sm" onclick="modalKindVoorstellen('${jsq(uid)}')">${icI(IC.shirt)} Kind koppelen</button>` : ''))
        : '';
      // ALS TRAINER HERKEND (Tim, 21-11-2026). Enkel bij een ploegbeheerder — de trainer is dezelfde
      // persoon — en enkel voor wie koppelen mag (eigenaar, clubbeheerder). Een trainersnaam hangt aan
      // het account op CLUBniveau: dezelfde persoon bij twee ploegen heeft één koppeling.
      const trainerNamen = typeof trainersMap[uid] === 'string' ? trainersMap[uid] : '';
      const trainerRegel = (role === 'admin' && trainerNamen)
        ? `<div style="font-size:12px;color:var(--txt2)">${icI(IC.clipboard)} Trainer: <b>${esc(trainerNamen)}</b></div>` : '';
      // GEEN KNOP "KOPPEL AAN TRAINER" MEER OP DE LEDENLIJST (Tim, 29-11-2026): een account aan een trainer koppelen kan
      // enkel nog door de clubbeheerder, in Clubbeheer → Trainers → "Trainers koppelen". De regel "Trainer: Naam"
      // hierboven blijft, zodat je ziet wie gekoppeld is.
      // Bij een NAAMLOZE regel enkel verwijderen. Van zo iemand weet je niet wie hij is: hem
      // ploegbeheerder maken of aan een kind koppelen is geen keuze die je op niets wil baseren, en
      // achter een gastlink zit vaak niet eens een echt account.
      const btns = naamloos
        ? `<button class="btn btn-red btn-sm" onclick="removeMember('${uid}')">Verwijderen</button>`
        : role !== 'admin'
        ? `${koppelBtn}<button class="btn btn-pale btn-sm" onclick="promoteMember('${uid}',${bevestigd ? 1 : 0})">Maak ploegbeheerder</button>
           <button class="btn btn-red btn-sm" onclick="removeMember('${uid}')">Verwijderen</button>`
        : `${koppelBtn}${uid !== currentUser?.uid
          ? `<button class="btn btn-gray btn-sm" onclick="demoteMember('${uid}')">Maak kijker</button>`
          : ''}${(uid !== currentUser?.uid && magTrainersKoppelen())
          // EEN PLOEGBEHEERDER VERWIJDEREN (Tim, 29-11-2026): enkel voor een clubbeheerder of de eigenaar, en niet jezelf.
          // Een gewone ploegbeheerder kan zijn collega dus niet wegsturen. Zelfde venster als bij een kijker (blokkeren of
          // enkel verwijderen).
          ? `<button class="btn btn-red btn-sm" onclick="removeMember('${uid}','admin')">Verwijderen</button>`
          : ''}`;
      return { uid, naamloos, html: `<div class="ts-team-row ml-row" data-search="${esc((naam + ' ' + email + ' ' + kenmerk).toLowerCase())}" style="cursor:default;flex-direction:column;align-items:stretch;gap:8px">
        <div style="display:flex;align-items:center;gap:8px">
          <span style="flex:1;font-size:15px;font-weight:700"><b>${esc(naam)}</b>${naamloos ? ` <small style="color:var(--txt2);font-weight:400;font-family:monospace">${esc(kenmerk)}</small>` : ''}<br><small style="color:var(--txt2);font-weight:400">${esc(email)}</small>${bevestigd ? '' : `<br><small style="color:var(--org2);font-weight:600">${icI(IC.warn)} e-mailadres niet bevestigd</small>`}</span>
          ${badge}
        </div>
        ${koppelRegel}
        ${vzRegel}
        ${trainerRegel}
        ${btns ?`<div style="display:flex;gap:6px;flex-wrap:wrap">${btns}</div>` : ''}
      </div>` };
    });
    const rows = rijen.filter(r => !r.naamloos).map(r => r.html);
    const naamloosRows = rijen.filter(r => r.naamloos).map(r => r.html);
    // Openstaande aanvragen
    const reqUids = Object.keys(requests).filter(u => !members[u] || members[u] !== 'admin');
    const reqRows = reqUids.map(uid => {
      const r = requests[uid];
      const naam = r.name || '(geen naam)';
      const email = r.email || '';
      // Naam en e-mail in een aanvraag zijn door de aanvrager zelf ingevuld. Of dat adres van hem
      // is, staat enkel in de ledeninformatie — daar kan hij niet over liegen.
      const reqBevestigd = !!((info[uid] || {}).verified);
      return `<div class="ts-team-row ml-row" data-search="${esc((naam + ' ' + email).toLowerCase())}" style="cursor:default;border-left:3px solid var(--org);flex-direction:column;align-items:stretch;gap:8px">
        <div><b>${esc(naam)}</b><br><small style="color:var(--txt2)">${esc(email)}</small>${reqBevestigd ? '' : `<br><small style="color:var(--org2);font-weight:600">${icI(IC.warn)} e-mailadres niet bevestigd</small>`}<br><small style="color:var(--org)">Vraagt ploegbeheer aan</small></div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-green btn-sm" onclick="approveCoAdmin('${uid}',${reqBevestigd ? 1 : 0})">Goedkeuren</button>
          <button class="btn btn-red btn-sm" onclick="rejectCoAdmin('${uid}')">Weigeren</button>
        </div>
      </div>`;
    });
    // GEWEERDE LEDEN (v1.9.2). Wie je verwijderde staat niet meer in de lijst hierboven, maar hij is
    // wél geblokkeerd voor de self-join — zonder deze sectie zou je nergens meer kunnen zien wie dat
    // zijn en zou iemand voorgoed buiten staan zonder dat je het kan terugdraaien.
    let removed = {};
    try { removed = (await fbOnce(fbdb.ref('teams/' + tid + '/removed'))).val() || {}; } catch (e) {}
    const removedUids = Object.keys(removed).filter(u => !members[u]);
    const removedRows = removedUids.map(uid => {
      const r = removed[uid] || {};
      const email = r.email || (info[uid] || {}).email || '';
      // Zonder naam kan je twee geweerde gasten niet uit elkaar houden — en dan is "toegang
      // herstellen" gokken welke van de twee je terugzet. Hetzelfde kenmerk als in de uitklapper
      // hierboven, zodat je de regel die je net weghaalde hier terugvindt.
      const kenmerk = '#' + String(uid).slice(-6);
      const naamRuw = r.name || (info[uid] || {}).name || '';
      const naam = naamRuw || 'Zonder naam';
      const wanneer = r.at ? new Date(r.at).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
      return `<div class="ts-team-row ml-row" data-search="${esc((naam + ' ' + email + ' ' + kenmerk).toLowerCase())}" style="cursor:default;flex-direction:column;align-items:stretch;gap:8px;opacity:.75">
        <div><b>${esc(naam)}</b>${naamRuw ? '' : ` <small style="color:var(--txt2);font-weight:400;font-family:monospace">${esc(kenmerk)}</small>`}${email ? `<br><small style="color:var(--txt2)">${esc(email)}</small>` : ''}${wanneer ? `<br><small style="color:var(--txt2)">geblokkeerd op ${esc(wanneer)}</small>` : ''}</div>
        <div style="display:flex;gap:6px"><button class="btn btn-pale btn-sm" onclick="herstelToegang('${uid}')">Toegang herstellen</button></div>
      </div>`;
    });
    // De teller telt de naamlozen apart: "15 kijkers" las als vijftien ouders met een account.
    const naamloosIds = new Set(rijen.filter(r => r.naamloos).map(r => r.uid));
    const beheerders = uids.filter(u => members[u] === 'admin').length;
    const viewers = uids.filter(u => members[u] !== 'admin' && !naamloosIds.has(u)).length;
    const el = document.getElementById('members-list');
    if (el) el.innerHTML =
      (reqRows.length ? `<p style="font-size:12px;font-weight:700;color:var(--org);margin-bottom:6px">OPENSTAANDE AANVRAGEN</p>${reqRows.join('')}<hr style="margin:10px 0">` : '')
      + (rows.length ? rows.join('') : (naamloosRows.length ? '' : '<p style="text-align:center;color:var(--txt2)">Nog niemand vervoegd.</p>'))
      + (naamloosRows.length ? `<details class="nudge nudge-fold" style="margin-top:10px">
        <summary>${icI(IC.eye)} <b>${naamloosRows.length} zonder naam</b></summary>
        <div class="nudge-body"><p style="font-size:12px;color:var(--txt2);margin:0 0 8px">Gasten die een wedstrijd volgden via een gastlink, en mensen die op een uitnodiging tikten maar de app nooit openden. Ze zien wat een kijker ziet. Je hoeft er niets mee te doen; wil je opruimen, dan kan dat hieronder — maar wie je verwijdert, raakt ook met een geldige link niet meer binnen tot je zijn toegang herstelt.</p>${naamloosRows.join('')}</div>
      </details>` : '')
      + (removedRows.length ? `<hr style="margin:10px 0"><p style="font-size:12px;font-weight:700;color:var(--txt2);margin-bottom:2px">EERDER VERWIJDERD (${removedRows.length})</p>
        <p style="font-size:12px;color:var(--txt2);margin:0 0 6px">Deze mensen kunnen zichzelf niet opnieuw toevoegen, ook niet met een oude uitnodigingslink.</p>${removedRows.join('')}` : '')
      + `<p style="text-align:center;color:var(--txt2);font-size:12px;margin-top:10px">${viewers} kijker${viewers===1?'':'s'} · ${beheerders} ploegbeheerder${beheerders===1?'':'s'}${naamloosRows.length ? ` · ${naamloosRows.length} zonder naam` : ''}</p>`;
  } catch (e) {
    console.error('Leden laden mislukt:', e);
    const el = document.getElementById('members-list');
    if (el) el.innerHTML = '<p style="text-align:center;color:var(--org2)">Kon de lijst niet laden.</p>';
  }
}

// Filtert de leden/aanvragen-rijen in de Leden-modal op naam/e-mail.
function filterMembersList(q) {
  const query = (q || '').trim().toLowerCase();
  document.querySelectorAll('#members-list .ml-row').forEach(row => {
    row.style.display = (!query || (row.getAttribute('data-search') || '').includes(query)) ? '' : 'none';
  });
}
async function approveCoAdmin(uid, bevestigd) {
  const tid = activeTeamId;
  if (!isAdmin || !tid || !fbdb) return;
  const doe = async () => {
    try {
      await fbdb.ref('teams/' + tid + '/members/' + uid).set('admin');
      await fbdb.ref('teamAdminRequests/' + tid + '/' + uid).remove();
      showMembersModal();
    } catch (e) { showToast('Goedkeuren mislukt, probeer opnieuw.', 'err'); }
  };
  if (bevestigd) { doe(); return; }
  showConfirm('Deze persoon heeft zijn e-mailadres niet bevestigd, dus er is geen bewijs dat dat adres van hem is. '
    + 'Toch goedkeuren als ploegbeheerder?', doe, 'Goedkeuren', 'btn-green');
}

async function rejectCoAdmin(uid) {
  const tid = activeTeamId;
  if (!isAdmin || !tid || !fbdb) return;
  try {
    await fbdb.ref('teamAdminRequests/' + tid + '/' + uid).remove();
    showMembersModal();
  } catch (e) { showToast('Weigeren mislukt, probeer opnieuw.', 'err'); }
}

async function demoteMember(uid) {
  if (!isAdmin || !activeTeamId || !fbdb) return;
  showConfirm('Wil je deze ploegbeheerder terugzetten naar kijker?', async () => {
    try {
      await fbdb.ref('teams/' + activeTeamId + '/members/' + uid).set('viewer');
      showMembersModal();
    } catch (e) { showToast('Degraderen mislukt, probeer opnieuw.', 'err'); }
  }, 'Terugzetten', 'btn-org');
}

// ===================== EEN KIJKER KOPPELEN AAN ZIJN EIGEN SPELER(S) =====================
// Tim, 27-09-2026: een ouder die de cijfers van zijn kind mag volgen. SINDS 28-11-2026 NIET MEER PER PLOEG: de
// knop "Koppel aan speler" bij de ledenlijst is weg. Koppelen gebeurt op clubniveau (Clubbeheer → Spelers koppelen,
// renderSpelerKoppel) en volgt de speler; binnen een ploeg leidt de app "mijn speler" daaruit af (zie
// mijnSpelersHerbereken in core.js). De oude koppelingen per ploeg (memberPlayers) blijven gelden.
// De tegel "mijn speler" op het startscherm, en het keuzelijstje bij meer dan één kind.
// De namen komen uit de kern van de actieve ploeg; een koppeling naar een speler die er niet meer in
// staat, valt er stil uit — dan hoort er ook geen tegel te zijn.
function mijnSpelerNamen() {
  const kern = (getTeamsV2()[0] || {}).players || [];
  return mijnSpelers().map(id => ({ id, naam: (kern.find(p => p.id === id) || {}).name || '' })).filter(x => x.naam);
}
// De ploegnaam waarop de spelerpagina filtert, is dezelfde waarop het startscherm filtert.
function _mijnSpelerPloeg() { return homeFilter === 'all' ? '' : homeFilter; }
// `half`: staat naast deze tegel ook "Trainerscijfers" (een trainer die ook een kind volgt), dan nemen
// ze samen één rij van twee halve tegels. Is er maar één, dan blijft ze over de volle breedte.
// De tegel naar de carrière van de gekoppelde speler(s) over alle ploegen heen (v2.40.0). Verschijnt
// wanneer er geen speler van DEZE ploeg aan hem gekoppeld is maar wel een speler in het speler-object:
// een ouder van wie de zoon naar een andere ploeg verhuisde, of die de ploeg verliet.
// VERWIJDERD (Tim, 29-11-2026: "ik zie de kaart 'Maxim Buyse – carrière' bij elke ploeg die ik open; dat is vreemd,
// het mag enkel staan bij de ploeg waar hij op dat moment basisspeler is"): de terugvaltegel mijnCarriereTegelHtml
// stond op ELKE ploeg waar het kind niet in de kern zit. De weg naar de carrière van een kind dat verhuisde of
// van wie je de ploeg verliet, is sinds v3.0 het blok "Mijn spelers" op het ploegkeuzescherm.
function mijnSpelerTegelHtml(half) {
  if (typeof heeftGekoppeldeSpeler !== 'function' || !heeftGekoppeldeSpeler()) return '';
  const lijst = mijnSpelerNamen();
  if (!lijst.length) return '';
  const een = lijst.length === 1;
  const actie = een
    ? `openPlayerDetail('${jsq(lijst[0].naam)}','${jsq(_mijnSpelerPloeg())}','${jsq(lijst[0].id)}')`
    : 'modalMijnSpelers()';
  // Over de volle breedte, net als de agenda eronder: met vier vaste tegels zou een vijfde een gat
  // naast zich laten staan. En voor een ouder is dít de tegel waarvoor hij de app opent.
  // EEN SPELERSKAART (Tims keuze, 27-09-2026, uit drie voorstellen). Niet het shirt — dat betekent
  // elders in de app "een speler op het veld", en achter deze tegel zitten cijfers. En niet de
  // staafjes van `chart`: die staan vlak erboven op de tegel Statistieken, en twee keer hetzelfde
  // teken onder elkaar leest slordig.
  return `<button class="tile tile-breed" style="${half ? 'min-width:0;line-height:1.2' : 'grid-column:1/-1'}" onclick="${actie}"><span class="tile-fi ic-i" aria-hidden="true">${IC.idCard}</span>`
    + `<span class="tl">${esc(een ? lijst[0].naam : 'Mijn spelers')}</span>`
    + `${een ? '' : `<span class="tc">${lijst.length} spelers</span>`}</button>`;
}
function modalMijnSpelers() {
  const lijst = mijnSpelerNamen();
  if (!lijst.length) return;
  openModal(`<h3>${icI(IC.shirt)} Mijn spelers</h3>
    <div class="place-chips">${lijst.map(x => `<span class="place-chip" onclick="closeModal();openPlayerDetail('${jsq(x.naam)}','${jsq(_mijnSpelerPloeg())}','${jsq(x.id)}')">${esc(x.naam)}</span>`).join('')}</div>
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
}
// ===================== TRAINERSCIJFERS =====================
// Tim, 21-11-2026: een trainer ziet zijn EIGEN cijfers (wedstrijden getraind, bij welke ploegen, per
// seizoen). Wie het mag zien: de trainer zelf, de clubbeheerders van die club en de eigenaar — niet
// andere ploegbeheerders, niet de kijkers. Zie mijnTrainerNamen in core.js voor wat de koppeling is en
// waarom het een gordijn is en geen slot.
// Wie legt de koppeling? De eigenaar of de clubbeheerder van de club van de actieve ploeg.
function magTrainersKoppelen() {
  if (isGuest || !currentUser || !activeClubId) return false;
  return !!(isOwner || (myClubs && myClubs[activeClubId]));
}
// Mag ik de trainerscijfers van deze koppeling zien? Mijn eigen: ja. Die van een ander: enkel de
// eigenaar en de clubbeheerder van DIE club.
// EEN TRAINER ZONDER ACCOUNT (Tim, 21-11-2026) heeft geen uid: de cijfers hangen aan zijn NAAM in de
// wedstrijden, niet aan een account. Daarom komt de beheerders-toets vóór de uid-toets: de eigenaar en
// de clubbeheerder van die club mogen ze zien, wie of wat er ook aan hangt. Een gewone ploegbeheerder
// of kijker niet — zonder uid is er ook geen "mijn eigen" om op terug te vallen.
function magTrainerCijfersZien(uid, clubId) {
  if (isGuest || !currentUser) return false;
  if (isOwner || (clubId && myClubs && myClubs[clubId])) return true;
  return !!uid && uid === currentUser.uid;
}
// KAARTEN VOOR DE TRAINER (Tim, 21-11-2026: "soms kan een trainer ook een gele of rode kaart krijgen").
// Een kaart voor de staf hangt aan geen speler: ze heeft `wie` (trainer of afgevaardigde) en soms
// `stafNaam`. Wie ze kreeg, zegt stafNaam(e, m) — de gekozen naam, of de enige trainer van de wedstrijd.
// BIJ MEERDERE TRAINERS EN ZONDER GEKOZEN NAAM WEET DE APP HET NIET (zie de uitleg bij stafNaam in
// core.js), en dan zou een kaart aan één van de twee hangen een bewering zijn die nergens op steunt.
// Die tellen we apart als `onbepaald`, en ze staan niet in zijn eigen aantal. Kaarten voor een
// afgevaardigde horen hier niet: dit zijn de cijfers van de trainer.
function trainerKaarten(m, namen) {
  const nn = new Set(staffList(namen).map(naamNorm).filter(Boolean));
  const k = { geel: 0, rood: 0, onbepaald: 0 };
  (m.events || []).forEach(e => {
    if (!e || (e.type !== 'yellow_card_trainer' && e.type !== 'red_card_trainer')) return;
    if (stafWoord(e) !== 'trainer') return;
    const naam = stafNaam(e, m);
    if (!naam) { k.onbepaald++; return; }
    if (!nn.has(naamNorm(naam))) return;   // de kaart was voor een collega-trainer
    if (e.type === 'red_card_trainer') k.rood++; else k.geel++;
  });
  return k;
}
function trainerKaartHtml(geel, rood) {
  return (geel ? `<span style="white-space:nowrap">${icI(IC.cardY)}${geel > 1 ? '×' + geel : ''}</span>` : '')
    + (rood ? ` <span style="white-space:nowrap">${icI(IC.cardR)}${rood > 1 ? '×' + rood : ''}</span>` : '');
}
// DE TELLING. Zuiver en zonder opslag, zodat ze los te testen is. Een wedstrijd telt als "getraind"
// wanneer ze AFGESLOTEN is (Tim) en zijn naam in de trainerslijst staat, gelezen via matchTrainer:
// bij een tornooiwedstrijd komt de trainer van het tornooi. Namen vergelijken we op de HELE naam, na
// naamNorm (accenten, hoofdletters, leestekens) — niet met de losse gelijkenis van de dubbelcontrole
// bij spelers, want die is bedoeld om te waarschuwen en niet om te tellen. Afwijkende schrijfwijzen
// lost de beheerder op door ze bij de koppeling erbij te zetten. Tornooiwedstrijden staan APART (Tim):
// ze tellen niet mee in gespeeld/winst/gelijk/verlies, zoals op de statistiekenpagina. W/G/V komt
// uitsluitend uit matchResultaat, zodat een gewonnen strafschoppenreeks ook hier een winst is.
function trainerTelling(lijst, namen) {
  const nn = new Set(staffList(namen).map(naamNorm).filter(Boolean));
  const perSeizoen = {};
  const gezien = new Set();
  let totaal = 0;
  (lijst || []).forEach(m => {
    if (!m || m.status !== 'done') return;
    if (typeof matchCancelled === 'function' && matchCancelled(m)) return;
    if (m.id) { if (gezien.has(m.id)) return; gezien.add(m.id); }   // één wedstrijd, één keer
    if (!staffList(matchTrainer(m)).some(n => nn.has(naamNorm(n)))) return;
    const sz = seasonOf(m);
    const pl = m.teamName || 'Onbekende ploeg';
    const b = ((perSeizoen[sz] = perSeizoen[sz] || {})[pl] = perSeizoen[sz][pl] || { mp: 0, W: 0, G: 0, V: 0, Z: 0, tornooi: 0, geel: 0, rood: 0, onbepaald: 0, lijst: [] });
    totaal++;
    b.lijst.push(m);   // de wedstrijden zelf, voor de uitklaplijst per ploeg
    // Kaarten tellen VÓÓR de tornooi-uitzondering hieronder: een kaart is een kaart, ook op een tornooi.
    const kk = trainerKaarten(m, namen);
    b.geel += kk.geel; b.rood += kk.rood; b.onbepaald += kk.onbepaald;
    if (m.tournamentId) { b.tornooi++; return; }
    b.mp++;
    const r = matchResultaat(m);
    if (r === 'W') b.W++; else if (r === 'G') b.G++; else if (r === 'V') b.V++; else b.Z++;
  });
  return { perSeizoen, totaal };
}
// Een seizoen loopt van juli tot en met juni, zoals seasonOf.
function trainerSeizoenen() {
  const nu = new Date();
  const start = nu.getMonth() >= 6 ? nu.getFullYear() : nu.getFullYear() - 1;
  return Array.from({ length: 6 }, (_, i) => `${start - i}/${start - i + 1}`);
}
// De wedstrijden van één seizoen voor de hele club. UIT DE CLOUD, want op dit toestel staan enkel de
// ploegen die je ooit opende: een trainer van twee ploegen zou de andere anders nooit zien. Elk clublid
// mag de wedstrijden van de ploegen van zijn club lezen (v2.6.0), dus dit vraagt geen nieuwe regel.
// Ook GEARCHIVEERDE ploegen horen erbij: dit is zijn loopbaan, geen agenda. Lukt de cloud niet
// (offline, regels), dan vallen we terug op dit toestel, beperkt tot de ploegen van deze club.
const _trainerWedstrijdenCache = {};
async function trainerWedstrijden(clubId, seizoen) {
  const sleutel = clubId + '|' + seizoen;
  const c = _trainerWedstrijdenCache[sleutel];
  if (c && Date.now() - c.tijd < 300000) return c;
  const cloud = [];
  let ploegen = 0, mislukt = 0;
  if (cloudReady && fbdb && currentUser && clubId) {
    let ids = [];
    try { ids = Object.keys((await fbOnce(fbdb.ref('clubs/' + clubId + '/teams'))).val() || {}); } catch (e) {}
    const jaar = parseInt(seizoen, 10);
    const van = jaar + '-07-01', tot = (jaar + 1) + '-06-30';
    ploegen = ids.length;
    await Promise.all(ids.map(async tid => {
      const res = await fbZoek('teams/' + tid + '/matches', 'date', van, tot);
      if (res === null || res === 'geen-zoekregel') { mislukt++; return; }
      Object.keys(res).forEach(k => {
        const ruw = res[k];
        if (!ruw || typeof ruw !== 'object') return;
        const m = cloudWedstrijdVeilig(ruw);
        if (!m.id) m.id = k;
        cloud.push(m);
      });
    }));
  }
  let lijst = cloud, terugval = false;
  if (!cloud.length && (mislukt || !ploegen)) {
    terugval = true;
    const clubNamen = new Set(Object.keys(teamClubIds || {}).filter(t => teamClubIds[t] === clubId).map(t => teamNames[t]).filter(Boolean));
    lijst = (await dbAll()).filter(m => seasonOf(m) === seizoen && (!clubNamen.size || clubNamen.has(m.teamName)));
  }
  return (_trainerWedstrijdenCache[sleutel] = { lijst, mislukt, ploegen, terugval, tijd: Date.now() });
}
let trainerSt = { uid: null, namen: '', label: '', clubId: null, seizoen: null, van: 'home' };
function openTrainerCijfers(uid, namen, label, clubId) {
  if (!magTrainerCijfersZien(uid, clubId) || !staffList(namen).length) return;
  trainerSt = { uid, namen, label: label || '', clubId, seizoen: null, van: view };
  go('trainerCijfers');
}
// DE TEGEL STAAT ENKEL IN EEN PLOEG WAAR DEZE TRAINER EEN ROL HEEFT (Tim, 21-11-2026). De koppeling
// hangt aan de CLUB, maar in een ploeg waar zijn account geen ploegbeheerder is, hoort hij ook geen
// trainerstegel te krijgen. `userTeams` is zijn EIGEN rol per ploeg (niet isAdmin: dat is ook waar voor
// een clubbeheerder of de eigenaar die een ploeg opent waar hij niet bij hoort). Een trainer is dezelfde
// persoon als de ploegbeheerder, dus de rol die telt is 'admin'.
function trainerTegelZichtbaar() {
  return heeftTrainerKoppeling() && !!activeTeamId && (userTeams || {})[activeTeamId] === 'admin';
}
function openMijnTrainerCijfers() {
  if (!currentUser || !trainerTegelZichtbaar()) return;
  openTrainerCijfers(currentUser.uid, mijnTrainerNamen, '', activeClubId);
}
function setTrainerSeizoen(v) { trainerSt.seizoen = v; loadTrainerCijfers(); }
function trainerTegelHtml(half) {
  if (typeof heeftTrainerKoppeling !== 'function' || !trainerTegelZichtbaar()) return '';
  return `<button class="tile tile-breed" style="${half ? 'min-width:0;line-height:1.2' : 'grid-column:1/-1'}" onclick="openMijnTrainerCijfers()"><span class="tile-fi ic-i" aria-hidden="true">${IC.clipboard}</span>`
    + `<span class="tl">Trainerscijfers</span></button>`;
}
function renderTrainerCijfers() {
  setTimeout(loadTrainerCijfers, 0);
  return `<div class="hdr"><button class="back" onclick="terug('${trainerSt.van || 'home'}')">‹</button><h1>${icI(IC.clipboard)} Trainer</h1></div>
  <div class="content" id="trainer-content"><div class="empty"><div class="ei">${IC.timer}</div></div></div>`;
}
async function loadTrainerCijfers() {
  const el = document.getElementById('trainer-content');
  if (!el) return;
  const s = trainerSt;
  const seizoenen = trainerSeizoenen();
  if (!s.seizoen || !seizoenen.includes(s.seizoen)) s.seizoen = seizoenen[0];
  const kop = `<div class="card"><div style="text-align:center">
      <div style="font-size:20px;font-weight:800">${esc(s.label || staffList(s.namen)[0] || 'Trainer')}</div>
      <div style="font-size:12px;color:var(--txt2);margin-top:6px">Geteld op de naam: <b>${esc(staffList(s.namen).join(', '))}</b></div>
      ${s.uid ? '' : '<div style="font-size:12px;color:var(--txt2);margin-top:4px">Niet gekoppeld aan een account. Enkel clubbeheerders en de eigenaar zien deze cijfers.</div>'}</div></div>`;
  const filter = `<div class="filterbar"><select onchange="setTrainerSeizoen(this.value)">
      ${seizoenen.map(z => `<option value="${z}" ${s.seizoen === z ? 'selected' : ''}>Seizoen ${z}</option>`).join('')}
    </select></div>`;
  el.innerHTML = filter + kop + `<div class="empty"><div class="ei">${IC.timer}</div></div>`;
  const res = await trainerWedstrijden(s.clubId, s.seizoen);
  // Intussen van scherm, trainer of seizoen gewisseld? Dan hoort dit antwoord hier niet meer.
  if (view !== 'trainerCijfers' || trainerSt !== s || document.getElementById('trainer-content') !== el) return;
  const t = trainerTelling(res.lijst, s.namen);
  const ploegen = t.perSeizoen[s.seizoen] || {};
  const namenPl = Object.keys(ploegen).sort((a, b) => ploegen[b].mp - ploegen[a].mp || a.localeCompare(b, 'nl'));
  let mp = 0, W = 0, G = 0, V = 0, Z = 0, tornooi = 0, geel = 0, rood = 0, onbepaald = 0;
  namenPl.forEach(p => { const b = ploegen[p]; mp += b.mp; W += b.W; G += b.G; V += b.V; Z += b.Z; tornooi += b.tornooi; geel += b.geel; rood += b.rood; onbepaald += b.onbepaald; });
  // Het kaartenrijtje staat er enkel als er íets te melden valt: bij de meeste trainers zijn het twee
  // nullen, en dat is ruis. Zelfde gedachte als bij de spelerspagina.
  const kaartenRij = (geel || rood || onbepaald) ? `<div class="stat-big" style="margin-top:10px">
        <div class="stat-box"><div class="v">${geel}</div><div class="l">${icI(IC.cardY)} Gele kaarten</div></div>
        <div class="stat-box"><div class="v">${rood}</div><div class="l">${icI(IC.cardR)} Rode kaarten</div></div>
      </div>${onbepaald ? `<p style="font-size:12px;color:var(--txt2);margin:8px 0 0;text-align:center">${onbepaald === 1 ? 'Eén kaart voor de trainer staat' : onbepaald + ' kaarten voor de trainer staan'} hier niet bij: er waren meerdere trainers en er is niet vastgelegd wie ze kreeg.</p>` : ''}` : '';
  // EERLIJK ZEGGEN WAT ONTBREEKT. Kwamen er ploegen niet binnen, of leest dit enkel dit toestel, dan
  // zijn de cijfers mogelijk te laag — en dat hoort er dan te staan, anders lees je ze als volledig.
  const waarschuwing = res.terugval
    ? 'De ploegen van de club konden niet opgehaald worden. Dit zijn enkel de wedstrijden die op dit toestel staan.'
    : res.mislukt ? `${res.mislukt === 1 ? 'Eén ploeg' : res.mislukt + ' ploegen'} van de ${res.ploegen} konden niet opgehaald worden: de cijfers kunnen te laag zijn.` : '';
  const inhoud = !namenPl.length
    ? `<div class="empty"><div class="ei">${IC.chart}</div><p>Geen afgesloten wedstrijden gevonden waar ${esc(staffList(s.namen)[0])} als trainer bij staat in seizoen ${esc(s.seizoen)}.</p></div>`
    : `<div class="card"><div class="stat-big">
        <div class="stat-box"><div class="v">${mp}</div><div class="l">Gespeeld</div></div>
        <div class="stat-box"><div class="v" style="color:var(--grn)">${W}</div><div class="l">Winst</div></div>
        <div class="stat-box"><div class="v">${G}</div><div class="l">Gelijk</div></div>
        <div class="stat-box"><div class="v" style="color:var(--rd)">${V}</div><div class="l">Verlies</div></div>
      </div>${kaartenRij}${Z ? `<p style="font-size:12px;color:var(--txt2);margin:8px 0 0;text-align:center">${Z === 1 ? 'Eén wedstrijd telt niet mee' : Z + ' wedstrijden tellen niet mee'} voor winst, gelijk en verlies: geen uitslag bijgehouden.</p>` : ''}</div>
      <div class="sec">${icI(IC.players)} Per ploeg</div>
      <div class="card">${namenPl.map(p => {
        const b = ploegen[p];
        // Per ploeg uitklapbaar: alle wedstrijden, nieuwste bovenaan, met datum, tegenstander en uitslag.
        // Een gewone <details>: werkt zonder script en onthoudt zijn stand niet — bij een hertekening
        // (ander seizoen) staat alles weer dicht, wat hier precies de bedoeling is.
        const rijen = b.lijst.slice().sort((x, y) => String(y.date || '').localeCompare(String(x.date || ''))).map(m => {
          const r = m.tournamentId ? null : matchResultaat(m);
          const kleur = r === 'W' ? 'var(--grn)' : r === 'V' ? 'var(--rd)' : 'var(--txt2)';
          const dat = m.date ? new Date(m.date + 'T00:00:00').toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' }) : '';
          return `<div class="stat-row" style="font-size:13px"><span style="color:var(--txt2);min-width:52px">${esc(dat)}</span>
            <span style="flex:1">${esc(m.opponent || 'Wedstrijd')}${m.tournamentId ? ' <small style="color:var(--txt2)">(tornooi)</small>' : ''}</span>
            ${(() => { const kw = trainerKaarten(m, s.namen); return (kw.geel || kw.rood) ? `<span style="font-size:12px">${trainerKaartHtml(kw.geel, kw.rood)}</span>` : ''; })()}
            <span style="font-weight:700">${esc(geenUitslag(m) ? '–' : uitslagTxt(m))}</span>
            <span style="width:18px;text-align:center;font-weight:800;color:${kleur}">${r || ''}</span></div>`;
        }).join('');
        // STANDAARD OPEN (Tim, 21-11-2026): de wedstrijden zijn wat je hier komt zien. Tik op een ploeg
        // om ze dicht te klappen; bij een ander seizoen staan ze weer open.
        return `<details open style="border-bottom:1px solid var(--bdr)"><summary class="stat-row" style="cursor:pointer;list-style:none;border:0"><span style="flex:1">${esc(p)}</span><span style="color:var(--txt2);font-size:13px">${b.mp} ${b.mp === 1 ? 'wedstrijd' : 'wedstrijden'}${b.mp ? ` · ${b.W}-${b.G}-${b.V}` : ''}${b.tornooi ? ` · ${b.tornooi} ${b.tornooi === 1 ? 'tornooiwedstrijd' : 'tornooiwedstrijden'}` : ''}${(b.geel || b.rood) ? ' · ' + trainerKaartHtml(b.geel, b.rood) : ''}</span><span style="color:var(--txt2);margin-left:8px">›</span></summary>${rijen}</details>`;
      }).join('')}
        <p style="font-size:12px;color:var(--txt2);margin:6px 0 0">Tik op een ploeg om haar wedstrijden in of uit te klappen. Winst-gelijk-verlies staat er per ploeg bij. Tornooiwedstrijden staan apart en tellen niet mee in de cijfers hierboven.</p></div>
      ${tornooi ? `<div class="sec">${icI(IC.medal)} Tornooien</div><div class="card"><div class="stat-row"><span style="flex:1">Tornooiwedstrijden gespeeld</span><span style="font-weight:800">${tornooi}</span></div></div>` : ''}`;
  el.innerHTML = filter + kop + inhoud
    + `<p style="font-size:12px;color:var(--txt2);margin:10px 0 0">Enkel afgesloten wedstrijden tellen. De naam komt uit het veld "Trainer" van de wedstrijd.</p>`
    + (waarschuwing ? `<div class="nudge" style="margin-top:10px">${icI(IC.warn)} ${esc(waarschuwing)}</div>` : '');
}
// HET BLOK "TRAINERS" OP HET CLUBSCHERM, PER PLOEG (Tim, 21-11-2026: "iets overzichtelijker, met erbij
// van welke ploeg(en) ze trainer zijn, en beter per ploeg gerangschikt"). Elke ploeg krijgt haar eigen
// kopje met de trainers uit haar ploeggegevens. Staat zo'n naam bij een koppeling (op de HELE naam, na
// naamNorm — dezelfde regel als de telling), dan staat er "gekoppeld" bij met de knoppen; anders
// "niet gekoppeld", zodat je ziet wie nog ontbreekt. Wie bij meer dan één ploeg trainer is, staat bij
// elke ploeg, met "ook bij …" erbij. Een koppeling die bij géén enkele ploeg past (een andere
// schrijfwijze, of een ploeg zonder trainerslijst) komt onderaan, zodat ze nooit onzichtbaar wordt.
function clubTrainersBlokHtml(clubId, perPloeg, links) {
  // COMPACT BLOK + VENSTER (Tim, 02-12-2026: koppelen van trainers "in een apart venster, zoals bij spelers"). Het blok zegt enkel hoe het ervoor staat;
  // koppelen, ontkoppelen en de cijfers per trainer zitten in het venster "Trainers koppelen" (modalTrainersKoppelen).
  // Een koppeling die bij géén enkele ploeg past blijft hier wel staan, met Ontkoppelen, zodat ze nooit onzichtbaar wordt.
  const koppels = Object.keys(links || {}).filter(u => typeof links[u] === 'string' && links[u].trim())
    .map(u => ({ uid: u, tekst: links[u].trim(), sleutels: new Set(staffList(links[u]).map(naamNorm).filter(Boolean)) }));
  const koppelVan = naam => koppels.find(k => k.sleutels.has(naamNorm(naam))) || null;
  const gebruikt = new Set();
  const unieken = new Map();
  perPloeg.forEach(p => p.trainers.forEach(n => { unieken.set(naamNorm(n), n); const k = koppelVan(n); if (k) gebruikt.add(k.uid); }));
  const nGekoppeld = [...unieken.values()].filter(n => koppelVan(n)).length;
  const losse = koppels.filter(k => !gebruikt.has(k.uid));
  const zonder = perPloeg.filter(p => !p.trainers.length && !p.fout);
  const onleesbaar = perPloeg.filter(p => p.fout);
  const kopTekst = unieken.size
    ? `(${unieken.size} ${unieken.size === 1 ? 'trainer' : 'trainers'} · ${nGekoppeld} gekoppeld)`
    : '(nog geen)';
  return `<details class="stat-acc" style="margin-top:12px"${_clubBeheerOpen.has('trainers') ? ' open' : ''} ontoggle="clubBeheerVouw('trainers', this.open)"><summary>Trainers <span style="font-weight:400;text-transform:none;color:var(--txt2)">${kopTekst}</span></summary><div class="card" style="margin-top:8px">
    <p style="color:var(--txt2);font-size:14px;margin:0 0 4px">${unieken.size
      ? `${unieken.size} ${unieken.size === 1 ? 'trainer staat' : 'trainers staan'} in de ploeggegevens, ${nGekoppeld} ${nGekoppeld === 1 ? 'is' : 'zijn'} aan een account gekoppeld. Een gekoppelde trainer ziet zijn eigen cijfers op het startscherm.`
      : 'Bij geen enkele ploeg staat een trainer ingevuld.'}</p>
    ${losse.length ? `<div style="margin-top:10px"><div style="font-size:13px;font-weight:800;color:var(--txt2);text-transform:uppercase;letter-spacing:.3px;margin-bottom:2px">Gekoppeld, bij geen ploeg vermeld</div>
      ${losse.map(k => `<div class="stat-row" style="flex-wrap:wrap;gap:6px"><span style="flex:1;min-width:140px">${esc(k.tekst)}</span><button class="btn btn-pale btn-sm" style="width:auto;margin:0;color:var(--rd)" onclick="ontkoppelTrainer('${jsq(clubId)}','${jsq(k.uid)}')">Ontkoppelen</button></div>`).join('')}
      <p style="font-size:12px;color:var(--txt2);margin:4px 0 0">Geen enkele naam van deze koppeling staat als trainer in een ploeg. Misschien een andere schrijfwijze, of staat hij niet in de trainerslijst van zijn ploeg.</p></div>` : ''}
    ${zonder.length ? `<p style="font-size:12px;color:var(--txt2);margin:12px 0 0">Geen trainer ingevuld bij: ${esc(zonder.map(p => p.naam).join(', '))}.</p>` : ''}
    ${onleesbaar.length ? `<p style="font-size:12px;color:var(--org2);margin:6px 0 0">${icI(IC.warn)} Niet te lezen: ${esc(onleesbaar.map(p => p.naam).join(', '))}.</p>` : ''}
    <button class="btn btn-pale" style="margin-top:10px" onclick="_clubBeheerId='${jsq(clubId)}';go('trainerkoppel')">${icI(IC.clipboard)} Trainers koppelen</button>
    <p style="font-size:12px;color:var(--txt2);margin:8px 0 0">Koppel de ploegbeheerders van de club aan hun trainersnaam, bekijk hun cijfers of ontkoppel ze. Dat kan alleen hier, door een clubbeheerder. De trainer zelf, de clubbeheerders en de eigenaar zien de cijfers.</p>
  </div></details>`;
}
// ===================== TRAINERS KOPPELEN ALS EEN EIGEN SCHERM (v3.0.93) =====================
// Tim, 02-12-2026: "meer zoals Spelers koppelen: je moet kunnen kiezen voor account of trainer, en kunnen zoeken".
// Dezelfde opbouw als renderSpelerKoppel (speler-object.js): een schakelaar "Per trainer | Per account", een zoekveld, een
// ploegfilter en "Nog zonder account"; een tik op een rij opent een venster om te koppelen of te ontkoppelen.
// De DATA verandert niet: nog altijd `clubs/<club>/trainers/<uid>` = tekst met namen, geschreven via trainerKoppelWijziging
// (één naam hoort bij één account). Een trainer is dezelfde persoon als de ploegbeheerder, dus de accounts zijn de beheerders van de ploegen.
let _tk2 = null;   // { clubId, trainers: [{naam, sleutel, ploegen: [naam]}], accounts: {uid: {uid, naam, email, ploegen: [naam]}}, bestaand: {uid: tekst} }
let _tkModus = 'trainer', _tkZoek = '', _tkPloeg = '', _tkZonder = false, _tkAccZoek = '', _tkAccZonder = false, _tkPickZoek = '';
function renderTrainerKoppel() {
  const clubIds = Object.keys(myClubs || {});
  const clubId = (_clubBeheerId && (isOwner || myClubs[_clubBeheerId])) ? _clubBeheerId : (clubIds[0] || null);
  if (!clubId || !(isOwner || myClubs[clubId])) return `<div class="hdr"><button class="back" onclick="terug('clubbeheer')">‹</button><h1>Trainers koppelen</h1></div><div class="content"><p style="text-align:center;color:var(--txt2)">Geen toegang.</p></div>`;
  setTimeout(() => loadTrainerKoppel(clubId), 0);
  return `<div class="hdr"><button class="back" onclick="terug('clubbeheer')">‹</button><h1>${icI(IC.clipboard)} Trainers koppelen</h1></div>
  <div class="content"><p style="font-size:13px;color:var(--txt2);margin:0 0 12px">Koppel een account aan de naam van een trainer. Het account ziet dan zijn eigen cijfers op het startscherm. Je kiest uit de ploegbeheerders van de club.</p>
  <div id="trainerkoppel-content"><div class="empty"><div class="ei">${IC.timer}</div><p>Laden...</p></div></div></div>`;
}
async function loadTrainerKoppel(clubId) {
  const el = document.getElementById('trainerkoppel-content'); if (!el || !fbdb) return;
  _tkModus = 'trainer'; _tkZoek = ''; _tkPloeg = ''; _tkZonder = false; _tkAccZoek = ''; _tkAccZonder = false;
  try {
    const g = async p => { try { return (await fbOnce(fbdb.ref(p))).val(); } catch (e) { return null; } };
    const clubTeams = (await g('clubs/' + clubId + '/teams')) || {};
    const bestaand = (await g('clubs/' + clubId + '/trainers')) || {};
    const trainers = {}, accounts = {};
    let gemist = 0;
    await Promise.all(Object.keys(clubTeams).map(async tid => {
      const [info, leden, mi, rv] = await Promise.all([g('teams/' + tid + '/info'), g('teams/' + tid + '/members'), g('memberInfo/' + tid), g('teams/' + tid + '/roster')]);
      if (info && info.archived) return;
      if (!leden) { gemist++; return; }
      const kern = normalizeRosterArray(rv)[0] || {};
      const ploegNaam = kern.name || (info && info.name) || teamNames[tid] || '(naamloze ploeg)';
      teamTrainerNames(kern).forEach(n => {
        const sl = naamNorm(n); if (!sl) return;
        const t = trainers[sl] || (trainers[sl] = { naam: n, sleutel: sl, ploegen: [] });
        if (!t.ploegen.includes(ploegNaam)) t.ploegen.push(ploegNaam);
      });
      Object.keys(leden).forEach(uid => {
        if (leden[uid] !== 'admin') return;
        const i = (mi || {})[uid] || {};
        if (i.role === 'guest' || (!i.name && !i.email)) return;
        const a = accounts[uid] || (accounts[uid] = { uid, naam: '', email: '', ploegen: [] });
        if (i.name && !a.naam) a.naam = i.name;
        if (i.email && !a.email) a.email = i.email;
        if (!a.ploegen.includes(ploegNaam)) a.ploegen.push(ploegNaam);
      });
    }));
    // Een account dat al aan een naam hangt maar hier niet meer als ploegbeheerder te vinden is, moet toch in de lijst staan.
    Object.keys(bestaand).forEach(uid => { if (typeof bestaand[uid] === 'string' && !accounts[uid]) accounts[uid] = { uid, naam: 'Ander account #' + String(uid).slice(-6), email: '', ploegen: [] }; });
    _tk2 = { clubId, gemist, bestaand, accounts,
      trainers: Object.values(trainers).sort((a, b) => byLastNameNl({ name: a.naam }, { name: b.naam })) };
    tekenTrainerKoppel();
  } catch (e) {
    el.innerHTML = `<div class="card"><p style="margin:0;font-size:13px;color:var(--txt2)">Kon de trainers en accounts niet laden. Probeer opnieuw.</p></div>`;
  }
}
// Welk account hoort bij deze trainersnaam ('' = geen)?
function tkAccountVan(sleutel) {
  return Object.keys(_tk2.bestaand).find(u => typeof _tk2.bestaand[u] === 'string' && staffList(_tk2.bestaand[u]).some(n => naamNorm(n) === sleutel)) || '';
}
function tkAccNaam(uid) { const a = _tk2.accounts[uid]; return a ? (a.naam || a.email || '') : ''; }
// De gekoppelde namen van een account, ook die in geen enkele ploeg staan (een oude schrijfwijze).
function tkNamenVan(uid) {
  return typeof _tk2.bestaand[uid] === 'string' ? staffList(_tk2.bestaand[uid]) : [];
}
function tkTrainersGefilterd() {
  const q = (_tkZoek || '').trim().toLowerCase();
  return _tk2.trainers.filter(t =>
    (!q || t.naam.toLowerCase().includes(q) || t.ploegen.some(p => p.toLowerCase().includes(q)))
    && (!_tkPloeg || t.ploegen.includes(_tkPloeg))
    && (!_tkZonder || !tkAccountVan(t.sleutel)));
}
function tkAccountsGefilterd() {
  const q = (_tkAccZoek || '').trim().toLowerCase();
  return Object.values(_tk2.accounts).filter(a => a.naam || a.email)
    .filter(a => !q || (a.naam || '').toLowerCase().includes(q) || (a.email || '').toLowerCase().includes(q))
    .filter(a => !_tkAccZonder || !tkNamenVan(a.uid).length)
    .sort((a, b) => (a.naam || a.email || '~').localeCompare(b.naam || b.email || '~', 'nl'));
}
function tkZetModus(m) { _tkModus = m === 'account' ? 'account' : 'trainer'; tekenTrainerKoppel(); }
function tekenTrainerKoppel() {
  const el = document.getElementById('trainerkoppel-content'); if (!el || !_tk2) return;
  const schakelaar = `<div class="tgl" style="margin:0 0 10px"><button type="button" class="${_tkModus === 'trainer' ? 'act' : ''}" onclick="tkZetModus('trainer')">Per trainer</button><button type="button" class="${_tkModus === 'account' ? 'act' : ''}" onclick="tkZetModus('account')">Per account</button></div>`;
  const gemist = _tk2.gemist > 0 ? `<div class="nudge" style="margin-bottom:10px">${icI(IC.warn)} ${_tk2.gemist === 1 ? 'Eén ploeg kon' : _tk2.gemist + ' ploegen konden'} niet gelezen worden. Haar trainers en ploegbeheerders staan hier niet.</div>` : '';
  if (_tkModus === 'account') {
    el.innerHTML = schakelaar + gemist + `<div class="fg" style="margin-bottom:8px"><input type="text" placeholder="Zoek een account op naam of e-mail…" value="${esc(_tkAccZoek)}" oninput="_tkAccZoek=this.value;tekenTkLijst()"></div>
      <label style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--txt2);cursor:pointer;margin-bottom:10px"><input type="checkbox" ${_tkAccZonder ? 'checked' : ''} onchange="_tkAccZonder=this.checked;tekenTkLijst()" style="width:17px;height:17px;accent-color:var(--grn)"> Nog zonder trainersnaam</label>
      <p id="tk-teller" style="font-size:12px;color:var(--txt2);margin:0 0 8px"></p><div id="tk-lijst"></div>`;
  } else {
    const ploegen = new Set(); _tk2.trainers.forEach(t => t.ploegen.forEach(p => ploegen.add(p)));
    el.innerHTML = schakelaar + gemist + `<div class="fg" style="margin-bottom:8px"><input type="text" placeholder="Zoek een trainer of ploeg…" value="${esc(_tkZoek)}" oninput="_tkZoek=this.value;tekenTkLijst()"></div>
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap">
        <select style="flex:1;min-width:140px" onchange="_tkPloeg=this.value;tekenTkLijst()" aria-label="Ploeg"><option value="">Alle ploegen</option>${[...ploegen].sort(ploegNaamVgl).map(p => `<option value="${esc(p)}" ${_tkPloeg === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
        <label style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--txt2);cursor:pointer"><input type="checkbox" ${_tkZonder ? 'checked' : ''} onchange="_tkZonder=this.checked;tekenTkLijst()" style="width:17px;height:17px;accent-color:var(--grn)"> Nog zonder account</label>
      </div>
      <p id="tk-teller" style="font-size:12px;color:var(--txt2);margin:0 0 8px"></p><div id="tk-lijst"></div>`;
  }
  tekenTkLijst();
}
function tekenTkLijst() {
  const el = document.getElementById('tk-lijst'); if (!el || !_tk2) return;
  const teller = document.getElementById('tk-teller');
  if (_tkModus === 'account') {
    const lijst = tkAccountsGefilterd();
    if (teller) teller.textContent = `${lijst.length} ${lijst.length === 1 ? 'account' : 'accounts'}${_tkAccZonder ? '' : ` · ${lijst.filter(a => !tkNamenVan(a.uid).length).length} zonder trainersnaam`}`;
    if (!lijst.length) { el.innerHTML = `<p style="text-align:center;color:var(--txt2);font-size:14px">Geen accounts gevonden.</p>`; return; }
    el.innerHTML = `<div class="card">${lijst.slice(0, 120).map(a => {
      const n = tkNamenVan(a.uid).length;
      return `<div class="stat-row" style="cursor:pointer" data-link="1" onclick="tkOpenAccount('${jsq(a.uid)}')"><span style="flex:1;min-width:0">${esc(a.naam || a.email)}<small style="display:block;color:var(--txt2)">${esc([a.naam ? a.email : '', a.ploegen.join(' · ')].filter(Boolean).join(' · '))}</small></span>${n ? `<span style="color:var(--grn2);font-size:13px;font-weight:700">${n} ${n === 1 ? 'naam' : 'namen'}</span>` : ''}</div>`;
    }).join('')}</div>`;
    return;
  }
  const lijst = tkTrainersGefilterd();
  if (teller) teller.textContent = `${lijst.length} ${lijst.length === 1 ? 'trainer' : 'trainers'}${_tkZonder ? '' : ` · ${lijst.filter(t => !tkAccountVan(t.sleutel)).length} zonder account`}`;
  if (!lijst.length) { el.innerHTML = `<p style="text-align:center;color:var(--txt2);font-size:14px">${_tk2.trainers.length ? 'Geen trainers gevonden.' : 'Bij geen enkele ploeg van deze club staat een trainer ingevuld. Vul eerst de trainers in bij de ploeggegevens.'}</p>`; return; }
  el.innerHTML = `<div class="card">${lijst.map(t => {
    const u = tkAccountVan(t.sleutel);
    return `<div class="stat-row" style="cursor:pointer" data-link="1" onclick="tkOpenTrainer('${jsq(t.sleutel)}')"><span style="flex:1;min-width:0">${esc(t.naam)}<small style="display:block;color:var(--txt2)">${esc(t.ploegen.join(' · '))}</small></span>${u ? `<span style="color:var(--grn2);font-size:13px;font-weight:700;text-align:right;max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(tkAccNaam(u))}</span>` : ''}</div>`;
  }).join('')}</div>`;
}
// Venster bij een trainer: welk account hoort bij hem, en een ander kiezen met zoeken.
function tkOpenTrainer(sleutel) {
  const t = _tk2 && _tk2.trainers.find(x => x.sleutel === sleutel); if (!t) return;
  const u = tkAccountVan(sleutel);
  openModal(`<h3>${icI(IC.clipboard)} ${esc(t.naam)}</h3>
    <p style="text-align:center;color:var(--txt2);font-size:12px;margin:-6px 0 12px">${esc(t.ploegen.join(' · '))}</p>
    <div class="sec" style="margin-top:0">Gekoppeld account</div>
    ${u ? `<div class="stat-row"><span style="flex:1;min-width:0">${esc(tkAccNaam(u))}${(_tk2.accounts[u] || {}).email && _tk2.accounts[u].naam ? `<small style="display:block;color:var(--txt2)">${esc(_tk2.accounts[u].email)}</small>` : ''}</span><button class="btn btn-gray btn-sm" style="width:auto;margin:0" onclick="tkKoppel('${jsq(t.naam)}','')">Ontkoppelen</button></div>
      <button class="btn btn-pale btn-sm" style="width:auto;margin:8px 0 0" onclick="tkCijfers('${jsq(u)}','${jsq(t.naam)}')">${icI(IC.chart)} Cijfers</button>`
      : `<p style="color:var(--txt2);font-size:13px;margin:0 0 4px">Nog geen account.</p>
      <button class="btn btn-pale btn-sm" style="width:auto;margin:4px 0 0" onclick="tkCijfers('','${jsq(t.naam)}')">${icI(IC.chart)} Cijfers (op naam)</button>`}
    <div class="sec">${u ? 'Ander account kiezen' : 'Account toevoegen'}</div>
    <div class="fg" style="margin-bottom:8px"><input type="text" placeholder="Zoek op naam of e-mail…" oninput="_tkPickZoek=this.value;tkToonAccounts('${jsq(t.sleutel)}')"></div>
    <div id="tk-pick" style="max-height:34vh;overflow-y:auto"></div>
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
  _tkPickZoek = '';
  tkToonAccounts(sleutel);
}
function tkToonAccounts(sleutel) {
  const el = document.getElementById('tk-pick'); if (!el || !_tk2) return;
  const t = _tk2.trainers.find(x => x.sleutel === sleutel); if (!t) return;
  const huidig = tkAccountVan(sleutel);
  const q = (_tkPickZoek || '').trim().toLowerCase();
  const sl = _naamSleutel(t.naam);
  const zelfde = a => !!sl && _naamSleutel(a.naam) === sl;
  const lijst = Object.values(_tk2.accounts).filter(a => (a.naam || a.email) && a.uid !== huidig)
    .filter(a => !q || (a.naam || '').toLowerCase().includes(q) || (a.email || '').toLowerCase().includes(q))
    // Een account met dezelfde woorden in de naam staat bovenaan: dat is waarschijnlijk de juiste.
    .sort((a, b) => (zelfde(b) - zelfde(a)) || (a.naam || a.email || '~').localeCompare(b.naam || b.email || '~', 'nl'))
    .slice(0, 60);
  el.innerHTML = lijst.length ? lijst.map(a => `<div class="stat-row" style="cursor:pointer" onclick="tkKoppel('${jsq(t.naam)}','${jsq(a.uid)}')"><span style="flex:1;min-width:0">${esc(a.naam || a.email)}${a.naam && a.email ? `<small style="display:block;color:var(--txt2)">${esc(a.email)}</small>` : ''}${zelfde(a) ? '<small style="display:block;color:var(--org2);font-weight:600">dezelfde naam</small>' : ''}</span><span style="color:var(--grn2);font-weight:700">+</span></div>`).join('')
    : `<p style="color:var(--txt2);font-size:13px;margin:0">Geen accounts gevonden.</p>`;
}
// Venster bij een account: welke namen hangen eraan, en een trainer toevoegen met zoeken.
function tkOpenAccount(uid) {
  const a = _tk2 && _tk2.accounts[uid]; if (!a) return;
  const namen = tkNamenVan(uid);
  openModal(`<h3>${icI(IC.clipboard)} ${esc(a.naam || a.email)}</h3>
    ${a.naam && a.email ? `<p style="text-align:center;color:var(--txt2);font-size:12px;margin:-6px 0 12px">${esc(a.email)}</p>` : ''}
    <div class="sec" style="margin-top:0">Gekoppelde trainersnamen</div>
    ${namen.length ? namen.map(n => `<div class="stat-row"><span style="flex:1;min-width:0">${esc(n)}</span><button class="btn btn-gray btn-sm" style="width:auto;margin:0" onclick="tkKoppel('${jsq(n)}','')">Ontkoppelen</button></div>`).join('')
      + `<button class="btn btn-pale btn-sm" style="width:auto;margin:8px 0 0" onclick="tkCijfers('${jsq(uid)}','${jsq(namen[0])}')">${icI(IC.chart)} Cijfers</button>` : `<p style="color:var(--txt2);font-size:13px;margin:0 0 4px">Nog geen naam.</p>`}
    <div class="sec">Trainer toevoegen</div>
    <div class="fg" style="margin-bottom:8px"><input type="text" placeholder="Zoek een trainer of ploeg…" oninput="_tkPickZoek=this.value;tkToonTrainers('${jsq(uid)}')"></div>
    <div id="tk-pick" style="max-height:34vh;overflow-y:auto"></div>
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`);
  _tkPickZoek = '';
  tkToonTrainers(uid);
}
function tkToonTrainers(uid) {
  const el = document.getElementById('tk-pick'); if (!el || !_tk2) return;
  const q = (_tkPickZoek || '').trim().toLowerCase();
  const a = _tk2.accounts[uid] || {}; const sl = _naamSleutel(a.naam || '');
  const zelfde = t => !!sl && _naamSleutel(t.naam) === sl;
  const lijst = _tk2.trainers.filter(t => tkAccountVan(t.sleutel) !== uid)
    .filter(t => !q || t.naam.toLowerCase().includes(q) || t.ploegen.some(p => p.toLowerCase().includes(q)))
    .sort((x, y) => (zelfde(y) - zelfde(x)))
    .slice(0, 60);
  el.innerHTML = lijst.length ? lijst.map(t => {
    const ander = tkAccountVan(t.sleutel);
    return `<div class="stat-row" style="cursor:pointer" onclick="tkKoppel('${jsq(t.naam)}','${jsq(uid)}')"><span style="flex:1;min-width:0">${esc(t.naam)}<small style="display:block;color:var(--txt2)">${esc(t.ploegen.join(' · '))}${ander ? ' · nu bij ' + esc(tkAccNaam(ander)) : ''}</small></span><span style="color:var(--grn2);font-weight:700">+</span></div>`;
  }).join('') : `<p style="color:var(--txt2);font-size:13px;margin:0">Geen trainers gevonden.</p>`;
}
// Koppelen of ontkoppelen ('' = geen account): enkel déze naam verandert, zie trainerKoppelWijziging.
async function tkKoppel(naam, uid) {
  if (!_tk2 || !fbdb || !(isOwner || (myClubs && myClubs[_tk2.clubId]))) return;
  const wijz = trainerKoppelWijziging(_tk2.bestaand, naam, uid);
  if (!Object.keys(wijz).length) { showToast('Niets gewijzigd.', 'ok'); return; }
  try {
    await fbdb.ref('clubs/' + _tk2.clubId + '/trainers').update(wijz);
  } catch (e) {
    showToast('Koppelen lukt nog niet. Waarschijnlijk staan de nieuwe regels nog niet live — probeer later opnieuw.', 'err');
    return;
  }
  Object.keys(wijz).forEach(u => { if (wijz[u]) _tk2.bestaand[u] = wijz[u]; else delete _tk2.bestaand[u]; });
  Object.keys(_trainerWedstrijdenCache).forEach(k => delete _trainerWedstrijdenCache[k]);
  showToast(uid ? `${naam} is gekoppeld aan ${tkAccNaam(uid) || 'het account'}.` : `${naam} is ontkoppeld.`, 'ok');
  closeModal();
  tekenTrainerKoppel();
}
function tkCijfers(uid, naam) {
  if (!_tk2) return;
  const namen = uid && typeof _tk2.bestaand[uid] === 'string' ? _tk2.bestaand[uid] : naam;
  const clubId = _tk2.clubId;
  closeModal();
  openTrainerCijfers(uid, namen, staffList(namen)[0] || naam, clubId);
}
// Ontkoppelen vanuit het clubscherm.
async function ontkoppelTrainer(clubId, uid) {
  if (!fbdb || !clubId || !uid) return;
  if (!(isOwner || (myClubs && myClubs[clubId]))) return;
  showConfirm('Deze trainerskoppeling verwijderen? De wedstrijden zelf blijven ongewijzigd.', async () => {
    try {
      await fbdb.ref('clubs/' + clubId + '/trainers/' + uid).set(null);
      loadClubBeheerView();
      showToast('Koppeling verwijderd.', 'ok');
    } catch (e) { showToast('Verwijderen mislukt, probeer opnieuw.', 'err'); }
  }, 'Verwijderen', 'btn-red');
}
// ----- Alle trainers van de club in één keer koppelen (clubbeheerder of eigenaar) -----
// VERTREKKEN VAN DE TRAINERSLIJST (Tim, 21-11-2026: "is het niet makkelijker om van daaruit de accounts te
// koppelen?"). De trainerslijst van elke ploeg is de bron die jullie al bijhouden. Dit scherm toont elke
// trainersnaam van de club ÉÉN keer, met de ploegen erbij, en per naam een keuzelijst met de
// ploegbeheerders. Je kiest een account i.p.v. een naam te typen, dus er sluipt geen tikfout in.
//
// De koppeling zelf blijft wat ze was: per account een tekst met namen (`clubs/<club>/trainers/<uid>`).
// Eén naam hoort bij één account; staat dezelfde naam bij twee ploegen, dan is dat één rij. Een
// afwijkende schrijfwijze ("K. Dehaes") is een eigen rij, en kies je daar hetzelfde account, dan krijgt
// de koppeling beide namen. Namen die NIET in een trainerslijst staan (bv. een oude schrijfwijze die
// enkel nog in wedstrijden zit) blijven bij de koppeling staan: dit scherm raakt alleen de namen die het
// zelf toont. Wat dit mag lezen: een clubbeheerder leest de leden en de kern van alle ploegen van zijn
// club al (zie teams/$teamId in de regels), en de schrijfregel is dezelfde als voor één koppeling.
let _tkAlles = null;   // { clubId, rijen: [{ naam, sleutel, ploegen, huidig, voorstel }], accounts, bestaand }
// Twee namen zijn dezelfde persoon als ze dezelfde WOORDEN hebben, in welke volgorde ook: "Jan Peeters"
// en "Peeters Jan". Bewust streng: dit stelt een account VOOR, en een verkeerd account geeft iemand de
// cijfers van een ander. Een gedeelde familienaam is dus niet genoeg, en bij twee treffers stelt het niets voor.
function _naamSleutel(s) { return naamNorm(s).split(' ').filter(Boolean).sort().join(' '); }
async function modalTrainersKoppelen(clubId, focusNaam) {
  if (!fbdb || !clubId || !(isOwner || (myClubs && myClubs[clubId]))) return;
  openModal(`<h3>${icI(IC.clipboard)} Trainers koppelen</h3>
    <div id="tka-lijst"><p style="text-align:center;color:var(--txt2)">Laden...</p></div>
    <button class="btn btn-gray" style="margin-top:10px" onclick="closeModal()">Sluiten</button>`);
  try {
    const lees = async pad => { try { return (await fbOnce(fbdb.ref(pad))).val(); } catch (e) { return null; } };
    const clubTeams = (await lees('clubs/' + clubId + '/teams')) || {};
    const bestaand = (await lees('clubs/' + clubId + '/trainers')) || {};
    const accounts = {};   // uid -> { uid, naam, email }
    const trainers = {};   // naamNorm -> { naam, sleutel, ploegen }
    let ploegenGelezen = 0, ploegenTotaal = 0;
    await Promise.all(Object.keys(clubTeams).map(async tid => {
      ploegenTotaal++;
      if (await lees('teams/' + tid + '/info/archived')) return;   // gearchiveerd: geen lopende trainers
      const [leden, info, kernRuw] = await Promise.all([lees('teams/' + tid + '/members'), lees('memberInfo/' + tid), lees('teams/' + tid + '/roster')]);
      if (!leden) return;
      ploegenGelezen++;
      const kern = normalizeRosterArray(kernRuw)[0] || {};
      const ploegNaam = kern.name || teamNames[tid] || '(naamloze ploeg)';
      teamTrainerNames(kern).forEach(n => {
        const sleutel = naamNorm(n);
        if (!sleutel) return;
        const t = trainers[sleutel] || (trainers[sleutel] = { naam: n, sleutel, ploegen: [] });
        if (!t.ploegen.includes(ploegNaam)) t.ploegen.push(ploegNaam);
      });
      Object.keys(leden).forEach(uid => {
        if (leden[uid] !== 'admin') return;   // een trainer is dezelfde persoon als de ploegbeheerder
        const mi = (info || {})[uid] || {};
        if (mi.role === 'guest' || (!mi.name && !mi.email)) return;   // naamloos: niemand om te koppelen
        const a = accounts[uid] || (accounts[uid] = { uid, naam: mi.name || '', email: mi.email || '' });
        if (!a.naam && mi.name) a.naam = mi.name;
        if (!a.email && mi.email) a.email = mi.email;
      });
    }));
    const accLijst = Object.values(accounts);
    const rijen = Object.values(trainers).map(t => {
      const huidig = Object.keys(bestaand).find(u => typeof bestaand[u] === 'string' && staffList(bestaand[u]).some(n => naamNorm(n) === t.sleutel)) || '';
      // Een account dat al aan deze naam hangt maar hier niet meer als ploegbeheerder te vinden is, moet
      // toch in de keuzelijst staan, anders zou bewaren hem stil ontkoppelen.
      if (huidig && !accounts[huidig] && !accLijst.some(a => a.uid === huidig)) accLijst.push({ uid: huidig, naam: 'Ander account #' + String(huidig).slice(-6), email: '' });
      let voorstel = '';
      if (!huidig) {
        const sl = _naamSleutel(t.naam);
        const treffers = sl ? accLijst.filter(a => _naamSleutel(a.naam) === sl) : [];
        if (treffers.length === 1) voorstel = treffers[0].uid;   // bij twee treffers niets: dat is raden
      }
      return { naam: t.naam, sleutel: t.sleutel, ploegen: t.ploegen, huidig, voorstel };
    }).sort((a, b) => byLastNameNl({ name: a.naam }, { name: b.naam }));
    accLijst.sort((a, b) => byLastNameNl({ name: a.naam || a.email }, { name: b.naam || b.email }));
    _tkAlles = { clubId, rijen, accounts: accLijst, bestaand, ploegenGelezen, ploegenTotaal, focus: focusNaam ? naamNorm(focusNaam) : '' };
    _renderTrainersKoppelen();
  } catch (e) {
    const el = document.getElementById('tka-lijst');
    if (el) el.innerHTML = '<p style="text-align:center;color:var(--txt2)">De ploegen van de club konden niet opgehaald worden. Probeer opnieuw.</p>';
  }
}
function _renderTrainersKoppelen() {
  const el = document.getElementById('tka-lijst');
  const s = _tkAlles;
  if (!el || !s) return;
  if (!s.rijen.length) {
    el.innerHTML = '<p style="text-align:center;color:var(--txt2);font-size:14px">Bij geen enkele ploeg van deze club staat een trainer ingevuld. Vul eerst de trainers in bij de ploeggegevens.</p>';
    return;
  }
  const voorgesteld = s.rijen.filter(r => r.voorstel).length;
  const gemist = s.ploegenTotaal - s.ploegenGelezen;
  const opties = r => `<option value="">— geen account —</option>` + s.accounts.map(a =>
    `<option value="${esc(a.uid)}" ${(r.huidig || r.voorstel) === a.uid ? 'selected' : ''}>${esc(a.naam || a.email)}${a.naam && a.email ? ' (' + esc(a.email) + ')' : ''}</option>`).join('');
  el.innerHTML = `<p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:10px">Elke trainer uit de ploeggegevens, één keer. Kies bij welk account hij hoort; laat <b>geen account</b> staan als hij er (nog) geen heeft. Je kiest uit de ploegbeheerders van de club.</p>
    ${voorgesteld ? `<div class="nudge" style="margin-bottom:10px">${icI(IC.check)} ${voorgesteld === 1 ? 'Eén account is' : voorgesteld + ' accounts zijn'} voorgesteld omdat de naam overeenkomt. Nakijken, dan bewaren.</div>` : ''}
    ${gemist > 0 ? `<div class="nudge" style="margin-bottom:10px">${icI(IC.warn)} ${gemist === 1 ? 'Eén ploeg kon' : gemist + ' ploegen konden'} niet gelezen worden. Haar trainers en ploegbeheerders staan hier niet.</div>` : ''}
    <div style="max-height:52vh;overflow:auto">${s.rijen.map((r, i) => `<div id="tka-rij-${i}" class="tka-rij">
        <div style="display:flex;align-items:center;gap:8px"><div style="font-size:14px;flex:1;min-width:0"><b>${esc(r.naam)}</b></div><button class="btn btn-pale btn-sm" style="width:auto;margin:0;flex-shrink:0" onclick="trainerCijfersUitVenster(${i})">${icI(IC.chart)} Cijfers</button></div>
        <div style="font-size:12px;color:var(--txt2)">${esc(r.ploegen.join(', '))}</div>
        <select id="tka-${i}">${opties(r)}</select>
        ${r.voorstel ? '<small style="color:var(--org2);font-weight:600">voorgesteld</small>' : (r.huidig ? '<small style="color:var(--grn)">gekoppeld</small>' : '<small style="color:var(--txt2)">niet gekoppeld</small>')}
      </div>`).join('')}</div>
    <button class="btn btn-green" style="margin-top:10px" onclick="_trainersKoppelenBewaar()">${icI(IC.check)} Alles bewaren</button>`;
  // Kwam je hier via "Koppelen" bij één trainer, dan staat zijn rij in beeld en is ze omlijnd.
  if (s.focus) {
    const i = s.rijen.findIndex(r => r.sleutel === s.focus);
    const rij = i >= 0 ? document.getElementById('tka-rij-' + i) : null;
    if (rij) { rij.style.outline = '2px solid var(--org)'; rij.scrollIntoView({ block: 'center' }); }
  }
}
// "Cijfers" bij een trainer in het venster "Trainers koppelen": op zijn gekoppelde namen als hij een account heeft, anders op zijn naam alleen.
function trainerCijfersUitVenster(i) {
  const s = _tkAlles; const r = s && s.rijen[i];
  if (!r) return;
  const uid = r.huidig || '';
  const namen = uid && typeof s.bestaand[uid] === 'string' ? s.bestaand[uid] : r.naam;
  const clubId = s.clubId;
  closeModal();
  openTrainerCijfers(uid, namen, staffList(namen)[0] || r.naam, clubId);
}
async function _trainersKoppelenBewaar() {
  const s = _tkAlles;
  if (!s || !fbdb || !(isOwner || (myClubs && myClubs[s.clubId]))) return;
  // ENKEL RIJEN DIE JE VERANDERDE, en enkel de NAAM van die rij: wat al bij een koppeling stond maar niet
  // in dit scherm voorkomt (een oude schrijfwijze) blijft staan. Een voorgesteld account telt als
  // verandering, want het staat nog nergens. Alles gaat in één schrijfbeurt weg; leeg wordt null.
  const lijsten = {};   // uid -> namen, vertrekkend van wat er nu staat
  Object.keys(s.bestaand).forEach(u => { if (typeof s.bestaand[u] === 'string') lijsten[u] = staffList(s.bestaand[u]); });
  let nieuw = 0, weg = 0;
  s.rijen.forEach((r, i) => {
    const veld = document.getElementById('tka-' + i);
    if (!veld) return;
    const keuze = veld.value;
    if (keuze === r.huidig) return;   // niets veranderd bij deze naam
    Object.keys(lijsten).forEach(u => { if (u !== keuze) lijsten[u] = lijsten[u].filter(n => naamNorm(n) !== r.sleutel); });
    if (keuze) {
      lijsten[keuze] = lijsten[keuze] || [];
      if (!lijsten[keuze].some(n => naamNorm(n) === r.sleutel)) lijsten[keuze].push(r.naam);
      nieuw++;
    } else weg++;
  });
  const wijzigingen = {};
  Object.keys(lijsten).forEach(u => {
    const tekst = staffJoin(lijsten[u]);
    const was = typeof s.bestaand[u] === 'string' ? staffJoin(staffList(s.bestaand[u])) : '';
    if (tekst !== was) wijzigingen[u] = tekst || null;
  });
  if (!Object.keys(wijzigingen).length) { showToast('Niets gewijzigd.', 'ok'); return; }
  try {
    await fbdb.ref('clubs/' + s.clubId + '/trainers').update(wijzigingen);
    _tkAlles = null;
    Object.keys(_trainerWedstrijdenCache).forEach(k => delete _trainerWedstrijdenCache[k]);
    closeModal();
    if (view === 'clubbeheer') loadClubBeheerView();
    showToast(`Bewaard: ${nieuw} gekoppeld${weg ? ', ' + weg + ' ontkoppeld' : ''}.`, 'ok');
  } catch (e) {
    // Meestal: de regels voor deze tak staan nog niet gepubliceerd. Zeg dat, en verzin geen
    // technische foutmelding — de beheerder kan er zelf niets aan doen.
    showToast('Koppelen lukt nog niet. Waarschijnlijk staan de nieuwe regels nog niet live — probeer later opnieuw.', 'err');
  }
}
// ----- Eén trainer koppelen: de accounts die bij zijn naam passen staan bovenaan -----
// Tim, 21-11-2026: bij één trainer op "Koppelen" tikken opende het scherm met ALLE trainers. Voor één
// naam hoort er één venster te zijn: "hé, er is een account van iemand met die naam, dus die is misschien
// goed". Bovenaan staan de accounts die op de naam lijken (eerst die met dezelfde woorden, dan die
// waarvan de naam er sterk op lijkt), daaronder alle ploegbeheerders van de club met een zoekveld.
// Eén tik op "Kies" bewaart meteen; de knop is bewust een knop en geen hele rij, tegen misklikken.
let _tkEen = null;   // { clubId, naam, accounts, bestaand, huidig }
// De wijziging die ontstaat als `naam` bij account `keuze` hoort ('' = bij niemand). Alleen deze naam
// verandert: wat er verder bij een koppeling staat (een oude schrijfwijze) blijft. Eén naam hoort bij
// één account, dus ze gaat ook weg bij wie ze nu heeft. Geeft enkel de accounts terug die echt anders worden.
function trainerKoppelWijziging(bestaand, naam, keuze) {
  const sl = naamNorm(naam);
  const lijsten = {};
  Object.keys(bestaand || {}).forEach(u => { if (typeof bestaand[u] === 'string') lijsten[u] = staffList(bestaand[u]); });
  Object.keys(lijsten).forEach(u => { if (u !== keuze) lijsten[u] = lijsten[u].filter(n => naamNorm(n) !== sl); });
  if (keuze) {
    lijsten[keuze] = lijsten[keuze] || [];
    if (!lijsten[keuze].some(n => naamNorm(n) === sl)) lijsten[keuze].push(naam);
  }
  const wijz = {};
  Object.keys(lijsten).forEach(u => {
    const tekst = staffJoin(lijsten[u]);
    const was = typeof (bestaand || {})[u] === 'string' ? staffJoin(staffList(bestaand[u])) : '';
    if (tekst !== was) wijz[u] = tekst || null;
  });
  return wijz;
}
async function modalTrainerKiezen(clubId, naam) {
  if (!fbdb || !clubId || !naam || !(isOwner || (myClubs && myClubs[clubId]))) return;
  openModal(`<h3>${icI(IC.clipboard)} Koppel ${esc(naam)}</h3>
    <div id="tke-lijst"><p style="text-align:center;color:var(--txt2)">Laden...</p></div>
    <button class="btn btn-gray" style="margin-top:10px" onclick="closeModal()">Sluiten</button>`);
  try {
    const lees = async pad => { try { return (await fbOnce(fbdb.ref(pad))).val(); } catch (e) { return null; } };
    const clubTeams = (await lees('clubs/' + clubId + '/teams')) || {};
    const bestaand = (await lees('clubs/' + clubId + '/trainers')) || {};
    const accounts = {};
    let gelezen = 0, totaal = 0;
    await Promise.all(Object.keys(clubTeams).map(async tid => {
      totaal++;
      if (await lees('teams/' + tid + '/info/archived')) return;
      const [leden, info, ploegNaamRuw] = await Promise.all([lees('teams/' + tid + '/members'), lees('memberInfo/' + tid), lees('teams/' + tid + '/info/name')]);
      if (!leden) return;
      gelezen++;
      const ploegNaam = ploegNaamRuw || teamNames[tid] || '(naamloze ploeg)';
      Object.keys(leden).forEach(uid => {
        if (leden[uid] !== 'admin') return;   // een trainer is dezelfde persoon als de ploegbeheerder
        const mi = (info || {})[uid] || {};
        if (mi.role === 'guest' || (!mi.name && !mi.email)) return;
        const a = accounts[uid] || (accounts[uid] = { uid, naam: mi.name || '', email: mi.email || '', ploegen: [] });
        if (!a.naam && mi.name) a.naam = mi.name;
        if (!a.email && mi.email) a.email = mi.email;
        if (!a.ploegen.includes(ploegNaam)) a.ploegen.push(ploegNaam);
      });
    }));
    const sl = naamNorm(naam);
    const huidig = Object.keys(bestaand).find(u => typeof bestaand[u] === 'string' && staffList(bestaand[u]).some(n => naamNorm(n) === sl)) || '';
    const lijst = Object.values(accounts);
    if (huidig && !accounts[huidig]) lijst.push({ uid: huidig, naam: 'Ander account #' + String(huidig).slice(-6), email: '', ploegen: [] });
    _tkEen = { clubId, naam, accounts: lijst, bestaand, huidig, gemist: totaal - gelezen };
    _renderTrainerKiezen();
  } catch (e) {
    const el = document.getElementById('tke-lijst');
    if (el) el.innerHTML = '<p style="text-align:center;color:var(--txt2)">De ploegen van de club konden niet opgehaald worden. Probeer opnieuw.</p>';
  }
}
function _renderTrainerKiezen() {
  const el = document.getElementById('tke-lijst');
  const s = _tkEen;
  if (!el || !s) return;
  const sleutel = _naamSleutel(s.naam);
  // Sterk: dezelfde woorden (in welke volgorde ook). Lijkt: naamLijktOp, de losse vergelijking van de
  // dubbelcontrole bij spelers — goed genoeg om VOOR TE STELLEN, nooit om zelf te koppelen.
  const sterk = a => !!sleutel && _naamSleutel(a.naam) === sleutel;
  const lijkt = a => !sterk(a) && !!a.naam && naamLijktOp(a.naam, s.naam);
  const op = (x, y) => byLastNameNl({ name: x.naam || x.email }, { name: y.naam || y.email });
  const passend = [...s.accounts.filter(sterk).sort(op), ...s.accounts.filter(lijkt).sort(op)];
  const overig = s.accounts.filter(a => !sterk(a) && !lijkt(a)).sort(op);
  const rij = (a, label, groen) => `<div class="tka-rij ke-rij" data-zoek="${esc(((a.naam || '') + ' ' + (a.email || '') + ' ' + a.ploegen.join(' ')).toLowerCase())}" style="flex-direction:row;align-items:center;gap:8px">
      <div style="flex:1;min-width:0;font-size:14px"><b>${esc(a.naam || a.email)}</b>${a.uid === s.huidig ? ' <span class="ts-role admin">nu gekoppeld</span>' : ''}
        <br><small style="color:var(--txt2)">${esc([a.naam ? a.email : '', a.ploegen.length ? 'ploegbeheerder bij ' + a.ploegen.join(', ') : ''].filter(Boolean).join(' · '))}</small>
        ${label ? `<br><small style="color:var(--org2);font-weight:600">${label}</small>` : ''}</div>
      <button class="btn ${groen ? 'btn-green' : 'btn-pale'} btn-sm" style="width:auto;margin:0" onclick="_trainerKiezenDoe('${jsq(a.uid)}')">${a.uid === s.huidig ? 'Behouden' : 'Kies'}</button></div>`;
  const huidigAcc = s.huidig ? s.accounts.find(a => a.uid === s.huidig) : null;
  el.innerHTML = `<p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:10px">Welk account is <b>${esc(s.naam)}</b>? De trainer ziet dan zijn eigen trainerscijfers, en jij en de andere clubbeheerders ook.</p>
    ${huidigAcc ? `<div class="nudge" style="margin-bottom:10px;display:flex;align-items:center;gap:8px"><span style="flex:1">Nu gekoppeld aan <b>${esc(huidigAcc.naam || huidigAcc.email)}</b>.</span><button class="btn btn-pale btn-sm" style="width:auto;margin:0;color:var(--rd)" onclick="_trainerKiezenDoe('')">Ontkoppelen</button></div>` : ''}
    ${s.gemist > 0 ? `<div class="nudge" style="margin-bottom:10px">${icI(IC.warn)} ${s.gemist === 1 ? 'Eén ploeg kon' : s.gemist + ' ploegen konden'} niet gelezen worden: wie enkel daar ploegbeheerder is, staat hier niet.</div>` : ''}
    <div class="sec" style="margin-top:6px">Past bij de naam</div>
    ${passend.length
      ? passend.map(a => rij(a, sterk(a) ? 'zelfde naam' : 'lijkt op de naam', sterk(a))).join('')
      : '<p style="font-size:13px;color:var(--txt2);margin:4px 0 8px">Geen account gevonden dat op deze naam lijkt. Kies hieronder zelf, of laat het zo als deze trainer geen account heeft.</p>'}
    ${overig.length ? `<div class="sec" style="margin-top:12px">Alle ploegbeheerders van de club</div>
      <div class="fg" style="margin-bottom:6px"><input id="tke-zoek" type="text" placeholder="Zoek op naam of e-mail..." oninput="_trainerKiezenZoek(this.value)" autocomplete="off"></div>
      <div style="max-height:34vh;overflow:auto" id="tke-overig">${overig.map(a => rij(a, '', false)).join('')}</div>` : ''}
    <button class="btn btn-gray btn-sm" style="margin-top:10px;width:auto" onclick="modalTrainersKoppelen('${jsq(s.clubId)}','${jsq(s.naam)}')">Alle trainers tegelijk koppelen</button>`;
}
function _trainerKiezenZoek(q) {
  const t = String(q || '').trim().toLowerCase();
  document.querySelectorAll('#tke-overig .ke-rij').forEach(r => { r.style.display = (!t || (r.dataset.zoek || '').includes(t)) ? '' : 'none'; });
}
async function _trainerKiezenDoe(uid) {
  const s = _tkEen;
  if (!s || !fbdb || !(isOwner || (myClubs && myClubs[s.clubId]))) return;
  if (uid === s.huidig) { closeModal(); return; }   // "Behouden": niets te doen
  const wijz = trainerKoppelWijziging(s.bestaand, s.naam, uid);
  if (!Object.keys(wijz).length) { closeModal(); return; }
  try {
    await fbdb.ref('clubs/' + s.clubId + '/trainers').update(wijz);
    _tkEen = null;
    Object.keys(_trainerWedstrijdenCache).forEach(k => delete _trainerWedstrijdenCache[k]);
    closeModal();
    if (view === 'clubbeheer') loadClubBeheerView();
    showToast(uid ? 'Trainer gekoppeld.' : 'Koppeling verwijderd.', 'ok');
  } catch (e) {
    // Meestal: de regels voor deze tak staan nog niet gepubliceerd. Zeg dat, en verzin geen
    // technische foutmelding — de beheerder kan er zelf niets aan doen.
    showToast('Koppelen lukt nog niet. Waarschijnlijk staan de nieuwe regels nog niet live — probeer later opnieuw.', 'err');
  }
}
async function promoteMember(uid, bevestigd) {
  if (!isAdmin || !activeTeamId || !fbdb) return;
  showConfirm('Wil je deze persoon promoveren tot ploegbeheerder? Ze kunnen dan wedstrijden aanmaken en bewerken.'
    + (bevestigd ? '' : ' LET OP: deze persoon heeft zijn e-mailadres niet bevestigd, dus er is geen bewijs dat dat adres van hem is. Doe dit enkel als je zeker weet wie het is.'), async () => {
    try {
      await fbdb.ref('teams/' + activeTeamId + '/members/' + uid).set('admin');
      showMembersModal();
    } catch (e) { showToast('Promoveren mislukt, probeer opnieuw.', 'err'); }
  }, 'Promoveren', 'btn-green');
}
// VERWIJDEREN IS NU BLIJVEND (Tims keuze, 25-08-2026). De Firebase-regels laten elke aangemelde
// gebruiker toe zichzelf als KIJKER aan een ploeg toe te voegen — er wordt niet gecontroleerd of hij
// een geldige uitnodiging heeft, enkel of hij het ploeg-id kent. Dat id staat in elke
// uitnodigingslink, dus wie er ooit een kreeg, kent het voorgoed. Gevolg: zette je iemand uit de
// ploeg, dan kon hij zichzelf met diezelfde oude link meteen weer toevoegen, en de uitnodiging
// intrekken hielp niet omdat er niet naar de uitnodiging gekeken wordt.
// De nette oplossing (serverlogica die uitnodiging en lidmaatschap in één keer nakijkt) vraagt het
// betalende Firebase-plan. Dit is de goedkope weg die het echte probleem oplost: wie je bewust
// verwijdert, komt in `teams/{id}/removed/{uid}`, en de regels weigeren de self-join zolang hij daar
// staat. De naam blijft mee bewaard zodat de beheerder in de ledenlijst ziet wie hij ooit weerde en
// hem met één tik weer kan toelaten (zie herstelToegang) — anders zou iemand voorgoed buiten staan.
// ===================== WIE ZIET DEZE WEDSTRIJD? =====================
// Eén schakelaar: een GEPLANDE wedstrijd (nog) niet aan de kijkers van de ploeg tonen — het bestaande `verborgenVoorKijkers`, dat
// enkel vóór de aftrap geldt. Tot v3.0.131 kon de eigenaar ook één bepaalde kijker buiten één wedstrijd houden (`kijkersGeblokkeerd`);
// Tim heeft dat op 20-12-2026 laten schrappen. Het veld kan nog op oude wedstrijden staan maar wordt nergens meer gelezen of geschreven
// (zie matchKijkerGeblokkeerd in core.js), dus wie ooit uitgesloten was, ziet de wedstrijd weer.
async function modalWieZietWedstrijd(id) {
  if (!canLive()) { showToast('Enkel een ploegbeheerder kan dit wijzigen.', 'err'); return; }
  const m = (match && match.id === id) ? match : await dbGet(id);
  if (!m) return;
  const verborgen = matchVerborgenVoorKijkers(m);
  const slot = `<button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Sluiten</button>`;
  const kop = `<h3>${icI(IC.eye)} Wie ziet deze wedstrijd?</h3>`;
  if (m.status !== 'planned' || !cloudReady) {
    openModal(kop + `<p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">${cloudReady ? 'Een wedstrijd die begonnen is, zien alle kijkers van je ploeg.' : 'Zonder verbinding met de cloud heeft deze ploeg geen kijkers.'}</p>` + slot);
    return;
  }
  openModal(kop + `<p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">Een wedstrijd die nog niet vaststaat, hou je hier uit de lijst van je kijkers tot de aftrap.</p>
    <div class="ts-team-row" style="cursor:default;flex-direction:column;align-items:stretch;gap:8px">
      <div><b>Alle kijkers</b><br><small style="color:var(--txt2)">${verborgen ? 'Deze wedstrijd staat nog bij niemand in de lijst. Bij de aftrap wordt ze vanzelf zichtbaar.' : 'De kijkers van je ploeg zien dat deze wedstrijd eraan komt.'}</small></div>
      <div><button class="btn ${verborgen ? 'btn-orn' : 'btn-pale'} btn-sm" style="width:auto;margin:0" onclick="matchZetVerborgen('${m.id}', ${verborgen ? 'false' : 'true'}, true)">${icI(verborgen ? IC.eyeOff : IC.eye)} ${verborgen ? 'Nog niet tonen' : 'Zichtbaar'}</button></div>
    </div>` + slot);
}
// TWEE MANIEREN OM IEMAND UIT DE PLOEG TE HALEN (Tim, 08-11-2026): "permanent blokkeren" (hij staat dan
// in `removed` en kan zichzelf niet meer toevoegen tot je hem toelaat — het gedrag van voor deze wijziging)
// of "enkel verwijderen" (geen blokkade: hij verliest zijn plaats nu, maar kan zich met een uitnodiging
// gewoon opnieuw aansluiten). De regels blijven ongewijzigd: het verschil zit enkel in het wel of niet
// schrijven van `removed/<uid>`.
function removeMember(uid, rol) {
  if (!isAdmin || !activeTeamId || !fbdb) return;
  // Een ploegbeheerder weghalen mag enkel een clubbeheerder of de eigenaar (zie de knop in showMembersModal); de
  // controle staat hier ook, voor wie de functie via de console aanroept.
  if (rol === 'admin' && !magTrainersKoppelen()) return;
  openModal(`<h3>${icI(IC.warn)} ${rol === 'admin' ? 'Deze ploegbeheerder' : 'Deze kijker'} uit de ploeg halen</h3>
    <p style="text-align:center;color:var(--txt2);margin-bottom:14px">Kies wat je wil:</p>
    <button class="btn btn-red" onclick="closeModal();removeMemberDoe('${uid}',true)">Blokkeren</button>
    <p style="font-size:12px;color:var(--txt2);margin:4px 0 12px">Hij verliest de toegang en kan zich niet meer aansluiten, ook niet met een uitnodiging. Je moet hem later zelf weer toelaten.</p>
    <button class="btn btn-orgpale" onclick="closeModal();removeMemberDoe('${uid}',false)">Enkel verwijderen</button>
    <p style="font-size:12px;color:var(--txt2);margin:4px 0 12px">Hij verliest de toegang nu, maar kan zich opnieuw aansluiten met een uitnodiging.</p>
    <button class="btn btn-gray" onclick="closeModal()">Annuleren</button>`);
}
// Staat deze wedstrijd in de CLOUD nog live met een lopende klok? true bij twijfel (offline, fout,
// time-out, wedstrijd niet gevonden): dan blijft de melding staan. Resultaat 60 s onthouden, want het
// beginscherm tekent vaak opnieuw.
const _cloudKlokCache = new Map();
async function cloudKlokLoopt(m) {
  const c = _cloudKlokCache.get(m.id);
  if (c && Date.now() - c.t < 60000) return c.v;
  let v = true;
  try {
    const r = teamRef('matches/' + m.id);
    if (r) {
      const [st, qs] = await Promise.all([fbOnce(r.child('status')), fbOnce(r.child('quarters'))]);
      const status = st.val();
      if (status !== null && status !== undefined) {
        if (status !== 'live') v = false;
        else {
          const q = qs.val();
          const lijst = Array.isArray(q) ? q.filter(Boolean) : (q && typeof q === 'object' ? Object.values(q) : []);
          lijst.sort((a, b) => (a.num || 0) - (b.num || 0));
          const l = lijst[lijst.length - 1];
          // Geen blokken, of het laatste is gepauzeerd/afgesloten: er loopt daar niets.
          if (!l || !l.startTime || l.pausedAt || l.endTime) v = false;
        }
      }
    }
  } catch (e) { v = true; }
  _cloudKlokCache.set(m.id, { t: Date.now(), v });
  return v;
}
async function removeMemberDoe(uid, blokkeren) {
  if (!isAdmin || !activeTeamId || !fbdb) return;
  try {
    // Naam en e-mail eerst lezen: memberInfo gaat hieronder weg, en zonder die gegevens staat er
    // straks een kale gebruikerscode in de lijst van geweerde leden.
    let naam = '', email = '';
    try { const mi = (await fbOnce(fbdb.ref('memberInfo/' + activeTeamId + '/' + uid))).val() || {};
      naam = mi.name || ''; email = mi.email || ''; } catch (e) {}
    await fbdb.ref('teams/' + activeTeamId + '/members/' + uid).remove();
    // De blokkade zetten NA het verwijderen van het lidmaatschap: de rule op `removed` eist geen
    // lidmaatschap, maar zo is de volgorde ook logisch als er iets halverwege misloopt.
    if (blokkeren) await fbdb.ref('teams/' + activeTeamId + '/removed/' + uid).set({ name: naam, email: email, at: Date.now() });
    await fbdb.ref('memberInfo/' + activeTeamId + '/' + uid).remove();
    fbdb.ref('users/' + uid + '/teams/' + activeTeamId).remove().catch(() => {});
    showMembersModal();
  } catch (e) { showToast('Verwijderen mislukt, probeer opnieuw.', 'err'); }
}
// De blokkade weer opheffen. Hij wordt géén lid: hij mag zichzelf weer toevoegen met een geldige
// uitnodiging, of jij nodigt hem opnieuw uit. Zo blijft "toelaten" en "lid maken" uit elkaar.
async function herstelToegang(uid) {
  if (!isAdmin || !activeTeamId || !fbdb) return;
  try {
    await fbdb.ref('teams/' + activeTeamId + '/removed/' + uid).remove();
    showToast('Toegang hersteld — hij kan de ploeg weer volgen via een uitnodiging.', 'ok');
    showMembersModal();
  } catch (e) { showToast('Herstellen mislukt, probeer opnieuw.', 'err'); }
}

// ===================== GSM-NUMMER EN GOOGLE (v3.0.135, Tim 25-12-2026) =====================
// GSM: staat in `users/<uid>/gsm`. Die tak kan enkel de gebruiker zelf en de EIGENAAR van de app lezen (zie
// database.rules.json) — Tims keuze. Zet het dus nooit in memberInfo: dat lezen ook ploeg- en clubbeheerders.
// Verplicht voor accounts van na GSM_VERPLICHT_SINDS; wie al een account had, krijgt de vraag één keer.
const GSM_VERPLICHT_SINDS = Date.UTC(2026, 11, 26);
// Aan sinds v3.0.136. Vraagt dat de aanbieder 'Google' in de Firebase-console aanstaat EN dat het domein van de app daar
// bij de toegelaten domeinen staat — anders geeft de knop enkel een foutmelding. Op false verdwijnt de knop.
const GOOGLE_AANMELDEN = true;
let eigenGsm = '';
let _regBezig = false;   // tijdens het registreren schrijft het formulier het nummer zelf weg: dan niet ernaast nog eens vragen
// Geeft een opgekuist nummer terug, of '' als het geen telefoonnummer kan zijn. Belgische gsm's krijgen +32;
// een ander nummer zonder landcode blijft zoals het ingetikt is, want we kunnen het land niet raden.
function gsmNorm(raw) {
  let s = String(raw || '').trim();
  if (!/^\+?[\d\s().\/-]+$/.test(s)) return '';
  s = s.replace(/\(0\)/, '').replace(/[^\d+]/g, '').replace(/^00/, '+');
  if (/^04\d{8}$/.test(s)) s = '+32' + s.slice(1);
  return /^\+?\d{9,15}$/.test(s) ? s : '';
}
const GSM_FOUT = 'Geef een geldig gsm-nummer in, bv. 0470 12 34 56.';
const gsmVeldHtml = (id, waarde = eigenGsm) => `<div class="fg"><label>Gsm-nummer</label><input id="${id}" type="tel" autocomplete="tel" placeholder="0470 12 34 56" value="${esc(waarde)}"></div>`;
const gsmVerplicht = user => (Date.parse(((user && user.metadata) || {}).creationTime || '') || 0) >= GSM_VERPLICHT_SINDS;
async function gsmVragen(user) {
  if (_regBezig || !fbdb || !user || user.isAnonymous) return;
  const pad = 'users/' + user.uid;
  let gsm, gevraagd;
  try {
    [gsm, gevraagd] = await Promise.all([fbOnce(fbdb.ref(pad + '/gsm')), fbOnce(fbdb.ref(pad + '/gsmGevraagd'))]);
  } catch (e) { return; }   // geen verbinding: nooit iemand tegenhouden op iets wat we niet weten
  if (!currentUser || currentUser.uid !== user.uid) return;
  eigenGsm = gsm.val() || '';
  if (eigenGsm) return;
  const verplicht = gsmVerplicht(user);
  if (!verplicht && gevraagd.val()) return;
  toonGsmVenster(verplicht);
  if (!verplicht) fbdb.ref(pad + '/gsmGevraagd').set(true).catch(() => {});
}
// Een EIGEN venster en niet openModal: dat sluit door ernaast te tikken of terug te vegen, en een ander venster zou het vervangen.
function toonGsmVenster(verplicht) {
  sluitGsmVenster();
  const el = document.createElement('div');
  el.id = 'gsm-venster';
  el.innerHTML = `<div class="modal-ov"><div class="modal"><h3>Wat is je gsm-nummer?</h3>
    ${gsmVeldHtml('gsmv-nr')}
    <div class="auth-err" id="gsmv-err"></div>
    <button class="btn btn-green" onclick="gsmOpslaan('gsmv')">Opslaan</button>
    ${verplicht
      ? '<button class="btn btn-gray" style="margin-top:8px" onclick="cloudLogout()">Afmelden</button>'
      : '<button class="btn btn-gray" style="margin-top:8px" onclick="sluitGsmVenster()">Nu niet</button><p style="font-size:12px;color:var(--txt2);text-align:center;margin-top:8px">Later invullen kan bij Instellingen → Account.</p>'}
  </div></div>`;
  document.body.appendChild(el);
}
function sluitGsmVenster() { const el = document.getElementById('gsm-venster'); if (el) el.remove(); }
function modalGsm() {
  if (!currentUser || isGuest) return;
  openModal(`<h3>Gsm-nummer</h3>
    ${(eigenGsm && !gsmVerplicht(currentUser)) ? '<p style="font-size:13px;color:var(--txt2);margin-bottom:12px">Maak het veld leeg om je nummer te verwijderen.</p>' : ''}
    ${gsmVeldHtml('gsmm-nr')}
    <div class="auth-err" id="gsmm-err"></div>
    <button class="btn btn-green" onclick="gsmOpslaan('gsmm')">Opslaan</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function gsmOpslaan(welk) {
  const err = document.getElementById(welk + '-err');
  const raw = ((document.getElementById(welk + '-nr') || {}).value || '').trim();
  const wissen = !raw && welk === 'gsmm' && !!eigenGsm && !gsmVerplicht(currentUser);
  const nr = gsmNorm(raw);
  if (!nr && !wissen) { if (err) err.textContent = GSM_FOUT; return; }
  if (!currentUser || !fbdb) return;
  if (err) err.textContent = 'Bezig...';
  try {
    await fbdb.ref('users/' + currentUser.uid + '/gsm').set(wissen ? null : nr);
    eigenGsm = nr;
    _gsmVanGebruiker[currentUser.uid] = nr; gebruikerGsmHertekenen(currentUser.uid);
    if (welk === 'gsmm') closeModal(); else sluitGsmVenster();
    if (view === 'settings') render();
    showToast(wissen ? 'Gsm-nummer verwijderd.' : 'Gsm-nummer opgeslagen.', 'ok');
  } catch (e) { if (err) err.textContent = 'Opslaan mislukt, probeer opnieuw.'; }
}
// Alle gebruikers: het nummer pas ophalen als de eigenaar een kaart opent. De tak `users` is niet in één keer te
// lezen, en één vraag per account bij het openen van het scherm zou de zuinigheid daar weer weggooien.
//
// ZELF EEN NUMMER INGEVEN (Tim, 25-12-2026). In `users/<iemand anders>` mag de eigenaar niet schrijven, dus zijn
// nummers staan in zijn EIGEN tak: `users/<eigenaar>/gsmGebruikers/<uid>`. Enkel hij kan die lezen, en er is geen
// nieuwe databaseregel voor nodig. Zijn nummer wint bij het tonen; wijkt dat van de gebruiker af, dan staat dat eronder.
const _gsmVanGebruiker = {};
let _gsmDoorEigenaar = null;
const gsmEigenaarPad = () => 'users/' + currentUser.uid + '/gsmGebruikers';
async function gsmDoorEigenaarLaden() {
  if (_gsmDoorEigenaar) return _gsmDoorEigenaar;
  const v = (await fbOnce(fbdb.ref(gsmEigenaarPad()))).val() || {};
  // Nummers van intussen verwijderde accounts ruimen we op. Enkel als de accountindex echt geladen is.
  const d = _allUsersData || {}, ube = d.ube || {};
  if (d.ubeGelukt && Object.keys(ube).length) {
    for (const uid of Object.keys(v)) if (!ube[uid]) { delete v[uid]; fbdb.ref(gsmEigenaarPad() + '/' + uid).remove().catch(() => {}); }
  }
  return (_gsmDoorEigenaar = v);
}
const gsmLinkHtml = nr => `<a href="tel:${esc(nr)}" style="color:inherit;font-weight:inherit;text-decoration:none">${esc(nr)}</a>`;
async function gebruikerGsmLaden(kaart, uid) {
  const el = kaart && kaart.open && kaart.querySelector('[data-gsm]');
  if (!el || !isOwner || !fbdb || !currentUser) return;
  try {
    if (!(uid in _gsmVanGebruiker)) _gsmVanGebruiker[uid] = (await fbOnce(fbdb.ref('users/' + uid + '/gsm'))).val() || '';
    const zelf = gsmNorm(_gsmVanGebruiker[uid]);   // opnieuw opkuisen: de gebruiker schrijft deze waarde zelf
    const vanMij = gsmNorm((await gsmDoorEigenaarLaden())[uid]);
    const nr = vanMij || zelf;
    el.innerHTML = nr ? 'Gsm: ' + gsmLinkHtml(nr) + (vanMij && zelf && zelf !== vanMij ? '<br>Zelf ingevuld: ' + gsmLinkHtml(zelf) : '') : 'Geen gsm-nummer ingevuld';
    const knop = kaart.querySelector('[data-gsm-knop]');
    if (knop) { knop.innerHTML = `${icI(IC.edit)} ${nr ? 'Gsm-nummer wijzigen' : 'Gsm-nummer toevoegen'}`; knop.style.display = ''; }
  } catch (e) { el.textContent = 'Gsm-nummer kon niet geladen worden'; }
}
function gebruikerGsmHertekenen(uid) {
  document.querySelectorAll('details[data-uid]').forEach(k => { if (k.dataset.uid === uid) gebruikerGsmLaden(k, uid); });
}
function modalGebruikerGsm(uid) {
  if (!isOwner || !currentUser || !uid) return;
  if (uid === currentUser.uid) { modalGsm(); return; }   // je eigen nummer hoort bij je eigen account
  const vanMij = gsmNorm((_gsmDoorEigenaar || {})[uid]), zelf = gsmNorm(_gsmVanGebruiker[uid]);
  const wie = (((_allUsersData || {}).userNames || {})[uid] || '').trim() || (((_allUsersData || {}).ube || {})[uid] || {}).name || '';
  openModal(`<h3>${icI(IC.edit)} Gsm-nummer</h3>
    ${wie ? `<p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:12px">${esc(wie)}</p>` : ''}
    ${gsmVeldHtml('gsmg-nr', vanMij || zelf)}
    <p style="font-size:12px;color:var(--txt2);margin:0 0 10px">${zelf ? `Zelf ingevuld: ${esc(zelf)}. ` : ''}Wat jij hier invult, zie jij alleen.</p>
    <div class="auth-err" id="gsmg-err"></div>
    <button class="btn btn-green" onclick="gebruikerGsmOpslaan('${jsq(uid)}')">${icI(IC.check)} Opslaan</button>
    ${vanMij ? `<button class="btn btn-pale" style="margin-top:8px" onclick="gebruikerGsmOpslaan('${jsq(uid)}', true)">${icI(IC.undo)} ${zelf ? 'Terug naar het eigen nummer' : 'Nummer verwijderen'}</button>` : ''}
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function gebruikerGsmOpslaan(uid, wissen) {
  if (!isOwner || !fbdb || !currentUser || !uid) return;
  const err = document.getElementById('gsmg-err');
  let nr = wissen ? '' : gsmNorm((document.getElementById('gsmg-nr') || {}).value);
  if (!nr && !wissen) { if (err) err.textContent = GSM_FOUT; return; }
  if (nr === gsmNorm(_gsmVanGebruiker[uid])) nr = '';   // zelfde als het eigen nummer: niets apart bewaren
  if (err) err.textContent = 'Bezig...';
  try {
    await fbdb.ref(gsmEigenaarPad() + '/' + uid).set(nr || null);
    if (_gsmDoorEigenaar) { if (nr) _gsmDoorEigenaar[uid] = nr; else delete _gsmDoorEigenaar[uid]; }
    closeModal(); gebruikerGsmHertekenen(uid);
    showToast(wissen ? 'Gsm-nummer verwijderd.' : 'Gsm-nummer opgeslagen.', 'ok');
  } catch (e) { if (err) err.textContent = 'Opslaan mislukt, probeer opnieuw.'; }
}
// AANMELDEN MET GOOGLE. Een venster (popup) en geen omleiding: de app draait op een ander domein dan Firebase, en
// dan verliest een omleiding op iPhone en in Chrome onderweg de aanmelding. onAuthChanged doet daarna de rest.
async function authGoogle() {
  const err = document.getElementById('google-err');
  if (!fbauth) { showToast('Geen verbinding beschikbaar.', 'err'); return; }
  if (err) err.textContent = '';
  try {
    const p = new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    const cred = await fbauth.signInWithPopup(p);
    if (cred.additionalUserInfo && cred.additionalUserInfo.isNewUser) {
      await fbdb.ref('users/' + cred.user.uid).update({ email: cred.user.email || '', displayName: cred.user.displayName || '', createdAt: Date.now() }).catch(() => {});
    }
  } catch (e) { if (err) err.textContent = googleFoutTekst(e.code) || authErrMsg(e.code); }
}
function googleFoutTekst(code) {
  return ({
    'auth/popup-closed-by-user': 'Het Google-venster werd gesloten. Probeer opnieuw.',
    'auth/cancelled-popup-request': 'Het Google-venster werd gesloten. Probeer opnieuw.',
    'auth/popup-blocked': 'Je browser hield het Google-venster tegen. Sta pop-ups toe voor deze site en probeer opnieuw.',
    'auth/operation-not-allowed': 'Aanmelden met Google staat nog niet aan.',
    'auth/unauthorized-domain': 'Aanmelden met Google is op dit adres nog niet toegelaten.',
    'auth/user-mismatch': 'Dat is een ander Google-account dan waarmee je aangemeld bent.',
    'auth/network-request-failed': 'Geen verbinding. Probeer opnieuw.',
  })[code] || '';
}
// OPNIEUW BEVESTIGEN WIE JE BENT, voor iets onomkeerbaars. Met een wachtwoord zoals altijd; wie enkel via Google
// aanmeldt heeft er geen, en kiest zijn Google-account opnieuw.
function heeftWachtwoord() { return !currentUser || !(currentUser.providerData || []).length || currentUser.providerData.some(p => p && p.providerId === 'password'); }
function bevestigVeldHtml(id) {
  return heeftWachtwoord()
    ? `<p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:10px">Geef je wachtwoord in ter bevestiging:</p>
    <div class="fg fg-pwd"><input id="${id}" type="password" placeholder="wachtwoord" autofocus><button type="button" class="pwd-eye" onclick="togglePwd(this)" tabindex="-1">${icI(IC.eye)}</button></div>`
    : '<p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:10px">Ter bevestiging vraagt Google je om je account opnieuw te kiezen.</p>';
}
async function herbevestigAccount(pwd) {
  if (heeftWachtwoord()) await currentUser.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(currentUser.email, pwd));
  else await currentUser.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
}

// ===================== AUTH VIEWS =====================
function renderAuth() {
  return `<div class="auth-wrap">
    <div class="auth-hero">
      <div class="auth-hero-dot1"></div>
      <div class="auth-hero-dot2"></div>
      <img src="logo_no_background.png" alt="MatchDelegate" class="auth-logo-img">
      <div class="auth-title">MatchDelegate</div>
      <div class="auth-sub">Manage &nbsp;·&nbsp; Track &nbsp;·&nbsp; Share</div>
    </div>
    <div class="auth-box" style="max-width:400px;width:100%">
      ${localStorage.getItem('voetbal_pending_join') ? `<div class="nudge" style="margin-bottom:14px">${icI(IC.link)} Je volgt een uitnodigingslink voor een ploeg. Meld je aan, registreer of ga verder als gast om ze te kunnen volgen.</div>` : ''}
      <div class="auth-welcome">Welkom</div>
      <div class="auth-welcome-sub">Meld aan om verder te gaan</div>
      <div class="auth-tabs">
        <button class="auth-tab act" id="tab-login" onclick="authSwitchTab('login')">Aanmelden</button>
        <button class="auth-tab" id="tab-register" onclick="authSwitchTab('register')">Registreren</button>
      </div>
      <div id="auth-login-form">
        <div class="fg"><label>E-mailadres</label><input id="auth-email" type="email" autocomplete="email" placeholder="naam@example.com"></div>
        <div class="fg fg-pwd"><label>Wachtwoord</label><input id="auth-pwd" type="password" autocomplete="current-password" placeholder="wachtwoord"><button type="button" class="pwd-eye" onclick="togglePwd(this)" tabindex="-1">${icI(IC.eye)}</button></div>
        <div class="auth-err" id="auth-err"></div>
        <button class="btn btn-org" onclick="authDoLogin()">Aanmelden</button>
        <button class="btn btn-gray" style="margin-top:8px" onclick="authForgotPassword()">Wachtwoord vergeten?</button>
      </div>
      <div id="auth-register-form" style="display:none">
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
          <div class="fg"><label>Voornaam</label><input id="reg-voornaam" type="text" autocomplete="given-name" placeholder="Jan"></div>
          <div class="fg"><label>Achternaam</label><input id="reg-achternaam" type="text" autocomplete="family-name" placeholder="Peeters"></div>
        </div>
        <div class="fg"><label>E-mailadres</label><input id="reg-email" type="email" autocomplete="email" placeholder="naam@example.com"></div>
        ${gsmVeldHtml('reg-gsm')}
        <div class="fg fg-pwd"><label>Wachtwoord</label><input id="reg-pwd" type="password" autocomplete="new-password" placeholder="min. 6 tekens"><button type="button" class="pwd-eye" onclick="togglePwd(this)" tabindex="-1">${icI(IC.eye)}</button></div>
        <div class="fg fg-pwd"><label>Wachtwoord bevestigen</label><input id="reg-pwd2" type="password" autocomplete="new-password" placeholder="herhaal wachtwoord"><button type="button" class="pwd-eye" onclick="togglePwd(this)" tabindex="-1">${icI(IC.eye)}</button></div>
        <div class="auth-err" id="reg-err"></div>
        <button class="btn btn-org" onclick="authDoRegister()">Account aanmaken</button>
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin:14px 0">
        <div style="flex:1;height:1px;background:var(--bdr)"></div>
        <span style="font-size:12px;color:var(--txt2)">of</span>
        <div style="flex:1;height:1px;background:var(--bdr)"></div>
      </div>
      ${GOOGLE_AANMELDEN ? `<button class="btn btn-gray" onclick="authGoogle()"><svg viewBox="0 0 48 48" width="18" height="18" style="vertical-align:-3px;margin-right:6px" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-8-6.2C.9 16.500 0 20.100 0 24s.9 7.500 2.600 10.800l7.900-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>Verder met Google</button>
      <div class="auth-err" id="google-err"></div>` : ''}
      <button class="btn btn-pale" onclick="authSignInAsGuest()">${icI(IC.eye)} Verder als gast</button>
      <p style="font-size:12px;color:var(--txt2);text-align:center;margin-top:8px">Enkel een live wedstrijd volgen? Dat kan ook zonder account.</p>
    </div>
    <div style="width:100%;max-width:400px">
      <button class="btn btn-pale" style="width:100%" onclick="go('handleiding')">${icI(IC.clipboard)} Handleiding</button>
    </div>
  </div>`;
}

function authSwitchTab(t) {
  document.getElementById('tab-login').classList.toggle('act', t === 'login');
  document.getElementById('tab-register').classList.toggle('act', t === 'register');
  document.getElementById('auth-login-form').style.display = t === 'login' ? '' : 'none';
  document.getElementById('auth-register-form').style.display = t === 'register' ? '' : 'none';
}

function authDoLogin() {
  const email = (document.getElementById('auth-email') || {}).value || '';
  const pwd = (document.getElementById('auth-pwd') || {}).value || '';
  const err = document.getElementById('auth-err');
  if (err) err.textContent = 'Bezig...';
  fbauth.signInWithEmailAndPassword(email, pwd)
    .then(() => { if (err) err.textContent = ''; })
    .catch(e => { if (err) err.textContent = authErrMsg(e.code); });
}

function authForgotPassword() {
  const email = (document.getElementById('auth-email') || {}).value || '';
  if (!email) { showToast('Vul eerst je e-mailadres in.', 'err'); return; }
  fbauth.sendPasswordResetEmail(email)
    .then(() => showToast('Resetmail verstuurd naar ' + email + '. Controleer ook je spammap.', 'ok'))
    .catch(e => showToast(authErrMsg(e.code), 'err'));
}

async function authDoRegister() {
  // Apart gevraagd (Tim, 25-12-2026) zodat niemand enkel een voornaam invult; bewaard wordt één naam, "Voornaam Achternaam", zoals altijd.
  const voornaam = ((document.getElementById('reg-voornaam') || {}).value || '').trim();
  const achternaam = ((document.getElementById('reg-achternaam') || {}).value || '').trim();
  const name = voornaam + ' ' + achternaam;
  const email = (document.getElementById('reg-email') || {}).value || '';
  const pwd = (document.getElementById('reg-pwd') || {}).value || '';
  const pwd2 = (document.getElementById('reg-pwd2') || {}).value || '';
  const err = document.getElementById('reg-err');
  if (!voornaam) { if (err) err.textContent = 'Geef je voornaam in.'; return; }
  if (!achternaam) { if (err) err.textContent = 'Geef je achternaam in.'; return; }
  const gsm = gsmNorm((document.getElementById('reg-gsm') || {}).value);
  if (!gsm) { if (err) err.textContent = GSM_FOUT; return; }
  if (pwd.length < 6) { if (err) err.textContent = 'Wachtwoord moet minstens 6 tekens zijn.'; return; }
  if (pwd !== pwd2) { if (err) err.textContent = 'De twee wachtwoorden zijn niet gelijk.'; return; }
  if (err) err.textContent = 'Bezig...';
  _regBezig = true;
  try {
    const cred = await fbauth.createUserWithEmailAndPassword(email, pwd);
    await cred.user.updateProfile({ displayName: name.trim() });
    // update() en niet set(): onAuthChanged loopt ondertussen al, en die kan via een uitnodigingslink al een ploeg in deze tak gezet hebben.
    await fbdb.ref('users/' + cred.user.uid).update({ email, displayName: name.trim(), gsm, createdAt: Date.now() });
    eigenGsm = gsm;
    // Bevestigingsmail. Bewust géén blokkade: het account werkt meteen, ook vóór de link
    // aangeklikt is. De bevestiging telt waar ze moet tellen — bij het aanstellen van een
    // club- of ploegbeheerder op e-mailadres. Mislukt het versturen (bv. te veel pogingen),
    // dan bestaat het account nog altijd; de herinnering in Instellingen vangt dat op.
    // In een venster en niet op het formulier: een nieuw account heeft nog geen ploegen, dus
    // onAuthChanged springt meteen naar het ploegkeuzescherm en het formulier (met #reg-err) is
    // dan al verdwenen. Een toast is er na drie tellen ook weer af. Een venster blijft staan tot
    // de gebruiker het wegklikt, en go() ruimt modals niet op.
    let mailFout = null;
    try { await cred.user.sendEmailVerification(); } catch (e) { mailFout = (e && e.code) || 'onbekend'; }
    if (err) err.textContent = '✓ Account aangemaakt!';
    openModal(mailFout === null
      ? `<h3>${icI(IC.mail)} Bevestig je e-mailadres</h3>
         <p style="font-size:13px;color:var(--txt2);line-height:1.6;margin-bottom:14px">We stuurden een mail naar
         <b style="color:var(--txt)">${esc(email)}</b>. Klik die link één keer aan — kijk ook in je spammap.<br><br>
         Je kan de app meteen gebruiken. Zolang je adres niet bevestigd is, kan je alleen niet als ploeg- of
         clubbeheerder aangesteld worden. Je kan de mail later opnieuw versturen via Instellingen → Account.</p>
         <button class="btn btn-org" onclick="closeModal()">Begrepen</button>`
      : `<h3>${icI(IC.warn)} Account aangemaakt, mail niet verstuurd</h3>
         <p style="font-size:13px;color:var(--txt2);line-height:1.6;margin-bottom:14px">Je account bestaat en je bent
         aangemeld, maar de bevestigingsmail kon niet verstuurd worden. Probeer het later opnieuw via
         Instellingen → Account.</p>
         <button class="btn btn-org" onclick="closeModal()">Sluiten</button>`);
  } catch (e) { if (err) err.textContent = authErrMsg(e.code); }
  finally { _regBezig = false; }
}

function authErrMsg(code) {
  const map = {
    'auth/user-not-found': 'Geen account gevonden met dit e-mailadres.',
    'auth/wrong-password': 'Onjuist wachtwoord.',
    'auth/invalid-email': 'Ongeldig e-mailadres.',
    'auth/email-already-in-use': 'Dit e-mailadres is al in gebruik.',
    'auth/weak-password': 'Wachtwoord moet minstens 6 tekens zijn.',
    'auth/invalid-credential': 'Onjuist e-mailadres of wachtwoord.',
    'auth/too-many-requests': 'Te veel pogingen. Probeer later opnieuw.',
  };
  return map[code] || 'Er ging iets mis. Probeer opnieuw.';
}

function authSignInAsGuest() {
  if (!fbauth) { showToast('Geen verbinding beschikbaar.', 'err'); return; }
  fbauth.signInAnonymously().catch(() => showToast('Aanmelden als gast mislukt, probeer opnieuw.', 'err'));
}

async function guestJoinWithCode() {
  const code = ((document.getElementById('guest-code') || {}).value || '').trim().toUpperCase();
  const err = document.getElementById('guest-err');
  if (!code) { if (err) err.textContent = 'Voer een code in.'; return; }
  if (err) err.textContent = 'Bezig...';
  const result = await joinTeamByToken(code);
  if (result === 'ok') { /* selectTeam navigeert automatisch */ }
  else if (err) err.textContent = joinFoutTekst(result);
}

function renderGuestJoin() {
  return `<div class="auth-wrap">
    ${/* Zelfde kop als het aanmeldscherm: de fotoachtergrond met het pictogram en de naam. Hier
          stonden "Gastmodus" en de ondertitel los op de pagina met .auth-title/.auth-sub — die
          klassen zijn wit, want ze horen op die donkere hero thuis. Op de lichte achtergrond van
          dit scherm was de titel dus onleesbaar. Wat dit scherm apart maakt, staat nu in de kaart
          eronder met .auth-welcome, net als "Welkom" bij het aanmelden. */ ''}
    <div class="auth-hero">
      <div class="auth-hero-dot1"></div>
      <div class="auth-hero-dot2"></div>
      <img src="${APP_LOGO_TRANSPARANT}" alt="MatchDelegate" class="auth-logo-img">
      <div class="auth-title">MatchDelegate</div>
      <div class="auth-sub">Manage &nbsp;·&nbsp; Track &nbsp;·&nbsp; Share</div>
    </div>
    <div class="auth-box">
      <div class="auth-welcome">Gastmodus</div>
      <div class="auth-welcome-sub">Volg een live wedstrijd zonder account</div>
      <div class="viewer-banner" style="background:var(--org-pale,#fff3e0);color:#b45309;border-color:#fbbf24;margin-bottom:16px">
        ${icI(IC.eye)} Je bekijkt als gast. Enkel live wedstrijden volgen is mogelijk.
      </div>
      <div class="fg"><label>Uitnodigingscode</label>
        <input id="guest-code" type="text" autocomplete="off" placeholder="bv. ABC123" style="text-transform:uppercase;letter-spacing:2px;font-size:18px;text-align:center">
      </div>
      <div class="auth-err" id="guest-err"></div>
      <button class="btn btn-green" onclick="guestJoinWithCode()">${icI(IC.check)}Verbinden</button>
      <button class="btn btn-gray" style="margin-top:8px" onclick="authDoSignOut()">← Terug naar aanmelden</button>
    </div>
  </div>`;
}

// ===================== LIVE SPEELDAG =====================
// Wat er bij álle ploegen van je club gebeurt, op één scherm. Tim, 02-10-2026: "kan er ergens een
// scherm komen dat alle lopende wedstrijden van alle ploegen waar je toegang toe hebt samen toont?"
//
// TWEE PLEKKEN (Tims keuze, 02-10-2026). Op 'Mijn ploegen' staat een KLEIN kader met enkel wat er NU
// loopt — hoogstens twee kaartjes van een halve breedte, want volwaardige wedstrijdrijen namen daar
// het halve scherm in, en op een drukke ochtend zouden er acht staan. De rest zit achter een doorklik,
// op een eigen scherm met dezelfde naam, waar de kaartjes wél de volle breedte krijgen. Dat scherm
// toont één dag tegelijk, met een balk bovenaan om een andere dag te kiezen (v2.10.0).
//
// IEDEREEN KRIJGT BEIDE. Het verschil tussen een beheerder en een kijker zit niet in wát hij ziet maar
// in wát hij kan openen — exact dezelfde lat als in de wedstrijdenlijst (Tim, 02-10-2026: "een kijker
// ziet geplande wedstrijden uit zijn ploegen maar kan er niet op doorklikken, een beheerder wel").
// Wie een club beheert, krijgt daarbij alle ploegen van die club; alle anderen de ploegen die ze
// volgen.
//
// DE ROL IS HIER PER PLOEG, NIET DIE VAN DE ACTIEVE PLOEG. `isAdmin`, `canLive()` en
// `matchOpenbaarVoorMij` gaan allemaal over de ploeg waar je nú in zit, en dit scherm toont er
// meerdere tegelijk. Daarom de eigen wachters hieronder (speeldagBeheert/Zichtbaar/MagOpenen) — ze
// leggen dezelfde lat, maar per rij.
//
// WAAROM NIET GEWOON ALLES OPHALEN. De app volgt altijd precies één ploeg tegelijk: wat er van je
// andere ploegen op dit toestel staat, is een bevroren kopie van je laatste bezoek. Een overzicht van
// vandaag moet dus bij de databank gaan vragen — maar niet "geef me alles". Gemeten op Tims back-up
// van 20-09-2026: 399 wedstrijden over 14 ploegen, een geplande weegt 0,7 KB en een gespeelde
// gemiddeld 7,9 KB. Eén ploeg is nu al ~90 KB en dat groeit het seizoen door; over 26 ploegen zit je
// aan ruim 2 MB, elke keer dat je dit scherm opent. Daarom vragen we per ploeg enkel de wedstrijden
// van dit venster op (fbZoek in core.js), en dat is nul tot een paar KB.
//
// DAT VRAAGT ÉÉN ZOEKREGEL IN DE DATABANK (.indexOn "date" op teams/$teamId/matches). Tot die
// gepubliceerd is, zegt fbZoek 'geen-zoekregel' en toont dit blok een nette regel in plaats van
// alsnog alles binnen te halen. Zie database.rules.json.
//
// DE STAND KOMT UIT DE WEDSTRIJD ZELF. Een eerdere opzet hield per ploeg een briefje bij met "hier
// loopt nu iets"; dat is bewust niet gebouwd. Een tweede plek waar de stand staat, is een tweede plek
// die fout kan staan — precies de valkuil die dit project al eens gekost heeft.
let _speeldag = null;          // { van, tot, label, rijen: [{cid, tid, m}], stand, tijd }
let _speeldagBezig = false;
let _speeldagTimer = null;
// EEN ZELF GEKOZEN DAG (Tim, 15-10-2026: "kunnen we dat vandaag scherm, daar een kalender toevoegen
// dat je een dag selecteert en van die dag alle resultaten van de club ziet?"). null = vandaag.
// Staat er een datum in, dan draait het hele scherm om díé dag: het ophalen, de drie hoopjes, de
// koppen en de lege melding.
//
// DE KEUZE GELDT ENKEL ZOLANG JE OP DAT SCHERM BENT. Het kadertje op 'Mijn ploegen' hoort over
// vandaag te gaan; vandaar dat renderTeamSelect dit terugzet op null.
let _speeldagDag = null;
// Welke club het Vandaag-scherm toont (v3.0.80): de club waarvan je de Vandaag-kaart op de homepage aantikte, of null = alle clubs.
let _speeldagClub = null;

// Welke dag staat er centraal: de gekozen dag, anders vandaag.
function speeldagFocusDag() { return _speeldagDag || isoVandaag(); }
// "zaterdag 11 oktober". Zonder jaartal: je bladert met de pijltjes, dus je weet waar je zit.
function speeldagDagTekst(iso) {
  const d = new Date(iso + 'T00:00:00');
  return isNaN(d) ? String(iso || '') : d.toLocaleDateString('nl-BE', { weekday: 'long', day: 'numeric', month: 'long' });
}

// ÉÉN DAG, ALTIJD (Tim, 16-10-2026: "nu bezig mag toch maar op één dag kijken"). Van 02-10-2026 tot
// hier haalde dit van vrijdag tot en met zondag op — "vrijdag, zaterdag, zondag horen eigenlijk ook
// samen, als weekend", en bij de jeugd wordt er op vrijdagavond gespeeld. Met de dagbalk van v2.10.0
// blader je zelf naar zaterdag, dus die groepering heeft haar reden verloren; ze leverde alleen nog
// een scherm op dat "Vandaag" heet en drie dagen beslaat.
//
// DIT IS HET ENIGE VENSTER: wat hier niet in zit, wordt niet opgehaald. Een wedstrijd die gisteravond
// begon en nog altijd loopt, verschijnt dus niet meer — dat is wat Tim gevraagd heeft.
function speeldagVenster() {
  const dag = speeldagFocusDag();
  // OP HET SCHERM "VANDAAG IN MIJN CLUB" (Tim, 30-11-2026) wordt de hele WEEK opgehaald, voor de stipjes in de weekstrook. Het scherm toont
  // nog altijd één dag: speeldagVerdeling filtert elke groep (ook "Nu bezig") op de gekozen dag. Op het ploegkeuzescherm blijft het één dag.
  if (view === 'livespeeldag') { const w = speeldagWeekDagen(dag); if (w.length) return { van: w[0], tot: w[6], label: speeldagDagTekst(dag) }; }
  return { van: dag, tot: dag, label: speeldagDagTekst(dag) };
}

// Mag deze gebruiker dit zien? Iedereen die aangemeld is — een gast heeft zijn eigen live-scherm.
function speeldagMag() { return !!(cloudReady && currentUser && !isGuest); }
// ELK LID VAN DE CLUB ZIET DE HELE CLUB (v2.6.0, Tim 12-10-2026: "kan je toelaten dat iedere
// gebruiker van de app dit ziet, onafhankelijk van welke ploeg hij lid is"). Tot hier was dit
// voorbehouden aan wie een club beheert; een gewone ouder zag enkel de ploegen die hij volgt.
//
// Kijkmodus telt hier niet meer als uitzondering: sinds dit de weergave van iederéén is, zou een
// beheerder in kijkmodus net hetzelfde horen te zien als zijn kijkers. Voor het DOORKLIKKEN telt die
// modus wel nog mee — zie speeldagBeheert.
//
// Zonder gepubliceerde regels verandert er niets zichtbaars: de lezing van de zusterploegen mislukt
// stil en je houdt je eigen ploegen over (zie speeldagPloegen en speeldagOphalen).
function speeldagClubbreed() {
  if (isOwner || Object.keys(myClubs || {}).length > 0) return true;
  return Object.keys(userTeams || {}).some(tid => !!teamClubIds[tid]);
}
// Beheert deze persoon de ploeg van DEZE rij? Bewust niet `isAdmin`: dat gaat over de actieve ploeg.
function speeldagBeheert(rij) {
  if (isGuest || viewerMode) return false;
  if (isOwner) return true;
  if (userTeams[rij.tid] === 'admin') return true;
  return !!(rij.cid && myClubs && myClubs[rij.cid]);
}
// Mag hij deze wedstrijd hier zién staan? Zelfde lat als matchZichtbaarVoorMij, maar met de rol van
// die ene ploeg. Deze rijen komen rechtstreeks uit de databank en passeren dus geen enkele van de
// gewone filters — een wedstrijd die voor kijkers verborgen is, of voor déze kijker geblokkeerd, zou
// hier anders alsnog opduiken.
function speeldagZichtbaar(rij) {
  if (speeldagBeheert(rij)) return true;
  const uid = currentUser ? currentUser.uid : null;
  if (matchVerborgenVoorKijkers(rij.m)) return false;
  return !(typeof matchKijkerGeblokkeerd === 'function' && matchKijkerGeblokkeerd(rij.m, uid));
}
// En mag hij ze OPENEN? ENKEL EEN WEDSTRIJD VAN EEN PLOEG WAAR HIJ ZELF LID VAN IS (v2.6.0, Tim
// 12-10-2026: "verschil is dat een gebruiker dan enkel maar kan doorklikken op een wedstrijd waar
// hij lid is van de ploeg"). Sinds dit scherm de hele club toont, staan er rijen op van ploegen waar
// je niets mee te maken hebt: die lees je, meer niet.
//
// Wie wél lid is, valt onder de gewone lat van de app (matchOpenbaarVoorMij in core.js): sinds v2.4.0
// mag een kijker alles openen wat hij ziet staan, met enkel de twee gordijnen eromheen.
function speeldagMagOpenen(rij) {
  if (speeldagBeheert(rij)) return true;
  const m = rij.m;
  if (!m) return false;
  if (!(userTeams || {})[rij.tid]) return false;
  // Dezelfde twee gordijnen als in speeldagZichtbaar, en bewust niet matchOpenbaarVoorMij: die begint
  // met canLive(), en dat gaat over de ploeg waar je NÚ in zit — hier zelden dezelfde als die van de
  // rij. Zichtbaar betekent hiermee ook openbaar, wat precies is wat je op dit scherm verwacht.
  const uid = currentUser ? currentUser.uid : null;
  if (matchVerborgenVoorKijkers(m)) return false;
  return !(typeof matchKijkerGeblokkeerd === 'function' && matchKijkerGeblokkeerd(m, uid));
}
// Welke ploegen horen erbij. Beheer je een club, dan alle ploegen van die club — ook die je zelf niet
// volgt, want dat is net het punt van een clubscherm. Anders de ploegen die je volgt. Een eigenaar
// zonder club valt op datzelfde terug, zodat het scherm voor hem niet leeg blijft.
async function speeldagPloegen() {
  const uit = [];
  const gezien = new Set();
  const bij = (tid, cid) => {
    if (gezien.has(tid) || archivedTeams[tid]) return;
    gezien.add(tid); uit.push({ cid: cid || null, tid });
  };
  // EERST DE INDEX, DAN PAS LEZEN (v2.8.6). De leesrechten op de ploegen van je club steunen op een
  // vermelding onder je eigen account, en die werd enkel geschreven wanneer je een ploeg opende —
  // wat op dit scherm net niet gebeurd is. Zie clubLidIndexBij in core.js.
  if (typeof clubLidIndexBij === 'function') { try { await clubLidIndexBij(); } catch (e) {} }
  // WELKE CLUBS KOMEN IN AANMERKING: die je beheert, plus die van de ploegen waar je lid van bent
  // (v2.6.0). Dat tweede is nieuw — daarvóór keek dit enkel naar myClubs, de clubs die je BEHEERT, en
  // bleef een gewoon lid dus bij zijn eigen ploegen.
  const clubIds = new Set(Object.keys(myClubs || {}));
  Object.keys(userTeams || {}).forEach(tid => { const c = teamClubIds[tid]; if (c) clubIds.add(c); });
  for (const cid of clubIds) {
    let ids = [];
    try { ids = Object.keys((await fbOnce(fbdb.ref('clubs/' + cid + '/teams'))).val() || {}); } catch (e) {}
    ids.forEach(tid => bij(tid, cid));
  }
  // JE EIGEN PLOEGEN STAAN ER HOE DAN OOK BIJ. Niet enkel als vangnet voor wie geen club heeft: lukt
  // de lezing van de clublijst niet — bijvoorbeeld zolang de regels van v2.6.0 nog niet gepubliceerd
  // zijn — dan houd je hiermee precies het scherm over dat je vóór die versie had.
  Object.keys(userTeams || {}).forEach(tid => bij(tid, teamClubIds[tid]));
  return uit;
}
// Wat loopt er bovenaan: eerst wat bezig is, dan wat nog komt, dan wat gespeeld is. Binnen elke groep
// op uur, en bij een gelijk uur op ploegnaam — zodat de lijst bij elke verversing dezelfde volgorde
// houdt en je ogen niet elke keer opnieuw moeten zoeken.
// Het uur als sorteersleutel: "9:00" krijgt een nulletje voor ("09:00"), anders valt het na "10:00"; leeg = geen uur.
function uurSleutelVan(m) { const t = (m && m.time) ? String(m.time).trim() : ''; return /^\d:/.test(t) ? '0' + t : t; }
function speeldagVolgorde(a, b) {
  const groep = m => m.status === 'live' ? 0 : (m.status === 'planned' || matchCancelled(m)) ? 1 : 2;
  // HET UUR IS GEEN GEWONE TEKST. "9:00" uit een kalenderimport zou ná "10:00" vallen, want een
  // tekenvergelijking leest geen kloktijd — dezelfde valkuil als bij een tornooidag (zie
  // sorteerTornooiWedstrijden in core.js). Vandaar het nulletje ervoor, enkel om te sorteren. En een
  // wedstrijd zonder uur komt achteraan haar groep in plaats van vooraan: een leeg veld sorteert
  // anders vóór elk cijfer.
  const uur = m => { const t = (m && m.time) ? String(m.time).trim() : ''; return /^\d:/.test(t) ? '0' + t : t; };
  const ua = uur(a.m), ub = uur(b.m);
  return String(a.m.date || '').localeCompare(String(b.m.date || ''))
    || groep(a.m) - groep(b.m)
    || (ua === ub ? 0 : !ua ? 1 : !ub ? -1 : (ua < ub ? -1 : 1))
    || ploegNaamVgl(a.m.teamName, b.m.teamName);
}
async function speeldagOphalen(stil) {
  if (_speeldagBezig || !speeldagMag() || !fbdb) return;
  _speeldagBezig = true;
  const v = speeldagVenster();
  if (!stil && (!_speeldag || _speeldag.van !== v.van || _speeldag.tot !== v.tot)) {
    _speeldag = { ...v, rijen: [], stand: 'laden', tijd: 0 }; speeldagTeken();
  }
  try {
    const ploegen = await speeldagPloegen();
    const rijen = [];
    let geenZoekregel = false, mislukt = 0;
    await Promise.all(ploegen.map(async ({ cid, tid }) => {
      const res = await fbZoek('teams/' + tid + '/matches', 'date', v.van, v.tot);
      if (res === 'geen-zoekregel') { geenZoekregel = true; return; }
      if (res === null) { mislukt++; return; }
      Object.keys(res).forEach(sleutel => {
        const ruw = res[sleutel];
        if (!ruw || typeof ruw !== 'object') return;
        const m = cloudWedstrijdVeilig(ruw);
        if (!m.id) m.id = sleutel;
        // Een TORNOOIWEDSTRIJD hoort bij haar eigen scherm. Enkel de wedstrijd die nú loopt mag hier
        // staan — die is nieuws. De acht poulewedstrijden van een tornooidag erbij zetten zou dit
        // overzicht onleesbaar maken voor de gewone wedstrijden waar het om gaat.
        if (m.tournamentId && m.status !== 'live') return;
        const rij = { cid, tid, m };
        if (!speeldagZichtbaar(rij)) return;
        rijen.push(rij);
      });
    }));
    // TORNOOIEN OP DE CLUBKALENDER (v3.0.103, Tim 12-12-2026: "kunnen we de tornooien ook tonen op de clubkalender"). Een tornooi is geen wedstrijd
    // (zie hierboven: de wedstrijden ván een tornooi blijven weg), maar een dagitem op zich, per ploeg bewaard onder teams/<id>/tornooien. Ze komen mee met
    // dezelfde ploegen en hetzelfde venster als de wedstrijden. Wie een ploeg niet mag lezen (een zusterploeg waar je geen lid van bent, volgens de huidige
    // regels), krijgt geen tornooien van die ploeg; dat valt stil weg en verandert niets aan de rest van het scherm.
    const tornooien = [];
    await Promise.all(ploegen.map(async ({ cid, tid }) => {
      try {
        const alleT = (await fbOnce(fbdb.ref('teams/' + tid + '/tournaments'), 6000)).val() || {};
        Object.values(alleT).forEach(t => {
          if (!t || typeof t !== 'object' || !t.date || t.date < v.van || t.date > v.tot) return;
          if (!trnZichtbaar(t)) return;   // een tornooi in concept is niet voor iedereen
          tornooien.push({ cid, tid, t });
        });
      } catch (e) { /* geen leesrecht of geen antwoord: geen tornooien van die ploeg */ }
    }));
    // ÉÉN WEDSTRIJD, ÉÉN RIJ (Tim, 28-10-2026: Harelbeke en TK Meldert stonden dubbel). Dit scherm
    // leest elke ploegmap rechtstreeks, en een wedstrijd die ooit in een tweede ploegmap terechtkwam
    // (zelfde id, andere map) stond er dus twee keer op, terwijl de kalender van de ploeg enkel haar
    // eigen map leest en niets merkte. Per id blijft de rij over waarvan de ploegnaam bij de map past;
    // is er geen, dan de eerste. Dit verbergt het enkel hier: de kopie in de databank blijft staan.
    const perId = new Map();
    rijen.forEach(r => {
      const bij = perId.get(r.m.id);
      const past = x => !!teamNames[x.tid] && teamNames[x.tid] === x.m.teamName;
      if (!bij || (!past(bij) && past(r))) perId.set(r.m.id, r);
    });
    const uniek = rijen.filter(r => perId.get(r.m.id) === r);
    rijen.length = 0; uniek.forEach(r => rijen.push(r));
    rijen.sort(speeldagVolgorde);
    // HOEVEEL PLOEGEN KWAMEN ER NIET BINNEN. Dit werd geteld maar nergens getoond zolang er íets
    // binnenkwam, en dat is precies hoe een geweigerde lezing onzichtbaar bleef (v2.8.6): je eigen
    // ploeg lukt, de rest van de club niet, en het scherm zegt niets. Nu staat het er.
    _speeldag = {
      ...v, rijen, tornooien, tijd: Date.now(), mislukt,
      stand: geenZoekregel ? 'geen-zoekregel' : (mislukt && !rijen.length) ? 'mislukt' : 'klaar',
    };
  } catch (e) {
    _speeldag = { ...v, rijen: [], stand: 'mislukt', tijd: Date.now() };
  } finally {
    _speeldagBezig = false;
  }
  speeldagTekenRustig();
  speeldagTimerBij();
}
// Zelf verversen zolang je op dit scherm staat. Loopt er iets, dan elke halve minuut — dat is een
// stand die je mag vertrouwen zonder dat het scherm onrustig wordt. Loopt er niets, dan volstaat
// vijf minuten. De tik ruimt zichzelf op zodra je het scherm verlaat, zodat er geen teller blijft
// draaien terwijl je in een wedstrijd zit.
function speeldagTimerBij() {
  if (_speeldagTimer) { clearTimeout(_speeldagTimer); _speeldagTimer = null; }
  const opEenSpeeldagscherm = () => view === 'teamselect' || view === 'livespeeldag';
  if (!opEenSpeeldagscherm() || !speeldagMag()) return;
  // Kijk je naar een andere dag, dan verandert daar niets meer aan. Zelf blijven ophalen zou enkel
  // de databank bezighouden; de knop 'Verversen' staat er nog altijd.
  if (_speeldagDag) return;
  const loopt = ((_speeldag || {}).rijen || []).some(r => r.m.status === 'live');
  _speeldagTimer = setTimeout(() => {
    if (!opEenSpeeldagscherm()) { _speeldagTimer = null; return; }
    speeldagOphalen(true);
  }, loopt ? 30000 : 300000);
}
function speeldagVerversNu() {
  if (_speeldagBezig) return;
  _speeldag = null;
  speeldagOphalen();
}
// EEN DAG VERDER OF TERUG. Twaalf uur 's middags als ijkpunt, dezelfde reden als in speeldagVenster:
// in de nacht waarin de klok verspringt zou middernacht een dag overslaan of verdubbelen.
function speeldagSchuif(n) {
  const d = new Date(speeldagFocusDag() + 'T12:00:00');
  if (isNaN(d)) return;
  d.setDate(d.getDate() + n);
  speeldagKiesDag(isoDagVan(d));
}
// Een dag kiezen. Kom je op vandaag uit, dan is er géén gekozen dag meer: het scherm staat dan weer
// in zijn ruststand, de knop "Vandaag" verdwijnt en het ververst zichzelf weer.
function speeldagKiesDag(iso) {
  if (!iso) return;
  const nieuw = (iso === isoVandaag()) ? null : iso;
  if (nieuw === _speeldagDag) return;
  _speeldagDag = nieuw;
  // Het oude overzicht hoort niet bij deze dag, dus weg ermee: anders staan er één tel lang de
  // wedstrijden van gisteren onder de datum van vandaag. UITZONDERING: een andere dag van DEZELFDE WEEK op het
  // scherm "Vandaag in mijn club": die week is al opgehaald en speeldagVerdeling toont enkel de gekozen dag.
  const oud = _speeldag, v = speeldagVenster();
  if (!(oud && oud.van === v.van && oud.tot === v.tot)) _speeldag = null;
  if (view === 'livespeeldag') render();   // tekent de balk mee, en haalt daarna zelf op
  else { speeldagTeken(); speeldagOphalen(); }
}
// HET SCHERM OPENT ALTIJD OP VANDAAG. Bladerde je gisteren naar vorige zaterdag, dan hoort het de
// volgende keer niet dáár te beginnen — "Vandaag" moet vandaag zijn. Dit is de enige ingang vooruit;
// kom je terug uit een wedstrijd die je vanuit dit scherm opende, dan loopt dat langs terug() en
// blijft de dag waar je was staan. Dat is net wat je dan wil.
function speeldagOpenScherm(cid) { _speeldagDag = null; _speeldagClub = cid || null; go('livespeeldag'); }
// DE WEEKSTROOK (Tim, 30-11-2026): in plaats van "‹ Vandaag ›" met een verborgen datumveld staat er de week als strook, MA tot ZO, elke dag met
// stipjes voor zijn wedstrijden (oranje gepland, turkoois gespeeld, rood bezig). Een dag tikken kiest hem; ‹ › bladeren per week; "Kies
// datum" opent de kalender van het toestel voor een dag buiten die week. Het scherm toont nog altijd ÉÉN dag (zie speeldagVerdeling): de
// week is enkel het ophaalvenster, zodat de stipjes er zijn zonder per dag opnieuw te laden (zie speeldagVenster).
function speeldagWeekDagen(iso) {
  const d = new Date(iso + 'T12:00:00');
  if (isNaN(d)) return [];
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));   // terug naar maandag
  return [0, 1, 2, 3, 4, 5, 6].map(i => { const x = new Date(d); x.setDate(d.getDate() + i); return isoDagVan(x); });
}
// ISO-weeknummer (de week met de eerste donderdag van het jaar is week 1).
function speeldagWeekNr(iso) {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const w1 = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round(((d - w1) / 86400000 - 3 + ((w1.getDay() + 6) % 7)) / 7);
}
// De balk bovenaan het scherm. Staat BUITEN het blok dat bij elke verversing hertekend wordt; speeldagTeken ververst enkel de stipjes (#sd-weekbalk).
function speeldagDagBalkHtml() {
  const dag = speeldagFocusDag();
  const dagen = speeldagWeekDagen(dag);
  if (!dagen.length) return '';
  const vandaag = isoVandaag();
  const rijen = ((_speeldag && _speeldag.rijen) || []).filter(r => !(typeof matchCancelled === 'function' && matchCancelled(r.m)));
  const kort = ['MA', 'DI', 'WO', 'DO', 'VR', 'ZA', 'ZO'];
  const dm = iso => new Date(iso + 'T12:00:00').toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' }).replace('.', '');
  const cellen = dagen.map((iso, i) => {
    const stip = rijen.filter(r => r.m.date === iso).slice(0, 3).map(r => `<i class="sd-stip ${r.m.status === 'live' ? 'live' : r.m.status === 'done' ? 'klaar' : 'plan'}"></i>`).join('')
      + ((_speeldag && _speeldag.tornooien) || []).filter(x => x.t.date === iso).slice(0, 1).map(x => `<i class="sd-stip ${tournamentClosed(x.t) ? 'klaar' : 'plan'}"></i>`).join('');
    return `<button class="sd-dag${iso === dag ? ' kies' : ''}${iso === vandaag ? ' nu' : ''}" onclick="speeldagKiesDag('${iso}')" aria-label="${esc(speeldagDagTekst(iso))}"><span class="sd-dn">${kort[i]}</span><span class="sd-dd">${Number(iso.slice(8))}</span><span class="sd-ds">${stip}</span></button>`;
  }).join('');
  const dagTekst = speeldagDagTekst(dag);
  return `<div id="sd-weekbalk" class="sd-week">
      <div class="sd-weekkop">
        <button class="sd-dagpijl" onclick="speeldagSchuif(-7)" title="Week eerder" aria-label="Week eerder">‹</button>
        <div class="sd-weektitel">Week ${speeldagWeekNr(dag)} · ${dm(dagen[0])} – ${dm(dagen[6])}</div>
        <button class="sd-dagpijl" onclick="speeldagSchuif(7)" title="Week later" aria-label="Week later">›</button>
        ${/* Een onzichtbaar datumveld over de knop: tikken opent de kalender van het toestel; showPicker() erbij voor een computer. */ ''}
        <label class="sd-kies">${icI(IC.calendar)} Kies datum<input type="date" value="${esc(dag)}" onchange="speeldagKiesDag(this.value)" onclick="if(this.showPicker)this.showPicker()"></label>
      </div>
      <div class="sd-weekrij">${cellen}</div>
      <div class="sd-weekdag">${esc(dagTekst.charAt(0).toUpperCase() + dagTekst.slice(1))}${!dagen.includes(vandaag) ? ` <button class="sd-dagnu" onclick="speeldagKiesDag('${vandaag}')">Vandaag</button>` : ''}</div>
    </div>`;
}
// Bij het openen van een scherm: enkel echt ophalen wanneer het nodig is. Beide schermen hertekenen
// ook om andere redenen (een clubnaam die binnenkomt, een ploeglogo), en dan zou één bezoek drie
// rondjes langs de databank betekenen. Een halve minuut oud is vers genoeg; daarna neemt de eigen tik
// het over.
function speeldagZoNodig() {
  if (!speeldagMag()) return;
  const v = speeldagVenster();
  const vers = _speeldag && _speeldag.van === v.van && _speeldag.tot === v.tot
    && _speeldag.stand === 'klaar' && (Date.now() - (_speeldag.tijd || 0)) < 30000;
  if (vers) { speeldagTeken(); speeldagTimerBij(); return; }
  speeldagOphalen();
}
// Naar die wedstrijd toe. Hoort ze bij een andere ploeg, dan wisselt de app eerst van ploeg langs
// precies dezelfde weg als het clubbeheer (openTeamFromClub) en wacht ze tot die wedstrijd binnen is
// — anders landt je tik op een scherm waar ze nog niet staat.
async function speeldagOpen(id, tid) {
  // OP ID ÉN PLOEG ZOEKEN (Tim, 28-10-2026: "ik open heel vaak in een verkeerde wedstrijd/ploeg"). Enkel
  // op id vinden gaf de eerste rij met dat id, en dat was bij een wedstrijd die in twee ploegmappen
  // stond een kwestie van wie het eerst antwoordde.
  const rijen = (_speeldag || {}).rijen || [];
  const rij = rijen.find(r => r.m.id === id && (!tid || r.tid === tid)) || rijen.find(r => r.m.id === id);
  if (!rij) return;
  // Zeg wáárom er niets gebeurt: een tik die stil niets doet, leest als een defect. Sinds v2.6.0 staan
  // hier ook ploegen waar je niet bij hoort, en dat is veruit de gewoonste reden.
  if (!speeldagMagOpenen(rij)) {
    // EEN ZUSTERPLOEG OPENT IN EEN BEPERKTE WEERGAVE (Tim, 29-11-2026, optie A): stand, klok, deel of
    // rust, doelpuntenmakers en wie bijhoudt — geen opstelling, wissels of notities, en zonder van
    // ploeg te wisselen. Een ploeg waar je wél lid van bent maar die de wedstrijd verborgen houdt voor
    // kijkers, blijft gewoon dicht: dat is een keuze van de beheerder, geen kwestie van lidmaatschap.
    if (!(userTeams || {})[rij.tid]) { kijkWedstrijdOpen(rij); return; }
    showToast('Deze wedstrijd is niet beschikbaar.', 'err');
    return;
  }
  const m = rij.m;
  const doel = m.status === 'live' ? 'live' : (m.status === 'planned' || matchCancelled(m)) ? 'prep' : 'detail';
  if (activeTeamId === rij.tid) { go(doel, id); return; }
  showToast('Even de ploeg openen…', 'ok');
  if (rij.cid) _clubBeheerId = rij.cid;
  if (typeof openTeamFromClub === 'function') await openTeamFromClub(rij.tid);
  else await selectTeam(rij.tid);
  if (typeof clubWachtOpWedstrijd === 'function' && !(await clubWachtOpWedstrijd(id))) {
    showToast('De wedstrijden van die ploeg zijn nog niet binnen. Probeer het zo meteen opnieuw.', 'err');
    return;
  }
  go(doel, id);
}
// ===================== BEPERKTE KIJKWEERGAVE (v3.0.11) =====================
// Een wedstrijd van een zusterploeg waar je zelf geen lid van bent. De gegevens komen uit de rij van het
// speeldagscherm (die las de hele wedstrijd al in, de regels van de databank laten dat toe voor elk lid
// van de club) en worden hier alleen ANDERS GETOOND: kop, stand, klok, deel of rust, wie bijhoudt en de
// basisinfo (waar, wanneer, hoe lang). Bewust niet: doelpunten en spelersnamen (Tim, 29-11-2026: "die
// doelpunten moeten niet zichtbaar zijn, dus ook geen namen van de spelers"), opstelling, wissels,
// kaarten, notities.
//
// GEEN `match`-GLOBAL GEBRUIKEN. De wedstrijd hoort bij een ándere ploeg dan de actieve; zou ze in
// `match` staan, dan lezen de handlers van het wedstrijdscherm ze als de hare. Dit scherm bewaart ze in
// een eigen variabele en heeft geen enkele knop die iets opslaat.
let _kijk = null;          // { tid, m, mislukt }
let _kijkVers = null;      // setTimeout-id van het herlezen
let _kijkKlok = null;      // setInterval-id van de klok
function kijkWedstrijdOpen(rij) {
  _kijk = { tid: rij.tid, m: rij.m, mislukt: false };
  go('kijkwedstrijd');
}
function kijkStop() {
  if (_kijkVers) { clearTimeout(_kijkVers); _kijkVers = null; }
  if (_kijkKlok) { clearInterval(_kijkKlok); _kijkKlok = null; }
}
// Herlezen: één wedstrijd, enkel lezen. Lukt het niet (offline, regel dicht), dan blijft de laatste stand
// staan met een melding — nooit een leeg scherm.
async function kijkVerversen() {
  if (view !== 'kijkwedstrijd' || !_kijk) { kijkStop(); return; }
  try {
    const snap = await fbOnce(fbdb.ref('teams/' + _kijk.tid + '/matches/' + _kijk.m.id), 6000);
    const ruw = snap.val();
    if (ruw && typeof ruw === 'object') {
      const m = cloudWedstrijdVeilig(ruw);
      if (!m.id) m.id = _kijk.m.id;
      _kijk.m = m; _kijk.mislukt = false;
    } else _kijk.mislukt = true;
  } catch (e) { _kijk.mislukt = true; }
  if (view === 'kijkwedstrijd') render();
  kijkPlan();
}
function kijkPlan() {
  if (_kijkVers) clearTimeout(_kijkVers);
  _kijkVers = null;
  if (view !== 'kijkwedstrijd' || !_kijk) return;
  // Loopt de wedstrijd, dan elke 15 s; is ze afgelopen of gepland, dan volstaat een minuut.
  _kijkVers = setTimeout(kijkVerversen, _kijk.m.status === 'live' ? 15000 : 60000);
}
function kijkKlokTik() {
  if (view !== 'kijkwedstrijd' || !_kijk) { kijkStop(); return; }
  const el = document.getElementById('kijk-klok');
  if (el && _kijk.m.quarters) el.textContent = timerText(_kijk.m);
}
// De basisinfo, zonder iets over spelers: wanneer, hoe laat echt begonnen, waar, soort en duur.
function kijkInfoHtml(m) {
  const rijen = [];
  if (m.date) rijen.push(['Wanneer', matchWhen(m)]);
  const eerste = (m.quarters || []).find(q => q && q.startTime);
  if (eerste) rijen.push(['Begonnen om', new Date(eerste.startTime).toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' })]);
  rijen.push(['Waar', isAway(m) ? 'Uit · ' + m.location : 'Thuis']);
  const duur = (m.numQuarters && m.quarterDuration) ? `${m.numQuarters} × ${m.quarterDuration} min` : '';
  const soort = [m.matchType, duur].filter(Boolean).join(' · ');
  if (soort) rijen.push(['Soort', soort]);
  return `<div class="card" style="padding:4px 12px">${rijen.map(([k, v], i) =>
    `<div style="display:flex;gap:10px;padding:9px 0;${i ? 'border-top:1px solid var(--bdr);' : ''}font-size:14px"><span style="width:96px;color:var(--txt2)">${esc(k)}</span><span style="flex:1;font-weight:600">${esc(v)}</span></div>`).join('')}</div>`;
}
function renderKijkWedstrijd() {
  const m = _kijk && _kijk.m;
  if (!m) return `<div class="hdr"><button class="back" onclick="terug('livespeeldag')">‹</button><h1>Wedstrijd</h1></div>
    <div class="content"><div class="card"><p style="margin:0">Deze wedstrijd is niet meer te vinden. Ga terug naar het overzicht.</p></div></div>`;
  const klaar = m.status === 'done', live = m.status === 'live', geannuleerd = matchCancelled(m);
  const q = (m.quarters || [])[(m.quarters || []).length - 1];
  const tussen = m.quarterStatus === 'between';
  const toestand = geannuleerd ? 'Geannuleerd'
    : klaar ? `${icI(IC.done)} Afgelopen`
    : live ? (tussen ? `${icI(IC.timer)} Rust na ${pSingLow(m)} ${(m.quarters || []).length}`
        : (m.quarters && m.quarters.length ? `${pSing(m)} ${m.quarters.length} van ${m.numQuarters}` : 'Nog niet gestart'))
    : `Gepland${m.time ? ' · ' + esc(m.time) : ''}`;
  const heeftStand = live || klaar;
  const loopt = live && q && q.startTime && !q.pausedAt && !q.endTime;
  const gepauzeerd = live && q && q.pausedAt;
  const klokHtml = (live && !tussen && q && q.startTime)
    ? `<div class="timer-card"><div class="timer-time" id="kijk-klok">${timerText(m)}</div>${gepauzeerd ? '<div style="font-size:12px;font-weight:800;letter-spacing:.12em;color:var(--org);margin-top:2px">PAUZE</div>' : ''}</div>` : '';
  const thuis = isAway(m) ? m.opponent : tName(m), uit = isAway(m) ? tName(m) : m.opponent;
  const naamAf = (_kijk.mislukt)
    ? `<p style="font-size:12px;color:var(--txt2);margin:8px 0 0">Verversen lukt even niet — dit is de laatste stand die binnenkwam.</p>` : '';
  const pen = (typeof toonShootout === 'function' && toonShootout(m)) ? `<div class="sb-info">pen. ${esc(shootoutTxt(m))}</div>` : '';
  return `<div class="hdr"><button class="back" onclick="terug('livespeeldag')">‹</button><h1>${icI(IC.eye)} Meekijken</h1></div>
    <div class="content">
      <div class="scoreboard" style="margin-bottom:12px">
        <div class="sb-teams"><span>${esc(thuis)}</span><span>${esc(uit)}</span></div>
        <div class="sb-score">${heeftStand ? scoreHtml(m, 'us') : `<span style="opacity:.5">${SCORE_GEEN}</span>`}</div>
        <div class="sb-info">${toestand}</div>
        ${pen}
        ${bijhouderRegelHtml(m)}
      </div>
      ${klokHtml}
      ${kijkInfoHtml(m)}
      <p style="color:var(--txt2);font-size:12px;margin:10px 4px 0">Je kijkt mee met een ploeg van je club waar je zelf niet bij hoort. Doelpunten, spelers, opstelling en notities zie je enkel als lid van die ploeg.</p>
      ${naamAf}
    </div>`;
}
// Geregistreerd bij de andere schermen (views.kijkwedstrijd in detail-pdf.js): `views` bestaat pas
// verderop. Timers worden bij elke tekenbeurt (her)opgezet en ruimen zichzelf op zodra je het scherm verlaat.
function viewKijkWedstrijd() {
  if (!_kijkKlok) _kijkKlok = setInterval(kijkKlokTik, 1000);
  if (!_kijkVers) kijkPlan();
  return renderKijkWedstrijd();
}
// Eén kaartje: ploeg, tegenstander, en de toestand met de stand. Twee per rij op allebei de plekken —
// in het kadertje op 'Mijn ploegen' en op het speeldagscherm (Tim, 03-10-2026: "zet ze enkel in het
// speeldagscherm op halve breedte"). Op dat scherm staan ze een maat ruimer en op een eigen vlak; dat
// zit volledig in de klasse sd-ruim, zodat hier maar één vorm te onderhouden is.
// Alles blijft op één regel per onderdeel, met overlopende tekst afgekapt.
function speeldagKaartHtml(rij) {
  const m = rij.m;
  // `nietAf` dekt sinds v2.18.0 ook de wedstrijd van VANDAAG waarvan het aftrapuur meer dan twee uur
  // voorbij is: die staat op dit scherm onder "Niet afgesloten" en hoort er dan ook zo uit te zien —
  // geel in plaats van het oranje van iets wat nog moet komen. matchNietAfgesloten zelf blijft
  // ongemoeid: die stuurt badges, filters en lijsten door de hele app aan, en kent bewust geen uur.
  const af = matchCancelled(m);
  const nietAf = matchNietAfgesloten(m) || speeldagNietAfgesloten(rij, speeldagFocusDag());
  // EEN WEDSTRIJD DIE BLIJVEN STAAN IS (Tim, 16-10-2026): ze staat nog als lopend in de app, maar haar
  // dag is voorbij — dus niemand heeft ze afgesloten. Op het scherm van die oude dag is "nu bezig" dan
  // onwaar. Bewust NIET matchNietAfgesloten uitgebreid: die sluit een lopende wedstrijd uitdrukkelijk
  // uit en wordt door de hele app gebruikt (badges, filters, lijsten). Dit is enkel de lezing van dit
  // scherm. Op het kadertje van 'Mijn ploegen' komt dit nooit voor: daar staat enkel vandaag.
  const blijvenStaan = m.status === 'live' && !!m.date && m.date < isoVandaag();
  const kleur = blijvenStaan ? 'var(--yl)' : m.status === 'live' ? 'var(--rd)' : af ? 'var(--txt2)'
    : nietAf ? 'var(--yl)' : m.status === 'planned' ? 'var(--orn)' : 'var(--tel)';
  // Onderaan links: wat er aan de hand is. Bij een lopende wedstrijd ook wélk blok loopt — op een
  // tornooidag is dat net wat je wil weten, en het past hier omdat de stand er maar vier tekens bij is.
  // Staat de klok stil tussen twee blokken, dan is "rust" het antwoord op diezelfde vraag.
  // BIJ RUST OOK WELKE RUST (Tim, 29-11-2026): "rust na deel 1". Staat de klok stil tussen twee blokken,
  // dan is het blok dat net afliep het laatste in `quarters`, dus de lengte telt het juiste deel.
  const blok = (m.quarterStatus === 'between')
    ? ((m.quarters && m.quarters.length) ? `rust na ${pSingLow(m)} ${m.quarters.length}` : 'rust')
    : (m.quarters && m.quarters.length) ? `${pSingLow(m)} ${m.quarters.length}` : 'bezig';
  // UIT OF THUIS STAAT ER OOK BIJ EEN LOPENDE WEDSTRIJD (Tim, 12-10-2026: "nu is het niet duidelijk
  // of de ploeg aan het verliezen is of niet"). De stand rechts staat altijd vanuit het VELD gezien —
  // bij een uitwedstrijd draait scoreTxt de cijfers om, zodat de thuisploeg links staat (zie core.js).
  // Zonder te weten waar gespeeld wordt, weet je dus niet welk cijfer van jou is. Bij een gespeelde en
  // een geplande wedstrijd stond de plaats hier al; enkel de lopende miste ze, net waar het er het
  // meest toe doet.
  const plaats = m.location ? ` · ${esc(m.location)}` : '';
  // GEEN WOORD 'LIVE' OP HET KAARTJE (Tim, 02-10-2026: "soms drie keer live kort bij elkaar in rood").
  // Op allebei de plekken staat er al een kop boven die het zegt — 'Live' in het kadertje, 'Nu bezig'
  // op het speeldagscherm — dus hier volstaat het rode bolletje met het blok erachter.
  // En sinds v2.12.4 is enkel dát bolletje nog rood: de tekst erachter volgt de gewone kleur van de
  // onderregel (sd-live-stil in index.html). Zie de uitleg bij die regel.
  const toestand = blijvenStaan
      ? `<span>Niet afgesloten${plaats}</span>`
    : m.status === 'live'
      ? `<span class="sd-live sd-live-stil">${esc(blok)}${plaats}</span>`
    : af ? '<span>Geannuleerd</span>'
    // HET AFTRAPUUR BLIJFT STAAN (v2.18.0). Bij een wedstrijd van vandaag die nooit begon, is dat net
    // wat je wil zien: "10:00" zegt meteen hoe lang ze al wacht. Zonder uur blijft het bij het woord
    // alleen, zoals voordien.
    : nietAf ? `<span>Niet afgesloten${m.time ? ' · ' + esc(m.time) : ''}</span>`
    : m.status === 'planned' ? `<span>${esc(m.time || 'Gepland')}${m.location ? ' · ' + esc(m.location) : ''}</span>`
    // BIJ EEN GESPEELDE WEDSTRIJD DE PLAATS (Tim, 03-10-2026: "er staat altijd gespeeld bij de matchen
    // die gespeeld zijn, dat is logisch want er is een score zichtbaar — zet daar opnieuw uit of
    // thuis"). De stand ernaast zegt al dat ze voorbij is, dus het woord voegde niets toe. Staat er
    // geen plaats, dan blijft 'Gespeeld' staan: beter dat dan een lege hoek.
    : `<span>${m.location ? esc(m.location) : 'Gespeeld'}</span>`;
  // Rechts de stand. Een wedstrijd die nog moet beginnen of niet doorgaat heeft er geen; daar staat
  // links al het uur of het woord, en een streepje zou daar als een 0-0 lezen.
  //
  // EN DE STRAFSCHOPPENREEKS ERONDER (Tim, 14-10-2026: "gelijkspel na penalty gewonnen staat groen
  // maar staat er niet bij dat het na penalty's was"). De kleur komt van matchResultaat, en dat telt
  // een gewonnen reeks als winst — dus stond hier een groene 1-1 zonder uitleg. Zelfde regeltje als
  // in de wedstrijdenlijst (matchItemHtml), zodat het overal hetzelfde leest.
  const pen = toonShootout(m)
    ? `<span style="display:block;font-size:9.5px;font-weight:700;color:var(--txt2);white-space:nowrap">pen. ${esc(shootoutTxt(m))}</span>`
    : '';
  // OOK EEN LOPENDE WEDSTRIJD KLEURT (Tim, 17-10-2026: "de score van een lopende wedstrijd ook al in
  // het rood of groen, afhankelijk van of we aan het winnen of verliezen zijn"). De kleur kwam hier
  // enkel bij een afgesloten wedstrijd, terwijl je net tijdens de wedstrijd in één oogopslag wil zien
  // hoe het ervoor staat. resultaatKleur werkt op elke stand en geeft bij GELIJK niets terug, dus
  // 0-0 bij de aftrap blijft gewoon zwart — een kleur zou daar een oordeel zijn dat er niet is.
  // Een geplande wedstrijd waarvan de dag voorbij is, staat op 0-0 en blijft dus ook kleurloos.
  const standKleur = resultaatKleur(m);
  const stand = (m.status === 'planned' || af) ? ''
    : `<span style="text-align:right;flex-shrink:0"><b${standKleur ? ` style="color:${standKleur}"` : ''}>${scoreTxt(m)}</b>${pen}</span>`;
  const ploeg = `<div class="sd-ploeg">${esc(m.teamName || teamNames[rij.tid] || 'Ploeg')}${m.subteam ? ` <span style="font-weight:600;color:var(--txt2)">(${esc(m.subteam)})</span>` : ''}</div>`;
  const tegen = `<div class="sd-tegen">${esc(m.opponent || '—')}</div>`;
  // Een kaartje dat niet opengaat, hoort er ook niet uit te zien alsof het dat wel doet — zelfde
  // afspraak als in de wedstrijdenlijst (matchItemHtml): geen handje, en de tik zegt wáárom.
  const mag = speeldagMagOpenen(rij);
  return `<div class="sd-kaart" style="border-left-color:${kleur}${mag ? '' : ';cursor:default'}" onclick="speeldagOpen('${m.id}','${rij.tid}')">
      ${ploeg}${tegen}<div class="sd-onder">${toestand}${stand}</div>
      ${forfaitVan(m) ? `<div class="sd-forfait">Forfait: ${esc(forfaitNaam(m))}</div>` : ''}
    </div>`;
}
// Een tornooi als kaartje op het Vandaag-scherm (v3.0.103): de ploeg, de naam van het tornooi, de plaats en of het afgesloten is. Open gaat enkel voor een
// ploeg waar je lid van bent; bij een zusterploeg is het een kaartje om te lezen, net als een wedstrijd van een zusterploeg die je niet mag openen.
function speeldagTornooiHtml(x) {
  const t = x.t, af = tournamentClosed(t);
  const mag = speeldagMagTornooiOpenen(x);
  const ploegNaam = teamNames[x.tid] || t.teamName || 'Ploeg';
  return `<div class="sd-kaart" style="border-left-color:${af ? 'var(--tel)' : 'var(--orn)'}${mag ? '' : ';cursor:default'}" onclick="speeldagOpenTornooi('${jsq(x.tid)}','${jsq(t.id)}','${jsq(x.cid || '')}')">
      <div class="sd-ploeg">${esc(ploegNaam)}</div><div class="sd-tegen">${esc(t.name || 'Tornooi')}</div>
      <div class="sd-onder"><span>${t.location ? esc(t.location) : 'Tornooi'}</span>${af ? '<span>afgesloten</span>' : ''}</div>
    </div>`;
}
// Naar dat tornooi toe. Hoort het bij een andere ploeg, dan wisselt de app eerst van ploeg langs dezelfde weg als bij een wedstrijd en wacht ze tot het
// tornooi binnen is (hoogstens een paar seconden): anders landt je tik op een scherm waar het nog niet staat.
// Mag deze persoon het tornooi van deze ploeg openen? Lid van de ploeg, of eigenaar / beheerder van de club
// van die ploeg (Tim, 19-12-2026: "als eigenaar en ploegbeheerder moet je op alles kunnen doorklikken").
// Zoals bij een wedstrijd (speeldagBeheert) telt kijkmodus niet mee.
function speeldagMagTornooiOpenen(x) {
  if (isGuest) return false;
  if ((userTeams || {})[x.tid]) return true;
  if (viewerMode) return false;
  return !!(isOwner || (x.cid && myClubs && myClubs[x.cid]));
}
async function speeldagOpenTornooi(tid, id, cid) {
  const lid = !!(userTeams || {})[tid];
  if (!lid && !speeldagMagTornooiOpenen({ tid, cid })) { showToast('Dit tornooi hoort bij een ploeg waar je geen lid van bent.', 'err'); return; }
  if (activeTeamId !== tid) {
    showToast('Even de ploeg openen…', 'ok');
    if (!lid && cid) _clubBeheerId = cid;
    if (!lid && typeof openTeamFromClub === 'function') await openTeamFromClub(tid);
    else await selectTeam(tid);
    for (let i = 0; i < 20 && !tournamentById(id); i++) await new Promise(r => setTimeout(r, 250));
  }
  if (!tournamentById(id)) { showToast('Het tornooi is nog niet binnen. Probeer het zo meteen opnieuw.', 'err'); return; }
  goTournament(id);
}
// HET KADERTJE OP 'JOUW PLOEGEN'. Enkel wat er nu loopt, plus — voor wie een club beheert — één regel
// naar het volledige scherm. Bewust niet meer: de rest van de speeldag maakte van dit kader een
// tweede wedstrijdenlijst op een scherm dat over ploegen hoort te gaan.
function speeldagHtml(cid) {
  cid = cid || null;
  if (!speeldagMag()) return '';
  const st = _speeldag;
  const clubbreed = cid ? true : speeldagClubbreed();
  // DE NAAM VAN HET KADERTJE (Tim, 14-10-2026: "noem die kaart vandaag in jouw club"). Eén naam voor
  // alle toestanden, zodat je weet wat je voor je hebt vóór je ergens op tikt. Heette eerst 'Live'
  // met een rood bolletje en 'Vandaag' zonder; dat bolletje blijft nu staan wanneer er iets loopt —
  // dat is het enige verschil dat nog nodig is, en het zegt genoeg.
  // Volg je ploegen zonder club, dan klopt "jouw club" niet; dan heet het naar je ploegen, net als de
  // lege melding op het scherm erachter.
  const kaartNaam = clubbreed ? 'Vandaag in mijn club' : 'Vandaag bij mijn ploegen';
  // SINDS 29-11-2026 EEN SECTIE MET COMPACTE KAARTEN (Tim: de drie blokken Vandaag, Mijn ploegen en Mijn spelers in
  // dezelfde stijl, onder de clubnaam). De kop is een gewone sectiekop; een lopende wedstrijd geeft er een rood bolletje bij.
  const kader = (live, binnen) => `<div class="sec" style="margin-top:14px;margin-bottom:8px">${live ? '<span class="kl-dot"></span>' : ''}${kaartNaam}</div>${binnen}`;
  const stil = t => `<div style="font-size:12px;color:var(--txt2);padding:0 16px 8px">${t}</div>`;
  // Randkleur: rood als er iets bezig is, oranje als er geplande wedstrijden bij staan, anders turkoois (zie index.html).
  const kaartje = (naam, sub, live, gepland) => `<div class="ts-team-row kl${live ? ' kl-live' : (gepland ? ' kl-gepland' : '')}" onclick="speeldagOpenScherm(${cid ? "'" + jsq(cid) + "'" : ''})">
      <span class="ts-team-tekst"><span class="ts-name">${live ? '<span class="kl-dot"></span>' : ''}${naam}</span>${sub ? `<span class="ts-role viewer">${sub}</span>` : ''}</span>
      <span class="ts-pijl">›</span></div>`;
  // DE DOORKLIKREGEL STAAT ER ALTIJD (Tim, 12-10-2026: "kunnen we dat scherm vandaag standaard
  // toegankelijk maken? Als het leeg is omdat er die dag geen wedstrijden zijn of zijn geweest, dan is
  // dat maar zo"). Tot hier verdween het hele kadertje zodra er niets te melden viel, en daarmee de
  // enige weg naar dat scherm — je kon er dus net niet bij wanneer je wou nakijken of er iets was.
  // Ook vóór het eerste ophalen staat de regel er al, zodat de ingang niet onder je vinger inspringt.
  const STIL_TEKST = 'Bekijk uitslagen per dag';
  // Geen ondertitel meer onder de doorklikregel (Tim, 02-12-2026: "clubwedstrijden bekijken" weg).
  const doorRegel = (tekst, gepland) => kaartje(tekst, '', false, gepland);
  const alles = doorRegel(speeldagDoorTekst(false, cid));
  if (!st) return kader(false, alles);
  // ALLES WAT GEEN NIEUWS IS, ZWIJGT VOOR WIE GEEN CLUB BEHEERT. Een kijker die wacht en een kijker bij
  // wie het ophalen mislukte, horen hetzelfde te zien: de regel en verder niets. Anders staat op het
  // ploegkeuzescherm van een ouder een melding over machinerie waar hij niets mee kan.
  if (!clubbreed && st.stand !== 'klaar') return kader(false, alles);
  if (st.stand === 'laden') return kader(false, stil('Even kijken wat er speelt…') + alles);
  if (st.stand === 'geen-zoekregel') {
    // Enkel de eigenaar kan hier iets aan doen; voor een clubbeheerder zou dit een foutmelding zijn
    // over iets waar hij geen vat op heeft. Die krijgt dus enkel de regel.
    return kader(false, (isOwner ? stil('Wacht nog op één instelling in de databank: zoeken op datum. Publiceer de regels en het werkt meteen.') : '') + alles);
  }
  if (st.stand === 'mislukt') {
    return kader(false, stil('Raakte niet binnen. <a href="javascript:void(0)" onclick="speeldagVerversNu()" style="color:var(--grn2);font-weight:700">Opnieuw proberen</a>') + alles);
  }
  // IN HET KADERTJE STAAN ENKEL KAARTJES VAN WAT LOOPT (Tim, 03-10-2026: "alle wedstrijden van de
  // huidige speeldag staan erop, gaat nooit gebruikt worden — kunnen we er geen live scherm van
  // maken"). Dat blijft zo: je opent dit scherm om te zien wat er loopt, en dan hoort het niet met
  // iets anders te beginnen.
  //
  // WAT WÉL VERANDERDE (Tim, 12-10-2026): het kadertje verdween helemaal zodra er niets meer liep, en
  // daarmee ook de enige weg naar het scherm van vandaag. Nu staat de regel er altijd — ook op een dag
  // zonder één wedstrijd. Het scherm erachter zegt dan zelf dat er niets op het programma staat.
  const g = speeldagVerdeling(cid);
  // HOOGSTENS TWEE KAARTJES hier (Tim, 02-10-2026: "dan tonen we er max 2 op het eerste scherm").
  // Eén rij dus. Wat er verder nog is, zegt de regel eronder — ÉÉN plek voor die tekst, en dat is
  // speeldagDoorTekst(). Dit rekende zijn eigen tekst uit en bleef daardoor "Alles van vandaag"
  // zeggen terwijl de nieuwe tekst er al was (Tim, 14-10-2026: "nee er staat nog alles van vandaag").
  // SINDS 29-11-2026 geen kaartjes met de stand meer op dit scherm (Tim koos de compacte kaart): één kaart "Nu bezig" met
  // het aantal, en de stand zie je na een tik op het Vandaag-scherm. De doorklikregel erna zonder "nog N lopen".
  const nBezig = g.bezig.length;
  const bezigKaart = nBezig ? kaartje(`Nu bezig · ${nBezig} ${nBezig === 1 ? 'wedstrijd' : 'wedstrijden'}`, 'Bekijk de stand', true) : '';
  const tekst = speeldagDoorTekst(true, cid);
  const rest = (nBezig && tekst === STIL_TEKST) ? '' : doorRegel(tekst, g.komt.length > 0);
  return kader(nBezig > 0, bezigKaart + rest);
}
// Voor gegevens die uit de cloud binnenkomen: staat er een vinger op een kaartje, dan even wachten (zie vingerBezig in core.js).
let _speeldagTekenTimer = null;
function speeldagTekenRustig() {
  if (_speeldagTekenTimer) return;
  if (!vingerBezig()) { speeldagTeken(); return; }
  _speeldagTekenTimer = setTimeout(() => { _speeldagTekenTimer = null; speeldagTekenRustig(); }, 120);
}
function speeldagTeken() {
  document.querySelectorAll('.speeldag-blok').forEach(el => zetInhoud(el, speeldagHtml(el.dataset.cid || null)));
  const vol = document.getElementById('livespeeldag-content');
  if (vol) zetInhoud(vol, speeldagVolledigHtml());
  // De regel onder de titel staat buiten het blok dat hierboven hertekend wordt, en het aantal
  // verandert bij elke verversing — dus hier mee bijwerken.
  const dat = document.getElementById('speeldag-datum');
  if (dat) dat.textContent = speeldagAantalTekst();
  // De stipjes in de weekstrook komen binnen met de gegevens; de rest van de strook blijft staan.
  const wb = document.getElementById('sd-weekbalk');
  if (wb && view === 'livespeeldag') wb.outerHTML = speeldagDagBalkHtml();
}

// DE DRIE HOOPJES VAN VANDAAG (Tim, 12-10-2026: "ik wil dat dit een 'vandaag' scherm wordt, waarbij
// de afgelopen wedstrijden van vandaag ook blijven staan eronder"). Wat loopt, wat gespeeld is, en
// wat vandaag nog komt.
//
// ALLE DRIE DE HOOPJES BLIJVEN BIJ ÉÉN DAG (Tim, 16-10-2026: "en ook 'nu bezig' mag toch maar op één
// dag kijken"). Tot hier kende 'bezig' bewust geen datum: in het weekend haalde de app vrijdag tot en
// met zondag op, en een wedstrijd die gisteravond begon en nog altijd liep, was nog steeds nieuws.
// Dat gaf een scherm dat "Vandaag" heet en toch over drie dagen ging. Nu is het venster zelf nog maar
// één dag breed (zie speeldagVenster), dus deze filter is een tweede slot op dezelfde deur — en hij
// blijft nodig, want een gekozen dag en vandaag zijn niet hetzelfde.
//
// Een GEANNULEERDE wedstrijd valt bij "nog te spelen": daar stond ze op het programma. Het kaartje
// zegt zelf in het grijs dat ze niet doorgaat, dus dat leest goed genoeg.
//
// NIET `speeldagGroepen` NOEMEN: die naam is al bezet in stats-settings.js, dat ná dit bestand
// geladen wordt — en in één gedeelde naamruimte wint de laatste. De eerste poging heette zo en
// leverde stil een lege lijst op in plaats van deze drie hoopjes.
// EEN WEDSTRIJD DIE NOOIT GESTART IS (v2.18.0, Tim: "kan je de geplande wedstrijden die meer dan 2u
// na de starttijd zijn als 'niet gespeeld' plaatsen"). Om kwart voor zes stond de wedstrijd van
// tien uur nog bij "Nog te spelen", en dat is dan gewoon onwaar — er is niets meer te spelen, er is
// iets blijven liggen.
//
// TWEE UUR, en niet meteen na het aftrapuur: een wedstrijd van tien uur die om kwart over tien
// begint, is niet vergeten. Pas wanneer ze ook afgelopen zou moeten zijn, wordt het een signaal.
//
// Zonder UUR zeggen we niets: dan valt er vandaag niet uit op te maken of er iets misliep. Op een
// dag die voorbij is wél — die dag is hoe dan ook voorbij.
// GEANNULEERD IS GEEN VERGETEN WEDSTRIJD: die bleef niet liggen, die gaat niet door. Ze blijft bij
// "nog te spelen" staan, waar het kaartje zelf in het grijs zegt dat ze niet doorgaat.
const SPEELDAG_NIET_AF_MS = 2 * 3600000;
function speeldagNietAfgesloten(r, dag) {
  const m = r && r.m;
  if (!m || m.status === 'live' || m.status === 'done' || matchCancelled(m)) return false;
  const vandaag = isoVandaag();
  if (dag < vandaag) return true;        // die dag is voorbij, en er staat nog een geplande wedstrijd
  if (dag > vandaag) return false;       // staat gewoon nog op het programma
  if (!m.time) return false;             // vandaag zonder aftrapuur: daar valt niets over te zeggen
  const start = new Date(`${dag}T${m.time}:00`).getTime();
  return Number.isFinite(start) && (Date.now() - start) > SPEELDAG_NIET_AF_MS;
}
function speeldagVerdeling(cid) {
  // PER CLUB (v3.0.80): zonder argument volgt dit de club van het Vandaag-scherm; een argument (ook null = alle clubs) wint.
  const club = cid !== undefined ? cid : (view === 'livespeeldag' ? _speeldagClub : null);
  const rijen = ((_speeldag && _speeldag.rijen) || []).filter(r => !club || (r.cid || teamClubIds[r.tid]) === club);
  // De dag waar het scherm over gaat: vandaag, of de dag die je zelf koos.
  const vandaag = speeldagFocusDag();
  const vanVandaag = r => String(r.m.date || '') === vandaag;
  const gepland = rijen.filter(r => r.m.status !== 'live' && r.m.status !== 'done' && vanVandaag(r));
  // De tornooien van die dag (v3.0.103), met dezelfde clubfilter als de wedstrijden.
  const tornooien = ((_speeldag && _speeldag.tornooien) || [])
    .filter(x => (!club || (x.cid || teamClubIds[x.tid]) === club) && String(x.t.date || '') === vandaag)
    .sort((a, b) => String((teamNames[a.tid] || a.t.teamName || '')).localeCompare(String(teamNames[b.tid] || b.t.teamName || ''), 'nl'));
  return {
    tornooien,
    bezig: rijen.filter(r => r.m.status === 'live' && vanVandaag(r)),
    gespeeld: rijen.filter(r => r.m.status === 'done' && vanVandaag(r)),
    nietAf: gepland.filter(r => speeldagNietAfgesloten(r, vandaag)),
    komt: gepland.filter(r => !speeldagNietAfgesloten(r, vandaag)),
  };
}
// DE DOORKLIKREGEL ZEGT WAT ER ACHTER ZIT (Tim, 13-10-2026: "maak daar iets anders van: X geplande
// wedstrijden ofzo"). Stond op "Alles van vandaag", en dat is geen nieuws — je weet pas wat er achter
// zit nadat je getikt hebt.
//
// VOLGORDE VAN BELANG. Lopen er meer wedstrijden dan de twee kaartjes die erboven passen, dan is dát
// het dringendste en staat het vooraan. De telling van wat nog komt en wat al gespeeld is, volgt.
// Het woord "wedstrijd" valt één keer aan het eind, zodat "3 geplande, 2 gespeelde wedstrijden"
// leest als één zin in plaats van als twee halve.
function speeldagDoorTekst(zonderLopend, cid) {
  const g = speeldagVerdeling(cid);
  const rest = zonderLopend ? 0 : Math.max(0, g.bezig.length - 2);
  const delen = [];
  if (rest) delen.push(rest === 1 ? 'nog 1 andere loopt' : `nog ${rest} andere lopen`);
  // ELK HOOPJE BIJ ZIJN EIGEN NAAM (Tim, 18-10-2026 's avonds). Eerder die dag vroeg hij hier twee
  // getallen — "enkel hoeveel gespeeld en hoeveel gepland" — en toen telde een wedstrijd die bleef
  // liggen gewoon mee als gepland. Diezelfde avond zag hij waar dat op uitdraait: "9 gespeelde en 2
  // geplande, maar die 2 zijn niet afgesloten, dus dat klopt niet echt." Een teller die iets fout
  // benoemt is erger dan een teller meer, dus volgt deze regel nu de drie hoopjes van het scherm
  // erachter. Enkel wat er ook écht is komt in de zin: op een gewone zaterdagochtend staat er nog
  // altijd één getal.
  const tel = [];
  if (g.komt.length) tel.push(`${g.komt.length} geplande`);
  if (g.nietAf.length) tel.push(`${g.nietAf.length} niet afgesloten`);
  if (g.gespeeld.length) tel.push(`${g.gespeeld.length} gespeelde`);
  if (tel.length) {
    const n = g.komt.length + g.nietAf.length + g.gespeeld.length;
    delen.push(tel.join(', ') + (n === 1 ? ' wedstrijd' : ' wedstrijden'));
  }
  if (g.tornooien.length) delen.push(`${g.tornooien.length} ${g.tornooien.length === 1 ? 'tornooi' : 'tornooien'}`);
  // OP EEN STILLE DAG ZEGT DEZE REGEL WAT ER ACHTER ZIT (Tim, 15-10-2026: "moet daar ook iets staan
  // dat je terug kan kijken in de tijd?"). Er stond "Alles van vandaag", en dat beloofde net op de
  // dag zonder één wedstrijd het meest terwijl er niets was. Nu wijst hij naar de dagbalk van v2.10.0.
  // NIET "PER SPEELDAG", al lag dat woord voor de hand: Tim liet het in oktober 2026 net van dat
  // scherm halen omdat de ingang "vandaag" zei en de pagina "speeldag" ("wat is het nu?"). Hier zou
  // diezelfde botsing terugkomen. "Per dag" zegt hetzelfde en klopt ook voor de dagen die nog komen
  // — met de dagbalk van v2.10.0 blader je even goed vooruit.
  if (!delen.length) return 'Bekijk uitslagen per dag';
  const t = delen.join(' · ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}
// Onder de titel: wat er vandaag te zien is. Nog niets opgehaald = nog niets zeggen.
function speeldagAantalTekst() {
  if (!(_speeldag && _speeldag.rijen)) return '';
  const g = speeldagVerdeling();
  const stukken = [];
  // Dezelfde woorden als de koppen in het scherm: op een dag die voorbij is, is niets meer "bezig".
  const voorbij = !!_speeldagDag && _speeldagDag < isoVandaag();
  // Op een voorbije dag vallen "bleef lopen" en "nooit begonnen" samen onder niet afgesloten —
  // precies zoals de koppen in het scherm zelf (zie speeldagVolledigHtml).
  const nietAf = voorbij ? g.bezig.length + g.nietAf.length : g.nietAf.length;
  if (!voorbij && g.bezig.length) stukken.push(`${g.bezig.length} bezig`);
  if (nietAf) stukken.push(`${nietAf} niet afgesloten`);
  if (g.gespeeld.length) stukken.push(`${g.gespeeld.length} gespeeld`);
  // Dezelfde woorden als de koppen in het scherm zelf: "nog te spelen" klopt niet meer boven een dag
  // die al voorbij is, en wat daar dan nog staat is geannuleerd.
  if (g.komt.length) {
    const woord = !_speeldagDag ? 'nog te spelen'
      : (_speeldagDag < isoVandaag()) ? 'niet doorgegaan' : 'op het programma';
    stukken.push(`${g.komt.length} ${woord}`);
  }
  if (g.tornooien.length) stukken.push(`${g.tornooien.length} ${g.tornooien.length === 1 ? 'tornooi' : 'tornooien'}`);
  return stukken.length ? stukken.join(' · ') : (_speeldagDag ? 'niets die dag' : 'niets vandaag');
}

// HET VOLLEDIGE SCHERM. De kaartjes op volle breedte, in drie hoopjes onder elkaar — allemaal van
// dezelfde dag, die je bovenaan met de dagbalk kiest.
function speeldagVolledigHtml() {
  const st = _speeldag;
  if (!st) return '';
  if (st.stand === 'laden') return `<div class="empty"><div class="ei">${IC.timer}</div><p>Laden...</p></div>`;
  if (st.stand === 'geen-zoekregel') {
    return `<div class="nudge">${icI(IC.warn)} Dit scherm wacht nog op één instelling in de databank: zoeken op datum.${isOwner ? ' Publiceer de regels en het werkt meteen.' : ' Vraag de maker van de app om ze te publiceren.'}</div>`;
  }
  if (st.stand === 'mislukt') {
    return `<div class="empty"><div class="ei">${IC.warn}</div><p>Het overzicht raakte niet binnen.</p><button class="btn btn-gray btn-sm" style="width:auto;margin:10px auto 0;padding:7px 14px" onclick="speeldagVerversNu()">Opnieuw proberen</button></div>`;
  }
  // DIT IS HET SCHERM VAN VANDAAG (Tim, 12-10-2026). Tussen 03-10 en 12-10 stond hier enkel wat er
  // liep: het dagoverzicht was weggehaald omdat het scherm begon met iets anders dan waarvoor je het
  // opende. Dat blijft overeind — wat loopt, staat nog altijd bovenaan — maar eronder hoort nu wat er
  // vandaag al gespeeld is, en daaronder wat er nog komt. Zie speeldagVerdeling voor de drie hoopjes.
  // Kwamen er ploegen niet binnen, zeg dat dan — ook wanneer de rest wél gelukt is. Anders lijkt een
  // half overzicht een volledig overzicht, en daar is niets aan te zien.
  const mislukteRegel = st.mislukt
    ? `<div class="nudge" style="margin-bottom:12px">${icI(IC.warn)} Van ${st.mislukt === 1 ? 'één ploeg' : st.mislukt + ' ploegen'} raakten de wedstrijden niet binnen. <a href="javascript:void(0)" onclick="speeldagVerversNu()" style="color:var(--grn2);font-weight:700">Opnieuw proberen</a></div>`
    : '';
  const g = speeldagVerdeling();
  const bij = speeldagClubbreed() ? 'je club' : 'je ploegen';
  // OOK NIET-AFGESLOTEN TELT MEE (Tim, 11-11-2026: "als er op een dag enkel niet afgesloten wedstrijden
  // staan, dan worden ze niet getoond"). Die vierde hoopje werd onderaan wél getekend, maar deze
  // controle zei al eerder "er staat niets" zodra de andere drie leeg waren.
  if (!g.bezig.length && !g.gespeeld.length && !g.komt.length && !g.nietAf.length && !g.tornooien.length) {
    const wanneer = _speeldagDag ? `Op ${speeldagDagTekst(_speeldagDag)} stond er niets` : 'Vandaag staat er niets';
    return mislukteRegel + `<div class="empty"><div class="ei">${IC.ball}</div><p>${esc(wanneer)} op het programma bij ${bij}.</p></div>`;
  }
  // Een kop per hoopje, en enkel wanneer dat hoopje iets bevat: een lege kop is een belofte die het
  // scherm niet waarmaakt. 'Nu bezig' krijgt het rode bolletje dat overal in de app hetzelfde ding is.
  const deel = (kop, rijen, eerste) => rijen.length
    ? `<div class="sec"${eerste ? ' style="margin-top:0"' : ''}>${kop}</div>
       <div class="sd-rooster sd-ruim">${rijen.map(r => speeldagKaartHtml(r)).join('')}</div>` : '';
  // DE KOPPEN STAAN IN DE TIJD VAN VANDAAG, en dat klopt niet meer zodra je een andere dag opvraagt.
  // "Nog te spelen" boven een wedstrijd van vorige zaterdag is gewoon onwaar: die is niet meer te
  // spelen, ze is nooit afgesloten. En een wedstrijd van volgende week is niet "nog te spelen" maar
  // staat op het programma.
  const voorbij = !!_speeldagDag && _speeldagDag < isoVandaag();
  const kopGespeeld = _speeldagDag ? 'Gespeeld' : 'Al gespeeld';
  // "NIET GESPEELD" HEET NU "NIET AFGESLOTEN" (Tim, 18-10-2026). Dat is ook wat er al boven een
  // blijven-staande lopende wedstrijd stond, en het is het woord dat de rest van de app gebruikt
  // (matchNietAfgesloten in core.js). "Niet gespeeld" klonk als een uitspraak over de wedstrijd zelf
  // — misschien is ze wél gespeeld en is ze enkel niet ingegeven, en dát is net wat er moet gebeuren.
  // Wat er op een voorbije dag nog bij `komt` staat, is geannuleerd: die hebben hun eigen kop.
  const kopKomt = !_speeldagDag ? 'Nog te spelen' : voorbij ? 'Niet doorgegaan' : 'Wedstrijden';
  // OOK 'NU BEZIG' KLOPT NIET OP EEN OUDE DAG (Tim, 16-10-2026: "ja maak daar niet afgesloten van").
  // Staat een wedstrijd van vorige week nog als lopend, dan is ze niet bezig maar blijven staan. Het
  // rode bolletje gaat dan mee weg — dat betekent in deze app "er wordt nu gevoetbald". Het kaartje
  // zelf zegt hetzelfde en kleurt geel; zie blijvenStaan in speeldagKaartHtml.
  const kopBezig = voorbij ? 'Niet afgesloten' : `<span class="sd-live">Nu bezig</span>`;
  // OP EEN VOORBIJE DAG VALLEN DE TWEE SAMEN: een wedstrijd die bleef lopen en een die nooit begon
  // zijn allebei "niet afgesloten". Twee keer dezelfde kop boven elkaar leest als een fout, dus dan
  // komen ze onder één kop — de kaartjes zelf verschillen in kleur en zeggen wat er aan de hand is.
  // VOLGORDE: wat loopt, wat gespeeld is, wat nog komt — en HELEMAAL ONDERAAN wat blijven liggen is
  // (Tim, 18-10-2026: "bij vandaag moeten de niet afgesloten onderaan staan"). Ik had ze bovenaan
  // gezet omdat je er iets mee moet, maar dit scherm gaat over de dag zoals ze loopt; wat er nog
  // openstaat hoort achteraan, niet vóór de wedstrijden die nu bezig zijn.
  // Op een VOORBIJE dag staat het wél vooraan: daar is "niet afgesloten" het nieuws van die dag, en
  // het valt er samen met de wedstrijden die bleven lopen.
  // Het eerste gevulde hoopje krijgt `margin-top:0` — vandaar dat de lijst als geheel opgebouwd wordt
  // en niet met een vooraf geraden "eerste kop".
  const hoopjes = voorbij
    ? [[kopBezig, g.bezig.concat(g.nietAf)], [kopGespeeld, g.gespeeld], [kopKomt, g.komt]]
    : [[kopBezig, g.bezig], [kopGespeeld, g.gespeeld], [kopKomt, g.komt], ['Niet afgesloten', g.nietAf]];
  const gevuld = hoopjes.filter(([, rijen]) => rijen.length);
  // De tornooien van die dag staan ONDER de wedstrijden (Tim, 14-12-2026): een tornooi is een dag op zich, geen uur in de rij (v3.0.103).
  const trnHtml = g.tornooien.length
    ? `<div class="sec"${gevuld.length ? "" : " style=\"margin-top:0\""}>${icI(IC.medal)} ${g.tornooien.length === 1 ? 'Tornooi' : 'Tornooien'}</div><div class="sd-rooster sd-ruim">${g.tornooien.map(speeldagTornooiHtml).join('')}</div>` : '';
  return mislukteRegel + gevuld.map(([kop, rijen], i) => deel(kop, rijen, i === 0)).join('') + trnHtml;
}
function renderLiveSpeeldag() {
  setTimeout(speeldagZoNodig, 0);
  return `<div class="hdr"><button class="back" onclick="terug('teamselect')">‹</button>
      <div style="flex:1;min-width:0">
        ${/* Hetzelfde rode bolletje als in het kadertje op 'Mijn ploegen' (sd-live), zodat de twee
             zichtbaar hetzelfde ding zijn. Een tint lichter dan var(--rd): deze kopbalk staat op een
             donkere foto, en daar zakt #dc2626 weg. */ ''}
        ${/* DE TITEL ZEGT WAT HET SCHERM BESLAAT (Tim, 02-10-2026: "op het eerste scherm staat
             'vandaag', op de pagina zelf staat speeldag ... wat is het nu?"). Het was 'Live' zolang
             hier enkel liep wat liep; sinds 12-10-2026 staat er ook wat vandaag gespeeld is en wat er
             nog komt, dus is 'Vandaag' het juiste woord. Het rode bolletje zakte mee naar de kop
             'Nu bezig' in het scherm zelf — daar slaat het nu op. De regel eronder telt de drie. */ ''}
        <h1 id="speeldag-titel">Vandaag</h1>
        <div class="hdr-sub" id="speeldag-datum">${esc(speeldagAantalTekst())}</div>
      </div>
      <button class="hdr-btn" onclick="speeldagVerversNu()">Verversen</button></div>
    ${/* De dagbalk staat in de content maar BUITEN het blok dat speeldagTeken hertekent: zo springt
         hij niet weg terwijl je aan het bladeren bent, en blijft de datum staan tijdens het laden. */ ''}
    <div class="content">${speeldagDagBalkHtml()}
      <div id="livespeeldag-content">${speeldagVolledigHtml() || `<div class="empty"><div class="ei">${IC.timer}</div><p>Laden...</p></div>`}</div></div>`;
}

// ===================== DE ZWEVENDE ONDERBALK (ploegkeuzescherm) =====================
// Links het zoeksymbool (enkel wie mag zoeken, zie magSpelerZoeken), in het midden de voettekst, rechts een vraagteken met een
// klein menu: handleiding, wat is er nieuw (niet voor een gast) en een vraag mailen. Het menu is een DOM-schakelaar en geen
// toestand: een nieuwe tekening van het scherm sluit het gewoon.
function onderbalkHtml() {
  const zoek = (typeof magSpelerZoeken === 'function' && magSpelerZoeken())
    ? `<button type="button" class="ob-rond" onclick="spelerZoekVenster()" title="Zoek een speler" aria-label="Zoek een speler">${icI(IC.search)}</button>`
    : '<span class="ob-rond ob-leeg" aria-hidden="true"></span>';
  const item = (icoon, tekst, actie) => `<button type="button" class="ob-item" onclick="onderbalkMenu();${actie}">${icI(icoon)} ${tekst}</button>`;
  return `<div class="ob-bar">${zoek}
      <span class="ob-tekst"><a href="https://matchdelegate.be" target="_blank" rel="noopener">App created by <b>Tim Buyse</b></a></span>
      <button type="button" class="ob-rond" onclick="onderbalkMenu()" title="Hulp en contact" aria-label="Hulp en contact" aria-haspopup="true">?</button>
    </div>
    <div id="ob-wolk" class="ob-wolk" style="display:none" onclick="onderbalkMenu()"><div class="ob-menu" onclick="event.stopPropagation()">
      ${item(IC.clipboard, 'Handleiding', "go('handleiding')")}
      ${isGuest ? '' : item(IC.medal, 'Wat is er nieuw', "go('nieuws')")}
      ${item(IC.mail, 'Vraag of opmerking mailen', "reportProblem('vraag')")}
    </div></div>`;
}
function onderbalkMenu() {
  const w = document.getElementById('ob-wolk'); if (!w) return;
  w.style.display = w.style.display === 'none' ? 'block' : 'none';
}

// ===================== TRAINER OP DE HOMEPAGE (v3.0.80) =====================
// Onder "Mijn spelers" een deel "Trainer": per club waar dit account aan een trainersnaam gekoppeld is, één kaart die naar de
// eigen trainerscijfers leidt. De koppeling is dezelfde als in core.js (`clubs/<club>/trainers/<uid>`, zie mijnTrainerNamen), maar
// dáár enkel voor de club van de actieve ploeg; hier lezen we ze voor elke club van dit account, zonder een ploeg te openen.
// Optioneel en stil: geen leesrecht of geen net = geen sectie. Er wordt niets geschreven.
let _trainerHome = {};          // clubId -> namen (tekst), enkel wat gekend is
let _trainerHomeGelezen = {};   // clubId -> true zodra de cloud antwoordde
function trainerHomeClubs() {
  const ids = new Set(Object.keys(myClubs || {}));
  Object.keys(userTeams || {}).forEach(t => { if (teamClubIds[t]) ids.add(teamClubIds[t]); });
  return [...ids];
}
function laadTrainerHome() {
  if (!currentUser || isGuest || !fbdb) return;
  const uid = currentUser.uid;
  const cache = _trainerCache();
  let nieuw = false;
  const open = trainerHomeClubs().filter(c => !_trainerHomeGelezen[c]);
  open.forEach(c => { if (cache[c] && _trainerHome[c] !== cache[c]) { _trainerHome[c] = cache[c]; nieuw = true; } });
  if (nieuw && view === 'teamselect') render();
  open.forEach(c => {
    fbdb.ref('clubs/' + c + '/trainers/' + uid).once('value', s => {
      _trainerHomeGelezen[c] = true;
      const tekst = typeof s.val() === 'string' ? s.val().trim() : '';
      try { const k = _trainerCache(); if (tekst) k[c] = tekst; else delete k[c]; localStorage.setItem(MIJN_TRAINER_KEY, JSON.stringify(k)); } catch (e) {}
      if ((_trainerHome[c] || '') === tekst) return;
      if (tekst) _trainerHome[c] = tekst; else delete _trainerHome[c];
      if (view === 'teamselect') render();
    }, () => {});
  });
}
// Eén kaart per club, IN het kader van die club (Tim, 02-12-2026: "die trainerskaart moet ook aan de club gekoppeld zijn").
function trainerHomeHtml(cid) {
  if (isGuest || !cid || !currentUser || !staffList(_trainerHome[cid] || '').length) return '';
  return `<div class="sec ts-deelkop" style="margin-top:14px;margin-bottom:8px">Trainer</div><div class="ts-team-row kl kl-spelers" onclick="openTrainerCijfers('${jsq(currentUser.uid)}','${jsq(_trainerHome[cid])}','','${jsq(cid)}')"><span class="ts-team-tekst"><span class="ts-name">${icI(IC.clipboard)} ${esc(staffList(_trainerHome[cid])[0])}</span></span><span class="ts-pijl">›</span></div>`;
}
// ===================== FEEDBACK: "HOE BEVALT MATCHDELEGATE?" (v3.0.94) =====================
// Tim, 03-12-2026: een pop-up met 1 tot 5 sterren, daarna een invulscherm voor een aanbeveling of opmerking, en een
// samenvatting bij App-beheer. Het verschijnt bij iedereen meteen bij het openen van de app, BEHALVE bij wie nog geen twee weken
// een account heeft (die datum komt uit de aanmelding zelf, dus ook bestaande gebruikers worden juist behandeld). Na een antwoord pas
// weer na drie maanden, na "Later" na drie dagen. Een gast krijgt niets: die heeft geen eigen account om aan te koppelen.
// DATA: `feedback/<uid>/<id>` = { s: 1-5, o: opmerking, t: tijdstip, n: naam, e: e-mail, r: rol, p: ploegen, v: appversie }.
// Alleen de eigenaar leest ze (zie database.rules.json; die regels publiceert Tim zelf). Zonder de regels faalt het versturen stil
// met een melding en komt de vraag de volgende dag terug; niets gaat kapot.
const FB_KEY = 'voetbal_feedback';
const FB_MIN_ACCOUNT_MS = 14 * 86400000, FB_NA_ANTWOORD_MS = 90 * 86400000, FB_NA_LATER_MS = 3 * 86400000, FB_NA_FOUT_MS = 86400000;
let _fbGetoond = false, _fbKeuze = 0;
function fbStatus() {
  try { return ((JSON.parse(localStorage.getItem(FB_KEY) || '{}') || {})[currentUser.uid]) || {}; } catch (e) { return {}; }
}
function fbStatusZet(w) {
  try { const all = JSON.parse(localStorage.getItem(FB_KEY) || '{}') || {}; all[currentUser.uid] = Object.assign({}, all[currentUser.uid], w); localStorage.setItem(FB_KEY, JSON.stringify(all)); } catch (e) {}
}
// Is het account minstens twee weken oud? Onbekend = nee: liever één keer te laat dan te vroeg.
function fbAccountOud() {
  const c = currentUser && currentUser.metadata && currentUser.metadata.creationTime;
  const t = c ? Date.parse(c) : NaN;
  return Number.isFinite(t) && (Date.now() - t) >= FB_MIN_ACCOUNT_MS;
}
function fbRol() {
  if (isOwner) return 'eigenaar';
  if (Object.keys(myClubs || {}).length) return 'clubbeheerder';
  if (Object.values(userTeams || {}).includes('admin')) return 'ploegbeheerder';
  if (Object.keys(mijnSpelerLinks || {}).length) return 'ouder';
  return 'kijker';
}
function toonFeedbackAlsNodig(poging) {
  try {
    if (_fbGetoond || !cloudReady || !fbdb || !currentUser || isGuest || maintenanceActive) return;
    if (view !== 'teamselect') return;
    if (!fbAccountOud()) return;
    if (Date.now() < (fbStatus().volgende || 0)) return;
    // Staat er al een venster open (bv. "Wat is er nieuw"), dan even wachten; hoogstens drie keer.
    const m = document.getElementById('modal');
    if (m && !m.classList.contains('hidden')) { if ((poging || 0) < 3) setTimeout(() => toonFeedbackAlsNodig((poging || 0) + 1), 15000); return; }
    _fbGetoond = true;
    fbStap1();
  } catch (e) { /* een vraag hoort nooit de app te breken */ }
}
function fbSterrenHtml(n, klik) {
  return `<div class="fb-sterren" role="radiogroup" aria-label="Aantal sterren">${[1, 2, 3, 4, 5].map(i => `<button type="button" class="fb-ster${i <= n ? ' aan' : ''}" onclick="${klik}(${i})" aria-label="${i} ${i === 1 ? 'ster' : 'sterren'}">★</button>`).join('')}</div>`;
}
function fbStap1() {
  openModal(`<h3>${icI(IC.medal)} Hoe bevalt MatchDelegate?</h3>
    <p style="text-align:center;color:var(--txt2);font-size:14px;margin:-4px 0 6px">Tik op het aantal sterren.</p>
    ${fbSterrenHtml(0, 'fbStap2')}
    <button class="btn btn-gray" style="margin-top:10px" onclick="fbLater()">Later</button>`);
}
function fbLater() {
  if (currentUser) fbStatusZet({ volgende: Date.now() + FB_NA_LATER_MS });
  closeModal();
}
function fbStap2(n) {
  _fbKeuze = n;
  openModal(`<h3>${icI(IC.medal)} Bedankt!</h3>
    ${fbSterrenHtml(n, 'fbStap2')}
    <div class="fg" style="margin-top:10px"><label>Wil je iets toevoegen?</label>
      <textarea id="fb-tekst" rows="4" maxlength="500" placeholder="Een aanbeveling of opmerking (niet verplicht)" style="width:100%"></textarea></div>
    <p style="font-size:12px;color:var(--txt2);margin:0 0 10px">De maker ziet je antwoord samen met je naam, ploeg en rol, zodat hij kan terugkoppelen.</p>
    <div class="auth-err" id="fb-err"></div>
    <button class="btn btn-green" id="fb-knop" onclick="fbVerstuur()">${icI(IC.check)} Verstuur</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="fbLater()">Annuleren</button>`);
}
async function fbVerstuur() {
  if (!_fbKeuze || !currentUser || !fbdb) return;
  const knop = document.getElementById('fb-knop'); if (knop) knop.disabled = true;
  const tekst = ((document.getElementById('fb-tekst') || {}).value || '').trim().slice(0, 500);
  const ploegen = Object.keys(userTeams || {}).map(t => teamNames[t]).filter(Boolean).join(', ');
  const rec = {
    s: _fbKeuze, t: firebase.database.ServerValue.TIMESTAMP, r: fbRol(), v: String(APP_VERSION).slice(0, 20),
    n: String(currentUser.displayName || '').slice(0, 80), e: String(currentUser.email || '').slice(0, 120), p: ploegen.slice(0, 160),
  };
  if (tekst) rec.o = tekst;
  try {
    await fbdb.ref('feedback/' + currentUser.uid).push(rec);
  } catch (e) {
    fbStatusZet({ volgende: Date.now() + FB_NA_FOUT_MS });
    const er = document.getElementById('fb-err');
    if (er) er.textContent = 'Versturen lukt nu niet. Probeer het later opnieuw.';
    if (knop) knop.disabled = false;
    return;
  }
  fbStatusZet({ volgende: Date.now() + FB_NA_ANTWOORD_MS, laatste: _fbKeuze });
  openModal(`<h3>${icI(IC.check)} Dank je wel!</h3>
    <p style="text-align:center;color:var(--txt2);font-size:14px">Je antwoord is aangekomen. Over een paar maanden vragen we het nog eens.</p>
    <button class="btn btn-green" onclick="closeModal()">Sluiten</button>`);
}
// ----- Het overzicht bij App-beheer (enkel de eigenaar) -----
let _fbLijst = null, _fbEnkelOpm = false, _fbOuder = 0;
function renderFeedbackBeheer() {
  if (!isOwner) return `<div class="hdr"><button class="back" onclick="terug('beheer')">‹</button><h1>Feedback</h1></div><div class="content"><p style="text-align:center;color:var(--txt2)">Dit scherm is enkel voor de maker van de app.</p></div>`;
  setTimeout(loadFeedbackBeheer, 0);
  return `<div class="hdr"><button class="back" onclick="terug('beheer')">‹</button><h1>★ Feedback</h1></div>
  <div class="content"><div id="feedback-content"><div class="empty"><div class="ei">${IC.timer}</div><p>Laden...</p></div></div></div>`;
}
async function loadFeedbackBeheer() {
  const el = document.getElementById('feedback-content'); if (!el || !fbdb) return;
  try {
    const alles = (await fbOnce(fbdb.ref('feedback'))).val() || {};
    const lijst = [];
    Object.keys(alles).forEach(uid => Object.keys(alles[uid] || {}).forEach(id => { const r = alles[uid][id]; if (r && typeof r === 'object' && r.s) lijst.push(Object.assign({ uid, id }, r)); }));
    lijst.sort((a, b) => (b.t || 0) - (a.t || 0));
    // PER PERSOON TELT ENKEL HET LAATSTE ANTWOORD (Tim, 08-12-2026: wie opnieuw een beoordeling geeft, vervangt zijn oude score). De lijst is al
    // van nieuw naar oud gesorteerd, dus het eerste antwoord per account is het recentste; de oudere tellen niet mee en staan niet in de lijst.
    const gezien = new Set();
    const laatste = lijst.filter(r => { if (gezien.has(r.uid)) return false; gezien.add(r.uid); return true; });
    _fbOuder = lijst.length - laatste.length;
    _fbLijst = laatste;
    tekenFeedbackBeheer();
  } catch (e) {
    el.innerHTML = `<div class="card"><p style="margin:0;font-size:13px;color:var(--txt2)">De feedback kon niet geladen worden. Staan de nieuwe regels (tak "feedback") al live in de databank?</p></div>`;
  }
}
function tekenFeedbackBeheer() {
  const el = document.getElementById('feedback-content'); if (!el || !_fbLijst) return;
  const l = _fbLijst, n = l.length;
  if (!n) { el.innerHTML = `<div class="card"><p style="margin:0;font-size:14px;color:var(--txt2)">Nog geen feedback binnen.</p></div>`; return; }
  const gem = l.reduce((s, r) => s + r.s, 0) / n;
  const per = [5, 4, 3, 2, 1].map(k => ({ k, n: l.filter(r => r.s === k).length }));
  const sterren = x => '★'.repeat(x) + '☆'.repeat(5 - x);
  const zichtbaar = _fbEnkelOpm ? l.filter(r => r.o) : l;
  const datum = t => t ? new Date(t).toLocaleDateString('nl-BE', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  el.innerHTML = `<div class="card" style="text-align:center">
      <div style="font-size:34px;font-weight:800;line-height:1">${gem.toFixed(1).replace('.', ',')} <span style="color:#f59e0b">★</span></div>
      <div style="font-size:13px;color:var(--txt2);margin:2px 0 10px">gemiddeld uit ${n} ${n === 1 ? 'persoon' : 'personen'}${_fbOuder ? ` · ${_fbOuder} ${_fbOuder === 1 ? 'ouder antwoord telt' : 'oudere antwoorden tellen'} niet mee` : ''}</div>
      ${per.map(p => `<div style="display:flex;align-items:center;gap:8px;font-size:13px;margin:3px 0"><span style="width:14px;text-align:right">${p.k}</span><span style="color:#f59e0b">★</span><span style="flex:1;height:8px;background:var(--bdr);border-radius:4px;overflow:hidden"><span style="display:block;height:100%;width:${Math.round(p.n / n * 100)}%;background:#f59e0b"></span></span><span style="width:28px;text-align:right;color:var(--txt2)">${p.n}</span></div>`).join('')}
    </div>
    <label style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--txt2);cursor:pointer;margin:12px 0"><input type="checkbox" ${_fbEnkelOpm ? 'checked' : ''} onchange="_fbEnkelOpm=this.checked;tekenFeedbackBeheer()" style="width:17px;height:17px;accent-color:var(--grn)"> Enkel met opmerking (${l.filter(r => r.o).length})</label>
    ${zichtbaar.map(r => `<div class="card" style="margin-bottom:8px"><div style="display:flex;align-items:center;gap:8px"><span style="color:#f59e0b;letter-spacing:1px">${sterren(r.s)}</span><span style="flex:1"></span><span style="font-size:12px;color:var(--txt2)">${esc(datum(r.t))}</span></div>
      ${r.o ? `<p style="margin:6px 0 0;font-size:14px;white-space:pre-wrap">${esc(r.o)}</p>` : ''}
      <div style="font-size:12px;color:var(--txt2);margin-top:6px">${esc([r.n, r.e, r.r, r.p, r.v ? 'v' + r.v : ''].filter(Boolean).join(' · '))}</div>
      <button class="btn btn-gray btn-sm" style="width:auto;margin:8px 0 0" onclick="fbVerwijder('${jsq(r.uid)}','${jsq(r.id)}')">Verwijderen</button></div>`).join('') || '<p style="color:var(--txt2);font-size:14px">Geen antwoorden met opmerking.</p>'}`;
}
function fbVerwijder(uid, id) {
  if (!isOwner || !fbdb) return;
  showConfirm('Dit antwoord verwijderen?', async () => {
    try { await fbdb.ref('feedback/' + uid + '/' + id).set(null); showToast('Verwijderd.', 'ok'); await loadFeedbackBeheer(); }
    catch (e) { showToast('Verwijderen mislukt, probeer opnieuw.', 'err'); }
  }, 'Verwijderen', 'btn-red');
}
// ===================== TEAM SELECT VIEW =====================
// ----- Nieuwskaartjes op het homescherm (v3.0.109, Tims vraag 13-12-2026) -----
// Een mededeling die niet in een venster hoort: een kaartje bovenaan het ploegenscherm met een kruisje.
// Wie op het kruisje tikt, ziet ze nooit meer terugkomen (per toestel, in localStorage). Een nieuw
// kaartje erbij = één regel in NIEUWS_KAARTJES met een eigen, nooit hergebruikte `id`.
// `enkelBeheerders`: zoals bij de versiemelding (nieuwsBeheerder) — wie enkel meekijkt heeft er niets aan.
const NIEUWS_KAARTJES = [
  { id: 'wissels-per-deel-2026', enkelBeheerders: true,
    kop: 'Wissels per deel (kwart, helft)',
    tekst: 'Je kiest nu per deel (kwart, helft) hoeveel keer je wisselt: 0×, 1× of 2×. Bij 2× plan je twee wisselmomenten in één deel, bijvoorbeeld na 5\' en na 10\'. Zo kan je elk deel anders aanpakken.' },
  { id: 'kalender-2de-helft-2026', enkelBeheerders: true,
    kop: 'Kalender tweede seizoenshelft',
    tekst: 'De wedstrijden van de tweede seizoenshelft staan nu in de app. Je vindt ze bij Wedstrijden van je ploeg.' },
];
const NIEUWS_KAARTJES_KEY = 'voetbal_nieuws_kaartjes_weg';
function nieuwsKaartjesWeg() {
  try { return JSON.parse(localStorage.getItem(NIEUWS_KAARTJES_KEY) || '{}') || {}; } catch (e) { return {}; }
}
function nieuwsKaartjeSluit(id) {
  try { const w = nieuwsKaartjesWeg(); w[id] = true; localStorage.setItem(NIEUWS_KAARTJES_KEY, JSON.stringify(w)); } catch (e) {}
  const el = document.querySelector('.nk-kaart[data-id="' + id + '"]');
  if (el) el.remove();
}
function nieuwsKaartjesHtml() {
  if (isGuest) return '';
  const weg = nieuwsKaartjesWeg();
  return NIEUWS_KAARTJES.filter(k => !weg[k.id] && (!k.enkelBeheerders || nieuwsBeheerder())).map(k =>
    `<div class="nk-kaart" data-id="${esc(k.id)}">
      <div class="nk-tekst"><b>${esc(k.kop)}</b><span>${esc(k.tekst)}</span></div>
      <button class="nk-x" onclick="nieuwsKaartjeSluit('${jsq(k.id)}')" aria-label="Sluiten" title="Sluiten">${icI(IC.close)}</button>
    </div>`).join('');
}
function renderTeamSelect() {
  // "Wat is er nieuw" ook hier (v3.0): de app opent nu op dit scherm, dus wie pas in een ploeg komt zou de
  // melding nooit zien. Eén keer per sessie proberen; de melding beslist zelf of ze getoond wordt, zie
  // toonNieuwAlsNodig in core.js en de oudere aanroep in loadHome.
  if (!_nieuwGetoond) { _nieuwGetoond = true; setTimeout(toonNieuwAlsNodig, 900); }
  // De vraag "Hoe bevalt MatchDelegate?" (v3.0.94): na de nieuwsmelding, en enkel als er geen venster open staat.
  setTimeout(toonFeedbackAlsNodig, 4000);
  // Gearchiveerde ploegen (fase 2d schijf 3) niet tonen in "Mijn ploegen" — ze blijven bereikbaar
  // via Clubbeheer (sectie Gearchiveerd) en kunnen daar hersteld worden.
  const teamIds = orderedTeamIds(Object.keys(userTeams)).filter(id => !archivedTeams[id]);
  // De groene "Beheer"-knop in de kop is weg sinds v1.1.0: hij leidde naar hetzelfde scherm als de
  // Beheer-chip op het homescherm, maar toonde er iets anders in. Wat erachter zat (App-beheer)
  // staat nu als een gewoon blok onderaan, en enkel voor de eigenaar. Zolang er nog geen eigenaar
  // is blijft het bereikbaar om die eenmalig te kunnen claimen.
  const showAppBeheer = !ownerUid || isOwner;
  // Clubnaam tonen boven de ploegen (fase 2f). Bij méér dan één club: echt groeperen met een kopje
  // per club (handig voor een ouder/kijker met kinderen in verschillende clubs) — dan geen herschik.
  // Bij één club: één clubkopje boven de gewone, herschikbare lijst. Bij nog onbekende clubnaam:
  // gewone platte lijst (het kopje verschijnt zodra de naam asynchroon geladen is).
  const distinctClubs = [...new Set(teamIds.map(id => teamClubNames[id]).filter(Boolean))];
  const grouped = distinctClubs.length > 1;
  const canReorder = teamIds.length > 1 && !grouped;
  // Eén logo per club opzoeken via een willekeurige ploeg uit die club (cache teamClubLogos).
  const clubLogoFor = cn => { const id = teamIds.find(t => teamClubNames[t] === cn && teamClubLogos[t]); return id ? teamClubLogos[id] : ''; };
  // Clubbeheerder van déze club? Dan is de hele clubkop de ingang naar Clubbeheer. Bewust de hele
  // balk en niet een knopje ernaast: dat knopje was ~30px hoog met de eerste ploegrij er vlak
  // onder, en aan de zijlijn tikte je dan de ploeg open in plaats van de club.
  const clubIdFor = cn => {
    const id = teamIds.find(t => teamClubNames[t] === cn && teamClubIds[t]);
    if (id) return teamClubIds[id];
    // Nog geen club-id bij de ploegen bekend (die komt asynchroon binnen)? Dan op naam zoeken bij de clubs die je beheert.
    return Object.keys(myClubs || {}).find(c => clubNaamCache[c] === cn) || null;
  };
  // Welke beheerde clubs kregen effectief een klikbare kop? Wie een club beheert zonder er zelf een
  // ploeg van te volgen, heeft geen kop — en zou zonder de terugvalknop onderaan geen enkele ingang
  // naar zijn club meer hebben.
  const clubKoppen = {};
  // De Vandaag-kaart van één club (v3.0.80): hoort in het kader van die club, niet bovenaan over alle clubs heen. speeldagTeken ververst elk blok met klasse speeldag-blok.
  const sdBlok = cid => cid ? `<div class="speeldag-blok" data-cid="${esc(cid)}">${speeldagHtml(cid)}</div>` : "";
  const clubHdrHtml = cn => {
    const logo = clubLogoFor(cn);
    const cid = clubIdFor(cn);
    const mag = cid && myClubs && myClubs[cid] && !viewerMode;
    if (mag) clubKoppen[cid] = true;
    // GEEN PIJLTJE MEER OP DE CLUBBALK (Tim, 02-10-2026: "dat pijltje bij die clubs zelf weg, er staat
    // al beheren onder"). Het pijltje staat nu bij de ploeg, waar de tik hoort te landen; hier zegt
    // het woord 'Club beheren' al genoeg (sinds 29-11-2026 staat er "✎ Clubbeheerder", zoals "✎ Ploegbeheerder"
    // bij een ploegkaart). De balk is ook smaller: ze is een kop boven je ploegen, geen
    // tweede ploeg.
    const binnen = `${logo ? `<img src="${logo}" alt="" style="width:28px;height:28px;object-fit:contain;border-radius:5px;flex-shrink:0">` : ''}
      ${mag ? `<span style="flex:1;min-width:0;display:flex;align-items:center;gap:8px"><span class="ts-club-naam kaal" style="flex:0 1 auto;min-width:0">${esc(cn)}</span><span class="ts-club-pen" aria-label="Clubbeheer" title="Clubbeheer">${icI(IC.edit)}</span></span>`
        : `<span style="flex:1;min-width:0"><span class="ts-club-naam kaal">${esc(cn)}</span></span>`}`;
    return mag
      ? `<div class="ts-clubbalk" onclick="naarClubbeheer('${cid}','teamselect')">${binnen}</div>`
      : `<div style="display:flex;align-items:center;gap:8px;margin:14px 0 6px">${binnen}</div>`;
  };
  // DEZELFDE BALK VOOR EEN CLUB ZONDER PLOEG VAN JOU (v1.82.0). Hier stond een blauwe knop "Mijn club
  // beheren" onderaan het scherm, die de EERSTE club zonder balk nam en niet zei welke dat was. Beheer
  // je er meer dan één, dan landde je dus ergens anders dan waar de balk je bracht — dat was Tims
  // "je komt elders terecht". Nu krijgt zo'n club gewoon dezelfde balk, mét haar naam, op dezelfde
  // plek als de rest. De naam komt uit de cache die loadTeamSelect vult (clubNaamCache); zolang ze
  // nog onderweg is, staat er "Club beheren" en verschijnt de naam bij de volgende tekening.
  const losseClubBalk = cid => `<div class="ts-clubbalk" onclick="naarClubbeheer('${cid}','teamselect')">
      ${clubLogoCache[cid] ? `<img src="${clubLogoCache[cid]}" alt="" style="width:28px;height:28px;object-fit:contain;border-radius:5px;flex-shrink:0">` : ''}
      <span style="flex:1;min-width:0;display:flex;align-items:center;gap:8px"><span class="ts-club-naam kaal" style="flex:0 1 auto;min-width:0">${esc(clubNaamCache[cid] || 'Club')}</span><span class="ts-club-pen" aria-label="Clubbeheer" title="Clubbeheer">${icI(IC.edit)}</span></span>
    </div>`;
  const teamRowHtml = id => {
    const role = userTeams[id];
    const name = teamNames[id] || id;
    const handle = "";   // geen zichtbaar handvat meer: herschikken kan door de kaart ingedrukt te houden (initTeamReorder)
    // HET PIJLTJE HOORT HIER (Tim, 02-10-2026: "ik word niet uitgenodigd om op die U11IP te klikken").
    // De clubbalken hadden er een en de ploeg niet, dus je oog leerde dat de clubs aanklikbaar waren
    // en de ploeg niet — terwijl de ploeg net is waarvoor je op dit scherm komt. En de rol stond op
    // dezelfde regel in hetzelfde groen als de naam, dus binnen de rij vochten twee dingen om
    // aandacht. Nu: de naam alleen, de rol er klein onder, en het pijltje rechts.
    return `<div class="ts-team-row kl" data-team-id="${id}" onclick="selectTeam('${id}')">
          ${handle}
          <span class="ts-team-tekst">
            <span class="ts-name" id="tsname-${id}">${esc(name)}</span>
            <span class="ts-role ${role}">${role === 'admin' ? `${icI(IC.edit)} Ploegbeheerder` : `${icI(IC.eye)} Kijker`}</span>
          </span>
          <span class="ts-pijl">›</span>
        </div>`;
  };
  let teamRows, bovenKop = '';
  if (!teamIds.length) {
    teamRows = `<div class="empty"><div class="ei">${icI(IC.players)}</div><p>Je volgt nog geen ploegen.<br>Volg er een met een uitnodigingscode.</p></div>`;
  } else if (grouped) {
    const buckets = {}; const order = [];
    teamIds.forEach(id => { const cn = teamClubNames[id] || 'Overige ploegen'; if (!(cn in buckets)) { buckets[cn] = []; order.push(cn); } buckets[cn].push(id); });
    order.sort((a, b) => a === 'Overige ploegen' ? 1 : b === 'Overige ploegen' ? -1 : a.localeCompare(b, 'nl'));
    teamRows = order.map(cn => `<div class="ts-club-kader">${clubHdrHtml(cn)}${sdBlok(clubIdFor(cn))}<div${buckets[cn].length >= 2 ? ' class="ts-grid2"' : ''}>${buckets[cn].map(teamRowHtml).join('')}</div>${trainerHomeHtml(clubIdFor(cn))}</div>`).join('');
  } else {
    // Eén (of nog onbekende) club: clubkopje tonen als de naam gekend is én ALLE ploegen bij die
    // club horen — anders zou een club-loze ploeg onder het verkeerde clubkopje lijken te staan.
    // DE CLUBNAAM STAAT BOVENAAN HET SCHERM (Tim, 29-11-2026), boven Vandaag, Mijn ploegen en Mijn spelers: bij één club
    // is ze de overkoepelende kop (bovenKop), niet meer een kopje tussen de ploegen. Bij meerdere clubs blijft het
    // groeperen per club hierboven zoals het was.
    bovenKop = (distinctClubs.length === 1 && teamIds.every(id => teamClubNames[id])) ? clubHdrHtml(distinctClubs[0]) : '';
    teamRows = `<div id="ts-team-list"${teamIds.length >= 2 ? ' class="ts-grid2"' : ''}>${teamIds.map(teamRowHtml).join('')}</div>`;
  }
  if (canReorder) setTimeout(initTeamReorder, 0);

  // Ververs namen én clubnamen asynchroon — ook als er al een (mogelijk verouderde) waarde in de
  // cache zit. fbOnce() i.p.v. ruwe once('value'): offline blijft dat anders eeuwig hangen. Een
  // timeout betekent enkel "geen verbinding", niet "ploeg bestaat niet meer" — enkel bij een echte
  // fout opruimen. Als een clubnaam nieuw gekend raakt: één keer herrenderen zodat de groepering
  // per club verschijnt (de volgende pass vindt niets nieuw → geen lus).
  setTimeout(() => {
    let needsRerender = false;
    Promise.all(teamIds.map(id => {
      const el = document.getElementById('tsname-' + id);
      return fbOnce(fbdb.ref('teams/' + id + '/info'))
        .then(s => {
          if (!s.exists()) { pruneDeadTeam(id); return; }
          const info = s.val() || {};
          if (info.name) { teamNames[id] = info.name; if (el) el.textContent = info.name; }
          if (info.clubName && teamClubNames[id] !== info.clubName) { teamClubNames[id] = info.clubName; needsRerender = true; }
          // clubId onthouden zodat selectTeam() de clubbeheerder-rechten synchroon kan zetten en
          // niet meer afhangt van een info-fetch die in een timeout kan lopen (zie fetchTeamInfo).
          rememberTeamClubId(id, info.clubId || null);
          const nl = info.clubLogo || ''; if ((teamClubLogos[id] || '') !== nl) { rememberTeamClubLogo(id, nl); needsRerender = true; }
          // Ploeg die intussen gearchiveerd raakte → uit de lijst halen (herrenderen).
          if (info.archived && !archivedTeams[id]) { archivedTeams[id] = true; needsRerender = true; }
        })
        .catch(e => { if (e && e.message !== 'fb-timeout') pruneDeadTeam(id); });
    })).then(() => { if (needsRerender && view === 'teamselect') render(); });
  }, 0);
  // De naam ÉN HET LOGO van de clubs die je beheert zonder er zelf een ploeg van te volgen: die staan
  // in geen enkele ploeg-info op dit toestel, dus ze komen rechtstreeks van de club.
  //
  // WAAROM HET LOGO HIER APART MOET (Tim, 02-10-2026: "waarom staat bij mijn 2 clubs er maar bij 1
  // ervan het logo in dat kaartje?"). Het clublogo wordt gedenormaliseerd op élke PLOEG bewaard
  // (teams/<id>/info/clubLogo), zodat ook een kijker het ziet zonder de club te mogen lezen. Die weg
  // werkt enkel voor een club waarvan je een ploeg volgt — bij de andere was er dus niets te vinden,
  // en stond die balk zonder merkje. De club zelf heeft het ook (clubs/<id>/info/logo) en een
  // clubbeheerder mag dat lezen, dus halen we het daar.
  // Eén keer per club, daarna uit de cache: een logo is een data-URI van tientallen KB, en dat wil je
  // niet bij elke tekening opnieuw over de lijn halen.
  setTimeout(() => {
    const open = Object.keys(myClubs || {}).filter(cid => !clubNaamCache[cid] || clubLogoCache[cid] === undefined);
    if (!open.length || !fbdb) return;
    let nieuw = false;
    Promise.all(open.map(cid => fbOnce(fbdb.ref('clubs/' + cid + '/info'))
      .then(s => {
        const info = s.val() || {};
        const n = String(info.name || '').trim();
        if (n && clubNaamCache[cid] !== n) { clubNaamCache[cid] = n; nieuw = true; }
        // Ook een leeg logo onthouden (als lege tekst), anders vraagt elke tekening het opnieuw op.
        const l = info.logo || '';
        if (clubLogoCache[cid] !== l) { clubLogoCache[cid] = l; nieuw = true; }
      })
      .catch(() => {})))
      .then(() => { if (nieuw && view === 'teamselect') render(); });
  }, 0);
  // De speeldag erbij halen (zie speeldagZoNodig: enkel wanneer ze niet vers genoeg is).
  // EERST DE GEKOZEN DAG LOSLATEN. Het kadertje hieronder heet "Vandaag in jouw club" en hoort dus
  // over vandaag te gaan; zonder dit bleef het de dag tonen die je op het vandaag-scherm opvroeg.
  _speeldagDag = null;
  setTimeout(laadTrainerHome, 0);
  setTimeout(speeldagZoNodig, 0);

  return `<div class="ts-wrap">
    <div class="ts-hdr">
      <img src="logo_no_background.png" alt="MatchDelegate" class="ts-logo">
      <div class="ts-hdr-text">
        <div class="ts-hdr-name">MatchDelegate</div>
        <p>${esc((currentUser && (currentUser.displayName || currentUser.email)) || '')}</p>
      </div>
      ${/* APP-BEHEER BOVENAAN VOOR DE EIGENAAR (Tim, 01-09-2026). Het stond enkel onderaan dit scherm,
           en met 26 ploegen in de lijst scrol je daar elke keer naartoe. Deze kopregel heeft wél plaats
           (logo, naam, tandwiel), in tegenstelling tot die van het beginscherm — daar is nagemeten dat
           een vierde knop de ploegnaam onleesbaar maakt.
           Enkel bij `isOwner`: is er nog géén eigenaar, dan blijft de weg onderaan staan, want daar
           hoort de uitleg bij die je bij een claim nodig hebt. Zo is er altijd precies één ingang. */ ''}
      ${isOwner ? `<span class="hdr-knop kroon" onclick="_beheerFrom='teamselect';go('beheer')" title="App-beheer" aria-label="App-beheer">${icI(IC.crown)}</span>` : ''}
      <button class="hdr-knop tandwiel" onclick="_settingsFrom=view;go('settings')" title="Instellingen" aria-label="Instellingen">${icI(IC.gear)}</button>
    </div>
    <div class="ts-content">
      ${nieuwsKaartjesHtml()}
      ${/* DE SPEELDAG BOVENAAN (Tim, 02-10-2026). Het enige scherm van de app dat over alle ploegen
            heen gaat, dus de enige plek waar dit hoort. Het blok tekent zichzelf zodra de gegevens
            binnen zijn (speeldagTeken) en blijft leeg wanneer er niets te melden valt — dan ziet dit
            scherm er precies uit zoals voorheen. */ ''}
      ${(() => {
        // ELKE CLUB IN EEN EIGEN KADER (Tim, 29-11-2026), zodat bij een tweede club duidelijk is wat bij welke hoort. Eén club: de clubnaam,
        // Vandaag in mijn club, Mijn ploegen en Mijn spelers samen in één kader. Meerdere clubs: Vandaag en de kop staan bovenaan,
        // daaronder per club een kader met zijn clubbalk en ploegen (teamRows bevat die kaders al), en Mijn spelers onderaan
        // (een carrière loopt over clubs heen). Het blok #speeldag-blok blijft hetzelfde element: speeldagTeken tekent erin.
        const kader = inner => `<div class="ts-club-kader">${inner}</div>`;
        const speeldag = `<div id="speeldag-blok" class="speeldag-blok">${speeldagHtml()}</div>`;
        // De kop "Mijn ploegen" met de knop erbij staat er ALTIJD (ook zonder ploegen: dan is de knop het enige wat je hier kan doen).
        const ploegKop = `      <div class="ts-deelkop" style="display:flex;align-items:center;gap:10px;margin:14px 0 8px">
        <div class="sec" style="margin:0;flex:1;min-width:0">${teamIds.length > 0 ? 'Mijn ploegen' : ''}</div>
        <button class="btn btn-gray btn-sm" style="width:auto;margin:0;padding:3px 10px;min-height:28px;font-size:12px;flex-shrink:0" onclick="showJoinTeamModal()">+ Ploeg volgen</button>
      </div>`;
        const losse = (() => {
        // Clubs die je beheert maar waarvan je zelf geen ploeg volgt: dezelfde balk, onder de lijst.
        const zonderKop = Object.keys(myClubs || {}).filter(cid => !clubKoppen[cid]);
        if (!zonderKop.length || viewerMode) return '';
          return zonderKop.map(cid => kader(losseClubBalk(cid) + sdBlok(cid) + trainerHomeHtml(cid))).join('');
        })();
        const spelers = (() => {
        const links = Object.entries(mijnSpelerLinks || {});
        if (isGuest || !links.length) return '';
        return `<div class="sec ts-deelkop" style="margin-top:14px;margin-bottom:8px">Mijn spelers</div>
        ${/* Dezelfde compacte kaart als Vandaag en Mijn ploegen (Tim, 29-11-2026), per kind één. */ ''}
        <div${links.length >= 2 ? ' class="ts-grid2"' : ''}>${links.map(([gid, l]) => `<div class="ts-team-row kl kl-spelers" onclick="openMijnSpeler('${jsq(gid)}')"><span class="ts-team-tekst"><span class="ts-name">${icI(IC.idCard)} ${esc((l && l.n) || 'Speler')}</span></span><span class="ts-pijl">›</span></div>`).join('')}</div>`;
        })();
        // Het VLAK rond een club enkel bij meerdere clubs (Tim, 29-11-2026: in de lichte stand "wat vreemd" bij één club): één club
        // krijgt dezelfde indeling en ruimte, maar zonder achtergrond (klasse 'enkel'). Staat er ook een club zonder ploeg onder
        // (losse), dan zijn het er twee en krijgt de eerste het vlak wel.
        // MET MEER DAN ÉÉN KADER (meerdere clubs, of een club zonder ploeg van jou) krijgt elke club haar eigen Vandaag-kaart in haar kader
        // (Tim, 02-12-2026: "vandaag in mijn club moet bij de club blijven"); het blok bovenaan over alle clubs heen valt dan weg.
        const perClub = grouped || !!losse;
        const eigen = (bovenKop && perClub) ? sdBlok(clubIdFor(distinctClubs[0])) : '';
        if (bovenKop) return `<div class="ts-club-kader${losse ? '' : ' enkel'}">${bovenKop + (perClub ? eigen : speeldag) + ploegKop + teamRows + spelers + trainerHomeHtml(clubIdFor(distinctClubs[0]))}</div>` + losse;
        return (perClub ? '' : speeldag) + ploegKop + teamRows + spelers + losse;
      })()}
      ${/* ZOEKEN NAAR EEN SPELER (v3.0.7): enkel een klein vergrootglas onderaan, voor wie ergens beheert (zie
            magSpelerZoeken in speler-object.js). Het zoeken zelf gebeurt in een venster, zodat dit scherm rustig blijft. */ ''}
      ${onderbalkHtml()}
      ${/* Voor de eigenaar staat de ingang nu als kroontje bovenaan (zie de kopregel hierboven), dus
           hier blijft enkel het geval waarin er nog géén eigenaar is: dat is de claim, en die heeft
           zijn uitleg nodig. `showAppBeheer` is `!ownerUid || isOwner` — de eigenaar valt er hier dus
           uit, anders staan er twee knoppen naar hetzelfde scherm op één pagina. */ ''}
      ${(showAppBeheer && !isOwner) ? `<div class="sec" style="margin-top:20px;margin-bottom:10px">Beheer van de app</div>
      <button class="btn btn-dark" onclick="_beheerFrom='teamselect';go('beheer')">${icI(IC.shield)} App-beheer</button>
      <p style="font-size:12px;color:var(--txt2);margin-top:6px">Clubs, alle gebruikers, wie er nu online is, onderhoud.</p>` : ''}
      ${/* HIER STONDEN 'AFMELDEN' EN 'HANDLEIDING' (weg op 02-10-2026, Tims vraag). Allebei staan ze
           achter het tandwiel rechtsboven op ditzelfde scherm: afmelden onder "Mijn account", de
           handleiding onder "Over de app". Twee knoppen onderaan die naar hetzelfde leiden, maakten
           van dit scherm een menu terwijl het over je ploegen gaat — en afmelden is nu net iets wat je
           zelden en bewust doet, niet iets wat onder je ploegenlijst hoort te staan.
           Zet je ze ooit terug, zet ze dan NIET allebei terug: de handleiding is de enige van de twee
           die iemand zoekt zonder te weten waar ze staat. */ ''}
    </div>
  </div>`;
}
// Sleepbalkje om de volgorde van de ploegen op het ploegenkeuzescherm te herschikken.
// Pointer Events i.p.v. losse touch/mouse-handlers: werkt zowel met de vinger als de muis.
function initTeamReorder() {
  const list = document.getElementById('ts-team-list');
  if (!list) return;
  // GEEN ZICHTBAAR HANDVAT MEER (Tim, 02-12-2026: de zes puntjes weg, "het moet wel nog kunnen"). Een kaart ingedrukt houden
  // (ruim een drittel seconde, zonder te schuiven) pakt hem op; daarna sleep je hem naar zijn plek. Schuif je binnen die tijd,
  // dan is het gewoon scrollen, en een korte tik opent de ploeg zoals altijd.
  // Ook in twee kolommen (.ts-grid2): de eerste kaart in leesvolgorde waarvóór de vinger staat — boven hem, of op dezelfde rij links van het midden.
  const afterElement = (y, x) => {
    for (const row of list.querySelectorAll('.ts-team-row:not(.dragging)')) {
      const box = row.getBoundingClientRect();
      const zelfdeRij = y >= box.top && y <= box.bottom;
      if (y < box.top || (zelfdeRij && x < box.left + box.width / 2)) return row;
    }
    return null;
  };
  list.querySelectorAll('.ts-team-row').forEach(dragEl => {
    dragEl.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const startX = e.clientX, startY = e.clientY, pid = e.pointerId;
      let aanHetSleep = false;
      const blokTouch = ev => { if (aanHetSleep) ev.preventDefault(); };
      const opruimen = () => {
        clearTimeout(timer);
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        document.removeEventListener('pointercancel', onUp);
        document.removeEventListener('touchmove', blokTouch);
      };
      const timer = setTimeout(() => {
        aanHetSleep = true;
        dragEl.classList.add('dragging');
        try { dragEl.setPointerCapture(pid); } catch (err) {}
        if (navigator.vibrate) { try { navigator.vibrate(15); } catch (err) {} }
      }, 380);
      const onMove = ev => {
        if (!aanHetSleep) {
          // Te veel bewogen vóór het oppakken: het is scrollen of een tik, geen slepen.
          if (Math.abs(ev.clientX - startX) > 8 || Math.abs(ev.clientY - startY) > 8) opruimen();
          return;
        }
        const afterEl = afterElement(ev.clientY, ev.clientX);
        if (afterEl == null) list.appendChild(dragEl);
        else if (afterEl !== dragEl) list.insertBefore(dragEl, afterEl);
      };
      const onUp = () => {
        const sleepte = aanHetSleep;
        opruimen();
        if (!sleepte) return;
        dragEl.classList.remove('dragging');
        // De klik die op het loslaten volgt mag de ploeg niet openen.
        const slik = ev => { ev.stopImmediatePropagation(); ev.preventDefault(); };
        dragEl.addEventListener('click', slik, { capture: true, once: true });
        setTimeout(() => dragEl.removeEventListener('click', slik, true), 400);
        if (currentUser) saveTeamOrder(currentUser.uid, Array.from(list.children).map(r => r.dataset.teamId));
      };
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
      document.addEventListener('pointercancel', onUp);
      document.addEventListener('touchmove', blokTouch, { passive: false });
    });
  });
}

let _pendingCreateClubId = null; // club waarin een nieuwe ploeg wordt aangemaakt (clubbeheer-flow)
function showCreateTeamModal(clubId) {
  // Als er een eigenaar is ingesteld en je bent niet goedgekeurd → eerst toestemming vragen.
  // Uitzondering: een clubbeheerder mag altijd een ploeg aanmaken binnen zijn eigen club.
  if (ownerUid && !isApprovedAdmin && !(clubId && myClubs[clubId])) { showRequestAdminModal(); return; }
  _pendingCreateClubId = clubId || null;
  // In clubcontext: laat de clubbeheerder kiezen of hij deze ploeg zelf mee beheert (als lid) of
  // enkel via zijn clubrol. Standaard aangevinkt, want in de praktijk beheert hij ze vaak zelf.
  // MAAR NIET ALS JE DEZE CLUB ZELF NIET BEHEERT (v1.41.0). Sinds de knop ook in App-beheer → Clubs
  // staat, maakt de eigenaar hier ploegen aan voor de club van iemand ANDERS. Aangevinkt laten zou
  // elke ploeg van elke klantenclub in zijn eigen "Mijn ploegen" duwen — en bij de laatste ook nog
  // van actieve ploeg wisselen. Beheer je de club zelf, dan blijft alles zoals het was.
  const zelfBeheerder = !!(clubId && myClubs && myClubs[clubId]);
  const joinRow = clubId ? `<label style="display:flex;align-items:center;gap:8px;font-size:14px;margin-bottom:12px;cursor:pointer"><input type="checkbox" id="ct-join"${zelfBeheerder ? ' checked' : ''} style="width:18px;height:18px;flex-shrink:0"> Ik doe zelf het dagelijks beheer van deze ploeg <span style="color:var(--txt2)">(in "Mijn ploegen")</span></label>` : '';
  openModal(`<h3>${icI(IC.plus)} Nieuwe ploeg</h3>
    <div class="fg"><label>Naam van de ploeg</label><input id="new-team-name" type="text" placeholder="bv. U15 Rood" autofocus></div>
    <div class="fg"><label>Standaard wedstrijdvorm</label><select id="ct-mt" onchange="ctFormatChange()">${Object.keys(MATCH_TYPES).map(k => `<option value="${k}" ${k==='8v8'?'selected':''}>${k}</option>`).join('')}</select></div>
    <div class="fg"><label>Standaard opstelling</label><select id="ct-form">${FORMATIONS['8v8'].map(f => `<option value="${esc(f.name)}">${esc(f.name)}</option>`).join('')}</select></div>
    <div class="fg"><label>Standaard aantal blokken</label><select id="ct-pk" onchange="ctPeriodChange()">${Object.keys(PERIOD_TYPES).map(k => `<option value="${k}" ${k==='kwarten'?'selected':''}>${PERIOD_TYPES[k].count} ${PERIOD_TYPES[k].plural}</option>`).join('')}</select></div>
    <div class="fg"><label>Standaard duur per blok</label>
      <select id="ct-dur" onchange="onDurChange('ct-dur','ct-dur-custom')">${durOptsHtml('kwarten', DUR_DEFAULT['kwarten'])}</select>
      <input id="ct-dur-custom" type="number" min="1" max="60" inputmode="numeric" placeholder="minuten per blok" style="display:none;margin-top:6px"></div>
    <p style="font-size:12px;color:var(--txt2);margin:-4px 0 12px">Staat klaar bij een nieuwe wedstrijd en bij het inlezen van een kalender; je kan het per wedstrijd nog aanpassen en later wijzigen bij "Ploeg bewerken".</p>
    ${joinRow}
    <div class="auth-err" id="ct-err"></div>
    <button class="btn btn-org" id="ct-btn" onclick="doCreateTeam()">Aanmaken</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}

// Opstelling-keuzes in het "Nieuwe ploeg"-popup volgen de gekozen wedstrijdvorm.
function ctFormatChange() {
  const mt = (document.getElementById('ct-mt') || {}).value || '8v8';
  const sel = document.getElementById('ct-form'); if (!sel) return;
  sel.innerHTML = (FORMATIONS[mt] || []).map(f => `<option value="${esc(f.name)}">${esc(f.name)}</option>`).join('');
}
// Idem voor de duurtijden: welke er te kiezen zijn, hangt af van het aantal blokken.
function ctPeriodChange() {
  const pk = (document.getElementById('ct-pk') || {}).value || 'kwarten';
  const sel = document.getElementById('ct-dur'); if (!sel) return;
  sel.innerHTML = durOptsHtml(pk, DUR_DEFAULT[pk]);
  const inp = document.getElementById('ct-dur-custom'); if (inp) inp.style.display = 'none';
}
async function doCreateTeam() {
  const name = (document.getElementById('new-team-name') || {}).value || '';
  const err = document.getElementById('ct-err');
  const btn = document.getElementById('ct-btn');
  if (!name.trim()) { if (err) err.textContent = 'Geef een naam in.'; return; }
  if (err) err.textContent = 'Bezig...';
  if (btn) btn.disabled = true;
  const joinChk = document.getElementById('ct-join');
  const joinAsMember = joinChk ? joinChk.checked : true;
  const dMatchType = (document.getElementById('ct-mt') || {}).value || '8v8';
  const dFormation = (document.getElementById('ct-form') || {}).value || '';
  try {
    await createTeam(name, _pendingCreateClubId, joinAsMember, dMatchType, dFormation,
      (document.getElementById('ct-pk') || {}).value || 'kwarten',
      readDur('ct-dur', 'ct-dur-custom', 0));
    _pendingCreateClubId = null;
    closeModal();
  } catch (e) {
    console.error('createTeam fout:', e);
    if (e && e.code === 'PERMISSION_DENIED') {
      if (err) err.textContent = 'Je hebt geen toestemming om ploegen aan te maken. Enkel de clubbeheerder maakt ploegen aan binnen zijn club — contacteer de clubbeheerder of de eigenaar.';
    } else if (err) {
      err.textContent = 'Onbekende fout. Controleer je internetverbinding.';
    }
    if (btn) btn.disabled = false;
  }
}

function showJoinTeamModal() {
  openModal(`<h3>${icI(IC.link)} Ploeg volgen</h3>
    ${/* De hint over Clubbeheer stond op het ploegkeuzescherm, onder de knop. Die knop staat sinds
         v1.32.0 op de regel van de kop en heeft geen plaats meer voor een uitleg eronder — dus staat ze
         hier, waar ze bovendien pas te lezen valt op het moment dat je twijfelt. Enkel voor wie een club
         beheert: alleen die kan een nieuwe ploeg aanmaken. */ ''}
    <p style="text-align:center;color:var(--txt2);font-size:13px;margin-bottom:14px">Vraag de uitnodigingscode aan de beheerder van de ploeg.${Object.keys(myClubs || {}).length ? '<br>Een <b>nieuwe</b> ploeg maak je niet hier, maar bij Clubbeheer.' : ''}</p>
    <div class="fg"><label>Uitnodigingscode</label><input id="join-token" type="text" placeholder="bv. AB12CD" autocomplete="off" style="text-transform:uppercase;letter-spacing:4px;font-size:22px;text-align:center" autofocus></div>
    <div class="auth-err" id="jt-err"></div>
    <button class="btn btn-green" onclick="doJoinTeam()">Volgen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}

async function doJoinTeam() {
  const token = (document.getElementById('join-token') || {}).value || '';
  const err = document.getElementById('jt-err');
  if (!token.trim()) { if (err) err.textContent = 'Voer een code in.'; return; }
  if (err) err.textContent = 'Bezig...';
  try {
    const result = await joinTeamByToken(token);
    if (result !== 'ok') { if (err) err.textContent = joinFoutTekst(result); return; }
    closeModal();
  } catch (e) {
    console.error('joinTeam fout:', e);
    if (err) err.textContent = 'Volgen mislukt, controleer je internetverbinding.';
  }
}

// ===================== STATE =====================
let view = 'home', match = null, tab = 'wedstrijd', timerInt = null, _settingsFrom = 'home', _beheerFrom = 'home';
let currentTournament = null, trnWiz = null;

// ===================== UTILS =====================
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }
function pFirstName(p) { return p.firstName !== undefined ? p.firstName : (p.name || '').split(' ')[0]; }
function pLastName(p) { return p.lastName !== undefined ? p.lastName : _lastName(p.name || ''); }
function fmtTime(ms) {
  const s = Math.floor(Math.max(0,ms) / 1000);
  return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
}
function fmtDate(ts) { return new Date(ts).toLocaleDateString('nl-BE',{day:'numeric',month:'long',year:'numeric'}); }
function matchWhen(m) {
  const d = m.date ? new Date(m.date + 'T00:00:00').getTime() : m.createdAt;
  return fmtDate(d) + (m.time ? ' · ' + m.time : '');
}
function getGameTimeMs(m) {
  let t = 0;
  for (const q of m.quarters) {
    if (q.endTime) t += q.endTime - q.startTime - (q.totalPaused || 0);
    else if (q.startTime) t += (q.pausedAt ? q.pausedAt : Date.now()) - q.startTime - (q.totalPaused || 0);
  }
  return Math.max(0, t);
}
function getQElapsed(m) {
  const q = m.quarters[m.quarters.length - 1];
  if (!q || !q.startTime) return 0;
  const ref = q.endTime ? q.endTime : (q.pausedAt ? q.pausedAt : Date.now());
  return Math.max(0, ref - q.startTime - (q.totalPaused || 0));
}
function gameMin(ms) { return Math.floor(ms / 60000) + 1; }
// Cumulatieve werkelijke speeltijd vóór het begin van kwart qNum.
function gameTimeMsAtStartOfQuarter(m, qNum) {
  let t = 0;
  for (const q of [...m.quarters].sort((a,b) => a.num - b.num)) {
    if (q.num >= qNum) break;
    if (q.endTime && q.startTime) t += q.endTime - q.startTime - (q.totalPaused || 0);
    else t += (m.quarterDuration || 15) * 60000;
  }
  return t;
}
// Minuut binnen het kwart (reset naar 1 bij elk nieuw kwart).
function eventMin(e, m) {
  if (!e.quarterNum) return gameMin(e.gameTimeMs);
  const actualStart = gameTimeMsAtStartOfQuarter(m, e.quarterNum);
  const withinQuarter = Math.max(0, e.gameTimeMs - actualStart);
  return Math.floor(withinQuarter / 60000) + 1;
}
// Globale voetbaltijd voor de samenvatting: extra time als "45' + 1'", nieuwe kwarten starten na nominale duur.
function eventMinGlobal(e, m) {
  if (!e.quarterNum) { const min = gameMin(e.gameTimeMs); return { min, extra: 0 }; }
  const nomMs = (m.quarterDuration || 15) * 60000;
  const nomStartMs = (e.quarterNum - 1) * nomMs;
  const actualStart = gameTimeMsAtStartOfQuarter(m, e.quarterNum);
  const withinQ = Math.max(0, e.gameTimeMs - actualStart);
  if (withinQ <= nomMs) {
    return { min: Math.floor((nomStartMs + withinQ) / 60000) + 1, extra: 0 };
  } else {
    const nomEndMin = Math.floor((nomStartMs + nomMs) / 60000);
    const extraMin = Math.ceil((withinQ - nomMs) / 60000);
    return { min: nomEndMin, extra: extraMin };
  }
}
function eventMinSummaryText(e, m) {
  // GEEN MINUUT VERZINNEN, ook hier niet (Tim, 28-08-2026). Zelfde regel als in het verloop, zie
  // eventMinTijd hieronder: een gebeurtenis zonder deel draagt geen tijdstip, en eventMinGlobal
  // maakt van gameTimeMs 0 anders "1'". Elk doelpunt uit "Snel resultaat" is er zo een, dus een 3-1
  // gaf in de samenvatting vier doelpunten die allemaal in de eerste minuut leken te vallen.
  if (!e.quarterNum) return (e.gameTimeMs > 0) ? `${gameMin(e.gameTimeMs)}'` : '–';
  const { min, extra } = eventMinGlobal(e, m);
  return extra > 0 ? `${min}' + ${extra}'` : `${min}'`;
}
// Het tijdstip van een gebeurtenis zoals het in het verloop, in de wisselkaders en in de PDF staat.
// DOORLOPENDE WEDSTRIJDTIJD (trainers, 28-08-2026): elk deel begint waar het vorige nominaal
// eindigde, dus de eerste minuut van deel 3 is 31' en niet opnieuw 1'. Loopt een deel uit, dan telt
// die extra tijd apart door zoals in het voetbal gebruikelijk is: minuut 16 van deel 1 wordt 15'+1'.
// Vroeger telde deze functie per deel opnieuw vanaf 1, terwijl de samenvatting, de deel-tekst en de
// CSV-export al doorlopend rekenden — twee tijdrekeningen in één verslag.
// Rekent op dezelfde basis als eventMinGlobal, alleen compacter geschreven: daar "45' + 1'", hier
// "45'+1'", want dit staat in een smalle minuutkolom.
function eventMinTijd(e, m) {
  // GEEN MINUUT VERZINNEN (audit 25-08-2026). Een gebeurtenis zonder deel heeft bewust géén tijdstip:
  // addEvent zet dan gameTimeMs 0 en quarterNum null ("Onbekend"), en élk doelpunt uit "Snel
  // resultaat" is zo'n gebeurtenis. gameMin(0) is 1, dus het verloop toonde ze allemaal op 1' — een
  // 3-1 gaf vier doelpunten die er allemaal in de eerste minuut leken te vallen. Een streepje zegt
  // de waarheid: het moment is niet bekend.
  if (!e.quarterNum) return (e.gameTimeMs > 0) ? `${gameMin(e.gameTimeMs)}'` : '–';
  const { min, extra } = eventMinGlobal(e, m);
  return extra > 0 ? `${min}'+${extra}'` : `${min}'`;
}
// Vaste ordening voor élke spelerslijst: alfabetisch op FAMILIENAAM, met de voornaam als
// tiebreaker. Eén regel voor het hele scherm, het verslag, de PDF en de CSV, zodat je een naam
// altijd op dezelfde plaats zoekt. Rangschikkingen (topschutters, meeste minuten, fair-play) houden
// natuurlijk hun eigen orde — dat zijn geen lijsten maar klassementen.
function byLastNameNl(a, b) {
  const an = (a && a.name) || '', bn = (b && b.name) || '';
  return _lastName(an).localeCompare(_lastName(bn), 'nl') || an.localeCompare(bn, 'nl');
}
function sortedByName(list) { return (list || []).slice().sort(byLastNameNl); }
// UITZONDERING: de keuzeschermen bij een gebeurtenis rangschikken op VOORNAAM. Die knoppen tonen de
// voornaam (met een beginletter erbij zodra twee spelers dezelfde dragen), dus een lijst op
// familienaam las als een hoop — de sleutel stond er niet op. Ook waar de volledige naam staat valt
// het oog op het eerste woord. Gemeld door een gebruiker op 27-09-2026 bij de vrije trap, en het gold
// even goed bij het doelpunt, de kaart, de strafschop, de blessure en de aanvoerder.
// De spelerslijst, het verslag, de PDF en de CSV houden de familienaam: daar zoek je een naam op.
function byFirstNameNl(a, b) {
  const an = (a && a.name) || '', bn = (b && b.name) || '';
  return _firstName(an).localeCompare(_firstName(bn), 'nl') || an.localeCompare(bn, 'nl');
}
function sortedByFirstName(list) { return (list || []).slice().sort(byFirstNameNl); }
function playersOnField(m) { return sortedByName(m.players.filter(p => p.onField && !p.absent)); }
// Bank = wie ingezet kan worden. Een uitgesloten speler (rode kaart) hoort daar niet in: hij mag
// niet meer op het veld en zou hier aantikbaar staan (zie magOpHetVeld in core.js).
// magNogMeedoen: ook wie de wedstrijd verlaten heeft valt weg. Dit is de bank van NU (livescherm,
// wissel na blessure), dus zonder tijdvenster — een vertrek in de toekomst bestaat niet.
function playersOnBench(m) { return sortedByName(m.players.filter(p => !p.onField && magNogMeedoen(m, p))); }
// Wie er op het veld stond op het moment waarover dit eventvenster gaat.
//
// OP DE GEKOZEN MINUUT, NIET BIJ DE START VAN HET DEEL (Tim, 27-09-2026). Dit gaf tot dan onverkort
// de opstelling waarmee het deel begon, wat je ook invulde bij "Minuut binnen dit deel". Zet je een
// vrije trap op minuut 12 terwijl er op minuut 5 gewisseld is, dan stond de invaller onderaan met een
// bankmerkje en de speler die eraf ging gewoon tussen de veldspelers. Dezelfde scheefheid als die van
// v1.75.8 bij het wisselvenster, maar dan in de zes keuzeschermen — en met hetzelfde rekenwerk
// rechtgezet: `retroMomentMs` geeft de speeltijd waar de gebeurtenis zal belanden, `_prVeld` speelt
// het deel tot daar voorwaarts af. Zonder bruikbaar moment (deel "onbekend") blijft het de blokstart.
function playersOnFieldForEvent(m) {
  if (_postEventQuarter == null) return sortedByFirstName(m.players.filter(p => p.onField && !p.absent));
  const tijd = retroMomentMs(m, _postEventQuarter, _postEventMinute);
  return sortedByFirstName(tijd == null
    ? playersAtPeriodStart(m, _postEventQuarter)
    : _prVeld(m, _postEventQuarter, [], tijd, false));
}
// Veldbezetting inclusief reeds ingeplande pauzewissels (voor het plannen van meerdere wissels op rij).
function effectiveOnField(m) {
  const on = new Set(m.players.filter(p => p.onField && !p.absent).map(p => p.id));
  for (const s of (m.pendingSubs || [])) { on.delete(s.outId); on.add(s.inId); }
  // Vangnet: een afwezig gemarkeerde speler hoort hier nooit in, ook niet via een ingeplande
  // pauzewissel van vóór die markering. Anders toont de wisselmodal een naam die al weg is.
  return m.players.filter(p => on.has(p.id) && !p.absent);
}

// GEEN SPEELMINUTEN UIT HET PLAN (Tims regel van 29-08-2026, keert v1.8.0 terug). Een wedstrijd die
// enkel afgesloten is — met uitslag, met doelpuntenmakers, of zonder uitslag — heeft geen gelopen
// klok. Wie hoe lang speelde is dan gewoon niet te berekenen: een plan zegt wat de bedoeling was,
// niet wat er gebeurd is. Iedereen komt hieronder dus op nul, en dat is de eerlijke uitkomst.
//
// Van v1.8.0 tot hier deed de app het anders: stond er een echte verdeling over de blokken in het
// plan, dan werden díe minuten bij het afsluiten vastgelegd in m.planMinuten (met m.minutenVolgensPlan
// als vlag) en golden ze als speeltijd. Tim heeft dat teruggedraaid — geplande minuten in de
// statistieken lezen als gemeten minuten, en dat kan je niet uit elkaar houden zodra ze in een
// gemiddelde zitten.
//
// DE TWEE VELDEN WORDEN NIET MEER GELEZEN, OOK NIET OP OUDE WEDSTRIJDEN. Ze blijven wel staan waar ze
// al staan (niets wordt onleesbaar), en bij het afsluiten worden ze voortaan gewist — zie
// _wisPlanMinuten in wizard-prep.js. Wat de trainer plande blijft gewoon zichtbaar op het
// voorbereidingsscherm ("Speeltijd volgens dit plan"): dat is een plan en presenteert zich ook zo.
// Wat WEL meetelt bij een achteraf afgesloten wedstrijd: de selectie, de doelpunten en de assists.
function calcMinutes(m) {
  const mins = {}, totalMs = getGameTimeMs(m), entry = {};
  for (const p of m.players) mins[p.id] = { ms: 0, absent: !!p.absent };
  // VINKTE JE "SPEELMINUTEN VOLGENS HET PLAN" AAN, dan komen ze daarvandaan en valt de berekening
  // hieronder weg: er is geen klok gelopen, dus er is niets te berekenen. Wie afwezig gemeld is,
  // blijft ook hier op nul — zie de regel onderaan, die hier al toegepast is.
  if (typeof planMinutenAan === 'function' && planMinutenAan(m)) {
    for (const p of m.players) {
      if (!mins[p.id]) continue;
      mins[p.id].ms = p.absent ? 0 : (Number(m.planMinuten[p.id]) || 0);
    }
    return mins;
  }
  for (const p of m.players) if (p.starting && !p.absent) entry[p.id] = 0;
  const evts = [...m.events].sort((a,b) => a.gameTimeMs - b.gameTimeMs);
  for (const e of evts) {
    // EENZIJDIGE WISSELS (v0.49.0): iemand kan eraf gaan zónder vervanger (playerInId is dan null)
    // of erbij komen zónder dat er iemand af gaat (playerOutId null). Zonder de controles hieronder
    // kwam er een teller onder de sleutel `null` te staan, en liet het eerstvolgende eenzijdige
    // event de hele berekening crashen op `mins[null].ms`. Dat nam élk scherm mee dat speelminuten
    // toont: het pauzescherm, de wisselkeuze ("minst gespeeld eerst"), het blessurescherm, het
    // verslag en de statistieken. Gevonden in de zijlijntest van 22-08-2026.
    // De `mins[...]`-controle is een vangnet voor een speler die intussen uit de selectie gehaald
    // is: zijn teller opruimen mag altijd, optellen enkel als hij nog bestaat.
    if (e.type === 'substitution') {
      if (e.playerOutId && entry[e.playerOutId] !== undefined) {
        if (mins[e.playerOutId]) mins[e.playerOutId].ms += e.gameTimeMs - entry[e.playerOutId];
        delete entry[e.playerOutId];
      }
      if (e.playerInId) entry[e.playerInId] = e.gameTimeMs;
    }
    if (e.type === 'red_card' && e.playerId && entry[e.playerId] !== undefined) {
      if (mins[e.playerId]) mins[e.playerId].ms += e.gameTimeMs - entry[e.playerId];
      delete entry[e.playerId];
    }
    // Blessure waarbij de speler het veld verlaat zonder directe wissel: stop de teller.
    if (e.type === 'injury' && e.leavesField && e.playerId && entry[e.playerId] !== undefined) {
      if (mins[e.playerId]) mins[e.playerId].ms += e.gameTimeMs - entry[e.playerId];
      delete entry[e.playerId];
    }
  }
  for (const [pid, entryMs] of Object.entries(entry)) if (mins[pid]) mins[pid].ms += totalMs - entryMs;
  // Wie als "niet aanwezig" gemarkeerd is, krijgt 0 speelminuten — ook al kwam hij eerder in via
  // een wissel (zoals de "Niet aanwezig"-actie belooft).
  for (const p of m.players) if (p.absent && mins[p.id]) mins[p.id].ms = 0;
  return mins;
}
// Stond deze speler ooit als doelman geregistreerd (via keeperByQ, bijgehouden per kwart
// in syncKeeper() bij elke keeperwissel)? Gebruikt voor keeperstatistieken i.p.v. enkel de
// EIND-positie (p.line==='Doel'), zodat een keeperwissel tijdens de wedstrijd (bv. na
// blessure) de statistieken niet verkeerd aan de verkeerde speler toekent. Oudere
// wedstrijden zonder keeperByQ-data hebben geen entries, dan valt de aanroeper terug op
// de eind-positie-benadering.
function wasKeeperAtAll(m, playerId) {
  const byQ = m.keeperByQ;
  if (!byQ) return false;
  return Object.values(byQ).some(arr => Array.isArray(arr) && arr.some(e => e.id === playerId));
}
// Aantal ms per speler in doel, opgebouwd uit keeperByQ (per kwart een lijst {id, sinceMs}
// telkens een nieuwe entry bij een keeperwissel). Binnen elk kwart loopt een entry door tot
// de volgende (of tot het einde van dat kwart). Geeft null voor oudere wedstrijden zonder
// keeperByQ-data — daar is geen betrouwbare minutenopbouw uit te herleiden.
function keeperMinutes(m) {
  const byQ = m.keeperByQ;
  if (!byQ || !Object.keys(byQ).length) return null;
  const totals = {};
  for (const qNum of Object.keys(byQ).map(Number).sort((a, b) => a - b)) {
    const arr = byQ[qNum];
    if (!Array.isArray(arr) || !arr.length) continue;
    const qEndMs = gameTimeMsAtEndOfQuarter(m, qNum);
    arr.forEach((entry, i) => {
      const endMs = i + 1 < arr.length ? arr[i + 1].sinceMs : qEndMs;
      totals[entry.id] = (totals[entry.id] || 0) + Math.max(0, endMs - entry.sinceMs);
    });
  }
  return totals;
}
function calcMinutesPerQuarter(m) {
  const qNums = [...new Set((m.quarters || []).map(q => q.num))].sort((a, b) => a - b);
  if (qNums.length < 2) return null;
  const totalMs = getGameTimeMs(m);
  const qBounds = qNums.map((qNum, i) => {
    const start = gameTimeMsAtStartOfQuarter(m, qNum);
    const end = i + 1 < qNums.length ? gameTimeMsAtStartOfQuarter(m, qNums[i + 1]) : totalMs;
    return { qNum, start, end };
  });
  const intervals = {};
  for (const p of m.players) intervals[p.id] = [];
  const entry = {};
  for (const p of m.players) if (p.starting) entry[p.id] = 0;
  const evts = [...m.events].sort((a, b) => a.gameTimeMs - b.gameTimeMs);
  for (const e of evts) {
    // Zelfde eenzijdige-wisselvalstrik als in calcMinutes hierboven — zie de uitleg daar. Deze
    // functie had ze ook, en crashte op `intervals[null].push`.
    if (e.type === 'substitution') {
      if (e.playerOutId && entry[e.playerOutId] !== undefined) {
        if (intervals[e.playerOutId]) intervals[e.playerOutId].push({ start: entry[e.playerOutId], end: e.gameTimeMs });
        delete entry[e.playerOutId];
      }
      if (e.playerInId) entry[e.playerInId] = e.gameTimeMs;
    }
    if (e.type === 'red_card' && e.playerId && entry[e.playerId] !== undefined) {
      if (intervals[e.playerId]) intervals[e.playerId].push({ start: entry[e.playerId], end: e.gameTimeMs });
      delete entry[e.playerId];
    }
    if (e.type === 'injury' && e.leavesField && e.playerId && entry[e.playerId] !== undefined) {
      if (intervals[e.playerId]) intervals[e.playerId].push({ start: entry[e.playerId], end: e.gameTimeMs });
      delete entry[e.playerId];
    }
  }
  for (const [pid, ms] of Object.entries(entry)) if (intervals[pid]) intervals[pid].push({ start: ms, end: totalMs });
  const result = {};
  for (const p of m.players) {
    result[p.id] = {};
    for (const { qNum, start: qs, end: qe } of qBounds) {
      let ms = 0;
      for (const { start, end } of intervals[p.id]) ms += Math.max(0, Math.min(end, qe) - Math.max(start, qs));
      result[p.id][qNum] = ms;
    }
  }
  return { qNums, result };
}

function pName(m, id){ const p = m.players.find(x=>x.id===id); return p ? p.name : '?'; }
// Naam van de tegenstander voor eventlabels: bij een doelpunt tegen lees je liever wie scoorde
// dan enkel "Tegendoel" — zelfde lijn als de "voor <ploegnaam>"-labels bij hoekschop/vrije trap.
function oppName(m) { return (m && m.opponent) || 'tegenstander'; }
// evtLabel() bouwt HTML op (gebruikt in innerHTML voor het gebeurtenissenlog, o.a. bij
// kijkers) — spelersnamen en vrije tekst (reason/cornerType) komen van gebruikersinvoer
// en moeten hier ge-esc't worden. pName() zelf blijft ongefilterd: die wordt ook gebruikt
// Een positiewissel als BEWEGINGEN: "Bram naar 7 RM · Emiel naar 11 LA". Dat zegt waar elke speler
// terechtkomt; "A ↔ B" laat je dat zelf uitzoeken, en bij een keten van drie staat dezelfde speler
// er dan twee keer in alsof er iets fout ging. posA/posB zijn de posities van vóór de wissel, dus
// pA belandt op posB en omgekeerd. Oudere events zonder die snapshots vallen terug op de ruilvorm.
function posSwapBeweging(m, e, pijl) {
  // Verhuizing naar een lege plek (geen tegenspeler): één beweging, met de code van de bestemming —
  // die zegt hier meer dan een nummer, want een vrije plek heeft er niet altijd een.
  if (e.pA && !e.pB && e.naarPlek) {
    return `${pName(m, e.pA)} ${pijl} ${matchGridLabel(m, e.naarPlek)}`;
  }
  const naar = (spelerId, pos) => {
    const nr = pos && pos.posNum ? String(pos.posNum) : '';
    const code = nr ? posCode(nr, m.matchType) : '';
    return nr ? `${pName(m, spelerId)} ${pijl} ${nr}${code ? ' ' + code : ''}` : '';
  };
  const a = naar(e.pA, e.posB), b = naar(e.pB, e.posA);
  if (!a || !b) return `${pName(m, e.pA)} ${pijl === '→' ? '↔' : '<->'} ${pName(m, e.pB)}`;
  return `${a} · ${b}`;
}
// Positiewisselingen die op hetzelfde moment gebeuren vormen SAMEN één herschikking. "A ruilt met
// B" gevolgd door "B ruilt met C" is netto: A naar B's plek, B naar C's plek, C naar A's plek. Elk
// event apart tonen laat een tussenstand zien die nooit op het veld gestaan heeft — je las dan dat
// iemand naar 9 ging en even later opnieuw ergens anders naartoe.
// Deze functie rekent de reeks door en geeft per speler enkel het EINDpunt.
function posSwapReeksBewegingen(m, events) {
  const start = {}, pos = {};
  for (const e of events) {
    if (!e.pA || !e.pB || !e.posA || !e.posB) return null;   // oud event zonder posities: niet te bepalen
    if (!(e.pA in pos)) { pos[e.pA] = { ...e.posA }; start[e.pA] = { ...e.posA }; }
    if (!(e.pB in pos)) { pos[e.pB] = { ...e.posB }; start[e.pB] = { ...e.posB }; }
    const t = pos[e.pA]; pos[e.pA] = pos[e.pB]; pos[e.pB] = t;
  }
  const uit = [];
  Object.keys(pos).forEach(id => {
    const s = start[id], n = pos[id];
    if (!n || !n.posNum) return;
    if (s && String(s.posNum) === String(n.posNum)) return;   // netto op zijn plek gebleven
    const code = posCode(n.posNum, m.matchType);
    uit.push({ id, naam: pName(m, id), plek: `${n.posNum}${code ? ' ' + code : ''}` });
  });
  return uit;
}
// Eén regel voor een reeks positiewisselingen. Bij één enkele wissel is dit hetzelfde als vroeger.
function posSwapReeksTekst(m, events, pijl) {
  const bew = posSwapReeksBewegingen(m, events);
  if (!bew || !bew.length) {
    // Geen posities bekend (oude wedstrijd): terugvallen op de ruilvorm, per event.
    return events.map(e => `${pName(m, e.pA)} ${pijl === '→' ? '↔' : '<->'} ${pName(m, e.pB)}`).join(' · ');
  }
  return bew.map(b => `${b.naam} ${pijl} ${b.plek}`).join(' · ');
}
// Opeenvolgende positiewisselingen op hetzelfde moment samenvoegen tot één regel. "Hetzelfde
// moment" is een VENSTER van drie kwartier minuut, niet dezelfde milliseconde: twee wissels die je
// 20 seconden na elkaar intikt horen bij dezelfde herschikking. Pauzewissels groeperen enkel met
// pauzewissels van hetzelfde deel. Alles wat geen posSwap is blijft ongemoeid; de onderliggende
// events blijven apart bestaan, enkel de weergave voegt samen.
//
// EEN VENSTER, GEEN MINUUTVAKJE (Tim, 27-09-2026, met een schermafbeelding van vier regels waar er
// twee hoorden). Dit toetste of twee wissels in dezelfde HELE minuut vielen, en dat is iets anders
// dan "kort na elkaar": op 53:48 en 54:06 liggen ze achttien seconden uit elkaar en tóch in twee
// verschillende minuten. Eén herschikking viel zo uiteen in twee regels, en op het scherm stond er
// twee keer "Positiewissels" onder elkaar met hetzelfde minuutgetal ervoor.
//
// GEMETEN VANAF DE EERSTE VAN DE REEKS, niet vanaf de vorige (`vorige.gameTimeMs` is de tijd van het
// eerste event en wordt onderweg niet bijgewerkt). Anders kan een reeks van telkens veertig seconden
// ongemerkt minuten doorlopen en belandt er van alles op één regel wat niets met elkaar te maken
// heeft. Tims vraag daarover was terecht: twee wissels met twee minuten ertussen blijven apart.
const POSSWAP_VOUW_MS = 45000;
function groepeerPosSwaps(list) {
  const uit = [];
  for (const e of list) {
    const vorige = uit[uit.length - 1];
    const zelfdeMoment = vorige && vorige.type === 'posSwapReeks'
      && !!vorige.atBreak === !!e.atBreak
      && vorige.quarterNum === e.quarterNum
      && (vorige.atBreak || Math.abs((e.gameTimeMs || 0) - (vorige.gameTimeMs || 0)) <= POSSWAP_VOUW_MS);
    // Een verhuizing naar een lege plek (geen pB) hoort niet in een reeks: die reeks rekent ruilen door
    // om per speler het eindpunt te vinden, en een verhuizing is geen ruil. Ze blijft dus een eigen
    // regel, die posSwapBeweging als één beweging toont.
    const isVerhuis = e.type === 'posSwap' && !e.pB;
    if (e.type === 'posSwap' && !isVerhuis && zelfdeMoment) { vorige.events.push(e); continue; }
    if (e.type === 'posSwap' && !isVerhuis) {
      uit.push({ type: 'posSwapReeks', events: [e], atBreak: e.atBreak, quarterNum: e.quarterNum, gameTimeMs: e.gameTimeMs, id: e.id });
      continue;
    }
    uit.push(e);
  }
  // Een reeks van één is gewoon dat ene event: dan hoeft er niets speciaals te gebeuren.
  return uit.map(x => (x.type === 'posSwapReeks' && x.events.length === 1) ? x.events[0] : x);
}
// voor platte tekst (WhatsApp-deelbericht, CSV), waar HTML-entities fout zouden staan.
//
// DE STAND KOMT ER ACHTERAAN VIA EEN OMHULSEL (Tim, 30-08-2026), niet in elke case apart. Er zijn
// zes soorten gebeurtenissen die de score veranderen, en die stuk voor stuk aanvullen is zes kansen
// om er één te vergeten — en nog eens zes in de platte variant hieronder. standAchterEvent (core.js)
// beslist zelf of er iets bij hoort en geeft anders een lege string, dus dit werkt ook meteen voor
// een soort die er later bijkomt.
function evtLabel(e, m) { return evtLabelBasis(e, m) + standAchterEvent(m, e); }
// `kort` zet de namen in de VERKORTE vorm van het veld ("Ben H."), met dezelfde bron als het
// velddiagram (fieldDisplayNames) — dus ook dezelfde letter wanneer twee spelers dezelfde voornaam
// hebben. Tim, 26-09-2026, over de kaart met de stand per kwart: "misschien de namen schrijven zoals
// op het veld, dus niet voluit". Daar staan vier namen onder elkaar in een smalle kolom; voluit breekt
// elke regel in tweeën. Overal elders (tijdlijn, deelbericht, PDF, export) blijft de volle naam staan:
// daar is de ruimte er, en een verslag dat je doorstuurt hoort de hele naam te dragen.
function evtLabelBasis(e, m, kort) {
  const dns = kort ? fieldDisplayNames((m && m.players) || []) : null;
  const pn = id => esc((dns && dns.get(id)) || pName(m, id));
  // HOE HET DOELPUNT VIEL, achter het doelpunt (Tim, 27-09-2026) — zie GOAL_WIJZEN in core.js.
  // NIET in de korte vorm, en dat is met opzet: `kort` is de kaart per kwart, waar de doelpunten in
  // een smalle kolom onder elkaar staan. Daar zou "· Collectieve aanval" elke regel in tweeën breken,
  // en net die kaart heeft Tim smal willen houden. In de tijdlijn, het verslag, de PDF en het
  // deelbericht staat het er wel.
  const hoe = (!kort && e.wijze) ? ` · ${esc(e.wijze)}` : '';
  switch(e.type) {
    // DE ASSIST OP EEN EIGEN REGEL IN DE KORTE VORM (Tim, 27-09-2026: "wel ingesprongen, dus begonnen
    // waar de D van doelpunt start"). Die korte vorm is enkel de kaart per kwart, en daar staat de
    // doelpuntenkolom smal: "Doelpunt Maxim B. (assist Iluca L.)" brak midden in de haakjes af.
    // Het is een `span.evt-assist`, en de kaart zet die op een eigen regel met een hangende
    // insprong — zie de opmaak in index.html en het kader in detail-pdf.js. Overal elders (tijdlijn,
    // verslag, PDF, deelbericht) blijft de assist gewoon achter de naam staan.
    case 'goal_us': { let s = `${icI(IC.goal)} Doelpunt ${pn(e.playerId)}`;
      if (e.assistId) s += kort ? `<span class="evt-assist">(assist ${pn(e.assistId)})</span>` : ` (assist ${pn(e.assistId)})`;
      return s + hoe; }
    case 'goal_them': return `${icI(IC.goal)} Doelpunt ${esc(oppName(m))}${hoe}`;
    case 'own_goal': return `${icI(IC.goal)} Owngoal (${pn(e.playerId)})${hoe}`;
    case 'own_goal_them': return `${icI(IC.goal)} Owngoal tegenstander${hoe}`;
    case 'corner_us': { let s = `${icI(IC.corner)} Hoekschop voor ${esc(tName(m))}`; if (e.cornerType) s += ` · ${esc(e.cornerType)}`; if (e.playerId) s += ` · ${pn(e.playerId)}`; return s; }
    case 'corner_them': { let s = `${icI(IC.corner)} Hoekschop tegen`; if (e.cornerType) s += ` · ${esc(e.cornerType)}`; return s; }
    // Sinds v0.49.0 kan een wissel eenzijdig zijn; "X voor ?" was de weergave van een lege kant.
    // ELKE NAAM DRAAGT ZIJN EIGEN KANT (Tim, 30-08-2026). Dit stond als "Jan voor Piet" — wie erin
    // kwam vooraan, "voor" wie eraf ging. In een lijst is dat niet te lezen: "voor" betekent net zo
    // goed "ten behoeve van" als "in de plaats van", en Tim kon in de PDF niet zien wie welke kant op
    // ging. GEEN PIJLTJES, hoe voor de hand liggend die ook lijken: de lettertypes van een PDF
    // (WinAnsi) kennen dat teken niet en tonen een leeg blokje — daarom staat er elders in dit
    // bestand ook "naar" i.p.v. een pijl. Onder het velddiagram zijn de pijltjes met lijnen
    // GETEKEND; dat kan hier niet, want deze tekst gaat ook naar het scherm en het deelbericht.
    // De middelste punt zit wél in WinAnsi (CP1252 0xB7), net als bij de hoekschoppen hieronder.
    // Zelfde opbouw in evtLabelPlain verderop — pas ze samen aan.
    case 'substitution': {
      // 'Rustwissel · ' en niet 'Rustwissel: ', anders staan er twee dubbele punten na elkaar.
      const kop = e.atBreak ? 'Rustwissel · ' : '';
      if (e.playerInId && !e.playerOutId) return `${icI(IC.swap)} ${kop}IN: ${pn(e.playerInId)}${e.naarPlek ? ` (op ${esc(matchGridLabel(m, e.naarPlek))})` : ''}`;
      if (!e.playerInId && e.playerOutId) return `${icI(IC.swap)} ${kop}UIT: ${pn(e.playerOutId)} (geen vervanger)`;
      return `${icI(IC.swap)} ${kop}IN: ${pn(e.playerInId)} · UIT: ${pn(e.playerOutId)}`;
    }
    case 'posSwap': return `${icI(IC.compass)} ${e.atBreak?'Rust-positiewissel: ':'Positiewissel: '}${esc(posSwapBeweging(m, e, '→'))}`;
    case 'posSwapReeks': return `${icI(IC.compass)} ${e.atBreak?'Rust-positiewissels: ':'Positiewissels: '}${esc(posSwapReeksTekst(m, e.events, '→'))}`;
    case 'yellow_card': return `${icI(IC.cardY)} Gele kaart ${pn(e.playerId)}`;
    // Rood na twee keer geel krijgt het geel-rode kaartje van het bondsblad (IC.cardYR), niet twee
    // losse kaartjes naast elkaar: het is één gebeurtenis.
    case 'red_card': return `${icI(isTweedeGeel(e) ? IC.cardYR : IC.cardR)} ${roodWoord(e)} ${pn(e.playerId)}`;
    // Kaart voor een tegenspeler: geen naam (we kennen de kern van de tegenstander niet), hooguit het
    // rugnummer dat aan de lijn genoteerd is.
    case 'yellow_card_them': return `${icI(IC.cardY)} Gele kaart tegenstander${e.oppNumber ? ` · nr. ${esc(e.oppNumber)}` : ''}`;
    case 'red_card_them': return `${icI(isTweedeGeel(e) ? IC.cardYR : IC.cardR)} ${roodWoord(e)} tegenstander${e.oppNumber ? ` · nr. ${esc(e.oppNumber)}` : ''}`;
    // DEZELFDE VORM ALS OVERAL ELDERS (Tim, 04-10-2026). Eerst stond de rol hier vooraan — "Gele
    // kaart trainer · Jan Peeters" — terwijl het onder het velddiagram en bij de statistieken "Jan
    // Peeters (trainer)" is. Nu overal hetzelfde, en net als bij een speler zonder scheidingsteken:
    // "Gele kaart Jan Peeters (trainer)". Zonder naam in de wedstrijdinfo blijft het "Gele kaart
    // trainer", precies zoals voordien.
    case 'yellow_card_trainer': return `${icI(IC.cardY)} Gele kaart ${esc(stafZin(e, m))}`;
    case 'red_card_trainer': return `${icI(IC.cardR)} Rode kaart ${esc(stafZin(e, m))}`;
    case 'penalty_us': return `${icI(IC.penalty)} Penalty voor ${esc(tName(m))}${e.playerId?' · '+pn(e.playerId):''}${e.scored===true?' — GOAL':e.scored===false?' — gemist':''}`;
    case 'penalty_them': return `${icI(IC.penalty)} Penalty tegen${e.scored===true?' — tegendoel':e.scored===false?' — gemist':''}`;
    // De reden staat er grijs achter (v1.92.0): buitenspel, fout, of wat je zelf intikte. Bij een
    // vrije trap VOOR ons is `playerId` wie ze neemt; bij een vrije trap TEGEN ons is het onze speler
    // die de fout maakte — vandaar het woordje "door", anders leest het als de nemer.
    case 'freekick_us': return `${icI(IC.bolt)} Vrije trap voor ${esc(tName(m))}${e.playerId?' · '+pn(e.playerId):''}${e.fouledId?` <span style="color:var(--txt2)">(fout op ${pn(e.fouledId)})</span>`:''}${e.reden?` <span style="color:var(--txt2)">(${esc(e.reden)})</span>`:''}`;
    case 'freekick_them': return `${icI(IC.bolt)} Vrije trap tegen${e.playerId?' · door '+pn(e.playerId):''}${e.reden?` <span style="color:var(--txt2)">(${esc(e.reden)})</span>`:''}`;
    // 'vertrokken' is geen blessure maar dezelfde registratie: de speler verlaat het veld en zijn
    // teller stopt (zie markLeftField). Dan ook geen blessurewoord en geen "verlaat veld" erachter —
    // dat staat al in het woord zelf.
    // Een vertrek is geen blessure, dus ook niet het blessure-icoon: een kruisje, hetzelfde teken
    // als op de knop waarmee je het registreert.
    case 'injury': { if (e.injuryType === 'vertrokken') return `${icI(IC.close)} Verliet de wedstrijd · ${pn(e.playerId)}${e.reason ? ` <span style="color:var(--txt2)">(${esc(e.reason)})</span>` : ''}`; const it = e.injuryType==='kramp'?'Kramp':e.injuryType==='licht'?'Lichte blessure':'Ernstige blessure'; return `${icI(IC.injury)} ${it} · ${pn(e.playerId)}${e.leavesField?' — verlaat veld':''}${e.notReturning?' <span style="color:var(--txt2)">(komt niet meer terug)</span>':''}`; }
    case 'shot_us': return `${icI(IC.shot)} Schot voor ${esc(tName(m))}${e.onTarget?' (op doel)':''}`;
    case 'shot_them': return `${icI(IC.shot)} Schot tegen${e.onTarget?' (op doel)':''}`;
    case 'save_us': return `${icI(IC.save)} Redding (onze keeper)`;
    case 'save_them': return `${icI(IC.save)} Redding tegenstander`;
    case 'disallowed_us': return `${icI(IC.disallowed)} Afgekeurd doelpunt voor ${esc(tName(m))}${e.reason?' · '+esc(e.reason):''}`;
    case 'disallowed_them': return `${icI(IC.disallowed)} Afgekeurd doelpunt tegen${e.reason?' · '+esc(e.reason):''}`;
    case 'captain_change': return `${icI(IC.captain)} Nieuwe kapitein: ${pn(e.playerId)}`;
    case 'quarter_start': return `${icI(IC.playFilled)} ${pSing(m)} ${e.quarterNum} gestart`;
    case 'quarter_end': return `${icI(IC.stopFilled)} ${pSing(m)} ${e.quarterNum} afgelopen`;
    default: return esc(e.type);
  }
}
// Platte-tekstvariant van evtLabel(): zelfde switch, maar zonder iconen/HTML — nodig voor
// contexten die geen HTML renderen (PDF-tijdlijn via jsPDF-tekst i.p.v. innerHTML).
// Zelfde omhulsel voor de stand als hierboven; zie daar voor het waarom.
function evtLabelPlain(e, m) { return evtLabelPlainBasis(e, m) + standAchterEvent(m, e); }
function evtLabelPlainBasis(e, m) {
  // Zelfde toevoeging als in evtLabelBasis hierboven — pas ze samen aan. De middelste punt zit in
  // WinAnsi, dus ze komt ook in de PDF goed door.
  const hoe = e.wijze ? ` · ${e.wijze}` : '';
  switch(e.type) {
    case 'goal_us': { let s = `Doelpunt ${pName(m,e.playerId)}`; if (e.assistId) s += ` (assist ${pName(m,e.assistId)})`; return s + hoe; }
    case 'goal_them': return `Doelpunt ${oppName(m)}${hoe}`;
    case 'own_goal': return `Owngoal (${pName(m,e.playerId)})${hoe}`;
    case 'own_goal_them': return `Owngoal tegenstander${hoe}`;
    case 'corner_us': { let s = `Hoekschop voor ${tName(m)}`; if (e.cornerType) s += ` · ${e.cornerType}`; if (e.playerId) s += ` · ${pName(m,e.playerId)}`; return s; }
    case 'corner_them': { let s = 'Hoekschop tegen'; if (e.cornerType) s += ` · ${e.cornerType}`; return s; }
    // Zie evtLabel hierboven voor het waarom van IN:/UIT: en waarom hier geen pijltjes staan.
    case 'substitution': {
      const kop = e.atBreak ? 'Rustwissel · ' : '';   // zie evtLabel: geen twee dubbele punten
      if (e.playerInId && !e.playerOutId) return `${kop}IN: ${pName(m,e.playerInId)}${e.naarPlek ? ` (op ${matchGridLabel(m, e.naarPlek)})` : ''}`;
      if (!e.playerInId && e.playerOutId) return `${kop}UIT: ${pName(m,e.playerOutId)} (geen vervanger)`;
      return `${kop}IN: ${pName(m,e.playerInId)} · UIT: ${pName(m,e.playerOutId)}`;
    }
    // -> i.p.v. → : jsPDF's standaardfonts (WinAnsiEncoding) missen dat Unicode-teken, waardoor
    // deze regel als enige met een kapot/leeg glyph in de PDF verscheen.
    case 'posSwap': return `${e.atBreak?'Rust-positiewissel: ':'Positiewissel: '}${posSwapBeweging(m, e, 'naar')}`;
    case 'posSwapReeks': return `${e.atBreak?'Rust-positiewissels: ':'Positiewissels: '}${posSwapReeksTekst(m, e.events, 'naar')}`;
    case 'yellow_card': return `Gele kaart ${pName(m,e.playerId)}`;
    case 'red_card': return `${roodWoord(e)} ${pName(m,e.playerId)}`;
    case 'yellow_card_them': return `Gele kaart tegenstander${e.oppNumber ? ` · nr. ${e.oppNumber}` : ''}`;
    case 'red_card_them': return `${roodWoord(e)} tegenstander${e.oppNumber ? ` · nr. ${e.oppNumber}` : ''}`;
    case 'yellow_card_trainer': return `Gele kaart ${stafZin(e, m)}`;
    case 'red_card_trainer': return `Rode kaart ${stafZin(e, m)}`;
    case 'penalty_us': return `Penalty voor ${tName(m)}${e.playerId?' · '+pName(m,e.playerId):''}${e.scored===true?' — GOAL':e.scored===false?' — gemist':''}`;
    case 'penalty_them': return `Penalty tegen${e.scored===true?' — tegendoel':e.scored===false?' — gemist':''}`;
    case 'freekick_us': return `Vrije trap voor ${tName(m)}${e.playerId?' · '+pName(m,e.playerId):''}${e.fouledId?` (fout op ${pName(m,e.fouledId)})`:''}${e.reden?` (${e.reden})`:''}`;
    case 'freekick_them': return `Vrije trap tegen${e.playerId?' · door '+pName(m,e.playerId):''}${e.reden?` (${e.reden})`:''}`;
    case 'injury': { if (e.injuryType === 'vertrokken') return `Verliet de wedstrijd · ${pName(m,e.playerId)}${e.reason ? ` (${e.reason})` : ''}`; const it = e.injuryType==='kramp'?'Kramp':e.injuryType==='licht'?'Lichte blessure':'Ernstige blessure'; return `${it} · ${pName(m,e.playerId)}${e.leavesField?' — verlaat veld':''}${e.notReturning?' (komt niet meer terug)':''}`; }
    case 'shot_us': return `Schot voor ${tName(m)}${e.onTarget?' (op doel)':''}`;
    case 'shot_them': return `Schot tegen${e.onTarget?' (op doel)':''}`;
    case 'save_us': return 'Redding (onze keeper)';
    case 'save_them': return 'Redding tegenstander';
    case 'disallowed_us': return `Afgekeurd doelpunt voor ${tName(m)}${e.reason?' · '+e.reason:''}`;
    case 'disallowed_them': return `Afgekeurd doelpunt tegen${e.reason?' · '+e.reason:''}`;
    case 'captain_change': return `Nieuwe kapitein: ${pName(m,e.playerId)}`;
    case 'quarter_start': return `${pSing(m)} ${e.quarterNum} gestart`;
    case 'quarter_end': return `${pSing(m)} ${e.quarterNum} afgelopen`;
    default: return e.type;
  }
}
function allCaptains(m) {
  const changes = (m.events||[]).filter(e => e.type==='captain_change').sort((a,b)=>(a.gameTimeMs||0)-(b.gameTimeMs||0));
  if (!changes.length) return m.captainId ? [m.captainId] : [];
  const ids = [];
  if (changes[0].fromId) ids.push(changes[0].fromId);
  for (const c of changes) if (!ids.includes(c.playerId)) ids.push(c.playerId);
  return ids;
}
// Events gegroepeerd per deel (kwart/helft/...), met de tussenstand t.e.m. dat deel.
// ===================== TWEE GEBEURTENISSEN OP DEZELFDE MINUUT =====================
// (Tim, 02-10-2026: "als ik achteraf twee events toevoeg op dezelfde minuut, wat bepaalt dan de
// volgorde?") Het antwoord was: de volgorde waarin je ze intikte — en die kon je niet meer omdraaien.
// Voor de meeste gebeurtenissen geeft dat niet: een doelpunt en een hoekschop op dezelfde minuut,
// wie er eerst staat is om het even. Bij een WISSEL en een POSITIEWISSEL doet het er wél toe, want de
// opstelling wordt in die volgorde opnieuw opgebouwd.
//
// Daarom staat er een pijltje — maar enkel waar het iets betekent: bij een wissel of positiewissel
// die een buur van hetzelfde soort op precies dezelfde speeltijd heeft. Overal elders zou het een
// knop zijn die niets verandert.
const VOLGORDE_TELT = new Set(['substitution', 'posSwap']);
// De buur net vóór deze gebeurtenis, op dezelfde speeltijd. Null wanneer ze de eerste is.
function volgordeBuur(m, e) {
  if (!e || !VOLGORDE_TELT.has(e.type)) return null;
  const zelfde = (m.events || [])
    .filter(x => VOLGORDE_TELT.has(x.type) && (x.gameTimeMs || 0) === (e.gameTimeMs || 0) && !!x.atBreak === !!e.atBreak)
    .sort(eventVolgorde);
  const i = zelfde.findIndex(x => x.id === e.id);
  return i > 0 ? zelfde[i - 1] : null;
}
// MAG DEZE VOLGORDE? Een positiewissel kan niet vóór de wissel staan die die speler net binnenbracht
// — hij stond er dan nog niet. Laat je dat toch toe, dan slaat de reconstructie de ruil over én gooit
// ze de momentopnames van die ruil weg (zie rebuildPositions: "OVERGESLAGEN: hij stond er niet"), en
// dan is het omwisselen NIET meer terug te draaien. Gemeten op 02-10-2026: twee keer omwisselen gaf
// een andere opstelling dan waar je begon. Dus hier tegenhouden in plaats van achteraf repareren.
function volgordeMag(e, buur) {
  if (!e || !buur) return false;
  // Na het omwisselen staat `e` vóór `buur`. Brengt `buur` een speler binnen die `e` gebruikt?
  const binnen = buur.type === 'substitution' ? buur.playerInId : null;
  if (!binnen) return true;
  if (e.type === 'posSwap') return e.pA !== binnen && e.pB !== binnen;
  if (e.type === 'substitution') return e.playerOutId !== binnen && e.playerInId !== binnen;
  return true;
}
function omhoogKnopHtml(m, e) {
  const buur = volgordeBuur(m, e);
  if (!buur || !volgordeMag(e, buur)) return '';
  return `<button class="evt-edit no-print" onclick="eventOmhoog('${e.id}')" title="Zet deze vóór de vorige op dezelfde minuut">&#8593;</button>`;
}
// Van plaats ruilen met de buur ervóór. Twee dingen moeten mee: de plaats in de lijst (daar leest de
// reconstructie de volgorde af) én het moment van intikken (daar valt elke samenvoeging op terug —
// zie eventVolgorde in core.js). Enkel de lijst omdraaien zou bij de eerstvolgende synchronisatie
// weer terugdraaien.
async function eventOmhoog(id) {
  if (typeof slotWeigert === 'function' && slotWeigert()) return;
  const e = (match.events || []).find(x => x.id === id); if (!e) return;
  const buur = volgordeBuur(match, e); if (!buur) return;
  // Ook hier, niet enkel bij het tekenen van de knop: dit is de plek waar het echt gebeurt.
  if (!volgordeMag(e, buur)) {
    showToast('Dat kan niet: die speler kwam pas door de wissel op het veld, dus wat hem betreft kan er niet eerder gebeuren.', 'err');
    return;
  }
  const baseline = playersAtPeriodStart(match, 1);   // vóór de mutatie, zoals bij elke bewerking
  const rt = e.realTime, rtBuur = buur.realTime;
  e.realTime = rtBuur; buur.realTime = rt;
  // Gelijke of ontbrekende tijdstippen: dan zegt het omwisselen niets en zetten we ze expliciet
  // uiteen, zodat de nieuwe volgorde ook een samenvoeging overleeft.
  if (!(e.realTime < buur.realTime)) { e.realTime = (buur.realTime || Date.now()) - 1; }
  const ia = match.events.indexOf(e), ib = match.events.indexOf(buur);
  if (ia >= 0 && ib >= 0) { match.events[ia] = buur; match.events[ib] = e; }
  rebuildPositions(match, baseline);
  if (match.keeperByQ && Object.keys(match.keeperByQ).length) rebuildKeeperByQ(match);
  recomputeScore(match); recomputeOnField(match);
  await dbSave(match);
  render();
  showToast('Volgorde omgewisseld.', 'ok');
}

// quarter_start / quarter_end worden weggelaten: de groepskop vervangt ze.
function eventsByQuarter(m) {
  const groups = [];
  // DE TWEEDE GELE DIE ROOD WERD, STAAT HIER NIET APART (v2.16.0). Het geel-rode kaartje eronder ís
  // die tweede gele — net als op het blad van de bond, waar het ook twee regels zijn en geen drie.
  // Wis je de geel-rode regel, dan gaat deze verborgen gele gewoon mee (zie doDeleteEvent).
  const op = tweedeGeelIds(m);
  const toon = e => !e.type.startsWith('quarter') && !op.has(e.id);
  const qnums = [...new Set(m.events.map(e => e.quarterNum).filter(n => n != null))].sort((a, b) => a - b);
  for (const qn of qnums) {
    // Zelfde maatstaf als de samenvoeging, zodat de tijdlijn op elk toestel dezelfde volgorde toont.
    const list = m.events.filter(e => e.quarterNum === qn && toon(e)).sort(eventVolgorde);
    groups.push({ qn, list, cum: scoreUpToQuarter(m, qn) });
  }
  const orphan = m.events.filter(e => e.quarterNum == null && toon(e));
  if (orphan.length) groups.push({ qn: null, list: orphan, cum: null });
  return groups;
}
// Filterbalk boven de events-tijdlijn (enkel het scherm — de jsPDF-export in detail-pdf.js
// gebruikt evtLabelPlain rechtstreeks en toont altijd alles, ongeacht deze filter).
const ELOG_FILTER_GROUPS = {
  goal: { label: 'Goals', icon: 'goal', types: ['goal_us', 'goal_them', 'own_goal', 'own_goal_them'] },
  // Positiewisselingen horen bij deze filter: wie op 'Wissels' klikt om een pas toegevoegde of
  // aangepaste positiewissel terug te vinden, zag ze anders net wegvallen.
  sub: { label: 'Wissels', icon: 'swap', types: ['substitution', 'posSwap'] },
  card: { label: 'Kaarten', icon: 'cardY', types: ['yellow_card', 'red_card', 'yellow_card_them', 'red_card_them', 'yellow_card_trainer', 'red_card_trainer'] },
};
// null = geen filter actief (alles tonen), en dat is hoe een verslag opent. De chip 'Alles' (v3.0.61) zet dat terug. Anders: key van ELOG_FILTER_GROUPS — enkel die categorie tonen.
let elogFilter = null;
// Vanwaar de huidige wedstrijd geopend werd ('home' of 'matches') — zie go(). Bepaalt waar de
// terugpijl van prep/live/detail naartoe gaat. Zelfde patroon als _settingsFrom.
let _matchFrom = 'matches';
function matchTerug() { return _matchFrom === 'home' ? 'home' : 'matches'; }
function toggleElogFilter(key) { elogFilter = (elogFilter === key) ? null : key; render(); }
// ===================== STARTOPSTELLING PER BLOK =====================
// Alle wissels en positiewissels die in de pauze gebeuren dragen atBreak. Bij een jeugdploeg zijn
// dat er tientallen per pauze — de trainer zet er in de rust bijna een nieuwe ploeg neer — en op het
// verslag verdronken de doelpunten en kaarten daarin. Als losse regels zeggen ze bovendien weinig:
// je wil niet weten via welke reeks ruilingen de opstelling ontstond, je wil de opstelling.
// Daarom worden ze op het verslag samengevouwen tot ÉÉN regel per blok: wie er staat, en waar.
// LET OP: er wordt niets weggegooid. De events blijven staan zoals ze zijn, want de speelminuten,
// de keeperminuten, de veldweergave en het terugspoelen (positionsAtMatchStart) lezen ze allemaal.
// Dit is uitsluitend een kwestie van tekenen.
function isBreakLineupEvent(e) {
  return !!e && !!e.atBreak && (e.type === 'substitution' || e.type === 'posSwap' || e.type === 'posSwapReeks');
}
// De opstelling bij de start van blok qn, op leesbare volgorde: doel eerst, dan achteruit naar voren,
// en binnen een lijn van links naar rechts. Dat leest als een opstelling i.p.v. als een lijst.
// EEN bron voor de opstelling van een blok: dezelfde functie die het velddiagram tekent
// (pitchPlayersAtPeriodStart). Voordien las deze regel playersAtPeriodStart en het diagram de
// andere — twee wegen naar hetzelfde antwoord, en die liepen uiteen: de tekst zette een speler op
// CAM terwijl het diagram hem op LM tekende. Dat is exact de fabrieksfout die deze hele reeks
// veroorzaakte, dus hier geen tweede berekening meer.
function startLineupRijen(m, qn) {
  const spelers = (typeof pitchPlayersAtPeriodStart === 'function') ? pitchPlayersAtPeriodStart(m, qn)
    : ((typeof playersAtPeriodStart === 'function') ? playersAtPeriodStart(m, qn) : []);
  return spelers
    .map(p => {
      const code = spelerGridCode(p);
      return {
        naam: fieldName(m, p.id),
        // plek = het samengestelde label voor het scherm ("GK (1)"); code en nummer los erbij, want
        // de PDF zet ze anders naast elkaar en haakjes binnen haakjes leest niet.
        plek: code ? matchGridLabel(m, code) : (p.posNum ? String(p.posNum) : (p.line || '')),
        code: code || '',
        nummer: code ? (matchGridNummer(m, code) || '') : (p.posNum || ''),
        y: typeof p.y === 'number' ? p.y : (LINE_Y[p.line] || 50),
        x: typeof p.x === 'number' ? p.x : 50,
      };
    })
    .sort((a, b) => (b.y - a.y) || (a.x - b.x));
}
// Wie zat er op de bank op het MOMENT dat dit blok begon? Dat is iets anders dan de bankregel
// onder het velddiagram (periodBenchNames = wie het hele blok geen minuut speelde): bij de
// STARTopstelling hoort de momentopname — wie beschikbaar was maar niet begon, ook al viel hij
// vijf minuten later in. Weg zijn: wie afwezig was, wie de wedstrijd vóór dit blok verliet, en wie
// vóór dit blok een rode kaart kreeg.
function bankBijStart(m, qn) {
  if (!qn) return [];
  const opVeld = new Set(playersAtPeriodStart(m, qn).map(p => p.id));
  const weg = vertrokkenIds(m, qn);
  const rood = new Set((m.events || [])
    .filter(e => e.type === 'red_card' && e.playerId && e.quarterNum != null
      && (e.quarterNum < qn || (e.atBreak && e.quarterNum === qn)))
    .map(e => e.playerId));
  const dns = fieldDisplayNames(m.players || []);
  return sortedByName((m.players || []).filter(p => !p.absent && !opVeld.has(p.id) && !weg.has(p.id) && !rood.has(p.id)))
    .map(p => dns.get(p.id) || p.name || '');
}
// Dezelfde regel als platte tekst, voor de PDF-tijdlijn. Eén bron voor de rijen, zodat het scherm
// en de PDF nooit een andere opstelling tonen.
function startLineupTekst(m, qn) {
  const rijen = startLineupRijen(m, qn);
  if (!rijen.length) return '';
  // "Vincent F. (GK, 1), Briek D. (LM, 11)" — plaats en positienummer samen tussen één stel haakjes,
  // spelers gescheiden door komma's. De eerdere vorm ("Vincent F. — GK (1) · Briek D. — …") las met
  // die streepjes en middelpunten als één lange brij; dit leest als een opstellingsblad.
  // De bank hoort erbij als MOMENTOPNAME: wie beschikbaar was maar dit blok niet begon — ook wie
  // vijf minuten later inviel. Eerst stond hier periodBenchNames (wie het hele blok niet speelde),
  // maar dat is de regel van het velddiagram-kader; bij een STARTopstelling klopte die niet: na
  // wissels tijdens het blok stond er dan niemand op de bank (gemeld 22-08-2026).
  const bank = bankBijStart(m, qn);
  return 'Startopstelling: ' + rijen.map(r => {
    const binnen = [r.code, r.nummer].filter(Boolean).join(', ');
    return binnen ? `${r.naam} (${binnen})` : r.naam;
  }).join(', ') + (bank.length ? ` — bank: ${bank.join(', ')}` : '');
}
function startLineupHtml(m, qn) {
  const rijen = startLineupRijen(m, qn);
  if (!rijen.length) return '';
  const bank = bankBijStart(m, qn);
  // HET POTLOODJE OP DEZE REGEL (Tim, 06-09-2026: "naast de startopstelling van een deel in de 'alle
  // events' lijst"). Deze regel IS de opstelling van dat deel — de samengevouwen pauzewijzigingen —
  // dus hier hoort hetzelfde gebaar als bij elk ander event in de lijst: zelfde `evt-edit`, zelfde
  // plaats, zelfde pictogram. Alleen een verwijderknop staat er niet naast: een opstelling wég maken
  // betekent niets, je zet ze recht.
  // canLive() en niet een meegegeven vlag: dat is dezelfde maatstaf die renderEventLog zelf gebruikt
  // (elog_ro), en zo kan deze functie van overal aangeroepen worden zonder dat er iets uit de pas loopt.
  const potlood = (typeof magWijzigen === 'function' && magWijzigen(m) && qn)
    ? `<button class="evt-edit no-print" onclick="bewerkDeelOpstelling(${qn})" title="Deze opstelling aanpassen">${icI(IC.edit)}</button>`
    : '';
  return `<li class="startlineup"><span class="emin">${icI(IC.shirt)}</span><span class="etxt"><b>Startopstelling</b><span class="sl-lijst">${rijen
    .map(r => `<span class="sl-item">${esc(r.naam)}${r.plek ? `<span class="sl-plek">${esc(r.plek)}</span>` : ''}</span>`)
    .join('')}</span>${bank.length ? `<span class="sl-bank">Bank: ${bank.map(esc).join(', ')}</span>` : ''}</span>${potlood}</li>`;
}
// HTML-event-log voor het scherm (detail + live-log), met kwart-kop + tussenstand + verwijderknop.
function renderEventLog(m) {
  const groups = eventsByQuarter(m);
  if (!groups.length) return '<p style="color:var(--txt2);font-size:14px">Geen events.</p>';
  const elog_ro = !canLive();   // zelfde maatstaf als het livescherm en het verslag (audit 25-08-2026)
  // TWEE VERSCHILLENDE VRAGEN (v1.53.0), net als in renderDetail:
  //   elog_ro   = "ben je kijker of gast?" -> bepaalt WAT er in de lijst staat (een kijker ziet geen
  //               positiewissels en geen blokgrenzen, en een doelpunt leest anders).
  //   elog_vast = "mag je nog wijzigen?"   -> bepaalt enkel de potloodjes en de kruisjes.
  // Bij een VERGRENDELDE wedstrijd gaat alleen die tweede om: je blijft de volledige tijdlijn zien
  // zoals een beheerder ze hoort te zien, je kan er niets meer in veranderen.
  const elog_vast = !magWijzigen(m);
  // KAARTEN STONDEN HIER TOT 01-10-2026 ACHTER HET OOGJE 'cards' en verdwenen dus uit de tijdlijn
  // van elk verslag zodra je het kaartenblok voor kijkers verborg. Tim heeft die keuze herzien: dat
  // oogje hoort bij de RANGLIJST over het seizoen ("wie kreeg er de meeste"), niet bij het verslag
  // van één wedstrijd — daar is een kaart een feit, net als een doelpunt. Het verbergen was ook maar
  // half: een rode kaart bleef zichtbaar in "met een man minder" en in het wegvallen van die speler,
  // zonder dat er ergens stond wát er gebeurd was.
  const HIDDEN_FOR_VIEWER = new Set(['quarter_start', 'quarter_end', 'posSwap']);
  const GOAL_TYPES = new Set(['goal_us', 'goal_them', 'own_goal', 'own_goal_them', 'penalty_us', 'penalty_them']);
  const activeTypes = elogFilter ? new Set(ELOG_FILTER_GROUPS[elogFilter].types) : null;
  const filterBar = `<div class="no-print" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px"><span class="start-chip ${!elogFilter?'on':''}" onclick="elogFilter=null;render()">Alles</span>${Object.entries(ELOG_FILTER_GROUPS).map(([k, g]) => `<span class="start-chip ${elogFilter===k?'on':''}" onclick="toggleElogFilter('${k}')">${icI(IC[g.icon])} ${g.label}</span>`).join('')}</div>`;
  // De weg terug na een toevoeging of een aanpassing achteraf (zie ingreepBalkHtml in live-match.js).
  // Onder de filterrij, boven het eerste deel: daar kijk je nadat je iets ingaf.
  return filterBar + (elog_vast ? '' : ingreepBalkHtml(m)) + groups.map(g => {
    const head = g.qn == null ? 'Overig' : `${pSing(m)} ${g.qn}`;
    // Tussenstand ÉN wat er in dit blok zelf gebeurde: "1–1" alleen las als de score van dit kwart,
    // terwijl het de totale stand is. Staat er ALTIJD, ook bij 0–0: eerst stond hij enkel bij blokken
    // mét doelpunten, maar dan las het ontbreken als een gat i.p.v. als "hier viel niets" (Tim, 22-08).
    const dit = g.qn == null ? null : scoreInQuarter(m, g.qn);
    const ditText = dit
      ? `<span class="qgroup-dit">${pDit(m)} ${pSingLow(m)}: ${isAway(m) ? `${dit.them}–${dit.us}` : `${dit.us}–${dit.them}`}</span>` : '';
    const score = g.cum ? `<span class="qgroup-score">${isAway(m) ? `${g.cum.them}–<span class="us">${g.cum.us}</span>` : `<span class="us">${g.cum.us}</span>–${g.cum.them}`}${ditText}</span>` : '';
    let list = elog_ro ? g.list.filter(e => !HIDDEN_FOR_VIEWER.has(e.type)) : g.list;
    if (activeTypes) list = list.filter(e => activeTypes.has(e.type));
    // Positiewisselingen op hetzelfde moment als één regel — zie groepeerPosSwaps.
    list = groepeerPosSwaps(list);
    // De pauzewijzigingen samenvouwen tot één "Startopstelling"-regel — zie isBreakLineupEvent.
    // Enkel zonder actieve filter: wie op 'Wissels' klikt, zoekt net die losse regels.
    const vouwSamen = !activeTypes && g.qn != null;
    const startRegel = vouwSamen ? startLineupHtml(m, g.qn) : '';
    if (vouwSamen) list = list.filter(e => !isBreakLineupEvent(e));
    // Wat in de PAUZE gebeurde (bv. een speler die de wedstrijd verliet) hoort VÓÓR de
    // startopstelling van dit blok — het gebeurde er letterlijk voor — en draagt geen minuut:
    // in de pauze loopt de klok niet, dus "1'" was gewoon onwaar.
    const pauzeItems = list.filter(e => e.atBreak);
    if (pauzeItems.length) list = list.filter(e => !e.atBreak);
    const li = e => {
      // OOK VOOR EEN BEHEERDER (Tim, 27-09-2026: "is dat bij alle events ook zo?"). Dit stond op
      // `elog_ro`, dus enkel een kijker zag de doelpunten in het vet — wie de wedstrijd bijhield, kreeg
      // ze net als elke wissel in gewone letters. Er is geen reden waarom dezelfde tijdlijn er anders
      // uitziet naargelang wie kijkt: een doelpunt is voor allebei het zwaarste wat er op die regel kan
      // staan. Een gemiste penalty blijft gewoon: die verandert de stand niet.
      const isGoal = GOAL_TYPES.has(e.type) && (e.type !== 'penalty_us' && e.type !== 'penalty_them' || e.scored);
      const goalStyle = isGoal ? ' style="font-weight:700;font-size:15px"' : '';
      // Een samengevoegde reeks heeft geen eigen event om te bewerken; verwijderen wist de hele
      // reeks, want de delen ervan hebben los geen betekenis.
      // HET POTLOODJE OP EEN REEKS (Tim, 27-09-2026). Hier stond alleen een kruisje, en dan kan je een
      // scheve herschikking enkel wegsmijten — opnieuw ingeven liep bovendien dood, zie de uitleg bij
      // modalPosSwapReeks. Nu opent het potloodje het veld zoals het er op dat moment bij stond.
      // Enkel voor een reeks TIJDENS het spel: een reeks in de pauze ÍS de opstelling van dat deel en
      // wordt rechtgezet via het potloodje op de regel "Startopstelling" (zie startLineupHtml).
      const reeksIds = e.type === 'posSwapReeks' ? e.events.map(x => x.id).join("','") : '';
      const knoppen = elog_vast ? ''
        : (e.type === 'posSwapReeks'
          ? `${e.atBreak ? '' : `<button class="evt-edit no-print" onclick="modalPosSwapReeks(['${reeksIds}'])" title="Rechtzetten">${icI(IC.edit)}</button>`}${e.atBreak ? `<button class="evt-del no-print" onclick="confirmDeleteEvents(['${reeksIds}'])" title="Verwijderen">×</button>` : ''}`
          : `${omhoogKnopHtml(m, e)}<button class="evt-edit no-print" onclick="modalEditEvent('${e.id}')" title="Bewerken">${icI(IC.edit)}</button>`);
      // GEEN KRUISJE PER EVENT MEER (Tim, 01-12-2026, variant C): enkel het potlood. Verwijderen staat onderaan het bewerkvenster
      // (modalEditEvent, modalPosSwapReeks), met dezelfde bevestiging als vroeger.
      return `<li${goalStyle}><span class="emin">${e.atBreak ? 'rust' : eventMinTijd(e, m)}</span><span class="etxt">${evtLabel(e, m)}</span>${knoppen}</li>`;
    };
    const items = pauzeItems.map(li).join('') + startRegel + (list.length
      ? list.map(li).join('')
      : ((startRegel || pauzeItems.length) ? '' : '<li class="qgroup-empty">Geen events in dit deel (of alles weggefilterd).</li>'));
    // "+ EVENT TOEVOEGEN" ONDERAAN ELK DEEL (Tim, 06-09-2026: "de weg nu via bewerken is wat
    // omslachtig"). Het venster stond enkel achter Bewerken en opende altijd op het LAATSTE deel,
    // dus voor een gemiste kaart in kwart 2 moest je eerst het menu zoeken en dan het deel omzetten.
    // Deze knop geeft het deel meteen mee (modalAddPostEvent(qn)) — je staat al bij dat deel, dus de
    // app hoort niet te vragen welk deel je bedoelt.
    // Enkel wanneer we het deel kénnen: de groep "Overig" (events zonder deel) heeft er geen.
    const toevoegen = (elog_vast || g.qn == null) ? ''
      : `<button class="btn btn-pale btn-sm no-print qgroup-add" onclick="modalAddPostEvent(${g.qn})">${icI(IC.plus)} Event toevoegen</button>`;
    return `<div class="qgroup"><div class="qgroup-head"><span>${head}</span>${score}</div><ul class="elog">${items}</ul>${toevoegen}</div>`;
  }).join('');
}

// ===================== TIMER =====================
function startTimer() {
  stopTimer();
  // checkOvertimeAlert draait ongeacht subtab (Wedstrijd/Opstelling/Verloop) — voorheen zat
  // de piep/trilling verstopt in updateTimerDisplay(), die meteen stopt zonder het
  // #timer-time-element (enkel aanwezig op de Wedstrijd-tab).
  timerInt = setInterval(() => { if (view === 'live') { checkOvertimeAlert(); checkPlannedSubAlert(); updateTimerDisplay(); } }, 500);
}
function stopTimer() { if (timerInt) { clearInterval(timerInt); timerInt = null; } }
// Scherm wakker houden tijdens een lopend deel
let wakeLock = null;
async function requestWake() { try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch (e) {} }
async function releaseWake() { try { if (wakeLock) await wakeLock.release(); } catch (e) {} wakeLock = null; }
// Eindsignaal (geluid + trilling)
function beep() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext; const ac = new AC();
    const o = ac.createOscillator(), g = ac.createGain(); o.connect(g); g.connect(ac.destination);
    o.type = 'sine'; o.frequency.value = 880;
    g.gain.setValueAtTime(0.001, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.4, ac.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.7);
    o.start(); o.stop(ac.currentTime + 0.72);
  } catch (e) {}
  try { if (navigator.vibrate) navigator.vibrate([250, 120, 250]); } catch (e) {}
}
function countdownOn() { return localStorage.getItem('voetbal_countdown') === '1'; }
function toggleCountdown() { localStorage.setItem('voetbal_countdown', countdownOn() ? '0' : '1'); render(); }
// DE "EENVOUDIGE MODUS" IS WEG (v1.42.0). simpleEventsOn/toggleSimpleEvents verborgen rode kaart en
// penalty achter de knop "Meer opties tonen", die pal naast een knop stond die al "Meer" heet — twee
// dingen met dezelfde belofte (Tim, 04-09-2026). Sinds het raster negen kaartjes telt staat alles
// vast in beeld en valt er niets meer te schakelen. De sleutel `voetbal_simple_events` kan op
// toestellen blijven staan; niemand leest ze nog.
function timerText(m) {
  const elapsed = getQElapsed(m), durMs = (m.quarterDuration || 0) * 60000;
  if (durMs && elapsed >= durMs) return fmtTime(durMs) + ' + ' + fmtTime(elapsed - durMs);
  if (countdownOn() && durMs) return '-' + fmtTime(durMs - elapsed);
  return fmtTime(elapsed);
}
// Eindsignaal-check: apart van updateTimerDisplay() zodat het blijft werken ongeacht welke
// subtab (Wedstrijd/Opstelling/Verloop) actief is — updateTimerDisplay() stopt vroegtijdig
// als het #timer-time-element er niet is, en zou de piep dan nooit bereiken.
let _overtimeAlerted = new Set(); // lokaal: welk kwart al een overtime-piep gaf op DIT toestel
function checkOvertimeAlert() {
  if (!match) return;
  const q = match.quarters[match.quarters.length - 1];
  if (!q) return;
  const elapsed = getQElapsed(match);
  const durMs = (match.quarterDuration || 0) * 60000;
  const isRunning = q.startTime && !q.pausedAt && !q.endTime;
  // Enkel lokaal piepen — niet q.alerted op de gedeelde match zetten + dbSave'en vanaf elk
  // beheerderstoestel tegelijk (dat overschreef elkaars recente wijzigingen, last-writer-wins).
  const key = match.id + ':' + q.num;
  if (isRunning && durMs && elapsed >= durMs && !_overtimeAlerted.has(key)) { _overtimeAlerted.add(key); beep(); }
}
// ---- Seintje bij een klaargezette wissel met richtminuut (v1.4.0) ----
// Eén keer per wissel, en enkel lokaal: net als het eindsignaal wordt er niets op de gedeelde
// wedstrijd geschreven, anders overschrijven twee beheerderstoestellen elkaars wijzigingen.
// Bewust GEEN render() hier: dit draait elke halve seconde en zou een openstaand venster onder de
// vingers van de gebruiker weg kunnen tekenen. De toast is het signaal; de knop "Geplande wissels"
// kleurt mee bij de eerstvolgende hertekening.
const _planSubAlerted = new Set();
function checkPlannedSubAlert() {
  if (!match) return;
  for (const s of plannedSubsDue(match)) {
    const key = match.id + ':' + s.id;
    if (_planSubAlerted.has(key)) continue;
    _planSubAlerted.add(key);
    beep();
    // "Minuut 8" en niet "8' voorbij" (v1.9.0): het seintje komt nu bij het BEGIN van de bedoelde
    // minuut, niet aan het einde ervan. "Voorbij" zou zeggen dat je te laat bent.
    // Sinds v1.9.6 kan het ook een positiewissel zijn — plannedSubsDue merkt ze met `soort`, en
    // plannedSwapTekst levert dezelfde zin als de lijst in "Wissels plannen" (één weergave, geen
    // tweede die uit de pas kan lopen). De tekst bevat opmaak, dus die strippen we voor de melding.
    const wat = s.soort === 'swap'
      ? String(plannedSwapTekst(match, s)).replace(/<[^>]*>/g, '')
      : `${pName(match, s.inId)} voor ${pName(match, s.outId)}`;
    showToast(`Minuut ${s.vanafMin}: ${wat} staat klaar.`, 'ok');
  }
}
function updateTimerDisplay() {
  const el = document.getElementById('timer-time');
  if (!el || !match) return;
  const q = match.quarters[match.quarters.length - 1];
  const elapsed = getQElapsed(match);
  const durMs = (match.quarterDuration || 0) * 60000;
  const isRunning = q && q.startTime && !q.pausedAt && !q.endTime;
  const overtime = isRunning && durMs && elapsed >= durMs;
  // Stilgezet = gedempt én met het opschrift PAUZE eronder (Tims keuze, 24-08-2026). De kleur hoort
  // hier en niet enkel in de render: deze functie tikt elke seconde en zette ze anders weer terug.
  const gepauzeerd = !!(q && q.startTime && q.pausedAt && !q.endTime);
  el.textContent = timerText(match);
  el.style.color = overtime ? 'var(--org)' : (gepauzeerd ? 'var(--org)' : '');
  el.style.opacity = gepauzeerd ? '.6' : '';
  const pz = document.getElementById('timer-pauze');
  if (pz) pz.style.display = gepauzeerd ? '' : 'none';
  const bar = document.getElementById('timer-progress-bar');
  if (bar && durMs) {
    const pct = Math.min(100, (elapsed / durMs) * 100).toFixed(1);
    bar.style.width = pct + '%';
    bar.style.background = overtime ? 'var(--org)' : 'var(--grn)';
  }
}

// ===================== MODAL =====================
function togglePwd(btn) {
  const inp = btn.previousElementSibling;
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  btn.innerHTML = show ? icI(IC.eyeOff) : icI(IC.eye);
}
function openModal(html) {
  const el = document.getElementById('modal');
  // Schuifpositie bewaren over een herrender heen: schermen als de opstellingsplanner hertekenen
  // zichzelf bij elke tik (openModal opnieuw), en zonder dit sprong de inhoud telkens naar boven —
  // op een telefoon betekent dat na élke tik op het veld opnieuw naar beneden vegen. Een modal die
  // een ándere opent na closeModal() start gewoon op 0, want dan is er geen .modal meer om te lezen.
  const vorige = el.querySelector('.modal');
  const scroll = vorige ? vorige.scrollTop : 0;
  el.innerHTML = `<div class="modal-ov" onclick="if(event.target===this)closeModal()"><div class="modal">${html}</div></div>`;
  el.classList.remove('hidden');
  if (scroll) { const nieuwe = el.querySelector('.modal'); if (nieuwe) nieuwe.scrollTop = scroll; }
}
// EEN MELDING MET EEN KNOP (v3.0.6): "Wedstrijd verwijderd — Ongedaan maken". Zelfde plaats en uiterlijk als
// showToast, maar blijft langer staan (8 s) omdat je moet kunnen reageren, en verdwijnt zodra je erop tikt.
// `fn` mag async zijn; een fout daarin moet de app niet breken, dus de aanroeper meldt zelf wat er misging.
function showToastActie(msg, label, fn, ms) {
  let t = document.getElementById('_toastActie');
  if (!t) { t = document.createElement('div'); t.id = '_toastActie'; document.body.appendChild(t); }
  t.className = 'toast toast-actie';
  t.innerHTML = `<span>${esc(msg)}</span><button type="button">${esc(label)}</button>`;
  const verberg = () => { t.classList.add('toast-hide'); };
  t.querySelector('button').onclick = () => { verberg(); try { const r = fn && fn(); if (r && r.catch) r.catch(() => {}); } catch (e) {} };
  clearTimeout(t._to);
  t._to = setTimeout(verberg, ms || 8000);
}
function closeModal() {
  document.getElementById('modal').classList.add('hidden');
  document.getElementById('modal').innerHTML = '';
  _postEventQuarter = null;
}
function showToast(msg, type) {
  let t = document.getElementById('_toast');
  if (!t) { t = document.createElement('div'); t.id = '_toast'; document.body.appendChild(t); }
  t.className = 'toast' + (type === 'ok' ? ' toast-ok' : type === 'err' ? ' toast-err' : '');
  t.textContent = msg;
  t.classList.remove('toast-hide');
  clearTimeout(t._to);
  t._to = setTimeout(() => t.classList.add('toast-hide'), 3000);
}
let _confirmCb = null;
function showConfirm(msg, onYes, btnLabel, btnClass) {
  _confirmCb = onYes;
  openModal(`<p style="margin:0 0 20px;line-height:1.5">${msg}</p>
    <div style="display:flex;gap:10px;justify-content:flex-end">
      <button class="btn" onclick="closeModal()">Annuleer</button>
      <button class="btn ${btnClass||'btn-red'}" onclick="closeModal();if(_confirmCb){const cb=_confirmCb;_confirmCb=null;cb();}">${btnLabel||'Verwijderen'}</button>
    </div>`);
}

// ===================== NAVIGATION =====================
const GUEST_ALLOWED_VIEWS = ['home', 'live', 'settings', 'handleiding', 'auth', 'guestjoin', 'maintenance'];
async function go(v, id, _histReplace) {
  // Gast: enkel toegang tot deze schermen, ongeacht hoe de navigatie tot stand komt
  // (klik, terugknop, console) — voorkomt dat een gast bij volledige teamdata terechtkomt.
  if (isGuest && !GUEST_ALLOWED_VIEWS.includes(v)) v = 'home';
  // Onthoud vanwaar een wedstrijd geopend werd: de terugpijl bracht je ALTIJD naar de
  // wedstrijdenlijst, ook als je vanaf het homescherm kwam (gemeld 22-08-2026). Enkel gezet bij de
  // overgang lijst→wedstrijd; navigatie tússen wedstrijdschermen (prep→live→detail) laat het staan.
  if ((v === 'prep' || v === 'live' || v === 'detail') && (view === 'home' || view === 'matches')) _matchFrom = view;
  // Kijkers mogen de statistiekenpagina zien (met enkel de publieke secties). Het individuele
  // spelerdetail blijft beheerdersgebied, met ÉÉN uitzondering sinds v1.72.0: een kijker die aan een
  // speler gekoppeld is (een ouder) mag de pagina van díe speler openen, in een afgeslankte vorm —
  // zie magSpelerZien in core.js en de beperkingen in loadPlayerDetail.
  // Blokkeert ook back-/console-navigatie naar playerDetail: de toets staat op het roosterid dat
  // openPlayerDetail net gezet heeft, niet op de knop waarmee je er kwam.
  if (v === 'playerDetail' && !magSpelerZien(typeof playerDetailRosterId !== 'undefined' ? playerDetailRosterId : null)) v = 'home';
  // Trainerscijfers: enkel de trainer zelf, de clubbeheerder van die club en de eigenaar. Dezelfde
  // reden als hierboven: de terugtoets of de console mag er niet langs.
  if (v === 'trainerCijfers' && !(typeof trainerSt !== 'undefined' && magTrainerCijfersZien(trainerSt.uid, trainerSt.clubId))) v = 'home';
  // Beheer vereist een ingelogde gebruiker (was vroeger de guard in cloudLoginModal()).
  if ((v === 'beheer' || v === 'clubbeheer' || v === 'clubsadmin') && !currentUser) v = 'auth';
  // Kalender importeren kan enkel wie mag beheren. Deze poortwachter ontbrak, en de knop verbergen
  // volstaat niet: via de terugknop van de telefoon kwam je er wél. renderImportCal zette dan geen
  // toestand op (impStart weigert) en liep vast, waarna ÉLKE hertekening crashte — de app leek
  // bevroren op het vorige scherm terwijl ze dacht dat je hier stond (audit 23-08-2026). Meest
  // waarschijnlijke weg ernaartoe: thuis inlezen, aan het veld je verbinding verliezen, terugknop.
  if (v === 'importcal' && !canManage()) v = 'matches';
  // Een voorbereiding inlezen hoort bij één wedstrijd: zonder die wedstrijd (of zonder de toestand
  // die psdStart opzet) is er niets om in te lezen. Zelfde poortwachter als hierboven, om dezelfde
  // reden: via de terugknop van de telefoon kom je er anders op een scherm zonder weg terug.
  if (v === 'importpsd' && (!canManage() || !psdSt || !match)) v = 'matches';
  // Wedstrijdinfo ophalen hoort ook bij één wedstrijd, en het heeft een verbinding nodig (het haalt
  // een pagina op én schrijft de wedstrijd weg). Zelfde poortwachter, om dezelfde reden.
  if (v === 'importvv' && (!canManage() || !vvSt || !match)) v = 'matches';
  // Algemene gate: wie niet ingelogd is (en geen gast), hoort enkel op het auth-scherm, de
  // handleiding of de onderhoudspagina — via Handleiding → terug → Instellingen → terug kon
  // een afgemelde gebruiker anders op een leeg homescherm belanden zonder weg terug.
  // (cloudReady-check: in lokale modus zonder cloud blijft alles gewoon bereikbaar.)
  if (!currentUser && !isGuest && cloudReady && !['auth', 'handleiding', 'maintenance'].includes(v)) v = 'auth';
  // ---------------------------------------------------------------------------------------------
  // HIER STOND EEN WACHTER DIE EEN TERUGPIJL ÉCHT TERUG LIET GAAN (v2.1.0–v2.1.2, 04-10-2026).
  // TERUGGEDRAAID, en bewust NIET opnieuw proberen zonder eerst de les hieronder te lezen.
  //
  // Het idee: elke gepushte stap onthield welk scherm eronder lag (`vorige`); wees een aanroep daar
  // precies heen, dan draaide go() die stap af in plaats van er een bij te zetten. Dat loste op dat
  // je na een terugpijl twee keer moest terugvegen.
  //
  // WAAROM HET NIET WERKTE. Dat merkje is niet betrouwbaar: `auth` en `teamselect` VERVANGEN de
  // huidige stap, en dan erft de nieuwe stap het merkje van de stap die er stond. Een keuzescherm
  // kon zo het merkje 'home' meeslepen van een vorig bezoek. Tikte je dan op een ploeg, dan las de
  // wachter dat als een terugkeer: de ploeg opende niet of pas na de popstate (Tim: "op een ploeg
  // klikken opent hem niet meer of niet meteen"), het scherm tekende twee keer ("flitst twee keer
  // alsof hij laadt") en de geschiedenis liep leeg, zodat de volgende veeg de app sloot.
  //
  // Drie rondes lappen hielpen niet; het probleem zit in de aanname dat één veld kan zeggen wat er
  // onder een stap ligt.
  //
  // HOE HET WÉL OPGELOST IS (v2.2.0): niet hier, maar bij de terugpijlen zelf — zie `terug` onder
  // go(). Die gaan echt terug in plaats van vooruit te navigeren, zodat go() precies blijft doen wat
  // het altijd deed. Raak deze wachterlijst daar niet voor aan. En meet élke keer in een VERS
  // tabblad: een oud tabblad draagt zijn geschiedenis over een herlaadbeurt heen.
  // ---------------------------------------------------------------------------------------------
  stopTimer(); releaseWake(); applyStoredTheme(); applyDark();
  // Het aanwezigheidsoverzicht luistert live mee; dat hoort te stoppen zodra je het scherm verlaat.
  if (view === 'online' && v !== 'online') stopOnlineWatch();
  view = v; tab = 'wedstrijd';
  if (id) {
    // ELKE WEDSTRIJD OPENT OP DE STARTOPSTELLING (Tims melding, 26-08-2026). De planningskaart hield
    // onthouden waar je de vorige keer gebleven was, dus een wedstrijd waar je op kwart 4 gestopt was
    // ging daar weer open — terwijl je bij het openen net wil zien waarmee er begonnen wordt.
    // Meteen ook een vangnet: een openstaande werkkopie van de planner hoort bij de wedstrijd waarin
    // je ze maakte. Bleef ze staan bij het wisselen van wedstrijd, dan werd ze bij de volgende
    // Opslaan op de VERKEERDE wedstrijd toegepast.
    const andereWedstrijd = !match || match.id !== id;
    match = await dbGet(id);
    if (andereWedstrijd && typeof resetPlanKaart === 'function') resetPlanKaart();
    // DE POORTWACHTER BIJ DE WEDSTRIJDSCHERMEN (Tim, 01-09-2026). De rij in de lijst is voor een kijker
    // niet aanklikbaar, maar dat is de knop — dit is het slot. Zonder deze controle kwam je er alsnog
    // via de terugknop van de telefoon, een oude geschiedenis of de console. Kan de match pas hier
    // gecontroleerd worden, want ze wordt hierboven pas ingelezen; vandaar de omleiding achteraf en
    // niet bij de andere guards bovenaan.
    // Omleiden via go() zelf en niet met een losse render(): dan blijven de geschiedenis, de
    // aanwezigheidsteller en de volgersbadge kloppen. Geen risico op een lus — 'matches' heeft geen id,
    // dus dit blok wordt daar niet opnieuw doorlopen.
    if (['prep', 'live', 'detail'].includes(v) && match && !matchOpenbaarVoorMij(match)) {
      match = null;
      return go('matches', undefined, _histReplace);
    }
  }
  if (v === 'live') {
    startTimer();
    // Wake lock hierboven altijd losgelaten bij navigatie — bij terugkeer naar 'live' met een
    // lopend (niet gepauzeerd/afgesloten) deel meteen opnieuw aanvragen, anders vergrendelt
    // het scherm tijdens de wedstrijd na een uitstapje naar een ander scherm in de app.
    const q = match && match.quarters[match.quarters.length - 1];
    if (q && q.startTime && !q.pausedAt && !q.endTime) requestWake();
  }
  // Sla navigatiestatus op in de browser history zodat de back-knop werkt binnen de app.
  // Auth en teamselect zijn geen echte navigatiestappen — die vervangen de huidige state.
  const noHistory = v === 'auth' || v === 'teamselect';
  // HOE DIEP ZITTEN WE IN DE APP? `d` telt de stappen die wij zélf bijgezet hebben sinds deze
  // pagina openging. Enkel daarvoor dient het: een terugpijl mag pas écht teruggaan wanneer er iets
  // van ons onder ligt (zie `terug` hieronder). Komt iemand rechtstreeks op een scherm binnen, dan
  // staat de teller op nul en zou teruggaan hem de app uit sturen.
  // VERVANGEN VERANDERT DE DIEPTE NIET: bij `auth`/`teamselect` en bij een terugkeer via popstate
  // komt er geen stap bij, dus die erft het getal van de stap die er stond.
  const diepte = (history.state && history.state.d) || 0;
  const state = { v, id: id || null, d: (noHistory || _histReplace) ? diepte : diepte + 1 };
  if (noHistory || _histReplace) history.replaceState(state, '');
  else history.pushState(state, '');
  render();
  // GEBRUIKSCIJFERS (v2.13.0). Hier en niet bovenaan: alle omleidingen zijn gebeurd en de wedstrijd
  // is ingelezen, dus dit meldt wat er écht geopend is. schrijfDaad meldt per dag maar één keer per
  // ploeg, dus doorklikken kost geen schrijfbeurten. Zie het blok bij schrijfDaad in core.js.
  if (['prep', 'live', 'detail'].includes(v) && match) {
    schrijfDaad('wedstrijd');
    // 'Verslag bekeken' is het DETAILSCHERM van een afgewerkte wedstrijd — dat is wat een kijker
    // komt doen. De voorbereiding en het live scherm zijn werk, geen verslag.
    if (v === 'detail' && match.status === 'done') schrijfDaad('verslag');
  }
  // Doorgeven waar dit toestel nu staat (voor de teller "wie volgt er mee"). Schrijft enkel als er
  // écht iets veranderd is aan de wedstrijd die open staat — doorklikken kost dus geen schrijfbeurten.
  presenceSchrijf();
  updateVolgersBadge();
}
// EEN TERUGPIJL GAAT ÉCHT TERUG (Tim, 04/05-10-2026: "als ik in een ploeg sta en ik wil terug moet
// ik twee keer teruggaan" — "het is het vegen").
//
// Elk terugpijltje riep `go(...)` aan, en dat zet een stap BIJ. Ging je met het pijltje van de ploeg
// naar het startscherm, dan stond dat startscherm twee keer in de geschiedenis van je telefoon — en
// wie daarna terugveegt, komt eerst weer in die ploeg.
//
// DIT ZIT BEWUST BIJ DE PIJLEN EN NIET IN go(). Een eerdere poging (v2.1.0–v2.1.2, teruggedraaid in
// v2.1.3) probeerde ín go() te herkennen of een oproep "eigenlijk terug" was. Dat raadde verkeerd en
// brak het openen van een ploeg: zie het blok bovenaan go(). Vooruit bewegen door de app blijft nu
// precies wat het was; enkel de pijlen veranderen van gedrag.
//
// `doel` is het vangnet: ligt er geen stap van ons onder (je opende de app rechtstreeks op dit
// scherm, of je kwam via een gastlink), dan zou teruggaan je de app uit sturen. Dan navigeren we
// zoals voordien.
function terug(doel, id) {
  if (((history.state && history.state.d) || 0) > 0) { history.back(); return; }
  go(doel, id);
}
window.addEventListener('popstate', async e => {
  const s = e.state;
  // STAAT ER EEN VENSTER OPEN? Dan bedoelt de terugveeg DAT venster (Tim, 06-09-2026). Tot nu
  // navigeerde het scherm eronder terug terwijl het venster bleef staan: je stond op het verslag met
  // het doelpuntvenster van een lopende wedstrijd nog open. Een telefoon heeft geen andere terugknop,
  // dus dit is de enige weg die een gebruiker daar kent.
  // Sluiten is precies wat er al gebeurt als je náást het venster tikt (zie openModal), dus er is
  // niets extra op te ruimen.
  const mod = document.getElementById('modal');
  if (mod && !mod.classList.contains('hidden')) {
    closeModal();
    // De stap die de browser net zette weer terugnemen, anders staat het scherm eronder wél al terug
    // en levert de volgende terugveeg je twee stappen op. De diepte gaat mee: dit zet de stand terug
    // zoals ze was, dus `d` hoort hetzelfde te blijven als vóór de veeg (zie `terug`).
    try { history.pushState({ v: view, id: (match && match.id) || null, d: ((s && s.d) || 0) + 1 }, ''); } catch (err) {}
    return;
  }
  if (!s || !s.v) return;
  // KWAM JE UIT DE CLUBRONDE? Dan hoort die weer open te gaan (Tim, 04-10-2026). Die ronde is een
  // venster en staat dus niet in de geschiedenis; bij het springen naar een ploeg zet ze zelf een
  // stap met dit merkje. Zie clubRondeMarkeerStap in import-cal.js. Is de ronde er intussen niet
  // meer (bv. na een herlaadbeurt), dan geeft clubRondeHeropen false en loopt de gewone weg verder.
  if (s.clubronde && typeof clubRondeHeropen === 'function' && clubRondeHeropen()) return;
  // Navigeer intern zonder opnieuw een history-entry te maken.
  await go(s.v, s.id || undefined, true);
});
// De naam onderaan is een link naar de website. Bewust in een nieuw tabblad: de app is een PWA en
// wie hier per ongeluk op tikt, mag zijn lopende wedstrijd niet kwijtspelen.
// HETZELFDE SCHERM NIET OPNIEUW OPBOUWEN (Tim, 04-10-2026: "ik zie nog kortstondig een laden flits
// bij het openen of terugkeren naar een ploeg" — "het hele scherm bouwt twee keer op").
//
// Een ploeg openen tekent twee keer: één keer meteen, en nog eens zodra de ploeginfo uit de cloud
// binnen is (zie fetchTeamInfo) of de luisteraars hun eerste momentopname sturen. Die tweede keer
// levert meestal exact dezelfde HTML op — alles stond al in de cache — maar `innerHTML` vervangen
// bouwt het scherm wél helemaal opnieuw op, en dat is de flits.
//
// Levert het tekenen hetzelfde op, dan laten we de pagina staan. De schermfuncties zelf draaien nog
// altijd (loadHome en co. halen hun gegevens op), dus er wordt niets gemist; enkel het vervangen van
// de DOM valt weg. Dat behoudt meteen je scrollpositie en wat je in een veld aan het typen was.
//
// `_laatsteHtml` moet op null zodra iemand ANDERS in #app schrijft — de handleiding doet dat
// rechtstreeks (zie toonHandleiding in stats-settings.js). Anders zou een volgende render() met
// dezelfde HTML als vóór de handleiding overgeslagen worden en bleef die pagina staan.
let _laatsteHtml = null;
function render() {
  // De schaal op een gsm hangt van het scherm af (index.html, --zoom): enkel de ploegkeuze is daar groter.
  document.documentElement.dataset.view = view;
  // Op het ploegkeuzescherm staat de voettekst in de zwevende onderbalk (onderbalkHtml), niet meer als losse regel.
  const html = views[view]() + (view === 'teamselect' ? '' : '<div class="credit"><a href="https://matchdelegate.be" target="_blank" rel="noopener">MatchDelegate</a> · App created by <b>Tim Buyse</b></div>');
  if (html === _laatsteHtml) return;
  _laatsteHtml = html;
  document.getElementById('app').innerHTML = html;
  zetThuisKnop();
}
// EEN HUISJE RECHTS IN DE KOPBALK (Tim, 09-10-2026: "als je al vele stappen gedaan hebt, kan je niet
// snel terug naar het homescherm"). Het pijltje gaat één stap terug; dit springt er in één tik heen.
//
// WAAROM HIER EN NIET IN ELK SCHERM. Elke weergave schrijft haar eigen kopbalk — dat zijn dertig
// plekken, en dertig plekken die elk apart kunnen vergeten worden. Deze ene plek hangt het huisje
// achteraan de kopbalk van wat er net getekend is. `.hdr h1` heeft flex:1, dus achteraan is rechts,
// naast een knop die er al stond.
//
// NIET OP DEZE SCHERMEN: het startscherm zelf (daar sta je al), de ploegkeuze en het aanmeldscherm
// (daar ís geen startscherm) en de onderhoudspagina.
//
// `go('home')` en niet `terug(...)`: dit is een sprong, geen stap terug. Je komt dus één stap verder
// in de geschiedenis van je telefoon, en één keer terugvegen brengt je naar waar je vandaan kwam.
//
// Ook op een lopende wedstrijd gaat het meteen (Tims keuze, 09-10-2026) — zonder de tussenvraag die
// het pijltje daar wél stelt. De wedstrijd loopt gewoon door en staat zo weer op je scherm.
// WAAR BRENGT HET HUISJE JE? Naar HETZELFDE scherm als waarop de app opent (Tim, 28-11-2026): kies je bij
// Instellingen → Opstarten voor "Mijn ploegen" (de standaard), dan is dat het ploegkeuzescherm; kies je voor
// "Mijn laatste ploeg", dan het startscherm van je ploeg. Een gast en de lokale modus hebben geen ploegkeuze:
// die gaan naar het startscherm. Zie startSchermKeuze in core.js.
function thuisDoel() {
  return (cloudReady && !isGuest && currentUser && startSchermKeuze() === 'ploegen') ? 'teamselect' : 'home';
}
// Het startscherm van een ploeg heeft nooit een huisje: haar kopregel zit vol (zie de noot bij het kroontje) en de
// knop "Ploeg" linksboven brengt je daar al naar de ploegkeuze.
const THUIS_ZONDER_HUISJE = ['home', 'auth', 'maintenance'];
function zetThuisKnop() {
  const doel = thuisDoel();
  // Op het doelscherm zelf sta je al thuis, dus daar geen huisje.
  if (THUIS_ZONDER_HUISJE.includes(view) || view === doel) return;
  // GEEN HUISJE ALS ER GEEN THUIS IS. Wie niet aangemeld is kan de handleiding openen; een huisje
  // zou hem daar op het aanmeldscherm zetten. Is het thuis het startscherm van een PLOEG, dan hoort er ook
  // een actieve ploeg te zijn; is het thuis de ploegkeuze, dan volstaat dat je aangemeld bent.
  if (doel === 'teamselect') { if (!currentUser) return; }
  else if (cloudReady && !isGuest && (!currentUser || !activeTeamId)) return;
  // De ploegkeuze zelf heeft nooit een huisje, ook niet als je thuis het ploegscherm koos: daar is ze
  // de bovenste laag.
  if (view === 'teamselect') return;
  const hdr = document.querySelector('#app .hdr');
  if (!hdr || hdr.querySelector('.hdr-thuis')) return;
  const b = document.createElement('button');
  b.className = 'hdr-thuis';
  b.type = 'button';
  b.title = 'Naar het startscherm';
  b.setAttribute('aria-label', 'Naar het startscherm');
  b.innerHTML = IC.home;
  b.onclick = () => go(thuisDoel());
  hdr.appendChild(b);
}

// ===================== VISUAL PITCH =====================
// Achternaam = alles na het eerste woord (voornaam), incl. tussenvoegsel (De, Van, ...).
function _lastName(name) {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? parts.slice(1).join(' ') : parts[0];
}
// Voornaam = het eerste woord. Dat is wat er op het veld staat: een trainer roept een voornaam,
// en op een jeugdploeg herken je zo sneller wie waar staat dan aan de familienaam.
function _firstName(name) {
  if (!name) return '';
  return name.trim().split(/\s+/)[0];
}
// Map van speler-id → veldnaam: voornaam + de eerste letter van de familienaam ("Maxim B."). Botsen
// twee spelers daar nog op (Lars Marysse naast Lars Meersman), dan komen er letters bij tot ze
// verschillen. Geef bij voorkeur de VOLLEDIGE spelerslijst van de wedstrijd mee, niet enkel wie op
// het veld staat: anders krijgt een invaller met dezelfde voornaam als een basisspeler te weinig
// letters, terwijl beide namen na een wissel op hetzelfde diagram verschijnen.
function fieldDisplayNames(players) {
  const firstNames = players.map(p => _firstName(p.name || ''));
  // Een naam van één woord heeft geen familienaam — _lastName geeft dan datzelfde woord terug, en
  // zonder deze uitzondering werd "Cher" op het veld "Cher Cher".
  const lastNames = players.map((p, i) => {
    const ln = _lastName(p.name || '').trim();
    return ln.toLowerCase() === _firstName(p.name || '').toLowerCase() ? '' : ln;
  });
  // Eén letter is de standaard, maar bij "Lars Marysse" naast "Lars Meersman" zou dat twee keer
  // "Lars M." geven. Per groep gelijke voornamen zoeken we daarom het kleinste aantal letters
  // waarmee iedereen in die groep verschilt.
  const kort = new Map(); // voornaam (kleine letters) → aantal letters van de familienaam
  firstNames.forEach((fn, i) => {
    const key = fn.toLowerCase();
    if (kort.has(key)) return;
    const groep = lastNames.filter((_, j) => firstNames[j].toLowerCase() === key);
    if (groep.length < 2) { kort.set(key, 1); return; }
    let n = 1;
    const maxLen = Math.max(...groep.map(l => l.length));
    while (n < maxLen && new Set(groep.map(l => l.slice(0, n).toLowerCase())).size < groep.length) n++;
    kort.set(key, n);
  });
  return new Map(players.map((p, i) => {
    const n = kort.get(firstNames[i].toLowerCase()) || 1;
    if (!lastNames[i]) return [p.id, firstNames[i]];
    // trimEnd: bij een tussenvoegsel valt de afkapping soms op een spatie ("Van " → "Van.").
    const stuk = lastNames[i].slice(0, n).trimEnd();
    if (!stuk) return [p.id, firstNames[i]];
    // Volledige familienaam (twee naamgenoten): geen punt erachter, dat leest als een afkorting.
    return [p.id, firstNames[i] + ' ' + stuk + (stuk.length < lastNames[i].length ? '.' : '')];
  }));
}
// Veldnaam van één speler van een wedstrijd, met dezelfde ontdubbeling als het diagram zelf.
function fieldName(m, id) {
  const p = (m && m.players || []).find(x => x.id === id);
  if (!p) return '?';
  return fieldDisplayNames(m.players).get(id) || _firstName(p.name || '');
}
function pitchLines() {
  return `<svg class="pitch-lines" viewBox="0 0 320 480">
    <line x1="0" y1="240" x2="320" y2="240" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
    <circle cx="160" cy="240" r="43" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
    <circle cx="160" cy="240" r="3" fill="rgba(255,255,255,.7)"/>
    <rect x="65.5" y="0" width="189" height="75" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
    <rect x="65.5" y="405" width="189" height="75" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
    <rect x="117" y="0" width="86" height="25" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
    <rect x="117" y="455" width="86" height="25" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
    <circle cx="160" cy="50" r="3" fill="rgba(255,255,255,.7)"/>
    <circle cx="160" cy="430" r="3" fill="rgba(255,255,255,.7)"/>
    <path d="M 8 0 A 8 8 0 0 0 0 8" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
    <path d="M 312 0 A 8 8 0 0 1 320 8" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
    <path d="M 0 472 A 8 8 0 0 0 8 480" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
    <path d="M 320 472 A 8 8 0 0 1 312 480" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
  </svg>`;
}
function pitchDot(m, p, x, y, dn, captainId, tap) {
  const capId = captainId !== undefined ? captainId : (m ? m.captainId : null);
  const cap = (capId === p.id) ? ' ©' : '';
  const lbl = `${esc(dn || _firstName(p.name))}${cap}`;
  // tap = { fn, selId }: maakt de bol aantikbaar (pauze-opstelling in het livescherm).
  // `tap.bolAlsPlek` (enkel het venster "Positiewissel klaarzetten", v1.9.6): daar gaat élke tik op
  // het veld over een PLEK, ook op een bezette bol. Dat veld toont sinds v1.9.6 het resultaat van de
  // verschuiving, en dan zou een speler-id naar zijn óude plek wijzen — tik je op de bol waar iemand
  // nu staat, dan bedoel je díé plek op het scherm.
  // NIET afgaan op `tap.plek`: de pauze-opstelling geeft dat óók mee (voor haar lege plekken), en
  // lineupTap verwacht daar wel degelijk een speler-id — met 'plek' krijg je er "tik eerst de speler
  // die je daar wil zetten" terwijl je net op een speler tikte. Gemeten en teruggedraaid, 25-08-2026.
  const plekCode = (tap && tap.bolAlsPlek) ? spelerGridCode(p) : null;
  const tapAttr = tap
    ? ` onclick="${tap.fn}(${plekCode ? `'plek','${plekCode}'` : `'field','${p.id}'`})" style="cursor:pointer;`
    : ' style="';
  // Het shirt is doorschijnend, dus een box-shadow zou een vierkante rand om het vakje zetten.
  // Met een ronde hoek leest het als een selectie rond de speler.
  const selRing = (tap && tap.selId === p.id) ? 'box-shadow:0 0 0 3px var(--org);border-radius:8px;' : '';
  // In het shirt staat het RUGNUMMER (sinds v0.34.0; voordien het positienummer in een bol). Een
  // shirt vraagt om een rugnummer, en dat is het enige nummer dat de trainer én de spelers zelf
  // gebruiken; waar de speler staat, ís zijn positie. Rugnummers zijn optioneel per ploeg — dan
  // blijft het shirt leeg en doet de naam eronder het werk. Het positienummer is van het veld
  // verdwenen: met 26 roosterplekken en 11 klassieke nummers kan een nummer een plek niet meer
  // aanduiden. Het staat nog wel in de lijsten en de tijdlijn, als "CAM (9)".
  // Bewust NIETS meer bij de bol dan het positienummer, de naam en ©. Wissels, keeperovernames en
  // kaartjes stonden hier vroeger als regeltjes/blokjes, maar het diagram toont de opstelling bij de
  // START van het deel en houdt geen rekening met positiewisselingen — een vervanger onder een bol
  // hangen suggereerde dan een positie die hij misschien nooit gespeeld heeft. De wissels staan nu
  // in een kader onder het veld (zie periodSubList / renderPitch), de kaarten in de tijdlijn.
  return `<div class="pdot"${tapAttr}${selRing}left:${x}%;top:${y}%">
    ${shirtSvg(true, p.line === 'Doel', pNum(p))}<span class="pdot-lbl">${lbl}</span></div>`;
}
// qNum (optioneel): toont onder het veld de wissels van dat deel en de bank.
// tap (optioneel): maakt de bollen aantikbaar — gebruikt door de pauze-opstelling in het livescherm.
// De onbezette plekken van het rooster, als open shirts met hun code eronder. Enkel wanneer de
// oproeper ze aankan (tap.plek): dan is elke vrije plek aantikbaar met fn('plek','CODE'), en kan je
// een speler naar een lege plaats zetten i.p.v. enkel met iemand te ruilen.
function pitchOpenPlekken(m, players, tap) {
  if (!tap || !tap.plek || typeof POS_GRID === 'undefined') return '';
  const bezet = new Set();
  for (const p of players) { const c = spelerGridCode(p); if (c) bezet.add(c); }
  return POS_GRID.filter(plek => !bezet.has(plek.code)).map(plek => {
    const gk = plek.line === 'Doel';
    // tap.plekSel: de plek die als bestemming gekozen is, met hetzelfde oranje kader als een
    // geselecteerde speler — anders zie je niet waar je zonet op tikte.
    const ring = (tap.plekSel && tap.plekSel === plek.code) ? ';box-shadow:0 0 0 3px var(--org);border-radius:8px' : '';
    // Een plek die bij de FORMATIE hoort (draagt een positienummer) is iets groter dan de rest,
    // net als overal — bij een leeg veld stonden alle 26 even klein en las niets als "hier hoort
    // iemand". En zodra er een speler vastgehouden wordt (tap.selId), krijgen de vrije plekken een
    // gestippeld randje: dat zijn de bestemmingen waar je op kan tikken.
    const nummer = m ? (matchGridNummer(m, plek.code) || '') : '';
    const doel = tap.selId ? ' pslot-doel' : '';
    return `<div class="pslot pslot-open${nummer ? ' pslot-vorm' : ''}${doel}${ring ? ' pslot-tip' : ''}" style="left:${plek.x}%;top:${plek.y}%${ring}" onclick="${tap.fn}('plek','${plek.code}')">`
      + `${shirtSvg(false, gk, nummer)}<span class="pmark-code">${nummer ? esc(nummer + ' · ') : ''}${plek.code}</span></div>`;
  }).join('');
}
// `uitPlan` (v2.12.1): deze opstelling komt uit het WEDSTRIJDPLAN en niet uit wat er gebeurd is —
// een wedstrijd die je afsloot met het vinkje "speelminuten volgens het plan". Er zijn dan geen
// events, dus de drie lijstjes hieronder zouden overal leeg zijn en elke bank zou er hetzelfde
// uitzien. Ze komen in dat geval uit het plan. Zie verslagDelen in wizard-prep.js.
function renderPitch(m, players, captainId, qNum, tap, uitPlan) {
  // Dedupliceren over de hele wedstrijdselectie, niet enkel over wie nu op het veld staat: een
  // invaller met dezelfde voornaam staat in het wisselkader eronder en moet dezelfde letter krijgen.
  const dns = fieldDisplayNames((m && m.players && m.players.length) ? m.players : players);
  let dots = '';
  const xy = players.filter(p => typeof p.x === 'number' && typeof p.y === 'number');
  const rest = players.filter(p => !(typeof p.x === 'number' && typeof p.y === 'number'));
  // Een speler wordt getekend OP zijn roosterplek, niet op zijn ruwe x/y. De 26 plekken liggen altijd
  // op dezelfde hoogte, bij elke formatie; een wedstrijd van vóór v0.34.0 draagt nog de coördinaten van
  // een formatieslot (bv. de middenvelders van een dubbele ruit op y 38 en 50) en die vielen dan net
  // naast de rij — drie spelers die op dezelfde lijn horen, stonden zo op drie hoogtes. De bewaarde
  // x/y blijft ongemoeid; dit is enkel weergave. Botsen twee spelers op dezelfde plek (rare oude
  // data), dan houdt de eerste ze en valt de tweede terug op zijn eigen coördinaten.
  const bezetteP = new Set();
  for (const p of xy) {
    const plek = gridPlek(spelerGridCode(p));
    const opRooster = plek && !bezetteP.has(plek.code);
    if (opRooster) bezetteP.add(plek.code);
    dots += pitchDot(m, p, opRooster ? plek.x : p.x, opRooster ? plek.y : p.y, dns.get(p.id), captainId, tap);
  }
  const byLine = {};
  for (const p of rest) { (byLine[p.line] = byLine[p.line] || []).push(p); }
  for (const [line, ps] of Object.entries(byLine)) {
    const y = LINE_Y[line] != null ? LINE_Y[line] : 50;
    const n = ps.length;
    ps.forEach((p, i) => { dots += pitchDot(m, p, n === 1 ? 50 : 18 + (i * (64 / (n - 1))), y, dns.get(p.id), captainId, tap); });
  }
  const bench = (m && !tap) ? (uitPlan ? planBankNamen(m, players, qNum) : periodBenchNames(m, qNum)) : [];
  // Wissels in een eigen kader ONDER het veld i.p.v. bij de bollen: het diagram toont de opstelling
  // bij de start van het deel en negeert positiewisselingen, dus een naam onder een bol beweerde
  // een positie die de invaller misschien nooit gespeeld heeft. Hier staat enkel wie, wanneer.
  const wissels = (m && !tap) ? (uitPlan ? planSubRijen(m, qNum) : periodSubList(m, qNum)) : [];
  // Positiewissels in hetzelfde kader (Tim, 27-08-2026): het zijn wissels, en ze horen dus onder
  // hetzelfde diagram als de gewone. Ze krijgen wel een eigen regelvorm — er is geen "eraf" en
  // "erin", maar één zin die zegt waar iedereen belandt.
  const verplaats = (m && !tap) ? (uitPlan ? planPosRijen(m, qNum) : periodPosSwapList(m, qNum)) : [];
  // Kaarten bestaan niet in een plan: je plant geen gele kaart. Dus bij uitPlan nooit een kaartregel.
  const kaarten = (m && !tap && !uitPlan) ? periodCardList(m, qNum) : [];
  return `<div class="pitch">${pitchLines()}${pitchOpenPlekken(m, players, tap)}${dots}</div>
  ${/* De drie soorten door elkaar, op tijd gesorteerd: een positiewissel op 8' hoort boven een
        wissel op 12' te staan, en een kaart op 10' daartussen. Apart onder elkaar zetten leest als
        losse lijstjes en dwingt de lezer om zelf de volgorde te maken. */ ''}
  ${(() => {
    const rijen = [...wissels.map(w => ({ ...w, soort: 'sub' })), ...verplaats.map(w => ({ ...w, soort: 'pos' })),
      ...kaarten.map(k => ({ ...k, soort: 'kaart' }))]
      .sort((a, b) => (a.ms || 0) - (b.ms || 0));
    if (!rijen.length) return '';
    // Eén soort krijgt zijn eigen naam; staan er meer door elkaar, dan zou een opsomming in de kop
    // langer worden dan de regels eronder.
    // Bij een opstelling uit het plan staat er GEPLANDE wissels. Dat verschil moet in de kop staan:
    // deze namen zien er verder precies hetzelfde uit als die van een gespeeld deel.
    const namen = [wissels.length && (uitPlan ? 'Geplande wissels' : 'Wissels'), kaarten.length && 'Kaarten',
      verplaats.length && (uitPlan ? 'Geplande positiewissels' : 'Positiewissels')].filter(Boolean);
    const kop = namen.length === 1 ? namen[0]
      : namen.length === 2 ? `${namen[0]} en ${namen[1].toLowerCase()}`
      : 'Wat er gebeurde';
    return `<div class="pitch-subs">
      <div class="pitch-subs-h">${kop}</div>
      ${rijen.map(w => w.soort === 'sub'
        ? `<div class="psr"><span class="psr-min">${esc(w.min)}</span><span class="psr-uit"><span class="ic-i">${IC.download}</span> ${esc(w.out.join(', '))}</span><span class="psr-in"><span class="ic-i">${IC.upload}</span> ${esc(w.in.join(', '))}</span></div>`
        : w.soort === 'kaart'
        ? `<div class="psr"><span class="psr-min">${esc(w.min)}</span><span class="psr-kaart"><span class="ic-i">${w.tweede ? IC.cardYR : (w.rood ? IC.cardR : IC.cardY)}</span> ${esc(w.naam)}${w.tweede ? ' <span style="color:var(--txt2)">· 2e geel</span>' : ''}</span></div>`
        : `<div class="psr"><span class="psr-min">${esc(w.min)}</span><span class="psr-pos"><span class="ic-i">${IC.compass}</span> ${esc(w.tekst)}</span></div>`).join('')}
    </div>`;
  })()}
  ${bench.length ? `<div class="pitch-bench"><b>Bank:</b> ${esc(bench.join(', '))}</div>` : ''}
  ${/* Dat het oranje shirt de doelman is, stond hier ook nog eens uitgelegd. Weg: dat leest je van het
       veld zelf af (hij staat in het doelgebied). Wat een lezer níet kan weten, is welk cijfer er in
       het shirt staat — daar stond tot v0.34.0 het positienummer. */ ''}
  ${tap ? '' : `<div class="field-legend">Cijfer in het shirt = rugnummer</div>`}`;
}
function captainAtStartOfQuarter(m, qNum) {
  const startMs = gameTimeMsAtStartOfQuarter(m, qNum);
  const allChanges = (m.events || []).filter(e => e.type === 'captain_change')
    .sort((a, b) => (a.gameTimeMs || 0) - (b.gameTimeMs || 0));
  if (!allChanges.length) return m.captainId;
  // Wijzigingen die plaatsvonden vóór of exact bij de start van dit kwart
  const before = allChanges.filter(e => (e.gameTimeMs || 0) <= startMs);
  if (!before.length) return allChanges[0].fromId || m.captainId;
  return before[before.length - 1].playerId;
}

// De wissels van één periode, chronologisch, voor het kader onder het velddiagram (scherm + PDF).
// Enkel wat er TIJDENS het deel gebeurde: een pauzewissel (atBreak) zit al in de startopstelling
// die het veld toont. Bewust niet gekoppeld aan een bol: het diagram houdt geen rekening met
// positiewisselingen, dus een invaller onder een bol hangen beweert een positie die hij misschien
// nooit gespeeld heeft. Kaarten, blessures en positiewisselingen (ook die naar doel) staan hier
// niet in — die staan in de tijdlijn van de events.
// Wissels op dezelfde minuut komen op één regel samen — de spelers die eraf gaan bij elkaar, de
// invallers bij elkaar. Een dubbele wissel is in de praktijk één beslissing en leest zo ook zo.
//   [{ min: "12'", out: ['Sam D.', 'Lars M.'], in: ['Tuur S.', 'Vic G.'] }, ...]
// DE POSITIEWISSELS VAN ÉÉN BLOK (Tim, 27-08-2026). Het kader onder het veld toonde enkel de gewone
// wissels; wie tijdens een kwart van plek veranderde, stond alleen in de tijdlijn bij "alle
// gebeurtenissen". Dat is óók een wissel, en ze hoort dus onder hetzelfde diagram te staan.
// Gegroepeerd per SPEELMINUUT, net als de wissels hierboven en net als de tijdlijn (groepeerPosSwaps):
// twee verschuivingen die je vlak na elkaar intikt, zijn samen één herschikking. Per groep tonen we
// het EINDpunt van elke speler (posSwapReeksTekst) en niet de losse ruilen — een tussenstand die
// nooit op het veld gestaan heeft, verwart alleen maar.
// Een verhuizing naar een lege plek heeft geen tegenpartij en valt buiten die berekening; die krijgt
// een eigen regeltje "naam → plek".
// `pijl`: op het scherm een echt pijltje, in de PDF "->" — de PDF-fonts (WinAnsi) hebben geen
// pijlglief en zouden er een vraagteken van maken. Zelfde reden als bij de wisselpijltjes, die daar
// getekend worden i.p.v. getypt.
function periodPosSwapList(m, qNum, pijl) {
  pijl = pijl || '→';
  if (!qNum) return [];
  const events = (m.events || [])
    .filter(e => e.type === 'posSwap' && e.quarterNum === qNum && !e.atBreak && e.pA)
    .sort((a, b) => (a.gameTimeMs || 0) - (b.gameTimeMs || 0));
  if (!events.length) return [];
  const rijen = [];
  for (const e of events) {
    const min = eventMinTijd(e, m);
    const laatste = rijen[rijen.length - 1];
    if (laatste && laatste.min === min) laatste.events.push(e);
    else rijen.push({ min, events: [e] });
  }
  return rijen.map(r => {
    const ruilen = r.events.filter(e => e.pB);
    const verhuizingen = r.events.filter(e => !e.pB);
    const stukken = [];
    if (ruilen.length) stukken.push(posSwapReeksTekst(m, ruilen, pijl));
    for (const e of verhuizingen) {
      const plek = e.naarPlek ? matchGridLabel(m, e.naarPlek) : (e.posA && e.posA.posNum ? String(e.posA.posNum) : '');
      stukken.push(`${fieldName(m, e.pA)} ${pijl} ${plek}`.trim());
    }
    return { min: r.min, ms: r.events[0].gameTimeMs || 0, tekst: stukken.filter(Boolean).join(' · ') };
  }).filter(r => r.tekst);
}
function periodSubList(m, qNum) {
  if (!qNum) return [];
  const rijen = [];
  (m.events || [])
    // EENZIJDIGE WISSELS HOREN ER OOK IN (audit 25-08-2026). De filter eiste playerOutId ÉN
    // playerInId, maar sinds v0.49.0 kan iemand erbij komen zonder dat er iemand af gaat (en
    // omgekeerd). Zo'n speler stond nergens in de opstellingssectie: niet op het diagram (dat toont
    // de start), niet in dit kader en niet op de bankregel — enkel in de tijdlijn. Nu staat er "—"
    // aan de kant die leeg is.
    .filter(e => e.type === 'substitution' && e.quarterNum === qNum && !e.atBreak && (e.playerOutId || e.playerInId))
    .sort((a, b) => (a.gameTimeMs || 0) - (b.gameTimeMs || 0))
    .forEach(e => {
      const min = eventMinTijd(e, m);
      const uitNaam = e.playerOutId ? fieldName(m, e.playerOutId) : '—';
      const inNaam = e.playerInId ? fieldName(m, e.playerInId) : '—';
      // Gesorteerd op tijd, dus wissels met dezelfde minuut staan naast elkaar in de lijst.
      const laatste = rijen[rijen.length - 1];
      if (laatste && laatste.min === min) {
        laatste.out.push(uitNaam);
        laatste.in.push(inNaam);
      } else {
        rijen.push({ min, ms: e.gameTimeMs || 0, out: [uitNaam], in: [inNaam] });
      }
    });
  return rijen;
}
// Wie in de selectie zat maar tijdens die periode geen minuut op het veld stond (dus ook niet
// inviel). Wordt onder het velddiagram getoond, zodat de bank per deel zichtbaar is.
// De kaarten die in dit deel aan een EIGEN speler gegeven zijn (Tim, 01-10-2026). Ze stonden tot nu
// enkel in de tijdlijn, in de statistieken en in de spelerstabel van de PDF — nergens bij de
// opstelling, terwijl je net daar kijkt als je wil weten waarom iemand eruit ging.
//
// BEWUST IN DIT KADER EN NIET BIJ EEN SHIRTJE (Tims keuze). Het diagram toont de stand bij de START
// van een deel; een invaller die in dit kwart inkwam en geel kreeg, staat daar helemaal niet op. Een
// kaartje bij een shirtje zou hem dus overslaan, terwijl deze regel voor élke speler werkt. Kaartjes
// bij de bollen hebben trouwens ooit bestaan en zijn er om dezelfde reden uitgehaald — zie pitchDot.
//
// De tegenstander hoort hier niet: dit kader staat onder ÓNZE opstelling, bij onze wissels. Zijn
// kaarten staan in de tijdlijn en in de wedstrijdstatistieken. Onze eigen staf hoort er wél bij —
// zie de uitleg vlak boven de functie.
// Een kaart zonder blokgegeven (die kan uit het wedstrijdblad van de bond komen wanneer er geen klok
// bij zat) valt hier buiten: ze hoort bij geen enkel deel. Bij zo'n wedstrijd is er doorgaans ook
// geen opstelling per deel, dus dit kader bestaat daar niet.
// EEN KAART VOOR DE TRAINER OF DE AFGEVAARDIGDE HOORT HIER OOK (Tim, 04-10-2026: "de gele kaart voor
// de trainer staat niet in de pdf onder het veldje, en ook niet op het scherm bij het velddiagram").
// Die kaarten (v1.99.5) zijn een EIGEN soort zonder speler-id, en de test hieronder keek op allebei:
// op soort én op "er hangt een speler aan". Ze vielen er dus langs twee kanten uit. Het kader is van
// één dag eerder dan de staf-kaart en is nooit meegegroeid.
// Ze dragen geen naam van een persoon — dat is bewust, zo'n kaart komt bij niemand op naam — dus er
// staat gewoon "Trainer" of "Afgevaardigde".
function periodCardList(m, qNum) {
  if (!qNum) return [];
  const staf = t => t === 'yellow_card_trainer' || t === 'red_card_trainer';
  const speler = t => t === 'yellow_card' || t === 'red_card';
  // De tweede gele die rood werd, staat ook hier niet apart — zie tweedeGeelIds in core.js.
  const op = tweedeGeelIds(m);
  return (m.events || [])
    .filter(e => e.quarterNum === qNum && !op.has(e.id) && (staf(e.type) || (speler(e.type) && e.playerId)))
    .sort((a, b) => (a.gameTimeMs || 0) - (b.gameTimeMs || 0))
    .map(e => ({
      min: e.atBreak ? 'rust' : eventMinTijd(e, m),
      ms: e.gameTimeMs || 0,
      rood: e.type === 'red_card' || e.type === 'red_card_trainer',
      tweede: isTweedeGeel(e),   // rood na twee keer geel — zie isTweedeGeel in core.js
      // Met de naam uit de wedstrijdinfo als die er is: "Jan Peeters (trainer)", anders "Trainer".
      naam: staf(e.type) ? stafLabel(e, m) : fieldName(m, e.playerId),
    }));
}
function periodBenchNames(m, qNum) {
  if (!qNum) return [];
  const onField = new Set(playersAtPeriodStart(m, qNum).map(p => p.id));
  (m.events || []).forEach(e => { if (e.type === 'substitution' && e.quarterNum === qNum && e.playerInId) onField.add(e.playerInId); });
  // Wie de wedstrijd vóór dit blok verliet, zit niet op de bank — hij is weg. Voordien stond zo
  // iemand hier bij élk volgend blok, omdat hij niet `absent` is (zie vertrokkenIds).
  const weg = vertrokkenIds(m, qNum);
  const dns = fieldDisplayNames(m.players || []);
  return (m.players || []).filter(p => !p.absent && !weg.has(p.id) && !onField.has(p.id))
    .map(p => dns.get(p.id) || _firstName(p.name || ''))
    .sort((a, b) => a.localeCompare(b, 'nl'));
}

// ---- Dezelfde drie lijstjes, maar uit het WEDSTRIJDPLAN (v2.12.1) ----
// Voor een wedstrijd die je afsloot met het vinkje "speelminuten volgens het plan": er is geen klok
// gelopen, dus er zijn geen events. De drie functies hierboven geven dan overal niets terug en elke
// bank zou er hetzelfde uitzien, ook na een geplande wissel. Deze drie vertrekken van het plan.
// Ze geven exact dezelfde vorm terug, zodat renderPitch en de PDF er niets van merken.
function planBankNamen(m, opVeld, qNum) {
  const op = new Set((opVeld || []).map(p => p.id));
  // Wie tijdens dit deel gepland invalt, zit niet op de bank — net als bij periodBenchNames.
  (m.plannedSubs || []).forEach(s => { if (s.quarterNum === qNum && s.inId) op.add(s.inId); });
  const dns = fieldDisplayNames(m.players || []);
  return (m.players || []).filter(p => !p.absent && magOpHetVeld(m, p) && !op.has(p.id))
    .map(p => dns.get(p.id) || _firstName(p.name || ''))
    .sort((a, b) => a.localeCompare(b, 'nl'));
}
// De richtminuut (vanafMin) is de minuut BINNEN het deel, net als bij een gewone wissel in het
// verslag. Staat er geen, dan een streepje: dat is eerlijker dan een verzonnen moment.
function planSubRijen(m, qNum) {
  if (!qNum) return [];
  return (m.plannedSubs || []).filter(s => s.quarterNum === qNum)
    .sort((a, b) => (a.vanafMin || 0) - (b.vanafMin || 0))
    .map(s => ({
      min: s.vanafMin ? `${s.vanafMin}'` : '—', ms: (s.vanafMin || 0) * 60000,
      out: [s.outId ? fieldName(m, s.outId) : '—'], in: [s.inId ? fieldName(m, s.inId) : '—'],
    }));
}
// planPosWisselsVanDeel woont in detail-pdf.js (dat later laadt) en levert kant-en-klare zinnen,
// netto doorgerekend. Enkel bij het tekenen aanroepen, nooit bij het inladen van dit bestand.
function planPosRijen(m, qNum) {
  if (!qNum) return [];
  return planPosWisselsVanDeel(m, qNum).map(tekst => ({ min: '—', ms: 0, tekst }));
}

// ===================== HOME =====================

// ===================== MAINTENANCE =====================

function renderMaintenance() {
  return `<div style="position:fixed;inset:0;z-index:9999;background:url('background_logo.jpg') center/cover no-repeat">
    <div style="position:absolute;inset:0;background:rgba(10,18,35,0.55)"></div>
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;text-align:center;padding:32px">
      <img src="logo_no_background.png" style="width:140px;height:140px;object-fit:contain">
      <div style="width:150px;height:3px;background:var(--grn);border-radius:2px"></div>
      <div>
        <div style="color:#fff;font-size:24px;font-weight:800;letter-spacing:2px;text-transform:uppercase">MatchDelegate</div>
        <div style="color:rgba(255,255,255,0.55);font-size:12px;font-weight:600;letter-spacing:3px;text-transform:uppercase;margin-top:6px">Manage &nbsp;•&nbsp; Track &nbsp;•&nbsp; Share</div>
      </div>
      <div style="margin-top:16px;color:rgba(255,255,255,0.65);font-size:14px;line-height:1.7;max-width:280px">We werken aan de app om jullie nog een betere gebruikservaring te garanderen.</div>
      <div style="color:rgba(255,255,255,0.85);font-size:15px;font-weight:600;max-width:280px">Even geduld. We zijn zo terug.</div>
    </div>
  </div>`;
}

async function toggleMaintenance() {
  if (!fbdb) return;
  const newVal = !maintenanceActive;
  // AANzetten sluit de app voor iedereen — alle ploegen, alle kijkers, ook een lopende wedstrijd.
  // Dat was de enige zware actie zonder drempel, terwijl één kijker verwijderen wél bevestiging
  // vraagt en een ploeg verwijderen zelfs het wachtwoord. UITzetten herstelt en blijft één tik.
  if (newVal) {
    showConfirm('Onderhoudsmodus aanzetten? De app wordt onmiddellijk onbruikbaar voor iedereen — alle ploegen en alle kijkers, ook tijdens een lopende wedstrijd.',
      () => doToggleMaintenance(true), 'Aanzetten', 'btn-red');
    return;
  }
  doToggleMaintenance(false);
}
async function doToggleMaintenance(newVal) {
  maintenanceActive = newVal;
  render();
  try {
    await fbdb.ref('maintenance/active').set(newVal);
  } catch(e) {
    maintenanceActive = !newVal;
    render();
    showToast('Onderhoudsmodus wijzigen mislukt, probeer opnieuw.', 'err');
    console.error('toggleMaintenance:', e);
  }
}
const views = {
  auth: renderAuth,
  guestjoin: renderGuestJoin,
  maintenance: renderMaintenance,
  teamselect: renderTeamSelect,
  home: () => {
    loadHome();
    setTimeout(updateCloudChip, 0);
    laadVlagVertraagd('home-content');
    // DE INHOUD BLIJFT STAAN BIJ EEN HERTEKENING (Tim, 04-10-2026, met een foto van de flits: het
    // scherm viel even terug op enkel de kopbalk en de voettekst).
    //
    // Een ploeg openen tekent dit scherm twee keer. De tweede keer verschilt de HTML wél — de
    // clubnaam in de kopbalk komt een tel later uit de cloud — dus de overslagregel in render()
    // grijpt terecht niet in. Maar dit vak werd leeg meegegeven, en loadHome vulde het pas daarna
    // opnieuw. Dat lege tussenbeeld is de flits.
    // Staat er al inhoud, dan gaat die mee in de nieuwe pagina: er verdwijnt niets meer, en
    // loadHome werkt ze daarna gewoon bij.
    const _oud = document.getElementById('home-content');
    const _bewaard = _oud ? _oud.innerHTML : '';
    const canSwitch = cloudReady && currentUser && activeTeamId && !isGuest;
    // Header toont de PLOEGnaam als hoofdtitel (zodat je weet in welke ploeg je zit) en de
    // clubnaam kleiner eronder (fase 2f; gedenormaliseerd zodat ook kijkers ze zien).
    const teamName = canSwitch ? esc(teamNames[activeTeamId] || 'Ploeg') : '';
    const clubName = canSwitch ? esc(activeClubName || '') : '';
    const kroon = (isOwner && !isGuest);   // zie de noot bij het kroontje hieronder
    // Is de ploegkeuze het startscherm (thuisDoel), dan is dit exact het huisje van de andere pagina's: dan ook als
    // huisje tonen (Tim, 30-11-2026). Is het ploegscherm het startscherm, dan wisselt de knop echt van ploeg.
    const naarStart = thuisDoel() === 'teamselect';
    const switchBtn = canSwitch
      ? (naarStart
        ? `<button class="hdr-knop wissel" onclick="go('teamselect')" title="Naar het startscherm" aria-label="Naar het startscherm">${icI(IC.home)}</button>`
        : `<button class="hdr-knop wissel" onclick="go('teamselect')" title="Van ploeg wisselen" aria-label="Van ploeg wisselen">${icI(IC.swap)}</button>`)
      : '';
    return `<div class="hdr hdr-home" style="display:flex;align-items:center;justify-content:space-between;gap:8px">
      <div style="display:flex;align-items:center;gap:8px;min-width:0;overflow:hidden">
        <img src="logo_no_background.png" class="hdr-crest" alt="MatchDelegate">
        ${teamName ? `<div style="flex:1 1 auto;min-width:0;overflow:hidden">
          <div class="hdr-club-name">${teamName}</div>
          ${clubName ? `<div class="hdr-club-sub">${clubName}</div>` : ''}
        </div>` : ''}
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
        ${switchBtn}
        ${/* HET KROONTJE VOOR DE EIGENAAR (Tim, 24-11-2026). Op 01-09-2026 was gemeten dat een vierde
             knop hier de ploegnaam van 49 naar 10 px kneep, en toen bleef het kroontje op het
             ploegkeuzescherm. Tim wil het toch als aparte knop, en zijn eigen telefoon is breed genoeg:
             hij vroeg uitdrukkelijk om GEEN inkorting (25-11-2026). Op een smalle telefoon (375 px) is de
             ploegnaam van de eigenaar daardoor afgekapt (gemeten: 10 van 49 px); dat is bewust aanvaard. */ ''}
        ${kroon ? `<span class="hdr-knop kroon" onclick="_beheerFrom='home';go('beheer')" title="App-beheer" aria-label="App-beheer">${icI(IC.crown)}</span>` : ''}
        <span id="cloud-chip" class="hdr-knop beheer" style="display:none" onclick="openCloudChip()"></span>
        <button class="hdr-knop tandwiel" onclick="_settingsFrom=view;go('settings')" title="Instellingen" aria-label="Instellingen">${icI(IC.gear)}</button>
      </div>
    </div>
      <div class="content" id="home-content">${_bewaard}</div>`;
  },
  matches: () => {
    // Bij het binnenkomen altijd op de huidige maand beginnen; bladeren binnen het scherm gaat
    // via loadMatches() en blijft dus wél bewaard.
    calMaand = null; calDag = null;
    loadMatches();
    return `<div class="hdr"><button class="back" onclick="terug('home')">‹</button><h1 id="matches-titel">${matchesTitelHtml()}</h1></div>
      <div class="content" id="matches-content"><div class="empty"><div class="ei">${IC.timer}</div><p>Laden...</p></div></div>`;
  },
  // renderHerstel woont in stats-settings.js, dat ná dit bestand geladen wordt — dus pas oplossen
  // bij de aanroep (zie de waarschuwing over dispatchtabellen in CLAUDE.md).
  livespeeldag: () => renderLiveSpeeldag(),
  herstel: () => renderHerstel(),
  teruggevonden: () => renderTeruggevonden(),
  setup: () => { refreshEmailVerified(); return renderSettings(true); },
  settings: () => { refreshEmailVerified(); return renderSettings(false); },
  handleiding: () => renderHandleiding(0),
  live: () => renderLive(),
  detail: () => renderDetail(),
  stats: () => { statsFilter = homeFilter; loadStats(); return `<div class="hdr"><button class="back" onclick="terug('home')">‹</button><h1>${icI(IC.chart)} Statistieken</h1></div><div class="content" id="stats-content"><div class="empty"><div class="ei">${IC.timer}</div></div></div>`; },
  playerDetail: () => { loadPlayerDetail(); return `<div class="hdr"><button class="back" onclick="playerDetailTerug()">‹</button><h1>${icI(IC.shirt)} Speler</h1></div><div class="content" id="player-detail-content"><div class="empty"><div class="ei">${IC.timer}</div></div></div>`; },
  playertransfer: renderPlayerTransfer,
  trainerCijfers: () => renderTrainerCijfers(),
  // Wordt bij de aanroep opgelost, niet bij het laden: renderImportCal woont in import-cal.js, dat
  // ná dit bestand geladen wordt (zie de waarschuwing over dispatchtabellen in CLAUDE.md).
  importcal: () => renderImportCal(),
  // Zelfde reden als hierboven: renderImportPsd woont in import-psd.js, dat ná dit bestand geladen
  // wordt (zie de waarschuwing over dispatchtabellen in CLAUDE.md).
  importpsd: () => renderImportPsd(),
  // Idem: renderImportVv woont in import-vv.js, dat als laatste geladen wordt.
  importvv: () => renderImportVv(),
};
let homeFilter = 'all';
// Herlaad het scherm waar je OP staat. De agenda heeft dezelfde ploegfilter, en die viel hier in de
// `else` en herlaadde dus het beginscherm — dat op zoek gaat naar zijn eigen blok, dat er niet is, en
// stil terugkeert. Gevolg: je koos een andere ploeg, de keuzelijst bleef op die ploeg staan alsof het
// gelukt was, en er veranderde niets (audit 23-08-2026). kalenderHerlaad() kent het onderscheid al.
// Van de melding op het beginscherm naar de volledige lijst van niet-afgesloten wedstrijden. Het
// filterteken op die lijst laat zien dat er gefilterd is (en zet het met één tik weer uit).
async function toonNietAfgesloten() {
  matchFilter = { ...MATCH_FILTER_LEEG, status: 'nietaf' };
  matchesWeergave = 'lijst';
  await go('matches');
}
function setHomeFilter(v) {
  // Van ploeg wisselen wist de wedstrijdfilter (Tim, 25-08-2026 — zie selectTeam). In lokale modus
  // wissel je van ploeg met déze keuzelijst en niet via selectTeam, dus hier hetzelfde: anders bleef
  // bv. "Niet afgesloten" aan staan terwijl je naar een andere ploeg kijkt. Kies je "Alle ploegen",
  // dan is dat ook een andere verzameling, dus ook dan opruimen.
  if (v !== homeFilter) matchFilter = { ...MATCH_FILTER_LEEG };
  homeFilter = v;
  if (view === 'matches') loadMatches();
  else loadHome();
}
// Eén wedstrijd-kaartje (gebruikt op het dashboard én in de volledige lijst).
// `opties.zonderStatus` laat de chip "Gepland" of "Gespeeld" weg (Tim, 29-11-2026), voor lijsten waar een kop
// erboven al zegt welke status ze hebben: de Wedstrijden-lijst en de kopjes op het ploegscherm. In de kalender
// (geen koppen) en bij tornooiwedstrijden blijft hij staan; ook Live, Geannuleerd en Niet afgesloten houden hun
// chip altijd. LET OP: nooit rechtstreeks `.map(matchItemHtml)` met opties rekenen, want map geeft de index als
// tweede argument; vandaar het strikte `=== true` en de aparte wrapper matchItemKopHtml.
function matchItemKopHtml(m) { return matchItemHtml(m, { zonderStatus: true }); }
function matchItemHtml(m, opties) {
  const st = m.status, af = matchCancelled(m);
  // Een geannuleerde wedstrijd heeft geen uitslag en dus geen verslag: ze opent in het
  // wedstrijdscherm, net als een geplande — daar staat ook de knop om het weer ongedaan te maken.
  const zonderScore = st === 'planned' || af;
  const target = st === 'live' ? 'live' : zonderScore ? 'prep' : 'detail';
  // VIJF TOESTANDEN (Tim, 23-08-2026). "Niet afgesloten" — datum voorbij, nooit afgewerkt — stond
  // hiervoor als een gewone geplande wedstrijd: oranje rand, badge "Gepland". Nu geel: dat leest als
  // "dit wacht op jou", terwijl grijs al van geannuleerd is ("dit gaat niet door"). Elke toestand
  // heeft nu zijn eigen kleur, en de kalenderstippen volgen dezelfde indeling.
  const nietAf = matchNietAfgesloten(m);
  const border = st === 'live' ? 'live-border' : af ? 'cancel-border' : nietAf ? 'open-border' : st === 'planned' ? 'plan-border' : '';
  const badge = st === 'live' ? `<span class="badge badge-live">${icI(IC.live)} Live</span>` : af ? `<span class="badge badge-cancel">${icI(IC.close)} Geannuleerd</span>` : nietAf ? `<span class="badge badge-open">${icI(IC.warn)} Niet afgesloten</span>` : st === 'planned' ? `<span class="badge badge-plan">${icI(IC.calendar)} Gepland</span>` : `<span class="badge badge-done">${icI(IC.done)} Gespeeld</span>`;
  // Bij een strafschoppenreeks blijft de wedstrijdscore staan zoals ze is, met de reeks eronder in
  // het klein — "1-1" met daaronder "pen. 4-5". Zo blijft de uitslag leesbaar als uitslag.
  // De score kleurt naar de uitslag (Tim, 28-08-2026): groen gewonnen, rood verloren, en bij een
  // gelijkspel blijft ze staan zoals ze was. Enkel bij een AFGESLOTEN wedstrijd: tijdens een live
  // wedstrijd is er nog geen uitslag om te kleuren, en zou de score bij elk doelpunt van kleur
  // wisselen. Geen kleur = geen style-attribuut, zodat mi-score gewoon het thema blijft volgen.
  const uitslagKleur = st === 'done' ? resultaatKleur(m) : '';
  // Op de tornooipagina (opties.zonderLocatie) staat het adres niet bij elke wedstrijd: het tornooi heeft het al in zijn infokaart,
  // en bij een geplande wedstrijd stond het als lange tekst rechts (Tim, 01-12-2026).
  const toonLoc = !(opties && opties.zonderLocatie === true);
  const right = zonderScore
    ? (toonLoc ? `<div style="text-align:right;font-size:13px;color:var(--txt2);font-weight:600">${m.location || ''}</div>` : '')
    : `<div style="text-align:right"><div class="mi-score"${uitslagKleur ? ` style="color:${uitslagKleur}"` : ''}>${scoreTxt(m)}</div>${toonShootout(m) ? `<div style="font-size:11px;color:var(--txt2);font-weight:700;white-space:nowrap">pen. ${esc(shootoutTxt(m))}</div>` : ''}</div>`;
  const sdata = `${m.opponent||''} ${m.teamName||''} ${m.subteam||''} ${m.location||''} ${m.competition||''} ${matchWhen(m)}`.toLowerCase();
  const ownLabel = esc(tName(m)) + (m.subteam ? ` (${esc(m.subteam)})` : '');
  // MAG WIE HIER KIJKT DEZE RIJ OPENEN? Zie matchOpenbaarVoorMij in core.js. Sinds v2.4.0 mag een
  // kijker élke wedstrijd openen die in zijn lijst staat — een geplande toont hem enkel de
  // wedstrijdgegevens (Tim, 10-10-2026). Wat overblijft is het gordijn: verborgen voor alle kijkers,
  // of geblokkeerd voor déze kijker. Zo'n wedstrijd staat niet in de lijst, dus deze tak is in de
  // praktijk onbereikbaar — ze blijft staan als bretel naast de gordel.
  // Dit is de ENIGE plek waar een wedstrijdrij een onclick krijgt (lijst, beginscherm, agenda en
  // kalender gebruiken allemaal deze functie), dus hier is het ook de enige plek waar het moet.
  const magOpen = matchOpenbaarVoorMij(m);
  const klik = doel => magOpen
    ? `onclick="go('${doel}','${m.id}')"`
    : `onclick="showToast('Deze wedstrijd is niet beschikbaar.','err')"`;
  // De cursor apart, want de rijen hieronder hebben hun eigen style-attribuut: twee keer `style` op
  // één element betekent dat de browser het tweede negeert.
  const cursor = magOpen ? '' : 'cursor:default;';
  // Het label voor de beheerder bij een wedstrijd die hij voor kijkers verborgen heeft.
  const verborgenBadge = matchVerborgenVoorKijkers(m)
    ? `<span class="badge badge-cancel">${icI(IC.eyeOff)} Niet voor kijkers</span>` : '';
  // Fase en terrein, enkel op de tornooipagina. Bij een poulewedstrijd volstaat het terrein: het kopje erboven zegt de fase al.
  const faseTerrein = (opties && opties.faseTerrein === true) ? [trnFaseGroep(m) === 'eind' ? trnFaseNaam(m) : '', terreinTxt(m)].filter(Boolean).join(' · ') : '';
  if (st === 'live') {
    const qNum = m.quarters ? m.quarters.length : 0;
    // Welk deel er loopt staat op een eigen regeltje onder "LIVE". Stond het ernaast, dan botste
    // "LIVE · KWART 1" op een telefoon tegen de eerste ploegnaam — er is op één regel geen plaats voor
    // een status, twee ploegnamen én de score. Zo blijft de linkerkolom kort en houdt de score zijn
    // plaats rechts. Weglaten was geen optie: op een tornooidag wil je net zien welk blok loopt.
    return `<div class="match-item live-border" data-s="${esc(sdata)}" ${klik('live')} style="${cursor}padding:14px 16px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%">
        <div style="flex-shrink:0">
          <div style="display:flex;align-items:center;gap:6px;white-space:nowrap">
            <span class="live-pulse-dot"></span>
            <span style="font-size:12px;font-weight:700;color:var(--rd);text-transform:uppercase;letter-spacing:.5px">Live</span>
          </div>
          ${qNum > 0 ? `<div style="font-size:11px;color:var(--txt2);font-weight:600;margin-top:2px;white-space:nowrap">${esc(pSing(m))} ${qNum}</div>` : ''}
        </div>
        <div style="display:flex;align-items:center;gap:7px;min-width:0">
          <span style="font-size:15px;font-weight:700">${isAway(m)?esc(m.opponent):ownLabel}</span>
          <span style="font-size:24px;font-weight:800;letter-spacing:3px">${scoreHtml(m,'')}</span>
          <span style="font-size:15px;font-weight:700">${isAway(m)?ownLabel:esc(m.opponent)}</span>
        </div>
      </div>
      ${faseTerrein ? `<div class="mi-date" style="font-weight:700;margin-top:6px">${esc(faseTerrein)}</div>` : ''}
    </div>`;
  }
  // De vorm blijft in TWEE chips ("8v8" en "4 × 15'"): samenvoegen was geprobeerd en op 29-11-2026 op Tims verzoek
  // teruggedraaid.
  const vormChip = `<span class="badge badge-type">${m.matchType||''}</span>${m.numQuarters&&m.quarterDuration?`<span class="badge badge-type">${m.numQuarters} × ${m.quarterDuration}'</span>`:''}`;
  // DE SELECTIE STAAT OP HET KAARTJE (Tim, 15-12-2026): een geplande wedstrijd waarvoor de selectie al is
  // ingegeven, maar nog geen opstelling, zag er hetzelfde uit als eentje zonder. Nu staat er "Selectie · 12",
  // en "Opstelling" zodra die er ook is. Enkel bij een geplande, niet-geannuleerde wedstrijd.
  const selChip = (st === 'planned' && !af && heeftSelectie(m))
    ? `<span class="badge badge-type">${icI(IC.players)} ${heeftOpstelling(m) ? 'Opstelling' : 'Selectie'} · ${m.players.filter(p => !p.absent).length}</span>` : '';
  const statusWeg = !!(opties && opties.zonderStatus === true) && !af && !nietAf && (st === 'planned' || st === 'done');
  return `<div class="match-item ${border}" data-s="${esc(sdata)}" ${klik(target)} style="${cursor}">
    <div class="mi-info">
      <div class="mi-opp">${esc(m.opponent)}</div>
      <div class="mi-date">${m.teamName?'<b>'+esc(m.teamName)+(m.subteam?' ('+esc(m.subteam)+')':'')+'</b> · ':''}${matchWhen(m)}${!zonderScore&&m.location&&toonLoc?' · '+esc(m.location):''}${af&&m.cancelReason?' · '+esc(m.cancelReason):''}</div>
      ${faseTerrein ? `<div class="mi-date" style="font-weight:700;margin-bottom:4px">${esc(faseTerrein)}</div>` : ''}
      ${/* De SOORT wedstrijd hoort hier bij: op een kaartje zag je wel "Gepland" en "5v5", maar niet
           of het om competitie, beker of een oefenmatch ging — net wat bepaalt hoe zwaar ze weegt.
           Vrije tekst, dus we tonen wat er staat (ook een eigen soort via "Andere…"); leeg = niets. */ ''}
      ${statusWeg ? '' : badge}${verborgenBadge}${selChip}${forfaitVan(m) ? `<span class="badge badge-forfait">${icI(IC.warn)} Forfait: ${esc(forfaitNaam(m))}</span>` : ''}${(m.competition && !(opties && opties.zonderSoort === true)) ? `<span class="badge badge-kind">${esc(m.competition)}</span>` : ''}${vormChip}
    </div>${right}</div>`;
}
// HOME = dashboard: tegels + komende wedstrijd (filterbaar per ploeg) + recent.
// "LADEN…" PAS TONEN ALS HET ÉCHT EVEN DUURT (Tim, 04-10-2026: "ik zie nog kortstondig een laden
// flits bij het openen of terugkeren naar een ploeg. Maar is zeer kort en daarom ambetant omdat het
// flitst"). Het scherm zette dat vakje meteen neer en loadHome verving het; de wedstrijden staan
// lokaal, dus dat gebeurde doorgaans binnen een paar honderdsten — net lang genoeg om te zien
// opflitsen en weer verdwijnen.
// Nu blijft het vak leeg en komt de melding er pas als er na een vijfde van een seconde nog niets
// staat. Dat is traag genoeg om niet te flitsen en snel genoeg om niet als een leeg scherm te lezen.
// Is het scherm intussen verlaten, dan bestaat het vak niet meer en gebeurt er niets.
// HETZELFDE VAK NIET OPNIEUW OPBOUWEN (Tim, 04-10-2026: "nog steeds flits" — "enkel bij openen
// ploeg; terugkeren van wedstrijd naar ploeg doet het niet").
//
// Dat verschil wees de weg. Terugkeren tekent het startscherm één keer. Een ploeg ÓPENEN start ook
// de luisteraars opnieuw (zie selectTeam → cloudListen), en hun eerste momentopname laat loadHome
// een tweede keer draaien. Dat leverde dezelfde tegels op, maar `innerHTML` vervangen bouwt het vak
// wél helemaal opnieuw op — en dat is de flits.
//
// Het merkje staat op het ELEMENT en niet in een losse variabele: vervangt render() de hele pagina,
// dan is dit een nieuw element zonder merkje en wordt er gewoon getekend. Vergelijken met
// `el.innerHTML` zou niet werken — de browser schrijft die terug in zijn eigen vorm, dus die tekst
// is nooit exact wat we er insteken.
function zetInhoud(el, html) {
  if (!el) return;
  if (el.__html === html) return;
  el.__html = html;
  el.innerHTML = html;
}
function laadVlagVertraagd(id, tekst) {
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el && !el.innerHTML.trim()) {
      el.innerHTML = `<div class="empty"><div class="ei">${IC.timer}</div><p>${tekst || 'Laden...'}</p></div>`;
    }
  }, 200);
}
async function loadHome() {
  // `matchZichtbaarVoorMij` (core.js): een geplande wedstrijd die de beheerder voor kijkers verborgen
  // heeft, hoort bij een kijker nergens op dit scherm te staan — ook niet in de tellers van de tegels.
  const all = (await dbAll()).filter(matchZichtbaarVoorMij);
  const el = document.getElementById('home-content');
  if (!el) return;
  const looseMatches = all.filter(m => !m.tournamentId);
  const rosters = getTeamsV2();
  const teamCount = rosters.length;
  const playerCount = rosters.reduce((n, t) => n + ((t.players || []).length), 0);
  // `trnZichtbaar`: een tornooi in concept hoort niet mee te tellen voor wie het niet mag zien —
  // anders staat er "3 tornooien" op de tegel en vind je er maar twee in de lijst (zie core.js).
  const trnCount = getTournaments().filter(trnZichtbaar).length;
  // In de cloud toont elke ploeg zijn eigen spelers; van ploeg wisselen gaat via de ⇄-knop bovenaan.
  // De tegel heet "Ploeg" en niet "Spelers": erachter zitten ook de trainers, de ploegverantwoordelijken
  // en de standaardinstellingen voor een nieuwe wedstrijd. Het getal eronder blijft wél het aantal
  // spelers — dat is de nuttigste teller om vanaf het startscherm te zien.
  const teamTile = cloudReady
    ? `<button class="tile" onclick="openSquad()"><span class="tile-fi ic-i" aria-hidden="true">${IC.shirt}</span><span class="tl">Ploeg</span><span class="tc">${rosterReady() ? `${playerCount} ${playerCount===1?'speler':'spelers'}` : 'laden…'}</span></button>`
    : `<button class="tile" onclick="go('teams')"><span class="tile-fi ic-i" aria-hidden="true">${IC.shirt}</span><span class="tl">Ploegen</span><span class="tc">${teamCount} ${teamCount===1?'ploeg':'ploegen'}</span></button>`;
  const teams = [...new Set(looseMatches.map(m => m.teamName).filter(Boolean))].sort();
  // In de cloud kan de lokale cache (tijdelijk, of na een teamwissel) wedstrijden van een
  // andere ploeg bevatten — altijd filteren op de naam van de actieve ploeg i.p.v. te
  // vertrouwen op "de cache bevat toch enkel deze ploeg". Als de naam nog niet gekend is
  // (bv. meteen na een refresh, vóór selectTeam()'s achtergrond-fetch klaar is) NOOIT
  // terugvallen op 'all' (ongefilterd) — dat toonde ooit even een andere ploeg's wedstrijd.
  if (cloudReady) homeFilter = teamNames[activeTeamId] || UNKNOWN_TEAM_FILTER;
  else if (homeFilter !== 'all' && !teams.includes(homeFilter)) homeFilter = 'all';
  // Zelfde filter toepassen als de wedstrijdenlijst zelf (loadMatches) — anders telt de
  // tegel hier alles wat lokaal gecached staat, incl. een andere ploeg op dit toestel.
  const tileMatches = homeFilter === 'all' ? looseMatches : looseMatches.filter(m => m.teamName === homeFilter);
  // Een gast mag enkel home/live/instellingen/handleiding openen (GUEST_ALLOWED_VIEWS), dus élke
  // tegel hier was voor hem een dode knop: tikken bracht hem via go() gewoon terug op home. De
  // gastbanner zegt al waar hij aan toe is ("enkel live wedstrijden volgen").
  // Een trainer die ook een kind volgt heeft twee brede tegels: die komen dan naast elkaar op halve breedte
  // in plaats van twee volle rijen onder elkaar. Met één van de twee blijft die tegel over de volle breedte.
  const beideTegels = !isGuest && !!mijnSpelerTegelHtml() && !!trainerTegelHtml();
  const tiles = isGuest ? '' : `<div class="home-tiles" style="grid-template-columns:1fr 1fr">
    <button class="tile" onclick="go('matches')"><span class="tile-fi ic-i" aria-hidden="true">${IC.ball}</span><span class="tl">Agenda</span><span class="tc">${tileMatches.length} ${tileMatches.length === 1 ? 'wedstrijd' : 'wedstrijden'}</span></button>
    ${teamTile}
    <button class="tile" onclick="go('tournaments')"><span class="tile-fi ic-i" aria-hidden="true">${IC.medal}</span><span class="tl">Tornooien</span><span class="tc">${trnCount} ${trnCount===1?'tornooi':'tornooien'}</span></button>
    <button class="tile" onclick="go('stats')"><span class="tile-fi ic-i" aria-hidden="true">${IC.chart}</span><span class="tl">Statistieken</span><span class="tc">bekijk</span></button>
    ${/* MIJN SPELER (v1.72.0) — enkel voor een kijker die aan een speler gekoppeld is, dus in de
          praktijk een ouder. Bij één kind staat zijn naam op de tegel en kom je met één tik op zijn
          pagina; bij meer kinderen opent er een keuzelijstje. Een beheerder krijgt deze tegel niet:
          die bereikt elke speler al via de statistieken. Zie mijnSpelerIds in core.js. */ ''}
    ${mijnSpelerTegelHtml(beideTegels)}
    ${/* MIJN TRAINERSCIJFERS (21-11-2026) — enkel voor een account dat door de eigenaar of een
          clubbeheerder aan een trainersnaam gekoppeld werd. Zie mijnTrainerNamen in core.js. */ ''}
    ${trainerTegelHtml(beideTegels)}
    ${/* GEEN AGENDATEGEL MEER (v3.0.105, Tim 12-12-2026): de kalender bij Wedstrijden toont nu ook de tornooien en heeft de knop "Zet in mijn agenda". */ ''}
  </div>`;
  // EEN EERLIJKE STATUS (Tims keuze, 25-08-2026). Deze banner keek enkel naar navigator.onLine —
  // "heeft dit toestel een netwerkverbinding?" — terwijl het bolletje op het wedstrijdscherm de
  // échte vraag stelt: komt mijn werk aan bij de databank (fbConnected, uit .info/connected). Op de
  // wifi van een kantine die je niet doorlaat, of op 4G die wegvalt, zeggen die twee iets anders:
  // het startscherm bleef stil terwijl het bolletje al op grijs stond. Nu telt élk signaal dat er
  // iets mis is — dat is de kant waarnaar je in twijfel moet afronden.
  // MAAR NIET BIJ ELKE HIK (v1.9.4, Tim meldde dat hij "nogal veel" offline te zien kreeg).
  // `.info/connected` valt ook weg bij een onderbreking van één seconde, waarna Firebase zichzelf
  // herstelt — en dan stond deze balk er telkens even. Daarom `fbOfflineBevestigd`: die gaat pas aan
  // als er een aantal seconden écht iets mis is (zie _offlineHerzie in core.js).
  // HIER STAAT BEWUST GEEN `navigator.onLine` MEER (29-08-2026). Dat signaal werd hier rechtstreeks
  // uitgelezen en sloeg de wachttijd hierboven dus over: één hik van het toestel zette de balk
  // meteen aan. Tim meldde de klacht daarom opnieuw. Beide signalen lopen nu samen door
  // _offlineHerzie, en dat zet `fbOfflineBevestigd` — de enige bron die deze balk nog leest.
  const isOffline = offlineWithKnownCloudTeam()
    || (cloudReady && !!activeTeamId && fbOfflineBevestigd);
  const offlineBanner = !isOffline ? '' : (canManage()
    ? `<div class="viewer-banner" style="background:var(--org-pale,#fff3e0);color:#b45309;border-color:#fbbf24;margin-bottom:12px">${icI(IC.warn)} Je bent offline. Je kan gewoon verder werken — wijzigingen worden gesynchroniseerd zodra er terug verbinding is.</div>`
    : `<div class="viewer-banner" style="background:var(--rdp,#fee2e2);color:var(--rd,#dc2626);border-color:#fca5a5;margin-bottom:12px">${icI(IC.warn)} Je bent offline. Je ziet mogelijk verouderde gegevens tot de verbinding terugkeert.</div>`);
  if (!all.length && !teamCount) {
    // Kijkers/gasten kunnen zelf geen ploeg/wedstrijd aanmaken — geef hen geen instructie
    // die ze toch niet kunnen uitvoeren.
    const emptyMsg = canManage()
      ? `<p>Welkom! Maak eerst een <b>ploeg</b> aan.<br>Daarna kan je je eerste wedstrijd inplannen.</p>`
      : `<p>Er staat nog niets klaar voor deze ploeg.<br>Vraag de beheerder om een wedstrijd aan te maken.</p>`;
    // De tekst zei "tik dan +", maar in dit pad wordt die knop nooit getekend en staat er ook geen
    // knop om een ploeg te maken: de állereerste gebruiker kreeg dus een instructie die op dat scherm
    // niet uit te voeren was (audit 23-08-2026). Nu staat de handeling er die de tekst belooft.
    const startBtns = canManage()
      ? `<button class="btn btn-org" style="margin-top:12px" onclick="go('teams')">${icI(IC.players)} Ploeg aanmaken</button>`
      : '';
    zetInhoud(el, offlineBanner + mailNudgeHtml() + tiles + `<div class="empty"><div class="ei">${IC.players}</div>${emptyMsg}</div>${startBtns}`);
    return;
  }
  const guestBanner = isGuest
    ? `<div class="viewer-banner" style="background:var(--org-pale,#fff3e0);color:#b45309;border-color:#fbbf24;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:10px">
        <span>${icI(IC.eye)} Gastmodus · enkel live wedstrijden volgen</span>
        <button class="btn btn-gray btn-sm" style="white-space:nowrap" onclick="authDoSignOut()">Afmelden</button>
      </div>` : '';
  const welcomeKey = 'voetbal_viewer_welcomed_' + activeTeamId;
  const viewerWelcome = (!isGuest && !isAdmin && cloudReady && !localStorage.getItem(welcomeKey))
    ? `<div class="card" style="border-left:4px solid var(--grn);margin-bottom:16px">
        <div style="font-size:15px;font-weight:700;margin-bottom:6px">Welkom bij ${esc(getClubName() || 'de ploeg')}!</div>
        <p style="font-size:13px;color:var(--txt2);margin-bottom:10px">Je volgt deze ploeg live. Je kan wedstrijden en tornooien bekijken, de score en events live volgen, en de opstelling raadplegen.</p>
        <p style="font-size:12px;color:var(--txt2);margin-bottom:10px">${icI(IC.warn)} Er zijn nog geen pushmeldingen als de app gesloten is — houd de app open tijdens de wedstrijd om alles mee te volgen.</p>
        <button class="btn btn-green btn-sm" onclick="localStorage.setItem('${welcomeKey}','1');this.closest('.card').remove()">Begrepen</button>
      </div>` : '';
  const coAdminHint = (!isGuest && !isAdmin && cloudReady && activeTeamId)
    ? `<p style="font-size:12px;color:var(--txt2);margin-bottom:14px">Wil je <b>ploegbeheerder</b> worden van deze ploeg? Tik op de <b>Kijken</b>-knop rechtsboven en vraag het aan.</p>`
    : '';
  const filterBar = (!cloudReady && teams.length > 1) ? `<div class="filterbar">
    <select onchange="setHomeFilter(this.value)">
      <option value="all" ${homeFilter==='all'?'selected':''}>Alle ploegen</option>
      ${teams.map(t => `<option value="${esc(t)}" ${homeFilter===t?'selected':''}>${esc(t)}</option>`).join('')}
    </select></div>` : '';
  // Komende wedstrijden (live of gepland), gefilterd per ploeg, vroegste eerst.
  // Een geannuleerde wedstrijd hoort hier tot en met haar eigen dag bij: "die van zaterdag gaat niet
  // door" is nieuws zolang die zaterdag niet voorbij is, en anders zoek je op het startscherm naar
  // een wedstrijd die er plots niet meer staat. Ze verdwijnt wél zodra de dag om is — daarin
  // verschilt ze van een geplande wedstrijd, die bewust blijft staan (zo zie je dat je vergat ze te
  // starten). Ze sorteert gewoon op datum mee, dus ze staat waar ze hoort.
  // isoDagVan en niet toISOString: die laatste geeft de UTC-dag, dus tussen middernacht en 2 uur
  // 's nachts (zomertijd) zou een wedstrijd van gisteren nog als "vandaag" gelden.
  const vandaagISO = isoDagVan(new Date());
  // Een geplande wedstrijd waarvan de dag voorbij is, hoort hier niet meer bij — ook al staat ze nog
  // op 'planned' omdat ze nooit gestart of afgesloten werd. Die filter stond er wél op een
  // geannuleerde wedstrijd, maar niet op een gewone geplande: een vergeten wedstrijd van vorige maand
  // bleef zo bovenaan het startscherm staan als "eerstvolgende". Een wedstrijd zonder datum valt hier
  // dus ook weg; ze kan niet de eerstvolgende zijn en stond voordien juist vooraan (een lege datum
  // sorteert vóór alles). In de volledige wedstrijdenlijst blijven beide gewoon staan.
  // 'live' blijft zonder datumvoorwaarde: die wedstrijd wordt nú gespeeld en moet je kunnen openen.
  let upcoming = all.filter(m => m.status === 'live'
    || (m.status === 'planned' && !m.tournamentId && (m.date || '') >= vandaagISO)
    || (matchCancelled(m) && !m.tournamentId && (m.date || '') >= vandaagISO));
  if (homeFilter !== 'all') upcoming = upcoming.filter(m => m.teamName === homeFilter);
  // OP DEZELFDE DAG OP UUR (Tim, 08-12-2026: twee wedstrijden op zaterdag stonden in de verkeerde volgorde). Enkel op datum sorteren liet de volgorde
  // aan het toeval (de volgorde waarin de wedstrijden binnenkwamen). "9:00" krijgt een nulletje voor het sorteren, anders valt het na "10:00";
  // een wedstrijd zonder uur komt achteraan haar dag.
  const uurSleutel = uurSleutelVan;
  upcoming.sort((a, b) => {
    const r = (a.status === 'live' ? 0 : 1) - (b.status === 'live' ? 0 : 1); if (r) return r;
    const d = (a.date || '').localeCompare(b.date || ''); if (d) return d;
    const ua = uurSleutel(a), ub = uurSleutel(b);
    if (ua !== ub) return !ua ? 1 : !ub ? -1 : (ua < ub ? -1 : 1);
    return (a.createdAt || 0) - (b.createdAt || 0);
  });
  // De twee eerstvolgende: met één wedstrijd zie je wel wat er nu aankomt, maar niet of er dit
  // weekend nog iets volgt. Meer dan twee maakt van het startscherm een tweede wedstrijdenlijst.
  upcoming = upcoming.slice(0, 2);
  const upcomingHtml = upcoming.length ? upcoming.map(matchItemKopHtml).join('') : '';
  // Eerstvolgende tornooi
  // Een afgesloten tornooi hoort hier niet meer bij, ook al ligt de datum nog in de toekomst: het
  // is bewust opgeborgen. Zelfde regel als in de tornooilijst (zie tournamentClosed).
  let upcomingTrn = getTournaments().filter(t => trnZichtbaar(t) && !tournamentClosed(t) && (t.date || '') >= new Date().toISOString().split('T')[0]);
  if (homeFilter !== 'all') upcomingTrn = upcomingTrn.filter(t => { const team = teamById(t.teamId); return team && team.name === homeFilter; });
  upcomingTrn.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  upcomingTrn = upcomingTrn.slice(0, 1);
  const upcomingTrnHtml = upcomingTrn.length
    ? upcomingTrn.map(t => {
        const team = teamById(t.teamId);
        return `<div class="match-item plan-border" onclick="goTournament('${t.id}')">
          <div class="mi-info">
            <div class="mi-opp">${icI(IC.medal)} ${esc(t.name)}</div>
            <div class="mi-date">${team ? '<b>'+esc(team.name)+'</b>' : ''}${team && t.date ? ' · ' : ''}${t.date ? fmtDate(new Date(t.date+'T00:00:00').getTime()) : ''}</div>
            ${/* De locatie op een EIGEN regel (Tim, 29-11-2026), zodat een lang adres de datumregel niet afbreekt. */ ''}${t.location ? `<div class="mi-date">${esc(t.location)}</div>` : ''}
            ${/* Geen chip "Gepland": de kop "Eerstvolgende tornooi" zegt het al (Tim, 29-11-2026). */ ''}<span class="badge badge-kind">Tornooi</span>${t.matchType?`<span class="badge badge-type">${t.matchType}</span>`:''}
          </div>
        </div>`;
      }).join('')
    : '';
  // Laatst gespeelde wedstrijden (zelfde filter). Sorteren op WEDSTRIJDDATUM en niet op de volgorde
  // van dbAll (dat is aanmaakdatum, nieuwste eerst): sinds de kalenderimport bestaan er wedstrijden
  // die vandaag aangemaakt zijn maar over maanden gespeeld worden, en dan stond onder "laatst
  // gespeeld" de laatst ingelezen wedstrijd in plaats van de laatst gespeelde.
  let recent = looseMatches.filter(m => m.status === 'done');
  if (homeFilter !== 'all') recent = recent.filter(m => m.teamName === homeFilter);
  recent.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  recent = recent.slice(0, 2);
  const recentHtml = recent.length ? `<div class="sec">${icI(IC.history)} Laatst gespeeld</div>${recent.map(matchItemKopHtml).join('')}` : '';
  // GEEN "+ NIEUWE WEDSTRIJD" MEER OP HET PLOEGSCHERM (Tim, 29-11-2026: "dat zit al achter 'Wedstrijden'"). De knop
  // staat bovenaan het scherm Wedstrijden (zie nieuwBtn in loadMatches), samen met het inlezen van een kalender.
  const newBtn = '';
  const createTeamHint = '';
  if (isGuest) {
    // Op de actieve ploeg filteren (zoals de andere lijsten) — anders toont een gast alle
    // lokaal-gecachte live matches, ook van een andere ploeg die hij ooit via een gastlink volgde.
    let liveMatches = all.filter(m => m.status === 'live');
    if (homeFilter !== 'all') liveMatches = liveMatches.filter(m => m.teamName === homeFilter);
    const liveHtml = liveMatches.length
      ? liveMatches.map(matchItemHtml).join('')
      : `<div class="empty" style="padding:24px 0"><div class="ei">${IC.ball}</div><p>Geen live wedstrijden op dit moment.</p></div>`;
    zetInhoud(el, guestBanner + `<div class="sec">${icI(IC.ball)} Live wedstrijden</div>` + liveHtml);
    return;
  }
  // Vergeten-open-wedstrijd-melding: een live wedstrijd die niet afgesloten werd laat zijn klok op
  // wandkloktijd doorlopen, en de lijst hierboven is afgekapt — een vergeten wedstrijd 1 van een
  // tornooidag bleef dus volledig onzichtbaar.
  // looksForgotten() wacht een half uur na het voorziene einde, zodat een normale rust of een blok
  // dat wat uitloopt geen melding geeft.
  // WEL DE PLOEGFILTER, MET ÉÉN UITZONDERING (Tim, 27-09-2026: "bij ploeg A moet je geen melding
  // krijgen dat een wedstrijd loopt bij ploeg B — die wordt dan bijgehouden door anderen").
  //
  // Van v0.48.0 tot nu stonden deze twee meldingen bewust OVER ALLE PLOEGEN HEEN. De reden was echt:
  // op 22-08-2026 liep een wedstrijd een hele nacht door zonder dat ze ergens te zien was, omdat het
  // beginscherm op een andere ploeg stond. Maar wie dertien ploegen beheert, krijgt zo op élk
  // startscherm de wedstrijden van alle andere ploegen erbij — en een half uur over tijd is voor een
  // wedstrijd die gewoon nog bezig is geen nieuws voor wie er niet bij staat.
  //
  // Daarom nu: je eigen ploeg zoals altijd, en van een ándere ploeg enkel wanneer de klok ONMOGELIJK
  // lang loopt (absurdeKlokMs in live-match.js — drie keer de blokduur, of minstens een uur boven op
  // die duur). Dat is geen wedstrijd meer maar een vergissing, en daar kijkt niemand anders naar.
  // Het nachtgeval van 22-08 valt daar ruim binnen, dus dat vangnet blijft staan.
  // `typeof` erbij omdat live-match.js ná dit bestand geladen wordt; dit is een aanroep op het moment
  // van tekenen, dus dat komt goed — maar een oudere cache mag het startscherm niet doen struikelen.
  //
  // De tweede melding (klok stil) blijft puur je eigen ploeg: daar vertekent niets, het is enkel een
  // verslag dat nog afgewerkt moet worden. Dat is administratie van die ploeg.
  //
  // canLive, niet canManage (audit 24-08-2026): canManage sluit offline uit, dus precies langs de
  // lijn — waar de verbinding wegvalt — verdwenen de twee meldingen die een tikkende klok of een
  // vastzittende wedstrijd vindbaar maken. Je moest dan al ín die wedstrijd zitten om het te zien.
  const eigenPloeg = m => homeFilter === 'all' || m.teamName === homeFilter;
  const klokAbsurd = m => typeof absurdeKlokMs === 'function' && absurdeKlokMs(m) > 0;
  let forgotten = canLive() ? all.filter(m => looksForgotten(m) && (eigenPloeg(m) || klokAbsurd(m))) : [];
  // DE MELDING MAG ENKEL OP EEN LOKALE KOPIE STEUNEN ALS DE CLOUD HET BEVESTIGT (Tim, 08-11-2026: de
  // melding zei dat de klok van een wedstrijd van een andere ploeg nog liep, maar bij het openen stond
  // ze afgesloten). Dit scherm las enkel de kopie op dit toestel; die kan achterlopen op wat een ander
  // toestel afsloot. Daarom eerst de status en de blokken in de cloud nakijken; staat de wedstrijd daar
  // afgesloten of loopt haar klok niet, dan geen melding. Zonder verbinding (of bij een time-out) blijft
  // de melding staan: liever een overbodige dan een gemiste tikkende klok.
  if (forgotten.length && cloudReady && activeTeamId) {
    const nogLopend = await Promise.all(forgotten.map(m => cloudKlokLoopt(m)));
    forgotten = forgotten.filter((m, i) => nogLopend[i]);
  }
  // Live maar de klok staat stil: geen vertekende minuten, wel een wedstrijd die nog afgewerkt of
  // gedeblokkeerd moet worden (zie vastgelopenLive in live-match.js). Andere tekst, want "de klok
  // loopt door" zou hier gewoon niet waar zijn.
  const onafgewerkt = canLive() ? all.filter(m => looksUnfinished(m) && eigenPloeg(m)) : [];
  const openKnop = m => `<button class="btn btn-orgpale btn-sm" style="margin-top:8px;width:100%" onclick="go('live','${m.id}')">${esc(m.teamName || '')}${m.teamName ? ' · ' : ''}${esc(m.opponent || 'Wedstrijd')}${m.date ? ' · ' + fmtDate(new Date(m.date + 'T00:00:00').getTime()) : ''}</button>`;
  const forgottenBanner = (forgotten.length
    ? `<div class="nudge" style="margin-bottom:14px">${icI(IC.warn)} <b>${forgotten.length === 1 ? 'Eén wedstrijd loopt' : forgotten.length + ' wedstrijden lopen'} nog.</b> De klok tikt door, wat de speelminuten vertekent. Sluit ${forgotten.length === 1 ? 'ze' : 'ze allemaal'} af zodra je kan.
        ${forgotten.map(openKnop).join('')}
      </div>`
    : '') + (onafgewerkt.length
    ? `<div class="nudge" style="margin-bottom:14px">${icI(IC.warn)} <b>${onafgewerkt.length === 1 ? 'Eén wedstrijd staat' : onafgewerkt.length + ' wedstrijden staan'} nog open.</b> De klok staat stil, dus de speelminuten kloppen — ${onafgewerkt.length === 1 ? 'ze is' : 'ze zijn'} enkel nooit afgesloten.
        ${onafgewerkt.map(openKnop).join('')}
      </div>`
    : '');
  // Wedstrijden waarvan de dag voorbij is en die nooit afgesloten werden: nooit gestart (nog
  // 'planned') of gestart maar nooit beëindigd ('live'). Die stonden vóór v0.38.0 bij
  // "Eerstvolgende" — daar hoorden ze niet, maar ze mogen ook niet gewoon verdwijnen: er hangt een
  // verslag aan dat nog afgewerkt moet worden. Recentste eerst: die is het meest waarschijnlijk aan
  // de orde. Enkel voor wie de ploeg beheert — voor een kijker is dit administratie waar hij niets
  // aan kan doen. Staat een wedstrijd al in de banner hierboven (looksForgotten), dan laten we ze
  // hier weg: dezelfde wedstrijd twee keer op één scherm leest als twee problemen.
  // Deze berekening hoort ná `forgotten` te staan, anders is die variabele hier nog niet gekend.
  const inBanner = new Set([...forgotten, ...onafgewerkt].map(m => m.id));
  let openOud = canManage()
    ? looseMatches.filter(m => m.status !== 'done' && !matchCancelled(m)
        && (m.date || '') && m.date < vandaagISO && !inBanner.has(m.id))
    : [];
  if (homeFilter !== 'all') openOud = openOud.filter(m => m.teamName === homeFilter);
  openOud.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  // ÉÉN REGEL MET HET ECHTE AANTAL (Tim, 23-08-2026). Hier stonden de twee recentste kaartjes
  // (`slice(0, 2)`): je zag nooit hoeveel er in totaal open stonden, en met vijf openstaande
  // wedstrijden las dat als "er zijn er twee". Nu het volledige aantal, met een doorklik naar de
  // wedstrijdenlijst gefilterd op precies deze toestand — daar staat het filterteken erbij, dus je
  // ziet waarom die lijst korter is en je zet hem met één tik weer uit.
  // KLEIN EN UITKLAPBAAR (Tim, 24-08-2026). Dit blok stond altijd volledig open op het startscherm,
  // met uitleg én knop, terwijl het meestal iets is dat je al wéét. Dichtgeklapt is het één regel
  // met het aantal; wie wil weten wat hij ermee aan moet, tikt het open. En de uitleg noemt nu de
  // tweede weg: je hoeft zo'n wedstrijd niet alsnog live te volgen, enkel de uitslag ingeven mag ook
  // (de knop "Uitslag" op het wedstrijdscherm, of "Afsluiten als gespeeld zonder uitslag" onderaan).
  // ÉÉN WOORD: "uitslag" (Tim, 24-08-2026). De app gebruikte er drie door elkaar — uitslag,
  // resultaat en score. "Score" blijft alleen waar het over het cijfer zelf gaat (de info-rij, het
  // exportbestand); de uitslag van een wedstrijd heet overal uitslag.
  const openOudHtml = (() => {
    if (!openOud.length) return '';
    const een = openOud.length === 1;
    return `<details class="nudge nudge-fold" style="margin-bottom:12px">
      <summary>${icI(IC.warn)} <b>${openOud.length} ${een ? 'wedstrijd is' : 'wedstrijden zijn'} niet afgesloten</b></summary>
      <div class="nudge-body">${een ? 'Deze wedstrijd heeft' : 'Deze wedstrijden hebben'} nog geen uitslag. Open ze en tik op <b>'Uitslag ingeven'</b>: daar geef je de eindstand zelf in, of je sluit ze af <b>zonder uitslag</b>. Bij de bovenbouw kan je in plaats daarvan de <b>wedstrijdinfo ophalen</b> bij de bond — die staat onder <b>Bewerken</b>.
        <button class="btn btn-orgpale btn-sm" style="margin-top:10px;width:100%" onclick="toonNietAfgesloten()">${icI(IC.ball)} ${een ? 'Wedstrijd' : 'Wedstrijden'} bekijken</button>
      </div>
    </details>`;
  })();
  const matchSection = upcoming.length ? `<div class="sec">${icI(IC.calendar)} Eerstvolgende wedstrijd${upcoming.length > 1 ? 'en' : ''}</div>${upcomingHtml}` : '';
  const trnSection = upcomingTrn.length ? `<div class="sec">${icI(IC.medal)} Eerstvolgende tornooi</div>${upcomingTrnHtml}` : '';
  const noneSection = (!upcoming.length && !upcomingTrn.length)
    ? `<div class="empty" style="padding:16px"><div class="ei">${icI(IC.calendar)}</div><p style="margin:0;color:var(--txt2)">Geen geplande wedstrijden of tornooien${homeFilter!=='all'?' voor deze ploeg':''}.</p></div>`
    : '';
  // Discrete clubvoettekst (fase clublogo): klein clublogo + clubnaam onderaan de ploegpagina.
  const clubLogo = getActiveClubLogo();
  const clubFooter = (clubLogo || activeClubName)
    ? `<div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:28px 0 8px;opacity:.8">
        ${clubLogo ? `<img src="${clubLogo}" alt="" style="width:40px;height:40px;object-fit:contain">` : ''}
        ${activeClubName ? `<span style="font-size:13px;color:var(--txt2);font-weight:600">${esc(activeClubName)}</span>` : ''}
      </div>` : '';
  zetInhoud(el, offlineBanner + guestBanner + mailNudgeHtml() + viewerWelcome + forgottenBanner + tiles + createTeamHint + newBtn + filterBar + matchSection + noneSection + openOudHtml + recentHtml + trnSection + coAdminHint + clubFooter);
  // "Wat is er nieuw" bij een major-versie — hier en niet in init(), omdat de gebruiker op dit punt
  // écht binnen is (voorbij splash, aanmelden en setup). Eén keer per sessie proberen; de melding
  // zelf beslist of ze getoond wordt (zie toonNieuwAlsNodig in core.js).
  if (!_nieuwGetoond) { _nieuwGetoond = true; setTimeout(toonNieuwAlsNodig, 700); }
}
let _nieuwGetoond = false;
// WEDSTRIJDEN = volledige lijst met filter + zoeken.
// ----- Kalenderweergave van de wedstrijden -----
// De lijst blijft de standaard; de kalender is een tweede kijk op dezelfde wedstrijden, handig om
// te zien hoe een maand eruitziet. Enkel losse wedstrijden dus, net als de lijst hier: tornooien
// horen bij hun eigen scherm en zouden in dit blok misplaatst zijn.
let matchesWeergave = localStorage.getItem('voetbal_matches_weergave') === 'kalender' ? 'kalender' : 'lijst';
let calMaand = null;        // 'YYYY-MM' — null = huidige maand
let calDag = null;          // 'YYYY-MM-DD' van de aangetikte dag
const CAL_DAGEN = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
const CAL_MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni',
  'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

// De kop van het scherm volgt de weergave (v3.0.106): "Wedstrijden" in de lijst, "Agenda" in de kalender. De tegel op het ploegscherm heet "Agenda".
function matchesTitelHtml() { return matchesWeergave === 'kalender' ? `${icI(IC.calendar)} Agenda` : `${icI(IC.ball)} Wedstrijden`; }
function matchesTitelBijwerken() { const el = document.getElementById('matches-titel'); if (el) el.innerHTML = matchesTitelHtml(); }
function setMatchesWeergave(v) {
  matchesWeergave = v === 'kalender' ? 'kalender' : 'lijst';
  try { localStorage.setItem('voetbal_matches_weergave', matchesWeergave); } catch (e) {}
  matchesTitelBijwerken();
  loadMatches();
}
// ===================== FILTER OP DE WEDSTRIJDENLIJST =====================
// Vijf keuzes achter één knop (Tim, 23-08-2026). Bewust ALLEEN in de lijstweergave: in de kalender
// zie je per dag één stip, en een filter die daar stil wedstrijden wegneemt maakt van een lege dag
// een leugen. Zelfde afweging als bij de zoekbalk en het bulk-bewerken, die daar ook niet staan.
// Niet bewaard tussen sessies: een filter die je bij het openen van de app niet ziet staan, is de
// snelste manier om te denken dat er wedstrijden verdwenen zijn. De teller op de knop zegt tijdens
// het gebruiken hoeveel er actief zijn.
let matchFilter = { kind: 'all', status: 'all', seizoen: 'all', locatie: 'all', subteam: 'all' };
const MATCH_FILTER_LEEG = { kind: 'all', status: 'all', seizoen: 'all', locatie: 'all', subteam: 'all' };
function matchFilterAantal() { return Object.keys(MATCH_FILTER_LEEG).filter(k => matchFilter[k] !== 'all').length; }
function matchFilterPasToe(lijst) {
  return lijst.filter(m =>
    (matchFilter.kind === 'all' || matchKindOf(m) === matchFilter.kind)
    // 'nietaf' is geen echte status maar een toestand (datum voorbij, nooit afgewerkt) — zie
    // matchNietAfgesloten. Zo kan het beginscherm doorlinken naar precies díe wedstrijden, met het
    // filterteken erbij zodat je ziet waarom de lijst korter is.
    && (matchFilter.status === 'all' || (matchFilter.status === 'nietaf' ? matchNietAfgesloten(m) : m.status === matchFilter.status))
    && (matchFilter.seizoen === 'all' || seasonOf(m) === matchFilter.seizoen)
    && (matchFilter.locatie === 'all' || (m.location || '') === matchFilter.locatie)
    && (matchFilter.subteam === 'all' || (m.subteam || '') === matchFilter.subteam));
}
function setMatchFilterVeld(veld, waarde) {
  if (!(veld in MATCH_FILTER_LEEG)) return;
  matchFilter[veld] = waarde;
  loadMatches();
  modalMatchFilter();   // paneel blijft open: je zet er meestal meer dan één achter elkaar
}
function wisMatchFilter() { matchFilter = { ...MATCH_FILTER_LEEG }; closeModal(); loadMatches(); }
// De actieve filters als kaartjes naast het filterteken — zelfde patroon als op de
// statistiekenpagina (Tim, 23-08-2026): het teken opent het paneel, de kaartjes zeggen waar je
// naar kijkt. Elk kaartje is zelf ook aantikbaar, want dat is waar je naartoe grijpt om het
// weer weg te halen.
const MATCH_FILTER_LABEL = {
  kind: v => v === 'other' ? 'Andere soort' : v,
  status: v => ({ planned: 'Gepland', nietaf: 'Niet afgesloten', live: 'Live', done: 'Gespeeld', cancelled: 'Geannuleerd' }[v] || v),
  locatie: v => v,
  seizoen: v => v,
  subteam: v => 'Ploeg ' + v,
};
function matchFilterChipsHtml() {
  return Object.keys(MATCH_FILTER_LEEG)
    // "Gespeeld" niet twee keer: daarvoor staat het vaste knopje hieronder al, en dat licht dan op.
    // Elke andere keuze op status (gepland, live, niet afgesloten, geannuleerd) krijgt wél zijn kaartje.
    .filter(k => matchFilter[k] !== 'all' && !(k === 'status' && matchFilter[k] === 'done'))
    .map(k => `<span class="start-chip on" onclick="modalMatchFilter()">${esc(MATCH_FILTER_LABEL[k](matchFilter[k]))}</span>`)
    .join('');
}
// SNELKNOP "GESPEELD" (Tim, 27-09-2026). De meest gevraagde filter stond drie tikken diep: paneel
// openen, status kiezen, sluiten. Nu staat ze als knopje naast het filterteken en schakelt ze met één
// tik aan en uit. Het is geen apart filter maar dezelfde status-keuze, dus het paneel, de teller en
// "Filter wissen" blijven vanzelf kloppen — en wie in het paneel "Gepland" kiest, ziet het knopje
// weer uitgaan.
function toggleGespeeldFilter() {
  matchFilter.status = (matchFilter.status === 'done') ? 'all' : 'done';
  loadMatches();
}
// De keuzes komen uit de wedstrijden zelf, niet uit een vaste lijst: een seizoen of ploeglabel dat
// niet voorkomt, hoort niet in het menu te staan. Enkel de soort toont ook de drie standaardwaarden,
// zodat je op "Beker" kan filteren voordat er één ingelezen is.
function matchFilterVelden(alle) {
  const seizoenen = [...new Set(alle.map(seasonOf))].sort().reverse();
  const subteams = [...new Set(alle.map(m => (m.subteam || '').trim()).filter(Boolean))].sort();
  const soorten = [...new Set([...MATCH_KINDS, ...alle.map(m => (m.competition || '').trim()).filter(Boolean)])];
  const velden = [
    { veld: 'kind', label: 'Soort wedstrijd', opties: [['all', 'Alle soorten'], ...soorten.map(s => [s, s])] },
    { veld: 'status', label: 'Status', opties: [['all', 'Alle'], ['planned', 'Gepland'], ['nietaf', 'Niet afgesloten'], ['live', 'Live'], ['done', 'Gespeeld'], ['cancelled', 'Geannuleerd']] },
    { veld: 'locatie', label: 'Thuis of uit', opties: [['all', 'Allebei'], ['Thuis', 'Thuis'], ['Uit', 'Uit']] },
  ];
  if (seizoenen.length > 1) velden.push({ veld: 'seizoen', label: 'Seizoen', opties: [['all', 'Alle seizoenen'], ...seizoenen.map(s => [s, s])] });
  if (subteams.length) velden.push({ veld: 'subteam', label: 'Ploeglabel', opties: [['all', 'Alle'], ...subteams.map(s => [s, s])] });
  return velden;
}
function modalMatchFilter() {
  const alle = (_matchFilterBron || []);
  const velden = matchFilterVelden(alle);
  const aantal = matchFilterPasToe(alle).length;
  const n = matchFilterAantal();
  openModal(`<h3>${icI(IC.search)} Filter</h3>
    ${velden.map(v => `<div class="fg"><label>${v.label}</label>
      <select onchange="setMatchFilterVeld('${v.veld}', this.value)">
        ${v.opties.map(([w, l]) => `<option value="${esc(w)}" ${matchFilter[v.veld] === w ? 'selected' : ''}>${esc(l)}</option>`).join('')}
      </select></div>`).join('')}
    <p style="text-align:center;font-size:13px;color:var(--txt2);margin:12px 0">${aantal} van de ${alle.length} ${alle.length === 1 ? 'wedstrijd' : 'wedstrijden'}${n ? '' : ' · geen filter actief'}</p>
    ${n ? `<button class="btn btn-pale" onclick="wisMatchFilter()">${icI(IC.close)} Filter wissen</button>` : ''}
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Sluiten</button>`);
}
// De lijst waarop het paneel zijn keuzes en tellingen baseert. Wordt door loadMatches gezet, zodat
// het paneel niet zelf de databank moet lezen (en dus niet async hoeft te zijn).
let _matchFilterBron = [];
// Dezelfde kalender staat in twee schermen; bladeren moet het scherm herladen waar je op staat.
function kalenderHerlaad() { loadMatches(); }
function calSchuif(delta) {
  const [j, m] = (calMaand || isoMaandVan(new Date())).split('-').map(Number);
  const d = new Date(j, m - 1 + delta, 1);
  calMaand = isoMaandVan(d);
  calDag = null;
  kalenderHerlaad();
}
function calKies(iso) { calDag = (calDag === iso) ? null : iso; kalenderHerlaad(); }
function isoMaandVan(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function isoDagVan(d) { return isoMaandVan(d) + '-' + String(d.getDate()).padStart(2, '0'); }

// Bouwt het maandrooster. `tornooien` is optioneel: het wedstrijdenscherm geeft er geen mee (daar
// horen ze niet thuis), de agenda wel. Zo blijft er één kalender om te onderhouden.
function renderKalender(matches, tornooien = []) {
  const vandaag = isoDagVan(new Date());
  if (!calMaand) calMaand = vandaag.slice(0, 7);
  const [jaar, maand] = calMaand.split('-').map(Number);

  const perDag = {};
  const voegToe = (datum, soort) => {
    if (!datum) return;
    (perDag[datum] = perDag[datum] || []).push(soort);
  };
  // Zelfde vijf toestanden als het wedstrijdkaartje (matchItemHtml), zodat een stip en een regel in de
  // lijst nooit iets anders beweren over dezelfde wedstrijd.
  matches.forEach(m => voegToe(m.date, m.status === 'live' ? 'live' : matchCancelled(m) ? 'cancel' : matchNietAfgesloten(m) ? 'open' : m.status === 'planned' ? 'plan' : 'done'));
  tornooien.forEach(t => voegToe(t.date, tournamentClosed(t) ? 'done' : 'plan'));

  // Maandag als eerste kolom (getDay() geeft zondag = 0).
  const eerste = new Date(jaar, maand - 1, 1);
  const voorloop = (eerste.getDay() + 6) % 7;
  const dagenInMaand = new Date(jaar, maand, 0).getDate();

  let cellen = '';
  for (let i = 0; i < voorloop; i++) cellen += '<div class="cal-cell leeg"></div>';
  for (let d = 1; d <= dagenInMaand; d++) {
    const iso = `${calMaand}-${String(d).padStart(2, '0')}`;
    // Eén stip per wedstrijd, niet per soort: twee wedstrijden op dezelfde dag hoor je te zien.
    // Meer dan vier past niet in een cel; dan valt de rest weg (de lijst eronder toont ze wel).
    const dots = (perDag[iso] || []).slice(0, 4).map(s => `<i class="cal-dot ${s}"></i>`).join('');
    const klas = ['cal-cell', iso === vandaag ? 'vandaag' : '', iso === calDag ? 'sel' : ''].filter(Boolean).join(' ');
    cellen += `<div class="${klas}" onclick="calKies('${iso}')">
      <span class="cal-num">${d}</span><span class="cal-dots">${dots}</span></div>`;
  }

  // Wat er onder de kalender komt: de gekozen dag, of anders de hele maand op volgorde.
  const inMaand = m => (m.date || '').startsWith(calMaand);
  const gekozen = calDag
    ? matches.filter(m => m.date === calDag)
    : matches.filter(inMaand).sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.time || '').localeCompare(b.time || ''));
  const trnGekozen = calDag
    ? tornooien.filter(t => t.date === calDag)
    : tornooien.filter(t => (t.date || '').startsWith(calMaand));
  const kop = calDag
    ? new Date(calDag + 'T00:00:00').toLocaleDateString('nl-BE', { weekday: 'long', day: 'numeric', month: 'long' })
    : `${CAL_MAANDEN[maand - 1]} ${jaar}`;
  // Een tornooi staat als één dagitem in de agenda; zijn eigen wedstrijden zitten in het tornooi
  // zelf en zouden die dag anders vol stippen zetten.
  // Een tornooi is geen geplande wedstrijd: het kaartje droeg de oranje rand en badge daarvan, ook
  // als het tornooi al afgesloten was. Nu de eigen tornooikleur (dezelfde als de stip hierboven en
  // de legende), met de status in een tweede badge — zelfde woordkeuze als het Tornooien-scherm.
  const trnItems = trnGekozen.map(t => {
    // Enkel écht afgesloten, niet "de datum is voorbij": een tornooi dat nog niet afgesloten is
    // hoort ook niet zo te heten (zie tournamentClosed).
    const af = tournamentClosed(t);
    return `<div class="match-item ${af ? '' : 'plan-border'}" onclick="goTournament('${t.id}')">
      <div class="mi-info"><div class="mi-opp">${esc(t.name || 'Tornooi')}</div>
      <div class="mi-date">${t.date ? fmtDate(new Date(t.date + 'T00:00:00').getTime()) : ''}${t.location ? ' · ' + esc(t.location) : ''}${af ? ' · afgesloten' : ''}</div>
      <span class="badge badge-trn">${icI(IC.medal)} Tornooi</span>${af ? `<span class="badge badge-done" style="margin-left:5px">${icI(IC.done)} Afgesloten</span>` : ''}</div></div>`;
  }).join('');
  const lijst = (trnItems + gekozen.map(matchItemHtml).join(''))
    || `<p style="color:var(--txt2);font-size:14px;text-align:center;padding:8px 0">Niets ${calDag ? 'op deze dag' : 'deze maand'}.</p>`;

  return `<div class="cal-nav">
      <button onclick="calSchuif(-1)" aria-label="Vorige maand">‹</button>
      <b>${CAL_MAANDEN[maand - 1]} ${jaar}</b>
      <button onclick="calSchuif(1)" aria-label="Volgende maand">›</button>
    </div>
    <div class="cal-grid">${CAL_DAGEN.map(d => `<div class="cal-dow">${d}</div>`).join('')}${cellen}</div>
    <div class="cal-legend">
      <span><i class="cal-dot plan"></i> gepland</span>
      <span><i class="cal-dot live"></i> live</span>
      <span><i class="cal-dot done"></i> gespeeld</span>
      ${/* Enkel wanneer er ook écht iets geannuleerd is — anders staat er een uitleg bij een stip die
           je nooit ziet. Zelfde regel als bij de tornooistip hiernaast. */ ''}
      ${matches.some(matchNietAfgesloten) ? '<span><i class="cal-dot open"></i> niet afgesloten</span>' : ''}
    ${matches.some(matchCancelled) ? '<span><i class="cal-dot cancel"></i> geannuleerd</span>' : ''}
    </div>
    <div class="sec">${esc(kop)}</div>
    ${lijst}`;
}

// De tornooien die in de kalender van de actieve ploeg horen (v3.0.105: de kalender bij Wedstrijden toont ze nu ook; de aparte Agenda is weg).
function kalenderTornooien(teams) {
  return getTournaments().filter(t => {
    if (!trnZichtbaar(t)) return false;   // tornooi in concept: niet op de agenda van een ander
    if (!cloudReady) return homeFilter === 'all' || (t.teamName || '') === homeFilter;
    return tournamentInActiveTeam(t);
  });
}
// De knop "Zet in mijn agenda (n)" boven de kalender; leeg als er niets komends is.
function agendaKnopHtml(list, trns) {
  _agendaLijst = list; _agendaTrns = trns;   // wat er nu op het scherm staat, voor het selectievenster
  const aantalKomend = agendaKomende(list).length + agendaKomendeTrn(trns).length;
  return aantalKomend ? `<div style="display:flex;justify-content:flex-end;margin:0 0 10px"><button class="btn btn-pale btn-sm" style="width:auto;margin:0" onclick="agendaExport()" title="Kies welke wedstrijden en tornooien naar je agenda gaan">${icI(IC.calendar)} Zet in mijn agenda (${aantalKomend})</button></div>` : '';
}
// ===================== ZET IN MIJN AGENDA (v3.0.8) =====================
// Tim, 28-11-2026: de geplande wedstrijden in de agenda van je telefoon. Een .ics-bestand dat de app zelf maakt, zonder
// server: je tikt, het toestel opent zijn agenda ("alle gebeurtenissen toevoegen"). EERLIJK OVER WAT HET IS: een
// EENMALIGE KOPIE. Een wedstrijd die later verschuift, verandert niet vanzelf in je agenda; daarvoor zou een
// abonnementslink nodig zijn, en die vraagt een server die de app niet heeft. Wie ze opnieuw downloadt, krijgt de
// nieuwe stand, en de wedstrijden hebben een vast id zodat de agenda ze bijwerkt in plaats van te dubbelen.
// De tijd staat als "zwevende" lokale tijd (zonder zone): de agenda toont hem op het uur dat erin staat, ook als je
// toestel in een andere tijdzone staat. Zonder uur wordt het een hele dag.
let _agendaLijst = [];
function agendaKomende(list) {
  const vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
  const sleutel = vandaag.getFullYear() * 10000 + (vandaag.getMonth() + 1) * 100 + vandaag.getDate();
  return (list || []).filter(m => m && m.status === 'planned' && !matchCancelled(m) && !m.tournamentId && /^\d{4}-\d{2}-\d{2}$/.test(m.date || '')
    && parseInt(m.date.replace(/-/g, ''), 10) >= sleutel)
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
}
function icsTekst(s) { return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
// Een regel mag niet langer dan 75 bytes zijn; langere worden gevouwen (volgende regel begint met een spatie).
function icsVouw(regel) {
  const enc = new TextEncoder(); const uit = []; let huidig = '', bytes = 0;
  for (const ch of regel) {
    const b = enc.encode(ch).length;
    if (bytes + b > (uit.length ? 74 : 75)) { uit.push(huidig); huidig = ch; bytes = b; } else { huidig += ch; bytes += b; }
  }
  uit.push(huidig);
  return uit.map((r, i) => (i ? ' ' : '') + r).join('\r\n');
}
function maakIcs(wedstrijden, kalenderNaam, tornooien) {
  const p2 = n => String(n).padStart(2, '0');
  const stamp = (() => { const d = new Date(); return `${d.getUTCFullYear()}${p2(d.getUTCMonth() + 1)}${p2(d.getUTCDate())}T${p2(d.getUTCHours())}${p2(d.getUTCMinutes())}${p2(d.getUTCSeconds())}Z`; })();
  const lokaal = d => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}T${p2(d.getHours())}${p2(d.getMinutes())}00`;
  const regels = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MatchDelegate//NL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsTekst(kalenderNaam || 'MatchDelegate')];
  for (const m of wedstrijden) {
    const eigen = tName(m) + (m.subteam ? ` (${m.subteam})` : ''), tegen = m.opponent || '';
    const samenvatting = (isAway(m) ? `${tegen} - ${eigen}` : `${eigen} - ${tegen}`).trim();
    const [j, mnd, dag] = m.date.split('-').map(Number);
    const n = (m.numQuarters !== undefined && m.numQuarters !== null) ? Number(m.numQuarters) : ((PERIOD_TYPES[m.periodKey] || {}).count || 4);
    const duur = Math.max(45, (n || 4) * (Number(m.quarterDuration) || 15));
    regels.push('BEGIN:VEVENT', 'UID:' + icsTekst(m.id) + '@matchdelegate', 'DTSTAMP:' + stamp);
    const uur = /^(\d{1,2}):(\d{2})$/.exec(m.time || '');
    if (uur) {
      const start = new Date(j, mnd - 1, dag, parseInt(uur[1], 10), parseInt(uur[2], 10));
      regels.push('DTSTART:' + lokaal(start), 'DTEND:' + lokaal(new Date(start.getTime() + duur * 60000)));
    } else {
      const volgende = new Date(j, mnd - 1, dag + 1);
      regels.push(`DTSTART;VALUE=DATE:${j}${p2(mnd)}${p2(dag)}`, `DTEND;VALUE=DATE:${volgende.getFullYear()}${p2(volgende.getMonth() + 1)}${p2(volgende.getDate())}`);
    }
    regels.push('SUMMARY:' + icsTekst(samenvatting));
    const plaats = [m.venue, isAway(m) ? m.location : ''].filter(Boolean).join(' · ');
    if (plaats) regels.push('LOCATION:' + icsTekst(plaats));
    const omschrijving = [isAway(m) ? 'Uit' : 'Thuis', m.competition, m.matchday ? 'Speeldag ' + m.matchday : '', m.jersey ? 'Truitjes: ' + m.jersey : ''].filter(Boolean).join(' · ');
    if (omschrijving) regels.push('DESCRIPTION:' + icsTekst(omschrijving));
    regels.push('END:VEVENT');
  }
  // Tornooien (v3.0.104): een hele dag, met de plaats. De uid is het id van het tornooi, zodat een nieuwe download het bijwerkt in plaats van dubbelt.
  for (const t of (tornooien || [])) {
    const [j, mnd, dag] = String(t.date).split('-').map(Number), volgende = new Date(j, mnd - 1, dag + 1);
    regels.push('BEGIN:VEVENT', 'UID:' + icsTekst(t.id) + '@matchdelegate', 'DTSTAMP:' + stamp,
      `DTSTART;VALUE=DATE:${j}${p2(mnd)}${p2(dag)}`, `DTEND;VALUE=DATE:${volgende.getFullYear()}${p2(volgende.getMonth() + 1)}${p2(volgende.getDate())}`,
      'SUMMARY:' + icsTekst('Tornooi: ' + (t.name || '')));
    if (t.location) regels.push('LOCATION:' + icsTekst(t.location));
    const ploeg = (cloudReady ? teamNames[activeTeamId] : '') || t.teamName || '';
    if (ploeg) regels.push('DESCRIPTION:' + icsTekst(ploeg));
    regels.push('END:VEVENT');
  }
  regels.push('END:VCALENDAR');
  return regels.map(icsVouw).join('\r\n') + '\r\n';
}
// KIEZEN WAT IN DE AGENDA KOMT (v3.0.104, Tim 12-12-2026: "je zou moeten kunnen selecteren welke je in de agenda wil plaatsen", met een filter op ploeglabel).
// "Zet in mijn agenda" opent nu een venster met elke komende wedstrijd en elk komend tornooi, met een vinkje. Alles staat standaard aan, dus wie
// niets wil kiezen tikt gewoon op de groene knop. Bovenaan staan snelle keuzes: Alles, één chip per ploeglabel (enkel als er meer dan één is) en
// Tornooien. Een label kiezen vinkt precies de wedstrijden van dat label aan (de tornooien blijven zoals ze stonden).
let _agendaTrns = [];
let _agKeuze = new Set();     // 'm:<id>' of 't:<id>'
let _agItems = [];            // [{ sleutel, soort: 'm'|'t', m|t, label }]
function agendaKomendeTrn(list) {
  const vandaag = isoDagVan(new Date());
  return (list || []).filter(t => t && !tournamentClosed(t) && /^\d{4}-\d{2}-\d{2}$/.test(t.date || '') && t.date >= vandaag)
    .sort((a, b) => a.date.localeCompare(b.date));
}
function agendaExport() {
  const komend = agendaKomende(_agendaLijst), trns = agendaKomendeTrn(_agendaTrns);
  if (!komend.length && !trns.length) { showToast('Er zijn geen geplande wedstrijden of tornooien om toe te voegen.', 'err'); return; }
  _agItems = [
    ...komend.map(m => ({ sleutel: 'm:' + m.id, soort: 'm', m, label: m.subteam || '', datum: m.date, uur: m.time || '' })),
    ...trns.map(t => ({ sleutel: 't:' + t.id, soort: 't', t, label: '', datum: t.date, uur: '' })),
  ].sort((a, b) => (a.datum + a.uur).localeCompare(b.datum + b.uur));
  _agKeuze = new Set(_agItems.map(i => i.sleutel));
  agendaTekenKeuze();
}
function agendaTekenKeuze() {
  const labels = [...new Set(_agItems.filter(i => i.soort === 'm').map(i => i.label))].sort((a, b) => a.localeCompare(b, 'nl'));
  const heeftTrn = _agItems.some(i => i.soort === 't');
  const alleAan = _agItems.every(i => _agKeuze.has(i.sleutel));
  const aanLabel = l => { const rij = _agItems.filter(i => i.soort === 'm' && i.label === l); return rij.length && rij.every(i => _agKeuze.has(i.sleutel)) && _agItems.filter(i => i.soort === 'm' && i.label !== l).every(i => !_agKeuze.has(i.sleutel)); };
  const chip = (txt, aan, klik) => `<button type="button" class="btn ${aan ? 'btn-green' : 'btn-pale'} btn-sm" style="width:auto;margin:0" onclick="${klik}">${txt}</button>`;
  const chips = [chip('Alles', alleAan, 'agAlles()')]
    .concat(labels.length > 1 ? labels.map(l => chip(esc(l || 'Zonder label'), aanLabel(l), `agLabel(${JSON.stringify(l).replace(/"/g, '&quot;')})`)) : [])
    .concat(heeftTrn ? [chip(`${icI(IC.medal)} Tornooien`, _agItems.filter(i => i.soort === 't').every(i => _agKeuze.has(i.sleutel)), 'agTornooien()')] : []);
  const dagTxt = iso => new Date(iso + 'T00:00:00').toLocaleDateString('nl-BE', { weekday: 'short', day: 'numeric', month: 'short' });
  const rij = i => {
    const aan = _agKeuze.has(i.sleutel);
    const kop = i.soort === 'm' ? esc(i.m.opponent || '(geen tegenstander)') : `${esc(i.t.name || 'Tornooi')} <span style="color:var(--txt2);font-weight:400">(tornooi)</span>`;
    const sub = i.soort === 'm'
      ? [dagTxt(i.datum), i.uur, isAway(i.m) ? 'uit' : 'thuis', i.label].filter(Boolean).join(' · ')
      : [dagTxt(i.datum), i.t.location].filter(Boolean).join(' · ');
    return `<div class="stat-row" style="cursor:pointer;align-items:center;gap:10px" onclick="agTik('${jsq(i.sleutel)}')">
      <span style="width:20px;height:20px;border-radius:5px;border:1.5px solid ${aan ? 'var(--grn)' : 'var(--bdr)'};background:${aan ? 'var(--grn)' : 'transparent'};color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:13px">${aan ? '✓' : ''}</span>
      <span style="flex:1;min-width:0"><b style="font-weight:600">${kop}</b><small style="display:block;color:var(--txt2)">${esc(sub)}</small></span></div>`;
  };
  const n = _agKeuze.size;
  openModal(`<h3>${icI(IC.calendar)} Zet in mijn agenda</h3>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px">${chips.join('')}</div>
    <div style="max-height:42vh;overflow-y:auto">${_agItems.map(rij).join('')}</div>
    <p style="font-size:12px;color:var(--txt2);margin:8px 0 0">Het is een kopie van nu: een wedstrijd die later verschuift, verandert niet vanzelf in je agenda.</p>
    <button class="btn btn-green" style="margin-top:10px" onclick="agendaDoeExport()">${icI(IC.calendar)} ${n ? `Zet ${n} in mijn agenda` : 'Niets aangevinkt'}</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
function agTik(sleutel) { if (_agKeuze.has(sleutel)) _agKeuze.delete(sleutel); else _agKeuze.add(sleutel); agendaTekenKeuze(); }
function agAlles() {
  const alle = _agItems.every(i => _agKeuze.has(i.sleutel));
  _agKeuze = alle ? new Set() : new Set(_agItems.map(i => i.sleutel));   // nog eens tikken = alles uit
  agendaTekenKeuze();
}
function agLabel(l) {
  const trn = _agItems.filter(i => i.soort === 't' && _agKeuze.has(i.sleutel)).map(i => i.sleutel);
  _agKeuze = new Set([...trn, ..._agItems.filter(i => i.soort === 'm' && i.label === l).map(i => i.sleutel)]);
  agendaTekenKeuze();
}
function agTornooien() {
  const trn = _agItems.filter(i => i.soort === 't').map(i => i.sleutel);
  const alleAan = trn.every(s => _agKeuze.has(s));
  trn.forEach(s => { if (alleAan) _agKeuze.delete(s); else _agKeuze.add(s); });
  agendaTekenKeuze();
}
function agendaDoeExport() {
  const gekozen = _agItems.filter(i => _agKeuze.has(i.sleutel));
  if (!gekozen.length) { showToast('Vink eerst minstens één wedstrijd of tornooi aan.', 'err'); return; }
  const wedstrijden = gekozen.filter(i => i.soort === 'm').map(i => i.m), trns = gekozen.filter(i => i.soort === 't').map(i => i.t);
  const naam = (cloudReady ? teamNames[activeTeamId] : '') || (wedstrijden[0] ? tName(wedstrijden[0]) : '') || 'wedstrijden';
  const tekst = maakIcs(wedstrijden, naam + ' — wedstrijden', trns);
  const bestand = 'wedstrijden-' + String(naam).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.ics';
  const blob = new Blob([tekst], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = bestand; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  closeModal();
  showToast(`${gekozen.length} ${gekozen.length === 1 ? 'item' : 'items'} klaar voor je agenda. Het is een kopie van nu.`, 'ok');
}

// ===================== MEERDERE WEDSTRIJDEN TEGELIJK AANPASSEN =====================
// Aanleiding: na een kalenderimport staan tientallen wedstrijden op ploeg-label "B" terwijl het
// "Zwart" moet zijn. Eén voor één is dat tientallen keren hetzelfde klikken.
// Twee grenzen, bewust:
//  1. Enkel velden waar niets van afhangt. De ploeg, de tegenstander, de datum, het uur, thuis/uit en
//     alles rond selectie, opstelling, plan en gebeurtenissen blijven hier buiten. De ploeg is geen
//     theoretisch risico: precies dat veld deed op 21-08-2026 een wedstrijd uit de lijst verdwijnen.
//  2. Wedstrijdvorm, aantal blokken en blokduur enkel op GEPLANDE wedstrijden: die bepalen mee de
//     speelminuten en hoeveel spelers op het veld horen, dus op een gespeelde wedstrijd zou je het
//     verslag hertekenen dat al gedeeld is.
// Er wordt altijd maar één veld per keer gewijzigd, en op elke wedstrijd wordt enkel dat veld gezet —
// de rest van het object blijft letterlijk staan, zoals de kalenderimport het ook doet.
let bulkMode = false;
let bulkSel = new Set();
let bulkVeld = null;
const BULK_UNDO_KEY = 'voetbal_bulk_undo';
const BULK_UNDO_GELDIG_MS = 24 * 60 * 60 * 1000;   // een dag oude "ongedaan maken" helpt niemand meer
const BULK_VELDEN = [
  { key: 'subteam',         label: 'Ploeg-label',            soort: 'tekst', plaatshouder: 'bv. A, B of Zwart — leeg mag ook' },
  { key: 'competition',     label: 'Soort wedstrijd',        soort: 'keuze', opties: () => ['Competitie', 'Beker', 'Vriendschappelijk'] },
  { key: 'venue',           label: 'Terrein',                soort: 'tekst', plaatshouder: 'bv. Terrein 2' },
  { key: 'jersey',          label: 'Truikleur',              soort: 'tekst', plaatshouder: 'bv. rood-wit' },
  { key: 'trainer',         label: 'Trainer',                soort: 'tekst', plaatshouder: 'naam' },
  { key: 'responsible',     label: 'Afgevaardigde', soort: 'tekst', plaatshouder: 'naam' },
  { key: 'matchType',       label: 'Wedstrijdvorm',          soort: 'keuze', enkelGepland: true, opties: () => Object.keys(MATCH_TYPES) },
  // LET OP — dit veld zit in TWEE eigenschappen: periodKey ('kwarten') én numQuarters (4). Overal in
  // de app worden die samen gezet (zie wizPeriodChange, trnPeriodChange), en "1 deel" is de
  // uitzondering die het duidelijk maakt: dat is periodKey 'delen' mét numQuarters 1, terwijl
  // 'delen' normaal 3 betekent. Tot v0.47.0 schreef het bulk-bewerken hier enkel periodKey. Een
  // wedstrijd hield dan haar oude numQuarters, en na het laatste "gekende" blok viel elke knop weg:
  // geen volgend blok, geen einde, geen events — een livescherm zonder uitweg, met een klok die
  // bleef tikken (veldtest 22-08-2026). Vandaar lees/zet/raakt: één keuze, twee velden.
  { key: 'periodKey',       label: 'Aantal blokken',         soort: 'keuze', enkelGepland: true,
    opties: () => ['1', ...Object.keys(PERIOD_TYPES)],
    toon: k => k === '1' ? '1 deel' : `${PERIOD_TYPES[k].count} ${PERIOD_TYPES[k].plural}`,
    lees: m => (m.periodKey === 'delen' && Number(m.numQuarters) === 1) ? '1' : (m.periodKey || ''),
    zet: (m, w) => {
      if (w === '1') { m.periodKey = 'delen'; m.numQuarters = 1; }
      else if (PERIOD_TYPES[w]) { m.periodKey = w; m.numQuarters = PERIOD_TYPES[w].count; }
    },
    raakt: ['periodKey', 'numQuarters'] },
  { key: 'quarterDuration', label: 'Blokduur',               soort: 'keuze', enkelGepland: true,
    opties: () => [...new Set([].concat(...Object.values(DURATIONS)))].sort((a, b) => a - b), toon: v => v + ' minuten', getal: true },
  // GEEN VELD MAAR EEN HANDELING (Tim, 01-10-2026): "ik wil als ik in een kalender van een ploeg
  // meerdere wedstrijden aanpas, ook kunnen afsluiten zonder uitslag". Na een seizoen vriendschappelijke
  // wedstrijden waar niemand de score noteerde, staan er tien als "niet afgesloten" — en dat is tien
  // keer hetzelfde venster openen. Ze past hier in omdat het raamwerk al alles biedt wat ze nodig
  // heeft: één ding per keer, een lijst om na te kijken vóór het opslaan, en een ongedaan-maken dat
  // élke aangeraakte eigenschap terugzet.
  //
  // DEZELFDE GRENZEN ALS HET VENSTER PER WEDSTRIJD (saveQuickResult): geen tornooiwedstrijd, en niet
  // wanneer er échte doelpunten in het verloop staan — die zouden blijven staan onder een uitslag die
  // "– • –" beweert te zijn. Hier bovenop: enkel een geplande wedstrijd waarvan de dag voorbij is.
  // Een wedstrijd die al afgesloten is, raken we niet aan; dat zou een uitslag uitvegen die iemand
  // zelf heeft ingegeven, en over tien wedstrijden tegelijk merk je dat pas veel later.
  { key: 'zonderUitslag', label: 'Afsluiten zonder uitslag', soort: 'handeling', vast: 'ja',
    uitleg: `De wedstrijd komt op <b>gespeeld</b> te staan, met <b>${SCORE_GEEN}</b> als uitslag. Ze telt mee in het aantal wedstrijden, maar niet bij winst, gelijk, verlies of doelpunten, en er komen geen speelminuten bij. Je kan er later altijd nog een uitslag aan geven.`,
    afval: 'al afgesloten of bezig, de dag nog niet voorbij, geannuleerd, een tornooiwedstrijd, of er staan al doelpunten in het verloop',
    mag: m => m.status === 'planned' && !matchCancelled(m) && !m.tournamentId
      && (m.date || '') <= isoVandaag()
      && !(m.events || []).some(e => !e.quick && ['goal_us', 'goal_them', 'own_goal', 'own_goal_them'].includes(e.type)),
    lees: m => (m.status === 'done' && geenUitslag(m)) ? 'ja' : '',
    toon: x => x === 'ja' ? `afgesloten zonder uitslag (${SCORE_GEEN})` : 'nog niet afgesloten',
    zet: m => {
      // Letterlijk wat saveQuickResult(true) doet. Een eerdere snelinvoer gaat weg; recomputeScore
      // draait in bulkVoerUit al na elke zet, dus de 0-0 die eruit komt klopt met de lege events.
      m.events = (m.events || []).filter(e => !e.quick);
      m.geenUitslag = true;
      delete m.planMinuten; delete m.minutenVolgensPlan;
      m.status = 'done'; m.quarterStatus = 'done';
    },
    raakt: ['status', 'quarterStatus', 'geenUitslag', 'events', 'planMinuten', 'minutenVolgensPlan', 'scoreUs', 'scoreThem'] },
];
// Mag dit veld deze wedstrijd aanraken? `enkelGepland` is de oude, smalle vorm; `mag` de algemene.
function bulkMagMee(v, m) {
  if (v.enkelGepland && m.status !== 'planned') return false;
  return v.mag ? !!v.mag(m) : true;
}
function bulkVeldById(key) { return BULK_VELDEN.find(v => v.key === key) || null; }
// Eén keuze kan meer dan één eigenschap van de wedstrijd omvatten (zie 'Aantal blokken'). Deze drie
// helpers zijn de enige plek waar het verschil bestaat; de rest van het bulk-bewerken werkt met de
// keuzewaarde en weet niet hoeveel velden eronder zitten.
function bulkLees(v, m) { return v.lees ? v.lees(m) : (m[v.key] == null ? '' : m[v.key]); }
function bulkZet(v, m, waarde) { if (v.zet) v.zet(m, waarde); else m[v.key] = waarde; }
// Alles wat dit veld aanraakt, zoals het nú in de wedstrijd staat — het ongedaan-maken moet elk van
// die eigenschappen terugzetten, niet enkel de eerste. `undefined` wordt null: een veld dat er nog
// niet was, hoort na een ongedaan-maken ook niet te bestaan.
function bulkOudeWaarden(v, m) {
  const o = {};
  (v.raakt || [v.key]).forEach(k => { o[k] = m[k] === undefined ? null : m[k]; });
  return o;
}
function bulkStart() { bulkMode = true; bulkSel = new Set(); bulkVeld = null; loadMatches(); }
function bulkStop() { bulkMode = false; bulkSel = new Set(); bulkVeld = null; loadMatches(); }
function bulkToggle(id) {
  if (bulkSel.has(id)) bulkSel.delete(id); else bulkSel.add(id);
  // Enkel het aangetikte kaartje en de teller hertekenen: de hele lijst hertekenen zou de zoekterm
  // en de schuifpositie wegvegen, en dat is bij dertig wedstrijden bijzonder vervelend.
  const kaart = document.querySelector(`.match-item[data-bulk="${id}"]`);
  if (kaart) {
    kaart.classList.toggle('bulk-aan', bulkSel.has(id));
    // Ook het vinkje zelf, niet enkel de groene achtergrond: dat vinkje wordt bij het tekenen
    // ingezet, dus zonder deze regel bleef een aangetikte rij een leeg groen blokje.
    const vink = kaart.querySelector('.bulk-vink');
    if (vink) vink.innerHTML = bulkSel.has(id) ? icI(IC.done) : '';
  }
  bulkBarVerversen();
}
// "Alles" werkt op wat je NU ziet, dus binnen je zoekterm — niet op de hele lijst. Anders selecteert
// een zoekopdracht op "B" stilletjes ook alles wat je net weggefilterd hebt.
function bulkAllesZichtbaar() {
  const zichtbaar = [...document.querySelectorAll('#match-list .match-item[data-bulk]')]
    .filter(el => el.style.display !== 'none');
  const allemaalAl = zichtbaar.length > 0 && zichtbaar.every(el => bulkSel.has(el.getAttribute('data-bulk')));
  zichtbaar.forEach(el => {
    const id = el.getAttribute('data-bulk');
    if (allemaalAl) bulkSel.delete(id); else bulkSel.add(id);
    el.classList.toggle('bulk-aan', bulkSel.has(id));
    const vink = el.querySelector('.bulk-vink');
    if (vink) vink.innerHTML = bulkSel.has(id) ? icI(IC.done) : '';
  });
  bulkBarVerversen();
}
function bulkBarVerversen() {
  const el = document.getElementById('bulk-teller');
  if (el) el.textContent = bulkSel.size === 0 ? 'Niets geselecteerd'
    : bulkSel.size === 1 ? '1 wedstrijd geselecteerd' : `${bulkSel.size} wedstrijden geselecteerd`;
  const btn = document.getElementById('bulk-pas-btn');
  if (btn) { btn.disabled = bulkSel.size === 0; btn.style.opacity = bulkSel.size === 0 ? '.5' : ''; }
  const wegBtn = document.getElementById('bulk-weg-btn');
  if (wegBtn) { wegBtn.disabled = bulkSel.size === 0; wegBtn.style.opacity = bulkSel.size === 0 ? '.5' : ''; }
}
function bulkItemHtml(m) {
  const sdata = `${m.opponent||''} ${m.teamName||''} ${m.subteam||''} ${m.location||''} ${m.competition||''} ${matchWhen(m)}`.toLowerCase();
  const aan = bulkSel.has(m.id);
  const statusTxt = m.status === 'live' ? 'Live' : m.status === 'planned' ? 'Gepland' : matchCancelled(m) ? 'Geannuleerd' : 'Gespeeld';
  return `<div class="match-item ${aan ? 'bulk-aan' : ''}" data-bulk="${m.id}" data-s="${esc(sdata)}" onclick="bulkToggle('${m.id}')">
    <div class="bulk-vink">${aan ? icI(IC.done) : ''}</div>
    <div class="mi-info">
      <div class="mi-opp">${esc(m.opponent || '(geen tegenstander)')}</div>
      <div class="mi-date">${m.teamName ? '<b>' + esc(m.teamName) + (m.subteam ? ' (' + esc(m.subteam) + ')' : '') + '</b> · ' : ''}${matchWhen(m)} · ${statusTxt}</div>
    </div></div>`;
}
// De balk boven de lijst: teller, alles-knop, en de weg naar het aanpassen zelf.
function bulkBarHtml() {
  return `<div class="card" style="margin-bottom:12px;position:sticky;top:0;z-index:5">
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      <b id="bulk-teller" style="flex:1;font-size:14px">Niets geselecteerd</b>
      <button class="btn btn-pale btn-sm" style="width:auto;margin:0" onclick="bulkAllesZichtbaar()">Alles in de lijst</button>
    </div>
    <p style="font-size:12px;color:var(--txt2);margin:8px 0 10px">Tik de wedstrijden aan die je samen wil aanpassen. Zoek eerst hierboven om je lijst korter te maken — "Alles in de lijst" volgt je zoekterm.</p>
    <button class="btn btn-org" id="bulk-pas-btn" disabled style="opacity:.5" onclick="bulkKiesVeld()">${icI(IC.edit)} Aanpassen…</button>
    <button class="btn btn-red" id="bulk-weg-btn" disabled style="opacity:.5;margin-top:8px" onclick="bulkVerwijderVraag()">${icI(IC.trash)} Verwijderen…</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="bulkStop()">Annuleren</button>
  </div>`;
}
// ===================== MEERDERE WEDSTRIJDEN TEGELIJK VERWIJDEREN (v3.0.102) =====================
// Tim, 11-12-2026: "kan ik batch verwijderen van wedstrijden? meerdere selecteren en dan wissen". Bijvoorbeeld na een kalenderimport die met een
// verkeerd wedstrijdnummer of een verkeerd label gebeurde: alles wissen en opnieuw inlezen. Zelfde vangnet als bij één wedstrijd (deleteCurrentMatch):
// per wedstrijd EERST een veiligheidskopie in de cloud (deletedMatches, terug te vinden bij "Teruggevonden"), pas dan wissen — lukt de kopie niet,
// dan blijft die wedstrijd staan. GRENS: enkel geplande en geannuleerde wedstrijden. Een gespeelde of lopende wedstrijd heeft een verslag en blijft
// altijd staan; die verwijder je met de hand in haar eigen scherm.
function bulkMagWeg(m) { return !m.tournamentId && (m.status === 'planned' || matchCancelled(m)) && m.status !== 'live'; }
async function bulkVerwijderVraag() {
  if (!canManage() || !bulkSel.size) return;
  const alle = await dbAll();
  const gekozen = alle.filter(m => bulkSel.has(m.id));
  const weg = gekozen.filter(bulkMagWeg).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const blijft = gekozen.length - weg.length;
  if (!weg.length) { showToast('Enkel geplande en geannuleerde wedstrijden kunnen zo verwijderd worden. Een gespeelde wedstrijd verwijder je in haar eigen scherm.', 'err'); return; }
  const regel = m => `<div class="stat-row" style="font-size:13px"><span style="flex:1;min-width:0">${esc(m.opponent || '(geen tegenstander)')}${m.subteam ? ` <span style="color:var(--txt2)">(${esc(m.subteam)})</span>` : ''}</span><span style="color:var(--txt2)">${esc(matchWhen(m))}</span></div>`;
  openModal(`<h3>${icI(IC.warn)} ${weg.length} ${weg.length === 1 ? 'wedstrijd' : 'wedstrijden'} verwijderen?</h3>
    <div style="max-height:34vh;overflow-y:auto;margin-bottom:10px">${weg.slice(0, 40).map(regel).join('')}${weg.length > 40 ? `<p style="font-size:12px;color:var(--txt2);margin:6px 0 0">… en nog ${weg.length - 40}.</p>` : ''}</div>
    ${blijft ? `<div class="viewer-banner" style="background:var(--org-pale,#fff3e0);color:#b45309;border-color:#fbbf24;text-align:left;margin-bottom:10px">${icI(IC.warn)} ${blijft} van je ${gekozen.length} ${blijft === 1 ? 'wedstrijd blijft' : 'wedstrijden blijven'} staan: gespeeld, bezig of een tornooiwedstrijd.</div>` : ''}
    <p style="font-size:13px;color:var(--txt2);text-align:left;margin:0 0 12px">De selectie, de opstelling en het plan van deze wedstrijden gaan mee. Van elke wedstrijd wordt eerst een veiligheidskopie bewaard; je vindt ze terug bij <b>Teruggevonden</b>.</p>
    <button class="btn btn-red" onclick="bulkVerwijderUit()">${icI(IC.trash)} Verwijderen</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function bulkVerwijderUit() {
  if (!canManage() || !bulkSel.size) return;
  const alle = await dbAll();
  const weg = alle.filter(m => bulkSel.has(m.id) && bulkMagWeg(m));
  const metKopie = !!(cloudReady && fbdb && activeTeamId && isAdmin);
  let gelukt = 0, mislukt = 0;
  for (const m of weg) {
    if (metKopie) {
      let notes = null;
      try { const nr = notesRef(m.id); const snap = nr ? await fbOnce(nr) : null; notes = snap ? snap.val() : null; } catch (e) { /* zonder notities verder */ }
      try {
        await fbdb.ref('deletedMatches/' + activeTeamId + '/' + m.id).set({
          deletedAt: Date.now(), deletedBy: currentUser ? currentUser.uid : null,
          deletedByEmail: (currentUser && currentUser.email) || '', match: jclone(m), notes,
        });
      } catch (e) { mislukt++; continue; }   // geen kopie = niet wissen
    }
    try { await dbDel(m.id); gelukt++; } catch (e) { mislukt++; }
  }
  closeModal();
  bulkStop();
  showToast(`${gelukt} ${gelukt === 1 ? 'wedstrijd' : 'wedstrijden'} verwijderd${mislukt ? ` · ${mislukt} niet gelukt (geen veiligheidskopie)` : ''}.`, mislukt ? 'err' : 'ok');
}
function bulkKiesVeld() {
  if (!bulkSel.size) return;
  openModal(`<h3>${icI(IC.edit)} Wat wil je aanpassen?</h3>
    <p style="font-size:13px;color:var(--txt2);margin-bottom:12px">Bij <b>${bulkSel.size}</b> ${bulkSel.size === 1 ? 'wedstrijd' : 'wedstrijden'}. Je past één ding per keer aan; al de rest van die wedstrijden blijft ongewijzigd.</p>
    <div style="display:flex;flex-direction:column;gap:6px">
      ${BULK_VELDEN.map(v => `<button class="btn ${v.soort === 'handeling' ? 'btn-orgpale' : 'btn-pale'}" style="margin:0;text-align:left" onclick="bulkKiesWaarde('${v.key}')">${esc(v.label)}${v.enkelGepland ? ' <span style="color:var(--txt2);font-weight:400">— enkel geplande</span>' : ''}${v.soort === 'handeling' ? ' <span style="color:var(--txt2);font-weight:400">— enkel gespeelde zonder uitslag</span>' : ''}</button>`).join('')}
    </div>
    <button class="btn btn-gray" style="margin-top:12px" onclick="closeModal()">Annuleren</button>`);
}
async function bulkKiesWaarde(key) {
  const v = bulkVeldById(key);
  if (!v) return;
  bulkVeld = key;
  // Bij een veld dat enkel op geplande wedstrijden mag: nu al zeggen hoeveel er dan afvallen, niet
  // pas achteraf. Anders denk je dertig wedstrijden aan te passen en zijn het er twaalf.
  const alle = await dbAll();
  const gekozen = alle.filter(m => bulkSel.has(m.id));
  const raakt = gekozen.filter(m => bulkMagMee(v, m));
  const vallenAf = gekozen.length - raakt.length;
  const invoer = v.soort === 'handeling' ? ''
    : v.soort === 'keuze'
      ? `<div class="fg"><label>Nieuwe waarde</label><select id="bulk-waarde">${v.opties().map(o => `<option value="${esc(String(o))}">${esc(v.toon ? v.toon(o) : String(o))}</option>`).join('')}</select></div>`
      : `<div class="fg"><label>Nieuwe waarde</label><input id="bulk-waarde" type="text" placeholder="${esc(v.plaatshouder || '')}" autocomplete="off"></div>`;
  const afvalZin = v.afval
    ? `${vallenAf} van je ${gekozen.length} wedstrijden ${vallenAf === 1 ? 'valt' : 'vallen'} hier buiten en ${vallenAf === 1 ? 'blijft' : 'blijven'} ongewijzigd: ${v.afval}.`
    : `${vallenAf} van je ${gekozen.length} wedstrijden ${vallenAf === 1 ? 'is' : 'zijn'} niet meer gepland en ${vallenAf === 1 ? 'blijft' : 'blijven'} dus ongewijzigd. Dit gaat over de speelminuten, en die van een gespeelde wedstrijd horen niet meer te bewegen.`;
  openModal(`<h3>${icI(IC.edit)} ${esc(v.label)}</h3>
    ${v.uitleg ? `<p style="font-size:13px;color:var(--txt2);text-align:left;margin-bottom:10px">${v.uitleg}</p>` : ''}
    ${invoer}
    ${vallenAf > 0 ? `<div class="viewer-banner" style="background:var(--org-pale,#fff3e0);color:#b45309;border-color:#fbbf24;text-align:left;margin-bottom:10px">${icI(IC.warn)} ${afvalZin}</div>` : ''}
    ${raakt.length ? `<button class="btn btn-org" onclick="bulkBekijkEnPasToe()">Volgende</button>`
      : `<p style="font-size:13px;color:var(--org2)">${v.afval ? 'Geen enkele van je gekozen wedstrijden kan zo afgesloten worden.' : 'Geen enkele van je gekozen wedstrijden is nog gepland.'}</p>`}
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
// Laatste scherm vóór het opslaan: wat er verandert, bij welke wedstrijden, met de oude waarde erbij.
async function bulkBekijkEnPasToe() {
  const v = bulkVeldById(bulkVeld);
  if (!v) return;
  const inp = document.getElementById('bulk-waarde');
  let waarde = v.soort === 'handeling' ? v.vast : (inp ? inp.value : '');
  if (v.getal) waarde = Number(waarde) || 0;
  const alle = await dbAll();
  const raakt = alle.filter(m => bulkSel.has(m.id) && bulkMagMee(v, m))
    .filter(m => String(bulkLees(v, m)) !== String(waarde));   // wat al goed staat, laten we staan
  if (!raakt.length) { closeModal(); showToast(v.soort === 'handeling' ? 'Daar valt niets meer af te sluiten.' : 'Daar stond die waarde al overal.', 'ok'); return; }
  // Bij een handeling is "leeg" geen lege waarde maar een toestand ("nog niet afgesloten"), dus daar
  // gaat v.toon vóór. Bij een gewoon veld blijft (leeg) staan: dat zégt juist iets.
  const toon = x => (v.soort === 'handeling') ? v.toon(x)
    : ((x === '' || x == null) ? '(leeg)' : (v.toon ? v.toon(x) : String(x)));
  openModal(`<h3>${icI(IC.warn)} Nakijken</h3>
    <p style="font-size:14px;margin-bottom:10px">${v.soort === 'handeling'
      ? `<b>${raakt.length}</b> ${raakt.length === 1 ? 'wedstrijd wordt' : 'wedstrijden worden'} afgesloten <b>zonder uitslag</b> (${SCORE_GEEN}).`
      : `Bij <b>${raakt.length}</b> ${raakt.length === 1 ? 'wedstrijd' : 'wedstrijden'} wordt <b>${esc(v.label.toLowerCase())}</b> <b>${esc(toon(waarde))}</b>.`}</p>
    <div style="max-height:40vh;overflow-y:auto;text-align:left;font-size:13px;color:var(--txt2);border:1px solid var(--bdr);border-radius:8px;padding:8px">
      ${raakt.map(m => `<div style="padding:3px 0;border-bottom:1px solid var(--bdr)">${esc(m.opponent || '(geen tegenstander)')} · ${esc(matchWhen(m))}<br><span style="font-size:12px">nu: ${esc(toon(bulkLees(v, m)))}</span></div>`).join('')}
    </div>
    <button class="btn btn-org" style="margin-top:12px" onclick="bulkVoerUit('${esc(String(waarde))}')">${v.soort === 'handeling' ? 'Afsluiten' : 'Aanpassen'}</button>
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Annuleren</button>`);
}
async function bulkVoerUit(waardeTxt) {
  const v = bulkVeldById(bulkVeld);
  if (!v) return;
  const waarde = v.getal ? (Number(waardeTxt) || 0) : waardeTxt;
  closeModal();
  const alle = await dbAll();
  const raakt = alle.filter(m => bulkSel.has(m.id) && bulkMagMee(v, m))
    .filter(m => String(bulkLees(v, m)) !== String(waarde));
  // De ploeg mee in de ongedaan-maken. Zonder dit verscheen het bannertje bij élke ploeg, en zette
  // een tik erop de oude waarden terug terwijl een ándere ploeg actief was — waarna die wedstrijden
  // naar de cloud van díe ploeg gingen. Precies het mechanisme van het incident van 21-08-2026,
  // door mij zelf opnieuw ingebouwd. Nu hoort een ongedaan-maken bij één ploeg.
  const undo = { veld: v.key, label: v.label, when: Date.now(), entries: [],
    teamId: activeTeamId || '', ploeg: (cloudReady ? (teamNames[activeTeamId] || '') : homeFilter) || '' };
  let gelukt = 0, mislukt = 0;
  for (const m of raakt) {
    const vers = await dbGet(m.id);
    if (!vers) { mislukt++; continue; }
    // `oud` blijft de losse waarde (oudere ongedaan-maken-gegevens in localStorage kennen enkel dat
    // veld); `oudAlle` draagt élke eigenschap die dit veld aanraakt. Zie bulkUndo.
    undo.entries.push({ id: vers.id, oud: vers[v.key] == null ? '' : vers[v.key], oudAlle: bulkOudeWaarden(v, vers) });
    bulkZet(v, vers, waarde);
    recomputeScore(vers); recomputeOnField(vers);
    try { await dbSave(vers); gelukt++; } catch (e) { mislukt++; undo.entries.pop(); }
  }
  try { localStorage.setItem(BULK_UNDO_KEY, JSON.stringify(undo)); } catch (e) {}
  bulkMode = false; bulkSel = new Set(); bulkVeld = null;
  const ww = v.soort === 'handeling' ? 'afgesloten' : 'aangepast';
  showToast(mislukt ? `${gelukt} ${ww}, ${mislukt} mislukt.` : `${gelukt} ${gelukt === 1 ? 'wedstrijd' : 'wedstrijden'} ${ww}.`, mislukt ? 'err' : 'ok');
  loadMatches();
}
function bulkUndoBeschikbaar() {
  try {
    const u = JSON.parse(localStorage.getItem(BULK_UNDO_KEY) || 'null');
    if (!u || !u.entries || !u.entries.length) return null;
    if (Date.now() - (u.when || 0) > BULK_UNDO_GELDIG_MS) return null;
    // Enkel bij de ploeg waar de wijziging gebeurde. In de cloud is dat de actieve ploeg-id; lokaal
    // (zonder cloud) bestaat die niet en vergelijken we op de ploegnaam waarop de lijst filtert.
    // Een oudere ongedaan-maken zonder ploeg-informatie is niet toe te wijzen en bieden we niet aan.
    if (cloudReady) { if (!u.teamId || u.teamId !== activeTeamId) return null; }
    else if (u.ploeg && homeFilter !== 'all' && u.ploeg !== homeFilter) return null;
    return u;
  } catch (e) { return null; }
}
function bulkUndoVergeten() { try { localStorage.removeItem(BULK_UNDO_KEY); } catch (e) {} loadMatches(); }
async function bulkUndo() {
  const u = bulkUndoBeschikbaar();
  if (!u) return;
  let gelukt = 0;
  for (const e of u.entries) {
    const m = await dbGet(e.id);
    if (!m) continue;
    // oudAlle sinds v0.48.0: één keuze kan meer dan één eigenschap gezet hebben ('Aantal blokken'
    // zet periodKey én numQuarters). Ontbreekt het, dan komt deze ongedaan-maken van vóór die
    // versie en is er ook maar één veld gewijzigd.
    if (e.oudAlle && typeof e.oudAlle === 'object') {
      Object.keys(e.oudAlle).forEach(k => {
        if (e.oudAlle[k] === null) delete m[k]; else m[k] = e.oudAlle[k];
      });
    } else m[u.veld] = e.oud;
    recomputeScore(m); recomputeOnField(m);
    try { await dbSave(m); gelukt++; } catch (err) {}
  }
  try { localStorage.removeItem(BULK_UNDO_KEY); } catch (e) {}
  showToast(`${gelukt} ${gelukt === 1 ? 'wedstrijd' : 'wedstrijden'} teruggezet.`, 'ok');
  loadMatches();
}
function bulkUndoBannerHtml() {
  const u = bulkUndoBeschikbaar();
  if (!u || bulkMode) return '';
  const n = u.entries.length;
  return `<div class="nudge" style="margin-bottom:12px">${icI(IC.history)} <b>${n} ${n === 1 ? 'wedstrijd' : 'wedstrijden'} aangepast</b> (${esc(u.label.toLowerCase())}).
    <button class="btn btn-orgpale btn-sm" style="margin-top:8px;width:100%" onclick="bulkUndo()">Ongedaan maken</button>
    <button class="btn btn-gray btn-sm" style="margin-top:6px;width:100%" onclick="bulkUndoVergeten()">Sluiten</button></div>`;
}
// De acties achter "⋯" op het scherm Wedstrijden: [pictogram, tekst, aanroep]. loadMatches vult ze bij elke tekening.
let _matchesMeer = [];
function matchesMeerVenster() {
  if (!_matchesMeer.length) return;
  openModal(`<h3>Meer</h3>
    ${_matchesMeer.map(([ic, t, f]) => `<button class="btn btn-pale" style="margin-bottom:8px" onclick="closeModal();${f}">${icI(ic)} ${esc(t)}</button>`).join('')}
    <button class="btn btn-gray" style="margin-top:8px" onclick="closeModal()">Sluiten</button>`);
}
async function loadMatches() {
  // Idem als op het beginscherm: een voor kijkers verborgen geplande wedstrijd valt hier weg.
  const all = (await dbAll()).filter(m => !m.tournamentId && matchZichtbaarVoorMij(m));
  const el = document.getElementById('matches-content');
  if (!el) return;
  // Dezelfde inhoud laten we staan (zetInhoud). Behalve als het zoekveld niet meer klopt met de zoekterm, en in de keuzemodus: daar
  // past een tik het scherm rechtstreeks aan.
  const zoekEl = document.getElementById('home-search');
  if (bulkMode || (zoekEl && zoekEl.value !== (homeSearch || ''))) el.__html = null;
  // Ook zonder één wedstrijd horen de twee aanmaakknoppen hier te staan: wie met een lege app
  // begint, is net degene die zijn hele kalender in één keer wil inlezen.
  // "Nieuwe wedstrijd" is de hoofdhandeling en houdt de volle breedte; importeren en meerdere
  // aanpassen zijn bijzaken en staan daaronder naast elkaar (Tim, 23-08-2026). Bij een lege lijst
  // bestaat "meerdere aanpassen" niet en krijgt importeren de hele regel.
  // EEN PRIMAIRE KNOP EN "⋯ MEER" (lay-outronde 29-11-2026): vier knoppen onder elkaar duwden de lijst een half
  // scherm naar beneden. "+ Nieuwe wedstrijd" blijft staan; Kalender importeren, Voorbereiding inlezen (het blad van
  // de trainer, psdStartLos) en Meerdere aanpassen zitten achter "⋯", zie matchesMeerVenster. Meerdere aanpassen
  // bestaat pas bij meer dan één wedstrijd, net als voorheen.
  _matchesMeer = canManage() ? [
    [IC.upload, 'Kalender importeren', 'impStart()'],
    [IC.clipboard, 'Voorbereiding inlezen', 'psdStartLos()'],
    ...(all.length > 1 ? [[IC.edit, 'Meerdere aanpassen', 'bulkStart()']] : []),
  ] : [];
  const nieuwBtn = canManage() ? `<div class="ml-rij"><button class="btn btn-org ml-h" style="flex:1" onclick="newMatch()">${icI(IC.plus)} Nieuwe wedstrijd</button><button class="btn btn-pale ml-h" style="flex:none" onclick="matchesMeerVenster()" title="Kalender importeren, voorbereiding inlezen, meerdere aanpassen" aria-label="Meer acties">${icI(IC.more)} Meer</button></div>` : '';
  const maakBtns = nieuwBtn;
  if (!all.length) {
    // Ook hier stond "tik dan +" terwijl die knop (met de andere twee) enkel voor een beheerder
    // getekend wordt: een kijker kreeg drie handelingen aangeraden die voor hem niet bestaan.
    zetInhoud(el, maakBtns + `<div class="empty"><div class="ei">${IC.ball}</div><p>${canManage()
      ? 'Nog geen wedstrijden.<br>Maak er een aan met <b>+ Nieuwe wedstrijd</b> — of lees de kalender van je reeks in via <b>⋯</b>.'
      : 'Nog geen wedstrijden voor deze ploeg.'}</p></div>`);
    return;
  }
  const teams = [...new Set(all.map(m => m.teamName).filter(Boolean))].sort();
  // Zie loadHome(): in de cloud altijd op de actieve ploeg filteren, nooit blind 'all'.
  if (cloudReady) homeFilter = teamNames[activeTeamId] || UNKNOWN_TEAM_FILTER;
  else if (homeFilter !== 'all' && !teams.includes(homeFilter)) homeFilter = 'all';
  const perPloeg = (homeFilter === 'all' ? all : all.filter(m => m.teamName === homeFilter)).slice();
  // De filter geldt enkel in de lijstweergave (zie matchFilter): in de kalender zou hij stil dagen
  // leegmaken. `_matchFilterBron` is wat het paneel telt en waaruit het zijn keuzes haalt — dus de
  // wedstrijden van deze ploeg, vóór het filteren.
  _matchFilterBron = perPloeg;
  const filterAan = matchesWeergave === 'lijst' && matchFilterAantal() > 0;
  const list = filterAan ? matchFilterPasToe(perPloeg) : perPloeg;
  // Alleen zinvol met MEER dan één ploeg op dit toestel: bij één ploeg stond er een keuzelijst met
  // "Alle ploegen" en die ene ploeg — een keuze die niets te kiezen valt, en die leest als een filter
  // op iets anders (Tim, 23-08-2026). In cloud-modus stond ze er sowieso al niet.
  const filterBar = (!cloudReady && teams.length > 1) ? `<div class="filterbar">
    <select onchange="setHomeFilter(this.value)">
      <option value="all" ${homeFilter==='all'?'selected':''}>Alle ploegen (${all.length})</option>
      ${teams.map(t => `<option value="${esc(t)}" ${homeFilter===t?'selected':''}>${esc(t)} (${all.filter(m=>m.teamName===t).length})</option>`).join('')}
    </select></div>` : '';
  // Gescheiden in duidelijke groepen: live · gepland (vroegste eerst) · gespeeld (recentste eerst).
  const live = list.filter(m => m.status === 'live');
  const planned = list.filter(m => m.status === 'planned').sort((a, b) => (a.date || '').localeCompare(b.date || '') || (!uurSleutelVan(a) - !uurSleutelVan(b)) || uurSleutelVan(a).localeCompare(uurSleutelVan(b)));
  const done = list.filter(m => m.status === 'done').sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt - a.createdAt));
  // Geannuleerd staat onderaan, apart: het zijn geen geplande wedstrijden meer (er valt niets voor
  // te bereiden) en ook geen uitslagen. Recentste eerst, zoals bij de gespeelde.
  const afgelast = list.filter(matchCancelled).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt - a.createdAt));
  // Tweede parameter zodat dezelfde groepen ook met de vinkjes-weergave getekend kunnen worden.
  const sec = (title, arr, teken) => arr.length ? `<div class="sec">${title}</div>${arr.map(teken || matchItemKopHtml).join('')}` : '';
  const items = list.length
    ? sec(`${icI(IC.live)} Live`, live) + sec(`${icI(IC.calendar)} Geplande wedstrijden`, planned) + sec(`${icI(IC.done)} Gespeelde wedstrijden`, done) + sec(`${icI(IC.close)} Geannuleerde wedstrijden`, afgelast)
    : (filterAan
      ? `<div class="empty"><div class="ei">${IC.search}</div><p>Geen wedstrijden met deze filter.<br><button class="btn btn-pale btn-sm" style="width:auto;margin-top:10px" onclick="wisMatchFilter()">Filter wissen</button></p></div>`
      : `<div class="empty"><div class="ei">${IC.search}</div><p>Geen wedstrijden voor deze ploeg.</p></div>`);
  const searchBar = all.length > 6 ? `<div class="searchbar"><input id="home-search" type="search" placeholder="Zoek op tegenstander, ploeg, plaats…" oninput="filterHomeItems(this.value)" value="${esc(homeSearch)}"></div>` : '';
  // Twee kijken op dezelfde wedstrijden. De zoekbalk hoort bij de lijst: in de kalender zoek je op
  // datum, niet op naam.
  const schakelaar = `<div class="cal-switch">
    <button class="${matchesWeergave === 'lijst' ? 'act' : ''}" onclick="setMatchesWeergave('lijst')">${icI(IC.log)} Lijst</button>
    <button class="${matchesWeergave === 'kalender' ? 'act' : ''}" onclick="setMatchesWeergave('kalender')">${icI(IC.calendar)} Kalender</button>
  </div>`;
  // Meerdere tegelijk aanpassen: dezelfde lijst, maar met vinkjes en zonder navigatie bij een tik.
  // Bewust enkel in de lijstweergave — in de kalender zie je per dag één stip en kan je niet
  // overzien wát je aanvinkt. De zoekbalk blijft werken, want die is hier het gereedschap: je zoekt
  // "B" en vinkt dan alles aan.
  if (bulkMode) {
    const bulkItems = list.length
      ? sec(`${icI(IC.live)} Live`, live, bulkItemHtml) + sec(`${icI(IC.calendar)} Geplande wedstrijden`, planned, bulkItemHtml)
        + sec(`${icI(IC.done)} Gespeelde wedstrijden`, done, bulkItemHtml) + sec(`${icI(IC.close)} Geannuleerde wedstrijden`, afgelast, bulkItemHtml)
      : `<div class="empty"><div class="ei">${IC.search}</div><p>Geen wedstrijden voor deze ploeg.</p></div>`;
    zetInhoud(el, bulkBarHtml() + searchBar + `<div id="match-list">${bulkItems}</div>`);
    el.__html = null;
    if (homeSearch) filterHomeItems(homeSearch);
    bulkBarVerversen();
    return;
  }
  // De drie bijzaken (importeren, voorbereiding inlezen, meerdere aanpassen) zitten achter "⋯" naast de
  // primaire knop (zie nieuwBtn bovenaan); hier blijft er geen aparte rij voor over.
  // BIJ DE BOND NAKIJKEN (v1.31.0). Op een eigen regel onder de twee bijzaken, en ENKEL wanneer er echt
  // iets na te kijken valt: een niet-afgesloten wedstrijd uit het verleden mét een wedstrijdnummer van
  // de bond. Zonder die voorwaarde staat er een knop die altijd "niets gevonden" antwoordt.
  // Hij hoort HIER en niet bij maakBtns hierboven: vvScanZinvol weegt per ploeg en `homeFilter` wordt
  // pas een paar regels hoger op de actieve ploeg gezet. De weging zit in vvScanZinvol (import-vv.js);
  // `typeof` erbij omdat import-vv.js na dit bestand geladen wordt — dit is een aanroep op het moment
  // van tekenen, dus dat komt goed, maar een oudere cache mag de lijst niet doen struikelen.
  const scanBtn = (typeof vvScanZinvol === 'function' && vvScanZinvol(all))
    ? `<button class="btn btn-orgpale btn-sm" style="margin:0 0 12px" onclick="vvScanStart()">${icI(IC.link)} Bij de bond nakijken</button>` : '';
  if (matchesWeergave === 'kalender') {
    const trnsKal = kalenderTornooien();
    zetInhoud(el, bulkUndoBannerHtml() + impUndoBannerHtml() + schakelaar + nieuwBtn + scanBtn + filterBar + agendaKnopHtml(list, trnsKal) + renderKalender(list, trnsKal));
    return;
  }
  // Het filterteken met de actieve filters ernaast als kaartjes. Zonder filter staat het woord
  // "Filter" erbij (een kaal tekentje zegt niets als er nog niets gekozen is); zodra er kaartjes
  // staan, zeggen die wat er gebeurt en volstaat het teken.
  const n = matchFilterAantal();
  // Ook tonen zodra er een filter AAN staat, ongeacht het aantal wedstrijden. De grens lag op "meer
  // dan drie", terwijl het filteren zelf enkel van `n` afhangt: met drie wedstrijden waarvan de filter
  // er twee verbergt, toonde de lijst er één en stond er nergens een teken, een kaartje of een teller
  // — terwijl de tegel op het beginscherm er drie meldde. Dat leest als "mijn wedstrijden zijn
  // verdwenen" (audit 23-08-2026). Filtert de filter álles weg, dan stond er al een knop
  // "Filter wissen"; dit gat zat in het geval dat er nog iets overblijft.
  // Het vaste knopje "Gespeeld" naast het filterteken — enkel wanneer er ook echt gespeelde
  // wedstrijden zijn, want een knop die gegarandeerd een lege lijst oplevert helpt niemand.
  const gespeeldKnop = perPloeg.some(m => m.status === 'done')
    ? `<span class="start-chip${matchFilter.status === 'done' ? ' on' : ''}" onclick="toggleGespeeldFilter()">${icI(IC.done)} Gespeeld</span>` : '';
  // Het zoekveld en de knop Filter staan samen op één rij (40 px); daaronder "Gespeeld", de actieve filters en de teller.
  const filterToon = (perPloeg.length > 3 || n > 0);
  const filterKnop = filterToon ? `<button class="btn btn-pale ml-h" style="flex:none" title="Filter" onclick="modalMatchFilter()">${icI(IC.filter)} Filter</button>` : '';
  const filterBtn = filterToon
    ? `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:12px">
        ${gespeeldKnop}
        ${matchFilterChipsHtml()}
        ${n ? `<span style="font-size:12px;color:var(--txt2)">${list.length} van ${perPloeg.length}</span>` : ''}
      </div>` : '';
  const zoekRij = (searchBar || filterKnop) ? `<div class="ml-rij">${searchBar}${filterKnop}</div>` : '';
  zetInhoud(el, bulkUndoBannerHtml() + impUndoBannerHtml() + schakelaar + nieuwBtn + scanBtn + filterBar + zoekRij + filterBtn + `<div id="match-list">${items}</div>`);
  if (homeSearch) filterHomeItems(homeSearch);
}
let homeSearch = '';
function filterHomeItems(q) {
  homeSearch = q;
  const term = (q || '').trim().toLowerCase();
  const list = document.getElementById('match-list');
  if (!list) return;
  let shown = 0;
  list.querySelectorAll('.match-item').forEach(el => {
    const hit = !term || (el.getAttribute('data-s') || '').includes(term);
    el.style.display = hit ? '' : 'none';
    if (hit) shown++;
  });
  let none = document.getElementById('search-none');
  if (!shown && term) {
    if (!none) { none = document.createElement('div'); none.id = 'search-none'; none.className = 'empty'; none.innerHTML = `<div class="ei">${IC.search}</div><p>Geen wedstrijden gevonden.</p>`; list.appendChild(none); }
  } else if (none) { none.remove(); }
}

