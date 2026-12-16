// src/screens/class/class4/Class4Home.jsx
import React from 'react';
import ClassHomeLayout from '../../common/ClassHomeLayout';

const SUBJECTS = [
  {
    id: 1,
    name: 'English',
    tagline: 'Adjectives, Tenses & Reading!',
    artType: 'abc',
    cardGradient: ['#F5F3FF', '#EDE9FE'],
    screen: 'Class4English',
    lessons: 7,
    emoji: '📚',
  },
  {
    id: 2,
    name: 'Maths',
    tagline: 'Decimals, Area & Numbers!',
    artType: 'math_equation',
    mathLeft: '8',
    mathOp: '÷',
    mathMid: '2',
    mathRight: '4',
    cardGradient: ['#F2FCF6', '#E4F9ED'],
    screen: 'Class4Maths',
    lessons: 10,
    emoji: '🧮',
  },
  {
    id: 3,
    name: 'Science',
    tagline: 'Force, Energy & Body Systems!',
    artType: 'science',
    cardGradient: ['#FFF5F8', '#FFEAF1'],
    screen: 'Class4Science',
    lessons: 10,
    emoji: '🔬',
  },
  {
    id: 4,
    name: 'Social Studies',
    tagline: 'India: Rivers, Mountains & Heritage',
    artType: 'social',
    cardGradient: ['#FFFDF0', '#FEF6D8'],
    screen: 'Class4Social',
    lessons: 10,
    emoji: '🌍',
  },
  {
    id: 5,
    name: 'Hindi',
    tagline: 'संधि, सर्वनाम व ज्ञानवर्धक कथाएं!',
    artType: 'hindi',
    cardGradient: ['#FFF7F0', '#FFECDC'],
    screen: 'Class4Hindi',
    lessons: 11,
    emoji: '🕉️',
  },
  {
    id: 6,
    name: 'Computer',
    tagline: 'PowerPoint & Windows OS!',
    artType: 'computer',
    cardGradient: ['#EFF8FF', '#E2F1FE'],
    screen: 'Class4Computer',
    lessons: 7,
    emoji: '💻',
  },
  {
    id: 7,
    name: 'Art & Craft',
    tagline: 'Clay Craft & 3D Artwork!',
    artType: 'colors',
    cardGradient: ['#FFF3F8', '#FCE7F3'],
    screen: 'Class4Art',
    lessons: 8,
    emoji: '🎨',
  },
  {
    id: 8,
    name: 'Super Quiz',
    tagline: 'Championship Trophy Cups!',
    artType: 'quiz',
    cardGradient: ['#EEF2FF', '#E0E7FF'],
    screen: 'Class4Quiz',
    lessons: 6,
    emoji: '🧠',
  },
];

const Class4Home = () => (
  <ClassHomeLayout
    classKey="class4"
    classTitle="Class 4"
    heroTagline="Learn • Explore • Grow 💜"
    subjects={SUBJECTS}
    activitiesStatValue="260+"
    quizzesStatValue="70"
    progressMode="standard"
    fallbackRoute="ClassHome"
    searchPlaceholder="Search English, Maths, Science, Hindi..."
  />
);

export default Class4Home;
