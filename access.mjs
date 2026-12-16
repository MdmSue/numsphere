export async function request(data){
 const r=await fetch('/.netlify/functions/student',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Student records are unavailable. Please retry.')
 const result=await r.json()
 if(!r.ok)throw Error(result.error||'Please retry.')
 return result
}
export async function openAccess(value){
 const reg=value.toUpperCase().replaceAll(' ','').trim()
 if(!/^[A-Z0-9][A-Z0-9-]{2,39}$/.test(reg))throw Error('Enter a valid registration number.')
 const auth={reg}
 const {rows}=await request({...auth,action:'open'})
 return {auth,rows}
}
