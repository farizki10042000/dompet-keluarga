/* Fungsi bantu: format rupiah, tanggal, angka */
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sum=(a,f=x=>x.a)=>(a||[]).reduce((s,x)=>s+(+f(x)||0),0);
const rp=n=>(n<0?'-':'')+'Rp'+Math.round(Math.abs(n||0)).toLocaleString('id-ID');
const rps=n=>{const a=Math.abs(n||0);let s;if(a>=1e9)s=(+(a/1e9).toFixed(2)).toLocaleString('id-ID')+' M';else if(a>=1e6)s=(+(a/1e6).toFixed(2)).toLocaleString('id-ID')+' jt';else if(a>=1e3)s=Math.round(a/1e3).toLocaleString('id-ID')+' rb';else s=Math.round(a)+'';return(n<0?'-':'')+'Rp'+s};
const pc=x=>(+(x*100).toFixed(1)).toLocaleString('id-ID')+'%';
const num=s=>+String(s).replace(/[^\d-]/g,'')||0;
const dec=s=>+String(s).replace(',','.')||0;
const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const now=new Date();
const mkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
const TODAYK=mkey(now);
const mlab=k=>{const[y,m]=k.split('-');return BLN[+m-1]+' '+y};
const mshift=(k,n)=>{const[y,m]=k.split('-').map(Number);return mkey(new Date(y,m-1+n,1))};
const dim=k=>{const[y,m]=k.split('-').map(Number);return new Date(y,m,0).getDate()};
const tglID=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?(+m[3])+' '+BLN[+m[2]-1]+' '+m[1]:s};
const roundTo=(x,s)=>Math.round(x/s)*s;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

