/* Interaksi: edit isian, tombol, modal, impor/ekspor, login */
function step(o,s){if(s.includes('#')){const[a,id]=s.split('#');return(o[a]||[]).find(x=>String(x.id)===id)}return o[s]}
function setPath(path,val){const seg=path.split('.');if(seg[0]==='mk'){if(!MK)MK={};if(!MK.rates)MK.rates={...MKT()};let o=MK;for(let i=1;i<seg.length-1;i++){if(!o[seg[i]])o[seg[i]]={};o=o[seg[i]]}o[seg.at(-1)]=val;dirty('market');return}const isM=seg[0]==='m';let o=isM?curM():ST;for(let i=isM?1:0;i<seg.length-1;i++){o=step(o,seg[i]);if(!o)return}o[seg.at(-1)]=val;dirty(isM?'m-'+CUR:'state')}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.k==='money'){const v=num(t.value);t.value=v?v.toLocaleString('id-ID'):''}
 if(t.dataset.a==='split'){const k=t.dataset.x,v=+t.value,sp=ST.split;sp[k]=v;const others=['istri','suami','darurat'].filter(x=>x!==k);const adj=k==='darurat'?'istri':'darurat';const other=others.find(x=>x!==adj);sp[adj]=clamp(100-v-sp[other],0,100);if(v+sp[other]>100)sp[other]=100-v;t.closest('.split').querySelectorAll('label').forEach(l=>{const r=l.querySelector('input');r.value=sp[r.dataset.x];l.querySelector('b').textContent=sp[r.dataset.x]+'%'})}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='asJ'){asToggle();return}if(t.id==='impF'){importFile(t.files&&t.files[0]);t.value='';return}if(t.dataset.a==='split'){dirty('state');render();return}const p=t.dataset.p;if(!p)return;const k=t.dataset.k;setPath(p,k==='money'?num(t.value):k==='dec'?dec(t.value):t.value);rerender()});
