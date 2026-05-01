import { useEffect, useState } from 'react';
import adminService from '../../services/adminService';

// Admin review moderation queue with approve and reject actions.
const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const load = async () => setReviews(await adminService.getPendingReviews());
  useEffect(() => { load(); }, []);
  return <div className="container"><h1>Pending reviews</h1><div className="card"><table><thead><tr><th>Recipe</th><th>Reviewer</th><th>Comment</th><th>Action</th></tr></thead><tbody>{reviews.map((review) => <tr key={review.reviewId}><td>{review.recipeTitle}</td><td>{review.reviewerName}</td><td>{review.comment}</td><td><button className="btn btn-primary" onClick={async () => { await adminService.moderateReview(review.recipeId, review.reviewId, true); load(); }}>Approve</button><button className="btn btn-ghost" onClick={async () => { await adminService.moderateReview(review.recipeId, review.reviewId, false); load(); }}>Reject</button></td></tr>)}</tbody></table></div></div>;
};

export default AdminReviews;
