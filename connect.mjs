const params=new URLSearchParams(location.search)
history.replaceState(null,'',location.pathname)
const state=params.get('state'),code=params.get('code')
const status=document.getElementById('status'),pick=document.getElementById('pick')
async function api(action,extra){
 const response=await fetch('/.netlify/functions/staff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,state,...extra})})
 const result=await response.json()
 if(!response.ok)throw Error(result.error)
 return result
}
async function run(){
 if(!code||!state)throw Error('Connection cancelled. Return to the dashboard to try again.')
 const data=await api('google:exchange',{code})
 await new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='https://apis.google.com/js/api.js'
  script.onload=()=>gapi.load('picker',{callback:resolve,onerror:()=>reject(Error('Google Picker unavailable.'))})
  script.onerror=()=>reject(Error('Google Picker could not load.'))
  document.head.append(script)
 })
 status.textContent='Select the private spreadsheet matching your link. Google will grant access to this file.'
 pick.hidden=false
 pick.onclick=()=>{
  const view=new google.picker.DocsView(google.picker.ViewId.SPREADSHEETS).setOwnedByMe(true)
  new google.picker.PickerBuilder().setAppId(data.appId).setDeveloperKey(data.picker).setOAuthToken(data.token).addView(view).setCallback(async event=>{
   if(event.action!=='picked')return
   const sheet=event.docs[0].id
   if(sheet!==data.sheet){status.textContent='That sheet does not match your link. Please select the correct one.';return}
   pick.disabled=true;status.textContent='Preparing your results tab and private Drive folder…'
   try{await api('google:finish',{sheet});location.replace('/staff.html?connected=1')}
   catch(e){status.textContent=e.message;pick.disabled=false}
  }).build().setVisible(true)
 }
}
run().catch(e=>status.textContent=e.message)
