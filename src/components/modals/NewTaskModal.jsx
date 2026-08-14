import React, { useEffect, useState } from 'react';
import Modal from '../layout/Modal';
import Button from '../layout/Button';

import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';


export const NewTaskModal = ({
  isOpen,
  onClose,
  initialDueDate = null
}) => {

  const {
    addTask,
    projects,
    selectedProjectId,
    activeEmployees,
    getProjectsForUser
  } = useApp();


  const {
    currentUser,
    isAdmin,
    isEmployee
  } = useAuth();


  // ---------------------------------------------------------
  // FORM STATE
  // ---------------------------------------------------------

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('To Do');
  const [tag, setTag] = useState('Frontend');
  const [dueDate, setDueDate] = useState(
    initialDueDate || ''
  );

  const [projectId, setProjectId] = useState(
    selectedProjectId || ''
  );

  const [assigneeId, setAssigneeId] = useState('');


  // ---------------------------------------------------------
  // EMPLOYEE PROJECTS
  // ---------------------------------------------------------

  const availableProjects = isAdmin
    ? projects
    : getProjectsForUser(currentUser?.id);


  // ---------------------------------------------------------
  // UPDATE DATE WHEN OPENED FROM CALENDAR
  // ---------------------------------------------------------

  useEffect(() => {

    if (isOpen && initialDueDate) {
      setDueDate(initialDueDate);
    }

  }, [isOpen, initialDueDate]);


  // ---------------------------------------------------------
  // UPDATE PROJECT WHEN SELECTED PROJECT CHANGES
  // ---------------------------------------------------------

  useEffect(() => {

    if (!projectId && selectedProjectId) {
      setProjectId(selectedProjectId);
    }

  }, [selectedProjectId, projectId]);


  // ---------------------------------------------------------
  // EMPLOYEE AUTO ASSIGNMENT
  // ---------------------------------------------------------

  useEffect(() => {

    if (isEmployee && currentUser?.id) {
      setAssigneeId(currentUser.id);
    }

  }, [isEmployee, currentUser]);


  // ---------------------------------------------------------
  // CLOSE
  // ---------------------------------------------------------

  if (!isOpen) return null;


  // ---------------------------------------------------------
  // SUBMIT
  // ---------------------------------------------------------

  const handleSubmit = (e) => {

    e.preventDefault();


    if (!title.trim()) {
      return;
    }


    // Employee must be assigned to themselves.
    // Admin can choose another employee.
    const finalAssigneeId = isEmployee
      ? currentUser?.id
      : (assigneeId || undefined);


    addTask({

      title: title.trim(),

      description: description.trim(),

      priority,

      status,

      tag: tag.trim(),

      dueDate,

      projectId,

      assigneeId: finalAssigneeId

    });


    // -------------------------------------------------------
    // RESET FORM
    // -------------------------------------------------------

    setTitle('');
    setDescription('');
    setPriority('Medium');
    setStatus('To Do');
    setTag('Frontend');
    setDueDate('');
    setAssigneeId('');


    // Restore selected project
    setProjectId(selectedProjectId || '');


    onClose();
  };


  return (

    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Task"
    >

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >


        {/* =================================================
            TASK TITLE
            ================================================= */}

        <div>

          <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
            Task Title *
          </label>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Design Homepage Wireframes"
            className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"
          />

        </div>


        {/* =================================================
            DESCRIPTION
            ================================================= */}

        <div>

          <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
            Description
          </label>

          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe key acceptance criteria..."
            className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple resize-none"
          />

        </div>


        {/* =================================================
            PROJECT + ASSIGNEE
            ================================================= */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">


          {/* PROJECT */}

          <div>

            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Project
            </label>

            {availableProjects.length > 0 ? (

              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
              >

                {availableProjects.map((project) => (

                  <option
                    key={project.id}
                    value={project.id}
                    className="bg-sidebar"
                  >
                    {project.name}
                  </option>

                ))}

              </select>

            ) : (

              <div className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-muted">
                No available projects
              </div>

            )}

          </div>


          {/* ASSIGNEE */}

          <div>

            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Assign To
            </label>


            {isEmployee ? (

              <div className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary">

                {currentUser?.name || 'Current User'}

              </div>

            ) : (

              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
              >

                <option
                  value=""
                  className="bg-sidebar"
                >
                  Unassigned
                </option>


                {activeEmployees.map((employee) => (

                  <option
                    key={employee.id}
                    value={employee.id}
                    className="bg-sidebar"
                  >
                    {employee.name}
                  </option>

                ))}

              </select>

            )}

          </div>

        </div>


        {/* =================================================
            PRIORITY + STATUS
            ================================================= */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">


          {/* PRIORITY */}

          <div>

            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Priority
            </label>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
            >

              <option value="Low">
                Low
              </option>

              <option value="Medium">
                Medium
              </option>

              <option value="High">
                High
              </option>

            </select>

          </div>


          {/* STATUS */}

          <div>

            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Status
            </label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
            >

              <option value="To Do">
                To Do
              </option>

              <option value="In Progress">
                In Progress
              </option>

              <option value="Done">
                Done
              </option>

            </select>

          </div>

        </div>


        {/* =================================================
            TAG + DUE DATE
            ================================================= */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">


          {/* TAG */}

          <div>

            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Tag / Label
            </label>

            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="UI/UX, Frontend, Backend"
              className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"
            />

          </div>


          {/* DUE DATE */}

          <div>

            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Due Date
            </label>

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
            />

          </div>

        </div>


        {/* =================================================
            FOOTER
            ================================================= */}

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">

          <Button
            variant="ghost"
            onClick={onClose}
          >
            Cancel
          </Button>


          <Button
            type="submit"
            variant="primary"
          >
            Create Task
          </Button>

        </div>

      </form>

    </Modal>

  );
};


export default NewTaskModal;