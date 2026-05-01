import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import membershipService from '../../services/membershipService';

// Lets users request chef or admin access with status tracking.
const MembershipRequest = () => {
  const [form, setForm] = useState({ requestedRole: 'chef', reason: '' });
  const [currentRequest, setCurrentRequest] = useState(null);

  // Loads the latest request when page mounts.
  useEffect(() => {
    const load = async () => {
      try {
        setCurrentRequest(await membershipService.getMyRequest());
      } catch (error) {
        setCurrentRequest(null);
      }
    };
    load();
  }, []);

  // Submits a new role request.
  const submit = async (event) => {
    event.preventDefault();
    try {
      const response = await membershipService.submitRequest(form);
      setCurrentRequest(response);
      toast.success('Membership request submitted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 720, margin: '0 auto' }}>
        <h1>Membership request</h1>
        <p>Your request will expire in 24 hours if not reviewed.</p>
        {currentRequest ? (
          <div className="card" style={{ marginTop: 10 }}>
            <h3>Current status: {currentRequest.status}</h3>
            <p>Requested role: {currentRequest.requestedRole}</p>
            <p>Reason: {currentRequest.reason}</p>
          </div>
        ) : (
          <form onSubmit={submit}>
            <select value={form.requestedRole} onChange={(e) => setForm((prev) => ({ ...prev, requestedRole: e.target.value }))}>
              <option value="chef">Chef</option>
              <option value="admin">Admin</option>
            </select>
            <textarea placeholder="Tell us why you should get this role." onChange={(e) => setForm((prev) => ({ ...prev, reason: e.target.value }))} />
            <button className="btn btn-primary">Submit request</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default MembershipRequest;
