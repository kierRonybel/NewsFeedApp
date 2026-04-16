/* eslint-disable react/no-unstable-nested-components */
import React, { memo, useCallback, useLayoutEffect } from 'react';
import {
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import {
  selectIsBookmarked,
  toggleBookmark,
} from '../../bookmarks/store/bookmarksSlice';
import {
  ArticleDetailNavigationProp,
  ArticleDetailRouteProp,
} from '../../../navigation/types';
import { parseDomain, relativeTime } from '../utils/formatters';
import { useAppDispatch, useAppSelector } from '../../../store';

interface HeaderRightProps {
  isBookmarked: boolean;
  onShare: () => void;
  onBookmark: () => void;
}

const HeaderRight = memo(function HeaderRight({
  isBookmarked,
  onShare,
  onBookmark,
}: HeaderRightProps) {
  return (
    <View style={styles.headerButtons}>
      <TouchableOpacity
        onPress={onShare}
        style={styles.headerBtn}
        accessibilityLabel="Share story"
      >
        <Text style={styles.headerBtnText}>Share</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onBookmark}
        style={styles.headerBtn}
        accessibilityLabel={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
      >
        <Text style={styles.headerBtnText}>{isBookmarked ? '🔖' : '🏷️'}</Text>
      </TouchableOpacity>
    </View>
  );
});

export function ArticleDetailScreen() {
  const navigation = useNavigation<ArticleDetailNavigationProp>();
  const route = useRoute<ArticleDetailRouteProp>();
  const { story } = route.params;
  const dispatch = useAppDispatch();

  const isBookmarked = useAppSelector(selectIsBookmarked(story.id));

  const handleBookmark = useCallback(
    () => dispatch(toggleBookmark(story)),
    [dispatch, story],
  );

  const handleShare = useCallback(async () => {
    try {
      await Share.share({
        title: story.title,
        message: `${story.title}\n${story.url}`,
        url: story.url,
      });
    } catch {
      // User cancelled
    }
  }, [story]);

  const handleOpenUrl = useCallback(() => {
    Linking.openURL(story.url).catch(() => {});
  }, [story.url]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <HeaderRight
          isBookmarked={isBookmarked}
          onShare={handleShare}
          onBookmark={handleBookmark}
        />
      ),
    });
  }, [navigation, handleShare, handleBookmark, isBookmarked]);

  const domain = parseDomain(story.url);
  const time = relativeTime(story.time);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.domain}>{domain}</Text>
      <Text style={styles.title}>{story.title}</Text>

      <View style={styles.metaRow}>
        <View style={styles.metaBadge}>
          <Text style={styles.metaBadgeText}>▲ {story.score}</Text>
        </View>
        <View style={styles.metaBadge}>
          <Text style={styles.metaBadgeText}>by {story.by}</Text>
        </View>
        <View style={styles.metaBadge}>
          <Text style={styles.metaBadgeText}>{time}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.urlButton}
        onPress={handleOpenUrl}
        activeOpacity={0.7}
        accessibilityRole="link"
        accessibilityHint="Opens article in browser"
      >
        <Text style={styles.urlText} numberOfLines={2}>
          {story.url}
        </Text>
        <Text style={styles.urlArrow}>→</Text>
      </TouchableOpacity>

      {isBookmarked && (
        <View style={styles.bookmarkBadge}>
          <Text style={styles.bookmarkBadgeText}>🔖 Bookmarked</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, paddingBottom: 40 },
  domain: {
    fontSize: 12,
    color: '#888',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    lineHeight: 30,
    marginBottom: 16,
  },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  metaBadge: {
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  metaBadgeText: { fontSize: 13, color: '#555', fontWeight: '500' },
  urlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff7f0',
    borderWidth: 1,
    borderColor: '#ff6600',
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
  },
  urlText: { flex: 1, fontSize: 13, color: '#ff6600', lineHeight: 18 },
  urlArrow: { fontSize: 16, color: '#ff6600', marginLeft: 8 },
  headerButtons: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  headerBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  headerBtnText: { fontSize: 15, color: '#ff6600', fontWeight: '600' },
  bookmarkBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff3e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  bookmarkBadgeText: { fontSize: 13, color: '#ff6600', fontWeight: '500' },
});
