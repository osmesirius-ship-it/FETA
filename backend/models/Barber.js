const mongoose = require('mongoose');

const barberSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  specialties: [{
    type: String,
    enum: [
      'fade', 'buzz_cut', 'pompadour', 'undercut', 'quiff', 
      'crew_cut', 'french_crop', 'comb_over', 'mohican', 
      'dreadlocks', 'afro', 'braids', 'mullet', 'man_bun', 
      'pushed_back', 'side_part'
    ]
  }],
  experience: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  stripeAccountId: {
    type: String,
    default: null
  },
  payoutSettings: {
    minimumPayoutAmount: {
      type: Number,
      default: 50,
      min: 10
    },
    payoutFrequency: {
      type: String,
      enum: ['daily', 'weekly', 'biweekly', 'monthly'],
      default: 'weekly'
    },
    autoPayout: {
      type: Boolean,
      default: true
    }
  },
  pricing: {
    standardHaircut: {
      type: Number,
      required: true,
      min: 0
    },
    complexHaircut: {
      type: Number,
      required: true,
      min: 0
    },
    beardTrim: {
      type: Number,
      default: 0
    },
    hotTowelShave: {
      type: Number,
      default: 0
    }
  },
  location: {
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    zipCode: {
      type: String,
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      index: '2dsphere'
    }
  },
  shopInfo: {
    shopName: {
      type: String
    },
    shopAddress: {
      type: String
    },
    isMobile: {
      type: Boolean,
      default: false
    }
  },
  availability: [{
    dayOfWeek: {
      type: Number,
      min: 0,
      max: 6 // 0 = Sunday, 6 = Saturday
    },
    startTime: {
      type: String,
      required: true // Format: "09:00"
    },
    endTime: {
      type: String,
      required: true // Format: "17:00"
    },
    isAvailable: {
      type: Boolean,
      default: true
    }
  }],
  commissionRate: {
    type: Number,
    default: 0.97, // 97% to barber, 3% to platform
    min: 0.8,
    max: 1.0
  },
  totalEarnings: {
    type: Number,
    default: 0
  },
  completedBookings: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for better query performance
barberSchema.index({ user: 1 });
barberSchema.index({ specialties: 1 });
barberSchema.index({ rating: -1 });
barberSchema.index({ 'location.coordinates': '2dsphere' });
barberSchema.index({ isAvailable: 1 });

// Text index for search functionality
barberSchema.index({ 
  'shopInfo.shopName': 'text',
  specialties: 'text',
  'location.city': 'text',
  'location.state': 'text'
});

// Virtual for full address
barberSchema.virtual('fullAddress').get(function() {
  return `${this.location.address}, ${this.location.city}, ${this.location.state} ${this.location.zipCode}`;
});

// Pre-save middleware
barberSchema.pre('save', function(next) {
  // Ensure commission rate is valid
  if (this.commissionRate < 0.8) this.commissionRate = 0.8;
  if (this.commissionRate > 1.0) this.commissionRate = 1.0;
  
  next();
});

// Static methods
barberSchema.statics.findNearby = function(coordinates, maxDistance = 50000) {
  return this.find({
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates
        },
        $maxDistance: maxDistance
      }
    },
    isAvailable: true
  }).populate('user', ['name', 'avatar']);
};

barberSchema.statics.findBySpecialties = function(specialties) {
  return this.find({
    specialties: { $in: specialties },
    isAvailable: true
  }).populate('user', ['name', 'avatar']);
};

barberSchema.statics.getTopRated = function(limit = 10) {
  return this.find({ isAvailable: true })
    .sort({ rating: -1 })
    .limit(limit)
    .populate('user', ['name', 'avatar']);
};

// Instance methods
barberSchema.methods.updateEarnings = function(amount) {
  this.totalEarnings += amount;
  this.completedBookings += 1;
  return this.save();
};

barberSchema.methods.isAvailableAtTime = function(date, time) {
  const dayOfWeek = date.getDay();
  const availability = this.availability.find(avail => 
    avail.dayOfWeek === dayOfWeek && avail.isAvailable
  );
  
  if (!availability) return false;
  
  const [timeHour, timeMinute] = time.split(':').map(Number);
  const [startHour, startMinute] = availability.startTime.split(':').map(Number);
  const [endHour, endMinute] = availability.endTime.split(':').map(Number);
  
  const timeInMinutes = timeHour * 60 + timeMinute;
  const startInMinutes = startHour * 60 + startMinute;
  const endInMinutes = endHour * 60 + endMinute;
  
  return timeInMinutes >= startInMinutes && timeInMinutes <= endInMinutes;
};

module.exports = mongoose.model('Barber', barberSchema);
