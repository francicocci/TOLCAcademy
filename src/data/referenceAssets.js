export const FORMULA_SECTIONS = [
  {
    id: 'tolc-algebra-logs',
    title: 'Algebra, Quadratics & Logarithms',
    tracks: ['tolc-i', 'tolc-s', 'ib-math-aa'],
    items: [
      {
        name: 'Quadratic Formula & Discriminant',
        tex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}, \\quad \\Delta = b^2 - 4ac',
        note: 'Unique real root when $\\Delta = 0$; two distinct real roots when $\\Delta > 0$.'
      },
      {
        name: 'Logarithm Laws & Change of Base',
        tex: '\\log_a(x^k) = k\\log_a x, \\quad \\log_{a^m}(x) = \\frac{1}{m}\\log_a x, \\quad \\log_b x = \\frac{\\ln x}{\\ln b}',
        note: 'Domain requirement: $x > 0$, base $a > 0$ and $a \\neq 1$.'
      },
      {
        name: 'Arithmetic & Geometric Series',
        tex: 'S_n = \\frac{n}{2}(2u_1 + (n-1)d), \\quad S_\\infty = \\frac{u_1}{1-r} \\; (|r|<1)',
        note: 'Paper 1 exact surd/fraction results are standard in IB Math AA.'
      }
    ]
  },
  {
    id: 'ib-aa-complex-calc',
    title: 'Complex Numbers & Calculus (IB Math AA)',
    tracks: ['ib-math-aa', 'tolc-i'],
    items: [
      {
        name: "de Moivre's Theorem & nth Roots",
        tex: '[r(\\cos\\theta + i\\sin\\theta)]^n = r^n(\\cos n\\theta + i\\sin n\\theta)',
        note: 'For $z^n = r(\\cos\\theta + i\\sin\\theta)$, roots lie at angles $\\frac{\\theta + 2k\\pi}{n}$ ($k=0,\\dots,n-1$).'
      },
      {
        name: 'Integration by Substitution',
        tex: '\\int_a^b f(g(x))g\'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du',
        note: 'Always transform both $dx$ and the definite limits to $u$.'
      },
      {
        name: 'Area of Argand Sector Triangle',
        tex: 'A = \\frac{1}{2} r^2 \\sin\\theta',
        note: 'Regular $n$-gon inscribed in radius $r$ has area $n \\cdot \\frac{1}{2}r^2\\sin(\\frac{2\\pi}{n})$.'
      }
    ]
  },
  {
    id: 'ib-ai-models',
    title: 'Financial, Voronoi, Stats & Graphs (IB Math AI)',
    tracks: ['ib-math-ai'],
    items: [
      {
        name: 'Compound Interest (IB Formula Booklet)',
        tex: 'FV = PV\\left(1 + \\frac{r}{100k}\\right)^{kn}',
        note: '$k$ = compounding periods per year; use TVM Solver for loan amortizations.'
      },
      {
        name: 'Perpendicular Bisector (Voronoi Edge)',
        tex: 'm_{\\perp} = -\\frac{1}{m_{AB}}, \\quad M = \\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right)',
        note: 'Voronoi vertices maximize minimum distance to surrounding sites.'
      },
      {
        name: 'Markov Steady State & TSP Lower Bound',
        tex: 'T\\mathbf{s} = \\mathbf{s}, \\quad \\text{LB} = \\text{MST}(G\\setminus\\{v\\}) + e_{\\min,1}(v) + e_{\\min,2}(v)',
        note: 'If a valid Hamiltonian cycle equals the deleted-vertex lower bound, it is optimal.'
      }
    ]
  },
  {
    id: 'ib-physics-mechanics-gas',
    title: 'Space, Time, Matter & Waves (IB Physics 2025)',
    tracks: ['ib-physics', 'tolc-i', 'tolc-med'],
    items: [
      {
        name: 'SUVAT & Friction on an Incline',
        tex: 'v^2 = u^2 + 2as, \\quad F_{f,\\max} = \\mu_s R, \\quad F_d = \\mu_d R',
        note: 'Static friction $\\mu_s \\ge \\mu_d$ prevents slip; $R = mg\\cos\\theta$ on an incline.'
      },
      {
        name: 'Ideal Gas Law',
        tex: 'PV = nRT, \\quad R = 8.31\\text{ J K}^{-1}\\text{ mol}^{-1}',
        note: 'At constant $T$, $P_1 V_1 = P_2 V_2$; track total moles $n$ when mixing gases.'
      },
      {
        name: 'Simple Harmonic Motion & Pendulum',
        tex: 'a = -\\omega^2 x = -\\frac{k}{m}x, \\quad T = 2\\pi\\sqrt{\\frac{L}{g}}',
        note: 'Slope of $a$-$x$ graph is $-k/m$; small change $\\frac{\\Delta T}{T} \\approx \\frac{1}{2}\\frac{\\Delta L}{L}$.'
      }
    ]
  },
  {
    id: 'ib-physics-fields-quantum',
    title: 'Fields, Orbits & Quantum Physics (IB Physics HL)',
    tracks: ['ib-physics'],
    items: [
      {
        name: 'Orbital Mechanics & Kepler III',
        tex: '\\frac{GMm}{r^2} = \\frac{mv^2}{r} \\implies T = 2\\pi\\sqrt{\\frac{r^3}{GM}}',
        note: 'Orbital speed $v = \\sqrt{GM/r}$ depends only on central mass $M$ and radius $r$.'
      },
      {
        name: 'Photoelectric Effect',
        tex: 'E_{k,\\max} = hf - \\phi = eV_s, \\quad \\phi = hf_c',
        note: 'Convert eV to Joules via $1\\text{ eV} = 1.60\\times 10^{-19}\\text{ J}$.'
      },
      {
        name: 'de Broglie Wavelength & Bohr Atom',
        tex: '\\lambda = \\frac{h}{p} = \\frac{h}{\\sqrt{2mE}}, \\quad mvr = \\frac{nh}{2\\pi}',
        note: 'In "Show that..." questions, display one extra s.f. before rounding (e.g. $6.66 \\approx 6.7$).'
      }
    ]
  }
];

