import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image, Alert, SafeAreaView, ActivityIndicator, TextInput, ScrollView } from 'react-native';
import React, { useState, useCallback } from 'react';
import { useTheme } from '../ThemeContext';

export default function OffersScreen({ navigation }) {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavorites, setShowFavorites] = useState(false);
  const { isDarkMode } = useTheme();
  const [activeFilters, setActiveFilters] = useState({});

  useFocusEffect(
    useCallback(() => {
      fetchOffers();
    }, [showFavorites, searchQuery, activeFilters])
  );

  const fetchOffers = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('Токен не найден');
      }

      const response = await axios.get(`${API_URL}/offers`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          exclude_own: true,
          search: searchQuery,
          favorites_only: showFavorites,
          price_min: activeFilters.price_range?.min,
          price_max: activeFilters.price_range?.max,
        }
      });

      setOffers(response.data);
    } catch (error) {
      console.error('Error fetching offers:', error.response || error);
      Alert.alert('Ошибка', 'Не удалось загрузить объявления');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (offerId) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('Токен не найден');
      }
      const offer = offers.find(o => o.id === offerId);
      const newFavoriteState = !offer.is_favorite;

      if (newFavoriteState) {
        await axios.post(`${API_URL}/favorites/`, { offer_id: offerId }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.delete(`${API_URL}/favorites/${offerId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      setOffers(prevOffers => 
        prevOffers.map(o => 
          o.id === offerId ? { ...o, is_favorite: newFavoriteState } : o
        )
      );

    } catch (error) {
      console.error('Ошибка при изменении избранного:', error);
      if (error.response && error.response.status === 401) {
        Alert.alert('Ошибка авторизации', 'Пожалуйста, войдите в систему заново');
        navigation.navigate('Login');
      } else {
        Alert.alert('Ошибка', 'Не удалось изменить статус избранного. Попробуйте позже.');
      }
    }
  };

  const renderOfferItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.offerItem, isDarkMode && styles.darkOfferItem]}
      onPress={() => navigation.navigate('OfferDetails', { offerId: item.id })}
    >
      <Image source={{ uri: item.image_url || 'https://via.placeholder.com/150' }} style={styles.offerImage} />
      <View style={styles.offerInfo}>
        <Text style={[styles.offerTitle, isDarkMode && styles.darkText]} numberOfLines={2}>{item.title}</Text>
        <Text style={[styles.offerPrice, isDarkMode && styles.darkText]}>{item.price} ₽</Text>
      </View>
      <TouchableOpacity 
        style={[styles.favoriteButton, isDarkMode && styles.darkFavoriteButton]} 
        onPress={() => toggleFavorite(item.id)}
      >
        <Ionicons 
          name={item.is_favorite ? 'heart' : 'heart-outline'} 
          size={24} 
          color={item.is_favorite ? '#FF6B6B' : (isDarkMode ? '#FFFFFF' : '#000000')} 
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const handleSearch = (text) => {
    setSearchQuery(text);
  };

  const applyFilters = (newFilters) => {
    setActiveFilters(newFilters);
    fetchOffers();
  };

  const getActiveFiltersCount = () => {
    return Object.keys(activeFilters).length;
  };

  const renderActiveFilters = () => {
    const filters = [];
    if (activeFilters.price_range) {
      if (activeFilters.price_range.min) {
        filters.push({ key: 'price_min', value: `от ${activeFilters.price_range.min} ₽` });
      }
      if (activeFilters.price_range.max) {
        filters.push({ key: 'price_max', value: `до ${activeFilters.price_range.max} ₽` });
      }
    }
    return filters;
  };

  const removeFilter = (filterKey) => {
    const newFilters = { ...activeFilters };
    if (filterKey === 'price_min' || filterKey === 'price_max') {
      if (newFilters.price_range) {
        delete newFilters.price_range[filterKey === 'price_min' ? 'min' : 'max'];
        if (!newFilters.price_range.min && !newFilters.price_range.max) {
          delete newFilters.price_range;
        }
      }
    } else {
      delete newFilters[filterKey];
    }
    setActiveFilters(newFilters);
    fetchOffers();
  };

  return (
    <SafeAreaView 
      style={[styles.safeArea, isDarkMode && styles.darkContainer]} 
      edges={['top', 'right', 'left']}
    >
      <View style={[styles.headerContainer, isDarkMode && styles.darkHeaderContainer]}>
        <TextInput
          style={[styles.searchInput, isDarkMode && styles.darkSearchInput]}
          placeholder="Поиск объявлений"
          placeholderTextColor={isDarkMode ? '#888' : '#666'}
          value={searchQuery}
          onChangeText={handleSearch}
          onSubmitEditing={fetchOffers}
        />
        <TouchableOpacity
          style={[
            styles.filterButton,
            !showFavorites && styles.activeFilter,
            isDarkMode && styles.darkFilterButton,
            !showFavorites && isDarkMode && styles.darkActiveFilter
          ]}
          onPress={() => setShowFavorites(false)}
        >
          <Text style={[
            styles.filterText,
            !showFavorites && styles.activeFilterText,
            isDarkMode && styles.darkFilterText
          ]}>Все</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            showFavorites && styles.activeFilter,
            isDarkMode && styles.darkFilterButton,
            showFavorites && isDarkMode && styles.darkActiveFilter
          ]}
          onPress={() => setShowFavorites(true)}
        >
          <Text style={[
            styles.filterText,
            showFavorites && styles.activeFilterText,
            isDarkMode && styles.darkFilterText
          ]}>Избранные</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => navigation.navigate('Filter', { 
            filters: activeFilters, 
            onApplyFilters: applyFilters 
          })}
          style={styles.filterIconContainer}
        >
          <Ionicons name="filter" size={24} color={isDarkMode ? '#FFFFFF' : '#000000'} />
          {getActiveFiltersCount() > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{getActiveFiltersCount()}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
      {renderActiveFilters().length > 0 && (
  <View style={[styles.activeFiltersContainer, isDarkMode && styles.darkActiveFiltersContainer]}>
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.activeFiltersContentContainer}
    >
      {renderActiveFilters().map((filter, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.activeFilterChip, isDarkMode && styles.darkActiveFilterChip]}
          onPress={() => removeFilter(filter.key)}
        >
          <Text style={[styles.activeFilterText, isDarkMode && styles.darkActiveFilterText]} numberOfLines={1}>
            {filter.value}
          </Text>
          <Ionicons 
            name="close-circle" 
            size={18} 
            color={isDarkMode ? '#FFFFFF' : '#000000'} 
            style={styles.closeIcon} 
          />
        </TouchableOpacity>
      ))}
      </ScrollView>
    </View>
      )}
      {loading ? (
        <ActivityIndicator size="large" color={isDarkMode ? "#FFFFFF" : "#007AFF"} style={styles.loader} />
      ) : (
        <FlatList
          data={offers}
          renderItem={renderOfferItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          numColumns={2}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F0F0F0',
  },
  darkContainer: {
    backgroundColor: '#1A1A1A',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  darkHeaderContainer: {
    backgroundColor: '#2A2A2A',
    borderBottomColor: '#444444',
  },
  searchInput: {
    flex: 1,
    height: 36,
    borderColor: '#CCCCCC',
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 15,
    color: '#000000',
    backgroundColor: '#F5F5F5',
    marginRight: 10,
  },
  darkSearchInput: {
    borderColor: '#444444',
    color: '#FFFFFF',
    backgroundColor: '#3A3A3A',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 4,
    borderRadius: 16,
    backgroundColor: '#E0E0E0',
  },
  darkFilterButton: {
    backgroundColor: '#444444',
  },
  activeFilter: {
    backgroundColor: '#007AFF',
  },
  darkActiveFilter: {
    backgroundColor: '#0A84FF',
  },
  filterText: {
    color: '#000000',
    fontWeight: '600',
    fontSize: 12,
  },
  darkFilterText: {
    color: '#FFFFFF',
  },
  activeFilterText: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 5,
  },
  offerItem: {
    width: '48%',
    margin: '1%',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  darkOfferItem: {
    backgroundColor: '#2A2A2A',
  },
  offerImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  offerInfo: {
    padding: 10,
  },
  offerTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  offerPrice: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  favoriteButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 15,
    padding: 5,
  },
  darkFavoriteButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  darkText: {
    color: '#FFFFFF',
  },
  filterIconContainer: {
    padding: 5,
  },
  filterBadge: {
    position: 'absolute',
    right: 0,
    top: 0,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  activeFiltersContainer: {
    maxHeight: 50,
    backgroundColor: '#F0F0F0',
  },
  darkActiveFiltersContainer: {
    backgroundColor: '#2A2A2A',
  },
  activeFiltersContentContainer: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0E0E0',
    borderRadius: 15,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginRight: 8,
  },
  darkActiveFilterChip: {
    backgroundColor: '#444444',
  },
  activeFilterText: {
    color: '#000000',
    marginRight: 4,
    fontSize: 12,
  },
  darkActiveFilterText: {
    color: '#FFFFFF',
  },
  closeIcon: {
    marginLeft: 2,
  },
  activeFiltersContainer: {
    height: 50, 
    backgroundColor: '#F0F0F0',
  },
  darkActiveFiltersContainer: {
    backgroundColor: '#2A2A2A',
  },
  activeFiltersContentContainer: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center', 
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0E0E0',
    borderRadius: 15,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginRight: 8,
    height: 30, 
  },
  darkActiveFilterChip: {
    backgroundColor: '#444444',
  },
  activeFilterText: {
    color: '#000000',
    marginRight: 4,
    fontSize: 12,
  },
  darkActiveFilterText: {
    color: '#FFFFFF',
  },
  closeIcon: {
    marginLeft: 2,
  },
});