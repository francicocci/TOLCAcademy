export const QUESTION_BANK = [
  // ================= CISIA TOLC STARTERS =================
  {
    id: 'ti-q1',
    trackId: 'tolc-i',
    moduleId: 'ti-mod-algebra',
    skillId: 'ti-algebra-logs',
    sectionId: 'ti-math',
    difficulty: 'Easy',
    estSeconds: 90,
    prompt: 'Solve for real $x$: $\\log_2(x - 1) + \\log_2(x + 1) = 3$.',
    options: ['$x = 3$', '$x = \\pm 3$', '$x = 4$', '$x = 2$'],
    correctIndex: 0,
    hints: ['Combine the two logs into $\\log_2((x-1)(x+1))$, then check $x - 1 > 0$.'],
    explanation: '$\\log_2(x^2 - 1) = 3 \\implies x^2 - 1 = 8 \\implies x = \\pm 3$, but the domain requires $x > 1$, so only $x = 3$ is valid.'
  },
  {
    id: 'ti-q2',
    trackId: 'tolc-i',
    moduleId: 'ti-mod-algebra',
    skillId: 'ti-algebra-logs',
    sectionId: 'ti-math',
    difficulty: 'Medium',
    estSeconds: 100,
    prompt: 'If $3^{2x} - 4 \\cdot 3^x + 3 = 0$, what is the sum of all real solutions for $x$?',
    options: ['$1$', '$0$', '$3$', '$4$'],
    correctIndex: 0,
    hints: ['Substitute $t = 3^x > 0$ to form a quadratic in $t$.'],
    explanation: 'Let $t = 3^x$. Then $t^2 - 4t + 3 = 0 \\implies (t-1)(t-3) = 0$, giving $3^x = 1 \\implies x = 0$ and $3^x = 3 \\implies x = 1$. Sum $= 0 + 1 = 1$.'
  },
  {
    id: 'ts-q1',
    trackId: 'tolc-s',
    moduleId: 'ts-mod-functions',
    skillId: 'ts-quadratics',
    sectionId: 'ts-math',
    difficulty: 'Medium',
    estSeconds: 95,
    prompt: 'For which values of $k$ does $x^2 - 6x + k > 0$ hold for every real $x$?',
    options: ['$k > 9$', '$k \\ge 9$', '$k < 9$', '$k > 36$'],
    correctIndex: 0,
    hints: ['An upward parabola stays strictly above the x-axis when its discriminant $\\Delta < 0$.'],
    explanation: 'Require $\\Delta = (-6)^2 - 4(1)(k) < 0 \\implies 36 - 4k < 0 \\implies k > 9$.'
  },
  {
    id: 'tm-q1',
    trackId: 'tolc-med',
    moduleId: 'tm-mod-stoich',
    skillId: 'tm-ph-moles',
    sectionId: 'tm-chem',
    difficulty: 'Easy',
    estSeconds: 85,
    prompt: 'What is the pH of a $0.005\\text{ M}$ aqueous solution of $\\text{H}_2\\text{SO}_4$ assuming complete dissociation of both protons?',
    options: ['$2.0$', '$2.3$', '$1.7$', '$3.0$'],
    correctIndex: 0,
    hints: ['Each mole of $\\text{H}_2\\text{SO}_4$ releases $2$ moles of $\\text{H}^+$.'],
    explanation: '$[\\text{H}^+] = 2 \\times 0.005\\text{ M} = 0.01\\text{ M} = 10^{-2}\\text{ M}$, so $\\text{pH} = -\\log_{10}(10^{-2}) = 2.0$.'
  },

  // ================= IB MATH AA =================
  {
    id: 'ib-aa-q1',
    trackId: 'ib-math-aa',
    moduleId: 'ib-aa-topic1',
    skillId: 'ib-aa-logs',
    sectionId: 'ib-aa-p1',
    difficulty: 'Easy',
    estSeconds: 110,
    prompt: '[Paper 1 · Calculator Not Allowed] Given $\\log_a 2 = 5$ ($a > 0, a \\neq 1$), find the exact value of $\\log_a 32 + \\log_{\\sqrt{a}} 2$.',
    options: ['$35$', '$30$', '$27.5$', '$160$'],
    correctIndex: 0,
    hints: ['Write $32 = 2^5$, and convert $\\log_{\\sqrt{a}} 2$ using change-of-base to base $a$.'],
    explanation: '$\\log_a 32 = \\log_a(2^5) = 5\\log_a 2 = 25$. Next, $\\log_{\\sqrt{a}} 2 = \\frac{\\log_a 2}{\\log_a(a^{1/2})} = \\frac{5}{1/2} = 10$. Total $= 25 + 10 = 35$.'
  },
  {
    id: 'ib-aa-q2',
    trackId: 'ib-math-aa',
    moduleId: 'ib-aa-topic1',
    skillId: 'ib-aa-logs',
    sectionId: 'ib-aa-p1',
    difficulty: 'Hard',
    estSeconds: 150,
    prompt: '[Paper 1 · Calculator Not Allowed] For what value of $k$ does the equation $\\log_2(x^2 - 4x + k) = 3$ have a unique real solution?',
    options: ['$k = 12$', '$k = 4$', '$k = 8$', '$k = 14$'],
    correctIndex: 0,
    hints: ['Convert $\\log_2(\\dots) = 3$ to exponential form first, then set $\\Delta = 0$ on the resulting quadratic.'],
    explanation: '$x^2 - 4x + k = 2^3 = 8 \\implies x^2 - 4x + (k - 8) = 0$. A unique root requires $\\Delta = (-4)^2 - 4(1)(k-8) = 0 \\implies 16 - 4k + 32 = 0 \\implies k = 12$. At $k=12$, $x=2$ gives argument $8 > 0$, so valid.'
  },
  {
    id: 'ib-aa-q3',
    trackId: 'ib-math-aa',
    moduleId: 'ib-aa-topic1',
    skillId: 'ib-aa-complex',
    sectionId: 'ib-aa-p1',
    difficulty: 'Medium',
    estSeconds: 150,
    prompt: '[HL · Paper 1 · Calculator Not Allowed] The three complex roots of $z^3 + 64 = 0$ form the vertices of a triangle on the Argand diagram. Find the exact area of this triangle.',
    options: ['$12\\sqrt{3}$', '$24\\sqrt{3}$', '$4\\sqrt{3}$', '$12$'],
    correctIndex: 0,
    hints: ['Each root has modulus $R = 64^{1/3} = 4$ and adjacent roots are separated by $\\frac{2\\pi}{3}$ radians.'],
    explanation: 'Writing $z^3 = 64(\\cos\\pi + i\\sin\\pi)$, de Moivre gives three roots of modulus $R = 4$ separated by $\\frac{2\\pi}{3}$. Decomposing into 3 congruent triangles: $\\text{Area} = 3 \\cdot \\frac{1}{2}(4)(4)\\sin\\left(\\frac{2\\pi}{3}\\right) = 24 \\cdot \\frac{\\sqrt{3}}{2} = 12\\sqrt{3}$.'
  },
  {
    id: 'ib-aa-q4',
    trackId: 'ib-math-aa',
    moduleId: 'ib-aa-topic1',
    skillId: 'ib-aa-complex',
    sectionId: 'ib-aa-p1',
    difficulty: 'Easy',
    estSeconds: 100,
    prompt: '[HL · Paper 1 · Calculator Not Allowed] In Cartesian form, which cube root of $z^3 = 1$ lies in the second quadrant ($\\text{Re}(z) < 0$, $\\text{Im}(z) > 0$)?',
    options: [
      '$-\\frac{1}{2} + \\frac{\\sqrt{3}}{2}i$',
      '$\\frac{1}{2} + \\frac{\\sqrt{3}}{2}i$',
      '$-\\frac{\\sqrt{3}}{2} + \\frac{1}{2}i$',
      '$-\\frac{1}{2} - \\frac{\\sqrt{3}}{2}i$'
    ],
    correctIndex: 0,
    hints: ['Apply de Moivre to $1 = \\cos 0 + i\\sin 0$ for $k = 0, 1, 2$ and pick $\\theta = \\frac{2\\pi}{3}$.'],
    explanation: 'The roots are $\\cos\\left(\\frac{2k\\pi}{3}\\right) + i\\sin\\left(\\frac{2k\\pi}{3}\\right)$. At $k=1$, $\\theta = \\frac{2\\pi}{3}$ lies in Quadrant II: $\\cos\\frac{2\\pi}{3} + i\\sin\\frac{2\\pi}{3} = -\\frac{1}{2} + \\frac{\\sqrt{3}}{2}i$.'
  },
  {
    id: 'ib-aa-q5',
    trackId: 'ib-math-aa',
    moduleId: 'ib-aa-topic5',
    skillId: 'ib-aa-calc',
    sectionId: 'ib-aa-p1',
    difficulty: 'Medium',
    estSeconds: 140,
    prompt: '[HL · Paper 1 · Calculator Not Allowed] Using the substitution $u = \\sqrt{x} - 1$, find the exact value of $\\int_1^4 \\frac{\\sqrt{\\sqrt{x} - 1}}{\\sqrt{x}}\\,dx$.',
    options: ['$\\frac{4}{3}$', '$\\frac{2}{3}$', '$\\frac{8}{3}$', '$\\frac{1}{3}$'],
    correctIndex: 0,
    hints: ['Differentiate $u = x^{1/2} - 1$ to express $\\frac{dx}{\\sqrt{x}}$ in terms of $du$, and update limits $x=1, 4$.'],
    explanation: '$\\frac{du}{dx} = \\frac{1}{2\\sqrt{x}} \\implies \\frac{dx}{\\sqrt{x}} = 2\\,du$. Limits transform: $x=1 \\to u=0$ and $x=4 \\to u=1$. Thus $\\int_0^1 2 u^{1/2}\\,du = 2\\left[\\frac{2}{3}u^{3/2}\\right]_0^1 = \\frac{4}{3}$.'
  },
  {
    id: 'ib-aa-q6',
    trackId: 'ib-math-aa',
    moduleId: 'ib-aa-topic5',
    skillId: 'ib-aa-calc',
    sectionId: 'ib-aa-p1',
    difficulty: 'Medium',
    estSeconds: 150,
    prompt: '[Paper 1 · Calculator Not Allowed] A particle moves along a straight line with velocity $v(t) = 3t^2 - 12t + 9\\text{ m s}^{-1}$ for $t \\ge 0$. What is the total distance travelled during the first $4$ seconds?',
    options: ['$12\\text{ m}$', '$4\\text{ m}$', '$8\\text{ m}$', '$16\\text{ m}$'],
    correctIndex: 0,
    hints: ['Factor $v(t) = 3(t-1)(t-3)$ to find where the particle reverses direction, then integrate $|v(t)|$.'],
    explanation: '$v(t) = 0$ at $t=1$ and $t=3$. Integrating $s(t) = t^3 - 6t^2 + 9t$: on $[0,1]$, $\\Delta s = 4$; on $[1,3]$, $\\Delta s = 0 - 4 = -4$; on $[3,4]$, $\\Delta s = 4 - 0 = 4$. Total distance $= |4| + |-4| + |4| = 12\\text{ m}$.'
  },

  // ================= IB MATH AI =================
  {
    id: 'ib-ai-q1',
    trackId: 'ib-math-ai',
    moduleId: 'ib-ai-topic1',
    skillId: 'ib-ai-finance',
    sectionId: 'ib-ai-sl',
    difficulty: 'Easy',
    estSeconds: 120,
    prompt: '[Calculator Allowed] Plan A invests $50\\,000\\text{ AUD}$ at $5\\%$ nominal annual interest compounded annually. Plan B starts at $50\\,000\\text{ AUD}$ and adds a fixed $3\\,000\\text{ AUD}$ each year. In which year $n$ ($n \\in \\mathbb{Z}^+$) does Plan A first exceed Plan B?',
    options: ['$9\\text{th year}$', '$8\\text{th year}$', '$10\\text{th year}$', '$7\\text{th year}$'],
    correctIndex: 0,
    hints: ['Solve $50\\,000(1.05)^n > 50\\,000 + 3000n$ via GDC or test $n=8$ and $n=9$.'],
    explanation: 'At $n=8$: $50\\,000(1.05)^8 \\approx 73\\,873 < 74\\,000$. At $n=9$: $50\\,000(1.05)^9 \\approx 77\\,566 > 77\\,000$. By GDC intersect, $n > 8.20$, so Plan A first exceeds Plan B in the $9\\text{th year}$.'
  },
  {
    id: 'ib-ai-q2',
    trackId: 'ib-math-ai',
    moduleId: 'ib-ai-topic1',
    skillId: 'ib-ai-finance',
    sectionId: 'ib-ai-sl',
    difficulty: 'Medium',
    estSeconds: 140,
    prompt: '[Calculator Allowed] A $60\\,000\\text{ EUR}$ car loan is repaid over $5$ years with monthly payments at $6\\%$ nominal annual interest compounded monthly. Using TVM ($N=60, I\\%=6, PV=60000, FV=0, P/Y=C/Y=12$), what is the monthly payment to the nearest euro?',
    options: ['$1160\\text{ EUR}$', '$1000\\text{ EUR}$', '$1300\\text{ EUR}$', '$1060\\text{ EUR}$'],
    correctIndex: 0,
    hints: ['Use $PMT = \\frac{PV \\cdot i}{1 - (1+i)^{-N}}$ with monthly rate $i = 0.06/12 = 0.005$ and $N=60$.'],
    explanation: 'With $i = 0.005$ and $N = 60$, $(1.005)^{-60} \\approx 0.74137$. Thus $PMT = \\frac{60000 \\times 0.005}{1 - 0.74137} = \\frac{300}{0.25863} \\approx 1159.97 \\approx 1160\\text{ EUR}$ [by using G.D.C. TVM Solver].'
  },
  {
    id: 'ib-ai-q3',
    trackId: 'ib-math-ai',
    moduleId: 'ib-ai-topic3-4',
    skillId: 'ib-ai-voronoi',
    sectionId: 'ib-ai-sl',
    difficulty: 'Hard',
    estSeconds: 150,
    prompt: '[Calculator Allowed] On a Voronoi map, towns $C(26, -10)$ and $D(42, -2)$ share a boundary $PB(C,D)$, while $PB(A,D)$ has equation $y = x - 25$. Find the coordinates of the Voronoi vertex where $PB(C,D)$ intersects $PB(A,D)$.',
    options: ['$(29, 4)$', '$(34, -6)$', '$(21, -4)$', '$(17, -8)$'],
    correctIndex: 0,
    hints: ['Compute midpoint $M$ and perpendicular gradient $m_\\perp = -1/m_{CD}$ first, then intersect with $y = x - 25$.'],
    explanation: 'Midpoint $M = (34, -6)$ and $m_{CD} = \\frac{-2 - (-10)}{42 - 26} = \\frac{1}{2}$, so $m_\\perp = -2$. Thus $PB(C,D)$ is $y + 6 = -2(x - 34) \\implies y = -2x + 62$. Intersecting with $y = x - 25$ gives $3x = 87 \\implies x = 29, y = 4$, vertex $(29, 4)$.'
  },
  {
    id: 'ib-ai-q4',
    trackId: 'ib-math-ai',
    moduleId: 'ib-ai-topic3-4',
    skillId: 'ib-ai-stats',
    sectionId: 'ib-ai-hl',
    difficulty: 'Medium',
    estSeconds: 130,
    prompt: '[HL · Calculator Allowed] A one-tailed binomial test at $\\alpha = 5\\%$ tests $H_0: p = 0.65$ against $H_1: p < 0.65$ with $n = 18$. Given $\\Pr(X \\le 7) = 0.0212$ and $\\Pr(X \\le 8) = 0.0591$, state the critical region and conclusion if $x_{\\text{obs}} = 8$.',
    options: [
      'Critical region $X \\le 7$; fail to reject $H_0$',
      'Critical region $X \\le 8$; reject $H_0$',
      'Critical region $X \\le 7$; reject $H_0$',
      'Critical region $X \\ge 15$; fail to reject $H_0$'
    ],
    correctIndex: 0,
    hints: ['Lower-tail critical region requires $\\Pr(X \\le r) \\le 0.05$ (`binomInv(0.05, 18, 0.65)`).'],
    explanation: 'Since $\\Pr(X \\le 7) = 0.0212 \\le 0.05 < 0.0591 = \\Pr(X \\le 8)$, the critical region is $X \\le 7$. Because $x_{\\text{obs}} = 8 > 7$ ($p$-value $0.0591 > 0.05$), fail to reject $H_0$.'
  },
  {
    id: 'ib-ai-q5',
    trackId: 'ib-math-ai',
    moduleId: 'ib-ai-topic3-4',
    skillId: 'ib-ai-graphs',
    sectionId: 'ib-ai-hl',
    difficulty: 'Medium',
    estSeconds: 120,
    prompt: '[HL · Calculator Allowed] Using the deleted-vertex algorithm on $K_5$, vertex $A$ is removed. The MST of $\\{B,C,D,E\\}$ has weight $39$, and the four edges incident to $A$ have weights $14, 16, 19, 23$. If the Hamiltonian cycle $ABCEDA$ has weight $69$, what is the valid conclusion?',
    options: [
      'Lower bound is $69$, so $ABCEDA$ is an optimal TSP tour of weight $69$',
      'Lower bound is $72$, so $ABCEDA$ is invalid',
      'Lower bound is $53$, so optimal weight lies strictly below $69$',
      'Lower bound is $69$, so $ABCEDA$ is only a non-optimal upper bound'
    ],
    correctIndex: 0,
    hints: ['Add the two smallest edges incident to deleted vertex $A$ to the MST weight.'],
    explanation: 'Deleted-vertex lower bound $= \\text{MST}(\\{B,C,D,E\\}) + 14 + 16 = 39 + 30 = 69$. Because valid cycle $ABCEDA$ achieves weight $69$, lower bound $=$ upper bound, proving $69$ is optimal.'
  },
  {
    id: 'ib-ai-q6',
    trackId: 'ib-math-ai',
    moduleId: 'ib-ai-topic1',
    skillId: 'ib-ai-matrices',
    sectionId: 'ib-ai-hl',
    difficulty: 'Medium',
    estSeconds: 130,
    prompt: '[HL · Calculator Allowed] Each year in a two-provider market ($A$ and $B$), $10\\%$ of $A$ switches to $B$ and $15\\%$ of $B$ switches to $A$. Find the long-term steady-state proportions $(a, b)$.',
    options: ['$(0.60, 0.40)$', '$(0.40, 0.60)$', '$(0.525, 0.475)$', '$(0.50, 0.50)$'],
    correctIndex: 0,
    hints: ['Solve $T\\mathbf{s} = \\mathbf{s}$ using $0.90a + 0.15b = a$ and $a + b = 1$.'],
    explanation: 'From $0.90a + 0.15b = a$, we get $0.10a = 0.15b \\implies a = 1.5b$. Substituting into $a + b = 1$ gives $2.5b = 1 \\implies b = 0.40$ and $a = 0.60$. (Note $(0.525, 0.475)$ is only the 1-year state from a 50/50 split.)'
  },

  // ================= IB PHYSICS 2025 =================
  {
    id: 'ib-phys-q1',
    trackId: 'ib-physics',
    moduleId: 'ib-phys-theme-a-b-c',
    skillId: 'ib-phys-motion',
    sectionId: 'ib-phys-sl',
    difficulty: 'Medium',
    estSeconds: 130,
    prompt: '[2025 Syllabus · Calculator Allowed] A $3.0\\text{ kg}$ block slides down a rough $30^\\circ$ incline ($g = 9.8\\text{ m s}^{-2}$) with coefficient of dynamic friction $\\mu_d = 0.40$. What is its acceleration down the slope (to 2 s.f.)?',
    options: ['$1.5\\text{ m s}^{-2}$', '$4.9\\text{ m s}^{-2}$', '$3.4\\text{ m s}^{-2}$', '$8.3\\text{ m s}^{-2}$'],
    correctIndex: 0,
    hints: ['Resolve weight along the plane ($mg\\sin 30^\\circ$) and subtract dynamic friction ($\\mu_d mg\\cos 30^\\circ$).'],
    explanation: '✓ $W_\\parallel = mg\\sin 30^\\circ = 3.0(9.8)(0.5) = 14.7\\text{ N}$.\n✓ $R = mg\\cos 30^\\circ = 25.46\\text{ N}$, so $F_d = 0.40 \\times 25.46 = 10.18\\text{ N}$.\n✓ $a = \\frac{14.7 - 10.18}{3.0} = 1.51\\text{ m s}^{-2} \\approx 1.5\\text{ m s}^{-2}$.'
  },
  {
    id: 'ib-phys-q2',
    trackId: 'ib-physics',
    moduleId: 'ib-phys-theme-a-b-c',
    skillId: 'ib-phys-gas',
    sectionId: 'ib-phys-sl',
    difficulty: 'Medium',
    estSeconds: 140,
    prompt: '[2025 Syllabus · Calculator Allowed] A balloon holds $4.0\\text{ mol}$ of He at volume $V_0$ and pressure $P_0 = 100\\text{ kPa}$ inside a rigid tank of total volume $3V_0$. Air outside the balloon is pumped down to $n_{\\text{air}} = 2.0\\text{ mol}$ when the balloon bursts isothermally. Find the final pressure in the tank.',
    options: ['$50\\text{ kPa}$', '$33\\text{ kPa}$', '$150\\text{ kPa}$', '$67\\text{ kPa}$'],
    correctIndex: 0,
    hints: ['Sum total moles $n_{\\text{total}} = n_{\\text{He}} + n_{\\text{air}}$ inside total volume $3V_0$ at constant temperature $T$.'],
    explanation: '✓ Initially for the balloon: $P_0 V_0 = 4.0 RT$.\n✓ After bursting, $n_{\\text{total}} = 4.0 + 2.0 = 6.0\\text{ mol}$ occupy $3V_0$ at the same $T$.\n✓ $P_{\\text{final}}(3V_0) = 6.0 RT \\implies P_{\\text{final}} = \\frac{6.0}{3 \\times 4.0} P_0 = \\frac{1}{2}(100\\text{ kPa}) = 50\\text{ kPa}$.'
  },
  {
    id: 'ib-phys-q3',
    trackId: 'ib-physics',
    moduleId: 'ib-phys-theme-a-b-c',
    skillId: 'ib-phys-shm',
    sectionId: 'ib-phys-sl',
    difficulty: 'Hard',
    estSeconds: 100,
    prompt: '[2025 Paper 1A MCQ · Calculator Allowed] The length $L$ of a simple pendulum is increased by $16\\%$. What is the percentage increase in its period $T$ (to the nearest percent)?',
    options: ['$8\\%$', '$16\\%$', '$4\\%$', '$32\\%$'],
    correctIndex: 0,
    hints: ['Use $T = 2\\pi\\sqrt{L/g}$: compare $\\sqrt{1.16}$ or apply $\\frac{\\Delta T}{T} \\approx \\frac{1}{2}\\frac{\\Delta L}{L}$.'],
    explanation: '✓ Since $T \\propto L^{1/2}$, $T_{\\text{new}} = T\\sqrt{1.16} \\approx 1.077 T$, an increase of $7.7\\% \\approx 8\\%$ (matches fractional approximation $\\frac{1}{2} \\times 16\\% = 8\\%$).'
  },
  {
    id: 'ib-phys-q4',
    trackId: 'ib-physics',
    moduleId: 'ib-phys-theme-a-b-c',
    skillId: 'ib-phys-shm',
    sectionId: 'ib-phys-sl',
    difficulty: 'Medium',
    estSeconds: 120,
    prompt: '[2025 Syllabus · Calculator Allowed] A $2.0\\text{ kg}$ mass on a vertical spring undergoes SHM. Its $a$-$x$ graph is a straight line through the origin passing through $(+0.060\\text{ m}, -5.0\\text{ m s}^{-2})$. Calculate the spring constant $k$ (to 3 s.f.).',
    options: ['$167\\text{ N m}^{-1}$', '$83.3\\text{ N m}^{-1}$', '$0.30\\text{ N m}^{-1}$', '$333\\text{ N m}^{-1}$'],
    correctIndex: 0,
    hints: ['Combine Hooke’s law $F = -kx$ with Newton’s 2nd law $F = ma$ to interpret the gradient $a/x$.'],
    explanation: '✓ $a = -\\frac{k}{m} x \\implies \\text{gradient} = -\\frac{k}{m}$.\n✓ $k = -m\\frac{a}{x} = 2.0 \\times \\frac{5.0}{0.060} = 166.7 \\approx 167\\text{ N m}^{-1}$.'
  },
  {
    id: 'ib-phys-q5',
    trackId: 'ib-physics',
    moduleId: 'ib-phys-theme-d-e',
    skillId: 'ib-phys-fields',
    sectionId: 'ib-phys-hl',
    difficulty: 'Medium',
    estSeconds: 110,
    prompt: '[HL · 2025 Syllabus · Calculator Allowed] A satellite of mass $m$ orbits a planet of mass $M$ in a circular orbit of radius $r$. Which expression gives the orbital period $T$?',
    options: [
      '$2\\pi\\sqrt{\\frac{r^3}{GM}}$',
      '$2\\pi\\sqrt{\\frac{r^2}{GM}}$',
      '$2\\pi\\sqrt{\\frac{GM}{r^3}}$',
      '$2\\pi\\sqrt{\\frac{r^3}{Gm}}$'
    ],
    correctIndex: 0,
    hints: ['Equate gravitational force $\\frac{GMm}{r^2}$ to centripetal force $m\\omega^2 r$ with $\\omega = \\frac{2\\pi}{T}$.'],
    explanation: '✓ $\\frac{GMm}{r^2} = m\\left(\\frac{4\\pi^2 r}{T^2}\\right)$ («cancels satellite mass $m$»).\n✓ $T^2 = \\frac{4\\pi^2 r^3}{GM} \\implies T = 2\\pi\\sqrt{\\frac{r^3}{GM}}$.'
  },
  {
    id: 'ib-phys-q6',
    trackId: 'ib-physics',
    moduleId: 'ib-phys-theme-d-e',
    skillId: 'ib-phys-quantum',
    sectionId: 'ib-phys-hl',
    difficulty: 'Medium',
    estSeconds: 135,
    prompt: '[HL · 2025 Syllabus · Calculator Allowed] A photoelectric cathode has threshold frequency $f_c = 5.20\\times 10^{14}\\text{ Hz}$ and receives violet light at $f = 7.50\\times 10^{14}\\text{ Hz}$. Given $h = 6.63\\times 10^{-34}\\text{ J s}$ and $e = 1.60\\times 10^{-19}\\text{ C}$, calculate the stopping potential $V_s$ (to 2 s.f.).',
    options: ['$0.95\\text{ V}$', '$3.1\\text{ V}$', '$2.2\\text{ V}$', '$1.5\\text{ V}$'],
    correctIndex: 0,
    hints: ['Apply $eV_s = E_{k,\\max} = h(f - f_c)$ and divide Joules by $e$ to obtain Volts.'],
    explanation: '✓ $\\phi = hf_c$; $E_{k,\\max} = h(f - f_c) = 6.63\\times 10^{-34}(2.30\\times 10^{14}) = 1.525\\times 10^{-19}\\text{ J}$ («allow ECF from $\\phi$»).\n✓ $V_s = \\frac{1.525\\times 10^{-19}}{1.60\\times 10^{-19}} = 0.953\\text{ V} \\approx 0.95\\text{ V}$.'
  },
  {
    id: 'ti-math-q3', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'Solve for real $x$: $2^x = 32$.',
    options: ['$x = 4$', '$x = 5$', '$x = 6$', '$x = 16$'], correctIndex: 1,
    hints: ['Write 32 as a power of 2.'],
    explanation: '$32 = 2^5$, so $x = 5$.'
  },
  {
    id: 'ti-math-q4', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'Evaluate $\\log_3(27)$.',
    options: ['$3$', '$9$', '$2$', '$81$'], correctIndex: 0,
    hints: ['$\\log_b(a)$ asks: b raised to what gives a?'],
    explanation: '$3^3 = 27$, so $\\log_3(27) = 3$.'
  },
  {
    id: 'ti-math-q5', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'Solve the inequality $x^2 - 9 > 0$ for real $x$.',
    options: ['$x > 3$', '$-3 < x < 3$', '$x > 3$ or $x < -3$', '$x < -3$'], correctIndex: 2,
    hints: ['Factor as a difference of squares, then test signs.'],
    explanation: '$x^2 - 9 = (x-3)(x+3) > 0$ holds outside the roots: $x > 3$ or $x < -3$.'
  },
  {
    id: 'ti-math-q6', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'Solve $5^{x+1} = 125$ for real $x$.',
    options: ['$3$', '$1$', '$2$', '$4$'], correctIndex: 2,
    hints: ['Write 125 as a power of 5.'],
    explanation: '$125 = 5^3$, so $x + 1 = 3$ and $x = 2$.'
  },
  {
    id: 'ti-math-q7', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Easy', estSeconds: 45,
    prompt: 'Evaluate $\\ln(e^4)$.',
    options: ['$4$', '$e$', '$\\ln 4$', '$1$'], correctIndex: 0,
    hints: ['Natural log undoes the exponential.'],
    explanation: '$\\ln(e^4) = 4 \\cdot \\ln(e) = 4$.'
  },
  {
    id: 'ti-math-q8', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'If $\\log_2 x = 5$ and $\\log_2 y = 3$, find $\\log_2(x/y)$.',
    options: ['$5/3$', '$8$', '$2$', '$15$'], correctIndex: 2,
    hints: ['Use the quotient rule for logarithms.'],
    explanation: '$\\log_2(x/y) = \\log_2 x - \\log_2 y = 5 - 3 = 2$.'
  },
  {
    id: 'ti-logic-q1', trackId: 'tolc-i', moduleId: 'ti-mod-logic', skillId: 'ti-logic-deduction', sectionId: 'ti-logic',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'All Philoids are Zorps. Some Zorps are Tams. Which conclusion necessarily follows?',
    options: ['All Tams are Philoids.', 'Some Philoids are definitely Tams.', 'Nothing about Philoids and Tams follows necessarily.', 'No Zorps are Tams.'], correctIndex: 2,
    hints: ['The Tam-Zorps might be exactly the Zorps that are not Philoids.'],
    explanation: 'An existential overlap between Zorps and Tams tells us nothing forced about Philoids and Tams; no necessary conclusion follows.'
  },
  {
    id: 'ti-logic-q2', trackId: 'tolc-i', moduleId: 'ti-mod-logic', skillId: 'ti-logic-deduction', sectionId: 'ti-logic',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'What is the next term of the sequence $2, 6, 12, 20, 30, \\dots$?',
    options: ['$36$', '$42$', '$44$', '$40$'], correctIndex: 1,
    hints: ['Differences are 4, 6, 8, 10 — keep going.'],
    explanation: 'Differences increase by 2 each time; next difference is 12, giving $30 + 12 = 42$.'
  },
  {
    id: 'ti-logic-q3', trackId: 'tolc-i', moduleId: 'ti-mod-logic', skillId: 'ti-logic-deduction', sectionId: 'ti-logic',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'Today is Wednesday. What day of the week will it be in exactly 100 days?',
    options: ['Monday', 'Thursday', 'Friday', 'Sunday'], correctIndex: 2,
    hints: ['Only the remainder modulo 7 matters.'],
    explanation: '$100 = 14 \\cdot 7 + 2$, so 100 days after Wednesday is Friday.'
  },
  {
    id: 'ti-logic-q4', trackId: 'tolc-i', moduleId: 'ti-mod-logic', skillId: 'ti-logic-deduction', sectionId: 'ti-logic',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'Which statement is the contrapositive of: "If it rains, then the ground is wet"?',
    options: ['If the ground is not wet, then it did not rain.', 'If the ground is wet, then it rained.', 'If it does not rain, then the ground is not wet.', 'It rains only if the ground is wet.'], correctIndex: 0,
    hints: ['Negate both parts and swap them.'],
    explanation: 'Contrapositive: negate and swap — "If the ground is not wet, then it did not rain." It is logically equivalent to the original.'
  },
  {
    id: 'ti-logic-q5', trackId: 'tolc-i', moduleId: 'ti-mod-logic', skillId: 'ti-logic-deduction', sectionId: 'ti-logic',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'A price rises by 20% and then falls by 20%. Compared with the original price, the final price is:',
    options: ['the same', '2% higher', '4% lower', '4% higher'], correctIndex: 2,
    hints: ['Track a concrete starting price such as 100.'],
    explanation: '$100 \\to 120 \\to 96$. The final price is 4% lower than the original.'
  },
  {
    id: 'ti-logic-q6', trackId: 'tolc-i', moduleId: 'ti-mod-logic', skillId: 'ti-logic-deduction', sectionId: 'ti-logic',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'In a class of 30 students, 18 play football, 12 play basketball, and 5 play both. How many play at least one of the two sports?',
    options: ['30', '28', '25', '23'], correctIndex: 2,
    hints: ['Add both groups, then subtract the overlap counted twice.'],
    explanation: '$18 + 12 - 5 = 25$ students play at least one sport (inclusion-exclusion).'
  },
  {
    id: 'ti-sci-q1', trackId: 'tolc-i', moduleId: 'ti-mod-sciences', skillId: 'ti-sciences-basics', sectionId: 'ti-sciences',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'What is the pH of a $0.1\\text{ M}$ NaOH solution at 25 °C? (Assume complete dissociation.)',
    options: ['$1$', '$7$', '$10$', '$13$'], correctIndex: 3,
    hints: ['Compute pOH first, then use pH + pOH = 14.'],
    explanation: '$[OH^-] = 0.1$, so $pOH = 1$ and $pH = 14 - 1 = 13$.'
  },
  {
    id: 'ti-sci-q2', trackId: 'tolc-i', moduleId: 'ti-mod-sciences', skillId: 'ti-sciences-basics', sectionId: 'ti-sciences',
    difficulty: 'Easy', estSeconds: 45,
    prompt: 'Which of the following is the SI unit of energy?',
    options: ['Watt', 'Pascal', 'Joule', 'Newton'], correctIndex: 2,
    hints: ['Work and energy share the same unit.'],
    explanation: 'Energy is measured in joules (J); watt is power, pascal is pressure, newton is force.'
  },
  {
    id: 'ti-sci-q3', trackId: 'tolc-i', moduleId: 'ti-mod-sciences', skillId: 'ti-sciences-basics', sectionId: 'ti-sciences',
    difficulty: 'Easy', estSeconds: 45,
    prompt: 'At sea level, pure water boils at approximately:',
    options: ['$90\\ ^\\circ\\text{C}$', '$100\\ ^\\circ\\text{C}$', '$80\\ ^\\circ\\text{C}$', '$120\\ ^\\circ\\text{C}$'], correctIndex: 1,
    hints: ['Standard pressure reference point.'],
    explanation: 'At 1 atm, water boils at 100 °C.'
  },
  {
    id: 'ti-sci-q4', trackId: 'tolc-i', moduleId: 'ti-mod-sciences', skillId: 'ti-sciences-basics', sectionId: 'ti-sciences',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'A sample has mass $50\\text{ g}$ and volume $25\\text{ cm}^3$. Its density is:',
    options: ['$0.5\\text{ g/cm}^3$', '$1\\text{ g/cm}^3$', '$2.5\\text{ g/cm}^3$', '$2\\text{ g/cm}^3$'], correctIndex: 3,
    hints: ['Density = mass / volume.'],
    explanation: '$\\rho = 50 / 25 = 2\\text{ g/cm}^3$.'
  },
  {
    id: 'ti-sci-q5', trackId: 'tolc-i', moduleId: 'ti-mod-sciences', skillId: 'ti-sciences-basics', sectionId: 'ti-sciences',
    difficulty: 'Easy', estSeconds: 45,
    prompt: 'Which gas is released into the air during photosynthesis?',
    options: ['Carbon dioxide', 'Nitrogen', 'Oxygen', 'Hydrogen'], correctIndex: 2,
    hints: ['Plants take in CO2 and release the other product.'],
    explanation: 'Photosynthesis releases oxygen as a by-product while fixing carbon into glucose.'
  },
  {
    id: 'ti-sci-q6', trackId: 'tolc-i', moduleId: 'ti-mod-sciences', skillId: 'ti-sciences-basics', sectionId: 'ti-sciences',
    difficulty: 'Easy', estSeconds: 45,
    prompt: 'What is the atomic number of carbon?',
    options: ['$12$', '$6$', '$14$', '$8$'], correctIndex: 1,
    hints: ['Atomic number counts protons, not mass.'],
    explanation: 'Carbon has 6 protons, so its atomic number is 6 (mass number is about 12).'
  },
  {
    id: 'ts-math-q2', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-quadratics', sectionId: 'ts-math',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'What is the product of the roots of $x^2 - 5x + 6 = 0$?',
    options: ['$5$', '$-6$', '$6$', '$-5$'], correctIndex: 2,
    hints: ['For $ax^2+bx+c$, product of roots is $c/a$.'],
    explanation: 'Product $= c/a = 6/1 = 6$ (roots are 2 and 3).'
  },
  {
    id: 'ts-math-q3', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-quadratics', sectionId: 'ts-math',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'At which $x$-value does the parabola $y = x^2 - 8x + 15$ reach its vertex?',
    options: ['$8$', '$4$', '$-4$', '$15$'], correctIndex: 1,
    hints: ['Vertex x-coordinate is $-b/(2a)$.'],
    explanation: '$x_V = -(-8)/2 = 4$.'
  },
  {
    id: 'ts-math-q4', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-quadratics', sectionId: 'ts-math',
    difficulty: 'Medium', estSeconds: 75,
    prompt: 'The equation $x^2 + 2x + 5 = 0$ has:',
    options: ['two distinct real roots', 'one double real root', 'infinitely many roots', 'no real roots'], correctIndex: 3,
    hints: ['Check the discriminant sign.'],
    explanation: '$\\Delta = 4 - 20 = -16 < 0$, so there are no real roots.'
  },
  {
    id: 'ts-reas-q1', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-reasoning-problems', sectionId: 'ts-reasoning',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'A train travels at $60\\text{ km/h}$ for $2.5$ hours. How far does it travel?',
    options: ['$120\\text{ km}$', '$135\\text{ km}$', '$150\\text{ km}$', '$180\\text{ km}$'], correctIndex: 2,
    hints: ['Distance = speed × time.'],
    explanation: '$60 \\times 2.5 = 150\\text{ km}$.'
  },
  {
    id: 'ts-reas-q2', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-reasoning-problems', sectionId: 'ts-reasoning',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'Worker A completes a job in 6 hours, worker B in 3 hours. Working together, how long do they take?',
    options: ['$2$ hours', '$4.5$ hours', '$3$ hours', '$1$ hour'], correctIndex: 0,
    hints: ['Add their rates: jobs per hour.'],
    explanation: 'Rate $= 1/6 + 1/3 = 1/2$ job per hour, so time $= 2$ hours.'
  },
  {
    id: 'ts-reas-q3', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-reasoning-problems', sectionId: 'ts-reasoning',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'What is the next term of the sequence $1, 1, 2, 3, 5, 8, \\dots$?',
    options: ['$10$', '$11$', '$12$', '$13$'], correctIndex: 3,
    hints: ['Each term is the sum of the two before it.'],
    explanation: 'Fibonacci pattern: $5 + 8 = 13$.'
  },
  {
    id: 'ts-reas-q4', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-reasoning-problems', sectionId: 'ts-reasoning',
    difficulty: 'Easy', estSeconds: 75,
    prompt: 'Three workers build a wall in 6 days at the same individual rate. Six workers would take:',
    options: ['$12$ days', '$3$ days', '$6$ days', '$2$ days'], correctIndex: 1,
    hints: ['Total work is fixed — count worker-days.'],
    explanation: 'Work = $3 \\times 6 = 18$ worker-days; with 6 workers, $18/6 = 3$ days.'
  },
  {
    id: 'tm-chem-q2', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-ph-moles', sectionId: 'tm-chem',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'How many moles are in $36\\text{ g}$ of water? ($M(\\text{H}_2\\text{O}) = 18\\text{ g/mol}$)',
    options: ['$0.5$', '$1$', '$2$', '$3$'], correctIndex: 2,
    hints: ['Moles = mass / molar mass.'],
    explanation: '$36 / 18 = 2$ mol.'
  },
  {
    id: 'tm-chem-q3', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-ph-moles', sectionId: 'tm-chem',
    difficulty: 'Easy', estSeconds: 45,
    prompt: 'What is the molar mass of carbon dioxide, $\\text{CO}_2$? ($C=12$, $O=16$)',
    options: ['$44\\text{ g/mol}$', '$28\\text{ g/mol}$', '$32\\text{ g/mol}$', '$12\\text{ g/mol}$'], correctIndex: 0,
    hints: ['Add the atoms: one carbon, two oxygens.'],
    explanation: '$12 + 2(16) = 44\\text{ g/mol}$.'
  },
  {
    id: 'tm-chem-q4', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-ph-moles', sectionId: 'tm-chem',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'A solution contains $0.5$ mol of solute in $0.25\\text{ L}$. Its molar concentration is:',
    options: ['$0.125\\text{ M}$', '$2\\text{ M}$', '$0.5\\text{ M}$', '$4\\text{ M}$'], correctIndex: 1,
    hints: ['Concentration = moles / litres.'],
    explanation: '$0.5 / 0.25 = 2\\text{ M}$.'
  },
  {
    id: 'tm-phys-q1', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-physics-basics', sectionId: 'tm-phys',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'A $5\\text{ kg}$ object accelerates at $4\\text{ m/s}^2$. The net force is:',
    options: ['$1.25\\text{ N}$', '$9\\text{ N}$', '$20\\text{ N}$', '$40\\text{ N}$'], correctIndex: 2,
    hints: ['Newton second law: $F = ma$.'],
    explanation: '$F = 5 \\times 4 = 20\\text{ N}$.'
  },
  {
    id: 'tm-phys-q2', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-physics-basics', sectionId: 'tm-phys',
    difficulty: 'Medium', estSeconds: 75,
    prompt: 'What is the kinetic energy of a $2\\text{ kg}$ object moving at $3\\text{ m/s}$?',
    options: ['$9\\text{ J}$', '$12\\text{ J}$', '$18\\text{ J}$', '$6\\text{ J}$'], correctIndex: 0,
    hints: ['Use $E_k = \\tfrac{1}{2}mv^2$.'],
    explanation: '$E_k = \\tfrac{1}{2}(2)(3^2) = 9\\text{ J}$.'
  },
  {
    id: 'tm-phys-q3', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-physics-basics', sectionId: 'tm-phys',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'A $12\\text{ V}$ source drives current through a $3\\text{ }\\Omega$ resistor. The current is:',
    options: ['$36\\text{ A}$', '$15\\text{ A}$', '$9\\text{ A}$', '$4\\text{ A}$'], correctIndex: 3,
    hints: ['Ohm law: $V = IR$.'],
    explanation: '$I = V/R = 12/3 = 4\\text{ A}$.'
  },
  {
    id: 'tm-phys-q4', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-physics-basics', sectionId: 'tm-phys',
    difficulty: 'Easy', estSeconds: 45,
    prompt: 'A runner covers $100\\text{ m}$ in $20\\text{ s}$. Her average speed is:',
    options: ['$2\\text{ m/s}$', '$5\\text{ m/s}$', '$10\\text{ m/s}$', '$20\\text{ m/s}$'], correctIndex: 1,
    hints: ['Speed = distance / time.'],
    explanation: '$100 / 20 = 5\\text{ m/s}$.'
  },
  {
    id: 'ti-math-q9', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'Solve $\\log_3(x) + \\log_3(x-2) = 1$ for real $x$.',
    options: ['$x = 3$', '$x = 9$', '$x = -1$', '$x = 1$ or $x = 3$'], correctIndex: 0,
    hints: ['Combine into one log, and remember $x > 2$ for the domain.'],
    explanation: '$\\log_3(x(x-2)) = 1 \\implies x^2 - 2x = 3 \\implies x = 3$ (rejecting $x=-1$ by domain).'
  },
  {
    id: 'ti-math-q10', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'If $2^{x} = 10$, then $2^{x+3} =$',
    options: ['$13$', '$20$', '$80$', '$1000$'], correctIndex: 2,
    hints: ['Multiplying the exponent by adding 3 multiplies the value by $2^3$.'],
    explanation: '$2^{x+3} = 2^3 \\cdot 2^x = 8 \\cdot 10 = 80$.'
  },
  {
    id: 'ti-math-q11', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'Which value satisfies $\\log_{10}(1000) = y$?',
    options: ['$2$', '$3$', '$10$', '$100$'], correctIndex: 1,
    hints: ['10 raised to what gives 1000?'],
    explanation: '$10^3 = 1000$, so $y = 3$.'
  },
  {
    id: 'ti-math-q12', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'Solve $\\frac{x-1}{x+2} > 0$ for real $x$.',
    options: ['$x > 1$', '$-2 < x < 1$', '$x < -2$ or $x > 1$', '$x > -2$'], correctIndex: 2,
    hints: ['Sign chart with critical points at $x = 1$ and $x = -2$.'],
    explanation: 'The quotient is positive outside the roots: $x < -2$ or $x > 1$.'
  },
  {
    id: 'ti-math-q13', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Hard', estSeconds: 120,
    prompt: 'How many real solutions does $2^x = x^2$ have?',
    options: ['$0$', '$1$', '$2$', '$3$'], correctIndex: 3,
    hints: ['Check integer solutions first, then the behaviour for negative x.'],
    explanation: '$x = 2$ and $x = 4$ are solutions, plus one negative solution where the curves cross for $x < 0$: 3 in total.'
  },
  {
    id: 'ti-math-q14', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'Simplify $\\log_2(8) + \\log_2(4)$.',
    options: ['$5$', '$32$', '$12$', '$6$'], correctIndex: 0,
    hints: ['Evaluate each term, or combine into one log.'],
    explanation: '$3 + 2 = 5$ (also $\\log_2 32 = 5$).'
  },
  {
    id: 'ti-math-q15', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'Solve $3^{2x} - 7 \\cdot 3^x + 6 = 0$. The larger solution is:',
    options: ['$\\ln 6$', '$\\ln 3$', '$1$', '$\\log_3 6$'], correctIndex: 3,
    hints: ['Substitute $t = 3^x$ and factor the quadratic.'],
    explanation: 'With $t = 3^x$: $t^2 - 7t + 6 = 0$ gives $t = 1$ or $6$; the larger $x$ is $\\ln 6 / \\ln 3$ form — equivalently $\\log_3 6$.'
  },
  {
    id: 'ti-math-q16', trackId: 'tolc-i', moduleId: 'ti-mod-algebra', skillId: 'ti-algebra-logs', sectionId: 'ti-math',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'If $e^{2x} = 5$, then $x =$',
    options: ['$\\ln 5$', '$\\tfrac{1}{2}\\ln 5$', '$\\ln 25$', '$\\tfrac{\\ln 5}{5}$'], correctIndex: 1,
    hints: ['Take natural logs of both sides.'],
    explanation: '$2x = \\ln 5$, so $x = \\tfrac{1}{2}\\ln 5$.'
  },
  {
    id: 'ti-logic-q7', trackId: 'tolc-i', moduleId: 'ti-mod-logic', skillId: 'ti-logic-deduction', sectionId: 'ti-logic',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'If every Blep is a Mip, and no Mip is a Rip, which statement must be true?',
    options: ['Some Bleps are Rips.', 'No Blep is a Rip.', 'Every Rip is a Blep.', 'Some Mips are Rips.'], correctIndex: 1,
    hints: ['Follow the chain Blep inside Mip, Rip outside Mip.'],
    explanation: 'Bleps are inside Mips and Rips are disjoint from Mips, so no Blep can be a Rip.'
  },
  {
    id: 'ti-logic-q8', trackId: 'tolc-i', moduleId: 'ti-mod-logic', skillId: 'ti-logic-deduction', sectionId: 'ti-logic',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'A book costs twice as much as a pen. Together they cost 15. The pen costs:',
    options: ['$3$', '$5$', '$7.50$', '$10$'], correctIndex: 1,
    hints: ['Let the pen price be x; the book is 2x.'],
    explanation: '$x + 2x = 15 \\implies x = 5$.'
  },
  {
    id: 'ti-logic-q9', trackId: 'tolc-i', moduleId: 'ti-mod-logic', skillId: 'ti-logic-deduction', sectionId: 'ti-logic',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'Three friends have ages in ratio 2 : 3 : 5 and their ages sum to 60. The oldest is:',
    options: ['$20$', '$24$', '$30$', '$36$'], correctIndex: 2,
    hints: ['The total has 10 parts.'],
    explanation: 'Each part is 6 years; the oldest is $5 \\times 6 = 30$.'
  },
  {
    id: 'ti-logic-q10', trackId: 'tolc-i', moduleId: 'ti-mod-logic', skillId: 'ti-logic-deduction', sectionId: 'ti-logic',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'Which number does not belong: 121, 144, 169, 190, 196?',
    options: ['$121$', '$144$', '$169$', '$190$'], correctIndex: 3,
    hints: ['Four are perfect squares.'],
    explanation: '$11^2, 12^2, 13^2, 14^2$ — 190 is not a perfect square.'
  },
  {
    id: 'ti-sci-q7', trackId: 'tolc-i', moduleId: 'ti-mod-sciences', skillId: 'ti-sciences-basics', sectionId: 'ti-sciences',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'An electric current of $2\\text{ A}$ flows for $30\\text{ s}$. The charge transferred is:',
    options: ['$15\\text{ C}$', '$32\\text{ C}$', '$60\\text{ C}$', '$120\\text{ C}$'], correctIndex: 2,
    hints: ['Charge = current × time.'],
    explanation: '$Q = IT = 2 \\times 30 = 60\\text{ C}$.'
  },
  {
    id: 'ti-sci-q8', trackId: 'tolc-i', moduleId: 'ti-mod-sciences', skillId: 'ti-sciences-basics', sectionId: 'ti-sciences',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'Which organelle is the main site of ATP production in eukaryotic cells?',
    options: ['Nucleus', 'Ribosome', 'Golgi apparatus', 'Mitochondrion'], correctIndex: 3,
    hints: ['Think cellular respiration.'],
    explanation: 'Mitochondria produce most ATP via oxidative phosphorylation.'
  },
  {
    id: 'ti-sci-q9', trackId: 'tolc-i', moduleId: 'ti-mod-sciences', skillId: 'ti-sciences-basics', sectionId: 'ti-sciences',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'What is the chemical formula of table salt?',
    options: ['$\\text{NaCl}$', '$\\text{KCl}$', '$\\text{NaOH}$', '$\\text{HCl}$'], correctIndex: 0,
    hints: ['Sodium plus chlorine.'],
    explanation: 'Table salt is sodium chloride, NaCl.'
  },
  {
    id: 'ti-sci-q10', trackId: 'tolc-i', moduleId: 'ti-mod-sciences', skillId: 'ti-sciences-basics', sectionId: 'ti-sciences',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'A wave has frequency $50\\text{ Hz}$ and speed $340\\text{ m/s}$. Its wavelength is:',
    options: ['$6.8\\text{ m}$', '$17\\text{ m}$', '$0.15\\text{ m}$', '$340\\text{ m}$'], correctIndex: 0,
    hints: ['Use $v = f\\lambda$.'],
    explanation: '$\\lambda = v/f = 340/50 = 6.8\\text{ m}$.'
  },
  {
    id: 'ts-math-q5', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-quadratics', sectionId: 'ts-math',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'The sum of the roots of $2x^2 - 8x + 3 = 0$ is:',
    options: ['$3/2$', '$4$', '$-4$', '$3$'], correctIndex: 1,
    hints: ['Sum of roots = $-b/a$.'],
    explanation: '$-b/a = 8/2 = 4$.'
  },
  {
    id: 'ts-math-q6', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-quadratics', sectionId: 'ts-math',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'Factor $x^2 - 36$ completely:',
    options: ['$(x-6)^2$', '$(x-18)(x+2)$', '$(x-6)(x+6)$', '$(x+36)(x-1)$'], correctIndex: 2,
    hints: ['Difference of squares.'],
    explanation: '$x^2 - 36 = (x-6)(x+6)$.'
  },
  {
    id: 'ts-math-q7', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-quadratics', sectionId: 'ts-math',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'For which $a$ does $ax^2 + 4x + 1 = 0$ have a double root (discriminant zero)?',
    options: ['$a = 1$', '$a = 4$', '$a = 16$', '$a = 2$'], correctIndex: 1,
    hints: ['Set $b^2 - 4ac = 0$ and solve for a.'],
    explanation: '$16 - 4a = 0 \\implies a = 4$.'
  },
  {
    id: 'ts-math-q8', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-quadratics', sectionId: 'ts-math',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'The minimum value of $y = (x-3)^2 + 5$ is:',
    options: ['$3$', '$5$', '$0$', '$9$'], correctIndex: 1,
    hints: ['The squared term is never negative.'],
    explanation: '$(x-3)^2 \\ge 0$, so the minimum is $5$ at $x = 3$.'
  },
  {
    id: 'ts-reas-q5', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-reasoning-problems', sectionId: 'ts-reasoning',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'A shopkeeper buys an item for 80 and sells it at a 25% profit. The selling price is:',
    options: ['$95$', '$100$', '$105$', '$20$'], correctIndex: 1,
    hints: ['25% of the cost price, added on.'],
    explanation: '$80 + 0.25(80) = 100$.'
  },
  {
    id: 'ts-reas-q6', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-reasoning-problems', sectionId: 'ts-reasoning',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'If 4 machines pack 800 boxes in 5 hours, how many boxes do 4 machines pack in 1 hour?',
    options: ['$40$', '$160$', '$200$', '$800$'], correctIndex: 1,
    hints: ['Divide total output by hours first.'],
    explanation: '$800/5 = 160$ boxes per hour for the 4 machines together.'
  },
  {
    id: 'ts-reas-q7', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-reasoning-problems', sectionId: 'ts-reasoning',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'A ladder rests against a wall: foot 6 m from the wall, top reaches 8 m up. The ladder length is:',
    options: ['$10\\text{ m}$', '$14\\text{ m}$', '$9\\text{ m}$', '$12\\text{ m}$'], correctIndex: 0,
    hints: ['Right triangle: hypotenuse by Pythagoras.'],
    explanation: '$\\sqrt{6^2 + 8^2} = \\sqrt{100} = 10\\text{ m}$.'
  },
  {
    id: 'ts-reas-q8', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-reasoning-problems', sectionId: 'ts-reasoning',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'The average of 12, 18, 24, and 30 is:',
    options: ['$21$', '$20$', '$22$', '$84$'], correctIndex: 0,
    hints: ['Add them, then divide by 4.'],
    explanation: '$(12+18+24+30)/4 = 84/4 = 21$.'
  },
  {
    id: 'ts-reas-q9', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-reasoning-problems', sectionId: 'ts-reasoning',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'A tap fills a tank in 4 hours; a drain empties it in 6 hours. With both open, the tank fills in:',
    options: ['$10$ hours', '$12$ hours', '$5$ hours', '$2.4$ hours'], correctIndex: 1,
    hints: ['Net rate = fill rate minus drain rate.'],
    explanation: 'Net rate $= 1/4 - 1/6 = 1/12$ tank/hour, so 12 hours.'
  },
  {
    id: 'ts-reas-q10', trackId: 'tolc-s', moduleId: 'ts-mod-functions', skillId: 'ts-reasoning-problems', sectionId: 'ts-reasoning',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'Which fraction is largest: $3/7$, $4/9$, $5/11$, $2/5$?',
    options: ['$3/7$', '$4/9$', '$5/11$', '$2/5$'], correctIndex: 2,
    hints: ['Compare decimals or cross-multiply.'],
    explanation: 'Decimals: $3/7\\approx0.429$, $4/9\\approx0.444$, $5/11\\approx0.455$, $2/5=0.40$. Largest is $5/11$.'
  },
  {
    id: 'tm-chem-q5', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-ph-moles', sectionId: 'tm-chem',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'How many moles of oxygen atoms are in 2 mol of $\\text{CO}_2$?',
    options: ['$2$', '$4$', '$1$', '$6$'], correctIndex: 1,
    hints: ['Each molecule has 2 oxygen atoms.'],
    explanation: '$2 \\text{ mol CO}_2 \\times 2 = 4$ mol of O atoms.'
  },
  {
    id: 'tm-chem-q6', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-ph-moles', sectionId: 'tm-chem',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'What is the oxidation number of oxygen in $\\text{H}_2\\text{O}$?',
    options: ['$+1$', '$-2$', '$0$', '$+2$'], correctIndex: 1,
    hints: ['Hydrogen is +1; the molecule is neutral.'],
    explanation: 'Two H at +1 need oxygen at −2 for neutrality.'
  },
  {
    id: 'tm-chem-q7', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-ph-moles', sectionId: 'tm-chem',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'Balancing $\\text{CH}_4 + \\text{O}_2 \\to \\text{CO}_2 + \\text{H}_2\\text{O}$, the coefficient of $\\text{O}_2$ is:',
    options: ['$1$', '$2$', '$3$', '$4$'], correctIndex: 1,
    hints: ['Count oxygens on the right: 2 + 2... balance H first.'],
    explanation: '$\\text{CH}_4 + 2\\text{O}_2 \\to \\text{CO}_2 + 2\\text{H}_2\\text{O}$ balances all atoms.'
  },
  {
    id: 'tm-chem-q8', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-ph-moles', sectionId: 'tm-chem',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'Which species is a strong acid in aqueous solution?',
    options: ['$\\text{HCl}$', '$\\text{CH}_3\\text{COOH}$', '$\\text{NH}_3$', '$\\text{H}_2\\text{O}$'], correctIndex: 0,
    hints: ['Strong acids dissociate completely.'],
    explanation: 'HCl dissociates completely in water; acetic acid is weak, ammonia is a base.'
  },
  {
    id: 'tm-phys-q5', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-physics-basics', sectionId: 'tm-phys',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'A $10\\text{ N}$ force moves an object $3\\text{ m}$ in its direction. The work done is:',
    options: ['$30\\text{ J}$', '$13\\text{ J}$', '$3.3\\text{ J}$', '$300\\text{ J}$'], correctIndex: 0,
    hints: ['Work = force × distance (along the force).'],
    explanation: '$W = Fd = 10 \\times 3 = 30\\text{ J}$.'
  },
  {
    id: 'tm-phys-q6', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-physics-basics', sectionId: 'tm-phys',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'Gravitational potential energy of a $2\\text{ kg}$ mass at height $5\\text{ m}$ ($g \\approx 10\\text{ m/s}^2$) is:',
    options: ['$10\\text{ J}$', '$50\\text{ J}$', '$100\\text{ J}$', '$7\\text{ J}$'], correctIndex: 2,
    hints: ['Use $E_p = mgh$.'],
    explanation: '$E_p = 2 \\times 10 \\times 5 = 100\\text{ J}$.'
  },
  {
    id: 'tm-phys-q7', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-physics-basics', sectionId: 'tm-phys',
    difficulty: 'Easy', estSeconds: 60,
    prompt: 'Momentum of a $4\\text{ kg}$ object moving at $5\\text{ m/s}$ is:',
    options: ['$9\\text{ kg m/s}$', '$20\\text{ kg m/s}$', '$0.8\\text{ kg m/s}$', '$45\\text{ kg m/s}$'], correctIndex: 1,
    hints: ['Momentum = mass × velocity.'],
    explanation: '$p = mv = 4 \\times 5 = 20\\text{ kg m/s}$.'
  },
  {
    id: 'tm-phys-q8', trackId: 'tolc-med', moduleId: 'tm-mod-stoich', skillId: 'tm-physics-basics', sectionId: 'tm-phys',
    difficulty: 'Medium', estSeconds: 90,
    prompt: 'Two resistors $4\\text{ }\\Omega$ and $6\\text{ }\\Omega$ in parallel have equivalent resistance:',
    options: ['$10\\text{ }\\Omega$', '$2.4\\text{ }\\Omega$', '$5\\text{ }\\Omega$', '$1.5\\text{ }\\Omega$'], correctIndex: 1,
    hints: ['Use $1/R = 1/R_1 + 1/R_2$.'],
    explanation: '$1/R = 1/4 + 1/6 = 5/12$, so $R = 12/5 = 2.4\\text{ }\\Omega$.'
  },

  // ================= IB MATH AA EXPANSION (P1 + P2) =================
  {
    id: 'ib-aa-q7', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic1', skillId: 'ib-aa-logs', sectionId: 'ib-aa-p1',
    difficulty: 'Medium', estSeconds: 100,
    prompt: '[Paper 1 · Calculator Not Allowed] Find the sum of all real solutions to $2^{2x} - 6 \\cdot 2^x + 8 = 0$.',
    options: ['$3$', '$6$', '$8$', '$2$'], correctIndex: 0,
    hints: ['Substitute $t = 2^x > 0$ and solve the resulting quadratic in $t$.'],
    explanation: 'With $t = 2^x$: $t^2 - 6t + 8 = 0 \\implies (t-2)(t-4) = 0$, so $2^x = 2 \\implies x = 1$ and $2^x = 4 \\implies x = 2$. Sum $= 1 + 2 = 3$.'
  },
  {
    id: 'ib-aa-q8', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic1', skillId: 'ib-aa-logs', sectionId: 'ib-aa-p1',
    difficulty: 'Easy', estSeconds: 90,
    prompt: '[Paper 1 · Calculator Not Allowed] For which values of $k$ does $x^2 + kx + 9 = 0$ have no real roots?',
    options: ['$k < 6$', '$-6 < k < 6$', '$k > 6$ or $k < -6$', '$-9 < k < 9$'], correctIndex: 1,
    hints: ['A quadratic has no real roots when its discriminant $\\Delta = b^2 - 4ac < 0$.'],
    explanation: 'Require $\\Delta = k^2 - 4(1)(9) < 0 \\implies k^2 < 36 \\implies -6 < k < 6$.'
  },
  {
    id: 'ib-aa-q9', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic1', skillId: 'ib-aa-complex', sectionId: 'ib-aa-p1',
    difficulty: 'Medium', estSeconds: 120,
    prompt: '[HL · Paper 1 · Calculator Not Allowed] Evaluate $(1 + i\\sqrt{3})^6$ in exact Cartesian form.',
    options: ['$-64$', '$64i$', '$64$', '$32$'], correctIndex: 2,
    hints: ['Write $1 + i\\sqrt{3} = 2(\\cos\\frac{\\pi}{3} + i\\sin\\frac{\\pi}{3})$ and apply de Moivre’s theorem.'],
    explanation: 'Here $r = \\sqrt{1 + 3} = 2$ and $\\theta = \\frac{\\pi}{3}$. Thus $(1 + i\\sqrt{3})^6 = 2^6(\\cos 2\\pi + i\\sin 2\\pi) = 64(1 + 0) = 64$.'
  },
  {
    id: 'ib-aa-q10', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic1', skillId: 'ib-aa-complex', sectionId: 'ib-aa-p1',
    difficulty: 'Easy', estSeconds: 85,
    prompt: '[HL · Paper 1 · Calculator Not Allowed] A cubic polynomial with real coefficients has roots $2$ and $1 + 3i$. What is the sum of all three roots?',
    options: ['$3 + 3i$', '$2$', '$6$', '$4$'], correctIndex: 3,
    hints: ['Complex roots of real polynomials come in conjugate pairs.'],
    explanation: 'By the conjugate root theorem, the third root is $1 - 3i$. Sum $= 2 + (1 + 3i) + (1 - 3i) = 4$.'
  },
  {
    id: 'ib-aa-q11', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic5', skillId: 'ib-aa-calc', sectionId: 'ib-aa-p1',
    difficulty: 'Medium', estSeconds: 110,
    prompt: '[Paper 1 · Calculator Not Allowed] Find the exact value of $\\int_0^2 \\frac{2x}{x^2 + 1}\\,dx$.',
    options: ['$\\ln 5$', '$\\ln 4$', '$2\\ln 5$', '$\\frac{1}{2}\\ln 5$'], correctIndex: 0,
    hints: ['Notice the numerator is the derivative of the denominator: $\\int \\frac{f\'(x)}{f(x)}\\,dx = \\ln|f(x)|$.'],
    explanation: '$\\int_0^2 \\frac{2x}{x^2 + 1}\\,dx = \\bigl[\\ln(x^2 + 1)\\bigr]_0^2 = \\ln 5 - \\ln 1 = \\ln 5$.'
  },
  {
    id: 'ib-aa-q12', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic5', skillId: 'ib-aa-calc', sectionId: 'ib-aa-p1',
    difficulty: 'Hard', estSeconds: 140,
    prompt: '[Paper 1 · Calculator Not Allowed] A particle has velocity $v(t) = 3t^2 - 12\\text{ m s}^{-1}$ for $t \\ge 0$. Find the total distance travelled on $[0, 3]$.',
    options: ['$9\\text{ m}$', '$23\\text{ m}$', '$16\\text{ m}$', '$25\\text{ m}$'], correctIndex: 1,
    hints: ['Solve $v(t) = 0$ to find where direction reverses, then add absolute displacements on each interval.'],
    explanation: '$v(t) = 0$ at $t = 2$. With $s(t) = t^3 - 12t$: on $[0, 2]$, $\\Delta s = -16 - 0 = -16$; on $[2, 3]$, $\\Delta s = -9 - (-16) = +7$. Total distance $= 16 + 7 = 23\\text{ m}$.'
  },
  {
    id: 'ib-aa-q13', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic5', skillId: 'ib-aa-calc', sectionId: 'ib-aa-p1',
    difficulty: 'Easy', estSeconds: 90,
    prompt: '[Paper 1 · Calculator Not Allowed] Find the gradient of the tangent to $y = x e^{2x}$ at $x = 0$.',
    options: ['$0$', '$2$', '$1$', '$e$'], correctIndex: 2,
    hints: ['Differentiate using the product rule before substituting $x = 0$.'],
    explanation: '$y\' = 1 \\cdot e^{2x} + x \\cdot 2e^{2x} = e^{2x}(1 + 2x)$. At $x = 0$, $y\'(0) = 1(1) = 1$.'
  },
  {
    id: 'ib-aa-q14', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic4', skillId: 'ib-aa-prob-gdc', sectionId: 'ib-aa-p2',
    difficulty: 'Easy', estSeconds: 95,
    prompt: '[Paper 2 · Calculator Allowed] Events $A$ and $B$ satisfy $\\Pr(A) = 0.5$, $\\Pr(B) = 0.4$, and $\\Pr(A \\cup B) = 0.7$. Find $\\Pr(A \\mid B)$.',
    options: ['$0.40$', '$0.20$', '$0.28$', '$0.50$'], correctIndex: 3,
    hints: ['First find $\\Pr(A \\cap B) = \\Pr(A) + \\Pr(B) - \\Pr(A \\cup B)$, then divide by $\\Pr(B)$.'],
    explanation: '$\\Pr(A \\cap B) = 0.5 + 0.4 - 0.7 = 0.2$. Thus $\\Pr(A \\mid B) = \\frac{0.2}{0.4} = 0.50$.'
  },
  {
    id: 'ib-aa-q15', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic4', skillId: 'ib-aa-prob-gdc', sectionId: 'ib-aa-p2',
    difficulty: 'Easy', estSeconds: 85,
    prompt: '[Paper 2 · Calculator Allowed] A discrete random variable $X$ takes values $0, 1, 2$ with probabilities $0.2, 0.5, 0.3$ respectively. Find $E(X)$.',
    options: ['$1.1$', '$1.0$', '$1.3$', '$0.9$'], correctIndex: 0,
    hints: ['Use $E(X) = \\sum x \\Pr(X = x)$.'],
    explanation: '$E(X) = 0(0.2) + 1(0.5) + 2(0.3) = 0 + 0.5 + 0.6 = 1.1$.'
  },
  {
    id: 'ib-aa-q16', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic4', skillId: 'ib-aa-prob-gdc', sectionId: 'ib-aa-p2',
    difficulty: 'Easy', estSeconds: 80,
    prompt: '[Paper 2 · Calculator Allowed] If $X \\sim B(10, 0.3)$, what is the variance $\\text{Var}(X)$?',
    options: ['$3.0$', '$2.1$', '$1.45$', '$7.0$'], correctIndex: 1,
    hints: ['For a binomial distribution $B(n, p)$, $\\text{Var}(X) = np(1 - p)$.'],
    explanation: '$\\text{Var}(X) = 10 \\times 0.3 \\times 0.7 = 2.1$.'
  },
  {
    id: 'ib-aa-q17', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic4', skillId: 'ib-aa-prob-gdc', sectionId: 'ib-aa-p2',
    difficulty: 'Medium', estSeconds: 110,
    prompt: '[Paper 2 · Calculator Allowed] Let $X \\sim N(50, 4^2)$. Given $\\Pr(Z < 1.5) = 0.933$, find $\\Pr(44 < X < 56)$.',
    options: ['$0.933$', '$0.433$', '$0.866$', '$0.683$'], correctIndex: 2,
    hints: ['Standardise both bounds to $z$-scores and use symmetry of the normal curve.'],
    explanation: '$z = \\frac{44 - 50}{4} = -1.5$ and $\\frac{56 - 50}{4} = +1.5$. Thus $\\Pr(-1.5 < Z < 1.5) = 2(0.933) - 1 = 0.866$.'
  },
  {
    id: 'ib-aa-q18', trackId: 'ib-math-aa', moduleId: 'ib-aa-topic4', skillId: 'ib-aa-prob-gdc', sectionId: 'ib-aa-p2',
    difficulty: 'Medium', estSeconds: 115,
    prompt: '[Paper 2 · Calculator Allowed] A sample decays according to $M(t) = 120 e^{-0.08t}$. Find $t$ when $M(t) = 30$, to 3 s.f.',
    options: ['$8.66$', '$12.5$', '$25.0$', '$17.3$'], correctIndex: 3,
    hints: ['Divide by $120$ first, take natural logarithms, then solve for $t$.'],
    explanation: '$e^{-0.08t} = \\frac{30}{120} = 0.25 \\implies -0.08t = -\\ln 4 \\implies t = \\frac{\\ln 4}{0.08} \\approx 17.329 \\approx 17.3$.'
  },

  // ================= IB MATH AI EXPANSION (SL + HL) =================
  {
    id: 'ib-ai-q7', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic1', skillId: 'ib-ai-finance', sectionId: 'ib-ai-sl',
    difficulty: 'Easy', estSeconds: 95,
    prompt: '[Calculator Allowed] A machine bought for $20\\,000\\text{ EUR}$ depreciates at $15\\%$ per year. Find its value after $4$ years, to 3 s.f.',
    options: ['$10\\,400\\text{ EUR}$', '$8\\,000\\text{ EUR}$', '$12\\,300\\text{ EUR}$', '$17\\,000\\text{ EUR}$'], correctIndex: 0,
    hints: ['Multiply the initial value by $(1 - 0.15)^4$.'],
    explanation: '$20\\,000 \\times 0.85^4 = 20\\,000 \\times 0.522006 = 10\\,440.13 \\approx 10\\,400\\text{ EUR}$ (3 s.f.).'
  },
  {
    id: 'ib-ai-q8', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic1', skillId: 'ib-ai-finance', sectionId: 'ib-ai-sl',
    difficulty: 'Medium', estSeconds: 110,
    prompt: '[Calculator Allowed] An account offers $8\\%$ nominal annual interest compounded quarterly. What is the effective annual rate (to 3 s.f.)?',
    options: ['$8.00\\%$', '$8.24\\%$', '$8.33\\%$', '$8.16\\%$'], correctIndex: 1,
    hints: ['Compute $(1 + r/4)^4 - 1$ and convert to a percentage.'],
    explanation: '$(1 + 0.08/4)^4 - 1 = 1.02^4 - 1 = 0.082432 \\approx 8.24\\%$.'
  },
  {
    id: 'ib-ai-q9', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic3-4', skillId: 'ib-ai-voronoi', sectionId: 'ib-ai-sl',
    difficulty: 'Easy', estSeconds: 100,
    prompt: '[Calculator Allowed] Find the equation of the perpendicular bisector of sites $A(2, 1)$ and $B(6, 5)$.',
    options: ['$y = x - 1$', '$y = -x + 4$', '$y = -x + 7$', '$y = -x + 3$'], correctIndex: 2,
    hints: ['Find the midpoint $M$ and take the negative reciprocal of the gradient $m_{AB}$.'],
    explanation: '$M = (4, 3)$ and $m_{AB} = \\frac{5 - 1}{6 - 2} = 1$, so $m_\\perp = -1$. Thus $y - 3 = -(x - 4) \\implies y = -x + 7$.'
  },
  {
    id: 'ib-ai-q10', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic3-4', skillId: 'ib-ai-voronoi', sectionId: 'ib-ai-sl',
    difficulty: 'Easy', estSeconds: 95,
    prompt: '[Calculator Allowed] Two clinics sit at $P(0, 0)$ and $Q(6, 2)$. Which clinic is closer to a house at $X(4, 0)$, and what is the distance (to 3 s.f.)?',
    options: ['$P$, $4.00$', '$Q$, $3.16$', '$P$, $2.83$', '$Q$, $2.83$'], correctIndex: 3,
    hints: ['Compare Euclidean distances $d(X, P)$ and $d(X, Q)$.'],
    explanation: '$d(X, P) = 4.00$ and $d(X, Q) = \\sqrt{(4-6)^2 + (0-2)^2} = \\sqrt{8} \\approx 2.83$. So $Q$ is closer at $2.83$ units.'
  },
  {
    id: 'ib-ai-q11', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic3-4', skillId: 'ib-ai-voronoi', sectionId: 'ib-ai-sl',
    difficulty: 'Medium', estSeconds: 105,
    prompt: '[Calculator Allowed] On a Voronoi toxic-waste diagram, vertex $V(3, 4)$ is equidistant from the three nearest towns, one of which is $A(0, 0)$. What is the radius of the largest empty circle centred at $V$?',
    options: ['$5\\text{ km}$', '$7\\text{ km}$', '$3.5\\text{ km}$', '$25\\text{ km}$'], correctIndex: 0,
    hints: ['Compute the Euclidean distance from the vertex $V$ to one of its defining sites.'],
    explanation: 'The largest empty circle centred at $V$ touches the nearest site $A(0, 0)$, so $R = \\sqrt{3^2 + 4^2} = 5\\text{ km}$.'
  },
  {
    id: 'ib-ai-q12', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic1', skillId: 'ib-ai-matrices', sectionId: 'ib-ai-hl',
    difficulty: 'Medium', estSeconds: 120,
    prompt: '[HL · Calculator Allowed] A Markov chain has transition matrix $T = \\begin{pmatrix} 0.8 & 0.4 \\\\ 0.2 & 0.6 \\end{pmatrix}$ and initial state $\\mathbf{s}_0 = \\begin{pmatrix} 1 \\\\ 0 \\end{pmatrix}$. Find $\\mathbf{s}_2$.',
    options: [
      '$\\begin{pmatrix} 0.80 \\\\ 0.20 \\end{pmatrix}$',
      '$\\begin{pmatrix} 0.72 \\\\ 0.28 \\end{pmatrix}$',
      '$\\begin{pmatrix} 0.64 \\\\ 0.36 \\end{pmatrix}$',
      '$\\begin{pmatrix} 0.67 \\\\ 0.33 \\end{pmatrix}$'
    ], correctIndex: 1,
    hints: ['Compute $\\mathbf{s}_1 = T\\mathbf{s}_0$, then multiply again: $\\mathbf{s}_2 = T\\mathbf{s}_1$.'],
    explanation: '$\\mathbf{s}_1 = \\begin{pmatrix} 0.8 \\\\ 0.2 \\end{pmatrix}$. Then $\\mathbf{s}_2 = \\begin{pmatrix} 0.8(0.8) + 0.4(0.2) \\\\ 0.2(0.8) + 0.6(0.2) \\end{pmatrix} = \\begin{pmatrix} 0.72 \\\\ 0.28 \\end{pmatrix}$.'
  },
  {
    id: 'ib-ai-q13', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic1', skillId: 'ib-ai-matrices', sectionId: 'ib-ai-hl',
    difficulty: 'Medium', estSeconds: 115,
    prompt: '[HL · Calculator Allowed] For $T = \\begin{pmatrix} 0.8 & 0.4 \\\\ 0.2 & 0.6 \\end{pmatrix}$, find the exact steady-state proportion in state 1.',
    options: ['$\\frac{1}{3}$', '$\\frac{1}{2}$', '$\\frac{2}{3}$', '$\\frac{4}{5}$'], correctIndex: 2,
    hints: ['Solve $0.8a + 0.4b = a$ together with $a + b = 1$.'],
    explanation: '$0.8a + 0.4b = a \\implies 0.2a = 0.4b \\implies a = 2b$. Since $a + b = 1$, $3b = 1 \\implies b = \\frac{1}{3}$ and $a = \\frac{2}{3}$.'
  },
  {
    id: 'ib-ai-q14', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic3-4', skillId: 'ib-ai-stats', sectionId: 'ib-ai-hl',
    difficulty: 'Easy', estSeconds: 95,
    prompt: '[HL · Calculator Allowed] A $\\chi^2$ test of independence is run on a $3 \\times 4$ contingency table at $\\alpha = 5\\%$, yielding $p = 0.032$. State the degrees of freedom $\\nu$ and conclusion.',
    options: [
      '$\\nu = 12$; reject $H_0$',
      '$\\nu = 6$; fail to reject $H_0$',
      '$\\nu = 5$; reject $H_0$',
      '$\\nu = 6$; reject $H_0$'
    ], correctIndex: 3,
    hints: ['Use $\\nu = (r - 1)(c - 1)$ and compare $p$ with $\\alpha = 0.05$.'],
    explanation: '$\\nu = (3 - 1)(4 - 1) = 6$. Since $p = 0.032 < 0.05$, reject $H_0$ (the variables are not independent).'
  },
  {
    id: 'ib-ai-q15', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic3-4', skillId: 'ib-ai-stats', sectionId: 'ib-ai-hl',
    difficulty: 'Easy', estSeconds: 80,
    prompt: '[HL · Calculator Allowed] For the data $(1, 1), (2, 8), (3, 27), (4, 64)$, which statement compares Spearman’s rank correlation $r_s$ and Pearson’s $r$?',
    options: [
      '$r_s = 1$ and $r < 1$',
      '$r = 1$ and $r_s < 1$',
      '$r_s = r = 1$',
      '$r_s = 0$ and $r > 0$'
    ], correctIndex: 0,
    hints: ['Notice the relation $y = x^3$ is strictly increasing, but curved rather than linear.'],
    explanation: 'Because $y$ increases strictly with $x$, the ranks match identically ($r_s = 1$). Because the points do not lie on a straight line, $r < 1$.'
  },
  {
    id: 'ib-ai-q16', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic3-4', skillId: 'ib-ai-stats', sectionId: 'ib-ai-hl',
    difficulty: 'Easy', estSeconds: 75,
    prompt: '[HL · Calculator Allowed] If $X \\sim \\text{Po}(4)$, what is the standard deviation of $X$?',
    options: ['$4$', '$2$', '$16$', '$\\sqrt{2}$'], correctIndex: 1,
    hints: ['For a Poisson distribution, both mean and variance equal $\\lambda$.'],
    explanation: '$\\text{Var}(X) = \\lambda = 4$, so the standard deviation is $\\sigma = \\sqrt{4} = 2$.'
  },
  {
    id: 'ib-ai-q17', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic3-4', skillId: 'ib-ai-graphs', sectionId: 'ib-ai-hl',
    difficulty: 'Easy', estSeconds: 95,
    prompt: '[HL · Calculator Allowed] A connected graph on $\\{A, B, C, D\\}$ has edge weights $AB = 2, BC = 3, AC = 4, CD = 5, BD = 6$. Find the weight of its minimum spanning tree.',
    options: ['$9$', '$11$', '$10$', '$14$'], correctIndex: 2,
    hints: ['Apply Kruskal’s algorithm: pick the shortest edges without forming a cycle until $4 - 1 = 3$ edges are chosen.'],
    explanation: 'Order edges: $AB(2), BC(3), AC(4), CD(5), BD(6)$. Pick $AB(2)$, $BC(3)$, skip $AC(4)$ (cycle $ABC$), pick $CD(5)$. Total $= 2 + 3 + 5 = 10$.'
  },
  {
    id: 'ib-ai-q18', trackId: 'ib-math-ai', moduleId: 'ib-ai-topic3-4', skillId: 'ib-ai-graphs', sectionId: 'ib-ai-hl',
    difficulty: 'Easy', estSeconds: 80,
    prompt: '[HL · Calculator Allowed] For a travelling salesman problem, the deleted-vertex algorithm gives $42$ and a nearest-neighbour tour has weight $51$. What holds for the optimal tour weight $W$?',
    options: ['$W < 42$', '$W > 51$', '$W = 46.5$', '$42 \\le W \\le 51$'], correctIndex: 3,
    hints: ['Deleted-vertex gives a lower bound; any valid Hamiltonian cycle gives an upper bound.'],
    explanation: 'The optimal tour weight must be at least the lower bound and at most any valid tour weight: $42 \\le W \\le 51$.'
  },

  // ================= IB PHYSICS 2025 EXPANSION (SL + HL) =================
  {
    id: 'ib-phys-q7', trackId: 'ib-physics', moduleId: 'ib-phys-theme-a-b-c', skillId: 'ib-phys-motion', sectionId: 'ib-phys-sl',
    difficulty: 'Easy', estSeconds: 95,
    prompt: '[2025 Syllabus · Calculator Allowed] A ball is launched horizontally at $15\\text{ m s}^{-1}$ from a $20\\text{ m}$ high cliff ($g = 10\\text{ m s}^{-2}$, no air resistance). Find its horizontal range.',
    options: ['$30\\text{ m}$', '$15\\text{ m}$', '$60\\text{ m}$', '$20\\text{ m}$'], correctIndex: 0,
    hints: ['Find fall time $t$ from $h = \\frac{1}{2}gt^2$, then multiply by horizontal speed $v_x$.'],
    explanation: '✓ $t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{40}{10}} = 2.0\\text{ s}$.\n✓ Horizontal range $R = v_x t = 15 \\times 2.0 = 30\\text{ m}$.'
  },
  {
    id: 'ib-phys-q8', trackId: 'ib-physics', moduleId: 'ib-phys-theme-a-b-c', skillId: 'ib-phys-motion', sectionId: 'ib-phys-sl',
    difficulty: 'Medium', estSeconds: 115,
    prompt: '[2025 Syllabus · Calculator Allowed] A $2.0\\text{ kg}$ trolley moving at $6.0\\text{ m s}^{-1}$ sticks to a stationary $4.0\\text{ kg}$ trolley. How much kinetic energy is dissipated in the collision?',
    options: ['$12\\text{ J}$', '$24\\text{ J}$', '$36\\text{ J}$', '$0\\text{ J}$'], correctIndex: 1,
    hints: ['Use conservation of momentum to find the combined speed, then compare initial and final kinetic energies.'],
    explanation: '✓ $v_f = \\frac{2.0 \\times 6.0}{2.0 + 4.0} = 2.0\\text{ m s}^{-1}$.\n✓ $E_{k,i} = \\frac{1}{2}(2.0)(6.0)^2 = 36\\text{ J}$ and $E_{k,f} = \\frac{1}{2}(6.0)(2.0)^2 = 12\\text{ J}$.\n✓ Energy dissipated $= 36 - 12 = 24\\text{ J}$.'
  },
  {
    id: 'ib-phys-q9', trackId: 'ib-physics', moduleId: 'ib-phys-theme-a-b-c', skillId: 'ib-phys-motion', sectionId: 'ib-phys-sl',
    difficulty: 'Easy', estSeconds: 95,
    prompt: '[2025 Syllabus · Calculator Allowed] A block starts from rest on a frictionless $30^\\circ$ slope ($g = 9.8\\text{ m s}^{-2}$). How far does it slide in $2.0\\text{ s}$?',
    options: ['$4.9\\text{ m}$', '$19.6\\text{ m}$', '$9.8\\text{ m}$', '$17.0\\text{ m}$'], correctIndex: 2,
    hints: ['Acceleration along a smooth slope is $a = g\\sin 30^\\circ$; then use $s = \\frac{1}{2}at^2$.'],
    explanation: '✓ $a = 9.8\\sin 30^\\circ = 4.9\\text{ m s}^{-2}$.\n✓ $s = \\frac{1}{2}(4.9)(2.0)^2 = 9.8\\text{ m}$.'
  },
  {
    id: 'ib-phys-q10', trackId: 'ib-physics', moduleId: 'ib-phys-theme-a-b-c', skillId: 'ib-phys-gas', sectionId: 'ib-phys-sl',
    difficulty: 'Easy', estSeconds: 80,
    prompt: '[2025 Syllabus · Calculator Allowed] A fixed amount of ideal gas in a rigid $2.0\\text{ L}$ tank is at $100\\text{ kPa}$ and $300\\text{ K}$. It is heated to $600\\text{ K}$. What is the new pressure?',
    options: ['$50\\text{ kPa}$', '$100\\text{ kPa}$', '$400\\text{ kPa}$', '$200\\text{ kPa}$'], correctIndex: 3,
    hints: ['At constant volume and moles, $p / T$ is constant (with $T$ in kelvin).'],
    explanation: '✓ $\\frac{p_2}{T_2} = \\frac{p_1}{T_1} \\implies p_2 = 100\\text{ kPa} \\times \\frac{600}{300} = 200\\text{ kPa}$.'
  },
  {
    id: 'ib-phys-q11', trackId: 'ib-physics', moduleId: 'ib-phys-theme-a-b-c', skillId: 'ib-phys-gas', sectionId: 'ib-phys-sl',
    difficulty: 'Easy', estSeconds: 80,
    prompt: '[2025 Paper 1A MCQ] The absolute temperature $T$ of an ideal gas is quadrupled. By what factor does the rms speed of its molecules change?',
    options: ['$2$', '$4$', '$16$', '$\\sqrt{2}$'], correctIndex: 0,
    hints: ['Average molecular kinetic energy $\\propto T$, so $c_{\\text{rms}} \\propto \\sqrt{T}$.'],
    explanation: '✓ Since $\\frac{1}{2}m c_{\\text{rms}}^2 = \\frac{3}{2}k_B T$, quadrupling $T$ multiplies $c_{\\text{rms}}$ by $\\sqrt{4} = 2$.'
  },
  {
    id: 'ib-phys-q12', trackId: 'ib-physics', moduleId: 'ib-phys-theme-a-b-c', skillId: 'ib-phys-gas', sectionId: 'ib-phys-sl',
    difficulty: 'Medium', estSeconds: 100,
    prompt: '[2025 Syllabus · Calculator Allowed] Calculate the internal energy of $2.0\\text{ mol}$ of a monatomic ideal gas at $300\\text{ K}$ ($R = 8.31\\text{ J K}^{-1}\\text{ mol}^{-1}$, to 2 s.f.).',
    options: ['$5.0\\text{ kJ}$', '$7.5\\text{ kJ}$', '$3.7\\text{ kJ}$', '$15\\text{ kJ}$'], correctIndex: 1,
    hints: ['Use $U = \\frac{3}{2}nRT$ for a monatomic ideal gas.'],
    explanation: '✓ $U = \\frac{3}{2}(2.0)(8.31)(300) = 7479\\text{ J} \\approx 7.5\\text{ kJ}$.'
  },
  {
    id: 'ib-phys-q13', trackId: 'ib-physics', moduleId: 'ib-phys-theme-a-b-c', skillId: 'ib-phys-shm', sectionId: 'ib-phys-sl',
    difficulty: 'Easy', estSeconds: 90,
    prompt: '[2025 Syllabus · Calculator Allowed] An oscillator undergoes SHM with frequency $f = 2.0\\text{ Hz}$ and amplitude $x_0 = 0.050\\text{ m}$. Find its maximum speed (to 2 s.f.).',
    options: ['$0.10\\text{ m s}^{-1}$', '$0.31\\text{ m s}^{-1}$', '$0.63\\text{ m s}^{-1}$', '$1.3\\text{ m s}^{-1}$'], correctIndex: 2,
    hints: ['Use $v_{\\max} = \\omega x_0$ with $\\omega = 2\\pi f$.'],
    explanation: '✓ $\\omega = 2\\pi(2.0) = 4\\pi\\text{ rad s}^{-1}$.\n✓ $v_{\\max} = 4\\pi(0.050) = 0.20\\pi \\approx 0.63\\text{ m s}^{-1}$.'
  },
  {
    id: 'ib-phys-q14', trackId: 'ib-physics', moduleId: 'ib-phys-theme-a-b-c', skillId: 'ib-phys-shm', sectionId: 'ib-phys-sl',
    difficulty: 'Medium', estSeconds: 95,
    prompt: '[2025 Paper 1A MCQ] For a fixed mass undergoing SHM, its amplitude $x_0$ is doubled while its angular frequency $\\omega$ is halved. How does the total energy $E_T$ change?',
    options: ['Halves', 'Doubles', 'Quadruples', 'Remains unchanged'], correctIndex: 3,
    hints: ['Check how $E_T = \\frac{1}{2}m\\omega^2 x_0^2$ scales with $\\omega$ and $x_0$.'],
    explanation: '✓ $E_{T,\\text{new}} = \\frac{1}{2}m\\left(\\frac{\\omega}{2}\\right)^2 (2x_0)^2 = \\frac{1}{4} \\cdot 4 \\cdot E_T = E_T$ (remains unchanged).'
  },
  {
    id: 'ib-phys-q15', trackId: 'ib-physics', moduleId: 'ib-phys-theme-d-e', skillId: 'ib-phys-fields', sectionId: 'ib-phys-hl',
    difficulty: 'Medium', estSeconds: 95,
    prompt: '[HL · 2025 Paper 1A MCQ] A planet has mass $2M_E$ and radius $2R_E$, where $M_E, R_E$ are Earth’s mass and radius. What is its escape speed relative to Earth’s $v_E$?',
    options: ['$v_E$', '$2v_E$', '$\\sqrt{2}\\,v_E$', '$v_E / 2$'], correctIndex: 0,
    hints: ['Substitute $M \\to 2M$ and $R \\to 2R$ into $v_{\\text{esc}} = \\sqrt{\\frac{2GM}{R}}$.'],
    explanation: '✓ $v_{\\text{esc}} = \\sqrt{\\frac{2G(2M_E)}{2R_E}} = \\sqrt{\\frac{2GM_E}{R_E}} = v_E$.'
  },
  {
    id: 'ib-phys-q16', trackId: 'ib-physics', moduleId: 'ib-phys-theme-d-e', skillId: 'ib-phys-fields', sectionId: 'ib-phys-hl',
    difficulty: 'Easy', estSeconds: 90,
    prompt: '[HL · 2025 Syllabus] A satellite moves from a circular orbit of radius $r$ to one of radius $4r$ around the same planet. By what factor does its orbital period $T$ increase?',
    options: ['$4$', '$8$', '$2$', '$16$'], correctIndex: 1,
    hints: ['Apply Kepler’s third law: $T^2 \\propto r^3$.'],
    explanation: '✓ $\\frac{T_2}{T_1} = \\left(\\frac{4r}{r}\\right)^{3/2} = 4^{3/2} = 8$.'
  },
  {
    id: 'ib-phys-q17', trackId: 'ib-physics', moduleId: 'ib-phys-theme-d-e', skillId: 'ib-phys-quantum', sectionId: 'ib-phys-hl',
    difficulty: 'Medium', estSeconds: 95,
    prompt: '[HL · 2025 Paper 1A MCQ] Electrons are accelerated from rest through a potential difference $V$ and have de Broglie wavelength $\\lambda$. If $V$ is increased to $4V$, what is the new wavelength?',
    options: ['$\\lambda / 4$', '$2\\lambda$', '$\\lambda / 2$', '$\\lambda / \\sqrt{2}$'], correctIndex: 2,
    hints: ['Relate $E_k = eV = \\frac{p^2}{2m}$ to $\\lambda = \\frac{h}{p}$.'],
    explanation: '✓ $\\lambda = \\frac{h}{\\sqrt{2meV}} \\propto V^{-1/2}$. Increasing $V$ by $4\\times$ halves the wavelength to $\\lambda / 2$.'
  },
  {
    id: 'ib-phys-q18', trackId: 'ib-physics', moduleId: 'ib-phys-theme-d-e', skillId: 'ib-phys-quantum', sectionId: 'ib-phys-hl',
    difficulty: 'Easy', estSeconds: 75,
    prompt: '[HL · 2025 Syllabus] Photons of energy $4.2\\text{ eV}$ strike a metal surface of work function $\\phi = 2.5\\text{ eV}$. What is the maximum kinetic energy of emitted photoelectrons?',
    options: ['$6.7\\text{ eV}$', '$2.5\\text{ eV}$', '$4.2\\text{ eV}$', '$1.7\\text{ eV}$'], correctIndex: 3,
    hints: ['Apply Einstein’s photoelectric equation $E_{k,\\max} = E_{\\text{photon}} - \\phi$.'],
    explanation: '✓ $E_{k,\\max} = 4.2\\text{ eV} - 2.5\\text{ eV} = 1.7\\text{ eV}$.'
  },
];

export function getQuestionsForSkill(skillId, customQuestions = []) {
  const custom = (customQuestions || []).filter(q => q.skillId === skillId);
  const base = QUESTION_BANK.filter(q => q.skillId === skillId);
  return [...custom, ...base];
}

export function getQuestionsForTrack(trackId, customQuestions = []) {
  const custom = (customQuestions || []).filter(q => q.trackId === trackId);
  const base = QUESTION_BANK.filter(q => q.trackId === trackId);
  return [...custom, ...base];
}
