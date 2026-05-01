import dashboardBackdrop from './dashboard-backdrop.svg';
import recipeFallback from './recipe-fallback.svg';

export const homeHeroImage =
  'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1600&q=80';

export const categoryImages = {
  italian:
    'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=1000&q=80',
  asian:
    'https://images.unsplash.com/photo-1512003867696-6d5ce6835040?auto=format&fit=crop&w=1000&q=80',
  desserts:
    'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1000&q=80',
  vegetarian:
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=80',
  'fast food':
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1000&q=80'
};

const recipeKeywordImages = [
  {
    keywords: ['spaghetti', 'pasta', 'carbonara', 'italian'],
    image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=1200&q=80'
  },
  {
    keywords: ['fried rice', 'rice', 'asian', 'wok', 'noodles'],
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=1200&q=80'
  },
  {
    keywords: ['cake', 'dessert', 'chocolate', 'sweet', 'lava'],
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=80'
  },
  {
    keywords: ['salad', 'vegetarian', 'vegan', 'greens'],
    image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&w=1200&q=80'
  },
  {
    keywords: ['burger', 'sandwich', 'fast food', 'fries'],
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80'
  },
  {
    keywords: ['chicken', 'grilled', 'roast'],
    image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=1200&q=80'
  },
  {
    keywords: ['soup', 'broth'],
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=1200&q=80'
  }
];

const normalize = (value) => (value || '').toString().trim().toLowerCase();

export const getCategoryImage = (categoryName) => {
  const normalized = normalize(categoryName);
  return categoryImages[normalized] || recipeFallback;
};

export const getRecipeImage = (recipe) => {
  if (recipe?.image) return recipe.image;

  const haystack = normalize(
    `${recipe?.title || ''} ${recipe?.description || ''} ${recipe?.category?.name || ''}`
  );

  const matched = recipeKeywordImages.find(({ keywords }) =>
    keywords.some((keyword) => haystack.includes(keyword))
  );

  if (matched) return matched.image;
  if (recipe?.category?.name) return getCategoryImage(recipe.category.name);
  return recipeFallback;
};

export const dashboardBackgroundImage = dashboardBackdrop;
