/* ============================================================
   LearnQuest My Universe Studio (universe.js)
   Decoupled module containing:
   - Collectible & grand furniture SVG artwork (FIG, ITEMS)
   - Paints, finishes & purchasable house elevations (PN, ELEVATIONS, houseFront)
   - Furniture footprints & stacking engine (FOOT, SURFACES)
   - Isometric cutaway studio diorama (isoSVG, shapeSVG) & 2D room view (roomHTML)
   - Walk, Decorate, Shop, Visit, Starter NPC homes (uWalk, uEdit, uShop, uVisit, uView)
   - Voice & typed command controller (vMount, vRun, vStop)
   - Delegates the neighborhood landing view to street.js (Cozy Main Street)
   ============================================================ */

/* ---------- MY UNIVERSE STUDIO: isometric cutaway diorama, 2D view, house elevations, stacking & voice ---------- */
const ROOMS=[{id:'living',n:'Living room',e:'🛋️'},{id:'bed',n:'Bedroom',e:'🛏️'},{id:'play',n:'Play room',e:'🧸'},{id:'garden',n:'Garden',e:'🌳'}];
const UCATS=[['fuzzy','Fuzzy Pals','🧶'],['pocket','Pocket Pals','🔮'],['prin','Princesses','👑'],['toy','More toys','🧸'],['furn','Furniture','🛋️'],['decor','Wall & decor','🖼️'],['garden','Garden & pets','🌷'],['elev','House looks','🏡'],['paint','Paint','🎨']];
/* --- original collectible figures (drawn in SVG) --- */
const FIG={};
const FZ=(b,i,x)=>`<svg viewBox="0 0 100 100"><ellipse cx="50" cy="95" rx="27" ry="4" fill="rgba(20,20,19,.16)"/><circle cx="24" cy="27" r="13" fill="${b}"/><circle cx="76" cy="27" r="13" fill="${b}"/><circle cx="24" cy="27" r="7" fill="${i}"/><circle cx="76" cy="27" r="7" fill="${i}"/><ellipse cx="50" cy="61" rx="34" ry="32" fill="${b}"/><ellipse cx="50" cy="70" rx="20" ry="17" fill="${i}" opacity=".75"/><circle cx="38" cy="53" r="6" fill="#1b1b1b"/><circle cx="62" cy="53" r="6" fill="#1b1b1b"/><circle cx="40" cy="51" r="2" fill="#fff"/><circle cx="64" cy="51" r="2" fill="#fff"/><ellipse cx="29" cy="63" rx="5" ry="3" fill="#ff9bb0" opacity=".75"/><ellipse cx="71" cy="63" rx="5" ry="3" fill="#ff9bb0" opacity=".75"/><path d="M44 65q6 6 12 0" fill="none" stroke="#1b1b1b" stroke-width="2.5" stroke-linecap="round"/>${x||''}</svg>`;
const BOW='<path d="M50 30l-13-9v18zM50 30l13-9v18z" fill="#ff5d8f"/><circle cx="50" cy="30" r="4" fill="#ff93b4"/>';
const HORN='<path d="M50 14l-6 17h12z" fill="#ffd166"/>';
const SCARF='<path d="M24 80q26 14 52 0v9q-26 14-52 0z" fill="#d97757"/><rect x="60" y="84" width="8" height="14" rx="3" fill="#d97757"/>';
const STARS='<polygon points="30,38 32.5,44 39,44.5 34,48.5 36,55 30,51 24,55 26,48.5 21,44.5 27.5,44" fill="#ffe27a"/><circle cx="72" cy="36" r="2" fill="#ffe27a"/><circle cx="64" cy="76" r="2" fill="#ffe27a"/>';
const HALO='<ellipse cx="50" cy="8" rx="16" ry="4" fill="none" stroke="#e8c36a" stroke-width="3"/>';
const fzs={fz1:['#c8b6ff','#efe6ff',''],fz2:['#a8e6cf','#e3f8ef',''],fz3:['#ffcba4','#ffeadb',BOW],fz4:['#9fd3ff','#e1f1ff',SCARF],fz5:['#ffe37a','#fff4c2',BOW],fz6:['#ff8fab','#ffd6e0',HORN],fz7:['#3b3f6b','#6c71b0',STARS],fz8:['#ffb3e6','#fff0fa',HALO+'<path d="M20 62h8M72 62h8" stroke="#e8c36a" stroke-width="2"/>']};
for(const k in fzs)FIG[k]=()=>FZ(...fzs[k]);
const PKB=(body,deco,f)=>`<svg viewBox="0 0 100 100"><ellipse cx="50" cy="95" rx="26" ry="4" fill="rgba(20,20,19,.16)"/>${deco||''}${body}<circle cx="39" cy="58" r="5.5" fill="#1b1b1b"/><circle cx="61" cy="58" r="5.5" fill="#1b1b1b"/><circle cx="41" cy="56" r="1.8" fill="#fff"/><circle cx="63" cy="56" r="1.8" fill="#fff"/><path d="M44 68q6 5 12 0" fill="none" stroke="#1b1b1b" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="32" cy="66" rx="4" ry="2.5" fill="${f||'#ff9bb0'}" opacity=".7"/><ellipse cx="68" cy="66" rx="4" ry="2.5" fill="${f||'#ff9bb0'}" opacity=".7"/><ellipse cx="38" cy="90" rx="9" ry="5" fill="rgba(20,20,19,.14)"/><ellipse cx="62" cy="90" rx="9" ry="5" fill="rgba(20,20,19,.14)"/></svg>`;
const pks={pk1:['<circle cx="50" cy="62" r="30" fill="#ff9a4d"/><circle cx="50" cy="70" r="17" fill="#ffd6a8"/>','<path d="M50 6c10 12 18 18 12 30-4 8-20 8-24 0-6-12 6-18 12-30z" fill="#ff5a36"/><path d="M50 18c5 7 8 10 5 16-2 4-8 4-10 0-3-6 1-9 5-16z" fill="#ffd166"/>'],
 pk2:['<path d="M50 10C30 38 18 50 18 66c0 18 14 26 32 26s32-8 32-26c0-16-12-28-32-56z" fill="#5fb6ff"/><ellipse cx="50" cy="74" rx="16" ry="12" fill="#c8e8ff"/><ellipse cx="38" cy="38" rx="5" ry="9" fill="#fff" opacity=".5"/>',''],
 pk3:['<circle cx="50" cy="63" r="30" fill="#6fcf6f"/><ellipse cx="50" cy="72" rx="16" ry="12" fill="#d2f5d2"/>','<path d="M50 34C34 28 28 12 34 6c14 0 20 12 16 28z" fill="#3aa14a"/><path d="M50 34C66 28 72 12 66 6c-14 0-20 12-16 28z" fill="#59c16b"/>'],
 pk4:['<circle cx="50" cy="62" r="30" fill="#ffd93d"/><ellipse cx="50" cy="72" rx="16" ry="12" fill="#fff3b0"/>','<path d="M54 2L36 24h12l-6 16 22-24H50z" fill="#ff9f1c" stroke="#e67e00" stroke-width="1.5"/>','#6ab0ff'],
 pk5:['<path d="M20 70c0-24 14-40 30-40s30 16 30 40c0 16-14 22-30 22S20 86 20 70z" fill="#a9a9b8"/><ellipse cx="50" cy="76" rx="16" ry="11" fill="#dcdce8"/>','<path d="M34 34l6-22 8 20zM52 32l8-24 8 24z" fill="#8fd3ff" stroke="#4aa3d6" stroke-width="1.5"/>'],
 pk6:['<circle cx="50" cy="62" r="30" fill="#bfe9ff"/><ellipse cx="50" cy="72" rx="16" ry="12" fill="#f0fbff"/>','<g stroke="#6ab8e8" stroke-width="3" stroke-linecap="round"><path d="M50 6v26M37 13l26 12M63 13L37 25"/></g>'],
 pk7:['<path d="M22 70a16 16 0 0 1 8-28 20 20 0 0 1 38-2 16 16 0 0 1 10 30c0 12-10 20-28 20S22 84 22 70z" fill="#f4f8ff"/><ellipse cx="50" cy="74" rx="16" ry="10" fill="#dbe8ff"/>','<path d="M36 22q4 6 0 12M50 18q4 6 0 12M64 22q4 6 0 12" stroke="#7fb7ff" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 pk8:['<circle cx="50" cy="62" r="30" fill="#8e6bd9"/><ellipse cx="50" cy="72" rx="16" ry="12" fill="#d9c9ff"/>','<path d="M50 2l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffe27a" stroke="#e0b020" stroke-width="1.5"/>']};
for(const k in pks)FIG[k]=()=>PKB(pks[k][0],pks[k][1],pks[k][2]);
const PRN=(d,d2,h,skin)=>`<svg viewBox="0 0 100 120"><ellipse cx="50" cy="115" rx="29" ry="4" fill="rgba(20,20,19,.16)"/><ellipse cx="50" cy="40" rx="27" ry="30" fill="${h}"/><path d="M50 56L20 112Q50 122 80 112z" fill="${d}"/><path d="M50 56L36 113M50 56l14 57" stroke="rgba(255,255,255,.4)" stroke-width="2" fill="none"/><path d="M34 60h32l-4 12H38z" fill="${d2}"/><rect x="43" y="50" width="14" height="10" rx="4" fill="${skin||'#ffe0c8'}"/><circle cx="50" cy="38" r="17" fill="${skin||'#ffe0c8'}"/><path d="M33 36q4-17 17-17t17 17q-12-6-17-6t-17 6z" fill="${h}"/><circle cx="43" cy="40" r="2.6" fill="#1b1b1b"/><circle cx="57" cy="40" r="2.6" fill="#1b1b1b"/><ellipse cx="38" cy="46" rx="3.5" ry="2" fill="#ff9bb0" opacity=".7"/><ellipse cx="62" cy="46" rx="3.5" ry="2" fill="#ff9bb0" opacity=".7"/><path d="M45 47q5 4 10 0" stroke="#c0392b" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M36 22l4-9 5 6 5-9 5 9 5-6 4 9z" fill="#e8c36a" stroke="#b9932c" stroke-width="1"/><circle cx="50" cy="16" r="2" fill="#d97757"/><path d="M82 62l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM16 80l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#ffe27a"/></svg>`;
const prs={pr1:['#ff8fb8','#ff5d8f','#7b4a2c'],pr2:['#6db3ff','#3b82d6','#f2d16b'],pr3:['#b48cff','#7a5ab8','#2b2b2b'],pr4:['#6fd3a0','#2fa36b','#c0562d'],pr5:['#ffd54f','#e0a800','#e9a23b'],pr6:['#eef3ff','#aab8ff','#d9dfe8']};
for(const k in prs)FIG[k]=()=>PRN(prs[k][0],prs[k][1],prs[k][2]);
FIG.rug=()=>'<svg viewBox="0 0 110 68"><ellipse cx="55" cy="58" rx="48" ry="6" fill="rgba(48,34,20,.14)"/><g stroke="#e9dcc7" stroke-width="2" stroke-linecap="round"><path d="M8 18H2M8 25H2M8 32H2M8 39H2M8 46H2M102 18h6M102 25h6M102 32h6M102 39h6M102 46h6"/></g><rect x="8" y="8" width="94" height="48" rx="4" fill="#c96547"/><rect x="13" y="13" width="84" height="38" rx="3" fill="#faf4e8"/><rect x="17" y="17" width="76" height="30" rx="2" fill="#d97757"/><rect x="24" y="22" width="62" height="20" rx="2" fill="#f3e7d2"/><polygon points="55,22 72,32 55,42 38,32" fill="#788c5d"/><polygon points="55,26 65,32 55,38 45,32" fill="#e8c36a"/><circle cx="55" cy="32" r="2.8" fill="#c96547"/></svg>';
FIG.bed=()=>'<svg viewBox="0 0 120 100"><ellipse cx="60" cy="92" rx="48" ry="5" fill="rgba(48,34,20,.16)"/><rect x="15" y="18" width="8" height="72" rx="3" fill="#7a5436"/><rect x="97" y="18" width="8" height="72" rx="3" fill="#7a5436"/><circle cx="19" cy="14" r="5" fill="#e5be5e"/><circle cx="101" cy="14" r="5" fill="#e5be5e"/><path d="M21 56V30Q60 12 99 30V56Z" fill="#a87a51"/><path d="M27 52V33Q60 19 93 33V52Z" fill="#f6efe3"/><path d="M40 32L60 44L80 32M40 44L60 32L80 44" stroke="#dfd3be" stroke-width="1.4" fill="none"/><circle cx="60" cy="38" r="1.8" fill="#c9b89c"/><circle cx="44" cy="38" r="1.5" fill="#c9b89c"/><circle cx="76" cy="38" r="1.5" fill="#c9b89c"/><rect x="23" y="42" width="33" height="17" rx="6" fill="#fffdf8" stroke="#e4dac8" stroke-width="1.5"/><rect x="64" y="42" width="33" height="17" rx="6" fill="#fffdf8" stroke="#e4dac8" stroke-width="1.5"/><rect x="44" y="49" width="32" height="10" rx="5" fill="#d97757"/><rect x="18" y="55" width="84" height="10" rx="3" fill="#faf8f3"/><rect x="16" y="61" width="88" height="20" rx="4" fill="#788c5d"/><path d="M20 69h80M20 75h80" stroke="rgba(255,255,255,.22)" stroke-width="1.2"/><rect x="16" y="72" width="88" height="8" rx="2" fill="#d97757"/><rect x="14" y="78" width="92" height="9" rx="2" fill="#8f6644"/><rect x="13" y="66" width="7" height="25" rx="2" fill="#7a5436"/><rect x="100" y="66" width="7" height="25" rx="2" fill="#7a5436"/><circle cx="16.5" cy="64" r="3.5" fill="#e5be5e"/><circle cx="103.5" cy="64" r="3.5" fill="#e5be5e"/></svg>';
FIG.desk=()=>'<svg viewBox="0 0 120 100"><ellipse cx="60" cy="92" rx="48" ry="5" fill="rgba(48,34,20,.15)"/><rect x="26" y="20" width="44" height="28" rx="3" fill="#323740"/><rect x="29" y="23" width="38" height="22" rx="1.5" fill="#74a6cf"/><polygon points="29,23 50,23 36,45 29,45" fill="rgba(255,255,255,.18)"/><rect x="44" y="48" width="8" height="7" fill="#464b54"/><rect x="37" y="54" width="22" height="3" rx="1.5" fill="#464b54"/><path d="M90 55V30Q90 22 83 22" stroke="#c89e3c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M74 26L92 26L87 17H79Z" fill="#f2d68a"/><ellipse cx="83" cy="28" rx="10" ry="3" fill="rgba(255,232,150,.55)"/><rect x="14" y="55" width="92" height="6" rx="2" fill="#d9b484"/><rect x="14" y="59" width="92" height="3" fill="#b48b5c"/><rect x="26" y="55" width="42" height="2" fill="#788c5d"/><rect x="18" y="62" width="7" height="29" rx="1.5" fill="#825b3b"/><rect x="18" y="87" width="7" height="4" rx="1" fill="#e5be5e"/><rect x="74" y="62" width="30" height="29" rx="1.5" fill="#b98e62"/><rect x="77" y="65" width="24" height="6" rx="1" fill="#cfa878"/><rect x="77" y="73" width="24" height="6" rx="1" fill="#cfa878"/><rect x="77" y="81" width="24" height="6" rx="1" fill="#cfa878"/><rect x="85" y="67.5" width="8" height="1.6" rx=".8" fill="#e5be5e"/><rect x="85" y="75.5" width="8" height="1.6" rx=".8" fill="#e5be5e"/><rect x="85" y="83.5" width="8" height="1.6" rx=".8" fill="#e5be5e"/></svg>';
FIG.books=()=>'<svg viewBox="0 0 110 116"><ellipse cx="55" cy="110" rx="40" ry="4" fill="rgba(48,34,20,.16)"/><rect x="14" y="8" width="82" height="6" rx="1.5" fill="#825b3b"/><rect x="18" y="13" width="74" height="4" fill="#a87c52"/><rect x="20" y="17" width="70" height="87" fill="#c49a6c"/><rect x="17" y="17" width="6" height="87" fill="#9c7249"/><rect x="87" y="17" width="6" height="87" fill="#9c7249"/><rect x="16" y="104" width="78" height="6" rx="1" fill="#7a5436"/><rect x="25" y="21" width="60" height="17" fill="#5e422b"/><rect x="25" y="42" width="60" height="17" fill="#5e422b"/><rect x="25" y="63" width="60" height="17" fill="#5e422b"/><rect x="25" y="84" width="60" height="17" fill="#5e422b"/><rect x="28" y="24" width="7" height="14" fill="#d97757"/><rect x="36" y="26" width="6" height="12" fill="#6a9bcc"/><rect x="43" y="23" width="7" height="15" fill="#788c5d"/><rect x="51" y="27" width="6" height="11" fill="#e8c36a"/><circle cx="72" cy="30" r="5.5" fill="#6a9bcc"/><path d="M67 35h10M72 35v3" stroke="#e5be5e" stroke-width="1.5"/><rect x="28" y="44" width="7" height="15" fill="#8e6b4d"/><rect x="36" y="47" width="6" height="12" fill="#faf3e4"/><rect x="43" y="45" width="7" height="14" fill="#d97757"/><rect x="57" y="46" width="7" height="13" fill="#6a9bcc" transform="rotate(-12 60 52)"/><rect x="70" y="48" width="11" height="11" rx="2" fill="#788c5d"/><rect x="28" y="66" width="6" height="14" fill="#e8c36a"/><rect x="35" y="65" width="8" height="15" fill="#c95b45"/><rect x="44" y="68" width="6" height="12" fill="#6a9bcc"/><rect x="51" y="65" width="7" height="15" fill="#788c5d"/><rect x="59" y="67" width="7" height="13" fill="#f3e6cf"/><rect x="67" y="65" width="8" height="15" fill="#3b5b7a"/><rect x="29" y="88" width="22" height="6" rx="1" fill="#d97757"/><rect x="31" y="94" width="20" height="6" rx="1" fill="#788c5d"/><rect x="59" y="86" width="7" height="15" fill="#e8c36a"/><rect x="67" y="88" width="6" height="13" fill="#6a9bcc"/><rect x="74" y="86" width="7" height="15" fill="#c95b45"/><path d="M29 28h5M44 27h5M44 49h5M36 69h6M68 69h6" stroke="#e8c36a" stroke-width="1"/></svg>';
FIG.sofa=()=>'<svg viewBox="0 0 120 90"><ellipse cx="60" cy="82" rx="49" ry="5" fill="rgba(48,34,20,.16)"/><rect x="18" y="68" width="7" height="13" rx="1.5" fill="#7a5436"/><rect x="95" y="68" width="7" height="13" rx="1.5" fill="#7a5436"/><rect x="18" y="77" width="7" height="4" rx="1" fill="#e5be5e"/><rect x="95" y="77" width="7" height="4" rx="1" fill="#e5be5e"/><rect x="14" y="64" width="92" height="7" rx="2" fill="#825b3b"/><rect x="16" y="20" width="88" height="36" rx="10" fill="#c96547"/><rect x="22" y="25" width="76" height="24" rx="7" fill="#d97757"/><circle cx="38" cy="36" r="2" fill="#a84e34"/><circle cx="60" cy="36" r="2" fill="#a84e34"/><circle cx="82" cy="36" r="2" fill="#a84e34"/><rect x="21" y="34" width="16" height="16" rx="4" fill="#faf4e8" transform="rotate(-8 29 42)"/><rect x="82" y="33" width="16" height="16" rx="4" fill="#e8c36a" transform="rotate(9 90 41)"/><rect x="40" y="36" width="16" height="14" rx="4" fill="#788c5d"/><rect x="18" y="47" width="27" height="17" rx="5" fill="#e38667"/><rect x="46.5" y="47" width="27" height="17" rx="5" fill="#e38667"/><rect x="75" y="47" width="27" height="17" rx="5" fill="#e38667"/><rect x="8" y="37" width="15" height="29" rx="6" fill="#c25e40"/><rect x="97" y="37" width="15" height="29" rx="6" fill="#c25e40"/><path d="M97 38h13v18l-4 7-4-4-5 5z" fill="#f3e6d2"/></svg>';
FIG.dresser=()=>'<svg viewBox="0 0 110 100"><ellipse cx="55" cy="92" rx="42" ry="4" fill="rgba(48,34,20,.16)"/><rect x="18" y="76" width="7" height="15" rx="1.5" fill="#7a5436"/><rect x="85" y="76" width="7" height="15" rx="1.5" fill="#7a5436"/><rect x="18" y="87" width="7" height="4" rx="1" fill="#e5be5e"/><rect x="85" y="87" width="7" height="4" rx="1" fill="#e5be5e"/><rect x="12" y="20" width="86" height="6" rx="2" fill="#e3c398"/><rect x="14" y="25" width="82" height="53" rx="2" fill="#c89e6d"/><rect x="20" y="30" width="70" height="13" rx="1.5" fill="#dbb88a" stroke="#a67c50" stroke-width="1"/><rect x="20" y="46" width="70" height="13" rx="1.5" fill="#dbb88a" stroke="#a67c50" stroke-width="1"/><rect x="20" y="62" width="70" height="13" rx="1.5" fill="#dbb88a" stroke="#a67c50" stroke-width="1"/><rect x="33" y="35" width="10" height="2.4" rx="1.2" fill="#e5be5e"/><rect x="67" y="35" width="10" height="2.4" rx="1.2" fill="#e5be5e"/><rect x="33" y="51" width="10" height="2.4" rx="1.2" fill="#e5be5e"/><rect x="67" y="51" width="10" height="2.4" rx="1.2" fill="#e5be5e"/><rect x="33" y="67" width="10" height="2.4" rx="1.2" fill="#e5be5e"/><rect x="67" y="67" width="10" height="2.4" rx="1.2" fill="#e5be5e"/></svg>';
FIG.tv=()=>'<svg viewBox="0 0 120 96"><ellipse cx="60" cy="89" rx="50" ry="4" fill="rgba(48,34,20,.16)"/><rect x="6" y="22" width="13" height="66" rx="2" fill="#2c2f36"/><circle cx="12.5" cy="40" r="3.6" fill="#c99e52"/><circle cx="12.5" cy="56" r="4.4" fill="#a87d3a"/><rect x="101" y="22" width="13" height="66" rx="2" fill="#2c2f36"/><circle cx="107.5" cy="40" r="3.6" fill="#c99e52"/><circle cx="107.5" cy="56" r="4.4" fill="#a87d3a"/><rect x="27" y="14" width="66" height="40" rx="3" fill="#23262c"/><rect x="30" y="17" width="60" height="34" rx="1.5" fill="#6a9bcc"/><path d="M30 42 L48 30 L64 42 L78 32 L90 42 V51 H30 Z" fill="#4f6d52"/><circle cx="76" cy="25" r="5" fill="#f2cf72"/><polygon points="30,17 50,17 34,51 30,51" fill="rgba(255,255,255,.16)"/><rect x="55" y="54" width="10" height="6" fill="#42464f"/><rect x="44" y="59" width="32" height="3" rx="1.5" fill="#42464f"/><rect x="22" y="62" width="76" height="5" rx="1.5" fill="#e0be92"/><rect x="23" y="66" width="74" height="17" rx="1.5" fill="#c99d6a"/><rect x="46" y="69" width="28" height="11" rx="1" fill="#423225"/><rect x="28" y="83" width="6" height="6" fill="#7a5436"/><rect x="86" y="83" width="6" height="6" fill="#7a5436"/><rect x="28" y="87" width="6" height="2" fill="#e5be5e"/><rect x="86" y="87" width="6" height="2" fill="#e5be5e"/></svg>';
FIG.chair=()=>'<svg viewBox="0 0 100 104"><ellipse cx="50" cy="96" rx="32" ry="4" fill="rgba(48,34,20,.16)"/><rect x="26" y="72" width="6" height="23" rx="1.5" fill="#7a5436"/><rect x="68" y="72" width="6" height="23" rx="1.5" fill="#7a5436"/><rect x="26" y="91" width="6" height="4" rx="1" fill="#e5be5e"/><rect x="68" y="91" width="6" height="4" rx="1" fill="#e5be5e"/><path d="M20 56V26Q50 10 80 26V56Z" fill="#517fa8"/><path d="M26 52V29Q50 17 74 29V52Z" fill="#6a9bcc"/><circle cx="40" cy="37" r="1.8" fill="#40688c"/><circle cx="60" cy="37" r="1.8" fill="#40688c"/><rect x="34" y="44" width="32" height="12" rx="4" fill="#e8c36a"/><rect x="22" y="55" width="56" height="16" rx="5" fill="#7fb0db"/><rect x="16" y="44" width="12" height="26" rx="5" fill="#4d789f"/><rect x="72" y="44" width="12" height="26" rx="5" fill="#4d789f"/><rect x="20" y="69" width="60" height="5" rx="2" fill="#7a5436"/></svg>';
FIG.chest=()=>'<svg viewBox="0 0 110 92"><ellipse cx="55" cy="85" rx="44" ry="4" fill="rgba(48,34,20,.16)"/><rect x="20" y="76" width="10" height="8" rx="2" fill="#6d492d"/><rect x="80" y="76" width="10" height="8" rx="2" fill="#6d492d"/><path d="M16 40Q16 20 55 20Q94 20 94 40Z" fill="#a87646"/><rect x="14" y="40" width="82" height="38" rx="3" fill="#be8a56"/><rect x="14" y="38" width="82" height="6" rx="2" fill="#8c5f36"/><rect x="26" y="24" width="7" height="54" fill="#7a502c"/><rect x="77" y="24" width="7" height="54" fill="#7a502c"/><rect x="26" y="24" width="7" height="54" fill="#e5be5e" opacity=".45"/><rect x="77" y="24" width="7" height="54" fill="#e5be5e" opacity=".45"/><rect x="14" y="40" width="7" height="7" fill="#e5be5e"/><rect x="89" y="40" width="7" height="7" fill="#e5be5e"/><rect x="14" y="71" width="7" height="7" fill="#e5be5e"/><rect x="89" y="71" width="7" height="7" fill="#e5be5e"/><rect x="47" y="35" width="16" height="18" rx="3" fill="#e5be5e"/><circle cx="55" cy="43" r="3" fill="#6d492d"/><rect x="53.5" y="44" width="3" height="5" fill="#6d492d"/></svg>';
FIG.tub=()=>'<svg viewBox="0 0 120 88"><ellipse cx="60" cy="80" rx="48" ry="5" fill="rgba(48,34,20,.14)"/><path d="M26 70l-5 10h8l4-10zM94 70l5 10h-8l-4-10z" fill="#e5be5e"/><path d="M100 38V20Q100 12 91 12Q84 12 84 19" stroke="#e5be5e" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M14 40H106L98 68Q95 75 84 75H36Q25 75 22 68Z" fill="#faf8f3" stroke="#e0d9cc" stroke-width="1.5"/><rect x="10" y="36" width="100" height="7" rx="3.5" fill="#fffdf9" stroke="#e0d9cc" stroke-width="1.2"/><ellipse cx="60" cy="39" rx="42" ry="3.5" fill="#a8d8ee"/><circle cx="38" cy="33" r="4" fill="#fff" opacity=".88"/><circle cx="46" cy="30" r="3" fill="#fff" opacity=".82"/><circle cx="62" cy="33" r="3.5" fill="#fff" opacity=".85"/></svg>';
FIG.tent=()=>'<svg viewBox="0 0 116 112"><ellipse cx="58" cy="103" rx="46" ry="5" fill="rgba(48,34,20,.15)"/><line x1="48" y1="8" x2="66" y2="30" stroke="#9e744b" stroke-width="4" stroke-linecap="round"/><line x1="68" y1="8" x2="50" y2="30" stroke="#9e744b" stroke-width="4" stroke-linecap="round"/><polygon points="58,18 14,102 102,102" fill="#f5ede0"/><polygon points="58,18 32,102 45,102" fill="#d97757"/><polygon points="58,18 84,102 71,102" fill="#d97757"/><path d="M58 34 L36 102 H80 Z" fill="#3a2f26"/><ellipse cx="58" cy="94" rx="13" ry="6" fill="#788c5d"/><circle cx="52" cy="91" r="4" fill="#e8c36a"/><path d="M58 34 Q46 68 30 78 L36 102 Z" fill="#faf4e8" opacity=".88"/><path d="M58 34 Q70 68 86 78 L80 102 Z" fill="#efe6d6" opacity=".92"/><polygon points="44,11 56,14 46,19" fill="#e8c36a"/><polygon points="72,11 60,14 70,19" fill="#788c5d"/><g fill="#ffe794"><circle cx="46" cy="54" r="2.2"/><circle cx="58" cy="48" r="2.2"/><circle cx="70" cy="54" r="2.2"/></g></svg>';
FIG.plant=()=>'<svg viewBox="0 0 100 112"><ellipse cx="50" cy="105" rx="28" ry="4" fill="rgba(48,34,20,.16)"/><rect x="30" y="76" width="5" height="28" rx="1.5" fill="#7a5436"/><rect x="65" y="76" width="5" height="28" rx="1.5" fill="#7a5436"/><rect x="30" y="84" width="40" height="4" rx="1" fill="#9c7249"/><path d="M27 56H73L68 84H32Z" fill="#d97757"/><rect x="25" y="53" width="50" height="7" rx="2.5" fill="#e48a6b"/><path d="M36 60v22M45 60v22M55 60v22M64 60v22" stroke="#bf6044" stroke-width="1.4" opacity=".6"/><rect x="28" y="82" width="44" height="3" rx="1.5" fill="#e5be5e"/><path d="M50 53Q40 34 26 30Q30 48 48 53Z" fill="#5e824d"/><path d="M50 53Q60 34 74 30Q70 48 52 53Z" fill="#6f975d"/><path d="M50 53Q32 28 32 14Q48 16 50 42Z" fill="#789c62"/><path d="M50 53Q68 28 68 14Q52 16 50 42Z" fill="#8bb072"/><path d="M50 46Q40 20 50 8Q60 20 50 46Z" fill="#678d53"/></svg>';
FIG.mirror=()=>'<svg viewBox="0 0 88 118"><ellipse cx="44" cy="111" rx="28" ry="4" fill="rgba(48,34,20,.15)"/><rect x="18" y="102" width="52" height="8" rx="3" fill="#7a5436"/><path d="M20 102V38A24 24 0 0 1 68 38V102Z" fill="#d9b252"/><path d="M24 100V38A20 20 0 0 1 64 38V100Z" fill="#e8c36a"/><path d="M27 98V38A17 17 0 0 1 61 38V98Z" fill="#cde6f4"/><polygon points="27,48 48,22 57,24 27,66" fill="rgba(255,255,255,.55)"/><polygon points="34,98 61,60 61,72 44,98" fill="rgba(255,255,255,.35)"/></svg>';
/* --- catalog --- */
const ITEMS=[];const IT={};
const add=(id,n,c,p,s,a,k,o)=>{const it=Object.assign({id,n,c,p,s,k:k||'f'},FIG[a]?{a}:{e:a},o||{});ITEMS.push(it);IT[id]=it};
[['fz1','Mochi',45],['fz2','Pom',45],['fz3','Bao',60],['fz4','Sky',60],['fz5','Honey',90],['fz6','Berry',120],['fz7','Cosmo',180],['fz8','Aurora',300]].forEach(x=>add(x[0],x[1]+' (Fuzzy Pal)','fuzzy',x[2],62,x[0],'t',{u:1}));
[['pk1','Embo',50],['pk2','Dripa',50],['pk3','Sprig',60],['pk4','Zappo',70],['pk5','Pebbo',100],['pk6','Frostie',130],['pk7','Puffo',200],['pk8','Twinkl',350]].forEach(x=>add(x[0],x[1]+' (Pocket Pal)','pocket',x[2],60,x[0],'t',{u:1}));
[['pr1','Princess Rosalind',70],['pr2','Princess Seraphina',90],['pr3','Princess Isolde',110],['pr4','Princess Maribel',150],['pr5','Princess Aurelia',220],['pr6','Princess Celestine',400]].forEach(x=>add(x[0],x[1],'prin',x[2],76,x[0],'t',{u:1}));
[['teddy','Teddy bear',30,'🧸',50],['unicorn','Unicorn',80,'🦄',58],['robot','Robot',60,'🤖',54],['rocket','Rocket',70,'🚀',58],['dino','Dino',55,'🦖',58],['castle','Toy castle',120,'🏰',74],['train','Toy train',65,'🚂',54],['console','Game console',90,'🎮',46],['kite','Kite',25,'🪁',50],['ball','Ball',20,'⚽',36],['carousel','Carousel horse',70,'🎠',62],['puzzle','Puzzle',20,'🧩',38],['balloons','Balloons',15,'🎈',50],['skate','Skateboard',35,'🛹',46],['guitar','Guitar',50,'🎸',56],['drum','Drum',45,'🥁',48],['piano','Keyboard',70,'🎹',56],['scope','Telescope',85,'🔭',60],['yoyo','Yo-yo',10,'🪀',32]].forEach(x=>add(x[0],x[1],'toy',x[2],x[4],x[3],'t'));
[['sofa','Cozy sofa',80,'sofa',84],['bed','Comfy bed',90,'bed',84],['chair','Chair',25,'chair',50],['desk','Computer desk',70,'desk',58],['tv','TV',60,'tv',58],['books','Bookshelf',45,'books',58],['dresser','Dresser',50,'dresser',60],['mirror','Mirror',40,'mirror',66],['tub','Bathtub',70,'tub',66],['plant','House plant',20,'plant',54],['tent','Play tent',60,'tent',72],['chest','Toy chest',30,'chest',48],['rug','Woven rug',30,'rug',92,{flat:1}]].forEach(x=>add(x[0],x[1],'furn',x[2],x[4],x[3],'f',x[5]));
[['pic','Picture frame',20,'🖼️',46],['window','Window',35,'🪟',62],['clock','Wall clock',25,'🕰️',44],['paint','Painting',30,'🎨',46],['rainbow','Rainbow banner',40,'🌈',66],['lights','Fairy lights',30,'✨',48],['trophy','Trophy',60,'🏆',46],['flag','Flag',20,'🏁',40],['map','World map',35,'🗺️',58],['disco','Disco ball',75,'🪩',48],['butterfly','Butterflies',15,'🦋',36],['moon','Moon lamp',55,'🌙',46],['heart','Big heart',10,'❤️',38]].forEach(x=>add(x[0],x[1],'decor',x[2],x[4],x[3],'w'));
[['tree','Big tree',40,'🌳',96],['pine','Pine tree',40,'🌲',92],['tulip','Tulips',12,'🌷',40],['sunflower','Sunflower',15,'🌻',48],['rose','Roses',14,'🌹',40],['fountain','Fountain',100,'⛲',84],['slide','Slide',110,'🛝',84],['puppy','Puppy',90,'🐕',54],['kitten','Kitten',90,'🐈',50],['bunny','Bunny',70,'🐇',46],['nest','Bird nest',35,'🪺',40],['duck','Duck',40,'🦆',42],['cottage','Little cottage',150,'🏡',88],['bike','Bike',60,'🚲',60],['umbrella','Beach umbrella',45,'⛱️',64],['fire','Campfire',40,'🔥',46],['circus','Circus tent',120,'🎪',92]].forEach(x=>add(x[0],x[1],'garden',x[2],x[4],x[3]));
if(IT.rug)IT.rug.flat=1;
/* --- paint (aligned with LearnQuest warm palette, all legacy IDs kept) --- */
const PN={};const PTYPES={wall:[],floor:[],roof:[],door:[]};
const addP=(t,id,n,c,p,bg)=>{const o={id:t[0]+'-'+id,n,c,p,t,bg:bg||c};PN[o.id]=o;PTYPES[({w:'wall',f:'floor',r:'roof',d:'door'})[t[0]]].push(o)};
[['cream','Warm cream','#f3ede2',0],['white','Chalk white','#faf9f5',0],['sand','Warm sand','#ece4d4',10],['sage','Sage green','#d5e0cc',15],['terracotta','Warm clay','#e8bca6',15],['slate','Slate blue','#c7d8e8',15],['sky','Sky blue','#cfe6f5',10],['mint','Mint','#d3ecd8',10],['blush','Blush pink','#f4dce0',10],['lemon','Soft lemon','#f7eec4',10],['lavender','Lavender','#e4dcf2',15],['peach','Peach','#f6dac4',15],['teal','Teal','#9bc9c3',20],['coral','Coral','#e4a48d',20],['navy','Deep navy','#334c6b',25],['forest','Forest green','#5a7d56',25]].forEach(x=>addP('wall',x[0],x[1],x[2],x[3]));
addP('wall','stripes','Soft stripes','#f2e1de',30,'repeating-linear-gradient(90deg,#f2e1de 0 22px,#faf9f5 22px 44px)');
addP('wall','dots','Polka dots','#e5f0f7',30,'radial-gradient(#9abdd8 3px,transparent 4px) 0 0/28px 28px,#eff5f9');
addP('wall','stars','Starry night','#2f3f60',40,'radial-gradient(#fff 1.5px,transparent 2px) 0 0/34px 34px,radial-gradient(#e8c36a 1px,transparent 1.5px) 17px 17px/34px 34px,#2f3f60');
addP('wall','clouds','Cloud sky','#dcebf6',40,'radial-gradient(ellipse 30px 12px at 30% 30%,#fff,transparent 70%) 0 0/120px 90px,radial-gradient(ellipse 36px 14px at 70% 65%,#fff,transparent 70%) 0 0/120px 90px,#d4e7f4');
addP('wall','rainbow','Pastel rainbow','#f8e8dc',60,'linear-gradient(180deg,#f4c2ba,#f8dfc1,#f7efc4,#cbe3cb,#c8dff0)');
[['wood','Honey oak','#d7b488',0,'repeating-linear-gradient(90deg,#d7b488 0 38px,#c8a376 38px 40px)'],['light','Pale birch','#e8d2b0',15,'repeating-linear-gradient(90deg,#e8d2b0 0 38px,#dcc39f 38px 40px)'],['carpB','Slate rug','#8eaec9',20,'#8eaec9'],['carpP','Rose rug','#dcaab4',20,'#dcaab4'],['tile','Checker tiles','#eae8e1',25,'conic-gradient(#f5f3ee 25%,#d6d1c6 0 50%,#f5f3ee 0 75%,#d6d1c6 0) 0 0/50px 50px'],['stone','Warm stone','#bdb5a8',25,'#bdb5a8'],['grass','Sage lawn','#86b56d',0,'repeating-linear-gradient(90deg,#86b56d 0 30px,#7ba963 30px 60px)']].forEach(x=>addP('floor',x[0],x[1],x[2],x[3],x[4]));
[['terra','Terracotta','#b85e3f',0],['navy','Slate navy','#334c6b',15],['green','Sage roof','#56734e',15],['purple','Plum','#7a5c9e',15],['pink','Dusty rose','#cf8399',15],['gold','Warm gold','#c99e32',30]].forEach(x=>addP('roof',x[0],x[1],x[2],x[3]));
[['brown','Walnut','#6a4d34',0],['red','Barn red','#b34335',8],['blue','Slate blue','#4975a3',8],['yellow','Mustard','#d4a938',8],['pink','Dusty rose','#cf8399',8],['teal','Deep sage','#477a6e',8]].forEach(x=>addP('door',x[0],x[1],x[2],x[3]));
/* --- purchasable house elevations --- */
const ELEVATIONS=[
 {id:'cottage',n:'Classic Cottage',p:0,d:'Cozy pitched roof, dormer window and chimney'},
 {id:'modern',n:'Modern Villa',p:80,d:'Flat roof, big glass windows and wood balcony'},
 {id:'tudor',n:'Storybook Tudor',p:120,d:'Steep timber gables and arched oak doorway'},
 {id:'farmhouse',n:'Sunny Farmhouse',p:150,d:'Wide front porch with columns and shutters'},
 {id:'treehouse',n:'Treehouse Retreat',p:200,d:'Timber cabin nestled high in a grand oak'},
 {id:'castle',n:'Royal Manor',p:280,d:'Twin turrets, pennants and grand arch entry'}
];
const ELEV={};ELEVATIONS.forEach(e=>ELEV[e.id]=e);
const elevOwn=(h,id)=>!ELEV[id]?false:ELEV[id].p===0||!!(h.elevs&&h.elevs[id]);
/* --- state + normalization (100% backward-compatible with Supabase JSONB) --- */
const DEFH={walls:{living:'w-cream',bed:'w-sand',play:'w-sage',garden:'w-sky'},floors:{living:'f-wood',bed:'f-light',play:'f-wood',garden:'f-grass'},roof:'r-terra',door:'d-brown',elev:'cottage',elevs:{cottage:1}};
function HM(h){h=h||(S.home=S.home||{});h.name=h.name||'';h.pub=h.pub!==false;h.walls=Object.assign({},DEFH.walls,h.walls);h.floors=Object.assign({},DEFH.floors,h.floors);h.roof=PN[h.roof]?h.roof:DEFH.roof;h.door=PN[h.door]?h.door:DEFH.door;h.elev=ELEV[h.elev]?h.elev:'cottage';h.elevs=Object.assign({cottage:1},h.elevs);h.paints=h.paints||{};h.owned=h.owned||{};h.placed=Array.isArray(h.placed)?h.placed.filter(p=>p&&IT[p.k]):[];h.street=h.street&&typeof h.street==='object'?h.street:{};h.seq=h.seq||1;return h}
const uOwned=(h,k)=>h.owned[k]||0,uPlaced=(h,k)=>h.placed.filter(p=>p.k===k).length,uLeft=(h,k)=>uOwned(h,k)-uPlaced(h,k);
const pOwn=(h,id)=>!PN[id]?false:PN[id].p===0||!!h.paints[id];
const hVal=h=>h.placed.reduce((a,p)=>a+(IT[p.k]?IT[p.k].p:0),0);
const hName=(h,o)=>(h.name&&String(h.name).replace(/[<>&"'`]/g,'').slice(0,22))||(o+'\u2019s house');
const ctLabel=c=>(UCATS.find(x=>x[0]==c)||[0,'Item'])[1];
const NB_ITEMS=new Set(['sofa','bed','chair','desk','tv','books','dresser','mirror','tub','plant','tent','chest','rug','fz1','fz2','fz3','fz4','fz5','fz6','fz7','fz8','pk1','pk2','pk3','pk4','pk5','pk6','pk7','pk8','pr1','pr2','pr3','pr4','pr5','pr6','teddy','unicorn','robot','rocket','dino','castle','train','console','kite','ball','carousel','puzzle','balloons','skate','guitar','drum','piano','scope','yoyo','pic','window','clock','paint','rainbow','lights','trophy','flag','map','disco','butterfly','moon','heart','tree','pine','tulip','sunflower','rose','fountain','slide','puppy','kitten','bunny','nest','duck','cottage','bike','umbrella','fire','circus']);
const artHTML=it=>NB_ITEMS.has(it.id)?`<img class="nb-it" src="assets/items/${it.id}.webp" alt="" draggable="false" loading="lazy">`:it.a?`<span class="svg">${FIG[it.a]()}</span>`:`<span class="em">${it.e}</span>`;
const wallBG=id=>{const p=PN[id]||PN['w-cream'];return p.bg.includes('(')?p.bg:p.c},floorBG=id=>(PN[id]||PN['f-wood']).bg;
const LIGHTEN=(hex,t)=>mixHex(hex,'#ffffff',t),DARKEN=(hex,t)=>mixHex(hex,'#000000',t);
function mixHex(a,b,t){const p=h=>{h=String(h||'#cccccc').replace('#','');if(h.length==3)h=h.split('').map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16)||0)};const A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
/* --- architectural house elevations SVG (unique defs IDs per render) --- */
let HF_SEQ=0;
function houseFront(h,elevOverride){h=HM(h);const elId=elevOverride&&ELEV[elevOverride]?elevOverride:h.elev||'cottage';
 const uid='hf'+(++HF_SEQ),roof=(PN[h.roof]||PN['r-terra']).c,roofD=DARKEN(roof,.18),roofL=LIGHTEN(roof,.18),door=(PN[h.door]||PN['d-brown']).c;
 const wp=PN[h.walls.living],wb=(wp&&!wp.bg.includes('('))?wp.c:'#f3ede2',wbD=DARKEN(wb,.08),trim='#faf8f3',win='#b7ddf2',winD='#90c4e3';
 const winBox=(x,y,w,hh,mull=1)=>`<rect x="${x-3}" y="${y-3}" width="${w+6}" height="${hh+6}" rx="3" fill="${trim}"/><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="2" fill="url(#${uid}w)"/>${mull?`<rect x="${x+w/2-1.5}" y="${y}" width="3" height="${hh}" fill="${trim}"/><rect x="${x}" y="${y+hh/2-1.5}" width="${w}" height="3" fill="${trim}"/>`:''}<rect x="${x-4}" y="${y+hh+1}" width="${w+8}" height="5" rx="2" fill="#e2d8c8"/>`;
 const base=`<defs><linearGradient id="${uid}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8d9ec"/><stop offset=".68" stop-color="#e5f1f6"/><stop offset="1" stop-color="#f7f3ea"/></linearGradient><linearGradient id="${uid}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${winD}"/><stop offset="1" stop-color="#e6f4fb"/></linearGradient></defs>`
  +`<rect width="420" height="260" fill="url(#${uid}s)"/><circle cx="356" cy="48" r="24" fill="#f3d478" opacity=".92"/>`
  +`<ellipse cx="86" cy="52" rx="34" ry="11" fill="#fff" opacity=".88"/><ellipse cx="114" cy="46" rx="22" ry="9" fill="#fff" opacity=".9"/><ellipse cx="290" cy="64" rx="28" ry="9" fill="#fff" opacity=".78"/>`
  +`<rect y="204" width="420" height="56" fill="#89b572"/><rect y="204" width="420" height="8" fill="#77a261" opacity=".5"/>`;
 let body='';
 if(elId==='modern'){
  body=`<path d="M188 214h48l28 46H160z" fill="#dfd7c8"/><rect x="86" y="130" width="248" height="84" rx="2" fill="${wb}"/><rect x="132" y="64" width="194" height="72" rx="2" fill="${wbD}"/><rect x="122" y="56" width="214" height="12" rx="2" fill="${roof}"/><rect x="78" y="124" width="128" height="10" rx="2" fill="${roofD}"/>`
   +`<rect x="132" y="134" width="38" height="80" fill="#c79e6e"/><g fill="#a98052">${[0,1,2,3].map(i=>`<rect x="${137+i*9}" y="134" width="3" height="80"/>`).join('')}</g>`
   +`${winBox(100,148,22,42,0)}${winBox(242,144,74,50,1)}${winBox(152,78,64,42,1)}${winBox(234,78,74,42,1)}`
   +`<rect x="132" y="106" width="106" height="20" fill="rgba(250,248,243,.32)"/><rect x="132" y="106" width="106" height="3" fill="${trim}"/>`
   +`<rect x="184" y="152" width="42" height="62" rx="3" fill="${door}"/><circle cx="218" cy="184" r="3" fill="#e8c36a"/>`
   +`<ellipse cx="64" cy="208" rx="18" ry="15" fill="#5e8750"/><ellipse cx="352" cy="206" rx="20" ry="18" fill="#5e8750"/><ellipse cx="372" cy="212" rx="14" ry="11" fill="#70995d"/>`;
 } else if(elId==='tudor'){
  body=`<path d="M188 214h44l26 46H162z" fill="#dfd7c8"/><rect x="274" y="42" width="24" height="54" fill="#9c5c44"/><rect x="270" y="38" width="32" height="7" rx="1" fill="#7d4733"/>`
   +`<rect x="92" y="114" width="236" height="100" fill="${wb}"/><polygon points="92,114 210,40 328,114" fill="${wbD}"/>`
   +`<g fill="#5c422c"><rect x="92" y="152" width="236" height="6"/><rect x="148" y="114" width="6" height="100"/><rect x="266" y="114" width="6" height="100"/><rect x="207" y="54" width="6" height="60"/><polygon points="154,114 207,72 207,79 162,114"/><polygon points="266,114 213,72 213,79 258,114"/></g>`
   +`<polygon points="74,120 210,30 346,120 338,128 210,46 82,128" fill="${roof}"/><polygon points="210,30 346,120 338,128 210,46" fill="${roofD}"/>`
   +`${winBox(106,128,30,18,1)}${winBox(284,128,30,18,1)}${winBox(104,166,34,32,1)}${winBox(282,166,34,32,1)}${winBox(190,82,40,26,1)}`
   +`<path d="M182 214v-44a28 28 0 0 1 56 0v44z" fill="${trim}"/><path d="M188 214v-40a22 22 0 0 1 44 0v40z" fill="${door}"/><circle cx="222" cy="184" r="3" fill="#e8c36a"/>`
   +`<circle cx="72" cy="206" r="18" fill="#5d8251"/><circle cx="348" cy="206" r="18" fill="#5d8251"/><circle cx="66" cy="200" r="4" fill="#d97757"/><circle cx="352" cy="198" r="4" fill="#e8c36a"/>`;
 } else if(elId==='farmhouse'){
  body=`<path d="M184 214h52l30 46H154z" fill="#e2d9c8"/><rect x="86" y="106" width="248" height="108" fill="${wb}"/>`
   +`<polygon points="72,110 210,42 348,110" fill="${roof}"/><polygon points="210,42 348,110 210,110" fill="${roofD}"/>`
   +`<rect x="64" y="142" width="292" height="10" rx="2" fill="${roofD}"/>`
   +`<rect x="74" y="152" width="272" height="62" fill="${wbD}" opacity=".18"/>`
   +`<rect x="74" y="152" width="272" height="6" fill="${trim}"/><rect x="74" y="208" width="272" height="8" fill="#d4cab8"/>`
   +`<g fill="${trim}"><rect x="78" y="152" width="8" height="58"/><rect x="148" y="152" width="8" height="58"/><rect x="264" y="152" width="8" height="58"/><rect x="334" y="152" width="8" height="58"/><rect x="78" y="188" width="76" height="4"/><rect x="264" y="188" width="78" height="4"/></g>`
   +`<g fill="${roofD}"><rect x="96" y="114" width="10" height="22"/><rect x="136" y="114" width="10" height="22"/><rect x="274" y="114" width="10" height="22"/><rect x="314" y="114" width="10" height="22"/></g>`
   +`${winBox(108,114,26,22,1)}${winBox(286,114,26,22,1)}${winBox(98,162,40,34,1)}${winBox(282,162,40,34,1)}${winBox(194,76,32,24,1)}`
   +`<rect x="186" y="156" width="48" height="58" rx="3" fill="${door}"/><circle cx="226" cy="187" r="3" fill="#e8c36a"/>`
   +`<circle cx="54" cy="212" r="14" fill="#5e8750"/><circle cx="368" cy="212" r="14" fill="#5e8750"/>`;
 } else if(elId==='treehouse'){
  body=`<path d="M180 218 Q190 155 186 122 L234 122 Q232 158 242 218z" fill="#7c5636"/><path d="M196 150 Q160 130 130 138" stroke="#7c5636" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M224 148 Q262 128 292 138" stroke="#7c5636" stroke-width="10" fill="none" stroke-linecap="round"/>`
   +`<circle cx="110" cy="86" r="56" fill="#5f8652"/><circle cx="310" cy="90" r="52" fill="#5f8652"/><circle cx="210" cy="54" r="62" fill="#6f975d"/><circle cx="156" cy="70" r="44" fill="#7da569"/><circle cx="268" cy="72" r="42" fill="#7da569"/>`
   +`<rect x="122" y="114" width="176" height="10" rx="3" fill="#b48352"/><rect x="132" y="100" width="156" height="4" fill="#c99b6a"/>`
   +`<g fill="#c99b6a">${[136,154,172,248,266,282].map(x=>`<rect x="${x}" y="100" width="4" height="18"/>`).join('')}</g>`
   +`<rect x="148" y="64" width="124" height="54" fill="${wb}"/><polygon points="134,68 210,24 286,68" fill="${roof}"/><polygon points="210,24 286,68 210,68" fill="${roofD}"/>`
   +`${winBox(162,76,28,24,1)}${winBox(230,76,28,24,1)}<rect x="196" y="76" width="28" height="42" rx="2" fill="${door}"/><circle cx="218" cy="98" r="2.2" fill="#e8c36a"/>`
   +`<g stroke="#966c44" stroke-width="3"><line x1="252" y1="124" x2="252" y2="210"/><line x1="274" y1="124" x2="274" y2="210"/>${[138,154,170,186,202].map(y=>`<line x1="252" y1="${y}" x2="274" y2="${y}"/>`).join('')}</g>`
   +`<path d="M126 116 Q168 128 210 116 Q252 128 294 116" stroke="#d9b266" stroke-width="2" fill="none"/>${[144,170,196,224,250,276].map(x=>`<circle cx="${x}" cy="122" r="3" fill="#ffe694"/>`).join('')}`;
 } else if(elId==='castle'){
  body=`<path d="M180 214h60l32 46H148z" fill="#dfd7c8"/>`
   +`<rect x="74" y="88" width="54" height="126" fill="${wbD}"/><rect x="292" y="88" width="54" height="126" fill="${wbD}"/>`
   +`<polygon points="62,92 101,34 140,92" fill="${roof}"/><polygon points="280,92 319,34 358,92" fill="${roof}"/>`
   +`<line x1="101" y1="34" x2="101" y2="14" stroke="#5c422c" stroke-width="2.5"/><polygon points="101,15 123,22 101,29" fill="#d97757"/>`
   +`<line x1="319" y1="34" x2="319" y2="14" stroke="#5c422c" stroke-width="2.5"/><polygon points="319,15 341,22 319,29" fill="#e8c36a"/>`
   +`<rect x="122" y="102" width="176" height="112" fill="${wb}"/><polygon points="116,104 210,58 304,104" fill="${roofD}"/>`
   +`${[130,152,174,196,218,240,262].map(x=>`<rect x="${x}" y="92" width="14" height="14" fill="${wb}"/>`).join('')}`
   +`${winBox(89,112,24,30,1)}${winBox(307,112,24,30,1)}${winBox(140,122,32,32,1)}${winBox(248,122,32,32,1)}${winBox(194,116,32,26,1)}`
   +`<path d="M180 214v-44a30 30 0 0 1 60 0v44z" fill="${trim}"/><path d="M186 214v-38a24 24 0 0 1 48 0v38z" fill="${door}"/><circle cx="222" cy="186" r="3" fill="#e8c36a"/>`
   +`<ellipse cx="56" cy="198" rx="12" ry="20" fill="#547a49"/><ellipse cx="364" cy="198" rx="12" ry="20" fill="#547a49"/>`;
 } else {
  // classic cottage (default)
  body=`<path d="M182 214h56l32 46H150z" fill="#e2d9c8"/><rect x="266" y="42" width="24" height="54" fill="#a8644a"/><rect x="262" y="38" width="32" height="7" rx="1" fill="#8c503a"/>`
   +`<rect x="92" y="106" width="236" height="108" rx="2" fill="${wb}"/><polygon points="72,112 210,34 348,112" fill="${roof}"/><polygon points="210,34 348,112 210,112" fill="${roofD}"/>`
   +`<rect x="186" y="64" width="48" height="34" fill="${wbD}"/><polygon points="178,66 210,44 242,66" fill="${roofL}"/>${winBox(196,72,28,22,1)}`
   +`${winBox(112,132,46,42,1)}${winBox(262,132,46,42,1)}`
   +`<rect x="176" y="140" width="68" height="74" rx="4" fill="${trim}"/><rect x="182" y="146" width="56" height="68" rx="3" fill="${door}"/><circle cx="226" cy="182" r="3.5" fill="#e8c36a"/>`
   +`<rect x="170" y="210" width="80" height="6" rx="2" fill="#d4cab8"/>`
   +`<ellipse cx="76" cy="204" rx="20" ry="16" fill="#5d8251"/><ellipse cx="344" cy="204" rx="20" ry="16" fill="#5d8251"/><circle cx="70" cy="198" r="4" fill="#d97757"/><circle cx="348" cy="196" r="4" fill="#e8c36a"/>`;
 }
 return `<svg viewBox="0 0 420 260" class="hfront" role="img" aria-label="${esc(ELEV[elId].n)} house front">${base}${body}</svg>`}

/* --- furniture footprints & stackable surfaces --- */
const FOOT={sofa:[.44,.27],bed:[.46,.54],desk:[.38,.25],chest:[.30,.20],dresser:[.28,.20],books:[.32,.18],chair:[.23,.23],tv:[.44,.19],plant:[.18,.18],tub:[.44,.26],tent:[.40,.40],mirror:[.20,.16]};
const SHAPE_IDS=new Set(Object.keys(FOOT));
// z = fraction of ISO.WH above floor where stacked objects rest
const SURFACES={
 bed:{z:.30,spread:.09,n:'bed',words:['bed','mattress','blanket']},
 books:{z:.785,spread:.07,n:'bookshelf',words:['bookshelf','bookcase','shelves','shelf']},
 dresser:{z:.505,spread:.07,n:'dresser',words:['dresser','nightstand','cabinet','drawers','drawer']},
 desk:{z:.465,spread:.09,n:'desk',words:['desk','table','counter']},
 sofa:{z:.28,spread:.09,n:'sofa',words:['sofa','couch']},
 chest:{z:.37,spread:.07,n:'toy chest',words:['toy chest','toy box','chest','box']},
 chair:{z:.29,spread:.04,n:'chair',words:['chair','seat']},
 tv:{z:.285,spread:.08,n:'TV stand',words:['tv stand','tv console','console','stand']},
 tub:{z:.28,spread:.07,n:'bathtub',words:['bathtub','bath tub','tub']},
 tent:{z:.12,spread:.06,n:'play tent',words:['play tent','tent']},
 rug:{z:.015,spread:.10,n:'rug',words:['round rug','woven rug','rug','carpet']}
};
const canHost=k=>IT[k]&&IT[k].k!=='w';
function hostSurfaceZ(host){if(SURFACES[host.k])return SURFACES[host.k].z;const s=IT[host.k]?IT[host.k].s*(host.z||1):48;return isoClamp(s/210,.16,.48)}
function stackSiblings(h,hostId){return h.placed.filter(q=>q.on===hostId).sort((a,b)=>String(a.i).localeCompare(String(b.i)))}
function stackOffset(h,p,host){const sibs=stackSiblings(h,host.i),idx=Math.max(0,sibs.findIndex(q=>q.i===p.i)),cnt=sibs.length;
 if(cnt<=1)return[0,0];const sp=SURFACES[host.k]?SURFACES[host.k].spread:.07;const ang=(idx/cnt)*Math.PI*2;
 return[Math.cos(ang)*sp*(cnt===2?0.9:1),Math.sin(ang)*sp*0.65]}
function stackRoot(h,p){const seen=new Set();let cur=p;while(cur&&cur.on&&!seen.has(cur.on)){seen.add(cur.on);const nxt=h.placed.find(q=>q.i===cur.on&&q.r===cur.r);if(!nxt)break;cur=nxt}return cur}
function stackDepth(h,p){const seen=new Set();let cur=p,d=0;while(cur&&cur.on&&!seen.has(cur.on)){seen.add(cur.on);const nxt=h.placed.find(q=>q.i===cur.on&&q.r===cur.r);if(!nxt)break;cur=nxt;d++}return d}
function stackHeightZ(h,p){const seen=new Set();let cur=p,z=0;while(cur&&cur.on&&!seen.has(cur.on)){seen.add(cur.on);const nxt=h.placed.find(q=>q.i===cur.on&&q.r===cur.r);if(!nxt)break;z+=hostSurfaceZ(nxt);cur=nxt}return isoClamp(z,0,.86)}
function wouldCycle(h,childId,hostId){if(childId===hostId)return true;let cur=h.placed.find(q=>q.i===hostId);const seen=new Set();while(cur&&cur.on&&!seen.has(cur.on)){if(cur.on===childId)return true;seen.add(cur.on);cur=h.placed.find(q=>q.i===cur.on)}return false}
function uSyncChildrenRoom(h,host){for(const c of h.placed)if(c.on===host.i&&c.r!==host.r){c.r=host.r;uSyncChildrenRoom(h,c)}}
function uUnstackChildren(h,hostId){const host=h.placed.find(q=>q.i===hostId);h.placed.forEach(c=>{if(c.on===hostId){delete c.on;if(host){c.x=host.x;c.y=Math.max(204,host.y)}}})}

/* --- unified watercolor 3D room view --- */
const getUView=()=>'exploded';
const setUViewPref=()=>{};
let UW=null,UA_cat='fuzzy';
function uStop(){if(UW)UW.on=false;if(typeof stStopWeather==='function')stStopWeather();if(typeof petStopRoom==='function')petStopRoom();if(typeof avatarStopRoom==='function')avatarStopRoom();if(typeof parkStop==='function')parkStop()}
function uViewToggleHTML(){return ''}
function uSetView(){if(!UW)return;UW.view='exploded';if(UW.mode==='edit')uEditRender();else if(UW.inside)uWalkPage()}
function roomTheme(h,ri){
 const R_=ROOMS[ri]||ROOMS[0],gar=R_.id==='garden';
 const seed=(UW&&UW.id)||((typeof USER!=='undefined'&&USER&&USER.id)||((typeof P!=='undefined'&&P&&P.cur)||((typeof S!=='undefined'&&S&&S.name)||'')));
 const info=(typeof stGetThemeForHome==='function')?stGetThemeForHome(h,seed):null;
 const t=info?info.theme:null;
 const def=info?info.def:{n:'Sage Storybook Cottage',e:'🌿',id:'cottage',file:'house-cottage.webp'};
 const customW=h&&h.customPaint&&h.customPaint['w_'+R_.id];
 const customF=h&&h.customPaint&&h.customPaint['f_'+R_.id];
 const wid=gar?null:(h.walls[R_.id]||'w-cream');
 const fid=h.floors[R_.id]||'f-wood';
 const wall=gar?'#b8d9ec':(!customW&&t?(ri===1?t.wallBed:ri===2?t.wallPlay:t.wall):(PN[wid]||PN['w-cream']).c);
 const floor=gar?'#86b56d':(!customF&&t?(ri===1?t.floorBed:ri===2?t.floorPlay:t.floor):(PN[fid]||PN['f-wood']).c);
 const wallMat=gar?'OPEN SKY':(!customW&&t?def.n.toUpperCase().split(' ').slice(0,2).join(' ')+' PLASTER':((PN[wid]||PN['w-cream']).n.toUpperCase()));
 const floorMat=gar?'GARDEN LAWN':(!customF&&t?(ri===1?'PALE BIRCH PLANKS':'HONEY OAK PLANKS'):((PN[fid]||PN['f-wood']).n.toUpperCase()));
 return {wall,floor,wallMat,floorMat,wid:customW?wid:null,fid:customF?fid:'f-wood',trim:t?t.trim:'#fbfaf6',slabL:t?t.slabL:'#be986e',slabR:t?t.slabR:'#a47e54',bg0:gar?'#e2f1fa':(t?t.bg0:'#e5ecef'),bg1:gar?'#b9d8ea':(t?t.bg1:'#cad8e0'),accent:t?t.accent:'#c99e52',def,styleId:def.id||'cottage',styleFile:def.file||'house-cottage.webp',customW:!!customW,customF:!!customF};
}
function houseInteriorChipHTML(h){
 const rt=roomTheme(h,0);
 const src=(typeof STREET_CORE!=='undefined'&&STREET_CORE&&STREET_CORE.ASSET_BASE?STREET_CORE.ASSET_BASE:'assets/street/')+rt.styleFile;
 return `<span class="hmatch-chip" title="Room interior matches ${esc(rt.def.n)}"><img src="${src}" alt=""><span><b>${esc(rt.def.e)} ${esc(rt.def.n)}</b><small>Inside your house</small></span></span>`;
}
const FURN_BASE_TILT={};
const NB_BBOX={"ball":[0.039,0.039,0.957,0.961],"balloons":[0.18,0.039,0.816,0.961],"bed":[0.016,0.219,0.984,1],"bike":[0.016,0.32,0.984,1],"books":[0.18,0.031,0.816,1],"bunny":[0.055,0.031,0.941,1],"butterfly":[0.141,0.043,0.859,0.961],"carousel":[0.039,0.152,0.961,0.977],"castle":[0.125,0.039,0.871,0.961],"chair":[0.238,0.031,0.762,1],"chest":[0.016,0.191,0.984,1],"circus":[0.055,0.031,0.945,1],"clock":[0.105,0.039,0.891,0.961],"console":[0.098,0.039,0.898,0.961],"cottage":[0.016,0.047,0.984,1],"desk":[0.016,0.105,0.984,1],"dino":[0.07,0.039,0.93,0.961],"disco":[0.176,0.039,0.824,0.961],"dresser":[0.016,0.043,0.984,1],"drum":[0.039,0.039,0.961,0.961],"duck":[0.172,0.031,0.824,1],"fire":[0.043,0.031,0.957,1],"flag":[0.039,0.336,0.961,0.664],"fountain":[0.172,0.039,0.824,0.961],"fz1":[0.039,0.184,0.961,0.977],"fz2":[0.051,0.039,0.941,0.961],"fz3":[0.117,0.039,0.879,0.961],"fz4":[0.039,0.195,0.957,0.977],"fz5":[0.098,0.039,0.898,0.961],"fz6":[0.094,0.039,0.906,0.961],"fz7":[0.047,0.039,0.957,0.961],"fz8":[0.148,0.043,0.852,0.961],"guitar":[0.105,0.039,0.895,0.961],"heart":[0.098,0.039,0.902,0.961],"kite":[0.184,0.039,0.812,0.961],"kitten":[0.164,0.043,0.836,0.961],"lights":[0.043,0.25,0.957,0.742],"map":[0.039,0.043,0.961,0.953],"mirror":[0.176,0.031,0.824,1],"moon":[0.16,0.047,0.844,0.961],"nest":[0.016,0.203,0.984,1],"paint":[0.039,0.09,0.961,0.91],"piano":[0.016,0.203,0.984,1],"pic":[0.039,0.074,0.961,0.926],"pine":[0.148,0.039,0.844,0.961],"pk1":[0.129,0.039,0.863,0.961],"pk2":[0.039,0.176,0.961,0.977],"pk3":[0.059,0.039,0.941,0.961],"pk4":[0.078,0.039,0.922,0.961],"pk5":[0.066,0.039,0.934,0.957],"pk6":[0.125,0.043,0.879,0.961],"pk7":[0.039,0.07,0.961,0.977],"pk8":[0.059,0.043,0.941,0.957],"plant":[0.102,0.039,0.898,0.961],"pr1":[0.191,0.039,0.809,0.961],"pr2":[0.188,0.039,0.812,0.961],"pr3":[0.207,0.039,0.793,0.961],"pr4":[0.188,0.039,0.809,0.961],"pr5":[0.164,0.039,0.836,0.961],"pr6":[0.215,0.039,0.785,0.961],"puppy":[0.125,0.039,0.875,0.961],"puzzle":[0.039,0.066,0.961,0.977],"rainbow":[0.09,0.039,0.906,0.961],"robot":[0.199,0.039,0.797,0.961],"rocket":[0.227,0.039,0.77,0.961],"rose":[0.039,0.09,0.961,0.977],"rug":[0.039,0.242,0.961,0.754],"scope":[0.078,0.039,0.918,0.961],"skate":[0.039,0.355,0.961,0.977],"slide":[0.039,0.137,0.961,0.977],"sofa":[0.016,0.391,0.984,1],"sunflower":[0.234,0.039,0.762,0.961],"teddy":[0.113,0.039,0.879,0.961],"tent":[0.016,0.074,0.984,1],"train":[0.043,0.199,0.961,0.977],"tree":[0.059,0.039,0.934,0.961],"trophy":[0.129,0.039,0.871,0.957],"tub":[0.016,0.391,0.984,1],"tulip":[0.039,0.102,0.961,0.977],"tv":[0.043,0.031,0.957,1],"umbrella":[0.023,0.031,0.973,1],"unicorn":[0.102,0.043,0.898,0.961],"window":[0.09,0.039,0.91,0.961],"yoyo":[0.043,0.078,0.961,0.973]};
function itemNetSkew(p,flipX){
 const id=p&&p.k,base=(FURN_BASE_TILT[id]||0);
 const raw=(flipX?-base:base)+(Number(p&&p.tilt)||0);
 return Math.max(-26,Math.min(26,raw));
}
function nbSvgSprite(it,x,y,w,h,flip,cx,opts){
 const href=`assets/items/${it.id}.webp`;
 const o=opts||{},flipX=!!flip,flipY=!!o.flipY,ang=Number(o.ang)||0,skew=Number(o.skew)||0;
 const cy=(o.cy!=null?o.cy:(y+h/2));
 const parts=[];
 if(ang||skew||flipX||flipY){
  parts.push(`translate(${cx.toFixed(1)},${cy.toFixed(1)})`);
  if(ang)parts.push(`rotate(${ang.toFixed(1)})`);
  if(skew)parts.push(`skewY(${skew.toFixed(1)})`);
  if(flipX||flipY)parts.push(`scale(${flipX?-1:1},${flipY?-1:1})`);
  parts.push(`translate(${(-cx).toFixed(1)},${(-cy).toFixed(1)})`);
 }
 const tr=parts.length?` transform="${parts.join(' ')}"`:'';
 const par=o.stretch?'none':'xMidYMid meet';
 return `<image href="${href}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="${par}"${tr}/>`;
}

/* --- hub --- */
function universe(){if(typeof stRenderStreet==='function')return stRenderStreet();uStop();const h=HM();app.innerHTML='<h2>🏡 Cozy Main Street</h2><p>Loading neighborhood…</p>'}
function uName(v){const h=HM();h.name=String(v).replace(/[<>&"'`]/g,'').trim().slice(0,22);save();cloudSync();toast('House name saved')}
function uPub(v){HM().pub=!!v;save();cloudSync();toast(v?'Friends can visit your house':'Your house is hidden from friends')}

/* --- isometric cutaway studio diorama (inspired by reference image + LearnQuest palette) --- */
const ISO={X0:360,Y0:205,WH:198,K:242,KY:121,W:720,H:512,WT:0.055,SLAB:24};
const isoP=(u,v,h)=>[ISO.X0+(u-v)*ISO.K,ISO.Y0+(u+v)*ISO.KY-h];
const isoClamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ptsS=a=>a.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ');
function fp(p){const it=IT[p.k],s=it.s*(p.z||1),r=FOOT[p.k]||[.24,.24],sc=isoClamp((p.z||1),.65,1.45);
 const W0=r[0]*sc,D0=r[1]*sc,k=((p.rot||0)%4+4)%4,eu=k%2?D0:W0,ev=k%2?W0:D0;return{s,W0,D0,eu,ev,k}}
function rotLocal(x,y,k){for(let i=0;i<k;i++){const t=x;x=-y;y=t}return[x,y]}
function boxW(u0,v0,u1,v1,z0,z1,c,opt){
 const top=[isoP(u0,v0,z1),isoP(u1,v0,z1),isoP(u1,v1,z1),isoP(u0,v1,z1)];
 const right=[isoP(u1,v0,z0),isoP(u1,v1,z0),isoP(u1,v1,z1),isoP(u1,v0,z1)];
 const left=[isoP(u0,v1,z0),isoP(u1,v1,z0),isoP(u1,v1,z1),isoP(u0,v1,z1)];
 const cL=DARKEN(c,.17),cR=DARKEN(c,.04),cT=LIGHTEN(c,.17);
 const hi=(opt&&opt.hi!=null)?opt.hi:.26;
 const hl=isoP(u0,v1,z1),hm=isoP(u1,v1,z1),hr=isoP(u1,v0,z1);
 return `<polygon points="${ptsS(left)}" fill="${cL}" stroke="${cL}" stroke-width=".4" stroke-linejoin="round"/><polygon points="${ptsS(right)}" fill="${cR}" stroke="${cR}" stroke-width=".4" stroke-linejoin="round"/><polygon points="${ptsS(top)}" fill="${cT}" stroke="${cT}" stroke-width=".4" stroke-linejoin="round"/>`
  +(hi?`<polyline points="${hl[0].toFixed(1)},${hl[1].toFixed(1)} ${hm[0].toFixed(1)},${hm[1].toFixed(1)} ${hr[0].toFixed(1)},${hr[1].toFixed(1)}" fill="none" stroke="rgba(255,255,255,${hi})" stroke-width=".9" stroke-linecap="round"/>`:'')}
function isoLocalPt(g,cu,cv,lx,ly,z){const r=rotLocal(lx,ly,g.k);return isoP(cu+r[0],cv+r[1],z)}
function isoFace(g,cu,cv,pts3d,fill,stroke,sw){const p=pts3d.map(([x,y,z])=>isoLocalPt(g,cu,cv,x,y,z));return `<polygon points="${ptsS(p)}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${sw||.7}" stroke-linejoin="round"`:''}/>`}
function isoEdge(g,cu,cv,p1,p2,stroke,sw,op){const a=isoLocalPt(g,cu,cv,p1[0],p1[1],p1[2]),b=isoLocalPt(g,cu,cv,p2[0],p2[1],p2[2]);return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${stroke}" stroke-width="${sw||1}" stroke-linecap="round"${op!=null?` opacity="${op}"`:''}/>`}
function isoDot(g,cu,cv,lx,ly,z,r,fill,stroke,sw){const q=isoLocalPt(g,cu,cv,lx,ly,z);return `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${r}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${sw||.6}"`:''}/>`}
function worldBox(g,cu,cv,lx0,lx1,ly0,ly1,z0,z1,c,opt){
 const ps=[[lx0,ly0],[lx1,ly0],[lx1,ly1],[lx0,ly1]].map(([x,y])=>rotLocal(x,y,g.k));
 const us=ps.map(q=>q[0]),vs=ps.map(q=>q[1]);
 return boxW(cu+Math.min(...us),cv+Math.min(...vs),cu+Math.max(...us),cv+Math.max(...vs),z0,z1,c,opt)}
const HH=f=>f*ISO.WH;
function contactShadow(u,v,eu,ev){const c1=[isoP(u-eu/2-.018,v-ev/2-.018,0),isoP(u+eu/2+.028,v-ev/2-.018,0),isoP(u+eu/2+.028,v+ev/2+.028,0),isoP(u-eu/2-.018,v+ev/2+.028,0)];
 const c2=[isoP(u-eu/2-.004,v-ev/2-.004,0),isoP(u+eu/2+.01,v-ev/2-.004,0),isoP(u+eu/2+.01,v+ev/2+.01,0),isoP(u-eu/2-.004,v+ev/2+.01,0)];
 return `<polygon points="${ptsS(c1)}" fill="rgba(48,34,20,.10)"/><polygon points="${ptsS(c2)}" fill="rgba(48,34,20,.15)"/>`}
function shapeSVG(p,g,cu,cv){
 const B=(lx0,lx1,ly0,ly1,z0,z1,c,o)=>worldBox(g,cu,cv,lx0,lx1,ly0,ly1,z0,z1,c,o);
 const F=(pts,f,st,sw)=>isoFace(g,cu,cv,pts,f,st,sw);
 const E=(a,b,st,sw,op)=>isoEdge(g,cu,cv,a,b,st,sw,op);
 const D=(x,y,z,r,f,st,sw)=>isoDot(g,cu,cv,x,y,z,r,f,st,sw);
 const W=g.W0,D_=g.D0,hw=W/2,hd=D_/2,C=p.col||null,brass='#e5be5e',wal='#7a5436',oak='#d0a675';
 switch(p.k){
 case 'sofa':{
  const base=C||'#d97757',cush=LIGHTEN(base,.14),dk=DARKEN(base,.12),leg=wal;
  const f=W*.05,td=D_*.09;let s='';
  [[-hw+f*1.4,-hd+td],[hw-f*2.2,-hd+td],[-hw+f*1.4,hd-td*1.8],[hw-f*2.2,hd-td*1.8]].forEach(q=>{
   s+=B(q[0],q[0]+f*.8,q[1],q[1]+td*.8,0,HH(.03),brass,{hi:.5});
   s+=B(q[0],q[0]+f*.8,q[1],q[1]+td*.8,HH(.03),HH(.075),leg,{hi:.15});
  });
  // Walnut base plinth + main deck
  s+=B(-hw,hw,-hd,hd,HH(.075),HH(.11),wal,{hi:.22});
  s+=B(-hw,hw,-hd,hd,HH(.11),HH(.185),dk,{hi:.18});
  // Tall tufted backrest
  s+=B(-hw,hw,-hd,-hd+D_*.27,HH(.185),HH(.44),base,{hi:.30});
  s+=B(-hw+W*.06,hw-W*.06,-hd+D_*.25,-hd+D_*.29,HH(.24),HH(.41),cush,{hi:.18});
  // Tufted diamond seams & buttons on backrest
  for(const tx of [-hw+W*.24,0,hw-W*.24]){
   s+=D(tx,-hd+D_*.295,HH(.34),1.7,DARKEN(base,.28));
   s+=D(tx,-hd+D_*.295,HH(.27),1.4,DARKEN(base,.25));
  }
  s+=E([-hw+W*.06,-hd+D_*.295,HH(.405)],[hw-W*.06,-hd+D_*.295,HH(.405)],'rgba(255,255,255,.32)',1);
  // 3 plush seat cushions with crisp piping seams
  const cw=(W-W*.20)/3;
  for(let i=0;i<3;i++){const x0=-hw+W*.10+i*cw+.003,x1=-hw+W*.10+(i+1)*cw-.003;
   s+=B(x0,x1,-hd+D_*.28,hd-D_*.025,HH(.185),HH(.275),cush,{hi:.34});}
  // Sculpted wide armrests + subtle bevel top
  s+=B(-hw,-hw+W*.10,-hd,hd,HH(.185),HH(.335),base,{hi:.32});
  s+=B(hw-W*.10,hw,-hd,hd,HH(.185),HH(.335),base,{hi:.32});
  // 3 designer accent pillows (ivory, gold, sage)
  s+=B(-hw+W*.12,-hw+W*.28,-hd+D_*.27,-hd+D_*.42,HH(.275),HH(.39),'#faf4e8',{hi:.4});
  s+=B(hw-W*.28,hw-W*.12,-hd+D_*.27,-hd+D_*.42,HH(.275),HH(.39),'#e8c36a',{hi:.4});
  s+=B(-hw+W*.26,-hw+W*.40,-hd+D_*.29,-hd+D_*.44,HH(.275),HH(.365),'#788c5d',{hi:.32});
  // Draped woven cream throw blanket over right arm
  s+=B(hw-W*.11,hw+.006,-hd+D_*.36,hd-D_*.14,HH(.27),HH(.348),'#f3e6d2',{hi:.45});
  s+=B(hw-.004,hw+.012,-hd+D_*.38,hd-D_*.18,HH(.14),HH(.342),'#ead9bf',{hi:.2});
  return s}
 case 'bed':{
  const sheet='#faf7f0',blank='#788c5d',run='#d97757',pil='#fffdf9',pt=.026;
  let s='';
  // 4 walnut corner posts with turned gold brass finials
  [[-hw,-hd],[hw-pt,-hd],[-hw,hd-pt],[hw-pt,hd-pt]].forEach(([px,py],idx)=>{
   const ph=idx<2?HH(.48):HH(.26);
   s+=B(px,px+pt,py,py+pt,0,ph,wal,{hi:.22});
   s+=D(px+pt/2,py+pt/2,ph+3,idx<2?4.2:3.2,brass,'#b38b2e',.5);
  });
  // Grand paneled headboard + arched crown cap + cream diamond-tufted inset
  s+=B(-hw+pt,hw-pt,-hd,-hd+D_*.06,HH(.08),HH(.44),oak,{hi:.24});
  s+=F([[-hw+pt,-hd+D_*.06,HH(.44)],[0,-hd+D_*.06,HH(.50)],[hw-pt,-hd+D_*.06,HH(.44)]],LIGHTEN(oak,.06));s+=F([[-hw+pt,-hd,HH(.44)],[0,-hd,HH(.50)],[0,-hd+D_*.06,HH(.50)],[-hw+pt,-hd+D_*.06,HH(.44)]],LIGHTEN(oak,.14));s+=F([[0,-hd,HH(.50)],[hw-pt,-hd,HH(.44)],[hw-pt,-hd+D_*.06,HH(.44)],[0,-hd+D_*.06,HH(.50)]],LIGHTEN(oak,.10));
  s+=B(-hw+W*.10,hw-W*.10,-hd+D_*.055,-hd+D_*.085,HH(.24),HH(.41),'#f4ede0',{hi:.3});
  for(const tx of [-hw+W*.24,-hw+W*.41,hw-W*.41,hw-W*.24]){s+=D(tx,-hd+D_*.09,HH(.33),1.4,'#c7b79b')}
  // Base walnut bed frame + footboard rail
  s+=B(-hw+pt*.4,hw-pt*.4,-hd+pt*.4,hd-pt*.4,HH(.05),HH(.15),wal,{hi:.2});
  s+=B(-hw+pt,hw-pt,hd-pt,hd,HH(.15),HH(.23),oak,{hi:.26});
  // Plump cream mattress + folded sheet collar
  s+=B(-hw+W*.05,hw-W*.05,-hd+D_*.09,hd-D_*.05,HH(.15),HH(.265),sheet,{hi:.42});
  s+=B(-hw+W*.04,hw-W*.04,-hd+D_*.28,-hd+D_*.36,HH(.265),HH(.285),'#ffffff',{hi:.45});
  // Sage quilted duvet + subtle quilting lines
  s+=B(-hw+W*.035,hw-W*.035,-hd+D_*.34,hd-D_*.035,HH(.18),HH(.285),blank,{hi:.25});
  for(const qf of [.46,.58,.70,.82]){s+=E([-hw+W*.05,-hd+D_*qf,HH(.288)],[hw-W*.05,-hd+D_*qf,HH(.288)],'rgba(255,255,255,.26)',.9)}
  // Warm terracotta knit foot runner throw
  s+=B(-hw+W*.03,hw-W*.03,hd-D_*.28,hd-D_*.03,HH(.175),HH(.298),run,{hi:.30});
  // 2 plush ivory pillows + centered terracotta/gold bolster pillow
  s+=B(-hw+W*.09,-W*.02,-hd+D_*.10,-hd+D_*.29,HH(.265),HH(.335),pil,{hi:.5});
  s+=B(W*.02,hw-W*.09,-hd+D_*.10,-hd+D_*.29,HH(.265),HH(.335),pil,{hi:.5});
  s+=B(-W*.16,W*.16,-hd+D_*.23,-hd+D_*.32,HH(.275),HH(.34),run,{hi:.38});
  return s}
 case 'desk':{
  const top=C||'#d2ab7a',t=W*.055;let s='';
  // Left tapered walnut legs + brass feet + low crossbar stretcher
  [[-hw+t,-hd+t],[-hw+t,hd-t*1.8]].forEach(([lx,ly])=>{
   s+=B(lx,lx+t*.85,ly,ly+t*.85,0,HH(.04),brass,{hi:.5});
   s+=B(lx,lx+t*.85,ly,ly+t*.85,HH(.04),HH(.40),wal,{hi:.2});
  });
  s+=B(-hw+t*1.1,-hw+t*1.7,-hd+t*1.4,hd-t*1.4,HH(.12),HH(.15),wal,{hi:.2});
  // Right 3-drawer Shaker pedestal cabinet with brass bar pulls
  s+=B(hw-W*.34,hw-t*.5,-hd+t*.6,hd-t*.6,0,HH(.04),wal,{hi:.15});
  s+=B(hw-W*.34,hw-t*.5,-hd+t*.6,hd-t*.6,HH(.04),HH(.40),DARKEN(top,.06),{hi:.2});
  for(let r=0;r<3;r++){const z0=HH(.07+r*.105),z1=HH(.155+r*.105);
   s+=B(hw-W*.31,hw-t*.9,hd-t*.65,hd-t*.45,z0,z1,LIGHTEN(top,.04),{hi:.25});
   s+=B(hw-W*.21,hw-W*.13,hd-t*.45,hd-t*.22,(z0+z1)/2-1,(z0+z1)/2+1.2,brass,{hi:.5});
  }
  // Thick beveled overhanging desktop + inlaid sage desk blotter mat
  s+=B(-hw,hw,-hd,hd,HH(.40),HH(.46),top,{hi:.38});
  s+=B(-hw+W*.14,hw-W*.28,-hd+D_*.22,hd-D_*.12,HH(.46),HH(.468),'#788c5d',{hi:.2});
  // Sleek slim-bezel study monitor at back-left
  s+=B(-hw+W*.16,-hw+W*.32,-hd+D_*.12,-hd+D_*.26,HH(.46),HH(.48),'#3c414a',{hi:.25});
  s+=B(-hw+W*.22,-hw+W*.26,-hd+D_*.14,-hd+D_*.20,HH(.48),HH(.54),'#3c414a',{hi:.2});
  s+=B(-hw+W*.06,-hw+W*.42,-hd+D_*.13,-hd+D_*.18,HH(.54),HH(.78),'#2c3038',{hi:.25});
  s+=F([[-hw+W*.08,-hd+D_*.185,HH(.56)],[-hw+W*.40,-hd+D_*.185,HH(.56)],[-hw+W*.40,-hd+D_*.185,HH(.76)],[-hw+W*.08,-hd+D_*.185,HH(.76)]],'#72a6cf');
  s+=F([[-hw+W*.08,-hd+D_*.187,HH(.56)],[-hw+W*.24,-hd+D_*.187,HH(.76)],[-hw+W*.14,-hd+D_*.187,HH(.76)],[-hw+W*.08,-hd+D_*.187,HH(.66)]],'rgba(255,255,255,.22)');
  // Brushed brass architect desk lamp at back-right
  s+=B(hw-W*.16,hw-W*.06,-hd+D_*.12,-hd+D_*.28,HH(.46),HH(.48),brass,{hi:.5});
  s+=E([hw-W*.11,-hd+D_*.20,HH(.48)],[hw-W*.12,-hd+D_*.20,HH(.66)],brass,2.4);
  s+=E([hw-W*.12,-hd+D_*.20,HH(.66)],[hw-W*.20,-hd+D_*.26,HH(.69)],brass,2.2);
  s+=D(hw-W*.22,-hd+D_*.28,HH(.67),6.5,'#f4d98c','#d5ad4c',.7);
  return s}
 case 'books':{
  const c=C||'#b98e62',back=DARKEN(c,.42),bk=['#d97757','#6a9bcc','#788c5d','#e8c36a','#faf3e4','#9a4c3e','#3b5b7a'];
  let s='';
  // Molded walnut plinth base
  s+=B(-hw-.008,hw+.008,-hd-.005,hd+.012,0,HH(.06),wal,{hi:.22});
  // Main cabinet body + side pilasters
  s+=B(-hw,hw,-hd,hd,HH(.06),HH(.73),c,{hi:.18});
  s+=B(-hw,-hw+W*.07,-hd,hd+.008,HH(.06),HH(.73),DARKEN(c,.12),{hi:.2});
  s+=B(hw-W*.07,hw,-hd,hd+.008,HH(.06),HH(.73),DARKEN(c,.12),{hi:.2});
  // 4 deep recessed shelf bays with colorful gold-banded books
  for(let r=0;r<4;r++){
   const z0=HH(.08+r*.16),z1=HH(.215+r*.16);
   s+=B(-hw+W*.07,hw-W*.07,hd-D_*.36,hd+.002,z0,z1,back,{hi:0});
   for(let b=0;b<5;b++){
    if(r===3&&b===4)continue; // spot for mini brass globe
    const bx=-hw+W*(.09+b*.155),bh=(z1-z0)*(.66+((b*3+r)%4)*.08),col=bk[(b+r*2)%bk.length];
    s+=B(bx,bx+W*.125,hd-D_*.30,hd+.010,z0,z0+bh,col,{hi:.18});
    s+=E([bx+W*.01,hd+.011,z0+bh*.72],[bx+W*.115,hd+.011,z0+bh*.72],brass,1,.85);
   }
   if(r===3){s+=D(hw-W*.16,hd-D_*.10,z0+HH(.06),4,'#6a9bcc',brass,.8)}
  }
  // Stepped architectural crown cornice (great flat top for stacking Mochi/trophies!)
  s+=B(-hw-.008,hw+.008,-hd-.008,hd+.012,HH(.73),HH(.755),DARKEN(c,.10),{hi:.25});
  s+=B(-hw-.016,hw+.016,-hd-.016,hd+.022,HH(.755),HH(.785),wal,{hi:.35});
  return s}
 case 'dresser':{
  const c=C||'#cfa878';const t=W*.075;let s='';
  [[-hw+t*.7,-hd+t*.7],[hw-t*1.5,-hd+t*.7],[-hw+t*.7,hd-t*1.5],[hw-t*1.5,hd-t*1.5]].forEach(q=>{
   s+=B(q[0],q[0]+t*.8,q[1],q[1]+t*.8,0,HH(.035),brass,{hi:.5});
   s+=B(q[0],q[0]+t*.8,q[1],q[1]+t*.8,HH(.035),HH(.09),wal,{hi:.18});
  });
  s+=B(-hw,hw,-hd,hd,HH(.09),HH(.47),c,{hi:.2});
  s+=B(-hw-.012,hw+.012,-hd-.012,hd+.012,HH(.47),HH(.505),LIGHTEN(c,.14),{hi:.42});
  // 3 Shaker inset drawers with twin brass bar pulls
  for(let r=0;r<3;r++){const z0=HH(.12+r*.115),z1=HH(.215+r*.115);
   s+=B(-hw+W*.08,hw-W*.08,hd-.008,hd+.010,z0,z1,DARKEN(c,.06),{hi:.25});
   s+=B(-hw+W*.22,-hw+W*.36,hd+.009,hd+.024,(z0+z1)/2-1,(z0+z1)/2+1.2,brass,{hi:.55});
   s+=B(hw-W*.36,hw-W*.22,hd+.009,hd+.024,(z0+z1)/2-1,(z0+z1)/2+1.2,brass,{hi:.55});
  }
  return s}
 case 'tv':{
  const wood='#cfa878',scr='#262930',sw=.068;let s='';
  // Twin slim floor-standing speakers flanking the console
  for(const sx of [-hw,hw-sw]){
   s+=B(sx,sx+sw,-hd*.55,hd*.55,0,HH(.62),'#2b2e36',{hi:.28});
   s+=D(sx+sw/2,hd*.58,HH(.42),3.2,'#c99e52','#7a5c28',.5);
   s+=D(sx+sw/2,hd*.58,HH(.26),3.8,'#a87d3a','#6e4f20',.5);
  }
  // Slatted mid-century credenza in center
  const cw0=-hw+sw+.012,cw1=hw-sw-.012;
  [[cw0+.02,-hd+.02],[cw1-.04,-hd+.02],[cw0+.02,hd-.04],[cw1-.04,hd-.04]].forEach(([lx,ly])=>{
   s+=B(lx,lx+.02,ly,ly+.02,0,HH(.03),brass,{hi:.5});
   s+=B(lx,lx+.02,ly,ly+.02,HH(.03),HH(.075),wal,{hi:.18});
  });
  s+=B(cw0,cw1,-hd,hd,HH(.075),HH(.255),wood,{hi:.24});
  s+=B(cw0-.006,cw1+.006,-hd-.006,hd+.006,HH(.255),HH(.285),LIGHTEN(wood,.14),{hi:.42});
  s+=B(cw0+(cw1-cw0)*.25,cw1-(cw1-cw0)*.25,hd-.02,hd+.004,HH(.11),HH(.22),'#3f2f22',{hi:0});
  s+=D(0,hd+.007,HH(.14),1.4,'#8fe3a6');
  // Sleek thin-bezel 4K Smart TV with warm sunset landscape & glare
  s+=B(-W*.08,W*.08,-D_*.18,D_*.18,HH(.285),HH(.33),'#3c414a',{hi:.3});
  s+=B(cw0+.018,cw1-.018,-D_*.06,D_*.06,HH(.33),HH(.68),scr,{hi:.28});
  const sL=cw0+.028,sR=cw1-.028;
  s+=F([[sL,D_*.065,HH(.35)],[sR,D_*.065,HH(.35)],[sR,D_*.065,HH(.66)],[sL,D_*.065,HH(.66)]],'#6a9bcc');
  s+=F([[sL,D_*.067,HH(.35)],[sR,D_*.067,HH(.35)],[sR,D_*.067,HH(.46)],[sL,D_*.067,HH(.52)]],'#5b7c54');
  s+=D(sL+(sR-sL)*.72,D_*.068,HH(.58),4.2,'#f2cf72');
  s+=F([[sL,D_*.07,HH(.35)],[sL+(sR-sL)*.32,D_*.07,HH(.66)],[sL+(sR-sL)*.14,D_*.07,HH(.66)],[sL,D_*.07,HH(.50)]],'rgba(255,255,255,.20)');
  return s}
 case 'chair':{
  const c=C||'#6a9bcc',dk=DARKEN(c,.12),t=W*.11;let s='';
  [[-hw+t*.4,-hd+t*.4],[hw-t*1.2,-hd+t*.4],[-hw+t*.4,hd-t*1.2],[hw-t*1.2,hd-t*1.2]].forEach(q=>{
   s+=B(q[0],q[0]+t*.7,q[1],q[1]+t*.7,0,HH(.04),brass,{hi:.5});
   s+=B(q[0],q[0]+t*.7,q[1],q[1]+t*.7,HH(.04),HH(.20),wal,{hi:.18});
  });
  s+=B(-hw,hw,-hd,hd,HH(.20),HH(.29),c,{hi:.34});
  s+=B(-hw,hw,-hd,-hd+D_*.24,HH(.29),HH(.58),dk,{hi:.28});
  s+=B(-hw,-hw+W*.14,-hd,hd,HH(.26),HH(.41),dk,{hi:.28});
  s+=B(hw-W*.14,hw,-hd,hd,HH(.26),HH(.41),dk,{hi:.28});
  s+=D(-hw*.3,-hd+D_*.25,HH(.46),1.5,DARKEN(c,.3));
  s+=D(hw*.3,-hd+D_*.25,HH(.46),1.5,DARKEN(c,.3));
  s+=B(-W*.26,W*.26,-hd+D_*.25,-hd+D_*.42,HH(.29),HH(.40),'#e8c36a',{hi:.4});
  return s}
 case 'chest':{
  const c=C||'#b9834e',dk=DARKEN(c,.22);let s='';
  [[-hw+.01,-hd+.01],[hw-.04,-hd+.01],[-hw+.01,hd-.04],[hw-.04,hd-.04]].forEach(([x,y])=>{s+=B(x,x+.03,y,y+.03,0,HH(.05),wal,{hi:.1})});
  s+=B(-hw,hw,-hd,hd,HH(.05),HH(.29),c,{hi:.18});
  s+=B(-hw-.008,hw+.008,-hd-.008,hd+.008,HH(.29),HH(.33),dk,{hi:.28});
  s+=B(-hw+.01,hw-.01,-hd+.01,hd-.01,HH(.33),HH(.37),LIGHTEN(c,.12),{hi:.36});
  // Vertical brushed brass straps + ornate lockplate
  for(const bx of [-hw+W*.16,hw-W*.25]){s+=B(bx,bx+W*.09,-hd-.01,hd+.01,HH(.05),HH(.375),brass,{hi:.5})}
  s+=B(-W*.08,W*.08,hd-.004,hd+.016,HH(.22),HH(.31),brass,{hi:.55});
  s+=D(0,hd+.018,HH(.265),1.5,wal);
  return s}
 case 'tub':{
  const [cx,cy]=isoP(cu,cv,HH(.27));let s='';
  [[-hw+.03,-hd+.03],[hw-.06,-hd+.03],[-hw+.03,hd-.06],[hw-.06,hd-.06]].forEach(([x,y])=>{s+=B(x,x+.032,y,y+.032,0,HH(.055),brass,{hi:.55})});
  s+=B(-hw,hw,-hd,hd,HH(.055),HH(.25),'#faf7f0',{hi:.32});
  s+=B(-hw-.012,hw+.012,-hd-.012,hd+.012,HH(.25),HH(.28),'#ffffff',{hi:.48});
  s+=`<ellipse cx="${cx.toFixed(1)}" cy="${(cy+1).toFixed(1)}" rx="${(W*125).toFixed(1)}" ry="${(D_*95).toFixed(1)}" fill="#9bd0e8"/>`;
  s+=`<ellipse cx="${(cx-8).toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(W*55).toFixed(1)}" ry="${(D_*34).toFixed(1)}" fill="#fff" opacity=".55"/>`;
  s+=B(hw-W*.11,hw-W*.05,-D_*.06,D_*.06,HH(.28),HH(.41),brass,{hi:.6});
  s+=B(hw-W*.18,hw-W*.05,-D_*.04,D_*.04,HH(.38),HH(.41),brass,{hi:.6});
  return s}
 case 'tent':{
  const LP=(x,y,z)=>isoLocalPt(g,cu,cv,x,y,z);
  const a=LP(0,0,HH(.70)),p0=LP(-hw,-hd,0),p1=LP(hw,-hd,0),p2=LP(hw,hd,0),p3=LP(-hw,hd,0);
  const ml=LP(-hw*.46,hd,0),mr=LP(hw*.46,hd,0),mp=LP(0,hd,HH(.42));
  let s=`<polygon points="${ptsS([a,p0,p1])}" fill="#f5ede0"/><polygon points="${ptsS([a,p1,p2])}" fill="#d97757"/><polygon points="${ptsS([a,p3,p0])}" fill="#c96547"/><polygon points="${ptsS([a,p2,p3])}" fill="#faf4e8" stroke="#d9c9b2" stroke-width=".6"/>`;
  s+=`<polygon points="${ptsS([mp,ml,mr])}" fill="#3d3228" opacity=".82"/>`;
  s+=`<line x1="${mp[0].toFixed(1)}" y1="${mp[1].toFixed(1)}" x2="${ml[0].toFixed(1)}" y2="${ml[1].toFixed(1)}" stroke="#d97757" stroke-width="2.2"/><line x1="${mp[0].toFixed(1)}" y1="${mp[1].toFixed(1)}" x2="${mr[0].toFixed(1)}" y2="${mr[1].toFixed(1)}" stroke="#d97757" stroke-width="2.2"/>`;
  s+=isoEdge(g,cu,cv,[-.04,0,HH(.78)],[.03,0,HH(.62)],'#8c6239',2.6)+isoEdge(g,cu,cv,[.04,0,HH(.78)],[-.03,0,HH(.62)],'#8c6239',2.6);
  s+=`<polygon points="${a[0].toFixed(1)},${(a[1]-14).toFixed(1)} ${(a[0]+14).toFixed(1)},${(a[1]-10).toFixed(1)} ${a[0].toFixed(1)},${(a[1]-5).toFixed(1)}" fill="#e8c36a"/>`;
  s+=isoDot(g,cu,cv,-hw*.26,hd*.84,HH(.24),2.4,'#ffe794')+isoDot(g,cu,cv,0,hd*.68,HH(.38),2.4,'#ffe794')+isoDot(g,cu,cv,hw*.26,hd*.84,HH(.24),2.4,'#ffe794');
  return s}
 case 'plant':{
  const pot='#d97757',[cx,cy]=isoP(cu,cv,HH(.24));let s='';
  // Walnut X-stand with brass accent ring
  [[-hw*.58,-hd*.58],[hw*.42,-hd*.58],[-hw*.58,hd*.42],[hw*.42,hd*.42]].forEach(([x,y])=>{s+=B(x,x+.02,y,y+.02,0,HH(.12),wal,{hi:.15})});
  s+=B(-hw*.52,hw*.52,-hd*.52,hd*.52,HH(.06),HH(.08),brass,{hi:.5});
  // Fluted terracotta planter
  s+=B(-hw*.56,hw*.56,-hd*.56,hd*.56,HH(.08),HH(.23),pot,{hi:.28});
  s+=B(-hw*.63,hw*.63,-hd*.63,hd*.63,HH(.20),HH(.24),LIGHTEN(pot,.14),{hi:.42});
  s+=`<ellipse cx="${cx.toFixed(1)}" cy="${(cy-4).toFixed(1)}" rx="15" ry="7" fill="#4f3a2a"/>`;
  s+=`<path d="M${cx-2} ${cy-5} Q${cx-14} ${cy-26} ${cx-22} ${cy-28}" stroke="#517540" stroke-width="2" fill="none"/>`;
  s+=`<path d="M${cx+2} ${cy-5} Q${cx+16} ${cy-28} ${cx+20} ${cy-34}" stroke="#517540" stroke-width="2" fill="none"/>`;
  s+=`<ellipse cx="${(cx-16).toFixed(1)}" cy="${(cy-24).toFixed(1)}" rx="14" ry="8" transform="rotate(-22 ${cx-16} ${cy-24})" fill="#5e824d"/>`;
  s+=`<ellipse cx="${(cx+16).toFixed(1)}" cy="${(cy-26).toFixed(1)}" rx="14" ry="8" transform="rotate(24 ${cx+16} ${cy-26})" fill="#6f975d"/>`;
  s+=`<ellipse cx="${(cx-4).toFixed(1)}" cy="${(cy-34).toFixed(1)}" rx="13" ry="9" fill="#789c62"/>`;
  s+=`<ellipse cx="${(cx+6).toFixed(1)}" cy="${(cy-42).toFixed(1)}" rx="10" ry="8" fill="#8bb072"/>`;
  return s}
 case 'mirror':{
  let s=B(-hw,hw,-hd,hd,0,HH(.05),wal,{hi:.24});
  s+=B(-hw*.82,hw*.82,-hd*.32,hd*.32,HH(.05),HH(.78),brass,{hi:.55});
  s+=F([[-hw*.66,hd*.34,HH(.09)],[hw*.66,hd*.34,HH(.09)],[hw*.66,hd*.34,HH(.74)],[-hw*.66,hd*.34,HH(.74)]],'#cde6f4');
  s+=F([[-hw*.66,hd*.36,HH(.42)],[hw*.22,hd*.36,HH(.74)],[-hw*.04,hd*.36,HH(.74)],[-hw*.66,hd*.36,HH(.56)]],'rgba(255,255,255,.55)');
  return s}
 }return ''}
/* --- isometric walls, slab & realistic multi-pane house windows --- */
function isoWinLeft(uid){const WT=ISO.WT,v0=.16,v1=.54,zb=HH(.22),zt=HH(.80);
 const o=[isoP(-WT,v0,zt),isoP(-WT,v1,zt),isoP(-WT,v1,zb),isoP(-WT,v0,zb)];
 const inn=[isoP(0,v0,zt),isoP(0,v1,zt),isoP(0,v1,zb),isoP(0,v0,zb)];
 const fr=[isoP(0,v0-.025,zt+5),isoP(0,v1+.025,zt+5),isoP(0,v1+.025,zb-5),isoP(0,v0-.025,zb-5)];
 const mv1=isoP(0,(v0+v1)/2,zt),mv2=isoP(0,(v0+v1)/2,zb);
 const mh1a=isoP(0,v0,zb+(zt-zb)/3),mh1b=isoP(0,v1,zb+(zt-zb)/3);
 const mh2a=isoP(0,v0,zb+(zt-zb)*2/3),mh2b=isoP(0,v1,zb+(zt-zb)*2/3);
 const sill=[isoP(0,v0-.04,zb-2),isoP(0,v1+.04,zb-2),isoP(.03,v1+.04,zb-2),isoP(.03,v0-.04,zb-2)];
 const beam=[isoP(0,v0,zb),isoP(0,v1,zb),isoP(.62,v1+.18,0),isoP(.62,v0+.06,0)];
 const cl=[isoP(0,v0+.11,zb+(zt-zb)*.76),isoP(0,v0+.28,zb+(zt-zb)*.66)];
 return `<polygon points="${ptsS(fr)}" fill="#fbfaf6"/>`
  +`<polygon points="${ptsS([o[0],inn[0],inn[3],o[3]])}" fill="#e6dfd3"/>`
  +`<polygon points="${ptsS(inn)}" fill="url(#${uid}sky)"/>`
  +`<ellipse cx="${cl[0][0].toFixed(1)}" cy="${cl[0][1].toFixed(1)}" rx="15" ry="6" fill="#fff" opacity=".82"/>`
  +`<ellipse cx="${cl[1][0].toFixed(1)}" cy="${cl[1][1].toFixed(1)}" rx="12" ry="5" fill="#fff" opacity=".72"/>`
  +`<line x1="${mv1[0]}" y1="${mv1[1]}" x2="${mv2[0]}" y2="${mv2[1]}" stroke="#fbfaf6" stroke-width="5"/>`
  +`<line x1="${mh1a[0]}" y1="${mh1a[1]}" x2="${mh1b[0]}" y2="${mh1b[1]}" stroke="#fbfaf6" stroke-width="5"/>`
  +`<line x1="${mh2a[0]}" y1="${mh2a[1]}" x2="${mh2b[0]}" y2="${mh2b[1]}" stroke="#fbfaf6" stroke-width="5"/>`
  +`<polygon points="${ptsS(sill)}" fill="#e3d5bf"/>`
  +`<polygon points="${ptsS([isoP(.006,v0-.048,zt+4),isoP(.006,v0+.055,zt+4),isoP(.012,v0+.042,zb-18),isoP(.012,v0-.055,zb-16)])}" fill="#faf5eb" opacity=".88" stroke="#e2d7c5" stroke-width=".8"/>`
  +`<polygon points="${ptsS([isoP(.006,v1-.055,zt+4),isoP(.006,v1+.048,zt+4),isoP(.012,v1+.055,zb-16),isoP(.012,v1-.042,zb-18)])}" fill="#f5efe2" opacity=".88" stroke="#e2d7c5" stroke-width=".8"/>`
  +`<line x1="${isoP(.014,v0-.06,zt+6)[0].toFixed(1)}" y1="${isoP(.014,v0-.06,zt+6)[1].toFixed(1)}" x2="${isoP(.014,v1+.06,zt+6)[0].toFixed(1)}" y2="${isoP(.014,v1+.06,zt+6)[1].toFixed(1)}" stroke="#c99e52" stroke-width="2.6" stroke-linecap="round"/>`
  +`<polygon points="${ptsS(beam)}" fill="url(#${uid}beam)" pointer-events="none"/>`}
function isoWinRight(uid){const u0=.36,u1=.72,zb=HH(.36),zt=HH(.80);
 const inn=[isoP(u0,0,zt),isoP(u1,0,zt),isoP(u1,0,zb),isoP(u0,0,zb)];
 const fr=[isoP(u0-.025,0,zt+5),isoP(u1+.025,0,zt+5),isoP(u1+.025,0,zb-5),isoP(u0-.025,0,zb-5)];
 const mv1=isoP((u0+u1)/2,0,zt),mv2=isoP((u0+u1)/2,0,zb);
 const mh1=isoP(u0,0,(zb+zt)/2),mh2=isoP(u1,0,(zb+zt)/2);
 const sill=[isoP(u0-.035,0,zb-2),isoP(u1+.035,0,zb-2),isoP(u1+.035,.03,zb-2),isoP(u0-.035,.03,zb-2)];
 const cl=isoP(u0+.16,0,zb+(zt-zb)*.68);
 return `<polygon points="${ptsS(fr)}" fill="#fbfaf6"/>`
  +`<polygon points="${ptsS(inn)}" fill="url(#${uid}sky)"/>`
  +`<ellipse cx="${cl[0].toFixed(1)}" cy="${cl[1].toFixed(1)}" rx="16" ry="6" fill="#fff" opacity=".82"/>`
  +`<line x1="${mv1[0]}" y1="${mv1[1]}" x2="${mv2[0]}" y2="${mv2[1]}" stroke="#fbfaf6" stroke-width="5"/>`
  +`<line x1="${mh1[0]}" y1="${mh1[1]}" x2="${mh2[0]}" y2="${mh2[1]}" stroke="#fbfaf6" stroke-width="5"/>`
  +`<polygon points="${ptsS(sill)}" fill="#e3d5bf"/>`}
function isoFloorLines(fid){let s='';
 if(fid==='f-wood'||fid==='f-light'){for(let k=1;k<10;k++){const a=isoP(k/10,0,0),b=isoP(k/10,1,0);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="rgba(110,72,34,.18)" stroke-width="1.4"/>`}
  for(let j=1;j<5;j++){const a=isoP(0,j/5,0),b=isoP(1,j/5,0);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="rgba(110,72,34,.08)" stroke-width="1"/>`}}
 else if(fid==='f-tile'||fid==='f-stone'){for(let k=1;k<4;k++){const a=isoP(k/4,0,0),b=isoP(k/4,1,0),c=isoP(0,k/4,0),d=isoP(1,k/4,0);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="rgba(40,35,30,.15)" stroke-width="1.5"/><line x1="${c[0]}" y1="${c[1]}" x2="${d[0]}" y2="${d[1]}" stroke="rgba(40,35,30,.15)" stroke-width="1.5"/>`}}
 else if(fid==='f-grass'){for(let k=0;k<8;k+=2){const p=[isoP(k/8,0,0),isoP((k+1)/8,0,0),isoP((k+1)/8,1,0),isoP(k/8,1,0)];s+=`<polygon points="${ptsS(p)}" fill="rgba(255,255,255,.08)"/>`}}
 return s}
function isoWallPatDefs(uid){return `<pattern id="${uid}st" width="24" height="20" patternUnits="userSpaceOnUse"><rect width="12" height="20" fill="#fff" opacity=".45"/></pattern><pattern id="${uid}dt" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="4" fill="#9abdd8" opacity=".65"/></pattern><pattern id="${uid}sr" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="2" fill="#fff"/><circle cx="24" cy="22" r="1.4" fill="#e8c36a"/></pattern><pattern id="${uid}cl" width="84" height="54" patternUnits="userSpaceOnUse"><ellipse cx="28" cy="22" rx="16" ry="7" fill="#fff" opacity=".82"/><ellipse cx="64" cy="42" rx="18" ry="8" fill="#fff" opacity=".75"/></pattern><linearGradient id="${uid}rb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4c2ba"/><stop offset=".25" stop-color="#f8dfc1"/><stop offset=".5" stop-color="#f7efc4"/><stop offset=".75" stop-color="#cbe3cb"/><stop offset="1" stop-color="#c8dff0"/></linearGradient>`}
const isoWallPatUrl=(uid,wid)=>({'w-stripes':`url(#${uid}st)`,'w-dots':`url(#${uid}dt)`,'w-stars':`url(#${uid}sr)`,'w-clouds':`url(#${uid}cl)`,'w-rainbow':`url(#${uid}rb)`})[wid]||'';
function isoKind(it){return it.k==='w'?'wall':'floor'}
function isoGeom(p,h){const it=IT[p.k],s=it.s*(p.z||1);
 if(p.on&&h){const host=h.placed.find(q=>q.i===p.on&&q.r===p.r);if(host){const hg=isoGeom(host,h),[ou,ov]=stackOffset(h,p,host),u=isoClamp((hg.u!=null?hg.u:.5)+ou,.02,.98),v=isoClamp((hg.v!=null?hg.v:.5)+ov,.02,.98),z=stackHeightZ(h,p)*ISO.WH,[cx,cy]=isoP(u,v,z);return{s,kind:'stacked',u,v,z,cx,cy,w:Math.min(54,s*.78),hostId:host.i}}}
 if(isoKind(it)==='wall'){const left=(p.side||0)%2===1,hh=isoClamp((200-(p.y+s))/200,0,1)*ISO.WH;
  if(left){const v=isoClamp((p.x+s/2)/360,0,1),[cx,cy]=isoP(0,v,hh);return{s,kind:'left',v,h:hh,cx,cy,w:s*.86}}
  const u=isoClamp((p.x+s/2)/360,0,1),[cx,cy]=isoP(u,0,hh);return{s,kind:'right',u,h:hh,cx,cy,w:s*.86}}
 if(SHAPE_IDS.has(p.k)){const g=fp(p),cu=isoClamp((p.x+s/2)/360,0,1),cv=isoClamp((p.y+s-200)/100,0,1),[cx,cy]=isoP(cu,cv,0);return{s,kind:'shape',u:cu,v:cv,z:0,cx,cy,w:g.eu*ISO.K,eu:g.eu,ev:g.ev}}
 const fe=it.flat?.44:0,u=isoClamp((p.x+s/2)/360,0,1),v=isoClamp((p.y+s-200)/100,0,1),[cx,cy]=isoP(u,v,0);
 return{s,kind:it.flat?'rug':'floor',u,v,z:0,cx,cy,w:s*.88,eu:fe,ev:fe}}
/* --- Shared storybook watercolor & colored-pencil helpers (matches Nano Banana sprites) --- */
const WC_INK='#5e4633';
function wcFilterDefs(uid){
 return `<filter id="${uid}paper" x="0%" y="0%" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="7" result="n"/>
  <feColorMatrix type="matrix" values="0 0 0 0 0.91  0 0 0 0 0.87  0 0 0 0 0.79  0 0 0 0.24 0" in="n" result="t"/>
 </filter>
 <filter id="${uid}wash" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
 <filter id="${uid}soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="5"/></filter>`;
}
function wcPaperVeil(uid,W,H,op){
 return `<rect width="${W}" height="${H}" filter="url(#${uid}paper)" opacity="${op==null?.68:op}" style="mix-blend-mode:multiply" pointer-events="none"/>`;
}
function wcWashBlobs(uid,clipId,cx,cy,rx,ry,colA,colB,colC){
 return `<g clip-path="url(#${clipId})" pointer-events="none" filter="url(#${uid}wash)">
  <ellipse cx="${(cx-rx*.35).toFixed(1)}" cy="${(cy-ry*.22).toFixed(1)}" rx="${(rx*.52).toFixed(1)}" ry="${(ry*.42).toFixed(1)}" fill="${colA}" opacity=".34"/>
  <ellipse cx="${(cx+rx*.32).toFixed(1)}" cy="${(cy+ry*.16).toFixed(1)}" rx="${(rx*.48).toFixed(1)}" ry="${(ry*.38).toFixed(1)}" fill="${colB}" opacity=".28"/>
  <ellipse cx="${cx.toFixed(1)}" cy="${(cy+ry*.36).toFixed(1)}" rx="${(rx*.56).toFixed(1)}" ry="${(ry*.26).toFixed(1)}" fill="${colC}" opacity=".26"/>
 </g>`;
}
function wcWatercolorFloor(proj,P2,floor,gar,uid,fid){
 let s='';
 const fc=P2([proj(0,0,0),proj(1,0,0),proj(1,1,0),proj(0,1,0)]);
 s+=`<clipPath id="${uid}fclip"><polygon points="${fc}"/></clipPath>`;
 s+=`<polygon points="${fc}" fill="${floor}" stroke="${WC_INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
 if(gar){
  // Hand-painted watercolor meadow grass washes + pebble stepping path + tiny wildflowers
  s+=`<g clip-path="url(#${uid}fclip)" filter="url(#${uid}wash)" pointer-events="none">
   <ellipse cx="${proj(.22,.28,0)[0].toFixed(1)}" cy="${proj(.22,.28,0)[1].toFixed(1)}" rx="115" ry="62" fill="${LIGHTEN(floor,.18)}" opacity=".52"/>
   <ellipse cx="${proj(.72,.68,0)[0].toFixed(1)}" cy="${proj(.72,.68,0)[1].toFixed(1)}" rx="125" ry="64" fill="${DARKEN(floor,.16)}" opacity=".38"/>
   <ellipse cx="${proj(.66,.22,0)[0].toFixed(1)}" cy="${proj(.66,.22,0)[1].toFixed(1)}" rx="85" ry="42" fill="#e9de8c" opacity=".28"/>
  </g>`;
  for(const [u,v,rx,ry] of [[.14,.74,23,12],[.28,.62,21,11],[.44,.51,24,12],[.59,.40,20,10],[.74,.29,22,11]]){
   const q=proj(u,v,1);
   s+=`<ellipse cx="${q[0].toFixed(1)}" cy="${(q[1]+2).toFixed(1)}" rx="${rx}" ry="${ry}" fill="rgba(72,56,36,.16)"/>`;
   s+=`<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${rx}" ry="${ry}" fill="#dfd6c4" stroke="#7d6d58" stroke-width="1.1"/>`;
   s+=`<ellipse cx="${(q[0]-4).toFixed(1)}" cy="${(q[1]-2).toFixed(1)}" rx="${(rx*.45).toFixed(1)}" ry="${(ry*.38).toFixed(1)}" fill="#f2ece0" opacity=".65"/>`;
  }
  for(let k=0;k<14;k++){
   const pt=proj(.08+((k*37)%84)/100,.10+((k*53)%80)/100,1);
   s+=`<path d="M${pt[0].toFixed(1)},${pt[1].toFixed(1)} q-2,-6 -4,-7 M${pt[0].toFixed(1)},${pt[1].toFixed(1)} q2,-7 4,-6" fill="none" stroke="#4f7443" stroke-width="1.2" stroke-linecap="round" opacity=".65"/>`;
   if(k%3===0)s+=`<circle cx="${(pt[0]+6).toFixed(1)}" cy="${(pt[1]-2).toFixed(1)}" r="2.6" fill="${k%6===0?'#f6e59c':'#f4c2c8'}" opacity=".85"/>`;
  }
 } else if(fid==='f-tile'||fid==='f-stone'){
  const n=4;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const poly=P2([proj(i/n,j/n,0),proj((i+1)/n,j/n,0),proj((i+1)/n,(j+1)/n,0),proj(i/n,(j+1)/n,0)]);
   const tone=(i+j)%2===0?LIGHTEN(floor,.09):DARKEN(floor,.06);
   s+=`<polygon points="${poly}" fill="${tone}" stroke="rgba(94,70,51,.26)" stroke-width="1"/>`;
  }
 } else {
  // Hand-painted watercolor wood planks with alternating warm/cool pigments & subtle grain lines
  const np=9;
  for(let k=0;k<np;k++){
   const u0=k/np,u1=(k+1)/np;
   const shift=((k*3)%5)-2;
   const pCol=shift>0?LIGHTEN(floor,shift*.032):DARKEN(floor,-shift*.028);
   s+=`<polygon points="${P2([proj(u0,0,0),proj(u1,0,0),proj(u1,1,0),proj(u0,1,0)])}" fill="${pCol}"/>`;
   // Subtle organic grain stroke down each plank
   const gu=u0+.045,ga=proj(gu,.06,0),gb=proj(gu+.008,.52,0),gc=proj(gu-.004,.94,0);
   s+=`<path d="M${ga[0].toFixed(1)},${ga[1].toFixed(1)} Q${gb[0].toFixed(1)},${gb[1].toFixed(1)} ${gc[0].toFixed(1)},${gc[1].toFixed(1)}" fill="none" stroke="rgba(96,64,34,.14)" stroke-width="1.2" stroke-linecap="round"/>`;
   if(k>0){const a=proj(u0,0,0),b=proj(u0,1,0);s+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="rgba(86,58,34,.28)" stroke-width="1.05"/>`;}
  }
  for(let j=1;j<5;j++){const a=proj(0,j/5,0),b=proj(1,j/5,0);s+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="rgba(86,58,34,.11)" stroke-width=".9" stroke-dasharray="18 26"/>`;}
  // Soft warm pigment wash pooling slightly toward corners
  s+=`<g clip-path="url(#${uid}fclip)" filter="url(#${uid}wash)" pointer-events="none">
   <ellipse cx="${proj(.5,.5,0)[0].toFixed(1)}" cy="${proj(.5,.5,0)[1].toFixed(1)}" rx="150" ry="70" fill="#fff5df" opacity=".26"/>
   <ellipse cx="${proj(.06,.12,0)[0].toFixed(1)}" cy="${proj(.06,.12,0)[1].toFixed(1)}" rx="90" ry="44" fill="${DARKEN(floor,.24)}" opacity=".20"/>
  </g>`;
 }
 return s;
}
function wcCloudPuffs(uid,cx,cy,s){
 return `<g filter="url(#${uid}soft)" opacity=".86" pointer-events="none">
  <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(16*s).toFixed(1)}" ry="${(7*s).toFixed(1)}" fill="#fffaf0"/>
  <ellipse cx="${(cx+11*s).toFixed(1)}" cy="${(cy-3*s).toFixed(1)}" rx="${(12*s).toFixed(1)}" ry="${(6*s).toFixed(1)}" fill="#ffffff"/>
  <ellipse cx="${(cx-10*s).toFixed(1)}" cy="${(cy+1*s).toFixed(1)}" rx="${(10*s).toFixed(1)}" ry="${(5*s).toFixed(1)}" fill="#fff7e8"/>
 </g>`;
}
function isoSVG(h,ri,sel,edit){h=HM(h);const R_=ROOMS[ri],gar=R_.id==='garden',W=ISO.WH,WT=ISO.WT,SL=ISO.SLAB;
 const rt=roomTheme(h,ri);
 const uid='iso'+ri+'_'+(++HF_SEQ),wid=rt.wid,wall=rt.wall,fid=rt.fid,floor=rt.floor;
 const bg0=mixHex(rt.bg0,'#faf3e4',.48),bg1=mixHex(rt.bg1,'#dfd1ba',.48);
 const STY=rt.styleId||'cottage';
 const capTop=STY==='timber'||STY==='hearth'||STY==='lantern'?'#b8684b':STY==='bluebrick'?'#4a637a':STY==='greenhouse'?'#9a86aa':STY==='clocktower'?'#548580':STY==='cottage'?'#6a8562':rt.trim;
 const sideExt=STY==='hearth'?'#bc7155':STY==='bluebrick'?'#587691':STY==='cottage'?'#94a987':STY==='timber'?'#dcc8a6':STY==='greenhouse'?'#ad98b8':STY==='lantern'?'#dc9d77':STY==='clocktower'?'#72a29d':DARKEN(wall,.22);
 let g=`<defs>${isoWallPatDefs(uid)}${wcFilterDefs(uid)}<radialGradient id="${uid}bg" cx=".5" cy=".38" r=".72"><stop offset="0" stop-color="${bg0}"/><stop offset="1" stop-color="${bg1}"/></radialGradient><linearGradient id="${uid}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#96c9ea"/><stop offset=".68" stop-color="#dff0f7"/><stop offset="1" stop-color="#faf1dc"/></linearGradient><linearGradient id="${uid}beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4cb" stop-opacity=".40"/><stop offset="1" stop-color="#fff4cb" stop-opacity="0"/></linearGradient><linearGradient id="${uid}ao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4332" stop-opacity=".16"/><stop offset="1" stop-color="#5a4332" stop-opacity="0"/></linearGradient></defs>`;
 g+=`<rect width="${ISO.W}" height="${ISO.H}" fill="url(#${uid}bg)"/>`;
 // soft warm sepia drop shadow beneath slab
 const sh=[isoP(0,1,-SL-14),isoP(1,1,-SL-14),isoP(1,0,-SL-14),isoP(0,0,-SL-14)];
 g+=`<polygon points="${ptsS(sh)}" fill="rgba(82,60,38,.18)" transform="translate(0,14)" filter="url(#${uid}wash)"/>`;
 // thick cutaway floor slab base (matched to outside Nano Banana house theme + hand-inked edges)
 const slabL=[isoP(-WT,1,0),isoP(1,1,0),isoP(1,1,-SL),isoP(-WT,1,-SL)];
 const slabR=[isoP(1,-WT,0),isoP(1,1,0),isoP(1,1,-SL),isoP(1,-WT,-SL)];
 g+=`<polygon points="${ptsS(slabL)}" fill="${gar?'#937a5b':rt.slabL}" stroke="${WC_INK}" stroke-width="1.2" stroke-linejoin="round"/><polygon points="${ptsS(slabR)}" fill="${gar?'#7a6348':rt.slabR}" stroke="${WC_INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
 // watercolor floor surface
 g+=wcWatercolorFloor(isoP,ptsS,floor,gar,uid,fid);
 if(!gar){
  // left wall (u=0) + right wall (v=0) with watercolor pigment washes
  const Lw=[isoP(0,0,0),isoP(0,1,0),isoP(0,1,W),isoP(0,0,W)],Rw=[isoP(0,0,0),isoP(1,0,0),isoP(1,0,W),isoP(0,0,W)];
  g+=`<clipPath id="${uid}lwc"><polygon points="${ptsS(Lw)}"/></clipPath><clipPath id="${uid}rwc"><polygon points="${ptsS(Rw)}"/></clipPath>`;
  g+=`<polygon points="${ptsS(Rw)}" fill="${wall}" stroke="${WC_INK}" stroke-width="1.15" stroke-linejoin="round"/><polygon points="${ptsS(Lw)}" fill="${DARKEN(wall,.06)}" stroke="${WC_INK}" stroke-width="1.15" stroke-linejoin="round"/>`;
  g+=wcWashBlobs(uid,`${uid}lwc`,240,165,240,175,LIGHTEN(wall,.16),DARKEN(wall,.12),mixHex(rt.accent,wall,.72));
  g+=wcWashBlobs(uid,`${uid}rwc`,480,165,240,175,LIGHTEN(wall,.18),DARKEN(wall,.10),mixHex(rt.accent,wall,.76));
  const pat=isoWallPatUrl(uid,wid);if(pat)g+=`<polygon points="${ptsS(Rw)}" fill="${pat}" opacity=".68"/><polygon points="${ptsS(Lw)}" fill="${pat}" opacity=".56"/>`;
  // corner subtle warm AO crease
  const cAO=[isoP(0,0,0),isoP(.04,0,0),isoP(.04,0,W),isoP(0,0,W)],cAO2=[isoP(0,0,0),isoP(0,.04,0),isoP(0,.04,W),isoP(0,0,W)];
  g+=`<polygon points="${ptsS(cAO)}" fill="rgba(84,58,36,.09)"/><polygon points="${ptsS(cAO2)}" fill="rgba(84,58,36,.07)"/>`;
  // baseboards + crown molding with sepia colored-pencil trim
  g+=`<polygon points="${ptsS([isoP(0,0,0),isoP(1,0,0),isoP(1,0,12),isoP(0,0,12)])}" fill="#faf5ea" stroke="rgba(94,70,51,.35)" stroke-width=".9"/><polygon points="${ptsS([isoP(0,0,0),isoP(0,1,0),isoP(0,1,12),isoP(0,0,12)])}" fill="#eee6d7" stroke="rgba(94,70,51,.35)" stroke-width=".9"/>`;
  g+=`<polygon points="${ptsS([isoP(0,0,W-7),isoP(1,0,W-7),isoP(1,0,W),isoP(0,0,W)])}" fill="#fbf6ec" stroke="rgba(94,70,51,.30)" stroke-width=".9"/><polygon points="${ptsS([isoP(0,0,W-7),isoP(0,1,W-7),isoP(0,1,W),isoP(0,0,W)])}" fill="#efe7d8" stroke="rgba(94,70,51,.30)" stroke-width=".9"/>`;
  // floor AO along walls
  g+=`<polygon points="${ptsS([isoP(0,0,0),isoP(1,0,0),isoP(1,.05,0),isoP(0,.05,0)])}" fill="url(#${uid}ao)"/><polygon points="${ptsS([isoP(0,0,0),isoP(0,1,0),isoP(.05,1,0),isoP(.05,0,0)])}" fill="url(#${uid}ao)"/>`;
  // thick cutaway wall caps matched to outside house facade!
  g+=`<polygon points="${ptsS([isoP(-WT,-WT,W),isoP(1,-WT,W),isoP(1,0,W),isoP(0,0,W)])}" fill="${capTop}" stroke="${WC_INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
  g+=`<polygon points="${ptsS([isoP(-WT,-WT,W),isoP(0,0,W),isoP(0,1,W),isoP(-WT,1,W)])}" fill="${DARKEN(capTop,.06)}" stroke="${WC_INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
  g+=`<polygon points="${ptsS([isoP(-WT,1,0),isoP(0,1,0),isoP(0,1,W),isoP(-WT,1,W)])}" fill="${DARKEN(sideExt,.05)}" stroke="${WC_INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
  g+=`<polygon points="${ptsS([isoP(1,-WT,0),isoP(1,0,0),isoP(1,0,W),isoP(1,-WT,W)])}" fill="${DARKEN(sideExt,.12)}" stroke="${WC_INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
  // real architectural house windows + painted clouds + sunlight
  g+=isoWinLeft(uid)+isoWinRight(uid);
 } else {
  // garden courtyard watercolor sun, cloud puffs & hand-inked cedar fence
  g+=`<circle cx="622" cy="70" r="38" fill="#f7e2a0" opacity=".42" filter="url(#${uid}soft)"/><circle cx="622" cy="70" r="24" fill="#f4d274" opacity=".92" stroke="#c89a42" stroke-width="1.2"/>`;
  g+=wcCloudPuffs(uid,135,74,1.2)+wcCloudPuffs(uid,290,56,.95);
  for(let k=0;k<8;k++){const u0=k/8+.015,u1=(k+1)/8-.015;g+=boxW(u0,-.02,u1,0,0,HH(.24),'#c99f72')}
  for(let k=0;k<8;k++){const v0=k/8+.015,v1=(k+1)/8-.015;g+=boxW(-.02,v0,0,v1,0,HH(.24),'#b98e62')}
  g+=boxW(-.025,-.025,.01,.01,0,HH(.28),'#a47b52');
 }
 // Cold-press watercolor paper grain unifying the room shell (behind crisp .webp items!)
 g+=wcPaperVeil(uid,ISO.W,ISO.H,.55);
 // collect & depth-sort items (children strictly after their root host!)
 const items=h.placed.filter(p=>p.r===ri).map(p=>({p,g:isoGeom(p,h),root:stackRoot(h,p),sd:stackDepth(h,p)}));
 const baseDepth=(item)=>{const rg=item.root===item.p?item.g:isoGeom(item.root,h);
  if(rg.kind==='rug')return -2;if(rg.kind==='left'||rg.kind==='right')return -1;
  return (rg.u||0)+(rg.v||0)};
 items.sort((a,b)=>(baseDepth(a)-baseDepth(b))||(a.sd-b.sd)||((a.g.z||0)-(b.g.z||0)));
 for(const{p,g:q}of items){const it=IT[p.k],isSel=sel===p.i;let body='',art='';
  if(q.kind==='rug'){const hw=q.eu/2,hv=q.ev/2;
   const rrect=(su,sv,z)=>[isoP(q.u-hw*su,q.v-hv*sv,z),isoP(q.u+hw*su,q.v-hv*sv,z),isoP(q.u+hw*su,q.v+hv*sv,z),isoP(q.u-hw*su,q.v+hv*sv,z)];
   if(NB_ITEMS.has(it.id)){
    const rc=isoP(q.u,q.v,1),rw=Math.max(120,q.eu*380);
    art=`<ellipse cx="${rc[0].toFixed(1)}" cy="${(rc[1]+2).toFixed(1)}" rx="${(rw*.48).toFixed(1)}" ry="${(rw*.23).toFixed(1)}" fill="rgba(42,30,18,.13)"/>${nbSvgSprite(it,rc[0]-rw/2,rc[1]-rw/2,rw,rw,p.f,rc[0])}`;
   } else {
    const md=[isoP(q.u,q.v-hv*.36,2.2),isoP(q.u+hw*.34,q.v,2.2),isoP(q.u,q.v+hv*.36,2.2),isoP(q.u-hw*.34,q.v,2.2)];
    const md2=[isoP(q.u,q.v-hv*.20,2.4),isoP(q.u+hw*.19,q.v,2.4),isoP(q.u,q.v+hv*.20,2.4),isoP(q.u-hw*.19,q.v,2.4)];
    let fr='';for(let t=-3;t<=3;t++){const vv=q.v+(t/3.6)*hv;const a1=isoP(q.u-hw,vv,1),b1=isoP(q.u-hw-.028,vv,1),a2=isoP(q.u+hw,vv,1),b2=isoP(q.u+hw+.028,vv,1);
     fr+=`<line x1="${a1[0].toFixed(1)}" y1="${a1[1].toFixed(1)}" x2="${b1[0].toFixed(1)}" y2="${b1[1].toFixed(1)}" stroke="#efe5d2" stroke-width="1.8" stroke-linecap="round"/><line x1="${a2[0].toFixed(1)}" y1="${a2[1].toFixed(1)}" x2="${b2[0].toFixed(1)}" y2="${b2[1].toFixed(1)}" stroke="#efe5d2" stroke-width="1.8" stroke-linecap="round"/>`;}
    const mc=isoP(q.u,q.v,2.6);
    art=`<polygon points="${ptsS(rrect(1.03,1.03,.2))}" fill="rgba(48,34,20,.11)"/>${fr}<polygon points="${ptsS(rrect(1,1,1))}" fill="#c46245"/><polygon points="${ptsS(rrect(.88,.86,1.3))}" fill="#faf4e8"/><polygon points="${ptsS(rrect(.78,.74,1.6))}" fill="#d97757"/><polygon points="${ptsS(rrect(.62,.58,1.9))}" fill="#f3e7d2"/><polygon points="${ptsS(md)}" fill="#788c5d"/><polygon points="${ptsS(md2)}" fill="#e8c36a"/><circle cx="${mc[0].toFixed(1)}" cy="${mc[1].toFixed(1)}" r="3" fill="#c46245"/>`;
   }}
  else if(q.kind==='shape'){const gg=fp(p);
   if(NB_ITEMS.has(it.id)){
    const bc=isoP(q.u,q.v,0),sz=Math.max(76,Math.min(185,(it.s||62)*(p.z||1)*1.72));
    body=`<ellipse cx="${bc[0].toFixed(1)}" cy="${(bc[1]+2).toFixed(1)}" rx="${(sz*.34).toFixed(1)}" ry="${(sz*.11).toFixed(1)}" fill="rgba(34,24,14,.20)"/>`;
    art=nbSvgSprite(it,bc[0]-sz/2,bc[1]-sz*.90,sz,sz,!!(p.f||((p.rot||0)%2===1)),bc[0]);
   } else {body=contactShadow(q.u,q.v,gg.eu,gg.ev);art=shapeSVG(p,gg,q.u,q.v)}}
  else if(q.kind==='stacked'){body=`<ellipse cx="${q.cx}" cy="${q.cy}" rx="${q.w*.34}" ry="${q.w*.11}" fill="rgba(40,28,16,.24)"/>`;
   art=NB_ITEMS.has(it.id)?nbSvgSprite(it,q.cx-q.w*.58,q.cy-q.w*1.12,q.w*1.16,q.w*1.16,p.f,q.cx):it.a?FIG[it.a]().replace('<svg ',`<svg x="${q.cx-q.w/2}" y="${q.cy-q.w}" width="${q.w}" height="${q.w}" `):`<text x="${q.cx}" y="${q.cy-q.w*.46}" font-size="${q.w*.82}" text-anchor="middle" dominant-baseline="middle">${esc(it.e||'')}</text>`}
  else if(q.kind==='floor'){body=`<ellipse cx="${q.cx}" cy="${q.cy}" rx="${q.w*.36}" ry="${q.w*.12}" fill="rgba(40,28,16,.22)"/>`;
   art=NB_ITEMS.has(it.id)?nbSvgSprite(it,q.cx-q.w*.60,q.cy-q.w*1.14,q.w*1.20,q.w*1.20,p.f,q.cx):it.a?FIG[it.a]().replace('<svg ',`<svg x="${q.cx-q.w/2}" y="${q.cy-q.w}" width="${q.w}" height="${q.w}" `):`<text x="${q.cx}" y="${q.cy-q.w*.48}" font-size="${q.w*.8}" text-anchor="middle" dominant-baseline="middle">${esc(it.e||'')}</text>`}
  else{const x=q.cx-q.w/2,y=q.cy-q.w/2;
   const sk=q.kind==='left'?`translate(${q.cx.toFixed(1)},${q.cy.toFixed(1)}) skewY(-26.5) translate(${(-q.cx).toFixed(1)},${(-q.cy).toFixed(1)})`:`translate(${q.cx.toFixed(1)},${q.cy.toFixed(1)}) skewY(26.5) translate(${(-q.cx).toFixed(1)},${(-q.cy).toFixed(1)})`;
   body=NB_ITEMS.has(it.id)?'':`<rect x="${x-5}" y="${y-5}" width="${q.w+10}" height="${q.w+10}" rx="5" fill="#fbfaf6" stroke="#d9cfc0" stroke-width="2" transform="${sk}"/>`;
   art=NB_ITEMS.has(it.id)?`<g transform="${sk}">${nbSvgSprite(it,x-q.w*.1,y-q.w*.1,q.w*1.2,q.w*1.2,p.f,q.cx)}</g>`:it.a?`<g transform="${sk}">${FIG[it.a]().replace('<svg ',`<svg x="${x}" y="${y}" width="${q.w}" height="${q.w}" `)}</g>`:`<text x="${q.cx}" y="${q.cy}" font-size="${q.w*.78}" text-anchor="middle" dominant-baseline="middle" transform="${sk}">${esc(it.e||'')}</text>`}
  let ring='';if(isSel){if(q.kind==='shape'){const gg=fp(p),pp=[isoP(q.u-gg.eu/2-.015,q.v-gg.ev/2-.015,2),isoP(q.u+gg.eu/2+.015,q.v-gg.ev/2-.015,2),isoP(q.u+gg.eu/2+.015,q.v+gg.ev/2+.015,2),isoP(q.u-gg.eu/2-.015,q.v+gg.ev/2+.015,2)];ring=`<polygon points="${ptsS(pp)}" fill="none" stroke="#d97757" stroke-width="3.5" stroke-dasharray="7 5"/>`}else ring=`<circle cx="${q.cx}" cy="${q.cy-(q.kind==='floor'||q.kind==='stacked'?q.w/2:0)}" r="${q.w*.56}" fill="none" stroke="#d97757" stroke-width="3.5" stroke-dasharray="7 5"/>`}
  g+=`<g class="isoit${isSel?' isosel':''}" data-i="${esc(p.i)}" role="button" tabindex="0" aria-label="${esc(it.n)}, ${it.p} coins${p.on?', placed on top of another item':''}${q.kind==='shape'?', facing '+['front','right','back','left'][(p.rot||0)%4]:''}" style="cursor:${edit?'grab':'pointer'}">${body}${art}${ring}</g>`}
 // crisp corner room badge
 const btxt=`${R_.e} ${R_.n} · ${rt.def.e} ${rt.def.n}`;g+=`<rect x="16" y="14" width="${Math.max(180,btxt.length*7.4+32)}" height="30" rx="15" fill="rgba(255,253,248,.94)" stroke="${rt.accent}" stroke-width="1.4"/><text x="30" y="34" font-size="12.5" font-weight="700" fill="#141413">${esc(btxt)}</text>`;
 return `<svg viewBox="0 0 ${ISO.W} ${ISO.H}" role="img" aria-label="The ${esc(R_.n)} in isometric view. ${items.length} things in this room.">${g}</svg>`}

function isoApply(p,sx,sy){const it=IT[p.k],s=it.s*(p.z||1);
 if(p.on){delete p.on} // dragging off a surface places it back on the floor
 if(isoKind(it)==='wall'){const left=(p.side||0)%2===1;if(left){const v=isoClamp((ISO.X0-sx)/ISO.K,.1,.9),h=isoClamp(ISO.Y0+v*ISO.KY-sy,ISO.WH*.14,ISO.WH*.86);p.x=Math.round(v*360-s/2);p.y=Math.round(200-(h/ISO.WH)*200-s)}else{const u=isoClamp((sx-ISO.X0)/ISO.K,.1,.9),h=isoClamp(ISO.Y0+u*ISO.KY-sy,ISO.WH*.14,ISO.WH*.86);p.x=Math.round(u*360-s/2);p.y=Math.round(200-(h/ISO.WH)*200-s)}return}
 const a=(sx-ISO.X0)/ISO.K,b=(sy-ISO.Y0)/ISO.KY;let u=(a+b)/2,v=(b-a)/2,eu=0,ev=0;
 if(SHAPE_IDS.has(p.k)){const g=fp(p);eu=g.eu;ev=g.ev}else if(it.flat){eu=.44;ev=.44}
 u=isoClamp(u,eu/2+.02,1-eu/2-.02);v=isoClamp(v,ev/2+.02,1-ev/2-.02);p.x=Math.round(u*360-s/2);p.y=Math.round(200+v*100-s)}
function isoSnap(p){const g=isoGeom(p,HM());if(g.kind==='shape'||g.kind==='floor'||g.kind==='rug'){const s=IT[p.k].s*(p.z||1);p.x=Math.round(g.u*360-s/2);p.y=Math.round(200+g.v*100-s)}}

/* --- Elevated 3-Wall 1-Point Perspective Watercolor Dollhouse Cutaway (camera at top of front wall) --- */
const RM3D={W:760,H:500,bx0:148,bx1:612,byT:104,byB:306,fx0:38,fx1:722,fyT:28,fyB:452,th:14,sl:22};
function rmP(x,y,z){
 const xL=RM3D.bx0+(RM3D.fx0-RM3D.bx0)*z;
 const xR=RM3D.bx1+(RM3D.fx1-RM3D.bx1)*z;
 const yT=RM3D.byT+(RM3D.fyT-RM3D.byT)*z;
 const yB=RM3D.byB+(RM3D.fyB-RM3D.byB)*z;
 return [xL+(xR-xL)*x, yB+(yT-yB)*y];
}
function rmInvFloor(sx,sy){
 const z=isoClamp((sy-RM3D.byB)/(RM3D.fyB-RM3D.byB),0,0.99);
 const xL=RM3D.bx0+(RM3D.fx0-RM3D.bx0)*z;
 const xR=RM3D.bx1+(RM3D.fx1-RM3D.bx1)*z;
 const x=isoClamp((sx-xL)/(xR-xL),0,1);
 return [x,z];
}
function explodedRoomSVG(h,ri,sel,edit,owner){
 h=HM(h);
 const R_=ROOMS[ri],gar=R_.id==='garden',rt=roomTheme(h,ri);
 const uid='rm3d'+ri+'_'+(++HF_SEQ);
 const STY=rt.styleId||'cottage';
 const P2=arr=>arr.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ');
 const ln=(a,b,col,w,op)=>`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${w||1}" stroke-linecap="round"${op!=null?` opacity="${op}"`:''}/>`;
 const poly=(pts,fill,st,sw,op)=>`<polygon points="${P2(pts)}" fill="${fill}"${st?` stroke="${st}" stroke-width="${sw||1}" stroke-linejoin="round"`:''}${op!=null?` opacity="${op}"`:''}/>`;

 const WALL=rt.wall,FLOOR=rt.floor,TRIM=rt.trim,AC=rt.accent;
 const BG0=mixHex(rt.bg0||WALL,'#fbf4e6',.62),BG1=mixHex(rt.bg1||AC,'#dfd0b8',.54);
 const capTop=STY==='timber'||STY==='hearth'||STY==='lantern'?'#b8684b':STY==='bluebrick'?'#4a637a':STY==='greenhouse'?'#9a86aa':STY==='clocktower'?'#548580':STY==='cottage'?'#6a8562':TRIM;
 const sideExt=STY==='hearth'?'#bc7155':STY==='bluebrick'?'#587691':STY==='cottage'?'#94a987':STY==='timber'?'#dcc8a6':STY==='greenhouse'?'#ad98b8':STY==='lantern'?'#dc9d77':STY==='clocktower'?'#72a29d':DARKEN(WALL,.22);
 const beamCol=STY==='lantern'?'#6e4730':STY==='timber'?'#6e4d32':STY==='cottage'?'#6e543c':STY==='hearth'?'#6e4734':STY==='clocktower'?'#446864':DARKEN(WALL,.28);
 const frameC=STY==='lantern'||STY==='timber'?'#6a442a':TRIM;
 const drC=STY==='hearth'?'#5c4334':STY==='bluebrick'?'#3b536b':STY==='cottage'?'#7d996e':mixHex(AC,'#fbf4e6',.52);

 let s=`<defs>
  ${isoWallPatDefs(uid)}
  ${wcFilterDefs(uid)}
  <radialGradient id="${uid}bg" cx=".5" cy=".42" r=".72"><stop offset="0" stop-color="${BG0}"/><stop offset=".68" stop-color="${mixHex(BG0,BG1,.48)}"/><stop offset="1" stop-color="${BG1}"/></radialGradient>
  <linearGradient id="${uid}wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#96c9ea"/><stop offset=".62" stop-color="#e0f0f8"/><stop offset="1" stop-color="#fbf1da"/></linearGradient>
  <linearGradient id="${uid}beamL" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#fff2c2" stop-opacity=".36"/><stop offset="1" stop-color="#fff2c2" stop-opacity="0"/></linearGradient>
  <linearGradient id="${uid}beamR" x1="1" y1="0" x2="0" y2=".5"><stop offset="0" stop-color="#fff2c2" stop-opacity=".28"/><stop offset="1" stop-color="#fff2c2" stop-opacity="0"/></linearGradient>
  <linearGradient id="${uid}beamB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c2" stop-opacity=".34"/><stop offset="1" stop-color="#fff2c2" stop-opacity="0"/></linearGradient>
  <radialGradient id="${uid}lampglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0b8" stop-opacity=".44"/><stop offset=".6" stop-color="#ffdb85" stop-opacity=".12"/><stop offset="1" stop-color="#ffdb85" stop-opacity="0"/></radialGradient>
  <linearGradient id="${uid}lampcone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8" stop-opacity=".26"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0"/></linearGradient>
  <radialGradient id="${uid}sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="rgba(70,50,30,.28)"/><stop offset="1" stop-color="rgba(70,50,30,0)"/></radialGradient>
 </defs>`;

 // Warm cold-press watercolor sketchbook page backdrop
 s+=`<rect width="${RM3D.W}" height="${RM3D.H}" fill="url(#${uid}bg)"/>`;
 s+=`<ellipse cx="${RM3D.W/2}" cy="${RM3D.fyB+RM3D.sl+8}" rx="348" ry="26" fill="url(#${uid}sh)"/>`;

 // Outer cutaway thickness frame (top of front wall edges & floor slab edge matched to outside house!)
 const {bx0,bx1,byT,byB,fx0,fx1,fyT,fyB,th,sl}=RM3D;
 s+=poly([[fx0-th,fyB],[fx1+th,fyB],[fx1+th,fyB+sl],[fx0-th,fyB+sl]],gar?'#8c7456':rt.slabL,WC_INK,1.3);

 // 1) BROAD 1-POINT PERSPECTIVE FLOOR (y=0, huge welcoming trapezoid!)
 const flPts=[rmP(0,0,0),rmP(1,0,0),rmP(1,0,1),rmP(0,0,1)];
 s+=`<clipPath id="${uid}fclip"><polygon points="${P2(flPts)}"/></clipPath>`;
 s+=poly(flPts,FLOOR,WC_INK,1.25);
 if(gar){
  s+=`<g clip-path="url(#${uid}fclip)" filter="url(#${uid}wash)" pointer-events="none">
   <ellipse cx="240" cy="365" rx="180" ry="62" fill="${LIGHTEN(FLOOR,.18)}" opacity=".52"/>
   <ellipse cx="560" cy="390" rx="190" ry="70" fill="${DARKEN(FLOOR,.15)}" opacity=".38"/>
   <ellipse cx="420" cy="335" rx="120" ry="38" fill="#ebd98a" opacity=".28"/>
  </g>`;
  // Curved watercolor stepping stones leading into the garden
  for(const [sx,sz,rx,ry] of [[.48,.16,28,9],[.44,.32,33,11],[.50,.50,37,12],[.54,.68,42,14],[.49,.86,46,15]]){
   const q=rmP(sx,0,sz);
   s+=`<ellipse cx="${q[0].toFixed(1)}" cy="${(q[1]+2).toFixed(1)}" rx="${rx}" ry="${ry}" fill="rgba(72,56,36,.16)"/>`;
   s+=`<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${rx}" ry="${ry}" fill="#e2d9c8" stroke="#7d6c57" stroke-width="1.15"/>`;
  }
  for(let k=0;k<18;k++){
   const q=rmP(.06+((k*41)%88)/100,0,.08+((k*53)%84)/100);
   s+=`<path d="M${q[0].toFixed(1)},${q[1].toFixed(1)} q-2,-6 -4,-8 M${q[0].toFixed(1)},${q[1].toFixed(1)} q2,-7 4,-6" fill="none" stroke="#4f7443" stroke-width="1.2" stroke-linecap="round" opacity=".62"/>`;
   if(k%4===0)s+=`<circle cx="${(q[0]+6).toFixed(1)}" cy="${(q[1]-2).toFixed(1)}" r="2.8" fill="${k%8===0?'#f6e59c':'#f4c2c8'}" opacity=".88"/>`;
  }
 } else if(rt.fid==='f-tile'||rt.fid==='f-stone'){
  const nx=8,nz=5;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const tone=(i+j)%2===0?LIGHTEN(FLOOR,.09):DARKEN(FLOOR,.06);
   s+=poly([rmP(i/nx,0,j/nz),rmP((i+1)/nx,0,j/nz),rmP((i+1)/nx,0,(j+1)/nz),rmP(i/nx,0,(j+1)/nz)],tone,'rgba(94,70,51,.25)',.95);
  }
 } else {
  // Perspective-converging hand-painted watercolor wood planks!
  const np=12;
  for(let k=0;k<np;k++){
   const x0=k/np,x1=(k+1)/np;
   const shift=((k*3)%5)-2;
   const pCol=shift>0?LIGHTEN(FLOOR,shift*.032):DARKEN(FLOOR,-shift*.026);
   s+=poly([rmP(x0,0,0),rmP(x1,0,0),rmP(x1,0,1),rmP(x0,0,1)],pCol);
   const xm=(x0+x1)/2;
   s+=ln(rmP(xm,0,.05),rmP(xm+.004,0,.95),'rgba(96,64,34,.13)',1.1);
   if(k>0)s+=ln(rmP(x0,0,0),rmP(x0,0,1),'rgba(86,58,34,.28)',1.05);
  }
  for(const zt of [.24,.48,.72]){s+=`<line x1="${rmP(0,0,zt)[0].toFixed(1)}" y1="${rmP(0,0,zt)[1].toFixed(1)}" x2="${rmP(1,0,zt)[0].toFixed(1)}" y2="${rmP(1,0,zt)[1].toFixed(1)}" stroke="rgba(86,58,34,.11)" stroke-width=".9" stroke-dasharray="24 30"/>`}
  s+=`<g clip-path="url(#${uid}fclip)" filter="url(#${uid}wash)" pointer-events="none">
   <ellipse cx="380" cy="378" rx="230" ry="62" fill="#fff5df" opacity=".26"/>
   <ellipse cx="145" cy="330" rx="115" ry="38" fill="${DARKEN(FLOOR,.24)}" opacity=".18"/>
   <ellipse cx="615" cy="330" rx="115" ry="38" fill="${DARKEN(FLOOR,.24)}" opacity=".18"/>
  </g>`;
 }

 // 2) THREE JOINED WATERCOLOR WALLS (BACK WALL + LEFT WALL + RIGHT WALL)
 if(!gar){
  const bPts=[rmP(0,0,0),rmP(1,0,0),rmP(1,1,0),rmP(0,1,0)];
  const lPts=[rmP(0,0,0),rmP(0,0,1),rmP(0,1,1),rmP(0,1,0)];
  const rPts=[rmP(1,0,0),rmP(1,0,1),rmP(1,1,1),rmP(1,1,0)];
  s+=`<clipPath id="${uid}bw"><polygon points="${P2(bPts)}"/></clipPath><clipPath id="${uid}lw"><polygon points="${P2(lPts)}"/></clipPath><clipPath id="${uid}rw"><polygon points="${P2(rPts)}"/></clipPath>`;

  // Base wall fills + organic wet-on-wet watercolor pigment washes
  s+=poly(bPts,WALL,WC_INK,1.2);
  s+=poly(lPts,DARKEN(WALL,.06),WC_INK,1.2);
  s+=poly(rPts,DARKEN(WALL,.04),WC_INK,1.2);
  s+=wcWashBlobs(uid,`${uid}bw`,380,205,240,115,LIGHTEN(WALL,.18),DARKEN(WALL,.10),mixHex(AC,WALL,.72));
  s+=wcWashBlobs(uid,`${uid}lw`,96,240,75,180,LIGHTEN(WALL,.14),DARKEN(WALL,.14),mixHex(AC,WALL,.70));
  s+=wcWashBlobs(uid,`${uid}rw`,664,240,75,180,LIGHTEN(WALL,.16),DARKEN(WALL,.12),mixHex(AC,WALL,.72));
  const wPat=isoWallPatUrl(uid,rt.wid);
  if(wPat){s+=poly(bPts,wPat,null,0,.66)+poly(lPts,wPat,null,0,.55)+poly(rPts,wPat,null,0,.58)}

  // Exterior-matched wall textures across ALL 3 walls!
  if(STY==='hearth'||STY==='bluebrick'){
   const brk=STY==='hearth'?'#c16e50':'#597896',brD=STY==='hearth'?'#a8563a':'#48637d',brL=STY==='hearth'?'#d48c6f':'#7291ad';
   const rows=8,cols=10;
   for(let r=0;r<rows;r++){
    const y0=.28+(r/rows)*.67,y1=.28+((r+1)/rows)*.67-.012,off=(r%2)?.05:0;
    for(let c=0;c<cols;c++){
     const x0=Math.max(0,c/cols+off+.006),x1=Math.min(1,(c+1)/cols+off-.006);
     if(x1-x0>.02)s+=poly([rmP(x0,y0,0),rmP(x1,y0,0),rmP(x1,y1,0),rmP(x0,y1,0)],(r+c)%4===0?brL:(r*2+c)%3===0?brD:brk,null,0,.22+((r*7+c*3)%5)*.032);
    }
    for(let c=0;c<4;c++){
     const z0=Math.max(0,c/4+off+.012),z1=Math.min(1,(c+1)/4+off-.012);
     if(z1-z0>.03){
      s+=poly([rmP(0,y0,z0),rmP(0,y0,z1),rmP(0,y1,z1),rmP(0,y1,z0)],(r+c)%3===0?brD:brk,null,0,.24);
      s+=poly([rmP(1,y0,z0),rmP(1,y0,z1),rmP(1,y1,z1),rmP(1,y1,z0)],(r+c)%3===0?brD:brk,null,0,.24);
     }
    }
   }
  } else if(STY==='timber'){
   for(const x of [.015,.26,.74,.985])s+=poly([rmP(x-.01,0,0),rmP(x+.01,0,0),rmP(x+.01,.95,0),rmP(x-.01,.95,0)],beamCol,null,0,.85);
   s+=ln(rmP(.02,.27,0),rmP(.25,.93,0),beamCol,7,.72)+ln(rmP(.98,.27,0),rmP(.75,.93,0),beamCol,7,.72);
   s+=ln(rmP(0,.93,0),rmP(1,.93,0),beamCol,8,.84);
   for(const z of [.32,.72]){s+=ln(rmP(0,.26,z),rmP(0,.94,z),beamCol,7,.82)+ln(rmP(1,.26,z),rmP(1,.94,z),beamCol,7,.82)}
   s+=ln(rmP(0,.93,0),rmP(0,.93,1),beamCol,8,.82)+ln(rmP(1,.93,0),rmP(1,.93,1),beamCol,8,.82);
  } else if(STY==='cottage'){
   for(const x of [.02,.98])s+=ln(rmP(x,.06,0),rmP(x,.94,0),beamCol,9,.78);
   s+=ln(rmP(0,.93,0),rmP(1,.93,0),beamCol,7,.72)+ln(rmP(0,.93,0),rmP(0,.93,1),beamCol,7,.72)+ln(rmP(1,.93,0),rmP(1,.93,1),beamCol,7,.72);
  } else if(STY==='clocktower'){
   for(let k=1;k<22;k++)s+=ln(rmP(k/22,.05,0),rmP(k/22,.94,0),DARKEN(WALL,.18),.8,.34);
   for(let k=1;k<9;k++){s+=ln(rmP(0,.05,k/9),rmP(0,.94,k/9),DARKEN(WALL,.18),.8,.32);s+=ln(rmP(1,.05,k/9),rmP(1,.94,k/9),DARKEN(WALL,.18),.8,.32)}
  } else if(STY==='lantern'){
   for(const x of [.02,.28,.72,.98])s+=ln(rmP(x,.05,0),rmP(x,.94,0),beamCol,6.5,.76);
   s+=ln(rmP(0,.82,0),rmP(1,.82,0),beamCol,4,.74)+ln(rmP(0,.82,0),rmP(0,.82,1),beamCol,4,.74)+ln(rmP(1,.82,0),rmP(1,.82,1),beamCol,4,.74);
  }

  // Lower wainscoting panels, chair rail, baseboard & crown molding continuous across all 3 walls!
  const wTop=.26,bbTop=.065,cmBot=.94;
  const wnCol=STY==='bluebrick'||STY==='hearth'?TRIM:LIGHTEN(WALL,.10);
  s+=poly([rmP(0,bbTop,0),rmP(1,bbTop,0),rmP(1,wTop,0),rmP(0,wTop,0)],wnCol,null,0,STY==='bluebrick'||STY==='hearth'?.78:.52);
  s+=poly([rmP(0,bbTop,0),rmP(0,bbTop,1),rmP(0,wTop,1),rmP(0,wTop,0)],DARKEN(wnCol,.04),null,0,STY==='bluebrick'||STY==='hearth'?.74:.48);
  s+=poly([rmP(1,bbTop,0),rmP(1,bbTop,1),rmP(1,wTop,1),rmP(1,wTop,0)],DARKEN(wnCol,.02),null,0,STY==='bluebrick'||STY==='hearth'?.74:.48);
  for(const k of [.06,.24,.42,.60,.78])s+=poly([rmP(k,bbTop+.025,0),rmP(k+.14,bbTop+.025,0),rmP(k+.14,wTop-.03,0),rmP(k,wTop-.03,0)],'none',DARKEN(WALL,.18),.9,.48);
  for(const k of [.12,.48]){
   s+=poly([rmP(0,bbTop+.025,k),rmP(0,bbTop+.025,k+.28),rmP(0,wTop-.03,k+.28),rmP(0,wTop-.03,k)],'none',DARKEN(WALL,.18),.9,.46);
   s+=poly([rmP(1,bbTop+.025,k),rmP(1,bbTop+.025,k+.28),rmP(1,wTop-.03,k+.28),rmP(1,wTop-.03,k)],'none',DARKEN(WALL,.18),.9,.46);
  }
  // Chair rail + baseboard + crown molding
  const mold=y0=>poly([rmP(0,y0,0),rmP(1,y0,0),rmP(1,y0+.02,0),rmP(0,y0+.02,0)],TRIM,'rgba(94,70,51,.28)',.8)+poly([rmP(0,y0,0),rmP(0,y0,1),rmP(0,y0+.02,1),rmP(0,y0+.02,0)],DARKEN(TRIM,.06),'rgba(94,70,51,.28)',.8)+poly([rmP(1,y0,0),rmP(1,y0,1),rmP(1,y0+.02,1),rmP(1,y0+.02,0)],DARKEN(TRIM,.04),'rgba(94,70,51,.28)',.8);
  s+=mold(wTop)+poly([rmP(0,0,0),rmP(1,0,0),rmP(1,bbTop,0),rmP(0,bbTop,0)],TRIM,'rgba(94,70,51,.34)',.9)+poly([rmP(0,0,0),rmP(0,0,1),rmP(0,bbTop,1),rmP(0,bbTop,0)],DARKEN(TRIM,.06),'rgba(94,70,51,.34)',.9)+poly([rmP(1,0,0),rmP(1,0,1),rmP(1,bbTop,1),rmP(1,bbTop,0)],DARKEN(TRIM,.04),'rgba(94,70,51,.34)',.9);
  s+=poly([rmP(0,cmBot,0),rmP(1,cmBot,0),rmP(1,1,0),rmP(0,1,0)],TRIM,'rgba(94,70,51,.30)',.9)+poly([rmP(0,cmBot,0),rmP(0,cmBot,1),rmP(0,1,1),rmP(0,1,0)],DARKEN(TRIM,.05),'rgba(94,70,51,.30)',.9)+poly([rmP(1,cmBot,0),rmP(1,cmBot,1),rmP(1,1,1),rmP(1,1,0)],DARKEN(TRIM,.03),'rgba(94,70,51,.30)',.9);

  // Subtle corner creases & warm floor ambient occlusion along all 3 walls
  s+=ln(rmP(0,0,0),rmP(0,1,0),DARKEN(WALL,.26),1.6,.72)+ln(rmP(1,0,0),rmP(1,1,0),DARKEN(WALL,.26),1.6,.72);
  s+=poly([rmP(0,0,0),rmP(1,0,0),rmP(1,0,.07),rmP(0,0,.07)],'rgba(74,52,32,.11)');
  s+=poly([rmP(0,0,0),rmP(0,0,1),rmP(.04,0,1),rmP(.04,0,0)],'rgba(74,52,32,.09)');
  s+=poly([rmP(1,0,0),rmP(1,0,1),rmP(.96,0,1),rmP(.96,0,0)],'rgba(74,52,32,.08)');

  // SIGNATURE WINDOWS ON BACK WALL + LEFT SIDE WINDOW + RIGHT SIDE WINDOW (matched to outside house!)
  const drawBackWin=(x0,x1,yb,yt)=>{
   let w='';
   const mx=(x0+x1)/2,my=(yb+yt)/2;
   if(STY==='clocktower'&&x0>.4&&x1<.6){
    const cp=rmP(mx,my,0);
    w+=`<circle cx="${cp[0].toFixed(1)}" cy="${cp[1].toFixed(1)}" r="42" fill="url(#${uid}wsky)" stroke="#d7b157" stroke-width="6"/>`;
    w+=`<circle cx="${cp[0].toFixed(1)}" cy="${cp[1].toFixed(1)}" r="36" fill="none" stroke="${TRIM}" stroke-width="2.5"/>`;
    w+=wcCloudPuffs(uid,cp[0]-10,cp[1]-8,.7);
    w+=ln([cp[0],cp[1]-36],[cp[0],cp[1]+36],TRIM,2.4)+ln([cp[0]-36,cp[1]],[cp[0]+36,cp[1]],TRIM,2.4);
    return w;
   }
   if(STY==='greenhouse'){
    w+=poly([rmP(x0-.02,yb-.03,0),rmP(x1+.02,yb-.03,0),rmP(x1+.02,yt+.04,0),rmP(x0-.02,yt+.04,0)],TRIM,WC_INK,1.1);
    w+=poly([rmP(x0,yb,0),rmP(x1,yb,0),rmP(x1,yt,0),rmP(x0,yt,0)],`url(#${uid}wsky)`);
    const cw=rmP(mx,yt-.14,0);w+=wcCloudPuffs(uid,cw[0],cw[1],.9);
    for(let m=1;m<4;m++)w+=ln(rmP(x0+(x1-x0)*m/4,yb,0),rmP(x0+(x1-x0)*m/4,yt,0),TRIM,2.2);
    w+=ln(rmP(x0,yb+.18,0),rmP(x1,yb+.18,0),TRIM,2)+ln(rmP(x0,yt-.16,0),rmP(x1,yt-.16,0),TRIM,2);
   } else if(STY==='arch'||STY==='cottage'){
    const tl=rmP(x0,yt-.10,0),tm=rmP(mx,yt+.08,0),tr=rmP(x1,yt-.10,0),bl=rmP(x0,yb,0),br=rmP(x1,yb,0);
    w+=`<path d="M${bl[0]},${bl[1]} L${tl[0]},${tl[1]} Q${tm[0]},${tm[1]} ${tr[0]},${tr[1]} L${br[0]},${br[1]} Z" fill="url(#${uid}wsky)" stroke="${frameC}" stroke-width="6.5"/>`;
    w+=`<path d="M${bl[0]},${bl[1]} L${tl[0]},${tl[1]} Q${tm[0]},${tm[1]} ${tr[0]},${tr[1]} L${br[0]},${br[1]} Z" fill="none" stroke="${WC_INK}" stroke-width="1"/>`;
    const cw=rmP(mx,yt-.16,0);w+=wcCloudPuffs(uid,cw[0],cw[1],.78);
    w+=ln(rmP(mx,yb,0),rmP(mx,yt-.01,0),frameC,2.6)+ln(rmP(x0,my,0),rmP(x1,my,0),frameC,2.6);
    w+=poly([rmP(x0-.015,yb-.05,0),rmP(x1+.015,yb-.05,0),rmP(x1+.015,yb,0),rmP(x0-.015,yb,0)],'#9c6e49',WC_INK,.9);
    for(let fl=0;fl<5;fl++){const fp_=rmP(x0+.02+fl*((x1-x0-.04)/4),yb+.008,0);w+=`<circle cx="${fp_[0].toFixed(1)}" cy="${fp_[1].toFixed(1)}" r="3.8" fill="${['#e88b98','#f2c866','#fcf4e2','#8eb57a'][fl%4]}" stroke="rgba(94,70,51,.35)" stroke-width=".6"/>`}
   } else {
    w+=poly([rmP(x0-.016,yb-.025,0),rmP(x1+.016,yb-.025,0),rmP(x1+.016,yt+.025,0),rmP(x0-.016,yt+.025,0)],frameC,WC_INK,1);
    w+=poly([rmP(x0,yb,0),rmP(x1,yb,0),rmP(x1,yt,0),rmP(x0,yt,0)],`url(#${uid}wsky)`);
    const cw=rmP(mx,yt-.14,0);w+=wcCloudPuffs(uid,cw[0],cw[1],.72);
    if(STY==='lantern'){
     for(const g of [.25,.5,.75]){w+=ln(rmP(x0+(x1-x0)*g,yb,0),rmP(x0+(x1-x0)*g,yt,0),frameC,1.7)+ln(rmP(x0,yb+(yt-yb)*g,0),rmP(x1,yb+(yt-yb)*g,0),frameC,1.7)}
    } else {
     w+=ln(rmP(mx,yb,0),rmP(mx,yt,0),frameC,2.8)+ln(rmP(x0,my,0),rmP(x1,my,0),frameC,2.8);
    }
   }
   if(STY!=='greenhouse'&&STY!=='lantern'){
    w+=poly([rmP(x0-.01,yb-.04,0),rmP(x0+.036,yb-.04,0),rmP(x0+.036,yt+.01,0),rmP(x0-.01,yt+.01,0)],drC,'rgba(94,70,51,.25)',.8,.90);
    w+=poly([rmP(x1+.01,yb-.04,0),rmP(x1-.036,yb-.04,0),rmP(x1-.036,yt+.01,0),rmP(x1+.01,yt+.01,0)],drC,'rgba(94,70,51,.25)',.8,.90);
   }
   if(STY==='cottage'||STY==='greenhouse'){
    for(let iv=0;iv<6;iv++){const p1=rmP(x0-.012+iv*.01,yt+.02-iv*.07,0);w+=`<circle cx="${p1[0].toFixed(1)}" cy="${p1[1].toFixed(1)}" r="4.5" fill="${iv%2?'#5b7c54':'#7ea26d'}" stroke="rgba(62,84,52,.35)" stroke-width=".6" opacity=".92"/>`}
    for(let iv=0;iv<5;iv++){const p2=rmP(x1+.012-iv*.008,yt+.02-iv*.07,0);w+=`<circle cx="${p2[0].toFixed(1)}" cy="${p2[1].toFixed(1)}" r="4.1" fill="${iv%2?'#5b7c54':'#84aa74'}" stroke="rgba(62,84,52,.35)" stroke-width=".6" opacity=".92"/>`}
   }
   return w;
  };
  const drawSideWin=(side,z0,z1,yb,yt)=>{
   const x=side==='left'?0:1;
   let w=poly([rmP(x,yb-.025,z0-.03),rmP(x,yb-.025,z1+.03),rmP(x,yt+.025,z1+.03),rmP(x,yt+.025,z0-.03)],frameC,WC_INK,1);
   w+=poly([rmP(x,yb,z0),rmP(x,yb,z1),rmP(x,yt,z1),rmP(x,yt,z0)],`url(#${uid}wsky)`);
   w+=ln(rmP(x,yb,(z0+z1)/2),rmP(x,yt,(z0+z1)/2),frameC,2.4)+ln(rmP(x,(yb+yt)/2,z0),rmP(x,(yb+yt)/2,z1),frameC,2.4);
   if(STY!=='greenhouse'&&STY!=='lantern'){
    w+=poly([rmP(x,yb-.04,z0),rmP(x,yb-.04,z0+.07),rmP(x,yt+.01,z0+.07),rmP(x,yt+.01,z0)],drC,'rgba(94,70,51,.22)',.7,.86);
    w+=poly([rmP(x,yb-.04,z1),rmP(x,yb-.04,z1-.07),rmP(x,yt+.01,z1-.07),rmP(x,yt+.01,z1)],drC,'rgba(94,70,51,.22)',.7,.86);
   }
   return w;
  };

  if(STY==='clocktower'){
   s+=drawBackWin(.36,.64,.36,.84);
  } else if(STY==='greenhouse'){
   s+=drawBackWin(.12,.88,.28,.86);
  } else {
   s+=drawBackWin(.16,.42,.36,.80)+drawBackWin(.58,.84,.36,.80);
  }
  s+=drawSideWin('left',.24,.66,.35,.79);
  s+=drawSideWin('right',.24,.66,.35,.79);

  // Soft sunlit beams spilling across the perspective floor from all 3 windows!
  s+=poly([rmP(0,.35,.24),rmP(0,.35,.66),rmP(.34,0,.78),rmP(.28,0,.32)],`url(#${uid}beamL)`,null,0,1);
  s+=poly([rmP(1,.35,.24),rmP(1,.35,.66),rmP(.72,0,.78),rmP(.66,0,.32)],`url(#${uid}beamR)`,null,0,1);
  s+=poly([rmP(.20,.36,0),rmP(.44,.36,0),rmP(.48,0,.44),rmP(.16,0,.44)],`url(#${uid}beamB)`,null,0,1);

  // Architectural front dollhouse cutaway border (thick exterior-matched walls!)
  s+=poly([[fx0-th,fyT-th],[fx0,fyT],[fx0,fyB],[fx0-th,fyB]],DARKEN(sideExt,.05),WC_INK,1.3);
  s+=poly([[fx1,fyT],[fx1+th,fyT-th],[fx1+th,fyB],[fx1,fyB]],DARKEN(sideExt,.10),WC_INK,1.3);
  s+=poly([[fx0-th,fyT-th],[fx1+th,fyT-th],[fx1,fyT],[fx0,fyT]],capTop,WC_INK,1.3);
 } else {
  // Garden courtyard: full watercolor sky spanning behind back + left + right fences!
  s=`<defs>
   ${isoWallPatDefs(uid)}
   ${wcFilterDefs(uid)}
   <linearGradient id="${uid}wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#96c9ea"/><stop offset=".62" stop-color="#e0f0f8"/><stop offset="1" stop-color="#fbf1da"/></linearGradient>
   <radialGradient id="${uid}sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="rgba(70,50,30,.28)"/><stop offset="1" stop-color="rgba(70,50,30,0)"/></radialGradient>
  </defs>
  <rect width="${RM3D.W}" height="${RM3D.H}" fill="url(#${uid}wsky)"/>
  <circle cx="595" cy="96" r="42" fill="#f7e2a0" opacity=".46" filter="url(#${uid}soft)"/><circle cx="595" cy="96" r="24" fill="#f4d274" opacity=".92" stroke="#c89a42" stroke-width="1.2"/>
  ${wcCloudPuffs(uid,185,84,1.2)+wcCloudPuffs(uid,375,68,1.0)+wcCloudPuffs(uid,520,124,.82)}
  <ellipse cx="${RM3D.W/2}" cy="${RM3D.fyB+RM3D.sl+8}" rx="348" ry="26" fill="url(#${uid}sh)"/>
  ${poly([[fx0-th,fyB],[fx1+th,fyB],[fx1+th,fyB+sl],[fx0-th,fyB+sl]],'#8c7456',WC_INK,1.3)}
  <clipPath id="${uid}fclip"><polygon points="${P2(flPts)}"/></clipPath>
  ${poly(flPts,FLOOR,WC_INK,1.25)}
  <g clip-path="url(#${uid}fclip)" filter="url(#${uid}wash)" pointer-events="none">
   <ellipse cx="240" cy="365" rx="180" ry="62" fill="${LIGHTEN(FLOOR,.18)}" opacity=".52"/>
   <ellipse cx="560" cy="390" rx="190" ry="70" fill="${DARKEN(FLOOR,.15)}" opacity=".38"/>
   <ellipse cx="420" cy="335" rx="120" ry="38" fill="#ebd98a" opacity=".28"/>
  </g>`
  +[[.48,.16,28,9],[.44,.32,33,11],[.50,.50,37,12],[.54,.68,42,14],[.49,.86,46,15]].map(([sx,sz,rx,ry])=>{const q=rmP(sx,0,sz);return `<ellipse cx="${q[0].toFixed(1)}" cy="${(q[1]+2).toFixed(1)}" rx="${rx}" ry="${ry}" fill="rgba(72,56,36,.16)"/><ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${rx}" ry="${ry}" fill="#e2d9c8" stroke="#7d6c57" stroke-width="1.15"/>`}).join('')
  +Array.from({length:18},(_,k)=>{const q=rmP(.06+((k*41)%88)/100,0,.08+((k*53)%84)/100);return `<path d="M${q[0].toFixed(1)},${q[1].toFixed(1)} q-2,-6 -4,-8 M${q[0].toFixed(1)},${q[1].toFixed(1)} q2,-7 4,-6" fill="none" stroke="#4f7443" stroke-width="1.2" stroke-linecap="round" opacity=".62"/>`+(k%4===0?`<circle cx="${(q[0]+6).toFixed(1)}" cy="${(q[1]-2).toFixed(1)}" r="2.8" fill="${k%8===0?'#f6e59c':'#f4c2c8'}" opacity=".88"/>`:'')}).join('');
  const fH=.32;
  for(let k=0;k<14;k++){const x0=k/14+.006,x1=(k+1)/14-.006;s+=poly([rmP(x0,0,0),rmP(x1,0,0),rmP(x1,fH,0),rmP(x0,fH,0)],k%2?'#c79e72':'#bc9266',WC_INK,.9)}
  for(let k=0;k<6;k++){const z0=k/6+.015,z1=(k+1)/6-.015;
   s+=poly([rmP(0,0,z0),rmP(0,0,z1),rmP(0,fH,z1),rmP(0,fH,z0)],k%2?'#b3895d':'#a87f54',WC_INK,.9);
   s+=poly([rmP(1,0,z0),rmP(1,0,z1),rmP(1,fH,z1),rmP(1,fH,z0)],k%2?'#b98f63':'#ad8459',WC_INK,.9);
  }
  s+=ln(rmP(0,.22,0),rmP(1,.22,0),WC_INK,3,.72)+ln(rmP(0,.22,0),rmP(0,.22,1),WC_INK,3,.72)+ln(rmP(1,.22,0),rmP(1,.22,1),WC_INK,3,.72);
 }

 // Cold-press watercolor paper grain unifying the 3-wall shell (strictly behind crisp .webp items!)
 s+=wcPaperVeil(uid,RM3D.W,RM3D.H,.52);

 // 3) GROUNDED NANO BANANA ITEMS + 8-NODE FREE-TRANSFORM GIZMO LAYER
 const dyn=rm3dRenderDynamic(h,ri,sel,edit);
 s+=`<g id="rm3d-items">${dyn.itemsSVG}</g>`;
 s+=`<g id="rm3d-mess"></g>`;
 s+=`<g id="rm3d-actors"><g id="rm3d-avatar"></g><g id="rm3d-pets"></g></g>`;
 s+=`<g id="rm3d-gizmo">${dyn.gizmoSVG}</g>`;

 // 4) HANGING PENDANT LAMP FROM TOP CENTER EDGE + SOFT GOLDEN POOL
 if(!gar){
  const lx=380,lTop=fyT,lBulb=fyT+54;
  s+=`<ellipse cx="380" cy="360" rx="185" ry="52" fill="url(#${uid}lampglow)" pointer-events="none"/>`;
  s+=`<polygon points="${lx-10},${lBulb+6} ${lx+10},${lBulb+6} ${lx+135},355 ${lx-135},355" fill="url(#${uid}lampcone)" pointer-events="none"/>`;
  s+=ln([lx,lTop],[lx,lBulb],WC_INK,2,.8);
  if(STY==='lantern'){
   s+=`<ellipse cx="${lx}" cy="${lBulb+9}" rx="14" ry="16" fill="#df6e4a" stroke="#6c3422" stroke-width="1.2"/>`;
   s+=`<ellipse cx="${lx}" cy="${lBulb+9}" rx="7" ry="15" fill="none" stroke="#f5b874" stroke-width=".9" opacity=".88"/>`;
   s+=ln([lx-8,lBulb-6],[lx+8,lBulb-6],'#5e2c1c',2.4)+ln([lx-7,lBulb+24],[lx+7,lBulb+24],'#5e2c1c',2.2);
  } else {
   const shade=STY==='hearth'?'#b86342':STY==='bluebrick'?'#4a6882':STY==='greenhouse'?'#8a7099':STY==='cottage'?'#6d8a64':STY==='clocktower'?'#3e7b76':'#d9ad4e';
   s+=`<path d="M${lx-16},${lBulb+5} Q${lx},${lBulb-14} ${lx+16},${lBulb+5} Z" fill="${shade}" stroke="${WC_INK}" stroke-width="1.2"/>`;
   s+=`<circle cx="${lx}" cy="${lBulb+6}" r="4.5" fill="#fff7cc"/>`;
  }
 }

 return `<svg viewBox="0 0 ${RM3D.W} ${RM3D.H}" class="exp-svg" role="img" aria-label="${esc(R_.n)} in 3-wall 3D view inside ${esc(rt.def.n)}">${s}</svg>`;
}

