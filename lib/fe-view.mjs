const figure25=`<svg viewBox="0 0 300 215" role="img" aria-label="Figure 3(c). Area under the parabola from −6 to 0 above the x-axis.">
 <path d="M40 180 Q142 -126 244 180Z" fill="#b5edf5" stroke="#103465" stroke-width="2"/>
 <path d="M12 180H284 M244 198V8" stroke="#103465" stroke-width="2"/>
 <g font-size="16" fill="#103465"><text x="29" y="201">−6</text><text x="248" y="201">0</text><text x="282" y="174">x</text><text x="252" y="20">y</text></g></svg>`
const figure=`<svg viewBox="0 0 300 215" role="img" aria-label="Figure 3(c). Shaded region above the parabola between x = −2 and x = 2, below the x-axis">
<path d="M70 55 Q150 311 230 55Z" fill="#83e1df"/>
<path d="M55 2.5 Q150 363.5 245 2.5" fill="none" stroke="#104677" stroke-width="2.5"/>
<path d="M20 55H280l-6 -4m6 4-6 4M150 199V7l-4 6m4-6 4 6" stroke="#123558" fill="none"/>
<g font-size="15" fill="#103465"><text x="45" y="74">−2</text><text x="234" y="74">2</text><text x="155" y="187">−4</text><text x="283" y="60">x</text><text x="159" y="14">y</text><text x="112" y="212">Figure 3(c)</text></g></svg>`
export function finalQuestion(exam,session25,i,html=true){
 const limit=x=>html?'<span class="lim">lim<small>x → '+x+'</small></span>':'lim (x → '+x+') '
 const fraction=(n,d)=>html?'<span class="frac"><span>'+n+'</span><span>'+d+'</span></span>':'('+n+') / ('+d+')'

  const [, ,prompt,plain]=exam[i]
  if(!html)return [prompt,plain]
  if(session25 && i<5){
   const group=(a,b)=>'<span class="grouped"><span>(</span>'+fraction(a,b)+'<span>)</span></span>'
   return [prompt,limit(['3','4','5','−∞','+∞'][i])+['4x²','(x² − 3)',group('2x² − 3','x − 2'),'3x²(x + 5)',group('6x + 5','x + 3')][i]]
  }
  const fractions=[['x² − 7x + 10','x − 5'],['x − 3','√<span class="root">x + 6</span> − 3'],['7x² + 1','x² + 2x − 3']]
  if(i<5){
   const arg=i===0?'5(x³ − 7)':i===1?'⁵√<span class="root">8x²</span>':'<span class="grouped"><span>(</span>'+fraction(...fractions[i-2])+'<span>)</span></span>'
   return [prompt,limit(['3','−2','5','3','∞'][i])+arg]
  }
  const formula=plain.replace('3/x²',fraction('3','x²')).replace('√(2x + 3)','√<span class="root">2x + 3</span>').replace(/e([²³]?)ˣ/g,(_,n)=>'<i>e</i><sup>'+(n==='²'?'2':n?'3':'')+'x</sup>')
  return [prompt,formula+(i===14?(session25?figure25:figure):'')]
 }
