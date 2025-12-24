const express = require('express');
const router = express.Router();
const {
  getBarberBankInfo,
  createBarberBankInfo,
  disconnectBarberBankInfo,
  processBookingPayment,
  getBarberEarnings,
  getBookingCommissionBreakdown,
  requestPayout,
  getPayoutHistory,
} = require('../controllers/paymentController');

// @route   GET api/payment/bank-info/:barberId
// @desc    Get barber's bank information
// @access  Private
router.get('/bank-info/:barberId', getBarberBankInfo);

// @route   POST api/payment/bank-info/:barberId
// @desc    Create/update barber's bank information
// @access  Private
router.post('/bank-info/:barberId', createBarberBankInfo);

// @route   DELETE api/payment/bank-info/:barberId
// @desc    Disconnect barber's bank account
// @access  Private
router.delete('/bank-info/:barberId', disconnectBarberBankInfo);

// @route   POST api/payment/process
// @desc    Process payment for a booking
// @access  Private
router.post('/process', processBookingPayment);

// @route   GET api/payment/earnings/:barberId
// @desc    Get barber's earnings and transaction history
// @access  Private
router.get('/earnings/:barberId', getBarberEarnings);

// @route   GET api/payment/commission/:bookingId
// @desc    Get commission breakdown for a specific booking
// @access  Private
router.get('/commission/:bookingId', getBookingCommissionBreakdown);

// @route   POST api/payment/payout/:barberId
// @desc    Request payout for barber
// @access  Private
router.post('/payout/:barberId', requestPayout);

// @route   GET api/payment/payouts/:barberId
// @desc    Get payout history
// @access  Private
router.get('/payouts/:barberId', getPayoutHistory);

module.exports = router;
