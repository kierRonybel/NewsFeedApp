import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {SortMode} from '../types';

interface Props {
  sortMode: SortMode;
  onToggle: (mode: SortMode) => void;
}

function SortToggleComponent({sortMode, onToggle}: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.btn, sortMode === 'score' && styles.btnActive]}
        onPress={() => onToggle('score')}
        accessibilityRole="button"
        accessibilityState={{selected: sortMode === 'score'}}>
        <Text
          style={[styles.label, sortMode === 'score' && styles.labelActive]}>
          Top
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, sortMode === 'time' && styles.btnActive]}
        onPress={() => onToggle('time')}
        accessibilityRole="button"
        accessibilityState={{selected: sortMode === 'time'}}>
        <Text
          style={[styles.label, sortMode === 'time' && styles.labelActive]}>
          New
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export const SortToggle = memo(SortToggleComponent);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 2,
    marginHorizontal: 16,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  btn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#888',
  },
  labelActive: {
    color: '#ff6600',
    fontWeight: '700',
  },
});
