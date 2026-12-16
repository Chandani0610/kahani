// src/screens/nursery/family/FamilyScreen.jsx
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

const STORAGE_KEY = '@kahaniland_family_progress';
const MONKEY_MASCOT = require('../../../assets/redesign/hero_class1_monkey.png');

const GridSeparator = () => <View style={styles.gridSeparator} />;

// ========== NURSERY FAMILY DATA (52 LOVING MEMBERS & HELPERS) ==========
const FAMILY_MEMBERS = [
  {
    id: 'father',
    name: 'Father',
    emoji: '👨',
    color: '#00B894',
    role: 'Loving Daddy',
    description: 'Daddy is strong and brave. He plays games, gives high-fives, and gives piggyback rides!',
    funFact: 'Daddy always makes you giggle with funny jokes! 🤣',
    quote: 'Always here to protect and guide you!',
  },
  {
    id: 'mother',
    name: 'Mother',
    emoji: '👩',
    color: '#E84393',
    role: 'Loving Mommy',
    description: 'Mommy is kind and gentle. She gives the warmest hugs, tells bedtime stories, and cooks yummy food!',
    funFact: 'Mommy’s magical hugs cure every little boo-boo! 💖',
    quote: 'Love and warmth forever in our home!',
  },
  {
    id: 'brother',
    name: 'Brother',
    emoji: '👦',
    color: '#0984E3',
    role: 'Playful Brother',
    description: 'Brother is super fun! He shares his toys, plays catch, and goes on playful adventures.',
    funFact: 'Brothers make the best team partners! 🚀',
    quote: 'Ready for exciting adventures together!',
  },
  {
    id: 'sister',
    name: 'Sister',
    emoji: '👧',
    color: '#FD79A8',
    role: 'Sweet Sister',
    description: 'Sister is your sweet best friend. She shares secrets, draws pictures, and sings fun songs!',
    funFact: 'Sisters make playtime extra sparkling! ✨',
    quote: 'Best friends sharing lots of smiles!',
  },
  {
    id: 'grandfather',
    name: 'Grandfather',
    emoji: '👴',
    color: '#6C5CE7',
    role: 'Wise Grandpa',
    description: 'Grandpa knows the best fairy tales and history stories. He walks gently and smiles kindly!',
    funFact: 'Grandpa has a treasure of stories from long ago! 📖',
    quote: 'Wisdom, smiles, and warm stories!',
  },
  {
    id: 'grandmother',
    name: 'Grandmother',
    emoji: '👵',
    color: '#F39C12',
    role: 'Sweet Grandma',
    description: 'Grandma bakes delicious sweet cookies and knits warm cozy sweaters with love!',
    funFact: 'Grandma’s treats are the sweetest in the world! 🍪',
    quote: 'Warm sweet cookies and endless love!',
  },
  {
    id: 'baby',
    name: 'Baby',
    emoji: '👶',
    color: '#00CEC9',
    role: 'Cute Baby',
    description: 'Baby has cute tiny hands and feet. Everyone smiles and giggles when baby laughs!',
    funFact: 'Baby’s sweet laugh brings joy to everyone! 😊',
    quote: 'Tiny giggles and sweet baby smiles!',
  },
  {
    id: 'uncle',
    name: 'Uncle',
    emoji: '👱‍♂️',
    color: '#FF7675',
    role: 'Fun Uncle',
    description: 'Uncle comes over with fun surprises, plays hide-and-seek, and tells exciting stories!',
    funFact: 'Uncle always knows the best outdoor playground games! 🎈',
    quote: 'High fives and great big adventures!',
  },
  {
    id: 'aunt',
    name: 'Aunt',
    emoji: '👩‍🦰',
    color: '#A29BFE',
    role: 'Caring Aunt',
    description: 'Auntie is super sweet. She bakes colorful cupcakes, braids hair, and gives warm hugs!',
    funFact: 'Auntie always remembers your favorite songs! 🎵',
    quote: 'Endless giggles and sweet surprises!',
  },
  {
    id: 'cousin',
    name: 'Cousin',
    emoji: '🧒',
    color: '#FDCB6E',
    role: 'Best Playmate',
    description: 'Cousins are your first best friends! You build blanket forts and laugh all holiday long.',
    funFact: 'Playing with cousins turns every day into a festival! 🎪',
    quote: 'Laughing, sharing, and playing together!',
  },
  {
    id: 'pet_dog',
    name: 'Puppy Pet',
    emoji: '🐶',
    color: '#E17055',
    role: 'Furry Buddy',
    description: 'Our pet puppy is part of our family! He wags his tail, protects the house, and loves cuddles.',
    funFact: 'Pets love and comfort kids when they feel sleepy or sad! 🐾',
    quote: 'Happy tail wags and puppy kisses!',
  },
  {
    id: 'pet_cat',
    name: 'Kitty Pet',
    emoji: '🐱',
    color: '#55E6C1',
    role: 'Purring Buddy',
    description: 'Our sweet kitty curls up on our lap, purrs gently, and chases colorful balls of yarn.',
    funFact: 'A cat’s gentle purr helps everyone feel calm and cozy! 🐾',
    quote: 'Soft cuddles and happy purrs!',
  },
  {
    id: 'best_friend',
    name: 'Best Friend',
    emoji: '🤝',
    color: '#25CCF7',
    role: 'Playground Pal',
    description: 'Best friends share crayons, swing together on swings, and hold hands on the playground.',
    funFact: 'Friends make good times twice as fun! 🎈',
    quote: 'Sharing smiles and holding hands!',
  },
  {
    id: 'teacher',
    name: 'Teacher',
    emoji: '👩‍🏫',
    color: '#3B3B98',
    role: 'Guiding Light',
    description: 'Teachers read magical picture books, teach ABCs and numbers, and encourage every kid to shine.',
    funFact: 'Teachers help our minds grow curious and smart! 📚',
    quote: 'Learning something exciting every single day!',
  },
  {
    id: 'doctor',
    name: 'Doctor',
    emoji: '👨‍⚕️',
    color: '#1B9CFC',
    role: 'Health Hero',
    description: 'Doctors check our heartbeats with stethoscopes and help us heal quickly when we catch a cold.',
    funFact: 'Doctors listen to the music of your heartbeat! 🩺',
    quote: 'Keeping you strong, healthy, and smiling!',
  },
  {
    id: 'nurse',
    name: 'Nurse',
    emoji: '👩‍⚕️',
    color: '#FC427B',
    role: 'Gentle Caregiver',
    description: 'Nurses put friendly colorful bandages on scrapes, check temperatures, and give gentle care.',
    funFact: 'Nurses have the gentlest touch for fast healing! 🩹',
    quote: 'Gentle care and comforting words!',
  },
  {
    id: 'firefighter',
    name: 'Firefighter',
    emoji: '👨‍🚒',
    color: '#FF3838',
    role: 'Brave Rescuer',
    description: 'Firefighters drive shiny red fire trucks with sirens, rescue kittens, and keep neighborhoods safe.',
    funFact: 'Firefighters slide down silver poles to hurry to the rescue! 🚒',
    quote: 'Brave and ready to help anyone in need!',
  },
  {
    id: 'police_officer',
    name: 'Police Officer',
    emoji: '👮',
    color: '#182C61',
    role: 'Safety Helper',
    description: 'Police officers guide safe street crossings, help lost children find parents, and keep streets safe.',
    funFact: 'Police officers are friendly helpers you can always run to for help! 🚓',
    quote: 'Helping everyone stay safe and sound!',
  },
  {
    id: 'bus_driver',
    name: 'Bus Driver',
    emoji: '🚌',
    color: '#F9CA24',
    role: 'Morning Driver',
    description: 'Bus drivers honk the cheery horn and take kids safely to school every bright morning.',
    funFact: 'The wheels on the bus go round and round all through the town! 🚍',
    quote: 'Beep beep, off to school we go!',
  },
  {
    id: 'chef',
    name: 'Chef',
    emoji: '👨‍🍳',
    color: '#FF9F1A',
    role: 'Kitchen Wizard',
    description: 'Chefs wear tall white puffy hats and bake delicious warm bread, pancakes, and vegetable soups.',
    funFact: 'The pleats in a chef’s hat show how many ways they know to cook! 🍳',
    quote: 'Cooking up delicious smiles for everyone!',
  },
  {
    id: 'farmer',
    name: 'Farmer',
    emoji: '👨‍🌾',
    color: '#44BD32',
    role: 'Food Grower',
    description: 'Farmers wake with the rooster to plant seeds, care for friendly cows, and grow fresh veggies.',
    funFact: 'Without farmers, we wouldn’t have crunchy apples or fresh milk! 🚜',
    quote: 'Growing good food with love and care!',
  },
  {
    id: 'mail_carrier',
    name: 'Mail Carrier',
    emoji: '📮',
    color: '#3498DB',
    role: 'Letter Bringer',
    description: 'Mail carriers deliver colorful birthday cards, letters, and surprise packages right to our door.',
    funFact: 'Mail carriers walk miles every day to bring happy mail! 📬',
    quote: 'A special letter just for you today!',
  },
  {
    id: 'gardener',
    name: 'Gardener',
    emoji: '🪴',
    color: '#2ED573',
    role: 'Flower Friend',
    description: 'Gardeners water colorful blooming roses, plant shade trees, and make parks smell wonderful.',
    funFact: 'Talking to green plants helps them grow happy and strong! 🌷',
    quote: 'Helping flowers and green trees bloom!',
  },
  {
    id: 'neighbor',
    name: 'Neighbor',
    emoji: '🏡',
    color: '#7158E2',
    role: 'Friendly Neighbor',
    description: 'Neighbors live in the house next door, wave cheerful hellos, and share sweet festive treats.',
    funFact: 'Friendly neighbors make neighborhoods feel like one big home! 🏘️',
    quote: 'Waving hello with a neighborly smile!',
  },
  {
    id: 'baby_sister',
    name: 'Baby Sister',
    emoji: '👧',
    color: '#FD79A8',
    role: 'Little Sunshine',
    description: 'Baby sister claps her tiny hands, crawls around the floor, and laughs at your silly dances.',
    funFact: 'Little sisters look up to you as their hero! 🎀',
    quote: 'Tiny steps and gentle giggles!',
  },
  {
    id: 'baby_brother',
    name: 'Baby Brother',
    emoji: '👶',
    color: '#54A0FF',
    role: 'Little Explorer',
    description: 'Baby brother babbles cute words, plays with toy rattles, and loves cozy afternoon naps.',
    funFact: 'Little brothers love to copy whatever you do! 🧸',
    quote: 'Crawling fast to play with you!',
  },
  {
    id: 'elder_brother',
    name: 'Elder Brother',
    emoji: '👦',
    color: '#5F27CD',
    role: 'Big Brother',
    description: 'Big brother helps tie shoelaces, reaches high toy shelves, and protects you everywhere.',
    funFact: 'Big brothers are like personal superheroes! 🛡️',
    quote: 'Always there to lend a helping hand!',
  },
  {
    id: 'elder_sister',
    name: 'Elder Sister',
    emoji: '👧',
    color: '#E056FD',
    role: 'Big Sister',
    description: 'Big sister helps with fun craft projects, reads storybooks, and gives the best advice.',
    funFact: 'Big sisters are gifted storytellers and style helpers! 🎨',
    quote: 'Guiding you with kindness and care!',
  },
  {
    id: 'great_grandpa',
    name: 'Great-Grandpa',
    emoji: '👴',
    color: '#8395A7',
    role: 'Golden Elder',
    description: 'Great-Grandpa has a warm smiling heart and loves seeing the family grow happy and bright.',
    funFact: 'Great-Grandpa has seen the world change over many decades! ⏳',
    quote: 'Generations of love and golden memories!',
  },
  {
    id: 'great_grandma',
    name: 'Great-Grandma',
    emoji: '👵',
    color: '#EE5A24',
    role: 'Family Matriarch',
    description: 'Great-Grandma holds your hands with gentle love and sings old lullabies that soothe you to sleep.',
    funFact: 'Great-Grandma’s blessings bring joy to the whole home! 🌸',
    quote: 'Endless blessings and sweetest lullabies!',
  },
  {
    id: 'classmates',
    name: 'Classmates',
    emoji: '🎒',
    color: '#00D2D3',
    role: 'School Circle',
    description: 'Classmates sit together on the classroom rug, sing morning rhymes, and share coloring boxes.',
    funFact: 'School friends make learning a joyful celebration! 🖍️',
    quote: 'Singing, coloring, and learning together!',
  },
  {
    id: 'family',
    name: 'Family Together',
    emoji: '👨‍👩‍👧‍👦',
    color: '#FF4757',
    role: 'United Home',
    description: 'Family means unconditional love, celebrating birthdays together, and always caring for each other.',
    funFact: 'A loving family is the greatest gift in the whole world! ❤️',
    quote: 'Home is wherever our family is together!',
  },
  {
    id: 'twins',
    name: 'Twin Babies',
    emoji: '👶',
    color: '#48DBFB',
    role: 'Double Joy',
    description: 'Twins do everything in pairs! They smile together, crawl together, and bring double the happiness.',
    funFact: 'Twins have their very own secret language of giggles! 🍼',
    quote: 'Two little bundles of pure happiness!',
  },
  {
    id: 'dad_hug',
    name: 'Daddy Hug',
    emoji: '🫂',
    color: '#2ED573',
    role: 'Warm Embrace',
    description: 'A loving hug makes all our fears go away and warms our hearts with gentle comfort.',
    funFact: 'A warm hug releases cozy feelings of safety and happiness! 💖',
    quote: 'Warmest hugs make everything better!',
  },
  {
    id: 'mother_love',
    name: 'Mother Love',
    emoji: '🤱',
    color: '#FF6B81',
    role: 'Tender Heart',
    description: 'A mother holding her child represents the purest, gentlest love under the bright sun.',
    funFact: 'Motherly love gives kids wings to fly and roots to stand strong! 🌸',
    quote: 'Gentle lullabies and endless sweet love!',
  },
  {
    id: 'school_teacher',
    name: 'School Sir',
    emoji: '👨‍🏫',
    color: '#1E90FF',
    role: 'Math & Science Guide',
    description: 'Our kind school master teaches fun counting games, paints stars on papers, and makes math fun.',
    funFact: 'Good teachers inspire children to reach for the brightest stars! ⭐',
    quote: 'Every question is a step toward wisdom!',
  },
  {
    id: 'lady_firefighter',
    name: 'Lady Firefighter',
    emoji: '👩‍🚒',
    color: '#FF6348',
    role: 'Brave Heroine',
    description: 'Wearing heavy yellow coats and shiny helmets, brave firefighters protect parks and houses from fire.',
    funFact: 'Firefighters train every day to run fast and climb tall ladders! 🪜',
    quote: 'Courage, strength, and helping everyone!',
  },
  {
    id: 'lady_police',
    name: 'Lady Police Officer',
    emoji: '👮‍♀️',
    color: '#3742FA',
    role: 'Guardian of Peace',
    description: 'Lady police officers patrol neighborhoods, make sure school buses cross safely, and help all families.',
    funFact: 'Police officers use whistles to stop traffic and keep kids safe! 🛡️',
    quote: 'Dedicated to peace and keeping you safe!',
  },
  {
    id: 'lady_chef',
    name: 'Baker Chef',
    emoji: '👩‍🍳',
    color: '#FFA502',
    role: 'Sweet Baker',
    description: 'Chefs bake soft fluffy strawberry cakes, fresh cookies, and warm pretzels filled with cinnamon.',
    funFact: 'Baking is like a delicious edible science experiment! 🎂',
    quote: 'Sprinkling sweet magic on every treat!',
  },
  {
    id: 'lady_farmer',
    name: 'Green Farmer',
    emoji: '👩‍🌾',
    color: '#2ED573',
    role: 'Nature Harvester',
    description: 'Farmers plant sweet strawberries, water golden cornfields, and feed hungry farm ducks.',
    funFact: 'Sunlight and rain help farmers turn little seeds into sweet meals! 🌽',
    quote: 'Honest soil, green plants, and sunny days!',
  },
  {
    id: 'boy_friend',
    name: 'Playmate Boy',
    emoji: '👦',
    color: '#70A1FF',
    role: 'Sandcastle Buddy',
    description: 'Building sandcastles in the sandbox and racing toy cars is so much fun with your playmate boy!',
    funFact: 'Sharing toys with buddies makes friendships last forever! 🏎️',
    quote: 'Let’s race our toy cars to the finish line!',
  },
  {
    id: 'girl_friend',
    name: 'Playmate Girl',
    emoji: '👧',
    color: '#FF78CB',
    role: 'Storytime Buddy',
    description: 'Playmates color with glitter crayons, blow shiny soap bubbles, and giggle under the garden tree.',
    funFact: 'Blowing soap bubbles in the wind brings joyful laughter! 🫧',
    quote: 'Blowing shiny bubbles high into the sky!',
  },
  {
    id: 'grandpa_story',
    name: 'Storyteller Grandpa',
    emoji: '👴',
    color: '#747D8C',
    role: 'Folk Tale Teller',
    description: 'Grandpa adjusts his glasses and reads tales of brave heroes, flying carpets, and animal friends.',
    funFact: 'Grandpa’s bedtime stories give the sweetest dreams! 🌙',
    quote: 'Once upon a time in a wonderful land!',
  },
  {
    id: 'grandma_knits',
    name: 'Cozy Grandma',
    emoji: '👵',
    color: '#FF9FF3',
    role: 'Woolen Weaver',
    description: 'Grandma knits colorful woolen socks, bright red mittens, and warm blankets for cold winter days.',
    funFact: 'Grandma’s mittens keep your fingers cozy as warm marshmallows! 🧤',
    quote: 'Knitting love into every stitch and row!',
  },
  {
    id: 'pilot',
    name: 'Airplane Pilot',
    emoji: '👨‍✈️',
    color: '#2F3542',
    role: 'Cloud Navigator',
    description: 'Pilots fly big silver airplanes across the blue sky to take families on fun holiday trips!',
    funFact: 'Pilots fly up higher than the white fluffy clouds! ✈️',
    quote: 'Flying safely across the bright blue sky!',
  },
  {
    id: 'lady_pilot',
    name: 'Sky Pilot',
    emoji: '👩‍✈️',
    color: '#5352ED',
    role: 'Sky Aviator',
    description: 'Sky pilots look through wide cockpit windows and steer giant planes smoothly over snowy mountains.',
    funFact: 'Airplanes can travel faster than the fastest train in the world! 🛫',
    quote: 'Reaching new heights with courage and grace!',
  },
  {
    id: 'artist',
    name: 'Painter Artist',
    emoji: '🧑‍🎨',
    color: '#FF4757',
    role: 'Color Creator',
    description: 'Artists paint rainbow skies, friendly puppies, and blooming flowers on big white canvases.',
    funFact: 'Mixing yellow and blue paint creates magical bright green! 🎨',
    quote: 'Splashing colors and creating pure joy!',
  },
  {
    id: 'musician',
    name: 'Music Teacher',
    emoji: '🧑‍🎤',
    color: '#9C88FF',
    role: 'Melody Maker',
    description: 'Music teachers strum acoustic guitars, play piano tunes, and teach kids to sing in harmony.',
    funFact: 'Music makes hearts dance and brings cheerful energy to our day! 🎵',
    quote: 'Singing happy tunes that brighten the world!',
  },
  {
    id: 'astronaut',
    name: 'Space Astronaut',
    emoji: '👨‍🚀',
    color: '#1E272E',
    role: 'Star Explorer',
    description: 'Astronauts float weightlessly in space shuttles, look at sparkling stars, and study the round Earth.',
    funFact: 'In outer space, astronauts can float upside down without falling! 🌌',
    quote: 'Exploring twinkling stars and distant moons!',
  },
  {
    id: 'sweet_home',
    name: 'Loving Home',
    emoji: '🏠',
    color: '#FFA801',
    role: 'Cozy Nest',
    description: 'Our home is where the family gathers to eat yummy dinners, laugh together, and sleep peacefully.',
    funFact: 'Home is filled with warm memories, hugs, and laughter! 🏡',
    quote: 'There is no place as sweet as home!',
  },
  {
    id: 'pet_bunny',
    name: 'Pet Bunny',
    emoji: '🐰',
    color: '#A4B0BE',
    role: 'Hopping Buddy',
    description: 'Our fluffy pet bunny wiggles its cute pink nose, hops across the carpet, and munches fresh carrots.',
    funFact: 'A bunny hops high with joy when it is super happy! 🥕',
    quote: 'Soft fluffy ears and gentle hops!',
  },
  {
    id: 'happy_kids',
    name: 'Happy Children',
    emoji: '🧑‍🤝‍🧑',
    color: '#2ED573',
    role: 'Little Pals',
    description: 'Children playing together hold hands in a friendly circle, dance, and share wonderful laughter.',
    funFact: 'Playing and cooperating together builds lasting friendships! 🌟',
    quote: 'Hand in hand, smiling and learning together!',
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

            {/* Spotlight Target Card (for locked family members) */}
            {targetItem ? (
              <View style={styles.alertSpotlightCard}>
                <View style={styles.alertSpotlightHeader}>
                  <View style={styles.alertSpotlightBadgePill}>
                    <Text style={styles.alertSpotlightBadge}>🎯 PEHLE YEH MEMBER SIKHO</Text>
                  </View>
                </View>

                <View style={styles.alertSpotlightContent}>
                  <View
                    style={[
                      styles.alertSpotlightCircle,
                      { backgroundColor: targetItem.color || '#E84393' },
                    ]}
                  >
                    <Text style={styles.alertSpotlightEmoji}>{targetItem.emoji || '👨'}</Text>
                  </View>

                  <View style={styles.alertSpotlightDetails}>
                    <Text style={styles.alertSpotlightWord}>{targetItem.name}</Text>
                    {targetItem.role ? (
                      <Text style={styles.alertSpotlightHindi}>{targetItem.role}</Text>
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
const CompletionCard = ({ learnedMembers, totalMembers, onReset, onExit, speakMember }) => {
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
        <Text style={styles.completionTitle}>Family Mastered!</Text>
        <Text style={styles.completionSubtitle}>
          You learned all {totalMembers} wonderful family members!
        </Text>

        <View style={styles.completionStats}>
          <View style={styles.completionStat}>
            <Text style={styles.completionStatNumber}>{learnedMembers.length}</Text>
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

        <View style={styles.completionFamilyGrid}>
          {FAMILY_MEMBERS.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.completionFamilyItem, { backgroundColor: item.color }]}
              onPress={() => speakMember(item)}
              activeOpacity={0.75}
            >
              <Text style={styles.completionFamilyEmoji}>{item.emoji}</Text>
              <Text style={styles.completionFamilyText}>{item.name}</Text>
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

// ========== INTERACTIVE FAMILY CARD ==========
const InteractiveFamilyCard = memo(
  ({ item, index, onPress, onSpeak, isSelected, isCompleted, isNextTarget, cardWidth, cardHeight }) => {
    const floatAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const nameFontSize = Math.max(12.5, Math.round(cardWidth * 0.14));
    const emojiFontSize = Math.round(cardWidth * 0.28);
    const roleFontSize = Math.max(8.5, Math.round(cardWidth * 0.084));
    const badgeSize = Math.max(20, Math.round(cardWidth * 0.19));
    const soundIconSize = Math.max(11, Math.round(cardWidth * 0.11));
    const checkIconSize = Math.max(11, Math.round(cardWidth * 0.105));
    const starSize = Math.max(12, Math.round(cardWidth * 0.11));
    const cameoSize = Math.round(cardWidth * 0.46);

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
      : 'rgba(255,255,255,0.32)';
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
            opacity: cardOpacity,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => onPress(item, index)}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.82}
          delayPressIn={0}
          delayPressOut={0}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          style={styles.touchableCard}
        >
          <View
            style={[
              styles.familyCardContainer,
              {
                backgroundColor: item.color || '#E84393',
                borderColor: cardBorderColor,
                borderWidth: cardBorderWidth,
                paddingVertical: Math.round(cardHeight * 0.055),
              },
              isSelected && styles.cardSelected,
            ]}
          >
            {/* Background Rich Gradient */}
            <LinearGradient
              colors={['rgba(255,255,255,0.28)', item.color || '#E84393', 'rgba(0,0,0,0.16)']}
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

            {/* Sweet Cameo Frame with Emoji */}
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

            {/* Member Name */}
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

            {/* Cute Role White Pill */}
            <View style={styles.wordPill}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={[styles.cardRole, { color: '#1E293B', fontSize: roleFontSize }]}
              >
                {item.role}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
);

// ========== FAMILY POPUP MODAL ==========
const FamilyDetailModal = memo(({ visible, item, onClose, onSpeak, onPrevious, onNext, isLast, isRead }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(45)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, speed: 60, bounciness: 4, useNativeDriver: true }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(45);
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
          <View style={[styles.modalCard, { backgroundColor: item.color || '#E84393' }]}>
            <LinearGradient
              colors={[item.color || '#E84393', 'rgba(0,0,0,0.38)']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            />

            {/* Glossy Top Highlight */}
            <LinearGradient
              colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.05)', 'transparent']}
              style={styles.modalGloss}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            />

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={onClose}
              activeOpacity={0.8}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <MaterialIcons name="close" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.modalBadge}>
              <Text style={styles.modalBadgeText}>
                {isRead ? '💖 Read & Saved in Album! 💖' : '👨‍👩‍👧‍👦 Loving Family Album 💖'}
              </Text>
            </View>

            <View style={styles.modalFamilyCircle}>
              <Text style={styles.modalEmoji}>{item.emoji}</Text>
            </View>

            <Text style={styles.modalTitle}>{item.name}</Text>
            <View style={styles.modalRolePill}>
              <MaterialIcons name="favorite" size={15} color="#FF6B8B" />
              <Text style={styles.modalRoleText}>{item.role}</Text>
            </View>

            <View style={styles.modalDescContainer}>
              <Text style={styles.modalDescriptionText}>{item.description}</Text>
            </View>

            {item.funFact ? (
              <View style={styles.modalFunFactBox}>
                <View style={styles.modalFunFactIconCircle}>
                  <Text style={{ fontSize: 13 }}>💡</Text>
                </View>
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
                <MaterialIcons name="arrow-back" size={18} color="#6D28D9" />
                <Text style={styles.modalNavButtonText}>Prev</Text>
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
                <Text style={styles.modalNextButtonText}>
                  {isLast ? 'Finish' : 'Next'}
                </Text>
                <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
});

// ========== MAIN FAMILY SCREEN ==========
const FamilyScreen = ({ navigation }) => {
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
  const [learnedMembers, setLearnedMembers] = useState([]);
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

  const speakMember = useCallback(
    item => {
      if (!item) return;
      stopAllSpeech();
      if (SoundHelper.speakFamily) {
        SoundHelper.speakFamily(item, voiceLang);
      } else {
        speakText(`${item.name}! ${item.role}! ${item.description}`);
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
            const savedLearned = Array.isArray(data.learnedMembers) ? data.learnedMembers : [];
            const savedIndex = typeof data.currentTargetIndex === 'number' ? data.currentTargetIndex : 0;
            if (savedLearned.length > 0) {
              setLearnedMembers(savedLearned);
            }
            if (savedIndex > 0 && savedIndex < FAMILY_MEMBERS.length) {
              setCurrentTargetIndex(savedIndex);
              setSelectedItem(FAMILY_MEMBERS[savedIndex]);
              setTimeout(() => {
                ensureRowVisible(savedIndex);
              }, 50);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load family progress:', err);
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
          learnedMembers: updatedLearned,
          currentTargetIndex: updatedIndex,
          lastUpdated: Date.now(),
        });
      } catch (err) {
        console.warn('Failed to save family progress:', err);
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

  const currentTarget = FAMILY_MEMBERS[currentTargetIndex] || FAMILY_MEMBERS[0];

  const handleMemberPress = useCallback(
    (item, index) => {
      // Instant card open - Zero delay, all cards unlocked!
      setSelectedItem(item);
      setModalItem(item);
      setModalVisible(true);

      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(15);
        } catch (e) {}
        speakMember(item);
      });

      const updatedLearned = learnedMembers.includes(item.id)
        ? learnedMembers
        : [...learnedMembers, item.id];
      setLearnedMembers(updatedLearned);
      saveProgress(updatedLearned, Math.max(currentTargetIndex, index + 1));
    },
    [learnedMembers, currentTargetIndex, saveProgress, speakMember]
  );

  const handleNextMember = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    const activeItem = modalItem || FAMILY_MEMBERS[currentTargetIndex];
    let updatedLearned = learnedMembers;
    if (activeItem && !learnedMembers.includes(activeItem.id)) {
      updatedLearned = [...learnedMembers, activeItem.id];
      setLearnedMembers(updatedLearned);
    }

    const currentIndex = FAMILY_MEMBERS.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    if (validCurrentIndex < FAMILY_MEMBERS.length - 1) {
      const nextIndex = validCurrentIndex + 1;
      const nextItem = FAMILY_MEMBERS[nextIndex];
      const newTargetIndex = Math.max(currentTargetIndex, nextIndex);
      setCurrentTargetIndex(newTargetIndex);
      setSelectedItem(nextItem);
      setModalItem(nextItem);
      Vibration.vibrate(12);

      // Auto mark next family member as read & store
      const nextLearned = updatedLearned.includes(nextItem.id)
        ? updatedLearned
        : [...updatedLearned, nextItem.id];
      setLearnedMembers(nextLearned);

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
          speakMember(nextItem);
        }, 40);
      }
    } else {
      saveProgress(updatedLearned, validCurrentIndex);
      setModalVisible(false);
      if (updatedLearned.length >= FAMILY_MEMBERS.length) {
        setIsAllCompleted(true);
        Vibration.vibrate([100, 100, 200]);
        speechTimeoutRef.current = setTimeout(() => {
          speakText(`Yay! You read and stored all ${FAMILY_MEMBERS.length} family members! Beautiful happy family!`);
        }, 50);
      }
    }
  }, [currentTargetIndex, ensureRowVisible, learnedMembers, modalItem, saveProgress, speakMember, speakText, stopAllSpeech]);

  const handlePreviousMember = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    Vibration.vibrate(10);

    const activeItem = modalItem || FAMILY_MEMBERS[currentTargetIndex];
    const currentIndex = FAMILY_MEMBERS.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    let prevIndex = validCurrentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = FAMILY_MEMBERS.length - 1;
    }

    const prevItem = FAMILY_MEMBERS[prevIndex];
    setSelectedItem(prevItem);
    setModalItem(prevItem);

    requestAnimationFrame(() => {
      ensureRowVisible(prevIndex);
    });

    if (prevItem) {
      speechTimeoutRef.current = setTimeout(() => {
        speakMember(prevItem);
      }, 40);
    }
  }, [currentTargetIndex, ensureRowVisible, modalItem, speakMember, stopAllSpeech]);

  const handleReset = useCallback(() => {
    Alert.alert(
      '🔄 Reset Progress?',
      'Do you want to reset all read family members and start fresh?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            stopAllSpeech();
            setLearnedMembers([]);
            setCurrentTargetIndex(0);
            setSelectedItem(null);
            setModalItem(null);
            setModalVisible(false);
            setIsAllCompleted(false);
            try {
              await safeStorage.removeItem(STORAGE_KEY);
            } catch (e) {}
            flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
            speakText('Progress reset! Tap any family member to start reading!');
          },
        },
      ],
    );
  }, [stopAllSpeech, speakText]);

  const renderItem = useCallback(
    ({ item, index }) => {
      const isCompleted = learnedMembers.includes(item.id);
      const isNextTarget = index === currentTargetIndex && !isCompleted;

      return (
        <InteractiveFamilyCard
          item={item}
          index={index}
          onPress={handleMemberPress}
          onSpeak={speakMember}
          isSelected={selectedItem?.id === item.id}
          isCompleted={isCompleted}
          isNextTarget={isNextTarget}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
        />
      );
    },
    [cardHeight, cardWidth, currentTargetIndex, handleMemberPress, speakMember, learnedMembers, selectedItem?.id],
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
                You learned all {FAMILY_MEMBERS.length} family members!
              </Text>
            </View>
            <View style={styles.headerStatsRow}>
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>👨‍👩‍👧</Text>
                <Text style={styles.headerStatText}>52 Members</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>⭐</Text>
                <Text style={styles.headerStatText}>{FAMILY_MEMBERS.length} Learned</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🏆</Text>
                <Text style={styles.headerStatText}>Mastered!</Text>
              </View>
            </View>
          </LinearGradient>
          <CompletionCard
            learnedMembers={learnedMembers}
            totalMembers={FAMILY_MEMBERS.length}
            onReset={handleReset}
            onExit={handleBack}
            speakMember={speakMember}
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
                👨‍👩‍👧‍👦 Nursery Family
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
              52 Loving Family Members & Helpers! 👨‍👩‍👧‍👦💖
            </Text>
          </View>

          {/* Header Stats Strip */}
          <View style={styles.headerStatsRow}>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>👨‍👩‍👧</Text>
              <Text style={styles.headerStatText}>52 Members</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>⭐</Text>
              <Text style={styles.headerStatText}>{learnedMembers.length} Learned</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🎯</Text>
              <Text style={styles.headerStatText}>
                {FAMILY_MEMBERS.length - learnedMembers.length} Left
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Kid-Friendly Learning & Storage Progress Banner */}
        <View style={[styles.progressCard, { marginHorizontal: horizontalPadding }]}>
          <View style={styles.progressTopRow}>
            <View style={styles.progressLabelWrap}>
              <Text style={styles.progressHeading}>
                👨‍👩‍👧 Family Album Progress 💖
              </Text>
              <Text style={styles.progressSubheading}>
                {learnedMembers.length === FAMILY_MEMBERS.length
                  ? '🎉 All 52 family members mastered!'
                  : `${learnedMembers.length} of ${FAMILY_MEMBERS.length} read • ${FAMILY_MEMBERS.length - learnedMembers.length} remaining`}
              </Text>
            </View>
            <View
              style={[
                styles.percentBadge,
                { backgroundColor: learnedMembers.length === FAMILY_MEMBERS.length ? '#2ED573' : '#E84393' },
              ]}
            >
              <Text style={styles.percentBadgeText}>
                {Math.round((learnedMembers.length / FAMILY_MEMBERS.length) * 100)}%
              </Text>
            </View>
          </View>
          <View style={styles.progressBarTrack}>
            <LinearGradient
              colors={['#F43F5E', '#EC4899', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.max(
                    learnedMembers.length > 0 ? 5 : 0,
                    Math.round((learnedMembers.length / FAMILY_MEMBERS.length) * 100),
                  )}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* Family Grid with Performance Optimization */}
        <FlatList
          ref={flatListRef}
          data={FAMILY_MEMBERS}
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
          extraData={`${learnedMembers.length}-${currentTargetIndex}-${selectedItem?.id || ''}`}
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
                    <Text style={{ color: '#F97316' }}>a</Text>
                    <Text style={{ color: '#EAB308' }}>m</Text>
                    <Text style={{ color: '#22C55E' }}>i</Text>
                    <Text style={{ color: '#3B82F6' }}>l</Text>
                    <Text style={{ color: '#8B5CF6' }}>y</Text>
                  </Text>
                  <Text style={styles.screenFooterSubtitle}>with Love!</Text>
                </View>
                <Text style={styles.screenFooterIconRight}>👨‍👩‍👧‍👦</Text>
              </LinearGradient>
            </View>
          }
        />

        {/* POPUP MODAL WITH NEXT BUTTON */}
        <FamilyDetailModal
          visible={modalVisible}
          item={modalItem || FAMILY_MEMBERS[currentTargetIndex]}
          onClose={handleModalClose}
          onSpeak={speakMember}
          onPrevious={handlePreviousMember}
          onNext={handleNextMember}
          isLast={currentTargetIndex >= FAMILY_MEMBERS.length - 1}
          isRead={learnedMembers.includes((modalItem || FAMILY_MEMBERS[currentTargetIndex])?.id)}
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

  // Progress Banner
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
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabelWrap: {
    flex: 1,
    marginRight: 8,
  },
  progressHeading: {
    fontSize: 13,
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
  familyCardContainer: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 22,
    elevation: 6,
    justifyContent: 'space-between',
    overflow: 'hidden',
    paddingHorizontal: 4,
    paddingTop: 8,
    paddingBottom: 8,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 5,
    borderBottomWidth: 4.5,
    borderBottomColor: 'rgba(0,0,0,0.25)',
    borderTopWidth: 1.5,
    borderTopColor: 'rgba(255,255,255,0.45)',
  },
  cardGlossOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 40,
  },
  cameoCircle: {
    backgroundColor: 'rgba(255,255,255,0.34)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.72)',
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
  heartBadgeSmall: {
    position: 'absolute',
    top: 5,
    left: 5,
    zIndex: 2,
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
  completedBadge: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    zIndex: 3,
    backgroundColor: 'rgba(255,255,255,0.95)',
    padding: 1,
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
  cardRole: {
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
  completionFamilyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 14,
    gap: 6,
    maxHeight: 180,
  },
  completionFamilyItem: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    alignItems: 'center',
    minWidth: 42,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  completionFamilyEmoji: {
    fontSize: 14,
  },
  completionFamilyText: {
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
    borderRadius: 30,
    padding: 22,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
    borderBottomWidth: 6,
    borderBottomColor: 'rgba(0,0,0,0.3)',
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  modalGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  modalDescContainer: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    marginBottom: 8,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  modalFunFactIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FDE047',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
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
  modalFamilyCircle: {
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
  modalRolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
    marginBottom: 10,
  },
  modalRoleText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFEAA7',
  },
  modalDescriptionText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 19,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.24)',
    borderWidth: 1.2,
    borderColor: 'rgba(255,255,255,0.4)',
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(0,0,0,0.25)',
  },
  modalNavButtonText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  modalHearButton: {
    flex: 1.1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: '#0284C7',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    borderBottomWidth: 3.5,
    borderBottomColor: '#0369A1',
    elevation: 4,
  },
  modalHearButtonText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  modalNextButton: {
    flex: 1.1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: '#10B981',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    borderBottomWidth: 3.5,
    borderBottomColor: '#047857',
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

export default FamilyScreen;