import React, { useState, useEffect } from 'react';
import Modal from '../layout/Modal';
import Button from '../layout/Button';
import { useApp } from '../../context/AppContext';

const ProjectModal = ({ isOpen, onClose, project = null }) => {
  const { addProject, updateProject, activeEmployees } = useApp();
  const isEditing = !!project;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState('active');
  const [color, setColor] = useState('#8B5CF6');
  const [selectedMembers, setSelectedMembers] = useState([]);

  useEffect(() => {
    if (project) {
      setName(project.name || '');
      setDescription(project.description || '');
      setCategory(project.category || '');
      setStartDate(project.startDate || '');
      setDueDate(project.dueDate || '');
      setStatus(project.status || 'active');
      setColor(project.color || '#8B5CF6');
      setSelectedMembers(project.members || []);
    } else {
      setName('');
      setDescription('');
      setCategory('');
      setStartDate('');
      setDueDate('');
      setStatus('active');
      setColor('#8B5CF6');
      setSelectedMembers([]);
    }
  }, [project, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const data = {
      name,
      description,
      category,
      startDate,
      dueDate,
      status,
      color,
      members: ['user-admin', ...selectedMembers.filter((m) => m !== 'user-admin')],
    };

    if (isEditing) {
      updateProject(project.id, data);
    } else {
      addProject(data);
    }
    onClose();
  };

  const toggleMember = (memberId) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const colors = ['#8B5CF6', '#3B82F6', '#22C55E', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4'];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditing ? 'Edit Project' : 'Create Project'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
            Project Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Website Redesign"
            className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this project about?"
            className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Engineering"
              className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
            >
              <option value="planning" className="bg-sidebar">Planning</option>
              <option value="active" className="bg-sidebar">Active</option>
              <option value="completed" className="bg-sidebar">Completed</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
            />
          </div>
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

        {/* Color Picker */}
        <div>
          <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
            Color
          </label>
          <div className="flex gap-2">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-lg transition-all ${
                  color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-background scale-110' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        {/* Team Members */}
        <div>
          <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
            Team Members
          </label>
          <div className="flex flex-wrap gap-2 pt-1">
            {activeEmployees.map((member) => {
              const isSelected = selectedMembers.includes(member.id);
              return (
                <button
                  type="button"
                  key={member.id}
                  onClick={() => toggleMember(member.id)}
                  className={`flex items-center gap-2 px-2.5 py-1 rounded-xl text-xs font-medium border transition-all ${
                    isSelected
                      ? 'bg-purple/20 text-purple border-purple'
                      : 'bg-card text-text-secondary border-border hover:border-text-muted'
                  }`}
                >
                  <img src={member.avatar} alt={member.name} className="w-4 h-4 rounded-full" />
                  <span>{member.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">
            {isEditing ? 'Save Changes' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ProjectModal;