function rm3dFloorBounds(p,it,z,kind){
 const bb=NB_BBOX[it.id]||[0.05,0.05,0.95,0.96];
 const sx=Math.max(0.35,Math.min(2.6,Number(p.sx)||1));
 const sy=Math.max(0.35,Math.min(2.6,Number(p.sy)||1));
 const depthSc=0.78+0.34*z;
 const base=kind==='rug'?(130+z*56)*(p.z||1):Math.max(48,Math.min(186,(it.s||56)*(p.z||1)*(kind==='shape'?1.62:1.22)*depthSc));
 const w=base*sx,ht=base*sy,fx=!!p.f;
 const xL=RM3D.bx0+(RM3D.fx0-RM3D.bx0)*z,xR=RM3D.bx1+(RM3D.fx1-RM3D.bx1)*z,rowW=Math.max(1,xR-xL);
 const lOff=(fx?(bb[2]-0.5):(0.5-bb[0]))*w;
 const rOff=(fx?(0.5-bb[0]):(bb[2]-0.5))*w;
 const xMin=Math.min(0.5,Math.max(0,lOff/rowW));
 const xMax=Math.max(0.5,Math.min(1,1-rOff/rowW));
 return {xMin,xMax,xL,xR,rowW,w,ht,base,bb,sx,sy};
}
function rm3dWallBounds(p,it){
 const bb=NB_BBOX[it.id]||[0.05,0.05,0.95,0.96];
 const sx=Math.max(0.35,Math.min(2.6,Number(p.sx)||1));
 const sy=Math.max(0.35,Math.min(2.6,Number(p.sy)||1));
 const base=Math.max(44,Math.min(120,(it.s||46)*(p.z||1)*1.08));
 const w=base*sx,ht=base*sy,fx=!!p.f;
 const wallW=RM3D.bx1-RM3D.bx0,wallH=RM3D.byB-RM3D.byT;
 const lOff=(fx?(bb[2]-0.5):(0.5-bb[0]))*w;
 const rOff=(fx?(0.5-bb[0]):(bb[2]-0.5))*w;
 const halfH=(bb[3]-bb[1])*ht/2;
 return {
  xMin:Math.min(0.5,Math.max(0,lOff/wallW)),
  xMax:Math.max(0.5,Math.min(1,1-rOff/wallW)),
  yMin:Math.min(0.5,Math.max(0,halfH/wallH)),
  yMax:Math.max(0.5,Math.min(1,1-halfH/wallH)),
  w,ht,base,bb,sx,sy
 };
}
function rm3dItemMetrics(p,q,h){
 const it=IT[p.k];
 const bb=NB_BBOX[it.id]||[0.05,0.05,0.95,0.96];
 const sx=Math.max(0.35,Math.min(2.6,Number(p.sx)||1));
 const sy=Math.max(0.35,Math.min(2.6,Number(p.sy)||1));
 const stretch=Math.abs(sx-sy)>0.015;
 if(q.kind==='rug'){
  const z=isoClamp(q.v!=null?q.v:0.5,0.02,0.98);
  const b=rm3dFloorBounds(p,it,z,'rug');
  const x=isoClamp(q.u!=null?q.u:0.5,b.xMin,b.xMax),pt=rmP(x,0,z);
  const imgX=pt[0]-b.w/2,imgY=pt[1]-(b.bb[1]+b.bb[3])/2*b.ht;
  return {mode:'rug',pt,base:b.base,w:b.w,ht:b.ht,imgX,imgY,cy:pt[1],stretch,box:{x0:imgX+b.bb[0]*b.w,y0:imgY+b.bb[1]*b.ht,x1:imgX+b.bb[2]*b.w,y1:imgY+b.bb[3]*b.ht}};
 }
 if(q.kind==='left'||q.kind==='right'){
  const b=rm3dWallBounds(p,it);
  const bx=isoClamp((p.x+(it.s||46)/2)/360,b.xMin,b.xMax),by=isoClamp((200-(p.y+(it.s||46)))/200,b.yMin,b.yMax);
  const pt=rmP(bx,by,0);
  const imgX=pt[0]-b.w/2,imgY=pt[1]-(b.bb[1]+b.bb[3])/2*b.ht;
  return {mode:'wall',pt,base:b.base,w:b.w,ht:b.ht,imgX,imgY,cy:pt[1],stretch,box:{x0:imgX+b.bb[0]*b.w,y0:imgY+b.bb[1]*b.ht,x1:imgX+b.bb[2]*b.w,y1:imgY+b.bb[3]*b.ht}};
 }
 if(q.kind==='stacked'){
  const host=h.placed.find(w=>w.i===p.on);const hg=host?isoGeom(host,h):{u:.5,v:.5};
  const z=isoClamp(hg.v!=null?hg.v:0.5,0,0.99);
  const x=isoClamp(hg.u!=null?hg.u:0.5,0.01,0.99),pt=rmP(x,0,z);
  const lift=(stackHeightZ(h,p)*150)*(0.78+0.28*z);
  const base=(it.s||50)*(p.z||1)*(0.74+0.28*z);
  const w=base*sx,ht=base*sy,floorY=pt[1]-lift;
  const imgX=pt[0]-w/2,imgY=floorY-bb[3]*ht;
  return {mode:'stacked',pt:[pt[0],floorY],base,w,ht,imgX,imgY,cy:floorY,stretch,box:{x0:imgX+bb[0]*w,y0:imgY+bb[1]*ht,x1:imgX+bb[2]*w,y1:floorY}};
 }
 // Floor item: opaque bottom edge bb[3] lands EXACTLY on pt[1] and side edges can touch walls flush (0px gap)!
 const z=isoClamp(q.v!=null?q.v:0.5,0,0.99);
 const b=rm3dFloorBounds(p,it,z,q.kind);
 const x=isoClamp(q.u!=null?q.u:0.5,b.xMin,b.xMax),pt=rmP(x,0,z);
 const imgX=pt[0]-b.w/2,imgY=pt[1]-b.bb[3]*b.ht;
 return {mode:'floor',pt,base:b.base,w:b.w,ht:b.ht,imgX,imgY,cy:pt[1],stretch,box:{x0:imgX+b.bb[0]*b.w,y0:imgY+b.bb[1]*b.ht,x1:imgX+b.bb[2]*b.w,y1:pt[1]}};
}
function rm3dGizmoSVG(m,pid,ang,pivX,pivY,showAng){
 const b=m.box,xm=(b.x0+b.x1)/2,ym=(b.y0+b.y1)/2;
 const bw=Math.max(8,b.x1-b.x0),bh=Math.max(8,b.y1-b.y0);
 const hdls=[
  ['nw',b.x0,b.y0,'nwse-resize'],
  ['n', xm,  b.y0,'ns-resize'],
  ['ne',b.x1,b.y0,'nesw-resize'],
  ['e', b.x1,ym,  'ew-resize'],
  ['se',b.x1,b.y1,'nwse-resize'],
  ['s', xm,  b.y1,'ns-resize'],
  ['sw',b.x0,b.y1,'nesw-resize'],
  ['w', b.x0,ym,  'ew-resize']
 ];
 const ry=Math.max(18,b.y0-24);
 let g=`<rect x="${b.x0.toFixed(1)}" y="${b.y0.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="none" stroke="#d97757" stroke-width="2" stroke-dasharray="6 4" pointer-events="none"/>`;
 g+=`<line class="rm-rot-stem" x1="${xm.toFixed(1)}" y1="${b.y0.toFixed(1)}" x2="${xm.toFixed(1)}" y2="${ry.toFixed(1)}"/>`;
 g+=`<g class="rm-rot" data-h="rot" data-i="${esc(pid)}" style="cursor:grab" role="button" aria-label="Drag to rotate object"><circle class="rm-hdl-hit" cx="${xm.toFixed(1)}" cy="${ry.toFixed(1)}" r="15"/><circle class="rm-rot-vis" cx="${xm.toFixed(1)}" cy="${ry.toFixed(1)}" r="9"/><text class="rm-rot-icon" x="${xm.toFixed(1)}" y="${(ry+3.8).toFixed(1)}" text-anchor="middle">↻</text></g>`;
 if(showAng){
  const deg=Math.round(ang||0);
  g+=`<g pointer-events="none"><rect class="rm-rot-pill" x="${(xm+13).toFixed(1)}" y="${(ry-9).toFixed(1)}" width="38" height="18" rx="9"/><text class="rm-rot-txt" x="${(xm+32).toFixed(1)}" y="${(ry+3.5).toFixed(1)}" text-anchor="middle">${deg}°</text></g>`;
 }
 for(const [id,hx,hy,cur] of hdls){
  g+=`<g class="rm-hdl" data-h="${id}" data-i="${esc(pid)}" style="cursor:${cur}" role="button" aria-label="Resize handle ${id}"><circle class="rm-hdl-hit" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="14"/><circle class="rm-hdl-vis" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6"/></g>`;
 }
 const tr=ang?` transform="rotate(${Number(ang).toFixed(1)} ${pivX.toFixed(1)} ${pivY.toFixed(1)})"`:'';
 return `<g${tr}>${g}</g>`;
}
function rm3dRenderDynamic(h,ri,sel,edit,showAng){
 const livePet=(!edit&&typeof UW!=='undefined'&&UW&&UW.mode!=='visit'&&typeof petActive==='function')?petActive():null;
 const items=h.placed.filter(p=>p.r===ri&&!(livePet&&p.k===livePet.key)).map(p=>({p,g:isoGeom(p,h),root:stackRoot(h,p),sd:stackDepth(h,p)}));
 const zKey=item=>{const rg=item.root===item.p?item.g:isoGeom(item.root,h);if(rg.kind==='rug')return -2;if(rg.kind==='left'||rg.kind==='right')return -1;return rg.v||0};
 items.sort((a,b)=>(zKey(a)-zKey(b))||(a.sd-b.sd)||((a.g.z||0)-(b.g.z||0)));
 let itemsSVG='',gizmoSVG='';
 for(const{p,g:q}of items){
  const it=IT[p.k],isSel=sel===p.i;
  const fx=!!p.f,fy=!!p.fv,ang=Number(p.ang)||0;
  const m=rm3dItemMetrics(p,q,h);
  const skew=m.mode==='rug'?(Number(p.tilt)||0):itemNetSkew(p,fx);
  // Pin skewY to the real floor contact line m.cy when unrotated; rotate around box center so item & gizmo spin together!
  const midY=(m.box.y0+m.box.y1)/2;
  const pivY=ang?midY:m.cy;
  let art='';
  if(m.mode==='rug'){
   if(NB_ITEMS.has(it.id)){
    art=nbSvgSprite(it,m.imgX,m.imgY,m.w,m.ht,fx,m.pt[0],{flipY:fy,ang,skew,cy:pivY,stretch:m.stretch});
   } else {
    art=`<ellipse cx="${m.pt[0].toFixed(1)}" cy="${m.pt[1].toFixed(1)}" rx="${(m.w*.46).toFixed(1)}" ry="${(m.ht*.22).toFixed(1)}" fill="#c46245" stroke="${WC_INK}" stroke-width="1"/>`;
   }
  } else if(m.mode==='wall'){
   art=NB_ITEMS.has(it.id)
    ?nbSvgSprite(it,m.imgX,m.imgY,m.w,m.ht,fx,m.pt[0],{flipY:fy,ang,skew,cy:pivY,stretch:m.stretch})
    :`<text x="${m.pt[0]}" y="${m.pt[1]}" font-size="${m.base*.78}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${ang} ${m.pt[0]} ${m.pt[1]})">${esc(it.e||'')}</text>`;
  } else {
   // Grounded directly on the floor planks with NO floating drop-shadow ellipse!
   art=NB_ITEMS.has(it.id)
    ?nbSvgSprite(it,m.imgX,m.imgY,m.w,m.ht,fx,m.pt[0],{flipY:fy,ang,skew,cy:pivY,stretch:m.stretch})
    :(it.a?`<g transform="translate(${m.pt[0].toFixed(1)},${pivY.toFixed(1)}) rotate(${ang.toFixed(1)}) skewY(${skew.toFixed(1)}) scale(${fx?-1:1},${fy?-1:1}) translate(${(-m.pt[0]).toFixed(1)},${(-pivY).toFixed(1)})">${FIG[it.a]().replace('<svg ',`<svg x="${m.imgX}" y="${m.imgY}" width="${m.w}" height="${m.ht}" `)}</g>`
    :`<text x="${m.pt[0]}" y="${midY}" font-size="${m.base*.8}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${ang} ${m.pt[0]} ${midY})">${esc(it.e||'')}</text>`);
  }
  itemsSVG+=`<g class="isoit${isSel?' isosel':''}" data-i="${esc(p.i)}" role="button" tabindex="0" aria-label="${esc(it.n)}, ${it.p} coins" style="cursor:${edit?'grab':'pointer'}">${art}</g>`;
  if(edit&&isSel)gizmoSVG=rm3dGizmoSVG(m,p.i,ang,m.pt[0],midY,!!showAng);
 }
 return {itemsSVG,gizmoSVG};
}
function isoUpdateDynamic(showAng){
 const el=$('iso');if(!el||!UW)return;
 const ig=$('rm3d-items'),gz=$('rm3d-gizmo');
 if(!ig||!gz)return isoRefresh();
 const d=rm3dRenderDynamic(UW.h,UW.ri,UW.sel,UW.mode==='edit',showAng);
 ig.innerHTML=d.itemsSVG;
 gz.innerHTML=d.gizmoSVG;
}
function isoRefresh(){const el=$('iso');if(!el||!UW)return;if(UW.mode!=='edit'&&!UW.inside)return;el.classList.add('is-exp');el.innerHTML=explodedRoomSVG(UW.h,UW.ri,UW.sel,UW.mode==='edit',UW.owner);if(UW.mode==='edit'){if(typeof petStopRoom==='function')petStopRoom();if(typeof avatarStopRoom==='function')avatarStopRoom();isoBind(el)}else{el.onclick=isoTapWalk;if(typeof avatarMountRoom==='function')avatarMountRoom(UW.ri);if(typeof petMountRoom==='function'&&UW.mode!=='visit')petMountRoom(UW.ri)}}
function isoBind(el){let drag=null;
 const svgEl=()=>el.querySelector('svg');
 const pt=e=>{const svg=svgEl();if(!svg)return[.5,.5];const r=svg.getBoundingClientRect();return[(e.clientX-r.left)/r.width*RM3D.W,(e.clientY-r.top)/r.height*RM3D.H]};
 el.onpointerdown=e=>{
  const hdl=e.target.closest&&e.target.closest('[data-h]');
  if(hdl){
   const pid=hdl.dataset.i,p=UW.h.placed.find(q=>q.i===pid);if(!p)return;
   const g=isoGeom(p,UW.h),m=rm3dItemMetrics(p,g,UW.h);
   const[sx,sy]=pt(e),hType=hdl.dataset.h;
   if(hType==='rot'){
    const cx=m.pt[0],cy=(m.box.y0+m.box.y1)/2;
    const startPtr=Math.atan2(sy-cy,sx-cx)*180/Math.PI;
    drag={kind:'rotate',p,cx,cy,startPtr,origAng:Number(p.ang)||0,moved:false};
   } else {
    drag={kind:'resize',h:hType,p,sx0:sx,sy0:sy,origSx:Number(p.sx)||1,origSy:Number(p.sy)||1,origW:Math.max(12,m.box.x1-m.box.x0),origH:Math.max(12,m.box.y1-m.box.y0),moved:false};
   }
   e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(x){}
   const svg=svgEl();if(svg)svg.classList.add('is-dragging');
   if(hType==='rot')isoUpdateDynamic(true);
   return;
  }
  const node=e.target.closest&&e.target.closest('[data-i]');
  if(!node){if(UW.sel){UW.sel=null;isoUpdateDynamic();uSelBar()}return}
  const pid=node.dataset.i,p=UW.h.placed.find(q=>q.i===pid);if(!p)return;
  const g=isoGeom(p,UW.h),m=rm3dItemMetrics(p,g,UW.h);
  const[sx,sy]=pt(e);
  UW.sel=pid;
  drag={kind:'move',p,offX:m.pt[0]-sx,offY:m.pt[1]-sy,moved:false};
  e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(x){}
  const svg=svgEl();if(svg)svg.classList.add('is-dragging');
  isoUpdateDynamic();uSelBar();
 };
 el.onpointermove=e=>{
  if(!drag)return;
  const[sx,sy]=pt(e),p=drag.p,it=IT[p.k],s=it.s*(p.z||1);
  if(drag.kind==='rotate'){
   let a=drag.origAng+(Math.atan2(sy-drag.cy,sx-drag.cx)*180/Math.PI-drag.startPtr);
   while(a>180)a-=360;while(a<-180)a+=360;
   // Gentle 5° magnetic snap at straight cardinal angles so aligning flat feels effortless
   for(const snap of [-180,-90,0,90,180]){if(Math.abs(a-snap)<5){a=snap;break}}
   p.ang=Math.round(a);
   drag.moved=true;isoUpdateDynamic(true);
   const fl=$('uFitLbl');if(fl)fl.textContent=`${Math.round((Number(p.sx)||1)*100)}%×${Math.round((Number(p.sy)||1)*100)}% · ${p.ang}°`;
   return;
  }
  if(drag.kind==='resize'){
   const dx=sx-drag.sx0,dy=sy-drag.sy0,hd=drag.h;
   if(hd.includes('e'))p.sx=Math.round(Math.max(0.35,Math.min(2.6,drag.origSx*(1+dx*2/drag.origW)))*100)/100;
   if(hd.includes('w'))p.sx=Math.round(Math.max(0.35,Math.min(2.6,drag.origSx*(1-dx*2/drag.origW)))*100)/100;
   if(hd.includes('n'))p.sy=Math.round(Math.max(0.35,Math.min(2.6,drag.origSy*(1-dy/drag.origH)))*100)/100;
   if(hd.includes('s'))p.sy=Math.round(Math.max(0.35,Math.min(2.6,drag.origSy*(1+dy/drag.origH)))*100)/100;
   drag.moved=true;isoUpdateDynamic();
   const fl=$('uFitLbl');if(fl)fl.textContent=`${Math.round((Number(p.sx)||1)*100)}%×${Math.round((Number(p.sy)||1)*100)}% · ${Math.round(Number(p.ang)||0)}°`;
   return;
  }
  const tx=sx+drag.offX,ty=sy+drag.offY;
  if(p.on)delete p.on;
  if(isoKind(it)==='wall'){
   const b=rm3dWallBounds(p,it);
   const bx=isoClamp((tx-RM3D.bx0)/(RM3D.bx1-RM3D.bx0),b.xMin,b.xMax);
   const by=isoClamp((RM3D.byB-ty)/(RM3D.byB-RM3D.byT),b.yMin,b.yMax);
   p.x=Math.round(bx*360-s/2);p.y=Math.round(200-by*200-s);
  } else {
   const qk=it.flat?'rug':(SHAPE_IDS.has(p.k)?'shape':'floor');
   let[u,v]=rmInvFloor(tx,ty);
   if(qk==='rug')v=isoClamp(v,0.02,0.98);
   const b=rm3dFloorBounds(p,it,v,qk);
   u=isoClamp(u,b.xMin,b.xMax);
   p.x=Math.round(u*360-s/2);p.y=Math.round(200+v*100-s);
  }
  drag.moved=true;isoUpdateDynamic();
 };
 el.onpointerup=el.onpointercancel=()=>{
  const svg=svgEl();if(svg)svg.classList.remove('is-dragging');
  const wasRot=drag&&drag.kind==='rotate';
  if(drag&&drag.moved){save();cloudSync()}
  drag=null;
  if(wasRot)isoUpdateDynamic(false);
  if(UW.sel)uSelBar();
 }}
