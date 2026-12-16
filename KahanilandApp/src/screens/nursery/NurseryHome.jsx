// src/screens/nursery/NurseryHome.jsx
import React from 'react';
import ClassHomeLayout from '../common/ClassHomeLayout';

const SUBJECTS = [
  {
    id: 1,
    name: 'ABC Alphabet',
    tagline: 'Learn Letters A-Z!',
    artType: 'abc',
    cardGradient: ['#FFF5F8', '#FFEAF1'],
    screen: 'NurseryAlphabet',
    description: 'Learn letters A to Z',
    lessons: 26,
    emoji: '🔤',
  },
  {
    id: 2,
    name: '123 Numbers',
    tagline: 'Count 1 to 100!',
    artType: '123',
    cardGradient: ['#F2FCF6', '#E4F9ED'],
    screen: 'NurseryNumbers',
    description: 'Count numbers 1 to 100',
    lessons: 100,
    emoji: '🔢',
  },
  {
    id: 3,
    name: 'Art & Colours',
    tagline: 'Explore Colors & Create!',
    artType: 'colors',
    cardGradient: ['#EFF8FF', '#E2F1FE'],
    screen: 'NurseryColors',
    description: 'Rainbow colors & objects',
    lessons: 52,
    emoji: '🎨',
  },
  {
    id: 4,
    name: 'Shapes',
    tagline: 'Learn Shapes & More!',
    artType: 'shapes',
    cardGradient: ['#FFFDF0', '#FEF6D8'],
    screen: 'NurseryShapes',
    description: 'Shapes, patterns & stars',
    lessons: 52,
    emoji: '⭐',
  },
  {
    id: 5,
    name: 'Animals',
    tagline: 'Cute Animal Pals!',
    artType: 'animals',
    cardGradient: ['#FFF7F0', '#FFECDC'],
    screen: 'NurseryAnimals',
    description: 'Cute animals & sounds',
    lessons: 52,
    emoji: '🦁',
  },
  {
    id: 6,
    name: 'Birds',
    tagline: 'Fly High in Sky!',
    artType: 'birds',
    cardGradient: ['#EFFCFE', '#DCF8FC'],
    screen: 'NurseryBirds',
    description: 'Cute birds in the sky',
    lessons: 52,
    emoji: '🦜',
  },
  {
    id: 7,
    name: 'Fruits',
    tagline: 'Yummy Sweet Fruits!',
    artType: 'fruits',
    cardGradient: ['#FFF4F4', '#FFE4E4'],
    screen: 'NurseryFruits',
    description: 'Delicious fresh fruits',
    lessons: 52,
    emoji: '🍎',
  },
  {
    id: 8,
    name: 'Vegetables',
    tagline: 'Healthy & Green!',
    artType: 'vegetables',
    cardGradient: ['#F2FCF4', '#E2F8E7'],
    screen: 'NurseryVegetables',
    description: 'Healthy garden veggies',
    lessons: 52,
    emoji: '🥕',
  },
  {
    id: 9,
    name: 'Family',
    tagline: 'Love & Togetherness!',
    artType: 'family',
    cardGradient: ['#FDF4FF', '#F7E6FE'],
    screen: 'NurseryFamily',
    description: 'Family members & love',
    lessons: 52,
    emoji: '👨‍👩‍👧‍👦',
  },
  {
    id: 10,
    name: 'Drawing',
    tagline: 'Trace & Paint!',
    artType: 'drawing',
    cardGradient: ['#FEFCEB', '#FEF5CC'],
    screen: 'NurseryTracing',
    description: 'Fun tracing & coloring',
    lessons: 10,
    emoji: '✏️',
  },
  {
    id: 11,
    name: 'Stories',
    tagline: 'Hindi & English',
    artType: 'stories',
    cardGradient: ['#EFF6FF', '#E0EDFE'],
    screen: 'NurseryStories',
    description: 'Bedtime & moral stories',
    lessons: 13,
    emoji: '📖',
  },
  {
    id: 12,
    name: 'Rhymes',
    tagline: 'Sing & Dance!',
    artType: 'rhymes',
    cardGradient: ['#FFF3F8', '#FCE7F3'],
    screen: 'NurseryRhymes',
    description: 'Sing joyful nursery rhymes',
    lessons: 52,
    emoji: '🎵',
  },
  {
    id: 14,
    name: 'Quiz',
    tagline: 'Win Stars!',
    artType: 'quiz',
    cardGradient: ['#EFFCFE', '#DDF7FC'],
    screen: 'NurseryQuiz',
    description: 'Fun picture quiz challenge',
    lessons: 52,
    emoji: '🏆',
  },
];

const NurseryHome = () => (
  <ClassHomeLayout
    classKey="nursery"
    classTitle="Nursery"
    heroTagline="Learn • Play • Grow 💜"
    subjects={SUBJECTS}
    activitiesStatValue="100+"
    quizzesStatValue="52"
    progressMode="early"
    fallbackRoute="Main"
    searchPlaceholder="Search Alphabet, Numbers, Shapes, Rhymes..."
  />
);

export default NurseryHome;
