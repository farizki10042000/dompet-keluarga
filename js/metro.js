/* Gambar peta jalur uang (SVG) */
function metroNodes(c){return[
 {n:'Cicilan wajib',a:c.cic,col:'var(--red)'},{n:'Kebutuhan harian',a:c.keb,col:'var(--blue)'},{n:'Tabungan',a:c.tab,col:'var(--deep)'},
 {n:'Istri',a:c.istri,col:'var(--amber)'},{n:'Suami',a:c.suami,col:'var(--orange)'},{n:'Dana darurat',a:c.darurat,col:'var(--green)'}]}
function metroHTML(nodes,src,srcA,id){return `<div class="metro" id="${id}" data-n='${esc(JSON.stringify(nodes))}' data-src="${esc(src)}" data-sa="${srcA}"><svg role="img" aria-label="Peta aliran uang"></svg></div>`}
function drawMetro(el){const nodes=JSON.parse(el.dataset.n),src=el.dataset.src,srcA=+el.dataset.sa,W=el.clientWidth||340,nar=W<520,n=nodes.length,row=nar?52:62,top=46,H=top+n*row+6;el.style.height=H+'px';
 const lw=nar?7:9,x0=nar?10:20,xb=nar?30:Math.min(170,W*.16),yc=top+n*row/2-row/2+row/2,ys=nodes.map((_,i)=>top+row/2+i*row),y0=nodes.map((_,i)=>yc+(i-(n-1)/2)*lw);
 const dyM=Math.max(...ys.map((y,i)=>Math.abs(y-y0[i]))),xs=nar?xb+dyM+14:Math.min(xb+dyM+40,W-230);
 const tot=srcA||sum(nodes);let s='';
 nodes.forEach((d,i)=>{const dy=ys[i]-y0[i],z=!d.a;s+=`<path d="M${x0} ${y0[i]} H${xb} L${xb+Math.abs(dy)} ${ys[i]} H${xs}" fill="none" style="stroke:${d.col}" stroke-width="${lw}" stroke-linejoin="round" stroke-linecap="round" ${z?`stroke-dasharray="1 ${lw*1.6}" opacity=".7"`:''}/>`});
 s+=`<rect x="${x0-7}" y="${y0[0]-lw/2-6}" width="14" height="${n*lw+12}" rx="7" style="fill:var(--st);stroke:var(--ink)" stroke-width="3"/>`;
 s+=`<text x="${x0-6}" y="16" font-size="13" style="fill:var(--mut)" font-weight="600">${esc(src)}</text><text x="${x0-6}" y="34" font-size="${nar?16:18}" font-weight="800" style="fill:var(--ink)">${esc(nar?rps(srcA):rp(srcA))}</text>`;
 nodes.forEach((d,i)=>{const y=ys[i];s+=`<circle cx="${xs}" cy="${y}" r="${lw*.95}" style="fill:var(--st);stroke:${d.a?'var(--ink)':'var(--mut)'}" stroke-width="3"/>`;
  const room=W-xs-lw-12,fs=nar?13:14,mxc=Math.max(6,Math.floor(room/(fs*.56)));let nm=(nar&&d.sn)?d.sn:d.n;if(nm.length>mxc)nm=nm.slice(0,mxc-1)+'…';s+=`<text x="${xs+lw+9}" y="${y-4}" font-size="${fs}" font-weight="600" style="fill:var(--${d.a?'ink':'mut'})">${esc(nm)}</text>`;
  s+=`<text x="${xs+lw+9}" y="${y+14}" font-size="${nar?14:16}" font-weight="800" style="fill:var(--${d.a?'ink':'mut'})">${d.a?esc(nar?rps(d.a):rp(d.a)):'Belum dibuka'}<tspan font-weight="500" style="fill:var(--mut)" font-size="13">${d.a&&tot?'  '+pc(d.a/tot):''}</tspan></text>`});
 el.querySelector('svg').innerHTML=s}
const metroRO=new ResizeObserver(es=>{for(const e of es)drawMetro(e.target)});

