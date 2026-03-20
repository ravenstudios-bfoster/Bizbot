const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const templates = require('../templates/index');

// Mortgage calculator
router.post('/mortgage', requireAuth, (req, res) => {
  const { price, downPaymentPercent = 20, interestRate = 6.5, termYears = 30 } = req.body;

  if (!price || price <= 0) {
    return res.status(400).json({ error: 'Valid property price is required.' });
  }

  const downPayment = price * (downPaymentPercent / 100);
  const loanAmount = price - downPayment;
  const monthlyRate = interestRate / 100 / 12;
  const numPayments = termYears * 12;

  const monthlyPayment = loanAmount *
    (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
    (Math.pow(1 + monthlyRate, numPayments) - 1);

  const totalPaid = monthlyPayment * numPayments;
  const totalInterest = totalPaid - loanAmount;

  res.json({
    price: price,
    downPayment: Math.round(downPayment),
    loanAmount: Math.round(loanAmount),
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    totalInterest: Math.round(totalInterest),
    totalPaid: Math.round(totalPaid),
    interestRate,
    termYears
  });
});

// ROI calculator
router.post('/roi', requireAuth, (req, res) => {
  const {
    purchasePrice,
    monthlyRent,
    expenses = 0,
    downPaymentPercent = 20,
    appreciationRate = 3
  } = req.body;

  if (!purchasePrice || !monthlyRent) {
    return res.status(400).json({ error: 'Purchase price and monthly rent are required.' });
  }

  const downPayment = purchasePrice * (downPaymentPercent / 100);
  const annualRent = monthlyRent * 12;
  const annualExpenses = expenses * 12;
  const netIncome = annualRent - annualExpenses;
  const capRate = (netIncome / purchasePrice) * 100;
  const cashOnCash = (netIncome / downPayment) * 100;
  const yearOneAppreciation = purchasePrice * (appreciationRate / 100);

  res.json({
    annualRent,
    annualExpenses,
    netOperatingIncome: netIncome,
    capRate: Math.round(capRate * 100) / 100,
    cashOnCashReturn: Math.round(cashOnCash * 100) / 100,
    yearOneAppreciation: Math.round(yearOneAppreciation),
    totalFirstYearReturn: Math.round(netIncome + yearOneAppreciation)
  });
});

// Get available templates
router.get('/templates', requireAuth, (req, res) => {
  res.json(templates.list());
});

// Get specific template
router.get('/templates/:id', requireAuth, (req, res) => {
  const template = templates.get(req.params.id);
  if (!template) {
    return res.status(404).json({ error: 'Template not found.' });
  }
  res.json(template);
});

module.exports = router;
