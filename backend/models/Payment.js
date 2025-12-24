const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: function() {
      return this.type === 'booking';
    }
  },
  barber: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Barber',
    required: true
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: function() {
      return this.type === 'booking';
    }
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  platformFee: {
    type: Number,
    required: function() {
      return this.type === 'booking';
    },
    min: 0
  },
  barberAmount: {
    type: Number,
    required: function() {
      return this.type === 'booking';
    },
    min: 0
  },
  type: {
    type: String,
    enum: ['booking', 'payout'],
    default: 'booking'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  stripePaymentIntentId: {
    type: String,
    required: function() {
      return this.type === 'booking';
    }
  },
  stripeTransferId: {
    type: String,
    required: function() {
      return this.type === 'payout';
    }
  },
  failureReason: {
    type: String,
  },
  refundAmount: {
    type: Number,
    min: 0
  },
  refundedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes for better query performance
paymentSchema.index({ barber: 1, status: 1 });
paymentSchema.index({ booking: 1 });
paymentSchema.index({ createdAt: -1 });
paymentSchema.index({ stripePaymentIntentId: 1 });
paymentSchema.index({ stripeTransferId: 1 });

// Virtual for net amount
paymentSchema.virtual('netAmount').get(function() {
  if (this.type === 'booking') {
    return this.barberAmount;
  }
  return this.amount;
});

// Pre-save middleware
paymentSchema.pre('save', function(next) {
  if (this.status === 'completed' && !this.completedAt) {
    this.completedAt = new Date();
  }
  if (this.refundAmount && !this.refundedAt) {
    this.refundedAt = new Date();
  }
  next();
});

// Static methods
paymentSchema.statics.getBarberTotalEarnings = function(barberId, startDate, endDate) {
  const matchQuery = { 
    barber: barberId, 
    status: 'completed',
    type: 'booking'
  };
  
  if (startDate || endDate) {
    matchQuery.createdAt = {};
    if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
    if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
  }

  return this.aggregate([
    { $match: matchQuery },
    {
      $group: {
        _id: null,
        totalEarnings: { $sum: '$barberAmount' },
        totalBookings: { $sum: 1 },
        totalPlatformFees: { $sum: '$platformFee' },
        averageEarning: { $avg: '$barberAmount' },
      }
    }
  ]);
};

paymentSchema.statics.getPlatformRevenue = function(startDate, endDate) {
  const matchQuery = { 
    status: 'completed',
    type: 'booking'
  };
  
  if (startDate || endDate) {
    matchQuery.createdAt = {};
    if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
    if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
  }

  return this.aggregate([
    { $match: matchQuery },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$platformFee' },
        totalTransactions: { $sum: 1 },
        averagePlatformFee: { $avg: '$platformFee' },
      }
    }
  ]);
};

module.exports = mongoose.model('Payment', paymentSchema);
