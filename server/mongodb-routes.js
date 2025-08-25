// MongoDB-based API routes for Police Management System
import {
  OBEntriesCRUD,
  LicensePlatesCRUD,
  EvidenceCRUD,
  PoliceVehiclesCRUD,
  GeofilesCRUD,
  OfficersCRUD,
  ReportsCRUD,
  UsersCRUD
} from './mongodb-crud.js';
import bcrypt from 'bcryptjs';
import { getDatabase } from './mongodb-connection.js';
import { ObjectId } from 'mongodb';

// Authentication middleware
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
};

// Admin middleware
const requireAdmin = (req, res, next) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

export function registerMongoDBRoutes(app, upload, uploadCustodial) {
  console.log('🔗 Registering MongoDB routes...');

  // Authentication routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = req.body;
      console.log(`🔐 Login attempt for user: ${username}`);

      if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
      }

      const user = await UsersCRUD.findByUsername(username);
      if (!user) {
        console.log(`❌ User not found: ${username}`);
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // For development, allow simple password comparison
      let isValidPassword = false;
      if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
        isValidPassword = await bcrypt.compare(password, user.password);
      } else {
        isValidPassword = password === user.password;
      }

      if (!isValidPassword) {
        console.log(`❌ Invalid password for user: ${username}`);
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      req.session.userId = user._id.toString();
      req.session.userRole = user.role;
      req.session.username = user.username;

      console.log(`✅ Login successful for user: ${username}`);
      res.json({
        message: 'Login successful',
        user: {
          id: user._id.toString(),
          username: user.username,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName
        }
      });
    } catch (error) {
      console.error('❌ Login error:', error);
      res.status(500).json({ message: 'Login failed', error: error.message });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: 'Logout failed' });
      }
      res.json({ message: 'Logout successful' });
    });
  });

  app.post('/api/auth/register', requireAdmin, async (req, res) => {
    try {
      const { username, password, firstName, lastName, role = 'officer' } = req.body;
      console.log(`🔐 Registration attempt for user: ${username}`);

      if (!username || !password || !firstName || !lastName) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      // Check if user already exists
      const existingUser = await UsersCRUD.findByUsername(username);
      if (existingUser) {
        return res.status(409).json({ message: 'Username already exists' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const newUser = await UsersCRUD.create({
        username,
        password: hashedPassword,
        firstName,
        lastName,
        role
      });

      console.log(`✅ User registered successfully: ${username}`);
      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: newUser._id.toString(),
          username: newUser.username,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          role: newUser.role
        }
      });
    } catch (error) {
      console.error('❌ Registration error:', error);
      res.status(500).json({ message: 'Registration failed', error: error.message });
    }
  });

  app.get('/api/auth/me', async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ message: 'Not authenticated' });
      }

      const user = await UsersCRUD.findById(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        user: {
          id: user._id.toString(),
          username: user.username,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName
        }
      });
    } catch (error) {
      res.status(500).json({ message: 'Failed to get user info', error: error.message });
    }
  });

  // OB Entries API Routes
  app.get('/api/ob-entries', requireAuth, async (req, res) => {
    try {
      const entries = await OBEntriesCRUD.findAll();
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch OB entries', error: error.message });
    }
  });

  app.post('/api/ob-entries', requireAuth, async (req, res) => {
    try {
      const entry = await OBEntriesCRUD.create({
        ...req.body,
        createdBy: req.session.userId
      });
      res.status(201).json(entry);
    } catch (error) {
      res.status(500).json({ message: 'Failed to create OB entry', error: error.message });
    }
  });

  // License Plates API Routes
  app.get('/api/license-plates', requireAuth, async (req, res) => {
    try {
      const plates = await LicensePlatesCRUD.findAll();
      res.json(plates);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch license plates', error: error.message });
    }
  });

  app.post('/api/license-plates', requireAuth, async (req, res) => {
    try {
      const plate = await LicensePlatesCRUD.create(req.body);
      res.status(201).json(plate);
    } catch (error) {
      res.status(500).json({ message: 'Failed to create license plate record', error: error.message });
    }
  });

  // Police Vehicles API Routes
  app.get('/api/police-vehicles', requireAuth, async (req, res) => {
    try {
      const vehicles = await PoliceVehiclesCRUD.findAll();
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch police vehicles', error: error.message });
    }
  });

  app.post('/api/police-vehicles', requireAuth, async (req, res) => {
    try {
      const vehicle = await PoliceVehiclesCRUD.create(req.body);
      res.status(201).json(vehicle);
    } catch (error) {
      res.status(500).json({ message: 'Failed to create police vehicle record', error: error.message });
    }
  });

  // Officers API Routes
  app.get('/api/officers', requireAuth, async (req, res) => {
    try {
      console.log('🔍 Fetching all officers from MongoDB...');
      const officers = await OfficersCRUD.findAll();
      console.log('📊 Found officers in MongoDB:', officers.length, 'records');

      const mappedOfficers = officers.map(officer => ({
        ...officer,
        id: officer._id.toString()
      }));

      console.log('✅ Sending officers response:', mappedOfficers.length, 'officers');
      res.json(mappedOfficers);
    } catch (error) {
      console.error('❌ Failed to fetch officers:', error);
      res.status(500).json({ message: 'Failed to fetch officers', error: error.message });
    }
  });

  app.post('/api/officers', requireAuth, async (req, res) => {
    try {
      const officer = await OfficersCRUD.create(req.body);
      res.status(201).json(officer);
    } catch (error) {
      res.status(500).json({ message: 'Failed to create officer record', error: error.message });
    }
  });

  // Reports API Routes
  app.get('/api/reports', requireAuth, async (req, res) => {
    try {
      const reports = await ReportsCRUD.findAll();
      res.json(reports);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch reports', error: error.message });
    }
  });

  app.post('/api/reports', requireAuth, async (req, res) => {
    try {
      const report = await ReportsCRUD.create({
        ...req.body,
        createdBy: req.session.userId
      });
      res.status(201).json(report);
    } catch (error) {
      res.status(500).json({ message: 'Failed to create report', error: error.message });
    }
  });

  app.put('/api/reports/:id', requireAuth, async (req, res) => {
    try {
      const report = await ReportsCRUD.update(req.params.id, req.body);
      if (!report) {
        return res.status(404).json({ message: 'Report not found' });
      }
      res.json(report);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update report', error: error.message });
    }
  });

  app.delete('/api/reports/:id', requireAuth, async (req, res) => {
    try {
      const deleted = await ReportsCRUD.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Report not found' });
      }
      res.json({ message: 'Report deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete report', error: error.message });
    }
  });

  // Missing CRUD routes for OB Entries
  app.put('/api/ob-entries/:id', requireAuth, async (req, res) => {
    try {
      const entry = await OBEntriesCRUD.update(req.params.id, req.body);
      if (!entry) {
        return res.status(404).json({ message: 'OB entry not found' });
      }
      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update OB entry', error: error.message });
    }
  });

  app.delete('/api/ob-entries/:id', requireAuth, async (req, res) => {
    try {
      const deleted = await OBEntriesCRUD.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'OB entry not found' });
      }
      res.json({ message: 'OB entry deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete OB entry', error: error.message });
    }
  });

  // License Plates CRUD routes
  app.put('/api/license-plates/:id', requireAuth, async (req, res) => {
    try {
      const plate = await LicensePlatesCRUD.update(req.params.id, req.body);
      if (!plate) {
        return res.status(404).json({ message: 'License plate not found' });
      }
      res.json(plate);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update license plate', error: error.message });
    }
  });

  app.delete('/api/license-plates/:id', requireAuth, async (req, res) => {
    try {
      const deleted = await LicensePlatesCRUD.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'License plate not found' });
      }
      res.json({ message: 'License plate deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete license plate', error: error.message });
    }
  });

  // Police Vehicles CRUD routes
  app.put('/api/police-vehicles/:id', requireAuth, async (req, res) => {
    try {
      const vehicle = await PoliceVehiclesCRUD.update(req.params.id, req.body);
      if (!vehicle) {
        return res.status(404).json({ message: 'Police vehicle not found' });
      }
      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update police vehicle', error: error.message });
    }
  });

  app.delete('/api/police-vehicles/:id', requireAuth, async (req, res) => {
    try {
      const deleted = await PoliceVehiclesCRUD.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Police vehicle not found' });
      }
      res.json({ message: 'Police vehicle deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete police vehicle', error: error.message });
    }
  });

  // Officers CRUD routes
  app.put('/api/officers/:id', requireAuth, async (req, res) => {
    try {
      const officer = await OfficersCRUD.update(req.params.id, req.body);
      if (!officer) {
        return res.status(404).json({ message: 'Officer not found' });
      }
      res.json(officer);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update officer', error: error.message });
    }
  });

  app.delete('/api/officers/:id', requireAuth, async (req, res) => {
    try {
      const deleted = await OfficersCRUD.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Officer not found' });
      }
      res.json({ message: 'Officer deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete officer', error: error.message });
    }
  });

  // Geofiles CRUD routes
  app.put('/api/geofiles/:id', requireAuth, async (req, res) => {
    try {
      const geofile = await GeofilesCRUD.update(req.params.id, req.body);
      if (!geofile) {
        return res.status(404).json({ message: 'Geofile not found' });
      }
      res.json(geofile);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update geofile', error: error.message });
    }
  });

  app.delete('/api/geofiles/:id', requireAuth, async (req, res) => {
    try {
      const deleted = await GeofilesCRUD.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Geofile not found' });
      }
      res.json({ message: 'Geofile deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete geofile', error: error.message });
    }
  });

  // NEW: Custodial Records API Routes (Redesigned)
  app.get('/api/custodial-records-v2', requireAuth, async (req, res) => {
    try {
      console.log('🔍 Fetching all custodial records from MongoDB...');
      const { CustodialRecordsCRUD } = await import('./mongodb-crud.js');
      
      const filters = {
        status: req.query.status,
        search: req.query.search
      };
      
      const records = await CustodialRecordsCRUD.findAll(filters);
      console.log('📊 Found custodial records in MongoDB:', records.length, 'records');
      res.json(records);
    } catch (error) {
      console.error('❌ Failed to fetch custodial records:', error);
      res.status(500).json({ message: 'Failed to fetch custodial records', error: error.message });
    }
  });

  app.post('/api/custodial-records-v2', requireAuth, async (req, res) => {
    try {
      console.log('🔍 Creating new custodial record with data:', req.body);
      const { CustodialRecordsCRUD } = await import('./mongodb-crud.js');
      
      const recordData = {
        ...req.body,
        createdBy: req.session.userId
      };
      
      const record = await CustodialRecordsCRUD.create(recordData);
      console.log('✅ Custodial record created successfully:', record);
      res.status(201).json(record);
    } catch (error) {
      console.error('❌ Failed to create custodial record:', error);
      res.status(500).json({ message: 'Failed to create custodial record', error: error.message });
    }
  });

  app.get('/api/custodial-records-v2/:id', requireAuth, async (req, res) => {
    try {
      console.log('🔍 Fetching custodial record by ID:', req.params.id);
      const { CustodialRecordsCRUD } = await import('./mongodb-crud.js');
      
      const record = await CustodialRecordsCRUD.findById(req.params.id);
      if (!record) {
        return res.status(404).json({ message: 'Custodial record not found' });
      }
      
      res.json(record);
    } catch (error) {
      console.error('❌ Failed to fetch custodial record:', error);
      res.status(500).json({ message: 'Failed to fetch custodial record', error: error.message });
    }
  });

  app.put('/api/custodial-records-v2/:id', requireAuth, async (req, res) => {
    try {
      console.log('🔍 Updating custodial record:', req.params.id, 'with data:', req.body);
      const { CustodialRecordsCRUD } = await import('./mongodb-crud.js');
      
      const updateData = {
        ...req.body,
        lastModifiedBy: req.session.userId
      };
      
      const record = await CustodialRecordsCRUD.update(req.params.id, updateData);
      if (!record) {
        return res.status(404).json({ message: 'Custodial record not found' });
      }
      
      console.log('✅ Custodial record updated successfully');
      res.json(record);
    } catch (error) {
      console.error('❌ Failed to update custodial record:', error);
      res.status(500).json({ message: 'Failed to update custodial record', error: error.message });
    }
  });

  app.delete('/api/custodial-records-v2/:id', requireAuth, async (req, res) => {
    try {
      console.log('🗑️ Deleting custodial record:', req.params.id);
      const { CustodialRecordsCRUD } = await import('./mongodb-crud.js');
      
      const deleted = await CustodialRecordsCRUD.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Custodial record not found' });
      }
      
      console.log('✅ Custodial record deleted successfully');
      res.json({ message: 'Custodial record deleted successfully' });
    } catch (error) {
      console.error('❌ Failed to delete custodial record:', error);
      res.status(500).json({ message: 'Failed to delete custodial record', error: error.message });
    }
  });

  app.get('/api/custodial-records-v2/stats/dashboard', requireAuth, async (req, res) => {
    try {
      console.log('🔍 Fetching custodial records statistics...');
      const { CustodialRecordsCRUD } = await import('./mongodb-crud.js');
      
      const stats = await CustodialRecordsCRUD.getStatistics();
      console.log('📊 Custodial records statistics:', stats);
      res.json(stats);
    } catch (error) {
      console.error('❌ Failed to fetch custodial statistics:', error);
      res.status(500).json({ message: 'Failed to fetch custodial statistics', error: error.message });
    }
  });

  // Inmates API Routes (DEPRECATED - Keep for backward compatibility)
  app.get('/api/inmates', requireAuth, async (req, res) => {
    try {
      console.log('🔍 Fetching all inmates from MongoDB...');
      const { InmatesCRUD } = await import('./mongodb-crud.js');
      const inmates = await InmatesCRUD.findAll();
      console.log('📊 Found inmates in MongoDB:', inmates.length, 'records');
      res.json(inmates);
    } catch (error) {
      console.error('❌ Failed to fetch inmates:', error);
      res.status(500).json({ message: 'Failed to fetch inmates', error: error.message });
    }
  });

  app.post('/api/inmates', requireAuth, async (req, res) => {
    try {
      const { InmatesCRUD } = await import('./mongodb-crud.js');
      const inmate = await InmatesCRUD.create(req.body);
      res.status(201).json(inmate);
    } catch (error) {
      res.status(500).json({ message: 'Failed to create inmate record', error: error.message });
    }
  });

  app.put('/api/inmates/:id', requireAuth, async (req, res) => {
    try {
      const { InmatesCRUD } = await import('./mongodb-crud.js');
      const updated = await InmatesCRUD.update(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ message: 'Inmate not found' });
      }
      const inmate = await InmatesCRUD.findById(req.params.id);
      res.json(inmate);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update inmate', error: error.message });
    }
  });

  app.delete('/api/inmates/:id', requireAuth, async (req, res) => {
    try {
      const { InmatesCRUD } = await import('./mongodb-crud.js');
      const deleted = await InmatesCRUD.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Inmate not found' });
      }
      res.json({ message: 'Inmate deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete inmate', error: error.message });
    }
  });

  // Custodial Records Routes (alias for inmates)
  app.get('/api/custodial-records', requireAuth, async (req, res) => {
    try {
      console.log('🔍 Fetching all custodial records from MongoDB...');
      const { InmatesCRUD } = await import('./mongodb-crud.js');
      const inmates = await InmatesCRUD.findAll();
      console.log('📊 Found custodial records in MongoDB:', inmates.length, 'records');
      res.json(inmates);
    } catch (error) {
      console.error('❌ Failed to fetch custodial records:', error);
      res.status(500).json({ message: 'Failed to fetch custodial records', error: error.message });
    }
  });

  app.post('/api/custodial-records', requireAuth, async (req, res) => {
    try {
      console.log('🔍 Creating custodial record with data:', req.body);
      const { InmatesCRUD } = await import('./mongodb-crud.js');
      const inmate = await InmatesCRUD.create(req.body);
      console.log('✅ Custodial record created successfully:', inmate);
      res.status(201).json(inmate);
    } catch (error) {
      console.error('❌ Failed to create custodial record:', error);
      res.status(500).json({ message: 'Failed to create custodial record', error: error.message });
    }
  });

  app.put('/api/custodial-records/:id', requireAuth, async (req, res) => {
    try {
      console.log('🔍 Updating custodial record:', req.params.id, 'with data:', req.body);
      const { InmatesCRUD } = await import('./mongodb-crud.js');
      const updated = await InmatesCRUD.update(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ message: 'Custodial record not found' });
      }
      const inmate = await InmatesCRUD.findById(req.params.id);
      console.log('✅ Custodial record updated successfully');
      res.json(inmate);
    } catch (error) {
      console.error('❌ Failed to update custodial record:', error);
      res.status(500).json({ message: 'Failed to update custodial record', error: error.message });
    }
  });

  app.delete('/api/custodial-records/:id', requireAuth, async (req, res) => {
    try {
      console.log('🗑️ Deleting custodial record:', req.params.id);
      const { InmatesCRUD } = await import('./mongodb-crud.js');
      const deleted = await InmatesCRUD.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Custodial record not found' });
      }
      console.log('✅ Custodial record deleted successfully');
      res.json({ message: 'Custodial record deleted successfully' });
    } catch (error) {
      console.error('❌ Failed to delete custodial record:', error);
      res.status(500).json({ message: 'Failed to delete custodial record', error: error.message });
    }
  });

  // Geofiles API Routes
  app.get('/api/geofiles', requireAuth, async (req, res) => {
    try {
      const geofiles = await GeofilesCRUD.findAll();
      res.json(geofiles);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch geofiles', error: error.message });
    }
  });

  app.post('/api/geofiles', requireAuth, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const geofile = await GeofilesCRUD.create({
        ...req.body,
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
        uploadedBy: req.session.userId
      });

      res.status(201).json(geofile);
    } catch (error) {
      res.status(500).json({ message: 'Failed to upload geofile', error: error.message });
    }
  });

  console.log('✅ MongoDB routes registered successfully');
}