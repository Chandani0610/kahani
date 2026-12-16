// __tests__/Class1SubjectsNextPageNavigation.test.js
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { TouchableOpacity, Text } from 'react-native';

import Class1MathsScreen from '../src/screens/class/class1/maths/Class1MathsScreen';
import Class1ScienceScreen from '../src/screens/class/class1/science/Class1ScienceScreen';
import Class1SocialScreen from '../src/screens/class/class1/social/Class1SocialScreen';
import Class1HindiScreen from '../src/screens/class/class1/hindi/Class1HindiScreen';
import Class1ComputerScreen from '../src/screens/class/class1/computer/Class1ComputerScreen';
import Class1ArtScreen from '../src/screens/class/class1/art/Class1ArtScreen';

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

describe('Class 1 All Subjects Next Page Navigation (No inline content on Page 1)', () => {
  const mockUser = { id: 909, name: 'Student 909' };
  const mockNav = { goBack: jest.fn(), navigate: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    await sessionService.logout();
    classProgressService.clearMemoryCache();
    await classProgressService.resetClassProgress('class1');
    sessionService.setCurrentUser(mockUser);
  });

  const extractAllText = (root) => {
    return root
      .findAllByType(Text)
      .map((t) => (Array.isArray(t.props.children) ? t.props.children.join('') : String(t.props.children || '')))
      .join(' ');
  };

  // 1. CLASS 1 MATHS
  describe('Class 1 Maths', () => {
    it('Page 1 shows all 5 headings and NO inline calculation games', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class1MathsScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Addition');
      expect(text).toContain('Subtraction');
      expect(text).toContain('Counting 1-20');
      expect(text).toContain('Compare (><=)');
      expect(text).toContain('Shapes & 3D');
      expect(text).toContain('Maths Learning Chapters');

      // Inline calculation practice should NOT be present on Page 1
      expect(text).not.toContain('New Question');
      expect(text).not.toContain('Count & Match');

      // Open Addition Next Page
      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const additionCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Addition') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(additionCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        additionCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      // Page 2 is now active
      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 1 MATHS • ADDITION');
      expect(page2Text).toContain('All Headings');
      expect(page2Text).toContain('Score: 0');
      expect(page2Text).toContain('New Question');

      // Return to Page 1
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

      // Back on Page 1 overview
      const returnedText = extractAllText(renderer.root);
      expect(returnedText).toContain('Maths Learning Chapters');
      expect(returnedText).not.toContain('New Question');
    });
  });

  // 2. CLASS 1 SCIENCE
  describe('Class 1 Science', () => {
    it('Page 1 shows all 8 headings and NO inline lesson detail cards', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class1ScienceScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Living Things');
      expect(text).toContain('Day & Night Sky');
      expect(text).toContain('Plants');
      expect(text).toContain('Flowers');
      expect(text).toContain('Animals');
      expect(text).toContain('Weather');
      expect(text).toContain('Body Parts');
      expect(text).toContain('Food');
      expect(text).toContain('Science Learning Chapters');

      // Inline science details should NOT be on Page 1
      expect(text).not.toContain('Puppy (पिल्ला)');

      // Open Living Things Next Page
      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const topicCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Living Things') && extractAllText(t).includes('Open Page');
        } catch (_) {
          return false;
        }
      });
      expect(topicCard).toBeDefined();

      await ReactTestRenderer.act(async () => {
        topicCard.props.onPress();
        await new Promise((r) => setTimeout(r, 20));
      });

      // Page 2 is active
      const page2Text = extractAllText(renderer.root);
      expect(page2Text).toContain('CLASS 1 SCIENCE • LIVING THINGS');
      expect(page2Text).toContain('All Headings');
      expect(page2Text).toContain('Puppy (पिल्ला)');

      // Return to Page 1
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
      expect(returnedText).not.toContain('Puppy (पिल्ला)');
    });
  });

  // 3. CLASS 1 SOCIAL SCIENCE
  describe('Class 1 Social Science', () => {
    it('Page 1 shows all 6 headings and NO inline social detail content', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class1SocialScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Family');
      expect(text).toContain('Home');
      expect(text).toContain('Good Habits');
      expect(text).toContain('School');
      expect(text).toContain('Helpers');
      expect(text).toContain('Festivals');
      expect(text).toContain('Social Science Chapters');

      // Inline family details should NOT be on Page 1
      expect(text).not.toContain('Our Sweet Family');

      // Open Family Next Page
      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const topicCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('Family') && extractAllText(t).includes('Open Page');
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
      expect(page2Text).toContain('CLASS 1 SOCIAL • FAMILY');
      expect(page2Text).toContain('All Headings');
      expect(page2Text).toContain('Our Sweet Family');

      // Return to Page 1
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
      expect(returnedText).not.toContain('Our Sweet Family');
    });
  });

  // 4. CLASS 1 HINDI
  describe('Class 1 Hindi', () => {
    it('Page 1 shows all 4 headings and NO inline varnamala content', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class1HindiScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('वर्णमाला सीखो');
      expect(text).toContain('सरल शब्द');
      expect(text).toContain('छोटे वाक्य');
      expect(text).toContain('गिनती (१-१०)');
      expect(text).toContain('हिंदी सीखने के मुख्य पाठ');

      // Inline varnamala details should NOT be on Page 1
      expect(text).not.toContain('अ से अनार');

      // Open Varnamala Next Page
      const touchables = renderer.root.findAllByType(TouchableOpacity);
      const topicCard = touchables.find((t) => {
        try {
          return extractAllText(t).includes('वर्णमाला सीखो') && extractAllText(t).includes('पाठ खोलें');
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
      expect(page2Text).toContain('CLASS 1 HINDI');
      expect(page2Text).toContain('सभी पाठ');
      expect(page2Text).toContain('अ से अनार');

      // Return to Page 1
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
      expect(returnedText).not.toContain('अ से अनार');
    });
  });

  // 5. CLASS 1 COMPUTER
  describe('Class 1 Computer', () => {
    it('Page 1 shows all 5 headings and NO inline hardware explorer', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class1ComputerScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Main Parts');
      expect(text).toContain('Smart Machine');
      expect(text).toContain('Mouse Skills');
      expect(text).toContain('Keyboard Keys');
      expect(text).toContain("Do's & Don'ts");
      expect(text).toContain('Computer Learning Chapters');

      // Inline parts explorer should NOT be on Page 1
      expect(text).not.toContain('Tap Any Part to Learn & Hear!');

      // Open Parts Next Page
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
      expect(page2Text).toContain('CLASS 1 COMPUTER • MAIN PARTS');
      expect(page2Text).toContain('All Headings');
      expect(page2Text).toContain('Tap Any Part to Learn & Hear!');

      // Return to Page 1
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
      expect(returnedText).not.toContain('Tap Any Part to Learn & Hear!');
    });
  });

  // 6. CLASS 1 ART & CRAFT
  describe('Class 1 Art & Craft', () => {
    it('Page 1 shows all 4 activities and NO inline canvas/drawing studio', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<Class1ArtScreen navigation={mockNav} />);
        await new Promise((r) => setTimeout(r, 20));
      });

      const text = extractAllText(renderer.root);
      expect(text).toContain('Drawing & Coloring');
      expect(text).toContain('Colors Explorer');
      expect(text).toContain('Fun Crafts');
      expect(text).toContain('Art Shapes');
      expect(text).toContain('Choose an Art Chapter');

      // Drawing canvas and craft list should NOT be on Page 1
      expect(text).not.toContain('Choose a Sketch to Color');
      expect(text).not.toContain('Simple Craft Ideas');

      // Open Drawing Next Page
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
      expect(page2Text).toContain('CLASS 1 ART • DRAWING & COLORING');
      expect(page2Text).toContain('All Activities');
      expect(page2Text).toContain('Choose a Sketch to Color');

      // Return to Page 1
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
      expect(returnedText).not.toContain('Choose a Sketch to Color');
    });
  });
});
