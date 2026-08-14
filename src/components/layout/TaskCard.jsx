import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MoreVertical, Trash2, ArrowRight } from 'lucide-react';
import Avatar from './Avatar';
import PriorityBadge from './PriorityBadge';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export const TaskCard = ({ task }) => {
  const { getUserById, updateTaskStatus, deleteTask } = useApp();
  const { isAdmin } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  // Resolve assignee
  const assignee = getUserById(task.assigneeId);

  const statuses = ['To Do', 'In Progress', 'Done'];

  // Format due date for display
  const formatDueDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="glass-card rounded-2xl p-4 border border-border/80 hover:border-purple/50 transition-all duration-200 shadow-card-glow relative group"
    >
      {/* Top Tag & Menu */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-card/90 text-text-secondary border border-border/60">
          {task.tag}
        </span>

        <div className="flex items-center gap-2">
          <PriorityBadge priority={task.priority} size="xs" />

          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 text-text-muted hover:text-text-primary rounded-lg hover:bg-cardHover transition-colors"
              aria-label="Task options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <div
                className="absolute right-0 top-full mt-1 w-44 rounded-xl bg-sidebar border border-border shadow-2xl py-1.5 z-20"
                onMouseLeave={() => setShowMenu(false)}
              >
                <p className="px-3 py-1 text-[10px] font-semibold text-text-muted uppercase">
                  Move To
                </p>
                {statuses
                  .filter((s) => s !== task.status)
                  .map((status) => (
                    <button
                      key={status}
                      onClick={() => {
                        updateTaskStatus(task.id, status);
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-text-secondary hover:text-text-primary hover:bg-cardHover flex items-center justify-between"
                    >
                      <span>{status}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ))}
                {isAdmin && (
                  <>
                    <div className="h-px bg-border my-1" />
                    <button
                      onClick={() => {
                        deleteTask(task.id);
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-danger hover:bg-danger/10 flex items-center gap-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Task</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Title & Description */}
      <h4 className="text-sm font-semibold text-text-primary tracking-tight mb-1 line-clamp-1">
        {task.title}
      </h4>
      <p className="text-xs text-text-secondary line-clamp-2 mb-4 leading-relaxed">
        {task.description}
      </p>

      {/* Card Footer: Due Date & Assignee */}
      <div className="flex items-center justify-between pt-3 border-t border-border/50 text-xs text-text-muted">
        <div className="flex items-center gap-1.5 font-medium">
          <Calendar className="w-3.5 h-3.5 text-purple" />
          <span>{formatDueDate(task.dueDate)}</span>
        </div>

        {assignee && (
          <Avatar
            src={assignee.avatar}
            name={assignee.name}
            size="xs"
            showTooltip
          />
        )}
      </div>
    </motion.div>
  );
};

export default TaskCard;