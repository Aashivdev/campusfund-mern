const express = require('express');
const router = express.Router();
const {
  getCampaigns, getCampaign, createCampaign, updateCampaign, submitCampaign,
  deleteCampaign, getMyCampaigns, postUpdate, getUpdates, getContributors, requestWithdrawal,
} = require('../controllers/campaignController');
const { getComments, addComment, deleteComment } = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getCampaigns);
router.get('/my', protect, authorize('student'), getMyCampaigns);
router.get('/:id', getCampaign);
router.get('/:id/updates', getUpdates);
router.get('/:id/comments', getComments);
router.get('/:id/contributors', protect, authorize('student', 'admin'), getContributors);

// Protected routes
router.post('/', protect, authorize('student'), createCampaign);
router.put('/:id', protect, authorize('student', 'admin'), updateCampaign);
router.put('/:id/submit', protect, authorize('student'), submitCampaign);
router.delete('/:id', protect, authorize('student', 'admin'), deleteCampaign);
router.post('/:id/updates', protect, authorize('student'), postUpdate);
router.post('/:id/comments', protect, addComment);
router.delete('/:id/comments/:commentId', protect, deleteComment);
router.post('/:id/withdraw', protect, authorize('student'), requestWithdrawal);

module.exports = router;
