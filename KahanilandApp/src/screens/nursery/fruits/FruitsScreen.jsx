// src/screens/nursery/fruits/FruitsScreen.jsx
import React, { useRef, useEffect, useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Animated,
  Vibration,
  Platform,
  StatusBar,
  Modal,
  useWindowDimensions,
  Alert,
  BackHandler,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../../utils/SoundHelper';
import safeStorage from '../../../utils/storage';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { FadeSlideIn, AnimatedPressable } from '../../../components/AnimatedUI';

const STORAGE_KEY = '@kahaniland_fruits_progress';
const MONKEY_MASCOT = require('../../../assets/redesign/hero_class1_monkey.png');

const GridSeparator = () => <View style={styles.gridSeparator} />;

// ========== NURSERY FRUITS DATA (52 YUMMY FRUITS) ==========
const FRUITS = [
  {
    id: 'apple',
    name: 'Red Apple',
    emoji: '🍎',
    cardColor: '#FF4757',
    taste: 'Sweet & Crunchy',
    facts: ['Red shiny fruit', 'Keeps doctor away', 'Crisp and juicy'],
    season: 'Autumn',
    description: 'Red apples are crunchy and sweet! Eating an apple keeps you healthy and strong.',
    funFact: 'An apple a day keeps the doctor away! 🍎',
  },
  {
    id: 'green_apple',
    name: 'Green Apple',
    emoji: '🍏',
    cardColor: '#2ED573',
    taste: 'Crisp & Tangy',
    facts: ['Bright emerald skin', 'Tart and refreshing', 'Super crunchy bite'],
    season: 'Autumn',
    description: 'Green apples are zesty, crisp, and make your taste buds tingle with joy!',
    funFact: 'Green apples float in water because 25% of their volume is air! 🍏',
  },
  {
    id: 'banana',
    name: 'Banana',
    emoji: '🍌',
    cardColor: '#FFA502',
    taste: 'Soft & Sweet',
    facts: ['Yellow and easy to peel', 'Gives instant energy', 'Full of potassium'],
    season: 'All Year',
    description: 'Bananas are soft, sweet, and monkey’s favorite snack!',
    funFact: 'Bananas naturally smile with a gentle curve! 🍌',
  },
  {
    id: 'orange',
    name: 'Orange',
    emoji: '🍊',
    cardColor: '#FF7F50',
    taste: 'Tangy & Juicy',
    facts: ['Packed with Vitamin C', 'Bright sunny color', 'Makes delicious juice'],
    season: 'Winter',
    description: 'Oranges are bursting with sweet, sunny citrus juice!',
    funFact: 'Oranges smell super fresh and citrusy! 🍊',
  },
  {
    id: 'tangerine',
    name: 'Tangerine',
    emoji: '🍊',
    cardColor: '#FA8231',
    taste: 'Sweet & Zesty',
    facts: ['Easy peel citrus', 'Sweet little segments', 'Golden orange glow'],
    season: 'Winter',
    description: 'Tangerines are small sweet citrus fruits that peel super easily for little hands!',
    funFact: 'Tangerines are named after the sunny port city of Tangier! 🍊',
  },
  {
    id: 'lemon',
    name: 'Lemon',
    emoji: '🍋',
    cardColor: '#F1C40F',
    taste: 'Sour & Zingy',
    facts: ['Bright sunshine yellow', 'Makes refreshing lemonade', 'Packed with Vitamin C'],
    season: 'Summer',
    description: 'Lemons make your lips pucker with a fun sour zing and make yummy lemonade!',
    funFact: 'A drop of lemon juice can magically make sliced apples stay fresh and white! 🍋',
  },
  {
    id: 'strawberry',
    name: 'Strawberry',
    emoji: '🍓',
    cardColor: '#FF6B8B',
    taste: 'Sweet & Tangy',
    facts: ['Heart-shaped berry', 'Seeds on outside', 'Ruby red fruit'],
    season: 'Spring',
    description: 'Strawberries are shaped like sweet red hearts with tiny seeds!',
    funFact: 'Strawberries are the only fruit with seeds on the outside! 🍓',
  },
  {
    id: 'grapes',
    name: 'Grapes',
    emoji: '🍇',
    cardColor: '#8854D0',
    taste: 'Sweet & Juicy',
    facts: ['Grow in big bunches', 'Green, red or purple', 'Pop right in your mouth'],
    season: 'Summer',
    description: 'Juicy round grapes that grow in bunches on green vines!',
    funFact: 'Drying sweet grapes makes yummy raisins! 🍇',
  },
  {
    id: 'watermelon',
    name: 'Watermelon',
    emoji: '🍉',
    cardColor: '#2ED573',
    taste: 'Cold & Refreshing',
    facts: ['Giant green ball', 'Red sweet inside', 'Full of fresh water'],
    season: 'Summer',
    description: 'Huge watermelon slices keep you cool and happy on sunny days!',
    funFact: 'Watermelons are more than 90% pure cooling water! 🍉',
  },
  {
    id: 'mango',
    name: 'Mango',
    emoji: '🥭',
    cardColor: '#FF9F43',
    taste: 'King of Fruits',
    facts: ['King of all fruits', 'Golden and pulpy', 'Summer favorite'],
    season: 'Summer',
    description: 'Golden, fragrant mangoes are loved by kids all over the world!',
    funFact: 'Mango is crowned the King of Fruits! 🥭',
  },
  {
    id: 'pineapple',
    name: 'Pineapple',
    emoji: '🍍',
    cardColor: '#F1C40F',
    taste: 'Sweet & Tropical',
    facts: ['Prickly outside shell', 'Wears a green crown', 'Tropical sunshine'],
    season: 'Summer',
    description: 'Pineapple wears a spiky green crown just like a tropical king!',
    funFact: 'Pineapples wear a natural royal leafy crown! 🍍',
  },
  {
    id: 'cherry',
    name: 'Cherry',
    emoji: '🍒',
    cardColor: '#EB4D4B',
    taste: 'Sweet & Tart',
    facts: ['Pair of shiny twins', 'Deep ruby red', 'Perfect on birthday cake'],
    season: 'Summer',
    description: 'Sweet shiny cherries grow in cute pairs on gentle stems!',
    funFact: 'Cherries are the famous topping on birthday cakes! 🍒',
  },
  {
    id: 'kiwi',
    name: 'Kiwi',
    emoji: '🥝',
    cardColor: '#10AC84',
    taste: 'Tangy & Sweet',
    facts: ['Fuzzy brown jacket', 'Bright green inside', 'Tiny black seeds'],
    season: 'Autumn',
    description: 'Fuzzy on the outside, magical emerald green on the inside!',
    funFact: 'Kiwis are named after the cute flightless Kiwi bird! 🥝',
  },
  {
    id: 'papaya',
    name: 'Papaya',
    emoji: '🍈',
    cardColor: '#FF7675',
    taste: 'Soft & Gentle',
    facts: ['Golden orange pulp', 'Gentle for tummy', 'Tropical fruit'],
    season: 'All Year',
    description: 'Papayas are soft, sweet, and soothing for healthy tummies!',
    funFact: 'Papayas are packed with healthy tummy vitamins! 🍈',
  },
  {
    id: 'peach',
    name: 'Peach',
    emoji: '🍑',
    cardColor: '#FF9478',
    taste: 'Juicy & Velvet',
    facts: ['Velvet soft skin', 'Sweet sweet nectar', 'Golden pink glow'],
    season: 'Summer',
    description: 'Peaches have the softest fuzzy skin and sweetest golden juice!',
    funFact: 'Peaches smell heavenly and sweet! 🍑',
  },
  {
    id: 'guava',
    name: 'Guava',
    emoji: '🍐',
    cardColor: '#00B894',
    taste: 'Crunchy & Sweet',
    facts: ['Green on outside', 'Pink or white inside', 'Crunchy little seeds'],
    season: 'Winter',
    description: 'Guavas have a wonderful aroma and are packed with Vitamin C!',
    funFact: 'One guava has four times more Vitamin C than an orange! 🍐',
  },
  {
    id: 'pomegranate',
    name: 'Pomegranate',
    emoji: '🫐',
    cardColor: '#C0392B',
    taste: 'Ruby Jewels',
    facts: ['Crown on top', 'Hundreds of ruby seeds', 'Super healthy juice'],
    season: 'Autumn',
    description: 'Opening a pomegranate is like finding hundreds of red rubies!',
    funFact: 'Each pomegranate can hold hundreds of sweet juicy seeds! 🫐',
  },
  {
    id: 'coconut',
    name: 'Coconut',
    emoji: '🥥',
    cardColor: '#8D5B4C',
    taste: 'Cool & Nutty',
    facts: ['Hard brown shell', 'Sweet coconut water', 'Grows on tall palm trees'],
    season: 'All Year',
    description: 'Coconuts grow on tall tropical palm trees by the sea!',
    funFact: 'Fresh coconut water is one of nature’s most refreshing drinks! 🥥',
  },
  {
    id: 'pear',
    name: 'Pear',
    emoji: '🍐',
    cardColor: '#2ECC71',
    taste: 'Sweet & Tender',
    facts: ['Cute bell shape', 'Thin green skin', 'Juicy and soft'],
    season: 'Autumn',
    description: 'Pears are tender, sweet, and melt in your mouth!',
    funFact: 'Pears were known as the fruit of kings in ancient times! 🍐',
  },
  {
    id: 'plum',
    name: 'Plum',
    emoji: '🫐',
    cardColor: '#8E44AD',
    taste: 'Sweet & Tart',
    facts: ['Glossy purple skin', 'Golden juicy center', 'Soft bite'],
    season: 'Summer',
    description: 'Plums are sweet and juicy purple treats that smile in the summer sun!',
    funFact: 'Plums can be dried to make sweet prunes! 🫐',
  },
  {
    id: 'apricot',
    name: 'Apricot',
    emoji: '🍑',
    cardColor: '#E67E22',
    taste: 'Honey Sweet',
    facts: ['Golden velvety skin', 'Cute little stone', 'Sun-kissed flavor'],
    season: 'Summer',
    description: 'Apricots look like mini golden peaches with a sweet sunny flavor!',
    funFact: 'Apricots are packed with vitamin A for sparkling bright eyes! 🍑',
  },
  {
    id: 'blueberry',
    name: 'Blueberry',
    emoji: '🫐',
    cardColor: '#3498DB',
    taste: 'Sweet & Mild',
    facts: ['Little blue globes', 'Pops with juice', 'Great with pancakes'],
    season: 'Summer',
    description: 'Tiny sweet berries that turn your tongue fun shades of blue!',
    funFact: 'Blueberries are one of the few natural blue foods in nature! 🫐',
  },
  {
    id: 'raspberry',
    name: 'Raspberry',
    emoji: '🍓',
    cardColor: '#E91E63',
    taste: 'Sweet & Tangy',
    facts: ['Tiny cluster beads', 'Hollow cute center', 'Velvety ruby red'],
    season: 'Summer',
    description: 'Delicate red berries that look like tiny jewel party crowns!',
    funFact: 'You can fit raspberries right on the tips of your fingers! 🍓',
  },
  {
    id: 'blackberry',
    name: 'Blackberry',
    emoji: '🫐',
    cardColor: '#2C3E50',
    taste: 'Rich & Sweet',
    facts: ['Deep purple black', 'Full of sweet droplets', 'Grows on bramble bushes'],
    season: 'Summer',
    description: 'Dark shiny berries bursting with rich sweet summer juice!',
    funFact: 'Blackberries turn from green to red, and then finally shiny black! 🫐',
  },
  {
    id: 'dragonfruit',
    name: 'Dragon Fruit',
    emoji: '🐉',
    cardColor: '#FD79A8',
    taste: 'Mild & Sweet',
    facts: ['Bright pink scales', 'Spotted black seeds', 'Grows on cactus'],
    season: 'Summer',
    description: 'Looks like a magical dragon egg with delicious speckled pulp inside!',
    funFact: 'Dragon fruit blossoms only open at night under starry skies! 🐉',
  },
  {
    id: 'fig',
    name: 'Fig',
    emoji: '🫒',
    cardColor: '#6D214F',
    taste: 'Honey Drops',
    facts: ['Soft teardrop shape', 'Sweet chewy center', 'Ancient sweet fruit'],
    season: 'Autumn',
    description: 'Figs are sweet like drops of honey with tiny crunchy seeds!',
    funFact: 'Figs have been enjoyed by kids for thousands of years! 🫒',
  },
  {
    id: 'lychee',
    name: 'Lychee',
    emoji: '🍓',
    cardColor: '#FC427B',
    taste: 'Floral & Sweet',
    facts: ['Pebbled pink shell', 'Translucent sweet pearl', 'Tropical treasure'],
    season: 'Summer',
    description: 'Crack open the pink shell to find a sweet, fragrant white pearl!',
    funFact: 'Lychees were royal gifts in ancient imperial gardens! 🍓',
  },
  {
    id: 'custardapple',
    name: 'Custard Apple',
    emoji: '🍈',
    cardColor: '#58B19F',
    taste: 'Creamy Sweet',
    facts: ['Bumpy green armor', 'Soft custard pulp', 'Tastes like sweet cream'],
    season: 'Autumn',
    description: 'Scoop out sweet creamy goodness that tastes just like dessert custard!',
    funFact: 'Also called Sitaphal, it is famously creamy and sweet! 🍈',
  },
  {
    id: 'passionfruit',
    name: 'Passion Fruit',
    emoji: '🍋',
    cardColor: '#B53471',
    taste: 'Tangy Sunshine',
    facts: ['Round purple orb', 'Aromatic golden seeds', 'Tropical aroma'],
    season: 'Summer',
    description: 'Cut it open for an explosion of exotic sweet and tangy aroma!',
    funFact: 'Passion fruit vines have some of the most gorgeous flowers on Earth! 🍋',
  },
  {
    id: 'cranberry',
    name: 'Cranberry',
    emoji: '🍒',
    cardColor: '#D63031',
    taste: 'Tart & Zingy',
    facts: ['Bright crimson red', 'Floats on water bogs', 'Super healthy berry'],
    season: 'Autumn',
    description: 'Bright red little berries with a cheerful bouncy zing!',
    funFact: 'Ripe cranberries can bounce like little rubber balls! 🍒',
  },
  {
    id: 'muskmelon',
    name: 'Muskmelon',
    emoji: '🍈',
    cardColor: '#F39C12',
    taste: 'Honey Fragrant',
    facts: ['Netted tan skin', 'Sweet orange flesh', 'Cooling summer melon'],
    season: 'Summer',
    description: 'Sweet orange slices filled with cooling water and fragrant honey perfume!',
    funFact: 'Muskmelons smell like sweet honey before you even cut them open! 🍈',
  },
  {
    id: 'starfruit',
    name: 'Star Fruit',
    emoji: '⭐',
    cardColor: '#F9CA24',
    taste: 'Crisp & Tangy',
    facts: ['Five pointy ridges', 'Slices into stars', 'Yellow and golden'],
    season: 'Autumn',
    description: 'Slice it across and magically you have a plate of edible yellow stars!',
    funFact: 'Every slice of star fruit is a five-pointed star! ⭐',
  },
  {
    id: 'avocado',
    name: 'Avocado',
    emoji: '🥑',
    cardColor: '#20BF6B',
    taste: 'Creamy & Smooth',
    facts: ['Green buttery fruit', 'Giant center seed', 'Super brain food'],
    season: 'All Year',
    description: 'Creamy green fruit that gives long lasting energy to play and learn!',
    funFact: 'Avocados are known as alligator pears because of their bumpy green skin! 🥑',
  },
  {
    id: 'date',
    name: 'Date',
    emoji: '🌴',
    cardColor: '#A0522D',
    taste: 'Caramel Sweet',
    facts: ['Grows on date palms', 'Chewy golden sweet', 'Natural energy bite'],
    season: 'Autumn',
    description: 'Nature’s candy that tastes just like rich chewy caramel!',
    funFact: 'Date palms thrive in desert oases under golden sunshine! 🌴',
  },
  {
    id: 'grapefruit',
    name: 'Grapefruit',
    emoji: '🍊',
    cardColor: '#FF6B6B',
    taste: 'Zesty & Tangy',
    facts: ['Giant citrus ball', 'Ruby red interior', 'Refreshing morning bite'],
    season: 'Winter',
    description: 'Big pink citrus fruit full of sparkling juice to start your day!',
    funFact: 'Named grapefruit because they grow in bunches just like grapes! 🍊',
  },
  {
    id: 'lime',
    name: 'Fresh Lime',
    emoji: '🍋',
    cardColor: '#2ED573',
    taste: 'Zesty & Sour',
    facts: ['Little green citrus ball', 'Sparkling sour juice', 'Super refreshing in juice'],
    season: 'Summer',
    description: 'Green limes add a sparkling cheerful squeeze of freshness to water!',
    funFact: 'Limes were carried on sailing ships to keep brave sailors healthy! 🍋',
  },
  {
    id: 'sweet_melon',
    name: 'Honeydew Melon',
    emoji: '🍈',
    cardColor: '#55EFC4',
    taste: 'Honey Sweet',
    facts: ['Pale green juicy melon', 'Sweet like clover honey', 'Very hydrating slice'],
    season: 'Summer',
    description: 'Honeydew melon slices are pale green, ultra-sweet, and wonderfully juicy!',
    funFact: 'Honeydew melons have been enjoyed since the days of ancient kings! 🍈',
  },
  {
    id: 'gooseberry',
    name: 'Gooseberry',
    emoji: '🫐',
    cardColor: '#00B894',
    taste: 'Tangy & Crisp',
    facts: ['Also called Amla', 'Super power Vitamin C', 'Translucent little veins'],
    season: 'Winter',
    description: 'Amla gooseberries give super immunity and make your hair shine bright!',
    funFact: 'One tiny amla has as much Vitamin C as twenty big oranges! 🫐',
  },
  {
    id: 'olive_fruit',
    name: 'Olive Fruit',
    emoji: '🫒',
    cardColor: '#556B2F',
    taste: 'Savory & Rich',
    facts: ['Small oval drupe', 'Grows on ancient trees', 'Gives healthy golden oil'],
    season: 'Autumn',
    description: 'Olives grow in sunny Mediterranean groves on silvery green trees!',
    funFact: 'Olive branches are famous symbols of peace and friendship worldwide! 🫒',
  },
  {
    id: 'blackcurrant',
    name: 'Blackcurrant',
    emoji: '🫐',
    cardColor: '#4A148C',
    taste: 'Rich & Sweet Tart',
    facts: ['Deep purple black gems', 'Makes purple ice cream', 'Full of antioxidants'],
    season: 'Summer',
    description: 'Glossy dark berries that make delicious purple cordials and jams!',
    funFact: 'Blackcurrants have four times the Vitamin C of oranges! 🫐',
  },
  {
    id: 'mulberry',
    name: 'Mulberry',
    emoji: '🫐',
    cardColor: '#6A1B9A',
    taste: 'Sweet & Juicy',
    facts: ['Long cluster berry', 'Stains fingers sweet purple', 'Silk worms eat leaves'],
    season: 'Spring',
    description: 'Sweet berries that grow on tall trees; silkworms love to munch their leaves!',
    funFact: 'Here we go round the mulberry bush is a famous nursery song! 🫐',
  },
  {
    id: 'jackfruit',
    name: 'Jackfruit',
    emoji: '🍈',
    cardColor: '#D35400',
    taste: 'Sweet & Honey',
    facts: ['Largest tree fruit on Earth', 'Golden sweet pods', 'Bumpy green skin'],
    season: 'Summer',
    description: 'Giant bumpy fruit with golden sweet pockets that smell like honey and banana!',
    funFact: 'A single jackfruit can weigh as much as an 8-year-old child! 🍈',
  },
  {
    id: 'persimmon',
    name: 'Persimmon',
    emoji: '🍊',
    cardColor: '#E67E22',
    taste: 'Honey Sweet',
    facts: ['Orange tomato lookalike', 'Soft like sweet jelly', 'Winter harvest fruit'],
    season: 'Winter',
    description: 'Persimmons look like bright orange tomatoes but taste like sweet honey jelly!',
    funFact: 'In autumn, persimmon trees drop their leaves leaving only golden fruit orbs! 🍊',
  },
  {
    id: 'tamarind',
    name: 'Tamarind',
    emoji: '🫘',
    cardColor: '#8D6E63',
    taste: 'Sweet & Tangy',
    facts: ['Brown pod on tall tree', 'Tangy sweet chutney paste', 'Tropical favorite'],
    season: 'Spring',
    description: 'Tamarind pods make delicious sweet and sour sauces and mouthwatering candies!',
    funFact: 'Tamarind trees have delicate feathery leaves that fold up at night! 🫘',
  },
  {
    id: 'chikoo',
    name: 'Chikoo',
    emoji: '🥔',
    cardColor: '#A0522D',
    taste: 'Brown Sugar Sweet',
    facts: ['Also called Sapodilla', 'Tastes like brown sugar', 'Soft grainy texture'],
    season: 'Winter',
    description: 'Chikoo is sweet, creamy, and tastes just like natural brown sugar fudge!',
    funFact: 'Chikoo trees produce chicle, which was used to make original chewing gum! 🥔',
  },
  {
    id: 'jamun',
    name: 'Jamun',
    emoji: '🫐',
    cardColor: '#311B92',
    taste: 'Sweet & Astringent',
    facts: ['Royal purple fruit', 'Turns tongue bright purple', 'Cool monsoon treat'],
    season: 'Monsoon',
    description: 'Monsoon blackberries that turn your whole tongue a joyful royal purple!',
    funFact: 'Kids love sticking out their purple tongues after eating yummy jamun! 🫐',
  },
  {
    id: 'guarana',
    name: 'Guaraná',
    emoji: '🍒',
    cardColor: '#C0392B',
    taste: 'Berry Zing',
    facts: ['Amazon climbing plant', 'Bright red berry fruit', 'Natural energy boost'],
    season: 'All Year',
    description: 'Wild red berries from the Amazon rainforest celebrated for natural vitality!',
    funFact: 'When guaraná fruit ripens, it looks like a cute curious little eye! 🍒',
  },
  {
    id: 'red_currant',
    name: 'Red Currant',
    emoji: '🍒',
    cardColor: '#E74C3C',
    taste: 'Bright & Tart',
    facts: ['Translucent red pearls', 'Hangs in elegant chains', 'Pastry decoration'],
    season: 'Summer',
    description: 'Shiny little red pearls hanging in chains that glow like rubies in the sun!',
    funFact: 'Red currants are used to top beautiful birthday cakes in Europe! 🍒',
  },
  {
    id: 'durian',
    name: 'Durian',
    emoji: '🍈',
    cardColor: '#B8860B',
    taste: 'Custard Rich',
    facts: ['Known as King of Fruits', 'Spiky armor outside', 'Creamy sweet inside'],
    season: 'Summer',
    description: 'The famous spiky tropical fruit with sweet, rich custard cream inside!',
    funFact: 'Durians have such a strong scent they are famous all across Southeast Asia! 🍈',
  },
  {
    id: 'plantain',
    name: 'Cooking Plantain',
    emoji: '🍌',
    cardColor: '#16A085',
    taste: 'Savory & Starchy',
    facts: ['Big green banana cousin', 'Makes crunchy banana chips', 'Cooked like potatoes'],
    season: 'All Year',
    description: 'Plantains are sliced into golden crispy chips that make tasty healthy snacks!',
    funFact: 'Golden banana chips are one of the most loved crispy snacks in the world! 🍌',
  },
  {
    id: 'golden_pear',
    name: 'Golden Asian Pear',
    emoji: '🍐',
    cardColor: '#F39C12',
    taste: 'Super Crisp & Sweet',
    facts: ['Round like an apple', 'Juicy like a pear', 'Spotted golden bronze'],
    season: 'Autumn',
    description: 'Round golden pears that crunch like crisp apples and burst with cool sweet juice!',
    funFact: 'Asian pears stay super crunchy even after being picked from the tree! 🍐',
  },
  {
    id: 'fruit_salad',
    name: 'Fruit Salad Bowl',
    emoji: '🥣',
    cardColor: '#FF6B6B',
    taste: 'Rainbow of Flavors',
    facts: ['Bowl of colorful fruits', 'Best healthy breakfast', 'Packed with vitamins'],
    season: 'All Year',
    description: 'A colorful rainbow bowl mixing strawberries, bananas, mangoes, and grapes together!',
    funFact: 'Eating a rainbow of different fruits gives you every superhero vitamin! 🥣',
  },
];

// ========== MODERN CUSTOM MESSAGE / ALERT MODAL ==========
const ModernAlertModal = memo(({ visible, config, onClose }) => {
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 75,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.7);
      fadeAnim.setValue(0);
    }
  }, [visible, scaleAnim, fadeAnim]);

  if (!visible || !config) return null;

  const {
    icon = '🔒',
    iconGradient = ['#FF6B6B', '#EE5A24'],
    title = 'Notice',
    message = '',
    targetItem = null,
    confirmText = 'OK, Got It! 👍',
    cancelText = null,
    onConfirm,
  } = config;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.alertOverlay}>
        <TouchableOpacity
          style={styles.alertBackdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <Animated.View
          style={[
            styles.alertCardWrapper,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.alertCard}>
            <LinearGradient
              colors={['#561C8A', '#38106A', '#230745']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />

            {/* Top Close 'X' Button */}
            <TouchableOpacity
              style={styles.alertCloseBtn}
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons name="close" size={20} color="#5B21B6" />
            </TouchableOpacity>

            {/* Floating Top Emoji Circle */}
            <View style={styles.alertIconRing}>
              <LinearGradient
                colors={iconGradient}
                style={styles.alertIconCircle}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.alertIconEmoji}>{icon}</Text>
              </LinearGradient>
            </View>

            {/* Title */}
            <Text style={styles.alertTitle}>{title}</Text>

            {/* Message Body */}
            <Text style={styles.alertMessage}>{message}</Text>

            {/* Spotlight Target Card (for locked fruits) */}
            {targetItem ? (
              <View style={styles.alertSpotlightCard}>
                <View style={styles.alertSpotlightHeader}>
                  <View style={styles.alertSpotlightBadgePill}>
                    <Text style={styles.alertSpotlightBadge}>🎯 PEHLE YEH FRUIT SIKHO</Text>
                  </View>
                </View>

                <View style={styles.alertSpotlightContent}>
                  <View
                    style={[
                      styles.alertSpotlightCircle,
                      { backgroundColor: targetItem.cardColor || '#FF4757' },
                    ]}
                  >
                    <Text style={styles.alertSpotlightEmoji}>{targetItem.emoji || '🍎'}</Text>
                  </View>

                  <View style={styles.alertSpotlightDetails}>
                    <Text style={styles.alertSpotlightWord}>{targetItem.name}</Text>
                    {targetItem.taste ? (
                      <Text style={styles.alertSpotlightHindi}>{targetItem.taste}</Text>
                    ) : null}
                  </View>
                </View>
              </View>
            ) : null}

            {/* Action Buttons Row */}
            <View style={styles.alertButtonsRow}>
              {cancelText ? (
                <TouchableOpacity
                  style={styles.alertCancelBtn}
                  onPress={onClose}
                  activeOpacity={0.8}
                >
                  <Text style={styles.alertCancelBtnText}>{cancelText}</Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={styles.alertConfirmBtn}
                onPress={onConfirm || onClose}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#00B894', '#00CEC9']}
                  style={styles.alertConfirmGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.alertConfirmBtnText}>{confirmText}</Text>
                  <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
});

// ========== COMPLETION CARD ==========
const CompletionCard = ({ learnedFruits, totalFruits, onReset, onExit, speakFruit }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  return (
    <Animated.View
      style={[
        styles.completionCard,
        { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
      ]}
    >
      <LinearGradient
        colors={['#FF6B35', '#F7931E']}
        style={styles.completionGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.completionEmoji}>🎉</Text>
        <Text style={styles.completionTitle}>Fruits Mastered!</Text>
        <Text style={styles.completionSubtitle}>
          You learned all {totalFruits} yummy healthy fruits!
        </Text>

        <View style={styles.completionStats}>
          <View style={styles.completionStat}>
            <Text style={styles.completionStatNumber}>{learnedFruits.length}</Text>
            <Text style={styles.completionStatLabel}>Learned</Text>
          </View>
          <View style={styles.completionStatDivider} />
          <View style={styles.completionStat}>
            <Text style={styles.completionStatNumber}>⭐</Text>
            <Text style={styles.completionStatLabel}>Super Star</Text>
          </View>
          <View style={styles.completionStatDivider} />
          <View style={styles.completionStat}>
            <Text style={styles.completionStatNumber}>🏆</Text>
            <Text style={styles.completionStatLabel}>100%</Text>
          </View>
        </View>

        <View style={styles.completionFruitsGrid}>
          {FRUITS.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.completionFruitItem, { backgroundColor: item.cardColor }]}
              onPress={() => speakFruit(item)}
              activeOpacity={0.75}
            >
              <Text style={styles.completionFruitEmoji}>{item.emoji}</Text>
              <Text style={styles.completionFruitText}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.completionButtonsRow}>
          <TouchableOpacity
            style={styles.completionActionBtn}
            onPress={onReset}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#00B894', '#00CEC9']}
              style={styles.completionButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <MaterialIcons name="refresh" size={22} color="#FFFFFF" />
              <Text style={styles.completionButtonText}>Play Again</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.completionActionBtn}
            onPress={onExit}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#FF6B6B', '#EE5A24']}
              style={styles.completionButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <MaterialIcons name="arrow-back" size={22} color="#6D28D9" />
              <Text style={styles.completionButtonText}>Exit</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

// ========== INTERACTIVE FRUIT CARD ==========
const InteractiveFruitCard = memo(
  ({ item, index, onPress, onSpeak, isSelected, isCompleted, isNextTarget, cardWidth, cardHeight }) => {
    const floatAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const nameFontSize = Math.max(12.5, Math.round(cardWidth * 0.14));
    const emojiFontSize = Math.round(cardWidth * 0.28);
    const cameoSize = Math.round(cardWidth * 0.46);
    const tasteFontSize = Math.max(8.5, Math.round(cardWidth * 0.084));
    const badgeSize = Math.max(20, Math.round(cardWidth * 0.19));
    const soundIconSize = Math.max(11, Math.round(cardWidth * 0.11));
    const checkIconSize = Math.max(11, Math.round(cardWidth * 0.105));
    const starSize = Math.max(12, Math.round(cardWidth * 0.11));

    useEffect(() => {
      let anim;
      if (isNextTarget) {
        anim = Animated.loop(
          Animated.sequence([
            Animated.timing(floatAnim, {
              toValue: -5,
              duration: 1000,
              useNativeDriver: true,
            }),
            Animated.timing(floatAnim, {
              toValue: 0,
              duration: 1000,
              useNativeDriver: true,
            }),
          ]),
        );
        anim.start();
      } else {
        floatAnim.setValue(0);
      }
      return () => anim && anim.stop();
    }, [isNextTarget, floatAnim]);

    const handlePressIn = () => {
      Animated.spring(scaleAnim, { toValue: 0.93, useNativeDriver: true, speed: 50 }).start();
    };

    const handlePressOut = () => {
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
    };

    const isLocked = false;
    const cardBorderColor = isCompleted
      ? '#2ED573'
      : isSelected
      ? '#FFD700'
      : isNextTarget
      ? '#FFA502'
      : 'rgba(255,255,255,0.28)';
    const cardBorderWidth = isCompleted || isSelected ? 3.5 : isNextTarget ? 2.5 : 1.5;
    const cardOpacity = isLocked ? 0.88 : 1;

    return (
      <Animated.View
        style={[
          styles.cardAnimWrapper,
          {
            width: cardWidth,
            height: cardHeight,
            transform: [{ translateY: floatAnim }, { scale: scaleAnim }],
            opacity: cardOpacity, // High visibility UI with lock indicator!
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => onPress(item, index)}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.75}
          delayPressIn={0}
          delayPressOut={0}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.touchableCard}
        >
          <View
            style={[
              styles.fruitCardContainer,
              {
                backgroundColor: item.cardColor,
                borderColor: cardBorderColor,
                borderWidth: cardBorderWidth,
                paddingVertical: Math.round(cardHeight * 0.055),
              },
              isSelected && styles.cardSelected,
            ]}
          >
            <LinearGradient
              colors={['rgba(255,255,255,0.28)', item.cardColor, 'rgba(0,0,0,0.16)']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />

            {/* Top-left Checkmark (if completed) or Star (if next target) */}
            {isCompleted ? (
              <View style={[styles.readCheckCircle, { width: badgeSize, height: badgeSize, borderRadius: badgeSize / 2 }]}>
                <MaterialIcons name="check" size={checkIconSize + 2} color="#FFFFFF" />
              </View>
            ) : isNextTarget ? (
              <View style={styles.targetBadgeSmall}>
                <Text style={{ fontSize: starSize }}>⭐</Text>
              </View>
            ) : null}

            {/* Top-right White Circular Speaker Button */}
            <TouchableOpacity
              onPress={() => (onSpeak ? onSpeak(item) : onPress(item, index))}
              activeOpacity={0.75}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel={`Speak ${item.name}`}
              style={[
                styles.speakerBadge,
                { width: badgeSize, height: badgeSize, borderRadius: badgeSize / 2 },
              ]}
            >
              <MaterialIcons name="volume-up" size={soundIconSize} color="#2563EB" />
            </TouchableOpacity>

            {/* 3D Toy Emoji Cameo Frame */}
            <View
              style={[
                styles.cameoCircle,
                {
                  width: cameoSize,
                  height: cameoSize,
                  borderRadius: cameoSize / 2,
                },
              ]}
            >
              <Text style={[styles.cardEmoji, { fontSize: emojiFontSize }]}>{item.emoji}</Text>
            </View>

            {/* Name */}
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={[
                styles.cardName,
                {
                  color: '#FFFFFF',
                  fontSize: nameFontSize,
                  textShadowColor: 'rgba(0,0,0,0.22)',
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                },
              ]}
            >
              {item.name}
            </Text>

            {/* Taste White Pill */}
            <View style={styles.wordPill}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={[styles.cardTaste, { color: '#1E293B', fontSize: tasteFontSize }]}
              >
                {item.taste}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
);

// ========== FRUIT POPUP MODAL ==========
const FruitDetailModal = memo(({ visible, item, isRead, onClose, onSpeak, onPrevious, onNext, isLast }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 60, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, speed: 90, bounciness: 0, useNativeDriver: true }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(20);
    }
  }, [visible, fadeAnim, slideAnim]);

  if (!item) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={onClose} />
        <Animated.View
          style={[
            styles.modalContent,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={[styles.modalCard, { backgroundColor: item.cardColor }]}>
            <LinearGradient
              colors={[item.cardColor, 'rgba(0,0,0,0.38)']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            />

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={onClose}
              activeOpacity={0.8}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <MaterialIcons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={[styles.modalBadge, { backgroundColor: isRead ? '#2ED573' : 'rgba(255,255,255,0.22)' }]}>
              <Text style={[styles.modalBadgeText, { fontWeight: '800' }]}>
                {isRead ? '✅ Read & Saved!' : '🍎 Fruit Snack!'}
              </Text>
            </View>

            <View style={styles.modalFruitCircle}>
              <Text style={styles.modalEmoji}>{item.emoji}</Text>
            </View>

            <Text style={styles.modalTitle}>{item.name}</Text>
            <View style={styles.modalTastePill}>
              <MaterialIcons name="restaurant" size={15} color="#FFEAA7" />
              <Text style={styles.modalTasteText}>{item.taste}</Text>
            </View>

            {/* Facts Grid */}
            <View style={styles.modalFactsGrid}>
              {item.facts.map((fact, i) => (
                <View key={i} style={styles.modalFactChip}>
                  <Text style={styles.modalFactChipText}>{fact}</Text>
                </View>
              ))}
            </View>

            {item.funFact ? (
              <View style={styles.modalFunFactBox}>
                <Text style={styles.modalFunFactText}>{item.funFact}</Text>
              </View>
            ) : null}

            {/* Actions Row */}
            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalNavButton}
                onPress={onPrevious}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#FFFFFF', '#E4E7EB']}
                  style={styles.modalNextGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <MaterialIcons name="arrow-back" size={18} color="#2C1A4A" />
                  <Text style={[styles.modalNextButtonText, { color: '#2C1A4A' }]}>Prev</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalHearButton}
                onPress={() => onSpeak(item)}
                activeOpacity={0.8}
              >
                <MaterialIcons name="volume-up" size={20} color="#FFFFFF" />
                <Text style={styles.modalHearButtonText}>Listen</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalNextButton}
                onPress={onNext}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#FFFFFF', '#E4E7EB']}
                  style={styles.modalNextGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={[styles.modalNextButtonText, { color: '#2C1A4A' }]}>
                    {isLast ? 'Finish' : 'Next'}
                  </Text>
                  <MaterialIcons name="arrow-forward" size={18} color="#2C1A4A" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
});

// ========== MAIN FRUITS SCREEN ==========
const FruitsScreen = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);
  const columns = width >= 720 ? 5 : width >= 480 ? 4 : 3;
  const horizontalPadding = Math.max(10, Math.round(width * 0.035));
  const gap = Math.max(8, Math.round(width * 0.024));
  const cardWidth = Math.floor(
    (width - horizontalPadding * 2 - gap * (columns - 1)) / columns,
  );
  const cardHeight = Math.floor(cardWidth * 1.15);

  const flatListRef = useRef(null);
  const currentScrollY = useRef(0);
  const listLayoutHeight = useRef(500);
  const lastTapTimeRef = useRef(0);
  const lastNavTimeRef = useRef(0);
  const speechTimeoutRef = useRef(null);
  const saveTimeoutRef = useRef(null);

  const [selectedItem, setSelectedItem] = useState(null);
  const [learnedFruits, setLearnedFruits] = useState([]);
  const [currentTargetIndex, setCurrentTargetIndex] = useState(0);
  const [isAllCompleted, setIsAllCompleted] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalItem, setModalItem] = useState(null);

  const stopAllSpeech = useCallback(() => {
    SoundHelper.stop();
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        stopAllSpeech();
      };
    }, [stopAllSpeech]),
  );

  useEffect(() => {
    const unsubBlur = navigation?.addListener?.('blur', () => {
      stopAllSpeech();
    });
    const unsubBeforeRemove = navigation?.addListener?.('beforeRemove', () => {
      stopAllSpeech();
    });
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      stopAllSpeech();
      return false;
    });
    return () => {
      unsubBlur && unsubBlur();
      unsubBeforeRemove && unsubBeforeRemove();
      backHandler && backHandler.remove();
      if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      stopAllSpeech();
    };
  }, [navigation, stopAllSpeech]);

  const handleBack = useCallback(() => {
    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    navigation?.goBack();
  }, [navigation, stopAllSpeech]);

  const handleModalClose = useCallback(() => {
    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    setModalVisible(false);
  }, [stopAllSpeech]);

  useEffect(() => {
    SoundHelper.initTts();
    return () => {
      stopAllSpeech();
    };
  }, [stopAllSpeech]);

  const [voiceLang, setVoiceLang] = useState(
    SoundHelper.getVoiceLanguage ? SoundHelper.getVoiceLanguage() : 'en'
  );

  const toggleVoiceLanguage = useCallback(() => {
    try {
      Vibration.vibrate(10);
    } catch (e) {}
    const nextLang = voiceLang === 'en' ? 'hi' : 'en';
    setVoiceLang(nextLang);
    if (SoundHelper.setVoiceLanguage) {
      SoundHelper.setVoiceLanguage(nextLang);
    }
    stopAllSpeech();
    if (nextLang === 'hi') {
      SoundHelper.speak('हिंदी आवाज़ चुनी गई!', { language: 'hi-IN' });
    } else {
      SoundHelper.speak('English voice selected!', { language: 'en-IN' });
    }
  }, [voiceLang, stopAllSpeech]);

  const [isSoundOn, setIsSoundOn] = useState(
    SoundHelper.isSoundEnabled ? SoundHelper.isSoundEnabled() : true
  );

  const toggleSound = useCallback(() => {
    try {
      Vibration.vibrate(10);
    } catch (e) {}
    const next = !isSoundOn;
    setIsSoundOn(next);
    if (SoundHelper.setSoundEnabled) {
      SoundHelper.setSoundEnabled(next);
    }
    if (next) {
      try {
        SoundHelper.speak('Sound on!');
      } catch (e) {}
    } else {
      try {
        stopAllSpeech();
      } catch (e) {}
    }
  }, [isSoundOn, stopAllSpeech]);

  const speakText = useCallback(
    text => {
      if (!text) return;
      const cleanText = String(text).trim();
      if (!cleanText) return;
      stopAllSpeech();
      SoundHelper.speak(cleanText, { language: voiceLang === 'hi' ? 'hi-IN' : 'en-IN' });
    },
    [stopAllSpeech, voiceLang],
  );

  const speakFruit = useCallback(
    item => {
      if (!item) return;
      stopAllSpeech();
      if (SoundHelper.speakFruit) {
        SoundHelper.speakFruit(item, voiceLang);
      } else {
        speakText(`${item.name} fruit! ${item.taste}! ${item.facts.slice(0, 2).join(', ')}!`);
      }
    },
    [speakText, stopAllSpeech, voiceLang],
  );

  const ensureRowVisible = useCallback(
    index => {
      const targetRow = Math.floor(index / columns);
      const rowHeight = cardHeight + gap;
      const targetRowTop = targetRow * rowHeight;
      const targetRowBottom = targetRowTop + rowHeight;
      const visibleTop = currentScrollY.current;
      const visibleHeight = Math.max(180, listLayoutHeight.current - 120);
      const visibleBottom = visibleTop + visibleHeight;

      if (targetRowBottom > visibleBottom) {
        const desiredOffset = Math.max(0, targetRowBottom - visibleHeight + 10);
        flatListRef.current?.scrollToOffset({
          offset: desiredOffset,
          animated: true,
        });
      } else if (targetRowTop < visibleTop) {
        const desiredOffset = Math.max(0, targetRowTop - 6);
        flatListRef.current?.scrollToOffset({
          offset: desiredOffset,
          animated: true,
        });
      }
    },
    [columns, cardHeight, gap],
  );

  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        const raw = await safeStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            const savedLearned = Array.isArray(data.learnedFruits) ? data.learnedFruits : [];
            const savedIndex = typeof data.currentTargetIndex === 'number' ? data.currentTargetIndex : 0;
            if (savedLearned.length > 0) {
              setLearnedFruits(savedLearned);
            }
            if (savedIndex > 0 && savedIndex < FRUITS.length) {
              setCurrentTargetIndex(savedIndex);
              setSelectedItem(FRUITS[savedIndex]);
              setTimeout(() => {
                ensureRowVisible(savedIndex);
              }, 50);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load fruits progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, [ensureRowVisible]);

  const saveProgress = useCallback(
    async (updatedLearned, updatedIndex) => {
      try {
        await safeStorage.setItem(STORAGE_KEY, {
          learnedFruits: updatedLearned,
          currentTargetIndex: updatedIndex,
          lastUpdated: Date.now(),
        });
      } catch (err) {
        console.warn('Failed to save fruits progress:', err);
      }
    },
    [],
  );

  // Custom Modern Message / Alert Popup State
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    icon: '🔒',
    iconGradient: ['#FF6B6B', '#EE5A24'],
    title: '',
    message: '',
    targetItem: null,
    confirmText: 'OK, Got It! 👍',
    cancelText: null,
    onConfirm: null,
  });

  const closeAlert = useCallback(() => {
    setAlertConfig(prev => ({ ...prev, visible: false }));
  }, []);

  const currentTarget = FRUITS[currentTargetIndex] || FRUITS[0];

  const handleFruitPress = useCallback(
    (item, index) => {
      // Instant card open - Zero delay, all cards unlocked!
      setSelectedItem(item);
      setModalItem(item);
      setModalVisible(true);

      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(15);
        } catch (e) {}
        speakFruit(item);
      });

      const updatedLearned = learnedFruits.includes(item.id)
        ? learnedFruits
        : [...learnedFruits, item.id];
      setLearnedFruits(updatedLearned);
      saveProgress(updatedLearned, Math.max(currentTargetIndex, index + 1));
    },
    [learnedFruits, currentTargetIndex, saveProgress, speakFruit]
  );

  const handleNextFruit = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    const activeItem = modalItem || FRUITS[currentTargetIndex];
    let updatedLearned = learnedFruits;
    if (activeItem && !learnedFruits.includes(activeItem.id)) {
      updatedLearned = [...learnedFruits, activeItem.id];
      setLearnedFruits(updatedLearned);
    }

    const currentIndex = FRUITS.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    if (validCurrentIndex < FRUITS.length - 1) {
      const nextIndex = validCurrentIndex + 1;
      const nextItem = FRUITS[nextIndex];
      const newTargetIndex = Math.max(currentTargetIndex, nextIndex);
      setCurrentTargetIndex(newTargetIndex);
      setSelectedItem(nextItem);
      setModalItem(nextItem);
      Vibration.vibrate(12);

      // Auto mark next fruit as read & store
      const nextLearned = updatedLearned.includes(nextItem.id)
        ? updatedLearned
        : [...updatedLearned, nextItem.id];
      setLearnedFruits(nextLearned);

      // Debounced storage write (non-blocking)
      saveTimeoutRef.current = setTimeout(() => {
        saveProgress(nextLearned, newTargetIndex);
      }, 150);

      // Offload list scroll to requestAnimationFrame for 60fps UI
      requestAnimationFrame(() => {
        ensureRowVisible(nextIndex);
      });

      if (nextItem) {
        speechTimeoutRef.current = setTimeout(() => {
          speakFruit(nextItem);
        }, 40);
      }
    } else {
      saveProgress(updatedLearned, validCurrentIndex);
      setModalVisible(false);
      if (updatedLearned.length >= FRUITS.length) {
        setIsAllCompleted(true);
        Vibration.vibrate([100, 100, 200]);
        speechTimeoutRef.current = setTimeout(() => {
          speakText(`Yay! You read and stored all ${FRUITS.length} fruits! Yummy healthy champion!`);
        }, 50);
      }
    }
  }, [currentTargetIndex, ensureRowVisible, learnedFruits, modalItem, saveProgress, speakFruit, speakText, stopAllSpeech]);

  const handlePreviousFruit = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    Vibration.vibrate(10);

    const activeItem = modalItem || FRUITS[currentTargetIndex];
    const currentIndex = FRUITS.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    let prevIndex = validCurrentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = FRUITS.length - 1;
    }

    const prevItem = FRUITS[prevIndex];
    setSelectedItem(prevItem);
    setModalItem(prevItem);

    requestAnimationFrame(() => {
      ensureRowVisible(prevIndex);
    });

    if (prevItem) {
      speechTimeoutRef.current = setTimeout(() => {
        speakFruit(prevItem);
      }, 40);
    }
  }, [currentTargetIndex, ensureRowVisible, modalItem, speakFruit, stopAllSpeech]);

  const handleReset = useCallback(() => {
    Alert.alert(
      '🔄 Reset Progress?',
      'Do you want to reset all read fruits and start fresh?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            stopAllSpeech();
            setLearnedFruits([]);
            setCurrentTargetIndex(0);
            setSelectedItem(null);
            setModalItem(null);
            setModalVisible(false);
            setIsAllCompleted(false);
            try {
              await safeStorage.removeItem(STORAGE_KEY);
            } catch (e) {}
            flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
            speakText('Progress reset! Tap any fruit to start reading!');
          },
        },
      ],
    );
  }, [stopAllSpeech, speakText]);

  const renderItem = useCallback(
    ({ item, index }) => {
      const isCompleted = learnedFruits.includes(item.id);
      const isNextTarget = index === currentTargetIndex && !isCompleted;

      return (
        <InteractiveFruitCard
          item={item}
          index={index}
          onPress={handleFruitPress}
          onSpeak={speakFruit}
          isSelected={selectedItem?.id === item.id}
          isCompleted={isCompleted}
          isNextTarget={isNextTarget}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
        />
      );
    },
    [cardHeight, cardWidth, currentTargetIndex, handleFruitPress, speakFruit, learnedFruits, selectedItem?.id],
  );

  const getItemLayout = useCallback(
    (data, index) => {
      const row = Math.floor(index / columns);
      const rowHeight = cardHeight + gap;
      return {
        length: rowHeight,
        offset: row * rowHeight,
        index,
      };
    },
    [cardHeight, gap, columns],
  );

  if (isAllCompleted) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          style={styles.background}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <View style={styles.ambientCloudTopRight} pointerEvents="none" />
          <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
          <LinearGradient
            colors={['#A46EFF', '#8243F5', '#6D28D9']}
            style={[styles.header, {
                minHeight: headerMinHeight,
                paddingHorizontal: horizontalPadding,
                paddingTop: headerPaddingTop,
                paddingBottom: headerPaddingBottom,
              },
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.headerTopBar}>
              <TouchableOpacity
                onPress={handleBack}
                style={[
                  styles.backButton,
                  {
                    width: Math.round(40 * scale),
                    height: Math.round(40 * scale),
                    borderRadius: Math.round(20 * scale),
                  },
                ]}
                activeOpacity={0.8}
              >
                <MaterialIcons name="arrow-back" size={Math.round(24 * scale)} color="#6D28D9" />
              </TouchableOpacity>
            </View>

            <View style={styles.headerTitleSection}>
              <View style={styles.headerTitleRow}>
                <Text
                  style={[styles.title, { fontSize: Math.round(21 * scale) }]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  🎉 All Done!
                </Text>
                <View style={styles.headerLevelPill}>
                  <Text style={styles.headerLevelPillText}>NURSERY</Text>
                </View>
              </View>
              <Text
                style={[styles.subtitle, { fontSize: Math.round(12.5 * scale) }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                You learned all {FRUITS.length} fruits!
              </Text>
            </View>
            <View style={styles.headerStatsRow}>
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🍎</Text>
                <Text style={styles.headerStatText}>52 Fruits</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>⭐</Text>
                <Text style={styles.headerStatText}>{FRUITS.length} Learned</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🏆</Text>
                <Text style={styles.headerStatText}>Mastered!</Text>
              </View>
            </View>
          </LinearGradient>
          <CompletionCard
            learnedFruits={learnedFruits}
            totalFruits={FRUITS.length}
            onReset={handleReset}
            onExit={handleBack}
            speakFruit={speakFruit}
          />
          <ModernAlertModal
            visible={alertConfig.visible}
            config={alertConfig}
            onClose={closeAlert}
          />
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />

      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        {/* Header */}
        <LinearGradient
          colors={['#A46EFF', '#8243F5', '#6D28D9']}
          style={[styles.header, {
              minHeight: headerMinHeight,
              paddingHorizontal: horizontalPadding,
              paddingTop: headerPaddingTop,
              paddingBottom: headerPaddingBottom,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Top navigation & action bar */}
          <View style={styles.headerTopBar}>
            <TouchableOpacity
              onPress={handleBack}
              style={[
                styles.backButton,
                {
                  width: Math.round(40 * scale),
                  height: Math.round(40 * scale),
                  borderRadius: Math.round(20 * scale),
                },
              ]}
              activeOpacity={0.8}
            >
              <MaterialIcons name="arrow-back" size={Math.round(24 * scale)} color="#6D28D9" />
            </TouchableOpacity>

            <View style={styles.headerRightActions}>
              <TouchableOpacity
                style={styles.restartPill}
                onPress={toggleVoiceLanguage}
                activeOpacity={0.8}
                accessibilityLabel="Toggle voice language"
              >
                <Text style={{ fontSize: Math.round(12 * scale) }}>🌐</Text>
                <Text style={[styles.restartPillText, { fontSize: Math.round(11 * scale) }]}>
                  {voiceLang.toUpperCase()}
                </Text>
              </TouchableOpacity>

              <View>
                <TouchableOpacity
                  style={[
                    styles.soundPill,
                    !isSoundOn && styles.soundPillOff,
                  ]}
                  onPress={toggleSound}
                  activeOpacity={0.8}
                  accessibilityLabel={isSoundOn ? 'Mute sound' : 'Unmute sound'}
                >
                  <MaterialIcons
                    name={isSoundOn ? 'volume-up' : 'volume-off'}
                    size={Math.round(16 * scale)}
                    color={isSoundOn ? '#FFFFFF' : '#FECACA'}
                  />
                  <Text
                    style={[
                      styles.soundPillText,
                      !isSoundOn && styles.soundPillTextOff,
                      { fontSize: Math.round(11 * scale) },
                    ]}
                  >
                    {isSoundOn ? 'Sound' : 'Muted'}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.restartPill}
                onPress={handleReset}
                activeOpacity={0.8}
                accessibilityLabel="Reset progress"
              >
                <MaterialIcons name="refresh" size={Math.round(16 * scale)} color="#FFFFFF" />
                <Text style={[styles.restartPillText, { fontSize: Math.round(11 * scale) }]}>
                  Reset
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Title & subtitle full width - clean line, never overlaps */}
          <View style={styles.headerTitleSection}>
            <View style={styles.headerTitleRow}>
              <Text
                style={[styles.title, { fontSize: Math.round(19.5 * scale) }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                🍎 Nursery Fruits
              </Text>
              <View style={styles.headerLevelPill}>
                <Text style={styles.headerLevelPillText}>NURSERY</Text>
              </View>
            </View>
            <Text
              style={[styles.subtitle, { fontSize: Math.round(12.5 * scale) }]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              Explore 52 Yummy & Healthy Fruits!
            </Text>
          </View>

          {/* Header Stats Strip */}
          <View style={styles.headerStatsRow}>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🍎</Text>
              <Text style={styles.headerStatText}>52 Fruits</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>⭐</Text>
              <Text style={styles.headerStatText}>{learnedFruits.length} Learned</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🎯</Text>
              <Text style={styles.headerStatText}>
                {FRUITS.length - learnedFruits.length} Left
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Kid-Friendly Learning & Storage Progress Banner */}
        <View style={[styles.progressCard, { marginHorizontal: horizontalPadding }]}>
          <View style={styles.progressTopRow}>
            <View style={styles.progressLabelWrap}>
              <Text style={styles.progressHeading}>
                🍎 Fruits Read & Stored
              </Text>
              <Text style={styles.progressSubheading}>
                {learnedFruits.length === FRUITS.length
                  ? '🎉 All 52 fruits mastered!'
                  : `${learnedFruits.length} of ${FRUITS.length} read • ${FRUITS.length - learnedFruits.length} remaining`}
              </Text>
            </View>
            <View
              style={[
                styles.percentBadge,
                { backgroundColor: learnedFruits.length === FRUITS.length ? '#2ED573' : '#FF4757' },
              ]}
            >
              <Text style={styles.percentBadgeText}>
                {Math.round((learnedFruits.length / FRUITS.length) * 100)}%
              </Text>
            </View>
          </View>
          <View style={styles.progressBarTrack}>
            <LinearGradient
              colors={['#00B894', '#2ED573']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.max(
                    learnedFruits.length > 0 ? 5 : 0,
                    Math.round((learnedFruits.length / FRUITS.length) * 100),
                  )}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* Fruits Grid with Performance Optimization */}
        <FlatList
          ref={flatListRef}
          data={FRUITS}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          numColumns={columns}
          key={columns}
          delaysContentTouches={false}
          contentContainerStyle={[
            styles.grid,
            { paddingHorizontal: horizontalPadding, paddingBottom: Math.max(24, bottomInset + 16) },
          ]}
          columnWrapperStyle={{ gap }}
          ItemSeparatorComponent={GridSeparator}
          extraData={`${learnedFruits.length}-${currentTargetIndex}-${selectedItem?.id || ''}`}
          onScroll={e => {
            currentScrollY.current = e.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={16}
          onLayout={e => {
            listLayoutHeight.current = e.nativeEvent.layout.height;
          }}
          getItemLayout={getItemLayout}
          initialNumToRender={12}
          maxToRenderPerBatch={8}
          windowSize={5}
          updateCellsBatchingPeriod={16}
          removeClippedSubviews={false}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            <View style={[styles.screenFooterBannerWrap, { marginTop: gap + 8 }]}>
              <LinearGradient
                colors={['#E0E7FF', '#F3E8FF', '#FCE7F3']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.screenFooterBanner}
              >
                <Image
                  source={MONKEY_MASCOT}
                  style={styles.screenFooterMascot}
                  resizeMode="contain"
                />
                <Text style={styles.screenFooterStarLeft}>⭐</Text>
                <View style={styles.screenFooterTextCol}>
                  <Text style={styles.screenFooterTitle} numberOfLines={1} adjustsFontSizeToFit>
                    <Text style={{ color: '#4F46E5' }}>Learn </Text>
                    <Text style={{ color: '#EF4444' }}>F</Text>
                    <Text style={{ color: '#F97316' }}>r</Text>
                    <Text style={{ color: '#EAB308' }}>u</Text>
                    <Text style={{ color: '#22C55E' }}>i</Text>
                    <Text style={{ color: '#3B82F6' }}>t</Text>
                    <Text style={{ color: '#8B5CF6' }}>s</Text>
                  </Text>
                  <Text style={styles.screenFooterSubtitle}>with Fun!</Text>
                </View>
                <Text style={styles.screenFooterIconRight}>🍎</Text>
              </LinearGradient>
            </View>
          }
        />

        {/* POPUP MODAL WITH NEXT BUTTON */}
        <FruitDetailModal
          visible={modalVisible}
          item={modalItem || FRUITS[currentTargetIndex]}
          isRead={learnedFruits.includes((modalItem || FRUITS[currentTargetIndex])?.id)}
          onClose={handleModalClose}
          onSpeak={speakFruit}
          onPrevious={handlePreviousFruit}
          onNext={handleNextFruit}
          isLast={currentTargetIndex >= FRUITS.length - 1}
        />

        {/* Modern Custom Alert Dialog */}
        <ModernAlertModal
          visible={alertConfig.visible}
          config={alertConfig}
          onClose={closeAlert}
        />
      </LinearGradient>
    </SafeAreaView>
  );
};

// ========== STYLES ==========
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ECE4FF' },
  ambientCloudTopRight: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  ambientCloudTopLeft: {
    position: 'absolute',
    top: 40,
    left: -60,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
  },
  background: { flex: 1 },

  header: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    elevation: 6,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    justifyContent: 'space-between',
  },
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  headerTitleSection: {
    marginTop: 8,
    marginBottom: 2,
    width: '100%',
  },
  soundPillOff: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderColor: 'rgba(254, 202, 202, 0.45)',
  },
  soundPillTextOff: {
    color: '#FECACA',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 10.5,
    fontWeight: '900',
  },
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  headerStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerStatIcon: {
    fontSize: 13,
  },
  headerStatText: {
    color: '#5B21B6',
    fontSize: 11,
    fontWeight: '800',
  },
  headerStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: '#DDD6FE',
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerText: { flex: 1, marginHorizontal: 10 },
  title: {
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 2,
    fontWeight: '600',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  restartPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  restartPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  soundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  soundPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },

  // Progress Card & Banner
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 8,
    marginBottom: 6,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    elevation: 4,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  progressTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabelWrap: {
    flex: 1,
  },
  progressHeading: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#1E293B',
  },
  progressSubheading: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '600',
  },
  percentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  percentBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },

  // Grid
  grid: {
    paddingTop: 8,
    paddingBottom: 28,
  },
  gridSeparator: { height: 10 },

  // Card
  cardAnimWrapper: {
    borderRadius: 20,
  },
  touchableCard: {
    flex: 1,
    borderRadius: 20,
  },
  fruitCardContainer: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 22,
    elevation: 6,
    justifyContent: 'space-between',
    overflow: 'hidden',
    paddingHorizontal: 4,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0, 0, 0, 0.24)',
  },
  cameoCircle: {
    backgroundColor: 'rgba(255, 255, 255, 0.34)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 2,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 3,
  },
  readCheckCircle: {
    position: 'absolute',
    top: 5,
    left: 5,
    zIndex: 3,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  cardSelected: {
    borderColor: '#FFD866',
    borderWidth: 3.5,
    transform: [{ scale: 0.96 }],
  },
  speakerBadge: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    position: 'absolute',
    right: 5,
    top: 5,
    zIndex: 3,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  readBadgePill: {
    position: 'absolute',
    top: 5,
    right: 5,
    zIndex: 3,
    backgroundColor: '#2ED573',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
  },
  readBadgeText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 9,
    letterSpacing: 0.2,
  },
  targetBadgeSmall: {
    position: 'absolute',
    top: 5,
    left: 5,
    zIndex: 2,
  },
  cardEmoji: {
    marginVertical: 2,
  },
  cardName: {
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  wordPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    maxWidth: '92%',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  cardTaste: {
    fontWeight: '700',
    textAlign: 'center',
  },
  screenFooterBannerWrap: {
    width: '100%',
    borderRadius: 22,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  screenFooterBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 74,
    overflow: 'hidden',
  },
  screenFooterMascot: {
    width: 64,
    height: 64,
    marginRight: 4,
  },
  screenFooterStarLeft: {
    fontSize: 18,
    marginRight: 6,
  },
  screenFooterTextCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenFooterTitle: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  screenFooterSubtitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#6D28D9',
    textAlign: 'center',
    marginTop: -1,
  },
  screenFooterIconRight: {
    fontSize: 28,
    marginLeft: 8,
  },

  // Completion Screen
  completionCard: {
    flex: 1,
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 26,
    overflow: 'hidden',
  },
  completionGradient: {
    padding: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  completionEmoji: {
    fontSize: 52,
  },
  completionTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 6,
  },
  completionSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.92)',
    marginTop: 4,
    textAlign: 'center',
  },
  completionStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 14,
    width: '100%',
  },
  completionStat: {
    alignItems: 'center',
  },
  completionStatNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  completionStatLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
    fontWeight: '600',
  },
  completionStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  completionFruitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 14,
    gap: 6,
    maxHeight: 180,
  },
  completionFruitItem: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    alignItems: 'center',
    minWidth: 42,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  completionFruitEmoji: {
    fontSize: 14,
  },
  completionFruitText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 1,
  },
  completionButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 16,
  },
  completionActionBtn: {
    flex: 1,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 4,
  },
  completionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    gap: 6,
  },
  completionButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  // Modal Popup Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    width: '100%',
    maxWidth: 380,
  },
  modalCard: {
    borderRadius: 28,
    padding: 22,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    elevation: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  modalCloseButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99,
    elevation: 10,
  },
  modalBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  modalBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalFruitCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 6,
    marginBottom: 6,
  },
  modalEmoji: {
    fontSize: 42,
  },
  modalTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  modalTastePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
    marginBottom: 10,
  },
  modalTasteText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFEAA7',
  },
  modalFactsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 10,
  },
  modalFactChip: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  modalFactChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalFunFactBox: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 14,
    maxWidth: '96%',
  },
  modalFunFactText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
  },
  modalActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    width: '100%',
    marginTop: 4,
  },
  modalNavButton: {
    flex: 1,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 4,
  },
  modalHearButton: {
    flex: 1.1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  modalHearButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalNextButton: {
    flex: 1.1,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 4,
  },
  modalNextGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  modalNextButtonText: {
    fontSize: 14,
    fontWeight: '800',
  },

  lockedBadgeSmall: {
    position: 'absolute',
    top: 5,
    left: 5,
    zIndex: 2,
    backgroundColor: 'rgba(0,0,0,0.32)',
    borderRadius: 10,
    padding: 3,
  },

  // Modern Alert Modal Styles (for Locked Items)
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(30, 18, 66, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  alertBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  alertCardWrapper: {
    width: '100%',
    maxWidth: 360,
  },
  alertCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingTop: 32,
    paddingBottom: 22,
    paddingHorizontal: 20,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#DDD6FE',
    elevation: 18,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
  },
  alertCloseBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  alertIconRing: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#C4B5FD',
  },
  alertIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  alertIconEmoji: {
    fontSize: 30,
  },
  alertTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1E1B4B',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  alertMessage: {
    fontSize: 14,
    color: '#5B21B6',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 4,
    fontWeight: '700',
  },
  alertSpotlightCard: {
    width: '100%',
    borderRadius: 18,
    padding: 14,
    marginTop: 14,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    backgroundColor: '#F5F3FF',
  },
  alertSpotlightHeader: {
    marginBottom: 8,
  },
  alertSpotlightBadgePill: {
    backgroundColor: '#6D28D9',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  alertSpotlightBadge: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  alertSpotlightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    justifyContent: 'center',
  },
  alertSpotlightCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  alertSpotlightEmoji: {
    fontSize: 24,
  },
  alertSpotlightDetails: {
    justifyContent: 'center',
  },
  alertSpotlightWord: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  alertSpotlightHindi: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6D28D9',
    marginTop: 2,
  },
  alertButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    width: '100%',
    marginTop: 18,
  },
  alertCancelBtn: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  alertCancelBtnText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '800',
  },
  alertConfirmBtn: {
    flex: 1.2,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 4,
  },
  alertConfirmGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    paddingHorizontal: 10,
  },
  alertConfirmBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '900',
  },
});

export default FruitsScreen;