function isoTapWalk(e){
 if(!UW)return;
 const g=e.target.closest&&e.target.closest('[data-i]');
 if(g){
  const p=UW.h.placed.find(q=>q.i===g.dataset.i);
  if(p){
   uInfo(p);
   if(typeof avatarGoItem==='function')avatarGoItem(p.i);
  }
  return;
 }
 if(e.target.closest&&e.target.closest('.live-pet-grp,.live-av-grp,.pet-mess'))return;
 const svg=e.currentTarget&&e.currentTarget.querySelector('svg');
 if(svg&&typeof avatarWalkToSVG==='function'){
  const r=svg.getBoundingClientRect();
  const sx=(e.clientX-r.left)/r.width*RM3D.W;
  const sy=(e.clientY-r.top)/r.height*RM3D.H;
  if(sy>=RM3D.byB-12&&sy<=RM3D.fyB+12)avatarWalkToSVG(sx,sy);
 }
}

/* --- shared helpers for navigation, walk, decorate, shop & visiting --- */
function uRoomTabs(){return `<div class="uroombar" role="group" aria-label="Choose a room">${ROOMS.map((r,i)=>`<button class="btn ${i===UW.ri?'':'ghost'}" aria-pressed="${i===UW.ri}" onclick="uRoomTab(${i})">${r.e} ${r.n}</button>`).join('')}</div>`}
function uRoomTab(i){if(!UW)return;UW.ri=Math.max(0,Math.min(3,i));UW.sel=null;if(UW.mode==='edit')uEditRender();else uWalkPage()}
function uStageRefresh(){if(!UW)return;if(UW.mode==='edit'||UW.inside){if($('rm3d-items'))isoUpdateDynamic();else isoRefresh()}}
function uWorldRefresh(){uStageRefresh();if(UW&&UW.mode==='edit'&&$('utab'))uTabRender()}
function uHouse(h,o){h=HM(h);UW={mode:o.mode,h,owner:o.owner,avatar:o.avatar||(o.mode==='visit'?'🦊':S.av),id:o.id||null,x:60,tx:null,dir:0,cam:0,ri:0,on:false,inside:false,sel:null,sc:1,view:'exploded'};
 const nme=esc(hName(h,o.owner)),info=typeof stGetThemeForHome==='function'?stGetThemeForHome(h,o.id):null;
 const elName=info?`${info.def.e} ${info.def.n}`:(ELEV[h.elev]||ELEVATIONS[0]).n;
 const visual=typeof stHouseVisualHTML==='function'?`<div class="cms-uhouse-prev">${stHouseVisualHTML({style:h.street&&h.street.style,seed:o.id||o.owner,name:o.owner,avatar:UW.avatar,decor:h.street&&h.street.decor,acc:h.street&&h.street.acc,pose:h.street&&h.street.pose})}</div>`:houseFront(h);
 app.innerHTML=`<div class="row between"><h2>${o.mode==='visit'?'Visiting '+nme:nme}</h2><span class="tag">${esc(elName)}</span></div><p class="lead">${o.mode==='visit'?`You are visiting ${esc(o.owner)}. Step inside to explore the ${esc(info?info.def.n:'house')}!`:'Step inside your cozy watercolor 3D house. Tap any item to inspect it.'}</p>
 <div class="card center"><div class="uprev big">${visual}</div><p><b>${h.placed.length}</b> things inside · worth <b>🪙 ${fmt(hVal(h))}</b></p><div class="row center" style="margin-top:12px"><button class="btn alt" onclick="uEnter()">🚪 ${o.mode==='visit'?'Knock and walk in':'Enter house'}</button>${o.mode==='visit'?'':'<button class="btn ghost" onclick="nav(\'uedit\')">✏️ Decorate</button>'}</div></div>`}
