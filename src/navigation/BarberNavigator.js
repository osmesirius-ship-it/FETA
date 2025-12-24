import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';

// Screens
import BarberProfileScreen from '../screens/barber/BarberProfileScreen';
import PaymentPortalScreen from '../screens/barber/PaymentPortalScreen';
import EarningsScreen from '../screens/barber/EarningsScreen';
import TaxScreen from '../screens/barber/TaxScreen';
import SelectStylesScreen from '../screens/barber/SelectStylesScreen';
import BookingScreen from '../screens/booking/BookingScreen';
import MessagesScreen from '../screens/messages/MessagesScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

const BarberTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'Bookings') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Messages') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Earnings') {
            iconName = focused ? 'wallet' : 'wallet-outline';
          } else if (route.name === 'Styles') {
            iconName = focused ? 'cut' : 'cut-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#4ECDC4',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Profile" 
        component={BarberProfileScreen}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
      <Tab.Screen 
        name="Bookings" 
        component={BookingScreen}
        options={{
          tabBarLabel: 'Bookings',
        }}
      />
      <Tab.Screen 
        name="Messages" 
        component={MessagesScreen}
        options={{
          tabBarLabel: 'Messages',
        }}
      />
      <Tab.Screen 
        name="Earnings" 
        component={EarningsScreen}
        options={{
          tabBarLabel: 'Earnings',
        }}
      />
      <Tab.Screen 
        name="Styles" 
        component={SelectStylesScreen}
        options={{
          tabBarLabel: 'Styles',
        }}
      />
    </Tab.Navigator>
  );
};

const BarberDrawerNavigator = () => {
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerActiveTintColor: '#4ECDC4',
        drawerInactiveTintColor: 'gray',
        headerShown: false,
      }}
    >
      <Drawer.Screen 
        name="Main" 
        component={BarberTabNavigator}
        options={{
          drawerLabel: 'Home',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="PaymentPortal" 
        component={PaymentPortalScreen}
        options={{
          drawerLabel: 'Payment Portal',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="card" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="Tax" 
        component={TaxScreen}
        options={{
          drawerLabel: 'Tax Information',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="document-text" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{
          drawerLabel: 'Settings',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
};

const BarberNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="BarberDrawer" component={BarberDrawerNavigator} />
      
      {/* Stack screens for modals and detailed views */}
      <Stack.Screen 
        name="PaymentPortal" 
        component={PaymentPortalScreen}
        options={{
          headerShown: true,
          title: 'Payment Portal',
          presentation: 'modal',
        }}
      />
      <Stack.Screen 
        name="Earnings" 
        component={EarningsScreen}
        options={{
          headerShown: true,
          title: 'Earnings',
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
};

export default BarberNavigator;
