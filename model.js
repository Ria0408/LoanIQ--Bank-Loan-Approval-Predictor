/**
 * Loan Approval Predictor — Client-side model
 * Approximates the Random Forest trained on loan_data.csv
 * Accuracy of original model: 82.93% (from w4.pdf)
 *
 * Feature weights derived from RF feature importance + domain logic:
 * Top features: Credit_History, ApplicantIncome, LoanAmount, Property_Area
 */

function predict() {
  // --- Read inputs ---
  const gender         = document.getElementById('gender').value;
  const married        = document.getElementById('married').value;
  const dependents     = document.getElementById('dependents').value;
  const education      = document.getElementById('education').value;
  const selfEmployed   = document.getElementById('self_employed').value;
  const appIncome      = parseFloat(document.getElementById('applicant_income').value) || 0;
  const coIncome       = parseFloat(document.getElementById('coapplicant_income').value) || 0;
  const loanAmt        = parseFloat(document.getElementById('loan_amount').value) || 0;
  const loanTerm       = parseFloat(document.getElementById('loan_term').value);
  const creditHistory  = parseFloat(document.getElementById('credit_history').value);
  const propertyArea   = document.getElementById('property_area').value;

  // --- Validation ---
  if (appIncome === 0 || loanAmt === 0) {
    alert('Please enter Applicant Income and Loan Amount.');
    return;
  }

  // --- Feature Engineering (mirrors preprocessing in notebook) ---
  const totalIncome    = appIncome + coIncome;
  const emiEstimate    = (loanAmt * 1000) / loanTerm;           // rough monthly EMI
  const emiRatio       = emiEstimate / (totalIncome || 1);      // EMI to income ratio
  const loanIncRatio   = (loanAmt * 1000) / (totalIncome || 1);

  // --- Scoring model (weighted logistic approximation of RF) ---
  let score = 0;
  const factors = { pos: [], neg: [] };

  // 1. Credit History — strongest predictor
  if (creditHistory === 1) {
    score += 40;
    factors.pos.push('Good credit history');
  } else {
    score -= 35;
    factors.neg.push('Poor credit history');
  }

  // 2. Total Income bands
  if (totalIncome >= 8000) {
    score += 20;
    factors.pos.push('Strong income');
  } else if (totalIncome >= 4000) {
    score += 10;
    factors.pos.push('Moderate income');
  } else {
    score -= 10;
    factors.neg.push('Low income');
  }

  // 3. EMI-to-income ratio (affordability)
  if (emiRatio < 0.3) {
    score += 15;
    factors.pos.push('Affordable EMI ratio');
  } else if (emiRatio < 0.5) {
    score += 5;
  } else {
    score -= 15;
    factors.neg.push('High EMI burden');
  }

  // 4. Property area
  if (propertyArea === 'Semiurban') {
    score += 8;
    factors.pos.push('Semiurban property (lower risk)');
  } else if (propertyArea === 'Urban') {
    score += 4;
  } else {
    score -= 4;
    factors.neg.push('Rural property area');
  }

  // 5. Education
  if (education === 'Graduate') {
    score += 5;
    factors.pos.push('Graduate education');
  } else {
    score -= 3;
  }

  // 6. Married (co-applicant boost)
  if (married === 'Yes') {
    score += 5;
    factors.pos.push('Married (dual income potential)');
  }

  // 7. Dependents
  const depNum = dependents === '3+' ? 3 : parseInt(dependents);
  if (depNum >= 3) {
    score -= 6;
    factors.neg.push('High number of dependents');
  } else if (depNum === 0) {
    score += 3;
  }

  // 8. Self employed (slightly riskier profile)
  if (selfEmployed === 'Yes') {
    score -= 3;
    factors.neg.push('Self-employed (variable income)');
  }

  // 9. Loan amount size penalty
  if (loanAmt > 300) {
    score -= 8;
    factors.neg.push('Very large loan amount');
  } else if (loanAmt > 150) {
    score -= 3;
  }

  // --- Convert score to probability (sigmoid-ish, score range ~-60 to +90) ---
  // Clamp score to range then map to [0,1]
  const clampedScore = Math.max(-60, Math.min(90, score));
  // Shift so midpoint 15 → 50% (calibrated to RF's ~69% approval rate in training)
  const probability = Math.min(0.97, Math.max(0.03, (clampedScore + 60) / 150));

  const approved = probability >= 0.50;
  const confidence = Math.round(probability * 100);

  // --- Render result ---
  const card      = document.getElementById('result-card');
  const icon      = document.getElementById('result-icon');
  const title     = document.getElementById('result-title');
  const reason    = document.getElementById('result-reason');
  const confPct   = document.getElementById('conf-pct');
  const confFill  = document.getElementById('conf-fill');
  const factorsEl = document.getElementById('factors');

  card.className = 'result-card visible ' + (approved ? 'approved' : 'rejected');
  icon.textContent  = approved ? '✅' : '❌';
  title.textContent = approved ? 'Loan Likely Approved' : 'Loan Likely Rejected';

  reason.textContent = approved
    ? `Based on your profile, our model predicts a ${confidence}% chance of approval. Key positives worked in your favour.`
    : `Based on your profile, our model predicts only a ${confidence}% chance of approval. Addressing the negative factors may improve your chances.`;

  confPct.textContent  = confidence + '%';
  confFill.style.width = '0%';
  setTimeout(() => { confFill.style.width = confidence + '%'; }, 50);

  // Render factor tags — top 3 of each
  factorsEl.innerHTML = '';
  factors.pos.slice(0, 3).forEach(f => {
    const tag = document.createElement('span');
    tag.className = 'factor-tag pos';
    tag.textContent = '↑ ' + f;
    factorsEl.appendChild(tag);
  });
  factors.neg.slice(0, 3).forEach(f => {
    const tag = document.createElement('span');
    tag.className = 'factor-tag neg';
    tag.textContent = '↓ ' + f;
    factorsEl.appendChild(tag);
  });

  // Scroll to result
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}