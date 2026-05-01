import './Footer.css';

// Professional footer with assignment-friendly branding text.
const Footer = () => (
  <footer className="footer">
    <div className="container footer-grid">
      <div className="reveal">
        <strong>Recipe Nest + ChefPortal</strong>
        <p>Cook smarter, manage recipes professionally, and explore global flavors.</p>
      </div>
      <div className="reveal">
        <h4>Explore</h4>
        <p>Recipes, categories, bookmarks, and chef dashboards built for real use.</p>
      </div>
      <div className="reveal">
        <h4>Built For</h4>
        <p>Inspired by real kitchens, built with passion.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
