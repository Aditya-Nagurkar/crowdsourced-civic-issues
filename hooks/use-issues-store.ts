import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect, useMemo } from 'react';
import { Issue, IssueCategory, User } from '@/types/issue';
import { MOCK_ISSUES } from '@/mocks/issues';

const STORAGE_KEYS = {
  ISSUES: 'civic_issues',
  USER: 'civic_user',
  USER_VOTES: 'civic_user_votes'
};

export const [IssuesProvider, useIssues] = createContextHook(() => {
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | 'all'>('all');
  const [userVotes, setUserVotes] = useState<Record<string, 'up' | 'down'>>({});
  const queryClient = useQueryClient();

  // Load user votes from storage
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.USER_VOTES).then(stored => {
      if (stored && stored.trim()) {
        setUserVotes(JSON.parse(stored));
      }
    });
  }, []);

  // Issues query
  const issuesQuery = useQuery({
    queryKey: ['issues'],
    queryFn: async (): Promise<Issue[]> => {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.ISSUES);
      if (stored && stored.trim()) {
        return JSON.parse(stored);
      }
      return MOCK_ISSUES;
    }
  });

  // User query
  const userQuery = useQuery({
    queryKey: ['user'],
    queryFn: async (): Promise<User> => {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      return stored ? JSON.parse(stored) : {
        id: 'current_user',
        name: 'You',
        email: 'user@example.com',
        points: 150,
        issuesReported: 5,
        issuesResolved: 2,
        joinedAt: '2024-01-01T00:00:00Z'
      };
    }
  });

  // Add issue mutation
  const addIssueMutation = useMutation({
    mutationFn: async (newIssue: Omit<Issue, 'id' | 'reportedAt' | 'upvotes' | 'downvotes' | 'comments'>) => {
      const issues = issuesQuery.data || [];
      const issue: Issue = {
        ...newIssue,
        id: Date.now().toString(),
        reportedAt: new Date().toISOString(),
        upvotes: 0,
        downvotes: 0,
        comments: []
      };
      const updatedIssues = [issue, ...issues];
      if (updatedIssues && updatedIssues.length > 0) {
        await AsyncStorage.setItem(STORAGE_KEYS.ISSUES, JSON.stringify(updatedIssues));
      }
      return updatedIssues;
    },
    onSuccess: (updatedIssues) => {
      if (updatedIssues && updatedIssues.length > 0) {
        queryClient.setQueryData(['issues'], updatedIssues);
      }
      // Update user stats
      const currentUser = userQuery.data;
      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          points: currentUser.points + 10,
          issuesReported: currentUser.issuesReported + 1
        };
        queryClient.setQueryData(['user'], updatedUser);
        AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      }
    }
  });

  // Vote mutation
  const voteMutation = useMutation({
    mutationFn: async ({ issueId, voteType }: { issueId: string; voteType: 'up' | 'down' }) => {
      const issues = issuesQuery.data || [];
      const updatedIssues = issues.map(issue => {
        if (issue.id === issueId) {
          const currentVote = userVotes[issueId];
          let upvotes = issue.upvotes;
          let downvotes = issue.downvotes;

          // Remove previous vote if exists
          if (currentVote === 'up') upvotes--;
          if (currentVote === 'down') downvotes--;

          // Add new vote if different from current
          if (currentVote !== voteType) {
            if (voteType === 'up') upvotes++;
            if (voteType === 'down') downvotes++;
          }

          return { ...issue, upvotes, downvotes };
        }
        return issue;
      });

      // Update user votes
      const newUserVotes = { ...userVotes };
      if (userVotes[issueId] === voteType) {
        delete newUserVotes[issueId]; // Remove vote if same
      } else {
        newUserVotes[issueId] = voteType; // Add/change vote
      }

      if (updatedIssues && updatedIssues.length > 0) {
        await AsyncStorage.setItem(STORAGE_KEYS.ISSUES, JSON.stringify(updatedIssues));
      }
      await AsyncStorage.setItem(STORAGE_KEYS.USER_VOTES, JSON.stringify(newUserVotes));
      
      setUserVotes(newUserVotes);
      return updatedIssues;
    },
    onSuccess: (updatedIssues) => {
      if (updatedIssues && updatedIssues.length > 0) {
        queryClient.setQueryData(['issues'], updatedIssues);
      }
    }
  });

  const filteredIssues = issuesQuery.data?.filter(issue => 
    selectedCategory === 'all' || issue.category === selectedCategory
  ) || [];

  return {
    issues: filteredIssues,
    allIssues: issuesQuery.data || [],
    user: userQuery.data,
    selectedCategory,
    setSelectedCategory,
    userVotes,
    addIssue: addIssueMutation.mutate,
    vote: voteMutation.mutate,
    isLoading: issuesQuery.isLoading || userQuery.isLoading,
    isAddingIssue: addIssueMutation.isPending
  };
});