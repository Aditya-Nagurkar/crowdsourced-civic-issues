import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Check if we're in Expo Go and on SDK 53+
const isExpoGo = Constants.appOwnership === 'expo';
const isSDK53Plus = parseInt(Constants.expoVersion?.split('.')[0] || '0') >= 53;
const isExpoGoSDK53Plus = isExpoGo && isSDK53Plus;

// Notification support flags
const NOTIFICATIONS_DISABLED = Platform.OS === 'web' || isExpoGoSDK53Plus;

// Conditional imports for native platforms only (when supported)
let Notifications: any = null;
let Device: any = null;

// Completely avoid importing expo-notifications in Expo Go SDK 53+ to prevent the error
if (Platform.OS !== 'web' && !isExpoGoSDK53Plus) {
  try {
    // Only attempt to load expo-notifications if we're NOT in Expo Go SDK 53+
    Notifications = require('expo-notifications');
    Device = require('expo-device');
    console.log('✅ expo-notifications loaded successfully');
  } catch (error) {
    console.warn('⚠️  expo-notifications not available:', error);
    console.log('📱 Falling back to console-based notifications');
  }
} else {
  if (isExpoGoSDK53Plus) {
    console.log('📱 Expo Go SDK 53+ detected - notifications will use fallback mode');
    console.log('ℹ️  For full notification support, use a development build');
    console.log('✅ In-app notifications and console logs will still work');
  } else if (Platform.OS === 'web') {
    console.log('🌐 Web platform detected - will use browser notifications');
  }
}

export interface NotificationData {
  id: string;
  title: string;
  body: string;
  data?: any;
  timestamp: string;
  read: boolean;
  type: 'issue_update' | 'new_issue' | 'system' | 'achievement';
}

// Configure notification behavior (only when notifications are fully supported)
if (Notifications && !NOTIFICATIONS_DISABLED && !isExpoGoSDK53Plus) {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    console.log('✅ Notification handler configured successfully');
  } catch (error) {
    console.warn('⚠️  Failed to configure notification handler:', error);
  }
}

class NotificationService {
  private static instance: NotificationService;
  private expoPushToken: string | null = null;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async initialize(): Promise<void> {
    if (Platform.OS === 'web') {
      console.log('🌐 Web platform detected - using browser notifications');
      this.initializeWebNotifications();
      return;
    }

    if (isExpoGoSDK53Plus) {
      console.log('📱 Expo Go SDK 53+ detected - using fallback notifications');
      console.log('ℹ️  For full notification support, use a development build');
      console.log('✅ In-app notifications will still work normally');
      return;
    }

    if (!Notifications) {
      console.log('⚠️  expo-notifications not available - using fallback mode');
      return;
    }

    try {
      console.log('🔔 Initializing native notifications...');
      const token = await this.registerForPushNotificationsAsync();
      this.expoPushToken = token;
      if (token) {
        console.log('✅ Push token registered:', token.substring(0, 20) + '...');
      }
    } catch (error) {
      console.error('❌ Failed to initialize notifications:', error);
    }
  }

