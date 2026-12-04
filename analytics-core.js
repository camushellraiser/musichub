'use strict';
const AnalyticsCore=(()=>{
 const str=x=>typeof x==='string'?x.trim():'';
 const date=x=>{if(typeof x!=='string')return null;const s=/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(x)?x.replace(' ','T')+':00Z':x;const t=Date.parse(s);return Number.isFinite(t)?new Date(t).toISOString():null};
 function normalize(r){
  if(!r||typeof r!=='object')return null;
  const extended=Object.hasOwn(r,'ms_played'),ms=extended?r.ms_played:r.msPlayed;
  const ts=date(r.ts||r.endTime),artist=str(r.master_metadata_album_artist_name||r.artistName),track=str(r.master_metadata_track_name||r.trackName);
  if(!ts||!artist||!track||typeof ms!=='number'||!Number.isFinite(ms)||ms<0||ms>86400000)return null;
  if(r.spotify_episode_uri||r.episode_name)return null;
  return {ts,ms,artist,track,album:str(r.master_metadata_album_album_name),uri:str(r.spotify_track_uri),skipped:typeof r.skipped==='boolean'?r.skipped:null,extended};
 }
 function merge(files){const records=[],seen=new Set();let ignored=0,duplicates=0;for(const f of files){if(!Array.isArray(f))throw Error('JSON root must be an array');for(const raw of f){const r=normalize(raw);if(!r){ignored++;continue}const k=JSON.stringify([r.ts,r.ms,r.artist,r.track,r.album,r.uri]);if(seen.has(k)){duplicates++;continue}seen.add(k);records.push(r)}}records.sort((a,b)=>a.ts.localeCompare(b.ts));return {records,ignored,duplicates}}
 const mapAdd=(map,key,r)=>{let a=map.get(key);if(!a){a={name:key,ms:0,events:0,skips:0,known:0,first:r.ts,last:r.ts};map.set(key,a)}a.ms+=r.ms;a.events++;if(r.skipped!==null){a.known++;if(r.skipped)a.skips++}if(r.ts<a.first)a.first=r.ts;if(r.ts>a.last)a.last=r.ts;return a};
 const sorted=m=>[...m.values()].sort((a,b)=>b.ms-a.ms||b.events-a.events||a.name.localeCompare(b.name));
 function summarize(records,{artist='',year='',from='',to=''}={}){
  const artists=new Map(),tracks=new Map(),albums=new Map(),months=new Map(),days=new Map(),hours=new Map();
  let ms=0,events=0,skips=0,known=0,first=null,last=null,unknownAlbums=0;
  for(const r of records){const day=r.ts.slice(0,10);if(artist&&r.artist!==artist||year&&day.slice(0,4)!==year||from&&day<from||to&&day>to)continue;
   ms+=r.ms;events++;if(r.skipped!==null){known++;if(r.skipped)skips++}if(!first||r.ts<first)first=r.ts;if(!last||r.ts>last)last=r.ts;
   if(r.ms>0){mapAdd(artists,r.artist,r);mapAdd(tracks,artist?r.track:r.artist+' — '+r.track,r);if(r.album)mapAdd(albums,r.artist+' — '+r.album,r);else unknownAlbums++;mapAdd(months,day.slice(0,7),r);mapAdd(days,day,r);mapAdd(hours,r.ts.slice(11,13)+':00',r)}
  }
  let streak=0,current=0,prior=null;for(const day of [...days.keys()].sort()){const t=Date.parse(day+'T00:00:00Z');current=prior!==null&&t-prior===86400000?current+1:1;streak=Math.max(streak,current);prior=t}
  return {ms,events,skips,known,first,last,unknownAlbums,artists:sorted(artists),tracks:sorted(tracks),albums:sorted(albums),months:[...months.values()].sort((a,b)=>a.name.localeCompare(b.name)),hours:[...hours.values()].sort((a,b)=>a.name.localeCompare(b.name)),days:days.size,streak}
 }
 return {normalize,merge,summarize};
})();