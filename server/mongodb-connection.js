
import { MongoClient, ServerApiVersion } from 'mongodb';

let client;
let db;
let isConnected = false;

export async function connectToMongoDB() {
  try {
    if (isConnected) return db;

    console.log("🔗 Attempting to connect to MongoDB Atlas...");
    console.log(`MONGODB_URI = ${process.env.MONGODB_URI ? "[SET]" : "[NOT SET]"}`);

    if (!process.env.MONGODB_URI) {
      throw new Error("❌ MONGODB_URI is not set in environment variables!");
    }

    // Check if URI contains placeholder values
    if (process.env.MONGODB_URI.includes('your-username') || process.env.MONGODB_URI.includes('your-password')) {
      throw new Error("❌ Please update MONGODB_URI in .env file with your actual MongoDB Atlas credentials!");
    }

    client = new MongoClient(process.env.MONGODB_URI, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
      serverSelectionTimeoutMS: 10000, // 10 seconds
      connectTimeoutMS: 10000, // 10 seconds
      socketTimeoutMS: 10000, // 10 seconds
      maxPoolSize: 5,
      retryWrites: true,
    });

    await client.connect();
    console.log("✓ Connected to MongoDB Atlas successfully!");

    await client.db("admin").command({ ping: 1 });
    console.log("✓ MongoDB ping successful!");

    db = client.db("police"); // explicitly connect to 'police'
    isConnected = true;
    
    return db;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
}

export function getDatabase() {
  if (!db) {
    throw new Error('Database not connected. Call connectToMongoDB() first.');
  }
  return db;
}

export async function closeConnection() {
  if (client) {
    await client.close();
    isConnected = false;
    console.log('MongoDB connection closed');
  }
}
