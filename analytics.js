(()=>{
'use strict';
const $=id=>document.getElementById(id),el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
let records=[],lang='es',report=null,loading=false;
try{lang=localStorage.getItem('mh.lang')==='en'?'en':'es';document.documentElement.dataset.theme=localStorage.getItem('mh.theme')||'dark'}catch{}
const tr=(es,en)=>lang==='es'?es:en;
const num=x=>x.toLocaleString(lang==='es'?'es-MX':'en-US',{maximumFractionDigits:1});
const mins=ms=>num(ms/60000)+' min';
const set=(id,es,en)=>$(id).textContent=tr(es,en);
function translate(){
 document.documentElement.lang=lang;$('lang').textContent=lang==='es'?'EN':'ES';
 for(const [id,es,en] of [
 ['import-title','Importa tu historial ampliado','Import your extended history'],['intro','Selecciona los archivos JSON de audio de Spotify. Tus datos no se envían a ningún servidor y se conservan solo mientras esta página esté abierta.','Select your Spotify audio JSON files. Data never leaves this page and is kept only while it is open.'],
 ['privacy-link','Solicitar mis datos en Spotify ↗','Request my Spotify data ↗'],['file-label','Seleccionar archivos JSON','Select JSON files'],['file-help','Descomprime el ZIP antes de seleccionar los JSON. Importa tus propios datos y no mezcles exportaciones básicas con ampliadas.','Unzip the archive first. Import only your own data and do not mix basic and extended exports.'],
 ['consent','Confirmo que soy adulto y estos son mis propios datos.','I confirm I am an adult and these are my own data.'],['import','Importar','Import'],['clear','Borrar datos','Clear data'],['filter-title','Explora tu historial','Explore your history'],['artist-label','Artista','Artist'],['year-label','Año','Year'],['from-label','Desde','From'],['to-label','Hasta','To'],['reset','Restablecer filtros','Reset filters']])set(id,es,en);
 $('artist-search').placeholder=tr('Buscar artista…','Find artist…');
}
function status(text,error=false){$('status').textContent=text;$('status').className=error?'error':''}
function options(target,values,all,chosen=''){target.replaceChildren();const first=el('option','',all);first.value='';target.append(first);for(const x of values){const o=el('option','',x);o.value=x;target.append(o)}if(values.includes(chosen))target.value=chosen;else target.value=''}
let artistNames=[],years=[];
function artistOptions(){const q=$('artist-search').value.trim().toLocaleLowerCase(),current=$('artist').value;options($('artist'),artistNames.filter(x=>x.toLocaleLowerCase().includes(q)),tr('Todos los artistas','All artists'),current)}
function prepare(){artistNames=[...new Set(records.map(r=>r.artist))].sort((a,b)=>a.localeCompare(b));years=[...new Set(records.map(r=>r.ts.slice(0,4)))].sort().reverse();artistOptions();options($('year'),years,tr('Todos los años','All years'));$('dashboard').hidden=false;draw()}
function metric(label,value){const p=el('div','metric');p.append(el('span','',label),el('strong','',value));return p}
function chart(title,items,limit=100,drill=false){
 const p=el('section','panel');p.append(el('h2','',title));if(!items.length){p.append(el('p','',tr('No hay datos para este filtro.','No data for this filter.')));return p}
 const box=el('div','analytics-scroll'),max=items.reduce((a,x)=>Math.max(a,x.ms),1);
 for(const item of items.slice(0,limit)){const row=el('div','bar-row'),label=el('div','bar-label');let name=el('span','',item.name);if(drill){name=el('button','quiet',item.name);name.addEventListener('click',()=>{$('artist-search').value='';artistOptions();$('artist').value=item.name;draw();$('dashboard').scrollIntoView({behavior:'smooth'})})}label.append(name,el('span','',mins(item.ms)));const t=el('div','bar-track'),bar=el('progress');bar.max=max;bar.value=item.ms;bar.setAttribute('aria-label',item.name+' '+mins(item.ms));t.append(bar);row.append(label,t);box.append(row)}
 p.append(box);if(items.length>limit)p.append(el('p','',tr('Mostrando '+limit+' de '+items.length,'Showing '+limit+' of '+items.length)));return p
}
function draw(){
 if(!records.length)return;const f={artist:$('artist').value,year:$('year').value,from:$('from').value,to:$('to').value};if(f.from&&f.to&&f.from>f.to){status(tr('La fecha inicial debe ser anterior a la final.','Start date must be before end date.'),true);return}
 const s=AnalyticsCore.summarize(records,f);$('range-note').textContent=tr('Fechas y horas UTC de finalización de cada registro · ','UTC end timestamps · ')+(s.first?s.first.slice(0,10)+' → '+s.last.slice(0,10):'—')+' · '+(f.artist||tr('Todos los artistas','All artists'));
 $('metrics').replaceChildren(metric(tr('Minutos escuchados','Minutes listened'),num(s.ms/60000)),metric(tr('Horas escuchadas','Hours listened'),num(s.ms/3600000)),metric(tr('Registros de escucha','Listening records'),num(s.events)),metric(tr('Canciones distintas','Distinct tracks'),num(s.tracks.length)),metric(tr('Artistas distintos','Distinct artists'),num(s.artists.length)),metric(tr('Días con escucha','Listening days'),num(s.days)),metric(tr('Mayor racha (días UTC)','Longest streak (UTC days)'),num(s.streak)),metric(tr('Saltos registrados','Recorded skips'),s.known?num(s.skips)+' / '+num(s.known):'—'));
 $('charts').replaceChildren(chart(tr('Minutos por mes','Minutes by month'),s.months,1200),chart(tr('Horas del día (UTC)','Time of day (UTC)'),s.hours,24));
 $('rankings').replaceChildren(chart(tr('Artistas por minutos','Artists by minutes'),s.artists,50,true),chart(tr('Canciones por minutos','Tracks by minutes'),s.tracks,50),chart(tr('Álbumes por minutos','Albums by minutes'),s.albums,50));
 if(s.unknownAlbums)$('rankings').append(el('p','',tr('Algunos registros no incluyen el álbum; se excluyen del ranking de álbumes.','Some records lack album metadata and are excluded from album rankings.')));
 if(report)status(tr(num(records.length)+' registros importados · '+num(report.duplicates)+' duplicados exactos omitidos · '+num(report.ignored)+' registros no musicales o inválidos omitidos.',num(records.length)+' imported records · '+num(report.duplicates)+' exact duplicates omitted · '+num(report.ignored)+' non-music or invalid records omitted.'));
}
$('import').addEventListener('click',async()=>{
 if(loading)return;if(!$('adult').checked){status(tr('Confirma que los datos son tuyos.','Confirm that the data is yours.'),true);return}
 const files=[...$('files').files];if(!files.length){status(tr('Selecciona los archivos JSON.','Select JSON files.'),true);return}
 loading=true;$('import').disabled=true;$('clear').disabled=true;status(tr('Procesando localmente…','Processing locally…'));
 try{
 const arrays=[];for(const file of files){try{const data=JSON.parse(await file.text());if(!Array.isArray(data))throw Error('Expected array');arrays.push(data)}catch{throw Error(tr('Archivo JSON incompatible: ','Incompatible JSON file: ')+file.name)}}
 const merged=AnalyticsCore.merge(arrays);if(!merged.records.length)throw Error(tr('No se encontraron registros musicales válidos.','No valid music records found.'));
 if(merged.records.some(r=>r.extended)&&merged.records.some(r=>!r.extended))throw Error(tr('No mezcles el historial básico y el ampliado: podrían solaparse.','Do not mix basic and extended history: they may overlap.'));
 records=merged.records;report={duplicates:merged.duplicates,ignored:merged.ignored};$('files').value='';$('artist-search').value='';$('from').value='';$('to').value='';prepare()
 }catch(e){status(e.message,true)}finally{loading=false;$('import').disabled=false;$('clear').disabled=false}
});
$('clear').addEventListener('click',()=>{records=[];report=null;artistNames=[];years=[];$('files').value='';$('adult').checked=false;for(const id of ['metrics','charts','rankings','artist','year'])$(id).replaceChildren();$('dashboard').hidden=true;status(tr('Datos eliminados de esta página.','Data cleared from this page.'))});
$('artist-search').addEventListener('input',artistOptions);
for(const id of ['artist','year','from','to'])$(id).addEventListener('change',draw);
$('reset').addEventListener('click',()=>{$('artist-search').value='';artistOptions();$('artist').value='';$('year').value='';$('from').value='';$('to').value='';draw()});
$('lang').addEventListener('click',()=>{lang=lang==='es'?'en':'es';translate();if(records.length){const y=$('year').value;artistOptions();options($('year'),years,tr('Todos los años','All years'),y);draw()}});
translate();
})();