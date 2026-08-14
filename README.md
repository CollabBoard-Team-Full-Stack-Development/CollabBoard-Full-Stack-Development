# CollabBoard — Week 1

A modern collaborative Kanban-style project management application built with React and Vite.

CollabBoard is being developed progressively across multiple milestones. Week 1 focuses on the React frontend, reusable components, mock data and the initial user interface.

## Project Overview

CollabBoard allows a team to manage projects and tasks through a Kanban-style interface.

The main task workflow is:

```text
To Do → In Progress → Done
```

The project brief identifies CollabBoard as the recommended collaborative Kanban task board where teams can create boards, add tasks and move tasks between columns.

## Week 1 Goals

The Week 1 milestone focuses on:

* React application setup
* Reusable component architecture
* Kanban board interface
* Task cards
* Task columns
* Project management interface
* Dashboard
* Authentication UI
* Mock data
* Responsive layout
* Local client-side state
* Initial repository structure

## Technology Stack

### Frontend

* React
* Vite
* React Router
* Tailwind CSS
* Lucide React
* Framer Motion
* JavaScript

### Current Data Layer

Week 1 uses mock/local data.

The following data sets are currently available:

```text
Projects
Tasks
Users
Activities
```

## Project Structure

```text
src/
│
├── assets/
│
├── components/
│   ├── layout/
│   │   ├── ActivityItem.jsx
│   │   ├── AppLayout.jsx
│   │   ├── Avatar.jsx
│   │   ├── Button.jsx
│   │   ├── DashboardHeader.jsx
│   │   ├── FilterBar.jsx
│   │   ├── Logo.jsx
│   │   ├── Modal.jsx
│   │   ├── Navbar.jsx
│   │   ├── PriorityBadge.jsx
│   │   ├── Sidebar.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── TaskCard.jsx
│   │   └── TaskColumn.jsx
│   │
│   ├── modals/
│   │   ├── EmployeeModal.jsx
│   │   ├── NewReminderModal.jsx
│   │   ├── NewTaskModal.jsx
│   │   ├── ProjectModal.jsx
│   │   └── TaskDetailModal.jsx
│   │
│   └── ProtectedRoute.jsx
│
├── context/
│   ├── AppContext.jsx
│   └── AuthContext.jsx
│
├── data/
│   ├── activities.js
│   ├── projects.js
│   ├── tasks.js
│   └── users.js
│
├── hooks/
│   └── useLocalStorage.js
│
├── pages/
│   ├── Activity.jsx
│   ├── Boards.jsx
│   ├── Calendar.jsx
│   ├── Dashboard.jsx
│   ├── Employees.jsx
│   ├── Login.jsx
│   ├── Projects.jsx
│   ├── Settings.jsx
│   └── Tasks.jsx
│
├── App.jsx
└── main.jsx
```

## Main Pages

### Dashboard

Provides an overview of:

* task statistics
* projects
* activities
* team information

### Projects

Allows users to view and manage projects.

### Tasks

Displays tasks using the Kanban workflow.

### Boards

Provides the main task board experience.

### Calendar

Displays task dates and deadlines.

### Activity

Displays recent project and task activity.

### Employees

Provides team member management functionality.

### Settings

Provides application preferences and settings.

### Login

Provides the initial authentication interface.

## Component Architecture

The main frontend architecture is:

```text
App
│
├── AuthProvider
│
├── AppProvider
│
└── Router
    │
    ├── Login
    │
    └── ProtectedRoute
        │
        └── AppLayout
            │
            ├── Sidebar
            ├── Navbar
            │
            └── Page
                │
                ├── TaskColumn
                │
                └── TaskCard
```

## Week 1 Data Flow

```text
Mock Data
   ↓
AppContext
   ↓
React Components
   ↓
User Interface
```

Local storage is also used for selected application state and preferences.

## Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

Enter the project directory:

```bash
cd collabboard
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The Vite development server will display the local URL in the terminal.

## Build

To create a production build:

```bash
npm run build
```

## Development

Recommended workflow:

```text
Create feature branch
        ↓
Develop feature
        ↓
Test locally
        ↓
Commit changes
        ↓
Push branch
        ↓
Pull Request
        ↓
Merge into main
```

The project brief recommends feature branches and pull requests and specifically states that commit history is considered during grading.

## Week 1 Scope

Week 1 intentionally focuses on the frontend.

The backend is not yet the source of truth.

Current Week 1 limitations include:

* no Express backend
* no MongoDB
* no persistent server database
* no JWT server authentication
* no WebSocket synchronization
* no Docker
* no automated CI test pipeline

These features are introduced in later milestones.

## Next Milestone — Week 2

Week 2 introduces the Express REST API and JWT authentication.

Expected architecture:

```text
React Frontend
      ↓
API Service
      ↓
Express REST API
      ↓
Server Data Layer
```

Week 2 will include:

* Express
* REST endpoints
* JWT authentication
* protected API routes
* task CRUD
* project CRUD
* frontend/API integration
* API contract documentation

MongoDB/Mongoose should remain a Week 3 task.

## Project Milestones

| Milestone | Focus                           |
| --------- | ------------------------------- |
| M1        | React static frontend           |
| M2        | Express REST API + JWT          |
| M3        | MongoDB + offline persistence   |
| M4        | Automated tests + CI            |
| M5        | Real-time + Docker + deployment |

The official brief defines M1 as the static frontend skeleton and M2 as the working REST API/JWT stage.

## Team

CollabBoard is developed as a group project.

Team members should rotate responsibilities across:

* Frontend
* Backend
* Testing
* DevOps

This supports the project's requirement that every member touches different layers of the application.
