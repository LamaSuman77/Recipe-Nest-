const express = require('express');
const {
  submitMembershipRequest,
  getPendingRequests,
  approveRequest,
  rejectRequest,
  getMyRequest
} = require('../controllers/membershipController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/request', protect, submitMembershipRequest);
router.get('/my-request', protect, getMyRequest);
router.get('/requests', protect, adminOnly, getPendingRequests);
router.put('/requests/:id/approve', protect, adminOnly, approveRequest);
router.put('/requests/:id/reject', protect, adminOnly, rejectRequest);

module.exports = router;
