import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Trophy, Medal, Award, Crown, TrendingUp, Users } from 'lucide-react-native';
import { useIssues } from '@/hooks/use-issues-store';

interface LeaderboardUser {
  id: string;
  name: string;
  avatar?: string;
  points: number;
  issuesReported: number;
  issuesResolved: number;
  rank: number;
}

export default function LeaderboardScreen() {
  const { user, allIssues } = useIssues();
  const insets = useSafeAreaInsets();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'all'>('all');

  // Mock leaderboard data - in a real app, this would come from the backend
  const mockUsers: LeaderboardUser[] = [
    {
      id: 'user1',
      name: 'Priya Sharma',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100',
      points: 450,
      issuesReported: 15,
      issuesResolved: 8,
      rank: 1
    },
    {
      id: 'user2',
      name: 'Raj Kumar',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
      points: 380,
      issuesReported: 12,
      issuesResolved: 6,
      rank: 2
    },
    {
      id: 'user3',
      name: 'Amit Singh',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
      points: 320,
      issuesReported: 10,
      issuesResolved: 5,
      rank: 3
    },
    {
      id: 'current_user',
      name: user?.name || 'You',
      points: user?.points || 150,
      issuesReported: user?.issuesReported || 5,
      issuesResolved: user?.issuesResolved || 2,
      rank: 4
    },
    {
      id: 'user4',
      name: 'Sunita Devi',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
      points: 280,
      issuesReported: 8,
      issuesResolved: 4,
      rank: 5
    },
    {
      id: 'user5',
      name: 'Vikram Gupta',
      points: 240,
      issuesReported: 7,
      issuesResolved: 3,
      rank: 6
    }
  ].sort((a, b) => b.points - a.points).map((user, index) => ({ ...user, rank: index + 1 }));

  const currentUserRank = mockUsers.find(u => u.id === 'current_user')?.rank || 0;

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown size={24} color="#FFD700" />;
      case 2:
        return <Medal size={24} color="#C0C0C0" />;
      case 3:
        return <Award size={24} color="#CD7F32" />;
      default:
        return (
          <View style={styles.rankNumber}>
            <Text style={styles.rankNumberText}>{rank}</Text>
          </View>
        );
    }
  };

  const renderTopThree = () => {
    const topThree = mockUsers.slice(0, 3);
    return (
      <View style={styles.podium}>
        {/* Second place */}
        <View style={[styles.podiumPlace, styles.secondPlace]}>
          <View style={styles.podiumAvatar}>
            <Text style={styles.podiumAvatarText}>
              {topThree[1]?.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.podiumName} numberOfLines={1}>{topThree[1]?.name}</Text>
          <Text style={styles.podiumPoints}>{topThree[1]?.points} pts</Text>
          <View style={styles.podiumRank}>
            <Text style={styles.podiumRankText}>2</Text>
          </View>
        </View>

        {/* First place */}
        <View style={[styles.podiumPlace, styles.firstPlace]}>
          <Crown size={32} color="#FFD700" style={styles.crownIcon} />
          <View style={[styles.podiumAvatar, styles.firstPlaceAvatar]}>
            <Text style={styles.podiumAvatarText}>
              {topThree[0]?.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.podiumName} numberOfLines={1}>{topThree[0]?.name}</Text>
          <Text style={styles.podiumPoints}>{topThree[0]?.points} pts</Text>
          <View style={[styles.podiumRank, styles.firstPlaceRank]}>
            <Text style={[styles.podiumRankText, styles.firstPlaceRankText]}>1</Text>
          </View>
        </View>

        {/* Third place */}
        <View style={[styles.podiumPlace, styles.thirdPlace]}>
          <View style={styles.podiumAvatar}>
            <Text style={styles.podiumAvatarText}>
              {topThree[2]?.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.podiumName} numberOfLines={1}>{topThree[2]?.name}</Text>
          <Text style={styles.podiumPoints}>{topThree[2]?.points} pts</Text>
          <View style={styles.podiumRank}>
            <Text style={styles.podiumRankText}>3</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderLeaderboardItem = ({ item }: { item: LeaderboardUser }) => {
    const isCurrentUser = item.id === 'current_user';
    
    return (
      <View style={[styles.leaderboardItem, isCurrentUser && styles.currentUserItem]}>
        <View style={styles.rankContainer}>
          {getRankIcon(item.rank)}
        </View>
        
        <View style={styles.userAvatar}>
          <Text style={styles.userAvatarText}>
            {item.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        
        <View style={styles.userInfo}>
          <Text style={[styles.userName, isCurrentUser && styles.currentUserName]}>
            {item.name} {isCurrentUser && '(You)'}
          </Text>
          <Text style={styles.userStats}>
            {item.issuesReported} reported • {item.issuesResolved} resolved
          </Text>
        </View>
        
        <View style={styles.pointsContainer}>
          <Text style={[styles.points, isCurrentUser && styles.currentUserPoints]}>
            {item.points}
          </Text>
          <Text style={styles.pointsLabel}>pts</Text>
        </View>
      </View>
    );
  };

  const periods = [
    { key: 'week' as const, label: 'This Week' },
    { key: 'month' as const, label: 'This Month' },
    { key: 'all' as const, label: 'All Time' }
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen 
        options={{ 
          title: 'Leaderboard',
          headerStyle: { backgroundColor: '#2563EB' },
          headerTintColor: 'white',
          headerTitleStyle: { fontWeight: '600' }
        }} 
      />
      
      <View style={styles.header}>
        <View style={styles.periodSelector}>
          {periods.map(period => (
            <TouchableOpacity
              key={period.key}
              style={[
                styles.periodButton,
                selectedPeriod === period.key && styles.periodButtonActive
              ]}
              onPress={() => setSelectedPeriod(period.key)}
            >
              <Text style={[
                styles.periodButtonText,
                selectedPeriod === period.key && styles.periodButtonTextActive
              ]}>
                {period.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderTopThree()}
        
        <View style={styles.statsSection}>
          <View style={styles.statCard}>
            <Users size={24} color="#2563EB" />
            <Text style={styles.statNumber}>{mockUsers.length}</Text>
            <Text style={styles.statLabel}>Active Citizens</Text>
          </View>
          <View style={styles.statCard}>
            <TrendingUp size={24} color="#10B981" />
            <Text style={styles.statNumber}>{allIssues.length}</Text>
            <Text style={styles.statLabel}>Total Issues</Text>
          </View>
          <View style={styles.statCard}>
            <Trophy size={24} color="#F59E0B" />
            <Text style={styles.statNumber}>{currentUserRank}</Text>
            <Text style={styles.statLabel}>Your Rank</Text>
          </View>
        </View>

        <View style={styles.leaderboardSection}>
          <Text style={styles.sectionTitle}>Community Leaders</Text>
          <FlatList
            data={mockUsers}
            renderItem={renderLeaderboardItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  header: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 4
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center'
  },
  periodButtonActive: {
    backgroundColor: '#2563EB'
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280'
  },
  periodButtonTextActive: {
    color: 'white'
  },
  content: {
    flex: 1
  },
  podium: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingTop: 32,
    paddingBottom: 24,
    marginBottom: 16
  },
  podiumPlace: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8
  },
  firstPlace: {
    marginBottom: 0
  },
  secondPlace: {
    marginBottom: 20
  },
  thirdPlace: {
    marginBottom: 40
  },
  crownIcon: {
    marginBottom: 8
  },
  podiumAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8
  },
  firstPlaceAvatar: {
    backgroundColor: '#FEF3C7',
    borderWidth: 3,
    borderColor: '#FFD700'
  },
  podiumAvatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#374151'
  },
  podiumName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
    textAlign: 'center'
  },
  podiumPoints: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8
  },
  podiumRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center'
  },
  firstPlaceRank: {
    backgroundColor: '#FFD700'
  },
  podiumRankText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151'
  },
  firstPlaceRankText: {
    color: 'white'
  },
  statsSection: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center'
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
    marginBottom: 4
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center'
  },
  leaderboardSection: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 32
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12
  },
  currentUserItem: {
    backgroundColor: '#F0F9FF',
    marginHorizontal: -16,
    paddingHorizontal: 16,
    borderRadius: 8
  },
  rankContainer: {
    width: 40,
    alignItems: 'center'
  },
  rankNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center'
  },
  rankNumberText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280'
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12
  },
  userAvatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151'
  },
  userInfo: {
    flex: 1,
    marginLeft: 12
  },
  userName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2
  },
  currentUserName: {
    color: '#2563EB'
  },
  userStats: {
    fontSize: 12,
    color: '#6B7280'
  },
  pointsContainer: {
    alignItems: 'flex-end'
  },
  points: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827'
  },
  currentUserPoints: {
    color: '#2563EB'
  },
  pointsLabel: {
    fontSize: 12,
    color: '#6B7280'
  },
  separator: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 4
  }
});