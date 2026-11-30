'use strict';
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {pool}=require('./backend/db');
const base='http://127.0.0.1:3000';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let server=spawn(process.execPath,['backend/server.js'],{stdio:'inherit'});
async function request(path,method='GET',body,cookie,status=200){
 const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(cookie?{cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});
 assert.equal(r.status,status,path);
 return r;
}
async function login(username,password){
 const r=await request('/api/login','POST',{username,password});
 return r.headers.get('set-cookie').split(';')[0];
}
(async()=>{
 let ready=false;
 for(let i=0;i<60;i++){try{const r=await fetch(base+'/api/health');if(r.ok){ready=true;break}}catch{}await wait(250)}
 assert.ok(ready,'Server and MySQL health');
 const html=await(await request('/')).text();assert.ok(html.includes('loginForm'));
 const member=await login('anna',process.env.DEMO_ANNA_PASSWORD);
 const viewer=await login('nezelo',process.env.DEMO_VIEWER_PASSWORD);
 const admin=await login('admin',process.env.DEMO_ADMIN_PASSWORD);
 await request('/api/tasks','POST',{title:'AB'},member,400);
 await request('/api/tasks','POST',{title:'Tiltott feladat'},viewer,403);
 const task=(await(await request('/api/tasks','POST',{title:'QA tesztfeladat',priority:'HIGH'},member,201)).json()).task;
 const id=task.id;
 assert.ok((await(await request('/api/tasks','GET',null,member)).json()).tasks.some(t=>t.id===id));
 await request('/api/tasks/'+id,'PATCH',{status:'IN_PROGRESS'},member);
 await request('/api/tasks/'+id,'PATCH',{status:'DONE',title:'QA mentett feladat'},member);
 const [rows]=await pool.execute('SELECT title,status FROM tasks WHERE id=?',[id]);assert.deepEqual(rows[0],{title:'QA mentett feladat',status:'DONE'});
 await request('/api/tasks/'+id,'DELETE',null,member,403);
 await request('/api/tasks/'+id,'DELETE',null,admin,204);
 const [archived]=await pool.execute('SELECT archived_at FROM tasks WHERE id=?',[id]);assert.ok(archived[0].archived_at);
 assert.ok(!(await(await request('/api/tasks','GET',null,member)).json()).tasks.some(t=>t.id===id));
 console.log('L04 API + real MySQL smoke PASS: login, create, validation, list, status, persistence, viewer/member/admin permissions, archive');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{server.kill();await pool.end()});
