import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, Alert, Platform, TouchableOpacity } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';
import { useTheme } from '../ThemeContext';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen({ route, navigation }) {
  const [user, setUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const { isDarkMode } = useTheme();

  useEffect(() => {
    fetchUserProfile();
    fetchUserReviews();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Ошибка', 'Вы не авторизованы');
        navigation.navigate('Auth');
        return;
      }

      const response = await axios.get(`${API_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      Alert.alert('Ошибка', 'Не удалось загрузить профиль пользователя');
      if (error.response && error.response.status === 401) {
        navigation.navigate('Auth');
      }
    }
  };

  const fetchUserReviews = async () => {
    setReviews([
      { id: 1, author: 'Иван', text: 'Отличный продавец!', rating: 5 },
      { id: 2, author: 'Мария', text: 'Быстрая доставка, рекомендую.', rating: 4 },
    ]);
  };

  if (!user) {
    return <View style={styles.container}><Text>Загрузка...</Text></View>;
  }

  return (
    <ScrollView style={[styles.container, isDarkMode && styles.darkContainer]}>
      <View style={styles.content}>
        <Image 
          source={{ uri: user.avatar || 'https://via.placeholder.com/150' }} 
          style={styles.avatar}
        />
        <Text style={[styles.name, isDarkMode && styles.darkText]}>{user.name}</Text>
        <Text style={[styles.email, isDarkMode && styles.darkText]}>{user.email}</Text>
        
        <TouchableOpacity style={styles.notificationButton} onPress={() => navigation.navigate('Notifications')}>
          <Ionicons name="notifications-outline" size={24} color={isDarkMode ? '#FFFFFF' : '#000000'} />
          <Text style={[styles.notificationText, isDarkMode && styles.darkText]}>Уведомления</Text>
        </TouchableOpacity>

        <View style={styles.reviewsSection}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.darkText]}>Отзывы</Text>
          {reviews.map(review => (
            <View key={review.id} style={styles.reviewItem}>
              <Text style={[styles.reviewAuthor, isDarkMode && styles.darkText]}>{review.author}</Text>
              <Text style={[styles.reviewText, isDarkMode && styles.darkText]}>{review.text}</Text>
              <View style={styles.ratingContainer}>
                {[...Array(5)].map((_, i) => (
                  <Ionicons 
                    key={i}
                    name={i < review.rating ? "star" : "star-outline"} 
                    size={16} 
                    color={isDarkMode ? '#FFD700' : '#FFA500'} 
                  />
                ))}
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  darkContainer: {
    backgroundColor: '#1E1E1E',
  },
  content: {
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingHorizontal: 20,
  },
  avatar: {
    width: 150,
    height: 150,
    borderRadius: 75,
    alignSelf: 'center',
    marginBottom: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  email: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
  },
  darkText: {
    color: '#FFFFFF',
  },
  notificationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  notificationText: {
    marginLeft: 10,
    fontSize: 16,
  },
  reviewsSection: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  reviewItem: {
    marginBottom: 15,
    padding: 10,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
  },
  reviewAuthor: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  reviewText: {
    marginBottom: 5,
  },
  ratingContainer: {
    flexDirection: 'row',
  },
});