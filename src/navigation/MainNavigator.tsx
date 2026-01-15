import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import FriendsNavigator from './FriendsNavigator';
import InboxNavigator from './InboxNavigator';
import CameraNavigator from './CameraNavigator';
import ProfileNavigator from './ProfileNavigator';

const Tab = createBottomTabNavigator();

// Placeholders for screens not yet implemented
const PlaceholderScreen = () => <></>;

export default function MainNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: colors.background,
                    borderTopColor: colors.border,
                    height: 60,
                    paddingBottom: 8,
                    paddingTop: 8,
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,
                tabBarShowLabel: false,
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName: keyof typeof Ionicons.glyphMap;

                    switch (route.name) {
                        case 'Inbox':
                            iconName = focused ? 'chatbubble' : 'chatbubble-outline';
                            break;
                        case 'Camera':
                            iconName = focused ? 'camera' : 'camera-outline';
                            break;
                        case 'Friends':
                            iconName = focused ? 'people' : 'people-outline';
                            break;
                        case 'Profile':
                            iconName = focused ? 'person' : 'person-outline';
                            break;
                        default:
                            iconName = 'help';
                    }

                    return <Ionicons name={iconName} size={size + 4} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Inbox" component={InboxNavigator} />
            <Tab.Screen name="Camera" component={CameraNavigator} />
            <Tab.Screen name="Friends" component={FriendsNavigator} />
            <Tab.Screen name="Profile" component={ProfileNavigator} />
        </Tab.Navigator>
    );
}
