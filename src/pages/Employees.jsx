import React, {
  useState,
} from 'react';

import {
  Plus,
  Edit2,
  Mail,
  ShieldAlert,
} from 'lucide-react';

import {
  useApp,
} from '../context/AppContext';

import {
  useAuth,
} from '../context/AuthContext';

import Button from '../components/layout/Button';

import Avatar from '../components/layout/Avatar';

import EmployeeModal from '../components/modals/EmployeeModal';

import ConfirmDialog from '../components/layout/ConfirmDialog';


export const Employees = () => {

  const {
    members,
    deactivateEmployee,
  } = useApp();


  const {
    currentUser,
    isAdmin,
  } = useAuth();


  const [
    isModalOpen,
    setIsModalOpen,
  ] = useState(false);


  const [
    editingEmployee,
    setEditingEmployee,
  ] = useState(null);


  const [
    isDeactivateOpen,
    setIsDeactivateOpen,
  ] = useState(false);


  const [
    employeeToDeactivate,
    setEmployeeToDeactivate,
  ] = useState(null);


  // ==========================================================
  // ONLY SHOW CURRENT PROJECT MANAGER'S EMPLOYEES
  // ==========================================================

  const myEmployees =
    members.filter(
      (member) => {

        // Never show Project Managers
        if (
          member.role !== 'employee'
        ) {
          return false;
        }


        // Only employees assigned to this manager
        return (
          member.managerId ===
          currentUser?.id
        );

      }
    );


  // ==========================================================
  // EDIT
  // ==========================================================

  const handleEdit = (
    e,
    employee
  ) => {

    e.stopPropagation();

    setEditingEmployee(
      employee
    );

    setIsModalOpen(true);

  };


  // ==========================================================
  // DEACTIVATE
  // ==========================================================

  const handleDeactivateClick = (
    e,
    employee
  ) => {

    e.stopPropagation();

    setEmployeeToDeactivate(
      employee
    );

    setIsDeactivateOpen(true);

  };


  // ==========================================================
  // SECURITY
  // ==========================================================

  if (!isAdmin) {

    return (

      <div className="p-8 text-center">

        <h2 className="text-xl font-bold text-text-primary">

          Access Denied

        </h2>

        <p className="text-sm text-text-secondary mt-2">

          Only Project Managers can manage team members.

        </p>

      </div>

    );

  }


  // ==========================================================
  // RENDER
  // ==========================================================

  return (

    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex items-center justify-between">

        <div>

          <h1 className="text-2xl font-bold text-text-primary tracking-tight">

            Team Members

          </h1>

          <p className="text-sm text-text-secondary mt-1">

            Manage employees assigned to your team.

          </p>

        </div>


        <Button

          variant="primary"

          icon={Plus}

          onClick={() => {

            setEditingEmployee(null);

            setIsModalOpen(true);

          }}

        >

          Add Employee

        </Button>

      </div>


      {/* EMPLOYEE TABLE */}

      <div className="bg-card border border-border rounded-2xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm text-text-secondary">

            <thead className="text-xs text-text-muted uppercase bg-sidebar border-b border-border">

              <tr>

                <th className="px-6 py-4 font-semibold">
                  Employee
                </th>

                <th className="px-6 py-4 font-semibold">
                  Department
                </th>

                <th className="px-6 py-4 font-semibold">
                  Status
                </th>

                <th className="px-6 py-4 font-semibold text-right">
                  Actions
                </th>

              </tr>

            </thead>


            <tbody className="divide-y divide-border/50">

              {myEmployees.length === 0 ? (

                <tr>

                  <td
                    colSpan="4"
                    className="px-6 py-12 text-center"
                  >

                    <p className="text-sm font-semibold text-text-primary">

                      No employees assigned yet

                    </p>

                    <p className="text-xs text-text-muted mt-1">

                      Click "Add Employee" and enter the employee's unique username.

                    </p>

                  </td>

                </tr>

              ) : (

                myEmployees.map(
                  (member) => (

                    <tr
                      key={member.id}
                      className={`hover:bg-cardHover transition-colors ${
                        member.isActive === false
                          ? 'opacity-50'
                          : ''
                      }`}
                    >

                      {/* EMPLOYEE */}

                      <td className="px-6 py-4">

                        <div className="flex items-center gap-3">

                          <Avatar
                            src={member.avatar}
                            name={member.name}
                          />


                          <div>

                            <div className="font-semibold text-text-primary">

                              {member.name}

                            </div>


                            <div className="text-xs text-text-muted flex items-center gap-1 mt-0.5">

                              <Mail className="w-3 h-3" />

                              {member.email}

                            </div>


                            {member.username && (

                              <div className="text-xs text-purple mt-0.5">

                                @{member.username}

                              </div>

                            )}

                          </div>

                        </div>

                      </td>


                      {/* DEPARTMENT */}

                      <td className="px-6 py-4">

                        <span className="text-text-primary">

                          {member.department ||
                            'N/A'}

                        </span>


                        <div className="text-xs text-text-muted">

                          {member.jobTitle}

                        </div>

                      </td>


                      {/* STATUS */}

                      <td className="px-6 py-4">

                        <div className="flex items-center gap-1.5">

                          <div
                            className={`w-2 h-2 rounded-full ${
                              member.isActive === false
                                ? 'bg-danger'
                                : member.status === 'Online'
                                ? 'bg-success'
                                : 'bg-warning'
                            }`}
                          />


                          <span>

                            {member.isActive === false
                              ? 'Deactivated'
                              : member.status}

                          </span>

                        </div>

                      </td>


                      {/* ACTIONS */}

                      <td className="px-6 py-4 text-right">

                        <div className="flex items-center justify-end gap-2">

                          <button

                            onClick={(e) =>
                              handleEdit(
                                e,
                                member
                              )
                            }

                            className="p-1.5 text-text-muted hover:text-purple rounded-lg transition-colors"

                          >

                            <Edit2 className="w-4 h-4" />

                          </button>


                          {member.isActive !== false && (

                            <button

                              onClick={(e) =>
                                handleDeactivateClick(
                                  e,
                                  member
                                )
                              }

                              className="p-1.5 text-text-muted hover:text-danger rounded-lg transition-colors"

                            >

                              <ShieldAlert className="w-4 h-4" />

                            </button>

                          )}

                        </div>

                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* ADD / EDIT MODAL */}

      <EmployeeModal

        isOpen={isModalOpen}

        onClose={() => {

          setIsModalOpen(false);

          setEditingEmployee(null);

        }}

        employee={editingEmployee}

      />


      {/* DEACTIVATE */}

      <ConfirmDialog

        isOpen={isDeactivateOpen}

        onClose={() =>
          setIsDeactivateOpen(false)
        }

        onConfirm={() => {

          if (
            employeeToDeactivate
          ) {

            deactivateEmployee(
              employeeToDeactivate.id
            );

          }

          setIsDeactivateOpen(false);

          setEmployeeToDeactivate(null);

        }}

        title="Deactivate Employee"

        message={`Are you sure you want to deactivate ${employeeToDeactivate?.name}? They will lose access to the workspace immediately.`}

        confirmLabel="Deactivate"

        variant="danger"

      />

    </div>

  );

};


export default Employees;