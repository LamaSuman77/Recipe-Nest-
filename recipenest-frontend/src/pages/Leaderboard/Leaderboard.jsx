import { useEffect, useState } from 'react';
import { FaTrophy } from 'react-icons/fa';
import leaderboardService from '../../services/leaderboardService';

// Displays top chefs and recipe leaderboards.
const Leaderboard = () => {
  const [tab, setTab] = useState('chefs');
  const [data, setData] = useState({ topChefs: [], mostViewed: [], mostBookmarked: [] });

  // Loads leaderboard data once on page mount.
  useEffect(() => {
    leaderboardService.getLeaderboard().then(setData);
  }, []);

  const list = tab === 'chefs' ? data.topChefs : tab === 'views' ? data.mostViewed : data.mostBookmarked;

  return (
    <div className="container">
      <h1>Leaderboard</h1>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-ghost" onClick={() => setTab('chefs')}>Top Chefs</button>
        <button className="btn btn-ghost" onClick={() => setTab('views')}>Most Viewed</button>
        <button className="btn btn-ghost" onClick={() => setTab('bookmarks')}>Most Bookmarked</button>
      </div>
      <div className="card">
        {list.map((item, index) => (
          <div key={item._id || item.title} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1ede7' }}>
            <div>
              {index < 3 && <FaTrophy color={index === 0 ? '#f59e0b' : index === 1 ? '#9ca3af' : '#b45309'} />} {' '}
              {item.chefName || item.title}
            </div>
            <strong>{item.totalViews || item.views || item.bookmarkCount || 0}</strong>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Leaderboard;
