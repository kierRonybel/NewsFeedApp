import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, View} from 'react-native';

function SkeletonItem() {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [opacity]);

  return (
    <Animated.View style={[styles.card, {opacity}]}>
      <View style={styles.row}>
        <View style={styles.favicon} />
        <View style={styles.titleBlock} />
      </View>
      <View style={styles.metaBlock} />
    </Animated.View>
  );
}

export function SkeletonLoader() {
  return (
    <View>
      {Array.from({length: 8}).map((_, i) => (
        <SkeletonItem key={i} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 14,
    borderRadius: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  favicon: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: '#e0e0e0',
    marginRight: 10,
  },
  titleBlock: {
    flex: 1,
    height: 16,
    borderRadius: 4,
    backgroundColor: '#e0e0e0',
  },
  metaBlock: {
    width: '50%',
    height: 12,
    borderRadius: 4,
    backgroundColor: '#e0e0e0',
  },
});
