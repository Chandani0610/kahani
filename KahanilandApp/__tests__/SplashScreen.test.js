/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Image } from 'react-native';
import SplashScreen from '../src/screens/Auth/SplashScreen';
import sessionService from '../src/services/sessionService';
import api from '../src/services/api';

describe('SplashScreen Video', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(sessionService, 'loadSession').mockResolvedValue({ isLoggedIn: false });
    jest.spyOn(api, 'resolveFastestEndpoint').mockResolvedValue('http://localhost');
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const flushMicrotasks = async () => {
    await ReactTestRenderer.act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
  };

  test('renders WebView with mainscreen1_video.mp4 and removes splash Image logo', async () => {
    const navigation = { replace: jest.fn() };
    let renderer;

    ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<SplashScreen navigation={navigation} />);
    });

    await flushMicrotasks();

    const images = renderer.root.findAllByType(Image);
    expect(images).toHaveLength(0);

    const webView = renderer.root.findByProps({ testID: 'splash-video-webview' });
    expect(webView).toBeTruthy();
    expect(webView.props.source.html).toContain('<video');
    expect(webView.props.source.html).toContain('mainscreen1_video.mp4');
    expect(webView.props.source.html).not.toContain('kahaniland.png');

    ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('navigates to Welcome after video ends when unauthenticated', async () => {
    jest.spyOn(sessionService, 'isAuthenticated').mockReturnValue(false);
    const navigation = { replace: jest.fn() };
    let renderer;

    ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<SplashScreen navigation={navigation} />);
    });

    await flushMicrotasks();
    expect(navigation.replace).not.toHaveBeenCalled();

    const webView = renderer.root.findByProps({ testID: 'splash-video-webview' });
    ReactTestRenderer.act(() => {
      webView.props.onMessage({ nativeEvent: { data: JSON.stringify({ type: 'playing' }) } });
    });

    ReactTestRenderer.act(() => {
      jest.advanceTimersByTime(4000);
    });
    expect(navigation.replace).not.toHaveBeenCalled();

    ReactTestRenderer.act(() => {
      webView.props.onMessage({ nativeEvent: { data: JSON.stringify({ type: 'ended' }) } });
    });

    expect(navigation.replace).toHaveBeenCalledTimes(1);
    expect(navigation.replace).toHaveBeenCalledWith('Welcome');

    ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('navigates to Main after video ends when authenticated', async () => {
    jest.spyOn(sessionService, 'isAuthenticated').mockReturnValue(true);
    const navigation = { replace: jest.fn() };
    let renderer;

    ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<SplashScreen navigation={navigation} />);
    });

    await flushMicrotasks();

    const webView = renderer.root.findByProps({ testID: 'splash-video-webview' });
    ReactTestRenderer.act(() => {
      webView.props.onMessage({ nativeEvent: { data: JSON.stringify({ type: 'ended' }) } });
    });

    expect(navigation.replace).toHaveBeenCalledTimes(1);
    expect(navigation.replace).toHaveBeenCalledWith('Main');

    ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('navigates via startup fallback timeout if video playback never starts', async () => {
    jest.spyOn(sessionService, 'isAuthenticated').mockReturnValue(false);
    const navigation = { replace: jest.fn() };
    let renderer;

    ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<SplashScreen navigation={navigation} />);
    });

    await flushMicrotasks();
    expect(navigation.replace).not.toHaveBeenCalled();

    ReactTestRenderer.act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(navigation.replace).toHaveBeenCalledTimes(1);
    expect(navigation.replace).toHaveBeenCalledWith('Welcome');

    ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });
});
