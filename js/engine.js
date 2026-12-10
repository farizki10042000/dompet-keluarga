/* Mesin hitung: pembagian gaji, skor kesehatan, saran otomatis, misi, lencana */
function calc(m){
 const sp=ST.split,inc=sum(m.income),all=[...m.cicilan,...m.kebutuhan],byT=t=>sum(all.filter(x=>x.t===t));
 const cic=sum(m.cicilan),keb=sum(m.kebutuhan),tab=+m.tabungan||0,sisa=inc-cic-keb-tab,pos=Math.max(0,sisa);
 const spent={};(m.spend||[]).forEach(s=>spent[s.item]=(spent[s.item]||0)+(+s.a||0));
 return{inc,cic,keb,tab,sisa,pos,istri:pos*sp.istri/100,suami:pos*sp.suami/100,darurat:pos*sp.darurat/100,utang:byT('utang'),kons:byT('konsumtif'),tagihan:byT('tagihan'),harian:byT('harian'),tabItems:byT('tabungan'),spent,spentTot:sum(m.spend)};
}
function rumahLeft(){const w=ST.wish.filter(x=>!x.done);return{n:w.length,tot:sum(w,x=>x.price),noPrice:w.filter(x=>!x.price).length}}
function goalTarget(g,an){if(g.id==='darurat'&&g.auto)return an?an.darTarget:0;if(g.id==='rumah'&&g.auto)return rumahLeft().tot;return +g.target||0}
function dayInfo(k){const d=dim(k);if(k===TODAYK){const t=now.getDate();return{d,elapsed:t/d,left:d-t+1,isCur:true}}return k<TODAYK?{d,elapsed:1,left:0}:{d,elapsed:0,left:d}}
const LEVELS=[[80,'Prima','ok'],[60,'Sehat','ok'],[40,'Cukup','warn'],[20,'Waspada','warn'],[0,'Kritis','bad']];
function A(k=CUR){
 const m=MO[k],c=calc(m),inc=c.inc||1,di=dayInfo(k);
 const debt=sum(ST.debts,d=>d.bal),wrate=debt?sum(ST.debts,d=>d.bal*d.rate)/debt:0;
 const ess=c.cic+c.keb,essAfter=Math.max(ess-c.kons,1);
 const darSaved=+goal('darurat').saved||0,darTarget=roundTo(essAfter*6,100000),cover=darSaved/essAfter,darGap=Math.max(0,darTarget-darSaved);
 const dsr=(c.utang+c.kons)/inc,dsrAfter=c.utang/inc,sr=(c.tab+c.darurat+c.tabItems)/inc,sisaP=c.sisa/inc,consR=debt/inc;
 let pm=0,interest=0;if(debt>0&&c.kons>0){let b=debt;while(b>0.5&&pm<600){const i=b*wrate/100;if(c.kons<=i){pm=Infinity;break}interest+=i;b=b+i-c.kons;pm++}}else if(debt>0)pm=Infinity;
 const L=(v,steps,low)=>{for(const[t,s]of steps)if(low?v<=t:v>=t)return s;return steps.at(-1)[2]??0};
 const comps=[
  {n:'Beban cicilan & utang',v:pc(dsr),ideal:'sehat di bawah 30%',max:25,s:dsr<=.30?25:dsr<=.35?20:dsr<=.40?14:dsr<=.50?8:3},
  {n:'Porsi menabung',v:pc(sr),ideal:'ideal 10 s/d 20%',max:25,s:sr>=.2?25:sr>=.1?18:sr>=.05?10:sr>=.01?5:0},
  {n:'Dana darurat',v:(+cover.toFixed(1)).toLocaleString('id-ID')+' bln',ideal:'target 6 bulan pengeluaran',max:20,s:cover>=6?20:cover>=3?14:cover>=1?7:cover>0?3:0},
  {n:'Utang konsumtif',v:pc(consR),ideal:'idealnya 0 (CC & paylater)',max:15,s:debt<=0?15:consR<=.1?11:consR<=.3?6:2},
  {n:'Ruang napas',v:pc(Math.max(sisaP,0)),ideal:'sisa bebas di atas 10%',max:15,s:sisaP>=.2?15:sisaP>=.1?10:sisaP>=.05?6:sisaP>0?3:0}];
 const score=sum(comps,x=>x.s),lv=LEVELS.find(l=>score>=l[0]);
 const tips=[];const T=(l,t,d,g)=>tips.push({l,t,d,g});
 if(c.inc<=0)T('warn','Isi pemasukan dulu','Masukkan gaji atau total pendapatan di tab Bagi gaji supaya analisa bisa dihitung.');
 if(c.sisa<0)T('bad',`Defisit ${rps(-c.sisa)} bulan ini`,`Cicilan, kebutuhan dan tabungan melebihi pemasukan. Kurangi pos yang paling fleksibel (makan di luar, belanja rumah) atau tunda tabungan tetap sampai seimbang.`);
 if(debt>0){if(pm===Infinity)T('bad',`Utang konsumtif ${rps(debt)} tidak akan lunas`,c.kons>0?`Pembayaran ${rps(c.kons)}/bln lebih kecil dari bunganya. Naikkan pembayaran atau lunasi dengan uang tambahan.`:`Belum ada pos pembayaran CC/paylater di daftar kebutuhan. Tambahkan dengan jenis "CC / Paylater".`);
  else T('warn',`CC & paylater lunas sekitar ${pm} bulan lagi`,`Sisa utang ${rps(debt)} dengan cicilan ${rps(c.kons)}/bln (perkiraan bunga ${rps(interest)}). Setelah lunas, ${rps(c.kons)} per bulan jadi bebas: langsung alihkan ke Dana Darurat dan jangan dipakai paylater lagi.`,'+'+(15-comps[3].s)+' poin saat lunas')}
 if(dsr>.35)T(dsr>.5?'bad':'warn',`Cicilan menyerap ${pc(dsr)} pemasukan`,`Batas aman 30 s/d 35%. Tunda cicilan baru apa pun (termasuk paylater dan kartu kredit).${c.kons>0?` Setelah CC & paylater lunas, rasionya turun ke ${pc(dsrAfter)}.`:''}${dsrAfter>.35?' Karena ada dua KPR, jika salah satu rumah belum ditempati, menyewakannya bisa menambah pemasukan dan menurunkan beban.':''}`);
 if(cover<3){const per=c.darurat,mm=per>0?Math.ceil(darGap/per):Infinity,per2=per+c.kons,mm2=per2>0?Math.ceil(darGap/per2):Infinity;
  T(cover<1?'bad':'warn',`Dana darurat baru ${(+cover.toFixed(1)).toLocaleString('id-ID')} bulan`,`Target 6 bulan pengeluaran wajib = ${rps(darTarget)}. Dengan alokasi ${rps(per)}/bln butuh ${mm===Infinity?'waktu tak terbatas':mm>120?'lebih dari 10 tahun ('+mm.toLocaleString('id-ID')+' bulan)':mm+' bulan'}${c.kons>0&&debt>0?`; kalau cicilan CC yang sudah lunas ikut dialihkan, jadi sekitar ${mm2} bulan`:''}. Bonus, THR, dan uang tambahan paling cepat menutup celah ini.`,'+'+(14-comps[2].s>0?14-comps[2].s:0)+' poin saat cukup 3 bulan')}
 if(sr<.1&&c.inc>0)T('warn',`Porsi menabung baru ${pc(sr)}`,`Ideal 10 s/d 20%. Pakai prinsip "bayar diri sendiri dulu": isi kolom Tabungan sebelum pembagian, walau kecil (misalnya ${rps(roundTo(c.inc*.05,50000))} atau 5%). Lebih baik konsisten kecil daripada menunggu sisa.`);
 for(const it of [...m.cicilan,...m.kebutuhan]){const mt=/normal\s*([\d.,]+)\s*(rb|ribu|k|jt|juta)?/i.exec(it.note||'');if(!mt||!it.a)continue;let v=+mt[1].replace(/[.,]/g,'');const u=(mt[2]||'').toLowerCase();if(u==='rb'||u==='ribu'||u==='k')v*=1e3;else if(u==='jt'||u==='juta')v*=1e6;else if(v<10000)v*=1e3;
  if(it.a>v*1.1)T('info',`${it.n}: ${rps(it.a)}, biasanya ${rps(v)}`,`Kalau kembali normal, ada ${rps(it.a-v)}/bln (${rps((it.a-v)*12)}/thn) yang bisa masuk tabungan.`);
  else if(it.a<v*.9)T('info',`${it.n} dianggarkan di bawah biasanya`,`Biasanya ${rps(v)}, dianggarkan ${rps(it.a)}. Hati-hati kebobolan; siapkan selisihnya dari pos fleksibel.`)}
 const big=[...m.kebutuhan].filter(x=>x.t==='harian').sort((a,b)=>b.a-a.a)[0];
 if(big&&big.a/inc>.22)T('info',`${big.n} = ${pc(big.a/inc)} pemasukan`,`Pos terbesar. Hemat 10% (masak sendiri lebih sering, bawa bekal, belanja mingguan dengan daftar) = ${rps(big.a*.1)}/bln atau ${rps(big.a*1.2)}/thn.`);
 let food=null;const fi=m.kebutuhan.find(x=>/makan/i.test(x.n));
 if(fi&&m.foodBal!=null&&di.isCur){const plan=fi.a/di.d,per=m.foodBal/Math.max(1,di.left);food={plan,per,bal:m.foodBal,left:di.left,item:fi};
  if(per<plan*.9)T('warn',`Uang makan tinggal ${rps(per)}/hari`,`Rencana ${rps(plan)}/hari, sisa ${rps(m.foodBal)} untuk ${di.left} hari (termasuk hari ini). Hemat sekitar ${rps(plan-per)}/hari atau siapkan tambahan ${rps((plan-per)*di.left)}.`);
  else T('good',`Uang makan aman: ${rps(per)}/hari`,`Di atas rencana ${rps(plan)}/hari. Kelebihan akhir bulan bisa langsung ditabung.`)}
 for(const it of m.kebutuhan){const s=c.spent[it.id]||0;if(!s||!it.a||!di.elapsed)continue;const exp=it.a*di.elapsed;if(s>it.a)T('bad',`${it.n} sudah lewat anggaran`,`Terpakai ${rps(s)} dari ${rps(it.a)}.`);else if(s>exp*1.2&&di.elapsed<1)T('warn',`${it.n} terlalu cepat habis`,`Terpakai ${rps(s)} (${pc(s/it.a)}) padahal bulan baru berjalan ${pc(di.elapsed)}.`)}
 const rl=rumahLeft();if(rl.n)T('info',`Perabot rumah baru: ${rl.n} barang lagi`,`Sekitar ${rps(rl.tot)}${rl.noPrice?` (${rl.noPrice} barang belum ada harga)`:''}. Beli bertahap secara tunai dari kantong tabungan, bukan paylater.`);
 if(c.sisa>0&&c.inc>0)T('good',`Masih ada sisa ${rps(c.sisa)} setelah kewajiban`,`Dibagi ke Istri ${rps(c.istri)}, Suami ${rps(c.suami)}, Darurat ${rps(c.darurat)} sesuai aturan ${ST.split.istri}/${ST.split.suami}/${ST.split.darurat}.`);
 if(debt<=0)T('good','Bebas utang konsumtif','Pertahankan: belanja pakai uang yang sudah ada, bukan paylater.');
 const ord={bad:0,warn:1,info:2,good:3};tips.sort((a,b)=>ord[a.l]-ord[b.l]);
 const locked=c.inc?(c.cic+c.keb)/inc:0;
 let title=c.inc<=0?'Isi pemasukan bulan ini untuk mulai':c.sisa<0?`${mlab(k).split(' ')[0]}: defisit ${rps(-c.sisa)}, perlu dirapikan`:`${pc(locked)} gaji sudah terkunci, sisa bebas ${rps(c.sisa)}`;
 const kes=c.inc<=0?'Belum ada pemasukan untuk bulan ini.':`Per ${di.isCur?now.getDate()+' '+BLN[now.getMonth()]:mlab(k)}, keuangan keluarga ada di level ${lv[1]} (skor ${score}/100). Dari pemasukan ${rps(c.inc)}, ${pc(locked)} sudah terpakai untuk cicilan dan kebutuhan${c.sisa>=0?`, sehingga ruang bebas tinggal ${rps(c.sisa)}`:`, bahkan defisit ${rps(-c.sisa)}`}.${debt>0&&pm!==Infinity?` Kabar baiknya, CC & paylater ${rps(debt)} lunas sekitar ${pm} bulan lagi; setelah itu ${rps(c.kons)}/bln bisa dialihkan ke dana darurat.`:''}${cover<3?` Prioritas utama: membangun dana darurat menuju ${rps(darTarget)}.`:''}`;
 return{m,c,k,di,debt,wrate,ess,essAfter,darSaved,darTarget,cover,darGap,dsr,dsrAfter,sr,sisaP,consR,pm,interest,comps,score,lv,tips,title,kes,food,locked};
}
function missions(an){const m=an.m,c=an.c,L=[{id:'nopl',t:'Tidak menambah belanja paylater / CC baru',xp:30},{id:'catat',t:'Catat pengeluaran minimal 15 kali',xp:25,auto:(m.spend||[]).length>=15,prog:`${(m.spend||[]).length}/15`}];
 if(c.darurat>0)L.push({id:'dar',t:`Pindahkan ${rps(c.darurat)} ke rekening Dana Darurat`,xp:25});
 if(m.cicilan.length)L.push({id:'paid',t:'Semua cicilan dibayar tepat waktu',xp:20,auto:m.cicilan.filter(x=>x.a>0).every(x=>m.paid[x.id])});
 L.push({id:'food',t:'Perbarui saldo uang makan minimal seminggu sekali',xp:15});
 if(c.tab<=0)L.push({id:'tab',t:'Isi kolom Tabungan walau kecil, sebelum pembagian',xp:25,auto:c.tab>0});
 return L.map(x=>({...x,done:x.auto!==undefined?x.auto:!!m.missions[x.id]}))}
function xpTotal(){let t=0;for(const k of months()){const an=A(k);t+=sum(missions(an).filter(x=>x.done),x=>x.xp)}return t}
function badges(an){const n=months().length;return[['Bebas paylater',an.debt<=0],['Darurat 1 bulan',an.cover>=1],['Darurat 3 bulan',an.cover>=3],['Rajin mencatat',(an.m.spend||[]).length>=15],['Penabung',an.c.tab>0],['Konsisten 3 bulan',n>=3],['Rumah siap',ST.wish.length>0&&ST.wish.every(x=>x.done)]]}

