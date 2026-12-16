// src/screens/class/class3/Class3Home.jsx
import React from 'react';
import ClassHomeLayout from '../../common/ClassHomeLayout';

const SUBJECTS = [
  {
    id: 1,
    name: 'English',
    tagline: 'Comprehension & Grammar!',
    artType: 'abc',
    cardGradient: ['#F2FCF6', '#E4F9ED'],
    screen: 'Class3English',
    lessons: 7,
    emoji: '📚',
  },
  {
    id: 2,
    name: 'Maths',
    tagline: 'Multiplication & Fractions!',
    artType: 'math_equation',
    mathLeft: '3',
    mathOp: '×',
    mathMid: '4',
    mathRight: '12',
    cardGradient: ['#EFF8FF', '#E2F1FE'],
    screen: 'Class3Maths',
    lessons: 10,
    emoji: '🧮',
  },
  {
    id: 3,
    name: 'Science',
    tagline: 'Solar System & Matter!',
    artType: 'science',
    cardGradient: ['#FFF5F8', '#FFEAF1'],
    screen: 'Class3Science',
    lessons: 10,
    emoji: '🔬',
  },
  {
    id: 4,
    name: 'Social Studies',
    tagline: 'India Map, States & Climate!',
    artType: 'social',
    cardGradient: ['#FFFDF0', '#FEF6D8'],
    screen: 'Class3Social',
    lessons: 9,
    emoji: '🌍',
  },
  {
    id: 5,
    name: 'Hindi',
    tagline: 'व्याकरण, मुहावरे व कविताएं!',
    artType: 'hindi',
    cardGradient: ['#F5F3FF', '#EDE9FE'],
    screen: 'Class3Hindi',
    lessons: 12,
    emoji: '🕉️',
  },
  {
    id: 6,
    name: 'Computer',
    tagline: 'MS Word & Internet Safety!',
    artType: 'computer',
    cardGradient: ['#EFFCFE', '#DCF8FC'],
    screen: 'Class3Computer',
    lessons: 8,
    emoji: '💻',
  },
  {
    id: 7,
    name: 'Art & Craft',
    tagline: 'Origami, Sketch & Color!',
    artType: 'colors',
    cardGradient: ['#FFF3F8', '#FCE7F3'],
    screen: 'Class3Art',
    lessons: 10,
    emoji: '🎨',
  },
  {
    id: 8,
    name: 'Super Quiz',
    tagline: 'Trivia & Trophy Leaderboards!',
    artType: 'quiz',
    cardGradient: ['#EEF2FF', '#E0E7FF'],
    screen: 'Class3Quiz',
    lessons: 6,
    emoji: '🧠',
  },
];

const Class3Home = () => (
  <ClassHomeLayout
    classKey="class3"
    classTitle="Class 3"
    heroTagline="Learn • Explore • Grow 💜"
    subjects={SUBJECTS}
    activitiesStatValue="240+"
    quizzesStatValue="65"
    progressMode="standard"
    fallbackRoute="ClassHome"
    searchPlaceholder="Search English, Maths, Science, Hindi..."
  />
);

export default Class3Home;
