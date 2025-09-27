import { Issue } from '@/types/issue';

export const MOCK_ISSUES: Issue[] = [
  {
    id: '1',
    title: 'Broken streetlight on Main Street',
    description: 'The streetlight near the bus stop has been broken for over a week. It\'s creating safety concerns for pedestrians at night.',
    category: 'streetlights',
    status: 'verified',
    priority: 'high',
    location: {
      latitude: 28.6139,
      longitude: 77.2090,
      address: 'Main Street, Connaught Place, New Delhi'
    },
    images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'],
    reportedBy: {
      id: 'user1',
      name: 'Priya Sharma',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100'
    },
    reportedAt: '2024-01-15T10:30:00Z',
    upvotes: 23,
    downvotes: 2,
    comments: [
      {
        id: 'c1',
        userId: 'user2',
        userName: 'Raj Kumar',
        text: 'I can confirm this. Very dangerous at night.',
        createdAt: '2024-01-15T11:00:00Z'
      }
    ],
    assignedTo: 'Delhi Electricity Board'
  },
  {
    id: '2',
    title: 'Garbage not collected for 3 days',
    description: 'The garbage bins in Sector 15 haven\'t been emptied for three days. It\'s starting to smell and attracting stray animals.',
    category: 'waste',
    status: 'in-progress',
    priority: 'medium',
    location: {
      latitude: 28.5355,
      longitude: 77.3910,
      address: 'Sector 15, Noida, Uttar Pradesh'
    },
    images: ['https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=400'],
    reportedBy: {
      id: 'user3',
      name: 'Amit Singh',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100'
    },
    reportedAt: '2024-01-14T08:15:00Z',
    upvotes: 45,
    downvotes: 1,
    comments: [],
    assignedTo: 'Noida Municipal Corporation'
  },
  {
    id: '3',
    title: 'Large pothole causing accidents',
    description: 'There\'s a massive pothole on the highway that has already caused two minor accidents. Urgent repair needed.',
    category: 'potholes',
    status: 'assigned',
    priority: 'urgent',
    location: {
      latitude: 28.4595,
      longitude: 77.0266,
      address: 'NH-8, Gurgaon, Haryana'
    },
    images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'],
    reportedBy: {
      id: 'user4',
      name: 'Sunita Devi',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100'
    },
    reportedAt: '2024-01-13T16:45:00Z',
    upvotes: 67,
    downvotes: 0,
    comments: [
      {
        id: 'c2',
        userId: 'user5',
        userName: 'Vikram Gupta',
        text: 'This needs immediate attention!',
        createdAt: '2024-01-13T17:00:00Z'
      }
    ],
    assignedTo: 'PWD Haryana'
  },
  {
    id: '4',
    title: 'Water leakage in residential area',
    description: 'Continuous water leakage from the main pipeline is causing waterlogging and wastage.',
    category: 'water',
    status: 'resolved',
    priority: 'medium',
    location: {
      latitude: 28.7041,
      longitude: 77.1025,
      address: 'Model Town, Delhi'
    },
    images: ['https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=400'],
    reportedBy: {
      id: 'user6',
      name: 'Ravi Patel',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'
    },
    reportedAt: '2024-01-10T12:00:00Z',
    upvotes: 34,
    downvotes: 0,
    comments: [],
    assignedTo: 'Delhi Jal Board',
    resolvedAt: '2024-01-12T14:30:00Z',
    resolutionProof: ['https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400']
  }
];