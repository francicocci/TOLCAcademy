// Entitlements, cross-exam lock helpers, pricing, and sandbox checkout validation

export const BILLING_PLANS = [
  {
    id: 'tolc-pass',
    name: 'TOLC Pass',
    bundles: ['tolc'],
    monthly: 19,
    annual: 149,
    badge: '',
    description: 'TOLC-I, TOLC-S & TOLC-MED timed exams + CISIA scoring analytics.'
  },
  {
    id: 'ib-pass',
    name: 'IB Pass',
    bundles: ['ib'],
    monthly: 24,
    annual: 189,
    badge: '',
    description: 'IB Math AA, Math AI & Physics + Exam GDC + Band 1–7 insights.'
  },
  {
    id: 'cross-unlock-tolc',
    name: 'TOLC Add-On (for IB Takers)',
    bundles: ['tolc'],
    monthly: 9,
    annual: 69,
    badge: 'Save 53%',
    description: 'Unlock all 3 CISIA TOLC tracks (TOLC-I, TOLC-S, TOLC-MED) for IB takers.'
  },
  {
    id: 'cross-unlock-ib',
    name: 'IB Add-On (for TOLC Takers)',
    bundles: ['ib'],
    monthly: 12,
    annual: 89,
    badge: 'Save 50%',
    description: 'Unlock IB Math AA, Math AI, Physics & Exam GDC for TOLC takers.'
  },
  {
    id: 'sat-pass',
    name: 'Digital SAT Math Pass',
    bundles: ['sat'],
    monthly: 19,
    annual: 149,
    badge: 'New',
    description: 'Bocconi, Polimi, EU & US admissions · adaptive modules + graphing calculator.'
  },
  {
    id: 'ib-uni-bridge',
    name: 'IB + Uni Bridge (SAT & TOLC)',
    bundles: ['ib', 'sat', 'tolc'],
    monthly: 29,
    annual: 229,
    badge: 'Best Value',
    description: 'IB Math AA, AI & Physics paired with Digital SAT Math and TOLC entrance prep.'
  },
  {
    id: 'all-access',
    name: 'All Access (TOLC + IB + SAT)',
    bundles: ['tolc', 'ib', 'sat'],
    monthly: 29,
    annual: 229,
    badge: 'Best Value',
    description: 'Full access to every TOLC, IB & Digital SAT Math track, GDC, and stats.'
  }
];

const PROMO_CODES = {
  STUDENT20: 0.2,
  IBTOLC25: 0.25
};

export function getTrackBundle(trackId) {
  const id = String(trackId || '');
  if (id.startsWith('ib-')) return 'ib';
  if (id.startsWith('sat-')) return 'sat';
  return 'tolc';
}

export function getUnlockedBundles(state) {
  const arr = state?.billing?.unlockedBundles;
  return Array.isArray(arr) && arr.length > 0 ? arr : ['tolc'];
}

export function hasBundle(state, bundleId) {
  return getUnlockedBundles(state).includes(bundleId);
}

export function isTrackUnlocked(state, trackId) {
  return hasBundle(state, getTrackBundle(trackId));
}

export function getCrossUnlockPlanId(state) {
  const hasTolc = hasBundle(state, 'tolc');
  const hasIb = hasBundle(state, 'ib');
  // One-way bridge: IB students often take TOLC/SAT for university, while TOLC takers rarely need IB.
  if (hasIb && !hasTolc) return 'cross-unlock-tolc';
  return null;
}

export function getPlanById(planId) {
  return BILLING_PLANS.find(p => p.id === planId) || BILLING_PLANS[0];
}

export function computeOrderSummary(planId, cycle = 'monthly', promoCode = '') {
  const plan = getPlanById(planId);
  const cleanCycle = cycle === 'annual' ? 'annual' : 'monthly';
  const subtotal = cleanCycle === 'annual' ? plan.annual : plan.monthly;
  const code = String(promoCode || '').trim().toUpperCase();
  let discount = 0;
  let promoApplied = '';
  let promoError = '';

  if (code) {
    const rate = PROMO_CODES[code];
    if (rate) {
      discount = Number((subtotal * rate).toFixed(2));
      promoApplied = code;
    } else {
      promoError = 'Unknown promo code (try STUDENT20 or IBTOLC25)';
    }
  }

  return {
    plan,
    cycle: cleanCycle,
    subtotal,
    discount,
    total: Number((subtotal - discount).toFixed(2)),
    promoApplied,
    promoError
  };
}

