import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import DeveloperDashboardScreen from "../screens/developer/DeveloperDashboardScreen";
import AddSaleScreen from "../screens/developer/AddSaleScreen";
import SalesHistoryScreen from "../screens/developer/SalesHistoryScreen";
import ProfileScreen from "../screens/common/ProfileScreen";
import colors from "../theme/colors";

const Tab = createBottomTabNavigator();
const DashboardStack = createNativeStackNavigator();

// Wrap dashboard in its own stack so "Add Sale" can push on top of it with a header/back button
const DashboardStackNavigator = () => (
  <DashboardStack.Navigator screenOptions={{ headerShown: false }}>
    <DashboardStack.Screen name="DashboardHome" component={DeveloperDashboardScreen} />
    <DashboardStack.Screen
      name="AddSale"
      component={AddSaleScreen}
      options={{ headerShown: true, title: "Add Sale", presentation: "modal" }}
    />
  </DashboardStack.Navigator>
);

// This is the DEVELOPER experience: they only ever see these three tabs.
const DeveloperNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Dashboard: "home",
            History: "list",
            Profile: "person",
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardStackNavigator} />
      <Tab.Screen name="History" component={SalesHistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

export default DeveloperNavigator;
