// __tests__/Class2SubjectsNextPageNavigation.test.js
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { TouchableOpacity, Text } from 'react-native';

import Class2ScienceScreen from '../src/screens/class/class2/science/Class2ScienceScreen';
import Class2SocialScreen from '../src/screens/class/class2/social/Class2SocialScreen';
import Class2HindiScreen from '../src/screens/class/class2/hindi/Class2HindiScreen';
import Class2ComputerScreen from '../src/screens/class/class2/computer/Class2ComputerScreen';
import Class2ArtScreen from '../src/screens/class/class2/art/Class2ArtScreen';
import Class2MathsScreen from '../src/screens/class/class2/maths/Class2MathsScreen';
import Class2EnglishScreen from '../src/screens/class/class2/english/Class2EnglishScreen';

import classProgressService from '../src/services/classProgressService';
import sessionService from '../src/services/sessionService';

jest.mock('@react-navigation/native', () => {
  const ReactModule = require('react');
  return {
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    }),
    useFocusEffect: (cb) => {
      ReactModule.useEffect(() => {
        return cb();
      }, [cb]);
    },
  };
});

jest.mock('react-native-vector-icons/MaterialIcons', () => 'Icon');
jest.mock('react-native-linear-gradient', () => 'LinearGradient');
jest.mock('../src/utils/SoundHelper', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  playCorrect: jest.fn(),
  playIncorrect: jest.fn(),
}));

