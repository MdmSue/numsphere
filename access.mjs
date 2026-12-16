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
 let key=localStorage.getItem('numsphere.device')
 if(!key){
  key=crypto.randomUUID()+crypto.randomUUID()
  localStorage.setItem('numsphere.device',key)
 }
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key+':'+reg))
 const proof=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
 const auth={reg,proof}
 const {rows}=await request({...auth,action:'open'})
 return {auth,rows}
}
