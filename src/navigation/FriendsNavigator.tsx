import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import FriendsListScreen from '../screens/friends/FriendsListScreen';
import SearchScreen from '../screens/friends/SearchScreen';
import FriendRequestsScreen from '../screens/friends/FriendRequestsScreen';
import { colors } from '../theme/colors';

const Stack = createStackNavigator();

export default function FriendsNavigator() {
    return (
        <Stack.Navigator
            initialRouteName="FriendsList"
            screenOptions={{
                headerShown: false,
                cardStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Screen name="FriendsList" component={FriendsListScreen} />
            <Stack.Screen name="Search" component={SearchScreen} />
            <Stack.Screen name="FriendRequests" component={FriendRequestsScreen} />
        </Stack.Navigator>
    );
}
