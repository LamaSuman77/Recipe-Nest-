import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import recipeService from '../../services/recipeService';
import Loader from '../../components/common/Loader';
import { getRecipeImage } from '../../assets/images/imageRegistry';
import { useAuth } from '../../context/AuthContext';

// Full recipe page with ingredients, instructions, and review submission.
const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [showShare, setShowShare] = useState(false);
  useEffect(() => { recipeService.getRecipeById(id).then(setRecipe).finally(() => setLoading(false)); }, [id]);
  const submitReview = async () => {
    try { await recipeService.addReview(id, review); toast.success('Review submitted for approval'); } catch (e) { toast.error(e.response?.data?.message || 'Failed review'); }
  };
  // Toggles bookmark for the active recipe.
  const toggleBookmark = async () => {
    try {
      await recipeService.toggleBookmark(id);
      toast.success('Bookmark updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Please login to bookmark');
    }
  };
  // Copies recipe link to clipboard.
  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied!');
  };
  const canEditRecipe = Boolean(user && recipe && (user.role === 'admin' || user._id === recipe.chef?._id));
  const canDeleteRecipe = canEditRecipe;

  const deleteRecipe = async () => {
    if (!window.confirm('Are you sure you want to delete this recipe?')) return;
    try {
      await recipeService.deleteRecipe(id);
      toast.success('Recipe deleted successfully');
      navigate('/recipes');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete recipe');
    }
  };

  if (loading) return <Loader />;
  if (!recipe) return <div className="container">Recipe not found.</div>;
  return (
    <div className="container">
      <div className="card">
        <h1>{recipe.title}</h1>
        <img
          src={getRecipeImage(recipe)}
          alt={recipe.title}
          style={{ width: '100%', maxHeight: 420, objectFit: 'cover', borderRadius: 12, marginBottom: 12 }}
        />
        <p>{recipe.description}</p>
        <p>
          <strong>{recipe.difficulty}</strong> | {recipe.cookingTime} minutes | {recipe.servings} servings
        </p>
        <div className="recipe-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" onClick={toggleBookmark}>Bookmark</button>
          <button className="btn btn-ghost" onClick={() => window.print()}>Print Recipe</button>
          <button className="btn btn-ghost" onClick={() => setShowShare((value) => !value)}>Share</button>
          {canEditRecipe && (
            <button className="btn btn-primary" onClick={() => navigate(`/recipes/${recipe._id}/edit`)}>
              Edit Recipe
            </button>
          )}
          {canDeleteRecipe && (
            <button className="btn btn-ghost" onClick={deleteRecipe}>
              Delete Recipe
            </button>
          )}
        </div>
        {showShare && (
          <div className="card" style={{ marginTop: 10 }}>
            <button className="btn btn-ghost" onClick={copyLink}>Copy Link</button>
            <a className="btn btn-ghost" target="_blank" rel="noreferrer" href={`https://wa.me/?text=Check out this recipe: ${window.location.href}`}>WhatsApp</a>
            <a className="btn btn-ghost" target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`}>Facebook</a>
            <a className="btn btn-ghost" target="_blank" rel="noreferrer" href={`https://twitter.com/intent/tweet?url=${window.location.href}&text=Check out this amazing recipe!`}>Twitter</a>
          </div>
        )}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', alignItems: 'start' }}>
        <div className="card">
          <h3>Ingredients</h3>
          <ul>{recipe.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
          <h3>Instructions</h3>
          <ol>{recipe.instructions.map((step) => <li key={step}>{step}</li>)}</ol>
        </div>

        <div className="card">
          <h3>Chef</h3>
          <p>
            <Link to={`/chefs/${recipe.chef?._id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <img
                src={recipe.chef?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(recipe.chef?.name || 'Chef')}&background=e85d04&color=fff`}
                alt={recipe.chef?.name}
                style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }}
              />
              <span>{recipe.chef?.name}</span>
            </Link>
          </p>
          <p>
            {recipe.chef?.experienceYears ? `${recipe.chef.experienceYears}+ years experience` : 'Chef'}
            {recipe.chef?.specialization ? ` • ${recipe.chef.specialization}` : ''}
            {recipe.chef?.location ? ` • ${recipe.chef.location}` : ''}
          </p>
          <p>{recipe.chef?.bio || 'Passionate about building flavorful home-style meals.'}</p>
          <Link to={`/chefs/${recipe.chef?._id}`}>See all recipes from this chef</Link>
        </div>
      </div>

      <h3>Reviews</h3>
      {recipe.reviews.length ? recipe.reviews.map((r) => <div key={r._id} className="card">{r.name}: {r.comment}</div>) : <p>No approved reviews yet.</p>}

      <div className="card review-form">
        <h4>Add review</h4>
        <textarea onChange={(e) => setReview((v) => ({ ...v, comment: e.target.value }))} />
        <button className="btn btn-primary" onClick={submitReview}>Submit</button>
      </div>
    </div>
  );
};

export default RecipeDetail;
