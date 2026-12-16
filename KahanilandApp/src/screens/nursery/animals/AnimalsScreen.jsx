// src/screens/nursery/animals/AnimalsScreen.jsx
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

const STORAGE_KEY = '@kahaniland_animals_progress';
const MONKEY_MASCOT = require('../../../assets/redesign/hero_class1_monkey.png');

const GridSeparator = () => <View style={styles.gridSeparator} />;

// ========== NURSERY ANIMALS DATA (52 CUTE ANIMALS) ==========
const ANIMALS = [
  {
    id: 'lion',
    name: 'Lion',
    emoji: '🦁',
    color: '#FF6B35',
    sound: 'Roar!',
    facts: ['King of the jungle', 'Proud golden mane', 'Strong & brave'],
    habitat: 'Grasslands',
    funFact: 'Lions have loud roars that can be heard 5 miles away! 🦁',
    quote: 'I am the King of the Jungle!',
  },
  {
    id: 'elephant',
    name: 'Elephant',
    emoji: '🐘',
    color: '#607D8B',
    sound: 'Trumpet!',
    facts: ['Biggest land animal', 'Long gentle trunk', 'Giant flapping ears'],
    habitat: 'Forests & Savannas',
    funFact: 'Elephants hug each other using their trunks! 🐘',
    quote: 'Big ears and a giant friendly heart!',
  },
  {
    id: 'tiger',
    name: 'Tiger',
    emoji: '🐯',
    color: '#FF8F00',
    sound: 'Growl!',
    facts: ['Brave black stripes', 'Great swimmer', 'Strong big cat'],
    habitat: 'Jungles',
    funFact: 'Every tiger has a unique stripe pattern like a fingerprint! 🐯',
    quote: 'Stripes make me fierce and proud!',
  },
  {
    id: 'bear',
    name: 'Bear',
    emoji: '🐻',
    color: '#5D4037',
    sound: 'Grrr!',
    facts: ['Loves sweet honey', 'Sleeps through cold winter', 'Big and cuddly'],
    habitat: 'Forests & Mountains',
    funFact: 'Bears can smell honey from miles away! 🐻',
    quote: 'Warm cuddles and sweet honey!',
  },
  {
    id: 'polar_bear',
    name: 'Polar Bear',
    emoji: '🐻‍❄️',
    color: '#74B9FF',
    sound: 'Growl!',
    facts: ['Thick white snowy fur', 'Loves swimming in icy sea', 'Lives in the Arctic'],
    habitat: 'Icy Arctic',
    funFact: 'Polar bear paws have built-in snowshoes that keep them from slipping on ice! 🐻‍❄️',
    quote: 'Snowy white hugs from the North Pole!',
  },
  {
    id: 'zebra',
    name: 'Zebra',
    emoji: '🦓',
    color: '#37474F',
    sound: 'Neigh!',
    facts: ['Black and white stripes', 'Runs super fast', 'Eats fresh grass'],
    habitat: 'Savannas',
    funFact: 'Zebras run in zig-zags to outsmart predators! 🦓',
    quote: 'Black and white, running bright!',
  },
  {
    id: 'giraffe',
    name: 'Giraffe',
    emoji: '🦒',
    color: '#FFB300',
    sound: 'Bleat!',
    facts: ['Tallest animal', 'Long gentle neck', 'Eats high tree leaves'],
    habitat: 'Savannas',
    funFact: 'Giraffes can reach high leaves in the tall trees! 🦒',
    quote: 'Reaching high up to the sky!',
  },
  {
    id: 'monkey',
    name: 'Monkey',
    emoji: '🐒',
    color: '#8D6E63',
    sound: 'Ooh ooh aah aah!',
    facts: ['Loves sweet bananas', 'Swings on trees', 'Playful buddy'],
    habitat: 'Rainforests',
    funFact: 'Monkeys use their strong tails like an extra hand! 🐒',
    quote: 'Swinging high from tree to tree!',
  },
  {
    id: 'gorilla',
    name: 'Gorilla',
    emoji: '🦍',
    color: '#2C3A47',
    sound: 'Grunt roar!',
    facts: ['Gentle forest giant', 'Beats chest proudly', 'Loves bamboo & fruits'],
    habitat: 'Misty Mountains',
    funFact: 'Gorillas build cozy fresh leaf nests to sleep in every single evening! 🦍',
    quote: 'Strong arms and a gentle caring heart!',
  },
  {
    id: 'panda',
    name: 'Panda',
    emoji: '🐼',
    color: '#2D3436',
    sound: 'Squeak!',
    facts: ['Eats green bamboo', 'Black and white coat', 'Gentle and calm'],
    habitat: 'Bamboo Forests',
    funFact: 'Pandas spend 12 hours a day munching bamboo! 🐼',
    quote: 'Bamboo is my favorite treat!',
  },
  {
    id: 'kangaroo',
    name: 'Kangaroo',
    emoji: '🦘',
    color: '#D35400',
    sound: 'Hop hop!',
    facts: ['Jumps really high', 'Carries baby in pouch', 'From Australia'],
    habitat: 'Outback Meadows',
    funFact: 'Baby kangaroos are called joeys and ride inside mommy’s pouch! 🦘',
    quote: 'Boing boing, let us hop!',
  },
  {
    id: 'dog',
    name: 'Puppy',
    emoji: '🐶',
    color: '#F39C12',
    sound: 'Woof woof!',
    facts: ['Loyal best friend', 'Wags happy tail', 'Loves playing ball'],
    habitat: 'Home Sweet Home',
    funFact: 'Puppies understand human smiles and love belly rubs! 🐶',
    quote: 'Always ready to play and fetch!',
  },
  {
    id: 'cat',
    name: 'Kitty',
    emoji: '🐱',
    color: '#00B894',
    sound: 'Meow meow!',
    facts: ['Soft purring paws', 'Loves milk & yarn', 'Gentle cuddles'],
    habitat: 'Home Sweet Home',
    funFact: 'Cats can jump six times their height! 🐱',
    quote: 'Soft purrs and sweet cuddles!',
  },
  {
    id: 'rabbit',
    name: 'Bunny',
    emoji: '🐰',
    color: '#FF7675',
    sound: 'Thump thump!',
    facts: ['Long floppy ears', 'Loves crunchy carrots', 'Quick jumper'],
    habitat: 'Green Meadows',
    funFact: 'Bunnies twitch their cute pink noses to smell yummy carrots! 🐰',
    quote: 'Hop, skip, and munch a carrot!',
  },
  {
    id: 'cow',
    name: 'Cow',
    emoji: '🐮',
    color: '#00CEC9',
    sound: 'Moo moo!',
    facts: ['Gentle farm friend', 'Gives fresh milk', 'Chews sweet grass'],
    habitat: 'Green Farms',
    funFact: 'Cows have best friends and get super happy together! 🐮',
    quote: 'Moo moo, fresh milk for healthy kids!',
  },
  {
    id: 'ox',
    name: 'Ox',
    emoji: '🐂',
    color: '#8D5B4C',
    sound: 'Bellow!',
    facts: ['Big sturdy horns', 'Helps on the green farm', 'Strong and calm helper'],
    habitat: 'Farmland',
    funFact: 'Oxen are famous for being patient and helping farmers plow fields! 🐂',
    quote: 'Strong and steady helping the farm!',
  },
  {
    id: 'sheep',
    name: 'Sheep',
    emoji: '🐑',
    color: '#6C5CE7',
    sound: 'Baa baa!',
    facts: ['Soft fluffy fleece', 'Gives warm wool', 'Gentle hill friend'],
    habitat: 'Green Pastures',
    funFact: 'Warm sheep wool makes cozy winter sweaters! 🧶',
    quote: 'Baa baa, soft and fluffy wool!',
  },
  {
    id: 'ram',
    name: 'Ram',
    emoji: '🐏',
    color: '#5758BB',
    sound: 'Baa!',
    facts: ['Curled sturdy horns', 'Leaps on rocky mountains', 'Proud woolly friend'],
    habitat: 'Rocky Mountains',
    funFact: 'A male sheep with curly horns is called a ram! 🐏',
    quote: 'Climbing high upon mountain peaks!',
  },
  {
    id: 'horse',
    name: 'Horse',
    emoji: '🐴',
    color: '#B8860B',
    sound: 'Neigh neigh!',
    facts: ['Gallops super fast', 'Flowing mane and tail', 'Strong and brave'],
    habitat: 'Ranch & Meadows',
    funFact: 'Horses can sleep both standing up and lying down! 🐴',
    quote: 'Galloping fast through the meadows!',
  },
  {
    id: 'pig',
    name: 'Piggy',
    emoji: '🐷',
    color: '#FD79A8',
    sound: 'Oink oink!',
    facts: ['Pink round snout', 'Cute curly tail', 'Very smart animal'],
    habitat: 'Farm Yard',
    funFact: 'Pigs are super smart and love cooling down with water! 🐷',
    quote: 'Oink oink, cheerful and playful!',
  },
  {
    id: 'boar',
    name: 'Wild Boar',
    emoji: '🐗',
    color: '#5D4037',
    sound: 'Grunt oink!',
    facts: ['Bristly brown coat', 'Sniffs forest roots', 'Quick woodland runner'],
    habitat: 'Forest Woods',
    funFact: 'Wild boars use their strong snouts to dig for tasty truffles! 🐗',
    quote: 'Rooting through the forest leaves!',
  },
  {
    id: 'deer',
    name: 'Deer',
    emoji: '🦌',
    color: '#A29BFE',
    sound: 'Snort!',
    facts: ['Gentle spotted coat', 'Leaps gracefully', 'Loves forest leaves'],
    habitat: 'Quiet Woodlands',
    funFact: 'Baby deer have white spots that shine like stars in sunlight! 🦌',
    quote: 'Gentle friend leaping through trees!',
  },
  {
    id: 'fox',
    name: 'Fox',
    emoji: '🦊',
    color: '#E17055',
    sound: 'Yip yip!',
    facts: ['Clever and quick', 'Bushy orange tail', 'Sharp night eyes'],
    habitat: 'Forest Woodlands',
    funFact: 'Foxes use their bushy tail like a warm cozy blanket! 🦊',
    quote: 'Clever friend running in the forest!',
  },
  {
    id: 'wolf',
    name: 'Wolf',
    emoji: '🐺',
    color: '#4B6584',
    sound: 'Awoo!',
    facts: ['Howls at the moon', 'Runs together in a pack', 'Fluffy silver coat'],
    habitat: 'Pine Forests',
    funFact: 'Wolves howl to talk to their family members across great distances! 🐺',
    quote: 'Howling hello under the starry moon!',
  },
  {
    id: 'hippo',
    name: 'Hippo',
    emoji: '🦛',
    color: '#576574',
    sound: 'Grunt grunt!',
    facts: ['Loves cooling in rivers', 'Giant yawning mouth', 'Strong swimmer'],
    habitat: 'Riverbanks',
    funFact: 'Hippos can hold their breath underwater for 5 minutes! 🦛',
    quote: 'Splashing happily in the river!',
  },
  {
    id: 'rhino',
    name: 'Rhino',
    emoji: '🦏',
    color: '#8395A7',
    sound: 'Snort snort!',
    facts: ['Sturdy protective horn', 'Loves mud baths', 'Big gentle giant'],
    habitat: 'Savannah Plains',
    funFact: 'Mud baths keep rhinos cool and protect their sensitive skin! 🦏',
    quote: 'Strong and peaceful on the savannah!',
  },
  {
    id: 'koala',
    name: 'Koala',
    emoji: '🐨',
    color: '#718093',
    sound: 'Squeak squeak!',
    facts: ['Eats eucalyptus leaves', 'Sleeps in tree forks', 'Fluffy round ears'],
    habitat: 'Eucalyptus Forests',
    funFact: 'Koalas love cozy naps and sleep up to 18 hours a day! 🐨',
    quote: 'Hugging my cozy tree branches!',
  },
  {
    id: 'squirrel',
    name: 'Squirrel',
    emoji: '🐿️',
    color: '#C0392B',
    sound: 'Chatter chatter!',
    facts: ['Fluffy bushy tail', 'Hides acorns & nuts', 'Zips up tree trunks'],
    habitat: 'City Parks & Woods',
    funFact: 'Squirrels plant thousands of trees by hiding nuts they forget! 🌰',
    quote: 'Gathering crunchy nuts for winter!',
  },
  {
    id: 'hedgehog',
    name: 'Hedgehog',
    emoji: '🦔',
    color: '#A0522D',
    sound: 'Snuffle!',
    facts: ['Rolls into a spiky ball', 'Cute little snout', 'Sleeps during winter'],
    habitat: 'Garden Hedges',
    funFact: 'Hedgehogs roll into a round ball to protect themselves when sleeping! 🦔',
    quote: 'Cute and prickly little garden friend!',
  },
  {
    id: 'bat',
    name: 'Bat',
    emoji: '🦇',
    color: '#2F3542',
    sound: 'Screech click!',
    facts: ['Flies with silky wings', 'Only flying mammal', 'Sleeps upside down'],
    habitat: 'Caves & Night Skies',
    funFact: 'Bats use echolocation hearing to find flying mosquitoes in total darkness! 🦇',
    quote: 'Fluttering through the nighttime sky!',
  },
  {
    id: 'otter',
    name: 'Otter',
    emoji: '🦦',
    color: '#4B4B4B',
    sound: 'Squeak chirp!',
    facts: ['Holds hands while sleeping', 'Slides on muddy banks', 'Loves fresh rivers'],
    habitat: 'Rivers & Oceans',
    funFact: 'Sea otters hold hands while floating so they don’t drift apart! 🦦',
    quote: 'Floating playfully on my back!',
  },
  {
    id: 'beaver',
    name: 'Beaver',
    emoji: '🦫',
    color: '#784E3D',
    sound: 'Slap tail!',
    facts: ['Builds wooden dams', 'Flat paddle tail', 'Orange sturdy teeth'],
    habitat: 'Forest Streams',
    funFact: 'Beavers slap the water with their tails to warn family of danger! 🦫',
    quote: 'Busy builder working by the stream!',
  },
  {
    id: 'badger',
    name: 'Badger',
    emoji: '🦡',
    color: '#474787',
    sound: 'Growl churr!',
    facts: ['Black and white striped face', 'Digs underground burrows', 'Brave and sturdy'],
    habitat: 'Underground Setts',
    funFact: 'Badger homes have bedrooms and nurseries passed down for generations! 🦡',
    quote: 'Digging cozy homes underground!',
  },
  {
    id: 'sloth',
    name: 'Sloth',
    emoji: '🦥',
    color: '#84817A',
    sound: 'Sigh yawn!',
    facts: ['Slowest animal on Earth', 'Hangs upside down', 'Smiles all day long'],
    habitat: 'Rainforest Canopy',
    funFact: 'Sloths move so peacefully and slowly that green moss grows on their fur! 🦥',
    quote: 'Taking it easy, slow and happy!',
  },
  {
    id: 'mouse',
    name: 'Mouse',
    emoji: '🐭',
    color: '#B2BEC3',
    sound: 'Squeak squeak!',
    facts: ['Cute pink round ears', 'Loves yummy cheese', 'Tiny scampering feet'],
    habitat: 'Barns & Meadows',
    funFact: 'Mice use their whiskers to feel the way in cozy tiny burrows! 🐭',
    quote: 'Squeak squeak, tiny and quick!',
  },
  {
    id: 'hamster',
    name: 'Hamster',
    emoji: '🐹',
    color: '#F0932B',
    sound: 'Squeak nibble!',
    facts: ['Stuffs cheeks with seeds', 'Runs on spinning wheels', 'Cute puffy cheeks'],
    habitat: 'Cozy Cages & Fields',
    funFact: 'Hamsters can store food in cheek pouches that stretch to their shoulders! 🐹',
    quote: 'Spinning on the wheel with joy!',
  },
  {
    id: 'rat',
    name: 'Rat',
    emoji: '🐀',
    color: '#636E72',
    sound: 'Chitter!',
    facts: ['Super smart learner', 'Long balancing tail', 'Curious and friendly'],
    habitat: 'City Parks & Nooks',
    funFact: 'Rats giggle and laugh when you gently tickle their tummies! 🐀',
    quote: 'Clever friend exploring everywhere!',
  },
  {
    id: 'camel',
    name: 'Camel',
    emoji: '🐪',
    color: '#D4A373',
    sound: 'Grumble!',
    facts: ['Hump stores energy', 'Walks on desert sand', 'Long friendly eyelashes'],
    habitat: 'Sandy Deserts',
    funFact: 'Camels have two sets of eyelashes to protect against blowing sand! 🐪',
    quote: 'Patient traveller across golden dunes!',
  },
  {
    id: 'two_hump_camel',
    name: 'Bactrian Camel',
    emoji: '🐫',
    color: '#CD6133',
    sound: 'Grunt!',
    facts: ['Two big furry humps', 'Withstands freezing winter', 'Gentle caravan friend'],
    habitat: 'Desert Valleys',
    funFact: 'Two humps store double the energy for long winter journeys! 🐫',
    quote: 'Two furry humps on golden sands!',
  },
  {
    id: 'llama',
    name: 'Llama',
    emoji: '🦙',
    color: '#E056FD',
    sound: 'Hum hum!',
    facts: ['Super fluffy wool', 'Long proud neck', 'From the Andes mountains'],
    habitat: 'Mountain Hills',
    funFact: 'Llamas hum softly to talk to their baby crias! 🦙',
    quote: 'Fluffy wool and a friendly hum!',
  },
  {
    id: 'goat',
    name: 'Goat',
    emoji: '🐐',
    color: '#A4B0BE',
    sound: 'Meh meh!',
    facts: ['Curious climber', 'Little chin beard', 'Loves jumping on hills'],
    habitat: 'Mountains & Farms',
    funFact: 'Goats have rectangular pupils giving them wide-angle vision! 🐐',
    quote: 'Hopping merrily over rocks and hills!',
  },
  {
    id: 'donkey',
    name: 'Donkey',
    emoji: '🫏',
    color: '#747D8C',
    sound: 'Hee haw!',
    facts: ['Long listening ears', 'Gentle patient helper', 'Loyal farm friend'],
    habitat: 'Farms & Countryside',
    funFact: 'Donkeys have amazing memory and remember friends for 25 years! 🫏',
    quote: 'Gentle helper with listening ears!',
  },
  {
    id: 'buffalo',
    name: 'Water Buffalo',
    emoji: '🐃',
    color: '#2C3A47',
    sound: 'Snort bellow!',
    facts: ['Curved wide horns', 'Loves cooling in mud puddles', 'Gentle strong giant'],
    habitat: 'Wetlands & Fields',
    funFact: 'Water buffalo love soaking in cool water ponds during hot afternoons! 🐃',
    quote: 'Peaceful giant cooling in the water!',
  },
  {
    id: 'dolphin',
    name: 'Dolphin',
    emoji: '🐬',
    color: '#2980B9',
    sound: 'Click whistle!',
    facts: ['Very smart & playful', 'Leaps out of water', 'Smiles all day long'],
    habitat: 'Blue Oceans',
    funFact: 'Dolphins have names for each other using special whistles! 🐬',
    quote: 'Jumping high through ocean waves!',
  },
  {
    id: 'whale',
    name: 'Whale',
    emoji: '🐳',
    color: '#1B9CFC',
    sound: 'Whoosh!',
    facts: ['Largest ocean creature', 'Spouts water fountain', 'Sings ocean songs'],
    habitat: 'Deep Oceans',
    funFact: 'Blue whales are bigger than three school buses put together! 🐳',
    quote: 'Singing gentle ocean lullabies!',
  },
  {
    id: 'blue_whale',
    name: 'Spouting Whale',
    emoji: '🐋',
    color: '#0A3D62',
    sound: 'Song whistle!',
    facts: ['Glides through deep blue seas', 'Huge graceful flukes', 'Gentle giant of the sea'],
    habitat: 'Open Oceans',
    funFact: 'Whales can hear each other singing across whole oceans! 🐋',
    quote: 'Soaring through the deep blue sea!',
  },
  {
    id: 'shark',
    name: 'Shark',
    emoji: '🦈',
    color: '#3867D6',
    sound: 'Swish swish!',
    facts: ['Triangle dorsal fin', 'Glides fast through water', 'Rows of shiny teeth'],
    habitat: 'Ocean Depths',
    funFact: 'Sharks have no bones; their skeleton is made of flexible cartilage! 🦈',
    quote: 'Gliding swift through ocean blue!',
  },
  {
    id: 'seal',
    name: 'Seal',
    emoji: '🦭',
    color: '#57606F',
    sound: 'Arf arf!',
    facts: ['Claps with flippers', 'Glides smoothly in sea', 'Whiskered smiley face'],
    habitat: 'Coastal Waters',
    funFact: 'Seals can sleep floating safely on water like little buoys! 🦭',
    quote: 'Clapping flippers with happy joy!',
  },
  {
    id: 'turtle',
    name: 'Turtle',
    emoji: '🐢',
    color: '#20BF6B',
    sound: 'Swish swish!',
    facts: ['Carries house on back', 'Slow and steady walker', 'Loves lettuce'],
    habitat: 'Ponds & Beaches',
    funFact: 'Turtles have lived on Earth since the time of dinosaurs! 🐢',
    quote: 'Slow and steady wins the race!',
  },
  {
    id: 'frog',
    name: 'Frog',
    emoji: '🐸',
    color: '#2ED573',
    sound: 'Ribbit ribbit!',
    facts: ['Super high hopper', 'Catches bugs with tongue', 'Loves lily pads'],
    habitat: 'Ponds & Marshes',
    funFact: 'Frogs absorb water through their skin without drinking! 🐸',
    quote: 'Hop hop from lily pad to lily pad!',
  },
  {
    id: 'crocodile',
    name: 'Crocodile',
    emoji: '🐊',
    color: '#10AC84',
    sound: 'Snap snap!',
    facts: ['Bumpy green scales', 'Swims with strong tail', 'Basks in warm sun'],
    habitat: 'Tropical Rivers',
    funFact: 'Crocodiles can see underwater with clear second eyelids like swimming goggles! 🐊',
    quote: 'Soaking up the warm river sunshine!',
  },
  {
    id: 'leopard',
    name: 'Leopard',
    emoji: '🐆',
    color: '#E67E22',
    sound: 'Growl purr!',
    facts: ['Beautiful rosette spots', 'Naps high up in trees', 'Super fast runner'],
    habitat: 'Forests & Grasslands',
    funFact: 'Leopards are champion tree climbers and can pull snacks into high branches! 🐆',
    quote: 'Spotted beauty running fast and free!',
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

            {/* Spotlight Target Card (for locked animals) */}
            {targetItem ? (
              <View style={styles.alertSpotlightCard}>
                <View style={styles.alertSpotlightHeader}>
                  <View style={styles.alertSpotlightBadgePill}>
                    <Text style={styles.alertSpotlightBadge}>🎯 PEHLE YEH ANIMAL SIKHO</Text>
                  </View>
                </View>

                <View style={styles.alertSpotlightContent}>
                  <View
                    style={[
                      styles.alertSpotlightCircle,
                      { backgroundColor: targetItem.color || '#E67E22' },
                    ]}
                  >
                    <Text style={styles.alertSpotlightEmoji}>{targetItem.emoji || '🐾'}</Text>
                  </View>

                  <View style={styles.alertSpotlightDetails}>
                    <Text style={styles.alertSpotlightWord}>{targetItem.name}</Text>
                    {targetItem.sound ? (
                      <Text style={styles.alertSpotlightHindi}>{targetItem.sound}</Text>
                    ) : targetItem.habitat ? (
                      <Text style={styles.alertSpotlightHindi}>{targetItem.habitat}</Text>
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
const CompletionCard = ({ learnedAnimals, totalAnimals, onReset, onExit, speakAnimal }) => {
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
        <Text style={styles.completionTitle}>Animals Mastered!</Text>
        <Text style={styles.completionSubtitle}>
          You learned all {totalAnimals} wonderful animals!
        </Text>

        <View style={styles.completionStats}>
          <View style={styles.completionStat}>
            <Text style={styles.completionStatNumber}>{learnedAnimals.length}</Text>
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

        <View style={styles.completionAnimalsGrid}>
          {ANIMALS.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.completionAnimalItem, { backgroundColor: item.color }]}
              onPress={() => speakAnimal(item)}
              activeOpacity={0.75}
            >
              <Text style={styles.completionAnimalEmoji}>{item.emoji}</Text>
              <Text style={styles.completionAnimalText}>{item.name}</Text>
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
              <MaterialIcons name="arrow-back" size={22} color="#FFFFFF" />
              <Text style={styles.completionButtonText}>Exit</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

// ========== INTERACTIVE ANIMAL CARD ==========
const InteractiveAnimalCard = memo(
  ({ item, index, onPress, onSpeak, isSelected, isCompleted, isNextTarget, cardWidth, cardHeight }) => {
    const floatAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const nameFontSize = Math.max(12.5, Math.round(cardWidth * 0.14));
    const emojiFontSize = Math.round(cardWidth * 0.28);
    const cameoSize = Math.round(cardWidth * 0.46);
    const soundFontSize = Math.max(8.5, Math.round(cardWidth * 0.084));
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
              styles.animalCardContainer,
              {
                backgroundColor: item.color,
                borderColor: cardBorderColor,
                borderWidth: cardBorderWidth,
                paddingVertical: Math.round(cardHeight * 0.055),
              },
              isSelected && styles.cardSelected,
            ]}
          >
            <LinearGradient
              colors={['rgba(255,255,255,0.28)', item.color, 'rgba(0,0,0,0.16)']}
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

            {/* Sound White Pill */}
            <View style={styles.wordPill}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={[styles.cardSound, { color: '#1E293B', fontSize: soundFontSize }]}
              >
                {item.sound}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
);

// ========== ANIMAL POPUP MODAL ==========
const AnimalDetailModal = memo(({ visible, item, isRead, onClose, onSpeak, onPrevious, onNext, isLast }) => {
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
          <View style={[styles.modalCard, { backgroundColor: item.color }]}>
            <LinearGradient
              colors={[item.color, 'rgba(0,0,0,0.38)']}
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
                {isRead ? '✅ Read & Saved!' : '🐾 Animal Friend!'}
              </Text>
            </View>

            <View style={styles.modalAnimalCircle}>
              <Text style={styles.modalEmoji}>{item.emoji}</Text>
            </View>

            <Text style={styles.modalTitle}>{item.name}</Text>
            <View style={styles.modalSoundPill}>
              <MaterialIcons name="campaign" size={16} color="#FFD866" />
              <Text style={styles.modalSoundText}>Says: "{item.sound}"</Text>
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
                <Text style={styles.modalHearButtonText}>Sound</Text>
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

// ========== MAIN ANIMALS SCREEN ==========
const AnimalsScreen = ({ navigation }) => {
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
  const [learnedAnimals, setLearnedAnimals] = useState([]);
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

  const speakAnimal = useCallback(
    item => {
      if (!item) return;
      stopAllSpeech();
      if (SoundHelper.speakAnimal) {
        SoundHelper.speakAnimal(item, voiceLang);
      } else {
        speakText(`${item.name}! ${item.name} says ${item.sound}! ${item.facts.slice(0, 2).join(', ')}!`);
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
            const savedLearned = Array.isArray(data.learnedAnimals) ? data.learnedAnimals : [];
            const savedIndex = typeof data.currentTargetIndex === 'number' ? data.currentTargetIndex : 0;
            if (savedLearned.length > 0) {
              setLearnedAnimals(savedLearned);
            }
            if (savedIndex > 0 && savedIndex < ANIMALS.length) {
              setCurrentTargetIndex(savedIndex);
              setSelectedItem(ANIMALS[savedIndex]);
              setTimeout(() => {
                ensureRowVisible(savedIndex);
              }, 50);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load animals progress:', err);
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
          learnedAnimals: updatedLearned,
          currentTargetIndex: updatedIndex,
          lastUpdated: Date.now(),
        });
      } catch (err) {
        console.warn('Failed to save animals progress:', err);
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

  const currentTarget = ANIMALS[currentTargetIndex] || ANIMALS[0];

  const handleAnimalPress = useCallback(
    (item, index) => {
      // Instant card open - Zero delay, all cards unlocked!
      setSelectedItem(item);
      setModalItem(item);
      setModalVisible(true);

      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(15);
        } catch (e) {}
        speakAnimal(item);
      });

      const updatedLearned = learnedAnimals.includes(item.id)
        ? learnedAnimals
        : [...learnedAnimals, item.id];
      setLearnedAnimals(updatedLearned);
      saveProgress(updatedLearned, Math.max(currentTargetIndex, index + 1));
    },
    [learnedAnimals, currentTargetIndex, saveProgress, speakAnimal]
  );

  const handleNextAnimal = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    const activeItem = modalItem || ANIMALS[currentTargetIndex];
    let updatedLearned = learnedAnimals;
    if (activeItem && !learnedAnimals.includes(activeItem.id)) {
      updatedLearned = [...learnedAnimals, activeItem.id];
      setLearnedAnimals(updatedLearned);
    }

    const currentIndex = ANIMALS.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    if (validCurrentIndex < ANIMALS.length - 1) {
      const nextIndex = validCurrentIndex + 1;
      const nextItem = ANIMALS[nextIndex];
      const newTargetIndex = Math.max(currentTargetIndex, nextIndex);
      setCurrentTargetIndex(newTargetIndex);
      setSelectedItem(nextItem);
      setModalItem(nextItem);
      Vibration.vibrate(12);

      // Auto mark next animal as read & store
      const nextLearned = updatedLearned.includes(nextItem.id)
        ? updatedLearned
        : [...updatedLearned, nextItem.id];
      setLearnedAnimals(nextLearned);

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
          speakAnimal(nextItem);
        }, 40);
      }
    } else {
      saveProgress(updatedLearned, validCurrentIndex);
      setModalVisible(false);
      if (updatedLearned.length >= ANIMALS.length) {
        setIsAllCompleted(true);
        Vibration.vibrate([100, 100, 200]);
        speechTimeoutRef.current = setTimeout(() => {
          speakText(`Yay! You read and stored all ${ANIMALS.length} animals! Super star!`);
        }, 50);
      }
    }
  }, [currentTargetIndex, ensureRowVisible, learnedAnimals, modalItem, saveProgress, speakAnimal, speakText, stopAllSpeech]);

  const handlePreviousAnimal = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    Vibration.vibrate(10);

    const activeItem = modalItem || ANIMALS[currentTargetIndex];
    const currentIndex = ANIMALS.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    let prevIndex = validCurrentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = ANIMALS.length - 1;
    }

    const prevItem = ANIMALS[prevIndex];
    setSelectedItem(prevItem);
    setModalItem(prevItem);

    requestAnimationFrame(() => {
      ensureRowVisible(prevIndex);
    });

    if (prevItem) {
      speechTimeoutRef.current = setTimeout(() => {
        speakAnimal(prevItem);
      }, 40);
    }
  }, [currentTargetIndex, ensureRowVisible, modalItem, speakAnimal, stopAllSpeech]);

  const handleReset = useCallback(() => {
    Alert.alert(
      '🔄 Reset Progress?',
      'Do you want to reset all read animals and start fresh?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            stopAllSpeech();
            setLearnedAnimals([]);
            setCurrentTargetIndex(0);
            setSelectedItem(null);
            setModalItem(null);
            setModalVisible(false);
            setIsAllCompleted(false);
            try {
              await safeStorage.removeItem(STORAGE_KEY);
            } catch (e) {}
            flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
            speakText('Progress reset! Tap glowing Lion to start reading!');
          },
        },
      ],
    );
  }, [stopAllSpeech, speakText]);

  const renderItem = useCallback(
    ({ item, index }) => {
      const isCompleted = learnedAnimals.includes(item.id);
      const isNextTarget = index === currentTargetIndex && !isCompleted;

      return (
        <InteractiveAnimalCard
          item={item}
          index={index}
          onPress={handleAnimalPress}
          onSpeak={speakAnimal}
          isSelected={selectedItem?.id === item.id}
          isCompleted={isCompleted}
          isNextTarget={isNextTarget}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
        />
      );
    },
    [cardHeight, cardWidth, currentTargetIndex, handleAnimalPress, speakAnimal, learnedAnimals, selectedItem?.id],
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
          <FadeSlideIn duration={170} offsetY={-6}>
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
                <AnimatedPressable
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
                </AnimatedPressable>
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
                  You learned all {ANIMALS.length} animals!
                </Text>
              </View>
              <View style={styles.headerStatsRow}>
                <View style={styles.headerStatItem}>
                  <Text style={styles.headerStatIcon}>🦁</Text>
                  <Text style={styles.headerStatText}>52 Animals</Text>
                </View>
                <View style={styles.headerStatDivider} />
                <View style={styles.headerStatItem}>
                  <Text style={styles.headerStatIcon}>⭐</Text>
                  <Text style={styles.headerStatText}>{ANIMALS.length} Learned</Text>
                </View>
                <View style={styles.headerStatDivider} />
                <View style={styles.headerStatItem}>
                  <Text style={styles.headerStatIcon}>🏆</Text>
                  <Text style={styles.headerStatText}>Mastered!</Text>
                </View>
              </View>
            </LinearGradient>
          </FadeSlideIn>
          <CompletionCard
            learnedAnimals={learnedAnimals}
            totalAnimals={ANIMALS.length}
            onReset={handleReset}
            onExit={handleBack}
            speakAnimal={speakAnimal}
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
        <FadeSlideIn duration={170} offsetY={-6}>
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
              <AnimatedPressable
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
              </AnimatedPressable>

              <View style={styles.headerRightActions}>
                <AnimatedPressable
                  style={styles.restartPill}
                  onPress={toggleVoiceLanguage}
                  activeOpacity={0.8}
                  accessibilityLabel="Toggle voice language"
                >
                  <Text style={{ fontSize: Math.round(12 * scale) }}>🌐</Text>
                  <Text style={[styles.restartPillText, { fontSize: Math.round(11 * scale) }]}>
                    {voiceLang.toUpperCase()}
                  </Text>
                </AnimatedPressable>

                <View>
                  <AnimatedPressable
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
                  </AnimatedPressable>
                </View>

                <AnimatedPressable
                  style={styles.restartPill}
                  onPress={handleReset}
                  activeOpacity={0.8}
                  accessibilityLabel="Reset progress"
                >
                  <MaterialIcons name="refresh" size={Math.round(16 * scale)} color="#FFFFFF" />
                  <Text style={[styles.restartPillText, { fontSize: Math.round(11 * scale) }]}>
                    Reset
                  </Text>
                </AnimatedPressable>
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
                  🦁 Nursery Animals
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
                Explore 52 Cute & Fun Animals!
              </Text>
            </View>

            {/* Header Stats Strip */}
            <View style={styles.headerStatsRow}>
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🦁</Text>
                <Text style={styles.headerStatText}>52 Animals</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>⭐</Text>
                <Text style={styles.headerStatText}>{learnedAnimals.length} Learned</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🎯</Text>
                <Text style={styles.headerStatText}>
                  {ANIMALS.length - learnedAnimals.length} Left
                </Text>
              </View>
            </View>
          </LinearGradient>
        </FadeSlideIn>

        {/* Kid-Friendly Learning & Storage Progress Banner */}
        <View style={[styles.progressCard, { marginHorizontal: horizontalPadding }]}>
          <View style={styles.progressTopRow}>
            <View style={styles.progressLabelWrap}>
              <Text style={styles.progressHeading}>
                🦁 Animals Read & Stored
              </Text>
              <Text style={styles.progressSubheading}>
                {learnedAnimals.length === ANIMALS.length
                  ? '🎉 All 52 animals mastered!'
                  : `${learnedAnimals.length} of ${ANIMALS.length} read • ${ANIMALS.length - learnedAnimals.length} remaining`}
              </Text>
            </View>
            <View
              style={[
                styles.percentBadge,
                { backgroundColor: learnedAnimals.length === ANIMALS.length ? '#2ED573' : '#FF6B6B' },
              ]}
            >
              <Text style={styles.percentBadgeText}>
                {Math.round((learnedAnimals.length / ANIMALS.length) * 100)}%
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
                    learnedAnimals.length > 0 ? 5 : 0,
                    Math.round((learnedAnimals.length / ANIMALS.length) * 100),
                  )}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* Animals Grid with Performance Optimization */}
        <FlatList
          ref={flatListRef}
          data={ANIMALS}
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
          extraData={`${learnedAnimals.length}-${currentTargetIndex}-${selectedItem?.id || ''}`}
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
                    <Text style={{ color: '#EF4444' }}>A</Text>
                    <Text style={{ color: '#F97316' }}>n</Text>
                    <Text style={{ color: '#EAB308' }}>i</Text>
                    <Text style={{ color: '#22C55E' }}>m</Text>
                    <Text style={{ color: '#3B82F6' }}>a</Text>
                    <Text style={{ color: '#8B5CF6' }}>l</Text>
                    <Text style={{ color: '#EC4899' }}>s</Text>
                  </Text>
                  <Text style={styles.screenFooterSubtitle}>with Fun!</Text>
                </View>
                <Text style={styles.screenFooterIconRight}>🦁</Text>
              </LinearGradient>
            </View>
          }
        />

        {/* POPUP MODAL WITH NEXT BUTTON */}
        <AnimalDetailModal
          visible={modalVisible}
          item={modalItem || ANIMALS[currentTargetIndex]}
          isRead={learnedAnimals.includes((modalItem || ANIMALS[currentTargetIndex])?.id)}
          onClose={handleModalClose}
          onSpeak={speakAnimal}
          onPrevious={handlePreviousAnimal}
          onNext={handleNextAnimal}
          isLast={currentTargetIndex >= ANIMALS.length - 1}
        />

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
  animalCardContainer: {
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
  cardSound: {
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
  completionAnimalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 14,
    gap: 6,
    maxHeight: 180,
  },
  completionAnimalItem: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    alignItems: 'center',
    minWidth: 42,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  completionAnimalEmoji: {
    fontSize: 14,
  },
  completionAnimalText: {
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
  modalAnimalCircle: {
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
  modalSoundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
    marginBottom: 10,
  },
  modalSoundText: {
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

  // Locked Card Badge
  lockedBadgeSmall: {
    position: 'absolute',
    top: 5,
    left: 5,
    zIndex: 2,
    backgroundColor: 'rgba(0,0,0,0.32)',
    borderRadius: 10,
    padding: 3,
  },

  // Modern Alert Modal Styles (Nursery Home Pastel Theme)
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

export default AnimalsScreen;