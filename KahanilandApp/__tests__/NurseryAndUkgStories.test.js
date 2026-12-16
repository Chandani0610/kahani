// __tests__/NurseryAndUkgStories.test.js
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import storyService, {
  DEFAULT_STORIES,
  STORY_THEMES,
  STORY_TRANSLATIONS,
  getStoryImageUrl,
  getCategoryFallbackImage,
  getHindiStoryData,
} from '../src/services/storyService';
import StoriesScreen from '../src/screens/nursery/stories/StoriesScreen';
import UkgStoriesScreen from '../src/screens/ukg/stories/UkgStoriesScreen';
import LkgStoriesScreen from '../src/screens/lkg/stories/LkgStoriesScreen';
import { API_BASE_URL, FRONTEND_URL, IMAGE_BASE_URL } from '../src/config/env';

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

jest.mock('../src/services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn().mockResolvedValue({ data: [] }),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('Nursery and UKG Story Feature Tests', () => {
  describe('storyService & Image Resolvers', () => {
    it('has 13 canonical default stories matching frontend website', () => {
      expect(DEFAULT_STORIES.length).toBe(13);
      expect(DEFAULT_STORIES[0].title).toBe('The Lion and Mouse');
      expect(DEFAULT_STORIES[1].title).toBe('The Clever Rabbit');
      expect(DEFAULT_STORIES[11].title).toBe('The Whispering Clock Tower');
      expect(DEFAULT_STORIES[12].title).toBe('The Honest Little Sparrow');
    });

    it('resolves exact backend image endpoints and frontend asset URLs without replacing images', () => {
      // Direct relative path
      const directUpload = getStoryImageUrl({ image: '/uploads/stories/story-1.avif' });
      expect(directUpload).toContain('/uploads/stories/story-1.avif');

      // Frontend relative image path
      const frontendImg = getStoryImageUrl({ image: '/images/Stories/Adventuretales.avif' });
      expect(frontendImg).toBe(`${FRONTEND_URL}/images/Stories/Adventuretales.avif`);

      // Story ID endpoint resolution
      const storyIdImg = getStoryImageUrl({ id: 12 });
      expect(storyIdImg).toBe(`${API_BASE_URL}/stories/12/image`);

      // Category fallback
      const catFallback = getCategoryFallbackImage('Bedtime');
      expect(catFallback).toBe(`${FRONTEND_URL}/images/Stories/BedtimeStories.avif`);
    });

    it('provides accurate bilingual Hindi translations for stories 1-13', () => {
      const hindi1 = getHindiStoryData({ id: 1, title: 'The Lion and Mouse' });
      expect(hindi1.title).toBe('शेर और चूहा');
      expect(hindi1.paragraphs.length).toBeGreaterThan(0);
      expect(hindi1.moral).toContain('कोई भी जीव इतना छोटा नहीं होता');

      const hindi2 = getHindiStoryData({ id: 2, title: 'The Clever Rabbit' });
      expect(hindi2.title).toBe('चतुर खरगोश');
    });

    it('dynamically generates Hindi translations for newly added Admin stories', () => {
      const dynamicStory = {
        id: 99,
        title: 'The Brave Tiger',
        description: 'A tiger who learns kindness.',
        story: 'Once upon a time in a jungle...',
        moral: 'Kindness is strength.',
      };
      const translated = getHindiStoryData(dynamicStory);
      expect(translated.title).toContain('The Brave Tiger');
      expect(translated.synopsis).toBe(dynamicStory.description);
    });

    it('getInitialStories returns 13 canonical stories instantaneously', () => {
      const initial = storyService.getInitialStories();
      expect(initial.length).toBe(13);
      expect(initial[0].title).toBe('The Lion and Mouse');
    });
  });

  describe('Nursery StoriesScreen Component Rendering', () => {
    it('renders Nursery StoriesScreen and verifies title and tales count badge', async () => {
      const navigation = { goBack: jest.fn(), addListener: jest.fn(() => jest.fn()) };
      let tree;
      await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<StoriesScreen navigation={navigation} />);
      });

      const textNodes = tree.root.findAllByType('Text');
      const textStrings = textNodes.map((n) => (Array.isArray(n.props.children) ? n.props.children.join('') : String(n.props.children || '')));

      expect(textStrings.some((t) => t.includes('Stories Wonderland'))).toBe(true);
      expect(textStrings.some((t) => t.includes('Nursery Level - Moral Stories & Audio'))).toBe(true);
      expect(textStrings.some((t) => t.includes('The Lion and Mouse'))).toBe(true);
      expect(textStrings.some((t) => t.includes('The Clever Rabbit'))).toBe(true);

      await ReactTestRenderer.act(async () => {
        tree.unmount();
      });
    }, 20000);
  });

  describe('UKG UkgStoriesScreen Component Rendering', () => {
    it('renders UKG UkgStoriesScreen and verifies UKG header and stories list', async () => {
      const navigation = { goBack: jest.fn(), addListener: jest.fn(() => jest.fn()) };
      let tree;
      await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<UkgStoriesScreen navigation={navigation} />);
      });

      const textNodes = tree.root.findAllByType('Text');
      const textStrings = textNodes.map((n) => (Array.isArray(n.props.children) ? n.props.children.join('') : String(n.props.children || '')));

      expect(textStrings.some((t) => t.includes('Stories Wonderland'))).toBe(true);
      expect(textStrings.some((t) => t.includes('UKG Level - Moral Stories & Audio'))).toBe(true);
      expect(textStrings.some((t) => t.includes('The Lion and Mouse'))).toBe(true);
      expect(textStrings.some((t) => t.includes('The Clever Rabbit'))).toBe(true);

      await ReactTestRenderer.act(async () => {
        tree.unmount();
      });
    }, 20000);
  });

  describe('LKG LkgStoriesScreen Preservation', () => {
    it('preserves existing LKG stories completely unchanged (6 classic moral stories)', async () => {
      const navigation = { goBack: jest.fn(), addListener: jest.fn(() => jest.fn()) };
      let tree;
      await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<LkgStoriesScreen navigation={navigation} />);
      });

      const textNodes = tree.root.findAllByType('Text');
      const textStrings = textNodes.map((n) => (Array.isArray(n.props.children) ? n.props.children.join('') : String(n.props.children || '')));

      expect(textStrings.some((t) => t.includes('The Lion and the Mouse'))).toBe(true);
      expect(textStrings.some((t) => t.includes('The Tortoise and the Hare'))).toBe(true);
      expect(textStrings.some((t) => t.includes('The Fox and the Grapes'))).toBe(true);
      expect(textStrings.some((t) => t.includes('The Boy Who Cried Wolf'))).toBe(true);
      expect(textStrings.some((t) => t.includes('The Ant and the Grasshopper'))).toBe(true);
      expect(textStrings.some((t) => t.includes('The Honest Woodcutter'))).toBe(true);

      await ReactTestRenderer.act(async () => {
        tree.unmount();
      });
    });
  });
});
