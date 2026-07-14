import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "../screens/auth/LoginScreen";
import RequestAccessScreen from "../screens/auth/RequestAccessScreen";
import colors from "../theme/colors";

const Stack = createNativeStackNavigator();

// Screens shown ONLY when the user is logged out.
const AuthNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="RequestAccess" component={RequestAccessScreen} />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
