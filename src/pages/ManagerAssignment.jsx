import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Trash2, AlertCircle, CheckCircle } from 'lucide-react';
import { API_BASE_URL } from "../config";

const ManagerAssignment = () => {
  const [managers, setManagers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [selectedManager, setSelectedManager] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('assign');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [managersRes, employeesRes, mappingsRes] = await Promise.all([
        fetch('${API_BASE_URL}/api/admin/managers'),
        fetch('${API_BASE_URL}/api/admin/employees'),
        fetch('${API_BASE_URL}/api/admin/manemp')
      ]);

      const managersData = await managersRes.json();
      const employeesData = await employeesRes.json();
      const mappingsData = await mappingsRes.json();

      setManagers(managersData);
      setEmployees(employeesData);
      setMappings(mappingsData);
    } catch (err) {
      console.error('Error fetching data:', err);
      showMessage('error', 'Failed to load data');
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleAssign = async () => {
    if (!selectedManager || !selectedEmployee) {
      showMessage('error', 'Please select both manager and employee');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('${API_BASE_URL}/api/admin/manemp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          managerEmail: selectedManager,
          employeeEmail: selectedEmployee
        })
      });

      const data = await res.json();

      if (res.ok) {
        showMessage('success', 'Employee assigned successfully');
        setSelectedManager('');
        setSelectedEmployee('');
        fetchData();
      } else {
        showMessage('error', data.error || 'Failed to assign employee');
      }
    } catch (err) {
      console.error('Error assigning employee:', err);
      showMessage('error', 'Failed to assign employee');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkAssign = async (managerEmail) => {
    if (!window.confirm('Assign ALL employees to this manager?')) {
      return;
    }

    try {
      const res = await fetch('${API_BASE_URL}/api/admin/manemp/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ managerEmail })
      });

      const data = await res.json();

      if (res.ok) {
        showMessage('success', data.message);
        fetchData();
      } else {
        showMessage('error', data.error || 'Failed to bulk assign');
      }
    } catch (err) {
      console.error('Error bulk assigning:', err);
      showMessage('error', 'Failed to bulk assign employees');
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm('Remove this assignment?')) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/manemp/${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        showMessage('success', 'Assignment removed successfully');
        fetchData();
      } else {
        showMessage('error', 'Failed to remove assignment');
      }
    } catch (err) {
      console.error('Error removing assignment:', err);
      showMessage('error', 'Failed to remove assignment');
    }
  };

  const getManagerEmployees = (managerEmail) => {
    return mappings.filter(m => m.managerEmail === managerEmail);
  };

  const getUnassignedEmployees = () => {
    const assignedEmails = new Set(mappings.map(m => m.employeeEmail));
    return employees.filter(emp => !assignedEmails.has(emp.email));
  };

  return (
    <div className="bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Users className="text-indigo-600" size={28} />
            <h2 className="text-2xl font-bold text-gray-800">Manager Assignments</h2>
          </div>
          <div className="flex space-x-2 text-sm">
            <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
              {managers.length} Managers
            </div>
            <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full">
              {employees.length} Employees
            </div>
            <div className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full">
              {mappings.length} Assignments
            </div>
          </div>
        </div>
      </div>

      {/* Alert Messages */}
      {message.text && (
        <div className={`mx-6 mt-4 p-4 rounded-lg flex items-start space-x-3 ${
          message.type === 'success' 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="text-green-600 flex-shrink-0" size={20} />
          ) : (
            <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
          )}
          <span className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
            {message.text}
          </span>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 px-6">
        <div className="flex space-x-4">
          <button
            onClick={() => setActiveTab('assign')}
            className={`py-3 px-4 font-medium border-b-2 transition ${
              activeTab === 'assign'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Assign Employees
          </button>
          <button
            onClick={() => setActiveTab('view')}
            className={`py-3 px-4 font-medium border-b-2 transition ${
              activeTab === 'view'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            View Assignments
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'assign' && (
          <div className="space-y-6">
            {/* Assignment Form */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 border border-indigo-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <UserPlus className="mr-2 text-indigo-600" size={20} />
                Assign Individual Employee
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Manager
                  </label>
                  <select
                    value={selectedManager}
                    onChange={(e) => setSelectedManager(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="">-- Choose Manager --</option>
                    {managers.map((manager) => (
                      <option key={manager._id} value={manager.email}>
                        {manager.name} ({manager.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Employee
                  </label>
                  <select
                    value={selectedEmployee}
                    onChange={(e) => setSelectedEmployee(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="">-- Choose Employee --</option>
                    {employees.map((employee) => (
                      <option key={employee._id} value={employee.email}>
                        {employee.name} ({employee.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={handleAssign}
                    disabled={loading}
                    className="w-full bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition flex items-center justify-center"
                  >
                    {loading ? 'Assigning...' : 'Assign Employee'}
                  </button>
                </div>
              </div>
            </div>

            {/* Unassigned Employees Alert */}
            {getUnassignedEmployees().length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertCircle className="text-yellow-600 mr-3 flex-shrink-0" size={20} />
                  <div>
                    <h4 className="font-medium text-yellow-800">
                      {getUnassignedEmployees().length} Unassigned Employee(s)
                    </h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      The following employees are not assigned to any manager:
                    </p>
                    <ul className="mt-2 text-sm text-yellow-700 list-disc list-inside">
                      {getUnassignedEmployees().map(emp => (
                        <li key={emp._id}>{emp.name} ({emp.email})</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'view' && (
          <div className="space-y-6">
            {managers.length === 0 && employees.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Users className="mx-auto mb-4 text-gray-400" size={48} />
                <p>No managers or employees found.</p>
                <p className="text-sm mt-2">Please create user accounts first.</p>
              </div>
            ) : mappings.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <AlertCircle className="mx-auto mb-4 text-gray-400" size={48} />
                <p>No assignments yet.</p>
                <p className="text-sm mt-2">Use the "Assign Employees" tab to create assignments.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {managers.map((manager) => {
                  const managerEmployees = getManagerEmployees(manager.email);
                  
                  return (
                    <div key={manager._id} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-5 py-4 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="bg-indigo-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">
                              {manager.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold text-gray-800">
                                {manager.name}
                              </h3>
                              <p className="text-sm text-gray-600">{manager.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="px-3 py-1 bg-indigo-100 text-indigo-800 text-sm rounded-full font-medium">
                              {managerEmployees.length} employee{managerEmployees.length !== 1 ? 's' : ''}
                            </span>
                            <button
                              onClick={() => handleBulkAssign(manager.email)}
                              className="px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition text-sm font-medium"
                              title="Assign all employees to this manager"
                            >
                              Assign All
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      {managerEmployees.length > 0 ? (
                        <div className="p-4 space-y-2">
                          {managerEmployees.map((mapping) => (
                            <div
                              key={mapping._id}
                              className="flex items-center justify-between bg-gray-50 hover:bg-gray-100 p-3 rounded-lg transition"
                            >
                              <div className="flex items-center space-x-3">
                                <div className="bg-green-100 text-green-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
                                  {mapping.employeeName.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <span className="font-medium text-gray-800">
                                    {mapping.employeeName}
                                  </span>
                                  <span className="text-sm text-gray-500 ml-2">
                                    ({mapping.employeeEmail})
                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={() => handleRemove(mapping._id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                title="Remove assignment"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-4 text-center text-gray-500 text-sm">
                          No employees assigned yet
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerAssignment;