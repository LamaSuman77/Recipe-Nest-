import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';

// Dedicated moderation page for pending chef recipe submissions.
const AdminRecipes = () => {
  const [pendingRecipes, setPendingRecipes] = useState([]);
  const [rejectReasonById, setRejectReasonById] = useState({});

  const loadPending = async () => {
    const items = await adminService.getPendingRecipes();
    setPendingRecipes(items);
  };

  useEffect(() => {
    loadPending();
  }, []);

  const approve = async (id) => {
    await adminService.moderateRecipe(id, true);
    setPendingRecipes((prev) => prev.filter((item) => item._id !== id));
  };

  const reject = async (id) => {
    const reason = (rejectReasonById[id] || '').trim();
    await adminService.moderateRecipe(id, false, reason);
    setPendingRecipes((prev) => prev.filter((item) => item._id !== id));
  };

  return (
    <div className="container">
      <h1>Pending Recipe Approvals</h1>
      <div className="card">
        {pendingRecipes.length === 0 ? (
          <p>No pending recipe submissions.</p>
        ) : (
          pendingRecipes.map((recipe) => (
            <div key={recipe._id} style={{ borderTop: '1px solid #eee', marginTop: 12, paddingTop: 12 }}>
              <h3>{recipe.title}</h3>
              <p>
                Submitted by <strong>{recipe.chef?.name || 'Unknown chef'}</strong>
                {recipe.category?.name ? ` | Category: ${recipe.category.name}` : ''}
              </p>
              {recipe.image && (
                <img
                  src={recipe.image}
                  alt={recipe.title}
                  style={{ width: '100%', maxWidth: 320, borderRadius: 10, marginBottom: 8 }}
                />
              )}
              <p>{recipe.description}</p>
              <textarea
                placeholder="Reason (optional, but helpful when rejecting)"
                value={rejectReasonById[recipe._id] || ''}
                onChange={(e) =>
                  setRejectReasonById((prev) => ({ ...prev, [recipe._id]: e.target.value }))
                }
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <Link className="btn btn-ghost" to={`/recipes/${recipe._id}/edit`}>
                  Edit Recipe
                </Link>
                <button className="btn btn-primary" onClick={() => approve(recipe._id)}>
                  Approve & Publish
                </button>
                <button className="btn btn-ghost" onClick={() => reject(recipe._id)}>
                  Reject with Reason
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminRecipes;
