import {submissionPolicy} from './papers.mjs'
import {finals,finalId} from './final.mjs'
import {solutions25} from './final25-key.mjs'
export const solutions=[
 ['B','Substitute 3 into the polynomial. 5(3³ − 7) = 5(27 − 7) = 5 × 20 = 100.'],
 ['D','Square first. 8(−2)² = 8 × 4 = 32. Since 2⁵ = 32, the fifth root is 2.'],
 ['A','Factor x² − 7x + 10 = (x − 5)(x − 2). For x ≠ 5 cancel x − 5. As x → 5, x − 2 → 3.'],
 ['C','Multiply both parts by √(x + 6) + 3. The denominator becomes x + 6 − 9 = x − 3. Cancel for x ≠ 3, then √9 + 3 = 6.'],
 ['B','Divide by x² to get (7 + 1/x²)/(1 + 2/x − 3/x²). The reciprocal terms tend to zero, leaving 7/1 = 7.'],
 ['A','Write −3/x² as −3x⁻². The power rule gives 15x² + 6x⁻³. The constant √8 contributes zero.'],
 ['D','Use the product rule. Factor out e²ˣ to get (6x − 4) + 2(3x² − 4x + 1) = 6x² − 2x − 2 as its coefficient.'],
 ['C','First y′ = 5x⁴ − 4 cos(4x). Differentiate again. The two negative signs cancel and the chain rule gives 20x³ + 16 sin(4x).'],
 ['A','Hold y fixed to obtain zₓ = 6xy + 5y² − 2e²ˣ. Hold x fixed to get zᵧ = 3x² + 10xy. Differentiate zᵧ in x to obtain 6x + 10y.'],
 ['B','Set y′ = 3(x − 1)(x − 3) = 0. Then y(1) = 8 and y(3) = 4. Since y″ = 6x − 12, y″(1) = −6 gives a local maximum and y″(3) = 6 a local minimum.'],
 ['C','Expand to 2x³ + 12x. The integral is 2x⁴/4 + 12x²/2 + C = x⁴/2 + 6x² + C.'],
 ['D','Divide by the inner derivatives 2 and 3. The integral of sin(3x) is −cos(3x)/3. Hence 5e²ˣ + 2 cos(3x) + C.'],
 ['B','Take u = 5x and dv = eˣ dx. Then du = 5 dx and v = eˣ. Thus uv − ∫v du = 5xeˣ − 5eˣ + C.'],
 ['A','Integrate by parts repeatedly. I = x³ sin x − 3∫x² sin x dx = x³ sin x + 3x² cos x − 6∫x cos x dx. The last integral is x sin x + cos x, giving the stated result plus C.'],
 ['D','Solve x² − 4 = 0 to obtain x = ±2. The x-axis lies above the curve. By symmetry A = 2∫₀²(4 − x²) dx = 2[4x − x³/3]₀² = 2(8 − 8/3) = 32/3 square units.'],
 ['C','At x = 2, f = 8, f′ = 12 and f″ = 12. Use f(2) + f′(2)h + f″(2)h²/2! to get 8 + 12h + 6h².'],
 ['A','At x = 3, f = 3, f′ = 1/√(2x + 3) = 1/3 and f″ = −1/(2x + 3)³ᐟ² = −1/27. Divide the second derivative by 2! to get −1/54.'],
 ['B','Use 2[1 + 3x + (3x)²/2! + (3x)³/3! + (3x)⁴/4!]. The coefficients are 2, 6, 9, 9 and 162/24 = 27/4.']
]
export function gradeFinal(answers,id=finalId){
 const exam=finals[id]
 if(!submissionPolicy('final',exam.length).accepts(answers))throw Error('Incomplete exam')
 const details=(id==='fe25-1'?solutions25:solutions).map(([letter,why],i)=>{
  const correct='ABCD'.indexOf(letter)
  return {correct,why,awarded:answers[i]===correct?exam[i][1]:0}
 })
 return {details,score:details.reduce((s,d)=>s+d.awarded,0)}
}
