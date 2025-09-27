export interface Issue {
    id: string;
    title: string;
    description: string;
    category: IssueCategory;
    status: IssueStatus;
    priority: IssuePriority;
    location: {
      latitude: number;
      longitude: number;
      address: string;
    };
    images: string[];
    reportedBy: {
      id: string;
      name: string;
      avatar?: string;
    };
    reportedAt: string;
    upvotes: number;
    downvotes: number;
    comments: Comment[];
    assignedTo?: string;
    resolvedAt?: string;
    resolutionProof?: string[];
  }
  
  export interface Comment {
    id: string;
    userId: string;
    userName: string;
    userAvatar?: string;
    text: string;
    createdAt: string;
  }
  
  export type IssueCategory = 
    | 'waste'
    | 'potholes'
    | 'streetlights'
    | 'water'
    | 'pollution'
    | 'traffic'
    | 'infrastructure'
    | 'other';
  
  export type IssueStatus = 
    | 'reported'
    | 'verified'
    | 'assigned'
    | 'in-progress'
    | 'resolved'
    | 'rejected';
  
  export type IssuePriority = 'low' | 'medium' | 'high' | 'urgent';
  
  export interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    points: number;
    issuesReported: number;
    issuesResolved: number;
    joinedAt: string;
  }