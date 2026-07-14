import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";
import DevelopersScreen from "../screens/admin/DevelopersScreen";
import DeveloperDetailScreen from "../screens/admin/DeveloperDetailScreen";
import AdminRequestsScreen from "../screens/admin/AdminRequestsScreen";
import ProfileScreen from "../screens/common/ProfileScreen";
import colors from "../theme/colors";

const Tab = createBottomTabNavigator();
const TeamStack = createNativeStackNavigator();

// Wrap developer list in its own stack so tapping a developer can push a detail screen with a header/back button
const TeamStackNavigator = () => (
  <TeamStack.Navigator screenOptions={{ headerShown: false }}>
    <TeamStack.Screen name="DevelopersHome" component={DevelopersScreen} />
    <TeamStack.Screen
      name="DeveloperDetail"
      component={DeveloperDetailScreen}
      options={{ headerShown: true, title: "User Sales" }}
    />
  </TeamStack.Navigator>
);

const OverviewStack = createNativeStackNavigator();
const OverviewStackNavigator = () => (
  <OverviewStack.Navigator screenOptions={{ headerShown: false }}>
    <OverviewStack.Screen name="Dashboard" component={AdminDashboardScreen} />
    <OverviewStack.Screen
      name="DateHistory"
      component={require("../screens/admin/AdminDateHistoryScreen").default}
      options={{ headerShown: true, title: "Daily Sales History" }}
    />
  </OverviewStack.Navigator>
);

// This is the ADMIN experience: overview dashboard + team management. Completely separate from developer tabs.
const AdminNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Overview: "stats-chart",
            Team: "people",
            Requests: "person-add",
            Profile: "person",
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Overview" component={OverviewStackNavigator} />
      <Tab.Screen name="Team" component={TeamStackNavigator} />
      <Tab.Screen name="Requests" component={AdminRequestsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

export default AdminNavigator;
