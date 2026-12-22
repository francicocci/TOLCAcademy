export const EXAM_TRACKS = [
  {
    id: 'tolc-i',
    shortName: 'TOLC-I',
    name: 'CISIA TOLC-I (Engineering)',
    provider: 'CISIA',
    color: '#6366f1',
    tagline: 'Math, Logic, Sciences & Reading · Strict no-calculator speed & +1 / -0.25 risk control',
    calculatorAllowed: false,
    scoring: { label: '+1 correct · -0.25 wrong · 0 skip', correct: 1, wrong: -0.25 },
    examSections: [
      { id: 'ti-math', name: 'Mathematics (20 Qs)', questions: 20, calculator: false },
      { id: 'ti-logic', name: 'Logic (10 Qs)', questions: 10, calculator: false },
      { id: 'ti-sciences', name: 'Sciences (10 Qs)', questions: 10, calculator: false }
    ],
    modules: [
      {
        id: 'ti-mod-algebra',
        title: 'CISIA Mathematics Core',
        skills: [
          {
            id: 'ti-algebra-logs',
            title: 'Logarithms, Exponents & Inequalities',
            sectionId: 'ti-math',
            lesson: {
              summary: 'Solve exponential and logarithmic equations mentally by converting to common bases and enforcing argument domains ($x > 0$).',
              diagramType: 'logs-exp',
              keyPoints: [
                '$\\log_b(x) = y \\iff b^y = x$ with $x > 0$, $b > 0$, $b \\neq 1$.',
                'Change of base: $\\log_{b^k}(x) = \\frac{1}{k}\\log_b(x)$.',
                'In CISIA TOLC-I, skip pure guesses to avoid the $-0.25$ penalty.'
              ],
              workedExample: {
                problem: 'Solve $\\log_2(x - 1) + \\log_2(x + 1) = 3$ for real $x$.',
                steps: [
                  'Combine logs: $\\log_2((x-1)(x+1)) = 3 \\implies x^2 - 1 = 8$.',
                  'Solve $x^2 = 9 \\implies x = 3$ or $x = -3$.',
                  'Domain requires $x - 1 > 0 \\implies x > 1$, so $x = 3$ only.'
                ]
              }
            }
          }
        ]
      },
      {
        id: 'ti-mod-logic',
        title: 'Logic & Quantitative Sequences',
        skills: [
          {
            id: 'ti-logic-deduction',
            title: 'Syllogisms, Sequences & Deduction',
            sectionId: 'ti-logic',
            lesson: {
              summary: 'Test necessary vs possible conclusions with quick set diagrams, and spot first/second differences in number sequences.',
              diagramType: 'logs-exp',
              keyPoints: [
                '“All A are B” puts circle A inside B — never assume the converse (“All B are A”).',
                'Check differences between consecutive terms first; constant second differences signal a quadratic pattern.',
                'If a deduction is uncertain, skip to protect against the $-0.25$ CISIA penalty.'
              ],
              workedExample: {
                problem: 'Find the next term of $2, 6, 12, 20, 30, \\dots$',
                steps: [
                  'Compute first differences: $+4, +6, +8, +10$.',
                  'Next difference is $+12$, giving $30 + 12 = 42$ (matches $n(n+1)$ at $n=6$).'
                ]
              }
            }
          }
        ]
      },
      {
        id: 'ti-mod-sciences',
        title: 'Sciences Core',
        skills: [
          {
            id: 'ti-sciences-basics',
            title: 'Chemistry, Physics & SI Fundamentals',
            sectionId: 'ti-sciences',
            lesson: {
              summary: 'Convert SI units mentally and solve introductory pH, circuit, and kinematics items without a calculator.',
              diagramType: 'logs-exp',
              keyPoints: [
                'Strong bases give $\\text{pOH} = -\\log_{10}[\\text{OH}^-]$ and $\\text{pH} = 14 - \\text{pOH}$ at $25\\,^\\circ\\text{C}$.',
                'Keep base SI units straight: energy in J, force in N, power in W, charge in C.'
              ],
              workedExample: {
                problem: 'Find the pH of $0.1\\text{ M}$ NaOH at $25\\,^\\circ\\text{C}$.',
                steps: [
                  '$[\\text{OH}^-] = 10^{-1}\\text{ M} \\implies \\text{pOH} = 1$.',
                  '$\\text{pH} = 14 - 1 = 13$.'
                ]
              }
            }
          }
        ]
      }
    ]
  },
  {
    id: 'tolc-s',
    shortName: 'TOLC-S',
    name: 'CISIA TOLC-S (Sciences)',
    provider: 'CISIA',
    color: '#06b6d4',
    tagline: 'Basic Math, Reasoning & Problems, Reading & Basic Sciences',
    calculatorAllowed: false,
    scoring: { label: '+1 correct · -0.25 wrong · 0 skip', correct: 1, wrong: -0.25 },
    examSections: [
      { id: 'ts-math', name: 'Basic Mathematics', questions: 20, calculator: false },
      { id: 'ts-reasoning', name: 'Reasoning & Problems', questions: 10, calculator: false }
    ],
    modules: [
      {
        id: 'ts-mod-functions',
        title: 'Functions & Reasoning',
        skills: [
          {
            id: 'ts-quadratics',
            title: 'Quadratics, Parabolas & Bounds',
            sectionId: 'ts-math',
            lesson: {
              summary: 'Analyze quadratic roots, vertex coordinates, and parameter sign conditions without a calculator.',
              diagramType: 'logs-exp',
              keyPoints: [
                'Vertex of $ax^2 + bx + c$ lies at $x_V = -\\frac{b}{2a}$.',
                'Sum of roots $= -\\frac{b}{a}$; product of roots $= \\frac{c}{a}$.'
              ],
              workedExample: {
                problem: 'Find $k$ such that $x^2 - 6x + k > 0$ for all $x \\in \\mathbb{R}$.',
                steps: [
                  'Leading coefficient $a = 1 > 0$ (upward parabola).',
                  'Requires $\\Delta = (-6)^2 - 4(1)(k) < 0 \\implies 36 - 4k < 0 \\implies k > 9$.'
                ]
              }
            }
          },
          {
            id: 'ts-reasoning-problems',
            title: 'Rates, Ratios & Word Problems',
            sectionId: 'ts-reasoning',
            lesson: {
              summary: 'Translate combined-work, speed-distance-time, and percentage-change problems into clean mental equations.',
              diagramType: 'logs-exp',
              keyPoints: [
                'Combined work rates add: $\\frac{1}{t_{\\text{tot}}} = \\frac{1}{t_A} + \\frac{1}{t_B}$.',
                'For $d = vt$, check that speed and time share matching units (km/h with hours, m/s with seconds).'
              ],
              workedExample: {
                problem: 'Worker A finishes a job in $6$ h and worker B in $3$ h. Working together, how long do they take?',
                steps: [
                  'Combined rate $= \\frac{1}{6} + \\frac{1}{3} = \\frac{1}{2}$ job per hour.',
                  'Time $= 2$ hours.'
                ]
              }
            }
          }
        ]
      }
    ]
  },
  {
    id: 'tolc-med',
    shortName: 'TOLC-MED',
    name: 'CISIA TOLC-MED (Bio/Chem/Phys)',
    provider: 'CISIA',
    color: '#10b981',
    tagline: 'Biology, Chemistry, Physics & Math Reasoning',
    calculatorAllowed: false,
    scoring: { label: '+1 correct · -0.25 wrong · 0 skip', correct: 1, wrong: -0.25 },
    examSections: [
      { id: 'tm-chem', name: 'Chemistry & Stoichiometry', questions: 15, calculator: false },
      { id: 'tm-phys', name: 'Physics & Math', questions: 13, calculator: false }
    ],
    modules: [
      {
        id: 'tm-mod-stoich',
        title: 'Stoichiometry & Solutions',
        skills: [
          {
            id: 'tm-ph-moles',
            title: 'pH, Molarity & Ideal Gases',
            sectionId: 'tm-chem',
            lesson: {
              summary: 'Compute pH dilutions, limiting reagents, and gas ratios quickly using mental powers of 10.',
              diagramType: 'logs-exp',
              keyPoints: [
                '$\\text{pH} = -\\log_{10}[\\text{H}^+]$; diluting a strong acid $10\\times$ raises pH by $+1$.',
                'At STP, 1 mol ideal gas occupies $22.4\\text{ L}$.'
              ],
              workedExample: {
                problem: 'What is the pH of $0.005\\text{ M}$ $\\text{H}_2\\text{SO}_4$ (assuming full dissociation)?',
                steps: [
                  'Each mole of $\\text{H}_2\\text{SO}_4$ yields $2$ mol $\\text{H}^+$, so $[\\text{H}^+] = 2 \\times 0.005 = 0.01 = 10^{-2}\\text{ M}$.',
                  '$\\text{pH} = -\\log_{10}(10^{-2}) = 2$.'
                ]
              }
            }
          },
          {
            id: 'tm-physics-basics',
            title: 'Kinematics, Forces & Energy',
            sectionId: 'tm-phys',
            lesson: {
              summary: 'Apply $F = ma$, kinetic energy, momentum, and parallel resistance formulas quickly without a calculator.',
              diagramType: 'incline-forces',
              keyPoints: [
                'Momentum $p = mv$; kinetic energy $E_k = \\frac{1}{2}mv^2$.',
                'Parallel resistors: $\\frac{1}{R_{\\text{eq}}} = \\frac{1}{R_1} + \\frac{1}{R_2}$ (always smaller than the smallest branch).'
              ],
              workedExample: {
                problem: 'Find the equivalent resistance of $4\\,\\Omega$ and $6\\,\\Omega$ in parallel.',
                steps: [
                  '$\\frac{1}{R} = \\frac{1}{4} + \\frac{1}{6} = \\frac{5}{12}$.',
                  '$R = \\frac{12}{5} = 2.4\\,\\Omega$.'
                ]
              }
            }
          }
        ]
      }
    ]
  },
  {
    id: 'ib-math-aa',
    shortName: 'IB Math AA',
    name: 'IB Mathematics: Analysis & Approaches (SL/HL)',
    provider: 'IB',
    color: '#ec4899',
    tagline: 'Paper 1 Exact Algebra/Surds · Paper 2 GDC (3 s.f.)',
    calculatorAllowed: false,
    scoring: { label: '+1 correct · 0 wrong (IB Markscheme)', correct: 1, wrong: 0 },
    examSections: [
      { id: 'ib-aa-p1', name: 'Paper 1 (Calculator Not Allowed · Exact Values)', questions: 4, calculator: false },
      { id: 'ib-aa-p2', name: 'Paper 2 (Calculator Allowed · 3 s.f.)', questions: 2, calculator: true }
    ],
    modules: [
      {
        id: 'ib-aa-topic1',
        title: 'Topic 1: Number & Algebra (SL & HL)',
        skills: [
          {
            id: 'ib-aa-logs',
            title: 'Exponents, Logs & Discriminant Traps',
            sectionId: 'ib-aa-p1',
            lesson: {
              summary: 'Simplify multi-base logs into exact integers/surds and use $\\Delta = 0$ with log domain checks ($x > 0$).',
              diagramType: 'logs-exp',
              keyPoints: [
                'Paper 1 (`Calculator Not Allowed`) demands exact fractions, surds, or $\\ln$ forms.',
                'Base transformation: $\\log_{\\sqrt{a}}(x) = 2\\log_a(x)$.',
                'Unique solution to $\\log_b(ax^2+bx+c)=k$ requires solving $ax^2+bx+(c-b^k)=0$ with $\\Delta=0$.'
              ],
              workedExample: {
                problem: 'Given $\\log_a 2 = 5$, find the exact value of $\\log_a 32$ and $\\log_{\\sqrt{a}} 2$.',
                steps: [
                  'Write $32 = 2^5$, so $\\log_a 32 = 5\\log_a 2 = 5(5) = 25$.',
                  'Use change of base: $\\log_{\\sqrt{a}} 2 = \\frac{\\log_a 2}{\\log_a(a^{1/2})} = \\frac{5}{1/2} = 10$.'
                ]
              }
            }
          },
          {
            id: 'ib-aa-complex',
            title: "Complex Numbers & de Moivre (HL)",
            sectionId: 'ib-aa-p1',
            lesson: {
              summary: 'Solve $z^n = w$ in modulus-argument form and connect roots to regular polygon geometry on the Argand diagram.',
              diagramType: 'complex-argand',
              keyPoints: [
                'Convert $-r$ into $r(\\cos\\pi + i\\sin\\pi)$ before taking $n$-th roots.',
                'Roots of $z^n = w$ sit equally spaced by $\\frac{2\\pi}{n}$ on a circle of radius $|w|^{1/n}$.',
                'Area of inscribed $n$-gon: $n \\cdot \\frac{1}{2} R^2 \\sin\\left(\\frac{2\\pi}{n}\\right)$.'
              ],
              workedExample: {
                problem: 'Find the area of the Argand triangle formed by the roots of $z^3 + 64 = 0$.',
                steps: [
                  '$z^3 = -64 = 64(\\cos\\pi + i\\sin\\pi)$, so $|z_k| = 64^{1/3} = 4$ for $k=0,1,2$.',
                  'Three congruent central triangles each have sides $4, 4$ and angle $\\frac{2\\pi}{3}$.',
                  'Total area $= 3 \\cdot \\frac{1}{2}(4)(4)\\sin\\left(\\frac{2\\pi}{3}\\right) = 24 \\cdot \\frac{\\sqrt{3}}{2} = 12\\sqrt{3}$.'
                ]
              }
            }
          }
        ]
      },
      {
        id: 'ib-aa-topic5',
        title: 'Topic 5: Calculus & Kinematics (SL & HL)',
        skills: [
          {
            id: 'ib-aa-calc',
            title: 'u-Substitution & Kinematics Distance',
            sectionId: 'ib-aa-p1',
            lesson: {
              summary: 'Transform definite integral limits cleanly during substitution, and split velocity integrals at turning points ($v = 0$) for total distance.',
              diagramType: 'logs-exp',
              keyPoints: [
                'For definite integrals $\\int_a^b$, always convert both $dx$ and the limits $a, b$ into $u$.',
                'Total distance $= \\int_{t_1}^{t_2} |v(t)|\\,dt$, whereas displacement $= \\int_{t_1}^{t_2} v(t)\\,dt$.'
              ],
              workedExample: {
                problem: 'Evaluate $\\int_1^4 \\frac{\\sqrt{\\sqrt{x}-1}}{\\sqrt{x}}\\,dx$ using $u = \\sqrt{x}-1$.',
                steps: [
                  '$\\frac{du}{dx} = \\frac{1}{2\\sqrt{x}} \\implies \\frac{dx}{\\sqrt{x}} = 2\\,du$.',
                  'Convert limits: $x=1 \\to u=0$ and $x=4 \\to u=1$.',
                  '$\\int_0^1 2 u^{1/2}\\,du = 2\\left[\\frac{2}{3}u^{3/2}\\right]_0^1 = \\frac{4}{3}$.'
                ]
              }
            }
          }
        ]
      },
      {
        id: 'ib-aa-topic4',
        title: 'Topic 4: Probability & Paper 2 GDC (SL & HL)',
        skills: [
          {
            id: 'ib-aa-prob-gdc',
            title: 'Distributions & GDC Modeling (Paper 2)',
            sectionId: 'ib-aa-p2',
            lesson: {
              summary: 'Solve conditional probability, binomial/normal distributions, and exponential models to 3 s.f. using your GDC.',
              diagramType: 'logs-exp',
              keyPoints: [
                'Conditional probability: $\\Pr(A \\mid B) = \\frac{\\Pr(A \\cap B)}{\\Pr(B)}$.',
                'For $X \\sim B(n, p)$: $E(X) = np$ and $\\text{Var}(X) = np(1 - p)$.',
                'Paper 2 numerical answers default to **3 significant figures** unless stated otherwise.'
              ],
              workedExample: {
                problem: 'Solve $120 e^{-0.08t} = 30$ to 3 s.f.',
                steps: [
                  '$e^{-0.08t} = 0.25 \\implies -0.08t = \\ln(0.25) = -\\ln 4$.',
                  '$t = \\frac{\\ln 4}{0.08} \\approx 17.3$.'
                ]
              }
            }
          }
        ]
      }
    ]
  },
  {
    id: 'ib-math-ai',
    shortName: 'IB Math AI',
    name: 'IB Mathematics: Applications & Interpretation (SL/HL)',
    provider: 'IB',
    color: '#f59e0b',
    tagline: 'GDC Modeling, Financial TVM, Voronoi, Stats & Graph Theory',
    calculatorAllowed: true,
    scoring: { label: '+1 correct · 0 wrong (IB Markscheme)', correct: 1, wrong: 0 },
    examSections: [
      { id: 'ib-ai-sl', name: 'AI Core (Financial, Voronoi)', questions: 3, calculator: true },
      { id: 'ib-ai-hl', name: 'AI HL Extensions (Hypothesis, TSP, Markov)', questions: 3, calculator: true }
    ],
    modules: [
      {
        id: 'ib-ai-topic1',
        title: 'Topic 1: Financial Math & Matrices',
        skills: [
          {
            id: 'ib-ai-finance',
            title: 'Compound Interest, Loans & Crossover',
            sectionId: 'ib-ai-sl',
            lesson: {
              summary: 'Model compounding with $FV = PV(1 + \\frac{r}{100k})^{kn}$ and compare against linear growth or TVM schedules.',
              diagramType: 'financial-tvm',
              keyPoints: [
                'Set $P/Y = 12, C/Y = 12$ for monthly loans; $k=1$ for annual compounding.',
                'When finding the first integer year compound exceeds linear, always round UP after solving the crossover.'
              ],
              workedExample: {
                problem: 'Compare $50\\,000(1.05)^n$ against $50\\,000 + 3000n$ to find when compound first exceeds linear.',
                steps: [
                  'At $n=8$: $50\\,000(1.05)^8 \\approx 73\\,873 < 74\\,000$.',
                  'At $n=9$: $50\\,000(1.05)^9 \\approx 77\\,566 > 77\\,000$.',
                  'Crossover occurs at $n \\approx 8.20$, so the 9th year ($n=9$).'
                ]
              }
            }
          },
          {
            id: 'ib-ai-matrices',
            title: 'Transition Matrices & Steady State (HL)',
            sectionId: 'ib-ai-hl',
            lesson: {
              summary: 'Build column-stochastic transition matrices $T$ and solve $T\\mathbf{s} = \\mathbf{s}$ with $\\sum s_i = 1$ for long-run market shares.',
              diagramType: 'financial-tvm',
              keyPoints: [
                'Each column of transition matrix $T$ must sum to $1$.',
                'Steady state satisfies $T\\mathbf{s} = \\mathbf{s}$ and $a + b = 1$.'
              ],
              workedExample: {
                problem: '10% of A moves to B and 15% of B moves to A annually. Find steady state $(a, b)$.',
                steps: [
                  'Balance flows: $0.10a = 0.15b \\implies a = 1.5b$.',
                  'Substitute into $a + b = 1 \\implies 2.5b = 1 \\implies b = 0.40,\\; a = 0.60$.'
                ]
              }
            }
          }
        ]
      },
      {
        id: 'ib-ai-topic3-4',
        title: 'Topics 3 & 4: Voronoi, Graphs & Hypothesis Testing',
        skills: [
          {
            id: 'ib-ai-voronoi',
            title: 'Voronoi Edges & Optimal Vertices',
            sectionId: 'ib-ai-sl',
            lesson: {
              summary: 'Find perpendicular bisectors between sites and intersect them to locate Voronoi vertices maximizing minimum distance.',
              diagramType: 'voronoi',
              keyPoints: [
                'Midpoint $M = (\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2})$, normal gradient $m_\\perp = -\\frac{1}{m_{CD}}$.',
                'Toxic-waste / optimal-site problems always compare distances at Voronoi vertices.'
              ],
              workedExample: {
                problem: 'Find the perpendicular bisector of $C(26, -10)$ and $D(42, -2)$.',
                steps: [
                  '$M = (34, -6)$ and $m_{CD} = \\frac{-2 - (-10)}{42 - 26} = \\frac{1}{2}$.',
                  'Normal gradient $m_\\perp = -2$, so $y + 6 = -2(x - 34) \\implies y = -2x + 62$.'
                ]
              }
            }
          },
          {
            id: 'ib-ai-stats',
            title: 'Binomial Hypothesis Testing (HL)',
            sectionId: 'ib-ai-hl',
            lesson: {
              summary: 'Determine critical regions with $\\Pr(X \\le r) \\le \\alpha$ (`binomInv`) and test observed statistics against $H_0$.',
              diagramType: 'logs-exp',
              keyPoints: [
                'Critical region must have tail probability strictly $\\le \\alpha$.',
                'If $x_{\\text{obs}}$ falls outside the critical region ($p$-value $> \\alpha$), fail to reject $H_0$.'
              ],
              workedExample: {
                problem: 'For $H_0: p = 0.65, H_1: p < 0.65$ with $n = 18, \\alpha = 5\\%$, given $\\Pr(X \\le 7) = 0.0212$ and $\\Pr(X \\le 8) = 0.0591$, state the critical region.',
                steps: [
                  'Since $0.0212 \\le 0.05 < 0.0591$, the largest integer in the lower tail is $7$.',
                  'Critical region: $X \\le 7$.'
                ]
              }
            }
          },
          {
            id: 'ib-ai-graphs',
            title: 'TSP Deleted-Vertex Lower Bound (HL)',
            sectionId: 'ib-ai-hl',
            lesson: {
              summary: 'Compute a TSP lower bound by deleting a vertex, finding the MST on the remainder, and reconnecting the two lightest edges.',
              diagramType: 'voronoi',
              keyPoints: [
                '$\\text{LB} = \\text{MST}(G \\setminus \\{v\\}) + e_{\\min,1}(v) + e_{\\min,2}(v)$.',
                'If a valid Hamiltonian cycle equals the lower bound, it is guaranteed optimal.'
              ],
              workedExample: {
                problem: 'Deleting $A$ leaves MST weight $39$. Lightest edges to $A$ are $14$ and $16$. Find the lower bound.',
                steps: [
                  '$\\text{LB} = 39 + 14 + 16 = 69$.',
                  'Any valid Hamiltonian cycle of weight $69$ is therefore optimal.'
                ]
              }
            }
          }
        ]
      }
    ]
  },
  {
    id: 'ib-physics',
    shortName: 'IB Physics',
    name: 'IB Physics (SL & HL · 2025 Syllabus)',
    provider: 'IB',
    color: '#3b82f6',
    tagline: '2025 Syllabus · Calculator Allowed · IB SI Units',
    calculatorAllowed: true,
    scoring: { label: '+1 correct · 0 wrong (2025 IB Policy)', correct: 1, wrong: 0 },
    examSections: [
      { id: 'ib-phys-sl', name: '2025 SL Themes (Motion, Gas, SHM)', questions: 4, calculator: true },
      { id: 'ib-phys-hl', name: '2025 HL Themes (Fields, Quantum)', questions: 2, calculator: true }
    ],
    modules: [
      {
        id: 'ib-phys-theme-a-b-c',
        title: 'Themes A–C: Motion, Matter & Waves',
        skills: [
          {
            id: 'ib-phys-motion',
            title: 'Forces on Inclines & Friction',
            sectionId: 'ib-phys-sl',
            lesson: {
              summary: 'Separate static ($\\mu_s$) and dynamic ($\\mu_d$) friction, resolve $mg\\sin\\theta$, and report IB units ($\\text{m s}^{-2}$).',
              diagramType: 'incline-forces',
              keyPoints: [
                'Component along slope: $W_\\parallel = mg\\sin\\theta$; normal reaction $R = mg\\cos\\theta$.',
                'Use $\\mu_d$ once sliding begins: $a = g(\\sin\\theta - \\mu_d\\cos\\theta)$.'
              ],
              workedExample: {
                problem: 'Find the acceleration of a $3.0\\text{ kg}$ block sliding down a $30^\\circ$ slope with $\\mu_d = 0.40$ ($g=9.8\\text{ m s}^{-2}$).',
                steps: [
                  '✓ $W_\\parallel = 3.0 \\times 9.8 \\sin 30^\\circ = 14.7\\text{ N}$; $R = 3.0 \\times 9.8 \\cos 30^\\circ = 25.46\\text{ N}$.',
                  '✓ $F_d = 0.40 \\times 25.46 = 10.18\\text{ N}$.',
                  '✓ $a = (14.7 - 10.18)/3.0 = 1.5\\text{ m s}^{-2}$.'
                ]
              }
            }
          },
          {
            id: 'ib-phys-gas',
            title: 'Ideal Gas Model & Mixtures',
            sectionId: 'ib-phys-sl',
            lesson: {
              summary: 'Apply $PV = nRT$ and mole conservation across isothermal expansions and gas mixtures.',
              diagramType: 'logs-exp',
              keyPoints: [
                'For isothermal processes ($T$ const), $P \\propto \\frac{n}{V}$.',
                'When a balloon bursts inside a rigid chamber, combine $n_{\\text{total}} = n_1 + n_2$ in total volume.'
              ],
              workedExample: {
                problem: '4.0 mol He at $P_0, V_0$ bursts into a $3V_0$ tank holding 2.0 mol air at constant $T$. Find $P_{\\text{final}}$.',
                steps: [
                  '✓ Initial balloon: $P_0 V_0 = 4.0 RT$.',
                  '✓ Final mixture: $n_{\\text{total}} = 6.0\\text{ mol}$ in $3V_0$.',
                  '✓ $P_{\\text{final}} = \\frac{6.0}{3 \\times 4.0} P_0 = 0.50 P_0$.'
                ]
              }
            }
          },
          {
            id: 'ib-phys-shm',
            title: 'Simple Harmonic Motion & Pendulums',
            sectionId: 'ib-phys-sl',
            lesson: {
              summary: 'Extract $k/m$ from $a$-$x$ graph gradients and propagate fractional changes through $T = 2\\pi\\sqrt{L/g}$.',
              diagramType: 'shm-wave',
              keyPoints: [
                'SHM condition: $a = -\\omega^2 x = -\\frac{k}{m}x$ (straight line through origin, negative slope).',
                'Small fractional change: $\\frac{\\Delta T}{T} \\approx \\frac{1}{2}\\frac{\\Delta L}{L}$.'
              ],
              workedExample: {
                problem: 'A $2.0\\text{ kg}$ mass has $a = -5.0\\text{ m s}^{-2}$ at $x = +0.060\\text{ m}$. Find $k$.',
                steps: [
                  '✓ Gradient $= a/x = -k/m$.',
                  '✓ $k = 2.0 \\times (5.0 / 0.060) = 167\\text{ N m}^{-1}$.'
                ]
              }
            }
          }
        ]
      },
      {
        id: 'ib-phys-theme-d-e',
        title: 'Themes D–E: Fields & Quantum (HL)',
        skills: [
          {
            id: 'ib-phys-fields',
            title: 'Gravitational Fields & Orbital Mechanics',
            sectionId: 'ib-phys-hl',
            lesson: {
              summary: 'Equate Newton universal gravitation with centripetal force to derive Kepler III and orbital speed.',
              diagramType: 'shm-wave',
              keyPoints: [
                '$\\frac{GMm}{r^2} = \\frac{mv^2}{r} = m\\omega^2 r$ where $\\omega = \\frac{2\\pi}{T}$.',
                'Orbital period $T = 2\\pi\\sqrt{\\frac{r^3}{GM}}$ is independent of satellite mass $m$.'
              ],
              workedExample: {
                problem: 'Derive the orbital period $T$ of mass $m$ orbiting mass $M$ at radius $r$.',
                steps: [
                  '✓ $\\frac{GMm}{r^2} = m\\left(\\frac{4\\pi^2 r}{T^2}\\right)$.',
                  '✓ Rearranging gives $T^2 = \\frac{4\\pi^2 r^3}{GM} \\implies T = 2\\pi\\sqrt{\\frac{r^3}{GM}}$.'
                ]
              }
            }
          },
          {
            id: 'ib-phys-quantum',
            title: 'Photoelectric Effect & Matter Waves',
            sectionId: 'ib-phys-hl',
            lesson: {
              summary: 'Relate threshold frequency $f_c$ to work function $\\phi = hf_c$, stopping potential $eV_s$, and de Broglie $\\lambda = h/\\sqrt{2mE}$.',
              diagramType: 'quantum-photo',
              keyPoints: [
                '$E_{k,\\max} = hf - \\phi = eV_s$.',
                'Show-that proofs must display one extra s.f. before rounding (e.g. $6.66 \\times 10^{-10}\\text{ m} \\approx 6.7 \\times 10^{-10}\\text{ m}$).'
              ],
              workedExample: {
                problem: 'Light of $f = 7.50\\times 10^{14}\\text{ Hz}$ hits a metal with $f_c = 5.20\\times 10^{14}\\text{ Hz}$. Find $V_s$.',
                steps: [
                  '✓ $E_{k,\\max} = h(f - f_c) = 6.63\\times 10^{-34} \\times 2.30\\times 10^{14} = 1.525\\times 10^{-19}\\text{ J}$.',
                  '✓ $V_s = E_{k,\\max}/e = (1.525\\times 10^{-19})/(1.60\\times 10^{-19}) = 0.95\\text{ V}$.'
                ]
              }
            }
          }
        ]
      }
    ]
  },
  {
    id: 'sat-math',
    shortName: 'SAT Math',
    name: 'Digital SAT Math (Bocconi / EU / US)',
    provider: 'College Board',
    color: '#3b82f6',
    tagline: '2 adaptive modules (22 Qs / 35 min each) · Built-in graphing calculator · No guessing penalty',
    calculatorAllowed: true,
    scoring: { label: '+1 correct · 0 wrong (No Penalty)', correct: 1, wrong: 0 },
    examSections: [
      { id: 'sat-m1', name: 'Module 1: Algebra & Advanced Math (22 Qs)', questions: 22, calculator: true },
      { id: 'sat-m2', name: 'Module 2: Data, Geometry & Trig (22 Qs)', questions: 22, calculator: true }
    ],
    modules: [
      {
        id: 'sat-mod-core',
        title: 'Algebra & Advanced Math',
        skills: [
          {
            id: 'sat-algebra',
            title: 'Linear Equations, Systems & Inequalities',
            sectionId: 'sat-m1',
            lesson: {
              summary: 'Solve linear functions, parallel/infinite-solution systems, and real-world rate models quickly using slope-intercept form or your graphing calculator.',
              diagramType: 'logs-exp',
              keyPoints: [
                'In $y = mx + b$, equal slopes + different intercepts = **no solution**; identical equations = **infinitely many solutions**.',
                'For fixed-base plus hourly-rate pricing after $k$ hours, write $f(x) = C_0 + r(x - k)$.',
                'No guessing penalty on Digital SAT — never leave a question blank.'
              ],
              workedExample: {
                problem: 'If $f(x) = 4x + b$ and $f(7) = 28$, find $b$.',
                steps: [
                  'Substitute $x = 7, f(7) = 28$: $28 = 4(7) + b$.',
                  'Simplify: $28 = 28 + b \\implies b = 0$.'
                ]
              }
            }
          },
          {
            id: 'sat-adv-math',
            title: 'Quadratics, Exponentials & Nonlinear Functions',
            sectionId: 'sat-m1',
            lesson: {
              summary: 'Manipulate exponent rules, factor common terms, rearrange formulas, and solve quadratic equations via completing the square or graphing.',
              diagramType: 'logs-exp',
              keyPoints: [
                'Multiply powers with equal bases by adding exponents: $x^a x^b = x^{a+b}$.',
                'Geometric sequences starting at $a_1$ with ratio $r$ follow $w = a_1 r^{n-1}$.',
                'Check vertex/roots rapidly with the built-in graphing calculator.'
              ],
              workedExample: {
                problem: 'Solve $x^2 - 2x - 9 = 0$ in the form $1 \\pm \\sqrt{k}$.',
                steps: [
                  'Rewrite as $x^2 - 2x = 9$ and add $1$ to both sides.',
                  '$(x - 1)^2 = 10 \\implies x = 1 \\pm \\sqrt{10}$, so $k = 10$.'
                ]
              }
            }
          }
        ]
      },
      {
        id: 'sat-mod-applied',
        title: 'Data, Geometry & Trigonometry',
        skills: [
          {
            id: 'sat-data',
            title: 'Ratios, Percentages, Models & Probability',
            sectionId: 'sat-m2',
            lesson: {
              summary: 'Interpret sampling surveys, margin of error, percent decreases, probability, and box-plot five-number summaries.',
              diagramType: 'logs-exp',
              keyPoints: [
                'Decreasing $x$ by $n\\%$ multiplies by $(1 - n/100)$: e.g. $0.35x$ is a $65\\%$ decrease.',
                'Margin of error is half the confidence interval width (sample mean $\\pm$ ME).',
                'Box plots show medians and quartiles directly, never exact means.'
              ],
              workedExample: {
                problem: 'A sample mean is $16.59$ with interval $[15.86, 17.32]$. Find the margin of error.',
                steps: [
                  '$\\text{ME} = 16.59 - 15.86 = 0.73$.',
                  'Verify upper bound: $16.59 + 0.73 = 17.32$.'
                ]
              }
            }
          },
          {
            id: 'sat-geo-trig',
            title: 'Lines, Triangles, Circles & Volume',
            sectionId: 'sat-m2',
            lesson: {
              summary: 'Use congruence/similarity, right-triangle trigonometry, angle-sum rules, and cylinder/circle formulas.',
              diagramType: 'incline-forces',
              keyPoints: [
                'Congruent or similar triangles have equal corresponding angles and equal trig ratios.',
                'Triangle angles sum to $180^\\circ$; right-triangle sides obey $a^2 + b^2 = c^2$.',
                'Cylinder volume: $V = \\pi r^2 h$ (always halve diameter to get radius $r$).'
              ],
              workedExample: {
                problem: 'A cylinder has base circumference $20\\pi$ m and height $6$ m. Find its volume.',
                steps: [
                  '$2\\pi r = 20\\pi \\implies r = 10\\text{ m}$.',
                  '$V = \\pi(10^2)(6) = 600\\pi\\text{ m}^3$.'
                ]
              }
            }
          }
        ]
      }
    ]
  }
];

export function getTrackById(id) {
  return EXAM_TRACKS.find(t => t.id === id) || EXAM_TRACKS[0];
}

export function getAllSkills(trackId) {
  const track = getTrackById(trackId);
  const list = [];
  for (const mod of track.modules) {
    for (const sk of mod.skills) {
      list.push({
        ...sk,
        moduleId: mod.id,
        moduleTitle: mod.title,
        trackId: track.id,
        trackName: track.shortName
      });
    }
  }
  return list;
}
