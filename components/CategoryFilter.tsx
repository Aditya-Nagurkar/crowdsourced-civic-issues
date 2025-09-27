import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { IssueCategory } from '@/types/issue';
import { ISSUE_CATEGORIES } from '@/constants/categories';
import { useIssues } from '@/hooks/use-issues-store';

export default function CategoryFilter() {
  const { selectedCategory, setSelectedCategory, allIssues } = useIssues();

  const getCategoryCount = (category: IssueCategory | 'all') => {
    if (category === 'all') return allIssues.length;
    return allIssues.filter(issue => issue.category === category).length;
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <TouchableOpacity
          style={[
            styles.filterButton,
            selectedCategory === 'all' && styles.filterButtonActive
          ]}
          onPress={() => setSelectedCategory('all')}
        >
          <Text style={[
            styles.filterText,
            selectedCategory === 'all' && styles.filterTextActive
          ]}>
            All ({getCategoryCount('all')})
          </Text>
        </TouchableOpacity>

        {ISSUE_CATEGORIES.map(category => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.filterButton,
              selectedCategory === category.id && styles.filterButtonActive
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <View style={[styles.categoryDot, { backgroundColor: category.color }]} />
            <Text style={[
              styles.filterText,
              selectedCategory === category.id && styles.filterTextActive
            ]}>
              {category.label} ({getCategoryCount(category.id)})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 8
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  filterButtonActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB'
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6
  },
  filterText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500'
  },
  filterTextActive: {
    color: 'white'
  }
});