const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const Barber = require('../models/Barber');

const taxController = {
  // Get barber's annual earnings and tax information
  getBarberTaxInfo: async (req, res) => {
    try {
      const { barberId } = req.params;
      const { year = new Date().getFullYear() } = req.query;

      const startDate = new Date(year, 0, 1); // January 1st
      const endDate = new Date(year, 11, 31, 23, 59, 59); // December 31st

      // Get completed payments for the year
      const payments = await Payment.find({
        barber: barberId,
        status: 'completed',
        type: 'booking',
        createdAt: { $gte: startDate, $lte: endDate }
      }).populate('client', 'name email').populate('booking', 'service date');

      // Calculate totals
      const totalEarnings = payments.reduce((sum, payment) => sum + payment.barberAmount, 0);
      const totalPlatformFees = payments.reduce((sum, payment) => sum + payment.platformFee, 0);
      const totalTransactions = payments.length;

      // Get barber info
      const barber = await Barber.findById(barberId).populate('user', 'name email');

      // Check if 1099 is required (over $600 in payments)
      const requires1099 = totalEarnings >= 600;

      const taxInfo = {
        year,
        barber: {
          name: barber.user.name,
          email: barber.user.email,
          stripeAccountId: barber.stripeAccountId
        },
        earnings: {
          total: totalEarnings,
          platformFees: totalPlatformFees,
          grossAmount: totalEarnings + totalPlatformFees,
          transactionCount: totalTransactions,
          averageEarning: totalTransactions > 0 ? totalEarnings / totalTransactions : 0
        },
        tax1099: {
          required: requires1099,
          threshold: 600,
          formType: '1099-NEC',
          status: requires1099 ? 'pending' : 'not_required'
        },
        payments: payments.map(payment => ({
          id: payment._id,
          date: payment.createdAt,
          amount: payment.barberAmount,
          platformFee: payment.platformFee,
          client: payment.client?.name || 'Unknown',
          service: payment.booking?.service || 'Haircut Service',
          paymentIntentId: payment.stripePaymentIntentId
        }))
      };

      res.json(taxInfo);
    } catch (error) {
      console.error('Error getting barber tax info:', error);
      res.status(500).json({ message: 'Failed to retrieve tax information' });
    }
  },

  // Generate 1099 form data for platform reporting
  generate1099Report: async (req, res) => {
    try {
      const { year = new Date().getFullYear() } = req.query;

      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 11, 31, 23, 59, 59);

      // Get all barbers who earned over $600
      const barberEarnings = await Payment.aggregate([
        {
          $match: {
            status: 'completed',
            type: 'booking',
            createdAt: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: '$barber',
            totalEarnings: { $sum: '$barberAmount' },
            totalFees: { $sum: '$platformFee' },
            transactionCount: { $sum: 1 }
          }
        },
        {
          $match: {
            totalEarnings: { $gte: 600 }
          }
        }
      ]);

      // Populate barber information
      const barbersWithInfo = await Barber.populate(barberEarnings, {
        path: '_id',
        populate: {
          path: 'user',
          select: 'name email'
        }
      });

      const report1099 = {
        year,
        generatedAt: new Date(),
        totalBarbers: barbersWithInfo.length,
        totalPlatformPayouts: barbersWithInfo.reduce((sum, barber) => sum + barber.totalEarnings, 0),
        totalPlatformFees: barbersWithInfo.reduce((sum, barber) => sum + barber.totalFees, 0),
        barbers: barbersWithInfo.map(barber => ({
          barberId: barber._id._id,
          name: barber._id.user.name,
          email: barber._id.user.email,
          stripeAccountId: barber._id.stripeAccountId,
          earnings: barber.totalEarnings,
          platformFees: barber.totalFees,
          transactionCount: barber.transactionCount,
          form1099Status: 'pending'
        }))
      };

      res.json(report1099);
    } catch (error) {
      console.error('Error generating 1099 report:', error);
      res.status(500).json({ message: 'Failed to generate 1099 report' });
    }
  },

  // Download tax documents (CSV, PDF)
  downloadTaxDocument: async (req, res) => {
    try {
      const { barberId } = req.params;
      const { year = new Date().getFullYear(), format = 'csv' } = req.query;

      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 11, 31, 23, 59, 59);

      const payments = await Payment.find({
        barber: barberId,
        status: 'completed',
        type: 'booking',
        createdAt: { $gte: startDate, $lte: endDate }
      }).populate('client', 'name email').populate('booking', 'service date');

      if (format === 'csv') {
        // Generate CSV
        const csvHeader = 'Date,Client,Service,Earnings,Platform Fee,Net Earnings,Transaction ID\n';
        const csvData = payments.map(payment => 
          `${payment.createdAt.toISOString().split('T')[0]},` +
          `"${payment.client?.name || 'Unknown'}",` +
          `"${payment.booking?.service || 'Haircut Service'}",` +
          `${payment.barberAmount},` +
          `${payment.platformFee},` +
          `${payment.barberAmount},` +
          `${payment.stripePaymentIntentId}`
        ).join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="tax-report-${year}.csv"`);
        res.send(csvHeader + csvData);
      } else if (format === 'json') {
        // Generate JSON report
        const report = {
          year,
          generatedAt: new Date(),
          payments: payments.map(payment => ({
            date: payment.createdAt,
            client: payment.client?.name || 'Unknown',
            service: payment.booking?.service || 'Haircut Service',
            earnings: payment.barberAmount,
            platformFee: payment.platformFee,
            netEarnings: payment.barberAmount,
            transactionId: payment.stripePaymentIntentId
          }))
        };
        res.json(report);
      } else {
        res.status(400).json({ message: 'Invalid format. Use csv or json' });
      }
    } catch (error) {
      console.error('Error downloading tax document:', error);
      res.status(500).json({ message: 'Failed to download tax document' });
    }
  },

  // Get platform tax summary
  getPlatformTaxSummary: async (req, res) => {
    try {
      const { year = new Date().getFullYear() } = req.query;

      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 11, 31, 23, 59, 59);

      // Platform revenue from fees
      const platformRevenue = await Payment.aggregate([
        {
          $match: {
            status: 'completed',
            type: 'booking',
            createdAt: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$platformFee' },
            totalTransactions: { $sum: 1 },
            averageFee: { $avg: '$platformFee' }
          }
        }
      ]);

      // Monthly breakdown
      const monthlyRevenue = await Payment.aggregate([
        {
          $match: {
            status: 'completed',
            type: 'booking',
            createdAt: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: { $month: '$createdAt' },
            revenue: { $sum: '$platformFee' },
            transactions: { $sum: 1 }
          }
        },
        { $sort: { '_id': 1 } }
      ]);

      const summary = {
        year,
        totalRevenue: platformRevenue[0]?.totalRevenue || 0,
        totalTransactions: platformRevenue[0]?.totalTransactions || 0,
        averageFee: platformRevenue[0]?.averageFee || 0,
        monthlyBreakdown: monthlyRevenue.map(month => ({
          month: month._id,
          monthName: new Date(year, month._id - 1).toLocaleString('default', { month: 'long' }),
          revenue: month.revenue,
          transactions: month.transactions
        }))
      };

      res.json(summary);
    } catch (error) {
      console.error('Error getting platform tax summary:', error);
      res.status(500).json({ message: 'Failed to retrieve tax summary' });
    }
  }
};

module.exports = taxController;
