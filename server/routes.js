
// All routes now handled by MongoDB
// This file is kept for backwards compatibility but redirects to MongoDB operations

console.log('⚠️ routes.js is deprecated - all routes handled by mongodb-routes.js');

export const registerRoutes = (app) => {
  console.log('📝 Note: All API routes are now handled by MongoDB - see mongodb-routes.js');
  
  // All routes are now in mongodb-routes.js
  app.get('/api/legacy-notice', (req, res) => {
    res.json({ 
      message: 'All data operations now use MongoDB',
      redirect: 'Use /api/mongo/* endpoints instead'
    });
  });
};
