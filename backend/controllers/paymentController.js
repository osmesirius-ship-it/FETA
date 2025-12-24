const Payment = require('../models/Payment');
const Barber = require('../models/Barber');
const Booking = require('../models/Booking');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Get barber's bank information
exports.getBarberBankInfo = async (req, res) => {
  try {
    const barber = await Barber.findOne({ user: req.user.id });
    
    if (!barber) {
      return res.status(404).json({ message: 'Barber profile not found' });
    }

    if (!barber.stripeAccountId) {
      return res.json({ 
        success: true, 
        isConnected: false,
        bankInfo: null 
      });
    }

    // Get account details from Stripe
    const account = await stripe.accounts.retrieve(barber.stripeAccountId);
    
    const bankInfo = {
      isConnected: true,
      accountHolderName: account.business_profile?.name || 'Not set',
      bankName: account.external_accounts?.data[0]?.bank_name || 'Not set',
      accountNumber: account.external_accounts?.data[0]?.last4 || '****',
      routingNumber: account.external_accounts?.data[0]?.routing_number || '****',
      accountType: account.external_accounts?.data[0]?.object || 'checking',
    };

    res.json({ 
      success: true,
      isConnected: true,
      bankInfo 
    });
  } catch (error) {
    console.error('Error getting barber bank info:', error);
    res.status(500).json({ message: 'Failed to fetch bank information' });
  }
};

// Create Stripe Connect account for barber
exports.createBarberBankInfo = async (req, res) => {
  try {
    const { accountHolderName, bankName, routingNumber, accountNumber, accountType } = req.body;
    
    const barber = await Barber.findOne({ user: req.user.id });
    
    if (!barber) {
      return res.status(404).json({ message: 'Barber profile not found' });
    }

    // Create or update Stripe Connect account
    let stripeAccount;
    
    if (barber.stripeAccountId) {
      // Update existing account
      stripeAccount = await stripe.accounts.update(barber.stripeAccountId, {
        business_profile: {
          name: accountHolderName,
        },
        external_account: {
          object: 'bank_account',
          country: 'US',
          currency: 'usd',
          account_holder_name: accountHolderName,
          routing_number: routingNumber,
          account_number: accountNumber,
        },
      });
    } else {
      // Create new account
      stripeAccount = await stripe.accounts.create({
        type: 'express',
        country: 'US',
        email: req.user.email,
        business_profile: {
          name: accountHolderName,
        },
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        external_account: {
          object: 'bank_account',
          country: 'US',
          currency: 'usd',
          account_holder_name: accountHolderName,
          routing_number: routingNumber,
          account_number: accountNumber,
        },
      });
      
      barber.stripeAccountId = stripeAccount.id;
      await barber.save();
    }

    res.json({ 
      success: true,
      message: 'Bank account information saved successfully',
      stripeAccountId: stripeAccount.id,
    });
  } catch (error) {
    console.error('Error saving barber bank info:', error);
    res.status(500).json({ message: 'Failed to save bank information' });
  }
};

// Disconnect barber's bank account
exports.disconnectBarberBankInfo = async (req, res) => {
  try {
    const barber = await Barber.findOne({ user: req.user.id });
    
    if (!barber || !barber.stripeAccountId) {
      return res.status(404).json({ message: 'No connected bank account found' });
    }

    // Delete Stripe Connect account
    await stripe.accounts.del(barber.stripeAccountId);
    
    barber.stripeAccountId = null;
    await barber.save();

    res.json({ 
      success: true,
      message: 'Bank account disconnected successfully' 
    });
  } catch (error) {
    console.error('Error disconnecting bank account:', error);
    res.status(500).json({ message: 'Failed to disconnect bank account' });
  }
};

