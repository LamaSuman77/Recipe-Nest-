import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import categoryService from '../../services/categoryService';
import recipeService from '../../services/recipeService';
import { useAuth } from '../../context/AuthContext';

// ChefPortal form for adding new recipes with structured fields.
const AddRecipe = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEditMode = Boolean(id);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    ingredients: [''],
    instructions: [''],
    image: '',
    category: '',
    difficulty: 'Easy',
    cookingTime: 20,
    servings: 2
  });
  const [autoSavedAt, setAutoSavedAt] = useState('');
  const [loadingRecipe, setLoadingRecipe] = useState(false);

  const onImageFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result || '') }));
      toast.success('Image uploaded. Save recipe to keep changes.');
    };
    reader.readAsDataURL(file);
  };

  // Loads categories and optional local draft backup on mount.
  useEffect(() => {
    categoryService.getCategories().then(setCategories);
    if (isEditMode) return;
    const saved = localStorage.getItem('recipeDraftBackup');
    if (saved && window.confirm('Restore your last unsaved draft?')) {
      setForm(JSON.parse(saved));
      toast.success('Draft restored from your last session');
    } else if (saved) {
      localStorage.removeItem('recipeDraftBackup');
    }
  }, [isEditMode]);

  useEffect(() => {
    if (!isEditMode) return;
    const loadRecipe = async () => {
      try {
        setLoadingRecipe(true);
        const data = await recipeService.getRecipeById(id);
        const canEdit = user && (user.role === 'admin' || user._id === data.chef?._id);
        if (!canEdit) {
          toast.error('You are not allowed to edit this recipe');
          navigate('/recipes');
          return;
        }
        setForm({
          title: data.title || '',
          description: data.description || '',
          ingredients: data.ingredients?.length ? data.ingredients : [''],
          instructions: data.instructions?.length ? data.instructions : [''],
          image: data.image || '',
          category: data.category?._id || '',
          difficulty: data.difficulty || 'Easy',
          cookingTime: data.cookingTime || 20,
          servings: data.servings || 2
        });
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load recipe');
        navigate('/recipes');
      } finally {
        setLoadingRecipe(false);
      }
    };
    loadRecipe();
  }, [id, isEditMode, navigate, user]);

  // Keeps a local backup every 30 seconds.
  useEffect(() => {
    if (isEditMode) return undefined;
    const timer = setInterval(() => {
      localStorage.setItem('recipeDraftBackup', JSON.stringify(form));
      setAutoSavedAt(new Date().toLocaleTimeString());
    }, 30000);
    return () => clearInterval(timer);
  }, [form, isEditMode]);

  // Creates a recipe with draft/published status.
  const submit = async (e, status) => {
    e.preventDefault();
    if (isEditMode) {
      await recipeService.updateRecipe(id, form);
      toast.success('Recipe updated successfully');
      navigate(`/recipes/${id}`);
      return;
    }
    await recipeService.createRecipe({ ...form, status });
    toast.success(status === 'draft' ? 'Draft saved' : 'Recipe submitted for admin approval');
    if (status === 'published') localStorage.removeItem('recipeDraftBackup');
  };

  if (loadingRecipe) {
    return <div className="container"><div className="card">Loading recipe...</div></div>;
  }

  return <div className="container"><div className="card"><h1>{isEditMode ? 'Edit recipe' : 'Add recipe'}</h1><p>{isEditMode ? 'Update recipe details and save changes.' : autoSavedAt ? `Auto-saved at ${autoSavedAt}` : 'Auto-save is active every 30 seconds.'}</p><form><input placeholder="Recipe title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /><textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /><input placeholder="Recipe image URL (optional)" value={form.image.startsWith('data:image') ? '' : form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /><label htmlFor="recipeImageUpload">Or upload image file</label><input id="recipeImageUpload" type="file" accept="image/*" onChange={onImageFileChange} />{form.image ? <p style={{ margin: '6px 0 0', fontSize: 12, opacity: 0.8 }}>{form.image.startsWith('data:image') ? 'Using uploaded image file' : 'Using image URL'}</p> : null}<textarea placeholder="Ingredients (comma separated)" value={form.ingredients.join(', ')} onChange={(e) => setForm({ ...form, ingredients: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} /><textarea placeholder="Instructions (comma separated)" value={form.instructions.join(', ')} onChange={(e) => setForm({ ...form, instructions: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} /><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="">Select category</option>{categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}</select><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(120px, 1fr))', gap: 10 }}><input type="number" min="1" placeholder="Cooking time (mins)" value={form.cookingTime} onChange={(e) => setForm({ ...form, cookingTime: Number(e.target.value || 0) })} /><input type="number" min="1" placeholder="Servings" value={form.servings} onChange={(e) => setForm({ ...form, servings: Number(e.target.value || 0) })} /><select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}><option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option></select></div><div style={{ display: 'flex', gap: 10 }}>{isEditMode ? <button className="btn btn-primary" onClick={(e) => submit(e, 'published')}>Update Recipe</button> : <><button className="btn btn-ghost" onClick={(e) => submit(e, 'draft')}>Save as Draft</button><button className="btn btn-primary" onClick={(e) => submit(e, 'published')}>Submit for Approval</button></>}</div></form></div></div>;
};

export default AddRecipe;
