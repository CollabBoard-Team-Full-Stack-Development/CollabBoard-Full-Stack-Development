import React, { useState, useEffect } from 'react';
import Modal from '../layout/Modal';
import Button from '../layout/Button';
import { useApp } from '../../context/AppContext';

const EmployeeModal = ({ isOpen, onClose, employee = null }) => {
  const {
    findEmployeeByUsername,
    addEmployeeToTeam,
    updateEmployee,
  } = useApp();

  const isEditing = !!employee;

  // ---------------------------------------------------------
  // EDIT EMPLOYEE STATE
  // ---------------------------------------------------------
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [bio, setBio] = useState('');

  // ---------------------------------------------------------
  // ADD EMPLOYEE TO TEAM STATE
  // ---------------------------------------------------------
  const [foundEmployee, setFoundEmployee] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // ---------------------------------------------------------
  // RESET / LOAD EMPLOYEE DATA
  // ---------------------------------------------------------
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (employee) {
      // Editing existing employee
      setName(employee.name || '');
      setUsername(employee.username || '');
      setJobTitle(employee.jobTitle || '');
      setDepartment(employee.department || '');
      setBio(employee.bio || '');

      setFoundEmployee(null);
      setSearchError('');
    } else {
      // Adding employee to team
      setName('');
      setUsername('');
      setJobTitle('');
      setDepartment('');
      setBio('');

      setFoundEmployee(null);
      setSearchError('');
    }
  }, [employee, isOpen]);

  // ---------------------------------------------------------
  // SEARCH EMPLOYEE BY USERNAME
  // ---------------------------------------------------------
  const handleSearchEmployee = () => {
    const cleanUsername = username
      .trim()
      .replace(/^@/, '')
      .toLowerCase();

    if (!cleanUsername) {
      setSearchError('Please enter an employee username.');
      setFoundEmployee(null);
      return;
    }

    setIsSearching(true);
    setSearchError('');
    setFoundEmployee(null);

    try {
      const employeeResult =
        findEmployeeByUsername(cleanUsername);

      if (!employeeResult) {
        setSearchError(
          `No employee found with username "@${cleanUsername}".`
        );
        setFoundEmployee(null);
        return;
      }

      // Make sure the account is actually an employee
      if (employeeResult.role !== 'employee') {
        setSearchError(
          'This username does not belong to an employee account.'
        );
        setFoundEmployee(null);
        return;
      }

      // Employee must be active
      if (employeeResult.isActive === false) {
        setSearchError(
          'This employee account is currently inactive.'
        );
        setFoundEmployee(null);
        return;
      }

      setFoundEmployee(employeeResult);
    } catch (error) {
      console.error('Employee search error:', error);

      setSearchError(
        'Unable to search for the employee. Please try again.'
      );

      setFoundEmployee(null);
    } finally {
      setIsSearching(false);
    }
  };

  // ---------------------------------------------------------
  // FORM SUBMIT
  // ---------------------------------------------------------
  const handleSubmit = (e) => {
    e.preventDefault();

    // =======================================================
    // EDIT EXISTING EMPLOYEE
    // =======================================================
    if (isEditing) {
      if (!name.trim()) {
        return;
      }

      const data = {
        name: name.trim(),
        username: employee.username,
        jobTitle: jobTitle.trim(),
        department: department.trim(),
        bio: bio.trim(),
      };

      updateEmployee(employee.id, data);

      onClose();
      return;
    }

    // =======================================================
    // ADD EXISTING EMPLOYEE TO TEAM
    // =======================================================
    if (!foundEmployee) {
      setSearchError(
        'Please search for an employee first.'
      );
      return;
    }

    try {
      const result = addEmployeeToTeam(
        foundEmployee.id
      );

      if (result && result.success === false) {
        setSearchError(
          result.message ||
          'Unable to add this employee to your team.'
        );

        return;
      }

      // Successfully added
      onClose();

    } catch (error) {
      console.error(
        'Error adding employee to team:',
        error
      );

      setSearchError(
        'Unable to add the employee to your team. Please try again.'
      );
    }
  };

  // ---------------------------------------------------------
  // CLOSE MODAL
  // ---------------------------------------------------------
  const handleClose = () => {
    setUsername('');
    setFoundEmployee(null);
    setSearchError('');
    setIsSearching(false);

    onClose();
  };

  // ---------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------
  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        isEditing
          ? 'Edit Employee'
          : 'Add Employee to Team'
      }
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >

        {/* =================================================
            ADD EMPLOYEE TO TEAM
            ================================================= */}
        {!isEditing ? (
          <>
            {/* Username */}
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
                Employee Username *
              </label>

              <div className="flex gap-2">

                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setFoundEmployee(null);
                    setSearchError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSearchEmployee();
                    }
                  }}
                  placeholder="@johnsmith24"
                  className="flex-1 min-w-0 px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"
                />

                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleSearchEmployee}
                  disabled={isSearching}
                >
                  {isSearching
                    ? 'Searching...'
                    : 'Search'}
                </Button>

              </div>

              <p className="text-[10px] text-text-muted mt-1">
                Enter the unique username provided by
                the employee.
              </p>
            </div>


            {/* Search Error */}
            {searchError && (
              <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/10">
                <p className="text-sm text-red-400">
                  {searchError}
                </p>
              </div>
            )}


            {/* =================================================
                EMPLOYEE FOUND
                ================================================= */}
            {foundEmployee && (
              <div className="p-4 rounded-xl border border-purple/30 bg-purple/5">

                <div className="flex items-start justify-between gap-3 mb-3">

                  <div>
                    <p className="text-xs font-semibold text-text-secondary uppercase">
                      Employee Found
                    </p>

                    <p className="text-base font-semibold text-text-primary mt-1">
                      {foundEmployee.name}
                    </p>

                    <p className="text-xs text-text-secondary mt-0.5">
                      @{foundEmployee.username}
                    </p>
                  </div>

                  {foundEmployee.avatar && (
                    <img
                      src={foundEmployee.avatar}
                      alt={foundEmployee.name}
                      className="w-10 h-10 rounded-full object-cover border border-border"
                    />
                  )}

                </div>


                <div className="space-y-2">

                  {foundEmployee.email && (
                    <div>
                      <p className="text-[10px] uppercase font-semibold text-text-muted">
                        Email
                      </p>

                      <p className="text-sm text-text-secondary">
                        {foundEmployee.email}
                      </p>
                    </div>
                  )}


                  {foundEmployee.jobTitle && (
                    <div>
                      <p className="text-[10px] uppercase font-semibold text-text-muted">
                        Job Title
                      </p>

                      <p className="text-sm text-text-secondary">
                        {foundEmployee.jobTitle}
                      </p>
                    </div>
                  )}


                  {foundEmployee.department && (
                    <div>
                      <p className="text-[10px] uppercase font-semibold text-text-muted">
                        Department
                      </p>

                      <p className="text-sm text-text-secondary">
                        {foundEmployee.department}
                      </p>
                    </div>
                  )}

                </div>

              </div>
            )}

          </>
        ) : (

          /* =================================================
             EDIT EXISTING EMPLOYEE
             ================================================= */
          <>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
                Full Name *
              </label>

              <input
                type="text"
                required
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                placeholder="e.g. John Smith"
                className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"
              />
            </div>


            {/* Username */}
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
                Username
              </label>

              <input
                type="text"
                value={
                  username
                    ? `@${username.replace(/^@/, '')}`
                    : ''
                }
                disabled
                className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-muted opacity-70 cursor-not-allowed"
              />

              <p className="text-[10px] text-text-muted mt-1">
                Employee usernames cannot be changed by
                the Project Manager.
              </p>
            </div>


            {/* Job Title */}
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
                Job Title
              </label>

              <input
                type="text"
                value={jobTitle}
                onChange={(e) =>
                  setJobTitle(e.target.value)
                }
                placeholder="e.g. Frontend Developer"
                className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"
              />
            </div>


            {/* Department */}
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
                Department
              </label>

              <input
                type="text"
                value={department}
                onChange={(e) =>
                  setDepartment(e.target.value)
                }
                placeholder="e.g. Engineering"
                className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"
              />
            </div>



            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
                Bio
              </label>

              <textarea
                rows={3}
                value={bio}
                onChange={(e) =>
                  setBio(e.target.value)
                }
                placeholder="Brief description..."
                className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple resize-none"
              />
            </div>

          </>
        )}


        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">

          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="primary"
            disabled={
              !isEditing && !foundEmployee
            }
          >
            {isEditing
              ? 'Save Changes'
              : 'Add to Team'}
          </Button>

        </div>

      </form>
    </Modal>
  );
};

export default EmployeeModal;