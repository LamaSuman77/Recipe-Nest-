const Recipe = require('../models/Recipe');
const User = require('../models/User');

// Builds leaderboard data for chefs and recipes.
const getLeaderboard = async (req, res) => {
  try {
    const topChefs = await Recipe.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$chef', totalViews: { $sum: '$views' }, totalRecipes: { $sum: 1 }, avgRating: { $avg: '$rating' } } },
      { $sort: { totalViews: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'chef' } },
      { $unwind: '$chef' },
      { $project: { _id: 1, totalViews: 1, totalRecipes: 1, avgRating: 1, chefName: '$chef.name' } }
    ]);
    const mostViewed = await Recipe.find({ status: 'published' })
      .sort({ views: -1 })
      .limit(10)
      .select('title views rating');
    const mostBookmarked = await Recipe.find({ status: 'published' })
      .sort({ bookmarkCount: -1 })
      .limit(10)
      .select('title bookmarkCount rating');
    const stats = {
      totalRecipes: await Recipe.countDocuments({ status: 'published' }),
      totalChefs: await User.countDocuments({ role: 'chef' }),
      totalUsers: await User.countDocuments()
    };
    res.json({ topChefs, mostViewed, mostBookmarked, stats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getLeaderboard };
