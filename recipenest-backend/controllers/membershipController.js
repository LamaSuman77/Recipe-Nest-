const MembershipRequest = require('../models/MembershipRequest');
const User = require('../models/User');
const { createNotification } = require('../utils/notificationHelper');
  
// Creates a new membership request for a standard user.
const submitMembershipRequest = async (req, res) => {
  try {
    if (req.user.role !== 'user') {
      return res.status(403).json({ message: 'Only users can submit membership requests' });
    }
    const { requestedRole, reason } = req.body;
    if (!requestedRole || !reason) {
      return res.status(400).json({ message: 'Requested role and reason are required' });
    }
    const existing = await MembershipRequest.findOne({ userId: req.user._id, status: 'pending' });
    if (existing) return res.status(400).json({ message: 'You already have a pending request' });
    const request = await MembershipRequest.create({ userId: req.user._id, requestedRole, reason });
    const admins = await User.find({ role: 'admin' }).select('_id');
    await Promise.all(admins.map((admin) => createNotification({
      recipient: admin._id,
      type: 'new_request',
      message: `${req.user.name} requested ${requestedRole} access`,
      relatedId: request._id
    })));
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Returns pending membership requests for admins.
const getPendingRequests = async (req, res) => {
  try {
    const requests = await MembershipRequest.find({ status: 'pending' })
      .populate('userId', 'name email createdAt')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Approves a membership request and updates user role.
const approveRequest = async (req, res) => {
  try {
    const request = await MembershipRequest.findById(req.params.id).populate('userId', 'name');
    if (!request) return res.status(404).json({ message: 'Request not found' });
    request.status = 'approved';
    await request.save();
    await User.findByIdAndUpdate(request.userId._id, { role: request.requestedRole });
    await createNotification({
      recipient: request.userId._id,
      type: 'membership_approved',
      message: `Your ${request.requestedRole} membership request has been approved.`,
      relatedId: request._id
    });
    res.json({ message: 'Membership request approved' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Rejects a membership request with optional admin note.
const rejectRequest = async (req, res) => {
  try {
    const request = await MembershipRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    request.status = 'rejected';
    request.rejectionReason = req.body.reason || '';
    await request.save();
    await createNotification({
      recipient: request.userId,
      type: 'membership_rejected',
      message: `Your ${request.requestedRole} request was rejected.`,
      relatedId: request._id
    });
    res.json({ message: 'Membership request rejected' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Gets the latest request status for the logged-in user.
const getMyRequest = async (req, res) => {
  try {
    const request = await MembershipRequest.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { submitMembershipRequest, getPendingRequests, approveRequest, rejectRequest, getMyRequest };
