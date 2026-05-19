const Campaign = require('../models/Campaign');
const User = require('../models/User');
const Donation = require('../models/Donation');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');

// @desc    Get all pending campaigns
// @route   GET /api/admin/campaigns/pending
// @access  Admin
const getPendingCampaigns = async (req, res, next) => {
  try {
    const campaigns = await Campaign.find({ status: 'pending_approval' })
      .populate('creator', 'name email college avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: { campaigns } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all campaigns (admin)
// @route   GET /api/admin/campaigns
// @access  Admin
const getAllCampaigns = async (req, res, next) => {
  try {
    const { status, category, page = 1, limit = 15 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;

    const skip = (Number(page) - 1) * Number(limit);
    const [campaigns, total] = await Promise.all([
      Campaign.find(filter).populate('creator', 'name email').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Campaign.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: { campaigns, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve campaign
// @route   PUT /api/admin/campaigns/:id/approve
// @access  Admin
const approveCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id).populate('creator', 'name email');
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found.' });

    if (campaign.status !== 'pending_approval') {
      return res.status(400).json({ success: false, message: 'Campaign is not pending approval.' });
    }

    campaign.status = 'active';
    campaign.approvedBy = req.user._id;
    campaign.approvedAt = new Date();
    campaign.rejectionReason = null;
    await campaign.save();

    await Notification.create({
      recipient: campaign.creator._id,
      type: 'campaign_approved',
      title: '🎉 Campaign Approved!',
      message: `Your campaign "${campaign.title}" has been approved and is now live!`,
      link: `/student/campaigns/${campaign._id}`,
      relatedCampaign: campaign._id,
    });

    await AuditLog.create({
      actor: req.user._id,
      action: 'CAMPAIGN_APPROVED',
      targetType: 'Campaign',
      targetId: campaign._id,
      details: { title: campaign.title, creator: campaign.creator.email },
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'Campaign approved.', data: { campaign } });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject campaign
// @route   PUT /api/admin/campaigns/:id/reject
// @access  Admin
const rejectCampaign = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const campaign = await Campaign.findById(req.params.id).populate('creator', 'name email');
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found.' });

    campaign.status = 'rejected';
    campaign.rejectionReason = reason || 'Does not meet platform guidelines.';
    await campaign.save();

    await Notification.create({
      recipient: campaign.creator._id,
      type: 'campaign_rejected',
      title: 'Campaign Rejected',
      message: `Your campaign "${campaign.title}" was rejected. Reason: ${campaign.rejectionReason}`,
      link: `/student/campaigns/${campaign._id}`,
      relatedCampaign: campaign._id,
    });

    await AuditLog.create({
      actor: req.user._id,
      action: 'CAMPAIGN_REJECTED',
      targetType: 'Campaign',
      targetId: campaign._id,
      details: { reason },
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'Campaign rejected.', data: { campaign } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 15 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: { users, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role or status
// @route   PUT /api/admin/users/:id
// @access  Admin
const updateUser = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    await user.save();

    await AuditLog.create({
      actor: req.user._id,
      action: role ? 'USER_ROLE_CHANGED' : 'USER_DEACTIVATED',
      targetType: 'User',
      targetId: user._id,
      details: { role, isActive },
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'User updated.', data: { user } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all transactions
// @route   GET /api/admin/transactions
// @access  Admin
const getAllTransactions = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [donations, total] = await Promise.all([
      Donation.find(filter)
        .populate('donor', 'name email')
        .populate('campaign', 'title category')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Donation.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: { donations, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get platform analytics
// @route   GET /api/admin/analytics
// @access  Admin
const getAnalytics = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalCampaigns,
      activeCampaigns,
      totalDonations,
      totalAmountRaised,
      categoryStats,
      monthlyDonations,
      topCampaigns,
      recentActivity,
    ] = await Promise.all([
      User.countDocuments(),
      Campaign.countDocuments(),
      Campaign.countDocuments({ status: 'active' }),
      Donation.countDocuments({ status: 'successful' }),
      Donation.aggregate([{ $match: { status: 'successful' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Campaign.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 }, totalRaised: { $sum: '$amountRaised' } } },
        { $sort: { count: -1 } },
      ]),
      Donation.aggregate([
        { $match: { status: 'successful' } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 12 },
      ]),
      Campaign.find({ status: { $in: ['active', 'completed'] } })
        .sort({ amountRaised: -1 })
        .limit(5)
        .populate('creator', 'name'),
      AuditLog.find().sort({ createdAt: -1 }).limit(10).populate('actor', 'name email'),
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalUsers,
          totalCampaigns,
          activeCampaigns,
          totalDonations,
          totalAmountRaised: totalAmountRaised[0]?.total || 0,
        },
        categoryStats,
        monthlyDonations: monthlyDonations.reverse(),
        topCampaigns,
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
// @access  Admin
const getAuditLogs = async (req, res, next) => {
  try {
    const { action, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (action) filter.action = action;

    const skip = (Number(page) - 1) * Number(limit);
    const [logs, total] = await Promise.all([
      AuditLog.find(filter).populate('actor', 'name email role').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      AuditLog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: { logs, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve/reject withdrawal
// @route   PUT /api/admin/campaigns/:id/withdrawal
// @access  Admin
const handleWithdrawal = async (req, res, next) => {
  try {
    const { action } = req.body; // 'approve' or 'reject'
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found.' });

    campaign.withdrawalStatus = action === 'approve' ? 'disbursed' : 'not_requested';
    await campaign.save();

    await Notification.create({
      recipient: campaign.creator,
      type: action === 'approve' ? 'withdrawal_approved' : 'withdrawal_rejected',
      title: action === 'approve' ? 'Withdrawal Approved!' : 'Withdrawal Rejected',
      message: action === 'approve'
        ? `Your withdrawal of ₹${campaign.withdrawalAmount} for "${campaign.title}" has been approved.`
        : `Your withdrawal request for "${campaign.title}" was rejected.`,
      relatedCampaign: campaign._id,
    });

    await AuditLog.create({
      actor: req.user._id,
      action: action === 'approve' ? 'WITHDRAWAL_APPROVED' : 'WITHDRAWAL_REJECTED',
      targetType: 'Campaign',
      targetId: campaign._id,
      ipAddress: req.ip,
    });

    res.json({ success: true, message: `Withdrawal ${action}d.`, data: { campaign } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPendingCampaigns, getAllCampaigns, approveCampaign, rejectCampaign,
  getAllUsers, updateUser, getAllTransactions, getAnalytics, getAuditLogs, handleWithdrawal,
};
