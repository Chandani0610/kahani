// src/screens/lkg/LkgHome.jsx
import React from 'react';
import ClassHomeLayout from '../common/ClassHomeLayout';

const SUBJECTS = [
  {
    id: 1,
    name: 'Alphabets',
    tagline: 'ABC Letter Fun!',
    artType: 'abc',
    cardGradient: ['#FFF5F8', '#FFEAF1'],
    screen: 'LkgAlphabet',
    description: 'Learn letters with fun',
    lessons: 26,
    emoji: '🔤',
  },
  {
    id: 2,
    name: 'Numbers',
    tagline: '1 2 3 Counting!',
    artType: '123',
    cardGradient: ['#F2FCF6', '#E4F9ED'],
    screen: 'LkgNumbers',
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
    screen: 'LkgPhonics',
    description: 'Learn sounds and words',
    lessons: 26,
    emoji: '🔊',
  },
  {
    id: 4,
    name: 'Writing',
    tagline: 'Trace & Practice!',
    artType: 'writing',
    cardGradient: ['#EFF8FF', '#E2F1FE'],
    screen: 'LkgWriting',
    description: 'Practice writing skills',
    lessons: 10,
    emoji: '✍️',
  },
  {
    id: 5,
    name: 'Math',
    tagline: 'Play with Numbers!',
    artType: 'math_equation',
    mathLeft: '2',
    mathOp: '+',
    mathMid: '3',
    cardGradient: ['#FFFDF0', '#FEF6D8'],
    screen: 'LkgMath',
    description: 'Basic math concepts',
    lessons: 12,
    emoji: '🧮',
  },
  {
    id: 6,
    name: 'Stories',
    tagline: 'Hindi & English',
    artType: 'stories',
    cardGradient: ['#FFF4F4', '#FFE4E4'],
    screen: 'LkgStories',
    description: 'Listen to moral stories',
    lessons: 13,
    emoji: '📖',
  },
  {
    id: 7,
    name: 'Rhymes',
    tagline: 'Sing & Dance!',
    artType: 'rhymes',
    cardGradient: ['#FFF3F8', '#FCE7F3'],
    screen: 'LkgRhymes',
    description: 'Sing and learn rhymes',
    lessons: 16,
    emoji: '🎵',
  },
  {
    id: 8,
    name: 'Reading',
    tagline: 'Story Words!',
    artType: 'reading',
    cardGradient: ['#EFFCF9', '#DCF7F1'],
    screen: 'LkgReading',
    description: 'Read words and stories',
    lessons: 12,
    emoji: '📚',
  },
  {
    id: 10,
    name: 'Quiz',
    tagline: 'Win Stars!',
    artType: 'quiz',
    cardGradient: ['#F2FCF6', '#E0F7EC'],
    screen: 'LkgQuiz',
    description: 'Test your knowledge',
    lessons: 50,
    emoji: '🧠',
  },
  {
    id: 11,
    name: 'Drawing',
    tagline: 'Paint & Color!',
    artType: 'drawing',
    cardGradient: ['#FEFCEB', '#FEF5CC'],
    screen: 'LkgDrawing',
    description: 'Draw and color creatively',
    lessons: 10,
    emoji: '🎨',
  },
  {
    id: 12,
    name: 'Body Parts',
    tagline: 'Explore My Body!',
    artType: 'bodyparts',
    cardGradient: ['#EFF8FF', '#E2F1FE'],
    screen: 'LkgBodyParts',
    description: 'Learn human body parts',
    lessons: 12,
    emoji: '🧍',
  },
];

const LkgHome = () => (
  <ClassHomeLayout
    classKey="lkg"
    classTitle="LKG"
    heroTagline="Learn • Play • Grow 💜"
    subjects={SUBJECTS}
    activitiesStatValue="100+"
    quizzesStatValue="50"
    progressMode="early"
    fallbackRoute="Main"
    searchPlaceholder="Search Alphabets, Phonics, Math, Stories..."
  />
);

export default LkgHome;
