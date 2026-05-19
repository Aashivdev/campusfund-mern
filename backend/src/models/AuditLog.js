const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'USER_REGISTERED',
        'USER_LOGIN',
        'USER_LOGOUT',
        'USER_ROLE_CHANGED',
        'USER_DEACTIVATED',
        'CAMPAIGN_CREATED',
        'CAMPAIGN_UPDATED',
        'CAMPAIGN_SUBMITTED',
        'CAMPAIGN_APPROVED',
        'CAMPAIGN_REJECTED',
        'CAMPAIGN_CLOSED',
        'DONATION_MADE',
        'DONATION_REFUNDED',
        'WITHDRAWAL_REQUESTED',
        'WITHDRAWAL_APPROVED',
        'WITHDRAWAL_REJECTED',
      ],
    },
    targetType: {
      type: String,
      enum: ['User', 'Campaign', 'Donation', null],
      default: null,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);
