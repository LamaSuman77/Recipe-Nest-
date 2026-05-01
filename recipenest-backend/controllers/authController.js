const User = require('../models/User');
const jwt = require('jsonwebtoken');
const Recipe = require('../models/Recipe');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = new User({ name, email, password, role: 'user' });
    await user.save();

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      experienceYears: user.experienceYears,
      specialization: user.specialization,
      location: user.location,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      experienceYears: user.experienceYears,
      specialization: user.specialization,
      location: user.location,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (typeof req.body.name === 'string') user.name = req.body.name;
    if (typeof req.body.bio === 'string') user.bio = req.body.bio;
    if (typeof req.body.specialization === 'string') user.specialization = req.body.specialization;
    if (typeof req.body.location === 'string') user.location = req.body.location;
    if (typeof req.body.experienceYears === 'number' && req.body.experienceYears >= 0) {
      user.experienceYears = req.body.experienceYears;
    }
    if (typeof req.body.avatar === 'string') {
      user.avatar = req.body.avatar;
    }
    if (req.body.password) {
      user.password = req.body.password;
    }
    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      bio: updatedUser.bio,
      avatar: updatedUser.avatar,
      experienceYears: updatedUser.experienceYears,
      specialization: updatedUser.specialization,
      location: updatedUser.location,
      token: generateToken(updatedUser._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get public chef profile
// @route   GET /api/auth/chef/:id
// @access  Public
const getChefProfile = async (req, res) => {
  try {
    const chef = await User.findById(req.params.id).select('name bio avatar experienceYears specialization location createdAt');
    if (!chef) return res.status(404).json({ message: 'Chef not found' });
    const recipes = await Recipe.find({ chef: chef._id, status: 'published' }).select('title views rating image createdAt');
    const totalViews = recipes.reduce((sum, recipe) => sum + (recipe.views || 0), 0);
    const averageRating = recipes.length ? recipes.reduce((sum, recipe) => sum + (recipe.rating || 0), 0) / recipes.length : 0;
    res.json({
      chef,
      stats: { totalRecipes: recipes.length, totalViews, averageRating },
      recipes
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login, getProfile, updateProfile, getChefProfile };