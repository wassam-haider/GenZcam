import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import InboxScreen from '../screens/inbox/InboxScreen';
import ViewSnapScreen from '../screens/inbox/ViewSnapScreen';
import ChatScreen from '../screens/inbox/ChatScreen';
import { colors } from '../theme/colors';

export type InboxStackParamList = {
    InboxRoot: undefined;
    ViewSnap: { snapId: string };
    Chat: { friendId: string; friendName: string; friendAvatar?: string };
};

const Stack = createStackNavigator<InboxStackParamList>();

export default function InboxNavigator() {
    return (
        <Stack.Navigator
            initialRouteName="InboxRoot"
            screenOptions={{
                headerShown: false,
                cardStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Screen name="InboxRoot" component={InboxScreen} />
            <Stack.Screen name="ViewSnap" component={ViewSnapScreen} />
            <Stack.Screen name="Chat" component={ChatScreen} />
        </Stack.Navigator>
    );
}
