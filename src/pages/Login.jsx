import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { motion } from 'framer-motion';

import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  Shield,
  User,
  UserPlus,
} from 'lucide-react';

import Logo from '../components/layout/Logo';
import Button from '../components/layout/Button';

import { useAuth } from '../context/AuthContext';


export const Login = () => {

  const navigate = useNavigate();

  const {
    login,
    register,
    isAuthenticated,
  } = useAuth();


  // ==========================================================
  // LOGIN STATE
  // ==========================================================

  const [activeTab, setActiveTab] =
    useState('admin');

  const [email, setEmail] =
    useState('admin@collabboard.com');

  const [password, setPassword] =
    useState('admin123');

  const [showPassword, setShowPassword] =
    useState(false);

  const [rememberMe, setRememberMe] =
    useState(true);

  const [error, setError] =
    useState('');

  const [isSubmitting, setIsSubmitting] =
    useState(false);


  // ==========================================================
  // REGISTRATION STATE
  // ==========================================================

  const [showRegister, setShowRegister] =
    useState(false);

  const [registerData, setRegisterData] =
    useState({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      jobTitle: '',
      department: '',
      role: 'employee',
    });

  const [registeredUsername, setRegisteredUsername] =
    useState('');


  // ==========================================================
  // REDIRECT IF ALREADY LOGGED IN
  // ==========================================================

  useEffect(() => {

    if (isAuthenticated) {

      navigate(
        '/dashboard',
        { replace: true }
      );

    }

  }, [
    isAuthenticated,
    navigate,
  ]);


  // ==========================================================
  // LOGIN TAB CHANGE
  // ==========================================================

  const handleTabChange = (tab) => {

    setActiveTab(tab);

    setError('');

    if (tab === 'admin') {

      setEmail(
        'admin@collabboard.com'
      );

      setPassword('admin123');

    } else {

      setEmail(
        'kasun@collabboard.com'
      );

      setPassword('employee123');

    }

  };


  // ==========================================================
  // LOGIN
  // ==========================================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError('');

    setIsSubmitting(true);


    await new Promise(
      (resolve) =>
        setTimeout(resolve, 400)
    );


    const result =
      login(
        email,
        password
      );


    setIsSubmitting(false);


    if (result.success) {

      navigate('/dashboard');

    } else {

      setError(result.error);

    }

  };


  // ==========================================================
  // REGISTRATION INPUT
  // ==========================================================

  const handleRegisterChange = (field, value) => {

    setRegisterData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setError('');

  };


  // ==========================================================
  // REGISTER
  // ==========================================================

  const handleRegister = async (e) => {

    e.preventDefault();

    setError('');


    if (
      !registerData.name.trim() ||
      !registerData.email.trim() ||
      !registerData.password
    ) {

      setError(
        'Please complete all required fields.'
      );

      return;

    }


    if (
      registerData.password !==
      registerData.confirmPassword
    ) {

      setError(
        'Passwords do not match.'
      );

      return;

    }


    if (
      registerData.password.length < 6
    ) {

      setError(
        'Password must contain at least 6 characters.'
      );

      return;

    }


    const result =
      register(registerData);


    if (!result.success) {

      setError(result.error);

      return;

    }


    setRegisteredUsername(
      result.username
    );


    setRegisterData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      jobTitle: '',
      department: '',
      role: 'employee',
    });

  };


  // ==========================================================
  // RENDER
  // ==========================================================

  return (

    <div className="min-h-screen w-full bg-[#090B13] flex items-center justify-center p-4 relative overflow-hidden">

      {/* Background */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-purple/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-hover/15 rounded-full blur-[120px] pointer-events-none" />


      <motion.div

        initial={{
          opacity: 0,
          y: 20,
        }}

        animate={{
          opacity: 1,
          y: 0,
        }}

        transition={{
          duration: 0.4,
        }}

        className="w-full max-w-md glass-card rounded-3xl p-8 border border-border/80 shadow-2xl relative z-10"

      >

        {/* ==================================================
            HEADER
        ================================================== */}

        <div className="flex flex-col items-center text-center mb-6">

          <Logo className="mb-4" />

          <h2 className="text-2xl font-bold text-text-primary tracking-tight">

            Welcome Back

          </h2>

          <p className="text-xs text-text-secondary mt-1">

            Sign in to access your collaborative workspace

          </p>

        </div>


        {/* ==================================================
            LOGIN ROLE TABS
        ================================================== */}

        <div className="flex gap-2 mb-6 p-1 bg-card rounded-xl border border-border">

          <button

            type="button"

            onClick={() =>
              handleTabChange('admin')
            }

            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'admin'
                ? 'bg-gradient-to-r from-purple to-purple-hover text-white shadow-purple-glow'
                : 'text-text-secondary hover:text-text-primary'
            }`}

          >

            <Shield className="w-3.5 h-3.5" />

            Project Manager

          </button>


          <button

            type="button"

            onClick={() =>
              handleTabChange('employee')
            }

            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'employee'
                ? 'bg-gradient-to-r from-purple to-purple-hover text-white shadow-purple-glow'
                : 'text-text-secondary hover:text-text-primary'
            }`}

          >

            <User className="w-3.5 h-3.5" />

            Employee

          </button>

        </div>


        {/* ==================================================
            ERROR
        ================================================== */}

        {error && (

          <motion.div

            initial={{
              opacity: 0,
              y: -10,
            }}

            animate={{
              opacity: 1,
              y: 0,
            }}

            className="mb-4 px-4 py-2.5 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs font-medium"

          >

            {error}

          </motion.div>

        )}


        {/* ==================================================
            LOGIN FORM
        ================================================== */}

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          {/* Username / Email */}

          <div>

            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">

              Email or Username

            </label>


            <div className="relative">

              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">

                <Mail className="w-4 h-4" />

              </div>


              <input

                type="text"

                required

                value={email}

                onChange={(e) =>
                  setEmail(e.target.value)
                }

                placeholder="email@example.com or @username"

                className="w-full pl-10 pr-4 py-2.5 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all"

              />

            </div>

          </div>


          {/* Password */}

          <div>

            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">

              Password

            </label>


            <div className="relative">

              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">

                <Lock className="w-4 h-4" />

              </div>


              <input

                type={
                  showPassword
                    ? 'text'
                    : 'password'
                }

                required

                value={password}

                onChange={(e) =>
                  setPassword(e.target.value)
                }

                placeholder="••••••••"

                className="w-full pl-10 pr-10 py-2.5 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all"

              />


              <button

                type="button"

                onClick={() =>
                  setShowPassword(
                    !showPassword
                  )
                }

                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-text-muted hover:text-text-primary transition-colors"

                aria-label="Toggle password visibility"

              >

                {showPassword
                  ? <EyeOff className="w-4 h-4" />
                  : <Eye className="w-4 h-4" />
                }

              </button>

            </div>

          </div>


          {/* Remember Me */}

          <div className="flex items-center justify-between text-xs pt-1">

            <label className="flex items-center gap-2 cursor-pointer text-text-secondary hover:text-text-primary">

              <input

                type="checkbox"

                checked={rememberMe}

                onChange={(e) =>
                  setRememberMe(
                    e.target.checked
                  )
                }

                className="rounded bg-card border-border text-purple focus:ring-purple/40"

              />

              <span>
                Remember me
              </span>

            </label>

          </div>


          {/* Login Button */}

          <Button

            type="submit"

            variant="primary"

            fullWidth

            size="lg"

            className="mt-2"

            disabled={isSubmitting}

          >

            {isSubmitting ? (

              <>

                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />

                <span>
                  Signing in...
                </span>

              </>

            ) : (

              <>

                <span>
                  Sign In to Workspace
                </span>

                <ArrowRight className="w-4 h-4" />

              </>

            )}

          </Button>

        </form>


        {/* ==================================================
            REGISTRATION
        ================================================== */}

        <div className="mt-6 pt-6 border-t border-border">

          {!showRegister ? (

            <button

              type="button"

              onClick={() => {

                setShowRegister(true);
                setError('');
                setRegisteredUsername('');

              }}

              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-border text-sm font-semibold text-text-secondary hover:text-text-primary hover:bg-cardHover transition-all"

            >

              <UserPlus className="w-4 h-4" />

              New user? Create an account

            </button>

          ) : (

            <div className="space-y-4">

              <div className="flex items-center justify-between">

                <div>

                  <h3 className="text-sm font-bold text-text-primary">

                    Create New Account

                  </h3>

                  <p className="text-[10px] text-text-muted mt-1">

                    Register as a Project Manager or Employee

                  </p>

                </div>


                <button

                  type="button"

                  onClick={() => {

                    setShowRegister(false);
                    setError('');
                    setRegisteredUsername('');

                  }}

                  className="text-xs text-text-muted hover:text-text-primary"

                >

                  Cancel

                </button>

              </div>


              {/* Successful Registration */}

              {registeredUsername ? (

                <div className="p-4 rounded-xl bg-success/10 border border-success/30">

                  <p className="text-sm font-semibold text-success">

                    Registration successful!

                  </p>


                  <p className="text-xs text-text-secondary mt-2">

                    Your unique username is:

                  </p>


                  <p className="text-lg font-bold text-text-primary mt-1">

                    @{registeredUsername}

                  </p>


                  <p className="text-[11px] text-text-muted mt-2">

                    Use this username or your email address to log in.

                  </p>


                  <button

                    type="button"

                    onClick={() => {

                      setEmail(
                        registerData.email
                      );

                      setShowRegister(false);
                      setRegisteredUsername('');

                    }}

                    className="mt-4 w-full py-2 rounded-lg bg-purple text-white text-xs font-semibold"

                  >

                    Go to Login

                  </button>

                </div>

              ) : (

                <form
                  onSubmit={handleRegister}
                  className="space-y-3"
                >

                  {/* Name */}

                  <input

                    type="text"

                    required

                    placeholder="Full Name *"

                    value={
                      registerData.name
                    }

                    onChange={(e) =>
                      handleRegisterChange(
                        'name',
                        e.target.value
                      )
                    }

                    className="w-full px-3.5 py-2.5 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"

                  />


                  {/* Email */}

                  <input

                    type="email"

                    required

                    placeholder="Email Address *"

                    value={
                      registerData.email
                    }

                    onChange={(e) =>
                      handleRegisterChange(
                        'email',
                        e.target.value
                      )
                    }

                    className="w-full px-3.5 py-2.5 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"

                  />


                  {/* Job Title */}

                  <input

                    type="text"

                    placeholder="Job Title"

                    value={
                      registerData.jobTitle
                    }

                    onChange={(e) =>
                      handleRegisterChange(
                        'jobTitle',
                        e.target.value
                      )
                    }

                    className="w-full px-3.5 py-2.5 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"

                  />


                  {/* Department */}

                  <input

                    type="text"

                    placeholder="Department"

                    value={
                      registerData.department
                    }

                    onChange={(e) =>
                      handleRegisterChange(
                        'department',
                        e.target.value
                      )
                    }

                    className="w-full px-3.5 py-2.5 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"

                  />


                  {/* Role */}

                  <select

                    value={
                      registerData.role
                    }

                    onChange={(e) =>
                      handleRegisterChange(
                        'role',
                        e.target.value
                      )
                    }

                    className="w-full px-3.5 py-2.5 text-sm bg-card border border-border rounded-xl text-text-primary focus:outline-none focus:border-purple"

                  >

                    <option value="employee">
                      Employee / Member
                    </option>

                    <option value="admin">
                      Project Manager
                    </option>

                  </select>


                  {/* Password */}

                  <input

                    type="password"

                    required

                    placeholder="Password *"

                    value={
                      registerData.password
                    }

                    onChange={(e) =>
                      handleRegisterChange(
                        'password',
                        e.target.value
                      )
                    }

                    className="w-full px-3.5 py-2.5 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"

                  />


                  {/* Confirm Password */}

                  <input

                    type="password"

                    required

                    placeholder="Confirm Password *"

                    value={
                      registerData.confirmPassword
                    }

                    onChange={(e) =>
                      handleRegisterChange(
                        'confirmPassword',
                        e.target.value
                      )
                    }

                    className="w-full px-3.5 py-2.5 text-sm bg-card border border-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-purple"

                  />


                  <Button

                    type="submit"

                    variant="primary"

                    fullWidth

                    size="lg"

                  >

                    <UserPlus className="w-4 h-4" />

                    Create Account

                  </Button>

                </form>

              )}

            </div>

          )}

        </div>


        {/* ==================================================
            DEMO CREDENTIALS
        ================================================== */}

        <div className="mt-6 p-3 rounded-xl bg-card/60 border border-border/50">

          <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-2">

            Demo Credentials

          </p>


          <div className="space-y-1.5 text-xs text-text-secondary">

            <div className="flex items-center justify-between">

              <span className="text-text-muted">
                Project Manager:
              </span>

              <span className="font-mono text-text-primary">
                admin@collabboard.com / admin123
              </span>

            </div>


            <div className="flex items-center justify-between">

              <span className="text-text-muted">
                Employee:
              </span>

              <span className="font-mono text-text-primary">
                kasun@collabboard.com / employee123
              </span>

            </div>

          </div>

        </div>

      </motion.div>

    </div>

  );

};


export default Login;