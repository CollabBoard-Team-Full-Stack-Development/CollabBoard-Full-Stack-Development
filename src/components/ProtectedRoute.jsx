import React from 'react';

import {
  Navigate,
} from 'react-router-dom';

import {
  useAuth,
} from '../context/AuthContext';


/**
 * ProtectedRoute
 *
 * Protects pages that require authentication.
 *
 * adminOnly = true
 * means ONLY Project Managers can access the page.
 */
const ProtectedRoute = ({
  children,
  adminOnly = false,
}) => {

  const {
    isAuthenticated,
    isAdmin,
    isLoading,
  } = useAuth();


  // ==========================================================
  // AUTH LOADING
  // ==========================================================

  if (isLoading) {

    return (

      <div className="min-h-screen bg-background flex items-center justify-center">

        <div className="flex flex-col items-center gap-4">

          <div className="w-10 h-10 border-3 border-purple border-t-transparent rounded-full animate-spin" />

          <p className="text-sm text-text-secondary">

            Loading workspace...

          </p>

        </div>

      </div>

    );

  }


  // ==========================================================
  // NOT LOGGED IN
  // ==========================================================

  if (!isAuthenticated) {

    return (
      <Navigate
        to="/login"
        replace
      />
    );

  }


  // ==========================================================
  // PROJECT MANAGER ONLY
  // ==========================================================

  if (
    adminOnly &&
    !isAdmin
  ) {

    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );

  }


  return children;
};


export default ProtectedRoute;