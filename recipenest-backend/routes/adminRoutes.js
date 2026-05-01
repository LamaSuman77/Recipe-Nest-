const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  deleteUser,
  updateUserRole,
  getAnalytics,
  getPendingReviews,
  moderateReview,
  getPendingRecipes,
  moderateRecipe
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);

router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/role', updateUserRole);
router.get('/analytics', getAnalytics);
router.get('/reviews/pending', getPendingReviews);
router.put('/reviews/:recipeId/:reviewId', moderateReview);
router.get('/recipes/pending', getPendingRecipes);
router.put('/recipes/:id/moderate', moderateRecipe);

module.exports = router;