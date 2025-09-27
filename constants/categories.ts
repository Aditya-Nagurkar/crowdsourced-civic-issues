import { IssueCategory } from '@/types/issue';

export const ISSUE_CATEGORIES: {
  id: IssueCategory;
  label: string;
  icon: string;
  color: string;
  description: string;
}[] = [
  {
    id: 'waste',
    label: 'Waste Management',
    icon: 'Trash2',
    color: '#EF4444',
    description: 'Garbage collection, littering, waste disposal'
  },
  {
    id: 'potholes',
    label: 'Road Issues',
    icon: 'Construction',
    color: '#F59E0B',
    description: 'Potholes, road damage, construction issues'
  },
  {
    id: 'streetlights',
    label: 'Street Lighting',
    icon: 'Lightbulb',
    color: '#EAB308',
    description: 'Broken lights, dark areas, electrical issues'
  },
  {
    id: 'water',
    label: 'Water Supply',
    icon: 'Droplets',
    color: '#3B82F6',
    description: 'Water shortage, leakage, quality issues'
  },
  {
    id: 'pollution',
    label: 'Pollution',
    icon: 'Wind',
    color: '#10B981',
    description: 'Air, water, noise pollution'
  },
  {
    id: 'traffic',
    label: 'Traffic',
    icon: 'Car',
    color: '#8B5CF6',
    description: 'Traffic signals, congestion, parking'
  },
  {
    id: 'infrastructure',
    label: 'Infrastructure',
    icon: 'Building',
    color: '#6B7280',
    description: 'Public buildings, parks, facilities'
  },
  {
    id: 'other',
    label: 'Other',
    icon: 'MoreHorizontal',
    color: '#64748B',
    description: 'Other civic issues'
  }
];

export const STATUS_COLORS = {
  reported: '#6B7280',
  verified: '#3B82F6',
  assigned: '#F59E0B',
  'in-progress': '#8B5CF6',
  resolved: '#10B981',
  rejected: '#EF4444'
};

export const PRIORITY_COLORS = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#EF4444',
  urgent: '#DC2626'
};