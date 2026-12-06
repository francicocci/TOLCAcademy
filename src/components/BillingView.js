import { store } from '../state/store.js';
import {
  BILLING_PLANS,
  computeOrderSummary,
  getCrossUnlockPlanId,
  hasBundle,
  validateCheckoutForm
} from '../utils/billing.js';

const checkout = {
  planId: null,
  cycle: 'monthly',
  method: 'card', // 'card' | 'sepa' | 'paypal'
  email: '',
  cardName: '',
  cardNumber: '',
  expiry: '',
  cvc: '',
  iban: '',
  promoCode: '',
  errorMsg: '',
  lastReceipt: null
};

export function selectCheckoutPlan(planId) {
  if (planId && BILLING_PLANS.some(p => p.id === planId)) {
    checkout.planId = planId;
    checkout.errorMsg = '';
  }
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isPlanOwned(state, plan) {
  return plan.bundles.every(b => hasBundle(state, b));
}

function visiblePlansForState(state) {
  const hasTolc = hasBundle(state, 'tolc');
  const hasIb = hasBundle(state, 'ib');
  return BILLING_PLANS.filter(p => {
    if (p.id === 'cross-unlock-tolc') return hasIb && !hasTolc;
    if (p.id === 'cross-unlock-ib') return hasTolc && !hasIb;
    return true;
  });
}

export function renderBillingView(state) {
  const hasTolc = hasBundle(state, 'tolc');
  const hasIb = hasBundle(state, 'ib');
  const bothUnlocked = hasTolc && hasIb;
  const recommendedId = getCrossUnlockPlanId(state);

  const visiblePlans = visiblePlansForState(state);
  const currentPlan = visiblePlans.find(p => p.id === checkout.planId);
  if (!currentPlan || (isPlanOwned(state, currentPlan) && recommendedId)) {
    checkout.planId = recommendedId || 'all-access';
  }

  const order = computeOrderSummary(checkout.planId, checkout.cycle, checkout.promoCode);
  const receipts = state.billing?.receipts || [];
  const cohort = state.billing?.primaryCohort || (hasIb && !hasTolc ? 'ib' : bothUnlocked ? 'all' : 'tolc');

  return `
    <div class="billing-page">
      <!-- Entitlement Status & Account Cohort Preview -->
      <section class="card billing-status-bar">
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <strong style="font-size:0.92rem;">Exam Access:</strong>
          <span class="chip ${hasTolc ? 'chip-mastered' : ''}">
            ${hasTolc ? '✓ TOLC Exams Unlocked' : '🔒 TOLC Exams Locked'}
          </span>
          <span class="chip ${hasIb ? 'chip-mastered' : ''}">
            ${hasIb ? '✓ IB Exams Unlocked' : '🔒 IB Exams Locked'}
          </span>
        </div>

        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <span class="small muted">Account Preview:</span>
          <button class="btn btn-sm ${cohort === 'tolc' && !hasIb ? 'btn-primary' : ''}" data-billing-cohort="tolc">TOLC Taker</button>
          <button class="btn btn-sm ${cohort === 'ib' && !hasTolc ? 'btn-primary' : ''}" data-billing-cohort="ib">IB Taker</button>
          <button class="btn btn-sm ${bothUnlocked ? 'btn-primary' : ''}" data-billing-cohort="all">All Access</button>
        </div>
      </section>

      ${checkout.lastReceipt ? `
        <section class="card billing-receipt-banner">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
            <div>
              <span class="chip chip-mastered">Payment Confirmed · ${esc(checkout.lastReceipt.receiptId)}</span>
              <div class="h2" style="margin-top:6px;">Unlocked ${esc(checkout.lastReceipt.planName)} (€${checkout.lastReceipt.amount.toFixed(2)})</div>
              <div class="small muted">Receipt sent to ${esc(checkout.lastReceipt.email)} · ${esc(checkout.lastReceipt.method.toUpperCase())} ${checkout.lastReceipt.last4 !== 'PP' ? `···· ${esc(checkout.lastReceipt.last4)}` : ''}</div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${checkout.lastReceipt.bundlesToUnlock.includes('ib') ? `
                <button class="btn btn-primary" data-billing-go-track="ib-math-aa">Open IB Exams →</button>
              ` : ''}
              ${checkout.lastReceipt.bundlesToUnlock.includes('tolc') ? `
                <button class="btn btn-primary" data-billing-go-track="tolc-i">Open TOLC Exams →</button>
              ` : ''}
            </div>
          </div>
        </section>
      ` : ''}

      <!-- Cross-Exam Unlock Spotlight -->
      ${recommendedId ? `
        <section class="card billing-spotlight">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:14px; flex-wrap:wrap;">
            <div>
              <span class="chip">CROSS-EXAM ADD-ON</span>
              <h1 class="h1" style="margin-top:6px;">
                ${recommendedId === 'cross-unlock-tolc'
                  ? 'Unlock TOLC Exams for IB Takers'
                  : 'Unlock IB Exams for TOLC Takers'}
              </h1>
              <p class="small muted" style="margin:4px 0 0;">
                ${recommendedId === 'cross-unlock-tolc'
                  ? 'TOLC-I, TOLC-S, and TOLC-MED are locked on IB accounts. Add full CISIA prep, timed exams, and -0.25 risk analytics.'
                  : 'IB Math AA, IB Math AI, IB Physics, and the IB Graphing Calculator (GDC) are locked on TOLC accounts. Add full IB prep.'}
              </p>
            </div>
            <button class="btn btn-primary" data-select-plan="${recommendedId}">
              ${recommendedId === 'cross-unlock-tolc' ? 'Select TOLC Add-On (€9/mo)' : 'Select IB Add-On (€12/mo)'}
            </button>
          </div>
        </section>
      ` : ''}

      <!-- Plans Selection -->
      <section class="card">
        <div class="section-header" style="margin-bottom:14px;">
          <div>
            <h2 class="h2">Plans &amp; Exam Bundles</h2>
            <div class="small muted">Choose a single exam family, cross-exam add-on, or full access</div>
          </div>
          <div class="mode-switch-group" role="group" aria-label="Billing Cycle">
            <button type="button" class="mode-seg-btn ${checkout.cycle === 'monthly' ? 'active serious' : ''}" data-billing-cycle="monthly">Monthly</button>
            <button type="button" class="mode-seg-btn ${checkout.cycle === 'annual' ? 'active serious' : ''}" data-billing-cycle="annual">Annual (Save 25%+)</button>
          </div>
        </div>

        <div class="billing-plans-grid">
          ${visiblePlans.map(plan => {
            const owned = isPlanOwned(state, plan);
            const selected = order.plan.id === plan.id;
            const price = checkout.cycle === 'annual' ? plan.annual : plan.monthly;
            const unit = checkout.cycle === 'annual' ? '/yr' : '/mo';
            return `
              <div class="billing-plan-card ${selected ? 'selected' : ''} ${owned ? 'owned' : ''}" data-select-plan="${plan.id}">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
                    <span class="chip">${plan.bundles.map(b => b.toUpperCase()).join(' + ')}</span>
                    ${owned
                      ? '<span class="chip chip-mastered">Active</span>'
                      : plan.badge
                        ? `<span class="chip">${esc(plan.badge)}</span>`
                        : ''}
                  </div>
                  <div class="h3">${esc(plan.name)}</div>
                  <div class="billing-price mono">€${price}<span class="small muted">${unit}</span></div>
                  <p class="small muted" style="margin:6px 0 0;">${esc(plan.description)}</p>
                </div>
                <button type="button" class="btn btn-sm ${selected ? 'btn-primary' : ''}" data-select-plan="${plan.id}" ${owned ? 'disabled' : ''}>
                  ${owned ? 'Unlocked' : selected ? 'Selected' : 'Select Plan'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Sandbox Checkout Environment -->
      ${!bothUnlocked || !isPlanOwned(state, order.plan) ? `
        <section class="card">
          <div class="section-header" style="margin-bottom:14px;">
            <div>
              <h2 class="h2">Payment Checkout</h2>
              <div class="small muted">Sandbox Checkout · No real charges</div>
            </div>
            <button type="button" class="btn btn-sm" id="billing-fill-test">Fill Test Card</button>
          </div>

          <form id="billing-checkout-form" class="billing-checkout-grid">
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div class="billing-method-tabs" role="tablist">
                ${[
                  ['card', 'Card'],
                  ['sepa', 'SEPA Bank'],
                  ['paypal', 'PayPal']
                ].map(([id, label]) => `
                  <button type="button" class="btn btn-sm ${checkout.method === id ? 'btn-primary' : ''}" data-billing-method="${id}">${label}</button>
                `).join('')}
              </div>

              <div class="form-field">
                <label class="small" style="font-weight:700;" for="bill-email">Billing Email</label>
                <input id="bill-email" data-bill-field="email" class="input" type="email" placeholder="student@example.com" value="${esc(checkout.email)}" required />
              </div>

              ${checkout.method === 'card' ? `
                <div class="form-field">
                  <label class="small" style="font-weight:700;" for="bill-name">Cardholder Name</label>
                  <input id="bill-name" data-bill-field="cardName" class="input" type="text" placeholder="Alex Rossi" value="${esc(checkout.cardName)}" required />
                </div>
                <div class="form-field">
                  <label class="small" style="font-weight:700;" for="bill-card">Card Number</label>
                  <input id="bill-card" data-bill-field="cardNumber" class="input mono" type="text" inputmode="numeric" maxlength="23" placeholder="4242 4242 4242 4242" value="${esc(checkout.cardNumber)}" required />
                </div>
                <div class="grid-2">
                  <div class="form-field">
                    <label class="small" style="font-weight:700;" for="bill-exp">Expiry (MM/YY)</label>
                    <input id="bill-exp" data-bill-field="expiry" class="input mono" type="text" maxlength="5" placeholder="12/29" value="${esc(checkout.expiry)}" required />
                  </div>
                  <div class="form-field">
                    <label class="small" style="font-weight:700;" for="bill-cvc">CVC</label>
                    <input id="bill-cvc" data-bill-field="cvc" class="input mono" type="text" inputmode="numeric" maxlength="4" placeholder="424" value="${esc(checkout.cvc)}" required />
                  </div>
                </div>
              ` : ''}

              ${checkout.method === 'sepa' ? `
                <div class="form-field">
                  <label class="small" style="font-weight:700;" for="bill-name">Account Holder Name</label>
                  <input id="bill-name" data-bill-field="cardName" class="input" type="text" placeholder="Alex Rossi" value="${esc(checkout.cardName)}" required />
                </div>
                <div class="form-field">
                  <label class="small" style="font-weight:700;" for="bill-iban">IBAN</label>
                  <input id="bill-iban" data-bill-field="iban" class="input mono" type="text" placeholder="IT60 X054 2811 1010 0000 0123 456" value="${esc(checkout.iban)}" required />
                </div>
              ` : ''}

              ${checkout.method === 'paypal' ? `
                <div class="formula-row small muted">
                  Sandbox PayPal express authorization using your billing email above.
                </div>
              ` : ''}

              <div class="form-field">
                <label class="small" style="font-weight:700;" for="bill-promo">Promo Code (e.g. STUDENT20)</label>
                <div style="display:flex; gap:8px;">
                  <input id="bill-promo" data-bill-field="promoCode" class="input mono" type="text" placeholder="STUDENT20" value="${esc(checkout.promoCode)}" />
                  <button type="button" class="btn" id="billing-apply-promo">Apply</button>
                </div>
                ${order.promoError ? `<span class="small" style="color:var(--danger);">${esc(order.promoError)}</span>` : ''}
                ${order.promoApplied ? `<span class="small" style="color:var(--success);">Applied ${esc(order.promoApplied)} (-€${order.discount.toFixed(2)})</span>` : ''}
              </div>
            </div>

            <div class="card" style="background:var(--bg-subtle); display:flex; flex-direction:column; gap:12px;">
              <div class="h3">Order Summary</div>
              <div class="formula-row">
                <div style="font-weight:700;">${esc(order.plan.name)}</div>
                <div class="small muted" style="margin-top:2px;">
                  Unlocks: ${order.plan.bundles.map(b => b === 'ib' ? 'IB Math AA, AI, Physics & GDC' : 'TOLC-I, TOLC-S & TOLC-MED').join(' + ')}
                </div>
              </div>

              <div style="display:flex; flex-direction:column; gap:6px; font-size:0.88rem;">
                <div style="display:flex; justify-content:space-between;">
                  <span class="muted">Subtotal (${order.cycle})</span>
                  <span class="mono">€${order.subtotal.toFixed(2)}</span>
                </div>
                ${order.discount > 0 ? `
                  <div style="display:flex; justify-content:space-between; color:var(--success);">
                    <span>Promo (${esc(order.promoApplied)})</span>
                    <span class="mono">-€${order.discount.toFixed(2)}</span>
                  </div>
                ` : ''}
                <div style="display:flex; justify-content:space-between; font-weight:800; font-size:1.05rem; padding-top:8px; border-top:1px solid var(--border);">
                  <span>Total</span>
                  <span class="mono">€${order.total.toFixed(2)}</span>
                </div>
              </div>

              ${checkout.errorMsg ? `
                <div class="formula-row small" style="border-color:var(--danger); color:var(--danger);">${esc(checkout.errorMsg)}</div>
              ` : ''}

              <button type="submit" class="btn btn-primary" id="billing-pay-btn" style="width:100%;">
                Pay €${order.total.toFixed(2)} &amp; Unlock
              </button>
            </div>
          </form>
        </section>
      ` : ''}

      <!-- Billing History -->
      <section class="card">
        <h3 class="h3" style="margin-bottom:10px;">Receipts (${receipts.length})</h3>
        ${receipts.length === 0 ? `
          <div class="small muted">No payments recorded yet.</div>
        ` : `
          <div style="overflow-x:auto;">
            <table class="stats-table">
              <thead>
                <tr>
                  <th>Receipt</th>
                  <th>Date</th>
                  <th>Plan</th>
                  <th>Method</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${receipts.map(r => `
                  <tr>
                    <td class="mono">${esc(r.receiptId)}</td>
                    <td>${esc(r.date)}</td>
                    <td><strong>${esc(r.planName)}</strong></td>
                    <td class="mono">${esc(r.method.toUpperCase())} ${r.last4 !== 'PP' ? `···· ${esc(r.last4)}` : ''}</td>
                    <td class="mono">€${Number(r.amount).toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </section>
    </div>
  `;
}

export function wireBillingEvents(root, rerender) {
  root.querySelectorAll('[data-billing-cohort]').forEach(btn => {
    btn.addEventListener('click', () => {
      checkout.errorMsg = '';
      checkout.lastReceipt = null;
      const cohort = btn.dataset.billingCohort;
      checkout.planId = cohort === 'ib' ? 'cross-unlock-tolc' : cohort === 'tolc' ? 'cross-unlock-ib' : 'all-access';
      store.setBillingCohort(cohort);
    });
  });

  root.querySelectorAll('[data-select-plan]').forEach(el => {
    el.addEventListener('click', e => {
      e.stopPropagation();
      const id = el.dataset.selectPlan;
      if (!id) return;
      checkout.planId = id;
      checkout.errorMsg = '';
      rerender();
    });
  });

  root.querySelectorAll('[data-billing-cycle]').forEach(btn => {
    btn.addEventListener('click', () => {
      checkout.cycle = btn.dataset.billingCycle;
      rerender();
    });
  });

  root.querySelectorAll('[data-billing-method]').forEach(btn => {
    btn.addEventListener('click', () => {
      checkout.method = btn.dataset.billingMethod;
      checkout.errorMsg = '';
      rerender();
    });
  });

  root.querySelectorAll('[data-bill-field]').forEach(el => {
    el.addEventListener('input', e => {
      checkout[el.dataset.billField] = e.target.value;
    });
  });

  const fillBtn = root.querySelector('#billing-fill-test');
  if (fillBtn) {
    fillBtn.addEventListener('click', () => {
      checkout.email = checkout.email || 'student@scholaris.edu';
      checkout.cardName = checkout.cardName || 'Alex Rossi';
      if (checkout.method === 'sepa') {
        checkout.iban = 'IT60X0542811101000000123456';
      } else {
        checkout.cardNumber = '4242 4242 4242 4242';
        checkout.expiry = '12/29';
        checkout.cvc = '424';
      }
      checkout.errorMsg = '';
      rerender();
    });
  }

  const applyPromo = root.querySelector('#billing-apply-promo');
  if (applyPromo) {
    applyPromo.addEventListener('click', () => {
      rerender();
    });
  }

  const form = root.querySelector('#billing-checkout-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const validation = validateCheckoutForm(checkout);
      if (!validation.valid) {
        checkout.errorMsg = validation.error;
        rerender();
        return;
      }
      const order = computeOrderSummary(checkout.planId, checkout.cycle, checkout.promoCode);
      const receiptId = `SCH-${String(Date.now()).slice(-6)}`;
      const receiptInfo = {
        receiptId,
        planId: order.plan.id,
        planName: order.plan.name,
        bundlesToUnlock: order.plan.bundles,
        amount: order.total,
        cycle: order.cycle,
        method: checkout.method,
        last4: validation.last4,
        email: validation.email
      };

      checkout.errorMsg = '';
      checkout.lastReceipt = receiptInfo;
      // Clear raw sensitive inputs immediately after validation
      checkout.cardNumber = '';
      checkout.cvc = '';
      checkout.iban = '';

      store.completePurchase(receiptInfo);
    });
  }

  root.querySelectorAll('[data-billing-go-track]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.navigate('exam', { trackId: btn.dataset.billingGoTrack });
    });
  });
}
