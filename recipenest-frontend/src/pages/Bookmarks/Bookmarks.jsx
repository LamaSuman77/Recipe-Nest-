import { useEffect, useState } from 'react';
import recipeService from '../../services/recipeService';
import RecipeCard from '../../components/recipe/RecipeCard';

// Bookmarks page for authenticated users.
const Bookmarks = () => {
  const [recipes, setRecipes] = useState([]);
  useEffect(() => { recipeService.getBookmarks().then(setRecipes); }, []);
  return <div className="container"><h1>Saved bookmarks</h1><div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>{recipes.length ? recipes.map((recipe) => <RecipeCard key={recipe._id} recipe={recipe} />) : <p>You have no bookmarks yet.</p>}</div></div>;
};

export default Bookmarks;