// Process payment for a booking
exports.processBookingPayment = async (req, res) => {
  try {
    const { bookingId, amount, barberId } = req.body;
    
    const booking = await Booking.findById(bookingId).populate('barber client');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ message: 'Booking must be completed to process payment' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Payment already processed' });
    }

    const barber = await Barber.findById(barberId);
    
    if (!barber.stripeAccountId) {
      return res.status(400).json({ message: 'Barber has no connected bank account' });
    }

    // Calculate commission (3% platform fee)
    const platformFee = Math.round(amount * 0.03 * 100) / 100; // Round to 2 decimal places
    const barberAmount = amount - platformFee;

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      transfer_data: {
        destination: barber.stripeAccountId,
        amount: Math.round(barberAmount * 100), // Transfer barber's share
      },
      application_fee_amount: Math.round(platformFee * 100), // Platform fee
      metadata: {
        bookingId: bookingId,
        barberId: barberId,
        clientId: booking.client._id,
      },
    });

    // Create payment record
    const payment = new Payment({
      booking: bookingId,
      barber: barberId,
      client: booking.client._id,
      amount: amount,
      platformFee: platformFee,
      barberAmount: barberAmount,
      stripePaymentIntentId: paymentIntent.id,
      status: 'pending',
    });

    await payment.save();

    // Update booking payment status
    booking.paymentStatus = 'processing';
    await booking.save();

    res.json({ 
      success: true,
      message: 'Payment processed successfully',
      paymentIntentId: paymentIntent.id,
      paymentId: payment._id,
    });
  } catch (error) {
    console.error('Error processing payment:', error);
    res.status(500).json({ message: 'Failed to process payment' });
  }
};

// Get barber's earnings and transaction history
exports.getBarberEarnings = async (req, res) => {
  try {
    const { startDate, endDate, page = 1, limit = 20 } = req.query;
    const barberId = req.params.barberId;

    // Build query
    const query = { barber: barberId };
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const payments = await Payment.find(query)
      .populate('booking', 'date time service')
      .populate('client', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments(query);

    // Calculate totals
    const totals = await Payment.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: '$barberAmount' },
          totalBookings: { $sum: 1 },
          averageEarning: { $avg: '$barberAmount' },
        },
      },
    ]);

    const stats = totals[0] || {
      totalEarnings: 0,
      totalBookings: 0,
      averageEarning: 0,
    };

    res.json({
      success: true,
      payments: payments,
      stats: stats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error getting barber earnings:', error);
    res.status(500).json({ message: 'Failed to fetch earnings' });
  }
};

// Get commission breakdown for a specific booking
exports.getBookingCommissionBreakdown = async (req, res) => {
  try {
    const { bookingId } = req.params;
    
    const payment = await Payment.findOne({ booking: bookingId })
      .populate('booking', 'date time service')
      .populate('barber', 'name email')
      .populate('client', 'name email');

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json({
      success: true,
      commission: {
        totalAmount: payment.amount,
        platformFee: payment.platformFee,
        platformFeePercentage: 3,
        barberAmount: payment.barberAmount,
        barberPercentage: 97,
        netAmount: payment.barberAmount,
      },
      payment: payment,
    });
  } catch (error) {
    console.error('Error getting commission breakdown:', error);
    res.status(500).json({ message: 'Failed to fetch commission breakdown' });
  }
};

// Request payout for barber
exports.requestPayout = async (req, res) => {
  try {
    const { amount } = req.body;
    const barberId = req.params.barberId;
    
    const barber = await Barber.findById(barberId);
    
    if (!barber.stripeAccountId) {
      return res.status(400).json({ message: 'No connected bank account found' });
    }

    // Create transfer
    const transfer = await stripe.transfers.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      destination: barber.stripeAccountId,
      metadata: {
        barberId: barberId,
        payoutType: 'manual',
      },
    });

    // Create payout record
    const payout = new Payment({
      barber: barberId,
      amount: amount,
      type: 'payout',
      stripeTransferId: transfer.id,
      status: 'processing',
    });

    await payout.save();

    res.json({
      success: true,
      message: 'Payout requested successfully',
      payoutId: payout._id,
      transferId: transfer.id,
    });
  } catch (error) {
    console.error('Error requesting payout:', error);
    res.status(500).json({ message: 'Failed to request payout' });
  }
};

// Get payout history
exports.getPayoutHistory = async (req, res) => {
  try {
    const { startDate, endDate, page = 1, limit = 20 } = req.query;
    const barberId = req.params.barberId;

    // Build query
    const query = { 
      barber: barberId,
      type: 'payout',
    };
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const payouts = await Payment.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments(query);

    // Calculate totals
    const totals = await Payment.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalPayouts: { $sum: '$amount' },
          payoutCount: { $sum: 1 },
        },
      },
    ]);

    const stats = totals[0] || {
      totalPayouts: 0,
      payoutCount: 0,
    };

    res.json({
      success: true,
      payouts: payouts,
      stats: stats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error getting payout history:', error);
    res.status(500).json({ message: 'Failed to fetch payout history' });
  }
};