function uEnter(){if(!UW)return;UW.ri=UW.startRoom!=null?UW.startRoom:(UW.ri||0);UW.startRoom=null;UW.view='exploded';uWalkPage()}
const uTour=h=>`<section class="card"><h3>Everything in this house</h3><p><small>${h.placed.length} things · worth 🪙 ${fmt(hVal(h))}. Tap one to jump to it.</small></p><div class="tour">${h.placed.length?h.placed.slice().sort((a,b)=>a.r-b.r||a.x-b.x).map(p=>{const it=IT[p.k];return `<button class="tourit" onclick="uGo('${esc(p.i)}')"><span class="ti">${artHTML(it)}</span><span><b>${esc(it.n)}</b><br><small>${ROOMS[p.r].n} · 🪙 ${it.p}</small></span></button>`}).join(''):'<p><small>Nothing here yet.</small></p>'}</div></section>`;
function uWalkPage(){if(!UW)return;const h=UW.h;UW.inside=true;UW.view='exploded';UW.on=false;
 app.innerHTML=`<div class="row between"><h2 style="font-size:1.35rem">${esc(hName(h,UW.owner))}</h2>${houseInteriorChipHTML(h)}</div>
 <div class="utool">${uRoomTabs()}</div>
 <div class="isowrap" id="iso"></div>
 <p class="ustage-cap">Tap any item to walk over &amp; use it, or tap the floor to stroll around! Your avatar &amp; pet live here together.</p>
 ${typeof avatarBarHTML==='function'?avatarBarHTML():''}
 <div class="row center" style="margin-top:10px"><button class="btn ghost" onclick="uRoomTab((UW.ri+3)%4)">⏮ Prev room</button><button class="btn ghost" onclick="uRoomTab((UW.ri+1)%4)">Next room ⏭</button>${UW.mode==='visit'?'':'<button class="btn alt" onclick="nav(\'uedit\')">✏️ Decorate</button><button class="btn ghost" onclick="nav(\'park\')">🛝 Sunny Park</button>'}</div>
 ${UW.mode==='visit'?'':(typeof petsBarHTML==='function'?petsBarHTML():'')}
 <div id="uinfocard" aria-live="polite"></div>${uTour(h)}
 <p class="center"><button class="btn ghost" onclick="uLeave()">🚪 Leave house</button></p>`;
 isoRefresh()}
