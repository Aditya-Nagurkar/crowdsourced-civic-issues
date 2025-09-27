import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  Alert
} from 'react-native';
import { Stack, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useCameraPermissions } from 'expo-camera';
import { Camera, MapPin, Send, Image as ImageIcon } from 'lucide-react-native';
import { IssueCategory, IssuePriority } from '@/types/issue';
import { ISSUE_CATEGORIES } from '@/constants/categories';
import { useIssues } from '@/hooks/use-issues-store';
import { useTranslation } from 'react-i18next';
import NotificationService from '@/services/NotificationService';

const isWeb = typeof window !== 'undefined';

export default function ReportIssueScreen() {
  const { addIssue, isAddingIssue, user } = useIssues();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>('other');
  const [priority, setPriority] = useState<IssuePriority>('medium');
  const [images, setImages] = useState<string[]>([]);
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    address: string;
  } | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();

  useEffect(() => {
    // Initialize notification service
    NotificationService.getInstance().initialize();
  }, []);

  const getCurrentLocation = async () => {
    if (isWeb) {
      console.log('Location services not available on web. Using default location.');
      setLocation({
        latitude: 28.6139,
        longitude: 77.2090,
        address: 'New Delhi, India'
      });
      return;
    }

    setIsGettingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        if (!isWeb) {
          Alert.alert(
            t('locationPermission'),
            t('locationPermissionMessage'),
            [{ text: t('cancel') }, { text: t('grantPermission'), onPress: getCurrentLocation }]
          );
        }
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      const reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude
      });

      const address = reverseGeocode[0] 
        ? `${reverseGeocode[0].street || ''} ${reverseGeocode[0].city || ''} ${reverseGeocode[0].region || ''}`.trim()
        : 'Unknown location';

      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        address
      });
    } catch (error) {
      console.log('Failed to get current location:', error);
      if (!isWeb) {
        Alert.alert(t('error'), t('locationError'));
      }
    } finally {
      setIsGettingLocation(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImages([...images, result.assets[0].uri]);
    }
  };

  const takePhoto = async () => {
    if (isWeb) {
      // Fallback to image picker on web
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImages([...images, result.assets[0].uri]);
      }
      return;
    }

    if (!cameraPermission?.granted) {
      const permission = await requestCameraPermission();
      if (!permission.granted) {
        Alert.alert(
          t('cameraPermission'),
          t('cameraPermissionMessage'),
          [{ text: t('cancel') }, { text: t('grantPermission'), onPress: takePhoto }]
        );
        return;
      }
    }

    console.log('Camera functionality not implemented for native yet');
  };



  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert(t('error'), 'Please enter a title for the issue');
      return;
    }

    if (!description.trim()) {
      Alert.alert(t('error'), 'Please provide a description');
      return;
    }

    if (!location) {
      Alert.alert(t('error'), 'Please add location information');
      return;
    }

    if (!user) {
      Alert.alert(t('error'), 'User information not available');
      return;
    }

    addIssue({
      title: title.trim(),
      description: description.trim(),
      category,
      status: 'reported',
      priority,
      location,
      images,
      reportedBy: {
        id: user.id,
        name: user.name,
        avatar: user.avatar
      }
    });

    // Send notification
    await NotificationService.getInstance().scheduleLocalNotification(
      t('reportSubmitted'),
      `Your report "${title.trim()}" has been submitted successfully`,
      { type: 'issue_update', issueId: Date.now().toString() }
    );

    Alert.alert(t('success'), t('reportSubmitted'));
    setTitle('');
    setDescription('');
    setCategory('other');
    setPriority('medium');
    setImages([]);
    setLocation(null);
    router.push('/(tabs)/home');
  };

  const selectedCategoryData = ISSUE_CATEGORIES.find(cat => cat.id === category);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen 
        options={{ 
          title: 'Report Issue',
          headerStyle: { backgroundColor: '#2563EB' },
          headerTintColor: 'white',
          headerTitleStyle: { fontWeight: '600' }
        }} 
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.label}>{t('issueTitle')} *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder={t('issueTitle')}
            placeholderTextColor="#9CA3AF"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>{t('category')} *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {ISSUE_CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryButton,
                  category === cat.id && styles.categoryButtonActive
                ]}
                onPress={() => setCategory(cat.id)}
              >
                <View style={[styles.categoryDot, { backgroundColor: cat.color }]} />
                <Text style={[
                  styles.categoryButtonText,
                  category === cat.id && styles.categoryButtonTextActive
                ]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          {selectedCategoryData && (
            <Text style={styles.categoryDescription}>{selectedCategoryData.description}</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Priority Level</Text>
          <View style={styles.priorityContainer}>
            {(['low', 'medium', 'high', 'urgent'] as IssuePriority[]).map(priorityLevel => (
              <TouchableOpacity
                key={priorityLevel}
                style={[
                  styles.priorityButton,
                  priority === priorityLevel && styles.priorityButtonActive
                ]}
                onPress={() => {
                  if (priorityLevel.trim() && priorityLevel.length <= 10) {
                    setPriority(priorityLevel);
                  }
                }}
              >
                <Text style={[
                  styles.priorityText,
                  priority === priorityLevel && styles.priorityTextActive
                ]}>
                  {priorityLevel.charAt(0).toUpperCase() + priorityLevel.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>{t('description')} *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder={t('issueDescription')}
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Photos</Text>
          <View style={styles.imageContainer}>
            {images.map((uri) => (
              <View key={uri} style={styles.imageWrapper}>
                <Image source={{ uri }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => removeImage(images.indexOf(uri))}
                >
                  <Text style={styles.removeImageText}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
            <View style={styles.imageActions}>
              <TouchableOpacity style={styles.imageButton} onPress={takePhoto}>
                <Camera size={24} color="#2563EB" />
                <Text style={styles.imageButtonText}>{t('takePhoto')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                <ImageIcon size={24} color="#2563EB" />
                <Text style={styles.imageButtonText}>{t('selectPhoto')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>{t('location')} *</Text>
          <TouchableOpacity
            style={styles.locationButton}
            onPress={getCurrentLocation}
            disabled={isGettingLocation}
          >
            <MapPin size={20} color="#2563EB" />
            <Text style={styles.locationButtonText}>
              {isGettingLocation ? t('loading') : 
               location ? 'Update location' : t('getCurrentLocation')}
            </Text>
          </TouchableOpacity>
          {location && (
            <View style={styles.locationInfo}>
              <Text style={styles.locationText}>{location.address}</Text>
              <Text style={styles.coordinatesText}>
                {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.submitButton, isAddingIssue && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isAddingIssue}
        >
          <Send size={20} color="white" />
          <Text style={styles.submitButtonText}>
            {isAddingIssue ? t('loading') : t('submit')}
          </Text>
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
    flex: 1,
    padding: 16
  },
  section: {
    marginBottom: 24
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827'
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top'
  },
  categoryScroll: {
    marginBottom: 8
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    marginRight: 8
  },
  categoryButtonActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB'
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500'
  },
  categoryButtonTextActive: {
    color: 'white'
  },
  categoryDescription: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic'
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: 8
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center'
  },
  priorityButtonActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB'
  },
  priorityText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500'
  },
  priorityTextActive: {
    color: 'white'
  },
  imageContainer: {
    gap: 12
  },
  imageWrapper: {
    position: 'relative',
    width: 120,
    height: 120
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 8
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center'
  },
  removeImageText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold'
  },
  imageActions: {
    flexDirection: 'row',
    gap: 12
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    gap: 8
  },
  imageButtonText: {
    fontSize: 14,
    color: '#2563EB',
    fontWeight: '500'
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    gap: 8
  },
  locationButtonText: {
    fontSize: 14,
    color: '#2563EB',
    fontWeight: '500'
  },
  locationInfo: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#F0F9FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD'
  },
  locationText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500'
  },
  coordinatesText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 16,
    borderRadius: 8,
    gap: 8,
    marginBottom: 32
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF'
  },
  submitButtonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600'
  }
});