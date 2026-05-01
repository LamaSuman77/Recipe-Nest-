import api from './api';

// Leaderboard API.
const leaderboardService = {
  getLeaderboard: async () => (await api.get('/leaderboard')).data
};

export default leaderboardService;
