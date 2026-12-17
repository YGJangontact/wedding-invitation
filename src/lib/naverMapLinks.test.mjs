import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tmapUrl,routes,mapDestination,installMapLinks} from './naverMapLinks.mjs';
const web='https://map.naver.com/p/search/'+encodeURIComponent('우리은행 ATM 한경미디어지점');
const page='https://ygjangontact.github.io/wedding-invitation/';
test('Android Kakao intent preserves Korean query and web fallback',()=>{
 const dest=mapDestination(web,page,'Android KAKAOTALK');
 assert.ok(dest.startsWith('intent://search?'));
 const params=new URLSearchParams(dest.split('?')[1].split('#')[0]);
 assert.equal(params.get('query'),'우리은행 ATM 한경미디어지점');
 assert.equal(params.get('appname'),page);
 assert.ok(dest.includes('package=com.nhn.android.nmap;'));
 assert.ok(dest.includes('S.browser_fallback_url='+encodeURIComponent(web)+';end'));
});
test('iPhone Kakao and desktop-mode iPad use nmap, desktop uses web',()=>{
 assert.ok(mapDestination(web,page,'iPhone KAKAOTALK').startsWith('nmap://search?'));
 assert.ok(mapDestination(web,page,'Macintosh',5).startsWith('nmap://search?'));
 assert.equal(mapDestination(web,page,'Windows'),null);
 assert.equal(mapDestination('https://example.org/p/search/test',page,'Android'),null);
});
function harness(ua='iPhone KAKAOTALK'){
 const doc=new EventTarget();doc.hidden=false;
 const win=new EventTarget();win.navigator={userAgent:ua,maxTouchPoints:0};
 const urls=[];win.location={origin:new URL(page).origin,pathname:new URL(page).pathname,assign:url=>urls.push(url)};
 const timers=new Map();let serial=0;
 win.setTimeout=fn=>{timers.set(++serial,fn);return serial;};
 win.clearTimeout=id=>timers.delete(id);
 const dispose=installMapLinks(win,doc);
 const click=(prevented=false)=>{
  const e=new Event('click',{cancelable:true});e.button=0;
  Object.defineProperty(e,'target',{value:{closest:()=>({href:web})}});
  if(prevented)e.preventDefault();
  doc.dispatchEvent(e);return e;
 };
 return {doc,win,urls,timers,dispose,click,tick:()=>{for(const fn of [...timers.values()])fn();}};
}
test('unavailable app falls back to matching web destination',()=>{
 const h=harness();assert.equal(h.click().defaultPrevented,true);
 assert.ok(h.urls[0].startsWith('nmap://'));h.tick();assert.equal(h.urls[1],web);
});
test('returning from app does not navigate to fallback',()=>{
 const h=harness();h.click();h.doc.hidden=true;h.doc.dispatchEvent(new Event('visibilitychange'));
 h.doc.hidden=false;h.doc.dispatchEvent(new Event('visibilitychange'));h.tick();assert.equal(h.urls.length,1);
});
test('pagehide cancels fallback and repeated taps keep only latest timer',()=>{
 const h=harness();h.click();h.click();assert.equal(h.timers.size,1);
 h.win.dispatchEvent(new Event('pagehide'));h.tick();assert.equal(h.urls.length,2);
});
test('drag-cancelled clicks do not attempt app or web navigation',()=>{
 const h=harness();h.click(true);h.tick();assert.equal(h.urls.length,0);
});
test('desktop keeps native web link with no fallback timer',()=>{
 const h=harness('Windows');assert.equal(h.click().defaultPrevented,false);assert.equal(h.timers.size,0);
});
test('blocked scheme exception falls back immediately; cleanup cancels pending work',()=>{
 const h=harness();h.win.location.assign=url=>{if(url.startsWith('nmap:'))throw Error('blocked');h.urls.push(url);};
 h.click();assert.deepEqual(h.urls,[web]);assert.equal(h.timers.size,0);
 const other=harness();other.click();other.dispose();other.tick();assert.equal(other.urls.length,1);
});

test('a new gesture cancels the previous automatic web redirect',()=>{
 for(const type of ['pointerdown','keydown','wheel']){
  const h=harness();h.click();h.doc.dispatchEvent(new Event(type));h.tick();
  assert.equal(h.urls.length,1,type);
 }
});
test('venue and transit use the same destination without hardcoding the start',()=>{
 const place=mapDestination('https://map.naver.com/p/entry/place/37117082',page,'iPhone KAKAOTALK');
 const route=mapDestination(routes[0].url,page,'Android KAKAOTALK');
 assert.ok(place?.startsWith('nmap://place?'));
 assert.ok(route?.startsWith('intent://route/public?'));
 const a=new URL(place).searchParams,b=new URL(route).searchParams;
 for(const key of ['lat','lng','name']){
  assert.ok(a.get(key));assert.equal(a.get(key),b.get('d'+key));assert.equal(b.has('s'+key),false);
 }
});

test('each transport choice keeps its mode and destination on mobile and web',()=>{
 for(const [label,webMode,appMode] of [['대중교통','transit','public'],['자가용','car','car'],['도보','walk','walk']]){
  const {url}=routes.find(r=>r.label===label);
  assert.ok(url.endsWith(',37117082,PLACE_POI/-/'+webMode));
  for(const ua of ['Android KAKAOTALK','iPhone KAKAOTALK']){
   const dest=new URL(mapDestination(url,page,ua));
   assert.equal(dest.host+dest.pathname,'route/'+appMode);
   assert.equal(dest.searchParams.get('dname'),'채플웨딩홀 아벤티움');
   assert.equal(dest.searchParams.get('dlat'),'37.5608188');
   assert.equal(dest.searchParams.get('dlng'),'126.9682259');
   assert.equal(dest.searchParams.has('slat'),false);
   if(ua.startsWith('Android'))assert.ok(dest.hash.includes('S.browser_fallback_url='+encodeURIComponent(url)+';end'));
  }
 }
});

test('Kakao keeps the selected mode, destination and fallback for both mobile platforms',()=>{
 for(const [label,mode,webMode] of [['대중교통','publictransit','traffic'],['자가용','car','car'],['도보','foot','walk']]){
  const {kakao}=routes.find(r=>r.label===label);
  assert.equal(new URL(kakao).searchParams.get('target'),webMode);
  assert.equal(mapDestination(kakao,page,'Windows'),null);
  for(const ua of ['Android KAKAOTALK','iPhone KAKAOTALK']){
   const link=new URL(mapDestination(kakao,page,ua));
   assert.equal(link.searchParams.get('by'),mode);
   assert.equal(link.searchParams.get('ep'),'37.5608188,126.9682259');
   if(ua.startsWith('Android'))assert.ok(link.hash.includes('S.browser_fallback_url='+encodeURIComponent(kakao)+';end'));
   else assert.equal(link.protocol,'kakaomap:');
  }
 }
});
test('TMAP driving link uses longitude for X and latitude for Y',()=>{
 const dest=new URL(tmapUrl);
 assert.equal(dest.protocol,'tmap:');
 assert.equal(dest.searchParams.get('goalx'),'126.9682259');
 assert.equal(dest.searchParams.get('goaly'),'37.5608188');
 assert.equal(dest.searchParams.get('goalname'),'채플웨딩홀 아벤티움');
});
