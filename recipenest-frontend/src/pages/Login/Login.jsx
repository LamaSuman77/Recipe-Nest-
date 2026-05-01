import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Login page with role-based redirects after successful authentication.
const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const submit = async (e) => {
    e.preventDefault();
    const user = await login(form);
    if (user.role === 'admin') navigate('/admin/dashboard');
    else if (user.role === 'chef') navigate('/chef/dashboard');
    else navigate('/');
  };
  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 460, margin: '0 auto' }}>
        <h1>Welcome back</h1>
        <p>Sign in to manage bookmarks, submit reviews, and access your dashboard.</p>
        <form onSubmit={submit}>
          <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button className="btn btn-primary" type="submit">Sign In</button>
        </form>
      </div>
    </div>
  );
};

export default Login;
