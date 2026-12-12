import {getStore} from '@netlify/blobs'
import {sync} from '../shared/sync.mjs'
export default async req=>{
 try{return await sync(req,getStore({name:'numsphere-dbm30243-activity',consistency:'strong'}))}
 catch{return Response.json({error:'Sync paused. Retry later.'},{status:503})}
}
