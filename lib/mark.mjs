import {tests,isTest} from './tests.mjs'
import {testKeys} from './test-key.mjs'
import {gradeFinal} from './final-key.mjs'
import {isFinal} from './final.mjs'
import {options,marks,submissionPolicy} from './papers.mjs'
// Evaluate the expressions after substitution or cancellation, independently of choice order.
const rules={
 '26-1':[[2*2**2+2,'Use f(x) = 2 in 2[f(x)]² + 2.'],[2*(2+2),'Cancel x − 2 to get x(x + 2), then use x = 2.'],[Infinity,'Cancel x + 1. The remaining x² grows without bound.']],
 '26-2':[[2*(-1)**2-(-1),'Use f(x) = −1. Subtracting −1 adds 1.'],[-2*(-2-2),'Cancel x + 2 to get x(x − 2) and substitute −2.'],[Infinity,'The expression simplifies to 2(x − 2), which grows without bound.']],
 '26-3':[[2*(-3)**3,'Cube −3 before multiplying by 2.'],[2*(4-4)**3,'The numerator is 2(x − 4)⁴. Cancel one factor to get 2(x − 4)³.'],[Infinity,'Cancel x − 1 to obtain 2(x + 1).']],
 '26-4':[[(-3)**2+1,'The limit of f(x) is 1 − 4. Square it and add 1.'],[(1-3)**3/2,'The fraction is (x − 3)⁴ / [2(x − 3)]. Simplify to (x − 3)³ / 2 and substitute 1.'],[Infinity,'Cancel x − 3 to obtain 2(x + 3).']],
 '25-1':[[2*3**2*8,'Substitute 3 for x and 8 for the limit of f(x).'],[3+3,'Cancel x − 3 to obtain x + 3.'],[0,'Degree 2 is smaller than degree 3, so the denominator grows faster.']],
 '25-2':[[3*(-4)/6,'Use the quotient rule with 3(−4) divided by 6.'],[3-3,'Factor the numerator as (x − 3)², then cancel x − 3.'],[4/2,'Both degrees are 3. Divide the leading coefficients 4 and 2.']],
 '25-3':[[2*(5-3)**2,'The limit of f(x) is 5 − 3. Square it and multiply by 2.'],[(5-5)**3,'Cancel x − 5 from (x − 5)⁴ to obtain (x − 5)³.'],[Infinity,'The leading terms give x⁴ / x = x³.']],
 '25-4':[[3*(1+1)**2,'The limit of f(x) is 1 + 1. Square it before multiplying by 3.'],[(5+5)**2,'Cancel (x − 5)² to get (x + 5)².'],[Infinity,'The leading terms give 2x⁴ / x = 2x³.']]
}
export function grade(id,answers){
 if(isTest(id)){
  const paper=tests[id]
  if(!submissionPolicy('test',paper.length).accepts(answers))throw Error('Incomplete test')
  const details=testKeys[id].map(([letter,why],i)=>{
   const correct='ABCD'.indexOf(letter)
   return {correct,why,awarded:answers[i]===correct?paper[i][1]:0}
  })
  return {details,score:details.reduce((s,d)=>s+d.awarded,0)}
 }
 if(isFinal(id))return gradeFinal(answers,id)
 if(!Object.hasOwn(rules,id)||!submissionPolicy('quiz',marks.length).accepts(answers))throw Error('Incomplete quiz')
 const details=rules[id].map(([n,why],i)=>{
  const correct=options(id,i).indexOf(n===Infinity?'+∞':String(n).replace('-','−'))
  if(correct<0)throw Error('Invalid choices')
  return {correct,why,awarded:answers[i]===correct?marks[i]:0}
 })
 return {details,score:details.reduce((a,d)=>a+d.awarded,0)}
}
