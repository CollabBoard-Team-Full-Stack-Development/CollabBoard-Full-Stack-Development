import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import Button from '../components/layout/Button';
import Avatar from '../components/layout/Avatar';

export const Settings = () => {
  const { currentUser, updateProfile } = useAuth();
  const { resetAllData } = useApp();

  const [name, setName] = useState(currentUser?.name || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile({ name, bio });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">Settings</h1>
        <p className="text-sm text-text-secondary mt-1">Manage your account preferences and application settings.</p>
      </div>

      <div className="glass-card rounded-2xl p-6 border border-border">
        <h3 className="text-lg font-bold text-text-primary mb-4 pb-3 border-b border-border/50">My Profile</h3>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar src={currentUser?.avatar} size="lg" />
            <div>
              <p className="text-sm font-semibold text-text-primary">Avatar</p>
              <p className="text-xs text-text-muted">Avatars are auto-generated from your initials.</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={currentUser?.email || ''}
              className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-muted opacity-60 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple resize-none"
            />
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-border/50">
            <Button type="submit" variant="primary">Save Changes</Button>
            {isSaved && <span className="text-sm text-success">Saved!</span>}
          </div>
        </form>
      </div>

      <div className="glass-card rounded-2xl p-6 border border-danger/30 bg-danger/5">
        <h3 className="text-lg font-bold text-danger mb-2">Danger Zone</h3>
        <p className="text-sm text-text-secondary mb-4">Resetting data will restore all mock tasks, projects, and users to their original default states.</p>
        <Button variant="danger" onClick={() => {
          if (confirm('Are you sure you want to reset all mock data?')) {
            resetAllData();
            alert('Data reset successfully.');
          }
        }}>
          Reset All Mock Data
        </Button>
      </div>
    </div>
  );
};

export default Settings;
