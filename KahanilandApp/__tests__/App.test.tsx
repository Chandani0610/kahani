/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

test('renders correctly', () => {
  jest.useFakeTimers();
  try {
    ReactTestRenderer.act(() => {
      const tree = ReactTestRenderer.create(<App />);
      tree.unmount();
    });
  } finally {
    jest.clearAllTimers();
    jest.useRealTimers();
  }
});
