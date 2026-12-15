const counter=document.querySelector('[data-visits]')
async function load(){
 try{
  const response=await fetch('/.netlify/functions/visitors',{method:'POST',headers:{'X-NumSphere-Visit':'1'},cache:'no-store'})
  if(!response.ok)return
  const {count,start}=await response.json()
  if(!Number.isSafeInteger(count))return
  counter.querySelector('b').textContent=count.toLocaleString('en-MY')
  if(start)counter.querySelector('small').textContent='Since '+new Date(start).toLocaleDateString('en-GB',{timeZone:'Asia/Kuala_Lumpur',day:'numeric',month:'short',year:'numeric'})
  counter.hidden=false
 }catch{/* The assessment remains usable offline. */}
}
function show(){
 if(document.visibilityState!=='visible')return
 document.removeEventListener('visibilitychange',show)
 if(navigator.locks)navigator.locks.request('numsphere-visit',load).catch(load)
 else load()
}
document.addEventListener('visibilitychange',show)
show()
