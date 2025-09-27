import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Award, MapPin, Calendar, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react-native';
import { useIssues } from '@/hooks/use-issues-store';

export default function ProfileScreen() {
  const { user, allIssues } = useIssues();
  const insets = useSafeAreaInsets();

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const userIssues = allIssues.filter(issue => issue.reportedBy.id === user.id);
  const resolvedIssues = userIssues.filter(issue => issue.status === 'resolved');
  const pendingIssues = userIssues.filter(issue => issue.status !== 'resolved');

  const stats = [
    {
      icon: MapPin,
      label: 'Issues Reported',
      value: userIssues.length,
      color: '#2563EB'
    },
    {
      icon: CheckCircle,
      label: 'Issues Resolved',
      value: resolvedIssues.length,
      color: '#10B981'
    },
    {
      icon: AlertCircle,
      label: 'Pending Issues',
      value: pendingIssues.length,
      color: '#F59E0B'
    },
    {
      icon: Award,
      label: 'Community Points',
      value: user.points,
      color: '#8B5CF6'
    }
  ];

  const achievements = [
    {
      title: 'First Reporter',
      description: 'Reported your first civic issue',
      earned: userIssues.length > 0,
      icon: '🎯'
    },
    {
      title: 'Community Helper',
      description: 'Helped resolve 5 community issues',
      earned: resolvedIssues.length >= 5,
      icon: '🤝'
    },
    {
      title: 'Active Citizen',
      description: 'Reported 10 or more issues',
      earned: userIssues.length >= 10,
      icon: '🏆'
    },
    {
      title: 'Point Collector',
      description: 'Earned 100+ community points',
      earned: user.points >= 100,
      icon: '⭐'
    }
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen 
        options={{ 
          title: 'Profile',
          headerStyle: { backgroundColor: '#2563EB' },
          headerTintColor: 'white',
          headerTitleStyle: { fontWeight: '600' }
        }} 
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.joinDate}>
            <Calendar size={16} color="#6B7280" />
            <Text style={styles.joinDateText}>
              Joined {new Date(user.joinedAt).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Community Impact</Text>
          <View style={styles.statsGrid}>
            {stats.map((stat) => (
              <View key={stat.label} style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                  <stat.icon size={24} color={stat.color} />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <View style={styles.achievementsContainer}>
            {achievements.map((achievement) => (
              <View 
                key={achievement.title} 
                style={[
                  styles.achievementCard,
                  achievement.earned && styles.achievementCardEarned
                ]}
              >
                <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                <View style={styles.achievementContent}>
                  <Text style={[
                    styles.achievementTitle,
                    achievement.earned && styles.achievementTitleEarned
                  ]}>
                    {achievement.title}
                  </Text>
                  <Text style={styles.achievementDescription}>
                    {achievement.description}
                  </Text>
                </View>
                {achievement.earned && (
                  <View style={styles.earnedBadge}>
                    <CheckCircle size={20} color="#10B981" />
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.activityContainer}>
            {userIssues.slice(0, 3).map(issue => (
              <View key={issue.id} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <MapPin size={16} color="#6B7280" />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>{issue.title}</Text>
                  <Text style={styles.activityDate}>
                    {new Date(issue.reportedAt).toLocaleDateString()}
                  </Text>
                </View>
                <View style={[
                  styles.activityStatus,
                  { backgroundColor: issue.status === 'resolved' ? '#10B981' : '#F59E0B' }
                ]}>
                  <Text style={styles.activityStatusText}>
                    {issue.status}
                  </Text>
                </View>
              </View>
            ))}
            {userIssues.length === 0 && (
              <Text style={styles.noActivity}>
                No activity yet. Start by reporting your first issue!
              </Text>
            )}
          </View>
        </View>

        <TouchableOpacity style={styles.leaderboardButton}>
          <TrendingUp size={20} color="#2563EB" />
          <Text style={styles.leaderboardButtonText}>View Community Leaderboard</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  content: {
    flex: 1
  },
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'white',
    marginBottom: 16
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white'
  },
  name: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4
  },
  email: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8
  },
  joinDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  joinDateText: {
    fontSize: 14,
    color: '#6B7280'
  },
  section: {
    backgroundColor: 'white',
    marginBottom: 16,
    padding: 16
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center'
  },
  achievementsContainer: {
    gap: 12
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    opacity: 0.6
  },
  achievementCardEarned: {
    backgroundColor: '#F0FDF4',
    opacity: 1,
    borderWidth: 1,
    borderColor: '#BBF7D0'
  },
  achievementIcon: {
    fontSize: 24,
    marginRight: 12
  },
  achievementContent: {
    flex: 1
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 2
  },
  achievementTitleEarned: {
    color: '#111827'
  },
  achievementDescription: {
    fontSize: 14,
    color: '#9CA3AF'
  },
  earnedBadge: {
    marginLeft: 8
  },
  activityContainer: {
    gap: 12
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  activityContent: {
    flex: 1
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2
  },
  activityDate: {
    fontSize: 12,
    color: '#6B7280'
  },
  activityStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  activityStatusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
    textTransform: 'capitalize'
  },
  noActivity: {
    textAlign: 'center',
    color: '#6B7280',
    fontStyle: 'italic',
    padding: 24
  },
  leaderboardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 32,
    padding: 16,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  leaderboardButtonText: {
    fontSize: 16,
    color: '#2563EB',
    fontWeight: '600'
  }
});