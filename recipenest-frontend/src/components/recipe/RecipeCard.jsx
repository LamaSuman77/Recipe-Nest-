import { Link } from 'react-router-dom';
import { getRecipeImage } from '../../assets/images/imageRegistry';
import './RecipeCard.css';

// Generic recipe preview card for listing pages.
const RecipeCard = ({ recipe }) => (
  <article className="recipe-card">
    <img
      src={getRecipeImage(recipe)}
      alt={recipe.title}
      className="recipe-card-image"
    />
    <h3>{recipe.title}</h3>
    <p>{recipe.description}</p>
    <small>{recipe.category?.name} | {recipe.difficulty} | {recipe.cookingTime} mins</small>
    {recipe.chef?._id && (
      <div style={{ marginTop: 8 }}>
        <Link to={`/chefs/${recipe.chef._id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <img
            src={recipe.chef.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(recipe.chef.name)}&background=e85d04&color=fff`}
            alt={recipe.chef.name}
            style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }}
          />
          <span>By {recipe.chef.name}</span>
        </Link>
        <p style={{ margin: '6px 0 0', fontSize: 13 }}>
          {recipe.chef.experienceYears ? `${recipe.chef.experienceYears}+ years experience` : 'Chef'}
          {recipe.chef.specialization ? ` • ${recipe.chef.specialization}` : ''}
        </p>
        <p style={{ margin: '4px 0 0', fontSize: 13, opacity: 0.85 }}>
          {recipe.chef.bio || 'Passionate about sharing flavorful recipes.'}
        </p>
      </div>
    )}
    <Link className="btn btn-primary" to={`/recipes/${recipe._id}`}>View Recipe</Link>
  </article>
);

export default RecipeCard;
