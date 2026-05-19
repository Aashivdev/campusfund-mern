const express = require('express');
const router = express.Router();
const { initiateDonation, getMyDonations, getDonation, getSupportedCampaigns } = require('../controllers/donationController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('contributor', 'admin'), initiateDonation);
router.get('/', protect, getMyDonations);
router.get('/campaigns', protect, getSupportedCampaigns);
router.get('/:id', protect, getDonation);

module.exports = router;
