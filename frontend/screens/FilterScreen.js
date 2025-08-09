import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../ThemeContext';
import axios from 'axios';
import { API_URL } from '../config';
import { Ionicons } from '@expo/vector-icons';

export default function FilterScreen({ navigation, route }) {
  const { isDarkMode } = useTheme();
  const [filters, setFilters] = useState(route.params?.filters || {});
  const [availableFilters, setAvailableFilters] = useState({});

  useEffect(() => {
    fetchAvailableFilters();
  }, []);

  const fetchAvailableFilters = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('Токен не найден');
      }
      const response = await axios.get(`${API_URL}/offers/filters`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data && typeof response.data === 'object') {
        setAvailableFilters(response.data);
      } else {
        console.error('Unexpected response format:', response.data);
        Alert.alert('Ошибка', 'Неожиданный формат данных фильтров');
      }
    } catch (error) {
      console.error('Error fetching filters:', error.response || error);
      if (error.response && error.response.status === 401) {
        Alert.alert('Ошибка авторизации', 'Пожалуйста, войдите в систему заново');
        navigation.navigate('Login');
      } else {
        Alert.alert('Ошибка', 'Не удалось загрузить фильтры. Попробуйте позже.');
      }
    }
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prevFilters => ({
      ...prevFilters,
      [filterName]: value
    }));
  };

  const applyFilters = () => {
    route.params?.onApplyFilters(filters);
    navigation.goBack();
  };

  const resetFilters = () => {
    setFilters({});
  };

  const renderFilterInput = (filterName, filterValue) => {
    if (filterName === 'price_range') {
      return (
        <View style={styles.rangeInputContainer}>
          <TextInput
            style={[styles.rangeInput, isDarkMode && styles.darkInput]}
            value={filters.price_range?.min?.toString() || ''}
            onChangeText={(value) => handleFilterChange('price_range', { ...filters.price_range, min: value })}
            placeholder="Мин цена"
            placeholderTextColor={isDarkMode ? '#888' : '#666'}
            keyboardType="numeric"
          />
          <Text style={[styles.rangeSeparator, isDarkMode && styles.darkText]}>-</Text>
          <TextInput
            style={[styles.rangeInput, isDarkMode && styles.darkInput]}
            value={filters.price_range?.max?.toString() || ''}
            onChangeText={(value) => handleFilterChange('price_range', { ...filters.price_range, max: value })}
            placeholder="Макс цена"
            placeholderTextColor={isDarkMode ? '#888' : '#666'}
            keyboardType="numeric"
          />
        </View>
      );
    } else if (Array.isArray(filterValue)) {
      return (
        <TextInput
          style={[styles.input, isDarkMode && styles.darkInput]}
          value={filters[filterName] || ''}
          onChangeText={(value) => handleFilterChange(filterName, value)}
          placeholder={`Выберите ${filterName}`}
          placeholderTextColor={isDarkMode ? '#888' : '#666'}
        />
      );
    } else if (typeof filterValue === 'boolean') {
      return (
        <Switch
          value={filters[filterName] || false}
          onValueChange={(value) => handleFilterChange(filterName, value)}
          trackColor={{ false: "#767577", true: "#81b0ff" }}
          thumbColor={filters[filterName] ? "#f5dd4b" : "#f4f3f4"}
        />
      );
    }
    return null;
  };

  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.darkContainer]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={isDarkMode ? '#FFFFFF' : '#000000'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDarkMode && styles.darkText]}>Фильтры</Text>
        <TouchableOpacity onPress={resetFilters}>
          <Text style={[styles.resetText, isDarkMode && styles.darkText]}>Сбросить</Text>
        </TouchableOpacity>
      </View>
      <ScrollView>
        {Object.entries(availableFilters).map(([filterName, filterValue]) => (
          <View key={filterName} style={styles.filterItem}>
            <Text style={[styles.filterName, isDarkMode && styles.darkText]}>{filterName}</Text>
            {renderFilterInput(filterName, filterValue)}
          </View>
        ))}
      </ScrollView>
      <TouchableOpacity style={styles.applyButton} onPress={applyFilters}>
        <Text style={styles.applyButtonText}>Применить фильтры</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F0F0',
  },
  darkContainer: {
    backgroundColor: '#1E1E1E',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  resetText: {
    color: '#007AFF',
  },
  filterItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    height: 40,
    borderColor: '#CCCCCC',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    color: '#000000',
  },
  darkInput: {
    borderColor: '#444444',
    color: '#FFFFFF',
    backgroundColor: '#333333',
  },
  rangeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rangeInput: {
    flex: 1,
    height: 40,
    borderColor: '#CCCCCC',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    color: '#000000',
  },
  rangeSeparator: {
    paddingHorizontal: 10,
  },
  applyButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    margin: 15,
    borderRadius: 5,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  darkText: {
    color: '#FFFFFF',
  },
});