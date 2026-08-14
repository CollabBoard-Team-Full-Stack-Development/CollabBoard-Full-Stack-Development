import React, { useState } from 'react';
import { Plus } from 'lucide-react';

import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

import Button from '../components/layout/Button';
import TaskCard from '../components/layout/TaskCard';
import FilterBar from '../components/layout/FilterBar';
import EmptyState from '../components/layout/EmptyState';

import TaskDetailModal from '../components/modals/TaskDetailModal';
import NewTaskModal from '../components/modals/NewTaskModal';


export const Tasks = () => {
  const {
    allTasks,
    selectedProjectId,
    isNewTaskModalOpen,
    setIsNewTaskModalOpen
  } = useApp();

  const {
    currentUser,
    isEmployee
  } = useAuth();

  const [activeFilters, setActiveFilters] = useState({
    status: '',
    priority: ''
  });

  const [selectedTask, setSelectedTask] = useState(null);


  // ---------------------------------------------------------
  // FILTER HANDLER
  // ---------------------------------------------------------

  const handleFilterChange = (key, value) => {
    setActiveFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };


  // ---------------------------------------------------------
  // FILTER TASKS BY PROJECT
  // ---------------------------------------------------------

  let filteredTasks = allTasks.filter(
    task => task.projectId === selectedProjectId
  );


  // ---------------------------------------------------------
  // EMPLOYEE:
  // ONLY SHOW THEIR ASSIGNED TASKS
  // ---------------------------------------------------------

  if (isEmployee) {
    filteredTasks = filteredTasks.filter(
      task => task.assigneeId === currentUser?.id
    );
  }


  // ---------------------------------------------------------
  // STATUS FILTER
  // ---------------------------------------------------------

  if (activeFilters.status) {
    filteredTasks = filteredTasks.filter(
      task => task.status === activeFilters.status
    );
  }


  // ---------------------------------------------------------
  // PRIORITY FILTER
  // ---------------------------------------------------------

  if (activeFilters.priority) {
    filteredTasks = filteredTasks.filter(
      task => task.priority === activeFilters.priority
    );
  }


  // ---------------------------------------------------------
  // FILTER OPTIONS
  // ---------------------------------------------------------

  const filters = [
    {
      key: 'status',
      label: 'Status',
      options: [
        {
          label: 'To Do',
          value: 'To Do'
        },
        {
          label: 'In Progress',
          value: 'In Progress'
        },
        {
          label: 'Done',
          value: 'Done'
        }
      ]
    },
    {
      key: 'priority',
      label: 'Priority',
      options: [
        {
          label: 'High',
          value: 'High'
        },
        {
          label: 'Medium',
          value: 'Medium'
        },
        {
          label: 'Low',
          value: 'Low'
        }
      ]
    }
  ];


  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">


        {/* PAGE TITLE */}
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            {isEmployee ? 'My Tasks' : 'All Tasks'}
          </h1>

          <p className="text-sm text-text-secondary mt-1">
            Manage and track your tasks across this project.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">


          {/* FILTER BAR */}
          <FilterBar
            filters={filters}
            activeFilters={activeFilters}
            onFilterChange={handleFilterChange}
          />

          {isEmployee && (
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => setIsNewTaskModalOpen(true)}
              className="shadow-purple-glow"
            >
              Add Task
            </Button>
          )}

        </div>

      </div>

      {filteredTasks.length === 0 ? (

        <EmptyState
          title="No tasks found"
          description={
            isEmployee
              ? "You have no assigned tasks matching these filters."
              : "No tasks match your current filters."
          }
        />

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

          {filteredTasks.map(task => (

            <div
              key={task.id}
              onClick={() => setSelectedTask(task)}
              className="cursor-pointer"
            >
              <TaskCard task={task} />
            </div>

          ))}

        </div>

      )}



      <TaskDetailModal
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        task={selectedTask}
      />

      <NewTaskModal
        isOpen={isNewTaskModalOpen}
        onClose={() => setIsNewTaskModalOpen(false)}
      />

    </div>
  );
};


export default Tasks;