describe('Class 2 Subjects Next Page Navigation', () => {
  const mockUser = { id: 902, name: 'Student 902' };
  const mockNav = { goBack: jest.fn(), navigate: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    await sessionService.logout();
    classProgressService.clearMemoryCache();
    await classProgressService.resetClassProgress('class2');
    sessionService.setCurrentUser(mockUser);
  });

  const extractAllText = (root) => {
    return root
      .findAllByType(Text)
      .map((t) => (Array.isArray(t.props.children) ? t.props.children.join('') : String(t.props.children || '')))
      .join(' ');
  };

  // 1. CLASS 2 SCIENCE
  describe('Class 2 Science', () => {
    it('Page 1 shows all 6 headings and NO inline plant types cards', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class2ScienceScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Types of Plants');
      expect(text).toContain('Animal Homes');
      expect(text).toContain('Animals & Babies');
      expect(text).toContain('Air & Water');
      expect(text).toContain('Seasons & Clothes');
      expect(text).toContain('Health & Safety');
      expect(text).toContain('Science Learning Chapters');

      expect(text).not.toContain('Banyan tree, Mango tree');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const topicCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Types of Plants') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(topicCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        topicCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 2 SCIENCE • TYPES OF PLANTS');
      expect(page2Text).toContain('All Headings');
      expect(page2Text).toContain('Banyan tree, Mango tree');

      const backPill = renderer.root.findAllByType(TouchableOpacity).find((t) => {
        try {
          return extractAllText(t).includes('All Headings');
        } catch (_) {
          return false;
        }
      });
      expect(backPill).toBeDefined();
      await ReactTestRenderer.act(async () => {
        backPill.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const returnedText = extractAllText(renderer.root);
      expect(returnedText).toContain('Science Learning Chapters');
      expect(returnedText).not.toContain('Banyan tree, Mango tree');
    });
  });

  // 2. CLASS 2 SOCIAL
  describe('Class 2 Social', () => {
    it('Page 1 shows all 8 headings and NO inline house types cards', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class2SocialScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Types of Houses');
      expect(text).toContain('Neighborhood');
      expect(text).toContain('Directions');
      expect(text).toContain('Safety & Traffic');
      expect(text).toContain('Good Manners');
      expect(text).toContain('Games & Play');
      expect(text).toContain('Transport');
      expect(text).toContain('National Symbols');
      expect(text).toContain('Social Science Chapters');

      expect(text).not.toContain('Kutcha House (कच्चा घर)');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const topicCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Types of Houses') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(topicCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        topicCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 2 SOCIAL • TYPES OF HOUSES');
      expect(page2Text).toContain('All Headings');
      expect(page2Text).toContain('Kutcha House (कच्चा घर)');

      const backPill = renderer.root.findAllByType(TouchableOpacity).find((t) => {
        try {
          return extractAllText(t).includes('All Headings');
        } catch (_) {
          return false;
        }
      });
      expect(backPill).toBeDefined();
      await ReactTestRenderer.act(async () => {
        backPill.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const returnedText = extractAllText(renderer.root);
      expect(returnedText).toContain('Social Science Chapters');
      expect(returnedText).not.toContain('Kutcha House (कच्चा घर)');
    });
  });

  // 3. CLASS 2 HINDI
  describe('Class 2 Hindi', () => {
    it('Page 1 shows all headings and NO inline matra cards', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class2HindiScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('बारह मात्राएँ');
      expect(text).toContain('शब्द रचना');
      expect(text).toContain('संयुक्त व्यंजन');
      expect(text).toContain('हिंदी सीखने के मुख्य पाठ');

      expect(text).not.toContain('अमात्रिक (बिना मात्रा वाले सीधे शब्द)');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const topicCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('बारह मात्राएँ') && extractAllText(t).includes('पाठ खोलें');
        } catch (_) {
          return false;
        }
      });
      expect(topicCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        topicCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 2 HINDI •');
      expect(page2Text).toContain('सभी पाठ');
      expect(page2Text).toContain('अमात्रिक (बिना मात्रा वाले सीधे शब्द)');

      const backPill = renderer.root.findAllByType(TouchableOpacity).find((t) => {
        try {
          return extractAllText(t).includes('सभी पाठ');
        } catch (_) {
          return false;
        }
      });
      expect(backPill).toBeDefined();
      await ReactTestRenderer.act(async () => {
        backPill.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const returnedText = extractAllText(renderer.root);
      expect(returnedText).toContain('हिंदी सीखने के मुख्य पाठ');
      expect(returnedText).not.toContain('अमात्रिक (बिना मात्रा वाले सीधे शब्द)');
    });
  });

  // 4. CLASS 2 COMPUTER
  describe('Class 2 Computer', () => {
    it('Page 1 shows all 6 headings and NO inline hardware details', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class2ComputerScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Main Parts');
      expect(text).toContain('Input/Output');
      expect(text).toContain('IPO Cycle');
      expect(text).toContain('Software');
      expect(text).toContain('Internet');
      expect(text).toContain('Typing');
      expect(text).toContain('Computer Learning Chapters');

      expect(text).not.toContain('Brain of Computer');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const topicCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Main Parts') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(topicCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        topicCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 2 COMPUTER • MAIN PARTS');
      expect(page2Text).toContain('All Headings');

      const backPill = renderer.root.findAllByType(TouchableOpacity).find((t) => {
        try {
          return extractAllText(t).includes('All Headings');
        } catch (_) {
          return false;
        }
      });
      expect(backPill).toBeDefined();
      await ReactTestRenderer.act(async () => {
        backPill.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const returnedText = extractAllText(renderer.root);
      expect(returnedText).toContain('Computer Learning Chapters');
    });
  });

  // 5. CLASS 2 ART & CRAFT
  describe('Class 2 Art & Craft', () => {
    it('Page 1 shows all 5 activities and NO inline canvas studio', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class2ArtScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Drawing & Coloring');
      expect(text).toContain('Colors Explorer');
      expect(text).toContain('Fun Crafts');
      expect(text).toContain('Art Shapes');
      expect(text).toContain('Patterns & Textures');
      expect(text).toContain('Choose an Art Chapter');

      expect(text).not.toContain('Choose a Sketch to Color');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const activityCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Drawing & Coloring') && extractAllText(t).includes('Open Activity');
        } catch (_) {
          return false;
        }
      });
      expect(activityCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        activityCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 2 ART •');
      expect(page2Text).toContain('All Activities');

      const backPill = renderer.root.findAllByType(TouchableOpacity).find((t) => {
        try {
          return extractAllText(t).includes('All Activities');
        } catch (_) {
          return false;
        }
      });
      expect(backPill).toBeDefined();
      await ReactTestRenderer.act(async () => {
        backPill.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const returnedText = extractAllText(renderer.root);
      expect(returnedText).toContain('Choose an Art Chapter');
    });
  });

  // 6. CLASS 2 MATHS
  describe('Class 2 Maths', () => {
    it('Page 1 shows all 9 headings and NO inline calculation games', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class2MathsScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Addition');
      expect(text).toContain('Subtraction');
      expect(text).toContain('Multiplication');
      expect(text).toContain('Division');
      expect(text).toContain('Even & Odd');
      expect(text).toContain('Money (₹)');
      expect(text).toContain('Skip Count');
      expect(text).toContain('Fractions');
      expect(text).toContain('Measurement');
      expect(text).toContain('Maths Learning Chapters');

      expect(text).not.toContain('20 Questions');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const topicCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Addition') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(topicCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        topicCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 2 MATHS • ADDITION');
      expect(page2Text).toContain('All Headings');

      const backPill = renderer.root.findAllByType(TouchableOpacity).find((t) => {
        try {
          return extractAllText(t).includes('All Headings');
        } catch (_) {
          return false;
        }
      });
      expect(backPill).toBeDefined();
      await ReactTestRenderer.act(async () => {
        backPill.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const returnedText = extractAllText(renderer.root);
      expect(returnedText).toContain('Maths Learning Chapters');
    });
  });

  // 7. CLASS 2 ENGLISH
  describe('Class 2 English', () => {
    it('Page 1 shows all 4 headings and NO inline grammar details', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class2EnglishScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Grammar');
      expect(text).toContain('Vocabulary');
      expect(text).toContain('Reading');
      expect(text).toContain('Writing');
      expect(text).toContain('English Learning Chapters');

      expect(text).not.toContain('8 Parts of Speech Explorer');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const topicCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Grammar') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(topicCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        topicCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 2 ENGLISH • GRAMMAR');
      expect(page2Text).toContain('All Headings');

      const backPill = renderer.root.findAllByType(TouchableOpacity).find((t) => {
        try {
          return extractAllText(t).includes('All Headings');
        } catch (_) {
          return false;
        }
      });
      expect(backPill).toBeDefined();
      await ReactTestRenderer.act(async () => {
        backPill.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const returnedText = extractAllText(renderer.root);
      expect(returnedText).toContain('English Learning Chapters');
    });
  });
});
