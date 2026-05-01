const Category = require('../models/Category');
const Recipe = require('../models/Recipe');
const User = require('../models/User');

// Seed default categories and sample recipes when missing.
const seedInitialData = async () => {
  const categoryCount = await Category.countDocuments();
  if (!categoryCount) {
    await Category.insertMany([
      { name: 'Italian', description: 'Classic pasta, sauces and regional dishes.' },
      { name: 'Asian', description: 'Balanced flavors from East and South Asia.' },
      { name: 'Desserts', description: 'Sweet bakes, pastries and after-meal treats.' },
      { name: 'Vegetarian', description: 'Plant-forward meals packed with nutrition.' },
      { name: 'Fast Food', description: 'Quick comfort meals for busy schedules.' }
    ]);
  }

  const recipeCount = await Recipe.countDocuments();
  const admin = await User.findOne({ role: 'admin' });
  if (!recipeCount && admin) {
    const categories = await Category.find();
    const categoryMap = categories.reduce((acc, item) => {
      acc[item.name] = item._id;
      return acc;
    }, {});
    await Recipe.insertMany([
      {
        title: 'Classic Spaghetti Carbonara',
        description: 'A creamy Roman pasta with eggs, parmesan, black pepper, and crispy pancetta.',
        ingredients: ['300g spaghetti', '2 eggs', '1 yolk', '80g grated parmesan', '100g pancetta', 'Black pepper', 'Salt'],
        instructions: ['Cook spaghetti in salted water until al dente.', 'Cook pancetta until crisp.', 'Whisk eggs and parmesan in a bowl.', 'Combine hot pasta with pancetta, remove heat, and fold egg mixture quickly.', 'Serve with extra pepper and parmesan.'],
        category: categoryMap.Italian,
        cookingTime: 30,
        servings: 2,
        difficulty: 'Medium',
        image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=1200&q=80',
        chef: admin._id
      },
      {
        title: 'Chicken Fried Rice',
        description: 'Quick wok-style rice with chicken, vegetables, soy sauce, and sesame aroma.',
        ingredients: ['2 cups cooked rice', '200g diced chicken', '1 cup mixed vegetables', '2 tbsp soy sauce', '1 egg', '1 tbsp oil', 'Spring onion'],
        instructions: ['Scramble egg in a hot wok and set aside.', 'Cook chicken until golden.', 'Stir-fry vegetables for 2 minutes.', 'Add rice, soy sauce, and egg then toss well.', 'Finish with spring onion and serve hot.'],
        category: categoryMap.Asian,
        cookingTime: 20,
        servings: 3,
        difficulty: 'Easy',
        image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=1200&q=80',
        chef: admin._id
      },
      {
        title: 'Chocolate Lava Cake',
        description: 'Rich individual chocolate cakes with a molten center for a premium dessert.',
        ingredients: ['120g dark chocolate', '100g butter', '2 eggs', '2 yolks', '50g sugar', '30g flour', 'Pinch of salt'],
        instructions: ['Melt butter and chocolate together.', 'Whisk eggs, yolks, and sugar until pale.', 'Fold in chocolate then sifted flour.', 'Fill greased ramekins and bake at 220C for 9 minutes.', 'Rest for 1 minute and unmold carefully.'],
        category: categoryMap.Desserts,
        cookingTime: 25,
        servings: 4,
        difficulty: 'Hard',
        image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=80',
        chef: admin._id
      }
    ]);
  }
};

module.exports = seedInitialData;
