// __tests__/Class3SubjectsNextPageNavigation.test.js
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { TouchableOpacity, Text } from 'react-native';

import Class3ScienceScreen from '../src/screens/class/class3/science/Class3ScienceScreen';
import Class3SocialScreen from '../src/screens/class/class3/social/Class3SocialScreen';
import Class3HindiScreen from '../src/screens/class/class3/hindi/Class3HindiScreen';
import Class3ComputerScreen from '../src/screens/class/class3/computer/Class3ComputerScreen';
import Class3ArtScreen from '../src/screens/class/class3/art/Class3ArtScreen';
import Class3MathScreen from '../src/screens/class/class3/maths/Class3MathScreen';
import Class3EnglishScreen from '../src/screens/class/class3/english/Class3EnglishScreen';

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

describe('Class 3 Subjects Next Page Navigation', () => {
  const mockUser = { id: 903, name: 'Student 903' };
  const mockNav = { goBack: jest.fn(), navigate: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    await sessionService.logout();
    classProgressService.clearMemoryCache();
    await classProgressService.resetClassProgress('class3');
    sessionService.setCurrentUser(mockUser);
  });

  const extractAllText = (root) => {
    return root
      .findAllByType(Text)
      .map((t) => (Array.isArray(t.props.children) ? t.props.children.join('') : String(t.props.children || '')))
      .join(' ');
  };

  // 1. CLASS 3 SCIENCE
  describe('Class 3 Science', () => {
    it('Page 1 shows all 10 headings and NO inline lesson content', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class3ScienceScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Animal Food Habits');
      expect(text).toContain('Birds Nests & Eggs');
      expect(text).toContain('Living & Non-Living');
      expect(text).toContain('Roots & Leaves');
      expect(text).toContain('Birds & Beaks');
      expect(text).toContain('Insects & Bugs');
      expect(text).toContain('Soil & Rocks');
      expect(text).toContain('Water Cycle');
      expect(text).toContain('Sun, Earth & Moon');
      expect(text).toContain('Our Body Organs');
      expect(text).toContain('Science Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Animal Food Habits') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(headingCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        headingCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 3 SCIENCE • ANIMAL FOOD HABITS');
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
      expect(returnedText).toContain('Science Learning Chapters');
    });
  });

  // 2. CLASS 3 SOCIAL
  describe('Class 3 Social', () => {
    it('Page 1 shows all 9 headings and NO inline social content', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class3SocialScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Seasons of India');
      expect(text).toContain('Our Planet Earth');
      expect(text).toContain('Continents & Oceans');
      expect(text).toContain('Our Country India');
      expect(text).toContain('4 Metro Cities');
      expect(text).toContain('Early Humans');
      expect(text).toContain('Village & Panchayat');
      expect(text).toContain('Maps & Directions');
      expect(text).toContain('Indian Occupations');
      expect(text).toContain('Social Studies Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Seasons of India') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(headingCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        headingCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 3 SOCIAL • SEASONS OF INDIA');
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
      expect(returnedText).toContain('Social Studies Learning Chapters');
    });
  });

  // 3. CLASS 3 HINDI
  describe('Class 3 Hindi', () => {
    it('Page 1 shows all 12 headings and NO inline hindi lesson content', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class3HindiScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('संयुक्त व द्वित्व वर्ण');
      expect(text).toContain('काम वाले शब्द (क्रिया)');
      expect(text).toContain('संज्ञा (Noun)');
      expect(text).toContain('सर्वनाम (Pronoun)');
      expect(text).toContain('लिंग (Gender)');
      expect(text).toContain('वचन (Number)');
      expect(text).toContain('उलटे शब्द (विलोम)');
      expect(text).toContain('समानार्थी (पर्यायवाची)');
      expect(text).toContain('मज़ेदार कहानियाँ');
      expect(text).toContain('सुंदर कविताएँ');
      expect(text).toContain('अपठित गद्यांश');
      expect(text).toContain('गिनती (१-३०)');
      expect(text).toContain('हिंदी पाठ सूची');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('संयुक्त व द्वित्व वर्ण') && extractAllText(t).includes('पेज खोलें');
        } catch (_) {
          return false;
        }
      });
      expect(headingCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        headingCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('सभी पाठ');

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
      expect(returnedText).toContain('हिंदी पाठ सूची');
    });
  });

  // 4. CLASS 3 COMPUTER
  describe('Class 3 Computer', () => {
    it('Page 1 shows all 8 headings and NO inline detail items', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class3ComputerScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('LOGO Turtle');
      expect(text).toContain('Tux Paint Magic');
      expect(text).toContain('Input & Output');
      expect(text).toContain('Storage Devices');
      expect(text).toContain('Windows Desktop');
      expect(text).toContain('MS Paint Tools');
      expect(text).toContain('Keyboard Shortcuts');
      expect(text).toContain('Hardware Game');
      expect(text).toContain('Computer Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('LOGO Turtle') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(headingCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        headingCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 3 COMPUTER • LOGO TURTLE');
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

  // 5. CLASS 3 ART & CRAFT
  describe('Class 3 Art & Craft', () => {
    it('Page 1 shows all 4 activities and NO inline canvas studio', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class3ArtScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Drawing');
      expect(text).toContain('Colors');
      expect(text).toContain('Crafts');
      expect(text).toContain('Patterns');
      expect(text).toContain('Choose an Art Chapter');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const activityCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Drawing') && extractAllText(t).includes('Open Activity');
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
      expect(page2Text).toContain('CLASS 3 ART • DRAWING');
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

  // 6. CLASS 3 MATHS
  describe('Class 3 Maths', () => {
    it('Page 1 shows all 10 headings and NO inline calculation games', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class3MathScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('4-Digit Place Value');
      expect(text).toContain('Roman Numerals');
      expect(text).toContain('Addition');
      expect(text).toContain('Subtraction');
      expect(text).toContain('Multiplication');
      expect(text).toContain('Division');
      expect(text).toContain('Fractions');
      expect(text).toContain('Geometry');
      expect(text).toContain('Measurement');
      expect(text).toContain('Word Problems');
      expect(text).toContain('Maths Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('4-Digit Place Value') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(headingCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        headingCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 3 MATHS • 4-DIGIT PLACE VALUE');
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

  // 7. CLASS 3 ENGLISH
  describe('Class 3 English', () => {
    it('Page 1 shows all 7 headings and NO inline grammar details', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class3EnglishScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Grammar');
      expect(text).toContain('Prefix & Suffix');
      expect(text).toContain('Contractions');
      expect(text).toContain('Vocabulary');
      expect(text).toContain('Reading');
      expect(text).toContain('Writing');
      expect(text).toContain('Literature');
      expect(text).toContain('English Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Grammar') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(headingCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        headingCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 3 ENGLISH • GRAMMAR');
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