function modal(html){$('#sheet').innerHTML=html;$('#ov').classList.add('on');const f=$('#sheet').querySelector('input,select,textarea,button');f&&f.focus()}
const close=()=>$('#ov').classList.remove('on');
function asToggle(){const j=$('#asJ');if(!j)return;const q=!!QTY[j.value];document.querySelectorAll('.q-only').forEach(e=>e.style.display=q?'':'none');document.querySelectorAll('.v-only').forEach(e=>e.style.display=q?'none':'')}
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')close()});
addEventListener('keydown',e=>{if(e.key==='Escape')close()});
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2600)}
function ask(msg,ok){return new Promise(res=>{modal(`<h3>${esc(msg)}</h3><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" id="qN">Batal</button><button class="btn pri" id="qY">${esc(ok)}</button></div>`);$('#qN').onclick=()=>{close();res(false)};$('#qY').onclick=()=>{close();res(true)}})}
const todayStr=()=>`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;

const ACT={
 mprev:()=>{CUR=mshift(CUR,-1);render()},mnext:()=>{CUR=mshift(CUR,1);render()},
 clone:k=>{const src=JSON.parse(JSON.stringify(MO[k]));MO[CUR]=fixMonth({income:src.income,tabungan:src.tabungan,cicilan:src.cicilan,kebutuhan:src.kebutuhan,spend:[],paid:{},foodBal:null,foodDate:'',missions:{},transfers:{}});dirty('m-'+CUR);toast(mlab(CUR)+' dibuat, silakan sesuaikan angkanya');render()},
 newblank:()=>{MO[CUR]=blankMonth();dirty('m-'+CUR);location.hash='#budget';render()},
 add:l=>{const m=curM();m[l].push(l==='income'?{id:uid(),n:'Pemasukan lain',a:0}:{id:uid(),n:'Pos baru',a:0,t:l==='cicilan'?'utang':'harian',note:''});dirty('m-'+CUR);render()},
 del:x=>{const[l,id]=x.split('|');const m=curM();m[l]=m[l].filter(i=>i.id!==id);dirty('m-'+CUR);render()},
 paid:id=>{const m=curM();m.paid[id]=!m.paid[id];dirty('m-'+CUR);render()},
 trf:id=>{const m=curM();m.transfers[id]=!m.transfers[id];dirty('m-'+CUR);render()},
 mission:id=>{const m=curM();m.missions[id]=!m.missions[id];dirty('m-'+CUR);if(m.missions[id])toast('Misi selesai, mantap!');render()},
 tabpct:p=>{const m=curM();m.tabungan=roundTo(calc(m).inc*+p,10000);dirty('m-'+CUR);render()},
 split:()=>{},
 acct:v=>{ST.acct=v;dirty('state');render()},
 adv:x=>{const[k,v]=x.split('|');ST.adv[k]=k==='months'?+v:v;dirty('state');render()},
 advb:k=>{ST.adv[k]=!ST.adv[k];dirty('state');render()},
 want:k=>{ST.wf.want[k]=!ST.wf.want[k];dirty('state');render()},
 trip:n=>{ST.wf.trip=+n;dirty('state');render()},
 adddebt:()=>{ST.debts.push({id:uid(),n:'Utang baru',bal:0,rate:2});dirty('state');render()},
 deldebt:id=>{ST.debts=ST.debts.filter(d=>d.id!==id);dirty('state');render()},
 paydebt:async()=>{const c=calc(curM());if(!await ask(`Kurangi sisa utang sebesar ${rp(c.kons)} (bayar bulan ini, termasuk bunga)?`,'Ya, catat'))return;let p=c.kons;for(const d of [...ST.debts].sort((a,b)=>b.rate-a.rate)){const i=d.bal*d.rate/100,need=d.bal+i,use=Math.min(p,need);d.bal=Math.max(0,Math.round(need-use));p-=use;if(p<=0)break}dirty('state');toast('Pembayaran utang dicatat');render()},
 addgoal:()=>{ST.goals.push({id:uid(),n:'Target baru',target:0,saved:0,date:''});dirty('state');toast('Target baru ditambahkan, ketuk namanya untuk mengganti');render()},
 delgoal:id=>{ST.goals=ST.goals.filter(g=>g.id!==id);dirty('state');render()},
 addwish:()=>{ST.wish.push({id:uid(),n:'Barang baru',link:'',price:0,done:false});dirty('state');render()},
 delwish:id=>{ST.wish=ST.wish.filter(w=>w.id!==id);dirty('state');render()},
 wishdone:id=>{const w=ST.wish.find(x=>x.id===id);w.done=!w.done;dirty('state');if(ST.wish.every(x=>x.done))toast('Semua perabot rumah baru sudah lengkap!');render()},
 applywf:async()=>{const parts=windfall(ST.wf);if(!await ask(`Tambahkan pembagian ${rp(ST.wf.amt)} ke target tabungan dan kurangi utang?`,'Terapkan'))return;
  for(const p of parts){if(p.k==='utang'){let x=p.a;for(const d of [...ST.debts].sort((a,b)=>b.rate-a.rate)){const u=Math.min(x,d.bal);d.bal-=u;x-=u}}else if(p.k==='darurat')goal('darurat').saved+=p.a;else if(p.k==='rumah')goal('rumah').saved+=p.a;else if(p.k==='liburan'){let g=ST.goals.find(g=>/libur/i.test(g.n));if(!g){g={id:uid(),n:'Liburan keluarga',target:p.a,saved:0,date:''};ST.goals.push(g)}g.saved+=p.a}}
  ST.windfalls.push({d:todayStr(),amt:ST.wf.amt,src:ST.wf.src,parts:parts.map(p=>({n:p.n,a:p.a}))});ST.wf.amt=0;dirty('state');toast('Uang tambahan sudah dibagi ke target');render()},
 spend:()=>{const m=curM();modal(`<h3>Catat pengeluaran</h3><label class="fl">Pos<select class="in" id="spI">${m.kebutuhan.map(i=>`<option value="${i.id}">${esc(i.n)} (sisa ${rps((+i.a||0)-(calc(m).spent[i.id]||0))})</option>`).join('')}<option value="">Lainnya</option></select></label><label class="fl">Jumlah<input class="in money" id="spA" inputmode="numeric" data-k="money" style="font-size:22px;font-weight:800"></label><label class="fl">Catatan<input class="in" id="spN" placeholder="opsional"></label><label class="fl">Tanggal<input class="in" type="date" id="spD" value="${todayStr()}"></label><div class="row" style="justify-content:flex-end"><button class="btn" data-a="close">Batal</button><button class="btn pri" data-a="spendsave">Simpan</button></div>`)},
 spendsave:()=>{const a=num($('#spA').value);if(!a){toast('Isi jumlahnya dulu');return}const m=curM();m.spend.push({id:uid(),d:$('#spD').value||todayStr(),item:$('#spI').value,a,note:$('#spN').value});dirty('m-'+CUR);close();toast('Tercatat '+rp(a));render()},
 delspend:id=>{const m=curM();m.spend=m.spend.filter(s=>s.id!==id);dirty('m-'+CUR);render()},
 food:()=>{const m=curM();modal(`<h3>Sisa saldo uang makan</h3><p class="sub">Cek saldo rekening uang makan sekarang, lalu masukkan di sini.</p><input class="in money" id="fdA" inputmode="numeric" data-k="money" style="font-size:22px;font-weight:800" value="${m.foodBal!=null?(+m.foodBal).toLocaleString('id-ID'):''}"><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="close">Batal</button><button class="btn pri" data-a="foodsave">Simpan</button></div>`)},
 foodsave:()=>{const m=curM();m.foodBal=num($('#fdA').value);m.foodDate=todayStr();dirty('m-'+CUR);close();render()},
 close,
 theme:k=>{try{localStorage.setItem('dompet-tema',k)}catch(e){}if(k==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=k;temaMeta();ACT.settings();render()},
 login:()=>{if(!auth)return;const p=new firebase.auth.GoogleAuthProvider();auth.signInWithPopup(p).catch(e=>{if(['auth/popup-blocked','auth/operation-not-supported-in-environment','auth/cancelled-popup-request'].includes(e.code))auth.signInWithRedirect(p);else if(e.code!=='auth/popup-closed-by-user')gateMsg('Login gagal: '+(e.message||e.code))})},
 logout:async()=>{if(!await ask('Keluar dari akun? Data di perangkat ini dihapus, data online tetap aman.','Keluar'))return;try{localStorage.removeItem(LSK)}catch(e){}ST=null;MO={};MK=null;close();auth&&auth.signOut()},
 export:()=>{const data={app:'dompet-keluarga',versi:1,diekspor:todayStr(),state:ST,months:MO,market:MK};const b=new Blob([JSON.stringify(data,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='dompet-keluarga-cadangan-'+todayStr()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast('File cadangan diunduh')},
 copysum:()=>{const t=$('#sumTxt')?$('#sumTxt').textContent:'';(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Ringkasan disalin')).catch(()=>toast('Tidak bisa menyalin otomatis, blok teksnya lalu salin manual'))},
 settings:()=>{const mk=MKT(),rt=ST.ret;const f=(p,l,v,k='dec')=>`<label class="fl">${l}<input class="in ${k==='money'?'money':''}" inputmode="decimal" data-p="${p}" data-k="${k}" value="${k==='money'?(+v||0).toLocaleString('id-ID'):esc(String(v).replace('.',','))}"></label>`;
  modal(`<h3>Pengaturan</h3><div class="fl" style="margin-top:0">Tema tampilan<div class="tema">${TEMA.map(([k,l,bg,ink])=>`<button data-a="theme" data-x="${k}" class="${temaNow()===k?'on':''}"><i style="background:${k==='auto'?'linear-gradient(135deg,#fff 50%,#0e1116 50%)':bg}"><b style="background:${ink}"></b></i>${l}</button>`).join('')}</div><span class="note">Tersimpan di perangkat ini saja.</span></div><label class="fl">Nama keluarga<input class="in" data-p="nama" value="${esc(ST.nama)}"></label>
  <h4 style="margin:14px 0 2px">Suku bunga & emas Antam</h4><p class="note">Diisi manual saat ada perubahan (BI-Rate dan LPS jarang berubah; emas cek logammulia.com). Harga saham, IHSG, dan kripto sudah otomatis tiap pagi.</p><div class="grid" style="gap:0 10px;grid-template-columns:repeat(2,minmax(0,1fr))">${f('mk.rates.bi','BI-Rate %',mk.bi)}${f('mk.rates.lps','Bunga penjaminan LPS %',mk.lps)}${f('mk.rates.depo','Bunga deposito %',mk.depo)}${f('mk.rates.sbn','Kupon SBN ritel %',mk.sbn)}${f('mk.rates.emas','Harga emas /gr',mk.emas,'money')}${f('mk.rates.emasBb','Buyback emas /gr',mk.emasBb,'money')}</div><label class="fl">Keterangan SBN<input class="in" data-p="market.sbnNote" value="${esc(mk.sbnNote)}"></label><label class="fl">Tanggal data<input class="in" data-p="market.upd" value="${esc(mk.upd)}"></label>
  <h4 style="margin:14px 0 2px">Asumsi imbal hasil per tahun (%)</h4><div class="grid" style="gap:0 10px;grid-template-columns:repeat(2,minmax(0,1fr))">${Object.keys(DEF_RET).map(k=>f('ret.'+k,INS[k].n.split(' (')[0].split(' /')[0],rt[k])).join('')}</div>
  <h4 style="margin:14px 0 6px">Akun</h4><p class="note" style="font-size:14px">${user?`Masuk sebagai <b>${esc(user.email)}</b>.`:'Mode lokal (belum login).'}</p>${user?'<button class="btn sm" data-a="logout">Keluar</button>':''}
  <h4 style="margin:14px 0 6px">Cadangan data</h4><p class="note" style="font-size:14px">Ekspor untuk menyimpan cadangan di laptop. Impor untuk memulihkan cadangan atau memasukkan file data awal.</p><div class="row"><button class="btn sm" data-a="export">Ekspor data (.json)</button><label class="btn sm" style="cursor:pointer">Impor data<input type="file" id="impF" accept=".json,application/json" style="display:none"></label></div>
  <h4 style="margin:14px 0 6px">Pasang di HP</h4><p class="note" style="font-size:14px">Buka alamat aplikasi di Chrome HP, ketuk menu titik tiga, pilih "Instal aplikasi" atau "Tambahkan ke layar utama". Login dengan akun Google yang sama supaya datanya ikut.</p>
  <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn pri" data-a="close">Selesai</button></div>`)},
 asset:id=>{const a=(ST.assets||[]).find(x=>x.id===id)||{id:'',jenis:'tab',n:'',kode:'',qty:0,harga:0,nilai:0,modal:0,tujuan:'umum'};const f=(i,l,v,ph='')=>`<label class="fl">${l}<input class="in money" inputmode="decimal" id="${i}" value="${v?(+v).toLocaleString('id-ID'):''}" placeholder="${ph}"></label>`;
  modal(`<h3>${a.id?'Ubah aset':'Aset baru'}</h3><input type="hidden" id="asId" value="${esc(a.id)}"><label class="fl">Jenis<select class="in" id="asJ">${Object.entries(AJ).map(([k,v])=>`<option value="${k}" ${a.jenis===k?'selected':''}>${v}</option>`).join('')}</select></label><label class="fl">Nama<input class="in" id="asN" value="${esc(a.n)}" placeholder="mis. Tabungan darurat, Emas Antam, BBCA"></label>
  <div class="q-only"><label class="fl">Kode (saham atau kripto)<input class="in" id="asK" value="${esc(a.kode)}" placeholder="mis. BBCA, BTC"></label>${f('asQ','Jumlah (lot / keping / gram)',a.qty,'0')}${f('asH','Harga sekarang per lot-lembar/keping/gram (kosongkan = pakai snapshot)',a.harga,'otomatis')}</div><div class="v-only">${f('asV','Nilai sekarang',a.nilai,'0')}</div>${f('asM','Modal total (opsional, untuk hitung untung/rugi)',a.modal,'0')}
  <label class="fl">Untuk target<select class="in" id="asT"><option value="umum">Umum</option>${ST.goals.map(g=>`<option value="${g.id}" ${a.tujuan===g.id?'selected':''}>${esc(g.n)}</option>`).join('')}</select></label><div class="row" style="justify-content:space-between;margin-top:12px">${a.id?`<button class="btn" data-a="assetdel" data-x="${a.id}">Hapus</button>`:'<span></span>'}<div class="row"><button class="btn" data-a="close">Batal</button><button class="btn pri" data-a="assetsave">Simpan</button></div></div>`);asToggle()},
 assetsave:()=>{const id=$('#asId').value||uid(),j=$('#asJ').value,o={id,jenis:j,n:$('#asN').value||AJ[j],kode:($('#asK').value||'').toUpperCase().trim(),qty:dec(String($('#asQ').value).replace(/\./g,'')),harga:num($('#asH').value),nilai:num($('#asV').value),modal:num($('#asM').value),tujuan:$('#asT').value};if(!ST.assets)ST.assets=[];const i=ST.assets.findIndex(x=>x.id===id);if(i>=0)ST.assets[i]=o;else ST.assets.push(o);dirty('state');close();toast('Aset tersimpan');render()},
 assetdel:id=>{ST.assets=ST.assets.filter(x=>x.id!==id);dirty('state');close();render()},
 syncgoals:()=>{for(const g of ST.goals){const L=(ST.assets||[]).filter(a=>a.tujuan===g.id);if(L.length)g.saved=Math.round(sum(L,aVal))}dirty('state');toast('Saldo target disamakan dengan aset');render()},
 savenw:()=>{const n=nw();curM().nw={aset:Math.round(n.as),utang:Math.round(n.kpr+n.dbt),bersih:Math.round(n.bersih)};dirty('m-'+CUR);toast('Posisi kekayaan '+mlab(CUR)+' tersimpan');render()},
 addkpr:()=>{if(!ST.kpr)ST.kpr=[];ST.kpr.push({id:uid(),n:'KPR',sisa:0,bunga:0,tenor:0});dirty('state');render()},
 delkpr:id=>{ST.kpr=ST.kpr.filter(k=>k.id!==id);dirty('state');render()},
 kprfrom:()=>{ST.kpr=(curM().cicilan||[]).filter(x=>x.t==='utang'&&x.a>0).map(x=>({id:uid(),n:x.n,sisa:0,bunga:0,tenor:0}));dirty('state');toast('Isi sisa pokok, bunga, dan sisa bulannya');render()},
 kprpick:id=>{const k=ST.kpr.find(x=>x.id===id);if(!k)return;ST.sim={...ST.sim,ks:+k.sisa||0,kb:+k.bunga||0,kn:+k.tenor||0};dirty('state');render()},
 rq:x=>{const[i,v]=x.split('|');ST.rq={...ST.rq,[i]:+v};if(RQ.every((_,j)=>ST.rq[j])){const sc=sum(RQ.map((_,j)=>({a:ST.rq[j]})));ST.risk=sc<=8?'konservatif':sc<=12?'moderat':'agresif';ST.adv.risk=ST.risk;toast('Profil risiko: '+ST.risk)}dirty('state');render()},
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.tagName==='INPUT'&&b.type==='range')return;const f=ACT[b.dataset.a];if(f){if(b.tagName!=='INPUT')e.preventDefault();f(b.dataset.x)}});


