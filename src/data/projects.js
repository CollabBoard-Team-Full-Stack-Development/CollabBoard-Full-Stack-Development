/**
 * CollabBoard — Project Data
 * Each project has members (user IDs), dates, and status tracking.
 */
export const mockProjects = [
  {
    id: 'proj-1',
    name: 'Website Redesign',
    description: 'Complete overhaul of the marketing website and SaaS web application UI/UX with modern dark theme.',
    startDate: '2026-07-01',
    dueDate: '2026-09-30',
    status: 'active',
    category: 'Design & Frontend',
    color: '#8B5CF6',
    members: ['user-admin', 'user-kasun', 'user-sarah', 'user-david'],
  },
  {
    id: 'proj-2',
    name: 'Mobile App Development',
    description: 'React Native mobile application development for iOS and Android platforms.',
    startDate: '2026-07-15',
    dueDate: '2026-10-31',
    status: 'active',
    category: 'Mobile Development',
    color: '#3B82F6',
    members: ['user-admin', 'user-nimal', 'user-kasun'],
  },
  {
    id: 'proj-3',
    name: 'API Integration',
    description: 'Backend REST API development with Node.js, Express, and MongoDB integration.',
    startDate: '2026-08-01',
    dueDate: '2026-11-15',
    status: 'planning',
    category: 'Backend Engineering',
    color: '#22C55E',
    members: ['user-admin', 'user-nimal', 'user-david'],
  },
  {
    id: 'proj-4',
    name: 'Marketing Campaign Q3',
    description: 'Global enterprise client growth initiative and brand awareness campaign for Q3.',
    startDate: '2026-08-10',
    dueDate: '2026-09-15',
    status: 'active',
    category: 'Marketing & Growth',
    color: '#F59E0B',
    members: ['user-admin', 'user-sarah'],
  },
];