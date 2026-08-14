import React, { useState, useRef, useEffect } from 'react';
import { Plus, ChevronDown, Menu, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from './Button';
import Avatar from './Avatar';
import NotificationPanel from './NotificationPanel';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export const Navbar = () => {
  const {
    projects,
    selectedProjectId,
    setSelectedProjectId,
    searchQuery,
    setSearchQuery,
    setIsNewTaskModalOpen,
    toggleSidebar,
    allTasks,
    members,
  } = useApp();

  const { currentUser, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef(null);

  // Close search results on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global search results
  const getSearchResults = () => {
    if (!searchQuery.trim()) return { tasks: [], projects: [], employees: [] };
    const q = searchQuery.toLowerCase();

    const taskResults = allTasks
      .filter((t) => t.title?.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q))
      .slice(0, 5);

    const projectResults = projects
      .filter((p) => p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q))
      .slice(0, 3);

    const employeeResults = isAdmin
      ? members
          .filter(
            (m) =>
              m.role === 'employee' &&
              (m.name?.toLowerCase().includes(q) || m.email?.toLowerCase().includes(q))
          )
          .slice(0, 3)
      : [];

    return { tasks: taskResults, projects: projectResults, employees: employeeResults };
  };

  const searchResults = getSearchResults();
  const hasResults =
    searchResults.tasks.length > 0 ||
    searchResults.projects.length > 0 ||
    searchResults.employees.length > 0;

  return (
    <header className="sticky top-0 z-30 w-full glass-nav px-4 lg:px-8 py-3 flex items-center justify-between gap-4">
      {/* Left: Mobile Sidebar Toggle & Project Selector */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-xl bg-card border border-border text-text-secondary hover:text-text-primary hover:bg-cardHover transition-colors"
          aria-label="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Project Selector Dropdown */}
        <div className="relative group">
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="appearance-none bg-card hover:bg-cardHover text-text-primary text-sm font-semibold pl-4 pr-10 py-2 rounded-xl border border-border cursor-pointer focus:outline-none focus:border-purple transition-all duration-200"
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id} className="bg-sidebar text-text-primary py-2">
                {project.name}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-text-secondary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-text-primary transition-colors" />
        </div>
      </div>

      {/* Center: Enhanced Search Bar */}
      <div className="hidden sm:flex flex-1 max-w-xs md:max-w-md mx-4 relative" ref={searchRef}>
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-secondary">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchResults(true);
            }}
            onFocus={() => setShowSearchResults(true)}
            placeholder="Search tasks, projects, people..."
            className="w-full pl-10 pr-9 py-2 text-sm bg-card/80 border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setShowSearchResults(false);
              }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-muted hover:text-text-primary transition-colors"
              type="button"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {showSearchResults && searchQuery.trim() && (
          <div className="absolute top-full mt-2 w-full rounded-2xl bg-sidebar border border-border shadow-2xl z-50 overflow-hidden max-h-96 overflow-y-auto">
            {!hasResults ? (
              <div className="px-4 py-6 text-center text-xs text-text-muted">
                No results found for "{searchQuery}"
              </div>
            ) : (
              <>
                {searchResults.tasks.length > 0 && (
                  <div>
                    <p className="px-4 py-2 text-[10px] font-semibold text-text-muted uppercase bg-card/50">
                      Tasks
                    </p>
                    {searchResults.tasks.map((task) => (
                      <button
                        key={task.id}
                        onClick={() => {
                          navigate('/tasks');
                          setShowSearchResults(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-cardHover/60 transition-colors flex items-center justify-between"
                      >
                        <span className="text-xs text-text-primary truncate">{task.title}</span>
                        <span className="text-[10px] text-text-muted shrink-0 ml-2">{task.status}</span>
                      </button>
                    ))}
                  </div>
                )}
                {searchResults.projects.length > 0 && (
                  <div>
                    <p className="px-4 py-2 text-[10px] font-semibold text-text-muted uppercase bg-card/50">
                      Projects
                    </p>
                    {searchResults.projects.map((proj) => (
                      <button
                        key={proj.id}
                        onClick={() => {
                          navigate('/projects');
                          setShowSearchResults(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-cardHover/60 transition-colors flex items-center gap-2"
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: proj.color }}
                        />
                        <span className="text-xs text-text-primary truncate">{proj.name}</span>
                      </button>
                    ))}
                  </div>
                )}
                {searchResults.employees.length > 0 && (
                  <div>
                    <p className="px-4 py-2 text-[10px] font-semibold text-text-muted uppercase bg-card/50">
                      People
                    </p>
                    {searchResults.employees.map((emp) => (
                      <button
                        key={emp.id}
                        onClick={() => {
                          navigate('/employees');
                          setShowSearchResults(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-cardHover/60 transition-colors flex items-center gap-2"
                      >
                        <img src={emp.avatar} alt={emp.name} className="w-5 h-5 rounded-full" />
                        <span className="text-xs text-text-primary truncate">{emp.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Right: Actions & User Avatar */}
      <div className="flex items-center gap-3">
        
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => setIsNewTaskModalOpen(true)}
            className="shadow-purple-glow"
          >
            <span className="hidden sm:inline">New Task</span>
          </Button>
        

        {/* Notifications */}
        <NotificationPanel />

        <div className="h-6 w-px bg-border/60 mx-1 hidden sm:block" />

        {/* Profile Avatar */}
        <div className="hidden sm:flex items-center gap-3 cursor-pointer">
          <Avatar
            src={currentUser?.avatar}
            name={currentUser?.name}
            status={currentUser?.status}
            size="sm"
          />
        </div>
      </div>
    </header>
  );
};

export default Navbar;