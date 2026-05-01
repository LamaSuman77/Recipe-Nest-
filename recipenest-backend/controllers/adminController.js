const User = require('../models/User');
const Recipe = require('../models/Recipe');
const Category = require('../models/Category');
const MembershipRequest = require('../models/MembershipRequest');
const { createNotification } = require('../utils/notificationHelper');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.role = req.body.role || user.role;
    await user.save();
    res.json({ message: 'User role updated', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get analytics data
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalRecipes = await Recipe.countDocuments();
    const totalCategories = await Category.countDocuments();
    const totalChefs = await User.countDocuments({ role: 'chef' });

    const topRecipes = await Recipe.find()
      .sort({ views: -1 })
      .limit(5)
      .populate('chef', 'name')
      .select('title views rating numReviews');

    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email role createdAt');

    const pendingReviews = await Recipe.aggregate([
      { $unwind: '$reviews' },
      { $match: { 'reviews.isApproved': false } },
      { $count: 'total' }
    ]);
    const pendingMembershipRequests = await MembershipRequest.countDocuments({ status: 'pending' });

    res.json({
      totalUsers,
      totalRecipes,
      totalCategories,
      totalChefs,
      topRecipes,
      recentUsers,
      pendingReviews: pendingReviews[0]?.total || 0,
      pendingMembershipRequests
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get pending reviews list
// @route   GET /api/admin/reviews/pending
// @access  Private/Admin
const getPendingReviews = async (req, res) => {
  try {
    const recipes = await Recipe.find({ 'reviews.isApproved': false })
      .select('title reviews')
      .populate('chef', 'name');
    const pendingReviews = [];
    recipes.forEach((recipe) => {
      recipe.reviews.forEach((review) => {
        if (!review.isApproved) {
          pendingReviews.push({
            recipeId: recipe._id,
            reviewId: review._id,
            recipeTitle: recipe.title,
            reviewerName: review.name,
            comment: review.comment,
            rating: review.rating,
            createdAt: review.createdAt
          });
        }
      });
    });
    res.json(pendingReviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get pending recipes list
// @route   GET /api/admin/recipes/pending
// @access  Private/Admin
const getPendingRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({ status: 'pending', isPublished: false })
      .populate('chef', 'name email')
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve or reject pending recipe
// @route   PUT /api/admin/recipes/:id/moderate
// @access  Private/Admin
const moderateRecipe = async (req, res) => {
  try {
    const { isApproved, reason = '' } = req.body;
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    recipe.status = isApproved ? 'published' : 'rejected';
    recipe.isPublished = Boolean(isApproved);
    recipe.rejectionReason = isApproved ? '' : reason.trim();
    await recipe.save();

    await createNotification({
      recipient: recipe.chef,
      type: isApproved ? 'review_approved' : 'review_rejected',
      message: isApproved
        ? `Your recipe "${recipe.title}" was approved and published by admin.`
        : `Your recipe "${recipe.title}" was rejected by admin.${recipe.rejectionReason ? ` Reason: ${recipe.rejectionReason}` : ''}`,
      relatedId: recipe._id
    });

    res.json({ message: `Recipe ${isApproved ? 'approved' : 'rejected'}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve or reject review
// @route   PUT /api/admin/reviews/:recipeId/:reviewId
// @access  Private/Admin
const moderateReview = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.recipeId);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    const review = recipe.reviews.id(req.params.reviewId);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    review.isApproved = req.body.isApproved;
    const approvedReviews = recipe.reviews.filter((item) => item.isApproved);
    recipe.numReviews = approvedReviews.length;
    recipe.rating = approvedReviews.length
      ? approvedReviews.reduce((acc, item) => acc + item.rating, 0) / approvedReviews.length
      : 0;
    await recipe.save();
    await createNotification({
      recipient: recipe.chef,
      type: req.body.isApproved ? 'review_approved' : 'review_rejected',
      message: `A review for ${recipe.title} was ${req.body.isApproved ? 'approved' : 'rejected'}.`,
      relatedId: recipe._id
    });
    res.json({ message: `Review ${req.body.isApproved ? 'approved' : 'rejected'}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllUsers,
  deleteUser,
  updateUserRole,
  getAnalytics,
  getPendingReviews,
  moderateReview,
  getPendingRecipes,
  moderateRecipe
};