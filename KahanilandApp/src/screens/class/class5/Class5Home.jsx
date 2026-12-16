// src/screens/class/class5/Class5Home.jsx
import React from 'react';
import ClassHomeLayout from '../../common/ClassHomeLayout';

const SUBJECTS = [
  {
    id: 1,
    name: 'English',
    tagline: 'Direct Speech, Voice & Essays!',
    artType: 'abc',
    cardGradient: ['#EFF8FF', '#E2F1FE'],
    screen: 'Class5English',
    lessons: 9,
    emoji: '📚',
  },
  {
    id: 2,
    name: 'Maths',
    tagline: 'HCF/LCM, Percentages & Volume!',
    artType: 'math_equation',
    mathLeft: '25',
    mathOp: '%',
    mathMid: '',
    mathRight: '1/4',
    cardGradient: ['#F2FCF6', '#E4F9ED'],
    screen: 'Class5Maths',
    lessons: 12,
    emoji: '🧮',
  },
  {
    id: 3,
    name: 'Science',
    tagline: 'Simple Machines & Cosmos!',
    artType: 'science',
    cardGradient: ['#FFF5F8', '#FFEAF1'],
    screen: 'Class5Science',
    lessons: 9,
    emoji: '🔬',
  },
  {
    id: 4,
    name: 'Social Studies',
    tagline: 'Freedom Struggle & Constitution!',
    artType: 'social',
    cardGradient: ['#FFFDF0', '#FEF6D8'],
    screen: 'Class5Social',
    lessons: 8,
    emoji: '🌍',
  },
  {
    id: 5,
    name: 'Hindi',
    tagline: 'लोकोक्तियां, निबंध व कविताएं!',
    artType: 'hindi',
    cardGradient: ['#F5F3FF', '#EDE9FE'],
    screen: 'Class5Hindi',
    lessons: 9,
    emoji: '🕉️',
  },
  {
    id: 6,
    name: 'Computer',
    tagline: 'Excel, Logic & Coding Safety!',
    artType: 'computer',
    cardGradient: ['#EFFCFE', '#DCF8FC'],
    screen: 'Class5Computer',
    lessons: 5,
    emoji: '💻',
  },
  {
    id: 7,
    name: 'Art & Craft',
    tagline: 'Landscapes & Calligraphy Art!',
    artType: 'colors',
    cardGradient: ['#FFF3F8', '#FCE7F3'],
    screen: 'Class5Art',
    lessons: 8,
    emoji: '🎨',
  },
  {
    id: 8,
    name: 'Super Quiz',
    tagline: 'Master Tournament & Gold Crown!',
    artType: 'quiz',
    cardGradient: ['#EEF2FF', '#E0E7FF'],
    screen: 'Class5Quiz',
    lessons: 6,
    emoji: '🧠',
  },
];

const Class5Home = () => (
  <ClassHomeLayout
    classKey="class5"
    classTitle="Class 5"
    heroTagline="Learn • Explore • Grow 💜"
    subjects={SUBJECTS}
    activitiesStatValue="280+"
    quizzesStatValue="75"
    progressMode="standard"
    fallbackRoute="ClassHome"
    searchPlaceholder="Search English, Maths, Science, Hindi..."
  />
);

export default Class5Home;
