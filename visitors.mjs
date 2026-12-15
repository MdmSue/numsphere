const counter=document.querySelector('[data-visits]')
async function load(){
 try{
  const response=await fetch('/.netlify/functions/visitors',{method:'POST',headers:{'X-NumSphere-Visit':'1'},cache:'no-store'})
  if(!response.ok)return
  const {count,estimatedVisits}=await response.json()
  if(!Number.isSafeInteger(count))return
  counter.querySelector('b').textContent=count.toLocaleString('en-MY')
  if(estimatedVisits){
   counter.querySelector("b").textContent="≈ "+counter.querySelector("b").textContent
   counter.title="Includes "+estimatedVisits+" estimated visits before tracking began."
  }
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
