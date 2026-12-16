// src/screens/nursery/games/games/ShapeGame.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Vibration,
  useWindowDimensions,
  Platform,
  StatusBar,
  Modal,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../../utils/SoundHelper';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import safeStorage from '../../../../utils/storage';
import {
  AnimatedPressable,
  CelebrationConfetti,
  FadeSlideIn,
  useShakeAnimation,
} from '../../../../components/AnimatedUI';

const STORAGE_KEY = '@kahaniland_shape_game_progress';
const LEGACY_STORAGE_KEY = '@nursery_shape_puzzle_v2';

// 50 Educational Shape Questions & Puzzles
const QUESTIONS_50 = [
  { id: 1, question: 'Which shape is perfectly round with NO corners?', hindi: 'कौन सा आकार बिना कोनों के बिल्कुल गोल होता है?', clue: 'Round like a ball! ⭕', correct: { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, options: [{ name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }] },
  { id: 2, question: 'Which shape has 4 equal sides and 4 corners?', hindi: 'किस आकार की 4 बराबर भुजाएं और 4 कोने होते हैं?', clue: 'Equal like a box! ⬜', correct: { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, options: [{ name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, { name: 'Heart', hindi: 'दिल', emoji: '❤️' }] },
  { id: 3, question: 'Which shape has exactly 3 sides and 3 sharp corners?', hindi: 'किस आकार के 3 कोने और 3 भुजाएं होती हैं?', clue: 'Sharp like a pizza slice! 🔺', correct: { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, options: [{ name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }] },
  { id: 4, question: 'Which shape has 2 long sides and 2 short sides like a door?', hindi: 'दरवाजे की तरह 2 लंबी और 2 छोटी भुजाओं वाला आकार कौन सा है?', clue: 'Like a storybook! ▭', correct: { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, options: [{ name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }] },
  { id: 5, question: 'Which shape has 5 shining points twinkling in the sky?', hindi: 'आसमान में चमकने वाले 5 कोनों का आकार कौन सा है?', clue: 'Twinkling in night sky! ⭐', correct: { name: 'Star', hindi: 'तारा', emoji: '⭐' }, options: [{ name: 'Star', hindi: 'तारा', emoji: '⭐' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Moon', hindi: 'चाँद', emoji: '🌙' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }] },
  { id: 6, question: 'Which shape is a sweet symbol of love?', hindi: 'प्यार का प्रतीक सुंदर आकार कौन सा है?', clue: 'Two round bumps at top! ❤️', correct: { name: 'Heart', hindi: 'दिल', emoji: '❤️' }, options: [{ name: 'Heart', hindi: 'दिल', emoji: '❤️' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }] },
  { id: 7, question: 'Which shape looks like a sparkling gem or a flying kite?', hindi: 'चमकते हीरे या उड़ती पतंग जैसा आकार कौन सा है?', clue: 'Tilted diamond shape! 💎', correct: { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }, options: [{ name: 'Diamond', hindi: 'हीरा', emoji: '💎' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }] },
  { id: 8, question: 'Which shape is a stretched circle shaped like a bird egg?', hindi: 'अंडे की तरह थोड़ा लंबा खिंचा हुआ गोल आकार कौन सा है?', clue: 'Egg shape! 🥚', correct: { name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }, options: [{ name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Heart', hindi: 'दिल', emoji: '❤️' }] },
  { id: 9, question: 'Which curved sliver shape looks like the glowing night Moon?', hindi: 'रात के अर्धचंद्र जैसा सुंदर घुमावदार आकार कौन सा है?', clue: 'Curved sliver! 🌙', correct: { name: 'Crescent', hindi: 'अर्धचंद्र', emoji: '🌙' }, options: [{ name: 'Crescent', hindi: 'अर्धचंद्र', emoji: '🌙' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }] },
  { id: 10, question: 'Which shape has 6 equal sides like a bee honeycomb cell?', hindi: 'मधुमक्खी के छत्ते जैसी 6 भुजाओं वाला आकार कौन सा है?', clue: '6 sides! ⬡', correct: { name: 'Hexagon', hindi: 'षट्कोण', emoji: '⬡' }, options: [{ name: 'Hexagon', hindi: 'षट्कोण', emoji: '⬡' }, { name: 'Pentagon', hindi: 'पंचकोण', emoji: '⬟' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }] },
  { id: 11, question: 'Which shape has 5 sides and looks like a little roof house?', hindi: '5 भुजाओं वाला और छोटे घर जैसा दिखने वाला आकार कौन सा है?', clue: '5 sides house! ⬟', correct: { name: 'Pentagon', hindi: 'पंचकोण', emoji: '⬟' }, options: [{ name: 'Pentagon', hindi: 'पंचकोण', emoji: '⬟' }, { name: 'Hexagon', hindi: 'षट्कोण', emoji: '⬡' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Octagon', hindi: 'अष्टकोण', emoji: '🛑' }] },
  { id: 12, question: 'Which shape has 8 sides like a red street STOP sign?', hindi: 'रेड स्टॉप साइन जैसी 8 भुजाओं वाला आकार कौन सा है?', clue: '8 sides STOP! 🛑', correct: { name: 'Octagon', hindi: 'अष्टकोण', emoji: '🛑' }, options: [{ name: 'Octagon', hindi: 'अष्टकोण', emoji: '🛑' }, { name: 'Hexagon', hindi: 'षट्कोण', emoji: '⬡' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }] },
  { id: 13, question: 'Which shape is made of two crossing lines like a plus sign?', hindi: 'प्लस साइन की तरह दो कटती रेखाओं वाला क्रॉस आकार कौन सा है?', clue: 'Plus cross! ✚', correct: { name: 'Cross', hindi: 'क्रॉस', emoji: '✚' }, options: [{ name: 'Cross', hindi: 'क्रॉस', emoji: '✚' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }] },
  { id: 14, question: 'Which shape points the way to go forward?', hindi: 'दिशा दिखाने वाला तीर का आकार कौन सा है?', clue: 'Points forward! ➡️', correct: { name: 'Arrow', hindi: 'तीर', emoji: '➡️' }, options: [{ name: 'Arrow', hindi: 'तीर', emoji: '➡️' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Cross', hindi: 'क्रॉस', emoji: '✚' }, { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }] },
  { id: 15, question: 'Which 3D shape is like a drinking water glass or soda can?', hindi: 'पीने के गिलास या कैन जैसा गोल बेलनाकार आकार कौन सा है?', clue: 'Round tube can! 🥫', correct: { name: 'Cylinder', hindi: 'बेलन', emoji: '🥫' }, options: [{ name: 'Cylinder', hindi: 'बेलन', emoji: '🥫' }, { name: 'Cube', hindi: 'घन', emoji: '🎲' }, { name: 'Sphere', hindi: 'गोला', emoji: '⚽' }, { name: 'Cone', hindi: 'शंकु', emoji: '🍦' }] },
  { id: 16, question: 'Which 3D box shape has 6 square faces like a playing dice?', hindi: 'लूडो के पासे जैसा 6 चौकोर चेहरों वाला 3D आकार कौन सा है?', clue: 'Playing dice! 🎲', correct: { name: 'Cube', hindi: 'घन', emoji: '🎲' }, options: [{ name: 'Cube', hindi: 'घन', emoji: '🎲' }, { name: 'Sphere', hindi: 'गोला', emoji: '⚽' }, { name: 'Cylinder', hindi: 'बेलन', emoji: '🥫' }, { name: 'Cone', hindi: 'शंकु', emoji: '🍦' }] },
  { id: 17, question: 'Which 3D solid shape rolls smoothly like a football?', hindi: 'फुटबॉल की तरह चारों तरफ से गोल 3D आकार कौन सा है?', clue: 'Smooth rolling ball! ⚽', correct: { name: 'Sphere', hindi: 'गोलाकार', emoji: '⚽' }, options: [{ name: 'Sphere', hindi: 'गोलाकार', emoji: '⚽' }, { name: 'Cube', hindi: 'घन', emoji: '🎲' }, { name: 'Cylinder', hindi: 'बेलन', emoji: '🥫' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }] },
  { id: 18, question: 'Which shape looks like an ice-cream cone or birthday hat?', hindi: 'आइसक्रीम कोन या जोकर की टोपी जैसा आकार कौन सा है?', clue: 'Ice cream cone! 🍦', correct: { name: 'Cone', hindi: 'शंकु', emoji: '🍦' }, options: [{ name: 'Cone', hindi: 'शंकु', emoji: '🍦' }, { name: 'Cylinder', hindi: 'बेलन', emoji: '🥫' }, { name: 'Cube', hindi: 'घन', emoji: '🎲' }, { name: 'Sphere', hindi: 'गोला', emoji: '⚽' }] },
  { id: 19, question: 'Which shape shines with warm bright rays in daytime?', hindi: 'दिन में गर्म किरणें बिखेरने वाला सूरज आकार कौन सा है?', clue: 'Sunshine rays! ☀️', correct: { name: 'Sun', hindi: 'सूरज', emoji: '☀️' }, options: [{ name: 'Sun', hindi: 'सूरज', emoji: '☀️' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }, { name: 'Moon', hindi: 'चाँद', emoji: '🌙' }, { name: 'Cloud', hindi: 'बादल', emoji: '☁️' }] },
  { id: 20, question: 'Which fluffy puffy shape floats in the rainy sky?', hindi: 'आसमान में तैरने वाला रुई जैसा फूला हुआ बादल कौन सा है?', clue: 'Fluffy rain cloud! ☁️', correct: { name: 'Cloud', hindi: 'बादल', emoji: '☁️' }, options: [{ name: 'Cloud', hindi: 'बादल', emoji: '☁️' }, { name: 'Sun', hindi: 'सूरज', emoji: '☀️' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }] },
  { id: 21, question: 'Which shape helps bicycle and car wheels roll smoothly?', hindi: 'साइकिल और गाड़ी के पहियों का आकार कौन सा होता है?', clue: 'Bicycle wheel! 🚲', correct: { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, options: [{ name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }] },
  { id: 22, question: 'What shape is a delicious cut slice of pizza?', hindi: 'कटे हुए पिज़्ज़ा स्लाइस का आकार क्या होता है?', clue: 'Tasty pizza slice! 🍕', correct: { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, options: [{ name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }] },
  { id: 23, question: 'What shape is a tall bedroom or classroom door?', hindi: 'कमरे के ऊँचे दरवाजे का आकार क्या होता है?', clue: 'Room door! 🚪', correct: { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, options: [{ name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }] },
  { id: 24, question: 'What shape is a square glass photo picture frame?', hindi: 'दीवार पर टंगे चौकोर फोटो फ्रेम का आकार क्या है?', clue: 'Photo frame! 🖼️', correct: { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, options: [{ name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }, { name: 'Heart', hindi: 'दिल', emoji: '❤️' }] },
  { id: 25, question: 'What shape is a shiny metallic one rupee coin?', hindi: 'चमकते एक रुपये के सिक्के का आकार क्या है?', clue: 'Shiny coin! 🪙', correct: { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, options: [{ name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }] },
  { id: 26, question: 'What shape flies high in the wind tied to a string?', hindi: 'डोर से बंधी हवा में उड़ने वाली पतंग का आकार क्या है?', clue: 'Flying kite! 🪁', correct: { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }, options: [{ name: 'Diamond', hindi: 'हीरा', emoji: '💎' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Heart', hindi: 'दिल', emoji: '❤️' }, { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }] },
  { id: 27, question: 'What shape is a sweet baked donut with a hole inside?', hindi: 'मीठे डोनट का गोल आकार क्या होता है?', clue: 'Yummy donut! 🍩', correct: { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, options: [{ name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }] },
  { id: 28, question: 'What shape is a diagonal cut bread sandwich?', hindi: 'तिरछे कटे हुए ब्रेड सैंडविच का आकार क्या होता है?', clue: 'Club sandwich! 🥪', correct: { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, options: [{ name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }, { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }] },
  { id: 29, question: 'What shape is a classic round ticking wall clock?', hindi: 'दीवार पर टिकी गोल घड़ी का आकार क्या होता है?', clue: 'Ticking clock! ⏰', correct: { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, options: [{ name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }] },
  { id: 30, question: 'What shape is a wrapped birthday gift present box?', hindi: 'जन्मदिन के सुंदर उपहार के डिब्बे का आकार क्या होता है?', clue: 'Gift box! 🎁', correct: { name: 'Cube', hindi: 'घन', emoji: '🎲' }, options: [{ name: 'Cube', hindi: 'घन', emoji: '🎲' }, { name: 'Sphere', hindi: 'गोलाकार', emoji: '⚽' }, { name: 'Cone', hindi: 'शंकु', emoji: '🍦' }, { name: 'Cylinder', hindi: 'बेलन', emoji: '🥫' }] },
  { id: 31, question: 'What shape is a curved green and red watermelon slice?', hindi: 'कटे हुए रसीले तरबूज की फांक का आकार क्या है?', clue: 'Watermelon slice! 🍉', correct: { name: 'Crescent', hindi: 'अर्धचंद्र', emoji: '🌙' }, options: [{ name: 'Crescent', hindi: 'अर्धचंद्र', emoji: '🌙' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }, { name: 'Cross', hindi: 'क्रॉस', emoji: '✚' }] },
  { id: 32, question: 'What shape is a flat LED television screen?', hindi: 'टेलीविज़न की चौड़ी स्क्रीन का आकार क्या होता है?', clue: 'TV screen! 📺', correct: { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, options: [{ name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }] },
  { id: 33, question: 'What shape is a bright orange traffic safety cone on the road?', hindi: 'सड़क पर रखे सुरक्षा कोन का आकार क्या होता है?', clue: 'Traffic cone! 🛟', correct: { name: 'Cone', hindi: 'शंकु', emoji: '🍦' }, options: [{ name: 'Cone', hindi: 'शंकु', emoji: '🍦' }, { name: 'Cylinder', hindi: 'बेलन', emoji: '🥫' }, { name: 'Sphere', hindi: 'गोलाकार', emoji: '⚽' }, { name: 'Cube', hindi: 'घन', emoji: '🎲' }] },
  { id: 34, question: 'What shape is a golden finger ring?', hindi: 'उंगली में पहनी जाने वाली सोने की अंगूठी का आकार क्या है?', clue: 'Finger ring! 💍', correct: { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, options: [{ name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Heart', hindi: 'दिल', emoji: '❤️' }] },
  { id: 35, question: 'What shape is the cover of your school storybook?', hindi: 'कहानी की किताब के कवर का आकार क्या होता है?', clue: 'Storybook cover! 📖', correct: { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, options: [{ name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }] },
  { id: 36, question: 'What shape is a bird egg sitting in the cozy nest?', hindi: 'घोंसले में रखे चिड़िया के अंडे का आकार क्या होता है?', clue: 'Bird egg! 🥚', correct: { name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }, options: [{ name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }] },
  { id: 37, question: 'What 6-sided shape do worker bees build in their hive?', hindi: 'मधुमक्खियाँ अपने छत्ते में कौन सा 6 भुजाओं वाला आकार बनाती हैं?', clue: 'Honeycomb cell! 🐝', correct: { name: 'Hexagon', hindi: 'षट्कोण', emoji: '⬡' }, options: [{ name: 'Hexagon', hindi: 'षट्कोण', emoji: '⬡' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Pentagon', hindi: 'पंचकोण', emoji: '⬟' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }] },
  { id: 38, question: 'What shape is a shirt button you fasten?', hindi: 'कमीज़ के बटन का आकार क्या होता है?', clue: 'Shirt button! 🔘', correct: { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, options: [{ name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }, { name: 'Cross', hindi: 'क्रॉस', emoji: '✚' }] },
  { id: 39, question: 'What 8-sided shape tells vehicles to STOP on the road?', hindi: 'गाड़ियों को रुकने का इशारा करने वाले रेड स्टॉप साइन का आकार क्या है?', clue: 'Stop road sign! 🛑', correct: { name: 'Octagon', hindi: 'अष्टकोण', emoji: '🛑' }, options: [{ name: 'Octagon', hindi: 'अष्टकोण', emoji: '🛑' }, { name: 'Hexagon', hindi: 'षट्कोण', emoji: '⬡' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }] },
  { id: 40, question: 'What shape is a long measuring ruler for drawing straight lines?', hindi: 'सीधी रेखा खींचने वाली लंबी स्केल का आकार क्या है?', clue: 'Measuring ruler! 📏', correct: { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, options: [{ name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }] },
  { id: 41, question: 'What shape is a conical birthday party hat with a tassel?', hindi: 'जन्मदिन की तिकोनी टोपी का आकार क्या होता है?', clue: 'Party cone hat! 🥳', correct: { name: 'Cone', hindi: 'शंकु', emoji: '🍦' }, options: [{ name: 'Cone', hindi: 'शंकु', emoji: '🍦' }, { name: 'Cube', hindi: 'घन', emoji: '🎲' }, { name: 'Sphere', hindi: 'गोलाकार', emoji: '⚽' }, { name: 'Cylinder', hindi: 'बेलन', emoji: '🥫' }] },
  { id: 42, question: 'What shape is a numbered rolling dice for board games?', hindi: 'बोर्ड गेम खेलने वाले पासे का 3D आकार क्या है?', clue: 'Game dice! 🎲', correct: { name: 'Cube', hindi: 'घन', emoji: '🎲' }, options: [{ name: 'Cube', hindi: 'घन', emoji: '🎲' }, { name: 'Sphere', hindi: 'गोलाकार', emoji: '⚽' }, { name: 'Cylinder', hindi: 'बेलन', emoji: '🥫' }, { name: 'Cone', hindi: 'शंकु', emoji: '🍦' }] },
  { id: 43, question: 'What shape is an inflated floating party balloon?', hindi: 'फुलाए हुए ग़ुब्बारे का आकार क्या होता है?', clue: 'Party balloon! 🎈', correct: { name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }, options: [{ name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }] },
  { id: 44, question: 'What shape is a paper letter mailing envelope?', hindi: 'चिट्ठी भेजने वाले लिफाफे का आकार क्या होता है?', clue: 'Mail envelope! ✉️', correct: { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, options: [{ name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }] },
  { id: 45, question: 'What shape is a graceful vanity makeup mirror?', hindi: 'चेहरा देखने वाले अंडाकार शीशे का आकार क्या है?', clue: 'Vanity mirror! 🪞', correct: { name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }, options: [{ name: 'Oval', hindi: 'अंडाकार', emoji: '🥚' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }] },
  { id: 46, question: 'What shape is a falling blue water droplet from rain?', hindi: 'आसमान से टपकती बारिश की बूंद का आकार क्या है?', clue: 'Raindrop! 💧', correct: { name: 'Teardrop', hindi: 'बूंद', emoji: '💧' }, options: [{ name: 'Teardrop', hindi: 'बूंद', emoji: '💧' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, { name: 'Star', hindi: 'तारा', emoji: '⭐' }] },
  { id: 47, question: 'What shape twinkles from a fairy magic wand?', hindi: 'जादुई छड़ी से निकलने वाले चमकते सितारे का आकार क्या है?', clue: 'Fairy sparkle! ✨', correct: { name: 'Star', hindi: 'तारा', emoji: '⭐' }, options: [{ name: 'Star', hindi: 'तारा', emoji: '⭐' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Diamond', hindi: 'हीरा', emoji: '💎' }] },
  { id: 48, question: 'What shape dances on paper to show a song tune?', hindi: 'गाना और संगीत दर्शाने वाले नोट का आकार क्या है?', clue: 'Music tune! 🎵', correct: { name: 'Music Note', hindi: 'संगीत स्वर', emoji: '🎵' }, options: [{ name: 'Music Note', hindi: 'संगीत स्वर', emoji: '🎵' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Cross', hindi: 'क्रॉस', emoji: '✚' }, { name: 'Arrow', hindi: 'तीर', emoji: '➡️' }] },
  { id: 49, question: 'What shape is a green grass outdoor soccer football pitch?', hindi: 'फुटबॉल के मैदान का आकार क्या होता है?', clue: 'Soccer field! ⚽', correct: { name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, options: [{ name: 'Rectangle', hindi: 'आयत', emoji: '▭' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }] },
  { id: 50, question: 'What shape do you get when you cut a round circle in half?', hindi: 'पूरे गोले को बीच से आधा काटने पर क्या आकार मिलता है?', clue: 'Half of a circle! 🌓', correct: { name: 'Semi-Circle', hindi: 'अर्धवृत्त', emoji: '🌓' }, options: [{ name: 'Semi-Circle', hindi: 'अर्धवृत्त', emoji: '🌓' }, { name: 'Circle', hindi: 'गोला', emoji: '⭕' }, { name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺' }, { name: 'Square', hindi: 'चौकोर', emoji: '⬜' }] },
];

export default function ShapeGame({ onBack }) {
  const { width: winWidth } = useWindowDimensions();
  const { topInset, bottomInset, isTablet, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const cols = isTablet || winWidth >= 600 ? 4 : 2;
  const optionCardWidth = Math.floor((Math.min(winWidth, 720) - 32 - (cols - 1) * 10) / cols);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [solvedList, setSolvedList] = useState([]);
  const [score, setScore] = useState(0);
  const [isCorrect, setIsCorrect] = useState(null);
  const { shakeStyle, triggerShake } = useShakeAnimation();
  const [won, setWon] = useState(false);
  const [showNavModal, setShowNavModal] = useState(false);

  const currentQ = QUESTIONS_50[questionIndex] || QUESTIONS_50[0];

  // Load progress (matching AlphabetScreen pattern)
  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        let raw = await safeStorage.getItem(STORAGE_KEY);
        if (!raw) {
          raw = await safeStorage.getItem(LEGACY_STORAGE_KEY);
        }
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            const savedSolved = Array.isArray(data.solved)
              ? data.solved
              : (Array.isArray(data.learnedQuestions) ? data.learnedQuestions : []);
            const savedIndex = typeof data.currentTargetIndex === 'number'
              ? data.currentTargetIndex
              : (typeof data.questionIndex === 'number' ? data.questionIndex : 0);

            if (savedSolved.length > 0) setSolvedList(savedSolved);
            if (typeof data.score === 'number') setScore(data.score);
            if (savedIndex >= 0 && savedIndex < QUESTIONS_50.length) {
              setQuestionIndex(savedIndex); // Resumes where child left off!
            }
          }
        }
      } catch (err) {
        console.warn('Error loading shape puzzle progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const saveProgress = async (solvedId, currentIdx = questionIndex) => {
    try {
      const nextSolved = Array.from(new Set([...solvedList, solvedId]));
      const nextScore = nextSolved.length;
      setSolvedList(nextSolved);
      setScore(nextScore);
      await safeStorage.setItem(STORAGE_KEY, {
        learnedQuestions: nextSolved,
        solved: nextSolved,
        score: nextScore,
        currentTargetIndex: currentIdx,
        questionIndex: currentIdx,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      console.warn('Error saving shape puzzle progress:', err);
    }
  };

  const speakQuestion = useCallback((q) => {
    if (!q) return;
    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (isHi && q.questionHi) {
      SoundHelper.speak(`${q.questionHi} ${q.clueHi || ''}`, { language: 'hi-IN' });
    } else {
      SoundHelper.speak(`${q.question} ${q.clue}`, { language: 'en-IN' });
    }
  }, []);

  useEffect(() => {
    setIsCorrect(null);
    speakQuestion(currentQ);
  }, [questionIndex, speakQuestion]);

  const handleSelectOption = (opt) => {
    if (isCorrect !== null || won) return;
    Vibration.vibrate(12);

    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (opt.name === currentQ.correct.name) {
      setIsCorrect(true);
      if (isHi) {
        SoundHelper.speak(`सही जवाब! यह है ${opt.hindi || opt.name}! आकार चैंपियन!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Correct! It's a ${opt.name}! ${opt.hindi}! Shape champion!`, { language: 'en-IN' });
      }
      const nextIdx = Math.min(QUESTIONS_50.length - 1, questionIndex + 1);
      saveProgress(currentQ.id, nextIdx);

      setTimeout(() => {
        if (questionIndex + 1 >= QUESTIONS_50.length) {
          setWon(true);
          if (isHi) {
            SoundHelper.speak('शानदार! आपने सभी 50 आकार पूरे कर लिए! आप शेप मास्टर हैं!', { language: 'hi-IN' });
          } else {
            SoundHelper.speak('Superb! You solved all 50 shape questions! You are the Ultimate Shape Master!', { language: 'en-IN' });
          }
        } else {
          setQuestionIndex(prev => prev + 1);
        }
      }, 700);
    } else {
      setIsCorrect(false);
      triggerShake();
      Vibration.vibrate(100);
      if (isHi) {
        SoundHelper.speak(`फिर कोशिश कीजिए! ढूंढिए ${currentQ.correct.hindi || currentQ.correct.name}`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Try again! Find ${currentQ.correct.name}`, { language: 'en-IN' });
      }
      setTimeout(() => setIsCorrect(null), 450);
    }
  };

  const jumpToQuestion = (idx) => {
    setQuestionIndex(idx);
    setShowNavModal(false);
    saveProgress(currentQ.id, idx);
  };

  const isCurrentSolved = solvedList.includes(currentQ.id);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

      {/* Royal Blue Header */}
      <LinearGradient colors={['#A46EFF', '#8243F5', '#6D28D9']} style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <AnimatedPressable scaleTo={0.9} onPress={onBack} style={styles.backBtn} activeOpacity={0.8}>
          <MaterialIcons name="arrow-back" size={24} color="#6D28D9" />
        </AnimatedPressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>🔺 Shape Puzzle</Text>
          <Text style={styles.headerSubtitle}>50 सवाल • 50 Shapes</Text>
        </View>

        <TouchableOpacity
          style={styles.levelCapsule}
          onPress={() => setShowNavModal(true)}
          activeOpacity={0.8}
        >
          <MaterialIcons name="grid-view" size={16} color="#FFFFFF" />
          <Text style={styles.levelCapsuleText}>Q {currentQ.id}/50</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Progress & Target Bar */}
      <View style={styles.infoBar}>
        <View style={styles.infoRow}>
          <Text style={styles.infoTarget}>
            🏆 Solved: <Text style={styles.infoTargetBold}>{score}/50</Text>
          </Text>
          <TouchableOpacity onPress={() => speakQuestion(currentQ)} style={styles.clueSoundBtn}>
            <MaterialIcons name="volume-up" size={18} color="#2563EB" />
            <Text style={styles.clueSoundText}>Hear Clue</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${Math.min(100, (score / 50) * 100)}%` },
            ]}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.scrollArea, { maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: Math.max(bottomInset + 20, 28) }]} showsVerticalScrollIndicator={false}>
        {/* Prominent Question Card */}
        <FadeSlideIn offsetY={10} duration={260} style={shakeStyle}>
<View style={styles.questionCard}>
          <View style={styles.qBadgeRow}>
            <View style={styles.qNumBadge}>
              <Text style={styles.qNumBadgeText}>QUESTION {currentQ.id} OF 50</Text>
            </View>
            {isCurrentSolved && (
              <View style={styles.solvedPill}>
                <MaterialIcons name="check" size={14} color="#FFFFFF" />
                <Text style={styles.solvedPillText}>Solved</Text>
              </View>
            )}
          </View>

          <Text style={styles.questionText}>{currentQ.question}</Text>
          <Text style={styles.hindiQuestionText}>{currentQ.hindi}</Text>

          <TouchableOpacity
            style={styles.soundCluePill}
            onPress={() => speakQuestion(currentQ)}
            activeOpacity={0.8}
          >
            <MaterialIcons name="volume-up" size={18} color="#1D4ED8" style={{ marginRight: 6 }} />
            <Text style={styles.soundClueText}>{currentQ.clue}</Text>
          </TouchableOpacity>
        </View>
</FadeSlideIn>

        {/* 4 Large, Clear Option Cards */}
        <View style={styles.optionsGrid}>
          {currentQ.options.map((opt, idx) => {
            const isTarget = opt.name === currentQ.correct.name;
            return (
              <AnimatedPressable scaleTo={0.93}
                key={`opt-${idx}-${opt.name}`}
                style={[
                  styles.optionCard,
                  { width: optionCardWidth },
                  isCorrect === true && isTarget && styles.optionCardCorrect,
                ]}
                onPress={() => handleSelectOption(opt)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={
                    isCorrect === true && isTarget
                      ? ['#ECFDF5', '#D1FAE5']
                      : ['#FFFFFF', '#F8FAFC']
                  }
                  style={styles.optionCardGradient}
                >
                  <Text style={styles.optionEmoji}>{opt.emoji}</Text>
                  <Text numberOfLines={1} style={styles.optionNameText}>
                    {opt.name}
                  </Text>
                  <Text numberOfLines={1} style={styles.optionHindiText}>
                    {opt.hindi}
                  </Text>
                  {isCorrect === true && isTarget && (
                    <View style={styles.correctCheckIcon}>
                      <MaterialIcons name="check-circle" size={20} color="#10B981" />
                    </View>
                  )}
                </LinearGradient>
              </AnimatedPressable>
            );
          })}
        </View>

        {/* Navigation Arrows Row */}
        <View style={styles.navArrowsRow}>
          <TouchableOpacity
            style={[styles.arrowNavBtn, questionIndex === 0 && styles.arrowNavBtnDisabled]}
            disabled={questionIndex === 0}
            onPress={() => setQuestionIndex(prev => Math.max(0, prev - 1))}
          >
            <MaterialIcons name="chevron-left" size={24} color="#FFFFFF" />
            <Text style={styles.arrowNavText}>Prev</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.allQBtn}
            onPress={() => setShowNavModal(true)}
          >
            <MaterialIcons name="apps" size={20} color="#1D4ED8" />
            <Text style={styles.allQBtnText}>All 50 Questions</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.arrowNavBtn, questionIndex === 49 && styles.arrowNavBtnDisabled]}
            disabled={questionIndex === 49}
            onPress={() => setQuestionIndex(prev => Math.min(49, prev + 1))}
          >
            <Text style={styles.arrowNavText}>Next</Text>
            <MaterialIcons name="chevron-right" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* WIN CELEBRATION MODAL */}
      <Modal visible={won} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <FadeSlideIn offsetY={16} initialScale={0.9} duration={300}>
<View style={styles.winCard}>
            {/* CLOSE ICON IN TOP OF RIGHT */}
            <TouchableOpacity
              style={styles.winCloseIconTopRight}
              onPress={() => setWon(false)}
              activeOpacity={0.8}
            >
              <MaterialIcons name="close" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={styles.winHeader}>
              <Text style={styles.winCrown}>👑</Text>
              <Text style={styles.winTitle}>SHAPE MASTER CHAMPION!</Text>
              <Text style={styles.winSubtitle}>आपने सभी 50 आकारों के सही जवाब दिए!</Text>
            </LinearGradient>

            <View style={styles.winBody}>
              <View style={styles.starsRow}>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>🔺</Text>
                <Text style={styles.starIcon}>⭐</Text>
              </View>

              <Text style={styles.winScoreText}>
                50 / 50 Shape Challenges Solved! 🏆
              </Text>

              <TouchableOpacity
                style={styles.chooseLevelBtn}
                onPress={() => {
                  setWon(false);
                  setShowNavModal(true);
                }}
                activeOpacity={0.85}
              >
                <LinearGradient colors={['#10B981', '#059669']} style={styles.btnGradient}>
                  <Text style={styles.btnGradientText}>Review All 50 Questions 📋</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
</FadeSlideIn>
<CelebrationConfetti active={won} />
        </View>
      </Modal>

      {/* 50 QUESTIONS NAVIGATOR MODAL */}
      <Modal visible={showNavModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.navModalCard}>
            <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={styles.navModalHeader}>
              <View>
                <Text style={styles.navModalTitle}>🔺 50 Shape Questions</Text>
                <Text style={styles.navModalSubtitle}>आकार पहेली सूची (1 से 50)</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowNavModal(false)}
                style={styles.modalCloseBtn}
              >
                <MaterialIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.navModalGrid} showsVerticalScrollIndicator={false}>
              {QUESTIONS_50.map((q, idx) => {
                const isSolved = solvedList.includes(q.id);
                const isCurrent = idx === questionIndex;
                return (
                  <TouchableOpacity
                    key={`shape-tile-${q.id}`}
                    style={[
                      styles.qTile,
                      isSolved && styles.qTileSolved,
                      isCurrent && styles.qTileCurrent,
                    ]}
                    onPress={() => jumpToQuestion(idx)}
                  >
                    <Text style={styles.qTileEmoji}>{q.correct.emoji}</Text>
                    <Text
                      style={[
                        styles.qTileNum,
                        isCurrent && styles.qTileNumCurrent,
                      ]}
                    >
                      {q.id}
                    </Text>
                    {isSolved && (
                      <View style={styles.qTileCheck}>
                        <MaterialIcons name="check" size={10} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    paddingTop: 12,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitleWrap: { flex: 1, marginLeft: 12 },
  headerTitle: { fontSize: 19, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.2 },
  headerSubtitle: { fontSize: 12.5, color: 'rgba(255, 255, 255, 0.92)', fontWeight: '700', marginTop: 1 },
  levelCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  levelCapsuleText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
  infoBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#BFDBFE',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoTarget: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  infoTargetBold: { fontSize: 17, fontWeight: '900', color: '#2563EB' },
  clueSoundBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  clueSoundText: { fontSize: 12, fontWeight: '800', color: '#1D4ED8' },
  progressBarTrack: {
    width: '100%',
    height: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#3B82F6', borderRadius: 5 },
  scrollArea: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24 },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#93C5FD',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    marginBottom: 16,
  },
  qBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 10,
  },
  qNumBadge: {
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  qNumBadgeText: { color: '#FFFFFF', fontWeight: '900', fontSize: 11, letterSpacing: 0.5 },
  solvedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 2,
  },
  solvedPillText: { color: '#FFFFFF', fontWeight: '800', fontSize: 11 },
  questionText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 25,
    marginVertical: 4,
  },
  hindiQuestionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4B5563',
    textAlign: 'center',
    marginTop: 2,
  },
  soundCluePill: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  soundClueText: { fontSize: 13, fontWeight: '800', color: '#1D4ED8' },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  optionCard: {
    width: '48%',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#BFDBFE',
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  optionCardCorrect: { borderColor: '#10B981', borderWidth: 3, transform: [{ scale: 1.02 }] },
  optionCardGradient: {
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  optionEmoji: { fontSize: 38 },
  optionNameText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 6,
    textAlign: 'center',
  },
  optionHindiText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  correctCheckIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  navArrowsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    gap: 8,
  },
  arrowNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    gap: 2,
  },
  arrowNavBtnDisabled: { backgroundColor: '#CBD5E1', opacity: 0.6 },
  arrowNavText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  allQBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DBEAFE',
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#93C5FD',
    gap: 6,
  },
  allQBtnText: { color: '#1D4ED8', fontWeight: '900', fontSize: 13 },

  /* WIN MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  winCard: {
    width: '90%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 10,
    position: 'relative',
  },
  winCloseIconTopRight: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  winHeader: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  winCrown: { fontSize: 44, marginBottom: 4 },
  winTitle: { fontSize: 20, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.5 },
  winSubtitle: { fontSize: 13, color: '#DBEAFE', fontWeight: '700', marginTop: 2, textAlign: 'center' },
  winBody: { padding: 20, alignItems: 'center' },
  starsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  starIcon: { fontSize: 32 },
  winScoreText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 18,
  },
  chooseLevelBtn: { width: '100%', borderRadius: 16, overflow: 'hidden' },
  btnGradient: {
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGradientText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15 },

  /* 50 QUESTIONS NAV MODAL */
  navModalCard: {
    width: '94%',
    maxHeight: '82%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 10,
  },
  navModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  navModalTitle: { fontSize: 18, fontWeight: '900', color: '#FFFFFF' },
  navModalSubtitle: { fontSize: 12, color: '#DBEAFE', fontWeight: '700', marginTop: 2 },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navModalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    justifyContent: 'space-between',
  },
  qTile: {
    width: '18%',
    aspectRatio: 1,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  qTileSolved: { backgroundColor: '#ECFDF5', borderColor: '#10B981' },
  qTileCurrent: { borderColor: '#1D4ED8', borderWidth: 2.5, backgroundColor: '#DBEAFE' },
  qTileEmoji: { fontSize: 18 },
  qTileNum: { fontSize: 11, fontWeight: '900', color: '#0F172A', marginTop: 1 },
  qTileNumCurrent: { color: '#1D4ED8' },
  qTileCheck: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
});