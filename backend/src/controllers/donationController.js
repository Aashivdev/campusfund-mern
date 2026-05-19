const Donation = require('../models/Donation');
const Campaign = require('../models/Campaign');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const User = require('../models/User');

// @desc    Initiate donation
// @route   POST /api/donations
// @access  Contributor
const initiateDonation = async (req, res, next) => {
  try {
    const { campaignId, amount, message, isAnonymous, paymentMethod = 'mock' } = req.body;

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }
    if (campaign.status !== 'active') {
      return res.status(400).json({ success: false, message: 'This campaign is not accepting donations.' });
    }
    if (new Date() > campaign.deadline) {
      return res.status(400).json({ success: false, message: 'Campaign deadline has passed.' });
    }

    const donation = await Donation.create({
      donor: req.user._id,
      campaign: campaignId,
      amount,
      message,
      isAnonymous: isAnonymous || false,
      paymentMethod,
      status: 'pending',
    });

    // Simulate payment success (mock)
    donation.status = 'successful';
    donation.transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
    await donation.save();

    // Update campaign amounts
    campaign.amountRaised += amount;
    campaign.contributorsCount += 1;

    // Check if goal reached
    if (campaign.amountRaised >= campaign.fundingGoal && campaign.status === 'active') {
      campaign.status = 'completed';
    }

    // Check milestones
    campaign.milestones.forEach((milestone) => {
      if (!milestone.reached && campaign.amountRaised >= milestone.targetAmount) {
        milestone.reached = true;
        milestone.reachedAt = new Date();
      }
    });

    await campaign.save();

    // Update donor stats
    await User.findByIdAndUpdate(req.user._id, { $inc: { totalDonated: amount } });
    // Update creator stats
    await User.findByIdAndUpdate(campaign.creator, { $inc: { totalRaised: amount } });

    // Notify campaign creator
    await Notification.create({
      recipient: campaign.creator,
      type: 'donation_received',
      title: 'New Donation Received!',
      message: `${isAnonymous ? 'An anonymous donor' : req.user.name} donated ₹${amount} to your campaign "${campaign.title}".`,
      link: `/student/campaigns/${campaign._id}`,
      relatedCampaign: campaign._id,
      relatedDonation: donation._id,
    });

    // Notify donor
    await Notification.create({
      recipient: req.user._id,
      type: 'donation_confirmed',
      title: 'Donation Confirmed!',
      message: `Your donation of ₹${amount} to "${campaign.title}" was successful. Receipt: ${donation.receiptNumber}`,
      link: `/contributor/history`,
      relatedCampaign: campaign._id,
      relatedDonation: donation._id,
    });

    await AuditLog.create({
      actor: req.user._id,
      action: 'DONATION_MADE',
      targetType: 'Donation',
      targetId: donation._id,
      details: { amount, campaignId, campaignTitle: campaign.title },
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: 'Donation successful!',
      data: { donation },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my donation history
// @route   GET /api/donations
// @access  Private
const getMyDonations = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [donations, total] = await Promise.all([
      Donation.find({ donor: req.user._id })
        .populate('campaign', 'title category images status fundingGoal amountRaised')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Donation.countDocuments({ donor: req.user._id }),
    ]);

    res.json({
      success: true,
      data: {
        donations,
        pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single donation (receipt)
// @route   GET /api/donations/:id
// @access  Private (donor or admin)
const getDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('donor', 'name email')
      .populate('campaign', 'title category creator');

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found.' });
    }

    if (donation.donor._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    res.json({ success: true, data: { donation } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get campaigns I've supported
// @route   GET /api/donations/campaigns
// @access  Private
const getSupportedCampaigns = async (req, res, next) => {
  try {
    const donationCampaignIds = await Donation.distinct('campaign', {
      donor: req.user._id,
      status: 'successful',
    });

    const campaigns = await Campaign.find({ _id: { $in: donationCampaignIds } })
      .populate('creator', 'name avatar');

    res.json({ success: true, data: { campaigns } });
  } catch (error) {
    next(error);
  }
};

module.exports = { initiateDonation, getMyDonations, getDonation, getSupportedCampaigns };