async function importFile(file){if(!file)return;let d;try{d=JSON.parse(await file.text())}catch(e){toast('File tidak bisa dibaca');return}
 if(!d||!d.state||typeof d.state!=='object'){toast('Format file tidak dikenali');return}
 const ks=Object.keys(d.months||{});if(!await ask(`Impor data dari file ini (${ks.length} bulan)? Data yang sama di aplikasi akan ditimpa.`,'Impor'))return;
 ST=d.state;fixState();dirty('state');for(const k of ks){MO[k]=fixMonth(d.months[k]);dirty('m-'+k)}if(d.market){MK=d.market;dirty('market')}
 CUR=ks.includes(TODAYK)?TODAYK:(ks.sort().pop()||CUR);close();toast('Data berhasil diimpor');render()}
function sumText(an){const c=an.c;return `Dompet Keluarga ${mlab(CUR)}\nPemasukan ${rp(c.inc)}\nCicilan ${rp(c.cic)} · Kebutuhan ${rp(c.keb)}\nSisa dibagi ${rp(c.sisa)} (Istri ${rp(c.istri)}, Suami ${rp(c.suami)}, Darurat ${rp(c.darurat)})\nSkor ${an.score}/100 (${an.lv[1]})\n\nSaran utama:\n${an.tips.filter(t=>t.l!=='good').slice(0,4).map((t,i)=>(i+1)+'. '+t.t).join('\n')}`}

/* Tema tampilan */
const TEMA=[['auto','Otomatis','#fff','#0e1116'],['light','Terang','#ffffff','#0f1115'],['dark','Gelap','#0e1116','#eef1f5'],['laut','Biru laut','#eef6ff','#0b2545'],['hijau','Hijau daun','#f0f8f1','#12301c'],['pink','Pink lembut','#fff3f6','#3d0f1f'],['krem','Krem kopi','#faf6ef','#2e2116'],['navy','Biru malam','#0b1730','#eaf1ff'],['ungu','Ungu malam','#170f28','#f2edff'],['hutan','Hijau hutan','#0b1a13','#e8f5ee']];
function temaNow(){try{return localStorage.getItem('dompet-tema')||'auto'}catch(e){return 'auto'}}
function temaMeta(){const m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.body).backgroundColor}
temaMeta();
