// src/components/EmployeeList.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import "../scss/employeeList.scss";
import { Search, Filter, User, Mail, Phone, Crown, MoreVertical, Download, UserPlus } from "lucide-react";

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [sortConfig, setSortConfig] = useState({ key: "name", direction: "ascending" });

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:3000/api/users/all-employees", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setEmployees(res.data.employees || []);
        setFilteredEmployees(res.data.employees || []);
      } catch (error) {
        console.error("Error fetching employees:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  useEffect(() => {
    let filtered = employees.filter(employee => {
      const matchesSearch = employee.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           employee.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           employee.mobile?.includes(searchTerm);
      
      const matchesType = selectedType === "all" || employee.userType === selectedType;
      const matchesStatus = selectedStatus === "all" || 
                           (selectedStatus === "manager" && employee.isManager) ||
                           (selectedStatus === "employee" && !employee.isManager);
      
      return matchesSearch && matchesType && matchesStatus;
    });

    // Apply sorting
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredEmployees(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedType, selectedStatus, employees, sortConfig]);

  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'inactive': return '#ef4444';
      case 'on-leave': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'admin': return '#8b5cf6';
      case 'manager': return '#3b82f6';
      case 'supervisor': return '#10b981';
      default: return '#6b7280';
    }
  };

  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredEmployees.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading employees...</p>
      </div>
    );
  }

  return (
    <div className="employee-management">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Employee Management</h1>
          <p className="subtitle">Manage your team members and their details</p>
        </div>
        <div className="header-right">
          <div className="stats-card">
            <div className="stat-item">
              <span className="stat-label">Total Employees</span>
              <span className="stat-value">{employees.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Managers</span>
              <span className="stat-value">
                {employees.filter(e => e.isManager).length}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="controls-section">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search employees by name, email or mobile..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-controls">
          <div className="filter-group">
            <Filter size={18} />
            <select 
              value={selectedType} 
              onChange={(e) => setSelectedType(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Types</option>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="employee">Employee</option>
              <option value="supervisor">Supervisor</option>
            </select>
          </div>

          <div className="filter-group">
            <select 
              value={selectedStatus} 
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="manager">Managers</option>
              <option value="employee">Employees</option>
            </select>
          </div>

          <button className="btn-primary">
            <UserPlus size={18} />
            Add Employee
          </button>

          <button className="btn-secondary">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {employees.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <User size={48} />
          </div>
          <h3>No Employees Found</h3>
          <p>Add your first employee to get started</p>
          <button className="btn-primary">
            <UserPlus size={18} />
            Add Employee
          </button>
        </div>
      ) : (
        <>
          <div className="employee-grid">
            {currentItems.map((emp) => (
              <div className="employee-card" key={emp.id}>
                <div className="card-header">
                  <div className="employee-avatar">
                    <div className="avatar-initials">
                      {emp.name?.charAt(0) || 'U'}
                    </div>
                    {emp.isManager && (
                      <div className="manager-badge" title="Manager">
                        <Crown size={14} />
                      </div>
                    )}
                  </div>
                  <div className="employee-info">
                    <h3>{emp.name}</h3>
                    <p className="employee-id">ID: {emp.id}</p>
                  </div>
                  <button className="more-btn">
                    <MoreVertical size={20} />
                  </button>
                </div>

                <div className="card-content">
                  <div className="contact-info">
                    <div className="contact-item">
                      <Mail size={16} />
                      <span>{emp.email}</span>
                    </div>
                    {emp.mobile && (
                      <div className="contact-item">
                        <Phone size={16} />
                        <span>{emp.mobile}</span>
                      </div>
                    )}
                  </div>

                  <div className="details-grid">
                    <div className="detail-item">
                      <span className="detail-label">User Type</span>
                      <span 
                        className="detail-value type-badge"
                        style={{ backgroundColor: getTypeColor(emp.userType) }}
                      >
                        {emp.userType || 'Employee'}
                      </span>
                    </div>
                    
                    {emp.department && (
                      <div className="detail-item">
                        <span className="detail-label">Department</span>
                        <span className="detail-value">{emp.department}</span>
                      </div>
                    )}

                    {emp.joinedDate && (
                      <div className="detail-item">
                        <span className="detail-label">Joined</span>
                        <span className="detail-value">{formatDate(emp.joinedDate)}</span>
                      </div>
                    )}

                    <div className="detail-item">
                      <span className="detail-label">Role</span>
                      <span className="detail-value">
                        {emp.isManager ? 'Manager' : 'Team Member'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="card-actions">
                  <button className="action-btn view-btn">View Profile</button>
                  <button className="action-btn message-btn">Message</button>
                </div>
              </div>
            ))}
          </div>

          {filteredEmployees.length > itemsPerPage && (
            <div className="pagination">
              <button 
                className="pagination-btn"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              
              <div className="page-numbers">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      className={`page-btn ${currentPage === pageNum ? 'active' : ''}`}
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button 
                className="pagination-btn"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}

          <div className="summary-footer">
            <p>
              Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredEmployees.length)} 
              of {filteredEmployees.length} employees
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default EmployeeList;