function uGo(i){const p=UW&&UW.h.placed.find(q=>q.i===i);if(!p)return;if(p.r!==UW.ri){UW.ri=p.r;uWalkPage()}UW.sel=p.i;isoRefresh();uInfo(p);const v=$('iso');if(v&&v.scrollIntoView)v.scrollIntoView({behavior:'smooth',block:'nearest'})}
function uLeave(){uStop();back()}
function uInfo(p){const el=$('uinfocard');if(!el)return;const it=IT[p.k],h=UW.h,mine=UW.mode!=='visit',wish=!!(S.wish&&S.wish[p.k]),can=(S.coins||0)>=it.p;
 const host=p.on?h.placed.find(q=>q.i===p.on):null;
 el.innerHTML=`<section class="card infocard"><div class="ia">${artHTML(it)}</div><div class="ib"><h3>${esc(it.n)}</h3><p><span class="price">🪙 ${it.p}</span> · ${ctLabel(it.c)}${it.u?' · collectible':''}</p><p><small>In the ${ROOMS[p.r].n}${host?' · on the '+esc(IT[host.k].n):''} · ${mine?'You own this':'Owned by '+esc(UW.owner)}</small></p>
 ${mine?'':`<div class="row" style="margin-top:8px"><button class="btn ${wish?'':'alt'}" aria-pressed="${wish}" onclick="uWish('${it.id}','${esc(p.i)}')">${wish?'❤️ On my wish list':'🤍 Add to my wish list'}</button><button class="btn ghost" onclick="nav('ushop','${it.c}')">🛍️ See in shop</button></div><p><small>${can?'You have enough coins for this!':'You need '+(it.p-(S.coins||0))+' more coins.'}</small></p>`}</div></section>`}
