import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

import { mockUsers } from '../data/users';

const AuthContext = createContext();

/**
 * AuthProvider
 *
 * Handles:
 * - Login with email OR username
 * - New user registration
 * - Automatic unique username generation
 * - Project Manager / Employee roles
 * - Session persistence using localStorage
 * - Logout
 * - Profile updates
 *
 * NOTE:
 * This currently uses localStorage and is intended for the
 * current frontend project. For production, replace this
 * with a real authentication/database service.
 */
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // =========================================================
  // RESTORE SESSION
  // =========================================================

  useEffect(() => {
    try {
      const storedSession = localStorage.getItem(
        'collabboard_session'
      );

      if (storedSession) {
        const parsed = JSON.parse(storedSession);

        if (
          parsed &&
          parsed.id &&
          parsed.email &&
          parsed.role
        ) {
          setCurrentUser(parsed);
        }
      }
    } catch (err) {
      console.error(
        'Failed to restore session:',
        err
      );

      localStorage.removeItem(
        'collabboard_session'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // =========================================================
  // GET USERS
  // =========================================================

  const getUsers = useCallback(() => {
    try {
      const storedUsers =
        localStorage.getItem(
          'collabboard_users'
        );

      if (storedUsers) {
        return JSON.parse(storedUsers);
      }

      // Create a local copy of mock users so that
      // registration can add new users.
      localStorage.setItem(
        'collabboard_users',
        JSON.stringify(mockUsers)
      );

      return mockUsers;
    } catch (error) {
      console.error(
        'Failed to load users:',
        error
      );

      return mockUsers;
    }
  }, []);

  // =========================================================
  // LOGIN
  // =========================================================

  /**
   * Login using:
   * - Email
   * OR
   * - Username
   *
   * @param {string} identifier
   * @param {string} password
   */
  const login = useCallback(
    (identifier, password) => {
      const users = getUsers();

      const cleanIdentifier = identifier
        .trim()
        .toLowerCase()
        .replace(/^@/, '');

      const user = users.find((u) => {
        const emailMatch =
          u.email?.toLowerCase() ===
          cleanIdentifier;

        const usernameMatch =
          u.username?.toLowerCase() ===
          cleanIdentifier;

        return (
          (emailMatch || usernameMatch) &&
          u.password === password
        );
      });

      if (!user) {
        return {
          success: false,
          error:
            'Invalid username/email or password. Please try again.',
        };
      }

      if (user.isActive === false) {
        return {
          success: false,
          error:
            'This account has been deactivated. Contact your Project Manager.',
        };
      }

      // Do NOT store password in session
      const session = {
        id: user.id,
        name: user.name,
        username: user.username || '',
        email: user.email,
        role: user.role,
        jobTitle: user.jobTitle || '',
        avatar: user.avatar || '',
        department: user.department || '',
        bio: user.bio || '',
        status: 'Online',

        // Important for employee/project manager
        managerId: user.managerId || null,
      };

      localStorage.setItem(
        'collabboard_session',
        JSON.stringify(session)
      );

      setCurrentUser(session);

      return {
        success: true,
        user: session,
      };
    },
    [getUsers]
  );

  // =========================================================
  // REGISTER
  // =========================================================

  /**
   * Register a new user.
   *
   * userData:
   * {
   *   name,
   *   email,
   *   password,
   *   confirmPassword,
   *   jobTitle,
   *   department,
   *   role
   * }
   */
  const register = useCallback(
    (userData) => {
      const users = getUsers();

      const name = userData.name?.trim();
      const email =
        userData.email?.trim().toLowerCase();
      const password = userData.password;

      // -----------------------------------------------------
      // VALIDATION
      // -----------------------------------------------------

      if (!name || !email || !password) {
        return {
          success: false,
          error:
            'Please complete all required fields.',
        };
      }

      if (
        userData.confirmPassword !==
        password
      ) {
        return {
          success: false,
          error: 'Passwords do not match.',
        };
      }

      if (password.length < 6) {
        return {
          success: false,
          error:
            'Password must contain at least 6 characters.',
        };
      }

      // -----------------------------------------------------
      // EMAIL CHECK
      // -----------------------------------------------------

      const existingEmail = users.find(
        (user) =>
          user.email?.toLowerCase() ===
          email
      );

      if (existingEmail) {
        return {
          success: false,
          error:
            'An account with this email already exists.',
        };
      }

      // -----------------------------------------------------
      // CREATE UNIQUE USERNAME
      // -----------------------------------------------------

      let baseUsername = name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

      // Fallback if name contains no English letters/numbers
      if (!baseUsername) {
        baseUsername = 'user';
      }

      let username = baseUsername;
      let counter = 1;

      while (
        users.some(
          (user) =>
            user.username?.toLowerCase() ===
            username.toLowerCase()
        )
      ) {
        username = `${baseUsername}${counter}`;
        counter++;
      }

      // -----------------------------------------------------
      // ROLE
      // -----------------------------------------------------

      const role =
        userData.role === 'admin'
          ? 'admin'
          : 'employee';

      // -----------------------------------------------------
      // CREATE USER
      // -----------------------------------------------------

      const newUser = {
        id: `user-${Date.now()}`,

        name,

        username,

        email,

        password,

        role,

        jobTitle:
          userData.jobTitle?.trim() || '',

        department:
          userData.department?.trim() || '',

        bio: '',

        avatar:
          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
            name
          )}`,

        status: 'Online',

        isActive: true,

        tasksCompleted: 0,

        activeTasks: 0,

        // Employee starts without a Project Manager.
        // A Project Manager can add them later.
        managerId: null,
      };

      // -----------------------------------------------------
      // SAVE USER
      // -----------------------------------------------------

      const updatedUsers = [
        ...users,
        newUser,
      ];

      localStorage.setItem(
        'collabboard_users',
        JSON.stringify(updatedUsers)
      );

      // -----------------------------------------------------
      // RETURN USERNAME
      // -----------------------------------------------------

      return {
        success: true,
        user: newUser,
        username,
      };
    },
    [getUsers]
  );

  // =========================================================
  // LOGOUT
  // =========================================================

  const logout = useCallback(() => {
    localStorage.removeItem(
      'collabboard_session'
    );

    setCurrentUser(null);
  }, []);

  // =========================================================
  // UPDATE PROFILE
  // =========================================================

  const updateProfile = useCallback(
    (updates) => {
      setCurrentUser((prev) => {
        if (!prev) {
          return prev;
        }

        const updated = {
          ...prev,
          ...updates,
        };

        localStorage.setItem(
          'collabboard_session',
          JSON.stringify(updated)
        );

        // Also update the main user record
        try {
          const storedUsers =
            localStorage.getItem(
              'collabboard_users'
            );

          if (storedUsers) {
            const users =
              JSON.parse(storedUsers);

            const updatedUsers =
              users.map((user) =>
                user.id === prev.id
                  ? {
                      ...user,
                      ...updates,
                    }
                  : user
              );

            localStorage.setItem(
              'collabboard_users',
              JSON.stringify(
                updatedUsers
              )
            );
          }
        } catch (error) {
          console.error(
            'Failed to update user record:',
            error
          );
        }

        return updated;
      });
    },
    []
  );

  // =========================================================
  // AUTHORIZATION FLAGS
  // =========================================================

  const isAuthenticated =
    !!currentUser;

  /**
   * Existing application uses "admin"
   * internally for Project Manager.
   */
  const isAdmin =
    currentUser?.role === 'admin';

  /**
   * Employee / Member account.
   */
  const isEmployee =
    currentUser?.role === 'employee';

  /**
   * More readable Project Manager flag.
   */
  const isProjectManager =
    currentUser?.role === 'admin';

  // =========================================================
  // PROVIDER
  // =========================================================

  return (
    <AuthContext.Provider
      value={{
        // User
        currentUser,

        // Authentication state
        isAuthenticated,
        isLoading,

        // Roles
        isAdmin,
        isEmployee,
        isProjectManager,

        // Authentication functions
        login,
        register,
        logout,

        // Profile
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ===========================================================
// USE AUTH HOOK
// ===========================================================

export const useAuth = () => {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
};