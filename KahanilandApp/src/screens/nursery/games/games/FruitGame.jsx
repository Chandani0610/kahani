// src/screens/nursery/games/games/FruitGame.jsx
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

const STORAGE_KEY = '@kahaniland_fruit_game_progress';
const LEGACY_STORAGE_KEY = '@nursery_fruit_quiz_v2';

// 50 Educational Fruit Questions & Riddles
const QUESTIONS_50 = [
  { id: 1, question: 'Which crunchy red fruit keeps the doctor away?', hindi: 'कौन सा लाल फल रोज़ खाने से डॉक्टर दूर रहता है?', clue: 'An apple a day! 🍎', correct: { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, options: [{ name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Banana', hindi: 'केला', emoji: '🍌' }, { name: 'Orange', hindi: 'संतरा', emoji: '🍊' }, { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }] },
  { id: 2, question: 'Which curved yellow fruit do playful monkeys love to peel?', hindi: 'बंदरों का पसंदीदा पीला छिलके वाला फल कौन सा है?', clue: 'Peel and eat! 🍌', correct: { name: 'Banana', hindi: 'केला', emoji: '🍌' }, options: [{ name: 'Banana', hindi: 'केला', emoji: '🍌' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Mango', hindi: 'आम', emoji: '🥭' }, { name: 'Pineapple', hindi: 'अनानास', emoji: '🍍' }] },
  { id: 3, question: 'Who is known as the sweet King of Fruits in summer?', hindi: 'गर्मियों में आने वाला फलों का राजा कौन है?', clue: 'King of fruits! 🥭', correct: { name: 'Mango', hindi: 'आम', emoji: '🥭' }, options: [{ name: 'Mango', hindi: 'आम', emoji: '🥭' }, { name: 'Watermelon', hindi: 'तरबूज', emoji: '🍉' }, { name: 'Papaya', hindi: 'पपीता', emoji: '🍈' }, { name: 'Peach', hindi: 'आड़ू', emoji: '🍑' }] },
  { id: 4, question: 'Which round orange citrus fruit is full of Vitamin C juice?', hindi: 'विटामिन सी से भरपूर खट्टा-मीठा संतरा कौन सा है?', clue: 'Juicy citrus slices! 🍊', correct: { name: 'Orange', hindi: 'संतरा', emoji: '🍊' }, options: [{ name: 'Orange', hindi: 'संतरा', emoji: '🍊' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, { name: 'Pear', hindi: 'नाशपाती', emoji: '🍐' }] },
  { id: 5, question: 'Which sweet fruit grows in bunches on climbing green vines?', hindi: 'बेलों पर गुच्छों में लटकने वाला मीठा फल कौन सा है?', clue: 'Bunch of sweet grapes! 🍇', correct: { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }, options: [{ name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }, { name: 'Banana', hindi: 'केला', emoji: '🍌' }, { name: 'Kiwi', hindi: 'कीवी', emoji: '🥝' }, { name: 'Coconut', hindi: 'नारियल', emoji: '🥥' }] },
  { id: 6, question: 'Which big green melon has sweet red water flesh and black seeds?', hindi: 'हरे छिलके और अंदर मीठे लाल गूदे वाला तरबूज कौन सा है?', clue: 'Cool red summer slice! 🍉', correct: { name: 'Watermelon', hindi: 'तरबूज', emoji: '🍉' }, options: [{ name: 'Watermelon', hindi: 'तरबूज', emoji: '🍉' }, { name: 'Mango', hindi: 'आम', emoji: '🥭' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Orange', hindi: 'संतरा', emoji: '🍊' }] },
  { id: 7, question: 'Which heart-shaped red berry has tiny seeds on its outer skin?', hindi: 'बाहर छोटे बीजों वाली प्यारी लाल स्ट्रॉबेरी कौन सी है?', clue: 'Sweet strawberry berry! 🍓', correct: { name: 'Strawberry', hindi: 'स्ट्रॉबेरी', emoji: '🍓' }, options: [{ name: 'Strawberry', hindi: 'स्ट्रॉबेरी', emoji: '🍓' }, { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }, { name: 'Peach', hindi: 'आड़ू', emoji: '🍑' }] },
  { id: 8, question: 'Which spiky tropical fruit wears a royal green leafy crown?', hindi: 'कांटेदार छिलके और पत्तों के मुकुट वाला अनानास कौन सा है?', clue: 'Pineapple with a crown! 🍍', correct: { name: 'Pineapple', hindi: 'अनानास', emoji: '🍍' }, options: [{ name: 'Pineapple', hindi: 'अनानास', emoji: '🍍' }, { name: 'Coconut', hindi: 'नारियल', emoji: '🥥' }, { name: 'Banana', hindi: 'केला', emoji: '🍌' }, { name: 'Papaya', hindi: 'पपीता', emoji: '🍈' }] },
  { id: 9, question: 'Which bright yellow sour fruit makes chilled sweet lemonade?', hindi: 'नींबू पानी बनाने वाला खट्टा पीला फल कौन सा है?', clue: 'Sour yellow lemonade! 🍋', correct: { name: 'Lemon', hindi: 'नींबू', emoji: '🍋' }, options: [{ name: 'Lemon', hindi: 'नींबू', emoji: '🍋' }, { name: 'Orange', hindi: 'संतरा', emoji: '🍊' }, { name: 'Banana', hindi: 'केला', emoji: '🍌' }, { name: 'Mango', hindi: 'आम', emoji: '🥭' }] },
  { id: 10, question: 'Which tiny twin red fruit hangs together by a thin green stem?', hindi: 'पतली डंडी से जुड़ी लाल प्यारी चेरी कौन सी है?', clue: 'Twin red cherries! 🍒', correct: { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, options: [{ name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, { name: 'Strawberry', hindi: 'स्ट्रॉबेरी', emoji: '🍓' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }] },
  { id: 11, question: 'Which brown fuzzy fruit has emerald green slices with black seeds?', hindi: 'भूरे रोयेंदार छिलके और अंदर हरे गूदे वाली कीवी कौन सी है?', clue: 'Emerald green kiwi! 🥝', correct: { name: 'Kiwi', hindi: 'कीवी', emoji: '🥝' }, options: [{ name: 'Kiwi', hindi: 'कीवी', emoji: '🥝' }, { name: 'Pear', hindi: 'नाशपाती', emoji: '🍐' }, { name: 'Coconut', hindi: 'नारियल', emoji: '🥥' }, { name: 'Peach', hindi: 'आड़ू', emoji: '🍑' }] },
  { id: 12, question: 'Which hard brown shell fruit has refreshing cool water inside?', hindi: 'सख्त भूरी जटाओं और अंदर मीठे पानी वाला नारियल कौन सा है?', clue: 'Cool coconut water! 🥥', correct: { name: 'Coconut', hindi: 'नारियल', emoji: '🥥' }, options: [{ name: 'Coconut', hindi: 'नारियल', emoji: '🥥' }, { name: 'Watermelon', hindi: 'तरबूज', emoji: '🍉' }, { name: 'Pineapple', hindi: 'अनानास', emoji: '🍍' }, { name: 'Papaya', hindi: 'पपीता', emoji: '🍈' }] },
  { id: 13, question: 'Which soft velvety fruit has juicy pink-orange sweet flesh?', hindi: 'मखमली छिलके और मीठे रसीले गूदे वाला आड़ू कौन सा है?', clue: 'Fuzzy sweet peach! 🍑', correct: { name: 'Peach', hindi: 'आड़ू', emoji: '🍑' }, options: [{ name: 'Peach', hindi: 'आड़ू', emoji: '🍑' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Mango', hindi: 'आम', emoji: '🥭' }, { name: 'Orange', hindi: 'संतरा', emoji: '🍊' }] },
  { id: 14, question: 'Which sweet bell-shaped green fruit has a crunchy juicy bite?', hindi: 'घंटी के आकार वाली मीठी और कुरकुरी नाशपाती कौन सी है?', clue: 'Juicy bell pear! 🍐', correct: { name: 'Pear', hindi: 'नाशपाती', emoji: '🍐' }, options: [{ name: 'Pear', hindi: 'नाशपाती', emoji: '🍐' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Banana', hindi: 'केला', emoji: '🍌' }, { name: 'Kiwi', hindi: 'कीवी', emoji: '🥝' }] },
  { id: 15, question: 'Which tropical fruit has orange flesh and little black round seeds?', hindi: 'नारंगी गूदे और छोटे काले गोल बीजों वाला पपीता कौन सा है?', clue: 'Tropical papaya slices! 🍈', correct: { name: 'Papaya', hindi: 'पपीता', emoji: '🍈' }, options: [{ name: 'Papaya', hindi: 'पपीता', emoji: '🍈' }, { name: 'Watermelon', hindi: 'तरबूज', emoji: '🍉' }, { name: 'Mango', hindi: 'आम', emoji: '🥭' }, { name: 'Pineapple', hindi: 'अनानास', emoji: '🍍' }] },
  { id: 16, question: 'Which tiny dark blue berry is super healthy for memory and brain?', hindi: 'दिमाग को तेज़ करने वाली छोटी नीली ब्लूबेरी कौन सी है?', clue: 'Healthy blue berry! 🫐', correct: { name: 'Blueberry', hindi: 'ब्लूबेरी', emoji: '🫐' }, options: [{ name: 'Blueberry', hindi: 'ब्लूबेरी', emoji: '🫐' }, { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }, { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, { name: 'Strawberry', hindi: 'स्ट्रॉबेरी', emoji: '🍓' }] },
  { id: 17, question: 'Which royal red crowned fruit is packed with hundreds of ruby seeds?', hindi: 'लाल मोतियों जैसे सैकड़ों रसीले दानों वाला अनार कौन सा है?', clue: 'Ruby seeds of pomegranate! 🍎', correct: { name: 'Pomegranate', hindi: 'अनार', emoji: '🍎' }, options: [{ name: 'Pomegranate', hindi: 'अनार', emoji: '🍎' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, { name: 'Orange', hindi: 'संतरा', emoji: '🍊' }] },
  { id: 18, question: 'Which green tropical fruit has sweet pink crunchy flesh with seeds?', hindi: 'अंदर गुलाबी या सफेद गूदे वाला मीठा अमरूद कौन सा है?', clue: 'Crunchy sweet guava! 🍐', correct: { name: 'Guava', hindi: 'अमरूद', emoji: '🍐' }, options: [{ name: 'Guava', hindi: 'अमरूद', emoji: '🍐' }, { name: 'Pear', hindi: 'नाशपाती', emoji: '🍐' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Mango', hindi: 'आम', emoji: '🥭' }] },
  { id: 19, question: 'Which smooth dark purple fruit has a sweet juicy tangy center?', hindi: 'बैंगनी छिलके वाला मीठा और रसीला आलूबुखारा कौन सा है?', clue: 'Juicy dark plum! 🫐', correct: { name: 'Plum', hindi: 'आलूबुखारा', emoji: '🫐' }, options: [{ name: 'Plum', hindi: 'आलूबुखारा', emoji: '🫐' }, { name: 'Peach', hindi: 'आड़ू', emoji: '🍑' }, { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }] },
  { id: 20, question: 'Which small golden-orange velvety fruit is sweet like sunshine?', hindi: 'छोटे सुनहरे मखमली छिलके वाली खुबानी कौन सी है?', clue: 'Sweet golden apricot! 🍑', correct: { name: 'Apricot', hindi: 'खुबानी', emoji: '🍑' }, options: [{ name: 'Apricot', hindi: 'खुबानी', emoji: '🍑' }, { name: 'Orange', hindi: 'संतरा', emoji: '🍊' }, { name: 'Peach', hindi: 'आड़ू', emoji: '🍑' }, { name: 'Mango', hindi: 'आम', emoji: '🥭' }] },
  { id: 21, question: 'Which exotic bright pink fruit has green scales and speckled white pulp?', hindi: 'गुलाबी छिलके और अंदर काले बीजों वाले ड्रैगन फ्रूट का नाम क्या है?', clue: 'Pink dragon fruit! 🐲', correct: { name: 'Dragon Fruit', hindi: 'ड्रैगन फ्रूट', emoji: '🐲' }, options: [{ name: 'Dragon Fruit', hindi: 'ड्रैगन फ्रूट', emoji: '🐲' }, { name: 'Kiwi', hindi: 'कीवी', emoji: '🥝' }, { name: 'Pineapple', hindi: 'अनानास', emoji: '🍍' }, { name: 'Watermelon', hindi: 'तरबूज', emoji: '🍉' }] },
  { id: 22, question: 'Which creamy pear-shaped green fruit has a huge round brown seed?', hindi: 'मलाईदार गूदे और बड़े गोल बीज वाला एवोकैडो कौन सा है?', clue: 'Creamy green avocado! 🥑', correct: { name: 'Avocado', hindi: 'एवोकैडो', emoji: '🥑' }, options: [{ name: 'Avocado', hindi: 'एवोकैडो', emoji: '🥑' }, { name: 'Pear', hindi: 'नाशपाती', emoji: '🍐' }, { name: 'Kiwi', hindi: 'कीवी', emoji: '🥝' }, { name: 'Coconut', hindi: 'नारियल', emoji: '🥥' }] },
  { id: 23, question: 'Which sweet chewy tear-shaped fruit is full of honey crunchy seeds?', hindi: 'शहद जैसे मीठे दानों वाला गुणकारी अंजीर कौन सा है?', clue: 'Honey sweet fig! 🍯', correct: { name: 'Fig', hindi: 'अंजीर', emoji: '🍯' }, options: [{ name: 'Fig', hindi: 'अंजीर', emoji: '🍯' }, { name: 'Date', hindi: 'खजूर', emoji: '🌴' }, { name: 'Plum', hindi: 'आलूबुखारा', emoji: '🫐' }, { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }] },
  { id: 24, question: 'Which bumpy green fruit is also called Sugar Apple or Sharifa?', hindi: 'अनोखे हरे छिलके वाला मलाईदार मीठा सीताफल कौन सा है?', clue: 'Sweet custard apple! 🍏', correct: { name: 'Custard Apple', hindi: 'सीताफल', emoji: '🍏' }, options: [{ name: 'Custard Apple', hindi: 'सीताफल', emoji: '🍏' }, { name: 'Guava', hindi: 'अमरूद', emoji: '🍐' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Papaya', hindi: 'पपीता', emoji: '🍈' }] },
  { id: 25, question: 'Which rough red shelled fruit has a sweet fragrant white jelly pearl?', hindi: 'लाल छिलके के अंदर सफेद रसीली मोतियों जैसी लीची कौन सी है?', clue: 'Sweet fragrant lychee! 🍒', correct: { name: 'Lychee', hindi: 'लीची', emoji: '🍒' }, options: [{ name: 'Lychee', hindi: 'लीची', emoji: '🍒' }, { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, { name: 'Strawberry', hindi: 'स्ट्रॉबेरी', emoji: '🍓' }, { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }] },
  { id: 26, question: 'Which green citrus fruit gives delicious refreshing Mosambi juice?', hindi: 'ताजा मीठा जूस देने वाली मौसमी कौन सी है?', clue: 'Sweet lime mosambi! 🍈', correct: { name: 'Sweet Lime', hindi: 'मौसमी', emoji: '🍈' }, options: [{ name: 'Sweet Lime', hindi: 'मौसमी', emoji: '🍈' }, { name: 'Lemon', hindi: 'नींबू', emoji: '🍋' }, { name: 'Orange', hindi: 'संतरा', emoji: '🍊' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }] },
  { id: 27, question: 'Which giant heavy spiky fruit is the biggest fruit that grows on a tree?', hindi: 'पेड़ पर उगने वाला दुनिया का सबसे बड़ा फल कटहल कौन सा है?', clue: 'Giant jackfruit! 🍈', correct: { name: 'Jackfruit', hindi: 'कटहल', emoji: '🍈' }, options: [{ name: 'Jackfruit', hindi: 'कटहल', emoji: '🍈' }, { name: 'Watermelon', hindi: 'तरबूज', emoji: '🍉' }, { name: 'Pineapple', hindi: 'अनानास', emoji: '🍍' }, { name: 'Papaya', hindi: 'पपीता', emoji: '🍈' }] },
  { id: 28, question: 'Which round netted melon has fragrant sweet orange slices?', hindi: 'सुगंधित मीठी नारंगी फांकों वाला स्वादिष्ट खरबूजा कौन सा है?', clue: 'Sweet cantaloupe melon! 🍈', correct: { name: 'Melon', hindi: 'खरबूजा', emoji: '🍈' }, options: [{ name: 'Melon', hindi: 'खरबूजा', emoji: '🍈' }, { name: 'Watermelon', hindi: 'तरबूज', emoji: '🍉' }, { name: 'Papaya', hindi: 'पपीता', emoji: '🍈' }, { name: 'Mango', hindi: 'आम', emoji: '🥭' }] },
  { id: 29, question: 'Which bright red bumpy berry is shaped like a sweet little thimble?', hindi: 'छोटे-छोटे दानों वाली खट्टी-मीठी रसभरी कौन सी है?', clue: 'Bumpy red raspberry! 🍓', correct: { name: 'Raspberry', hindi: 'रसभरी', emoji: '🍓' }, options: [{ name: 'Raspberry', hindi: 'रसभरी', emoji: '🍓' }, { name: 'Blueberry', hindi: 'ब्लूबेरी', emoji: '🫐' }, { name: 'Strawberry', hindi: 'स्ट्रॉबेरी', emoji: '🍓' }, { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }] },
  { id: 30, question: 'Which dark juicy wild berry turns your tongue purple when you eat it?', hindi: 'खाने पर जीभ को जामुनी रंग देने वाला रसीला जामुन कौन सा है?', clue: 'Purple wild berry! 🫐', correct: { name: 'Blackberry', hindi: 'जामुन', emoji: '🫐' }, options: [{ name: 'Blackberry', hindi: 'जामुन', emoji: '🫐' }, { name: 'Blueberry', hindi: 'ब्लूबेरी', emoji: '🫐' }, { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }, { name: 'Plum', hindi: 'आलूबुखारा', emoji: '🫐' }] },
  { id: 31, question: 'Which tart red berry floats on water bogs during harvest?', hindi: 'पानी की क्यारियों में तैरने वाली खट्टी लाल क्रैनबेरी कौन सी है?', clue: 'Floating cranberry! 🍒', correct: { name: 'Cranberry', hindi: 'क्रैनबेरी', emoji: '🍒' }, options: [{ name: 'Cranberry', hindi: 'क्रैनबेरी', emoji: '🍒' }, { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, { name: 'Strawberry', hindi: 'स्ट्रॉबेरी', emoji: '🍓' }, { name: 'Raspberry', hindi: 'रसभरी', emoji: '🍓' }] },
  { id: 32, question: 'Which sweet brown palm tree fruit gives you instant energy?', hindi: 'खजूर के पेड़ पर उगने वाला मीठा और पौष्टिक फल कौन सा है?', clue: 'Energy rich date! 🌴', correct: { name: 'Date', hindi: 'खजूर', emoji: '🌴' }, options: [{ name: 'Date', hindi: 'खजूर', emoji: '🌴' }, { name: 'Fig', hindi: 'अंजीर', emoji: '🍯' }, { name: 'Coconut', hindi: 'नारियल', emoji: '🥥' }, { name: 'Banana', hindi: 'केला', emoji: '🍌' }] },
  { id: 33, question: 'Which yellow fruit looks like a 5-pointed star when cut in slices?', hindi: 'काटने पर 5 कोनों वाले तारे जैसा दिखने वाला कमरख कौन सा है?', clue: 'Star shape fruit! ⭐', correct: { name: 'Star Fruit', hindi: 'कमरख', emoji: '⭐' }, options: [{ name: 'Star Fruit', hindi: 'कमरख', emoji: '⭐' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Lemon', hindi: 'नींबू', emoji: '🍋' }, { name: 'Banana', hindi: 'केला', emoji: '🍌' }] },
  { id: 34, question: 'Which purple tropical fruit is packed with tangy aromatic orange pulp?', hindi: 'तीखी खुशबू और मीठे गूदे वाला पैशन फ्रूट कौन सा है?', clue: 'Tangy passion fruit! 🟣', correct: { name: 'Passion Fruit', hindi: 'कृष्णाफल', emoji: '🟣' }, options: [{ name: 'Passion Fruit', hindi: 'कृष्णाफल', emoji: '🟣' }, { name: 'Pomegranate', hindi: 'अनार', emoji: '🍎' }, { name: 'Kiwi', hindi: 'कीवी', emoji: '🥝' }, { name: 'Papaya', hindi: 'पपीता', emoji: '🍈' }] },
  { id: 35, question: 'Which giant pink citrus fruit is bigger than an orange with a tangy taste?', hindi: 'संतरे से भी बड़ा खट्टा-मीठा चकोतरा कौन सा है?', clue: 'Giant pink citrus! 🍊', correct: { name: 'Grapefruit', hindi: 'चकोतरा', emoji: '🍊' }, options: [{ name: 'Grapefruit', hindi: 'चकोतरा', emoji: '🍊' }, { name: 'Orange', hindi: 'संतरा', emoji: '🍊' }, { name: 'Lemon', hindi: 'नींबू', emoji: '🍋' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }] },
  { id: 36, question: 'Which tiny green or black oval fruit is famous for its healthy oil?', hindi: 'पौष्टिक तेल देने वाला छोटा जैतून फल कौन सा है?', clue: 'Healthy olive oil! 🫒', correct: { name: 'Olive', hindi: 'जैतून', emoji: '🫒' }, options: [{ name: 'Olive', hindi: 'जैतून', emoji: '🫒' }, { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }, { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, { name: 'Plum', hindi: 'आलूबुखारा', emoji: '🫐' }] },
  { id: 37, question: 'Which sour green immunity berry is packed with highest Vitamin C?', hindi: 'इम्युनिटी बढ़ाने वाला सबसे खट्टा गुणकारी आंवला कौन सा है?', clue: 'Super healthy amla! 🟢', correct: { name: 'Gooseberry', hindi: 'आंवला', emoji: '🟢' }, options: [{ name: 'Gooseberry', hindi: 'आंवला', emoji: '🟢' }, { name: 'Lemon', hindi: 'नींबू', emoji: '🍋' }, { name: 'Guava', hindi: 'अमरूद', emoji: '🍐' }, { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }] },
  { id: 38, question: 'Which brown round fruit tastes sweet like brown sugar caramel?', hindi: 'ब्राउन शुगर जैसे मीठे स्वाद वाला गोल चीकू कौन सा है?', clue: 'Caramel sweet chikoo! 🥔', correct: { name: 'Sapodilla', hindi: 'चीकू', emoji: '🥔' }, options: [{ name: 'Sapodilla', hindi: 'चीकू', emoji: '🥔' }, { name: 'Kiwi', hindi: 'कीवी', emoji: '🥝' }, { name: 'Pear', hindi: 'नाशपाती', emoji: '🍐' }, { name: 'Coconut', hindi: 'नारियल', emoji: '🥥' }] },
  { id: 39, question: 'Which brown curved pod has super tangy pulp for sweet-sour chutney?', hindi: 'खट्टी-मीठी चटनी बनाने वाली खट्टी इमली कौन सी है?', clue: 'Tangy tamarind pod! 🟤', correct: { name: 'Tamarind', hindi: 'इमली', emoji: '🟤' }, options: [{ name: 'Tamarind', hindi: 'इमली', emoji: '🟤' }, { name: 'Date', hindi: 'खजूर', emoji: '🌴' }, { name: 'Lemon', hindi: 'नींबू', emoji: '🍋' }, { name: 'Mango', hindi: 'आम', emoji: '🥭' }] },
  { id: 40, question: 'Which long juicy purple berries hang on tall leafy bushes in spring?', hindi: 'पेड़ों पर लटकने वाला लंबा और मीठा शहतूत कौन सा है?', clue: 'Sweet mulberries! 🍇', correct: { name: 'Mulberries', hindi: 'शहतूत', emoji: '🍇' }, options: [{ name: 'Mulberries', hindi: 'शहतूत', emoji: '🍇' }, { name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' }, { name: 'Blueberry', hindi: 'ब्लूबेरी', emoji: '🫐' }, { name: 'Blackberry', hindi: 'जामुन', emoji: '🫐' }] },
  { id: 41, question: 'Which autumn orange fruit looks like a sweet plump tomato?', hindi: 'टमाटर जैसे दिखने वाला मीठा नारंगी तेंदू फल कौन सा है?', clue: 'Autumn persimmon! 🍅', correct: { name: 'Persimmon', hindi: 'तेंदू फल', emoji: '🍅' }, options: [{ name: 'Persimmon', hindi: 'तेंदू फल', emoji: '🍅' }, { name: 'Orange', hindi: 'संतरा', emoji: '🍊' }, { name: 'Peach', hindi: 'आड़ू', emoji: '🍑' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }] },
  { id: 42, question: 'Which famous spiky tropical fruit is known for its strong pungent aroma?', hindi: 'तीखी महक और कांटेदार छिलके वाला डूरियन फल कौन सा है?', clue: 'Strong aroma durian! 🍈', correct: { name: 'Durian', hindi: 'डूरियन', emoji: '🍈' }, options: [{ name: 'Durian', hindi: 'डूरियन', emoji: '🍈' }, { name: 'Jackfruit', hindi: 'कटहल', emoji: '🍈' }, { name: 'Pineapple', hindi: 'अनानास', emoji: '🍍' }, { name: 'Papaya', hindi: 'पपीता', emoji: '🍈' }] },
  { id: 43, question: 'Which purple tropical queen fruit has snowy white sweet juicy segments?', hindi: 'बैंगनी छिलके में बर्फ जैसे सफेद मीठे टुकड़ों वाला मैंगोस्टीन कौन सा है?', clue: 'Queen of fruits! 🟣', correct: { name: 'Mangosteen', hindi: 'मैंगोस्टीन', emoji: '🟣' }, options: [{ name: 'Mangosteen', hindi: 'मैंगोस्टीन', emoji: '🟣' }, { name: 'Lychee', hindi: 'लीची', emoji: '🍒' }, { name: 'Plum', hindi: 'आलूबुखारा', emoji: '🫐' }, { name: 'Passion Fruit', hindi: 'कृष्णाफल', emoji: '🟣' }] },
  { id: 44, question: 'Which golden yellow fragrant fruit is cooked into delicious sweet jams?', hindi: 'खुशबूदार पीले छिलके वाला फल जिससे जैम बनता है कौन सा है?', clue: 'Golden quince! 🍐', correct: { name: 'Quince', hindi: 'श्रीफल', emoji: '🍐' }, options: [{ name: 'Quince', hindi: 'श्रीफल', emoji: '🍐' }, { name: 'Pear', hindi: 'नाशपाती', emoji: '🍐' }, { name: 'Apple', hindi: 'सेब', emoji: '🍎' }, { name: 'Lemon', hindi: 'नींबू', emoji: '🍋' }] },
  { id: 45, question: 'Which tiny olive-sized orange fruit can be popped whole in your mouth?', hindi: 'छिलके समेत पूरा खाया जाने वाला छोटा संतरा कुमकुम कौन सा है?', clue: 'Bite sized kumquat! 🍊', correct: { name: 'Kumquat', hindi: 'कुमकुम नारंगी', emoji: '🍊' }, options: [{ name: 'Kumquat', hindi: 'कुमकुम नारंगी', emoji: '🍊' }, { name: 'Orange', hindi: 'संतरा', emoji: '🍊' }, { name: 'Lemon', hindi: 'नींबू', emoji: '🍋' }, { name: 'Apricot', hindi: 'खुबानी', emoji: '🍑' }] },
  { id: 46, question: 'Which large green banana is cooked into crispy tasty chips?', hindi: 'स्वादिष्ट चिप्स बनाने वाला कच्चा हरा केला कौन सा है?', clue: 'Crispy plantain chips! 🍌', correct: { name: 'Plantain', hindi: 'कच्चा केला', emoji: '🍌' }, options: [{ name: 'Plantain', hindi: 'कच्चा केला', emoji: '🍌' }, { name: 'Banana', hindi: 'केला', emoji: '🍌' }, { name: 'Papaya', hindi: 'पपीता', emoji: '🍈' }, { name: 'Mango', hindi: 'आम', emoji: '🥭' }] },
  { id: 47, question: 'Which dark red juicy grapes grow in lovely sweet clusters?', hindi: 'गुच्छों में लटकने वाले गहरे लाल मीठे अंगूर कौन से हैं?', clue: 'Red sweet grapes! 🍇', correct: { name: 'Red Grapes', hindi: 'लाल अंगूर', emoji: '🍇' }, options: [{ name: 'Red Grapes', hindi: 'लाल अंगूर', emoji: '🍇' }, { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, { name: 'Strawberry', hindi: 'स्ट्रॉबेरी', emoji: '🍓' }, { name: 'Blueberry', hindi: 'ब्लूबेरी', emoji: '🫐' }] },
  { id: 48, question: 'Which tart green apple is crunchy and makes delicious warm pies?', hindi: 'कुरकुरा खट्टा-मीठा हरा सेब कौन सा है?', clue: 'Crunchy green apple! 🍏', correct: { name: 'Green Apple', hindi: 'हरा सेब', emoji: '🍏' }, options: [{ name: 'Green Apple', hindi: 'हरा सेब', emoji: '🍏' }, { name: 'Guava', hindi: 'अमरूद', emoji: '🍐' }, { name: 'Pear', hindi: 'नाशपाती', emoji: '🍐' }, { name: 'Kiwi', hindi: 'कीवी', emoji: '🥝' }] },
  { id: 49, question: 'Which tall sweet stalk is pressed to make delicious refreshing juice?', hindi: 'लंबी मीठी पोरियों वाला मीठा रस देने वाला गन्ना कौन सा है?', clue: 'Sweet sugar cane! 🎋', correct: { name: 'Sugar Cane', hindi: 'गन्ना', emoji: '🎋' }, options: [{ name: 'Sugar Cane', hindi: 'गन्ना', emoji: '🎋' }, { name: 'Banana', hindi: 'केला', emoji: '🍌' }, { name: 'Coconut', hindi: 'नारियल', emoji: '🥥' }, { name: 'Watermelon', hindi: 'तरबूज', emoji: '🍉' }] },
  { id: 50, question: 'Which small red-green crunchy berry is eaten during Shivratri festival?', hindi: 'त्योहारों में खाया जाने वाला छोटा खट्टा-मीठा बेर कौन सा है?', clue: 'Sweet little ber! 🍒', correct: { name: 'Jujube Ber', hindi: 'बेर', emoji: '🍒' }, options: [{ name: 'Jujube Ber', hindi: 'बेर', emoji: '🍒' }, { name: 'Cherry', hindi: 'चेरी', emoji: '🍒' }, { name: 'Plum', hindi: 'आलूबुखारा', emoji: '🫐' }, { name: 'Olive', hindi: 'जैतून', emoji: '🫒' }] },
];

export default function FruitGame({ onBack }) {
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
        console.warn('Error loading fruit quiz progress:', err);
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
      console.warn('Error saving fruit quiz progress:', err);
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
        SoundHelper.speak(`सही जवाब! स्वादिष्ट ${opt.hindi || opt.name}! बहुत मीठा!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Correct! It's a delicious ${opt.name}! ${opt.hindi}! Very sweet!`, { language: 'en-IN' });
      }
      const nextIdx = Math.min(QUESTIONS_50.length - 1, questionIndex + 1);
      saveProgress(currentQ.id, nextIdx);

      setTimeout(() => {
        if (questionIndex + 1 >= QUESTIONS_50.length) {
          setWon(true);
          if (isHi) {
            SoundHelper.speak('सुपर चैंपियन! आपने सभी 50 फलों के सवाल हल कर लिए! आप फ्रूट किंग हैं!', { language: 'hi-IN' });
          } else {
            SoundHelper.speak('Super Champion! You solved all 50 sweet fruit questions! You are the Fruit King!', { language: 'en-IN' });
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

      {/* Vibrant Pink Header */}
      <LinearGradient colors={['#A46EFF', '#8243F5', '#6D28D9']} style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <AnimatedPressable scaleTo={0.9} onPress={onBack} style={styles.backBtn} activeOpacity={0.8}>
          <MaterialIcons name="arrow-back" size={24} color="#6D28D9" />
        </AnimatedPressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>🍎 Fruit Match</Text>
          <Text style={styles.headerSubtitle}>50 सवाल • 50 Fruits Quiz</Text>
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
            <MaterialIcons name="volume-up" size={18} color="#BE185D" />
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
            <MaterialIcons name="volume-up" size={18} color="#BE185D" style={{ marginRight: 6 }} />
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
            <MaterialIcons name="apps" size={20} color="#BE185D" />
            <Text style={styles.allQBtnText}>All 50 Fruits</Text>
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

      {/* WIN CELEBRATION MODAL (With Close Icon in Top of Left) */}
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

            <LinearGradient colors={['#EC4899', '#BE185D']} style={styles.winHeader}>
              <Text style={styles.winCrown}>👑</Text>
              <Text style={styles.winTitle}>FRUIT MASTER CHAMPION!</Text>
              <Text style={styles.winSubtitle}>आपने सभी 50 फलों के सही जवाब दिए!</Text>
            </LinearGradient>

            <View style={styles.winBody}>
              <View style={styles.starsRow}>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>🍎</Text>
                <Text style={styles.starIcon}>⭐</Text>
              </View>

              <Text style={styles.winScoreText}>
                50 / 50 Fruit Challenges Solved! 🏆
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
            <LinearGradient colors={['#EC4899', '#BE185D']} style={styles.navModalHeader}>
              <View>
                <Text style={styles.navModalTitle}>🍎 50 Fruit Questions</Text>
                <Text style={styles.navModalSubtitle}>फलों के सवाल सूची (1 से 50)</Text>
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
                    key={`fruit-tile-${q.id}`}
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
    borderBottomColor: '#FBCFE8',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoTarget: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  infoTargetBold: { fontSize: 17, fontWeight: '900', color: '#BE185D' },
  clueSoundBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FCE7F3',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  clueSoundText: { fontSize: 12, fontWeight: '800', color: '#BE185D' },
  progressBarTrack: {
    width: '100%',
    height: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#EC4899', borderRadius: 5 },
  scrollArea: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24 },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F472B6',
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
    backgroundColor: '#BE185D',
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
    backgroundColor: '#FCE7F3',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  soundClueText: { fontSize: 13, fontWeight: '800', color: '#BE185D' },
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
    borderColor: '#FBCFE8',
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
    backgroundColor: '#BE185D',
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
    backgroundColor: '#FCE7F3',
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#F472B6',
    gap: 6,
  },
  allQBtnText: { color: '#BE185D', fontWeight: '900', fontSize: 13 },

  /* WIN MODAL (With Close Icon in Top of Left) */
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
  winSubtitle: { fontSize: 13, color: '#FCE7F3', fontWeight: '700', marginTop: 2, textAlign: 'center' },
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
  navModalSubtitle: { fontSize: 12, color: '#FCE7F3', fontWeight: '700', marginTop: 2 },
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
  qTileCurrent: { borderColor: '#BE185D', borderWidth: 2.5, backgroundColor: '#FCE7F3' },
  qTileEmoji: { fontSize: 18 },
  qTileNum: { fontSize: 11, fontWeight: '900', color: '#0F172A', marginTop: 1 },
  qTileNumCurrent: { color: '#BE185D' },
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