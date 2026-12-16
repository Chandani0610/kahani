// __tests__/Class5SubjectsNextPageNavigation.test.js
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { TouchableOpacity, Text } from 'react-native';

import Class5ScienceScreen from '../src/screens/class/class5/science/Class5ScienceScreen';
import Class5SocialScreen from '../src/screens/class/class5/social/Class5SocialScreen';
import Class5HindiScreen from '../src/screens/class/class5/hindi/Class5HindiScreen';
import Class5ComputerScreen from '../src/screens/class/class5/computer/Class5ComputerScreen';
import Class5ArtScreen from '../src/screens/class/class5/art/Class5ArtScreen';
import Class5MathScreen from '../src/screens/class/class5/maths/Class5MathScreen';
import Class5EnglishScreen from '../src/screens/class/class5/english/Class5EnglishScreen';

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

describe('Class 5 Subjects Next Page Navigation', () => {
  const mockUser = { id: 905, name: 'Student 905' };
  const mockNav = { goBack: jest.fn(), navigate: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    await sessionService.logout();
    classProgressService.clearMemoryCache();
    await classProgressService.resetClassProgress('class5');
    sessionService.setCurrentUser(mockUser);
  });

  const extractAllText = (root) => {
    return root
      .findAllByType(Text)
      .map((t) => (Array.isArray(t.props.children) ? t.props.children.join('') : String(t.props.children || '')))
      .join(' ');
  };

  // 1. CLASS 5 SCIENCE
  describe('Class 5 Science', () => {
    it('Page 1 shows all 9 headings and navigates to Page 2 on click, and returns on back pill click', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class5ScienceScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Skeletal & Nervous');
      expect(text).toContain('Nutrients & Health');
      expect(text).toContain('Simple Machines & Force');
      expect(text).toContain('Atmosphere & Water');
      expect(text).toContain('Disasters & First Aid');
      expect(text).toContain('Extreme Adaptations');
      expect(text).toContain('Physical & Chemical');
      expect(text).toContain('Satellites & Eclipses');
      expect(text).toContain('Grade 5 Lab Experiments');
      expect(text).toContain('Science Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Skeletal & Nervous') && extractAllText(t).includes('Open Page');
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
      expect(page2Text).toContain('CLASS 5 SCIENCE • SKELETAL & NERVOUS');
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

  // 2. CLASS 5 SOCIAL
  describe('Class 5 Social', () => {
    it('Page 1 shows all 8 headings and navigates to Page 2 on click, and returns on back pill click', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class5SocialScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('World Transport & Satellites');
      expect(text).toContain('Globe & Grid');
      expect(text).toContain('7 Continents & Oceans');
      expect(text).toContain('Heat & Climate Zones');
      expect(text).toContain('Freedom Struggle');
      expect(text).toContain('Constitution & Organs');
      expect(text).toContain('United Nations (UN)');
      expect(text).toContain('Global Environment');
      expect(text).toContain('Social Studies Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('World Transport & Satellites') && extractAllText(t).includes('Open Page');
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
      expect(page2Text).toContain('CLASS 5 SOCIAL STUDIES • WORLD TRANSPORT & SATELLITES');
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
      expect(returnedText).toContain('Social Studies Chapters');
    });
  });

  // 3. CLASS 5 HINDI
  describe('Class 5 Hindi', () => {
    it('Page 1 shows all 9 headings and navigates to Page 2 on click, and returns on back pill click', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class5HindiScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('संवाद व अनेकार्थी');
      expect(text).toContain('कारक (८ कड़ियां)');
      expect(text).toContain('उपसर्ग व प्रत्यय');
      expect(text).toContain('विराम चिह्न');
      expect(text).toContain('वर्णों की संधि');
      expect(text).toContain('मज़ेदार कहावतें');
      expect(text).toContain('निबंध लेखन');
      expect(text).toContain('कबीर-रहीम के दोहे');
      expect(text).toContain('अपठित गद्यांश');
      expect(text).toContain('हिंदी विषय के मुख्य पाठ');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('संवाद व अनेकार्थी') && extractAllText(t).includes('पेज खोलें');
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
      expect(page2Text).toContain('कक्षा ५ • संवाद व अनेकार्थी');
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
      expect(returnedText).toContain('हिंदी विषय के मुख्य पाठ');
    });
  });

  // 4. CLASS 5 COMPUTER
  describe('Class 5 Computer', () => {
    it('Page 1 shows all 5 headings and navigates to Page 2 on click, and returns on back pill click', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class5ComputerScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Scratch Coding');
      expect(text).toContain('Networks & Cloud');
      expect(text).toContain('PowerPoint Slides');
      expect(text).toContain('Excel Formulas');
      expect(text).toContain('Cyber Security');
      expect(text).toContain('Computer Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Scratch Coding') && extractAllText(t).includes('Open Page');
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
      expect(page2Text).toContain('CLASS 5 COMPUTER • SCRATCH CODING');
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

  // 5. CLASS 5 ART & CRAFT
  describe('Class 5 Art', () => {
    it('Page 1 shows all 4 activities and navigates to Page 2 on click, and returns on back pill click', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class5ArtScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Drawing');
      expect(text).toContain('Architecture');
      expect(text).toContain('Photography');
      expect(text).toContain('Masterpieces');
      expect(text).toContain('Art & Craft Activities');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Drawing') && extractAllText(t).includes('Open Studio');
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
      expect(page2Text).toContain('CLASS 5 ART • DRAWING');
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
      expect(returnedText).toContain('Art & Craft Activities');
    });
  });

  // 6. CLASS 5 MATHS
  describe('Class 5 Maths', () => {
    it('Page 1 shows all 12 headings and navigates to Page 2 on click, and returns on back pill click', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class5MathScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Volume & Capacity');
      expect(text).toContain('Profit & Loss');
      expect(text).toContain('Addition');
      expect(text).toContain('Subtraction');
      expect(text).toContain('Multiplication');
      expect(text).toContain('Division');
      expect(text).toContain('Fractions');
      expect(text).toContain('Decimals');
      expect(text).toContain('Percentage');
      expect(text).toContain('Geometry');
      expect(text).toContain('Word Problems');
      expect(text).toContain('Algebra');
      expect(text).toContain('Maths Learning Chapters');

      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const headingCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Volume & Capacity') && extractAllText(t).includes('Open Page');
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
      expect(page2Text).toContain('CLASS 5 MATHS • VOLUME & CAPACITY');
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

  // 7. CLASS 5 ENGLISH
  describe('Class 5 English', () => {
    it('Page 1 shows all 9 headings and navigates to Page 2 on click, and returns on back pill click', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class5EnglishScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Grammar');
      expect(text).toContain('Conditionals & Clauses');
      expect(text).toContain('Vocabulary');
      expect(text).toContain('Reading');
      expect(text).toContain('Writing');
      expect(text).toContain('Literature');
      expect(text).toContain('Speaking');
      expect(text).toContain('Composition');
      expect(text).toContain('Poetry');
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
      expect(page2Text).toContain('CLASS 5 ENGLISH • GRAMMAR');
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
