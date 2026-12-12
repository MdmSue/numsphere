import {getStore} from '@netlify/blobs'
import {staff} from '../shared/staff.mjs'
export default async req=>{
 try{return await staff(req,getStore({name:'numsphere-dbm30243-activity',consistency:'strong'}))}
 catch(err){
  if(err.message==='rate limited')return Response.json({error:'Too many requests. Wait before trying again.'},{status:429})
  return Response.json({error:'Staff service unavailable. Check Netlify Identity settings or retry later.'},{status:503,headers:{'Cache-Control':'no-store'}})}
}
