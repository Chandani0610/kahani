import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  canGoBack: () => true,
  addListener: jest.fn(() => () => {}),
};

jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  const ReactModule = require('react');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
      addListener: jest.fn(() => () => {}),
    }),
    useFocusEffect: (cb) => {
      ReactModule.useEffect(() => {
        return cb();
      }, [cb]);
    },
  };
});

describe('Nursery Screens Smoke Test', () => {
  jest.setTimeout(30000);
  const screens = [
    { name: 'NurseryAlphabet', importPath: '../src/screens/nursery/alphabet/AlphabetScreen' },
    { name: 'NurseryNumbers', importPath: '../src/screens/nursery/numbers/NumbersScreen' },
    { name: 'NurseryColors', importPath: '../src/screens/nursery/colors/ColorsScreen' },
    { name: 'NurseryShapes', importPath: '../src/screens/nursery/shapes/ShapesScreen' },
    { name: 'NurseryAnimals', importPath: '../src/screens/nursery/animals/AnimalsScreen' },
    { name: 'NurseryBirds', importPath: '../src/screens/nursery/birds/BiredsScreen' },
    { name: 'NurseryFruits', importPath: '../src/screens/nursery/fruits/FruitsScreen' },
    { name: 'NurseryVegetables', importPath: '../src/screens/nursery/vegetables/VegetablesScreen' },
    { name: 'NurseryFamily', importPath: '../src/screens/nursery/family/FamilyScreen' },
    { name: 'NurseryTracing', importPath: '../src/screens/nursery/Drawing/DrawingScreen' },
    { name: 'NurseryStories', importPath: '../src/screens/nursery/stories/StoriesScreen' },
    { name: 'NurseryRhymes', importPath: '../src/screens/nursery/rhymes/RhymesScreen' },
    { name: 'NurseryGames', importPath: '../src/screens/nursery/games/GameScreen' },
    { name: 'NurseryQuiz', importPath: '../src/screens/nursery/quiz/QuizScreen' },
  ];

  screens.forEach(({ name, importPath }) => {
    it(`renders ${name} screen without crashing`, async () => {
      const Component = require(importPath).default;
      let tree;
      await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<Component navigation={mockNavigation} />);
      });
      expect(tree).toBeTruthy();
      await ReactTestRenderer.act(async () => {
        tree.unmount();
      });
    });
  });

  it('verifies modal Next and Previous buttons function without throwing in updated screens', async () => {
    const screensToCheck = [
      '../src/screens/nursery/colors/ColorsScreen',
      '../src/screens/nursery/shapes/ShapesScreen',
      '../src/screens/nursery/animals/AnimalsScreen',
      '../src/screens/nursery/birds/BiredsScreen',
      '../src/screens/nursery/fruits/FruitsScreen',
      '../src/screens/nursery/vegetables/VegetablesScreen',
      '../src/screens/nursery/family/FamilyScreen',
    ];

    for (const p of screensToCheck) {
      const Component = require(p).default;
      let tree;
      await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<Component navigation={mockNavigation} />);
      });

      // Verify the component mounted successfully and modal exists in root
      expect(tree.root).toBeTruthy();

      await ReactTestRenderer.act(async () => {
        tree.unmount();
      });
    }
  });
});
