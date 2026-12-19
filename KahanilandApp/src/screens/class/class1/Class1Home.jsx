// src/screens/class/class1/Class1Home.jsx
import React from 'react';
import ClassHomeLayout from '../../common/ClassHomeLayout';

const SUBJECTS = [
  {
    id: 1,
    name: 'English',
    tagline: 'ABC, Phonics & Grammar!',
    artType: 'abc',
    cardGradient: ['#FFF5F8', '#FFEAF1'],
    screen: 'Class1English',
    lessons: 4,
    emoji: '📚',
  },
  {
    id: 2,
    name: 'Maths',
    tagline: '1–100, Place Value & Sums!',
    artType: 'math_equation',
    mathLeft: '1',
    mathOp: '+',
    mathMid: '2',
    mathRight: '3',
    cardGradient: ['#F2FCF6', '#E4F9ED'],
    screen: 'Class1Maths',
    lessons: 5,
    emoji: '🧮',
  },
  {
    id: 3,
    name: 'Science',
    tagline: 'Nature, Animals & Plants!',
    artType: 'science',
    cardGradient: ['#EFF8FF', '#E2F1FE'],
    screen: 'Class1Science',
    lessons: 8,
    emoji: '🔬',
  },
  {
    id: 4,
    name: 'Social',
    tagline: 'Family, School & World!',
    artType: 'social',
    cardGradient: ['#FFFDF0', '#FEF6D8'],
    screen: 'Class1Social',
    lessons: 6,
    emoji: '🌍',
  },
  {
    id: 5,
    name: 'Hindi',
    tagline: 'स्वर, व्यंजन, मात्रा व शब्द!',
    artType: 'hindi',
    cardGradient: ['#F5F3FF', '#EDE9FE'],
    screen: 'Class1Hindi',
    lessons: 4,
    emoji: '🕉️',
  },
  {
    id: 6,
    name: 'Computer',
    tagline: 'Learn Mouse & Keyboard!',
    artType: 'computer',
    cardGradient: ['#EFFCFE', '#DCF8FC'],
    screen: 'Class1Computer',
    lessons: 5,
    emoji: '💻',
  },
  {
    id: 7,
    name: 'Art & Craft',
    tagline: 'Draw, Color & Origami!',
    artType: 'colors',
    cardGradient: ['#FFF3F8', '#FCE7F3'],
    screen: 'Class1Art',
    lessons: 10,
    emoji: '🎨',
  },
  {
    id: 8,
    name: 'Super Quiz',
    tagline: 'Win Gold Trophies & Stars!',
    artType: 'quiz',
    cardGradient: ['#EEF2FF', '#E0E7FF'],
    screen: 'Class1Quiz',
    lessons: 6,
    emoji: '🧠',
  },
  {
    id: 9,
    name: 'Stories',
    tagline: 'Moral & Adventure Tales!',
    artType: 'stories',
    cardGradient: ['#FFF1F2', '#FFE4E6'],
    screen: 'Class1Stories',
    lessons: 3,
    emoji: '📖',
  },
  {
    id: 10,
    name: 'Videos',
    tagline: 'Watch Fun Story Videos!',
    artType: 'videos',
    cardGradient: ['#F3E8FF', '#E9D5FF'],
    screen: 'VideoScreen',
    params: { classId: 4, classKey: 'class1', className: 'Class 1' },
    lessons: 2,
    emoji: '🎬',
  },
];

const Class1Home = () => (
  <ClassHomeLayout
    classKey="class1"
    classTitle="Class 1"
    heroTagline="Learn • Explore • Grow 💜"
    subjects={SUBJECTS}
    activitiesStatValue="200+"
    quizzesStatValue="60"
    progressMode="standard"
    fallbackRoute="ClassHome"
    searchPlaceholder="Search English, Maths, Science, Hindi..."
  />
);

export default Class1Home;
