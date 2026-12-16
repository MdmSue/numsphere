import {getStore} from '@netlify/blobs'
import {student} from '../shared/student.mjs'
export default async req=>{
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return new Response(null,{status:405})
 try{
  return await student(getStore({name:'numsphere-dbm30243-activity',consistency:'strong'}),await req.json())
 }catch{return Response.json({error:'Unable to save or load records. Please retry.'},{status:503})}
}
