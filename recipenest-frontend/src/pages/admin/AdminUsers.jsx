import { useEffect, useState } from 'react';
import adminService from '../../services/adminService';

// Admin users page with role controls and delete action.
const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const load = async () => setUsers(await adminService.getUsers());
  useEffect(() => { load(); }, []);
  return <div className="container"><h1>Manage users</h1><div className="card"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Action</th></tr></thead><tbody>{users.map((u) => <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td><select value={u.role} onChange={async (e) => { await adminService.updateUserRole(u._id, e.target.value); load(); }}><option>user</option><option>chef</option><option>admin</option></select></td><td><button className="btn btn-ghost" onClick={async () => { await adminService.deleteUser(u._id); load(); }}>Delete</button></td></tr>)}</tbody></table></div></div>;
};

export default AdminUsers;
