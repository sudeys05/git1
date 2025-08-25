// This file is no longer needed - all data is now stored in MongoDB
// All storage operations are handled by mongodb-crud.js

console.log('⚠️ storage.js is deprecated - using MongoDB for all data persistence');

// Export empty object to prevent import errors
export const MemStorage = class {
  constructor() {
    console.log('MemStorage is deprecated - use MongoDB CRUD operations instead');
  }
};