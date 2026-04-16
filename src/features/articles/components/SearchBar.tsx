import React, {memo, useCallback, useRef, useState} from 'react';
import {StyleSheet, TextInput, TouchableOpacity, View, Text} from 'react-native';

interface Props {
  onChangeDebounced: (text: string) => void;
  debounceMs?: number;
}

function SearchBarComponent({onChangeDebounced, debounceMs = 300}: Props) {
  const [value, setValue] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = useCallback(
    (text: string) => {
      setValue(text);
      if (timer.current) {
        clearTimeout(timer.current);
      }
      timer.current = setTimeout(() => {
        onChangeDebounced(text);
      }, debounceMs);
    },
    [onChangeDebounced, debounceMs],
  );

  const handleClear = useCallback(() => {
    setValue('');
    onChangeDebounced('');
  }, [onChangeDebounced]);

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🔍</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={handleChange}
        placeholder="Search stories..."
        placeholderTextColor="#aaa"
        returnKeyType="search"
        clearButtonMode="never"
        autoCorrect={false}
        autoCapitalize="none"
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={handleClear} hitSlop={8}>
          <Text style={styles.clearIcon}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export const SearchBar = memo(SearchBarComponent);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 10,
    height: 38,
  },
  icon: {
    fontSize: 14,
    marginRight: 6,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#1a1a1a',
    paddingVertical: 0,
  },
  clearIcon: {
    fontSize: 13,
    color: '#aaa',
    paddingLeft: 4,
  },
});
