import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import authService from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { getCategoryImage } from '../../assets/images/imageRegistry';

// Profile page to view and update personal account details.
const Profile = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    bio: '',
    password: '',
    avatar: '',
    experienceYears: 0,
    specialization: '',
    location: ''
  });
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    authService.getProfile().then((data) => setForm((f) => ({
      ...f,
      name: data.name,
      bio: data.bio || '',
      avatar: data.avatar || '',
      experienceYears: Number(data.experienceYears || 0),
      specialization: data.specialization || '',
      location: data.location || ''
    })));
  }, []);

  const onAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, avatar: String(reader.result) }));
      toast.success('Profile photo selected. Click update profile to save.');
    };
    reader.readAsDataURL(file);
  };
  const submit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const updated = await authService.updateProfile(form);
      const mergedUser = { ...user, ...updated };
      setUser(mergedUser);
      localStorage.setItem('recipeNestUser', JSON.stringify(mergedUser));
      localStorage.setItem('recipeNestToken', updated.token);
      setForm((prev) => ({ ...prev, password: '' }));
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 560, margin: '0 auto' }}>
        <img
          src={form.avatar || user?.avatar || getCategoryImage('vegetarian')}
          alt="Profile header"
          className="role-banner-image"
        />
        <h1>My profile</h1>
        <form onSubmit={submit}>
          <label htmlFor="avatarUpload">Update profile picture</label>
          <input id="avatarUpload" type="file" accept="image/*" onChange={onAvatarChange} />
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          {(user?.role === 'chef' || user?.role === 'admin') && (
            <>
              <label htmlFor="experienceYears">Years of experience</label>
              <input
                id="experienceYears"
                type="number"
                min="0"
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value || 0) })}
              />
              <label htmlFor="specialization">Specialization</label>
              <input
                id="specialization"
                placeholder="Ex: Indian, Italian, Vegan"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              />
              <label htmlFor="location">Location</label>
              <input
                id="location"
                placeholder="Ex: Kathmandu, Nepal"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </>
          )}
          <input type="password" placeholder="New password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Update profile'}</button>
        </form>
        <p>Want higher access? <Link to="/membership-request">Submit membership request</Link></p>
      </div>
    </div>
  );
};

export default Profile;
