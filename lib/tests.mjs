const prompts=['Find dy/dx.','Find dy/dx.','Use the chain rule to find dy/dx.','Use the product rule to find dy/dx.','Find d²y/dx².','Find dy/dx by implicit differentiation.','Find the coordinates of the stationary point.']
const labels=['1(a)(i)','1(a)(ii)','1(b)(i)','1(b)(ii)','1(c)','1(d)','1(e)','2(a)(i)','2(a)(ii)','2(a)(iii)','2(a)(iv)']
// The original paper is out of 50. Preserve the relative weight of every part.
const paper=rows=>rows.map(([weight,expression,...choices],i)=>[labels[i],2*weight,prompts[i]||'Evaluate the integral.',expression,choices])
export const tests={
 'test26-1':paper([
 [3,'y = x² + √x − 7/(2x)','2x + 1/(2√x) − 7/(2x²)','2x + 1/(2√x) + 7/(2x²)','2x + √x/2 + 7/(2x²)','2x + 1/√x + 7/x²'],
 [4,'y = (1/5) cos(2x³ − 3)','−sin(2x³ − 3)/5','(6x²/5) sin(2x³ − 3)','(6x²/5) cos(2x³ − 3)','−(6x²/5) sin(2x³ − 3)'],
 [4,'y = (ln x)²','2(ln x)/x','2 ln x','2/x','(ln x)²/x'],
 [6,'y = 2e²ˣ(3x² − 2)³','4e²ˣ(3x² − 2)³','36xe²ˣ(3x² − 2)²','4e²ˣ(3x² − 2)²(3x² + 9x − 2)','4e²ˣ(3x² − 2)²(3x² + 3x − 2)'],
 [4,'y = −4x³ + x⁴ − 6/x⁵','−12x² + 4x³ + 30/x⁶','−24x + 12x² − 180/x⁷','−24x + 12x² + 180/x⁷','−24x + 12x² − 30/x⁶'],
 [5,'y + xy = −7 + 2x + y² + x⁴','(2 + 4x³ − y)/(1 + x − 2y)','(2 + 4x³)/(1 + x − 2y)','(2 + 4x³ + y)/(1 + x − 2y)','(2 + 4x³ − y)/(1 + x + 2y)'],
 [5,'y = 3x² − 6x + 1','(−1, 10)','(0, 1)','(1, 2)','(1, −2)'],
 [4,'∫ √(1 − x) dx','(2/3)(1 − x)√(1 − x) + C','−(3/2)√(1 − x) + C','−(2/3)(1 − x)√(1 − x) + C','−2√(1 − x) + C'],
 [5,'∫ ((e⁴ˣ + e⁻ˣ)/e²ˣ) dx','e²ˣ/2 + e⁻³ˣ/3 + C','e²ˣ/2 − e⁻³ˣ/3 + C','e²ˣ/2 − e⁻ˣ + C','2e²ˣ − 3e⁻³ˣ + C'],
 [5,'∫₀¹ (4 − 3x³) dx + ∫₁⁴ (4 − 3x³) dx','176','−192','16','−176'],
 [5,'∫ 2t sin(8t² + 1) dt','−cos(8t² + 1)/8 + C','cos(8t² + 1)/8 + C','−cos(8t² + 1)/16 + C','sin(8t² + 1)/8 + C']
 ]),
 'test26-2':paper([
 [4,'y = (x² + 3x³ + 2)/x²','3 + 4/x³','1 + 3x + 2/x²','3 − 4/x³','3 − 2/x³'],
 [3,'y = 4 sin(3x²)','24x cos(3x²)','4 cos(3x²)','−24x cos(3x²)','12x cos(3x²)'],
 [5,'y = 5(2x⁵ − 6)³','15(2x⁵ − 6)²','150x⁴(2x⁵ − 6)²','30x⁴(2x⁵ − 6)²','150x⁴(2x⁵ − 6)³'],
 [5,'y = sin(4x) ln(2x)','4 cos(4x)/x','cos(4x) ln(2x) + sin(4x)/x','4 cos(4x) ln(2x) + sin(4x)/(2x)','4 cos(4x) ln(2x) + sin(4x)/x'],
 [4,'y = 7(1 − 2x)⁴','336(1 − 2x)²','−56(1 − 2x)³','−168(1 − 2x)²','84(1 − 2x)²'],
 [5,'eʸ + x⁴y = 3x² − 5 + y³','6x/(eʸ + x⁴ − 3y²)','(6x + 4x³y)/(eʸ + x⁴ − 3y²)','(6x − 4x³y)/(eʸ + x⁴ − 3y²)','(6x − 4x³y)/(eʸ + x⁴ + 3y²)'],
 [5,'y = (2x − 1)(4x + 3)','(1/8, −25/8)','(−1/8, −25/8)','(−1/8, −3)','(−1/4, −3)'],
 [3,'∫ (−p² + 2)(4 + p) dp','−p⁴/4 + 4p³/3 + p² + 8p + C','−p⁴/4 − 4p³/3 + 2p² + 8p + C','−p⁴/4 − 4p³/3 + p² + 8 + C','−p⁴/4 − 4p³/3 + p² + 8p + C'],
 [5,'∫ (eˣ/(eˣ − 3)) dx','ln|eˣ − 3| + C','1/(eˣ − 3) + C','eˣ ln|eˣ − 3| + C','x − 3 + C'],
 [6,'∫₀³ x(x² + 1)³ dx','1250','2499.75','1249.875','10.125'],
 [5,'∫ (sin(θ/2) + cos(θ/2)) dθ','2 cos(θ/2) + 2 sin(θ/2) + C','−2 cos(θ/2) + 2 sin(θ/2) + C','−cos(θ/2)/2 + sin(θ/2)/2 + C','−2 cos(θ/2) − 2 sin(θ/2) + C']
 ])
}
export const isTest=id=>Object.hasOwn(tests,id)
