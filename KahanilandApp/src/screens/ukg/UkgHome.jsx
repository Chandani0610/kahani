// src/screens/ukg/UkgHome.jsx
import React from 'react';
import ClassHomeLayout from '../common/ClassHomeLayout';

const SUBJECTS = [
  {
    id: 1,
    name: 'Alphabets',
    tagline: 'ABC Letter Fun!',
    artType: 'abc',
    cardGradient: ['#FFF5F8', '#FFEAF1'],
    screen: 'UkgAlphabet',
    description: 'Learn letters and words',
    lessons: 26,
    emoji: '🔤',
  },
  {
    id: 2,
    name: 'Numbers',
    tagline: '1 2 3 Counting!',
    artType: '123',
    cardGradient: ['#F2FCF6', '#E4F9ED'],
    screen: 'UkgNumbers',
    description: 'Count and learn numbers',
    lessons: 100,
    emoji: '🔢',
  },
  {
    id: 3,
    name: 'Phonics',
    tagline: 'Sounds & Words!',
    artType: 'phonics',
    cardGradient: ['#F5F3FF', '#EDE9FE'],
    screen: 'UkgPhonics',
    description: 'Learn sounds and pronunciation',
    lessons: 20,
    emoji: '🔊',
  },
  {
    id: 4,
    name: 'Writing',
    tagline: 'Trace & Practice!',
    artType: 'writing',
    cardGradient: ['#EFF8FF', '#E2F1FE'],
    screen: 'UkgWriting',
    description: 'Practice writing skills',
    lessons: 15,
    emoji: '✍️',
  },
  {
    id: 5,
    name: 'Math',
    tagline: 'Play with Numbers!',
    artType: 'math_equation',
    mathLeft: '5',
    mathOp: '+',
    mathMid: '3',
    cardGradient: ['#FFFDF0', '#FEF6D8'],
    screen: 'UkgMath',
    description: '13 Topics & 650 fun games',
    lessons: 50,
    emoji: '🧮',
  },
  {
    id: 6,
    name: 'Stories',
    tagline: 'Hindi & English',
    artType: 'stories',
    cardGradient: ['#FFF4F4', '#FFE4E4'],
    screen: 'UkgStories',
    description: 'Listen to interesting stories',
    lessons: 13,
    emoji: '📖',
  },
  {
    id: 7,
    name: 'Rhymes',
    tagline: 'Sing & Dance!',
    artType: 'rhymes',
    cardGradient: ['#FFF3F8', '#FCE7F3'],
    screen: 'UkgRhymes',
    description: 'Sing and learn rhymes',
    lessons: 52,
    emoji: '🎵',
  },
  {
    id: 8,
    name: 'Reading',
    tagline: 'Story Words!',
    artType: 'reading',
    cardGradient: ['#EFFCF9', '#DCF7F1'],
    screen: 'UkgReading',
    description: 'Read words and sentences',
    lessons: 15,
    emoji: '📚',
  },
  {
    id: 10,
    name: 'Quiz',
    tagline: 'Win Stars!',
    artType: 'quiz',
    cardGradient: ['#F2FCF6', '#E0F7EC'],
    screen: 'UkgQuiz',
    description: '800 Fun Quiz Questions',
    lessons: 800,
    emoji: '🧠',
  },
  {
    id: 11,
    name: 'Drawing',
    tagline: 'Paint & Color!',
    artType: 'drawing',
    cardGradient: ['#FEFCEB', '#FEF5CC'],
    screen: 'UkgDrawing',
    description: 'Draw and color creatively',
    lessons: 10,
    emoji: '🎨',
  },
];

const UkgHome = () => (
  <ClassHomeLayout
    classKey="ukg"
    classTitle="UKG"
    heroTagline="Learn • Play • Grow 💜"
    subjects={SUBJECTS}
    activitiesStatValue="150+"
    quizzesStatValue="800"
    progressMode="early"
    fallbackRoute="Main"
    searchPlaceholder="Search Alphabets, Phonics, Math, Quiz..."
  />
);

export default UkgHome;