export function validateCheckoutForm({ method = 'card', email = '', cardName = '', cardNumber = '', expiry = '', cvc = '', iban = '' }) {
  const cleanEmail = String(email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { valid: false, error: 'Enter a valid billing email address.' };
  }

  if (method === 'paypal') {
    return { valid: true, last4: 'PP', email: cleanEmail };
  }

  const cleanName = String(cardName || '').trim();
  if (cleanName.length < 2) {
    return { valid: false, error: 'Enter the account or card holder name.' };
  }

  if (method === 'sepa') {
    const ibanClean = String(iban || '').replace(/\s+/g, '').toUpperCase();
    if (!/^[A-Z0-9]{12,34}$/.test(ibanClean)) {
      return { valid: false, error: 'Enter a valid IBAN (12–34 alphanumeric characters).' };
    }
    return { valid: true, last4: ibanClean.slice(-4), email: cleanEmail };
  }

  // Card validation
  const digits = String(cardNumber || '').replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) {
    return { valid: false, error: 'Enter a valid 13–19 digit card number.' };
  }

  const expMatch = String(expiry || '').trim().match(/^(\d{2})\s*\/\s*(\d{2})$/);
  if (!expMatch) {
    return { valid: false, error: 'Enter expiry as MM/YY.' };
  }
  const mm = Number(expMatch[1]);
  const yy = 2000 + Number(expMatch[2]);
  const now = new Date();
  const curY = now.getFullYear();
  const curM = now.getMonth() + 1;
  if (mm < 1 || mm > 12 || yy < curY || (yy === curY && mm < curM)) {
    return { valid: false, error: 'Card expiry is invalid or in the past.' };
  }

  const cvcClean = String(cvc || '').trim();
  if (!/^\d{3,4}$/.test(cvcClean)) {
    return { valid: false, error: 'Enter a 3 or 4 digit CVC.' };
  }

  // Only expose last4, never store or return full PAN or CVC
  return { valid: true, last4: digits.slice(-4), email: cleanEmail };
}

export function runBillingSelfCheck() {
  if (getTrackBundle('ib-math-ai') !== 'ib') throw new Error('Expected ib bundle');
  if (getTrackBundle('tolc-i') !== 'tolc') throw new Error('Expected tolc bundle');

  const tolcOnly = { billing: { unlockedBundles: ['tolc'] } };
  const ibOnly = { billing: { unlockedBundles: ['ib'] } };
  const both = { billing: { unlockedBundles: ['tolc', 'ib'] } };

  if (isTrackUnlocked(tolcOnly, 'ib-math-aa')) throw new Error('IB should be locked for TOLC taker');
  if (!isTrackUnlocked(tolcOnly, 'tolc-i')) throw new Error('TOLC should be unlocked for TOLC taker');
  if (isTrackUnlocked(ibOnly, 'tolc-i')) throw new Error('TOLC should be locked for IB taker');
  if (!isTrackUnlocked(ibOnly, 'ib-physics')) throw new Error('IB should be unlocked for IB taker');

  if (getCrossUnlockPlanId(ibOnly) !== 'cross-unlock-tolc') throw new Error('Expected cross-unlock-tolc');
  if (getCrossUnlockPlanId(tolcOnly) !== 'cross-unlock-ib') throw new Error('Expected cross-unlock-ib');
  if (getCrossUnlockPlanId(both) !== null) throw new Error('Expected null when both unlocked');

  const summary = computeOrderSummary('cross-unlock-tolc', 'monthly', 'STUDENT20');
  if (summary.total !== 7.2) throw new Error(`Expected 7.2, got ${summary.total}`);

  const badEmail = validateCheckoutForm({ method: 'card', email: 'bad', cardName: 'Alex', cardNumber: '4242424242424242', expiry: '12/29', cvc: '424' });
  if (badEmail.valid) throw new Error('Expected invalid email rejection');

  const good = validateCheckoutForm({ method: 'card', email: 'a@b.com', cardName: 'Alex', cardNumber: '4242 4242 4242 4242', expiry: '12/29', cvc: '424' });
  if (!good.valid || good.last4 !== '4242' || 'cardNumber' in good || 'cvc' in good) {
    throw new Error('Checkout validation returned unexpected fields');
  }
  return true;
}
