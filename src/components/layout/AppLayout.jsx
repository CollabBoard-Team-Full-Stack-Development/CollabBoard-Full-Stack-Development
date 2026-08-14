import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useApp } from '../../context/AppContext';

/**
 * AppLayout — Shared layout wrapper with Sidebar + Navbar.
 * Extracted from Dashboard to avoid duplicating the shell in every page.
 */
const AppLayout = ({ children }) => {
  const { isSidebarCollapsed } = useApp();

  return (
    <div className="min-h-screen bg-background text-text-primary flex">
      <Sidebar />
      <div
        className={`flex-1 flex flex-col transition-all duration-300 min-w-0 ${
          isSidebarCollapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        <Navbar />
        <main className="flex-1 p-4 lg:p-8 space-y-6 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
