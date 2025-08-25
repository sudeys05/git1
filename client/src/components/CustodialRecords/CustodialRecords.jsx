
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  Eye,
  Save, 
  X,
  ChevronDown,
  ChevronUp,
  User,
  FileText,
  Heart,
  Shield,
  Calendar,
  Phone,
  MapPin,
  AlertTriangle,
  Camera,
  Clock,
  Home,
  Scale,
  Bookmark
} from 'lucide-react';
import './CustodialRecords.css';

const CustodialRecords = () => {
  const [records, setRecords] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(false);
  const [statistics, setStatistics] = useState({
    total: 0,
    inCustody: 0,
    releasedToday: 0,
    courtAppearances: 0
  });
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'detail'
  const [activeTab, setActiveTab] = useState('basic');

  // Form data for new/edit record
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    middleName: '',
    dateOfBirth: '',
    placeOfBirth: '',
    nationality: '',
    gender: '',
    nationalId: '',
    passportNumber: '',
    driverLicense: '',
    height: '',
    weight: '',
    eyeColor: '',
    hairColor: '',
    distinctiveMarks: '',
    currentAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    phoneNumber: '',
    emergencyContact: {
      name: '',
      relationship: '',
      phone: '',
      address: ''
    },
    admissionDate: '',
    admissionTime: '',
    arrestingOfficer: '',
    arrestingOfficerBadge: '',
    bookingOfficer: '',
    bookingOfficerBadge: '',
    charges: [{
      charge: '',
      severity: 'Misdemeanor',
      chargeCode: '',
      arrestDate: '',
      courtDate: '',
      bailAmount: '',
      status: 'Pending'
    }],
    courtInformation: {
      caseNumber: '',
      courtName: '',
      judge: '',
      prosecutor: '',
      publicDefender: '',
      nextHearingDate: '',
      nextHearingTime: ''
    },
    currentStatus: 'In Custody',
    cellAssignment: {
      block: '',
      cellNumber: '',
      cellType: 'General Population'
    },
    medicalInfo: {
      allergies: [''],
      medications: [''],
      medicalConditions: [''],
      mentalHealthStatus: '',
      specialDiet: '',
      medicalAlerts: ['']
    }
  });

  const statusOptions = [
    'In Custody', 'Released on Bail', 'Released on Own Recognizance', 
    'Transferred', 'Court Appearance', 'Medical Hold', 'Escaped', 'Deceased'
  ];

  const severityOptions = ['Misdemeanor', 'Felony', 'Infraction', 'Traffic Violation'];
  const cellTypeOptions = ['General Population', 'Solitary', 'Medical', 'Protective Custody', 'Administrative'];
  const eyeColorOptions = ['Brown', 'Blue', 'Green', 'Hazel', 'Gray', 'Black', 'Other'];
  const hairColorOptions = ['Black', 'Brown', 'Blonde', 'Red', 'Gray', 'White', 'Bald', 'Other'];

  useEffect(() => {
    fetchRecords();
    fetchStatistics();
  }, []);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      console.log('🔍 Fetching custodial records...');
      const params = new URLSearchParams();
      if (filterStatus !== 'all') params.append('status', filterStatus);
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`/api/custodial-records-v2?${params}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch records: ${response.statusText}`);
      }
      const data = await response.json();
      console.log('📊 Received custodial records:', data);
      
      setRecords(Array.isArray(data) ? data : []);
      console.log('✅ Records set in state:', Array.isArray(data) ? data.length : 0, 'records');
    } catch (error) {
      console.error('❌ Error fetching custodial records:', error);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await fetch('/api/custodial-records-v2/stats/dashboard');
      if (!response.ok) {
        throw new Error(`Failed to fetch statistics: ${response.statusText}`);
      }
      const stats = await response.json();
      setStatistics(stats);
    } catch (error) {
      console.error('❌ Error fetching statistics:', error);
    }
  };

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else if (name.startsWith('charges.')) {
      const [, index, field] = name.split('.');
      setFormData(prev => ({
        ...prev,
        charges: prev.charges.map((charge, idx) => 
          idx === parseInt(index) ? { ...charge, [field]: value } : charge
        )
      }));
    } else if (name.startsWith('medicalInfo.')) {
      const [, field, index] = name.split('.');
      if (index !== undefined) {
        setFormData(prev => ({
          ...prev,
          medicalInfo: {
            ...prev.medicalInfo,
            [field]: prev.medicalInfo[field].map((item, idx) => 
              idx === parseInt(index) ? value : item
            )
          }
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          medicalInfo: {
            ...prev.medicalInfo,
            [field]: value
          }
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  }, []);

  const addArrayItem = (path, defaultValue = '') => {
    if (path === 'charges') {
      setFormData(prev => ({
        ...prev,
        charges: [...prev.charges, {
          charge: '',
          severity: 'Misdemeanor',
          chargeCode: '',
          arrestDate: '',
          courtDate: '',
          bailAmount: '',
          status: 'Pending'
        }]
      }));
    } else if (path.startsWith('medicalInfo.')) {
      const field = path.split('.')[1];
      setFormData(prev => ({
        ...prev,
        medicalInfo: {
          ...prev.medicalInfo,
          [field]: [...prev.medicalInfo[field], defaultValue]
        }
      }));
    }
  };

  const removeArrayItem = (path, index) => {
    if (path === 'charges') {
      setFormData(prev => ({
        ...prev,
        charges: prev.charges.filter((_, idx) => idx !== index)
      }));
    } else if (path.startsWith('medicalInfo.')) {
      const field = path.split('.')[1];
      setFormData(prev => ({
        ...prev,
        medicalInfo: {
          ...prev.medicalInfo,
          [field]: prev.medicalInfo[field].filter((_, idx) => idx !== index)
        }
      }));
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      middleName: '',
      dateOfBirth: '',
      placeOfBirth: '',
      nationality: '',
      gender: '',
      nationalId: '',
      passportNumber: '',
      driverLicense: '',
      height: '',
      weight: '',
      eyeColor: '',
      hairColor: '',
      distinctiveMarks: '',
      currentAddress: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      },
      phoneNumber: '',
      emergencyContact: {
        name: '',
        relationship: '',
        phone: '',
        address: ''
      },
      admissionDate: '',
      admissionTime: '',
      arrestingOfficer: '',
      arrestingOfficerBadge: '',
      bookingOfficer: '',
      bookingOfficerBadge: '',
      charges: [{
        charge: '',
        severity: 'Misdemeanor',
        chargeCode: '',
        arrestDate: '',
        courtDate: '',
        bailAmount: '',
        status: 'Pending'
      }],
      courtInformation: {
        caseNumber: '',
        courtName: '',
        judge: '',
        prosecutor: '',
        publicDefender: '',
        nextHearingDate: '',
        nextHearingTime: ''
      },
      currentStatus: 'In Custody',
      cellAssignment: {
        block: '',
        cellNumber: '',
        cellType: 'General Population'
      },
      medicalInfo: {
        allergies: [''],
        medications: [''],
        medicalConditions: [''],
        mentalHealthStatus: '',
        specialDiet: '',
        medicalAlerts: ['']
      }
    });
    setSelectedRecord(null);
    setActiveTab('basic');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = selectedRecord ? 
        `/api/custodial-records-v2/${selectedRecord.id}` : 
        '/api/custodial-records-v2';
      const method = selectedRecord ? 'PUT' : 'POST';

      console.log('🔍 Submitting custodial record data:', formData);

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Custodial record saved successfully:', data);
      
      await fetchRecords();
      await fetchStatistics();
      setShowModal(false);
      resetForm();
      alert('Custodial record saved successfully!');
    } catch (error) {
      console.error('❌ Error saving custodial record:', error);
      alert('Error saving custodial record: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record) => {
    setSelectedRecord(record);
    setFormData({
      ...record,
      charges: record.charges || [{
        charge: '',
        severity: 'Misdemeanor',
        chargeCode: '',
        arrestDate: '',
        courtDate: '',
        bailAmount: '',
        status: 'Pending'
      }]
    });
    setShowModal(true);
  };

  const handleDelete = async (recordId) => {
    if (window.confirm('Are you sure you want to delete this custodial record?')) {
      try {
        const response = await fetch(`/api/custodial-records-v2/${recordId}`, {
          method: 'DELETE'
        });

        if (response.ok) {
          console.log('✅ Custodial record deleted successfully');
          await fetchRecords();
          await fetchStatistics();
        } else {
          console.error('❌ Failed to delete custodial record');
        }
      } catch (error) {
        console.error('❌ Error deleting custodial record:', error);
      }
    }
  };

  const filteredRecords = records.filter(record => {
    const matchesSearch = searchTerm === '' || 
      record.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.recordNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.nationalId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || record.currentStatus === filterStatus;
    return matchesSearch && matchesFilter;
  });

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchRecords();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, filterStatus]);

  const renderFormSection = (title, icon, children) => (
    <div className="form-section">
      <div className="section-header">
        {icon}
        <h3>{title}</h3>
      </div>
      <div className="section-content">
        {children}
      </div>
    </div>
  );

  const renderBasicInfoTab = () => (
    <div className="tab-content">
      {renderFormSection("Personal Information", <User className="section-icon" />, (
        <div className="form-grid">
          <div className="form-group">
            <label>First Name *</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              required
              placeholder="Enter first name"
            />
          </div>
          <div className="form-group">
            <label>Last Name *</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              required
              placeholder="Enter last name"
            />
          </div>
          <div className="form-group">
            <label>Middle Name</label>
            <input
              type="text"
              name="middleName"
              value={formData.middleName}
              onChange={handleInputChange}
              placeholder="Enter middle name"
            />
          </div>
          <div className="form-group">
            <label>Date of Birth *</label>
            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Place of Birth</label>
            <input
              type="text"
              name="placeOfBirth"
              value={formData.placeOfBirth}
              onChange={handleInputChange}
              placeholder="Enter place of birth"
            />
          </div>
          <div className="form-group">
            <label>Nationality *</label>
            <input
              type="text"
              name="nationality"
              value={formData.nationality}
              onChange={handleInputChange}
              required
              placeholder="Enter nationality"
            />
          </div>
          <div className="form-group">
            <label>Gender *</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
              required
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      ))}

      {renderFormSection("Identification Documents", <FileText className="section-icon" />, (
        <div className="form-grid">
          <div className="form-group">
            <label>National ID</label>
            <input
              type="text"
              name="nationalId"
              value={formData.nationalId}
              onChange={handleInputChange}
              placeholder="Enter national ID number"
            />
          </div>
          <div className="form-group">
            <label>Passport Number</label>
            <input
              type="text"
              name="passportNumber"
              value={formData.passportNumber}
              onChange={handleInputChange}
              placeholder="Enter passport number"
            />
          </div>
          <div className="form-group">
            <label>Driver License</label>
            <input
              type="text"
              name="driverLicense"
              value={formData.driverLicense}
              onChange={handleInputChange}
              placeholder="Enter driver license number"
            />
          </div>
        </div>
      ))}

      {renderFormSection("Physical Description", <User className="section-icon" />, (
        <div className="form-grid">
          <div className="form-group">
            <label>Height</label>
            <input
              type="text"
              name="height"
              value={formData.height}
              onChange={handleInputChange}
              placeholder="e.g., 5'10&quot; or 178cm"
            />
          </div>
          <div className="form-group">
            <label>Weight</label>
            <input
              type="text"
              name="weight"
              value={formData.weight}
              onChange={handleInputChange}
              placeholder="e.g., 70kg or 154lbs"
            />
          </div>
          <div className="form-group">
            <label>Eye Color</label>
            <select
              name="eyeColor"
              value={formData.eyeColor}
              onChange={handleInputChange}
            >
              <option value="">Select Eye Color</option>
              {eyeColorOptions.map(color => (
                <option key={color} value={color}>{color}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Hair Color</label>
            <select
              name="hairColor"
              value={formData.hairColor}
              onChange={handleInputChange}
            >
              <option value="">Select Hair Color</option>
              {hairColorOptions.map(color => (
                <option key={color} value={color}>{color}</option>
              ))}
            </select>
          </div>
          <div className="form-group full-width">
            <label>Distinctive Marks</label>
            <textarea
              name="distinctiveMarks"
              value={formData.distinctiveMarks}
              onChange={handleInputChange}
              placeholder="Scars, tattoos, birthmarks, etc."
              rows="3"
            />
          </div>
        </div>
      ))}
    </div>
  );

  const renderContactTab = () => (
    <div className="tab-content">
      {renderFormSection("Current Address", <Home className="section-icon" />, (
        <div className="form-grid">
          <div className="form-group full-width">
            <label>Street Address</label>
            <input
              type="text"
              name="currentAddress.street"
              value={formData.currentAddress.street}
              onChange={handleInputChange}
              placeholder="Enter street address"
            />
          </div>
          <div className="form-group">
            <label>City</label>
            <input
              type="text"
              name="currentAddress.city"
              value={formData.currentAddress.city}
              onChange={handleInputChange}
              placeholder="Enter city"
            />
          </div>
          <div className="form-group">
            <label>State/Province</label>
            <input
              type="text"
              name="currentAddress.state"
              value={formData.currentAddress.state}
              onChange={handleInputChange}
              placeholder="Enter state/province"
            />
          </div>
          <div className="form-group">
            <label>ZIP/Postal Code</label>
            <input
              type="text"
              name="currentAddress.zipCode"
              value={formData.currentAddress.zipCode}
              onChange={handleInputChange}
              placeholder="Enter ZIP/postal code"
            />
          </div>
          <div className="form-group">
            <label>Country</label>
            <input
              type="text"
              name="currentAddress.country"
              value={formData.currentAddress.country}
              onChange={handleInputChange}
              placeholder="Enter country"
            />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              placeholder="Enter phone number"
            />
          </div>
        </div>
      ))}

      {renderFormSection("Emergency Contact", <Phone className="section-icon" />, (
        <div className="form-grid">
          <div className="form-group">
            <label>Contact Name</label>
            <input
              type="text"
              name="emergencyContact.name"
              value={formData.emergencyContact.name}
              onChange={handleInputChange}
              placeholder="Enter contact name"
            />
          </div>
          <div className="form-group">
            <label>Relationship</label>
            <input
              type="text"
              name="emergencyContact.relationship"
              value={formData.emergencyContact.relationship}
              onChange={handleInputChange}
              placeholder="e.g., Spouse, Parent, Sibling"
            />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="emergencyContact.phone"
              value={formData.emergencyContact.phone}
              onChange={handleInputChange}
              placeholder="Enter phone number"
            />
          </div>
          <div className="form-group full-width">
            <label>Address</label>
            <textarea
              name="emergencyContact.address"
              value={formData.emergencyContact.address}
              onChange={handleInputChange}
              placeholder="Enter emergency contact address"
              rows="3"
            />
          </div>
        </div>
      ))}
    </div>
  );

  const renderCustodyTab = () => (
    <div className="tab-content">
      {renderFormSection("Admission Information", <Clock className="section-icon" />, (
        <div className="form-grid">
          <div className="form-group">
            <label>Admission Date *</label>
            <input
              type="date"
              name="admissionDate"
              value={formData.admissionDate}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Admission Time *</label>
            <input
              type="time"
              name="admissionTime"
              value={formData.admissionTime}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Arresting Officer *</label>
            <input
              type="text"
              name="arrestingOfficer"
              value={formData.arrestingOfficer}
              onChange={handleInputChange}
              required
              placeholder="Enter arresting officer name"
            />
          </div>
          <div className="form-group">
            <label>Arresting Officer Badge</label>
            <input
              type="text"
              name="arrestingOfficerBadge"
              value={formData.arrestingOfficerBadge}
              onChange={handleInputChange}
              placeholder="Enter badge number"
            />
          </div>
          <div className="form-group">
            <label>Booking Officer *</label>
            <input
              type="text"
              name="bookingOfficer"
              value={formData.bookingOfficer}
              onChange={handleInputChange}
              required
              placeholder="Enter booking officer name"
            />
          </div>
          <div className="form-group">
            <label>Booking Officer Badge</label>
            <input
              type="text"
              name="bookingOfficerBadge"
              value={formData.bookingOfficerBadge}
              onChange={handleInputChange}
              placeholder="Enter badge number"
            />
          </div>
        </div>
      ))}

      {renderFormSection("Current Status", <Shield className="section-icon" />, (
        <div className="form-grid">
          <div className="form-group">
            <label>Status *</label>
            <select
              name="currentStatus"
              value={formData.currentStatus}
              onChange={handleInputChange}
              required
            >
              {statusOptions.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Cell Block</label>
            <input
              type="text"
              name="cellAssignment.block"
              value={formData.cellAssignment.block}
              onChange={handleInputChange}
              placeholder="Enter cell block"
            />
          </div>
          <div className="form-group">
            <label>Cell Number</label>
            <input
              type="text"
              name="cellAssignment.cellNumber"
              value={formData.cellAssignment.cellNumber}
              onChange={handleInputChange}
              placeholder="Enter cell number"
            />
          </div>
          <div className="form-group">
            <label>Cell Type</label>
            <select
              name="cellAssignment.cellType"
              value={formData.cellAssignment.cellType}
              onChange={handleInputChange}
            >
              {cellTypeOptions.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
      ))}
    </div>
  );

  const renderLegalTab = () => (
    <div className="tab-content">
      {renderFormSection("Charges", <Scale className="section-icon" />, (
        <div className="charges-section">
          {formData.charges.map((charge, index) => (
            <div key={index} className="charge-item">
              <div className="charge-header">
                <h4>Charge {index + 1}</h4>
                {formData.charges.length > 1 && (
                  <button
                    type="button"
                    className="remove-charge-btn"
                    onClick={() => removeArrayItem('charges', index)}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Charge Description *</label>
                  <input
                    type="text"
                    name={`charges.${index}.charge`}
                    value={charge.charge}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter charge description"
                  />
                </div>
                <div className="form-group">
                  <label>Severity</label>
                  <select
                    name={`charges.${index}.severity`}
                    value={charge.severity}
                    onChange={handleInputChange}
                  >
                    {severityOptions.map(severity => (
                      <option key={severity} value={severity}>{severity}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Charge Code</label>
                  <input
                    type="text"
                    name={`charges.${index}.chargeCode`}
                    value={charge.chargeCode}
                    onChange={handleInputChange}
                    placeholder="Enter charge code"
                  />
                </div>
                <div className="form-group">
                  <label>Arrest Date</label>
                  <input
                    type="date"
                    name={`charges.${index}.arrestDate`}
                    value={charge.arrestDate}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Court Date</label>
                  <input
                    type="date"
                    name={`charges.${index}.courtDate`}
                    value={charge.courtDate}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Bail Amount</label>
                  <input
                    type="number"
                    name={`charges.${index}.bailAmount`}
                    value={charge.bailAmount}
                    onChange={handleInputChange}
                    placeholder="Enter bail amount"
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="add-charge-btn"
            onClick={() => addArrayItem('charges')}
          >
            <Plus size={16} />
            Add Another Charge
          </button>
        </div>
      ))}

      {renderFormSection("Court Information", <FileText className="section-icon" />, (
        <div className="form-grid">
          <div className="form-group">
            <label>Case Number</label>
            <input
              type="text"
              name="courtInformation.caseNumber"
              value={formData.courtInformation.caseNumber}
              onChange={handleInputChange}
              placeholder="Enter case number"
            />
          </div>
          <div className="form-group">
            <label>Court Name</label>
            <input
              type="text"
              name="courtInformation.courtName"
              value={formData.courtInformation.courtName}
              onChange={handleInputChange}
              placeholder="Enter court name"
            />
          </div>
          <div className="form-group">
            <label>Judge</label>
            <input
              type="text"
              name="courtInformation.judge"
              value={formData.courtInformation.judge}
              onChange={handleInputChange}
              placeholder="Enter judge name"
            />
          </div>
          <div className="form-group">
            <label>Prosecutor</label>
            <input
              type="text"
              name="courtInformation.prosecutor"
              value={formData.courtInformation.prosecutor}
              onChange={handleInputChange}
              placeholder="Enter prosecutor name"
            />
          </div>
          <div className="form-group">
            <label>Public Defender</label>
            <input
              type="text"
              name="courtInformation.publicDefender"
              value={formData.courtInformation.publicDefender}
              onChange={handleInputChange}
              placeholder="Enter public defender name"
            />
          </div>
          <div className="form-group">
            <label>Next Hearing Date</label>
            <input
              type="date"
              name="courtInformation.nextHearingDate"
              value={formData.courtInformation.nextHearingDate}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Next Hearing Time</label>
            <input
              type="time"
              name="courtInformation.nextHearingTime"
              value={formData.courtInformation.nextHearingTime}
              onChange={handleInputChange}
            />
          </div>
        </div>
      ))}
    </div>
  );

  const renderMedicalTab = () => (
    <div className="tab-content">
      {renderFormSection("Medical Information", <Heart className="section-icon" />, (
        <div className="medical-section">
          <div className="medical-array-field">
            <label>Allergies</label>
            {formData.medicalInfo.allergies.map((allergy, index) => (
              <div key={index} className="array-item">
                <input
                  type="text"
                  name={`medicalInfo.allergies.${index}`}
                  value={allergy}
                  onChange={handleInputChange}
                  placeholder="Enter allergy"
                />
                {formData.medicalInfo.allergies.length > 1 && (
                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => removeArrayItem('medicalInfo.allergies', index)}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              className="add-item-btn"
              onClick={() => addArrayItem('medicalInfo.allergies')}
            >
              <Plus size={16} />
              Add Allergy
            </button>
          </div>

          <div className="medical-array-field">
            <label>Current Medications</label>
            {formData.medicalInfo.medications.map((medication, index) => (
              <div key={index} className="array-item">
                <input
                  type="text"
                  name={`medicalInfo.medications.${index}`}
                  value={medication}
                  onChange={handleInputChange}
                  placeholder="Enter medication"
                />
                {formData.medicalInfo.medications.length > 1 && (
                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => removeArrayItem('medicalInfo.medications', index)}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              className="add-item-btn"
              onClick={() => addArrayItem('medicalInfo.medications')}
            >
              <Plus size={16} />
              Add Medication
            </button>
          </div>

          <div className="medical-array-field">
            <label>Medical Conditions</label>
            {formData.medicalInfo.medicalConditions.map((condition, index) => (
              <div key={index} className="array-item">
                <input
                  type="text"
                  name={`medicalInfo.medicalConditions.${index}`}
                  value={condition}
                  onChange={handleInputChange}
                  placeholder="Enter medical condition"
                />
                {formData.medicalInfo.medicalConditions.length > 1 && (
                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => removeArrayItem('medicalInfo.medicalConditions', index)}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              className="add-item-btn"
              onClick={() => addArrayItem('medicalInfo.medicalConditions')}
            >
              <Plus size={16} />
              Add Condition
            </button>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Mental Health Status</label>
              <textarea
                name="medicalInfo.mentalHealthStatus"
                value={formData.medicalInfo.mentalHealthStatus}
                onChange={handleInputChange}
                placeholder="Enter mental health status"
                rows="3"
              />
            </div>
            <div className="form-group">
              <label>Special Diet</label>
              <input
                type="text"
                name="medicalInfo.specialDiet"
                value={formData.medicalInfo.specialDiet}
                onChange={handleInputChange}
                placeholder="Enter special diet requirements"
              />
            </div>
          </div>

          <div className="medical-array-field">
            <label>Medical Alerts</label>
            {formData.medicalInfo.medicalAlerts.map((alert, index) => (
              <div key={index} className="array-item">
                <input
                  type="text"
                  name={`medicalInfo.medicalAlerts.${index}`}
                  value={alert}
                  onChange={handleInputChange}
                  placeholder="Enter medical alert"
                />
                {formData.medicalInfo.medicalAlerts.length > 1 && (
                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => removeArrayItem('medicalInfo.medicalAlerts', index)}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              className="add-item-btn"
              onClick={() => addArrayItem('medicalInfo.medicalAlerts')}
            >
              <Plus size={16} />
              Add Alert
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'In Custody': return 'status-active';
      case 'Released on Bail': return 'status-released';
      case 'Court Appearance': return 'status-court';
      case 'Transferred': return 'status-transferred';
      case 'Medical Hold': return 'status-medical';
      case 'Escaped': return 'status-escaped';
      case 'Deceased': return 'status-deceased';
      default: return 'status-default';
    }
  };

  const stats = [
    { title: 'Total Records', value: statistics.total.toString(), icon: Users, color: 'blue' },
    { title: 'In Custody', value: statistics.inCustody.toString(), icon: Shield, color: 'green' },
    { title: 'Released Today', value: statistics.releasedToday.toString(), icon: Calendar, color: 'orange' },
    { title: 'Court Appearances', value: statistics.courtAppearances.toString(), icon: FileText, color: 'purple' }
  ];

  return (
    <div className="custodial-records">
      <div className="custodial-header">
        <div className="header-content">
          <div className="title-section">
            <Users className="page-icon" />
            <div>
              <h1>Custodial Records</h1>
              <p>Comprehensive inmate management and tracking system</p>
            </div>
          </div>

          <div className="header-actions">
            <div className="search-container">
              <Search className="search-icon" />
              <input
                type="text"
                placeholder="Search by name, record number, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              {statusOptions.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>

            <button 
              className="add-record-btn" 
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
            >
              <Plus className="btn-icon" />
              New Record
            </button>
          </div>
        </div>
      </div>

      <div className="custodial-stats">
        {stats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <div key={index} className={`stat-card ${stat.color}`}>
              <IconComponent className="stat-icon" />
              <div className="stat-info">
                <h3>{stat.title}</h3>
                <span className="stat-value">{stat.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="custodial-content">
        <div className="records-table-container">
          <div className="table-wrapper">
            <table className="records-table">
              <thead>
                <tr>
                  <th>Record #</th>
                  <th>Name</th>
                  <th>Date of Birth</th>
                  <th>Admission Date</th>
                  <th>Primary Charge</th>
                  <th>Status</th>
                  <th>Cell Assignment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="loading-cell">Loading...</td>
                  </tr>
                ) : filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="no-data-cell">No custodial records found</td>
                  </tr>
                ) : (
                  filteredRecords.map((record) => (
                    <tr key={record.id} className="table-row">
                      <td className="record-number">{record.recordNumber}</td>
                      <td className="record-name">
                        <div className="name-cell">
                          <div className="record-avatar">
                            {record.firstName?.[0]}{record.lastName?.[0]}
                          </div>
                          <div className="name-info">
                            <span className="full-name">
                              {record.firstName} {record.lastName}
                            </span>
                            {record.middleName && (
                              <small className="middle-name">{record.middleName}</small>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{record.dateOfBirth ? new Date(record.dateOfBirth).toLocaleDateString() : 'N/A'}</td>
                      <td>{record.admissionDate ? new Date(record.admissionDate).toLocaleDateString() : 'N/A'}</td>
                      <td>
                        <div className="charges-cell">
                          {record.charges && record.charges.length > 0 ? (
                            <>
                              <span className="primary-charge">{record.charges[0].charge}</span>
                              {record.charges.length > 1 && (
                                <span className="charge-count">+{record.charges.length - 1} more</span>
                              )}
                            </>
                          ) : (
                            <span className="no-charges">No charges listed</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusBadgeClass(record.currentStatus)}`}>
                          {record.currentStatus}
                        </span>
                      </td>
                      <td>
                        {record.cellAssignment?.block && record.cellAssignment?.cellNumber ? (
                          <span className="cell-info">
                            {record.cellAssignment.block}-{record.cellAssignment.cellNumber}
                          </span>
                        ) : (
                          <span className="no-cell">Unassigned</span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="action-btn view-btn"
                            onClick={() => {
                              setSelectedRecord(record);
                              setViewMode('detail');
                            }}
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            className="action-btn edit-btn"
                            onClick={() => handleEdit(record)}
                            title="Edit Record"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            className="action-btn delete-btn"
                            onClick={() => handleDelete(record.id)}
                            title="Delete Record"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal for Add/Edit */}
      {showModal && (
        <div className="modal-overlay">
          <div className="custodial-modal">
            <div className="modal-header">
              <h2>{selectedRecord ? 'Edit Custodial Record' : 'New Custodial Record'}</h2>
              <button 
                className="close-btn"
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-tabs">
              <button 
                className={`tab-btn ${activeTab === 'basic' ? 'active' : ''}`}
                onClick={() => setActiveTab('basic')}
              >
                <User size={16} />
                Basic Info
              </button>
              <button 
                className={`tab-btn ${activeTab === 'contact' ? 'active' : ''}`}
                onClick={() => setActiveTab('contact')}
              >
                <Home size={16} />
                Contact
              </button>
              <button 
                className={`tab-btn ${activeTab === 'custody' ? 'active' : ''}`}
                onClick={() => setActiveTab('custody')}
              >
                <Shield size={16} />
                Custody
              </button>
              <button 
                className={`tab-btn ${activeTab === 'legal' ? 'active' : ''}`}
                onClick={() => setActiveTab('legal')}
              >
                <Scale size={16} />
                Legal
              </button>
              <button 
                className={`tab-btn ${activeTab === 'medical' ? 'active' : ''}`}
                onClick={() => setActiveTab('medical')}
              >
                <Heart size={16} />
                Medical
              </button>
            </div>

            <form onSubmit={handleSubmit} className="custodial-form">
              <div className="modal-content">
                {activeTab === 'basic' && renderBasicInfoTab()}
                {activeTab === 'contact' && renderContactTab()}
                {activeTab === 'custody' && renderCustodyTab()}
                {activeTab === 'legal' && renderLegalTab()}
                {activeTab === 'medical' && renderMedicalTab()}
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  className="cancel-btn"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="submit-btn"
                  disabled={loading}
                >
                  <Save size={16} />
                  {loading ? 'Saving...' : selectedRecord ? 'Update Record' : 'Create Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustodialRecords;
