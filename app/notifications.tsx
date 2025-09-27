import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Stack, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NotificationCenter, { Notification } from '@/components/NotificationCenter';
import NotificationStatus from '@/components/NotificationStatus';

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  
  // Mock notifications - in a real app, these would come from the backend
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Issue Status Updated',
      message: 'Your reported streetlight issue has been assigned to Delhi Electricity Board.',
      type: 'info',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      read: false,
      actionable: true,
      issueId: '1'
    },
    {
      id: '2',
      title: 'Issue Resolved!',
      message: 'The water leakage issue you reported has been successfully resolved.',
      type: 'success',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
      read: false,
      actionable: true,
      issueId: '4'
    },
    {
      id: '3',
      title: 'Community Validation',
      message: 'Your issue report has received 5 upvotes from the community.',
      type: 'success',
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
      read: true
    },
    {
      id: '4',
      title: 'Achievement Unlocked',
      message: 'Congratulations! You earned the "Community Helper" badge.',
      type: 'success',
      timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week ago
      read: true
    }
  ]);

  const handleNotificationPress = (notification: Notification) => {
    if (notification.issueId) {
      // Navigate to issue detail
      router.push(`/issue/${notification.issueId}`);
    }
    
    // Mark as read
    if (!notification.read) {
      handleMarkAsRead(notification.id);
    }
  };

  const handleMarkAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      )
    );
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen 
        options={{ 
          title: 'Notifications',
          headerStyle: { backgroundColor: '#2563EB' },
          headerTintColor: 'white',
          headerTitleStyle: { fontWeight: '600' }
        }} 
      />
      
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.statusContainer}>
          <NotificationStatus />
        </View>
        
        <NotificationCenter
          notifications={notifications}
          onNotificationPress={handleNotificationPress}
          onMarkAsRead={handleMarkAsRead}
          onClearAll={handleClearAll}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  scrollContainer: {
    flex: 1
  },
  statusContainer: {
    padding: 16,
    paddingBottom: 0
  }
});