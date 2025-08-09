import React, { useState, useEffect } from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { View, Text, StyleSheet, Alert, Image, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '../config';
import { useTheme } from '../ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const Tab = createMaterialTopTabNavigator();
const Stack = createStackNavigator();

const ProfileTab = ({ user }) => {
  const { isDarkMode } = useTheme();
  
  if (!user) return null;
  
  return (
    <ScrollView style={[styles.tabContent, isDarkMode && styles.darkContainer]}>
      <View style={styles.content}>
        <Image 
          source={user.avatar ? { uri: user.avatar } : require('../assets/default-avatar.png')} 
          style={styles.avatar} 
        />
        <Text style={[styles.name, isDarkMode && styles.darkText]}>{user.name || 'Пользователь'}</Text>
        <Text style={[styles.email, isDarkMode && styles.darkText]}>{user.email}</Text>
        
        <Text style={[styles.sectionTitle, isDarkMode && styles.darkText]}>О себе</Text>
        <Text style={[styles.bio, isDarkMode && styles.darkText]}>{user.bio || 'Информация отсутствует'}</Text>
        
        <Text style={[styles.sectionTitle, isDarkMode && styles.darkText]}>Контакты</Text>
        <Text style={[styles.contactInfo, isDarkMode && styles.darkText]}>
          {user.phone || 'Телефон не указан'}
        </Text>
      </View>
    </ScrollView>
  );
};

const SettingsTab = ({ navigation, toggleTheme, updateUser }) => {
  const { isDarkMode } = useTheme();
  
  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('userId');
      navigation.reset({
        index: 0,
        routes: [{ name: 'Auth' }],
      });
    } catch (error) {
      console.error('Error logging out:', error);
      Alert.alert('Ошибка', 'Не удалось выйти из аккаунта');
    }
  };
  
  return (
    <ScrollView style={[styles.tabContent, isDarkMode && styles.darkContainer]}>
      <View style={styles.content}>
        <TouchableOpacity 
          style={[styles.settingItem, isDarkMode && { borderBottomColor: '#444' }]}
          onPress={() => navigation.navigate('EditProfile', { updateUser })}
        >
          <Text style={[styles.settingText, isDarkMode && styles.darkText]}>Редактировать профиль</Text>
          <Ionicons name="chevron-forward" size={24} color={isDarkMode ? "#FFFFFF" : "#000000"} />
        </TouchableOpacity>
        
        <View style={[styles.settingItem, isDarkMode && { borderBottomColor: '#444' }]}>
          <Text style={[styles.settingText, isDarkMode && styles.darkText]}>Темная тема</Text>
          <Switch value={isDarkMode} onValueChange={toggleTheme} />
        </View>
        
        <TouchableOpacity 
          style={[styles.settingItem, isDarkMode && { borderBottomColor: '#444' }]}
          onPress={() => navigation.navigate('ChangePassword')}
        >
          <Text style={[styles.settingText, isDarkMode && styles.darkText]}>Изменить пароль</Text>
          <Ionicons name="chevron-forward" size={24} color={isDarkMode ? "#FFFFFF" : "#000000"} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Выйти из аккаунта</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};


export default function UserProfileScreen({ navigation, route }) {
  const [user, setUser] = useState(null);
  const { isDarkMode, toggleTheme } = useTheme();
  const userId = route.params?.userId;

  useEffect(() => {
    fetchUserProfile();
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const endpoint = userId ? `${API_URL}/users/${userId}` : `${API_URL}/users/me`;
      
      const response = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      Alert.alert('Ошибка', 'Не удалось загрузить профиль пользователя');
    }
  };

  const updateUser = (newUserData) => {
    setUser(newUserData);
  };

  if (!user) {
    return (
      <View style={[styles.container, isDarkMode && styles.darkContainer]}>
        <Text style={[styles.loadingText, isDarkMode && styles.darkText]}>Загрузка...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, isDarkMode && styles.darkContainer]} edges={['top']}>
      <View style={styles.tabContainer}>
        <Tab.Navigator
          screenOptions={{
            tabBarStyle: { 
              backgroundColor: isDarkMode ? '#2A2A2A' : '#FFFFFF',
            },
            tabBarLabelStyle: { 
              color: isDarkMode ? '#FFFFFF' : '#000000',
              fontSize: 16,
            },
            tabBarIndicatorStyle: { 
              backgroundColor: isDarkMode ? '#FFFFFF' : '#000000',
            },
          }}
        >
          <Tab.Screen 
            name="Profile"
            options={{
              tabBarLabel: 'Профиль',
              tabBarIcon: ({ color }) => (
                <Ionicons name="person-outline" color={color} size={24} />
              ),
            }}
          >
            {() => <ProfileTab user={user} />}
          </Tab.Screen>
          
          <Tab.Screen 
            name="Settings"
            options={{
              tabBarLabel: 'Настройки',
              tabBarIcon: ({ color }) => (
                <Ionicons name="settings-outline" color={color} size={24} />
              ),
            }}
          >
            {() => <SettingsTab navigation={navigation} toggleTheme={toggleTheme} updateUser={updateUser} />}
          </Tab.Screen>
        </Tab.Navigator>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tabTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10,
    color: '#000000',
  },
  tabContent: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  darkContainer: {
    backgroundColor: '#1A1A1A',
  },
  tabContainer: {
    flex: 1,
    marginTop: 10,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#000000',
  },
  content: {
    padding: 20,
  },
  avatar: {
    width: 150,
    height: 150,
    borderRadius: 75,
    alignSelf: 'center',
    marginBottom: 10,
  },
  changePhotoText: {
    color: '#007AFF',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  darkInput: {
    borderColor: '#444',
    color: '#FFFFFF',
    backgroundColor: '#333',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  email: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  bio: {
    fontSize: 16,
    marginBottom: 20,
  },
  contactInfo: {
    fontSize: 16,
    marginBottom: 10,
  },
  darkText: {
    color: '#FFFFFF',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  settingText: {
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    padding: 10,
    borderRadius: 5,
    marginTop: 20,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  offerItem: {
    width: 150,
    marginRight: 10,
  },
  offerImage: {
    width: 150,
    height: 150,
    borderRadius: 10,
  },
  offerInfo: {
    padding: 5,
  },
  offerTitle: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  offerPrice: {
    fontSize: 14,
    color: '#007AFF',
  },
  header: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  darkHeader: {
    borderBottomColor: '#444',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});