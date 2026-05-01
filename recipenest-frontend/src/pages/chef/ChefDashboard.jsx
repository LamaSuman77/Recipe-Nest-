import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import recipeService from '../../services/recipeService';
import { dashboardBackgroundImage, getCategoryImage } from '../../assets/images/imageRegistry';
import { useAuth } from '../../context/AuthContext';

// Chef dashboard showing personal recipe metrics and management table.
const ChefDashboard = () => {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [tab, setTab] = useState('published');
  // Loads both published recipes and drafts for dashboard tabs.
  useEffect(() => {
    recipeService.getMyRecipes().then(setRecipes);
    recipeService.getDrafts().then(setDrafts);
  }, []);

  const removeRecipe = async (recipeId) => {
    if (!window.confirm('Delete this recipe permanently?')) return;
    try {
      await recipeService.deleteRecipe(recipeId);
      setRecipes((prev) => prev.filter((item) => item._id !== recipeId));
      setDrafts((prev) => prev.filter((item) => item._id !== recipeId));
      toast.success('Recipe deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete recipe');
    }
  };
  const stats = useMemo(() => ({
    totalRecipes: recipes.length,
    totalViews: recipes.reduce((a, b) => a + (b.views || 0), 0),
    averageRating: recipes.length ? (recipes.reduce((a, b) => a + (b.rating || 0), 0) / recipes.length).toFixed(1) : 0
  }), [recipes]);
  const activeList = tab === 'published' ? recipes.filter((item) => item.status !== 'draft') : drafts;
  return (
    <div
      className="container dashboard-shell"
      style={{ '--dashboard-image': `url('${dashboardBackgroundImage}')` }}
    >
      <img
        src={user?.avatar || getCategoryImage('italian')}
        alt="Chef dashboard banner"
        className="role-banner-image"
      />
      <h1>ChefPortal Dashboard</h1>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        <Link className="btn btn-primary" to="/add-recipe">Add New Recipe</Link>
        <button className="btn btn-ghost" onClick={() => setTab('published')}>View Published</button>
        <button className="btn btn-ghost" onClick={() => setTab('drafts')}>View Drafts</button>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(3,minmax(160px,1fr))' }}>
        <div className="card">Recipes: {stats.totalRecipes}</div>
        <div className="card">Views: {stats.totalViews}</div>
        <div className="card">Avg Rating: {stats.averageRating}</div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-ghost" onClick={() => setTab('published')}>Published</button>
        <button className="btn btn-ghost" onClick={() => setTab('drafts')}>Drafts</button>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Views</th>
              <th>Rating</th>
              <th>Status</th>
              <th>Admin note</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {activeList.map((r) => (
              <tr key={r._id}>
                <td>{r.title}</td>
                <td>{r.views || 0}</td>
                <td>{r.rating?.toFixed?.(1) || 0}</td>
                <td>
                  {r.status === 'draft'
                    ? 'Draft (last saved)'
                    : r.status === 'pending'
                      ? 'Pending admin approval'
                      : r.status === 'rejected'
                        ? 'Rejected by admin'
                        : 'Published'}
                </td>
                <td>{r.status === 'rejected' ? (r.rejectionReason || 'No reason provided') : '-'}</td>
                <td>
                  <Link className="btn btn-ghost" to={`/recipes/${r._id}/edit`} style={{ marginRight: 8 }}>
                    Edit
                  </Link>
                  <button className="btn btn-ghost" onClick={() => removeRecipe(r._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ChefDashboard;
