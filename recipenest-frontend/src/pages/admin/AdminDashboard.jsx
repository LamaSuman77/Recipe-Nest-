import { useEffect, useState } from 'react';
import adminService from '../../services/adminService';
import { dashboardBackgroundImage, getCategoryImage } from '../../assets/images/imageRegistry';
import { useAuth } from '../../context/AuthContext';

// Admin dashboard with top-level platform statistics and snapshots.
const AdminDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [requests, setRequests] = useState([]);
  const [pendingRecipes, setPendingRecipes] = useState([]);
  // Loads analytics and pending membership requests on mount.
  useEffect(() => {
    adminService.getAnalytics().then(setData);
    adminService.getPendingMembershipRequests().then(setRequests);
    adminService.getPendingRecipes().then(setPendingRecipes);
  }, []);
  // Approves a pending membership request.
  const approve = async (id) => {
    await adminService.approveMembershipRequest(id);
    setRequests((prev) => prev.filter((item) => item._id !== id));
  };
  // Rejects a pending membership request.
  const reject = async (id) => {
    await adminService.rejectMembershipRequest(id);
    setRequests((prev) => prev.filter((item) => item._id !== id));
  };
  const moderateRecipe = async (id, isApproved) => {
    await adminService.moderateRecipe(id, isApproved);
    setPendingRecipes((prev) => prev.filter((item) => item._id !== id));
  };
  if (!data) return <div className="container">Loading analytics...</div>;

  return (
    <div
      className="container dashboard-shell"
      style={{ '--dashboard-image': `url('${dashboardBackgroundImage}')` }}
    >
      <img
        src={user?.avatar || getCategoryImage('fast food')}
        alt="Admin dashboard banner"
        className="role-banner-image"
      />
      <h1>Admin Dashboard</h1>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' }}>
        <div className="card">Users: {data.totalUsers}</div>
        <div className="card">Recipes: {data.totalRecipes}</div>
        <div className="card">Categories: {data.totalCategories}</div>
        <div className="card">Chefs: {data.totalChefs}</div>
        <div className="card">Pending Reviews: {data.pendingReviews}</div>
        <div className="card">Pending Requests: {data.pendingMembershipRequests || requests.length}</div>
      </div>
      <div className="card">
        <h3>Pending membership requests</h3>
        {requests.length === 0 ? (
          <p>No pending requests.</p>
        ) : (
          requests.map((request) => (
            <div key={request._id} style={{ borderTop: '1px solid #eee', marginTop: 8, paddingTop: 8 }}>
              <p>
                <strong>{request.userId?.name}</strong> ({request.userId?.email}) requested{' '}
                <strong>{request.requestedRole}</strong>
              </p>
              <p>{request.reason}</p>
              <small>Submitted {new Date(request.createdAt).toLocaleString()}</small>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn btn-primary" onClick={() => approve(request._id)}>Approve</button>
                <button className="btn btn-ghost" onClick={() => reject(request._id)}>Reject</button>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="card">
        <h3>Pending recipe approvals</h3>
        {pendingRecipes.length === 0 ? (
          <p>No pending recipe submissions.</p>
        ) : (
          pendingRecipes.map((recipe) => (
            <div key={recipe._id} style={{ borderTop: '1px solid #eee', marginTop: 8, paddingTop: 8 }}>
              <p><strong>{recipe.title}</strong> by {recipe.chef?.name}</p>
              {recipe.image && (
                <img
                  src={recipe.image}
                  alt={recipe.title}
                  style={{ width: '100%', maxWidth: 260, borderRadius: 10, marginBottom: 8 }}
                />
              )}
              <p>{recipe.description}</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn btn-primary" onClick={() => moderateRecipe(recipe._id, true)}>Approve</button>
                <button className="btn btn-ghost" onClick={() => moderateRecipe(recipe._id, false)}>Reject</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
