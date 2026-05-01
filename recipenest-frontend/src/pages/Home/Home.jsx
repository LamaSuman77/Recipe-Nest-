import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import recipeService from '../../services/recipeService';
import categoryService from '../../services/categoryService';
import leaderboardService from '../../services/leaderboardService';
import { useAuth } from '../../context/AuthContext';
import RecipeCard from '../../components/recipe/RecipeCard';
import Loader from '../../components/common/Loader';
import { getCategoryImage } from '../../assets/images/imageRegistry';

// Public landing page with hero, categories, and latest recipes.
const Home = () => {
  const [recipes, setRecipes] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({ totalRecipes: 0, totalChefs: 0, totalUsers: 0 });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const heroVideoRef = useRef(null);

  const playHeroVideo = async () => {
    const video = heroVideoRef.current;
    if (!video) return;
    try {
      await video.play();
    } catch {
      // ignore autoplay block; user interaction will allow next hover
    }
  };

  const stopHeroVideo = () => {
    const video = heroVideoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
  };
  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const extraCategories = [
    {
      id: 'mexican',
      name: 'Mexican',
      description: 'Tacos, bowls and rich Mexican flavors.',
      image: 'https://images.unsplash.com/photo-1618040996337-56904b7850b9?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 'seafood',
      name: 'Seafood',
      description: 'Fresh fish and coastal recipe ideas.',
      image: 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 'mediterranean',
      name: 'Mediterranean',
      description: 'Olive oil rich, balanced healthy meals.',
      image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 'breakfast',
      name: 'Breakfast',
      description: 'Quick starts, pancakes and morning bowls.',
      image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 'street-food',
      name: 'Street Food',
      description: 'Bold, quick and fun crowd-favorite bites.',
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80'
    }
  ];

  const primaryCategoryItems = categories.map((cat) => ({
    id: cat._id,
    name: cat.name,
    description: cat.description || 'Curated recipe collection.',
    image: getCategoryImage(cat.name)
  }));

  const primaryMarqueeItems = [...primaryCategoryItems, ...primaryCategoryItems];
  const secondaryMarqueeItems = [...extraCategories, ...extraCategories];
  useEffect(() => {
    // Loads homepage feed, categories and stats once.
    const load = async () => {
      try {
        const [recipeData, featuredData, categoryData, leaderboardData] = await Promise.all([
          recipeService.getRecipes({ sort: 'latest' }),
          recipeService.getRecipes({ sort: 'popular' }),
          categoryService.getCategories(),
          leaderboardService.getLeaderboard()
        ]);
        setRecipes(recipeData.slice(0, 6));
        setFeatured(featuredData.slice(0, 3));
        setCategories(categoryData);
        setStats(leaderboardData.stats || { totalRecipes: 0, totalChefs: 0, totalUsers: 0 });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);
  if (loading) return <Loader />;
  return (
    <div className="container">
      <section
        className="card hero-panel hero"
        onMouseEnter={playHeroVideo}
        onMouseLeave={stopHeroVideo}
        style={{
          minHeight: 460,
          backgroundImage: `linear-gradient(120deg, rgba(12,12,26,0.70), rgba(12,12,26,0.35))`
        }}
      >
        <video
          ref={heroVideoRef}
          className="hero-video"
          muted
          playsInline
          preload="metadata"
          poster="/videos/hero-poster.jpg"
        >
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>
        <h1 className="animated-text animate-fade-up hero-title" style={{ '--delay': '0ms' }}>
          Cook Better Meals With Recipe Nest
        </h1>
        <p className="animate-fade-up hero-subtitle" style={{ '--delay': '100ms' }}>
          Browse, cook, and share recipes with a growing food community.
        </p>
        <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {!user ? (
            <>
              <Link className="btn btn-primary" to="/login">Login</Link>
              <Link className="btn btn-ghost hero-ghost" to="/register">Register</Link>
            </>
          ) : (
            <>
              <Link className="btn btn-primary" to="/recipes">Browse Recipes</Link>
              <Link className="btn btn-ghost hero-ghost" to="/profile">My Profile</Link>
            </>
          )}
        </div>
        <div className="animate-fade-up" style={{ '--delay': '200ms', marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost hero-ghost" onClick={() => scrollToSection('featured-recipes')}>Featured recipes</button>
          <button className="btn btn-ghost hero-ghost" onClick={() => scrollToSection('popular-categories')}>Popular categories</button>
          <button className="btn btn-ghost hero-ghost" onClick={() => scrollToSection('how-it-works')}>How it works</button>
        </div>
        <div className="hero-stats reveal">
          <div className="hero-stat-item">
            <span className="stat-number" data-count={stats.totalRecipes}>{stats.totalRecipes}</span>
            <span className="hero-stat-label">Recipes</span>
          </div>
          <div className="hero-stat-item">
            <span className="stat-number" data-count={stats.totalChefs}>{stats.totalChefs}</span>
            <span className="hero-stat-label">Chefs</span>
          </div>
          <div className="hero-stat-item">
            <span className="stat-number" data-count={stats.totalUsers}>{stats.totalUsers}</span>
            <span className="hero-stat-label">Users</span>
          </div>
        </div>
      </section>

      <h2 id="featured-recipes" className="reveal">Featured recipes</h2>
      <div className="grid reveal cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
        {featured.map((recipe) => <RecipeCard key={recipe._id} recipe={recipe} />)}
      </div>

      <section className="section-alt">
      <h2 id="popular-categories" className="reveal">Popular categories</h2>
      <div className="category-marquee reveal">
        <div className="category-marquee-track marquee-left">
          {primaryMarqueeItems.map((cat, index) => (
            <div className="card category-card marquee-category-card" key={`primary-${cat.id}-${index}`}>
              <img
                src={cat.image}
                alt={cat.name}
                style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 10, marginBottom: 8 }}
              />
              <h3>{cat.name}</h3>
              <p>{cat.description}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="category-marquee reveal" style={{ marginTop: 14 }}>
        <div className="category-marquee-track marquee-right">
          {secondaryMarqueeItems.map((cat, index) => (
            <div className="card category-card marquee-category-card" key={`extra-${cat.id}-${index}`}>
              <img
                src={cat.image}
                alt={cat.name}
                style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 10, marginBottom: 8 }}
              />
              <h3>{cat.name}</h3>
              <p>{cat.description}</p>
            </div>
          ))}
        </div>
      </div>
      </section>

      <h2 id="how-it-works" className="reveal">How it works</h2>
      <div className="grid reveal" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
        <div className="card"><h3>1. Browse</h3><p>Use smart filters to find meals by category, ingredients and time.</p></div>
        <div className="card"><h3>2. Cook</h3><p>Follow clear ingredient and step guides built for home cooking.</p></div>
        <div className="card"><h3>3. Share</h3><p>Review recipes and contribute your own dishes as you grow.</p></div>
      </div>

      <h2 className="reveal">What chefs say</h2>
      <div className="grid reveal" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
        <div className="card"><p>"Recipe Nest helps me publish drafts and polish recipes before launch."</p><strong>- Chef Anika Rao</strong></div>
        <div className="card"><p>"The dashboard analytics makes it easy to see what dishes users love."</p><strong>- Chef Rahul Mehta</strong></div>
      </div>

      <section className="section-alt">
      <h2 id="latest-recipes" className="reveal">Latest recipes</h2>
      <div className="grid reveal cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
        {recipes.map((recipe) => <RecipeCard key={recipe._id} recipe={recipe} />)}
      </div>
      </section>
    </div>
  );
};

export default Home;
