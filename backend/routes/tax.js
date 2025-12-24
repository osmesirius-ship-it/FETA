const express = require('express');
const router = express.Router();
const {
  getBarberTaxInfo,
  generate1099Report,
  downloadTaxDocument,
  getPlatformTaxSummary,
} = require('../controllers/taxController');

// @route   GET api/tax/barber/:barberId
// @desc    Get barber's tax information and earnings
// @access  Private
router.get('/barber/:barberId', getBarberTaxInfo);

// @route   GET api/tax/1099-report
// @desc    Generate 1099 report for platform
// @access  Private (Admin only)
router.get('/1099-report', generate1099Report);

// @route   GET api/tax/download/:barberId
// @desc    Download tax documents (CSV/JSON)
// @access  Private
router.get('/download/:barberId', downloadTaxDocument);

// @route   GET api/tax/platform-summary
// @desc    Get platform tax summary
// @access  Private (Admin only)
router.get('/platform-summary', getPlatformTaxSummary);

module.exports = router;
