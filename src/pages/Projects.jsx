import React, { useState } from 'react';
import { Briefcase, Plus, Edit2, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import Button from '../components/layout/Button';
import EmptyState from '../components/layout/EmptyState';
import ProjectModal from '../components/modals/ProjectModal';
import ConfirmDialog from '../components/layout/ConfirmDialog';
import StatusBadge from '../components/layout/StatusBadge';

export const Projects = () => {
  const { projects, getProjectsForUser, getProjectProgress, setSelectedProjectId, deleteProject } = useApp();
  const { currentUser, isAdmin } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);

  const visibleProjects = isAdmin ? projects : getProjectsForUser(currentUser?.id);

  const handleEdit = (e, project) => {
    e.stopPropagation();
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (e, project) => {
    e.stopPropagation();
    setProjectToDelete(project);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (projectToDelete) {
      deleteProject(projectToDelete.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Projects</h1>
          <p className="text-sm text-text-secondary mt-1">Manage all active and planned projects.</p>
        </div>
        {isAdmin && (
          <Button variant="primary" icon={Plus} onClick={() => { setEditingProject(null); setIsModalOpen(true); }}>
            New Project
          </Button>
        )}
      </div>

      {visibleProjects.length === 0 ? (
        <EmptyState title="No Projects Yet" action={() => setIsModalOpen(true)} actionLabel={isAdmin ? "Create Project" : null} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProjects.map(project => {
            const progress = getProjectProgress(project.id);
            return (
              <div 
                key={project.id}
                onClick={() => setSelectedProjectId(project.id)}
                className="glass-card p-5 rounded-2xl cursor-pointer hover:border-purple/50 transition-all group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${project.color}20` }}>
                      <Briefcase className="w-5 h-5" style={{ color: project.color }} />
                    </div>
                    <div>
                      <h3 className="font-bold text-text-primary">{project.name}</h3>
                      <span className="text-xs text-text-muted">{project.category}</span>
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => handleEdit(e, project)} className="p-1.5 text-text-secondary hover:text-purple rounded">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={(e) => handleDeleteClick(e, project)} className="p-1.5 text-text-secondary hover:text-danger rounded">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-sm text-text-secondary line-clamp-2 mb-4 h-10">
                  {project.description}
                </p>

                <div className="flex items-center justify-between text-xs text-text-secondary mb-4">
                  <span>Due: {new Date(project.dueDate).toLocaleDateString()}</span>
                  <StatusBadge status={project.status === 'active' ? 'In Progress' : project.status === 'planning' ? 'To Do' : 'Done'} />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Progress</span>
                    <span className="font-semibold">{progress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ width: `${progress}%`, backgroundColor: project.color }} 
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ProjectModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingProject(null); }} 
        project={editingProject} 
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Project"
        message={`Are you sure you want to delete "${projectToDelete?.name}"? All associated tasks will also be deleted.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
};

export default Projects;
