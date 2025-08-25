
import mongoose from 'mongoose';

// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  badgeNumber: { type: String },
  department: { type: String },
  position: { type: String },
  phone: { type: String },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  isActive: { type: Boolean, default: true },
  lastLoginAt: { type: Date },
  resetToken: String,
  resetTokenExpiry: Date
}, {
  timestamps: true,
  collection: 'users'
});

// OB Entry Schema
const obEntrySchema = new mongoose.Schema({
  obNumber: { type: String, required: true, unique: true },
  type: { type: String, required: true },
  description: { type: String, required: true },
  time: { type: Date, required: true },
  location: String,
  involvedPersons: String,
  actionTaken: String,
  reportingOfficer: String,
  createdById: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Evidence Schema
const evidenceSchema = new mongoose.Schema({
  evidenceNumber: { type: String, required: true, unique: true },
  type: { type: String, required: true, enum: ['Physical', 'Digital', 'Document', 'Photo', 'Video', 'Audio', 'Other'] },
  description: { type: String, required: true },
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  obId: { type: mongoose.Schema.Types.ObjectId, ref: 'OBEntry' },
  location: { type: String, required: true },
  chain_of_custody: String,
  status: { type: String, enum: ['Collected', 'Analyzed', 'Stored', 'Released', 'Disposed', 'Missing'], default: 'Collected' },
  collectedBy: { type: String, required: true },
  collectedAt: { type: Date, default: Date.now },
  // Enhanced evidence tracking fields
  tags: [String], // For categorization and search
  weight: String,
  dimensions: String,
  serialNumber: String,
  condition: { type: String, enum: ['Excellent', 'Good', 'Fair', 'Poor', 'Damaged'], default: 'Good' },
  storageLocation: String,
  evidenceRoom: String,
  bagsSealed: { type: Boolean, default: false },
  photographed: { type: Boolean, default: false },
  fingerprinted: { type: Boolean, default: false },
  dnaCollected: { type: Boolean, default: false },
  // Chain of custody tracking
  custodyLog: [{
    action: { type: String, required: true }, // 'collected', 'transferred', 'analyzed', etc.
    officer: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    notes: String,
    location: String
  }],
  // Media attachments
  media: [{
    name: String,
    url: String,
    type: { type: String, enum: ['photo', 'video', 'audio', 'document'] },
    uploadedAt: { type: Date, default: Date.now },
    uploadedBy: String
  }],
  // Administrative fields
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  isSealed: { type: Boolean, default: false },
  disposalDate: Date,
  disposalMethod: String,
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Report Schema
const reportSchema = new mongoose.Schema({
  reportNumber: { type: String, required: true, unique: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  obId: { type: mongoose.Schema.Types.ObjectId, ref: 'OBEntry' },
  evidenceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Evidence' },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['Pending', 'Approved', 'Completed', 'Rejected'], default: 'Pending' },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// License Plate Schema
const licensePlateSchema = new mongoose.Schema({
  plateNumber: { type: String, required: true, unique: true },
  ownerName: String,
  fatherName: String,
  motherName: String,
  idNumber: String,
  passportNumber: String,
  ownerImage: String,
  vehicleType: String,
  vehicleModel: String,
  vehicleColor: String,
  registrationDate: Date,
  expiryDate: Date,
  status: { type: String, enum: ['Active', 'Suspended', 'Expired'], default: 'Active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// NEW: Custodial Records Schema - Redesigned from scratch
const custodialRecordSchema = new mongoose.Schema({
  // Basic Identity Information
  recordNumber: { type: String, required: true, unique: true },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  middleName: { type: String, trim: true },
  dateOfBirth: { type: Date, required: true },
  placeOfBirth: { type: String, trim: true },
  nationality: { type: String, required: true, trim: true },
  gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
  
  // Identification Documents
  nationalId: { type: String, trim: true },
  passportNumber: { type: String, trim: true },
  driverLicense: { type: String, trim: true },
  
  // Physical Description
  height: { type: String, trim: true }, // e.g., "5'10"" or "178cm"
  weight: { type: String, trim: true }, // e.g., "70kg" or "154lbs"
  eyeColor: { type: String, enum: ['Brown', 'Blue', 'Green', 'Hazel', 'Gray', 'Black', 'Other'] },
  hairColor: { type: String, enum: ['Black', 'Brown', 'Blonde', 'Red', 'Gray', 'White', 'Bald', 'Other'] },
  distinctiveMarks: { type: String, trim: true }, // Scars, tattoos, etc.
  
  // Contact Information
  currentAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  permanentAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  phoneNumber: { type: String, trim: true },
  emergencyContact: {
    name: { type: String, trim: true },
    relationship: { type: String, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true }
  },
  
  // Custody Information
  admissionDate: { type: Date, required: true },
  admissionTime: { type: String, required: true }, // HH:MM format
  arrestingOfficer: { type: String, required: true, trim: true },
  arrestingOfficerBadge: { type: String, trim: true },
  bookingOfficer: { type: String, required: true, trim: true },
  bookingOfficerBadge: { type: String, trim: true },
  
  // Legal Information
  charges: [{
    charge: { type: String, required: true, trim: true },
    severity: { type: String, enum: ['Misdemeanor', 'Felony', 'Infraction', 'Traffic Violation'] },
    chargeCode: String,
    arrestDate: Date,
    courtDate: Date,
    bailAmount: Number,
    status: { type: String, enum: ['Pending', 'Convicted', 'Dismissed', 'Dropped'], default: 'Pending' }
  }],
  
  courtInformation: {
    caseNumber: String,
    courtName: String,
    judge: String,
    prosecutor: String,
    publicDefender: String,
    nextHearingDate: Date,
    nextHearingTime: String
  },
  
  // Custody Status
  currentStatus: { 
    type: String, 
    required: true,
    enum: ['In Custody', 'Released on Bail', 'Released on Own Recognizance', 'Transferred', 'Court Appearance', 'Medical Hold', 'Escaped', 'Deceased'],
    default: 'In Custody'
  },
  
  cellAssignment: {
    block: String,
    cellNumber: String,
    assignedDate: Date,
    cellType: { type: String, enum: ['General Population', 'Solitary', 'Medical', 'Protective Custody', 'Administrative'] }
  },
  
  // Medical Information
  medicalInfo: {
    allergies: [String],
    medications: [String],
    medicalConditions: [String],
    mentalHealthStatus: String,
    lastMedicalCheckup: Date,
    medicalAlerts: [String], // e.g., "Suicidal tendencies", "Diabetic", etc.
    specialDiet: String
  },
  
  // Behavioral Information
  behavioralHistory: [{
    date: { type: Date, default: Date.now },
    incident: String,
    officerReporting: String,
    actionTaken: String,
    severity: { type: String, enum: ['Minor', 'Moderate', 'Severe'] }
  }],
  
  visitorLog: [{
    visitorName: String,
    relationship: String,
    visitDate: Date,
    visitTime: String,
    duration: String, // in minutes
    approvedBy: String,
    notes: String
  }],
  
  // Property and Belongings
  personalProperty: [{
    item: String,
    description: String,
    value: Number,
    condition: String,
    storedLocation: String,
    receivedDate: { type: Date, default: Date.now }
  }],
  
  // Photos and Documents
  mugshots: [{
    filename: String,
    filepath: String,
    takenDate: { type: Date, default: Date.now },
    takenBy: String
  }],
  
  fingerprints: {
    filename: String,
    filepath: String,
    takenDate: Date,
    takenBy: String,
    afisNumber: String // Automated Fingerprint Identification System number
  },
  
  // Release Information
  releaseInfo: {
    releaseDate: Date,
    releaseTime: String,
    releaseType: { type: String, enum: ['Bail', 'Time Served', 'Charges Dropped', 'Transfer', 'Court Order', 'Escape'] },
    releasedTo: String, // Person or institution
    releasingOfficer: String,
    releasingOfficerBadge: String,
    conditions: [String] // Release conditions
  },
  
  // Administrative
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lastModifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: [{ 
    date: { type: Date, default: Date.now },
    officer: String,
    note: String 
  }],
  
  // Audit Trail
  auditLog: [{
    action: String, // 'created', 'updated', 'viewed', 'released', etc.
    performedBy: String,
    timestamp: { type: Date, default: Date.now },
    details: String
  }]
}, {
  timestamps: true,
  collection: 'custodial_records'
});

// Create auto-increment for record number
custodialRecordSchema.pre('save', async function(next) {
  if (this.isNew && !this.recordNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('CustodialRecord').countDocuments();
    this.recordNumber = `CR-${year}-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Create and export models
export const User = mongoose.model('User', userSchema);
export const OBEntry = mongoose.model('OBEntry', obEntrySchema);
export const Evidence = mongoose.model('Evidence', evidenceSchema);
export const Report = mongoose.model('Report', reportSchema);
export const LicensePlate = mongoose.model('LicensePlate', licensePlateSchema);
export const CustodialRecord = mongoose.model('CustodialRecord', custodialRecordSchema);

// Keep Inmate model for backward compatibility (deprecated)
const inmateSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  prisonerNumber: { type: String, required: true, unique: true },
  dateOfBirth: { type: Date, default: null },
  age: { type: Number, default: null },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], default: null },
  nationality: { type: String, default: null },
  address: String,
  idPhoto: {
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    path: String,
    uploadedAt: Date
  },
  admissionDate: { type: Date, required: true },
  charges: [String],
  sentence: String,
  courtReference: String,
  emergencyContactName: String,
  relationship: String,
  contactPhone: String,
  contactAddress: String,
  medicalConditions: String,
  allergies: String,
  doctorNotes: String,
  behaviorReports: String,
  disciplinaryActions: String,
  privileges: String,
  status: { type: String, enum: ['Active', 'Released', 'Transferred', 'Court Appearance'], default: 'Active' },
  releaseDate: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  collection: 'inmates'
});

export const Inmate = mongoose.model('Inmate', inmateSchema);
