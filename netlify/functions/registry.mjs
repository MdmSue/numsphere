import {adminRecords} from '../shared/student.mjs'
import {getStore} from '@netlify/blobs'
import {timingSafeEqual} from 'node:crypto'
import {deliver} from '../shared/sync.mjs'
const read=(db,k)=>db.get(k,{type:'json'})
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const deny=()=>reply({error:'Access denied'},403)
const uuid=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x)
const label=x=>typeof x==='string'&&x.trim()&&x.length<=100
export async function registry(req,db,key=process.env.NUMSPHERE_REGISTRY?.trim()||process.env.NUMSPHERE_REGISTRY_KEY?.trim()){
 if(req.method!=='POST'||!key||key.length<32||!req.headers.get('content-type')?.startsWith('application/json'))return deny()
 const token=Buffer.from(req.headers.get('authorization')||'')
 const expected=Buffer.from('Bearer '+key)
 if(token.length!==expected.length||!timingSafeEqual(token,expected))return deny()
 const b=await req.json()
 if(['studentRows','studentAck'].includes(b.action))return adminRecords(db,b)
 if(b.action==='publish'){
  if(!Array.isArray(b.rows)||b.rows.length>2000)return deny()
  const seen=new Set(), rows=[]
  for(const {id,owner,name,group,route} of b.rows){
   if(!uuid(id)||!uuid(owner)||!label(name)||!label(group)||!uuid(route)||seen.has(id))return deny()
   seen.add(id)
   rows.push({id:'gs-'+id,owner:'gs-'+owner,name,group,route})
  }
  await db.setJSON('registry/current',rows)
  return reply({count:rows.length})
 }
 const prefix='registryQueue/'
 if(b.action==='list'){
  const {blobs}=await db.list({prefix})
  const items=blobs.map(x=>x.key.slice(prefix.length))
  if(b.test===true){
   const tests=await db.list({prefix:'testQueue/'})
   items.push(...tests.blobs.map(x=>x.key.slice('testQueue/'.length)))
  }
  if(b.finalExam===true){
   const extra=await db.list({prefix:'finalQueue/'})
   items.push(...extra.blobs.map(x=>x.key.slice('finalQueue/'.length)))
  }
  return reply({items})
 }
 if(!['get','confirm'].includes(b.action)||!/^gs-[a-f0-9-]{36}\/[a-f0-9]{36}$/.test(b.item))return deny()
 const path='inbox/'+b.item
 let queue=prefix+b.item
 if(b.finalExam===true&&!await db.get(queue))queue='finalQueue/'+b.item
 if(b.test===true&&!await db.get(queue))queue='testQueue/'+b.item
 if(!await db.get(queue))return reply({skip:true})
 const entry=await read(db,path)
 const receipt=b.item.split('/')[1]
 if(!entry||entry.receipt!==receipt||!uuid(entry.registry)||entry.registry!==b.route)return deny()
 if(entry.synced){await db.delete(queue);return reply({skip:true})}
 return deliver(db,b,entry,path,queue,receipt,entry.group,{sheet:b.route,move:false})
}
export default async req=>{
 try{return await registry(req,getStore({name:'numsphere-dbm30243-activity',consistency:'strong'}))}
 catch{return reply({error:'Registry unavailable'},503)}
}
