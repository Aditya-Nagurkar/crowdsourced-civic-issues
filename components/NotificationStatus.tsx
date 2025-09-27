import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Bell, AlertCircle, Info } from 'lucide-react-native';
import NotificationService from '@/services/NotificationService';

export default function NotificationStatus() {
  const [status, setStatus] = useState<string>('');
  const [mode, setMode] = useState<'native' | 'web' | 'expo-go-fallback' | 'disabled'>('disabled');

  useEffect(() => {
    const notificationService = NotificationService.getInstance();
    setStatus(notificationService.getNotificationStatus());
    setMode(notificationService.getNotificationMode());
  }, []);

  const getStatusIcon = () => {
    switch (mode) {
      case 'native':
        return <Bell size={16} color="#10B981" />;
      case 'web':
        return <Bell size={16} color="#2563EB" />;
      case 'expo-go-fallback':
        return <Info size={16} color="#F59E0B" />;
      default:
        return <AlertCircle size={16} color="#EF4444" />;
    }
  };

  const getStatusColor = () => {
    switch (mode) {
      case 'native':
        return '#F0FDF4';
      case 'web':
        return '#F0F9FF';
      case 'expo-go-fallback':
        return '#FFFBEB';
      default:
        return '#FEF2F2';
    }
  };

  const getTextColor = () => {
    switch (mode) {
      case 'native':
        return '#065F46';
      case 'web':
        return '#1E40AF';
      case 'expo-go-fallback':
        return '#92400E';
      default:
        return '#991B1B';
    }
  };

  const handleTestNotification = async () => {
    const notificationService = NotificationService.getInstance();
    await notificationService.scheduleLocalNotification(
      'Test Notification',
      'This is a test notification to verify the system is working.',
      { type: 'system', test: true }
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: getStatusColor() }]}>
      <View style={styles.statusRow}>
        {getStatusIcon()}
        <Text style={[styles.statusText, { color: getTextColor() }]}>
          {status}
        </Text>
      </View>
      
      {mode === 'expo-go-fallback' && (
        <View style={styles.infoContainer}>
          <Text style={[styles.infoText, { color: getTextColor() }]}>
            Running in Expo Go SDK 53+. For full notification support, create a development build.
          </Text>
          <Text style={[styles.infoText, { color: getTextColor() }]}>
            In-app notifications and console logs will still work.
          </Text>
        </View>
      )}

      <TouchableOpacity 
        style={[styles.testButton, { borderColor: getTextColor() }]} 
        onPress={handleTestNotification}
      >
        <Text style={[styles.testButtonText, { color: getTextColor() }]}>
          Test Notification
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: 'transparent'
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1
  },
  infoContainer: {
    marginBottom: 8
  },
  infoText: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 2
  },
  testButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: 'flex-start'
  },
  testButtonText: {
    fontSize: 12,
    fontWeight: '500'
  }
});