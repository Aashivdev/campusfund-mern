const Campaign = require('../models/Campaign');
const CampaignUpdate = require('../models/CampaignUpdate');
const Donation = require('../models/Donation');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const User = require('../models/User');

// @desc    Get all campaigns (with filters)
// @route   GET /api/campaigns
// @access  Public
const getCampaigns = async (req, res, next) => {
  try {
    const {
      category,
      status = 'active',
      search,
      minGoal,
      maxGoal,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (minGoal || maxGoal) {
      filter.fundingGoal = {};
      if (minGoal) filter.fundingGoal.$gte = Number(minGoal);
      if (maxGoal) filter.fundingGoal.$lte = Number(maxGoal);
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortField = { [sortBy]: sortOrder };

    const [campaigns, total] = await Promise.all([
      Campaign.find(filter)
        .populate('creator', 'name avatar college')
        .sort(sortField)
        .skip(skip)
        .limit(Number(limit)),
      Campaign.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        campaigns,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single campaign
// @route   GET /api/campaigns/:id
// @access  Public
const getCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id).populate('creator', 'name avatar college bio');
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }
    res.json({ success: true, data: { campaign } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create campaign
// @route   POST /api/campaigns
// @access  Student only
const createCampaign = async (req, res, next) => {
  try {
    const { title, description, shortDescription, category, fundingGoal, deadline, tags, milestones } = req.body;

    const campaign = await Campaign.create({
      title,
      description,
      shortDescription,
      category,
      fundingGoal,
      deadline,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim())) : [],
      milestones: milestones || [],
      creator: req.user._id,
      status: 'draft',
    });

    await AuditLog.create({
      actor: req.user._id,
      action: 'CAMPAIGN_CREATED',
      targetType: 'Campaign',
      targetId: campaign._id,
      details: { title, category },
      ipAddress: req.ip,
    });

    res.status(201).json({ success: true, message: 'Campaign created successfully.', data: { campaign } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update campaign
// @route   PUT /api/campaigns/:id
// @access  Campaign creator or Admin
const updateCampaign = async (req, res, next) => {
  try {
    let campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }

    // Only creator or admin can update
    if (campaign.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this campaign.' });
    }

    // Can't edit active/completed campaigns as student
    if (['active', 'completed', 'closed'].includes(campaign.status) && req.user.role !== 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot edit an active or completed campaign.' });
    }

    const allowedFields = ['title', 'description', 'shortDescription', 'category', 'fundingGoal', 'deadline', 'tags', 'milestones'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) campaign[field] = req.body[field];
    });

    await campaign.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'CAMPAIGN_UPDATED',
      targetType: 'Campaign',
      targetId: campaign._id,
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'Campaign updated.', data: { campaign } });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit campaign for approval
// @route   PUT /api/campaigns/:id/submit
// @access  Campaign creator
const submitCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }

    if (campaign.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (campaign.status !== 'draft') {
      return res.status(400).json({ success: false, message: 'Only draft campaigns can be submitted.' });
    }

    campaign.status = 'pending_approval';
    await campaign.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'CAMPAIGN_SUBMITTED',
      targetType: 'Campaign',
      targetId: campaign._id,
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'Campaign submitted for approval.', data: { campaign } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete campaign
// @route   DELETE /api/campaigns/:id
// @access  Campaign creator (draft only) or Admin
const deleteCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }

    const isCreator = campaign.creator.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCreator && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (isCreator && !isAdmin && campaign.status !== 'draft') {
      return res.status(400).json({ success: false, message: 'Can only delete draft campaigns.' });
    }

    await Campaign.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Campaign deleted.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my campaigns
// @route   GET /api/campaigns/my
// @access  Student
const getMyCampaigns = async (req, res, next) => {
  try {
    const campaigns = await Campaign.find({ creator: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: { campaigns } });
  } catch (error) {
    next(error);
  }
};

// @desc    Post campaign update
// @route   POST /api/campaigns/:id/updates
// @access  Campaign creator
const postUpdate = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }

    if (campaign.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const update = await CampaignUpdate.create({
      campaign: campaign._id,
      author: req.user._id,
      title: req.body.title,
      content: req.body.content,
    });

    res.status(201).json({ success: true, message: 'Update posted.', data: { update } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get campaign updates
// @route   GET /api/campaigns/:id/updates
// @access  Public
const getUpdates = async (req, res, next) => {
  try {
    const updates = await CampaignUpdate.find({ campaign: req.params.id })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: { updates } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get campaign contributors
// @route   GET /api/campaigns/:id/contributors
// @access  Campaign creator or Admin
const getContributors = async (req, res, next) => {
  try {
    const donations = await Donation.find({ campaign: req.params.id, status: 'successful' })
      .populate('donor', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: { contributors: donations } });
  } catch (error) {
    next(error);
  }
};

// @desc    Request withdrawal
// @route   POST /api/campaigns/:id/withdraw
// @access  Campaign creator
const requestWithdrawal = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }

    if (campaign.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (!['active', 'completed'].includes(campaign.status)) {
      return res.status(400).json({ success: false, message: 'Withdrawal only allowed for active/completed campaigns.' });
    }

    if (campaign.withdrawalStatus !== 'not_requested') {
      return res.status(400).json({ success: false, message: 'Withdrawal already requested.' });
    }

    campaign.withdrawalStatus = 'pending';
    campaign.withdrawalAmount = campaign.amountRaised;
    await campaign.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'WITHDRAWAL_REQUESTED',
      targetType: 'Campaign',
      targetId: campaign._id,
      details: { amount: campaign.amountRaised },
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'Withdrawal request submitted.', data: { campaign } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  submitCampaign,
  deleteCampaign,
  getMyCampaigns,
  postUpdate,
  getUpdates,
  getContributors,
  requestWithdrawal,
};
