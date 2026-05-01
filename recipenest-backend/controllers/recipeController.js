const Recipe = require('../models/Recipe');
const User = require('../models/User');
const { createNotification } = require('../utils/notificationHelper');

const sanitizeReviewsForRole = (recipeDoc, currentUser) => {
  const isPrivileged = currentUser && (currentUser.role === 'admin' || currentUser.role === 'chef');
  const isOwner = currentUser && recipeDoc.chef?._id?.toString() === currentUser._id?.toString();
  if (isPrivileged || isOwner) return recipeDoc;
  recipeDoc.reviews = recipeDoc.reviews.filter((review) => review.isApproved);
  recipeDoc.numReviews = recipeDoc.reviews.length;
  recipeDoc.rating = recipeDoc.numReviews
    ? recipeDoc.reviews.reduce((acc, review) => acc + review.rating, 0) / recipeDoc.numReviews
    : 0;
  return recipeDoc;
};

// @desc    Get all recipes
// @route   GET /api/recipes
// @access  Public
const getRecipes = async (req, res) => {
  try {
    const { category, difficulty, search, sort, maxTime, minRating, ingredient } = req.query;
    let query = { isPublished: true, status: 'published' };

    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (maxTime) query.cookingTime = { $lte: Number(maxTime) };
    if (minRating) query.rating = { $gte: Number(minRating) };
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (ingredient) query.ingredients = { $elemMatch: { $regex: ingredient, $options: 'i' } };

    let sortOption = { createdAt: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };
    if (sort === 'popular') sortOption = { views: -1 };

    const recipes = await Recipe.find(query)
      .populate('chef', 'name avatar bio experienceYears specialization location')
      .populate('category', 'name')
      .sort(sortOption);

    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single recipe
// @route   GET /api/recipes/:id
// @access  Public
const getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('chef', 'name avatar bio experienceYears specialization location')
      .populate('category', 'name')
      .populate('reviews.user', 'name avatar');

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Increment views
    recipe.views += 1;
    await recipe.save();
    const sanitizedRecipe = sanitizeReviewsForRole(recipe.toObject(), null);
    res.json(sanitizedRecipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create recipe
// @route   POST /api/recipes
// @access  Private/Chef
const createRecipe = async (req, res) => {
  try {
    const {
      title,
      description,
      ingredients,
      instructions,
      category,
      cookingTime,
      servings,
      difficulty,
      image,
      status = 'pending'
    } = req.body;
    const normalizedStatus = status === 'draft' ? 'draft' : 'pending';

    const recipe = await Recipe.create({
      title,
      description,
      ingredients,
      instructions,
      category,
      cookingTime,
      servings,
      difficulty,
      image,
      chef: req.user._id,
      status: normalizedStatus,
      isPublished: false
    });

    res.status(201).json({
      ...recipe.toObject(),
      message: normalizedStatus === 'draft'
        ? 'Draft saved'
        : 'Recipe submitted for admin approval'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current chef recipes
// @route   GET /api/recipes/my-recipes
// @access  Private/Chef/Admin
const getMyRecipes = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { chef: req.user._id };
    const recipes = await Recipe.find(query)
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get drafts for current chef
// @route   GET /api/recipes/drafts
// @access  Private/Chef/Admin
const getMyDrafts = async (req, res) => {
  try {
    const recipes = await Recipe.find({ chef: req.user._id, status: 'draft' })
      .populate('category', 'name')
      .sort({ updatedAt: -1 });
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update recipe
// @route   PUT /api/recipes/:id
// @access  Private/Chef
const updateRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    // Check ownership
    if (recipe.chef.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this recipe' });
    }

    const allowedFields = [
      'title',
      'description',
      'ingredients',
      'instructions',
      'category',
      'image',
      'cookingTime',
      'servings',
      'difficulty',
      'status',
      'isPublished',
      'rejectionReason'
    ];
    const updatePayload = {};
    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updatePayload[field] = req.body[field];
      }
    });

    if (req.user.role !== 'admin') {
      delete updatePayload.isPublished;
      delete updatePayload.rejectionReason;
      if (recipe.status === 'published') {
        updatePayload.status = 'published';
        updatePayload.isPublished = true;
      }
    }

    const updatedRecipe = await Recipe.findByIdAndUpdate(req.params.id, updatePayload, { new: true })
      .populate('chef', 'name avatar bio experienceYears specialization location')
      .populate('category', 'name');
    res.json(updatedRecipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete recipe
// @route   DELETE /api/recipes/:id
// @access  Private/Chef/Admin
const deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    if (recipe.chef.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this recipe' });
    }

    await recipe.deleteOne();
    res.json({ message: 'Recipe removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add review to recipe
// @route   POST /api/recipes/:id/reviews
// @access  Private
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    // Check if already reviewed
    const alreadyReviewed = recipe.reviews.find(
      r => r.user.toString() === req.user._id.toString()
    );
    if (alreadyReviewed) {
      return res.status(400).json({ message: 'Recipe already reviewed' });
    }

    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
      isApproved: false
    };

    recipe.reviews.push(review);
    const approvedReviews = recipe.reviews.filter((r) => r.isApproved);
    recipe.numReviews = approvedReviews.length;
    recipe.rating = approvedReviews.length
      ? approvedReviews.reduce((acc, r) => r.rating + acc, 0) / approvedReviews.length
      : 0;

    await recipe.save();
    if (recipe.chef.toString() !== req.user._id.toString()) {
      await createNotification({
        recipient: recipe.chef,
        type: 'new_request',
        message: `New review submitted for ${recipe.title}`,
        relatedId: recipe._id
      });
    }
    res.status(201).json({ message: 'Review added, pending approval' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bookmark / unbookmark recipe
// @route   PUT /api/recipes/:id/bookmark
// @access  Private
const toggleBookmark = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const recipeId = req.params.id;

    const isBookmarked = user.bookmarks.includes(recipeId);
    const recipe = await Recipe.findById(recipeId);
    if (isBookmarked) {
      user.bookmarks = user.bookmarks.filter(id => id.toString() !== recipeId);
      if (recipe && recipe.bookmarkCount > 0) recipe.bookmarkCount -= 1;
    } else {
      user.bookmarks.push(recipeId);
      if (recipe) recipe.bookmarkCount += 1;
    }

    await user.save();
    if (recipe) await recipe.save();
    res.json({
      message: isBookmarked ? 'Bookmark removed' : 'Recipe bookmarked',
      bookmarks: user.bookmarks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get bookmarked recipes
// @route   GET /api/recipes/bookmarks
// @access  Private
const getBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'bookmarks',
      populate: { path: 'chef', select: 'name avatar bio experienceYears specialization location' }
    });
    res.json(user.bookmarks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auto-save recipe changes without publishing
// @route   PUT /api/recipes/:id/autosave
// @access  Private/Chef/Admin
const autoSaveRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
    if (recipe.chef.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to autosave this recipe' });
    }
    const updatedRecipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      { ...req.body, status: 'draft', isPublished: false },
      { new: true }
    );
    res.json(updatedRecipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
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
};