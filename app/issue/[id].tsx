import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity,
  TextInput
} from 'react-native';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ChevronUp, 
  ChevronDown, 
  MapPin, 
  Clock, 
  Send,
  ArrowLeft,
  Share
} from 'lucide-react-native';
import { useIssues } from '@/hooks/use-issues-store';
import { ISSUE_CATEGORIES, STATUS_COLORS, PRIORITY_COLORS } from '@/constants/categories';

export default function IssueDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { allIssues, vote, userVotes } = useIssues();
  const [comment, setComment] = useState('');

  const issue = allIssues.find(issue => issue.id === id);

  if (!issue) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Issue not found</Text>
      </SafeAreaView>
    );
  }

  const category = ISSUE_CATEGORIES.find(cat => cat.id === issue.category);
  const userVote = userVotes[issue.id];

  const handleVote = (voteType: 'up' | 'down') => {
    vote({ issueId: issue.id, voteType });
  };

  const handleShare = () => {
    console.log('Share functionality would be implemented here');
  };

  const handleAddComment = () => {
    if (!comment.trim()) return;
    console.log('Comment functionality would be implemented here');
    setComment('');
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
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Issue Details',
          headerStyle: { backgroundColor: '#2563EB' },
          headerTintColor: 'white',
          headerTitleStyle: { fontWeight: '600' },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={24} color="white" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
              <Share size={24} color="white" />
            </TouchableOpacity>
          )
        }} 
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.badges}>
            <View style={styles.categoryBadge}>
              <View style={[styles.categoryDot, { backgroundColor: category?.color }]} />
              <Text style={styles.categoryText}>{category?.label}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[issue.status] }]}>
              <Text style={styles.statusText}>{issue.status.replace('-', ' ')}</Text>
            </View>
            {issue.priority === 'urgent' && (
              <View style={[styles.priorityBadge, { backgroundColor: PRIORITY_COLORS.urgent }]}>
                <Text style={styles.priorityText}>URGENT</Text>
              </View>
            )}
          </View>

          <Text style={styles.title}>{issue.title}</Text>
          <Text style={styles.description}>{issue.description}</Text>
        </View>

        {issue.images.length > 0 && (
          <View style={styles.imagesSection}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {issue.images.map((uri) => (
                <Image key={uri} source={{ uri }} style={styles.image} />
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.locationSection}>
          <View style={styles.sectionHeader}>
            <MapPin size={20} color="#6B7280" />
            <Text style={styles.sectionTitle}>Location</Text>
          </View>
          <Text style={styles.locationText}>{issue.location.address}</Text>
          <Text style={styles.coordinatesText}>
            {issue.location.latitude.toFixed(6)}, {issue.location.longitude.toFixed(6)}
          </Text>
        </View>

        <View style={styles.reporterSection}>
          <Text style={styles.sectionTitle}>Reported by</Text>
          <View style={styles.reporterInfo}>
            {issue.reportedBy.avatar && (
              <Image source={{ uri: issue.reportedBy.avatar }} style={styles.avatar} />
            )}
            <View style={styles.reporterDetails}>
              <Text style={styles.reporterName}>{issue.reportedBy.name}</Text>
              <View style={styles.timeContainer}>
                <Clock size={14} color="#9CA3AF" />
                <Text style={styles.timeText}>{formatTimeAgo(issue.reportedAt)}</Text>
              </View>
            </View>
          </View>
        </View>

        {issue.assignedTo && (
          <View style={styles.assignmentSection}>
            <Text style={styles.sectionTitle}>Assigned to</Text>
            <Text style={styles.assignedText}>{issue.assignedTo}</Text>
          </View>
        )}

        {issue.status === 'resolved' && issue.resolutionProof && (
          <View style={styles.resolutionSection}>
            <Text style={styles.sectionTitle}>Resolution Proof</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {issue.resolutionProof.map((uri) => (
                <Image key={uri} source={{ uri }} style={styles.resolutionImage} />
              ))}
            </ScrollView>
            <Text style={styles.resolvedText}>
              Resolved on {new Date(issue.resolvedAt!).toLocaleDateString()}
            </Text>
          </View>
        )}

        <View style={styles.votingSection}>
          <Text style={styles.sectionTitle}>Community Feedback</Text>
          <View style={styles.votingButtons}>
            <TouchableOpacity 
              style={[styles.voteButton, userVote === 'up' && styles.voteButtonActive]}
              onPress={() => handleVote('up')}
            >
              <ChevronUp size={24} color={userVote === 'up' ? '#10B981' : '#6B7280'} />
              <Text style={[styles.voteText, userVote === 'up' && styles.voteTextActive]}>
                Upvote ({issue.upvotes})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.voteButton, userVote === 'down' && styles.voteButtonActive]}
              onPress={() => handleVote('down')}
            >
              <ChevronDown size={24} color={userVote === 'down' ? '#EF4444' : '#6B7280'} />
              <Text style={[styles.voteText, userVote === 'down' && styles.voteTextActive]}>
                Downvote ({issue.downvotes})
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.commentsSection}>
          <Text style={styles.sectionTitle}>
            Comments ({issue.comments.length})
          </Text>
          
          {issue.comments.map(comment => (
            <View key={comment.id} style={styles.comment}>
              {comment.userAvatar && (
                <Image source={{ uri: comment.userAvatar }} style={styles.commentAvatar} />
              )}
              <View style={styles.commentContent}>
                <View style={styles.commentHeader}>
                  <Text style={styles.commentUserName}>{comment.userName}</Text>
                  <Text style={styles.commentTime}>
                    {formatTimeAgo(comment.createdAt)}
                  </Text>
                </View>
                <Text style={styles.commentText}>{comment.text}</Text>
              </View>
            </View>
          ))}

          <View style={styles.addComment}>
            <TextInput
              style={styles.commentInput}
              value={comment}
              onChangeText={setComment}
              placeholder="Add a comment..."
              placeholderTextColor="#9CA3AF"
              multiline
            />
            <TouchableOpacity 
              style={styles.sendButton}
              onPress={handleAddComment}
              disabled={!comment.trim()}
            >
              <Send size={20} color={comment.trim() ? '#2563EB' : '#9CA3AF'} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  backButton: {
    padding: 8
  },
  shareButton: {
    padding: 8
  },
  content: {
    flex: 1
  },
  header: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12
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
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  priorityText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '700'
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8
  },
  description: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24
  },
  imagesSection: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8
  },
  image: {
    width: 200,
    height: 150,
    borderRadius: 8,
    marginRight: 12
  },
  locationSection: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8
  },
  locationText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4
  },
  coordinatesText: {
    fontSize: 12,
    color: '#9CA3AF'
  },
  reporterSection: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8
  },
  reporterInfo: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12
  },
  reporterDetails: {
    flex: 1
  },
  reporterName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 2
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  timeText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginLeft: 4
  },
  assignmentSection: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8
  },
  assignedText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500'
  },
  resolutionSection: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8
  },
  resolutionImage: {
    width: 120,
    height: 90,
    borderRadius: 8,
    marginRight: 8
  },
  resolvedText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500',
    marginTop: 8
  },
  votingSection: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8
  },
  votingButtons: {
    flexDirection: 'row',
    gap: 12
  },
  voteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  voteButtonActive: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0'
  },
  voteText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
    fontWeight: '500'
  },
  voteTextActive: {
    color: '#10B981'
  },
  commentsSection: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 32
  },
  comment: {
    flexDirection: 'row',
    marginBottom: 16
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12
  },
  commentContent: {
    flex: 1
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4
  },
  commentUserName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151'
  },
  commentTime: {
    fontSize: 12,
    color: '#9CA3AF'
  },
  commentText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20
  },
  addComment: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB'
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    maxHeight: 100
  },
  sendButton: {
    padding: 12
  }
});