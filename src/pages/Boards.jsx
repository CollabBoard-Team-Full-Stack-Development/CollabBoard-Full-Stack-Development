import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import TaskColumn from '../components/layout/TaskColumn';
import TaskDetailModal from '../components/modals/TaskDetailModal';
import FilterBar from '../components/layout/FilterBar';
import EmptyState from '../components/layout/EmptyState';

export const Boards = () => {
  const { allTasks, selectedProjectId, currentProject } = useApp();
  const [activeFilters, setActiveFilters] = useState({ priority: '' });
  const [selectedTask, setSelectedTask] = useState(null);

  const handleFilterChange = (key, value) => {
    setActiveFilters(prev => ({ ...prev, [key]: value }));
  };

  let boardTasks = allTasks.filter(t => t.projectId === selectedProjectId);
  
  if (activeFilters.priority) {
    boardTasks = boardTasks.filter(t => t.priority === activeFilters.priority);
  }

  const todoTasks = boardTasks.filter((t) => t.status === 'To Do');
  const doingTasks = boardTasks.filter((t) => t.status === 'In Progress');
  const doneTasks = boardTasks.filter((t) => t.status === 'Done');

  const filters = [
    {
      key: 'priority',
      label: 'Priority',
      options: [
        { label: 'High', value: 'High' },
        { label: 'Medium', value: 'Medium' },
        { label: 'Low', value: 'Low' }
      ]
    }
  ];

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Kanban Board</h1>
          <p className="text-sm text-text-secondary mt-1">
            {currentProject?.name || 'Select a project'}
          </p>
        </div>
        <FilterBar 
          filters={filters} 
          activeFilters={activeFilters} 
          onFilterChange={handleFilterChange} 
        />
      </div>

      {!currentProject ? (
        <EmptyState title="No Project Selected" description="Please select a project from the sidebar to view its board." />
      ) : (
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
          <div className="h-full overflow-y-auto pr-2 pb-4 scrollbar-hide">
            <TaskColumn title="To Do" tasks={todoTasks} count={todoTasks.length} statusColor="#F59E0B" onTaskClick={setSelectedTask} />
          </div>
          <div className="h-full overflow-y-auto pr-2 pb-4 scrollbar-hide">
            <TaskColumn title="In Progress" tasks={doingTasks} count={doingTasks.length} statusColor="#8B5CF6" onTaskClick={setSelectedTask} />
          </div>
          <div className="h-full overflow-y-auto pr-2 pb-4 scrollbar-hide">
            <TaskColumn title="Done" tasks={doneTasks} count={doneTasks.length} statusColor="#22C55E" onTaskClick={setSelectedTask} />
          </div>
        </div>
      )}

      <TaskDetailModal 
        isOpen={!!selectedTask} 
        onClose={() => setSelectedTask(null)} 
        task={selectedTask}
      />
    </div>
  );
};

export default Boards;
