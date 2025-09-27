import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';

const resources = {
  en: {
    translation: {
      // Navigation
      issues: 'Issues',
      map: 'Map',
      report: 'Report',
      leaderboard: 'Leaderboard',
      profile: 'Profile',
      
      // Issue Categories
      waste: 'Waste Management',
      potholes: 'Potholes',
      streetlights: 'Street Lights',
      water: 'Water Issues',
      pollution: 'Pollution',
      traffic: 'Traffic',
      infrastructure: 'Infrastructure',
      other: 'Other',
      
      // Status
      reported: 'Reported',
      verified: 'Verified',
      assigned: 'Assigned',
      'in-progress': 'In Progress',
      resolved: 'Resolved',
      rejected: 'Rejected',
      
      // Priority
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      urgent: 'Urgent',
      
      // Common
      title: 'Title',
      description: 'Description',
      category: 'Category',
      location: 'Location',
      submit: 'Submit',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      back: 'Back',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      
      // Report Form
      reportIssue: 'Report Issue',
      issueTitle: 'Issue Title',
      issueDescription: 'Describe the issue',
      selectCategory: 'Select Category',
      takePhoto: 'Take Photo',
      selectPhoto: 'Select Photo',
      getCurrentLocation: 'Get Current Location',
      reportSubmitted: 'Issue reported successfully!',
      
      // Voting
      upvote: 'Upvote',
      downvote: 'Downvote',
      votes: 'votes',
      
      // Profile
      points: 'Points',
      issuesReported: 'Issues Reported',
      issuesResolved: 'Issues Resolved',
      joinedAt: 'Joined',
      
      // Notifications
      notifications: 'Notifications',
      noNotifications: 'No notifications',
      
      // Search
      search: 'Search',
      searchIssues: 'Search issues...',
      
      // Permissions
      cameraPermission: 'Camera Permission',
      cameraPermissionMessage: 'We need camera permission to take photos of issues',
      locationPermission: 'Location Permission',
      locationPermissionMessage: 'We need location permission to report issues accurately',
      grantPermission: 'Grant Permission',
      
      // Errors
      networkError: 'Network error. Please try again.',
      locationError: 'Unable to get location',
      cameraError: 'Unable to access camera',
      uploadError: 'Failed to upload image',
    }
  },
  hi: {
    translation: {
      // Navigation
      issues: 'समस्याएं',
      map: 'नक्शा',
      report: 'रिपोर्ट',
      leaderboard: 'लीडरबोर्ड',
      profile: 'प्रोफ़ाइल',
      
      // Issue Categories
      waste: 'कचरा प्रबंधन',
      potholes: 'गड्ढे',
      streetlights: 'स्ट्रीट लाइट',
      water: 'पानी की समस्या',
      pollution: 'प्रदूषण',
      traffic: 'यातायात',
      infrastructure: 'बुनियादी ढांचा',
      other: 'अन्य',
      
      // Status
      reported: 'रिपोर्ट किया गया',
      verified: 'सत्यापित',
      assigned: 'सौंपा गया',
      'in-progress': 'प्रगति में',
      resolved: 'हल किया गया',
      rejected: 'अस्वीकृत',
      
      // Priority
      low: 'कम',
      medium: 'मध्यम',
      high: 'उच्च',
      urgent: 'तत्काल',
      
      // Common
      title: 'शीर्षक',
      description: 'विवरण',
      category: 'श्रेणी',
      location: 'स्थान',
      submit: 'जमा करें',
      cancel: 'रद्द करें',
      save: 'सहेजें',
      delete: 'हटाएं',
      edit: 'संपादित करें',
      back: 'वापस',
      loading: 'लोड हो रहा है...',
      error: 'त्रुटि',
      success: 'सफलता',
      
      // Report Form
      reportIssue: 'समस्या रिपोर्ट करें',
      issueTitle: 'समस्या का शीर्षक',
      issueDescription: 'समस्या का वर्णन करें',
      selectCategory: 'श्रेणी चुनें',
      takePhoto: 'फोटो लें',
      selectPhoto: 'फोटो चुनें',
      getCurrentLocation: 'वर्तमान स्थान प्राप्त करें',
      reportSubmitted: 'समस्या सफलतापूर्वक रिपोर्ट की गई!',
      
      // Voting
      upvote: 'अपवोट',
      downvote: 'डाउनवोट',
      votes: 'वोट',
      
      // Profile
      points: 'अंक',
      issuesReported: 'रिपोर्ट की गई समस्याएं',
      issuesResolved: 'हल की गई समस्याएं',
      joinedAt: 'शामिल हुए',
      
      // Notifications
      notifications: 'सूचनाएं',
      noNotifications: 'कोई सूचना नहीं',
      
      // Search
      search: 'खोजें',
      searchIssues: 'समस्याएं खोजें...',
      
      // Permissions
      cameraPermission: 'कैमरा अनुमति',
      cameraPermissionMessage: 'समस्याओं की फोटो लेने के लिए हमें कैमरा अनुमति चाहिए',
      locationPermission: 'स्थान अनुमति',
      locationPermissionMessage: 'समस्याओं को सटीक रूप से रिपोर्ट करने के लिए हमें स्थान अनुमति चाहिए',
      grantPermission: 'अनुमति दें',
      
      // Errors
      networkError: 'नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।',
      locationError: 'स्थान प्राप्त करने में असमर्थ',
      cameraError: 'कैमरा एक्सेस करने में असमर्थ',
      uploadError: 'छवि अपलोड करने में विफल',
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getLocales()[0]?.languageCode || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;