const express = require('express');
const router = express.Router();
const {
  getPendingCampaigns, getAllCampaigns, approveCampaign, rejectCampaign,
  getAllUsers, updateUser, getAllTransactions, getAnalytics, getAuditLogs, handleWithdrawal,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/analytics', getAnalytics);
router.get('/campaigns', getAllCampaigns);
router.get('/campaigns/pending', getPendingCampaigns);
router.put('/campaigns/:id/approve', approveCampaign);
router.put('/campaigns/:id/reject', rejectCampaign);
router.put('/campaigns/:id/withdrawal', handleWithdrawal);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.get('/transactions', getAllTransactions);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
