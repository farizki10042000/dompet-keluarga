/* Penyimpanan: nilai awal, cache perangkat, dan sinkron ke Firebase Firestore */
const DEF_MARKET={bi:6.00,biNote:'Naik 25 bps di RDG 17-18 Nov 2026',lps:4.25,lpsNote:'Bank umum, berlaku 1 Des 2026 s/d 31 Jan 2027',depo:4.00,emas:2540000,emasBb:2259000,emasPeak:2859000,emasPeakLbl:'Mei 2026',emasDate:'6 Des 2026',sbn:6.95,sbnNote:'ST017 kupon 6,95% (2 thn) dan 7,05% (4 thn), penawaran sudah tutup awal Des 2026. Seri SBN ritel berikutnya terbit 2027.',upd:'Des 2026'};
const DEF_RET={tab:2.5,rdpu:4.75,depo:4.0,sbn:6.95,rdobl:6.5,emas:7,saham:10,kripto:12};
const TYPES={utang:'Cicilan utang (KPR/kendaraan)',konsumtif:'CC / Paylater',tagihan:'Tagihan rutin',harian:'Kebutuhan harian',tabungan:'Tabungan / arisan'};
const blankState=()=>({nama:'Keluarga Kita',split:{istri:75,suami:20,darurat:5},debts:[],goals:[{id:'darurat',n:'Dana Darurat',target:0,saved:0,date:'',auto:true},{id:'rumah',n:'Perabot Rumah Baru',target:0,saved:0,date:'',auto:true}],wish:[],market:{...DEF_MARKET},ret:{...DEF_RET},risk:'moderat',acct:'ideal',assets:[],kpr:[],rq:{},sim:{},adv:{amt:0,goal:'umum',months:12,risk:'moderat',crypto:false,payDebt:true,fillDar:true},wf:{amt:0,src:'Bonus',trip:6,want:{liburan:true,investasi:true}},windfalls:[]});
const blankMonth=()=>({income:[{id:uid(),n:'Gaji',a:0}],tabungan:0,cicilan:[],kebutuhan:[],spend:[],paid:{},foodBal:null,foodDate:'',missions:{},transfers:{}});

const COL=(window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.collection)||'dompet';
let ST=null,MO={},CUR=TODAYK,VIEW='beranda',db=null,ready=false,firstAnim=true;
const LSK='dompet-keluarga-cache-v1';
try{const c=JSON.parse(localStorage.getItem(LSK)||'null');if(c&&c.ST){ST=c.ST;MO=c.MO||{};window.__mk=c.MK||null}}catch(e){}
function fixState(){if(!ST)return;const b=blankState();for(const k in b)if(ST[k]===undefined)ST[k]=b[k];if(!ST.sim)ST.sim={};if(!ST.rq)ST.rq={};ST.market={...DEF_MARKET,...ST.market};ST.ret={...DEF_RET,...ST.ret};ST.adv={...b.adv,...ST.adv};ST.wf={...b.wf,...ST.wf};for(const g of b.goals)if(!ST.goals.find(x=>x.id===g.id))ST.goals.unshift(g)}
function fixMonth(m){const b=blankMonth();for(const k in b)if(m[k]===undefined)m[k]=b[k];return m}
fixState();for(const k in MO)fixMonth(MO[k]);
const months=()=>Object.keys(MO).sort();
function pickCur(){if(MO[CUR])return;if(MO[TODAYK]){CUR=TODAYK;return}const ks=months();if(ks.length)CUR=ks.filter(k=>k<=TODAYK).pop()||ks[ks.length-1]}
pickCur();
const curM=()=>MO[CUR];
const goal=id=>ST.goals.find(g=>g.id===id)||{saved:0,target:0};

const pending={},timers={};
function cache(){try{localStorage.setItem(LSK,JSON.stringify({ST,MO,MK}))}catch(e){}}
function dirty(docId){pending[docId]=true;cache();clearTimeout(timers[docId]);timers[docId]=setTimeout(()=>flush(docId),650)}
async function flush(docId){if(!db){delete pending[docId];return}const data=docId==='state'?ST:docId==='market'?MK:MO[docId.slice(2)];if(!data){delete pending[docId];return}
 setSync('Menyimpan...');try{await db.collection(COL).doc(docId).set(JSON.parse(JSON.stringify(data)));setSync('Tersimpan online')}catch(e){setSync('Gagal simpan online, tersimpan di perangkat')}delete pending[docId]}
const setSync=t=>{$('#sync').textContent=t};