  private initializeWebNotifications(): void {
    // Check if browser supports notifications
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
          console.log('Web notification permission:', permission);
        });
      }
    } else {
      console.log('Browser does not support notifications');
    }
  }

  private async registerForPushNotificationsAsync(): Promise<string | null> {
    if (Platform.OS === 'web' || !Notifications || !Device || isExpoGoSDK53Plus) {
      if (isExpoGoSDK53Plus) {
        console.log('📱 Push token registration skipped - not supported in Expo Go SDK 53+');
        console.log('ℹ️  Use a development build for push notifications');
      }
      return null;
    }

    let token: string | null = null;

    try {
      if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        
        if (existingStatus !== 'granted') {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }
        
        if (finalStatus !== 'granted') {
          console.log('Failed to get push token for push notification!');
          return null;
        }
        
        try {
          // Use the project ID from the app config
          const pushToken = await Notifications.getExpoPushTokenAsync({
            projectId: Constants.expoConfig?.extra?.eas?.projectId || 'crowdsourced-civic-issue-reporting-atbgcxu',
          });
          token = pushToken.data;
        } catch (error) {
          console.error('Error getting push token:', error);
          console.log('ℹ️  This is normal in development - push tokens require a development build');
        }
      } else {
        console.log('Must use physical device for Push Notifications');
      }

      if (Platform.OS === 'android' && Notifications.AndroidImportance) {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }
    } catch (error) {
      console.error('Error in registerForPushNotificationsAsync:', error);
    }

    return token;
  }

  async scheduleLocalNotification(
    title: string,
    body: string,
    data?: any,
    trigger?: any
  ): Promise<string> {
    if (Platform.OS === 'web') {
      return this.showWebNotification(title, body, data);
    }

    if (isExpoGoSDK53Plus) {
      // Enhanced fallback for Expo Go SDK 53+ - show in-app notification instead
      console.log(`📱 [EXPO GO NOTIFICATION] ${title}`);
      console.log(`   ${body}`);
      if (data) {
        console.log(`   Data:`, data);
      }
      console.log('   💡 Use development build for native notifications');
      
      // You could emit an event here to show an in-app notification banner
      // For now, we'll just return a fallback ID
      return `expo-go-fallback-${Date.now()}`;
    }

    if (!Notifications) {
      console.log(`📱 [FALLBACK] ${title} - ${body}`);
      return `fallback-${Date.now()}`;
    }

    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: 'default',
        },
        trigger: trigger || null,
      });

      console.log(`✅ Notification scheduled: ${title}`);
      return notificationId;
    } catch (error) {
      console.error('❌ Error scheduling notification:', error);
      // Enhanced fallback
      console.log(`📱 [FALLBACK] ${title} - ${body}`);
      return `fallback-error-${Date.now()}`;
    }
  }

  private showWebNotification(title: string, body: string, data?: any): string {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const notification = new Notification(title, {
          body,
          icon: '/favicon.png',
          tag: `notification-${Date.now()}`,
        });
        
        notification.onclick = () => {
          console.log('Web notification clicked:', data);
          notification.close();
        };
        
        // Auto close after 5 seconds
        setTimeout(() => {
          notification.close();
        }, 5000);
        
        return `web-notification-${Date.now()}`;
      } catch (error) {
        console.error('Error showing web notification:', error);
      }
    } else {
      // Fallback: log to console
      console.log(`📱 Notification: ${title} - ${body}`);
    }
    
    return '';
  }

  getExpoPushToken(): string | null {
    return this.expoPushToken;
  }

  // Notification templates for different scenarios
  async notifyIssueStatusUpdate(issueTitle: string, newStatus: string): Promise<void> {
    console.log(`🔄 Issue status update: ${issueTitle} -> ${newStatus}`);
    await this.scheduleLocalNotification(
      'Issue Status Updated',
      `Your report "${issueTitle}" is now ${newStatus}`,
      { type: 'issue_update', status: newStatus }
    );
  }

  async notifyNewIssueNearby(issueTitle: string, distance: string): Promise<void> {
    console.log(`📍 New issue nearby: ${issueTitle} (${distance})`);
    await this.scheduleLocalNotification(
      'New Issue Nearby',
      `"${issueTitle}" reported ${distance} from your location`,
      { type: 'new_issue' }
    );
  }

  async notifyAchievement(achievement: string, points: number): Promise<void> {
    console.log(`🏆 Achievement unlocked: ${achievement} (+${points} points)`);
    await this.scheduleLocalNotification(
      'Achievement Unlocked!',
      `${achievement} - You earned ${points} points!`,
      { type: 'achievement', points }
    );
  }

  // Helper method to check if notifications are fully supported
  isFullySupported(): boolean {
    return Platform.OS !== 'web' && !isExpoGoSDK53Plus && !!Notifications;
  }

  // Helper method to get current notification mode
  getNotificationMode(): 'native' | 'web' | 'expo-go-fallback' | 'disabled' {
    if (Platform.OS === 'web') return 'web';
    if (isExpoGoSDK53Plus) return 'expo-go-fallback';
    if (Notifications) return 'native';
    return 'disabled';
  }

  // Helper method to show current notification status
  getNotificationStatus(): string {
    const mode = this.getNotificationMode();
    switch (mode) {
      case 'native':
        return '✅ Native notifications enabled';
      case 'web':
        return '🌐 Browser notifications available';
      case 'expo-go-fallback':
        return '📱 Expo Go fallback mode (use dev build for full support)';
      default:
        return '❌ Notifications disabled';
    }
  }
}

export default NotificationService;