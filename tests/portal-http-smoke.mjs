import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
const users = [
  {id:'partner1', auth_user_id:'11111111-1111-4111-8111-111111111111', name:'Partner One', email:'p1@example.test', role:'partner', status:'active', created_at:'2026-08-01'},
  {id:'partner2', auth_user_id:'22222222-2222-4222-8222-222222222222', name:'Partner Two', email:'p2@example.test', role:'partner', status:'active', created_at:'2026-08-01'},
  {id:'admin1', auth_user_id:'33333333-3333-4333-8333-333333333333', name:'Admin One', email:'admin@example.test', role:'admin', status:'active', created_at:'2026-08-01'},
];
const referrals = users.slice(0,2).map((user,i) => ({
  id:'ref'+(i+1), partner_id:user.id, partner_name:user.name, partner_email:user.email, customer_name:'Client '+i,
  customer_phone:'555000000'+i, customer_email:'client'+i+'@example.test', referral_type:'custom',
  custom_project_title:'Example Project', currency:'INR', proposed_quote_amount:1000,
  proposed_commission_type:'fixed', proposed_commission_value:100, proposed_indicative_commission:100,
  deal_status:'pending_review', commission_status:'not_eligible', created_at:'2026-08-01', updated_at:'2026-08-01',
  submitted_at:'2026-08-01', internal_admin_notes:'private note'
}));
const db = http.createServer(async (request,response) => {
  const url = new URL(request.url,'http://127.0.0.1');
  const send = (value,status=200) => {
    response.writeHead(status, {'content-type':'application/json'});
    response.end(JSON.stringify(value));
  };
  const authUser = (account) => ({id:account.auth_user_id, email:account.email, app_metadata:{}, user_metadata:{}, aud:'authenticated', created_at:'2026-08-01'});
  if (url.pathname === '/auth/v1/token') {
    let raw=''; for await (const chunk of request) raw += chunk;
    const body=JSON.parse(raw);
    const account=users.find((user)=>user.email===body.email);
    if (!account || body.password!=='example-password') return send({message:'Invalid login credentials'},400);
    return send({access_token:'access-'+account.auth_user_id, refresh_token:'unused', expires_in:3600, token_type:'bearer', user:authUser(account)});
  }
  if (url.pathname === '/auth/v1/user') {
    const account=users.find((user)=>request.headers.authorization==='Bearer access-'+user.auth_user_id);
    return account ? send(authUser(account)) : send({message:'Invalid session'},401);
  }
  if (request.headers.apikey !== 'test-service') return send({message:'Wrong data client'},403);
  if (url.pathname.startsWith('/auth/v1/admin/users/') && request.method === 'PUT') {
    const target = users.find(u => url.pathname.endsWith('/'+u.auth_user_id));
    assert.equal(target?.role,'partner');
    let raw=''; for await(const chunk of request) raw+=chunk;
    assert.equal(JSON.parse(raw).password,'new-test-password');
    return send({user:authUser(target)});
  }
  function filter(rows) {
    return rows.filter((row)=>['id','auth_user_id','role','status','partner_id','referral_id'].every((field)=>{
      const value=url.searchParams.get(field);
      return !value?.startsWith('eq.') || row[field]===value.slice(3);
    }));
  }
  switch(url.pathname) {
    case '/rest/v1/referral_users': return send(filter(users));
    case '/rest/v1/referral_records': return send(filter(referrals));
    case '/rest/v1/rpc/referral_has_duplicate': return send(true);
    case '/rest/v1/referral_partner_profiles':
    case '/rest/v1/referral_activities':
    case '/rest/v1/referral_payments':
    case '/rest/v1/referral_payouts':
    case '/rest/v1/referral_commission_ledger': return send([]);
    default: return send({message:'Unexpected fixture request '+url.pathname},500);
  }
});
(async () => {
  await new Promise((resolve,reject)=>{db.once('error',reject); db.listen(0,'127.0.0.1',resolve);});
  const port = 39047;
  const next = spawn(process.execPath,[path.resolve('node_modules/next/dist/bin/next'),'start','--hostname','127.0.0.1','--port',String(port)],{
    env:{...process.env, NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:'+db.address().port, NEXT_PUBLIC_SUPABASE_ANON_KEY:'test-anon', SUPABASE_SERVICE_ROLE_KEY:'test-service'},
    stdio:['ignore','pipe','pipe']
  });
  let logs=''; next.stdout.on('data',d=>logs+=d); next.stderr.on('data',d=>logs+=d);
  const call=(pathname,{cookie,body,method='GET',type='application/json'}={})=>fetch('http://127.0.0.1:'+port+pathname,{
    redirect:'manual', method,
    headers:{...(cookie?{cookie}:{}), ...(body?{'content-type':type}:{})},
    body:body?JSON.stringify(body):undefined,
  });
  try {
    for(let tries=0;;tries++){
      try{await call('/partner/login');break;}
      catch(error){if(tries>=30||next.exitCode!==null) throw new Error(logs,{cause:error});await delay(200);}
    }
    const api='/api/referral';
    for (const route of ['referrals','referrals/ref1','partners','payouts','export']) {
      const res=await call(api+'/'+route);
      assert.equal(res.status,401,route);
      assert.equal(res.headers.get('cache-control'),'private, no-store');
    }
    assert.equal((await call('/partner/dashboard')).headers.get('location'),'/partner/login');
    assert.equal((await call('/admin/referrals')).headers.get('location'),'/admin/login');
    const login = (email,password,role)=>call(api+'/session',{method:'POST',body:{email,password,role}});
    assert.equal((await login('p1@example.test','wrong-password','partner')).status,401);
    assert.equal((await login('p1@example.test','example-password','admin')).status,401);
    assert.equal((await call(api+'/session',{method:'POST',body:{userId:'admin1'}})).status,400);
    assert.equal((await call(api+'/session',{method:'POST',body:{email:'p1@example.test'},type:'text/plain'})).status,415);
    const response=await login('p1@example.test','example-password','partner');
    assert.equal(response.status,200);
    const setCookie=response.headers.get('set-cookie');
    assert.match(setCookie,/HttpOnly/i);
    assert.match(setCookie,/Secure/i);
    const cookie=setCookie.split(';')[0];
    assert.equal((await call('/partner/dashboard',{cookie})).status,200);
    assert.equal((await call('/admin/referrals',{cookie})).headers.get('location'),'/admin/login');
    assert.equal((await call(api+'/partners',{cookie})).status,403);
    assert.equal((await call(api+'/export',{cookie})).status,403);
    assert.equal((await call(api+'/referrals/ref2',{cookie})).status,404);
    assert.equal((await call(api+'/referrals/ref2',{cookie,method:'PATCH',body:{action:'update_details',updates:{}}})).status,404);
    assert.equal((await call(api+'/referrals/ref1',{cookie,method:'PATCH',body:{action:'approve'}})).status,403);
    const summary=await (await call(api+'/session?view=summary',{cookie})).json();
    assert.equal(summary.summary.totalReferrals,1);
    const list=await (await call(api+'/referrals?partnerId=partner2',{cookie})).json();
    assert.equal(list.referrals.length,1); assert.equal(list.referrals[0].id,'ref1');
    assert.ok(!('internalAdminNotes' in list.referrals[0]));
    const duplicate=await (await call(api+'/referrals/check-duplicate',{cookie,method:'POST',body:{email:'client@example.test'}})).json();
    assert.deepEqual(duplicate,{success:true,isDuplicate:true});
    const adminCookie=(await login('admin@example.test','example-password','admin')).headers.get('set-cookie').split(';')[0];
    assert.equal((await call('/admin/referrals',{cookie:adminCookie})).status,200);
    const reset=(who,userId,password='new-test-password')=>call(api+'/partners/password',{cookie:who,method:'POST',body:{userId,password}});
    assert.equal((await reset(undefined,'partner1')).status,401);
    assert.equal((await reset(cookie,'partner1')).status,403);
    assert.equal((await reset(adminCookie,'admin1')).status,404);
    assert.equal((await reset(adminCookie,'missing')).status,404);
    assert.equal((await reset(adminCookie,'partner1','short')).status,400);
    const resetResponse=await reset(adminCookie,'partner1');
    assert.equal(resetResponse.status,200);
    assert.deepEqual(await resetResponse.json(),{success:true});
    users[0].status='suspended';
    assert.equal((await reset(adminCookie,'partner1')).status,200);
    assert.equal(users[0].status,'suspended');
    users[0].auth_user_id=null;
    assert.equal((await reset(adminCookie,'partner1')).status,409);
    users[0].auth_user_id='11111111-1111-4111-8111-111111111111';users[0].status='active';
    console.log('Password reset checks passed: admin authorization, partner-only scope, validation, suspended accounts, missing Auth link and credential-free response.');
    const exportRes=await call(api+'/export',{cookie:adminCookie});
    assert.equal(exportRes.status,200); assert.match(await exportRes.text(),/Partner Two/);
    const logout=await call(api+'/session',{cookie,method:'DELETE'});
    assert.match(logout.headers.get('set-cookie'),/Max-Age=0|Expires=Thu, 01 Jan 1970/);
    console.log('Production route smoke passed for password sign-in, role redirects, account isolation, field privacy, scoped totals, CSV export and logout.');
  } finally {
    if (process.env.NOXSOV_SMOKE_LOGS) console.error(logs);
    next.kill();
    db.closeAllConnections();
    db.close();
  }
})().catch(error=>{ console.error(error); process.exitCode=1; });


