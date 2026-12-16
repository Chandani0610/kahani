import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import useScreenInsets from '../../hooks/useScreenInsets';
import { AnimatedPressable, FadeSlideIn } from '../../components/AnimatedUI';

// ------------------------------------------------------------
// 1. CONFIGURATION (Products & Services Data)
// ------------------------------------------------------------
const PRODUCTS_SERVICES_DATA = [
  {
    id: 'app',
    icon: 'phone-portrait-outline',
    title: 'KahaniLand App',
    description:
      'The flagship interactive learning app for kids, combining stories, activities, and rewards in one engaging platform.',
  },
  {
    id: 'stories',
    icon: 'book-outline',
    title: 'Interactive Stories',
    description:
      'Beautifully illustrated stories with animations, voiceovers, and touch interactions that bring learning to life.',
  },
  {
    id: 'activities',
    icon: 'game-controller-outline',
    title: 'Learning Activities',
    description:
      'Quizzes, puzzles, memory games, and creative exercises designed to build essential skills in math, language, and logic.',
  },
  {
    id: 'parentzone',
    icon: 'people-outline',
    title: 'Parent Zone',
    description:
      'Comprehensive tools for parents to track progress, set learning goals, manage screen time, and control content access.',
  },
  {
    id: 'rewards',
    icon: 'star-outline',
    title: 'Reward System',
    description:
      'Earn badges, points, and certificates to motivate kids and celebrate their learning milestones.',
  },
  {
    id: 'content',
    icon: 'school-outline',
    title: 'Educational Content',
    description:
      'Curated curriculum for ages 3–10, covering phonics, numbers, science, general knowledge, and moral values.',
  },
];

// ------------------------------------------------------------
// 2. SUB-COMPONENT
// ------------------------------------------------------------
const ProductItem = ({ icon, title, description, isLast }) => (
  <View style={[styles.productItem, !isLast && styles.productItemBorder]}>
    <View style={styles.productIconContainer}>
      <Ionicons name={icon} size={28} color="#6C48DF" />
    </View>
    <View style={styles.productContent}>
      <Text style={styles.productTitle}>{title}</Text>
      <Text style={styles.productDescription}>{description}</Text>
    </View>
  </View>
);

// ------------------------------------------------------------
// 3. MAIN COMPONENT
// ------------------------------------------------------------
const ProductsServicesScreen = ({ navigation }) => {
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

      {/* ===== FIXED HEADER (DOES NOT SCROLL) ===== */}
      <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, marginTop: Math.max(topInset + 8, 20) , paddingBottom: headerPaddingBottom,}]}>
        {navigation?.canGoBack?.() && (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              position: 'absolute',
              top: 16,
              left: 16,
              zIndex: 2,
              padding: 6,
              borderRadius: 20,
              backgroundColor: '#F8F0FF',
            }}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={24} color="#6C48DF" />
          </TouchableOpacity>
        )}
        <View style={styles.headerIconContainer}>
          <Ionicons name="apps-outline" size={32} color="#6C48DF" />
        </View>
        <Text style={styles.headerTitle}>Products & Services</Text>
        <Text style={styles.headerSubtitle}>What We Offer</Text>
      </View>

      {/* ===== SCROLLABLE CONTENT ===== */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(bottomInset + 20, 30) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Content Card */}
        <FadeSlideIn delay={0} offsetY={12} duration={280}>
<View style={styles.card}>
          {PRODUCTS_SERVICES_DATA.map((item, index) => (
            <ProductItem
              key={item.id}
              icon={item.icon}
              title={item.title}
              description={item.description}
              isLast={index === PRODUCTS_SERVICES_DATA.length - 1}
            />
          ))}
        </View>
</FadeSlideIn>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.poweredBy}>Powered by TechnoVani Pvt. Ltd.</Text>
          <Text style={styles.versionFooter}>Version 2.1.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ------------------------------------------------------------
// 4. STYLES (Header fixed, rest scrollable)
// ------------------------------------------------------------
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  // Fixed header at top
  header: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 10,
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  headerIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F8F0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D1B4E',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#A993C4',
    marginTop: 4,
    textAlign: 'center',
  },

  // ScrollView container
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },

  // Product card (scrolls)
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
    marginBottom: 16,
  },

  // Product Item
  productItem: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  productItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0EDF5',
  },
  productIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F8F0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  productContent: {
    flex: 1,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D1B4E',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: '#4A4A4A',
  },

  // Footer (scrolls with content)
  footer: {
    marginTop: 8,
    paddingVertical: 16,
    alignItems: 'center',
  },
  poweredBy: {
    fontSize: 13,
    color: '#A993C4',
  },
  versionFooter: {
    fontSize: 11,
    color: '#C4B5D4',
    marginTop: 4,
  },
  ambientCloudTopRight: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  ambientCloudTopLeft: {
    position: 'absolute',
    top: 40,
    left: -60,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
  },
});

export default ProductsServicesScreen;
