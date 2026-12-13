export function createHandler({authenticate,flow,origin}) {
 const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','Referrer-Policy':'no-referrer','Access-Control-Allow-Origin':origin,'Vary':'Origin'}});
 return async req=>{
 if(req.headers.get('Origin')!==origin)return reply(403,{error:'Forbidden'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'authorization,content-type,apikey','Vary':'Origin'}});
 if(req.method!=='POST')return reply(405,{error:'Method not allowed'});
 try {
 const identity=await authenticate(req);
 if(!identity)return reply(401,{error:'Unauthorized'});
 const body=await req.json();
 if(body.action==='start')return reply(200,{url:await flow.start(identity)});
 if(body.action==='callback')return reply(200,await flow.callback(identity,{state:body.state,code:body.code}));
 return reply(400,{error:'Invalid action'});
 }catch{return reply(400,{error:'Request rejected'});}
 };
}
