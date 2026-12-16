// __tests__/NotificationModal.test.js
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import NotificationModal from '../src/screens/common/NotificationModal';
import { TouchableOpacity, Text } from 'react-native';

describe('NotificationModal Component Tests', () => {
  jest.setTimeout(30000);
  it('renders correctly when visible and displays header, initial notifications, and filters', async () => {
    const handleClose = jest.fn();
    const handleUnreadChange = jest.fn();

    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <NotificationModal
          visible={true}
          onClose={handleClose}
          topOffset={24}
          onUnreadCountChange={handleUnreadChange}
        />
      );
    });

    const textNodes = tree.root.findAllByType(Text);
    const textStrings = textNodes.map((n) =>
      Array.isArray(n.props.children) ? n.props.children.join('') : String(n.props.children || '')
    );

    // Header title and subtitle
    expect(textStrings.some((t) => t.includes('Notifications'))).toBe(true);
    expect(textStrings.some((t) => t.includes('KahaniLand Daily Updates'))).toBe(true);

    // Filter labels
    expect(textStrings.some((t) => t.includes('All'))).toBe(true);
    expect(textStrings.some((t) => t.includes('Unread'))).toBe(true);
    expect(textStrings.some((t) => t.includes('Stories'))).toBe(true);
    expect(textStrings.some((t) => t.includes('Rewards'))).toBe(true);

    // Initial notifications
    expect(textStrings.some((t) => t.includes('New Story Added!'))).toBe(true);
    expect(textStrings.some((t) => t.includes('Leela Didi Says'))).toBe(true);
    expect(textStrings.some((t) => t.includes('Reward Unlocked!'))).toBe(true);

    // Initial unread count should be reported as 3
    expect(handleUnreadChange).toHaveBeenCalledWith(3);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('marks all notifications as read when Read All is tapped', async () => {
    const handleClose = jest.fn();
    const handleUnreadChange = jest.fn();

    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <NotificationModal
          visible={true}
          onClose={handleClose}
          topOffset={24}
          onUnreadCountChange={handleUnreadChange}
        />
      );
    });

    // Find "Mark Read" button
    const markReadBtn = tree.root.findAllByType(TouchableOpacity).find((btn) => {
      const texts = btn.findAllByType(Text).map((t) => String(t.props.children || ''));
      return texts.some((txt) => txt.includes('Mark Read'));
    });

    expect(markReadBtn).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      markReadBtn.props.onPress();
    });

    // Unread count should now be 0
    expect(handleUnreadChange).toHaveBeenLastCalledWith(0);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('filters notifications when switching filter tabs', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <NotificationModal visible={true} onClose={jest.fn()} />
      );
    });

    // Switch to 'reward' tab
    const rewardTab = tree.root.findAllByType(TouchableOpacity).find((btn) => {
      const texts = btn.findAllByType(Text).map((t) => String(t.props.children || ''));
      return texts.some((txt) => txt === 'Rewards');
    });

    expect(rewardTab).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      rewardTab.props.onPress();
    });

    const textNodes = tree.root.findAllByType(Text);
    const textStrings = textNodes.map((n) =>
      Array.isArray(n.props.children) ? n.props.children.join('') : String(n.props.children || '')
    );

    // Reward notifications should be visible
    expect(textStrings.some((t) => t.includes('Reward Unlocked!'))).toBe(true);

    // Story notifications should be filtered out
    expect(textStrings.some((t) => t.includes('New Story Added!'))).toBe(false);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });
});
