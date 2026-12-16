// src/screens/nursery/vegetables/VegetablesScreen.jsx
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

const STORAGE_KEY = '@kahaniland_vegetables_progress';
const MONKEY_MASCOT = require('../../../assets/redesign/hero_class1_monkey.png');

const GridSeparator = () => <View style={styles.gridSeparator} />;

// ========== NURSERY VEGETABLES DATA (52 HEALTHY VEGGIES) ==========
const VEGETABLES = [
  {
    id: 'carrot',
    name: 'Carrot',
    emoji: '🥕',
    cardColor: '#FF6B00',
    taste: 'Crunchy & Sweet',
    facts: ['Bright orange stick', 'Helps eyes see sharp', 'Full of Vitamin A'],
    season: 'Winter',
    description: 'Carrots are crunchy and sweet! Bunnies and healthy kids love them.',
    funFact: 'Carrots help keep your eyesight sharp and clear! 🥕',
  },
  {
    id: 'broccoli',
    name: 'Broccoli',
    emoji: '🥦',
    cardColor: '#27AE60',
    taste: 'Crispy & Green',
    facts: ['Looks like a tiny tree', 'Super rich in vitamins', 'Makes you strong'],
    season: 'Winter',
    description: 'Broccoli looks like magical little green trees packed with vitamins!',
    funFact: 'Eating broccoli makes you feel strong like a superhero! 🥦',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    emoji: '🍅',
    cardColor: '#E74C3C',
    taste: 'Juicy & Tangy',
    facts: ['Bright ruby red', 'Makes yummy soup & ketchup', 'Full of sunshine'],
    season: 'Summer',
    description: 'Tomatoes are plump, juicy, and make delicious ketchup and soups!',
    funFact: 'Tomatoes are technically fruits that we love as veggies! 🍅',
  },
  {
    id: 'corn',
    name: 'Sweet Corn',
    emoji: '🌽',
    cardColor: '#F39C12',
    taste: 'Sweet & Golden',
    facts: ['Golden yellow seeds', 'Pops into popcorn', 'Grows in green jackets'],
    season: 'Monsoon',
    description: 'Sweet corn on the cob is warm, buttery, and pops into fun popcorn!',
    funFact: 'Corn always grows with an even number of rows! 🌽',
  },
  {
    id: 'cucumber',
    name: 'Cucumber',
    emoji: '🥒',
    cardColor: '#00B894',
    taste: 'Cool & Crunchy',
    facts: ['Green and fresh', 'Keeps body hydrated', 'Super refreshing'],
    season: 'Summer',
    description: 'Cool cucumbers are crisp, crunchy, and keep you hydrated in the sun!',
    funFact: 'Cucumbers are 95% pure cooling water! 🥒',
  },
  {
    id: 'potato',
    name: 'Potato',
    emoji: '🥔',
    cardColor: '#B8860B',
    taste: 'Warm & Comforting',
    facts: ['Grows underground', 'Makes yummy fries', 'Earth friendly'],
    season: 'All Year',
    description: 'Potatoes grow underground and make delicious mashed potatoes and smiles!',
    funFact: 'Potatoes were the very first vegetable grown in outer space! 🥔',
  },
  {
    id: 'eggplant',
    name: 'Eggplant',
    emoji: '🍆',
    cardColor: '#6C5CE7',
    taste: 'Soft & Savory',
    facts: ['Glossy purple coat', 'Wears a green hat', 'Gentle veggie'],
    season: 'Summer',
    description: 'Eggplants have shiny purple skins and wear cute green hats on top!',
    funFact: 'Eggplants are called Brinjal and Aubergine around the world! 🍆',
  },
  {
    id: 'bellpepper',
    name: 'Bell Pepper',
    emoji: '🫑',
    cardColor: '#2ECC71',
    taste: 'Sweet & Crisp',
    facts: ['Bright green bell', 'Hollow inside', 'Crunchy bell shape'],
    season: 'Summer',
    description: 'Bell peppers are colorful peppers that make a friendly crunch when you bite!',
    funFact: 'Bell peppers have more Vitamin C than oranges! 🫑',
  },
  {
    id: 'peas',
    name: 'Green Peas',
    emoji: '🫛',
    cardColor: '#16A085',
    taste: 'Sweet Pearls',
    facts: ['Sleep inside a pod', 'Round green beads', 'Sweet and tender'],
    season: 'Winter',
    description: 'Green peas sleep peacefully in cozy green pods like tiny emerald pearls!',
    funFact: 'Opening a pea pod is like finding hidden green treasure! 🫛',
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin',
    emoji: '🎃',
    cardColor: '#D35400',
    taste: 'Sweet & Warm',
    facts: ['Big round orange ball', 'Makes yummy pies', 'Happy harvest fruit'],
    season: 'Autumn',
    description: 'Big cheerful orange pumpkins roll on the farm and make yummy sweet pies!',
    funFact: 'Giant pumpkins can grow as heavy as a car! 🎃',
  },
  {
    id: 'spinach',
    name: 'Spinach',
    emoji: '🥬',
    cardColor: '#1B5E20',
    taste: 'Leafy Power',
    facts: ['Green leafy champion', 'Rich in iron', 'Gives muscle power'],
    season: 'Winter',
    description: 'Spinach leaves give you super strength and keep your muscles powerful!',
    funFact: 'Spinach is famous as Popeye the Sailor’s power food! 🥬',
  },
  {
    id: 'mushroom',
    name: 'Mushroom',
    emoji: '🍄',
    cardColor: '#8854D0',
    taste: 'Soft & Earthy',
    facts: ['Cute umbrella shape', 'Sprouts in gentle rain', 'Woodland friend'],
    season: 'Monsoon',
    description: 'Mushrooms pop up like tiny fairy umbrellas in the soft morning rain!',
    funFact: 'Mushrooms talk to trees underground through gentle roots! 🍄',
  },
  {
    id: 'onion',
    name: 'Onion',
    emoji: '🧅',
    cardColor: '#E67E22',
    taste: 'Savory & Sweet',
    facts: ['Round with papery skin', 'Many juicy layers', 'Makes meals taste yummy'],
    season: 'All Year',
    description: 'Onions have many papery layers and bring delicious flavor to our food!',
    funFact: 'Onions have been grown by humans for over 5,000 years! 🧅',
  },
  {
    id: 'garlic',
    name: 'Garlic',
    emoji: '🧄',
    cardColor: '#A4B0BE',
    taste: 'Punchy & Savory',
    facts: ['Little white cloves', 'Wards off winter colds', 'Wonderful aroma'],
    season: 'All Year',
    description: 'Garlic cloves add magical aroma to foods and keep winter colds away!',
    funFact: 'Garlic is known as nature’s little winter medicine shield! 🧄',
  },
  {
    id: 'ginger',
    name: 'Ginger',
    emoji: '🫚',
    cardColor: '#D4A373',
    taste: 'Warm & Zesty',
    facts: ['Golden bumpy root', 'Soothes throat and tummy', 'Warm pleasant scent'],
    season: 'Winter',
    description: 'Ginger warms up cold days and makes soothing herbal honey tea!',
    funFact: 'Sailors used ginger to keep their tummies happy on bumpy seas! 🫚',
  },
  {
    id: 'sweetpotato',
    name: 'Sweet Potato',
    emoji: '🍠',
    cardColor: '#E17055',
    taste: 'Sweet & Creamy',
    facts: ['Purple coat, orange inside', 'Natural sweet flavor', 'Roasted comfort snack'],
    season: 'Winter',
    description: 'Sweet potatoes are warm, comforting, and naturally sweet like honey!',
    funFact: 'Sweet potatoes are packed with Vitamin A for super vision! 🍠',
  },
  {
    id: 'chilipepper',
    name: 'Chili Pepper',
    emoji: '🌶️',
    cardColor: '#FF4757',
    taste: 'Zesty & Fiery',
    facts: ['Bright red pod', 'Spicy kick of flavor', 'Tiny bit is enough'],
    season: 'Summer',
    description: 'Chili peppers are bright red and bring a warm, exciting spice to cooking!',
    funFact: 'Birds love chilies because they cannot feel any hot spice at all! 🌶️',
  },
  {
    id: 'cabbage',
    name: 'Cabbage',
    emoji: '🥬',
    cardColor: '#00CEC9',
    taste: 'Crisp & Fresh',
    facts: ['Round ball of leaves', 'Super crunchy shreds', 'Rich in vitamins'],
    season: 'Winter',
    description: 'Cabbages are round green balls of tightly wrapped crunchy leaves!',
    funFact: 'Cabbage is 91% water and keeps you hydrated and refreshed! 🥬',
  },
  {
    id: 'lettuce',
    name: 'Lettuce',
    emoji: '🥬',
    cardColor: '#7BED9F',
    taste: 'Crisp & Light',
    facts: ['Crunchy ruffled leaves', 'Perfect sandwich layer', 'Ultra refreshing'],
    season: 'Spring',
    description: 'Ruffled green lettuce leaves make sandwiches super crispy and fresh!',
    funFact: 'Lettuce leaves have been enjoyed in garden salads since ancient times! 🥬',
  },
  {
    id: 'greenbeans',
    name: 'Green Beans',
    emoji: '🫛',
    cardColor: '#44BD32',
    taste: 'Snap & Sweet',
    facts: ['Snaps in two pieces', 'Slender green pods', 'Great steamed or sauteed'],
    season: 'Summer',
    description: 'Green beans make a fun snap sound when you break them for cooking!',
    funFact: 'Green beans are also called snap beans because of the snap sound! 🫛',
  },
  {
    id: 'zucchini',
    name: 'Zucchini',
    emoji: '🥒',
    cardColor: '#218C74',
    taste: 'Mild & Tender',
    facts: ['Dark green squash', 'Soft tender slices', 'Summer garden champion'],
    season: 'Summer',
    description: 'Zucchinis grow quickly on summer vines with big golden flower blossoms!',
    funFact: 'Zucchini flowers can also be cooked into delicious yummy treats! 🥒',
  },
  {
    id: 'cauliflower',
    name: 'Cauliflower',
    emoji: '🥦',
    cardColor: '#576574',
    taste: 'Mild & Fluffy',
    facts: ['White vegetable flower', 'Looks like a fluffy cloud', 'Delicious roasted'],
    season: 'Winter',
    description: 'Cauliflower looks like a delicious white cloud nestled in green leaves!',
    funFact: 'The head of a cauliflower is made of thousands of tiny flower buds! 🥦',
  },
  {
    id: 'babycarrot',
    name: 'Baby Carrot',
    emoji: '🥕',
    cardColor: '#FFA502',
    taste: 'Sweet & Bite-sized',
    facts: ['Cute little snack carrots', 'Super easy to dip', 'Crunchy fun snack'],
    season: 'All Year',
    description: 'Baby carrots are cute tiny carrots that fit right in little hands for snacking!',
    funFact: 'Baby carrots are one of the most popular lunchbox snacks ever! 🥕',
  },
  {
    id: 'cherrytomato',
    name: 'Cherry Tomato',
    emoji: '🍅',
    cardColor: '#FF6348',
    taste: 'Sweet & Popping',
    facts: ['Little red sweet candy', 'Pops with juicy sweetness', 'Grows in cheerful clusters'],
    season: 'Summer',
    description: 'Cherry tomatoes look like tiny red balloons that pop with sweet juice!',
    funFact: 'Cherry tomatoes can be red, yellow, or even deep purple! 🍅',
  },
  {
    id: 'redcapsicum',
    name: 'Red Bell Pepper',
    emoji: '🫑',
    cardColor: '#EB4D4B',
    taste: 'Sweet & Juicy',
    facts: ['Bright ruby skin', 'Extra sweet pepper', 'Crisp salad favorite'],
    season: 'Summer',
    description: 'Red bell peppers stay on the plant the longest, making them super sweet and juicy!',
    funFact: 'Red bell peppers are green peppers that ripened in the sunshine! 🫑',
  },
  {
    id: 'yellowcapsicum',
    name: 'Yellow Bell Pepper',
    emoji: '🫑',
    cardColor: '#F0932B',
    taste: 'Sunny & Sweet',
    facts: ['Bright yellow like sunshine', 'Smooth thick skin', 'Mild and kid friendly'],
    season: 'Summer',
    description: 'Yellow bell peppers look like bright sunshine drops in your colorful lunch salad!',
    funFact: 'Yellow peppers add a cheerful rainbow glow to any meal! 🫑',
  },
  {
    id: 'babycorn',
    name: 'Baby Corn',
    emoji: '🌽',
    cardColor: '#F9CA24',
    taste: 'Tender & Crunchy',
    facts: ['Tiny whole corn cob', 'Eat the entire cob', 'Super cute stir fry veggie'],
    season: 'All Year',
    description: 'Baby corn is harvested when small so you can crunch the entire sweet cob!',
    funFact: 'Baby corn is completely edible, cob and all! 🌽',
  },
  {
    id: 'edamame',
    name: 'Edamame',
    emoji: '🫛',
    cardColor: '#6AB04C',
    taste: 'Nutty & Tender',
    facts: ['Young green soybeans', 'Pop beans out of pods', 'Full of protein power'],
    season: 'Summer',
    description: 'Edamame pods are fun to squeeze as the green beans pop right out into your mouth!',
    funFact: 'Edamame beans are packed with strong protein to help kids grow tall! 🫛',
  },
  {
    id: 'snappeas',
    name: 'Snap Peas',
    emoji: '🫛',
    cardColor: '#10AC84',
    taste: 'Sugar Sweet & Crisp',
    facts: ['Eat the pod whole', 'Sweet sugary crunch', 'Climbs tall green vines'],
    season: 'Spring',
    description: 'Snap peas have sweet plump pods that you can eat whole with a satisfying snap!',
    funFact: 'Sugar snap peas were created by crossing green peas with snow peas! 🫛',
  },
  {
    id: 'redonion',
    name: 'Red Onion',
    emoji: '🧅',
    cardColor: '#9B59B6',
    taste: 'Zesty & Crisp',
    facts: ['Pretty purple-red rings', 'Crunchy salad rings', 'Gives colorful pop'],
    season: 'All Year',
    description: 'Red onions have gorgeous purple layers that make salads look like a celebration!',
    funFact: 'Soaking sliced red onions in cold water makes them super mild and sweet! 🧅',
  },
  {
    id: 'springonion',
    name: 'Spring Onion',
    emoji: '🧅',
    cardColor: '#2ED573',
    taste: 'Fresh & Mild',
    facts: ['Long slender green tops', 'Little white bulb', 'Sprinkled on noodles'],
    season: 'Spring',
    description: 'Spring onions have long green leaves and mild little bulbs full of garden freshness!',
    funFact: 'You can regrow spring onions on a windowsill using just a glass of water! 🧅',
  },
  {
    id: 'kale',
    name: 'Green Kale',
    emoji: '🥬',
    cardColor: '#1B8A5A',
    taste: 'Hearty & Earthy',
    facts: ['Curly ruffled leaves', 'Superfood champion', 'Bakes into crispy kale chips'],
    season: 'Winter',
    description: 'Kale leaves have wonderful curly frills and give super energy to your body!',
    funFact: 'Kale gets sweeter and crunchier when a winter frost touches it! 🥬',
  },
  {
    id: 'bokchoy',
    name: 'Bok Choy',
    emoji: '🥬',
    cardColor: '#20BF6B',
    taste: 'Tender & Juicy',
    facts: ['White crunchy stems', 'Tender green spoon leaves', 'Stir fry favorite'],
    season: 'All Year',
    description: 'Bok choy has juicy white stems and soft spoon-shaped leaves kids love to eat!',
    funFact: 'Bok Choy means "white vegetable" and has been grown for thousands of years! 🥬',
  },
  {
    id: 'celery',
    name: 'Celery',
    emoji: '🥬',
    cardColor: '#05C46B',
    taste: 'Crunchy & Snappy',
    facts: ['Long crunchy ribs', 'Hydrating green stalks', 'Great with peanut butter'],
    season: 'Autumn',
    description: 'Celery stalks snap with a loud friendly crunch when you take a bite!',
    funFact: 'Celery is 95% water and gives a cheerful loud crunch! 🥬',
  },
  {
    id: 'goldenpotato',
    name: 'Golden Potato',
    emoji: '🥔',
    cardColor: '#DDA15E',
    taste: 'Buttery & Velvety',
    facts: ['Warm yellow flesh', 'Naturally buttery taste', 'Makes smooth mashed potatoes'],
    season: 'All Year',
    description: 'Golden potatoes have rich yellow centers that taste naturally warm and buttery!',
    funFact: 'Golden potatoes are prized by chefs for making the creamiest mashed potatoes! 🥔',
  },
  {
    id: 'redpotato',
    name: 'Red Potato',
    emoji: '🥔',
    cardColor: '#BC6C25',
    taste: 'Firm & Sweet',
    facts: ['Smooth red jacket', 'Snow-white inside', 'Perfect for potato salads'],
    season: 'Summer',
    description: 'Red potatoes wear bright rosy skins and stay nicely firm and sweet when cooked!',
    funFact: 'You do not even need to peel red potatoes because their skin is so thin and tender! 🥔',
  },
  {
    id: 'buttonmushroom',
    name: 'Button Mushroom',
    emoji: '🍄',
    cardColor: '#7D5FFF',
    taste: 'Gentle & Earthy',
    facts: ['Smooth white dome cap', 'Cute button size', 'Pizza favorite topping'],
    season: 'All Year',
    description: 'Button mushrooms are cute little white caps that make pizzas and soups extra tasty!',
    funFact: 'Button mushrooms are the most popular mushrooms in the entire world! 🍄',
  },
  {
    id: 'babypumpkin',
    name: 'Baby Pumpkin',
    emoji: '🎃',
    cardColor: '#E67E22',
    taste: 'Sweet & Tender',
    facts: ['Miniature orange squash', 'Cute little ridges', 'Fits in both hands'],
    season: 'Autumn',
    description: 'Baby pumpkins are adorable little orange pumpkins that make delightful cozy bowls!',
    funFact: 'Baby pumpkins can be roasted whole with sweet cinnamon and butter! 🎃',
  },
  {
    id: 'squash',
    name: 'Butternut Squash',
    emoji: '🎃',
    cardColor: '#F39C12',
    taste: 'Sweet & Nutty',
    facts: ['Golden bell shape', 'Bright orange inside', 'Makes creamy autumn soup'],
    season: 'Autumn',
    description: 'Butternut squash has sweet orange flesh that bakes into rich golden autumn soups!',
    funFact: 'Butternut squash gets sweeter and richer the longer it bakes in the oven! 🎃',
  },
  {
    id: 'greenchili',
    name: 'Green Chili',
    emoji: '🌶️',
    cardColor: '#2ED573',
    taste: 'Zesty & Crisp',
    facts: ['Slender green pod', 'Brings lively zest', 'Full of Vitamin C'],
    season: 'Summer',
    description: 'Green chilies give a lively, fragrant sparkle to curries and savory meals!',
    funFact: 'Green chilies actually have more Vitamin C per gram than sweet oranges! 🌶️',
  },
  {
    id: 'redchili',
    name: 'Red Chili',
    emoji: '🌶️',
    cardColor: '#FF4757',
    taste: 'Warm & Spicy',
    facts: ['Sun-ripened red pod', 'Dries into sweet paprika', 'Warm spice glow'],
    season: 'Autumn',
    description: 'Sun-dried red chilies glow with warm colors and create gentle sweet paprika!',
    funFact: 'Paprika is made by grinding sweet dried red chilies into colorful powder! 🌶️',
  },
  {
    id: 'mint',
    name: 'Fresh Mint',
    emoji: '🌿',
    cardColor: '#00D2D3',
    taste: 'Cool & Breezy',
    facts: ['Fragrant green leaves', 'Cool breeze in your mouth', 'Refreshes lemonade'],
    season: 'Summer',
    description: 'Mint leaves make everything smell like a fresh cool summer breeze!',
    funFact: 'Mint naturally feels cool on your tongue like little drops of ice! 🌿',
  },
  {
    id: 'coriander',
    name: 'Coriander',
    emoji: '🌿',
    cardColor: '#10AC84',
    taste: 'Fresh & Citrusy',
    facts: ['Bright green frills', 'Sprinkled on curries', 'Smells like fresh rain'],
    season: 'All Year',
    description: 'Coriander (Dhaniya) leaves sprinkle freshness and color over every meal!',
    funFact: 'Coriander seeds are also a wonderful sweet and fragrant kitchen spice! 🌿',
  },
  {
    id: 'parsley',
    name: 'Parsley',
    emoji: '🌿',
    cardColor: '#26DE81',
    taste: 'Crisp & Herbal',
    facts: ['Curly emerald leaves', 'Garnishes hearty plates', 'Freshens your breath'],
    season: 'Spring',
    description: 'Curly parsley leaves sit like tiny emerald trees on dinner plates!',
    funFact: 'Chewing fresh parsley leaves leaves your breath feeling wonderfully clean! 🌿',
  },
  {
    id: 'gardensalad',
    name: 'Garden Salad',
    emoji: '🥗',
    cardColor: '#2ED573',
    taste: 'Fresh & Crunchy',
    facts: ['Rainbow bowl of veggies', 'Cucumbers, greens & tomatoes', 'Super fuel for play'],
    season: 'All Year',
    description: 'A colorful garden salad mixes all your favorite veggies into one crunchy bowl!',
    funFact: 'Eating a colorful garden salad helps your body absorb all kinds of vitamins! 🥗',
  },
  {
    id: 'greensprouts',
    name: 'Green Sprouts',
    emoji: '🌱',
    cardColor: '#44BD32',
    taste: 'Crisp & Nutty',
    facts: ['Tiny baby greens', 'Sprout from little seeds', 'Bursting with pure energy'],
    season: 'All Year',
    description: 'Green sprouts awaken from seeds in gentle water to become crunchy green snacks!',
    funFact: 'Sprouts are young plants that hold all the power needed to grow into giant veggies! 🌱',
  },
  {
    id: 'beansprouts',
    name: 'Bean Sprouts',
    emoji: '🌱',
    cardColor: '#6AB04C',
    taste: 'Juicy & Crispy',
    facts: ['Silvery white stalks', 'Tiny yellow seed hats', 'Crunchy noodle companion'],
    season: 'All Year',
    description: 'Bean sprouts add a light, juicy crunch to noodle bowls and garden wraps!',
    funFact: 'Bean sprouts grow in just a few days inside a dark, humid cozy tray! 🌱',
  },
  {
    id: 'microgreens',
    name: 'Microgreens',
    emoji: '🌱',
    cardColor: '#33D9B2',
    taste: 'Zesty & Tender',
    facts: ['Miniature garden greens', 'Packed with big flavor', 'Chefs love decorating with them'],
    season: 'All Year',
    description: 'Microgreens are baby leaves picked just two weeks after sprouting!',
    funFact: 'Microgreens have up to 40 times more nutrients than fully grown plants! 🌱',
  },
  {
    id: 'yam',
    name: 'Roasted Yam',
    emoji: '🍠',
    cardColor: '#E17055',
    taste: 'Sweet & Hearty',
    facts: ['Big sturdy root', 'Delicious baked in embers', 'Keeps you full and active'],
    season: 'Winter',
    description: 'Yams are big, hearty roots that taste sweet and rich when baked by a cozy fire!',
    funFact: 'Yams can grow up to five feet long in warm tropical soil! 🍠',
  },
  {
    id: 'pickle',
    name: 'Crunchy Pickle',
    emoji: '🥒',
    cardColor: '#20BF6B',
    taste: 'Tangy & Crunchy',
    facts: ['Cucumber in tangy bath', 'Loud funny crunch', 'Sandwich party star'],
    season: 'All Year',
    description: 'Pickles are cucumbers soaked in savory tangy brine with dill and seeds!',
    funFact: 'Pickles have been a beloved snack for more than 4,000 years! 🥒',
  },
  {
    id: 'babyeggplant',
    name: 'Baby Eggplant',
    emoji: '🍆',
    cardColor: '#575FCF',
    taste: 'Melt-in-your-mouth',
    facts: ['Small oval purple gems', 'Soft and tender seeds', 'Roasts whole in curries'],
    season: 'Summer',
    description: 'Baby eggplants are little purple gems that cook until soft and delightfully tender!',
    funFact: 'Baby eggplants soak up delicious sauces like tasty little sponges! 🍆',
  },
  {
    id: 'avocado',
    name: 'Creamy Avocado',
    emoji: '🥑',
    cardColor: '#4CD137',
    taste: 'Creamy & Smooth',
    facts: ['Bumpy green coat', 'Creamy green center', 'Healthy fats for your brain'],
    season: 'Summer',
    description: 'Avocados are super creamy green treats that spread like butter on morning toast!',
    funFact: 'Avocados help your brain think fast and remember wonderful stories! 🥑',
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

            {/* Spotlight Target Card (for locked veggies) */}
            {targetItem ? (
              <View style={styles.alertSpotlightCard}>
                <View style={styles.alertSpotlightHeader}>
                  <View style={styles.alertSpotlightBadgePill}>
                    <Text style={styles.alertSpotlightBadge}>🎯 PEHLE YEH VEGGIE SIKHO</Text>
                  </View>
                </View>

                <View style={styles.alertSpotlightContent}>
                  <View
                    style={[
                      styles.alertSpotlightCircle,
                      { backgroundColor: targetItem.cardColor || '#10AC84' },
                    ]}
                  >
                    <Text style={styles.alertSpotlightEmoji}>{targetItem.emoji || '🥕'}</Text>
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
const CompletionCard = ({ learnedVeggies, totalVeggies, onReset, onExit, speakVeggie }) => {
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
        <Text style={styles.completionTitle}>Veggies Mastered!</Text>
        <Text style={styles.completionSubtitle}>
          You learned all {totalVeggies} super-healthy vegetables!
        </Text>

        <View style={styles.completionStats}>
          <View style={styles.completionStat}>
            <Text style={styles.completionStatNumber}>{learnedVeggies.length}</Text>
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

        <View style={styles.completionVeggiesGrid}>
          {VEGETABLES.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.completionVeggieItem, { backgroundColor: item.cardColor }]}
              onPress={() => speakVeggie(item)}
              activeOpacity={0.75}
            >
              <Text style={styles.completionVeggieEmoji}>{item.emoji}</Text>
              <Text style={styles.completionVeggieText}>{item.name}</Text>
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

// ========== INTERACTIVE VEGGIE CARD ==========
const InteractiveVeggieCard = memo(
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
              styles.veggieCardContainer,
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
              colors={['rgba(255,255,255,0.28)', item.cardColor || '#10AC84', 'rgba(0,0,0,0.16)']}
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

// ========== VEGGIE POPUP MODAL ==========
const VeggieDetailModal = memo(({ visible, item, isRead, onClose, onSpeak, onPrevious, onNext, isLast }) => {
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
              colors={[item.cardColor || '#10AC84', 'rgba(0,0,0,0.38)']}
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
                {isRead ? '✅ Read & Saved!' : '🥦 Veggie Power!'}
              </Text>
            </View>

            <View style={styles.modalVeggieCircle}>
              <Text style={styles.modalEmoji}>{item.emoji}</Text>
            </View>

            <Text style={styles.modalTitle}>{item.name}</Text>
            <View style={styles.modalTastePill}>
              <MaterialIcons name="eco" size={15} color="#FFEAA7" />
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

// ========== MAIN VEGETABLES SCREEN ==========
const VegetablesScreen = ({ navigation }) => {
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
  const [learnedVeggies, setLearnedVeggies] = useState([]);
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

  const speakVeggie = useCallback(
    item => {
      if (!item) return;
      stopAllSpeech();
      if (SoundHelper.speakVeggie) {
        SoundHelper.speakVeggie(item, voiceLang);
      } else {
        speakText(`${item.name} vegetable! ${item.taste}! ${item.facts.slice(0, 2).join(', ')}!`);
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
            const savedLearned = Array.isArray(data.learnedVeggies) ? data.learnedVeggies : [];
            const savedIndex = typeof data.currentTargetIndex === 'number' ? data.currentTargetIndex : 0;
            if (savedLearned.length > 0) {
              setLearnedVeggies(savedLearned);
            }
            if (savedIndex > 0 && savedIndex < VEGETABLES.length) {
              setCurrentTargetIndex(savedIndex);
              setSelectedItem(VEGETABLES[savedIndex]);
              setTimeout(() => {
                ensureRowVisible(savedIndex);
              }, 50);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load vegetables progress:', err);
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
          learnedVeggies: updatedLearned,
          currentTargetIndex: updatedIndex,
          lastUpdated: Date.now(),
        });
      } catch (err) {
        console.warn('Failed to save vegetables progress:', err);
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

  const currentTarget = VEGETABLES[currentTargetIndex] || VEGETABLES[0];

  const handleVeggiePress = useCallback(
    (item, index) => {
      // Instant card open - Zero delay, all cards unlocked!
      setSelectedItem(item);
      setModalItem(item);
      setModalVisible(true);

      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(15);
        } catch (e) {}
        speakVeggie(item);
      });

      const updatedLearned = learnedVeggies.includes(item.id)
        ? learnedVeggies
        : [...learnedVeggies, item.id];
      setLearnedVeggies(updatedLearned);
      saveProgress(updatedLearned, Math.max(currentTargetIndex, index + 1));
    },
    [learnedVeggies, currentTargetIndex, saveProgress, speakVeggie]
  );

  const handleNextVeggie = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    const activeItem = modalItem || VEGETABLES[currentTargetIndex];
    let updatedLearned = learnedVeggies;
    if (activeItem && !learnedVeggies.includes(activeItem.id)) {
      updatedLearned = [...learnedVeggies, activeItem.id];
      setLearnedVeggies(updatedLearned);
    }

    const currentIndex = VEGETABLES.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    if (validCurrentIndex < VEGETABLES.length - 1) {
      const nextIndex = validCurrentIndex + 1;
      const nextItem = VEGETABLES[nextIndex];
      const newTargetIndex = Math.max(currentTargetIndex, nextIndex);
      setCurrentTargetIndex(newTargetIndex);
      setSelectedItem(nextItem);
      setModalItem(nextItem);
      Vibration.vibrate(12);

      // Auto mark next vegetable as read & store
      const nextLearned = updatedLearned.includes(nextItem.id)
        ? updatedLearned
        : [...updatedLearned, nextItem.id];
      setLearnedVeggies(nextLearned);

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
          speakVeggie(nextItem);
        }, 40);
      }
    } else {
      saveProgress(updatedLearned, validCurrentIndex);
      setModalVisible(false);
      if (updatedLearned.length >= VEGETABLES.length) {
        setIsAllCompleted(true);
        Vibration.vibrate([100, 100, 200]);
        speechTimeoutRef.current = setTimeout(() => {
          speakText(`Yay! You read and stored all ${VEGETABLES.length} veggies! Super strong healthy hero!`);
        }, 50);
      }
    }
  }, [currentTargetIndex, ensureRowVisible, learnedVeggies, modalItem, saveProgress, speakText, speakVeggie, stopAllSpeech]);

  const handlePreviousVeggie = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    Vibration.vibrate(10);

    const activeItem = modalItem || VEGETABLES[currentTargetIndex];
    const currentIndex = VEGETABLES.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    let prevIndex = validCurrentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = VEGETABLES.length - 1;
    }

    const prevItem = VEGETABLES[prevIndex];
    setSelectedItem(prevItem);
    setModalItem(prevItem);

    requestAnimationFrame(() => {
      ensureRowVisible(prevIndex);
    });

    if (prevItem) {
      speechTimeoutRef.current = setTimeout(() => {
        speakVeggie(prevItem);
      }, 40);
    }
  }, [currentTargetIndex, ensureRowVisible, modalItem, speakVeggie, stopAllSpeech]);

  const handleReset = useCallback(() => {
    Alert.alert(
      '🔄 Reset Progress?',
      'Do you want to reset all read veggies and start fresh?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            stopAllSpeech();
            setLearnedVeggies([]);
            setCurrentTargetIndex(0);
            setSelectedItem(null);
            setModalItem(null);
            setModalVisible(false);
            setIsAllCompleted(false);
            try {
              await safeStorage.removeItem(STORAGE_KEY);
            } catch (e) {}
            flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
            speakText('Progress reset! Tap any veggie to start reading!');
          },
        },
      ],
    );
  }, [stopAllSpeech, speakText]);

  const renderItem = useCallback(
    ({ item, index }) => {
      const isCompleted = learnedVeggies.includes(item.id);
      const isNextTarget = index === currentTargetIndex && !isCompleted;

      return (
        <InteractiveVeggieCard
          item={item}
          index={index}
          onPress={handleVeggiePress}
          onSpeak={speakVeggie}
          isSelected={selectedItem?.id === item.id}
          isCompleted={isCompleted}
          isNextTarget={isNextTarget}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
        />
      );
    },
    [cardHeight, cardWidth, currentTargetIndex, handleVeggiePress, speakVeggie, learnedVeggies, selectedItem?.id],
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
                You learned all {VEGETABLES.length} veggies!
              </Text>
            </View>
            <View style={styles.headerStatsRow}>
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🥦</Text>
                <Text style={styles.headerStatText}>52 Veggies</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>⭐</Text>
                <Text style={styles.headerStatText}>{VEGETABLES.length} Learned</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🏆</Text>
                <Text style={styles.headerStatText}>Mastered!</Text>
              </View>
            </View>
          </LinearGradient>
          <CompletionCard
            learnedVeggies={learnedVeggies}
            totalVeggies={VEGETABLES.length}
            onReset={handleReset}
            onExit={handleBack}
            speakVeggie={speakVeggie}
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
                🥦 Nursery Vegetables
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
              Explore 52 Fresh & Crunchy Vegetables!
            </Text>
          </View>

          {/* Header Stats Strip */}
          <View style={styles.headerStatsRow}>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🥦</Text>
              <Text style={styles.headerStatText}>52 Veggies</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>⭐</Text>
              <Text style={styles.headerStatText}>{learnedVeggies.length} Learned</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🎯</Text>
              <Text style={styles.headerStatText}>
                {VEGETABLES.length - learnedVeggies.length} Left
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Kid-Friendly Learning & Storage Progress Banner */}
        <View style={[styles.progressCard, { marginHorizontal: horizontalPadding }]}>
          <View style={styles.progressTopRow}>
            <View style={styles.progressLabelWrap}>
              <Text style={styles.progressHeading}>
                🥦 Veggies Read & Stored
              </Text>
              <Text style={styles.progressSubheading}>
                {learnedVeggies.length === VEGETABLES.length
                  ? '🎉 All 52 vegetables mastered!'
                  : `${learnedVeggies.length} of ${VEGETABLES.length} read • ${VEGETABLES.length - learnedVeggies.length} remaining`}
              </Text>
            </View>
            <View
              style={[
                styles.percentBadge,
                { backgroundColor: learnedVeggies.length === VEGETABLES.length ? '#2ED573' : '#10AC84' },
              ]}
            >
              <Text style={styles.percentBadgeText}>
                {Math.round((learnedVeggies.length / VEGETABLES.length) * 100)}%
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
                    learnedVeggies.length > 0 ? 5 : 0,
                    Math.round((learnedVeggies.length / VEGETABLES.length) * 100),
                  )}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* Veggies Grid with Performance Optimization */}
        <FlatList
          ref={flatListRef}
          data={VEGETABLES}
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
          extraData={`${learnedVeggies.length}-${currentTargetIndex}-${selectedItem?.id || ''}`}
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
                    <Text style={{ color: '#EF4444' }}>V</Text>
                    <Text style={{ color: '#F97316' }}>e</Text>
                    <Text style={{ color: '#EAB308' }}>g</Text>
                    <Text style={{ color: '#22C55E' }}>g</Text>
                    <Text style={{ color: '#3B82F6' }}>i</Text>
                    <Text style={{ color: '#8B5CF6' }}>e</Text>
                    <Text style={{ color: '#EC4899' }}>s</Text>
                  </Text>
                  <Text style={styles.screenFooterSubtitle}>with Fun!</Text>
                </View>
                <Text style={styles.screenFooterIconRight}>🥕</Text>
              </LinearGradient>
            </View>
          }
        />

        {/* POPUP MODAL WITH NEXT BUTTON */}
        <VeggieDetailModal
          visible={modalVisible}
          item={modalItem || VEGETABLES[currentTargetIndex]}
          isRead={learnedVeggies.includes((modalItem || VEGETABLES[currentTargetIndex])?.id)}
          onClose={handleModalClose}
          onSpeak={speakVeggie}
          onPrevious={handlePreviousVeggie}
          onNext={handleNextVeggie}
          isLast={currentTargetIndex >= VEGETABLES.length - 1}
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
  veggieCardContainer: {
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
  completionVeggiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 14,
    gap: 6,
    maxHeight: 180,
  },
  completionVeggieItem: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    alignItems: 'center',
    minWidth: 42,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  completionVeggieEmoji: {
    fontSize: 14,
  },
  completionVeggieText: {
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
  modalVeggieCircle: {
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

export default VegetablesScreen;