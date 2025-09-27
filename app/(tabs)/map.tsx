import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Alert, TextInput } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapPin, Filter, List, Navigation, Search, X, Layers, Target, RotateCcw } from 'lucide-react-native';

import * as Location from 'expo-location';
import { useIssues } from '@/hooks/use-issues-store';
import IssueCard from '@/components/IssueCard';
import CategoryFilter from '@/components/CategoryFilter';
import { useTranslation } from 'react-i18next';
import { Issue, IssueStatus } from '@/types/issue';
import { MapView, Marker, Callout, PROVIDER_GOOGLE } from '@/components/MapComponents';



export default function MapScreen() {
  const { issues, allIssues } = useIssues();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [showFilters, setShowFilters] = useState(false);
  const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all');
  const [showClustered, setShowClustered] = useState(true);
  const [mapRegion, setMapRegion] = useState({
    latitude: 28.6139, // Default to Delhi
    longitude: 77.2090,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const getCurrentLocation = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          t('locationPermission'),
          t('locationPermissionMessage'),
          [{ text: t('cancel') }, { text: t('grantPermission'), onPress: getCurrentLocation }]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setUserLocation(location);
      setMapRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert(t('error'), t('locationError'));
    }
  }, [t]);

  useEffect(() => {
    getCurrentLocation();
  }, [getCurrentLocation]);

  // Filter issues based on search and status
  const filteredIssues = useMemo(() => {
    let filtered = issues;
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(issue => 
        issue.title.toLowerCase().includes(query) ||
        issue.description.toLowerCase().includes(query) ||
        issue.location.address.toLowerCase().includes(query)
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(issue => issue.status === statusFilter);
    }
    
    return filtered;
  }, [issues, searchQuery, statusFilter]);

  // Group issues by location for better visualization
  const issuesByLocation = useMemo(() => {
    const grouped = filteredIssues.reduce((acc, issue) => {
      const precision = showClustered ? 2 : 4; // Less precision = more clustering
      const key = `${issue.location.latitude.toFixed(precision)},${issue.location.longitude.toFixed(precision)}`;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(issue);
      return acc;
    }, {} as Record<string, typeof filteredIssues>);
    
    console.log('Map: Issues grouped by location:', Object.keys(grouped).length, 'locations');
    console.log('Map: Total filtered issues:', filteredIssues.length);
    return grouped;
  }, [filteredIssues, showClustered]);

  // Statistics
  const stats = useMemo(() => {
    const total = allIssues.length;
    const resolved = allIssues.filter(i => i.status === 'resolved').length;
    const urgent = allIssues.filter(i => i.priority === 'urgent').length;
    const inProgress = allIssues.filter(i => i.status === 'in-progress').length;
    
    return { total, resolved, urgent, inProgress };
  }, [allIssues]);

  const getMarkerColor = (category: string, status?: string) => {
    if (!category || typeof category !== 'string') return '#6B7280';
    
    const colors: Record<string, string> = {
      waste: '#EF4444',
      potholes: '#F97316',
      streetlights: '#EAB308',
      water: '#3B82F6',
      pollution: '#8B5CF6',
      traffic: '#EC4899',
      infrastructure: '#6B7280',
      other: '#10B981',
    };
    
    let baseColor = colors[category] || '#6B7280';
    
    // Modify color based on status
    if (status === 'resolved') {
      return '#10B981'; // Green for resolved
    } else if (status === 'in-progress') {
      return '#F59E0B'; // Amber for in progress
    }
    
    return baseColor;
  };

  const getPriorityColor = (priority: string) => {
    if (!priority || typeof priority !== 'string') return '#6B7280';
    
    const colors: Record<string, string> = {
      low: '#10B981',
      medium: '#F59E0B',
      high: '#EF4444',
      urgent: '#DC2626',
    };
    return colors[priority] || '#6B7280';
  };

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
  };

  const centerOnUserLocation = () => {
    if (userLocation) {
      setMapRegion({
        latitude: userLocation.coords.latitude,
        longitude: userLocation.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } else {
      getCurrentLocation();
    }
  };

  const renderNativeMap = () => {
    try {
      if (!MapView || !Marker || !Callout) {
        console.warn('react-native-maps components not available');
        return renderWebMap();
      }
    } catch (error) {
      console.warn('Error loading map components:', error);
      return renderWebMap();
    }
    
    return (
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          region={mapRegion}
          onRegionChangeComplete={setMapRegion}
          provider={PROVIDER_GOOGLE}
          showsUserLocation={true}
          showsMyLocationButton={false}
          mapType="standard"
          showsCompass={true}
          showsScale={true}
          showsBuildings={true}
          showsTraffic={false}
          showsIndoors={true}
          loadingEnabled={true}
          loadingIndicatorColor="#2563EB"
          loadingBackgroundColor="#F9FAFB"
          moveOnMarkerPress={false}
          showsPointsOfInterest={true}
        >
          {/* User location marker */}
          {userLocation && (
            <Marker
              coordinate={{
                latitude: userLocation.coords.latitude,
                longitude: userLocation.coords.longitude,
              }}
              title="Your Location"
              description="You are here"
              pinColor="#10B981"
            />
          )}

          {/* Issue markers */}
          {Object.keys(issuesByLocation).length === 0 && (
            <Marker
              coordinate={{
                latitude: mapRegion.latitude,
                longitude: mapRegion.longitude,
              }}
              title="No Issues Found"
              description="No issues in this area"
              pinColor="#9CA3AF"
            />
          )}
          
          {Object.entries(issuesByLocation).map(([locationKey, locationIssues]) => {
            const firstIssue = locationIssues[0];
            const isCluster = locationIssues.length > 1;
            
            return (
              <Marker
                key={locationKey}
                coordinate={{
                  latitude: firstIssue.location.latitude,
                  longitude: firstIssue.location.longitude,
                }}
                title={isCluster ? `${locationIssues.length} Issues Here` : firstIssue.title}
                description={isCluster ? firstIssue.location.address : `${t(firstIssue.category)} • ${t(firstIssue.status)}`}
                pinColor={isCluster ? '#2563EB' : getMarkerColor(firstIssue.category, firstIssue.status)}
                onPress={() => setSelectedIssue(firstIssue)}
                tracksViewChanges={false}
              >
                <Callout tooltip={true} onPress={() => setSelectedIssue(firstIssue)}>
                  <View style={styles.callout}>
                    {isCluster ? (
                      <>
                        <Text style={styles.calloutTitle}>
                          {locationIssues.length} Issues Here
                        </Text>
                        <Text style={styles.calloutCategory}>
                          {firstIssue.location.address}
                        </Text>
                        <Text style={styles.calloutVotes}>
                          {locationIssues.map(i => t(i.category)).join(', ')}
                        </Text>
                      </>
                    ) : (
                      <>
                        <Text style={styles.calloutTitle} numberOfLines={2}>
                          {firstIssue.title}
                        </Text>
                        <Text style={styles.calloutCategory}>
                          {t(firstIssue.category)} • {t(firstIssue.status)}
                        </Text>
                        <Text style={styles.calloutVotes}>
                          {firstIssue.upvotes} {t('upvote')}s • Priority: {firstIssue.priority}
                        </Text>
                      </>
                    )}
                  </View>
                </Callout>
              </Marker>
            );
          })}
        </MapView>
        
        <View style={styles.mapControls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={centerOnUserLocation}
          >
            <Target size={20} color="white" />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.controlButton, { backgroundColor: showClustered ? '#2563EB' : '#6B7280' }]}
            onPress={() => setShowClustered(!showClustered)}
          >
            <Layers size={20} color="white" />
          </TouchableOpacity>
        </View>
        
        {selectedIssue && (
          <View style={styles.selectedIssueCard}>
            <IssueCard issue={selectedIssue} />
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedIssue(null)}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  const renderWebMap = () => {
    return (
      <View style={styles.webMapContainer}>
        <View style={styles.mapPlaceholder}>
          <MapPin size={48} color="#9CA3AF" />
          <Text style={styles.mapPlaceholderTitle}>Interactive Map</Text>
          <Text style={styles.mapPlaceholderText}>
            Map view is optimized for mobile. Use the mobile app for full map functionality.
          </Text>
          <View style={styles.mapStats}>
            <View style={styles.mapStat}>
              <Text style={styles.mapStatNumber}>{stats.total}</Text>
              <Text style={styles.mapStatLabel}>Total Issues</Text>
            </View>
            <View style={styles.mapStat}>
              <Text style={styles.mapStatNumber}>{stats.resolved}</Text>
              <Text style={styles.mapStatLabel}>Resolved</Text>
            </View>
            <View style={styles.mapStat}>
              <Text style={styles.mapStatNumber}>{stats.urgent}</Text>
              <Text style={styles.mapStatLabel}>Urgent</Text>
            </View>
            <View style={styles.mapStat}>
              <Text style={styles.mapStatNumber}>{Object.keys(issuesByLocation).length}</Text>
              <Text style={styles.mapStatLabel}>Locations</Text>
            </View>
          </View>
        </View>
        
        <ScrollView style={styles.webLocationGrid} showsVerticalScrollIndicator={false}>
          <View style={styles.webGridHeader}>
            <Text style={styles.webGridTitle}>Issues by Location</Text>
            <Text style={styles.webGridSubtitle}>
              {filteredIssues.length} of {allIssues.length} issues shown
            </Text>
          </View>
          
          {Object.entries(issuesByLocation).map(([locationKey, locationIssues]) => {
            const firstIssue = locationIssues[0];
            const priorityStats = locationIssues.reduce((acc, issue) => {
              acc[issue.priority] = (acc[issue.priority] || 0) + 1;
              return acc;
            }, {} as Record<string, number>);
            
            return (
              <TouchableOpacity 
                key={locationKey} 
                style={styles.webLocationCard}
                onPress={() => setSelectedIssue(firstIssue)}
              >
                <View style={styles.webLocationHeader}>
                  <View style={[styles.webLocationPin, { backgroundColor: getMarkerColor(firstIssue.category, firstIssue.status) }]}>
                    <MapPin size={12} color="white" />
                  </View>
                  <View style={styles.webLocationInfo}>
                    <Text style={styles.webLocationTitle} numberOfLines={1}>
                      {firstIssue.location.address}
                    </Text>
                    <Text style={styles.webLocationCoords}>
                      {firstIssue.location.latitude.toFixed(4)}, {firstIssue.location.longitude.toFixed(4)}
                    </Text>
                  </View>
                  <View style={styles.webLocationBadge}>
                    <Text style={styles.webLocationBadgeText}>{locationIssues.length}</Text>
                  </View>
                </View>
                
                <View style={styles.webLocationMeta}>
                  <View style={styles.webLocationPriorities}>
                    {Object.entries(priorityStats).map(([priority, count]) => (
                      <View key={priority} style={[styles.priorityDot, { backgroundColor: getPriorityColor(priority) }]}>
                        <Text style={styles.priorityCount}>{count}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={styles.webLocationStatus}>
                    {locationIssues.filter(i => i.status === 'resolved').length} resolved
                  </Text>
                </View>
                
                <Text style={styles.webLocationPreview} numberOfLines={2}>
                  {locationIssues.map(issue => issue.title).join(', ')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const renderMap = () => {
    if (Platform.OS === 'web') {
      return renderWebMap();
    }
    
    return renderNativeMap();
  };

  const renderLocationGroup = (locationKey: string, locationIssues: typeof issues) => {
    const firstIssue = locationIssues[0];
    return (
      <View key={locationKey} style={styles.locationGroup}>
        <View style={styles.locationHeader}>
          <MapPin size={16} color="#2563EB" />
          <Text style={styles.locationTitle} numberOfLines={1}>
            {firstIssue.location.address}
          </Text>
          <View style={styles.issueCount}>
            <Text style={styles.issueCountText}>{locationIssues.length}</Text>
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {locationIssues.map(issue => (
            <View key={issue.id} style={styles.horizontalCard}>
              <IssueCard issue={issue} />
            </View>
          ))}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen 
        options={{ 
          title: 'Issue Map',
          headerStyle: { backgroundColor: '#2563EB' },
          headerTintColor: 'white',
          headerTitleStyle: { fontWeight: '600' },
          headerRight: () => (
            <View style={styles.headerActions}>
              <TouchableOpacity 
                style={styles.headerButton}
                onPress={() => setShowFilters(!showFilters)}
              >
                <Filter size={20} color="white" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.headerButton}
                onPress={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
              >
                {viewMode === 'map' ? (
                  <List size={20} color="white" />
                ) : (
                  <Navigation size={20} color="white" />
                )}
              </TouchableOpacity>
            </View>
          )
        }} 
      />
      
      {showFilters && (
        <View style={styles.filtersContainer}>
          <CategoryFilter />
          
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Search size={16} color="#6B7280" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search issues, locations..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#9CA3AF"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <X size={16} color="#6B7280" />
                </TouchableOpacity>
              )}
            </View>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusFilters}>
            {(['all', 'reported', 'verified', 'assigned', 'in-progress', 'resolved'] as const).map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.statusFilterButton,
                  statusFilter === status && styles.statusFilterButtonActive
                ]}
                onPress={() => setStatusFilter(status)}
              >
                <Text style={[
                  styles.statusFilterText,
                  statusFilter === status && styles.statusFilterTextActive
                ]}>
                  {status === 'all' ? 'All Status' : t(status)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          {(searchQuery || statusFilter !== 'all') && (
            <TouchableOpacity style={styles.resetFiltersButton} onPress={resetFilters}>
              <RotateCcw size={16} color="#6B7280" />
              <Text style={styles.resetFiltersText}>Reset Filters</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {viewMode === 'map' ? (
          renderMap()
        ) : (
          <View style={styles.listView}>
            <View style={styles.viewHeader}>
              <Text style={styles.viewTitle}>Issues by Location</Text>
              <Text style={styles.viewSubtitle}>
                {Object.keys(issuesByLocation).length} locations • {filteredIssues.length} of {allIssues.length} issues
              </Text>
              
              <View style={styles.quickStats}>
                <View style={styles.quickStat}>
                  <View style={[styles.quickStatDot, { backgroundColor: '#10B981' }]} />
                  <Text style={styles.quickStatText}>{stats.resolved} Resolved</Text>
                </View>
                <View style={styles.quickStat}>
                  <View style={[styles.quickStatDot, { backgroundColor: '#F59E0B' }]} />
                  <Text style={styles.quickStatText}>{stats.inProgress} In Progress</Text>
                </View>
                <View style={styles.quickStat}>
                  <View style={[styles.quickStatDot, { backgroundColor: '#DC2626' }]} />
                  <Text style={styles.quickStatText}>{stats.urgent} Urgent</Text>
                </View>
              </View>
            </View>
            
            {Object.entries(issuesByLocation).map(([locationKey, locationIssues]) =>
              renderLocationGroup(locationKey, locationIssues)
            )}
            
            {filteredIssues.length === 0 && (
              <View style={styles.emptyState}>
                <MapPin size={48} color="#9CA3AF" />
                <Text style={styles.emptyTitle}>
                  {searchQuery || statusFilter !== 'all' ? 'No matching issues found' : 'No issues to display'}
                </Text>
                <Text style={styles.emptyText}>
                  {searchQuery || statusFilter !== 'all' 
                    ? 'Try adjusting your search or filters'
                    : 'Issues will appear here once they are reported'
                  }
                </Text>
                {(searchQuery || statusFilter !== 'all') && (
                  <TouchableOpacity style={styles.clearFiltersButton} onPress={resetFilters}>
                    <Text style={styles.clearFiltersText}>Clear Filters</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8
  },
  headerButton: {
    padding: 8
  },
  content: {
    flex: 1
  },
  webMapContainer: {
    flex: 1,
    margin: 16,
    gap: 16
  },
  mapPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: 'white',
    borderRadius: 12,
    minHeight: 200
  },
  webLocationGrid: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16
  },
  webGridTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16
  },
  webLocationCard: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6'
  },
  webLocationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  webLocationPin: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  webLocationInfo: {
    flex: 1
  },
  webLocationTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2
  },
  webLocationCoords: {
    fontSize: 12,
    color: '#6B7280'
  },
  webLocationBadge: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  webLocationBadgeText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600'
  },
  webLocationPreview: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20
  },
  mapPlaceholderTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8
  },
  mapPlaceholderText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24
  },
  mapStats: {
    flexDirection: 'row',
    gap: 24,
    flexWrap: 'wrap',
    justifyContent: 'center'
  },
  mapStat: {
    alignItems: 'center'
  },
  mapStatNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563EB',
    marginBottom: 4
  },
  mapStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500'
  },
  listView: {
    flex: 1
  },
  viewHeader: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  viewTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4
  },
  viewSubtitle: {
    fontSize: 14,
    color: '#6B7280'
  },
  locationGroup: {
    backgroundColor: 'white',
    marginBottom: 8,
    paddingVertical: 16
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12
  },
  locationTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginLeft: 8
  },
  issueCount: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  issueCountText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600'
  },
  horizontalCard: {
    width: 300,
    marginLeft: 16
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    minHeight: 300
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center'
  },
  mapContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'white'
  },
  map: {
    flex: 1,
    minHeight: 400,
    width: '100%',
    height: '100%'
  },
  callout: {
    width: 200,
    padding: 8
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4
  },
  calloutCategory: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2
  },
  calloutVotes: {
    fontSize: 11,
    color: '#9CA3AF'
  },
  mapControls: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    gap: 8
  },
  controlButton: {
    backgroundColor: '#2563EB',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5
  },
  filtersContainer: {
    backgroundColor: 'white',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 16
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  searchIcon: {
    marginRight: 8
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827'
  },
  statusFilters: {
    paddingHorizontal: 16,
    paddingTop: 12
  },
  statusFilterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8
  },
  statusFilterButtonActive: {
    backgroundColor: '#2563EB'
  },
  statusFilterText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500'
  },
  statusFilterTextActive: {
    color: 'white'
  },
  resetFiltersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  resetFiltersText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4
  },
  quickStats: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12
  },
  quickStat: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  quickStatDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6
  },
  quickStatText: {
    fontSize: 12,
    color: '#6B7280'
  },
  webGridHeader: {
    marginBottom: 16
  },
  webGridSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4
  },
  webLocationMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  webLocationPriorities: {
    flexDirection: 'row',
    gap: 4
  },
  priorityDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  priorityCount: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600'
  },
  webLocationStatus: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500'
  },
  clearFiltersButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#2563EB',
    borderRadius: 8
  },
  clearFiltersText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500'
  },
  selectedIssueCard: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  closeButtonText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: 'bold'
  }
});