
import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Plus,
  Users,
  FileText,
  Shield,
  TrendingUp,
  Activity,
  Search,
  Bell,
  BarChart3
} from 'lucide-react';
import './Dashboard.css';

const Dashboard = ({ onLicensePlateClick, setActiveSection }) => {
  const [stats, setStats] = useState([
    { 
      title: 'OB Entries', 
      value: '0', 
      change: 'Loading...', 
      color: 'orange', 
      icon: FileText, 
      onClick: () => setActiveSection?.('occurrence-book'),
      trend: 'up'
    },
    { 
      title: 'Active Records', 
      value: '0', 
      change: 'Loading...', 
      color: 'blue', 
      icon: Clock, 
      onClick: () => setActiveSection?.('custodial-records'),
      trend: 'up'
    },
    { 
      title: 'Evidence Items', 
      value: '0', 
      change: 'Loading...', 
      color: 'green', 
      icon: CheckCircle, 
      onClick: () => setActiveSection?.('evidence'),
      trend: 'up'
    },
    { 
      title: 'Priority Reports', 
      value: '0', 
      change: 'Loading...', 
      color: 'red', 
      icon: AlertTriangle, 
      onClick: () => setActiveSection?.('reports'),
      trend: 'up'
    }
  ]);

  const [recentUpdates, setRecentUpdates] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch OB entries
      const obResponse = await fetch('/api/ob-entries', {
        credentials: 'include'
      });
      const obEntries = obResponse.ok ? await obResponse.json() : [];

      // Fetch evidence
      const evidenceResponse = await fetch('/api/evidence', {
        credentials: 'include'
      });
      const evidence = evidenceResponse.ok ? await evidenceResponse.json() : [];

      // Fetch reports
      const reportsResponse = await fetch('/api/reports', {
        credentials: 'include'
      });
      const reports = reportsResponse.ok ? await reportsResponse.json() : [];

      // Fetch inmates (custodial records)
      const inmatesResponse = await fetch('/api/inmates', {
        credentials: 'include'
      });
      const inmates = inmatesResponse.ok ? await inmatesResponse.json() : [];

      // Update stats with real data
      setStats([
        { 
          title: 'OB Entries', 
          value: obEntries.length.toString(), 
          change: `${obEntries.length} total entries`, 
          color: 'orange', 
          icon: FileText, 
          onClick: () => setActiveSection?.('occurrence-book'),
          trend: 'up'
        },
        { 
          title: 'Active Records', 
          value: inmates.filter(i => i.status === 'Active').length.toString(), 
          change: `${inmates.length} total inmates`, 
          color: 'blue', 
          icon: Clock, 
          onClick: () => setActiveSection?.('custodial-records'),
          trend: 'up'
        },
        { 
          title: 'Evidence Items', 
          value: evidence.length.toString(), 
          change: `${evidence.length} total items`, 
          color: 'green', 
          icon: CheckCircle, 
          onClick: () => setActiveSection?.('evidence'),
          trend: 'up'
        },
        { 
          title: 'Priority Reports', 
          value: reports.filter(r => r.priority === 'HIGH').length.toString(), 
          change: `${reports.length} total reports`, 
          color: 'red', 
          icon: AlertTriangle, 
          onClick: () => setActiveSection?.('reports'),
          trend: 'up'
        }
      ]);

      // Create recent updates from OB entries
      const recentOBUpdates = obEntries.slice(0, 5).map(entry => ({
        id: entry._id,
        time: new Date(entry.createdAt || entry.dateTime).toLocaleString(),
        officer: entry.recordingOfficer || 'Unknown Officer',
        caseId: entry.obNumber || 'N/A',
        description: entry.incidentType || entry.incidentDescription || 'No description',
        priority: entry.incidentSeverity || 'MEDIUM',
        status: entry.status || 'Active'
      }));

      setRecentUpdates(recentOBUpdates);

    } catch (error) {
      console.error('❌ Error fetching dashboard data:', error);
    }
  };

  const quickActions = [
    { 
      title: 'Add OB Entry', 
      subtitle: 'Create occurrence book entry', 
      icon: Plus, 
      color: 'blue', 
      onClick: () => setActiveSection?.('occurrence-book') 
    },
    { 
      title: 'Custodial Records', 
      subtitle: '3 pending entries', 
      icon: Users, 
      color: 'red', 
      onClick: () => setActiveSection?.('custodial-records') 
    },
    { 
      title: 'Geofile Access', 
      subtitle: 'Location tracking', 
      icon: Shield, 
      color: 'green', 
      onClick: () => setActiveSection?.('geofiles') 
    },
    { 
      title: 'License Plate', 
      subtitle: 'Vehicle lookup', 
      icon: Search, 
      color: 'purple', 
      onClick: onLicensePlateClick 
    },
    { 
      title: 'Evidence Log', 
      subtitle: 'Upload evidence', 
      icon: TrendingUp, 
      color: 'teal', 
      onClick: () => setActiveSection?.('evidence') 
    },
    { 
      title: 'Generate Report', 
      subtitle: 'Create report', 
      icon: BarChart3, 
      color: 'indigo', 
      onClick: () => setActiveSection?.('reports') 
    }
  ];

  

  const formatDateTime = () => {
    const now = new Date();
    const options = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return now.toLocaleDateString('en-US', options);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Welcome Back, Officer Smith</h1>
          <p>{formatDateTime()}</p>
        </div>
        <div className="header-actions">
          <div className="notification-badge">
            <span>3</span>
          </div>
          <Activity className="header-activity-icon" size={24} color="#3498db" />
        </div>
      </div>

      <div className="dashboard-content">
        <section className="stats-section">
          <h2>System Overview</h2>
          <div className="stats-grid">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <div 
                  key={index} 
                  className={`stat-card ${stat.color}`}
                  onClick={stat.onClick}
                  style={{ cursor: stat.onClick ? 'pointer' : 'default' }}
                  data-testid={`stat-card-${stat.title.toLowerCase().replace(' ', '-')}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${stat.title}: ${stat.value}, ${stat.change}`}
                >
                  <div className="stat-header">
                    <IconComponent className="stat-icon" />
                    <span className="stat-value">{stat.value}</span>
                  </div>
                  <div className="stat-info">
                    <h3>{stat.title}</h3>
                    <p>{stat.change}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="actions-section">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            {quickActions.map((action, index) => {
              const IconComponent = action.icon;
              return (
                <div 
                  key={index} 
                  className={`action-card ${action.color}`}
                  onClick={action.onClick}
                  style={{ cursor: action.onClick ? 'pointer' : 'default' }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${action.title}: ${action.subtitle}`}
                >
                  <IconComponent className="action-icon" />
                  <div className="action-info">
                    <h3>{action.title}</h3>
                    <p>{action.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="updates-section">
          <h2>Recent Activity</h2>
          <div className="table-container">
            <table className="updates-table">
              <thead>
                <tr>
                  <th>Entry ID</th>
                  <th>Date & Time</th>
                  <th>Officer</th>
                  <th>Case ID</th>
                  <th>Description</th>
                  <th>Priority</th>
                </tr>
              </thead>
              <tbody>
                {recentUpdates.map((update) => (
                  <tr key={update.id}>
                    <td>
                      <span className="entry-id">{update.id}</span>
                    </td>
                    <td>{update.time}</td>
                    <td>
                      <span className="officer-name">{update.officer}</span>
                    </td>
                    <td>
                      <span className="case-link">{update.caseId}</span>
                    </td>
                    <td>{update.description}</td>
                    <td>
                      <span className={`priority ${update.priority.toLowerCase()}`}>
                        {update.priority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
