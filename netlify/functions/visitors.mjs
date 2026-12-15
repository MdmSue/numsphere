import {getStore} from '@netlify/blobs'

// Count a visit once across student pages. No IP addresses or student IDs are stored.
export async function visits(request,store,baseline='0'){
 const write=request.method==='POST'
 if(!write&&request.method!=='GET')return new Response(null,{status:405})
 if(write&&(request.headers.get('origin')!==new URL(request.url).origin||request.headers.get('x-numsphere-visit')!=='1'))return new Response(null,{status:403})
 const active=/(?:^|;\s*)__Host-nsvisit=1(?:;|$)/.test(request.headers.get('cookie')||'')
 const headers={'Cache-Control':'private, no-store'}
 const estimatedVisits=80
 const offset=Number(baseline)
 if(!Number.isSafeInteger(offset)||offset<0)throw Error('Invalid historical total')
 for(let i=0;i<12;i++){
  const record=await store.getWithMetadata('visits',{type:'json'})
  const data=record?.data??{count:0,start:new Date().toISOString()}
  if(!Number.isSafeInteger(data.count)||data.count<0)throw Error('Invalid count')
  if(write&&!active){
   data.count++
   const result=await store.setJSON('visits',data,record?{onlyIfMatch:record.etag}:{onlyIfNew:true})
   if(!result.modified){
    await new Promise(resolve=>setTimeout(resolve,Math.random()*20*(i+1)))
    continue
   }
  }
  if(write)headers['Set-Cookie']='__Host-nsvisit=1; Max-Age=1800; Path=/; Secure; HttpOnly; SameSite=Lax'
  return Response.json({count:estimatedVisits+offset+data.count,estimatedVisits,start:null},{headers})
 }
 throw Error('Counter busy')
}
export default async request=>{
 try{return await visits(request,getStore({name:'numsphere-visits',consistency:'strong'}),process.env.NUMSPHERE_PRIOR_VISITS)}
 catch{return new Response(null,{status:503})}
}
