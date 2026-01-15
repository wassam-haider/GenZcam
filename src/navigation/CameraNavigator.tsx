import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import CameraScreen from '../screens/camera/CameraScreen';
import PreviewScreen from '../screens/camera/PreviewScreen';
import SendToScreen from '../screens/camera/SendToScreen';
import { colors } from '../theme/colors';

export type CameraStackParamList = {
    CameraRoot: undefined;
    Preview: {
        mediaType: 'image' | 'video';
        uri: string;
    };
    SendTo: {
        mediaType: 'image' | 'video';
        uri: string;
        caption?: string;
    };
};

const Stack = createStackNavigator<CameraStackParamList>();

export default function CameraNavigator() {
    return (
        <Stack.Navigator
            initialRouteName="CameraRoot"
            screenOptions={{
                headerShown: false,
                cardStyle: { backgroundColor: colors.black },
            }}
        >
            <Stack.Screen name="CameraRoot" component={CameraScreen} />
            <Stack.Screen name="Preview" component={PreviewScreen} />
            <Stack.Screen name="SendTo" component={SendToScreen} />
        </Stack.Navigator>
    );
}
