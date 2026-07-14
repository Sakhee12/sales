import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import LottieView from "lottie-react-native";
import { useAuth } from "../context/AuthContext";
import AuthNavigator from "./AuthNavigator";
import AdminNavigator from "./AdminNavigator";
import DeveloperNavigator from "./DeveloperNavigator";
import colors from "../theme/colors";

/**
 * This is the single source of truth for which set of screens the user sees.
 *
 * - Not authenticated            -> AuthNavigator (role select / login / signup)
 * - Authenticated + role=admin   -> AdminNavigator (overview, team, profile)
 * - Authenticated + role=dev     -> DeveloperNavigator (dashboard, history, profile)
 */
const RootNavigator = () => {
  const { isAuthenticated, role, isLoading } = useAuth();
  const [isAnimationFinished, setIsAnimationFinished] = useState(false);

  // Show the animated splash screen while checking auth OR while the animation plays
  const showSplash = isLoading || !isAnimationFinished;

  if (showSplash) {
    return (
      <View style={styles.splashContainer}>
        <LottieView
          source={require("../../assets/officer-sales.json")}
          autoPlay
          loop={false}
          onAnimationFinish={() => setIsAnimationFinished(true)}
          style={{ width: 250, height: 250 }}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthNavigator />
      ) : role === "admin" ? (
        <AdminNavigator />
      ) : (
        <DeveloperNavigator />
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff", // typically splash screens look best on white or the app bg
  },
});

export default RootNavigator;
