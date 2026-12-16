// src/screens/class/class2/Class2Home.jsx
import React from 'react';
import ClassHomeLayout from '../../common/ClassHomeLayout';

const SUBJECTS = [
  {
    id: 1,
    name: 'English',
    tagline: 'Grammar, Reading & Poems!',
    artType: 'abc',
    cardGradient: ['#EFF8FF', '#E2F1FE'],
    screen: 'Class2English',
    lessons: 4,
    emoji: '📚',
  },
  {
    id: 2,
    name: 'Maths',
    tagline: 'Addition, Tables & Time!',
    artType: 'math_equation',
    mathLeft: '2',
    mathOp: '+',
    mathMid: '3',
    mathRight: '5',
    cardGradient: ['#F2FCF6', '#E4F9ED'],
    screen: 'Class2Maths',
    lessons: 9,
    emoji: '🧮',
  },
  {
    id: 3,
    name: 'Science',
    tagline: 'Living Things & Human Body!',
    artType: 'science',
    cardGradient: ['#FFF5F8', '#FFEAF1'],
    screen: 'Class2Science',
    lessons: 6,
    emoji: '🔬',
  },
  {
    id: 4,
    name: 'Social Studies',
    tagline: 'Our Homes, Community & Safety!',
    artType: 'social',
    cardGradient: ['#FFFDF0', '#FEF6D8'],
    screen: 'Class2Social',
    lessons: 6,
    emoji: '🌍',
  },
  {
    id: 5,
    name: 'Hindi',
    tagline: 'शब्द ज्ञान, कविताएं व कहानियां!',
    artType: 'hindi',
    cardGradient: ['#F5F3FF', '#EDE9FE'],
    screen: 'Class2Hindi',
    lessons: 7,
    emoji: '🕉️',
  },
  {
    id: 6,
    name: 'Computer',
    tagline: 'Hardware, Paint & Typing!',
    artType: 'computer',
    cardGradient: ['#EFFCFE', '#DCF8FC'],
    screen: 'Class2Computer',
    lessons: 6,
    emoji: '💻',
  },
  {
    id: 7,
    name: 'Art & Craft',
    tagline: 'Creative Drawing & Crafts!',
    artType: 'colors',
    cardGradient: ['#FFF3F8', '#FCE7F3'],
    screen: 'Class2Art',
    lessons: 10,
    emoji: '🎨',
  },
  {
    id: 8,
    name: 'Super Quiz',
    tagline: 'Brain Games & Leaderboard!',
    artType: 'quiz',
    cardGradient: ['#EEF2FF', '#E0E7FF'],
    screen: 'Class2Quiz',
    lessons: 6,
    emoji: '🧠',
  },
];

const Class2Home = () => (
  <ClassHomeLayout
    classKey="class2"
    classTitle="Class 2"
    heroTagline="Learn • Explore • Grow 💜"
    subjects={SUBJECTS}
    activitiesStatValue="220+"
    quizzesStatValue="60"
    progressMode="standard"
    fallbackRoute="ClassHome"
    searchPlaceholder="Search English, Maths, Science, Hindi..."
  />
);

export default Class2Home;
