import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { AnimatedPressable, USE_NATIVE_DRIVER, useReducedMotion } from '../AnimatedUI';


/**
 * Reusable ScreenContainer component providing dynamic top/bottom safe-area handling.
 *
 * Keeps backgrounds edge-to-edge while ensuring all interactive content,
 * headers, lists, cards, and buttons remain strictly inside the usable screen area.
 */
export default function ScreenContainer({
  children,
  edges = ['top', 'bottom', 'left', 'right'],
  scrollable = false,
  keyboardAvoiding = false,
  backgroundImage,
  backgroundColor = 'transparent',
  statusBarStyle = 'light-content',
  statusBarColor,
  statusBarTranslucent = true,
  fixedBottom,
  topMargin,
  hasPageMargin = false,
  hasPagePadding = false,
  marginHorizontal,
  paddingHorizontal,
  headerTitle,
  navigation,
  headerRight,
  style,
  contentContainerStyle,
  onLayout,
  ...rest
}) {
  const {
    top,
    bottom,
    left,
    right,
    usableHeight,
    usableWidth,
    isLandscape,
    isTablet,
    pageMargin,
    pagePadding,
    pageBottomMargin,
  } = useScreenInsets();

  const reducedMotion = useReducedMotion();
  const fadeAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;

  useEffect(() => {
    if (reducedMotion) {
      fadeAnim.setValue(1);
      return;
    }
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 140,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [reducedMotion, fadeAnim]);

  const applyTop = edges.includes('top');
  const applyBottom = edges.includes('bottom');
  const applyLeft = edges.includes('left');
  const applyRight = edges.includes('right');

  // Dynamic top margin on page layout
  const resolvedTopMargin = topMargin === true ? top : (typeof topMargin === 'number' ? topMargin : 0);
  const resolvedMarginH = hasPageMargin ? pageMargin : (typeof marginHorizontal === 'number' ? marginHorizontal : 0);
  const resolvedPaddingH = hasPagePadding ? pagePadding : (typeof paddingHorizontal === 'number' ? paddingHorizontal : 0);

  const safePadding = {
    paddingTop: applyTop && !resolvedTopMargin ? top : 0,
    paddingBottom: applyBottom && !fixedBottom ? pageBottomMargin : 0,
    paddingLeft: (applyLeft ? left : 0) + resolvedPaddingH,
    paddingRight: (applyRight ? right : 0) + resolvedPaddingH,
  };

  const layoutMargin = {
    marginTop: resolvedTopMargin,
    marginHorizontal: resolvedMarginH,
  };

  const content = (
    <>
      {scrollable ? (
        <ScrollView
          style={[styles.flex, style]}
          contentContainerStyle={[
            styles.scrollContent,
            safePadding,
            contentContainerStyle,
            // Ensure extra clearance if fixedBottom exists
            applyBottom && !fixedBottom && { paddingBottom: Math.max(bottom, 16) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          {...rest}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, safePadding, style]} onLayout={onLayout} {...rest}>
          {children}
        </View>
      )}

      {/* Fixed bottom element rendered above system navigation */}
      {fixedBottom && (
        <View
          style={[
            styles.fixedBottomContainer,
            applyBottom && { paddingBottom: bottom },
          ]}
        >
          {fixedBottom}
        </View>
      )}
    </>
  );

  const wrappedWithKeyboard = keyboardAvoiding ? (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      {content}
    </KeyboardAvoidingView>
  ) : (
    content
  );

  const containerContent = (
    <View style={[styles.root, { backgroundColor }, layoutMargin]}>
      <StatusBar
        barStyle={statusBarStyle}
        backgroundColor={statusBarColor || 'transparent'}
        translucent={statusBarTranslucent}
      />
      {headerTitle ? (
        <View style={styles.headerBar}>
          {navigation?.canGoBack?.() ? (
            <AnimatedPressable
              onPress={() => navigation.goBack()}
              style={styles.headerBackBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              scaleTo={0.9}
            >
              <Text style={styles.headerBackText}>‹</Text>
            </AnimatedPressable>
          ) : (
            <View style={styles.headerSpacer} />
          )}
          <Text style={styles.headerTitleText} numberOfLines={1}>{headerTitle}</Text>
          {headerRight ? headerRight : <View style={styles.headerSpacer} />}
        </View>
      ) : null}
      <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
        {wrappedWithKeyboard}
      </Animated.View>
    </View>
  );

  if (backgroundImage) {
    return (
      <ImageBackground
        source={backgroundImage}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {containerContent}
      </ImageBackground>
    );
  }

  return containerContent;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  scrollContent: {
    flexGrow: 1,
  },
  fixedBottomContainer: {
    width: '100%',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'transparent',
  },
  headerBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerBackText: {
    fontSize: 26,
    color: '#FFFFFF',
    lineHeight: 28,
    textAlign: 'center',
  },
  headerTitleText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  headerSpacer: {
    width: 36,
  },
});
