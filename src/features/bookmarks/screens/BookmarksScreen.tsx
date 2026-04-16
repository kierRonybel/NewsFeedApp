import React, {useCallback} from 'react';
import {Alert, FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';

import {removeBookmark, selectBookmarks} from '../store/bookmarksSlice';
import {Story} from '../../articles/types';
import {parseDomain, relativeTime} from '../../articles/utils/formatters';
import {EmptyState} from '../../../shared/components/EmptyState';
import {BookmarksNavigationProp} from '../../../navigation/types';
import {useAppDispatch, useAppSelector} from '../../../store';

interface BookmarkItemProps {
  story: Story;
  onRemove: (id: number) => void;
  onPress: (story: Story) => void;
}

function BookmarkItem({story, onRemove, onPress}: BookmarkItemProps) {
  const handlePress = useCallback(() => onPress(story), [onPress, story]);
  const handleRemovePress = useCallback(
    () => onRemove(story.id),
    [onRemove, story.id],
  );
  const handleLongPress = useCallback(() => {
    Alert.alert('Remove bookmark', `Remove "${story.title}"?`, [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Remove', style: 'destructive', onPress: handleRemovePress},
    ]);
  }, [story.title, handleRemovePress]);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handlePress}
      onLongPress={handleLongPress}
      activeOpacity={0.7}>
      <View style={styles.cardContent}>
        <Text style={styles.domain}>{parseDomain(story.url)}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {story.title}
        </Text>
        <Text style={styles.meta}>
          ▲ {story.score} · {story.by} · {relativeTime(story.time)}
        </Text>
      </View>
      <TouchableOpacity
        onPress={handleRemovePress}
        hitSlop={8}
        style={styles.removeBtn}
        accessibilityLabel="Remove bookmark">
        <Text style={styles.removeBtnText}>✕</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export function BookmarksScreen() {
  const navigation = useNavigation<BookmarksNavigationProp>();
  const dispatch = useAppDispatch();
  const bookmarks = useAppSelector(selectBookmarks);

  const handleRemove = useCallback(
    (id: number) => dispatch(removeBookmark(id)),
    [dispatch],
  );

  const handlePress = useCallback(
    (story: Story) => {
      navigation.navigate('ArticleDetail', {story});
    },
    [navigation],
  );

  const keyExtractor = useCallback((item: Story) => String(item.id), []);

  const renderItem = useCallback(
    ({item}: {item: Story}) => (
      <BookmarkItem story={item} onRemove={handleRemove} onPress={handlePress} />
    ),
    [handleRemove, handlePress],
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={bookmarks}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="No bookmarks yet"
            message="Tap the bookmark icon on any story to save it here."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f5f5f5'},
  list: {paddingTop: 12, paddingBottom: 20},
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 5,
    padding: 14,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardContent: {flex: 1, marginRight: 8},
  domain: {fontSize: 11, color: '#aaa', marginBottom: 4},
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    lineHeight: 20,
    marginBottom: 6,
  },
  meta: {fontSize: 12, color: '#888'},
  removeBtn: {padding: 4},
  removeBtnText: {fontSize: 14, color: '#ccc'},
});
