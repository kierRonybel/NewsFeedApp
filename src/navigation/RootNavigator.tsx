import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

import {ArticleListScreen} from '../features/articles/screens/ArticleListScreen';
import {ArticleDetailScreen} from '../features/articles/screens/ArticleDetailScreen';
import {BookmarksScreen} from '../features/bookmarks/screens/BookmarksScreen';
import {ArticlesStackParamList, RootTabParamList} from './types';

const Stack = createNativeStackNavigator<ArticlesStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

// Styles declared first so module-level option constants can reference them safely
const styles = StyleSheet.create({
  tabIcon: {fontSize: 20},
  tabLabel: {fontSize: 12, fontWeight: '600'},
  headerTitle: {fontWeight: '700'},
});

const TAB_ICONS: Record<string, {active: string; inactive: string}> = {
  NewsStack: {active: '🗞️', inactive: '📰'},
  Bookmarks: {active: '🔖', inactive: '🏷️'},
};

interface TabBarIconProps {
  routeName: string;
  focused: boolean;
}

function TabBarIcon({routeName, focused}: TabBarIconProps) {
  const icons = TAB_ICONS[routeName];
  return (
    <Text style={styles.tabIcon}>{focused ? icons.active : icons.inactive}</Text>
  );
}

const stackScreenOptions = {
  headerTintColor: '#ff6600',
  headerTitleStyle: styles.headerTitle,
  headerBackTitle: 'Back',
} as const;

const bookmarksScreenOptions = {
  title: 'Bookmarks',
  headerShown: true,
  headerTintColor: '#ff6600',
  headerTitleStyle: styles.headerTitle,
} as const;

const tabNavigatorScreenOptions = ({route}: {route: {name: string}}) => ({
  headerShown: false,
  tabBarIcon: ({focused}: {focused: boolean}) => (
    <TabBarIcon routeName={route.name} focused={focused} />
  ),
  tabBarActiveTintColor: '#ff6600',
  tabBarInactiveTintColor: '#aaa',
  tabBarLabelStyle: styles.tabLabel,
});

function NewsStack() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="ArticleList"
        component={ArticleListScreen}
        options={{title: 'News Feed'}}
      />
      <Stack.Screen
        name="ArticleDetail"
        component={ArticleDetailScreen}
        options={{title: 'Story'}}
      />
    </Stack.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={tabNavigatorScreenOptions}>
        <Tab.Screen
          name="NewsStack"
          component={NewsStack}
          options={{title: 'News'}}
        />
        <Tab.Screen
          name="Bookmarks"
          component={BookmarksScreen}
          options={bookmarksScreenOptions}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
