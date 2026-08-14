import React, { useState } from 'react';
import { Calendar, Tag, AlertCircle, MessageSquare } from 'lucide-react';
import Modal from '../layout/Modal';
import Button from '../layout/Button';
import Avatar from '../layout/Avatar';
import StatusBadge from '../layout/StatusBadge';
import PriorityBadge from '../layout/PriorityBadge';
import { useApp } from '../../context/AppContext';

export const TaskDetailModal = ({ isOpen, onClose, task }) => {
  const { updateTaskStatus, getUserById, getProjectById } = useApp();
  const [comment, setComment] = useState('');

  if (!isOpen || !task) return null;

  const assignee = getUserById(task.assigneeId);
  const project = getProjectById(task.projectId);

  const handleStatusChange = (newStatus) => {
    updateTaskStatus(task.id, newStatus);
  };

  const statuses = ['To Do', 'In Progress', 'Done'];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task.title} maxWidth="max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-2">Description</h4>
            <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
              {task.description || 'No description provided.'}
            </p>
          </div>

          {/* Comments Section (Mock UI) */}
          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-3">Activity & Comments</h4>
            <div className="space-y-4 mb-4">
              <div className="flex gap-3">
                <Avatar src={assignee?.avatar} size="xs" />
                <div className="bg-card border border-border rounded-xl p-3 text-sm text-text-secondary w-full">
                  <span className="font-semibold text-text-primary block mb-1">
                    {assignee?.name || 'System'} <span className="text-[10px] text-text-muted font-normal ml-2">2 hours ago</span>
                  </span>
                  Looks good! I'll start working on this today.
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
                />
              </div>
              <Button variant="primary">Send</Button>
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div>
            <h4 className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-2">
              Status
            </h4>
            <div className="flex flex-wrap gap-2">
              {statuses.map((s) => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                    task.status === s
                      ? 'bg-purple/20 text-purple border-purple'
                      : 'bg-card text-text-secondary border-border hover:border-purple/50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-2">
              Assignee
            </h4>
            {assignee ? (
              <div className="flex items-center gap-3">
                <Avatar src={assignee.avatar} size="sm" />
                <span className="text-sm text-text-primary font-medium">{assignee.name}</span>
              </div>
            ) : (
              <span className="text-sm text-text-muted">Unassigned</span>
            )}
          </div>

          <div>
            <h4 className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-2">
              Project
            </h4>
            {project ? (
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: project.color }} />
                <span className="text-sm text-text-primary">{project.name}</span>
              </div>
            ) : (
              <span className="text-sm text-text-muted">None</span>
            )}
          </div>

          <div className="pt-4 border-t border-border/50 space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <AlertCircle className="w-4 h-4 text-text-muted" />
              <PriorityBadge priority={task.priority} />
            </div>
            
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-4 h-4 text-text-muted" />
              <span className="text-text-secondary">
                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
              </span>
            </div>
            
            <div className="flex items-center gap-3 text-sm">
              <Tag className="w-4 h-4 text-text-muted" />
              <span className="text-text-secondary">{task.tag || 'No tags'}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default TaskDetailModal;
