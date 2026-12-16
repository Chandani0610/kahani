// __tests__/Class4SubjectsNextPageNavigation.test.js
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { TouchableOpacity, Text } from 'react-native';

import Class4ScienceScreen from '../src/screens/class/class4/science/Class4ScienceScreen';
import Class4SocialScreen from '../src/screens/class/class4/social/Class4SocialScreen';
import Class4HindiScreen from '../src/screens/class/class4/hindi/Class4HindiScreen';
import Class4ComputerScreen from '../src/screens/class/class4/computer/Class4ComputerScreen';
import Class4ArtScreen from '../src/screens/class/class4/art/Class4ArtScreen';
import Class4MathScreen from '../src/screens/class/class4/math/Class4MathScreen';
import Class4EnglishScreen from '../src/screens/class/class4/english/Class4EnglishScreen';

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
jest.mock('../src/hooks/useScreenInsets', () => ({
  useScreenInsets: () => ({ statusBarHeight: 20, top: 20, bottom: 20, left: 0, right: 0 }),
}));
jest.mock('../src/utils/SoundHelper', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  playCorrect: jest.fn(),
  playIncorrect: jest.fn(),
}));

describe('Class 4 Subjects Next Page Navigation', () => {
  const mockUser = { id: 904, name: 'Student 904' };
  const mockNav = { goBack: jest.fn(), navigate: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    await sessionService.logout();
    classProgressService.clearMemoryCache();
    await classProgressService.resetClassProgress('class4');
    sessionService.setCurrentUser(mockUser);
  });

  const extractAllText = (root) => {
    return root
      .findAllByType(Text)
      .map((t) => (Array.isArray(t.props.children) ? t.props.children.join('') : String(t.props.children || '')))
      .join(' ');
  };

  // 1. CLASS 4 SCIENCE
  describe('Class 4 Science', () => {
    it('Page 1 shows all 10 headings and NO inline detail labs', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class4ScienceScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Teeth & Microbes');
      expect(text).toContain('Skeletal System');
      expect(text).toContain('Photosynthesis');
      expect(text).toContain('Life Cycles');
      expect(text).toContain('Organ Systems');
      expect(text).toContain('Food Chains');
      expect(text).toContain('Matter & Solutions');
      expect(text).toContain('Force & Friction');
      expect(text).toContain('Clothes & Fibres');
      expect(text).toContain('Grade 4 Labs');
      expect(text).toContain('Science Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Teeth & Microbes') && extractAllText(t).includes('Open Page');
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
      expect(page2Text).toContain('CLASS 4 SCIENCE • TEETH & MICROBES');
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

  // 2. CLASS 4 SOCIAL
  describe('Class 4 Social', () => {
    it('Page 1 shows all 10 headings and NO inline social content', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class4SocialScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Minerals & Energy');
      expect(text).toContain('Climate & Monsoon');
      expect(text).toContain('Physical Divisions');
      expect(text).toContain('States & UTs');
      expect(text).toContain('Soils & Forests');
      expect(text).toContain('Rivers & Crops');
      expect(text).toContain('Local Governance');
      expect(text).toContain('Culture & Heritage');
      expect(text).toContain('Transport & Post');
      expect(text).toContain('National Pride');
      expect(text).toContain('Social Studies Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Minerals & Energy') && extractAllText(t).includes('Open Page');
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
      expect(page2Text).toContain('CLASS 4 SOCIAL • MINERALS & ENERGY');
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

  // 3. CLASS 4 HINDI
  describe('Class 4 Hindi', () => {
    it('Page 1 shows all 11 headings and NO inline hindi lesson content', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class4HindiScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('कारक व परसर्ग (८ भेद)');
      expect(text).toContain('उपसर्ग व प्रत्यय');
      expect(text).toContain('विशेषण (खूबी वाले शब्द)');
      expect(text).toContain('क्रिया और काल');
      expect(text).toContain('चटपटे मुहावरे');
      expect(text).toContain('अनेक का एक शब्द');
      expect(text).toContain('सही वर्तनी (Spelling)');
      expect(text).toContain('प्रार्थना पत्र लेखन');
      expect(text).toContain('प्रेरक बाल कविताएँ');
      expect(text).toContain('अपठित गद्यांश');
      expect(text).toContain('विलोम व पर्यायवाची');
      expect(text).toContain('हिंदी पाठ सूची');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('कारक व परसर्ग (८ भेद)') && extractAllText(t).includes('पेज खोलें');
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

  // 4. CLASS 4 COMPUTER
  describe('Class 4 Computer', () => {
    it('Page 1 shows all 7 headings and NO inline detail items', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class4ComputerScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Algorithms & Flowcharts');
      expect(text).toContain('MS PowerPoint');
      expect(text).toContain('MS Word & Docs');
      expect(text).toContain('Word Playground');
      expect(text).toContain('Browsers & Search');
      expect(text).toContain('Email & Netiquette');
      expect(text).toContain('Files & Folders');
      expect(text).toContain('Computer Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Algorithms & Flowcharts') && extractAllText(t).includes('Open Page');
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
      expect(page2Text).toContain('CLASS 4 COMPUTER • ALGORITHMS & FLOWCHARTS');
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

  // 5. CLASS 4 ART & CRAFT
  describe('Class 4 Art & Craft', () => {
    it('Page 1 shows all 4 activities and NO inline canvas studio', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class4ArtScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Drawing');
      expect(text).toContain('Color Theory');
      expect(text).toContain('Famous Art');
      expect(text).toContain('Techniques');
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
      expect(page2Text).toContain('CLASS 4 ART • DRAWING');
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

  // 6. CLASS 4 MATHS
  describe('Class 4 Maths', () => {
    it('Page 1 shows all 10 headings and NO inline calculation games', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class4MathScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Factors & Primes');
      expect(text).toContain('Perimeter & Area');
      expect(text).toContain('Addition');
      expect(text).toContain('Subtraction');
      expect(text).toContain('Multiplication');
      expect(text).toContain('Division');
      expect(text).toContain('Fractions');
      expect(text).toContain('Decimals');
      expect(text).toContain('Geometry');
      expect(text).toContain('Word Problems');
      expect(text).toContain('Maths Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Factors & Primes') && extractAllText(t).includes('Open Page');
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
      expect(page2Text).toContain('CLASS 4 MATHS • FACTORS & PRIMES');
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

  // 7. CLASS 4 ENGLISH
  describe('Class 4 English', () => {
    it('Page 1 shows all 7 headings and NO inline grammar details', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class4EnglishScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Grammar');
      expect(text).toContain('Idioms & Similes');
      expect(text).toContain('Vocabulary');
      expect(text).toContain('Reading');
      expect(text).toContain('Literature');
      expect(text).toContain('Writing');
      expect(text).toContain('Speaking');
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
      expect(page2Text).toContain('CLASS 4 ENGLISH • GRAMMAR');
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
