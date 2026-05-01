import './SearchBar.css';

// Controlled search input used on discovery pages.
const SearchBar = ({ value, onChange, placeholder = 'Search recipes...' }) => (
  <input className="search-input" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
);

export default SearchBar;
