import { useEffect, useState } from 'react';
import recipeService from '../../services/recipeService';
import categoryService from '../../services/categoryService';
import SearchBar from '../../components/common/SearchBar';
import RecipeCard from '../../components/recipe/RecipeCard';
import Loader from '../../components/common/Loader';

// Recipes listing page with search and filter controls.
const Recipes = () => {
  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(() => JSON.parse(localStorage.getItem('recipeFilters') || '{"search":"","ingredient":"","category":"","difficulty":"","sort":"latest","maxTime":"","minRating":""}'));
  const [loading, setLoading] = useState(true);
  // Loads static category options once.
  useEffect(() => { categoryService.getCategories().then(setCategories); }, []);
  // Persists filters for next visit.
  useEffect(() => { localStorage.setItem('recipeFilters', JSON.stringify(filters)); }, [filters]);
  useEffect(() => {
    // Reloads recipe list whenever filters change.
    const load = async () => {
      setLoading(true);
      try { setRecipes(await recipeService.getRecipes(filters)); } finally { setLoading(false); }
    };
    load();
  }, [filters]);
  if (loading) return <Loader />;
  return (
    <div className="container">
      <h1>Recipe library</h1>
      <div className="card">
        <SearchBar value={filters.search} onChange={(search) => setFilters((f) => ({ ...f, search }))} />
        <input placeholder="Search by ingredient" value={filters.ingredient} onChange={(e) => setFilters((f) => ({ ...f, ingredient: e.target.value }))} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 10, marginTop: 10 }}>
          <select onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}>
            <option value="">All categories</option>
            {categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
          </select>
          <select onChange={(e) => setFilters((f) => ({ ...f, difficulty: e.target.value }))}>
            <option value="">All difficulty</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
          <select onChange={(e) => setFilters((f) => ({ ...f, maxTime: e.target.value }))}>
            <option value="">All cooking time</option>
            <option value="15">Under 15 mins</option>
            <option value="30">Under 30 mins</option>
            <option value="60">Under 60 mins</option>
          </select>
          <select onChange={(e) => setFilters((f) => ({ ...f, minRating: e.target.value }))}>
            <option value="">All ratings</option>
            <option value="4">4+ stars</option>
            <option value="3">3+ stars</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          {Object.entries(filters).filter(([, value]) => value).map(([key, value]) => (
            <button key={key} className="btn btn-ghost" onClick={() => setFilters((f) => ({ ...f, [key]: '' }))}>{key}: {value} x</button>
          ))}
          {Object.values(filters).some(Boolean) && <button className="btn btn-primary" onClick={() => setFilters({ search: '', ingredient: '', category: '', difficulty: '', sort: 'latest', maxTime: '', minRating: '' })}>Clear all filters</button>}
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
        {recipes.length ? recipes.map((recipe) => <RecipeCard key={recipe._id} recipe={recipe} />) : <p>No recipes found for selected filters.</p>}
      </div>
    </div>
  );
};

export default Recipes;
