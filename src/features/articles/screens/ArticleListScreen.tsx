import React, {useCallback, useEffect, useMemo, useRef} from 'react';
import {FlatList, RefreshControl, StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';

import {ArticleCard} from '../components/ArticleCard';
import {SearchBar} from '../components/SearchBar';
import {SortToggle} from '../components/SortToggle';
import {
  loadStories,
  selectSortedFilteredStories,
  setScrollOffset,
  setSearchQuery,
  setSortMode,
} from '../store/articlesSlice';
import {Story, SortMode} from '../types';
import {ArticleListNavigationProp} from '../../../navigation/types';
import {SkeletonLoader} from '../../../shared/components/SkeletonLoader';
import {EmptyState} from '../../../shared/components/EmptyState';
import {ErrorState} from '../../../shared/components/ErrorState';
import {OfflineBanner} from '../../../shared/components/OfflineBanner';
import {useAppDispatch, useAppSelector} from '../../../store';

const ITEM_HEIGHT = 108;

export function ArticleListScreen() {
  const navigation = useNavigation<ArticleListNavigationProp>();
  const flatListRef = useRef<FlatList<Story>>(null);
  const dispatch = useAppDispatch();

  const loading = useAppSelector(s => s.articles.loading);
  const error = useAppSelector(s => s.articles.error);
  const sortMode = useAppSelector(s => s.articles.sortMode);
  const scrollOffset = useAppSelector(s => s.articles.scrollOffset);
  const stories = useAppSelector(selectSortedFilteredStories);

  const hasLoaded = useRef(false);

  useEffect(() => {
    if (!hasLoaded.current) {
      hasLoaded.current = true;
      dispatch(loadStories());
    }
  }, [dispatch]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (scrollOffset > 0 && flatListRef.current) {
        flatListRef.current.scrollToOffset({
          offset: scrollOffset,
          animated: false,
        });
      }
    });
    return unsubscribe;
  }, [navigation, scrollOffset]);

  const handlePress = useCallback(
    (story: Story) => navigation.navigate('ArticleDetail', {story}),
    [navigation],
  );

  const handleSortToggle = useCallback(
    (mode: SortMode) => dispatch(setSortMode(mode)),
    [dispatch],
  );

  const handleSearchChange = useCallback(
    (text: string) => dispatch(setSearchQuery(text)),
    [dispatch],
  );

  const handleScroll = useCallback(
    (event: {nativeEvent: {contentOffset: {y: number}}}) =>
      dispatch(setScrollOffset(event.nativeEvent.contentOffset.y)),
    [dispatch],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<Story> | null | undefined, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    [],
  );

  const keyExtractor = useCallback((item: Story) => String(item.id), []);

  const renderItem = useCallback(
    ({item}: {item: Story}) => <ArticleCard story={item} onPress={handlePress} />,
    [handlePress],
  );

  const ListHeaderComponent = useMemo(
    () => (
      <View style={styles.header}>
        <SearchBar onChangeDebounced={handleSearchChange} />
        <SortToggle sortMode={sortMode} onToggle={handleSortToggle} />
      </View>
    ),
    [handleSearchChange, sortMode, handleSortToggle],
  );

  if (loading && stories.length === 0) {
    return (
      <View style={styles.container}>
        <OfflineBanner />
        {ListHeaderComponent}
        <SkeletonLoader />
      </View>
    );
  }

  if (error && stories.length === 0) {
    return (
      <View style={styles.container}>
        <OfflineBanner />
        <ErrorState message={error} onRetry={() => dispatch(loadStories())} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <OfflineBanner />
      <FlatList
        ref={flatListRef}
        data={stories}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        ListHeaderComponent={ListHeaderComponent}
        ListEmptyComponent={<EmptyState />}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => dispatch(loadStories())}
            tintColor="#ff6600"
            colors={['#ff6600']}
          />
        }
        onScroll={handleScroll}
        scrollEventThrottle={16}
        removeClippedSubviews
        windowSize={10}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f5f5f5'},
  list: {paddingTop: 8, paddingBottom: 20},
  header: {paddingTop: 8, paddingBottom: 4},
});
