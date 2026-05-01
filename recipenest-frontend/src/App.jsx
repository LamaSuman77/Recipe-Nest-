import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './utils/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';

import Home from './pages/Home/Home';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Recipes from './pages/Recipes/Recipes';
import RecipeDetail from './pages/RecipeDetail/RecipeDetail';
import AddRecipe from './pages/AddRecipe/AddRecipe';
import Bookmarks from './pages/Bookmarks/Bookmarks';
import Profile from './pages/Profile/Profile';
import ChefDashboard from './pages/chef/ChefDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCategories from './pages/admin/AdminCategories';
import AdminReviews from './pages/admin/AdminReviews';
import AdminRecipes from './pages/admin/AdminRecipes';
import MembershipRequest from './pages/MembershipRequest/MembershipRequest';
import ChefProfile from './pages/ChefProfile/ChefProfile';
import Leaderboard from './pages/Leaderboard/Leaderboard';

function Unauthorized() {
  return (
    <div style={{ textAlign: 'center', padding: '100px 20px' }}>
      <h1 style={{ fontSize: '3rem', color: 'var(--clr-primary)' }}>403</h1>
      <h2>Access Denied</h2>
      <p style={{ color: 'var(--txt-muted)', marginTop: '10px' }}>
        You don't have permission to view this page.
      </p>
      <a href="/" className="btn btn-primary" style={{ marginTop: '20px', display: 'inline-flex' }}>
        Go Home
      </a>
    </div>
  );
}

function UiEffects() {
  const location = useLocation();

  useEffect(() => {
    document.body.classList.add('js-reveal');

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.12 }
    );

    const countUp = (el, target, duration = 1500) => {
      let start = 0;
      const step = target / (duration / 16);
      const tick = () => {
        start = Math.min(start + step, target);
        el.textContent = Math.floor(start);
        if (start < target) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const statObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const target = Number(el.dataset.count || 0);
            countUp(el, target);
            statObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );

    const observeNow = () => {
      document.querySelectorAll('.reveal:not([data-observed])').forEach((el) => {
        el.dataset.observed = '1';
        revealObserver.observe(el);
      });
      document.querySelectorAll('.stat-number:not([data-observed])').forEach((el) => {
        el.dataset.observed = '1';
        statObserver.observe(el);
      });
    };

    // Observe current DOM and any future additions.
    observeNow();
    const mo = new MutationObserver(() => observeNow());
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      revealObserver.disconnect();
      statObserver.disconnect();
    };
  }, [location.pathname]);

  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <UiEffects />
        <Navbar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/recipes" element={<Recipes />} />
            <Route path="/recipes/:id" element={<RecipeDetail />} />
            <Route path="/recipes/:id/edit" element={<ProtectedRoute allowedRoles={['chef', 'admin']}><AddRecipe /></ProtectedRoute>} />
            <Route path="/chefs/:id" element={<ChefProfile />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/bookmarks" element={<ProtectedRoute><Bookmarks /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/membership-request" element={<ProtectedRoute><MembershipRequest /></ProtectedRoute>} />
            <Route path="/add-recipe" element={<ProtectedRoute allowedRoles={['chef', 'admin']}><AddRecipe /></ProtectedRoute>} />
            <Route path="/chef/dashboard" element={<ProtectedRoute allowedRoles={['chef', 'admin']}><ChefDashboard /></ProtectedRoute>} />
            <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={['admin']}><AdminCategories /></ProtectedRoute>} />
            <Route path="/admin/reviews" element={<ProtectedRoute allowedRoles={['admin']}><AdminReviews /></ProtectedRoute>} />
            <Route path="/admin/recipes" element={<ProtectedRoute allowedRoles={['admin']}><AdminRecipes /></ProtectedRoute>} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;