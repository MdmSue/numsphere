// Objective practice adapted from DBM30243, 4 November 2026. One item per marked part.
export const finalId='fe26-1'
export const exam=[
 ['1(a)(i)',3,'Calculate the limit.','lim (x → 3) 5(x³ − 7)',['20','100','128','135']],
 ['1(a)(ii)',3,'Calculate the limit.','lim (x → −2) ⁵√(8x²)',['−2','4','32','2']],
 ['1(b)(i)',6,'Solve the limit.','lim (x → 5) ((x² − 7x + 10) / (x − 5))',['3','−3','0','5']],
 ['1(b)(ii)',6,'Solve the limit.','lim (x → 3) ((x − 3) / (√(x + 6) − 3))',['0','3','6','1/6']],
 ['1(b)(iii)',7,'Solve the limit.','lim (x → ∞) ((7x² + 1) / (x² + 2x − 3))',['0','7','1/7','+∞']],
 ['2(a)(i)',2,'Find dy/dx.','y = 5x³ − 3/x² + √8',['15x² + 6/x³','15x² − 6/x³','15x² + 6/x³ + √8','15x² + 3/x³']],
 ['2(a)(ii)',5,'Find dy/dx.','y = (3x² − 4x + 1)e²ˣ',['(6x − 4)e²ˣ','(3x² + 2x − 3)e²ˣ','(6x² − 8x + 2)e²ˣ','(6x² − 2x − 2)e²ˣ']],
 ['2(b)(i)',4,'Find the second derivative d²y/dx².','y = x⁵ − sin(4x)',['20x³ − 16 sin(4x)','5x⁴ − 4 cos(4x)','20x³ + 16 sin(4x)','20x³ + 4 sin(4x)']],
 ['2(b)(ii)',6,'Find ∂z/∂x, ∂z/∂y and ∂²z/∂x∂y, in that order.','z = 3x²y + 5xy² − e²ˣ',[
 '6xy + 5y² − 2e²ˣ | 3x² + 10xy | 6x + 10y',
 '6xy + 5y² − e²ˣ | 3x² + 10xy | 6x + 10y',
 '6xy + 5y² − 2e²ˣ | 3x² + 10xy − 2e²ˣ | 6x + 10y',
 '6xy + 5y² − 2e²ˣ | 3x² + 10xy | 6y + 10x']],
 ['2(c)',8,'Find all stationary points and classify each one.','y = x³ − 6x² + 9x + 4',[
 'Min (1, 8) · Max (3, 4)','Max (1, 8) · Min (3, 4)','Max (1, 4) · Min (3, 8)','Max (−1, −12) · Min (−3, −104)']],
 ['3(a)(i)',3,'Integrate with respect to x.','∫ 2x(x² + 6) dx',['x⁴ + 6x² + C','x⁴/2 + 12x² + C','x⁴/2 + 6x² + C','(x² + 6)³/3 + C']],
 ['3(a)(ii)',3,'Integrate with respect to x.','∫ (10e²ˣ − 6 sin(3x)) dx',['5e²ˣ − 2 cos(3x) + C','10e²ˣ + 6 cos(3x) + C','20e²ˣ + 18 cos(3x) + C','5e²ˣ + 2 cos(3x) + C']],
 ['3(b)(i)',5,'Integrate by parts.','∫ 5xeˣ dx',['5(x + 1)eˣ + C','5(x − 1)eˣ + C','5xeˣ + C','5(x − 5)eˣ + C']],
 ['3(b)(ii)',6,'Integrate by parts.','∫ x³ cos(x) dx',[
 '(x³ − 6x) sin x + (3x² − 6) cos x + C',
 '(x³ + 6x) sin x + (3x² + 6) cos x + C',
 '(x³ − 6x) sin x − (3x² − 6) cos x + C',
 'x³ sin x + 3x² cos x + C']],
 ['3(c)',8,'Calculate the area of the shaded region between the curve and the x-axis.','y = x² − 4',['−32/3 units²','16/3 units²','16 units²','32/3 units²']],
 ['4(a)',6,'Choose the first three terms of the Taylor series about x₀ = 2.','f(x) = x³     ·     h = x − 2',['8 + 12h + 12h²','8 + 6h + 3h²','8 + 12h + 6h²','8 + 12h + h³']],
 ['4(b)(i)',7,'Choose the first three terms of the Taylor series about x₀ = 3.','f(x) = √(2x + 3)     ·     h = x − 3',['3 + h/3 − h²/54','3 + h/3 + h²/54','3 + h/3 − h²/27','3 + h/6 − h²/54']],
 ['4(b)(ii)',12,'Choose the first five terms of the Maclaurin series.','f(x) = 2e³ˣ',[
 '2 + 6x + 9x² + 9x³ + 27x⁴/8',
 '2 + 6x + 9x² + 9x³ + 27x⁴/4',
 '2 + 6x + 18x² + 54x³ + 162x⁴',
 '2 + 6x + 9x² + 9x³/2 + 27x⁴/8']]
]

import {exam25} from './final25.mjs'
export const finals={ [finalId]:exam, 'fe25-1':exam25 }
export const isFinal=id=>Object.hasOwn(finals,id)
