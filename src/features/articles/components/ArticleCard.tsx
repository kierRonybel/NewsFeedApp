import React, {memo} from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Story} from '../types';
import {faviconUrl, parseDomain, relativeTime} from '../utils/formatters';

interface Props {
  story: Story;
  onPress: (story: Story) => void;
}

function ArticleCardComponent({story, onPress}: Props) {
  const domain = parseDomain(story.url);
  const time = relativeTime(story.time);
  const favicon = faviconUrl(story.url);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(story)}
      activeOpacity={0.7}>
      <View style={styles.header}>
        <Image
          source={{uri: favicon}}
          style={styles.favicon}
          defaultSource={require('../assets/placeholder.png')}
        />
        <Text style={styles.domain} numberOfLines={1}>
          {domain}
        </Text>
      </View>
      <Text style={styles.title} numberOfLines={3}>
        {story.title}
      </Text>
      <View style={styles.meta}>
        <Text style={styles.metaText}>▲ {story.score}</Text>
        <Text style={styles.metaDot}>·</Text>
        <Text style={styles.metaText}>{story.by}</Text>
        <Text style={styles.metaDot}>·</Text>
        <Text style={styles.metaText}>{time}</Text>
      </View>
    </TouchableOpacity>
  );
}

export const ArticleCard = memo(ArticleCardComponent);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 5,
    padding: 14,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  favicon: {
    width: 16,
    height: 16,
    borderRadius: 3,
    marginRight: 6,
  },
  domain: {
    fontSize: 12,
    color: '#888',
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
    lineHeight: 21,
    marginBottom: 8,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaText: {
    fontSize: 12,
    color: '#888',
  },
  metaDot: {
    fontSize: 12,
    color: '#ccc',
    marginHorizontal: 5,
  },
});
