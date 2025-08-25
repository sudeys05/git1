
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = parseInt(process.env.PORT || '5000', 10);

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Simple server running - MongoDB not connected'
  });
});

// Basic API fallbacks
app.get('/api/*', (req, res) => {
  res.status(503).json({ 
    message: 'Database connection required. Configure MONGODB_URI in .env file.',
    status: 'database_required'
  });
});

// Serve static files in production or simple HTML in development
if (process.env.NODE_ENV === 'production') {
  const buildPath = path.join(__dirname, '../dist/public');
  app.use(express.static(buildPath));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
  });
} else {
  app.get('*', (req, res) => {
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Police Management System</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
            .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .status { padding: 20px; background: #e3f2fd; border-radius: 8px; border-left: 4px solid #2196f3; }
            .warning { padding: 20px; background: #fff3e0; border-radius: 8px; border-left: 4px solid #ff9800; margin: 20px 0; }
            .steps { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
            h1 { color: #1976d2; margin-bottom: 10px; }
            h2 { color: #424242; }
            h3 { color: #666; }
            ul { line-height: 1.6; }
            .code { background: #f5f5f5; padding: 3px 6px; border-radius: 3px; font-family: monospace; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🚨 Police Management System</h1>
            <div class="status">
              <h2>Server Status: Running in Fallback Mode</h2>
              <p>✅ Express server is operational on port ${port}</p>
              <p>⚠️ MongoDB connection not configured</p>
              <p>🔗 API Health: <a href="/api/health">/api/health</a></p>
            </div>
            
            <div class="warning">
              <h3>⚠️ Database Configuration Required</h3>
              <p>The application requires MongoDB Atlas to function properly. Please configure your database connection.</p>
            </div>

            <div class="steps">
              <h3>🚀 Next Steps to Get Your App Running:</h3>
              <ol>
                <li><strong>Set up MongoDB Atlas:</strong>
                  <ul>
                    <li>Go to <a href="https://www.mongodb.com/cloud/atlas" target="_blank">MongoDB Atlas</a></li>
                    <li>Create a free account and cluster</li>
                    <li>Get your connection string</li>
                  </ul>
                </li>
                <li><strong>Update the .env file:</strong>
                  <ul>
                    <li>Replace the <span class="code">MONGODB_URI</span> with your actual connection string</li>
                    <li>Replace <span class="code">your-username</span> and <span class="code">your-password</span> with your MongoDB credentials</li>
                  </ul>
                </li>
                <li><strong>Restart the application:</strong>
                  <ul>
                    <li>Click the "Run" button in Replit</li>
                    <li>Your app will connect to MongoDB and start properly</li>
                  </ul>
                </li>
              </ol>
            </div>

            <div class="status">
              <h3>📍 Current Configuration:</h3>
              <p><strong>Port:</strong> ${port}</p>
              <p><strong>Environment:</strong> ${process.env.NODE_ENV || 'development'}</p>
              <p><strong>MongoDB Status:</strong> Not Connected</p>
            </div>
          </div>
        </body>
      </html>
    `);
  });
}

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Simple fallback server running on http://0.0.0.0:${port}`);
  console.log(`📊 Health check: http://0.0.0.0:${port}/api/health`);
  console.log(`⚠️  Configure MONGODB_URI in .env to enable full functionality`);
});