export const PERIODIC_ELEMENTS = [
  { z: 1, sym: 'H', name: 'Hydrogen', mass: '1.01', cat: 'Nonmetal', group: 1, period: 1 },
  { z: 2, sym: 'He', name: 'Helium', mass: '4.00', cat: 'Noble Gas', group: 18, period: 1 },
  { z: 3, sym: 'Li', name: 'Lithium', mass: '6.94', cat: 'Alkali Metal', group: 1, period: 2 },
  { z: 4, sym: 'Be', name: 'Beryllium', mass: '9.01', cat: 'Alkaline Earth', group: 2, period: 2 },
  { z: 5, sym: 'B', name: 'Boron', mass: '10.81', cat: 'Metalloid', group: 13, period: 2 },
  { z: 6, sym: 'C', name: 'Carbon', mass: '12.01', cat: 'Nonmetal', group: 14, period: 2 },
  { z: 7, sym: 'N', name: 'Nitrogen', mass: '14.01', cat: 'Nonmetal', group: 15, period: 2 },
  { z: 8, sym: 'O', name: 'Oxygen', mass: '16.00', cat: 'Nonmetal', group: 16, period: 2 },
  { z: 9, sym: 'F', name: 'Fluorine', mass: '19.00', cat: 'Halogen', group: 17, period: 2 },
  { z: 10, sym: 'Ne', name: 'Neon', mass: '20.18', cat: 'Noble Gas', group: 18, period: 2 },
  { z: 11, sym: 'Na', name: 'Sodium', mass: '22.99', cat: 'Alkali Metal', group: 1, period: 3 },
  { z: 12, sym: 'Mg', name: 'Magnesium', mass: '24.31', cat: 'Alkaline Earth', group: 2, period: 3 },
  { z: 13, sym: 'Al', name: 'Aluminium', mass: '26.98', cat: 'Post-Transition', group: 13, period: 3 },
  { z: 14, sym: 'Si', name: 'Silicon', mass: '28.09', cat: 'Metalloid', group: 14, period: 3 },
  { z: 15, sym: 'P', name: 'Phosphorus', mass: '30.97', cat: 'Nonmetal', group: 15, period: 3 },
  { z: 16, sym: 'S', name: 'Sulfur', mass: '32.06', cat: 'Nonmetal', group: 16, period: 3 },
  { z: 17, sym: 'Cl', name: 'Chlorine', mass: '35.45', cat: 'Halogen', group: 17, period: 3 },
  { z: 18, sym: 'Ar', name: 'Argon', mass: '39.95', cat: 'Noble Gas', group: 18, period: 3 },
  { z: 19, sym: 'K', name: 'Potassium', mass: '39.10', cat: 'Alkali Metal', group: 1, period: 4 },
  { z: 20, sym: 'Ca', name: 'Calcium', mass: '40.08', cat: 'Alkaline Earth', group: 2, period: 4 },
  { z: 26, sym: 'Fe', name: 'Iron', mass: '55.85', cat: 'Transition Metal', group: 8, period: 4 },
  { z: 29, sym: 'Cu', name: 'Copper', mass: '63.55', cat: 'Transition Metal', group: 11, period: 4 },
  { z: 30, sym: 'Zn', name: 'Zinc', mass: '65.38', cat: 'Transition Metal', group: 12, period: 4 },
  { z: 35, sym: 'Br', name: 'Bromine', mass: '79.90', cat: 'Halogen', group: 17, period: 4 },
  { z: 47, sym: 'Ag', name: 'Silver', mass: '107.87', cat: 'Transition Metal', group: 11, period: 5 },
  { z: 53, sym: 'I', name: 'Iodine', mass: '126.90', cat: 'Halogen', group: 17, period: 5 },
  { z: 79, sym: 'Au', name: 'Gold', mass: '196.97', cat: 'Transition Metal', group: 11, period: 6 },
  { z: 82, sym: 'Pb', name: 'Lead', mass: '207.2', cat: 'Post-Transition', group: 14, period: 6 },
  { z: 92, sym: 'U', name: 'Uranium', mass: '238.03', cat: 'Actinide', group: 3, period: 7 }
];
