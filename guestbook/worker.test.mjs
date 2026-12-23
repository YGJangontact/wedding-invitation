import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pbkdf2Sync} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import worker from './worker.js';
test('only the admin key can delete, and nobody can edit',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE messages(id INTEGER PRIMARY KEY,name TEXT,message TEXT,password_hash TEXT,salt TEXT,avatar TEXT)');
 let allowed=true;
 const limiter={limit:async()=>({success:allowed})};
 const env={ADMIN_TOKEN:'test-admin-key',POST_LIMIT:limiter,AUTH_LIMIT:limiter,DB:{prepare(sql){
  const stmt=db.prepare(sql);
  const wrap=(args=[])=>({bind:(...a)=>wrap(a),first:async()=>stmt.get(...args),all:async()=>({results:stmt.all(...args)}),run:async()=>stmt.run(...args)});
  return wrap();
 }}};
 const req=(method,path='',body,origin='https://ygjangontact.github.io')=>worker.fetch(new Request('https://test/messages'+path,{method,headers:{Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),env);
 assert.equal((await req('POST','',{name:'A',message:'Hello'})).status,201);
 // A page cached before this change still sends a password: the note is kept, the password is not.
 assert.equal((await req('POST','',{name:'B',message:'Hello',password:'secret123'})).status,201);
 assert.deepEqual({...db.prepare('select password_hash,salt from messages where id=2').get()},{password_hash:null,salt:null});
 // Notes from before keep their stored hash (PBKDF2 of 'secret123'), which must no longer open anything.
 const salt='00112233445566778899aabbccddeeff';
 db.prepare('insert into messages(id,name,message,password_hash,salt) values(3,?,?,?,?)').run('Old','Legacy',pbkdf2Sync('secret123',salt,100000,32,'sha256').toString('hex'),salt);
 assert.equal((await req('DELETE','/3',{password:'secret123'})).status,403);
 assert.equal((await req('PATCH','/3',{name:'X',message:'Changed',password:'secret123'})).status,405);
 assert.equal((await req('PATCH','/3',{name:'X',message:'Changed',adminToken:'test-admin-key'})).status,405);
 assert.equal(db.prepare('select message from messages where id=3').get().message,'Legacy');
 const listed=await (await req('GET','?page=1')).json();
 assert.deepEqual(Object.keys(listed.items[0]).sort(),['avatar','id','message','name']);
 for(const body of [{},{adminToken:''},{adminToken:'wrong'},{adminToken:null}])assert.equal((await req('DELETE','/3',body)).status,403);
 assert.equal((await req('DELETE','/3',{adminToken:'test-admin-key'},'https://evil.test')).status,403);
 allowed=false;assert.equal((await req('DELETE','/3',{adminToken:'test-admin-key'})).status,429);allowed=true;
 for(const unset of [undefined,'']){env.ADMIN_TOKEN=unset;assert.equal((await req('DELETE','/3',{adminToken:unset??'undefined'})).status,403);}
 env.ADMIN_TOKEN='test-admin-key';
 assert.equal(db.prepare('select count(*) as n from messages').get().n,3);
 assert.equal((await req('DELETE','/3',{adminToken:'test-admin-key'})).status,400);
 assert.equal(db.prepare('select count(*) as n from messages').get().n,3);
 const old={adminToken:'test-admin-key',name:'Old',message:'Legacy'};
 assert.equal((await req('DELETE','/3',old)).status,200);
 assert.equal((await req('DELETE','/3',old)).status,404);
 assert.equal(db.prepare('select count(*) as n from messages').get().n,2);
 db.close();
});
test('guestbook stores a valid character and drops a bad one',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE messages(id INTEGER PRIMARY KEY,name TEXT,message TEXT,password_hash TEXT,salt TEXT,avatar TEXT)');
 const limiter={limit:async()=>({success:true})};
 const env={POST_LIMIT:limiter,AUTH_LIMIT:limiter,DB:{prepare(sql){const stmt=db.prepare(sql);const wrap=(args=[])=>({bind:(...a)=>wrap(a),first:async()=>stmt.get(...args),all:async()=>({results:stmt.all(...args)}),run:async()=>stmt.run(...args)});return wrap();}}};
 const req=(method,path='',body)=>worker.fetch(new Request('https://test/messages'+path,{method,headers:{Origin:'https://ygjangontact.github.io','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),env);
 assert.equal((await req('POST','',{name:'A',message:'Hi',avatar:'102314'})).status,201);
 assert.equal((await req('POST','',{name:'B',message:'Hi',avatar:'<b>'})).status,201);
 assert.equal((await req('POST','',{name:'C',message:'Hi',avatar:'999999'})).status,201);
 assert.equal((await req('POST','',{name:'D',message:'Hi'})).status,201);
 const page=await (await req('GET','?page=1&size=8')).json();
 assert.deepEqual(page.items.map(i=>i.avatar),[null,null,null,'102314']);
 assert.equal(page.pages,1);
 assert.equal((await req('GET','?page=1&size=99')).status,400);
 assert.equal((await (await req('GET','?page=1')).json()).items.length,4);
 const all=await (await req('GET')).json();assert.equal(all[3].avatar,'102314');
 db.close();
});
test('posting is limited on its own and a refused note is not stored',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE messages(id INTEGER PRIMARY KEY,name TEXT,message TEXT,password_hash TEXT,salt TEXT,avatar TEXT)');
 let left=10;const auth=[];
 const env={ADMIN_TOKEN:'test-admin-key',POST_LIMIT:{limit:async()=>({success:left-->0})},AUTH_LIMIT:{limit:async()=>{auth.push(1);return {success:true};}},DB:{prepare(sql){const stmt=db.prepare(sql);const wrap=(args=[])=>({bind:(...a)=>wrap(a),first:async()=>stmt.get(...args),all:async()=>({results:stmt.all(...args)}),run:async()=>stmt.run(...args)});return wrap();}}};
 const req=(method,path,body)=>worker.fetch(new Request('https://test/messages'+path,{method,headers:{Origin:'https://ygjangontact.github.io','Content-Type':'application/json'},body:JSON.stringify(body)}),env);
 const count=()=>db.prepare('select count(*) as n from messages').get().n;
 for(let i=0;i<10;i++)assert.equal((await req('POST','',{name:'A',message:'Hi'})).status,201);
 assert.equal((await req('POST','',{name:'A',message:'Hi'})).status,429);
 assert.equal(count(),10);assert.equal(auth.length,0);
 assert.equal((await req('DELETE','/1',{adminToken:'test-admin-key',name:'A',message:'Hi'})).status,200);
 assert.equal((await req('PATCH','/2',{name:'A',message:'Edit',adminToken:'test-admin-key'})).status,405);
 assert.equal(count(),9);assert.equal(auth.length,1);
 db.close();
});
function setup(){
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
 const limiter={limit:async()=>({success:true})};
 const env={ADMIN_TOKEN:'test-admin-key',POST_LIMIT:limiter,AUTH_LIMIT:limiter,DB:{prepare(sql){const stmt=db.prepare(sql);const wrap=(args=[])=>({bind:(...a)=>wrap(a),first:async()=>stmt.get(...args),all:async()=>({results:stmt.all(...args)}),run:async()=>stmt.run(...args)});return wrap();}}};
 const req=(method,path='',body)=>worker.fetch(new Request('https://test/messages'+path,{method,headers:{Origin:'https://ygjangontact.github.io','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),env);
 return {db,req};
}
test('an outdated admin screen cannot delete a new note that reused the id',async()=>{
 const {db,req}=setup();
 for(const name of ['A','B','C'])await req('POST','',{name,message:'Hi'});
 const stale={adminToken:'test-admin-key',name:'C',message:'Hi'};
 assert.equal((await req('DELETE','/3',stale)).status,200);
 await req('POST','',{name:'New guest',message:'Congrats'});
 assert.equal(db.prepare('select name from messages where id=3').get().name,'New guest');
 assert.equal((await req('DELETE','/3',stale)).status,404);
 assert.equal(db.prepare('select count(*) as n from messages').get().n,3);
 db.close();
});
test('loading more never repeats or skips a note',async()=>{
 const {db,req}=setup();
 const get=async q=>(await req('GET',q)).json();const ids=p=>p.items.map(i=>i.id);
 for(let i=1;i<=13;i++)await req('POST','',{name:'n'+i,message:'Hi'});
 assert.deepEqual(ids(await get('?page=1&size=6')),[13,12,11,10,9,8]);
 await req('POST','',{name:'late',message:'Hi'});
 db.exec('delete from messages where id=12');
 const second=await get('?page=2&size=6&before=8');
 assert.deepEqual(ids(second),[7,6,5,4,3,2]);assert.equal(second.page,2);assert.equal(second.pages,3);
 const last=await get('?page=3&size=6&before=2');
 assert.deepEqual(ids(last),[1]);assert.equal(last.pages,3);
 // Exactly one full page left: no empty page is offered after it.
 assert.equal((await get('?page=2&size=6&before=7')).pages,2);
 for(const bad of ['0','-1','x','1.5',''])assert.equal((await req('GET','?page=2&size=6&before='+bad)).status,400);
 db.close();
});
test('rate limits: ten notes and five key attempts a minute',()=>{
 const {ratelimits}=JSON.parse(readFileSync(new URL('./wrangler.jsonc',import.meta.url),'utf8'));
 const simple=Object.fromEntries(ratelimits.map(r=>[r.name,r.simple]));
 assert.deepEqual(simple,{AUTH_LIMIT:{limit:5,period:60},POST_LIMIT:{limit:10,period:60}});
});