function uTap(i){if(!UW)return;const p=UW.h.placed.find(q=>q.i===i);if(!p)return;if(UW.mode==='edit'){UW.sel=i;uSelBar();isoRefresh();return}uInfo(p)}
function uWish(k,pi){S.wish=S.wish||{};if(S.wish[k])delete S.wish[k];else S.wish[k]=1;save();cloudSync();const p=UW.h.placed.find(q=>q.i===pi);if(p)uInfo(p);toast(S.wish[k]?'Added to your wish list ❤️':'Removed from your wish list')}

/* --- PlaySpace-inspired Room Decorating Studio (split canvas + guided panel) --- */
const PS_PALETTES=[
 {id:'sage',   n:'Sage Meadow',  w:'w-sage',     f:'f-wood',  sw:['#d5e0cc','#d7b488','#788c5d']},
 {id:'sea',    n:'Sea Breeze',   w:'w-sky',      f:'f-light', sw:['#cfe6f5','#e8d2b0','#6a9bcc']},
 {id:'berry',  n:'Berry Blush',  w:'w-blush',    f:'f-carpP', sw:['#f4dce0','#dcaab4','#c97c8e']},
 {id:'sun',    n:'Sunbeam',      w:'w-lemon',    f:'f-wood',  sw:['#f7eec4','#d7b488','#d9a03b']},
 {id:'lav',    n:'Lavender Mist',w:'w-lavender', f:'f-carpB', sw:['#e4dcf2','#8eaec9','#8871b2']},
 {id:'cozy',   n:'Warm Clay',    w:'w-peach',    f:'f-stone', sw:['#f6dac4','#bdb5a8','#c46d4e']}
];
const PS_TEMPLATES=[
 {id:'reading',ic:'📚',n:'Cozy Reading Nook',d:'Warm sage room with sofa, bookshelf, rug & lamp',w:'w-sage',f:'f-wood',
  items:[['rug',130,248,1.15,0],['books',22,190,1.0,1],['sofa',148,196,1.0,0],['lamp',278,205,1.0,0],['plant',286,252,1.0,0]]},
 {id:'study',  ic:'🎨',n:'Creative Study Loft',d:'Bright sky room with desk, chair, globe & bookshelf',w:'w-sky',f:'f-light',
  items:[['rug',128,246,1.1,0],['desk',126,192,1.0,0],['chair',126,226,0.95,2],['books',24,192,1.0,1],['globe',136,178,0.9,0,'desk']]},
 {id:'sleep',  ic:'🌙',n:'Starlight Bedroom',d:'Dreamy lavender bedroom with bed, rug & cozy lamp',w:'w-lavender',f:'f-carpB',
  items:[['rug',128,248,1.12,0],['bed',116,196,1.05,0],['table',256,210,0.95,0],['lamp',262,194,0.95,0,'table']]},
 {id:'play',   ic:'🧸',n:'Sunny Playroom',d:'Cheerful lemon room with sofa, table & garden plants',w:'w-lemon',f:'f-wood',
  items:[['rug',128,248,1.2,0],['sofa',140,196,1.0,0],['table',210,248,0.95,0],['plant',282,202,1.0,0]]}
];
let PS_FILT='all';
function uApplyPalette(id){
 const pal=PS_PALETTES.find(p=>p.id===id);if(!pal||!UW)return;
 const h=UW.h,rid=ROOMS[UW.ri].id;
 h.customPaint=h.customPaint||{};
 if(rid!=='garden'){h.walls[rid]=pal.w;h.customPaint['w_'+rid]=1;h.paints[pal.w]=1}
 h.floors[rid]=pal.f;h.customPaint['f_'+rid]=1;h.paints[pal.f]=1;
 save();cloudSync();uStageRefresh();uTabRender();toast(`🎨 Applied ${pal.n} palette!`)
}
function uApplyTemplate(id){
 const tpl=PS_TEMPLATES.find(t=>t.id===id);if(!tpl||!UW)return;
 const h=UW.h,ri=UW.ri,rid=ROOMS[ri].id;
 h.customPaint=h.customPaint||{};
 if(rid!=='garden'){h.walls[rid]=tpl.w;h.customPaint['w_'+rid]=1}
 h.floors[rid]=tpl.f;h.customPaint['f_'+rid]=1;
 // Clear this room's existing placement back to box, then place owned template items cleanly
 h.placed=h.placed.filter(p=>p.r!==ri);
 const placedByKind={};
 for(const [k,x,y,z,rot,hostKind] of tpl.items){
  if(!IT[k]||uLeft(h,k)<=0)continue;
  const rec={i:'p'+(h.seq++),k,r:ri,x,y,f:0,z:z||1,rot:rot||0};
  if(hostKind&&placedByKind[hostKind])rec.on=placedByKind[hostKind];
  h.placed.push(rec);placedByKind[k]=rec.i;
 }
 UW.sel=null;save();cloudSync();try{sfx('hop')}catch(e){}
 uStageRefresh();uSelBar();uTabRender();
 toast(`✨ ${tpl.n} arranged! Drag anything to make it yours.`)
}
function uSetShelfFilt(f){PS_FILT=f;uTabRender()}
function uEdit(){uStop();const h=HM();UW={mode:'edit',h,owner:S.name,ri:(UW&&UW.mode==='edit'&&UW.ri)||0,sel:null,tab:(UW&&UW.mode==='edit'&&UW.tab)||'palette',sc:1,view:'exploded'};uEditRender()}
function uEditRender(){const h=UW.h;UW.view='exploded';
 const roomPills=ROOMS.map((r,i)=>`<button type="button" class="ps-rpill" aria-pressed="${UW.ri===i}" onclick="uRoomTab(${i})">${r.e} ${r.n}</button>`).join('');
 app.innerHTML=`<div class="ps-head">
  <div><h2>✏️ Room Studio</h2><small style="color:var(--mute)">Pick a palette, add items from your shelf, or drag furniture right inside your room!</small></div>
  <div class="ps-head-acts">${houseInteriorChipHTML(h)}<span class="pill coin" id="ucoins">🪙 ${fmt(S.coins||0)}</span><button class="btn ghost" onclick="nav('ushop')">🛍️ Shop</button><button class="btn alt" onclick="nav('uwalk')">🚪 Enter house</button></div>
 </div>
 <div class="ps-studio">
  <div class="ps-canvas">
   <div class="ps-toolbar"><div class="ps-room-pills" role="group" aria-label="Choose room">${roomPills}</div></div>
   <div class="ps-stage-wrap">
    <div class="isowrap" id="iso"></div>
    <p class="ps-stage-cap"><span>Drag to move · 8 handles to squeeze/stretch · Top ↻ knob to rotate!</span><b>${h.placed.filter(p=>p.r===UW.ri).length} in room</b></p>
   </div>
   <div id="selbar" aria-live="polite"></div>
  </div>
  <aside class="ps-panel" aria-label="Room designer controls">
   <div class="ps-steps" role="tablist" aria-label="Design steps">
    <button type="button" class="ps-step" role="tab" aria-selected="${UW.tab==='palette'||UW.tab==='paint'}" onclick="uTab('palette')"><b>🎨</b>1 · Theme</button>
    <button type="button" class="ps-step" role="tab" aria-selected="${UW.tab==='stuff'}" onclick="uTab('stuff')"><b>🧸</b>2 · Shelf</button>
    <button type="button" class="ps-step" role="tab" aria-selected="${UW.tab==='templates'}" onclick="uTab('templates')"><b>✨</b>3 · Starters</button>
    <button type="button" class="ps-step" role="tab" aria-selected="${UW.tab==='elev'}" onclick="uTab('elev')"><b>🏡</b>4 · House</button>
   </div>
   <div id="utab"></div>
  </aside>
 </div>`;
 isoRefresh();
 uSelBar();uTabRender()}
