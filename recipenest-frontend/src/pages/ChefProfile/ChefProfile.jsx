import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import authService from '../../services/authService';
import RecipeCard from '../../components/recipe/RecipeCard';

// Shows a public chef profile with published recipes.
const ChefProfile = () => {
  const { id } = useParams();
  const [payload, setPayload] = useState(null);
  const [followed, setFollowed] = useState([]);

  // Loads public profile data when chef id changes.
  useEffect(() => {
    authService.getChefProfile(id).then(setPayload);
    const saved = JSON.parse(localStorage.getItem('followedChefs') || '[]');
    setFollowed(saved);
  }, [id]);

  const isFollowed = useMemo(() => followed.includes(id), [followed, id]);

  // Adds/removes chef from local followed list.
  const toggleFollow = () => {
    const next = isFollowed ? followed.filter((item) => item !== id) : [...followed, id];
    setFollowed(next);
    localStorage.setItem('followedChefs', JSON.stringify(next));
  };

  if (!payload) return <div className="container">Loading chef profile...</div>;

  return (
    <div className="container">
      <div className="card">
        <img
          src={payload.chef.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(payload.chef.name)}&background=e85d04&color=fff&size=120`}
          alt={payload.chef.name}
          style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover' }}
        />
        <h1>{payload.chef.name}</h1>
        <p>{payload.chef.bio || 'Passionate about sharing flavorful recipes.'}</p>
        <p>
          {payload.chef.experienceYears ? `${payload.chef.experienceYears}+ years experience` : 'Emerging chef'}
          {payload.chef.specialization ? ` • ${payload.chef.specialization}` : ''}
          {payload.chef.location ? ` • ${payload.chef.location}` : ''}
        </p>
        <p>Joined {new Date(payload.chef.createdAt).toLocaleDateString()}</p>
        <button className="btn btn-primary" onClick={toggleFollow}>{isFollowed ? 'Following' : 'Follow'}</button>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(200px, 1fr))' }}>
        <div className="card">Recipes: {payload.stats.totalRecipes}</div>
        <div className="card">Views: {payload.stats.totalViews}</div>
        <div className="card">Average rating: {Number(payload.stats.averageRating || 0).toFixed(1)}</div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
        {payload.recipes.map((recipe) => <RecipeCard key={recipe._id} recipe={recipe} />)}
      </div>
    </div>
  );
};

export default ChefProfile;
