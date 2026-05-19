const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema(
  {
    campaignId: {
      type: String,
      unique: true,
    },
    title: {
      type: String,
      required: [true, 'Campaign title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    shortDescription: {
      type: String,
      maxlength: [300, 'Short description cannot exceed 300 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['social_cause', 'startup', 'event', 'medical_support', 'academic_project', 'cultural', 'sports', 'other'],
    },
    fundingGoal: {
      type: Number,
      required: [true, 'Funding goal is required'],
      min: [100, 'Funding goal must be at least ₹100'],
    },
    amountRaised: {
      type: Number,
      default: 0,
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    status: {
      type: String,
      enum: ['draft', 'pending_approval', 'active', 'completed', 'closed', 'rejected'],
      default: 'draft',
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    images: [
      {
        url: String,
        publicId: String,
      },
    ],
    video: {
      url: String,
      publicId: String,
    },
    tags: [String],
    contributorsCount: {
      type: Number,
      default: 0,
    },
    milestones: [
      {
        title: String,
        targetAmount: Number,
        reached: { type: Boolean, default: false },
        reachedAt: Date,
      },
    ],
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      default: null,
    },
    withdrawalStatus: {
      type: String,
      enum: ['not_requested', 'pending', 'approved', 'disbursed'],
      default: 'not_requested',
    },
    withdrawalAmount: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Auto-generate campaign ID
campaignSchema.pre('save', async function (next) {
  if (!this.campaignId) {
    const count = await mongoose.model('Campaign').countDocuments();
    this.campaignId = `CF${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Virtual: funding percentage
campaignSchema.virtual('fundingPercentage').get(function () {
  return Math.min(Math.round((this.amountRaised / this.fundingGoal) * 100), 100);
});

// Virtual: days remaining
campaignSchema.virtual('daysRemaining').get(function () {
  const now = new Date();
  const diff = this.deadline - now;
  return Math.max(Math.ceil(diff / (1000 * 60 * 60 * 24)), 0);
});

campaignSchema.set('toJSON', { virtuals: true });
campaignSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Campaign', campaignSchema);