function uTab(t){UW.tab=t;uTabRender();document.querySelectorAll('.ps-step[role=tab]').forEach(b=>{const txt=b.textContent,on=((t==='palette'||t==='paint')&&txt.includes('Theme'))||(t==='stuff'&&txt.includes('Shelf'))||(t==='templates'&&txt.includes('Starters'))||(t==='elev'&&txt.includes('House'));b.setAttribute('aria-selected',on)})}
function uTabRender(){const h=UW.h,el=$('utab');if(!el)return;
 const uc=$('ucoins');if(uc)uc.textContent='🪙 '+fmt(S.coins||0);
 const R_=ROOMS[UW.ri];
 if(UW.tab==='stuff'){
  const owned=ITEMS.filter(i=>uOwned(h,i.id)>0);
  if(!owned.length){el.innerHTML='<div class="center" style="padding:18px 6px"><p><b>Your shelf is empty!</b></p><p><small>Visit the shop to pick cozy furniture, rugs, and toys.</small></p><button class="btn alt" onclick="nav(\'ushop\')">🛍️ Open Shop</button></div>';return}
  const filtered=owned.filter(i=>PS_FILT==='box'?uLeft(h,i.id)>0:PS_FILT==='room'?h.placed.some(p=>p.k===i.id&&p.r===UW.ri):true);
  const row=i=>{const left=uLeft(h,i.id),inThis=h.placed.some(p=>p.k===i.id&&p.r===UW.ri),where=h.placed.filter(p=>p.k===i.id).map(p=>ROOMS[p.r].n);
   return `<div class="ps-shelf-row"><span class="ps-shelf-ic">${artHTML(i)}</span><div class="ps-shelf-meta"><b>${esc(i.n.split(' (')[0])}</b><small>${inThis?'✓ In '+R_.n:where.length?'In '+esc(where[0]):'Ready in box'}</small></div>${left>0?`<button type="button" class="ps-add-btn" onclick="uPlace('${i.id}')">+ Add</button>`:inThis?`<button type="button" class="ps-add-btn added" onclick="uSelectKind('${i.id}')">Added ✓</button>`:`<button type="button" class="iconbtn" onclick="uSelectKind('${i.id}')">Find</button>`}</div>`};
  el.innerHTML=`<h3 class="ps-sec-title"><span>Your shelf</span><small>${owned.length} items</small></h3>
   <p class="ps-sec-sub">Tap <b>+ Add</b> to drop any item right into ${R_.n}.</p>
   <div class="ps-filters">
    <button type="button" class="ps-filt${PS_FILT==='all'?' on':''}" onclick="uSetShelfFilt('all')">All (${owned.length})</button>
    <button type="button" class="ps-filt${PS_FILT==='box'?' on':''}" onclick="uSetShelfFilt('box')">In box</button>
    <button type="button" class="ps-filt${PS_FILT==='room'?' on':''}" onclick="uSetShelfFilt('room')">In ${R_.n}</button>
   </div>
   <div class="ps-shelf">${filtered.length?filtered.map(row).join(''):'<p class="ps-sec-sub" style="text-align:center;padding:12px">No items match this filter.</p>'}</div>
   <button type="button" class="btn ghost full" style="margin-top:10px" onclick="nav('ushop')">🛍️ Get more items from Shop</button>`;
  return;
 }
 if(UW.tab==='templates'){
  el.innerHTML=`<h3 class="ps-sec-title"><span>Starter rooms</span><small>1-tap</small></h3>
   <p class="ps-sec-sub">Try a ready-made layout using your owned items, then drag anything to customize!</p>
   <div class="ps-tpl-grid">${PS_TEMPLATES.map(t=>`<button type="button" class="ps-tpl" onclick="uApplyTemplate('${t.id}')"><span class="ps-tpl-ic">${t.ic}</span><span><b>${esc(t.n)}</b><small>${esc(t.d)}</small></span></button>`).join('')}</div>`;
  return;
 }
 if(UW.tab==='elev'){el.innerHTML=uElevGridHTML(h,true);return}
 // Default tab: 1 · Theme & Color Palette (PlaySpace style!)
 const wCur=(h.customPaint&&h.customPaint['w_'+R_.id])?h.walls[R_.id]:'';
 const fCur=(h.customPaint&&h.customPaint['f_'+R_.id])?h.floors[R_.id]:'';
 const sw=(o,cur,fn)=>`<button type="button" class="swatch${cur===o.id?' on':''}" style="background:${o.bg.includes('(')?o.bg:o.c}" onclick="${fn}('${o.id}')" aria-label="${esc(o.n)}, ${pOwn(h,o.id)?'owned':o.p+' coins'}" aria-pressed="${cur===o.id}"><small>${pOwn(h,o.id)?(cur===o.id?'✓':''):'🪙'+o.p}</small></button>`;
 el.innerHTML=`<h3 class="ps-sec-title"><span>Room mood palette</span><button type="button" class="iconbtn" style="font-size:.72rem" onclick="uResetRoomTheme()">Match house</button></h3>
  <p class="ps-sec-sub">Tap a free palette to style ${R_.n} in one click.</p>
  <div class="ps-pal-grid">${PS_PALETTES.map(p=>{const on=wCur===p.w&&fCur===p.f;return `<button type="button" class="ps-pal${on?' on':''}" onclick="uApplyPalette('${p.id}')"><span class="ps-pal-dots">${p.sw.map(c=>`<i style="background:${c}"></i>`).join('')}</span><span>${esc(p.n)}</span></button>`}).join('')}</div>
  ${R_.id==='garden'?'<p class="ps-sec-sub" style="margin-top:12px">Garden sky stays sunny — pick a ground style below.</p>':`<h4 style="margin:12px 0 6px;font-size:.82rem">Fine-tune walls</h4><div class="ps-sw-mini">${PTYPES.wall.map(o=>sw(o,wCur,'uPaint')).join('')}</div>`}
  <h4 style="margin:12px 0 6px;font-size:.82rem">Fine-tune floor</h4><div class="ps-sw-mini">${PTYPES.floor.map(o=>sw(o,fCur,'uPaint')).join('')}</div>`;
}
function uElevGridHTML(h,compact){
 if(typeof STREET_CORE!=='undefined'&&STREET_CORE&&Array.isArray(STREET_CORE.STYLES)){
  const curId=roomTheme(h,0).styleId;
  if(compact){
   return `<h3 class="ps-sec-title"><span>House style</span><small>Matches inside</small></h3>
    <p class="ps-sec-sub">Your outside house and every room's theme match automatically.</p>
    <div class="ps-house-grid">${STREET_CORE.STYLES.map(s=>{const on=curId===s.id;return `<button type="button" class="ps-house-card${on?' on':''}" onclick="uPickStreetStyle('${s.id}')"><img src="${STREET_CORE.ASSET_BASE}${s.file}" alt="${esc(s.n)}"><b>${s.e} ${esc(s.n.split(' ').slice(0,2).join(' '))}</b><small>${on?'✓ Active':'Use style'}</small></button>`}).join('')}</div>`;
  }
  return `<h3>🏡 House looks (Nano Banana residential styles)</h3><p><small>Pick your house style — both the outside on Cozy Main Street AND the theme of every room inside match automatically!</small></p><div class="elevgrid">${STREET_CORE.STYLES.map(s=>{const on=curId===s.id;
   return `<article class="elevcard${on?' on':''}"><div class="epv cms-elev-pv"><img src="${STREET_CORE.ASSET_BASE}${s.file}" alt="${esc(s.n)}"></div><b>${s.e} ${esc(s.n)}</b><small>${esc(s.d)}</small><span class="price">${on?'✓ Active house':'Free style'}</span>${on?'<button class="btn ghost" disabled>Active look</button>':`<button class="btn alt" onclick="uPickStreetStyle('${s.id}')">Use this house</button>`}</article>`}).join('')}</div>`;
 }
 const coins=S.coins||0;
 return `<h3>🏡 House looks (elevations)</h3><p><small>Pick a style for the outside of your house.</small></p><div class="elevgrid">${ELEVATIONS.map(e=>{const own=elevOwn(h,e.id),on=h.elev===e.id,can=coins>=e.p;
  return `<article class="elevcard${on?' on':''}"><div class="epv">${houseFront(h,e.id)}</div><b>${esc(e.n)}</b><small>${esc(e.d)}</small><span class="price">${own?(on?'✓ Using now':'Unlocked'):'🪙 '+e.p}</span>${on?'<button class="btn ghost" disabled>Active look</button>':own?`<button class="btn alt" onclick="uUseElev('${e.id}')">Use this look</button>`:`<button class="btn ${can?'alt':'ghost'}" onclick="uBuyElev('${e.id}')">${can?'Unlock · 🪙 '+e.p:'Need '+(e.p-coins)+' more'}</button>`}</article>`}).join('')}</div>`}
function uPickStreetStyle(styleId){const h=HM();h.street=Object.assign({},h.street,{style:styleId});save();cloudSync();toast('House & interior theme updated!');if(UW&&UW.mode==='edit'){uEditRender()}else if(CUR==='ushop'){uShop(UA_cat)}else universe()}
function uSyncCoins(){const c=S.coins||0,t=document.querySelector('#top .coin');if(t)t.textContent='🪙 '+c;const u=$('ucoins');if(u)u.textContent='🪙 '+fmt(c)}
function uBuyElevNow(id){const h=HM(),e=ELEV[id];if(!e)return false;if(!elevOwn(h,id)){if((S.coins||0)<e.p)return false;S.coins-=e.p;h.elevs[id]=1;if(typeof bankLog==='function'&&e.p>0)bankLog(-e.p,'elev',`${e.n} house look`);try{sfx('catch')}catch(x){}}h.elev=id;save();cloudSync();uSyncCoins();return true}
function uUseElev(id){if(!uBuyElevNow(id))return;toast('Your house now looks like a '+ELEV[id].n+'!');if(CUR==='ushop')uShop(UA_cat);else if(UW&&UW.mode==='edit'&&$('utab'))uTabRender();else if(CUR==='universe')universe()}
async function uBuyElev(id){const h=HM(),e=ELEV[id];if(!e)return;if(elevOwn(h,id))return uUseElev(id);const coins=S.coins||0;
 if(coins<e.p)return toast(`You need ${e.p-coins} more coins for ${e.n}. Play a mission to earn more!`);
 if(await ask('Unlock '+e.n+'?',`${e.d}. Costs 🪙 ${e.p}. You will have 🪙 ${coins-e.p} left.`,[['Unlock look'],['Not now','ghost']])!==0)return;
 uBuyElevNow(id);toast(`🎉 Unlocked ${e.n}!`);if(CUR==='ushop')uShop(UA_cat);else if(UW&&UW.mode==='edit'&&$('utab'))uTabRender();else if(CUR==='universe')universe()}
function uSelectKind(k){const p=UW.h.placed.find(q=>q.k===k);if(!p)return;if(p.r!==UW.ri)UW.ri=p.r;UW.sel=p.i;uEditRender()}
function uPlace(k,onId){if(!UW||UW.mode!=='edit')return;const h=UW.h,it=IT[k];if(!it||uLeft(h,k)<=0)return;const s=it.s,p={i:'p'+(h.seq++),k,r:UW.ri,x:Math.round((360-s)/2+R(-30,30)),y:it.k==='w'?R(42,84):256-s,f:0,z:1,rot:0};if(onId)p.on=onId;h.placed.push(p);UW.sel=p.i;save();cloudSync();try{sfx('hop')}catch(e){}uStageRefresh();uSelBar();uTabRender()}
function uSel(){return UW&&UW.h.placed.find(p=>p.i===UW.sel)}
function uPlaceOn(childId,hostId){const h=HM(),child=h.placed.find(q=>q.i===childId),host=h.placed.find(q=>q.i===hostId);if(!child||!host||wouldCycle(h,childId,hostId))return false;
 child.on=host.i;child.r=host.r;uSyncChildrenRoom(h,child);save();cloudSync();try{sfx('hop')}catch(e){}return true}
function uUnstack(childId){const h=HM(),child=h.placed.find(q=>q.i===childId);if(!child||!child.on)return false;const host=h.placed.find(q=>q.i===child.on);delete child.on;if(host){child.x=host.x;child.y=Math.max(204,host.y)}save();cloudSync();return true}
function uSelBar(){const e=$('selbar');if(!e)return;const p=uSel();
 if(!p){e.innerHTML='<p class="ps-sel-empty">👆 Tap any item to move, stretch (8 handles), or rotate (top ↻ knob).</p>';return}
 const h=UW.h,it=IT[p.k],isWall=it.k==='w';
 const ang=Math.round(Number(p.ang)||0),fit=`${Math.round((Number(p.sx)||1)*100)}%×${Math.round((Number(p.sy)||1)*100)}% · ${ang}°`;
 const host=p.on?h.placed.find(q=>q.i===p.on):null;
 const targets=h.placed.filter(q=>q.r===p.r&&q.i!==p.i&&canHost(q.k)&&!wouldCycle(h,p.i,q.i)).slice(0,4);
 e.innerHTML=`<section class="card ps-sel-card">
  <div class="selc-row">
   <span><b>${esc(it.n)}</b> · <small>${ROOMS[p.r].n}${host?' · on '+esc(IT[host.k].n.split(' (')[0]):''}</small> <span class="pill" id="uFitLbl" style="font-size:.7rem;padding:2px 8px;margin-left:4px">${fit}</span></span>
   <div class="selc-acts">
    <button type="button" class="iconbtn" onclick="uFlip()" aria-pressed="${!!p.f}" title="Mirror left/right">⇋ Flip</button>
    ${isWall?`<button type="button" class="iconbtn" onclick="uSwapWall()">🧱 Wall</button>`:''}
    <button type="button" class="iconbtn" onclick="uResetFit()" title="Reset size, stretch &amp; angle">↺ Reset</button>
    <button type="button" class="btn ghost" style="padding:4px 10px;font-size:.76rem;min-height:30px" onclick="uAway()">📦 Put away</button>
   </div>
  </div>
  <div class="selc-row">
   <div class="selc-acts">${host?`<button type="button" class="iconbtn" onclick="uUnstackSel()">⬇️ Floor</button>`:''}${targets.map(t=>`<button type="button" class="iconbtn" onclick="uStackSel('${esc(t.i)}')">⬆️ On ${esc(IT[t.k].n.split(' (')[0])}</button>`).join('')}</div>
   <div class="selc-acts">${ROOMS.map((r,i)=>`<button type="button" class="ps-filt${i===p.r?' on':''}" onclick="uMoveTo(${i})">${r.e} ${r.n}</button>`).join('')}</div>
  </div>
 </section>`}
function uResetFit(){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;p.sx=1;p.sy=1;p.z=1;p.ang=0;p.tilt=0;p.fv=0;save();cloudSync();isoUpdateDynamic();uSelBar();toast('Reset to original size & angle!')}
function uNudge(dx,dy){if(!UW||UW.mode!=='edit')return;const p=uSel();if(!p)return;if(p.on)delete p.on;const s=IT[p.k].s*(p.z||1);p.x=Math.max(-20,Math.min(340,p.x+dx));p.y=Math.max(10,Math.min(290-s*.4,p.y+dy));save();cloudSync();uStageRefresh();uSelBar()}
function uFlip(){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;p.f=p.f?0:1;save();cloudSync();uStageRefresh();uSelBar()}
function uFlipV(){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;p.fv=p.fv?0:1;save();cloudSync();uStageRefresh();uSelBar()}
function uSetAng(v,live){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;p.ang=Math.max(-180,Math.min(180,Math.round(Number(v)||0)));const el=$('uAngVal');if(el)el.textContent=p.ang+'°';uStageRefresh();if(!live){save();cloudSync()}}
function uStepAng(d){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;let a=Math.round((Number(p.ang)||0)+d);if(a>180)a-=360;if(a<-180)a+=360;p.ang=a;save();cloudSync();uStageRefresh();uSelBar()}
function uSetTilt(v,live){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;p.tilt=Math.max(-36,Math.min(36,Math.round(Number(v)||0)));const el=$('uTiltVal');if(el)el.textContent=p.tilt+'°';uStageRefresh();if(!live){save();cloudSync()}}
function uStepTilt(d){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;p.tilt=Math.max(-36,Math.min(36,Math.round((Number(p.tilt)||0)+d)));save();cloudSync();uStageRefresh();uSelBar()}
function uResetAngle(){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;p.ang=0;p.tilt=0;p.fv=0;save();cloudSync();uStageRefresh();uSelBar();toast('Straightened with the back wall!')}
function uAlignWall(wall){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;if(p.on)delete p.on;const s=IT[p.k].s*(p.z||1);
 const base=FURN_BASE_TILT[p.k]||0;
 const facesLeftNatural=base<0;
 if(wall==='left'){
  // Face RIGHT into the room with natural un-sheared isometric perspective along the left wall
  p.f=facesLeftNatural?1:0;p.fv=0;p.ang=0;p.tilt=base?Math.round(p.f?base:-base):-18;
  p.x=Math.round(0.14*360-s/2);p.y=Math.round(200+0.44*100-s);
  toast('Aligned with the left wall!');
 } else if(wall==='right'){
  // Face LEFT into the room with natural un-sheared isometric perspective along the right wall
  p.f=facesLeftNatural?0:1;p.fv=0;p.ang=0;p.tilt=base?Math.round(p.f?base:-base):18;
  p.x=Math.round(0.86*360-s/2);p.y=Math.round(200+0.44*100-s);
  toast('Aligned with the right wall!');
 } else {
  p.ang=0;p.tilt=0;p.fv=0;p.y=Math.round(200+0.14*100-s);
  toast('Aligned flat against the back wall!');
 }
 save();cloudSync();uStageRefresh();uSelBar()}
function uSwapWall(){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;p.side=((p.side||0)+1)%2;save();cloudSync();uStageRefresh();uSelBar()}
function uCenter(){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;if(p.on)delete p.on;const s=IT[p.k].s*(p.z||1);p.x=Math.round(180-s/2);if(IT[p.k].k!=='w')p.y=Math.round(250-s);save();cloudSync();uStageRefresh();uSelBar()}
function uFace(rot){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;p.rot=((rot%4)+4)%4;p.f=(p.rot===1||p.rot===2)?1:0;isoSnap(p);save();cloudSync();uStageRefresh();uSelBar()}
function uRotate(){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;uFace((p.rot||0)+1)}
function uLineUp(which){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;uAlignWall(which==='left'?'left':which==='right'?'right':'back')}
function uStackSel(hostId){const p=uSel();if(!p)return;if(uPlaceOn(p.i,hostId)){uStageRefresh();uSelBar();toast('Placed on top!')}}
function uUnstackSel(){const p=uSel();if(!p)return;if(uUnstack(p.i)){uStageRefresh();uSelBar();toast('Moved back to the floor')}}
const ZS=[.7,.85,1,1.2,1.45];
function uSize(d){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;let i=ZS.indexOf(p.z||1);if(i<0)i=2;p.z=ZS[Math.max(0,Math.min(ZS.length-1,i+d))];save();cloudSync();uStageRefresh();uSelBar()}
function uNorm(){const p=uSel();if(!p||!UW||UW.mode!=='edit')return;p.z=1;save();cloudSync();uStageRefresh();uSelBar()}
function uMoveTo(ri){const p=uSel();if(!p||!UW)return;if(p.r===ri)return toast('It is already in the '+ROOMS[ri].n+'.');if(p.on)delete p.on;p.r=ri;uSyncChildrenRoom(UW.h,p);UW.ri=ri;save();cloudSync();uEditRender();toast('Moved to the '+ROOMS[ri].n+'.')}
function uAway(){if(!UW||UW.mode!=='edit')return;const h=UW.h,i=h.placed.findIndex(p=>p.i===UW.sel);if(i<0)return;const pid=h.placed[i].i;uUnstackChildren(h,pid);h.placed.splice(i,1);UW.sel=null;save();cloudSync();uStageRefresh();uSelBar();uTabRender();toast('Put away. It is back in My stuff.')}
function uDown(e,i){if(!UW||UW.mode!=='edit')return;const p=UW.h.placed.find(q=>q.i===i);if(!p)return;const el=e.currentTarget,sc=UW.sc,sx=e.clientX,sy=e.clientY,ox=p.x,oy=p.y,s=IT[p.k].s*(p.z||1);let moved=false;UW.sel=i;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(x){}
 el.onpointermove=ev=>{const dx=(ev.clientX-sx)/sc,dy=(ev.clientY-sy)/sc;if(Math.abs(dx)+Math.abs(dy)>3){moved=true;if(p.on)delete p.on}p.x=Math.max(-20,Math.min(340,ox+dx));p.y=Math.max(-10,Math.min(290-s*.4,oy+dy));el.style.left=p.x+'px';el.style.top=p.y+'px';el.style.zIndex=Math.round(p.y+s)};
 el.onpointerup=el.onpointercancel=()=>{el.onpointermove=el.onpointerup=el.onpointercancel=null;if(moved){save();cloudSync();uStageRefresh();uSelBar()}}}

/* --- shop --- */
function uShop(cat){uStop();cat=cat||UA_cat||'fuzzy';UA_cat=cat;const h=HM(),coins=S.coins||0;
 const list=(cat==='paint'||cat==='elev')?[]:ITEMS.filter(i=>i.c===cat);
 app.innerHTML=`<div class="row between"><h2>🛍️ Shop</h2><span class="pill coin" aria-label="${coins} coins">🪙 ${fmt(coins)}</span></div><p class="lead">Spend coins earned from learning on toys, furniture, paint, and house looks!</p>
 <div class="row" role="tablist" aria-label="Shop sections">${UCATS.map(c=>`<button class="btn ${c[0]===cat?'':'ghost'}" role="tab" aria-selected="${c[0]===cat}" onclick="uShop('${c[0]}')">${c[2]} ${c[1]}</button>`).join('')}</div>
 ${cat==='elev'?uElevGridHTML(h):cat==='paint'?`<section class="card"><p>Paint is applied while you decorate. Open <b>Decorate → Paint</b> to try every finish!</p><p><button class="btn alt" onclick="nav('uedit');setTimeout(()=>uTab('paint'),0)">🎨 Open paint shelf</button></p><div class="swgrid">${[...PTYPES.wall,...PTYPES.floor,...PTYPES.roof,...PTYPES.door].filter(o=>o.p>0).map(o=>`<span class="swatch ro" style="background:${o.bg.includes('(')?o.bg:o.c}" title="${esc(o.n)}"><small>🪙 ${o.p}</small></span>`).join('')}</div></section>`
 :`<div class="shopgrid">${list.map(i=>{const own=uOwned(h,i.id),done=i.u&&own>0,can=coins>=i.p,wish=S.wish&&S.wish[i.id];return `<article class="shopit${done?' got':''}"><div class="sp">${artHTML(i)}</div><b>${esc(i.n)}</b><div class="price">🪙 ${i.p}${wish?' ❤️':''}</div><small>${own?`You own ${own}`:ctLabel(i.c)}</small>${done?'<button class="btn ghost" disabled>✓ In your collection</button>':`<button class="btn ${can?'alt':'ghost'}" aria-disabled="${!can}" onclick="uBuy('${i.id}')">${can?'Buy':'Need '+(i.p-coins)+' more'}</button>`}</article>`}).join('')}</div>`}`}
function uBuyNow(id){const it=IT[id],h=HM();if(!it||(it.u&&uOwned(h,id))||(S.coins||0)<it.p)return false;S.coins-=it.p;h.owned[id]=uOwned(h,id)+1;if(typeof bankLog==='function'&&it.p>0)bankLog(-it.p,'shop',it.n);save();cloudSync();uSyncCoins();try{sfx('catch')}catch(e){}return true}
function uPaintNow(id,ri){const h=HM(),o=PN[id];if(!o)return false;if(!pOwn(h,id)){if((S.coins||0)<o.p)return false;S.coins-=o.p;h.paints[id]=1;if(typeof bankLog==='function'&&o.p>0)bankLog(-o.p,'paint',`${o.n} paint`);try{sfx('catch')}catch(e){}}
 const rid=ROOMS[ri].id;h.customPaint=h.customPaint||{};if(o.t[0]==='w'){h.walls[rid]=id;h.customPaint['w_'+rid]=1}else if(o.t[0]==='f'){h.floors[rid]=id;h.customPaint['f_'+rid]=1}else if(o.t[0]==='r')h.roof=id;else h.door=id;save();cloudSync();uSyncCoins();uWorldRefresh();if(UW&&UW.mode==='edit'&&$('utab'))uTabRender();return true}
function uResetRoomTheme(){if(!UW)return;const h=HM(),rid=ROOMS[UW.ri].id;if(h.customPaint){delete h.customPaint['w_'+rid];delete h.customPaint['f_'+rid]}save();cloudSync();uWorldRefresh();uTabRender();toast('Room now matches your outside house theme!')}
async function uPaint(id){if(!UW||UW.mode!=='edit')return;const h=UW.h,o=PN[id];
 if(!pOwn(h,id)){if((S.coins||0)<o.p)return toast(`You need ${o.p-(S.coins||0)} more coins for ${o.n}.`);if(await ask('Buy this paint?',`${o.n} costs 🪙 ${o.p}. You will have ${(S.coins||0)-o.p} left.`,[['Buy it'],['Not now','ghost']])!==0)return}
 uPaintNow(id,UW.ri)}
async function uBuy(id){const it=IT[id],h=HM();if(it.u&&uOwned(h,id))return toast('You already have this one!');const coins=S.coins||0;
 if(coins<it.p)return toast(`You need ${it.p-coins} more coins. Play a mission to earn them!`);
 if(await ask('Buy this?',`${it.n} costs 🪙 ${it.p}. You will have 🪙 ${coins-it.p} left.`,[['Buy it'],['Not now','ghost']])!==0)return;
 if(!uBuyNow(id))return;uShop(UA_cat);toast(`You bought ${it.n}!`,'Place it now',()=>{nav('uedit');setTimeout(()=>{if(UW&&UW.mode==='edit')uPlace(id)},200)})}

/* --- visiting starter planets & friends --- */
const NPCP=(k,r,x,f,extra)=>Object.assign({i:'n'+k+r+x,k,r,x,y:IT[k].k==='w'?54:256-IT[k].s,f:f||0,z:1,rot:0},extra||{});
function npcHomes(){return[
 {id:'npc-luna',nickname:'Luna',avatar:'🦄',grade:2,home:{name:'Luna\u2019s Manor',elev:'castle',elevs:{cottage:1,castle:1},street:{style:'greenhouse',pose:'outside',decor:'auto',acc:'none'},walls:{living:'w-lavender',bed:'w-lavender',play:'w-sage'},floors:{living:'f-light',bed:'f-light',play:'f-light'},roof:'r-purple',door:'d-pink',placed:[NPCP('rug',0,130),NPCP('sofa',0,160),NPCP('dresser',0,60),NPCP('books',0,260),NPCP('plant',0,300),NPCP('pr1',0,175,0,{on:'nsofa0160'}),NPCP('bed',1,100),NPCP('teddy',1,130,0,{on:'nbed1100'}),NPCP('dresser',1,260),NPCP('pic',1,170),NPCP('castle',2,90),NPCP('unicorn',2,210),NPCP('tree',3,40),NPCP('fountain',3,150),NPCP('tulip',3,250),NPCP('bunny',3,290)]}},
 {id:'npc-pip',nickname:'Pip',avatar:'🐲',grade:3,home:{name:'Pip\u2019s Cottage',elev:'modern',elevs:{cottage:1,modern:1},street:{style:'clocktower',pose:'outside',decor:'auto',acc:'none'},walls:{living:'w-teal',bed:'w-slate',play:'w-cream'},floors:{living:'f-wood',bed:'f-light',play:'f-wood'},roof:'r-green',door:'d-teal',placed:[NPCP('rug',0,130),NPCP('tv',0,60),NPCP('sofa',0,220,0,{rot:2}),NPCP('books',0,280),NPCP('pk1',0,285,0,{on:'nbooks0280'}),NPCP('bed',1,80),NPCP('desk',1,230),NPCP('scope',1,240,0,{on:'ndesk1230'}),NPCP('map',1,160),NPCP('console',2,70),NPCP('rocket',2,150),NPCP('pk4',2,230),NPCP('pine',3,36),NPCP('bike',3,140),NPCP('fire',3,230),NPCP('puppy',3,280)]}}]}
