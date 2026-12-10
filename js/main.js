/* Start aplikasi: login Google, sinkron Firestore, data pasar, mode aplikasi HP */
const FB = window.FIREBASE_CONFIG || {};
const configured = !!(FB.apiKey && !/^ISI/.test(FB.apiKey) && window.firebase);
let auth = null, user = null, unsub = null;

function gate(show, msg) {
  const g = $('#gate');
  g.classList.toggle('on', !!show);
  if (msg !== undefined) gateMsg(msg);
}
function gateMsg(t) { $('#gateMsg').textContent = t || ''; }

function loadMarket() {
  fetch('data/market.json', { cache: 'no-cache' })
    .then(r => r.ok ? r.json() : null)
    .then(j => { if (j && j.saham) { MKJ = j; if (ST) rerender(); } })
    .catch(() => {});
}

function listen() {
  const tm = setTimeout(() => { if (!ready) setSync('Koneksi lambat, memakai data di perangkat'); }, 10000);
  unsub = db.collection(COL).onSnapshot(snap => {
    clearTimeout(tm);
    const fc = snap.metadata && snap.metadata.fromCache;
    if (fc && !snap.docs.length) return;
    let st = null; const mo = {};
    for (const d of snap.docs) {
      if (d.id === 'state') st = d.data();
      else if (d.id === 'market') { if (!pending.market) MK = JSON.parse(JSON.stringify(d.data())); }
      else if (d.id.startsWith('m-')) mo[d.id.slice(2)] = d.data();
    }
    if (!pending.state && st) ST = JSON.parse(JSON.stringify(st));
    for (const k in mo) if (!pending['m-' + k]) MO[k] = fixMonth(JSON.parse(JSON.stringify(mo[k])));
    if (!ST) ST = blankState();
    fixState();
    const was = ready; ready = !fc;
    setSync(fc ? 'Offline, memakai data di perangkat' : 'Tersinkron');
    cache(); pickCur();
    was ? rerender() : render();
  }, err => {
    clearTimeout(tm);
    if (err && err.code === 'permission-denied') {
      gate(true, `Email ${user ? user.email : ''} belum diizinkan membuka data ini. Tambahkan email ini di aturan Firestore (lihat README), lalu muat ulang.`);
    } else {
      setSync('Gagal memuat online, memakai data di perangkat');
      if (!ST) ST = blankState();
      render();
    }
  });
}

render();
loadMarket();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

if (!configured) {
  setSync('Mode lokal: Firebase belum diatur');
  if (!ST) ST = blankState();
  render();
} else {
  firebase.initializeApp(FB);
  auth = firebase.auth();
  const fs = firebase.firestore();
  fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  auth.getRedirectResult().catch(e => gateMsg('Login gagal: ' + (e.message || e.code)));
  auth.onAuthStateChanged(u => {
    user = u;
    if (unsub) { unsub(); unsub = null; }
    if (!u) { db = null; ready = false; gate(true, ''); setSync('Belum login'); return; }
    gate(false);
    db = fs;
    setSync('Menyambungkan...');
    listen();
  });
}
