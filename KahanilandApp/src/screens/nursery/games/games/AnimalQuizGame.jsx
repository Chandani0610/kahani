// src/screens/nursery/games/games/AnimalQuizGame.jsx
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

const STORAGE_KEY = '@kahaniland_animal_quiz_progress';
const LEGACY_STORAGE_KEY = '@nursery_animal_quiz_v2';

// 50 Educational Animal Questions
const QUESTIONS_50 = [
  { id: 1, question: 'Who is the King of the Jungle?', hindi: 'जंगल का राजा कौन है?', sound: 'Roar! 🦁', correct: { name: 'Lion', hindi: 'शेर', emoji: '🦁' }, options: [{ name: 'Lion', hindi: 'शेर', emoji: '🦁' }, { name: 'Monkey', hindi: 'बंदर', emoji: '🐒' }, { name: 'Rabbit', hindi: 'खरगोश', emoji: '🐰' }, { name: 'Deer', hindi: 'हिरण', emoji: '🦌' }] },
  { id: 2, question: 'Which animal has a long trunk and big ears?', hindi: 'किस जानवर की लंबी सूंड और बड़े कान होते हैं?', sound: 'Trumpet! 🐘', correct: { name: 'Elephant', hindi: 'हाथी', emoji: '🐘' }, options: [{ name: 'Elephant', hindi: 'हाथी', emoji: '🐘' }, { name: 'Horse', hindi: 'घोड़ा', emoji: '🐴' }, { name: 'Pig', hindi: 'सुअर', emoji: '🐷' }, { name: 'Cow', hindi: 'गाय', emoji: '🐮' }] },
  { id: 3, question: 'Who loves sweet bananas and swings on trees?', hindi: 'पेड़ों पर झूलने वाला और केला खाने वाला कौन है?', sound: 'Chatter! 🐒', correct: { name: 'Monkey', hindi: 'बंदर', emoji: '🐒' }, options: [{ name: 'Monkey', hindi: 'बंदर', emoji: '🐒' }, { name: 'Tiger', hindi: 'बाघ', emoji: '🐯' }, { name: 'Dog', hindi: 'कुत्ता', emoji: '🐕' }, { name: 'Bear', hindi: 'भालू', emoji: '🐻' }] },
  { id: 4, question: 'Which big cat has black and orange stripes?', hindi: 'काली और नारंगी धारियों वाला राष्ट्रीय पशु कौन सा है?', sound: 'Grrr! 🐯', correct: { name: 'Tiger', hindi: 'बाघ', emoji: '🐯' }, options: [{ name: 'Tiger', hindi: 'बाघ', emoji: '🐯' }, { name: 'Cat', hindi: 'बिल्ली', emoji: '🐱' }, { name: 'Wolf', hindi: 'भेड़िया', emoji: '🐺' }, { name: 'Fox', hindi: 'लोमड़ी', emoji: '🦊' }] },
  { id: 5, question: 'Who is the tallest animal with a very long neck?', hindi: 'सबसे लंबी गर्दन वाला जानवर कौन सा है?', sound: 'Hummm! 🦒', correct: { name: 'Giraffe', hindi: 'जिराफ़', emoji: '🦒' }, options: [{ name: 'Giraffe', hindi: 'जिराफ़', emoji: '🦒' }, { name: 'Camel', hindi: 'ऊंट', emoji: '🐫' }, { name: 'Horse', hindi: 'घोड़ा', emoji: '🐴' }, { name: 'Deer', hindi: 'हिरण', emoji: '🦌' }] },
  { id: 6, question: 'Which animal has black and white zebra stripes?', hindi: 'काली और सफेद धारियों वाला जानवर कौन है?', sound: 'Neigh! 🦓', correct: { name: 'Zebra', hindi: 'ज़ेबरा', emoji: '🦓' }, options: [{ name: 'Zebra', hindi: 'ज़ेबरा', emoji: '🦓' }, { name: 'Cow', hindi: 'गाय', emoji: '🐮' }, { name: 'Dog', hindi: 'कुत्ता', emoji: '🐕' }, { name: 'Panda', hindi: 'पांडा', emoji: '🐼' }] },
  { id: 7, question: 'Who hops around carrying a baby in its pouch?', hindi: 'अपने पेट की थैली में बच्चा लेकर कूदने वाला कौन है?', sound: 'Boing! 🦘', correct: { name: 'Kangaroo', hindi: 'कंगारू', emoji: '🦘' }, options: [{ name: 'Kangaroo', hindi: 'कंगारू', emoji: '🦘' }, { name: 'Rabbit', hindi: 'खरगोश', emoji: '🐰' }, { name: 'Frog', hindi: 'मेंढक', emoji: '🐸' }, { name: 'Sheep', hindi: 'भेड़', emoji: '🐑' }] },
  { id: 8, question: 'Who wags its tail, guards the home and says Woof?', hindi: 'पूंछ हिलाने वाला और वफादार दोस्त कौन है?', sound: 'Woof woof! 🐕', correct: { name: 'Dog', hindi: 'कुत्ता', emoji: '🐕' }, options: [{ name: 'Dog', hindi: 'कुत्ता', emoji: '🐕' }, { name: 'Cat', hindi: 'बिल्ली', emoji: '🐱' }, { name: 'Goat', hindi: 'बकरी', emoji: '🐐' }, { name: 'Pig', hindi: 'सुअर', emoji: '🐷' }] },
  { id: 9, question: 'Which cute pet drinks milk and says Meow?', hindi: 'दूध पीने वाली और म्याऊं-म्याऊं करने वाली कौन है?', sound: 'Meow meow! 🐱', correct: { name: 'Cat', hindi: 'बिल्ली', emoji: '🐱' }, options: [{ name: 'Cat', hindi: 'बिल्ली', emoji: '🐱' }, { name: 'Rabbit', hindi: 'खरगोश', emoji: '🐰' }, { name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }, { name: 'Mouse', hindi: 'चूहा', emoji: '🐭' }] },
  { id: 10, question: 'Who gives us healthy sweet milk and says Moo?', hindi: 'हमें मीठा दूध देने वाली प्यारी गैया कौन है?', sound: 'Moo moo! 🐮', correct: { name: 'Cow', hindi: 'गाय', emoji: '🐮' }, options: [{ name: 'Cow', hindi: 'गाय', emoji: '🐮' }, { name: 'Horse', hindi: 'घोड़ा', emoji: '🐴' }, { name: 'Lion', hindi: 'शेर', emoji: '🦁' }, { name: 'Bear', hindi: 'भालू', emoji: '🐻' }] },
  { id: 11, question: 'Which fast runner with hooves says Neigh?', hindi: 'तेज़ दौड़ने वाला और हिनहिनाने वाला जानवर कौन है?', sound: 'Neigh neigh! 🐴', correct: { name: 'Horse', hindi: 'घोड़ा', emoji: '🐴' }, options: [{ name: 'Horse', hindi: 'घोड़ा', emoji: '🐴' }, { name: 'Camel', hindi: 'ऊंट', emoji: '🐫' }, { name: 'Elephant', hindi: 'हाथी', emoji: '🐘' }, { name: 'Sheep', hindi: 'भेड़', emoji: '🐑' }] },
  { id: 12, question: 'Who swims in water and says Quack Quack?', hindi: 'पानी में तैरने वाली और क्वैक-क्वैक करने वाली कौन है?', sound: 'Quack quack! 🦆', correct: { name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }, options: [{ name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }, { name: 'Frog', hindi: 'मेंढक', emoji: '🐸' }, { name: 'Fish', hindi: 'मछली', emoji: '🐟' }, { name: 'Bird', hindi: 'चिड़िया', emoji: '🐦' }] },
  { id: 13, question: 'Who gives us soft warm wool and says Baa?', hindi: 'हमें गर्म ऊन देने वाली और बा-बा करने वाली कौन है?', sound: 'Baa baa! 🐑', correct: { name: 'Sheep', hindi: 'भेड़', emoji: '🐑' }, options: [{ name: 'Sheep', hindi: 'भेड़', emoji: '🐑' }, { name: 'Goat', hindi: 'बकरी', emoji: '🐐' }, { name: 'Dog', hindi: 'कुत्ता', emoji: '🐕' }, { name: 'Pig', hindi: 'सुअर', emoji: '🐷' }] },
  { id: 14, question: 'Which pink farm animal loves mud and says Oink?', hindi: 'कीचड़ में नहाने वाला और ओइंक करने वाला कौन है?', sound: 'Oink oink! 🐷', correct: { name: 'Pig', hindi: 'सुअर', emoji: '🐷' }, options: [{ name: 'Pig', hindi: 'सुअर', emoji: '🐷' }, { name: 'Cow', hindi: 'गाय', emoji: '🐮' }, { name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }, { name: 'Horse', hindi: 'घोड़ा', emoji: '🐴' }] },
  { id: 15, question: 'Who has long ears, loves carrots and hops?', hindi: 'लंबे कान वाला और गाजर खाने वाला प्यारा जीव कौन है?', sound: 'Hop hop! 🐰', correct: { name: 'Rabbit', hindi: 'खरगोश', emoji: '🐰' }, options: [{ name: 'Rabbit', hindi: 'खरगोश', emoji: '🐰' }, { name: 'Mouse', hindi: 'चूहा', emoji: '🐭' }, { name: 'Frog', hindi: 'मेंढक', emoji: '🐸' }, { name: 'Cat', hindi: 'बिल्ली', emoji: '🐱' }] },
  { id: 16, question: 'Who loves sweet honey and sleeps all winter?', hindi: 'मीठा शहद खाने वाला और भालू कौन है?', sound: 'Growl! 🐻', correct: { name: 'Bear', hindi: 'भालू', emoji: '🐻' }, options: [{ name: 'Bear', hindi: 'भालू', emoji: '🐻' }, { name: 'Lion', hindi: 'शेर', emoji: '🦁' }, { name: 'Tiger', hindi: 'बाघ', emoji: '🐯' }, { name: 'Panda', hindi: 'पांडा', emoji: '🐼' }] },
  { id: 17, question: 'Who leaps in the rain and says Ribbit Ribbit?', hindi: 'बारिश में टर्र-टर्र कूदने वाला हरा मेंढक कौन है?', sound: 'Ribbit ribbit! 🐸', correct: { name: 'Frog', hindi: 'मेंढक', emoji: '🐸' }, options: [{ name: 'Frog', hindi: 'मेंढक', emoji: '🐸' }, { name: 'Fish', hindi: 'मछली', emoji: '🐟' }, { name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }, { name: 'Snake', hindi: 'सांप', emoji: '🐍' }] },
  { id: 18, question: 'Which flightless bird waddles on Antarctica ice?', hindi: 'बर्फ पर चलने वाला काला और सफेद पक्षी कौन सा है?', sound: 'Squawk! 🐧', correct: { name: 'Penguin', hindi: 'पेंगुइन', emoji: '🐧' }, options: [{ name: 'Penguin', hindi: 'पेंगुइन', emoji: '🐧' }, { name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }, { name: 'Owl', hindi: 'उल्लू', emoji: '🦉' }, { name: 'Parrot', hindi: 'तोता', emoji: '🦜' }] },
  { id: 19, question: 'Who is the playful smart animal jumping in the sea?', hindi: 'समुद्र में उछल-कूद करने वाली प्यारी डॉलफिन कौन है?', sound: 'Click click! 🐬', correct: { name: 'Dolphin', hindi: 'डॉलफिन', emoji: '🐬' }, options: [{ name: 'Dolphin', hindi: 'डॉलफिन', emoji: '🐬' }, { name: 'Shark', hindi: 'शार्क', emoji: '🦈' }, { name: 'Crab', hindi: 'केकड़ा', emoji: '🦀' }, { name: 'Turtle', hindi: 'कछुआ', emoji: '🐢' }] },
  { id: 20, question: 'Who is the biggest animal in the deep ocean?', hindi: 'समुद्र का सबसे विशालकाय जीव कौन सा है?', sound: 'Whoosh! 🐋', correct: { name: 'Whale', hindi: 'व्हेल', emoji: '🐋' }, options: [{ name: 'Whale', hindi: 'व्हेल', emoji: '🐋' }, { name: 'Shark', hindi: 'शार्क', emoji: '🦈' }, { name: 'Octopus', hindi: 'ऑक्टोपस', emoji: '🐙' }, { name: 'Fish', hindi: 'मछली', emoji: '🐟' }] },
  { id: 21, question: 'Who hugs eucalyptus trees and lives in Australia?', hindi: 'पेड़ों से लिपटकर सोने वाला प्यारा कोआला कौन है?', sound: 'Squeak! 🐨', correct: { name: 'Koala', hindi: 'कोआला', emoji: '🐨' }, options: [{ name: 'Koala', hindi: 'कोआला', emoji: '🐨' }, { name: 'Panda', hindi: 'पांडा', emoji: '🐼' }, { name: 'Monkey', hindi: 'बंदर', emoji: '🐒' }, { name: 'Sloth', hindi: 'स्लॉथ', emoji: '🦥' }] },
  { id: 22, question: 'Who is called the Ship of the Desert with a hump?', hindi: 'रेगिस्तान का जहाज़ किसे कहा जाता है?', sound: 'Grunt! 🐫', correct: { name: 'Camel', hindi: 'ऊंट', emoji: '🐫' }, options: [{ name: 'Camel', hindi: 'ऊंट', emoji: '🐫' }, { name: 'Horse', hindi: 'घोड़ा', emoji: '🐴' }, { name: 'Elephant', hindi: 'हाथी', emoji: '🐘' }, { name: 'Giraffe', hindi: 'जिराफ़', emoji: '🦒' }] },
  { id: 23, question: 'Which river reptile has strong jaws and sharp teeth?', hindi: 'नदी का शक्तिशाली शिकारी मगरमच्छ कौन है?', sound: 'Snap snap! 🐊', correct: { name: 'Crocodile', hindi: 'मगरमच्छ', emoji: '🐊' }, options: [{ name: 'Crocodile', hindi: 'मगरमच्छ', emoji: '🐊' }, { name: 'Turtle', hindi: 'कछुआ', emoji: '🐢' }, { name: 'Snake', hindi: 'सांप', emoji: '🐍' }, { name: 'Frog', hindi: 'मेंढक', emoji: '🐸' }] },
  { id: 24, question: 'Who is clever with a big bushy orange tail?', hindi: 'चालाक और घनी पूंछ वाला जंगली जानवर कौन है?', sound: 'Yip yip! 🦊', correct: { name: 'Fox', hindi: 'लोमड़ी', emoji: '🦊' }, options: [{ name: 'Fox', hindi: 'लोमड़ी', emoji: '🦊' }, { name: 'Wolf', hindi: 'भेड़िया', emoji: '🐺' }, { name: 'Dog', hindi: 'कुत्ता', emoji: '🐕' }, { name: 'Cat', hindi: 'बिल्ली', emoji: '🐱' }] },
  { id: 25, question: 'Who howls at the full moon in the dark forest?', hindi: 'रात में चाँद को देखकर हूकने वाला भेड़िया कौन है?', sound: 'Awoooo! 🐺', correct: { name: 'Wolf', hindi: 'भेड़िया', emoji: '🐺' }, options: [{ name: 'Wolf', hindi: 'भेड़िया', emoji: '🐺' }, { name: 'Fox', hindi: 'लोमड़ी', emoji: '🦊' }, { name: 'Dog', hindi: 'कुत्ता', emoji: '🐕' }, { name: 'Bear', hindi: 'भालू', emoji: '🐻' }] },
  { id: 26, question: 'Which wise night bird has big eyes and says Hoot?', hindi: 'रात में जागने वाला और हूट करने वाला उल्लू कौन है?', sound: 'Hoot hoot! 🦉', correct: { name: 'Owl', hindi: 'उल्लू', emoji: '🦉' }, options: [{ name: 'Owl', hindi: 'उल्लू', emoji: '🦉' }, { name: 'Parrot', hindi: 'तोता', emoji: '🦜' }, { name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }, { name: 'Eagle', hindi: 'बाज़', emoji: '🦅' }] },
  { id: 27, question: 'Which green bird with a red beak can talk?', hindi: 'लाल चोंच वाला और इंसानों की तरह बोलने वाला तोता कौन है?', sound: 'Mithoo mithoo! 🦜', correct: { name: 'Parrot', hindi: 'तोता', emoji: '🦜' }, options: [{ name: 'Parrot', hindi: 'तोता', emoji: '🦜' }, { name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }, { name: 'Peacock', hindi: 'मोर', emoji: '🦚' }, { name: 'Owl', hindi: 'उल्लू', emoji: '🦉' }] },
  { id: 28, question: 'Which national bird opens colorful feathers in rain?', hindi: 'बारिश में पंख फैलाकर नाचने वाला राष्ट्रीय पक्षी कौन है?', sound: 'Pee-hu pee-hu! 🦚', correct: { name: 'Peacock', hindi: 'मोर', emoji: '🦚' }, options: [{ name: 'Peacock', hindi: 'मोर', emoji: '🦚' }, { name: 'Parrot', hindi: 'तोता', emoji: '🦜' }, { name: 'Penguin', hindi: 'पेंगुइन', emoji: '🐧' }, { name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }] },
  { id: 29, question: 'Who is the gentle runner with beautiful branch antlers?', hindi: 'सुंदर सींगों वाला और तेज़ भागने वाला हिरण कौन है?', sound: 'Leap leap! 🦌', correct: { name: 'Deer', hindi: 'हिरण', emoji: '🦌' }, options: [{ name: 'Deer', hindi: 'हिरण', emoji: '🦌' }, { name: 'Cow', hindi: 'गाय', emoji: '🐮' }, { name: 'Horse', hindi: 'घोड़ा', emoji: '🐴' }, { name: 'Goat', hindi: 'बकरी', emoji: '🐐' }] },
  { id: 30, question: 'Who loves floating in river water all day?', hindi: 'दिनभर नदी में पानी में रहने वाला विशाल दरियाई घोड़ा कौन है?', sound: 'Splash! 🦛', correct: { name: 'Hippo', hindi: 'दरियाई घोड़ा', emoji: '🦛' }, options: [{ name: 'Hippo', hindi: 'दरियाई घोड़ा', emoji: '🦛' }, { name: 'Rhino', hindi: 'गैंडा', emoji: '🦏' }, { name: 'Elephant', hindi: 'हाथी', emoji: '🐘' }, { name: 'Crocodile', hindi: 'मगरमच्छ', emoji: '🐊' }] },
  { id: 31, question: 'Which strong animal has a big horn on its snout?', hindi: 'अपनी नाक पर एक मज़बूत सींग वाला गैंडा कौन सा है?', sound: 'Snort! 🦏', correct: { name: 'Rhino', hindi: 'गैंडा', emoji: '🦏' }, options: [{ name: 'Rhino', hindi: 'गैंडा', emoji: '🦏' }, { name: 'Hippo', hindi: 'दरियाई घोड़ा', emoji: '🦛' }, { name: 'Elephant', hindi: 'हाथी', emoji: '🐘' }, { name: 'Bull', hindi: 'सांड', emoji: '🐂' }] },
  { id: 32, question: 'Who is the fastest land animal on planet Earth?', hindi: 'ज़मीन पर दुनिया का सबसे तेज़ दौड़ने वाला चीता कौन है?', sound: 'Zoom zoom! 🐆', correct: { name: 'Cheetah', hindi: 'चीता', emoji: '🐆' }, options: [{ name: 'Cheetah', hindi: 'चीता', emoji: '🐆' }, { name: 'Lion', hindi: 'शेर', emoji: '🦁' }, { name: 'Horse', hindi: 'घोड़ा', emoji: '🐴' }, { name: 'Deer', hindi: 'हिरण', emoji: '🦌' }] },
  { id: 33, question: 'Who climbs trees quickly and gathers nuts?', hindi: 'पेड़ों पर फुदकने वाली और अखरोट खाने वाली गिलहरी कौन है?', sound: 'Squeak squeak! 🐿️', correct: { name: 'Squirrel', hindi: 'गिलहरी', emoji: '🐿️' }, options: [{ name: 'Squirrel', hindi: 'गिलहरी', emoji: '🐿️' }, { name: 'Rabbit', hindi: 'खरगोश', emoji: '🐰' }, { name: 'Mouse', hindi: 'चूहा', emoji: '🐭' }, { name: 'Monkey', hindi: 'बंदर', emoji: '🐒' }] },
  { id: 34, question: 'Which reptile has no legs and hisses softly?', hindi: 'बिना पैरों के रेंगने वाला और फुफकारने वाला सांप कौन है?', sound: 'Hissss! 🐍', correct: { name: 'Snake', hindi: 'सांप', emoji: '🐍' }, options: [{ name: 'Snake', hindi: 'सांप', emoji: '🐍' }, { name: 'Crocodile', hindi: 'मगरमच्छ', emoji: '🐊' }, { name: 'Turtle', hindi: 'कछुआ', emoji: '🐢' }, { name: 'Frog', hindi: 'मेंढक', emoji: '🐸' }] },
  { id: 35, question: 'Who walks slowly and carries a hard shell house?', hindi: 'धीमी चाल चलने वाला और सख्त खोल वाला कछुआ कौन है?', sound: 'Slow & steady! 🐢', correct: { name: 'Turtle', hindi: 'कछुआ', emoji: '🐢' }, options: [{ name: 'Turtle', hindi: 'कछुआ', emoji: '🐢' }, { name: 'Crab', hindi: 'केकड़ा', emoji: '🦀' }, { name: 'Frog', hindi: 'मेंढक', emoji: '🐸' }, { name: 'Snake', hindi: 'सांप', emoji: '🐍' }] },
  { id: 36, question: 'Who has colorful wings and flutters on sweet flowers?', hindi: 'रंग-बिरंगे पंखों वाली सुंदर तितली कौन सी है?', sound: 'Flutter flutter! 🦋', correct: { name: 'Butterfly', hindi: 'तितली', emoji: '🦋' }, options: [{ name: 'Butterfly', hindi: 'तितली', emoji: '🦋' }, { name: 'Bee', hindi: 'मधुमक्खी', emoji: '🐝' }, { name: 'Bird', hindi: 'चिड़िया', emoji: '🐦' }, { name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }] },
  { id: 37, question: 'Who buzzes around making sweet golden honey?', hindi: 'मीठा शहद बनाने वाली और भिनभिनाने वाली मधुमक्खी कौन है?', sound: 'Buzzzz! 🐝', correct: { name: 'Honeybee', hindi: 'मधुमक्खी', emoji: '🐝' }, options: [{ name: 'Honeybee', hindi: 'मधुमक्खी', emoji: '🐝' }, { name: 'Butterfly', hindi: 'तितली', emoji: '🦋' }, { name: 'Ant', hindi: 'चींटी', emoji: '🐜' }, { name: 'Fly', hindi: 'मक्खी', emoji: '🪰' }] },
  { id: 38, question: 'Who is the fierce ocean hunter with a sharp fin?', hindi: 'समुद्र का तेज़ और पैने दांतों वाला शिकारी शार्क कौन है?', sound: 'Chomp chomp! 🦈', correct: { name: 'Shark', hindi: 'शार्क', emoji: '🦈' }, options: [{ name: 'Shark', hindi: 'शार्क', emoji: '🦈' }, { name: 'Dolphin', hindi: 'डॉलफिन', emoji: '🐬' }, { name: 'Whale', hindi: 'व्हेल', emoji: '🐋' }, { name: 'Fish', hindi: 'मछली', emoji: '🐟' }] },
  { id: 39, question: 'Which ocean animal has eight long wiggly arms?', hindi: 'समुद्र का आठ भुजाओं वाला अनोखा जीव कौन है?', sound: 'Swish swish! 🐙', correct: { name: 'Octopus', hindi: 'ऑक्टोपस', emoji: '🐙' }, options: [{ name: 'Octopus', hindi: 'ऑक्टोपस', emoji: '🐙' }, { name: 'Crab', hindi: 'केकड़ा', emoji: '🦀' }, { name: 'Fish', hindi: 'मछली', emoji: '🐟' }, { name: 'Turtle', hindi: 'कछुआ', emoji: '🐢' }] },
  { id: 40, question: 'Who has pincers and walks sideways on sea sand?', hindi: 'समुद्र किनारे तिरछा चलने वाला केकड़ा कौन है?', sound: 'Click clack! 🦀', correct: { name: 'Crab', hindi: 'केकड़ा', emoji: '🦀' }, options: [{ name: 'Crab', hindi: 'केकड़ा', emoji: '🦀' }, { name: 'Octopus', hindi: 'ऑक्टोपस', emoji: '🐙' }, { name: 'Turtle', hindi: 'कछुआ', emoji: '🐢' }, { name: 'Frog', hindi: 'मेंढक', emoji: '🐸' }] },
  { id: 41, question: 'Who loves climbing hills and rocks, and says Meh?', hindi: 'पहाड़ों पर चढ़ने वाली और मैं-मैं करने वाली बकरी कौन है?', sound: 'Meh meh! 🐐', correct: { name: 'Goat', hindi: 'बकरी', emoji: '🐐' }, options: [{ name: 'Goat', hindi: 'बकरी', emoji: '🐐' }, { name: 'Sheep', hindi: 'भेड़', emoji: '🐑' }, { name: 'Cow', hindi: 'गाय', emoji: '🐮' }, { name: 'Horse', hindi: 'घोड़ा', emoji: '🐴' }] },
  { id: 42, question: 'Who crows Cock-a-doodle-doo at sunrise?', hindi: 'सुबह-सुबह बाँग देकर सबको जगाने वाला मुर्गा कौन है?', sound: 'Cock-a-doodle-doo! 🐓', correct: { name: 'Rooster', hindi: 'मुर्गा', emoji: '🐓' }, options: [{ name: 'Rooster', hindi: 'मुर्गा', emoji: '🐓' }, { name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }, { name: 'Bird', hindi: 'चिड़िया', emoji: '🐦' }, { name: 'Parrot', hindi: 'तोता', emoji: '🦜' }] },
  { id: 43, question: 'Which tall pink bird loves standing on one leg?', hindi: 'एक पैर पर खड़े होने वाला सुंदर गुलाबी राजहंस कौन है?', sound: 'Honk! 🦩', correct: { name: 'Flamingo', hindi: 'राजहंस', emoji: '🦩' }, options: [{ name: 'Flamingo', hindi: 'राजहंस', emoji: '🦩' }, { name: 'Peacock', hindi: 'मोर', emoji: '🦚' }, { name: 'Duck', hindi: 'बत्तख', emoji: '🦆' }, { name: 'Penguin', hindi: 'पेंगुइन', emoji: '🐧' }] },
  { id: 44, question: 'Who is the strong and gentle giant forest ape?', hindi: 'जंगल का सबसे ताक़तवर और समझदार गोरिल्ला कौन है?', sound: 'Chest beat! 🦍', correct: { name: 'Gorilla', hindi: 'गोरिल्ला', emoji: '🦍' }, options: [{ name: 'Gorilla', hindi: 'गोरिल्ला', emoji: '🦍' }, { name: 'Monkey', hindi: 'बंदर', emoji: '🐒' }, { name: 'Bear', hindi: 'भालू', emoji: '🐻' }, { name: 'Lion', hindi: 'शेर', emoji: '🦁' }] },
  { id: 45, question: 'Who is black and white, loves bamboo and lives in China?', hindi: 'बांस की पत्तियां खाने वाला प्यारा पांडा कौन है?', sound: 'Nom nom! 🐼', correct: { name: 'Panda', hindi: 'पांडा', emoji: '🐼' }, options: [{ name: 'Panda', hindi: 'पांडा', emoji: '🐼' }, { name: 'Koala', hindi: 'कोआला', emoji: '🐨' }, { name: 'Bear', hindi: 'भालू', emoji: '🐻' }, { name: 'Zebra', hindi: 'ज़ेबरा', emoji: '🦓' }] },
  { id: 46, question: 'Who is the slowest moving animal hanging on trees?', hindi: 'दुनिया का सबसे धीमा चलने वाला सुस्त स्लॉथ कौन है?', sound: 'Yawn! 🦥', correct: { name: 'Sloth', hindi: 'स्लॉथ', emoji: '🦥' }, options: [{ name: 'Sloth', hindi: 'स्लॉथ', emoji: '🦥' }, { name: 'Koala', hindi: 'कोआला', emoji: '🐨' }, { name: 'Monkey', hindi: 'बंदर', emoji: '🐒' }, { name: 'Turtle', hindi: 'कछुआ', emoji: '🐢' }] },
  { id: 47, question: 'Which tiny animal rolls into a spiky prickly ball?', hindi: 'कांटों से भरा गोल गेंद बनने वाला साही कौन है?', sound: 'Prickle! 🦔', correct: { name: 'Hedgehog', hindi: 'साही', emoji: '🦔' }, options: [{ name: 'Hedgehog', hindi: 'साही', emoji: '🦔' }, { name: 'Rabbit', hindi: 'खरगोश', emoji: '🐰' }, { name: 'Mouse', hindi: 'चूहा', emoji: '🐭' }, { name: 'Turtle', hindi: 'कछुआ', emoji: '🐢' }] },
  { id: 48, question: 'Which lizard changes its colors to hide on branches?', hindi: 'डालियों पर रंग बदलकर छिपने वाला गिरगिट कौन है?', sound: 'Magic shift! 🦎', correct: { name: 'Chameleon', hindi: 'गिरगिट', emoji: '🦎' }, options: [{ name: 'Chameleon', hindi: 'गिरगिट', emoji: '🦎' }, { name: 'Frog', hindi: 'मेंढक', emoji: '🐸' }, { name: 'Snake', hindi: 'सांप', emoji: '🐍' }, { name: 'Turtle', hindi: 'कछुआ', emoji: '🐢' }] },
  { id: 49, question: 'Who is the King of Birds soaring high with sharp vision?', hindi: 'ऊँचे आसमान में उड़ने वाला तेज़ नज़र का बाज़ कौन है?', sound: 'Screeech! 🦅', correct: { name: 'Eagle', hindi: 'बाज़', emoji: '🦅' }, options: [{ name: 'Eagle', hindi: 'बाज़', emoji: '🦅' }, { name: 'Parrot', hindi: 'तोता', emoji: '🦜' }, { name: 'Owl', hindi: 'उल्लू', emoji: '🦉' }, { name: 'Peacock', hindi: 'मोर', emoji: '🦚' }] },
  { id: 50, question: 'Which winged mammal flies at night and hangs upside down?', hindi: 'रात में उल्टा लटकने वाला चमगादड़ कौन है?', sound: 'Echolocate! 🦇', correct: { name: 'Bat', hindi: 'चमगादड़', emoji: '🦇' }, options: [{ name: 'Bat', hindi: 'चमगादड़', emoji: '🦇' }, { name: 'Owl', hindi: 'उल्लू', emoji: '🦉' }, { name: 'Bird', hindi: 'चिड़िया', emoji: '🐦' }, { name: 'Butterfly', hindi: 'तितली', emoji: '🦋' }] },
];