async function uView(id){uStop();app.innerHTML='<h2>Visiting…</h2><p role="status">Opening the door…</p>';let o=null;
 if(String(id).startsWith('npc-')){const n=npcHomes().find(x=>x.id===id);if(n)o={owner:n.nickname,avatar:n.avatar,home:n.home}}
 else if(SB&&USER){try{const r=await SB.rpc('get_home',{p_id:id});if(!r.error&&r.data)o={owner:String(r.data.nickname||'A friend').replace(/[<>&"'`]/g,''),avatar:r.data.avatar||'🦊',home:r.data.home||{}}}catch(e){}}
 else if(typeof P!=='undefined'&&P.list&&P.list[id]){const pl=P.list[id];o={owner:pl.name||'A friend',avatar:pl.av||'🦊',home:pl.home||{}}}
 if(!o){app.innerHTML='<h2>House not found</h2><div class="card center"><p>This house is private or could not be opened.</p><button class="btn" onclick="back()">← Back</button></div>';return}
 uHouse(JSON.parse(JSON.stringify(o.home)),{mode:'visit',owner:o.owner,avatar:o.avatar,id})}
function uWalk(){uHouse(HM(),{mode:'own',owner:S.name})}

/* ---------- voice & typed commands for My Universe Studio ---------- */
const VC={on:false,rec:null,pending:null,ref:null,say:true,lastMsg:''};
const vOK=()=>{try{return localStorage.getItem('lq_voice')!=='0'}catch(e){return true}};
const SRC=typeof window!=='undefined'&&(window.SpeechRecognition||window.webkitSpeechRecognition);
const ALIAS={sofa:['couch','sofa','loveseat'],bed:['bed','mattress'],chair:['chair','seat'],desk:['desk','computer desk','table'],tv:['tv stand','tv console','television','tv'],books:['bookshelf','bookcase','shelves','shelf'],dresser:['dresser','nightstand','cabinet','drawers'],mirror:['mirror'],tub:['bathtub','bath tub','tub'],plant:['house plant','plant'],tent:['play tent','tent'],chest:['toy chest','toy box','chest'],rug:['round rug','woven rug','rug','carpet'],pic:['picture frame','picture','poster'],window:['window'],clock:['wall clock','clock'],paint:['painting','art'],rainbow:['rainbow banner','rainbow'],lights:['fairy lights','lights'],trophy:['trophy','cup'],flag:['flag'],map:['world map','map'],disco:['disco ball','disco'],butterfly:['butterflies','butterfly'],moon:['moon lamp','moon'],heart:['big heart','heart'],tree:['big tree','tree'],pine:['pine tree','pine'],tulip:['tulips','tulip'],sunflower:['sunflower'],rose:['roses','rose'],fountain:['fountain'],slide:['slide'],puppy:['puppy','dog'],kitten:['kitten','kitty','cat'],bunny:['bunny','rabbit'],nest:['bird nest','nest'],duck:['duck'],cottage:['little cottage'],bike:['bike','bicycle'],umbrella:['beach umbrella','umbrella'],fire:['campfire','fire'],circus:['circus tent','circus'],teddy:['teddy bear','teddy'],unicorn:['unicorn'],robot:['robot'],rocket:['rocket'],dino:['dinosaur','dino'],castle:['toy castle','castle'],train:['toy train','train'],console:['game console','console'],kite:['kite'],ball:['ball','soccer ball'],carousel:['carousel horse','carousel'],puzzle:['puzzle'],balloons:['balloons','balloon'],skate:['skateboard'],guitar:['guitar'],drum:['drum'],piano:['keyboard','piano'],scope:['telescope'],yoyo:['yo yo','yoyo'],
 fz1:['mochi'],fz2:['pom'],fz3:['bao'],fz4:['sky'],fz5:['honey'],fz6:['berry'],fz7:['cosmo'],fz8:['aurora'],pk1:['embo'],pk2:['dripa'],pk3:['sprig'],pk4:['zappo'],pk5:['pebbo'],pk6:['frostie'],pk7:['puffo'],pk8:['twinkl'],pr1:['rosalind'],pr2:['seraphina'],pr3:['isolde'],pr4:['maribel'],pr5:['aurelia'],pr6:['celestine']};
const ELEV_ALIAS=[['treehouse',['treehouse retreat','treehouse','tree house']],['modern',['modern villa','modern house','modern','villa']],['tudor',['storybook tudor','tudor']],['farmhouse',['sunny farmhouse','farmhouse','farm house']],['castle',['royal manor','manor','palace','castle house','castle']],['cottage',['classic cottage','cottage']]];
const VAL=[];for(const k in ALIAS)ALIAS[k].forEach(w=>VAL.push({k,w}));VAL.sort((a,b)=>b.w.length-a.w.length);
const vNorm=s=>' '+String(s).toLowerCase().replace(/[\u2019']/g,'').replace(/colour/g,'color').replace(/bed room/g,'bedroom').replace(/play room/g,'playroom').replace(/living room/g,'livingroom').replace(/[^a-z0-9 ]/g,' ').replace(/\b(please|hey|can you|could you|would you|i want to|i would like to|id like to|lets|just|now|for me)\b/g,' ').replace(/\s+/g,' ')+' ';
const lev=(a,b)=>{const m=a.length,n=b.length,d=[];for(let i=0;i<=m;i++){d[i]=[i];for(let j=1;j<=n;j++)d[i][j]=0}for(let j=0;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]};
const ROOMW=[['livingroom|lounge|family room',0],['bedroom|my room',1],['playroom|toy room|game room',2],['garden|yard|backyard|outside|outdoors',3]];
function vRoom(t){for(const[p,i]of ROOMW)if(new RegExp('\\b('+p+')\\b').test(t))return i;return null}
function vFindItemsInOrder(t){const hits=[];let masked=t;
 for(const a of VAL){if(a.k==='fz4'&&/\bsky blue\b/.test(t))continue;const re=new RegExp('\\b'+a.w+'s?\\b');const m=masked.match(re);
  if(m){hits.push({k:a.k,w:a.w,pos:t.indexOf(m[0])});masked=masked.replace(re,' '+'_'.repeat(m[0].length)+' ')}}
 if(!hits.length){for(const tk of t.trim().split(' ')){if(tk.length<5)continue;for(const a of VAL)if(a.w.length>=5&&a.w.indexOf(' ')<0&&lev(tk,a.w)<=(a.w.length>=8?2:1)){hits.push({k:a.k,w:a.w,pos:t.indexOf(tk)});break}}}
 return hits.sort((a,b)=>a.pos-b.pos)}
function vItem(t){const h=vFindItemsInOrder(t);if(h.length)return{k:h[0].k,w:h[0].w};
 if(/\bprincess(es)?\b/.test(t))return{cat:'prin'};if(/\bfuzzy\b/.test(t))return{cat:'fuzzy'};if(/\bpocket\b/.test(t))return{cat:'pocket'};return null}
function vElev(t){for(const[id,ws]of ELEV_ALIAS)for(const w of ws)if(new RegExp('\\b'+w+'\\b').test(t))return id;return null}
const WC={'w-sage':['sage green','sage'],'w-terracotta':['warm clay','terracotta','clay'],'w-sand':['warm sand','sand','tan'],'w-slate':['slate blue','slate'],'w-sky':['sky blue','light blue','blue'],'w-navy':['navy','dark blue'],'w-mint':['mint','light green','green'],'w-forest':['forest green','dark green'],'w-blush':['blush','pink'],'w-lemon':['lemon','yellow'],'w-lavender':['lavender','purple'],'w-peach':['peach','orange'],'w-coral':['coral','red'],'w-teal':['teal','turquoise'],'w-cream':['cream','beige'],'w-white':['white'],'w-stripes':['stripes','striped'],'w-dots':['polka dots','dots'],'w-stars':['starry night','stars'],'w-clouds':['cloud sky','clouds'],'w-rainbow':['rainbow']};
const FC={'f-wood':['honey oak','wooden','wood','oak'],'f-light':['pale birch','light wood','birch'],'f-carpB':['slate rug','blue carpet'],'f-carpP':['rose rug','pink carpet'],'f-tile':['checker tiles','checkered','tiles'],'f-stone':['warm stone','stone','grey','gray'],'f-grass':['sage lawn','grass']};
const RC={'r-terra':['terracotta','brown'],'r-navy':['navy','blue'],'r-green':['sage roof','green'],'r-purple':['purple','plum'],'r-pink':['pink','rose'],'r-gold':['golden','gold']};
const DC={'d-brown':['walnut','brown'],'d-red':['barn red','red'],'d-blue':['slate blue','blue'],'d-yellow':['mustard','yellow'],'d-pink':['pink','rose'],'d-teal':['deep sage','teal']};
function vPick(t,tab){const al=[];for(const k in tab)tab[k].forEach(w=>al.push([w,k]));al.sort((a,b)=>b[0].length-a[0].length);for(const[w,k]of al)if(new RegExp('\\b'+w+'\\b').test(t))return k;return null}
const vSurface=t=>/\broof\b/.test(t)?'roof':/\bdoor\b/.test(t)?'door':/\b(floor|floors|carpet|ground|tiles?|flooring)\b/.test(t)?'floor':'wall';
function vLoc(t){const o={};if(/\bleft\b/.test(t))o.hx='l';else if(/\bright\b/.test(t))o.hx='r';else if(/\b(middle|center|centre)\b/.test(t))o.hx='c';
 if(/\b(back|top|high)\b/.test(t))o.hi=1;if(/\b(front|low|bottom)\b/.test(t))o.lo=1;if(/\bcorner\b/.test(t))o.corner=1;return o}
const hasLoc=o=>!!(o&&(o.hx||o.hi||o.lo||o.corner));
function vRoomNow(){if(UW&&(UW.mode==='edit'||UW.inside))return UW.ri||0;return 0}
function vLocApply(p,o){if(!o)return;const it=IT[p.k],s=it.s*(p.z||1),wallM=it.k==='w';
 if(wallM){if(o.hx==='l')p.side=1;if(o.hx==='r')p.side=0;if(o.hi)p.y=Math.round(50-s/3);if(o.lo)p.y=Math.round(135-s/2);if(o.hx==='c')p.x=Math.round(180-s/2);return}
 if(o.corner){p.x=20;p.y=204;return}
 const cx=o.hx==='l'?82:o.hx==='r'?278:o.hx==='c'?180:null;if(cx!=null)p.x=Math.round(cx-s/2);
 if(o.hi)p.y=Math.round(212-s*.5);if(o.lo)p.y=Math.round(284-s)}
function dPlace(k,ri,loc,onId){const h=HM(),it=IT[k];if(!it||uLeft(h,k)<=0)return null;const p={i:'p'+(h.seq++),k,r:ri,x:Math.round((360-it.s)/2),y:it.k==='w'?54:256-it.s,f:0,z:1,rot:0,side:0};if(onId)p.on=onId;vLocApply(p,loc);h.placed.push(p);save();cloudSync();try{sfx('hop')}catch(e){}return p}
function dFind(k){const h=HM(),c=h.placed.filter(p=>p.k===k);if(!c.length)return null;if(VC.ref&&VC.ref.pid){const r=c.find(p=>p.i===VC.ref.pid);if(r)return r}if(UW&&UW.sel){const r=c.find(p=>p.i===UW.sel);if(r)return r}const cur=vRoomNow(),a=c.filter(p=>p.r===cur);return(a.length?a:c).slice(-1)[0]}
function vRefItem(){const h=HM();if(UW&&UW.sel){const p=h.placed.find(q=>q.i===UW.sel);if(p)return p}if(VC.ref){const p=h.placed.find(q=>q.i===VC.ref.pid);if(p)return p}return null}
function vRefresh(){if(UW&&UW.mode==='edit'){uStageRefresh();if($('selbar'))uSelBar();if($('utab'))uTabRender()}else if(UW&&UW.inside)uStageRefresh()}
function vShowRoom(ri){if(UW&&(UW.mode==='edit'||UW.inside)){if(UW.ri!==ri)uRoomTab(ri)}}
function vEnsureEdit(){if(!UW||UW.mode!=='edit')nav('uedit')}
const ZS2=[.7,.85,1,1.2,1.45];
function vSizeBy(p,d){let i=ZS2.indexOf(p.z||1);if(i<0)i=2;p.z=ZS2[Math.max(0,Math.min(4,i+d))];save();cloudSync()}
const VHELP='Try: "put the teddy on the bed", "put Mochi on the shelves", "face the sofa right", "align the sofa with the wall", "make the teddy bigger", "move the teddy to the living room", "buy the unicorn", "change house look to Modern Villa", or "paint the bedroom walls sage".';
function vBuyAsk(k,then){const it=IT[k],h=HM();if(it.u&&uOwned(h,k))return `You already have ${it.n}.`;if((S.coins||0)<it.p)return `${it.n} costs ${it.p} coins, and you have ${S.coins||0}. You need ${it.p-(S.coins||0)} more. Play a mission to earn them!`;
 VC.pending={kind:'buy',id:k,then};return `${it.n} costs ${it.p} coins. You have ${S.coins}. Say yes to buy it.`}
function vConfirm(yes){const P_=VC.pending;VC.pending=null;if(!P_)return 'There is nothing to confirm.';if(!yes)return 'Okay, I did not do that.';
 if(P_.kind==='buy'){if(!uBuyNow(P_.id))return 'I could not buy that. Check your coins.';const it=IT[P_.id];let msg=`You bought ${it.n}! You have ${S.coins} coins left.`;
  if(P_.then){const ri=P_.then.onHost?P_.then.onHost.r:P_.then.ri;const p=dPlace(P_.id,ri,P_.then.loc,P_.then.onHost?P_.then.onHost.i:null);
   if(p){VC.ref={k:P_.id,pid:p.i};if(UW){UW.sel=p.i;vShowRoom(ri);vRefresh()}msg+=P_.then.onHost?` I put it on the ${IT[P_.then.onHost.k].n.split(' (')[0]} in the ${ROOMS[ri].n}!`:` I put it in the ${ROOMS[ri].n}!`}}
  else if(CUR==='ushop')uShop(UA_cat);else if(CUR==='universe')universe();else vRefresh();return msg}
 if(P_.kind==='paint'){if(!uPaintNow(P_.id,P_.ri))return 'I could not buy that paint. Check your coins.';return `Done! It is now ${PN[P_.id].n.toLowerCase()}. You have ${S.coins} coins left.`}
 if(P_.kind==='elev'){if(!uBuyElevNow(P_.id))return 'I could not unlock that house look. Check your coins.';const el=ELEV[P_.id];
  if(CUR==='ushop')uShop(UA_cat);else if(CUR==='universe')universe();else if(UW&&UW.mode==='edit'&&$('utab'))uTabRender();return `Done! Your house is now a ${el.n}. You have ${S.coins} coins left.`}
 return 'Done.'}
function vRun(raw){const low=String(raw||'').toLowerCase().trim();if(!low)return 'I did not hear anything. Tap the mic and try again.';
 if(VC.pending){const y=/\b(yes|yeah|yep|sure|okay|ok|buy it|do it|go ahead|unlock it)\b/.test(low),n=/\b(no|nope|cancel|stop|never mind|not now)\b/.test(low);if(n)return vConfirm(false);if(y)return vConfirm(true);VC.pending=null}
 const t=vNorm(low),vis=!!(UW&&UW.mode==='visit'),h=HM(),cur=vRoomNow();
 if(/\b(what can i say|help|commands|what can you do)\b/.test(t))return VHELP;
 if(/\b(how many coins|my coins|how much money|my balance|coins do i have)\b/.test(t))return `You have ${S.coins||0} coins.`;
 /* 1. House elevations */
 const elevId=vElev(t);
 if(/\b(house look|house looks|elevation|elevations|exterior|outside look|facade)\b/.test(t)||(elevId&&/\b(buy|unlock|use|switch|change|make|set|try|show|want|get)\b/.test(t))){
  if(vis)return 'You are visiting. You can only change your own house.';
  if(!elevId){nav('uedit');setTimeout(()=>uTab('elev'),0);return 'Here are the house looks! Say the name of one, like "change house look to Sage Storybook Cottage".'}
  const el=ELEV[elevId];if(elevOwn(h,elevId)){uBuyElevNow(elevId);if(CUR==='universe')universe();else if(UW&&UW.mode==='edit'&&$('utab'))uTabRender();return `Your house now looks like a ${el.n}!`}
  if((S.coins||0)<el.p)return `${el.n} costs ${el.p} coins, and you have ${S.coins||0}. You need ${el.p-(S.coins||0)} more.`;
  VC.pending={kind:'elev',id:elevId};return `${el.n} costs ${el.p} coins. You have ${S.coins}. Say yes to unlock it!`}
 const itemsOrdered=vFindItemsInOrder(t),item=vItem(t),room=vRoom(t);
 /* 3. Price lookup */
 if(/\b(how much|price|cost|costs)\b/.test(t)&&item&&item.k){const it=IT[item.k];return `${it.n} costs ${it.p} coins.${(S.coins||0)>=it.p?' You have enough!':' You need '+(it.p-(S.coins||0))+' more.'}`}
 /* 4. Room stepping */
 if(/\b(next room|previous room|prev room|last room)\b/.test(t)&&!item){if(!UW||(!UW.inside&&UW.mode!=='edit'))return 'Enter your house or tap Decorate first.';const d=/\bnext\b/.test(t)?1:3;uRoomTab((UW.ri+d)%4);return `Going to the ${ROOMS[UW.ri].n}.`}
 /* 5. Unstack ("take teddy off bed" / "put teddy on the floor") */
 if(/\b(take|pull|lift|put|move|drop)\b/.test(t)&&(/\boff\b/.test(t)||/\bon the floor\b|\bon floor\b|\bto the floor\b/.test(t))){
  if(vis)return 'You are visiting. You can only change your own house.';
  const p=item&&item.k?dFind(item.k):vRefItem();if(!p)return 'Which item should I put on the floor?';
  if(!p.on)return `The ${IT[p.k].n.split(' (')[0]} is already on the floor.`;
  uUnstack(p.i);VC.ref={k:p.k,pid:p.i};vRefresh();return `Okay, I put the ${IT[p.k].n.split(' (')[0]} on the floor.`}
 /* 6. Place ON bed / shelves / desk / dresser / ANY object */
 const onSplit=t.split(/\b(?:on top of|onto|on the|on a|on)\b/);
 if(onSplit.length>=2&&/\b(put|place|set|move|drop|stick|rest|add|balance)\b/.test(onSplit[0])&&!/\b(left wall|right wall|floor)\b/.test(onSplit[1])){
  if(vis)return 'You are visiting. You can only change your own house.';
  const srcItems=vFindItemsInOrder(onSplit[0]),dstItems=vFindItemsInOrder(onSplit.slice(1).join(' on '));
  const src=srcItems[0],dst=dstItems[0];
  if(src&&dst&&src.k!==dst.k){
   const host=dFind(dst.k);
   if(!host)return `First place the ${IT[dst.k].n.split(' (')[0]} in a room, then say "put the ${IT[src.k].n.split(' (')[0].toLowerCase()} on the ${IT[dst.k].n.split(' (')[0].toLowerCase()}".`;
   if(!uOwned(h,src.k))return vBuyAsk(src.k,{ri:host.r,onHost:host})+' I will place it on the '+IT[dst.k].n.split(' (')[0]+'.';
   let child=uLeft(h,src.k)>0&&/\b(put|place|set|add|drop)\b/.test(onSplit[0])&&!/\bmove\b/.test(onSplit[0])?dPlace(src.k,host.r,null,host.i):dFind(src.k);
   if(!child)child=dPlace(src.k,host.r,null,host.i);
   if(!child)return `I could not place ${IT[src.k].n}.`;
   if(wouldCycle(h,child.i,host.i))return 'I cannot put an object on top of itself!';
   uPlaceOn(child.i,host.i);VC.ref={k:child.k,pid:child.i};vEnsureEdit();UW.sel=child.i;vShowRoom(host.r);vRefresh();
   return `Placed the ${IT[src.k].n.split(' (')[0]} on the ${IT[dst.k].n.split(' (')[0]} in the ${ROOMS[host.r].n}!`}
 }
 /* 7. Put away / remove */
 if(/\b(put away|remove|store away|pack away)\b/.test(t)){if(vis)return 'You are visiting. You can only change your own house.';
  const p=item&&item.k?dFind(item.k):vRefItem();if(!p)return 'Which item should I put away?';
  const name=IT[p.k].n.split(' (')[0];uUnstackChildren(h,p.i);h.placed=h.placed.filter(q=>q.i!==p.i);if(UW&&UW.sel===p.i)UW.sel=null;save();cloudSync();vRefresh();return `Put away the ${name}. It is back in My stuff.`}
 /* 8. Direction & Alignment */
 if(/\b(align|line up|straighten|against the wall|against wall)\b/.test(t)){if(vis)return 'You are visiting. You can only change your own house.';
  const p=item&&item.k?dFind(item.k):vRefItem();if(!p)return 'Which item should I line up?';
  vEnsureEdit();UW.sel=p.i;vShowRoom(p.r);const which=/\bleft\b/.test(t)?'left':/\bright\b/.test(t)?'right':null;uLineUp(which);VC.ref={k:p.k,pid:p.i};return `Aligned the ${IT[p.k].n.split(' (')[0]} with the ${which?which+' ':''}wall.`}
 if(/\b(center|centre)\b/.test(t)&&!/\b(put|place|move)\b/.test(t)){if(vis)return 'You are visiting. You can only change your own house.';
  const p=item&&item.k?dFind(item.k):vRefItem();if(!p)return 'Which item should I center?';
  vEnsureEdit();UW.sel=p.i;vShowRoom(p.r);uCenter();return `Centered the ${IT[p.k].n.split(' (')[0]}.`}
 if(/\b(flip|mirror)\b/.test(t)){if(vis)return 'You are visiting. You can only change your own house.';
  const p=item&&item.k?dFind(item.k):vRefItem();if(!p)return 'Which item should I flip?';
  p.f=p.f?0:1;save();cloudSync();VC.ref={k:p.k,pid:p.i};vRefresh();return `Flipped the ${IT[p.k].n.split(' (')[0]}.`}
 if(/\b(rotate|turn|face)\b/.test(t)){if(vis)return 'You are visiting. You can only change your own house.';
  const p=item&&item.k?dFind(item.k):vRefItem();if(!p)return 'Which item should I turn?';
  const dir=/\bfront|forward\b/.test(t)?0:/\bright\b/.test(t)?1:/\bback|away\b/.test(t)?2:/\bleft\b/.test(t)?3:null;
  if(IT[p.k].k==='w'){p.side=dir===3?1:dir===1?0:((p.side||0)+1)%2}
  else{p.rot=dir!=null?dir:((p.rot||0)+1)%4;isoSnap(p)}
  save();cloudSync();VC.ref={k:p.k,pid:p.i};if(UW){UW.sel=p.i;vShowRoom(p.r)}vRefresh();
  return `Okay! The ${IT[p.k].n.split(' (')[0]} is now facing ${['front','right','back','left'][(p.rot||0)%4]}.`}
 /* 9. Resize */
 const big=/\b(bigger|larger|enlarge|grow|increase|biggest|huge|giant|taller)\b/.test(t),small=/\b(smaller|shrink|reduce|decrease|tiny|smallest)\b/.test(t)||(/\blittle\b/.test(t)&&!big),norm=/\b(normal size|regular size|original size|reset size)\b/.test(t),much=/\b(much|lot|way|super|very|twice|double|huge|giant|tiny)\b/.test(t);
 if(big||small||norm){if(vis)return 'You are visiting. You can only change your own house.';const p=item&&item.k?dFind(item.k):vRefItem();if(!p)return item&&item.k?`You have not placed ${IT[item.k].n} yet.`:'Which thing? Say its name, like "make the teddy bigger".';
  if(norm){p.z=1;save();cloudSync()}else vSizeBy(p,(big?1:-1)*(much?2:1));VC.ref={k:p.k,pid:p.i};vRefresh();return `Okay! The ${IT[p.k].n.split(' (')[0]} is ${norm?'back to normal size':big?'bigger':'smaller'}.`}
 /* 10. Paint */
 const pverb=/\b(paint|color|repaint)\b/.test(t),pv=pverb||/\b(make|change|turn)\b/.test(t),sn=/\b(wall|walls|floor|floors|roof|door|ceiling|carpet|tiles?|ground)\b/.test(t);
 if(pv&&(sn||room!=null)&&!item){if(vis)return 'You are visiting. You can only change your own house.';
  const surf=vSurface(t),tab=surf==='wall'?WC:surf==='floor'?FC:surf==='roof'?RC:DC,pid=vPick(t,tab);
  if(!pid)return 'I do not know that color. Try sage, warm clay, sand, slate blue, pink, lemon, white, or wood.';
  const ri=room!=null?room:cur;if(surf==='wall'&&ri===3)return 'The garden sky stays sunny. You can change the garden ground instead.';
  const o=PN[pid];if(!pOwn(h,pid)){if((S.coins||0)<o.p)return `${o.n} costs ${o.p} coins, and you have ${S.coins||0}. You need ${o.p-(S.coins||0)} more.`;VC.pending={kind:'paint',id:pid,ri,surf};return `${o.n} paint costs ${o.p} coins. You have ${S.coins}. Say yes to buy it.`}
  uPaintNow(pid,ri);vShowRoom(ri);return `Done! It is now ${o.n.toLowerCase()}.`}
 /* 11. Navigation & shop */
 const catWord=[['elev',/\b(house looks?|elevations?)\b/],['prin',/\bprincess(es)?\b/],['fuzzy',/\bfuzzy\b/],['pocket',/\bpocket\b/],['furn',/\bfurniture\b/],['toy',/\btoys?\b/],['decor',/\bdecor(ations?)?\b/],['garden',/\bgarden items?\b/],['paint',/\bpaints?\b/]];
 const buyV=/\b(buy|get|purchase|order|want|need|grab)\b/.test(t),putV=/\b(put|place|set|add|drop|hang)\b/.test(t),moveV=/\b(move|shift|send|carry|take|bring|relocate)\b/.test(t);
 if((/\b(shop|store)\b/.test(t)||(/\b(show|open|see)\b/.test(t)&&catWord.some(c=>c[1].test(t))))&&!buyV&&!putV&&!moveV){const c=catWord.find(c=>c[1].test(t));nav('ushop',c?c[0]:'fuzzy');return c?'Here are the '+(UCATS.find(x=>x[0]===c[0])||[0,'items'])[1]+'.':'Here is the shop. Say "buy" and the name of something.'}
 if(/\b(decorate|edit house|edit room)\b/.test(t)&&!item){nav('uedit');return 'Opening Decorate mode.'}
 if(/\b(my universe|main street|cozy street|street|neighbors?|friends|my house|my home)\b/.test(t)&&/\b(go|open|show|take|visit)\b/.test(t)&&!item){nav('universe');return 'Welcome to Cozy Main Street!'}
 if(/\b(walk in|go in|go inside|come in|step in|enter house)\b/.test(t)&&room==null&&!item){if(UW&&UW.inside)return 'You are already inside.';nav('uwalk');uEnter();return 'Opening the door!'}
 if(/\b(leave|exit|go out)\b/.test(t)&&!item&&room==null){if(UW&&UW.inside)uLeave();else back();return 'Okay, going back.'}
 if(/\b(go|walk|head|take|run|show)\b/.test(t)&&room!=null&&!item&&!putV&&!moveV){if(UW&&(UW.inside||UW.mode==='edit')){vShowRoom(room);return `Going to the ${ROOMS[room].n}.`}nav('uwalk');if(UW)UW.startRoom=room;uEnter();return `Going to the ${ROOMS[room].n}.`}
 /* 12. Buy / place / move between rooms */
 if(item&&item.cat){nav('ushop',item.cat);return `Here are the ${(UCATS.find(x=>x[0]===item.cat)||[0,''])[1]}. Say the name, like "buy Rosalind".`}
 if(item&&item.k){const k=item.k,it=IT[k],loc=vLoc(t),ri=room!=null?room:cur;
  if(buyV&&!putV&&!moveV)return vBuyAsk(k,null);
  if(putV||moveV){if(vis)return 'You are visiting. You can only change your own house.';
   if(!uOwned(h,k))return vBuyAsk(k,{ri,loc})+' I will put it in the '+ROOMS[ri].n+' after.';
   if(putV&&!moveV&&uLeft(h,k)>0){const p=dPlace(k,ri,loc);VC.ref={k,pid:p.i};vEnsureEdit();UW.sel=p.i;vShowRoom(ri);vRefresh();return `Okay! I put the ${it.n.split(' (')[0]} in the ${ROOMS[ri].n}.`}
   const p=dFind(k);if(!p)return `You have ${it.n} in your box. Say "put the ${it.n.split(' (')[0].toLowerCase()} in the bedroom".`;
   if(room==null&&!hasLoc(loc))return 'Where should it go? Say a room, or "on the bed", or "left" or "right".';
   if(room!=null&&room!==p.r){if(p.on)delete p.on;p.r=room;uSyncChildrenRoom(h,p)}
   if(hasLoc(loc)){if(p.on&&!it.k)delete p.on;vLocApply(p,loc)}
   save();cloudSync();VC.ref={k,pid:p.i};if(UW){UW.sel=p.i;vShowRoom(p.r)}vRefresh();return `Moved the ${it.n.split(' (')[0]} to the ${ROOMS[p.r].n}.`}}
 return 'I did not catch that. '+VHELP}
function vMount(){if(!vOK()||!app||$('vwrap'))return;const d=document.createElement('div');d.id='vwrap';d.className='vpanel';
 const chips=['put the teddy on the bed','go to the bedroom','open house looks'];
 d.innerHTML=`<div class="vpanel-top"><button class="mic" id="mic" onclick="vToggle()" ${SRC?'':'disabled'} aria-pressed="false"><span aria-hidden="true">🎤</span> <span id="miclab">Talk to my house</span></button><small>${SRC?'Tap mic or type below':'Type commands below'}</small></div>
 <form class="vform" onsubmit="vType(event)"><label class="sr" for="vtext">Type a command</label><input id="vtext" autocomplete="off" placeholder="Try: put the teddy on the bed, or go to the bedroom"><button class="btn ghost" type="submit">Go</button></form>
 <div id="vsay" class="vsay" role="status" aria-live="polite">${VC.lastMsg?esc(VC.lastMsg):(SRC?'Ask me to move, stack, turn, resize, shop, paint, or change your house look!':'Voice is not supported in this browser, so you can type commands above.')}</div>
 <div id="vyn" class="row" ${VC.pending?'':'hidden'} style="margin-top:8px"><button class="btn" onclick="vAnswer(true)">Yes</button><button class="btn ghost" onclick="vAnswer(false)">No</button></div>
 <div class="vchips" aria-label="Quick commands">${chips.map(c=>`<button type="button" class="vchip" onclick="vHandle('${c}')">“${c}”</button>`).join('')}</div>
 <details style="margin-top:10px"><summary>What can I say?</summary><ul class="vhelp">
  <li>“Go to the bedroom” · “Next room”</li>
  <li>“Put the teddy on the bed”</li>
  <li>“Put Mochi on the shelves”</li>
  <li>“Move the teddy to the living room”</li>
  <li>“Face the sofa right” · “Turn the bed”</li>
  <li>“Align the sofa with the wall”</li>
  <li>“Make the teddy bigger” · “Normal size”</li>
  <li>“Buy the unicorn” · “How many coins?”</li>
  <li>“Change house look to Modern Villa”</li>
  <li>“Paint the bedroom walls sage”</li>
  <li>“Put away the ball” · “Take teddy off bed”</li>
 </ul></details>`;app.appendChild(d)}
function vStop(){VC.on=false;VC.lastMsg='';if(VC.rec){try{VC.rec.abort()}catch(e){}VC.rec=null}if(window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){}vMic()}
function vSay(msg){VC.lastMsg=msg;const e=$('vsay');if(e)e.textContent=msg;const y=$('vyn');if(y)y.hidden=!VC.pending;if(VC.say&&window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(msg))}}
function vHandle(text){const e=$('vsay');if(e)e.textContent='🗣️ '+text;let r;try{r=vRun(text)}catch(x){r='Oops, something went wrong. Please try again.'}vSay(r)}
function vType(e){e.preventDefault();const i=$('vtext');if(!i||!i.value.trim())return;const t=i.value;i.value='';vHandle(t)}
function vAnswer(y){vSay(vConfirm(y))}
function vMic(){const b=$('mic');if(!b)return;b.classList.toggle('on',VC.on);b.setAttribute('aria-pressed',VC.on);const l=$('miclab');if(l)l.textContent=VC.on?'Listening… tap to stop':'Talk to my house'}
function vToggle(){if(VC.on){try{VC.rec.stop()}catch(e){}return}vListen()}
function vListen(){if(!SRC)return;let fin='';try{const r=new SRC();r.lang='en-US';r.interimResults=true;r.continuous=false;VC.rec=r;VC.on=true;vMic();
 r.onresult=e=>{let tx='';for(const res of e.results)tx+=res[0].transcript;const el=$('vsay');if(el)el.textContent='🎧 '+tx;if(e.results[e.results.length-1].isFinal)fin=tx};
 r.onerror=e=>{VC.on=false;vMic();vSay(e.error==='not-allowed'||e.error==='service-not-allowed'?'The microphone is blocked. Allow it in your browser settings, or type your command.':e.error==='no-speech'?'I did not hear anything. Tap the mic and try again.':'I could not hear that. You can also type it.')};
 r.onend=()=>{VC.on=false;VC.rec=null;vMic();if(fin)vHandle(fin)};r.start()}catch(e){VC.on=false;VC.rec=null;vMic()}}


/* --- direct navigation helpers (no rocket launch UI) --- */
function goHome(){if(!UW&&!S.name)return;nav('uwalk');uEnter()}
function visitHouseDirect(id){if(!id)return;nav('uview',id);setTimeout(()=>{if(UW&&UW.mode!=='edit')uEnter()},60)}

/* --- uVisit aliases straight to Cozy Main Street (all friends share the same street) --- */
async function uVisit(){if(typeof stRenderStreet==='function')return stRenderStreet();universe()}
