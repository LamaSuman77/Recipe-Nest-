import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

// Registers only standard users and guides chefs to membership requests.
const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [submitting, setSubmitting] = useState(false);
  // Submits registration and redirects home with welcome feedback.
  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      toast.error('Please fill all fields');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      setSubmitting(true);
      const user = await register(form);
      toast.success(`Welcome to Recipe Nest, ${user.name}!`);
      navigate('/');
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 460, margin: '0 auto' }}>
        <h1>Create account</h1>
        <p>Create your user account to start discovering and saving recipes.</p>
        <form onSubmit={submit}>
          <input placeholder="Name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input type="password" placeholder="Password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input type="password" placeholder="Confirm password" onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p>
          Are you a Professional Chef? You can request Chef access from your Profile after registering.
          <Link to="/membership-request"> Request access</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
