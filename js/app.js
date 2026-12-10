/* Router dan render halaman */
function render(){if(!ST){$('#view').innerHTML='<div class="empty">Memuat data...</div>';return}
 const h0=(location.hash||'#beranda').slice(1),LEG={nabung:'investasi-penasihat','nabung-tambahan':'investasi-tambahan','nabung-target':'investasi-target',rekening:'alat'},h=LEG[h0]||h0;VIEW=['beranda','budget','analisa'].includes(h)||h.startsWith('investasi')||h.startsWith('alat')?h:'beranda';
 document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',VIEW.startsWith(a.dataset.v)));
 $('#mlabel').textContent=mlab(CUR);
 const y=scrollY;let html;
 const NB={'investasi-penasihat':'nabung','investasi-tambahan':'nabung-tambahan','investasi-target':'nabung-target'};
 if(!curM())html=noMonth();
 else html=VIEW==='budget'?pBudget():VIEW==='analisa'?pAnalisa():VIEW==='investasi'?pPortfolio():VIEW==='investasi-pasar'?pPasar():NB[VIEW]?pNabung(NB[VIEW]):VIEW==='alat'?pRekening():VIEW==='alat-simulasi'?pSim():VIEW==='alat-kalender'?pKal():VIEW==='alat-risiko'?pRisk():pBeranda();
 $('#view').innerHTML=html+(curM()?'<button class="fab" data-a="spend">+ Catat</button>':'');
 metroRO.disconnect();document.querySelectorAll('.metro').forEach(el=>{drawMetro(el);metroRO.observe(el)});
 if(!firstAnim)scrollTo(0,y);firstAnim=false}
let deferRender=false;
function rerender(){const ae=document.activeElement;if(ae&&ae.matches('input.in,textarea,select')&&$('#view').contains(ae)){deferRender=true;return}render()}
document.addEventListener('focusout',()=>{if(deferRender){deferRender=false;setTimeout(render,0)}});
addEventListener('hashchange',()=>{firstAnim=true;render();scrollTo(0,0)});

