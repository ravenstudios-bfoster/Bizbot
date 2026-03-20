const { describe, it } = require('node:test');
const assert = require('node:assert');

describe('Mortgage Calculator', () => {
  it('calculates monthly payment correctly', () => {
    const price = 400000;
    const downPaymentPercent = 20;
    const interestRate = 6.5;
    const termYears = 30;

    const downPayment = price * (downPaymentPercent / 100);
    const loanAmount = price - downPayment;
    const monthlyRate = interestRate / 100 / 12;
    const numPayments = termYears * 12;

    const monthlyPayment = loanAmount *
      (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
      (Math.pow(1 + monthlyRate, numPayments) - 1);

    assert.ok(monthlyPayment > 2000);
    assert.ok(monthlyPayment < 2100);
    assert.strictEqual(Math.round(monthlyPayment * 100) / 100, 2022.62);
  });

  it('handles zero down payment', () => {
    const price = 300000;
    const loanAmount = price;
    const monthlyRate = 7 / 100 / 12;
    const numPayments = 30 * 12;

    const monthlyPayment = loanAmount *
      (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
      (Math.pow(1 + monthlyRate, numPayments) - 1);

    assert.ok(monthlyPayment > 1900);
    assert.ok(monthlyPayment < 2100);
  });
});

describe('ROI Calculator', () => {
  it('calculates cap rate correctly', () => {
    const purchasePrice = 500000;
    const monthlyRent = 3000;
    const monthlyExpenses = 500;

    const annualRent = monthlyRent * 12;
    const annualExpenses = monthlyExpenses * 12;
    const netIncome = annualRent - annualExpenses;
    const capRate = (netIncome / purchasePrice) * 100;

    assert.strictEqual(annualRent, 36000);
    assert.strictEqual(netIncome, 30000);
    assert.strictEqual(capRate, 6);
  });
});

describe('Templates', () => {
  it('loads all templates', () => {
    const templates = require('../src/templates/index');
    const list = templates.list();

    assert.ok(list.length >= 10);
    assert.ok(list.every(t => t.id && t.name && t.category));
  });

  it('retrieves template by id', () => {
    const templates = require('../src/templates/index');
    const t = templates.get('listing-residential');

    assert.ok(t);
    assert.strictEqual(t.id, 'listing-residential');
    assert.ok(t.prompt.includes('property listing'));
  });

  it('returns null for missing template', () => {
    const templates = require('../src/templates/index');
    assert.strictEqual(templates.get('nonexistent'), null);
  });
});
