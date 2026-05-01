import { useEffect, useState } from 'react';
import categoryService from '../../services/categoryService';

// Admin categories page for creating and deleting recipe categories.
const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const load = async () => setCategories(await categoryService.getCategories());
  useEffect(() => { load(); }, []);
  return <div className="container"><h1>Manage categories</h1><div className="card"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Category name" /><button className="btn btn-primary" onClick={async () => { await categoryService.createCategory({ name }); setName(''); load(); }}>Add category</button></div><div className="card"><table><tbody>{categories.map((cat) => <tr key={cat._id}><td>{cat.name}</td><td><button className="btn btn-ghost" onClick={async () => { await categoryService.deleteCategory(cat._id); load(); }}>Delete</button></td></tr>)}</tbody></table></div></div>;
};

export default AdminCategories;
