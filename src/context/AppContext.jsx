import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';

import { useLocalStorage } from '../hooks/useLocalStorage';
import { mockProjects } from '../data/projects';
import { mockTasks } from '../data/tasks';
import { mockActivities } from '../data/activities';
import { mockUsers } from '../data/users';
import { useAuth } from './AuthContext';

const AppContext = createContext();

// ============================================================
// STORAGE KEYS
// ============================================================

const KEYS = {
  projects: 'collabboard_projects',
  tasks: 'collabboard_tasks',
  activities: 'collabboard_activities',
  users: 'collabboard_users',
  notifications: 'collabboard_notifications',
  reminders: 'collabboard_reminders',
  sidebar: 'collabboard_sidebar_collapsed',
  theme: 'collabboard_theme',
  selectedProject: 'collabboard_project',
};

// ============================================================
// STORAGE HELPERS
// ============================================================

function initFromStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);

    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
  }

  return fallback;
}

function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving ${key}:`, error);
  }
}

// ============================================================
// APP PROVIDER
// ============================================================

export const AppProvider = ({ children }) => {
  const { currentUser } = useAuth();

  // ==========================================================
  // PERSISTED UI PREFERENCES
  // ==========================================================

  const [selectedProjectId, setSelectedProjectId] =
    useLocalStorage(KEYS.selectedProject, 'proj-1');

  const [isSidebarCollapsed, setIsSidebarCollapsed] =
    useLocalStorage(KEYS.sidebar, false);

  const [theme, setTheme] =
    useLocalStorage(KEYS.theme, 'dark');

  // ==========================================================
  // CORE APPLICATION DATA
  // ==========================================================

  const [projects, setProjects] = useState(() =>
    initFromStorage(KEYS.projects, mockProjects) || mockProjects
  );

  const [tasks, setTasks] = useState(() =>
    initFromStorage(KEYS.tasks, mockTasks) || mockTasks
  );

  const [activities, setActivities] = useState(() =>
    initFromStorage(KEYS.activities, mockActivities) || mockActivities
  );

  const [members, setMembers] = useState(() =>
    initFromStorage(KEYS.users, mockUsers) || mockUsers
  );

  const [notifications, setNotifications] = useState(() =>
    initFromStorage(KEYS.notifications, []) || []
  );

  const [reminders, setReminders] = useState(() =>
    initFromStorage(KEYS.reminders, []) || []
  );

  // ==========================================================
  // UI STATE
  // ==========================================================

  const [searchQuery, setSearchQuery] = useState('');
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);

  // ==========================================================
  // BROADCAST CHANNEL
  // ==========================================================

  const channelRef = useRef(null);

  useEffect(() => {
    let storageHandler = null;

    try {
      if ('BroadcastChannel' in window) {
        channelRef.current = new BroadcastChannel(
          'collabboard-sync'
        );

        channelRef.current.onmessage = (event) => {
          const { type, data } = event.data || {};

          switch (type) {
            case 'tasks':
              setTasks(data);
              break;

            case 'projects':
              setProjects(data);
              break;

            case 'activities':
              setActivities(data);
              break;

            case 'members':
              setMembers(data);
              break;

            case 'notifications':
              setNotifications(data);
              break;

            case 'reminders':
              setReminders(data);
              break;

            default:
              break;
          }
        };
      } else {
        throw new Error('BroadcastChannel is not supported');
      }
    } catch (error) {
      // ======================================================
      // FALLBACK TO STORAGE EVENTS
      // ======================================================

      storageHandler = (event) => {
        if (!event.newValue) {
          return;
        }

        try {
          if (event.key === KEYS.tasks) {
            setTasks(JSON.parse(event.newValue));
          }

          if (event.key === KEYS.projects) {
            setProjects(JSON.parse(event.newValue));
          }

          if (event.key === KEYS.activities) {
            setActivities(JSON.parse(event.newValue));
          }

          if (event.key === KEYS.users) {
            setMembers(JSON.parse(event.newValue));
          }

          if (event.key === KEYS.notifications) {
            setNotifications(JSON.parse(event.newValue));
          }

          if (event.key === KEYS.reminders) {
            setReminders(JSON.parse(event.newValue));
          }
        } catch (storageError) {
          console.error(
            'Error processing storage event:',
            storageError
          );
        }
      };

      window.addEventListener(
        'storage',
        storageHandler
      );
    }

    return () => {
      if (storageHandler) {
        window.removeEventListener(
          'storage',
          storageHandler
        );
      }

      if (channelRef.current) {
        channelRef.current.close();
        channelRef.current = null;
      }
    };
  }, []);

  // ==========================================================
  // BROADCAST + PERSIST DATA
  // ==========================================================

  const broadcastUpdate = useCallback((type, data) => {
    const keyMap = {
      tasks: KEYS.tasks,
      projects: KEYS.projects,
      activities: KEYS.activities,
      members: KEYS.users,
      notifications: KEYS.notifications,
      reminders: KEYS.reminders,
    };

    const storageKey = keyMap[type];

    if (storageKey) {
      saveToStorage(storageKey, data);
    }

    try {
      if (channelRef.current) {
        channelRef.current.postMessage({
          type,
          data,
        });
      }
    } catch (error) {
      // localStorage already provides persistence.
    }
  }, []);

  // ==========================================================
  // PERSIST STATE
  // ==========================================================

  useEffect(() => {
    saveToStorage(KEYS.tasks, tasks);
  }, [tasks]);

  useEffect(() => {
    saveToStorage(KEYS.projects, projects);
  }, [projects]);

  useEffect(() => {
    saveToStorage(KEYS.activities, activities);
  }, [activities]);

  useEffect(() => {
    saveToStorage(KEYS.users, members);
  }, [members]);

  useEffect(() => {
    saveToStorage(KEYS.notifications, notifications);
  }, [notifications]);

  useEffect(() => {
    saveToStorage(KEYS.reminders, reminders);
  }, [reminders]);

  // ==========================================================
  // FORMAT RELATIVE TIME
  // ==========================================================

  const formatRelativeTime = useCallback((isoString) => {
    const now = new Date();
    const date = new Date(isoString);

    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) {
      return 'Just now';
    }

    if (diffMin < 60) {
      return `${diffMin} min ago`;
    }

    if (diffHr < 24) {
      return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
    }

    if (diffDay < 7) {
      return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
    }

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }, []);

  // ==========================================================
  // ADD ACTIVITY
  // ==========================================================

  const addActivity = useCallback(
    (activityData) => {
      const newActivity = {
        id: `act-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}`,

        userId: currentUser?.id || 'unknown',

        timestamp: new Date().toISOString(),

        ...activityData,
      };

      setActivities((prev) => {
        const updated = [newActivity, ...prev];

        broadcastUpdate(
          'activities',
          updated
        );

        return updated;
      });

      return newActivity;
    },
    [currentUser, broadcastUpdate]
  );

  // ==========================================================
  // ADD NOTIFICATION
  // ==========================================================

  const addNotification = useCallback(
    (notifData) => {
      const newNotif = {
        id: `notif-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}`,

        read: false,

        timestamp: new Date().toISOString(),

        ...notifData,
      };

      setNotifications((prev) => {
        const updated = [newNotif, ...prev];

        broadcastUpdate(
          'notifications',
          updated
        );

        return updated;
      });

      return newNotif;
    },
    [broadcastUpdate]
  );

  // ==========================================================
  // MARK NOTIFICATION AS READ
  // ==========================================================

  const markNotificationRead = useCallback(
    (notifId) => {
      setNotifications((prev) => {
        const updated = prev.map((notification) =>
          notification.id === notifId
            ? {
                ...notification,
                read: true,
              }
            : notification
        );

        broadcastUpdate(
          'notifications',
          updated
        );

        return updated;
      });
    },
    [broadcastUpdate]
  );

  // ==========================================================
  // MARK ALL NOTIFICATIONS AS READ
  // ==========================================================

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const updated = prev.map((notification) => ({
        ...notification,
        read: true,
      }));

      broadcastUpdate(
        'notifications',
        updated
      );

      return updated;
    });
  }, [broadcastUpdate]);

  // ==========================================================
  // REMINDER ACTIONS
  // ==========================================================

  const addReminder = useCallback(
    (reminderData) => {
      const newReminder = {
        id: `reminder-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}`,

        createdAt: new Date().toISOString(),

        userId:
          reminderData.userId ||
          currentUser?.id ||
          'unknown',

        ...reminderData,
      };

      setReminders((prev) => {
        const updated = [newReminder, ...prev];

        broadcastUpdate(
          'reminders',
          updated
        );

        return updated;
      });

      addActivity({
        type: 'reminder_created',
        message: 'created reminder',
        target: newReminder.title,
      });

      return newReminder;
    },
    [currentUser, broadcastUpdate, addActivity]
  );

  // ==========================================================
  // DELETE REMINDER
  // ==========================================================

  const deleteReminder = useCallback(
    (reminderId) => {
      const reminder = reminders.find(
        (item) => item.id === reminderId
      );

      setReminders((prev) => {
        const updated = prev.filter(
          (item) => item.id !== reminderId
        );

        broadcastUpdate(
          'reminders',
          updated
        );

        return updated;
      });

      if (reminder) {
        addActivity({
          type: 'reminder_deleted',
          message: 'deleted reminder',
          target: reminder.title,
        });
      }
    },
    [reminders, broadcastUpdate, addActivity]
  );

  // ==========================================================
  // UPDATE REMINDER
  // ==========================================================

  const updateReminder = useCallback(
    (reminderId, updates) => {
      setReminders((prev) => {
        const updated = prev.map((reminder) =>
          reminder.id === reminderId
            ? {
                ...reminder,
                ...updates,
              }
            : reminder
        );

        broadcastUpdate(
          'reminders',
          updated
        );

        return updated;
      });
    },
    [broadcastUpdate]
  );

  // ==========================================================
  // TASK ACTIONS
  // ==========================================================

  const addTask = useCallback(
    (newTaskData) => {
      const newTask = {
        id: `task-${Date.now()}`,

        projectId:
          newTaskData.projectId ||
          selectedProjectId,

        createdAt: new Date().toISOString(),

        ...newTaskData,
      };

      setTasks((prev) => {
        const updated = [newTask, ...prev];

        broadcastUpdate(
          'tasks',
          updated
        );

        return updated;
      });

      addActivity({
        type: 'task_created',
        message: 'created task',
        target: newTask.title,
        relatedTaskId: newTask.id,
        relatedProjectId: newTask.projectId,
      });

      // Notify assignee
      if (
        newTask.assigneeId &&
        newTask.assigneeId !== currentUser?.id
      ) {
        const assignee = members.find(
          (member) =>
            member.id === newTask.assigneeId
        );

        addNotification({
          type: 'task_assigned',
          message: `${
            currentUser?.name || 'A team member'
          } assigned you a new task: "${newTask.title}"`,
          forUserId: newTask.assigneeId,
          relatedTaskId: newTask.id,
        });

        addActivity({
          type: 'task_assigned',
          message: `assigned task to ${
            assignee?.name || 'team member'
          }`,
          target: newTask.title,
          relatedTaskId: newTask.id,
          relatedProjectId: newTask.projectId,
        });
      }

      return newTask;
    },
    [
      selectedProjectId,
      currentUser,
      members,
      broadcastUpdate,
      addActivity,
      addNotification,
    ]
  );

  // ==========================================================
  // UPDATE TASK
  // ==========================================================

  const updateTask = useCallback(
    (taskId, updates) => {
      setTasks((prev) => {
        const updated = prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                ...updates,
              }
            : task
        );

        broadcastUpdate(
          'tasks',
          updated
        );

        return updated;
      });

      const task = tasks.find(
        (item) => item.id === taskId
      );

      if (task) {
        addActivity({
          type: 'task_updated',
          message: 'updated task',
          target: updates.title || task.title,
          relatedTaskId: taskId,
          relatedProjectId: task.projectId,
        });
      }
    },
    [tasks, broadcastUpdate, addActivity]
  );

  // ==========================================================
  // UPDATE TASK STATUS
  // ==========================================================

  const updateTaskStatus = useCallback(
    (taskId, newStatus) => {
      setTasks((prev) => {
        const updated = prev.map((task) => {
          if (task.id !== taskId) {
            return task;
          }

          const oldStatus = task.status;

          if (oldStatus !== newStatus) {
            addActivity({
              type:
                newStatus === 'Done'
                  ? 'task_completed'
                  : 'task_status',

              message:
                newStatus === 'Done'
                  ? 'completed task'
                  : 'moved task',

              target: task.title,

              from: oldStatus,

              to: newStatus,

              relatedTaskId: taskId,

              relatedProjectId: task.projectId,
            });

            // Notify project manager when employee
            // completes a task.
            if (
              newStatus === 'Done' &&
              currentUser?.role === 'employee'
            ) {
              const managerId =
                task.managerId ||
                task.projectManagerId ||
                'user-admin';

              addNotification({
                type: 'task_completed',

                message: `${currentUser.name} completed task: "${task.title}"`,

                forUserId: managerId,

                relatedTaskId: taskId,
              });
            }
          }

          return {
            ...task,
            status: newStatus,
          };
        });

        broadcastUpdate(
          'tasks',
          updated
        );

        return updated;
      });
    },
    [
      currentUser,
      broadcastUpdate,
      addActivity,
      addNotification,
    ]
  );

  // ==========================================================
  // DELETE TASK
  // ==========================================================

  const deleteTask = useCallback(
    (taskId) => {
      const task = tasks.find(
        (item) => item.id === taskId
      );

      setTasks((prev) => {
        const updated = prev.filter(
          (item) => item.id !== taskId
        );

        broadcastUpdate(
          'tasks',
          updated
        );

        return updated;
      });

      if (task) {
        addActivity({
          type: 'task_deleted',
          message: 'deleted task',
          target: task.title,
          relatedProjectId: task.projectId,
        });
      }
    },
    [tasks, broadcastUpdate, addActivity]
  );

  // ==========================================================
  // PROJECT ACTIONS
  // ==========================================================

  const addProject = useCallback(
    (projectData) => {
      const newProject = {
        id: `proj-${Date.now()}`,

        ...projectData,
      };

      setProjects((prev) => {
        const updated = [
          ...prev,
          newProject,
        ];

        broadcastUpdate(
          'projects',
          updated
        );

        return updated;
      });

      addActivity({
        type: 'project_created',
        message: 'created project',
        target: newProject.name,
        relatedProjectId: newProject.id,
      });

      return newProject;
    },
    [broadcastUpdate, addActivity]
  );

  // ==========================================================
  // UPDATE PROJECT
  // ==========================================================

  const updateProject = useCallback(
    (projectId, updates) => {
      setProjects((prev) => {
        const updated = prev.map((project) =>
          project.id === projectId
            ? {
                ...project,
                ...updates,
              }
            : project
        );

        broadcastUpdate(
          'projects',
          updated
        );

        return updated;
      });

      addActivity({
        type: 'project_updated',
        message: 'updated project',
        target:
          updates.name ||
          projects.find(
            (project) =>
              project.id === projectId
          )?.name,

        relatedProjectId: projectId,
      });
    },
    [projects, broadcastUpdate, addActivity]
  );

  // ==========================================================
  // DELETE PROJECT
  // ==========================================================

  const deleteProject = useCallback(
    (projectId) => {
      const project = projects.find(
        (item) => item.id === projectId
      );

      setProjects((prev) => {
        const updated = prev.filter(
          (item) => item.id !== projectId
        );

        broadcastUpdate(
          'projects',
          updated
        );

        return updated;
      });

      setTasks((prev) => {
        const updated = prev.filter(
          (task) =>
            task.projectId !== projectId
        );

        broadcastUpdate(
          'tasks',
          updated
        );

        return updated;
      });

      if (project) {
        addActivity({
          type: 'project_deleted',
          message: 'deleted project',
          target: project.name,
        });
      }
    },
    [projects, broadcastUpdate, addActivity]
  );

  // ==========================================================
  // EMPLOYEE ACTIONS
  // ==========================================================

  /**
   * Generate a unique username.
   *
   * Example:
   * John Smith -> johnsmith
   * If johnsmith exists -> johnsmith1
   * If johnsmith1 exists -> johnsmith2
   */
  const generateUniqueUsername = useCallback(
    (name, existingMembers = members) => {
      let baseUsername = (name || 'employee')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

      if (!baseUsername) {
        baseUsername = 'employee';
      }

      let username = baseUsername;
      let counter = 1;

      const usernameExists = (value) =>
        existingMembers.some(
          (member) =>
            member.username?.toLowerCase() ===
            value.toLowerCase()
        );

      while (usernameExists(username)) {
        username = `${baseUsername}${counter}`;
        counter++;
      }

      return username;
    },
    [members]
  );

  // ==========================================================
  // ADD EMPLOYEE
  // ==========================================================

  const addEmployee = useCallback(
    (employeeData) => {
      if (!employeeData) {
        return {
          success: false,
          error: 'Employee information is required.',
        };
      }

      const name = employeeData.name?.trim();

      const email = employeeData.email
        ?.trim()
        .toLowerCase();

      const password =
        employeeData.password?.trim();

      if (!name) {
        return {
          success: false,
          error: 'Employee name is required.',
        };
      }

      if (!email) {
        return {
          success: false,
          error: 'Employee email is required.',
        };
      }

      if (!password) {
        return {
          success: false,
          error: 'Employee password is required.',
        };
      }

      // Check latest localStorage users.
      let latestMembers = members;

      try {
        const storedUsers =
          localStorage.getItem(KEYS.users);

        if (storedUsers) {
          latestMembers = JSON.parse(
            storedUsers
          );
        }
      } catch (error) {
        console.error(
          'Could not read stored users:',
          error
        );
      }

      // Prevent duplicate email.
      const emailExists = latestMembers.some(
        (member) =>
          member.email?.toLowerCase() ===
          email
      );

      if (emailExists) {
        return {
          success: false,
          error:
            'An account with this email already exists.',
        };
      }

      // Generate username.
      let username =
        employeeData.username
          ?.trim()
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '');

      if (!username) {
        username =
          generateUniqueUsername(
            name,
            latestMembers
          );
      } else {
        const usernameExists =
          latestMembers.some(
            (member) =>
              member.username?.toLowerCase() ===
              username
          );

        if (usernameExists) {
          return {
            success: false,
            error:
              `Username "${username}" is already taken.`,
          };
        }
      }

      const newEmployee = {
        id: `user-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}`,

        name,

        email,

        username,

        password,

        role: 'employee',

        jobTitle:
          employeeData.jobTitle ||
          'Employee',

        department:
          employeeData.department ||
          'General',

        bio:
          employeeData.bio ||
          '',

        avatar:
          employeeData.avatar ||
          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
            name
          )}&backgroundColor=8B5CF6&textColor=ffffff`,

        status: 'Online',

        isActive: true,

        tasksCompleted: 0,

        activeTasks: 0,

        // The project manager who created
        // this employee.
        managerId:
          currentUser?.role === 'admin'
            ? currentUser.id
            : employeeData.managerId ||
              null,

        createdAt:
          new Date().toISOString(),
      };

      const updatedMembers = [
        ...latestMembers,
        newEmployee,
      ];

      // Save immediately.
      saveToStorage(
        KEYS.users,
        updatedMembers
      );

      // Update React state.
      setMembers(updatedMembers);

      // Broadcast to other tabs/windows.
      try {
        if (channelRef.current) {
          channelRef.current.postMessage({
            type: 'members',
            data: updatedMembers,
          });
        }
      } catch (error) {
        // localStorage persistence already succeeded.
      }

      // Activity.
      addActivity({
        type: 'employee_created',
        message: 'added employee',
        target: newEmployee.name,
      });

      return {
        success: true,
        employee: newEmployee,
      };
    },
    [
      members,
      currentUser,
      generateUniqueUsername,
      addActivity,
    ]
  );

  // ==========================================================
  // UPDATE EMPLOYEE
  // ==========================================================

  const updateEmployee = useCallback(
    (employeeId, updates) => {
      const existingEmployee =
        members.find(
          (member) =>
            member.id === employeeId
        );

      if (!existingEmployee) {
        return {
          success: false,
          error: 'Employee not found.',
        };
      }

      // Don't accidentally allow role changes
      // through the normal employee editor.
      const safeUpdates = {
        ...updates,
        role: 'employee',
      };

      // Don't allow an empty email.
      if (
        safeUpdates.email !== undefined &&
        !safeUpdates.email.trim()
      ) {
        return {
          success: false,
          error: 'Email cannot be empty.',
        };
      }

      // Check duplicate email.
      if (safeUpdates.email) {
        const email =
          safeUpdates.email
            .trim()
            .toLowerCase();

        const duplicateEmail =
          members.some(
            (member) =>
              member.id !== employeeId &&
              member.email?.toLowerCase() ===
                email
          );

        if (duplicateEmail) {
          return {
            success: false,
            error:
              'Another account already uses this email.',
          };
        }

        safeUpdates.email = email;
      }

      setMembers((prev) => {
        const updated = prev.map(
          (member) =>
            member.id === employeeId
              ? {
                  ...member,
                  ...safeUpdates,
                }
              : member
        );

        broadcastUpdate(
          'members',
          updated
        );

        return updated;
      });

      addActivity({
        type: 'employee_updated',
        message: 'updated employee',
        target: existingEmployee.name,
      });

      return {
        success: true,
      };
    },
    [
      members,
      broadcastUpdate,
      addActivity,
    ]
  );

  // ==========================================================
  // FIND EMPLOYEE BY USERNAME
  // ==========================================================

  const findEmployeeByUsername = useCallback(
    (username) => {
      if (!username) {
        return null;
      }

      const cleanUsername =
        username
          .trim()
          .replace(/^@/, '')
          .toLowerCase();

      try {
        const storedUsers =
          localStorage.getItem(
            KEYS.users
          );

        const latestUsers =
          storedUsers
            ? JSON.parse(storedUsers)
            : members;

        return (
          latestUsers.find(
            (member) =>
              member.role === 'employee' &&
              member.username?.toLowerCase() ===
                cleanUsername &&
              member.isActive !== false
          ) || null
        );
      } catch (error) {
        console.error(
          'Error finding employee:',
          error
        );

        return (
          members.find(
            (member) =>
              member.role === 'employee' &&
              member.username?.toLowerCase() ===
                cleanUsername &&
              member.isActive !== false
          ) || null
        );
      }
    },
    [members]
  );

  // ==========================================================
  // DEACTIVATE EMPLOYEE
  // ==========================================================

  const deactivateEmployee = useCallback(
    (employeeId) => {
      const employee =
        members.find(
          (member) =>
            member.id === employeeId
        );

      if (!employee) {
        return {
          success: false,
          error: 'Employee not found.',
        };
      }

      if (employee.role === 'admin') {
        return {
          success: false,
          error:
            'Project managers cannot be deactivated here.',
        };
      }

      setMembers((prev) => {
        const updated = prev.map(
          (member) =>
            member.id === employeeId
              ? {
                  ...member,
                  isActive: false,
                  status: 'Offline',
                }
              : member
        );

        broadcastUpdate(
          'members',
          updated
        );

        return updated;
      });

      addActivity({
        type: 'employee_deactivated',
        message: 'deactivated employee',
        target: employee.name,
      });

      return {
        success: true,
      };
    },
    [
      members,
      broadcastUpdate,
      addActivity,
    ]
  );

  // ==========================================================
  // REACTIVATE EMPLOYEE
  // ==========================================================

  const reactivateEmployee = useCallback(
    (employeeId) => {
      const employee =
        members.find(
          (member) =>
            member.id === employeeId
        );

      if (!employee) {
        return {
          success: false,
          error: 'Employee not found.',
        };
      }

      setMembers((prev) => {
        const updated = prev.map(
          (member) =>
            member.id === employeeId
              ? {
                  ...member,
                  isActive: true,
                  status: 'Online',
                }
              : member
        );

        broadcastUpdate(
          'members',
          updated
        );

        return updated;
      });

      addActivity({
        type: 'employee_reactivated',
        message: 'reactivated employee',
        target: employee.name,
      });

      return {
        success: true,
      };
    },
    [
      members,
      broadcastUpdate,
      addActivity,
    ]
  );

  // ==========================================================
  // COMPUTED VALUES
  // ==========================================================

  const currentProject =
    projects.find(
      (project) =>
        project.id === selectedProjectId
    ) || projects[0];

  // ==========================================================
  // FILTER TASKS BY SEARCH
  // ==========================================================

  const getFilteredTasks = useCallback(
    (taskList) => {
      if (!searchQuery) {
        return taskList;
      }

      const query =
        searchQuery.toLowerCase();

      return taskList.filter(
        (task) =>
          task.title
            ?.toLowerCase()
            .includes(query) ||
          task.description
            ?.toLowerCase()
            .includes(query) ||
          (task.tag || '')
            .toLowerCase()
            .includes(query)
      );
    },
    [searchQuery]
  );

  // ==========================================================
  // FILTER TASKS BY CURRENT PROJECT
  // ==========================================================

  const filteredTasks =
    getFilteredTasks(
      tasks.filter(
        (task) =>
          task.projectId ===
          selectedProjectId
      )
    );

  // ==========================================================
  // GET USER
  // ==========================================================

  const getUserById = useCallback(
    (userId) => {
      return members.find(
        (member) =>
          member.id === userId
      );
    },
    [members]
  );

  // ==========================================================
  // GET PROJECT
  // ==========================================================

  const getProjectById = useCallback(
    (projectId) => {
      return projects.find(
        (project) =>
          project.id === projectId
      );
    },
    [projects]
  );

  // ==========================================================
  // GET TASKS FOR USER
  // ==========================================================

  const getTasksForUser = useCallback(
    (userId) => {
      return tasks.filter(
        (task) =>
          task.assigneeId === userId
      );
    },
    [tasks]
  );

  // ==========================================================
  // GET TASKS FOR PROJECT
  // ==========================================================

  const getTasksForProject =
    useCallback(
      (projectId) => {
        return tasks.filter(
          (task) =>
            task.projectId ===
            projectId
        );
      },
      [tasks]
    );

  // ==========================================================
  // GET PROJECTS FOR USER
  // ==========================================================

  const getProjectsForUser =
    useCallback(
      (userId) => {
        return projects.filter(
          (project) =>
            project.members?.includes(
              userId
            )
        );
      },
      [projects]
    );

  // ==========================================================
  // GET PROJECT PROGRESS
  // ==========================================================

  const getProjectProgress =
    useCallback(
      (projectId) => {
        const projectTasks =
          tasks.filter(
            (task) =>
              task.projectId ===
              projectId
          );

        if (
          projectTasks.length === 0
        ) {
          return 0;
        }

        const done =
          projectTasks.filter(
            (task) =>
              task.status === 'Done'
          ).length;

        return Math.round(
          (done /
            projectTasks.length) *
            100
        );
      },
      [tasks]
    );

  // ==========================================================
  // ACTIVE EMPLOYEES
  // ==========================================================

  const activeEmployees =
    members.filter(
      (member) =>
        member.role === 'employee' &&
        member.isActive !== false
    );

  // ==========================================================
  // CURRENT USER NOTIFICATIONS
  // ==========================================================

  const userNotifications =
    notifications.filter(
      (notification) =>
        !notification.forUserId ||
        notification.forUserId ===
          currentUser?.id ||
        currentUser?.role === 'admin'
    );

  const unreadNotificationCount =
    userNotifications.filter(
      (notification) =>
        !notification.read
    ).length;

  // ==========================================================
  // CURRENT USER REMINDERS
  // ==========================================================

  const userReminders =
    reminders.filter(
      (reminder) =>
        !reminder.userId ||
        reminder.userId ===
          currentUser?.id ||
        currentUser?.role === 'admin'
    );

  // ==========================================================
  // UI ACTIONS
  // ==========================================================

  const toggleSidebar = () => {
    setIsSidebarCollapsed(
      (prev) => !prev
    );
  };

  const toggleTheme = () => {
    setTheme(
      (prev) =>
        prev === 'dark'
          ? 'light'
          : 'dark'
    );
  };

  // ==========================================================
  // RESET ALL DATA
  // ==========================================================

  const resetAllData = useCallback(() => {
    setProjects(mockProjects);
    setTasks(mockTasks);
    setActivities(mockActivities);
    setMembers(mockUsers);
    setNotifications([]);
    setReminders([]);

    broadcastUpdate(
      'projects',
      mockProjects
    );

    broadcastUpdate(
      'tasks',
      mockTasks
    );

    broadcastUpdate(
      'activities',
      mockActivities
    );

    broadcastUpdate(
      'members',
      mockUsers
    );

    broadcastUpdate(
      'notifications',
      []
    );

    broadcastUpdate(
      'reminders',
      []
    );
  }, [broadcastUpdate]);

  // ==========================================================
  // CONTEXT PROVIDER
  // ==========================================================

  return (
    <AppContext.Provider
      value={{
        // ====================================================
        // STATE
        // ====================================================

        projects,

        tasks: filteredTasks,

        allTasks: tasks,

        selectedProjectId,

        currentProject,

        searchQuery,

        isSidebarCollapsed,

        theme,

        activities,

        members,

        activeEmployees,

        currentUser,

        isNewTaskModalOpen,

        notifications: userNotifications,

        unreadNotificationCount,

        reminders: userReminders,

        // ====================================================
        // SETTERS
        // ====================================================

        setSelectedProjectId,

        setSearchQuery,

        setIsNewTaskModalOpen,

        // ====================================================
        // TASK ACTIONS
        // ====================================================

        addTask,

        updateTask,

        updateTaskStatus,

        deleteTask,

        // ====================================================
        // PROJECT ACTIONS
        // ====================================================

        addProject,

        updateProject,

        deleteProject,

        // ====================================================
        // EMPLOYEE ACTIONS
        // ====================================================

        addEmployee,

        updateEmployee,

        deactivateEmployee,

        reactivateEmployee,

        findEmployeeByUsername,

        generateUniqueUsername,

        // ====================================================
        // NOTIFICATION ACTIONS
        // ====================================================

        addNotification,

        markNotificationRead,

        markAllNotificationsRead,

        // ====================================================
        // REMINDER ACTIONS
        // ====================================================

        addReminder,

        updateReminder,

        deleteReminder,

        // ====================================================
        // UI ACTIONS
        // ====================================================

        toggleSidebar,

        toggleTheme,

        // ====================================================
        // GETTERS
        // ====================================================

        getUserById,

        getProjectById,

        getTasksForUser,

        getTasksForProject,

        getProjectsForUser,

        getProjectProgress,

        getFilteredTasks,

        formatRelativeTime,

        // ====================================================
        // UTILITY
        // ====================================================

        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

// ============================================================
// USE APP HOOK
// ============================================================

export const useApp = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error(
      'useApp must be used within an AppProvider'
    );
  }

  return context;
};