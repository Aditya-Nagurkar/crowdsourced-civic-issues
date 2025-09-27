import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { router } from 'expo-router';
import { ChevronUp, ChevronDown, MessageCircle, MapPin, Clock } from 'lucide-react-native';
import { Issue } from '@/types/issue';
import { ISSUE_CATEGORIES, STATUS_COLORS, PRIORITY_COLORS } from '@/constants/categories';
import { useIssues } from '@/hooks/use-issues-store';

interface IssueCardProps {
  issue: Issue;
}

export default function IssueCard({ issue }: IssueCardProps) {
  const { vote, userVotes } = useIssues();
  const category = ISSUE_CATEGORIES.find(cat => cat.id === issue.category);
  const userVote = userVotes[issue.id];

  const handleVote = (voteType: 'up' | 'down') => {
    vote({ issueId: issue.id, voteType });
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => router.push(`/issue/${issue.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.categoryBadge}>
          <View style={[styles.categoryDot, { backgroundColor: category?.color }]} />
          <Text style={styles.categoryText}>{category?.label}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[issue.status] }]}>
          <Text style={styles.statusText}>{issue.status.replace('-', ' ')}</Text>
        </View>
      </View>

      <Text style={styles.title}>{issue.title}</Text>
      <Text style={styles.description} numberOfLines={2}>{issue.description}</Text>

      {issue.images.length > 0 && (
        <Image source={{ uri: issue.images[0] }} style={styles.image} />
      )}

      <View style={styles.location}>
        <MapPin size={14} color="#6B7280" />
        <Text style={styles.locationText} numberOfLines={1}>{issue.location.address}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.userInfo}>
          {issue.reportedBy.avatar && (
            <Image source={{ uri: issue.reportedBy.avatar }} style={styles.avatar} />
          )}
          <Text style={styles.userName}>{issue.reportedBy.name}</Text>
          <View style={styles.timeContainer}>
            <Clock size={12} color="#9CA3AF" />
            <Text style={styles.timeText}>{formatTimeAgo(issue.reportedAt)}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity 
            style={[styles.voteButton, userVote === 'up' && styles.voteButtonActive]}
            onPress={() => handleVote('up')}
          >
            <ChevronUp size={16} color={userVote === 'up' ? '#10B981' : '#6B7280'} />
            <Text style={[styles.voteText, userVote === 'up' && styles.voteTextActive]}>
              {issue.upvotes}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.voteButton, userVote === 'down' && styles.voteButtonActive]}
            onPress={() => handleVote('down')}
          >
            <ChevronDown size={16} color={userVote === 'down' ? '#EF4444' : '#6B7280'} />
            <Text style={[styles.voteText, userVote === 'down' && styles.voteTextActive]}>
              {issue.downvotes}
            </Text>
          </TouchableOpacity>

          <View style={styles.commentButton}>
            <MessageCircle size={16} color="#6B7280" />
            <Text style={styles.commentText}>{issue.comments.length}</Text>
          </View>
        </View>
      </View>

      {issue.priority === 'urgent' && (
        <View style={[styles.priorityBadge, { backgroundColor: PRIORITY_COLORS.urgent }]}>
          <Text style={styles.priorityText}>URGENT</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6
  },
  categoryText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500'
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  statusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
    textTransform: 'capitalize'
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 12
  },
  image: {
    width: '100%',
    height: 160,
    borderRadius: 8,
    marginBottom: 12
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  locationText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
    flex: 1
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8
  },
  userName: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
    marginRight: 8
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  timeText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginLeft: 2
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  voteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: '#F9FAFB'
  },
  voteButtonActive: {
    backgroundColor: '#F0FDF4'
  },
  voteText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 2,
    fontWeight: '500'
  },
  voteTextActive: {
    color: '#10B981'
  },
  commentButton: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  commentText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
    fontWeight: '500'
  },
  priorityBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8
  },
  priorityText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '700'
  }
});