export default function AnimalQuizGame({ onBack }) {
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
        console.warn('Error loading animal quiz progress:', err);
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
      console.warn('Error saving animal quiz progress:', err);
    }
  };

  const speakQuestion = useCallback((q) => {
    if (!q) return;
    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (isHi && q.questionHi) {
      SoundHelper.speak(`${q.questionHi} ${q.sound || ''}`, { language: 'hi-IN' });
    } else {
      SoundHelper.speak(`${q.question} ${q.sound}`, { language: 'en-IN' });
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
        SoundHelper.speak(`सही जवाब! यह है ${opt.hindi || opt.name}! बहुत बढ़िया!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Correct! It's a ${opt.name}! ${opt.hindi}! Very good!`, { language: 'en-IN' });
      }
      const nextIdx = Math.min(QUESTIONS_50.length - 1, questionIndex + 1);
      saveProgress(currentQ.id, nextIdx);

      setTimeout(() => {
        if (questionIndex + 1 >= QUESTIONS_50.length) {
          setWon(true);
          if (isHi) {
            SoundHelper.speak('बधाई हो! आपने सभी 50 जानवरों के सवाल हल कर लिए! आप एनिमल जीनियस हैं!', { language: 'hi-IN' });
          } else {
            SoundHelper.speak('Congratulations! You answered all 50 animal questions! You are an Animal Quiz Genius!', { language: 'en-IN' });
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
        SoundHelper.speak(`Oops! Try again! Find ${currentQ.correct.name}`, { language: 'en-IN' });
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

      {/* Vibrant Purple Gradient Header */}
      <LinearGradient colors={['#A46EFF', '#8243F5', '#6D28D9']} style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <AnimatedPressable scaleTo={0.9} onPress={onBack} style={styles.backBtn} activeOpacity={0.8}>
          <MaterialIcons name="arrow-back" size={24} color="#6D28D9" />
        </AnimatedPressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>🦁 Animal Quiz</Text>
          <Text style={styles.headerSubtitle}>50 सवाल • 50 Animals</Text>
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
            <MaterialIcons name="volume-up" size={18} color="#7C3AED" />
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
        {/* Big Prominent Question Card */}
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
            <MaterialIcons name="volume-up" size={18} color="#6D28D9" style={{ marginRight: 6 }} />
            <Text style={styles.soundClueText}>{currentQ.sound}</Text>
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
            <MaterialIcons name="apps" size={20} color="#6D28D9" />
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

            <LinearGradient colors={['#8B5CF6', '#5B21B6']} style={styles.winHeader}>
              <Text style={styles.winCrown}>👑</Text>
              <Text style={styles.winTitle}>ANIMAL MASTER CHAMPION!</Text>
              <Text style={styles.winSubtitle}>आपने सभी 50 सवालों के सही जवाब दिए!</Text>
            </LinearGradient>

            <View style={styles.winBody}>
              <View style={styles.starsRow}>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>🦁</Text>
                <Text style={styles.starIcon}>⭐</Text>
              </View>

              <Text style={styles.winScoreText}>
                50 / 50 Animal Questions Solved! 🏆
              </Text>

              <TouchableOpacity
                style={styles.chooseLevelBtn}
                onPress={() => {
                  setWon(false);
                  setShowNavModal(true);
                }}
                activeOpacity={0.85}
              >
                <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={styles.btnGradient}>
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
            <LinearGradient colors={['#8B5CF6', '#5B21B6']} style={styles.navModalHeader}>
              <View>
                <Text style={styles.navModalTitle}>🦁 50 Animal Questions</Text>
                <Text style={styles.navModalSubtitle}>सवालों की सूची (1 से 50)</Text>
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
                    key={`q-tile-${q.id}`}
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
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoTarget: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  infoTargetBold: { fontSize: 17, fontWeight: '900', color: '#7C3AED' },
  clueSoundBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  clueSoundText: { fontSize: 12, fontWeight: '800', color: '#6D28D9' },
  progressBarTrack: {
    width: '100%',
    height: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#8B5CF6', borderRadius: 5 },
  scrollArea: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24 },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#C4B5FD',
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
    backgroundColor: '#6D28D9',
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
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  soundClueText: { fontSize: 13, fontWeight: '800', color: '#6D28D9' },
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
    borderColor: '#DDD6FE',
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
    backgroundColor: '#6D28D9',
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
    backgroundColor: '#EDE9FE',
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#C4B5FD',
    gap: 6,
  },
  allQBtnText: { color: '#6D28D9', fontWeight: '900', fontSize: 13 },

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
  winSubtitle: { fontSize: 13, color: '#EDE9FE', fontWeight: '700', marginTop: 2, textAlign: 'center' },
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
  navModalSubtitle: { fontSize: 12, color: '#EDE9FE', fontWeight: '700', marginTop: 2 },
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
  qTileCurrent: { borderColor: '#7C3AED', borderWidth: 2.5, backgroundColor: '#EDE9FE' },
  qTileEmoji: { fontSize: 18 },
  qTileNum: { fontSize: 11, fontWeight: '900', color: '#0F172A', marginTop: 1 },
  qTileNumCurrent: { color: '#6D28D9' },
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