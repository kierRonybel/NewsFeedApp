import React, {useEffect} from 'react';
import {StatusBar} from 'react-native';
import {Provider} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {store, useAppDispatch} from './src/store';
import {hydrateBookmarks} from './src/features/bookmarks/store/bookmarksSlice';
import {RootNavigator} from './src/navigation/RootNavigator';

function AppBootstrap() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(hydrateBookmarks());
  }, [dispatch]);

  return <RootNavigator />;
}

function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <AppBootstrap />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
