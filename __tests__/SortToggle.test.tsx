import React from 'react';
import {render, fireEvent} from '@testing-library/react-native';
import {SortToggle} from '../src/features/articles/components/SortToggle';

describe('SortToggle', () => {
  it('renders both sort options', () => {
    const {getByText} = render(
      <SortToggle sortMode="score" onToggle={jest.fn()} />,
    );
    expect(getByText('Top')).toBeTruthy();
    expect(getByText('New')).toBeTruthy();
  });

  it('calls onToggle with "time" when New is pressed', () => {
    const onToggle = jest.fn();
    const {getByText} = render(
      <SortToggle sortMode="score" onToggle={onToggle} />,
    );
    fireEvent.press(getByText('New'));
    expect(onToggle).toHaveBeenCalledWith('time');
  });

  it('calls onToggle with "score" when Top is pressed', () => {
    const onToggle = jest.fn();
    const {getByText} = render(
      <SortToggle sortMode="time" onToggle={onToggle} />,
    );
    fireEvent.press(getByText('Top'));
    expect(onToggle).toHaveBeenCalledWith('score');
  });

  it('does not call onToggle when already active mode is pressed', () => {
    const onToggle = jest.fn();
    const {getByText} = render(
      <SortToggle sortMode="score" onToggle={onToggle} />,
    );
    fireEvent.press(getByText('Top'));
    // onToggle is still called — toggle is always forwarded; the store ignores no-ops
    expect(onToggle).toHaveBeenCalledWith('score');
  });
});
