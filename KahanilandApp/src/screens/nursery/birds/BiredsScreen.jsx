// src/screens/nursery/birds/BiredsScreen.jsx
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

const STORAGE_KEY = '@kahaniland_birds_progress';
const MONKEY_MASCOT = require('../../../assets/redesign/hero_class1_monkey.png');

const GridSeparator = () => <View style={styles.gridSeparator} />;

// ========== NURSERY BIRDS DATA (52 COLORFUL BIRDS) ==========
const BIRDS = [
  {
    id: 'parrot',
    name: 'Parrot',
    emoji: '🦜',
    color: '#00B894',
    sound: 'Squawk squawk!',
    facts: ['Can mimic human words', 'Bright emerald feathers', 'Eats seeds & fruits'],
    habitat: 'Tropical Forests',
    funFact: 'Parrots can mimic human voices and say Hello! 🦜',
    quote: 'Hello friend, I can talk like you!',
  },
  {
    id: 'owl',
    name: 'Owl',
    emoji: '🦉',
    color: '#45B7D1',
    sound: 'Hoot hoot!',
    facts: ['Turns head almost all around', 'Stays awake at night', 'Super big round eyes'],
    habitat: 'Quiet Woods',
    funFact: 'Owls can rotate their heads 270 degrees! 🦉',
    quote: 'Wise eyes seeing through the dark!',
  },
  {
    id: 'peacock',
    name: 'Peacock',
    emoji: '🦚',
    color: '#6C5CE7',
    sound: 'May-awe!',
    facts: ['Royal dancing feathers', 'Dances when it rains', 'National bird of India'],
    habitat: 'Royal Gardens',
    funFact: 'Peacocks spread feathers like a royal rainbow fan! 🦚',
    quote: 'Spreading colors like a royal fan!',
  },
  {
    id: 'penguin',
    name: 'Penguin',
    emoji: '🐧',
    color: '#2D3436',
    sound: 'Honk honk!',
    facts: ['Cannot fly in air but swims fast', 'Cute waddling walk', 'Loves snow and ice'],
    habitat: 'Antarctic Shores',
    funFact: 'Penguins are championship fast swimmers! 🐧',
    quote: 'Waddle waddle, let us slide on ice!',
  },
  {
    id: 'flamingo',
    name: 'Flamingo',
    emoji: '🦩',
    color: '#E84393',
    sound: 'Kaa-hank!',
    facts: ['Pretty pink feathers', 'Stands on one leg', 'Loves shallow lakes'],
    habitat: 'Calm Lagoons',
    funFact: 'Flamingos balance on one leg even while sleeping! 🦩',
    quote: 'Graceful in pink and standing tall!',
  },
  {
    id: 'sparrow',
    name: 'Sparrow',
    emoji: '🐦',
    color: '#D35400',
    sound: 'Chirp chirp!',
    facts: ['Tiny sweet bird', 'Eats breadcrumbs & seeds', 'Hops cheerfully'],
    habitat: 'Backyard Gardens',
    funFact: 'Sparrows take dust baths to keep feathers clean! 🐦',
    quote: 'Chirping cheerful songs every morning!',
  },
  {
    id: 'duck',
    name: 'Duck',
    emoji: '🦆',
    color: '#00CEC9',
    sound: 'Quack quack!',
    facts: ['Webbed feet for swimming', 'Paddles in cool ponds', 'Waterproof feathers'],
    habitat: 'Ponds & Lakes',
    funFact: 'Duck feathers are waterproof and never get soaked! 🦆',
    quote: 'Quack quack, swimming in the pond!',
  },
  {
    id: 'rooster',
    name: 'Rooster',
    emoji: '🐓',
    color: '#FF4757',
    sound: 'Cock-a-doodle-doo!',
    facts: ['Wakes up the whole farm', 'Bright red comb on head', 'Proud morning call'],
    habitat: 'Sunny Farms',
    funFact: 'Roosters crow early to greet the golden sunrise! 🐓',
    quote: 'Cock-a-doodle-doo, good morning world!',
  },
  {
    id: 'hen',
    name: 'Hen',
    emoji: '🐔',
    color: '#CD6155',
    sound: 'Cluck cluck!',
    facts: ['Cares for fluffy chicks', 'Lays fresh nutritious eggs', 'Scratches farm soil'],
    habitat: 'Cozy Farm Yard',
    funFact: 'Mother hens talk softly to their eggs before they hatch! 🐔',
    quote: 'Cluck cluck, keeping cozy chicks warm!',
  },
  {
    id: 'baby_chick',
    name: 'Baby Chick',
    emoji: '🐤',
    color: '#FFD32A',
    sound: 'Peep peep!',
    facts: ['Fluffy golden baby bird', 'Follows mother hen', 'Eats tiny golden grain'],
    habitat: 'Farm Yard',
    funFact: 'Baby chicks chirp softly to tell mommy they are happy! 🐤',
    quote: 'Peep peep, tiny yellow sunshine!',
  },
  {
    id: 'hatching_chick',
    name: 'Hatching Chick',
    emoji: '🐣',
    color: '#FFA502',
    sound: 'Crack peep!',
    facts: ['Pecks out of eggshell', 'Tiny and brand new', 'Opens curious eyes'],
    habitat: 'Cozy Nest',
    funFact: 'Chicks have a special egg tooth on their beak to hatch out! 🐣',
    quote: 'Hello big bright world!',
  },
  {
    id: 'little_chick',
    name: 'Little Chick',
    emoji: '🐥',
    color: '#F9CA24',
    sound: 'Cheep cheep!',
    facts: ['Flaps tiny wings', 'Hops on green grass', 'Friendly farm baby'],
    habitat: 'Sunny Barn',
    funFact: 'Chicks learn to recognize their mommy within minutes of hatching! 🐥',
    quote: 'Cheep cheep, hopping in the sunshine!',
  },
  {
    id: 'swan',
    name: 'Swan',
    emoji: '🦢',
    color: '#0984E3',
    sound: 'Trumpet!',
    facts: ['Graceful curved neck', 'Glides over calm waters', 'Pure white feathers'],
    habitat: 'Calm Lakes',
    funFact: 'Swans mate for life and are very loving to their babies! 🦢',
    quote: 'Pure grace gliding on the lake!',
  },
  {
    id: 'dove',
    name: 'Dove',
    emoji: '🕊️',
    color: '#74B9FF',
    sound: 'Coo coo!',
    facts: ['Brings message of peace', 'Gentle and soft', 'Pure sweet bird'],
    habitat: 'Parks & Trees',
    funFact: 'Doves have symbolized peace and gentle love for centuries! 🕊️',
    quote: 'Bringing peace and gentle love!',
  },
  {
    id: 'eagle',
    name: 'Eagle',
    emoji: '🦅',
    color: '#8D6E63',
    sound: 'Screeech!',
    facts: ['Flies super high in the sky', 'Sharp eyesight', 'Strong golden wings'],
    habitat: 'High Mountains',
    funFact: 'Eagles can spot a tiny mouse from two miles up in the clouds! 🦅',
    quote: 'Soaring highest above the clouds!',
  },
  {
    id: 'crow',
    name: 'Crow',
    emoji: '🐦‍⬛',
    color: '#34495E',
    sound: 'Caw caw!',
    facts: ['Clever problem solver', 'Glossy black feathers', 'Curious and friendly'],
    habitat: 'Trees & Rooftops',
    funFact: 'Crows can remember faces and solve clever water puzzles! 🐦‍⬛',
    quote: 'Caw caw, clever friend watching high!',
  },
  {
    id: 'goose',
    name: 'Goose',
    emoji: '🪿',
    color: '#A4B0BE',
    sound: 'Honk honk!',
    facts: ['Flies in V formation', 'Loyal flock protector', 'Loves grazing grass'],
    habitat: 'Ponds & Meadows',
    funFact: 'Flying in a V helps geese fly 70% further by helping each other! 🪿',
    quote: 'Honk honk, flying together with friends!',
  },
  {
    id: 'turkey',
    name: 'Turkey',
    emoji: '🦃',
    color: '#B33939',
    sound: 'Gobble gobble!',
    facts: ['Fan-like tail feathers', 'Colorful throat wattle', 'Proud farm trotter'],
    habitat: 'Farm Country',
    funFact: 'A turkey wattle changes color depending on its mood! 🦃',
    quote: 'Gobble gobble, strutting proudly!',
  },
  {
    id: 'dodo',
    name: 'Dodo',
    emoji: '🦤',
    color: '#718093',
    sound: 'Coo cluck!',
    facts: ['Famous gentle bird', 'Lived on tropical island', 'Plump friendly waddler'],
    habitat: 'Mauritius Island',
    funFact: 'Dodos were friendly birds that loved eating fallen island fruits! 🦤',
    quote: 'Gentle friend from island history!',
  },
  {
    id: 'hummingbird',
    name: 'Hummingbird',
    emoji: '🌺',
    color: '#FF6F91',
    sound: 'Buzz hum!',
    facts: ['Smallest bird on Earth', 'Flies backward and hovers', 'Drinks sweet nectar'],
    habitat: 'Flower Gardens',
    funFact: 'Hummingbird wings flap up to 80 times per second! 🌺',
    quote: 'Tiny fluttering jewel of the garden!',
  },
  {
    id: 'toucan',
    name: 'Toucan',
    emoji: '🦜',
    color: '#FFA502',
    sound: 'Croak croak!',
    facts: ['Giant rainbow colored bill', 'Hops between branches', 'Loves tropical fruits'],
    habitat: 'Rainforest Canopies',
    funFact: 'The toucan beak is super light because it is full of tiny air pockets! 🦜',
    quote: 'Big bright bill bringing rainforest joy!',
  },
  {
    id: 'ostrich',
    name: 'Ostrich',
    emoji: '🦤',
    color: '#57606F',
    sound: 'Boom boom!',
    facts: ['Largest bird in the world', 'Fastest runner on two legs', 'Huge friendly eyes'],
    habitat: 'African Plains',
    funFact: 'An ostrich can run faster than a racehorse! 🦤',
    quote: 'Running fast with long strong legs!',
  },
  {
    id: 'seagull',
    name: 'Seagull',
    emoji: '🌊',
    color: '#70A1FF',
    sound: 'Squawk squawk!',
    facts: ['Glides on sea breezes', 'Loves sandy beaches', 'Sharp white wings'],
    habitat: 'Ocean Coasts',
    funFact: 'Seagulls can drink both fresh water and salty seawater safely! 🌊',
    quote: 'Gliding free above ocean waves!',
  },
  {
    id: 'pelican',
    name: 'Pelican',
    emoji: '🐟',
    color: '#7BED9F',
    sound: 'Clack clack!',
    facts: ['Giant scoop pouch beak', 'Dives into water for fish', 'Calm lake swimmer'],
    habitat: 'Lakes & Sea Bays',
    funFact: 'A pelican pouch can hold up to 3 gallons of water! 🐟',
    quote: 'Big pouch ready to scoop little fish!',
  },
  {
    id: 'bluejay',
    name: 'Blue Jay',
    emoji: '🪶',
    color: '#1E90FF',
    sound: 'Jay jay!',
    facts: ['Brilliant blue crest', 'Very smart & chatty', 'Loves crunchy acorns'],
    habitat: 'Oak Woodlands',
    funFact: 'Blue Jays mimic hawk calls to see who is hiding nearby! 🪶',
    quote: 'Bright blue feathers singing in the breeze!',
  },
  {
    id: 'robin',
    name: 'Robin',
    emoji: '🪺',
    color: '#FF6348',
    sound: 'Cheerily cheer-up!',
    facts: ['Bright red orange chest', 'First singer of spring', 'Loves digging worms'],
    habitat: 'Green Lawns',
    funFact: 'Hearing a robin sing is the classic sign that spring has arrived! 🪺',
    quote: 'Singing sweet songs as spring blooms!',
  },
  {
    id: 'canary',
    name: 'Canary',
    emoji: '🐥',
    color: '#FFD32A',
    sound: 'Tweet tweet!',
    facts: ['Bright sunshine yellow', 'Sweet melodies and songs', 'Tiny and cheerful'],
    habitat: 'Sunny Gardens',
    funFact: 'Canaries love to sing when happy music plays! 🐥',
    quote: 'Golden sunshine singing sweet songs!',
  },
  {
    id: 'stork',
    name: 'Stork',
    emoji: '🪽',
    color: '#CED6E0',
    sound: 'Clatter clatter!',
    facts: ['Long slender legs', 'Builds nests on chimney tops', 'Gentle long bill'],
    habitat: 'Wetlands & Villages',
    funFact: 'Storks make rhythmic clattering sounds with their beaks instead of singing! 🪽',
    quote: 'Tall and gentle standing by the lake!',
  },
  {
    id: 'falcon',
    name: 'Falcon',
    emoji: '🦅',
    color: '#535C68',
    sound: 'Kee-kee!',
    facts: ['Fastest animal alive', 'Super sharp eyesight', 'Aerodynamic pointed wings'],
    habitat: 'Open Skies',
    funFact: 'Peregrine falcons dive at over 200 miles per hour! 🦅',
    quote: 'Fastest diver soaring through the sky!',
  },
  {
    id: 'magpie',
    name: 'Magpie',
    emoji: '🪶',
    color: '#2C3A47',
    sound: 'Chack chack!',
    facts: ['Bold black and white', 'Loves curious shiny objects', 'Super smart brain'],
    habitat: 'Parks & Meadows',
    funFact: 'Magpies can recognize themselves in a mirror! 🪶',
    quote: 'Curious friend looking for shiny wonders!',
  },
  {
    id: 'kiwi',
    name: 'Kiwi',
    emoji: '🥝',
    color: '#84817A',
    sound: 'Whee-hee!',
    facts: ['Tiny fuzzy round bird', 'Cannot fly, stays on ground', 'From New Zealand'],
    habitat: 'Forest Floors',
    funFact: 'Kiwis have their nostrils right at the tip of their long beak! 🥝',
    quote: 'Cute and fuzzy walking softly on moss!',
  },
  {
    id: 'cuckoo',
    name: 'Cuckoo',
    emoji: '⏰',
    color: '#40407A',
    sound: 'Cuckoo cuckoo!',
    facts: ['Famous echoing voice', 'Hides high in tree canopies', 'Clock tower song'],
    habitat: 'Woodlands',
    funFact: 'The cuckoo clock was inspired by this bird musical two-tone song! ⏰',
    quote: 'Cuckoo cuckoo, ringing like a merry clock!',
  },
  {
    id: 'pigeon',
    name: 'Pigeon',
    emoji: '🐦',
    color: '#706FD3',
    sound: 'Roo-coo!',
    facts: ['Gentle city friend', 'Always finds way back home', 'Soft gray feathers'],
    habitat: 'Parks & Town Squares',
    funFact: 'Pigeons have great compass senses and can find home from 1000 miles! 🐦',
    quote: 'Roo-coo, gentle friend on the window sill!',
  },
  {
    id: 'heron',
    name: 'Heron',
    emoji: '🌊',
    color: '#33D9B2',
    sound: 'Kraak!',
    facts: ['Tall patient fisher', 'Long graceful neck', 'Stands frozen still in water'],
    habitat: 'Rivers & Swamps',
    funFact: 'Herons can stay as still as a statue waiting for fish to swim by! 🌊',
    quote: 'Still and graceful watching the silver river!',
  },
  {
    id: 'crane',
    name: 'Crane',
    emoji: '🪽',
    color: '#48DBFB',
    sound: 'Whooper!',
    facts: ['Tall graceful dancer', 'Leaps in mating dance', 'Long slender legs'],
    habitat: 'Marshlands',
    funFact: 'Paper cranes are folded across the world as symbols of peace and hope! 🪽',
    quote: 'Dancing gracefully in the shallow lake!',
  },
  {
    id: 'swallow',
    name: 'Barn Swallow',
    emoji: '🐦',
    color: '#1B1464',
    sound: 'Twitter chirp!',
    facts: ['Forked tail feathers', 'Flies like an acrobat', 'Builds mud cup nests'],
    habitat: 'Barns & Open Skies',
    funFact: 'Swallows can drink water while flying low over rivers! 🐦',
    quote: 'Zooming and swooping through the blue sky!',
  },
  {
    id: 'woodpecker',
    name: 'Woodpecker',
    emoji: '🐦‍⬛',
    color: '#E17055',
    sound: 'Tap tap tap!',
    facts: ['Taps tree trunks with strong beak', 'Eats wood insects', 'Fast drumming'],
    habitat: 'Tall Woodlands',
    funFact: 'Woodpeckers can peck 20 times every single second! 🐦‍⬛',
    quote: 'Tap tap drumming on the trees!',
  },
  {
    id: 'kingfisher',
    name: 'Kingfisher',
    emoji: '🪶',
    color: '#2ED573',
    sound: 'Pip pip!',
    facts: ['Brilliant blue feathers', 'Dives like an arrow', 'Catches shiny little fish'],
    habitat: 'Riverbanks & Streams',
    funFact: 'Kingfishers dive at lightning speed without making a splash! 🪶',
    quote: 'Diving quick like a blue arrow!',
  },
  {
    id: 'goldfinch',
    name: 'Goldfinch',
    emoji: '🐥',
    color: '#FFC048',
    sound: 'Po-tato-chip!',
    facts: ['Bright golden yellow body', 'Black velvet cap', 'Loves sunflower seeds'],
    habitat: 'Meadows & Gardens',
    funFact: 'Goldfinches love eating seeds from fluffy garden thistles! 🐥',
    quote: 'Golden yellow singing on the fence!',
  },
  {
    id: 'partridge',
    name: 'Partridge',
    emoji: '🪺',
    color: '#B8860B',
    sound: 'Chuk-chuk!',
    facts: ['Round plump gamebird', 'Nests safely on the ground', 'Famous in holiday songs'],
    habitat: 'Grassy Hills',
    funFact: 'A partridge in a pear tree is the famous first gift of Christmas! 🪺',
    quote: 'Pecking seeds peacefully in the field!',
  },
  {
    id: 'quail',
    name: 'Quail',
    emoji: '🪺',
    color: '#8D6E63',
    sound: 'Bob-white!',
    facts: ['Cute feathery head plume', 'Huddles with family', 'Tiny speckled eggs'],
    habitat: 'Brushlands',
    funFact: 'Quail chicks follow their parents in single file lines! 🪺',
    quote: 'Cute topknot nodding as I walk!',
  },
  {
    id: 'puffin',
    name: 'Puffin',
    emoji: '🐧',
    color: '#2C3A47',
    sound: 'Growl arrr!',
    facts: ['Rainbow colored beak', 'Clown of the sea', 'Burrows on grassy cliffs'],
    habitat: 'Ocean Cliffs',
    funFact: 'Puffins can hold up to 10 little fish in their beak at once! 🐧',
    quote: 'Clown of the sea flapping over waves!',
  },
  {
    id: 'albatross',
    name: 'Albatross',
    emoji: '🌊',
    color: '#00CEC9',
    sound: 'Honk squawk!',
    facts: ['Widest wingspan on Earth', 'Glides for hours without flapping', 'Ocean wanderer'],
    habitat: 'Open Oceans',
    funFact: 'An albatross can fly around the entire world in just 46 days! 🌊',
    quote: 'Giant wings gliding on ocean winds!',
  },
  {
    id: 'vulture',
    name: 'Vulture',
    emoji: '🦅',
    color: '#576574',
    sound: 'Hiss grunt!',
    facts: ['Nature cleaning crew', 'Soars on warm thermal winds', 'Super strong stomach'],
    habitat: 'Open Savannahs',
    funFact: 'Vultures clean up nature and stop diseases from spreading! 🦅',
    quote: 'Soaring high on the warm breeze!',
  },
  {
    id: 'hawk',
    name: 'Hawk',
    emoji: '🦅',
    color: '#8B4513',
    sound: 'Kreee!',
    facts: ['Sharp curved talons', 'Perches high on tree branches', 'Keen watchful eyes'],
    habitat: 'Forests & Hills',
    funFact: 'Hawks have telescopic vision that can spot tiny movements in tall grass! 🦅',
    quote: 'Sharp eyes watching the green forest!',
  },
  {
    id: 'raven',
    name: 'Raven',
    emoji: '🐦‍⬛',
    color: '#1E272E',
    sound: 'Croak gronk!',
    facts: ['Largest crow family member', 'Loves playing in the wind', 'Can mimic noises'],
    habitat: 'Mountains & Forests',
    funFact: 'Ravens do mid-air somersaults just for fun! 🐦‍⬛',
    quote: 'Wise black bird tumbling in the breeze!',
  },
  {
    id: 'nightjar',
    name: 'Nightjar',
    emoji: '🦉',
    color: '#485460',
    sound: 'Churr churr!',
    facts: ['Flies in twilight glow', 'Camouflaged like tree bark', 'Catches night moths'],
    habitat: 'Quiet Woods',
    funFact: 'Nightjars look like tree branches when resting in daytime! 🦉',
    quote: 'Singing gentle churs at sunset!',
  },
  {
    id: 'cardinal',
    name: 'Red Cardinal',
    emoji: '🐦',
    color: '#EA2027',
    sound: 'Cheer cheer!',
    facts: ['Brilliant crimson body', 'Crest on top of head', 'Bright red winter beauty'],
    habitat: 'Snowy Backyards',
    funFact: 'Cardinals stay bright ruby red even in white winter snow! 🐦',
    quote: 'Red jewel singing in snowy trees!',
  },
  {
    id: 'macaw',
    name: 'Macaw',
    emoji: '🦜',
    color: '#0652DD',
    sound: 'Rraaww!',
    facts: ['Giant blue and gold parrot', 'Long streaming tail', 'Loves rainforest nuts'],
    habitat: 'Amazon Rainforest',
    funFact: 'Macaw beaks are strong enough to crack open hard Brazil nuts! 🦜',
    quote: 'Rainbow feathers flying across the canopy!',
  },
  {
    id: 'cockatoo',
    name: 'Cockatoo',
    emoji: '🦜',
    color: '#F8EFBA',
    sound: 'Squawk dance!',
    facts: ['Funky yellow crest feathers', 'Loves dancing to music', 'Curious cuddly bird'],
    habitat: 'Sunny Woodlands',
    funFact: 'Cockatoos bob their heads and dance rhythmically to music beats! 🦜',
    quote: 'Dancing crest moving to the beat!',
  },
  {
    id: 'lovebird',
    name: 'Lovebird',
    emoji: '🐦',
    color: '#25CCF7',
    sound: 'Chirp cuddle!',
    facts: ['Always sits with best friend', 'Bright emerald body', 'Sweet cuddly nature'],
    habitat: 'Warm Woods',
    funFact: 'Lovebirds mate for life and feed each other sweet seeds! 🐦',
    quote: 'Sitting together with happy love!',
  },
  {
    id: 'songbird',
    name: 'Songbird',
    emoji: '🎶',
    color: '#E056FD',
    sound: 'Tweet melody!',
    facts: ['Sings sweet morning tunes', 'Gentle garden companion', 'Brings joyful melodies'],
    habitat: 'Blooming Gardens',
    funFact: 'Songbirds learn their musical tunes from their parents just like kids learn words! 🎶',
    quote: 'Singing sweet songs to brighten your day!',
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

            {/* Spotlight Target Card (for locked birds) */}
            {targetItem ? (
              <View style={styles.alertSpotlightCard}>
                <View style={styles.alertSpotlightHeader}>
                  <View style={styles.alertSpotlightBadgePill}>
                    <Text style={styles.alertSpotlightBadge}>🎯 PEHLE YEH BIRD SIKHO</Text>
                  </View>
                </View>

                <View style={styles.alertSpotlightContent}>
                  <View
                    style={[
                      styles.alertSpotlightCircle,
                      { backgroundColor: targetItem.color || '#E056FD' },
                    ]}
                  >
                    <Text style={styles.alertSpotlightEmoji}>{targetItem.emoji || '🦜'}</Text>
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
const CompletionCard = ({ learnedBirds, totalBirds, onReset, onExit, speakBird }) => {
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
        <Text style={styles.completionTitle}>Birds Mastered!</Text>
        <Text style={styles.completionSubtitle}>
          You learned all {totalBirds} beautiful flying birds!
        </Text>

        <View style={styles.completionStats}>
          <View style={styles.completionStat}>
            <Text style={styles.completionStatNumber}>{learnedBirds.length}</Text>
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

        <View style={styles.completionBirdsGrid}>
          {BIRDS.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.completionBirdItem, { backgroundColor: item.color }]}
              onPress={() => speakBird(item)}
              activeOpacity={0.75}
            >
              <Text style={styles.completionBirdEmoji}>{item.emoji}</Text>
              <Text style={styles.completionBirdText}>{item.name}</Text>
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

// ========== INTERACTIVE BIRD CARD ==========
const InteractiveBirdCard = memo(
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
              styles.birdCardContainer,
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

// ========== BIRD POPUP MODAL ==========
const BirdDetailModal = memo(({ visible, item, isRead, onClose, onSpeak, onPrevious, onNext, isLast }) => {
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
                {isRead ? '✅ Read & Saved!' : '🐦 Bird Friend!'}
              </Text>
            </View>

            <View style={styles.modalBirdCircle}>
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

// ========== MAIN BIRDS SCREEN ==========
const BiredsScreen = ({ navigation }) => {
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
  const [learnedBirds, setLearnedBirds] = useState([]);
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

  const speakBird = useCallback(
    item => {
      if (!item) return;
      stopAllSpeech();
      if (SoundHelper.speakBird) {
        SoundHelper.speakBird(item, voiceLang);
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
            const savedLearned = Array.isArray(data.learnedBirds) ? data.learnedBirds : [];
            const savedIndex = typeof data.currentTargetIndex === 'number' ? data.currentTargetIndex : 0;
            if (savedLearned.length > 0) {
              setLearnedBirds(savedLearned);
            }
            if (savedIndex > 0 && savedIndex < BIRDS.length) {
              setCurrentTargetIndex(savedIndex);
              setSelectedItem(BIRDS[savedIndex]);
              setTimeout(() => {
                ensureRowVisible(savedIndex);
              }, 50);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load birds progress:', err);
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
          learnedBirds: updatedLearned,
          currentTargetIndex: updatedIndex,
          lastUpdated: Date.now(),
        });
      } catch (err) {
        console.warn('Failed to save birds progress:', err);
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

  const currentTarget = BIRDS[currentTargetIndex] || BIRDS[0];

  const handleBirdPress = useCallback(
    (item, index) => {
      // Instant card open - Zero delay, all cards unlocked!
      setSelectedItem(item);
      setModalItem(item);
      setModalVisible(true);

      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(15);
        } catch (e) {}
        speakBird(item);
      });

      const updatedLearned = learnedBirds.includes(item.id)
        ? learnedBirds
        : [...learnedBirds, item.id];
      setLearnedBirds(updatedLearned);
      saveProgress(updatedLearned, Math.max(currentTargetIndex, index + 1));
    },
    [learnedBirds, currentTargetIndex, saveProgress, speakBird]
  );

  const handleNextBird = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    const activeItem = modalItem || BIRDS[currentTargetIndex];
    let updatedLearned = learnedBirds;
    if (activeItem && !learnedBirds.includes(activeItem.id)) {
      updatedLearned = [...learnedBirds, activeItem.id];
      setLearnedBirds(updatedLearned);
    }

    const currentIndex = BIRDS.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    if (validCurrentIndex < BIRDS.length - 1) {
      const nextIndex = validCurrentIndex + 1;
      const nextItem = BIRDS[nextIndex];
      const newTargetIndex = Math.max(currentTargetIndex, nextIndex);
      setCurrentTargetIndex(newTargetIndex);
      setSelectedItem(nextItem);
      setModalItem(nextItem);
      Vibration.vibrate(12);

      // Auto mark next bird as read & store
      const nextLearned = updatedLearned.includes(nextItem.id)
        ? updatedLearned
        : [...updatedLearned, nextItem.id];
      setLearnedBirds(nextLearned);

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
          speakBird(nextItem);
        }, 40);
      }
    } else {
      saveProgress(updatedLearned, validCurrentIndex);
      setModalVisible(false);
      if (updatedLearned.length >= BIRDS.length) {
        setIsAllCompleted(true);
        Vibration.vibrate([100, 100, 200]);
        speechTimeoutRef.current = setTimeout(() => {
          speakText(`Yay! You read and stored all ${BIRDS.length} birds! Sky champion!`);
        }, 50);
      }
    }
  }, [currentTargetIndex, ensureRowVisible, learnedBirds, modalItem, saveProgress, speakBird, speakText, stopAllSpeech]);

  const handlePreviousBird = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    Vibration.vibrate(10);

    const activeItem = modalItem || BIRDS[currentTargetIndex];
    const currentIndex = BIRDS.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    let prevIndex = validCurrentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = BIRDS.length - 1;
    }

    const prevItem = BIRDS[prevIndex];
    setSelectedItem(prevItem);
    setModalItem(prevItem);

    requestAnimationFrame(() => {
      ensureRowVisible(prevIndex);
    });

    if (prevItem) {
      speechTimeoutRef.current = setTimeout(() => {
        speakBird(prevItem);
      }, 40);
    }
  }, [currentTargetIndex, ensureRowVisible, modalItem, speakBird, stopAllSpeech]);

  const handleReset = useCallback(() => {
    Alert.alert(
      '🔄 Reset Progress?',
      'Do you want to reset all read birds and start fresh?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            stopAllSpeech();
            setLearnedBirds([]);
            setCurrentTargetIndex(0);
            setSelectedItem(null);
            setModalItem(null);
            setModalVisible(false);
            setIsAllCompleted(false);
            try {
              await safeStorage.removeItem(STORAGE_KEY);
            } catch (e) {}
            flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
            speakText('Progress reset! Tap glowing Parrot to start reading!');
          },
        },
      ],
    );
  }, [stopAllSpeech, speakText]);

  const renderItem = useCallback(
    ({ item, index }) => {
      const isCompleted = learnedBirds.includes(item.id);
      const isNextTarget = index === currentTargetIndex && !isCompleted;

      return (
        <InteractiveBirdCard
          item={item}
          index={index}
          onPress={handleBirdPress}
          onSpeak={speakBird}
          isSelected={selectedItem?.id === item.id}
          isCompleted={isCompleted}
          isNextTarget={isNextTarget}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
        />
      );
    },
    [cardHeight, cardWidth, currentTargetIndex, handleBirdPress, speakBird, learnedBirds, selectedItem?.id],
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
                You learned all {BIRDS.length} birds!
              </Text>
            </View>
            <View style={styles.headerStatsRow}>
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🐦</Text>
                <Text style={styles.headerStatText}>52 Birds</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>⭐</Text>
                <Text style={styles.headerStatText}>{BIRDS.length} Learned</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🏆</Text>
                <Text style={styles.headerStatText}>Mastered!</Text>
              </View>
            </View>
          </LinearGradient>
          <CompletionCard
            learnedBirds={learnedBirds}
            totalBirds={BIRDS.length}
            onReset={handleReset}
            onExit={handleBack}
            speakBird={speakBird}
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
                🐦 Nursery Birds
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
              Explore 52 Colorful & Singing Birds!
            </Text>
          </View>

          {/* Header Stats Strip */}
          <View style={styles.headerStatsRow}>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🐦</Text>
              <Text style={styles.headerStatText}>52 Birds</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>⭐</Text>
              <Text style={styles.headerStatText}>{learnedBirds.length} Learned</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🎯</Text>
              <Text style={styles.headerStatText}>
                {BIRDS.length - learnedBirds.length} Left
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Kid-Friendly Learning & Storage Progress Banner */}
        <View style={[styles.progressCard, { marginHorizontal: horizontalPadding }]}>
          <View style={styles.progressTopRow}>
            <View style={styles.progressLabelWrap}>
              <Text style={styles.progressHeading}>
                🦜 Birds Read & Stored
              </Text>
              <Text style={styles.progressSubheading}>
                {learnedBirds.length === BIRDS.length
                  ? '🎉 All 52 birds mastered!'
                  : `${learnedBirds.length} of ${BIRDS.length} read • ${BIRDS.length - learnedBirds.length} remaining`}
              </Text>
            </View>
            <View
              style={[
                styles.percentBadge,
                { backgroundColor: learnedBirds.length === BIRDS.length ? '#2ED573' : '#00B894' },
              ]}
            >
              <Text style={styles.percentBadgeText}>
                {Math.round((learnedBirds.length / BIRDS.length) * 100)}%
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
                    learnedBirds.length > 0 ? 5 : 0,
                    Math.round((learnedBirds.length / BIRDS.length) * 100),
                  )}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* Birds Grid with Performance Optimization */}
        <FlatList
          ref={flatListRef}
          data={BIRDS}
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
          extraData={`${learnedBirds.length}-${currentTargetIndex}-${selectedItem?.id || ''}`}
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
                    <Text style={{ color: '#EF4444' }}>B</Text>
                    <Text style={{ color: '#F97316' }}>i</Text>
                    <Text style={{ color: '#EAB308' }}>r</Text>
                    <Text style={{ color: '#22C55E' }}>d</Text>
                    <Text style={{ color: '#3B82F6' }}>s</Text>
                  </Text>
                  <Text style={styles.screenFooterSubtitle}>with Fun!</Text>
                </View>
                <Text style={styles.screenFooterIconRight}>🦜</Text>
              </LinearGradient>
            </View>
          }
        />

        {/* POPUP MODAL WITH NEXT BUTTON */}
        <BirdDetailModal
          visible={modalVisible}
          item={modalItem || BIRDS[currentTargetIndex]}
          isRead={learnedBirds.includes((modalItem || BIRDS[currentTargetIndex])?.id)}
          onClose={handleModalClose}
          onSpeak={speakBird}
          onPrevious={handlePreviousBird}
          onNext={handleNextBird}
          isLast={currentTargetIndex >= BIRDS.length - 1}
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
  birdCardContainer: {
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
  completionBirdsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 14,
    gap: 6,
    maxHeight: 180,
  },
  completionBirdItem: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    alignItems: 'center',
    minWidth: 42,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  completionBirdEmoji: {
    fontSize: 14,
  },
  completionBirdText: {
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
  modalBirdCircle: {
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

export default BiredsScreen;