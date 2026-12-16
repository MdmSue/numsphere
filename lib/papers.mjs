import {tests,isTest} from './tests.mjs'
import {finals,isFinal} from './final.mjs'
// The eight source papers are open-response. Choices are added for practice.
export const papers={
 ...tests,...finals,
 '26-1':[
 ['Given f(x) − 2 = 0, evaluate','2[f(x)]² + 2',[6,10,8,12]],
 ['2','x³ − 4x','x − 2',[0,4,-8,8]],
 ['+∞','x³ + x²','x + 1',['+∞',1,0,'−∞']]],
 '26-2':[
 ['Given f(x) + 1 = 0, evaluate','2[f(x)]² − f(x)',[1,-3,3,2]],
 ['−2','x(x² − 4)','x + 2',[8,-8,0,4]],
 ['+∞','x² − 4','x + 2',[2,'−∞','+∞',0],2]],
 '26-3':[
 ['Given f(x) + 3 = 0, evaluate','2[f(x)]³',[54,-18,18,-54]],
 ['4','2(x² − 8x + 16)²','x − 4',[2,0,8,4]],
 ['+∞','x² − 1','x − 1',[0,2,1,'+∞'],2]],
 '26-4':[
 ['(f(x) + 4) = 1','([f(x)]² + 1)',[10,-8,4,9],'4'],
 ['1','(x² − 6x + 9)²','2x − 6',[-1,4,-4,0]],
 ['+∞','x² − 9','x − 3',['−∞','+∞',2,6],2]],
 '25-1':[
 ['f(x) = 8','2x² f(x)',[48,144,72,96],'3'],
 ['3','x² − 9','x − 3',[3,0,6,9]],
 ['+∞','3x² + 4x − 9','x³ + 9',[3,1,'+∞',0]]],
 '25-2':[
 ['f(x) = −4','3f(x) / g(x)',[-12,2,-2,-6],'4','g(x) = 6'],
 ['3','x² − 6x + 9','x − 3',[0,6,3,-3]],
 ['+∞','4x³ + 4x − 9','2x³ + 3',[0,2,4,'+∞']]],
 '25-3':[
 ['(f(x) + 3) = 5','2[f(x)]²',[4,10,16,8],'2'],
 ['5','(x² − 10x + 25)²','x − 5',[5,10,0,1]],
 ['+∞','x⁴ + 1','x − 1',['+∞',0,1,'−∞']]],
 '25-4':[
 ['(f(x) − 1) = 1','3[f(x)]²',[6,12,36,9],'2'],
 ['5','(x² − 25)²','(x − 5)²',[100,10,25,0]],
 ['+∞','2x⁴ + 1','x + 2',[2,0,'+∞',1]]]
}
export const marks=[3,4,3]
export const title=id=>isTest(id)?'Session I 2026/2027 · Test Set '+id.at(-1):isFinal(id)?(id==='fe25-1'?'Session II 2025/2026':'Session I 2026/2027')+' · Final Exam Set 1':(id.startsWith('26')?'Session I 2026/2027':'Session II 2025/2026')+' · Quiz Set '+id.at(-1)
export const options=(id,i)=>isTest(id)?tests[id][i][4]:isFinal(id)?finals[id][i][4]:papers[id][i][i?3:2].map(v=>String(v).replace('-','−'))

// Test and Final Exam practice use the full paper as the denominator.
export function submissionPolicy(type,count){
 const flexible=type==='final'||type==='test'
 return {
  flexible,maximum:flexible?100:marks.reduce((sum,m)=>sum+m,0),
  accepts(answers){
   return Array.isArray(answers)&&answers.length===count&&answers.some(v=>v!==null)&&
    Array.from(answers).every(v=>(flexible&&v===null)||(Number.isInteger(v)&&v>=0&&v<4))
  }
 }
}
