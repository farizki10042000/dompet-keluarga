const tipHTML=t=>`<li class="li tip"><span class="dot ${t.l==='good'?'ok':t.l==='bad'?'bad':t.l==='warn'?'warn':'mut'}"></span><div><b>${esc(t.t)}</b><p>${esc(t.d)}</p>${t.g?`<span class="gain">${esc(t.g)}</span>`:''}</div></li>`;
function routeHTML(score){const st=[[0,'Kritis'],[20,'Waspada'],[40,'Cukup'],[60,'Sehat'],[80,'Prima']];return `<div class="route"><div class="ln"></div>${st.map(([v,l])=>`<div class="s" style="left:${v+2}%"><span>${l}</span></div>`).join('')}<div class="tr" style="left:${clamp(score+2,2,98)}%"><i>${score}</i></div></div>`}
function noMonth(){const ks=months(),prev=ks.filter(k=>k<CUR).pop()||ks.at(-1);return `<div class="card soft empty"><h2 style="color:var(--ink);margin-bottom:8px">${mlab(CUR)} belum diisi</h2><p>Buat bulan ini dengan menyalin pos-pos dari ${prev?mlab(prev):'awal'}, lalu sesuaikan angkanya.</p><div class="row" style="justify-content:center;margin-top:10px">${prev?`<button class="btn pri" data-a="clone" data-x="${prev}">Salin dari ${mlab(prev)}</button>`:''}<button class="btn" data-a="newblank">Mulai kosong</button></div><p style="margin-top:12px">Punya file cadangan atau data awal? <button class="btn sm" data-a="settings">Impor di Pengaturan</button></p></div>`}

const chipsNav=(list,cur)=>`<div class="chips" style="margin:14px 0">${list.map(([h,l])=>`<a class="chip ${cur===h?'on':''}" href="#${h}">${l}</a>`).join('')}</div>`;
const INV_TABS=[['investasi','Portofolio'],['investasi-pasar','Pasar'],['investasi-penasihat','Penasihat'],['investasi-tambahan','Uang tambahan'],['investasi-target','Target & wishlist']];
const ALAT_TABS=[['alat','Rekening'],['alat-simulasi','Simulasi'],['alat-kalender','Kalender tagihan'],['alat-risiko','Profil risiko']];
const sgn=x=>`<span class="${x<0?'bad':'ok'}">${x>0?'+':''}${pc(x)}</span>`;

const insSel=(p,v)=>`<select class="in" data-p="${p}">${Object.keys(INS).map(k=>`<option value="${k}" ${v===k?'selected':''}>${INS[k].n.split(' (')[0]} (${String(ST.ret[k]).replace('.',',')}%/thn)</option>`).join('')}</select>`;
const mIn=(p,v,l)=>`<label class="fl">${l}<input class="in money" inputmode="numeric" data-p="${p}" data-k="money" value="${(+v||0).toLocaleString('id-ID')}"></label>`;
const dIn=(p,v,l)=>`<label class="fl">${l}<input class="in" inputmode="decimal" data-p="${p}" data-k="dec" value="${String(v).replace('.',',')}"></label>`;
