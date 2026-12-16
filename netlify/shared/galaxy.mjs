// Eight fixed missions per FE label. Both sessions reference this same bank.
// Numeric distractors are distinct offsets. Symbolic distractors change a coefficient or sign.
const sup=n=>String(n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')
const pow=(v,n)=>v+(n===1?'':sup(n))
const q=(prompt,formula,hint,why,right,...wrong)=>({prompt,formula,hint,why,right,wrong})
const seed=text=>Array.from(text).reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
function num(prompt,expr,hint,steps,v){
 const h=seed(expr+prompt)
 const gap=Math.max(1,Math.round(Math.abs(v)/(3+h%6)))
 const offsets=[[-1,1,3],[-2,-1,1],[1,2,4],[-4,-2,-1]][(h>>>9)%4]
 return q(prompt,expr,hint,steps+' = '+v+'.',v,...offsets.map(m=>v+m*gap))
}
const lim=(x,f)=>'lim (x → '+x+') '+f
const L='Find the limit.',D='Find dy/dx.',I='Find the indefinite integral.'
function build(part,k){
 const a=k+2,b=a+1,w=k<3,f=k>=6
 switch(part){
 case '1(a)(i)':{
  const n=f?3:2,x=w?2:-2,c=w?0:b
  return num(L,lim(x,a+pow('x',n)+(c?' + '+c+'x':'')+(f?' − 3':'')),
   'A polynomial is continuous. Substitute the target value, including its sign.',
   a+'('+x+')'+sup(n)+(c?' + '+c+'('+x+')':'')+(f?' − 3':''),a*x**n+c*x-(f?3:0))
 }
 case '1(a)(ii)':{
  if(w)return num(L,lim(a,'√(x + '+(b*b-a)+')'),'Substitute before taking the principal root.','√('+a+' + '+(b*b-a)+') = √'+b*b,b)
  if(!f)return num(L,lim(a,'(√(x² + '+(2*a+1)+') + x)'),'Evaluate the square before the root.','√('+a*a+' + '+(2*a+1)+') + '+a+' = '+b+' + '+a,a+b)
  return num(L,lim(-a,'(∛(x³ − '+(b**3-a**3)+') + 2x)'),'An odd root keeps the sign of a negative number.','∛(−'+b**3+') − '+2*a+' = −'+b+' − '+2*a,-b-2*a)
 }
 case '1(b)(i)':{
  const expr=w?'x² − '+a*a:f?'x³ − '+a**3:'x² + x − '+a*b
  const factor=w?'x + '+a:f?'x² + '+a+'x + '+a*a:'x + '+b
  return num(L,lim(a,'(('+expr+') / (x − '+a+'))'),'Look for the factor x − '+a+' in the numerator.',
   'Factor as (x − '+a+')('+factor+'). Cancel for x ≠ '+a+'. At x = '+a+', '+factor,w?2*a:f?3*a*a:a+b)
 }
 case '1(b)(ii)':{
  if(w)return num(L,lim(0,'(('+a+'x) / (√(1 + x) − 1))'),'Multiply by the conjugate √(1 + x) + 1.',
   'The new denominator is x. Cancel x and evaluate '+a+'(√(1 + 0) + 1)',2*a)
  if(!f)return num(L,lim(a*a,'((x − '+a*a+') / (√x − '+a+'))'),'Write x as (√x)².','Factor the numerator as (√x − '+a+')(√x + '+a+'). Cancel and substitute to get '+a+' + '+a,2*a)
  return num(L,lim(a*a,'((x² − '+a**4+') / (√x − '+a+'))'),'Factor the difference of squares twice.',
   'Cancel √x − '+a+' to leave (x + '+a*a+')(√x + '+a+'). Evaluate '+2*a*a+' × '+2*a,4*a**3)
 }
 case '1(b)(iii)':{
  if(w)return num(L,lim('+∞','(('+a+'x + 5) / (x + 3))'),'Divide both parts by x.','The terms 5/x and 3/x vanish. The ratio approaches '+a+'/1',a)
  if(!f)return num(L,lim('−∞','((−'+2*a+'x² + x) / (2x² + '+b+'))'),'The highest powers have the same degree.','Divide through by x². The surviving ratio is −'+2*a+'/2',-a)
  const sign=k===6?'−':''
  return q(L,lim('−∞','(('+sign+a+'x³ + 2x) / (x² + 1))'),'Compare the dominant terms and track the sign of x.',
   'The ratio behaves like '+sign+a+'x. As x becomes increasingly negative the result tends to '+(sign?'+∞':'−∞')+'.',sign?'+∞':'−∞',sign?'−∞':'+∞','0',sign+'1')
 }
 case '2(a)(i)':{
  const n=w?2:f?4:3,c=a*n
  if(w)return num('Find the slope at x = 2.','y = '+a+'x² + x','Use the power rule, then substitute.','y′ = '+c+'x + 1. At 2, '+c+' × 2 + 1',2*c+1)
  const term=f?' + eˣ':''
  const form=(m,s)=>m+pow('x',n-1)+' '+s+' '+2*b+'/x³'+term
  return q(D,'y = '+a+pow('x',n)+' − '+b+'/x²'+term,'Rewrite the fraction with power −2.',
   'The first coefficient becomes '+a+' × '+n+'. Differentiating −'+b+'x⁻² gives +'+2*b+'x⁻³.'+(f?' The derivative of eˣ is eˣ.':''),form(c,'+'),form(c,'−'),form(a,'+'),form(a,'−'))
 }
 case '2(a)(ii)':{
  const u='('+a+'x + 1)'
  if(w)return q(D,'y = '+u+'³','Differentiate the cube, then multiply by the inner slope.','3'+u+'² × '+a+' = '+3*a+u+'².',3*a+u+'²','3'+u+'²',a+u+'³',3*a+u+'³')
  if(!f)return q(D,'y = x²e'+sup(a)+'ˣ','Use the product rule and factor out the exponential.',
   'The two terms are 2xe'+sup(a)+'ˣ and '+a+'x²e'+sup(a)+'ˣ. Factor out xe'+sup(a)+'ˣ.',...[a,1,-a,2].map(c=>'xe'+sup(a)+'ˣ(2 + ('+c+')x)'))
  return num('Find the slope at x = 1.','y = x²'+u+'³','Use the product rule with a chain rule inside the second factor.',
   'y′ = 2x'+u+'³ + '+3*a+'x²'+u+'². At 1 this gives 2('+b+')³ + '+3*a+'('+b+')²',2*b**3+3*a*b*b)
 }
 case '2(b)(i)':{
  const n=w?3:4,x=f?-2:1
  return num('Find y″ at x = '+x+'.','y = '+a+pow('x',n)+(w?' + 4x':' − '+b+'x³')+(f?' + 2x²':''),'Differentiate twice before substituting.',
   'y′ = '+a*n+pow('x',n-1)+(w?' + 4':' − '+3*b+'x²')+(f?' + 4x':'')+'. Hence y″ = '+a*n*(n-1)+pow('x',n-2)+(w?'':' − '+6*b+'x')+(f?' + 4':'')+'. At x = '+x+', y″',a*n*(n-1)*x**(n-2)-(w?0:6*b*x)+(f?4:0))
 }
 case '2(b)(ii)':{
  const op=w?'∂z/∂x':f?'∂²z/∂x∂y':'∂²z/∂x²'
  return num('Evaluate '+op+' at (2, 1).','z = '+a+'x²y + '+b+'xy² + y³','Hold y fixed for the first x derivative.',
   'zₓ = '+2*a+'xy + '+b+'y².'+(w?'':f?' Differentiate in y to get '+2*a+'x + '+2*b+'y.':' Differentiate again in x to get '+2*a+'y.')+' At (2, 1), '+op,w?4*a+b:f?4*a+2*b:2*a)
 }
 case '2(c)':{
  if(w)return num('Find the stationary x-coordinate.','y = x² − '+2*a+'x + 5','Set the slope to zero.','2x − '+2*a+' = 0, so x',a)
  if(!f)return num('Find the minimum value of y.','y = x² − '+2*a+'x + 1','Find the stationary point and check y″.','y′ = 2x − '+2*a+' vanishes at '+a+'. Since y″ = 2, the minimum is 1 − '+a*a,1-a*a)
  return num('Find the local maximum value of y.','y = x³ − '+3*a*a+'x + 1','Use the sign of 6x at the two stationary points.',
   'y′ = 3(x² − '+a*a+'). At x = −'+a+', y″ is negative. Substitution gives 2('+a+')³ + 1',2*a**3+1)
 }
 case '3(a)(i)':{
  const n=w?2:f?4:3,c=a*(n+1)
  const tail=w?' + C':' + '+b+'x² + C'
  return q(I,'∫ '+(f?'x('+c+'x³ + '+2*b+')':w?c+'x²':'('+c+'x³ + '+2*b+'x)')+' dx',
   f?'Expand the product before applying the power rule.':'Raise each power by one, then divide by the new power.',
   'Integrating '+c+pow('x',n)+' gives ('+c+'/'+(n+1)+')'+pow('x',n+1)+'.'+(w?' Add C.':' The term '+2*b+'x contributes '+b+'x². Add C.'),
   a+pow('x',n+1)+tail,c+pow('x',n+1)+tail,a+pow('x',n)+tail,(-a)+pow('x',n+1)+tail)
 }
 case '3(a)(ii)':{
  const e='e'+sup(a)+'ˣ',trig=f?'sin':'cos',anti=f?'cos':'sin'
  const form=(c,sign)=>c+e+(w?'':' '+sign+' 2 '+anti+'('+b+'x)')+' + C'
  return q(I,'∫ ('+3*a+e+(w?'':' + '+2*b+' '+trig+'('+b+'x)')+') dx','Divide by each inner derivative. Watch the sign for sine.',
   'The exponential coefficient is '+3*a+'/'+a+' = 3.'+(w?'':' Divide '+2*b+' by '+b+' to get 2. The antiderivative of '+trig+' u is '+(f?'−':'')+anti+' u.'),
   form(3,f?'−':'+'),form(3*a,'+'),form(-3,'+'),w?form(1,'+'):form(3,f?'+':'−'))
 }
 case '3(b)(i)':{
  const e='e'+(w?'':sup(a))+'ˣ'
  if(!f){
   const m=w?a:a*a
   return q(I,'∫ '+m+'x'+e+' dx','For integration by parts take u = x and integrate the exponential factor.',
    'Use uv − ∫v du. Here v = '+a+e+' and du = dx. The second integral contributes '+(w?a:1)+e+'.',
    ...[w?-a:-1,w?a:1,-2*a,2*a].map(c=>'('+a+'x '+(c<0?'−':'+')+' '+Math.abs(c)+')'+e+' + C'))
  }
  return q(I,'∫ '+a+'x²eˣ dx','Apply integration by parts twice, reducing the power of x each time.',
   'First obtain '+a+'x²eˣ − '+2*a+'∫ xeˣ dx. Substitute ∫ xeˣ dx = (x − 1)eˣ + C.',
   ...['− 2x + 2','+ 2x + 2','− 2x − 2','− x + 1'].map(v=>a+'eˣ(x² '+v+') + C'))
 }
 case '3(b)(ii)':{
  if(w)return q(I,'∫ '+a+'x cos x dx','Take u = x and dv = cos x dx.',
   'Subtract ∫ sin x dx from x sin x. Since ∫ sin x dx = −cos x + C, the cosine term becomes positive. Multiply by '+a+'.',
   ...['x sin x + cos x','x sin x − cos x','x cos x + sin x','x cos x − sin x'].map(v=>a+'('+v+') + C'))
  if(!f)return q(I,'∫ '+4*a+'x ln x dx, x > 0','Take u = ln x and dv = '+4*a+'x dx.',
   'v = '+2*a+'x² and du = dx/x. Subtract ∫ '+2*a+'x dx = '+a+'x² + C from '+2*a+'x² ln x.',
   ...['2 ln x − 1','2 ln x + 1','ln x − 1','ln x + 1'].map(v=>a+'x²('+v+') + C'))
  return q(I,'∫ '+a+'x² cos x dx','Integrate by parts twice. Start with u = x².',
   'After removing the factor '+a+', obtain x² sin x − 2∫ x sin x dx. The remaining integral is −x cos x + sin x + C.',
   ...['+ 2x cos x − 2 sin x','− 2x cos x − 2 sin x','+ 2x cos x + 2 sin x','− 2x cos x + 2 sin x'].map(v=>a+'(x² sin x '+v+') + C'))
 }
 case '3(c)':{
  if(w)return num('Find the area under the curve from x = 0 to x = 1.','y = '+2*a+'x','The curve is above the x-axis. Integrate between the endpoints.',
   'An antiderivative is '+a+'x². The area is '+a+'(1² − 0²)',a)
  if(!f)return num('Find the area enclosed by the curve and the x-axis.','y = '+3*a*a+' − 3x²','Find both intercepts and use symmetry.',
   'The roots are ±'+a+'. Double the integral from 0 to '+a+', giving 2('+3*a*a+' × '+a+' − '+a+'³)',4*a**3)
  return num('Find the total area between the curve and the x-axis for −1 ≤ x ≤ 2.','y = '+3*a+'(x² − 1)','Split at x = 1. The curve changes sign there.',
   'F(x) = '+a+'(x³ − 3x). The two areas are F(−1) − F(1) and F(2) − F(1), each '+4*a+'. Their sum',8*a)
 }
 case '4(a)':{
  if(w)return num('Find the coefficient of h in the Taylor series about x = '+a+'.','f(x) = x² + 3x, h = x − '+a,'The coefficient of h is the first derivative at the centre.',
   'f′(x) = 2x + 3, so f′('+a+')',2*a+3)
  if(!f)return num('Find the coefficient of h² in the Taylor series.','f(x) = x³ + 2x², h = x − '+a,'Divide the second derivative at the centre by 2!.',
   'f″(x) = 6x + 4. The coefficient is ('+6*a+' + 4)/2',3*a+2)
  return num('Evaluate the quadratic Taylor polynomial at h = 1.','f(x) = x³, h = x − '+a,'Keep only the constant, linear and quadratic terms.',
   'Expand ('+a+' + h)³ through h². At h = 1 the sum is '+a**3+' + '+3*a*a+' + '+3*a,a**3+3*a*a+3*a)
 }
 case '4(b)(i)':{
  const m=a*a
  if(w)return q('Find the coefficient of h about x = '+m+'.','f(x) = √x, h = x − '+m,'Evaluate 1/(2√x) at the centre.',
   '√'+m+' = '+a+', so f′('+m+') = 1/'+2*a+'.','1/'+2*a,'1/'+a,'−1/'+2*a,'1/'+4*a)
  const d=f?3*a**3:2*m
  return q('Find the coefficient of h'+(f?'³':'²')+' in the Taylor series.','f(x) = ln x, h = x − '+a,
   f?'Use f‴ at the centre divided by 3!.':'Use f″ at the centre divided by 2!.',
   f?'f‴(x) = 2/x³. Divide 2/'+a**3+' by 6 to get 1/'+d+'.':'f″(x) = −1/x². Divide −1/'+m+' by 2 to get −1/'+d+'.',
   (f?'':'−')+'1/'+d,(f?'−':'')+'1/'+d,'1/'+(f?a**3:m),'−1/'+(f?a**3:m))
 }
 case '4(b)(ii)':{
  const n=w?2:f?4:3,fact=w?2:f?24:6
  const fun=w?'e'+sup(a)+'ˣ':f?'cos('+a+'x)':'sin('+a+'x)'
  return num('Find the coefficient of '+pow('x',n)+' in the Maclaurin series.','f(x) = '+fact+' '+fun,
   'Evaluate the derivative of order '+n+' at zero and divide by '+n+'!.',
   'The outside factor '+fact+' cancels '+n+'!. The inner slope contributes '+a+sup(n)+'. The derivative of '+(w?'the exponential':f?'cosine':'sine')+' of order '+n+' at zero has sign '+(w||f?'positive':'negative')+'. The coefficient',(w||f?1:-1)*a**n)
 }
 }
}
export function mission(part,level,slot){
 const k=[0,0,3,6][level]+slot
 const {prompt,formula,hint,why,right,wrong}=build(part,k)
 const choices=wrong.map(String)
 const correct=(seed(part+formula+prompt)>>>8)%4
 choices.splice(correct,0,String(right))
 return {prompt,formula,hint,why,choices,correct}
}
