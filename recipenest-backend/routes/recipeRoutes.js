const express = require('express');
const router = express.Router();
const {
  getRecipes,
  getRecipeById,
  createRecipe,
  getMyRecipes,
  getMyDrafts,
  updateRecipe,
  deleteRecipe,
  addReview,
  toggleBookmark,
  getBookmarks,
  autoSaveRecipe
} = require('../controllers/recipeController');
const { protect, chefOnly } = require('../middleware/authMiddleware');

router.get('/', getRecipes);
router.get('/my-recipes', protect, chefOnly, getMyRecipes);
router.get('/drafts', protect, chefOnly, getMyDrafts);
router.get('/bookmarks', protect, getBookmarks);
router.get('/:id', getRecipeById);
router.post('/', protect, chefOnly, createRecipe);
router.put('/:id/autosave', protect, chefOnly, autoSaveRecipe);
router.put('/:id', protect, chefOnly, updateRecipe);
router.delete('/:id', protect, chefOnly, deleteRecipe);
router.post('/:id/reviews', protect, addReview);
router.put('/:id/bookmark', protect, toggleBookmark);

module.exports = router;