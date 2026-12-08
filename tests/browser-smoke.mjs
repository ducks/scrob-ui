import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
const tab = await (await fetch('http://127.0.0.1:9337/json/new?about:blank', {method:'PUT'})).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, {once:true}));
let next = 1; const pending = new Map();
ws.addEventListener('message', e => { const m=JSON.parse(e.data); if (pending.has(m.id)) { const [resolve,reject]=pending.get(m.id); pending.delete(m.id); m.error?reject(m.error):resolve(m.result); } });
const send = (method,params={}) => new Promise((resolve,reject)=>{ const id=next++;pending.set(id,[resolve,reject]);ws.send(JSON.stringify({id,method,params})); });
const evaluate = async expression => {const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
async function wait(expression) { for(let i=0;i<100;i++){if(await evaluate(expression))return;await new Promise(r=>setTimeout(r,50));}throw Error('Timed out: '+expression);}
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
await send('Page.addScriptToEvaluateOnNewDocument',{source:`
localStorage.setItem('scrob_token','synthetic-browser-test'); localStorage.setItem('scrob_username','listener');
window.reportRequests=[]; window.mode='success';
const originalFetch=window.fetch;
window.fetch=async (url,options)=>{
 const path=new URL(url,location.href);
 if(path.pathname==='/report') {
  window.reportRequests.push(path.search);
  if(window.mode==='error') return new Response(JSON.stringify({error:'Synthetic unavailable response'}),{status:503});
  const start=path.searchParams.get('start'),end=path.searchParams.get('end');
  const activity=[];for(let t=Date.parse(start+'T00:00:00Z');t<=Date.parse(end+'T00:00:00Z');t+=86400000)activity.push({date:new Date(t).toISOString().slice(0,10),count:5});
  const empty=window.mode==='empty';
  const stories = window.mode === 'sparse' ? {
    comeback:null, one_day_obsession:null, new_regular:null, deep_dive:null,
    artist_streak:null, monthly_eras:[{month:'2026-01',artist:'Boards of Canada',plays:1}],
  } : {
    comeback:{artist:'Portishead',gap_days:143,previous_date:'2025-09-01',return_date:'2026-01-22'},
    one_day_obsession:{artist:'Björk',date:'2026-02-15',plays:42},
    new_regular:{artist:'Nala Sinephro',days:18,plays:61,first_date:'2026-01-03'},
    deep_dive:{artist:'Autechre',tracks:87,plays:140},
    artist_streak:{artist:'Broadcast',days:9,start:'2026-03-01',end:'2026-03-09'},
    monthly_eras:[{month:'2026-01',artist:'Portishead',plays:55},{month:'2026-02',artist:'Björk',plays:72},{month:'2026-03',artist:null,plays:0}],
  };
  return new Response(JSON.stringify({...stories,schema_version:1,start,end,timezone:'UTC',generated_at:Math.floor(Date.now()/1000),totals:{plays:empty?0:1650,artists:58,tracks:300,albums:24,active_days:330,recorded_seconds:280000,plays_with_duration:1400},longest_streak:{days:12,start:'2026-02-01',end:'2026-02-12'},busiest_day:{date:'2026-03-01',count:80},artist_days:[{name:'Boards of Canada',days:94,plays:240}],top_artists:[{name:'Boards of Canada',count:240}],top_tracks:[{artist:'Boards of Canada',track:'Dayvan Cowboy',count:62}],top_albums:[{artist:'Boards of Canada',album:'The Campfire Headphase',count:118}],activity}));
 }
 if(path.pathname.startsWith('/rewind-shares/year/'))return new Response(JSON.stringify({enabled:false}));
 if(path.pathname==='/recent'||path.pathname.startsWith('/top/'))return new Response('[]');
 return originalFetch(url,options);
};`});
await send('Page.navigate',{url:'http://127.0.0.1:5173/'});
await wait(`!!document.querySelector('nav')`);
assert.equal(await evaluate('reportRequests.length'),0,'initial home must not request report');
const click = label => evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(label)}).click()`);
await click('Stats'); await wait(`!!document.querySelector('.top-stats')`);
assert.equal(await evaluate('reportRequests.length'),0,'stats must not request report');
await click('Scrobservations'); await wait(`!!document.querySelector('.hero')`);
assert.equal(await evaluate('reportRequests.length'),1);
assert.ok((await evaluate('document.body.innerText')).includes('12 days in a row'));
assert.ok((await evaluate('document.body.innerText')).includes('80 plays in one day'));
assert.ok((await evaluate('document.querySelector(".regulars").innerText')).includes('94'));
assert.equal(await evaluate('document.querySelectorAll("[data-story]").length'),5);
assert.ok((await evaluate('document.querySelector("[data-story=comeback]").innerText')).includes('143 days'));
assert.ok((await evaluate('document.querySelector("[data-story=obsession]").innerText')).includes('42 plays'));
assert.ok((await evaluate('document.querySelector("[data-story=regular]").innerText')).includes('18 different days'));
assert.ok((await evaluate('document.querySelector("[data-story=dive]").innerText')).includes('87 distinct tracks'));
assert.ok((await evaluate('document.querySelector("[data-story=streak]").innerText')).includes('9 days straight'));
assert.ok((await evaluate('document.querySelector(".eras").innerText')).includes('A quiet month'));
const today=new Date().toISOString().slice(0,10);
assert.equal(await evaluate('reportRequests[0]'),`?start=${today.slice(0,4)}-01-01&end=${today}`);
assert.equal(await evaluate(`document.querySelectorAll('input[type=date]').length`),0);
await writeFile('/tmp/scrob-rewind-desktop.png',Buffer.from((await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true})).data,'base64'));
await click('Scrobservations'); assert.equal(await evaluate('reportRequests.length'),1,'active tab must not refetch');
await send('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:true});
await evaluate(`document.documentElement.setAttribute('data-theme','dark')`);
assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'),true,'mobile horizontal overflow');
await writeFile('/tmp/scrob-rewind-mobile.png',Buffer.from((await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true})).data,'base64'));
await click('Recent'); await evaluate(`window.mode='sparse'`); await click('Scrobservations');
await wait(`document.body.innerText.includes('Your stories will take shape')`);
assert.equal(await evaluate('document.querySelectorAll("[data-story]").length'),0);
await click('Recent'); await evaluate(`window.mode='error'`); await click('Scrobservations'); await wait(`!!document.querySelector('[role=alert]')`);
assert.ok((await evaluate('document.body.innerText')).includes('Synthetic unavailable response'));
await evaluate(`window.mode='empty'`); await click('Try again'); await wait(`document.body.innerText.includes('A quiet chapter.')`);
await click('Log Out'); await wait(`!document.querySelector('nav')`);
assert.equal(await evaluate(`!!document.querySelector('.hero')`),false);
console.log('Browser checks passed: six stories, sparse history, on-demand requests, year-to-date range, active-tab reuse, mobile overflow, error/retry, empty state, logout.');
ws.close();
