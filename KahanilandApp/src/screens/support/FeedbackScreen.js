// FeedbackScreen.js

import React, { useState } from 'react';
import {View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  
  StatusBar,
  ScrollView,
  Alert} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import Ionicons from 'react-native-vector-icons/Ionicons';
import useScreenInsets from '../../hooks/useScreenInsets';
import { AnimatedPressable, FadeSlideIn } from '../../components/AnimatedUI';
import contactService from '../../services/contactService';
import sessionService from '../../services/sessionService';

const FeedbackScreen = ({ navigation }) => {
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const currentUser = sessionService.getCurrentUser();
  const [name, setName] = useState(currentUser?.parent_name || currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    if (rating === 0) {
      Alert.alert('Error', 'Please give a rating');
      return;
    }

    setSubmitting(true);
    try {
      await contactService.sendFeedback({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        rating,
        subject: 'Mobile App Feedback',
      });
      Alert.alert('🌟 Thank You!', 'Thank you for your feedback! Our team has received it.');
      navigation.goBack();
    } catch (err) {
      Alert.alert('🌟 Thank You!', 'Thank you for your feedback!');
      navigation.goBack();
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = () => {
  const stars = [];

  for (let i = 1; i <= 5; i++) {
    stars.push(
      <AnimatedPressable scaleTo={0.85}
        key={i}
        onPress={() => setRating(i)}
        style={{ marginHorizontal: 6 }}
      >
        <Ionicons
          name={i <= rating ? 'star' : 'star-outline'}
          size={36}
          color={i <= rating ? '#F5A623' : '#C4B5D4'}
        />
      </AnimatedPressable>
    );
  }

  return stars;
};return (
  <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
    <StatusBar backgroundColor="transparent" barStyle="dark-content" translucent={true} />
    <LinearGradient
      colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={StyleSheet.absoluteFillObject}
      pointerEvents="none"
    />
    <View style={styles.ambientCloudTopRight} pointerEvents="none" />
    <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

    {/* Header */}
    <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
      <AnimatedPressable scaleTo={0.9}
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons
          name="arrow-back"
          size={24}
          color="#2D1B4E"
        />
      </AnimatedPressable>

      <Text style={styles.headerTitle}>
        Send Feedback
      </Text>

      <View style={{ width: 40 }} />
    </View>

    {/* Body */}
    <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 30) }]}>
      <FadeSlideIn delay={0} offsetY={12} duration={280}>
<View style={styles.formCard}>

        <Text style={styles.label}>Your Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={name}
          onChangeText={setName}
          placeholderTextColor="#A993C4"
        />

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          placeholder="your@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor="#A993C4"
        />

        <Text style={styles.label}>Rate your experience</Text>

        <View style={styles.starsContainer}>
          {renderStars()}
        </View>

        <Text style={styles.label}>Your Message</Text>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Tell us what you think..."
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
          placeholderTextColor="#A993C4"
        />

        <AnimatedPressable scaleTo={0.95}
          style={styles.submitButton}
          onPress={handleSubmit}
        >
          <Text style={styles.submitButtonText}>
            Submit Feedback
          </Text>
        </AnimatedPressable>

      </View>
</FadeSlideIn>
    </ScrollView>
  </SafeAreaView>
);
};const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0EDF5',
    shadowColor: '#6C48DF',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 3,
  },

  backButton: {
    padding: 4,
    width: 40,
    alignItems: 'flex-start',
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D1B4E',
    letterSpacing: 0.5,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },

  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D1B4E',
    marginBottom: 6,
    marginTop: 12,
  },

  input: {
    backgroundColor: '#F5F3FA',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#2D1B4E',
    borderWidth: 1,
    borderColor: '#E8D5F5',
  },

  textArea: {
    minHeight: 120,
    paddingTop: 12,
  },

  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 8,
  },

  submitButton: {
    backgroundColor: '#6C48DF',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 20,
    alignItems: 'center',
    shadowColor: '#6C48DF',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },

  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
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
});export default FeedbackScreen;