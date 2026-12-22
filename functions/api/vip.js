const J=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json'}});
export async function onRequest({request,env}){
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS clients(tel TEXT PRIMARY KEY, date TEXT)').run();
 const m=request.method;
 if(m==='POST'){
  const b=await request.json().catch(()=>({}));
  const t=String(b.tel||'').replace(/[\s.\-]/g,'');
  if(!/^(\+33|0)[1-9]\d{8}$/.test(t))return J({error:'numero'},400);
  await env.DB.prepare("INSERT OR IGNORE INTO clients VALUES(?,date('now'))").bind(t).run();
  return J({ok:true});
 }
 if(!env.ADMIN_PASSWORD||request.headers.get('authorization')!=='Bearer '+env.ADMIN_PASSWORD)return J({error:'non'},401);
 if(m==='DELETE'){await env.DB.prepare('DELETE FROM clients WHERE tel=?').bind(new URL(request.url).searchParams.get('tel')).run();return J({ok:true})}
 const r=await env.DB.prepare('SELECT * FROM clients ORDER BY date DESC').all();
 return J(r.results);
}
