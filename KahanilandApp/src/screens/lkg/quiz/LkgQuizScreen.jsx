// src/screens/lkg/quiz/LkgQuizScreen.jsx
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  Vibration,
  Modal,
  useWindowDimensions,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../../utils/SoundHelper';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { AnimatedPressable, CelebrationConfetti, FadeSlideIn } from '../../../components/AnimatedUI';
import ModernNurseryHeader from '../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../components/MascotFooterBanner';
import classProgressService from '../../../services/classProgressService';

// ============================================================
// 50 LKG QUIZ QUESTIONS WITH SEPARATE ENGLISH & HINDI DATA
// (No mixing: pure English in EN mode, pure Hindi in HI mode)
// ============================================================
const QUIZ_QUESTIONS = [
  {
    id: 1,
    questionEn: '🦁 Which animal is called the King of the Jungle?',
    questionHi: '🦁 जंगल का राजा कौन सा जानवर कहलाता है?',
    optionsEn: ['🦁 Lion', '🐯 Tiger', '🐘 Elephant', '🐵 Monkey'],
    optionsHi: ['🦁 शेर', '🐯 बाघ', '🐘 हाथी', '🐵 बंदर'],
    hintEn: 'He has a big golden mane and a loud roar!',
    hintHi: 'उसके पास सुनहरे बाल और तेज़ दहाड़ है!',
    correct: 0,
  },
  {
    id: 2,
    questionEn: '🍎 What color is a sweet ripe apple?',
    questionHi: '🍎 पके हुए मीठे सेब का रंग कैसा होता है?',
    optionsEn: ['🔵 Blue', '🔴 Red', '🟢 Green', '🟣 Purple'],
    optionsHi: ['🔵 नीला', '🔴 लाल', '🟢 हरा', '🟣 बैंगनी'],
    hintEn: 'Bright and red like a lovely rose!',
    hintHi: 'गुलाब के फूल की तरह चमकदार लाल!',
    correct: 1,
  },
  {
    id: 3,
    questionEn: '🐱 Which animal says "Meow Meow"?',
    questionHi: '🐱 कौन सा जानवर "म्याऊँ-म्याऊँ" करता है?',
    optionsEn: ['🐶 Dog', '🐱 Cat', '🐮 Cow', '🐑 Sheep'],
    optionsHi: ['🐶 कुत्ता', '🐱 बिल्ली', '🐮 गाय', '🐑 भेड़'],
    hintEn: 'She loves drinking milk and purring!',
    hintHi: 'दूध पीने वाली प्यारी बिल्ली!',
    correct: 1,
  },
  {
    id: 4,
    questionEn: '☀️ When does the bright Sun shine in the sky?',
    questionHi: '☀️ चमकता हुआ सूरज आसमान में कब निकलता है?',
    optionsEn: ['🌙 Night', '☀️ Daytime', '🌧️ In Sleep', '❄️ Winter Night'],
    optionsHi: ['🌙 रात में', '☀️ दिन के समय', '🌧️ सोते समय', '❄️ सर्दियों की रात'],
    hintEn: 'It gives us warmth and light every morning!',
    hintHi: 'सुबह-सुबह रोशनी और धूप देता है!',
    correct: 1,
  },
  {
    id: 5,
    questionEn: '🔺 Which shape has 3 pointy corners?',
    questionHi: '🔺 किस आकार के 3 कोने होते हैं?',
    optionsEn: ['⭕ Circle', '⬛ Square', '🔺 Triangle', '⭐ Star'],
    optionsHi: ['⭕ गोल', '⬛ चौकोर', '🔺 त्रिकोण', '⭐ तारा'],
    hintEn: 'Just like a slice of pizza or party cap!',
    hintHi: 'पिज़्ज़ा के टुकड़े या टोपी की तरह!',
    correct: 2,
  },
  {
    id: 6,
    questionEn: '🐶 How many legs does a dog have?',
    questionHi: '🐶 एक प्यारे कुत्ते के कितने पैर होते हैं?',
    optionsEn: ['2️⃣ Two', '4️⃣ Four', '6️⃣ Six', '8️⃣ Eight'],
    optionsHi: ['2️⃣ दो', '4️⃣ चार', '6️⃣ छह', '8️⃣ आठ'],
    hintEn: 'Count his paws: 1, 2, 3, 4!',
    hintHi: 'गिनिए: एक, दो, तीन, चार!',
    correct: 1,
  },
  {
    id: 7,
    questionEn: '👃 Which body part do we use to smell flowers?',
    questionHi: '👃 हम फूलों की खुशबू किस अंग से सूंघते हैं?',
    optionsEn: ['👀 Eyes', '👂 Ears', '👃 Nose', '👄 Lips'],
    optionsHi: ['👀 आँखें', '👂 कान', '👃 नाक', '👄 होंठ'],
    hintEn: 'It sits right in the center of your face!',
    hintHi: 'यह चेहरे के ठीक बीच में होती है!',
    correct: 2,
  },
  {
    id: 8,
    questionEn: '🥛 Which animal gives us healthy milk?',
    questionHi: '🥛 हमें सेहतमंद दूध कौन सा जानवर देता है?',
    optionsEn: ['🐮 Cow', '🦁 Lion', '🦊 Fox', '🐻 Bear'],
    optionsHi: ['🐮 गाय', '🦁 शेर', '🦊 लोमड़ी', '🐻 भालू'],
    hintEn: 'She says Moo Moo and eats green grass!',
    hintHi: 'गौ माता जो हरी घास खाती है!',
    correct: 0,
  },
  {
    id: 9,
    questionEn: '🍌 What is the favorite fruit of a monkey?',
    questionHi: '🍌 बंदर का सबसे पसंदीदा फल कौन सा है?',
    optionsEn: ['🍎 Apple', '🍌 Banana', '🍇 Grapes', '🥥 Coconut'],
    optionsHi: ['🍎 सेब', '🍌 केला', '🍇 अंगूर', '🥥 नारियल'],
    hintEn: 'Yellow fruit that you peel before eating!',
    hintHi: 'पीला फल जिसे छीलकर खाया जाता है!',
    correct: 1,
  },
  {
    id: 10,
    questionEn: '🔢 What number comes right after 4?',
    questionHi: '🔢 संख्या 4 के ठीक बाद कौन सी संख्या आती है?',
    optionsEn: ['3️⃣ Three', '5️⃣ Five', '6️⃣ Six', '7️⃣ Seven'],
    optionsHi: ['3️⃣ तीन', '5️⃣ पाँच', '6️⃣ छह', '7️⃣ सात'],
    hintEn: 'Count: 1, 2, 3, 4, then comes five!',
    hintHi: 'गिनिए: 1, 2, 3, 4, फिर आता है पाँच!',
    correct: 1,
  },
  {
    id: 11,
    questionEn: '🐟 Where does a little fish live and swim?',
    questionHi: '🐟 नन्ही मछली कहाँ रहती और तैरती है?',
    optionsEn: ['🌳 On Tree', '🌊 In Water', '🏠 In House', '☁️ In Sky'],
    optionsHi: ['🌳 पेड़ पर', '🌊 पानी में', '🏠 घर में', '☁️ आसमान में'],
    hintEn: 'Machhli jal ki rani hai!',
    hintHi: 'मछली जल की रानी है, जीवन उसका पानी है!',
    correct: 1,
  },
  {
    id: 12,
    questionEn: '👀 Which body part helps us see cartoons?',
    questionHi: '👀 हम किस अंग से दुनिया और कार्टून देखते हैं?',
    optionsEn: ['👀 Eyes', '👂 Ears', '🦶 Feet', '🦷 Teeth'],
    optionsHi: ['👀 आँखें', '👂 कान', '🦶 पैर', '🦷 दाँत'],
    hintEn: 'We close them when we sleep!',
    hintHi: 'सोते समय हम इन्हें बंद कर लेते हैं!',
    correct: 0,
  },
  {
    id: 13,
    questionEn: '🦚 Which is the National Bird of India?',
    questionHi: '🦚 भारत का राष्ट्रीय पक्षी कौन सा है?',
    optionsEn: ['🦜 Parrot', '🦚 Peacock', '🦅 Eagle', '🦆 Duck'],
    optionsHi: ['🦜 तोता', '🦚 मोर', '🦅 चील', '🦆 बत्तख'],
    hintEn: 'He dances with gorgeous feathers in the rain!',
    hintHi: 'बारिश में सुंदर पंख फैलाकर नाचता है!',
    correct: 1,
  },
  {
    id: 14,
    questionEn: '🚂 Which vehicle runs on railway tracks?',
    questionHi: '🚂 लोहे की पटरियों पर कौन सा वाहन चलता है?',
    optionsEn: ['🚗 Car', '🚂 Train', '✈️ Aeroplane', '🚤 Boat'],
    optionsHi: ['🚗 कार', '🚂 रेलगाड़ी', '✈️ हवाई जहाज', '🚤 नाव'],
    hintEn: 'Chuk-chuk chuk-chuk engine goes!',
    hintHi: 'छुक-छुक चलने वाली लंबी गाड़ी!',
    correct: 1,
  },
  {
    id: 15,
    questionEn: '🥕 Which crunchy vegetable does a bunny love?',
    questionHi: '🥕 खरगोश को कौन सी कुरकुरी सब्जी बहुत पसंद है?',
    optionsEn: ['🥔 Potato', '🥕 Carrot', '🧅 Onion', '🍅 Tomato'],
    optionsHi: ['🥔 आलू', '🥕 गाजर', '🧅 प्याज', '🍅 टमाटर'],
    hintEn: 'It is sweet, orange, and crunchy!',
    hintHi: 'यह लाल-नारंगी और मीठी होती है!',
    correct: 1,
  },
  {
    id: 16,
    questionEn: '🌙 What shines gently in the night sky?',
    questionHi: '🌙 रात के आसमान में क्या चमकता है?',
    optionsEn: ['☀️ Sun', '🌙 Moon & Stars', '🌈 Rainbow', '🔥 Fire'],
    optionsHi: ['☀️ सूरज', '🌙 चाँद और तारे', '🌈 इंद्रधनुष', '🔥 आग'],
    hintEn: 'Chanda mama door ke!',
    hintHi: 'रात में चमकने वाले चंदा मामा!',
    correct: 1,
  },
  {
    id: 17,
    questionEn: '👂 Which body part do we use to listen to music?',
    questionHi: '👂 हम गाने और कविताएं किस अंग से सुनते हैं?',
    optionsEn: ['👂 Ears', '👃 Nose', '👅 Tongue', '✋ Hands'],
    optionsHi: ['👂 कान', '👃 नाक', '👅 जीभ', '✋ हाथ'],
    hintEn: 'You have two of them on the sides of your head!',
    hintHi: 'सिर के दोनों तरफ होते हैं!',
    correct: 0,
  },
  {
    id: 18,
    questionEn: '🐸 Which animal can hop on land and swim in water?',
    questionHi: '🐸 कौन सा जीव जमीन पर कूदता और पानी में तैरता है?',
    optionsEn: ['🐸 Frog', '🐱 Cat', '🐴 Horse', '🐦 Bird'],
    optionsHi: ['🐸 मेंढक', '🐱 बिल्ली', '🐴 घोड़ा', '🐦 चिड़िया'],
    hintEn: 'He says Croak-Croak and jumps hop-hop!',
    hintHi: 'टार-टार बोलने वाला और उछलने वाला जीव!',
    correct: 0,
  },
  {
    id: 19,
    questionEn: '🌈 How many colors are there in a rainbow?',
    questionHi: '🌈 इंद्रधनुष (Rainbow) में कितने रंग होते हैं?',
    optionsEn: ['5️⃣ Five', '7️⃣ Seven', '10️⃣ Ten', '3️⃣ Three'],
    optionsHi: ['5️⃣ पाँच', '7️⃣ सात', '10️⃣ दस', '3️⃣ तीन'],
    hintEn: 'VIBGYOR! Seven beautiful bright colors!',
    hintHi: 'सात सुंदर और चमकीले रंग!',
    correct: 1,
  },
  {
    id: 20,
    questionEn: '✈️ Which vehicle flies high in the sky?',
    questionHi: '✈️ बादलों के ऊपर आसमान में क्या उड़ता है?',
    optionsEn: ['🚲 Bicycle', '🚌 Bus', '✈️ Aeroplane', '🚢 Ship'],
    optionsHi: ['🚲 साइकिल', '🚌 बस', '✈️ हवाई जहाज', '🚢 पानी का जहाज'],
    hintEn: 'It has big wings and flies above clouds!',
    hintHi: 'इसके बड़े पंख होते हैं!',
    correct: 2,
  },
  {
    id: 21,
    questionEn: '🥭 Which fruit is known as the King of Fruits?',
    questionHi: '🥭 फलों का राजा किस फल को कहा जाता है?',
    optionsEn: ['🥭 Mango', '🍎 Apple', '🍉 Watermelon', '🍊 Orange'],
    optionsHi: ['🥭 आम', '🍎 सेब', '🍉 तरबूज', '🍊 संतरा'],
    hintEn: 'Sweet, juicy, and arrives in summer!',
    hintHi: 'मीठा, रसीला और गर्मियों में आने वाला फल!',
    correct: 0,
  },
  {
    id: 22,
    questionEn: '🌿 What color are fresh tree leaves?',
    questionHi: '🌿 पेड़ों की ताज़ी पत्तियों का रंग कैसा होता है?',
    optionsEn: ['🟢 Green', '🔴 Red', '🟡 Yellow', '🔵 Blue'],
    optionsHi: ['🟢 हरा', '🔴 लाल', '🟡 पीला', '🔵 नीला'],
    hintEn: 'Green like fresh grass!',
    hintHi: 'हरी घास की तरह हरा रंग!',
    correct: 0,
  },
  {
    id: 23,
    questionEn: '🐘 Which big animal has a long trunk?',
    questionHi: '🐘 लंबी सूंड वाला सबसे बड़ा जानवर कौन सा है?',
    optionsEn: ['🦒 Giraffe', '🐘 Elephant', '🦏 Rhino', '🐻 Bear'],
    optionsHi: ['🦒 जिराफ', '🐘 हाथी', '🦏 गैंडा', '🐻 भालू'],
    hintEn: 'He has big fan ears and a long trunk!',
    hintHi: 'सूप जैसे बड़े कान और लंबी सूंड!',
    correct: 1,
  },
  {
    id: 24,
    questionEn: '✋ How many fingers do you have on both hands?',
    questionHi: '✋ आपके दोनों हाथों में मिलाकर कुल कितनी उंगलियां हैं?',
    optionsEn: ['5️⃣ Five', '8️⃣ Eight', '🔟 Ten', '12️⃣ Twelve'],
    optionsHi: ['5️⃣ पाँच', '8️⃣ आठ', '🔟 दस', '12️⃣ बारह'],
    hintEn: '5 on left hand + 5 on right hand = 10!',
    hintHi: 'पाँच और पाँच मिलाकर दस!',
    correct: 2,
  },
  {
    id: 25,
    questionEn: '👨‍⚕️ Who gives us medicine when we are sick?',
    questionHi: '👨‍⚕️ बीमार होने पर हमारी जांच करके दवा कौन देता है?',
    optionsEn: ['👨‍🏫 Teacher', '👨‍⚕️ Doctor', '👮 Police', '🧑‍🍳 Chef'],
    optionsHi: ['👨‍🏫 शिक्षक', '👨‍⚕️ डॉक्टर', '👮 पुलिस', '🧑‍🍳 रसोइया'],
    hintEn: 'He wears a white coat and stethoscope!',
    hintHi: 'सफेद कोट पहनने वाले डॉक्टर अंकल!',
    correct: 1,
  },
  {
    id: 26,
    questionEn: '🐝 Who buzzes around flowers and makes sweet honey?',
    questionHi: '🐝 फूलों से मीठा शहद कौन बनाती है?',
    optionsEn: ['🐝 Honeybee', '🐜 Ant', '🕷️ Spider', '🦗 Grasshopper'],
    optionsHi: ['🐝 मधुमक्खी', '🐜 चींटी', '🕷️ मकड़ी', '🦗 टिड्डा'],
    hintEn: 'Buzz-buzz little bee making sweet honey!',
    hintHi: 'शहद का छत्ता बनाने वाली मक्खी!',
    correct: 0,
  },
  {
    id: 27,
    questionEn: '⭕ What shape is a football and full moon?',
    questionHi: '⭕ गोल फुटबॉल और पूरे चाँद का आकार क्या होता है?',
    optionsEn: ['⭕ Circle', '⬛ Square', '🔺 Triangle', '⭐ Star'],
    optionsHi: ['⭕ गोल (वृत्त)', '⬛ चौकोर (वर्ग)', '🔺 त्रिकोण', '⭐ तारा'],
    hintEn: 'Round and round with no corners!',
    hintHi: 'गोल-गोल जिसका कोई कोना नहीं होता!',
    correct: 0,
  },
  {
    id: 28,
    questionEn: '🎁 What magic word should we say when we get a gift?',
    questionHi: '🎁 उपहार या मदद मिलने पर क्या बोलना चाहिए?',
    optionsEn: ['🙏 Thank You', '👋 Bye Bye', '❌ No', '🏃 Go Away'],
    optionsHi: ['🙏 धन्यवाद (Thank You)', '👋 बाय-बाय', '❌ नहीं', '🏃 जाओ यहाँ से'],
    hintEn: 'Always say Thank You with a smile!',
    hintHi: 'मुस्कुराते हुए धन्यवाद बोलना!',
    correct: 0,
  },
  {
    id: 29,
    questionEn: '🦷 What should we do daily to keep teeth clean?',
    questionHi: '🦷 दाँतों को साफ रखने के लिए हमें रोज़ क्या करना चाहिए?',
    optionsEn: ['🪥 Brush Teeth', '🍫 Eat Candy', '😴 Keep Sleeping', '📺 Watch TV'],
    optionsHi: ['🪥 ब्रश करना', '🍫 चॉकलेट खाना', '😴 सोते रहना', '📺 टीवी देखना'],
    hintEn: 'Brush brush your teeth morning and night!',
    hintHi: 'सुबह और रात को ब्रश करना!',
    correct: 0,
  },
  {
    id: 30,
    questionEn: '🦜 Which green bird has a red beak?',
    questionHi: '🦜 लाल चोंच वाला कौन सा हरा पक्षी हरी मिर्च पसंद करता है?',
    optionsEn: ['🦜 Parrot', '🦅 Eagle', '🐧 Penguin', '🦆 Duck'],
    optionsHi: ['🦜 तोता', '🦅 चील', '🐧 पेंगुइन', '🦆 बत्तख'],
    hintEn: 'Mithu Mithu bolne wala pyara bird!',
    hintHi: 'मिठ्ठू-मिठ्ठू बोलने वाला प्यारा तोता!',
    correct: 0,
  },
  {
    id: 31,
    questionEn: '🅰️ What letter does "Apple" start with?',
    questionHi: '🅰️ "Apple" (सेब) किस अक्षर से शुरू होता है?',
    optionsEn: ['🅰️ A', '🅱️ B', '🅲 C', '🅳 D'],
    optionsHi: ['🅰️ A', '🅱️ B', '🅲 C', '🅳 D'],
    hintEn: 'A is for Apple! The very first letter!',
    hintHi: 'अंग्रेजी वर्णमाला का सबसे पहला अक्षर!',
    correct: 0,
  },
  {
    id: 32,
    questionEn: '🐶 What is a cute baby dog called?',
    questionHi: '🐶 कुत्ते के प्यारे नन्हे बच्चे को क्या कहते हैं?',
    optionsEn: ['🐱 Kitten', '🐶 Puppy', '🦆 Duckling', '🐑 Lamb'],
    optionsHi: ['🐱 किटन (बिल्ली का बच्चा)', '🐶 पिल्ला (Puppy)', '🦆 बत्तख का बच्चा', '🐑 मेमना'],
    hintEn: 'A playful puppy loves running and wagging tail!',
    hintHi: 'छोटा और प्यारा पिल्ला (Puppy)!',
    correct: 1,
  },
  {
    id: 33,
    questionEn: '☔ What do we use to stay dry when it rains?',
    questionHi: '☔ बारिश में भीगने से बचने के लिए हम क्या इस्तेमाल करते हैं?',
    optionsEn: ['🧣 Scarf', '🌂 Umbrella', '👓 Sunglasses', '🧢 Sun Cap'],
    optionsHi: ['🧣 मफलर', '🌂 छाता (Umbrella)', '👓 धूप का चश्मा', '🧢 धूप की टोपी'],
    hintEn: 'Open your umbrella: Rain, rain go away!',
    hintHi: 'रंग-बिरंगा छाता जो हमें भीगने से बचाता है!',
    correct: 1,
  },
  {
    id: 34,
    questionEn: '👅 Which body part do we use to taste yummy food?',
    questionHi: '👅 हम स्वादिष्ट खाने का स्वाद किस अंग से लेते हैं?',
    optionsEn: ['👂 Ear', '👃 Nose', '👅 Tongue', '👀 Eye'],
    optionsHi: ['👂 कान', '👃 नाक', '👅 जीभ', '👀 आँख'],
    hintEn: 'It is inside your mouth and tastes sweet ice-cream!',
    hintHi: 'मुँह के अंदर जो मीठा और नमकीन स्वाद बताती है!',
    correct: 2,
  },
  {
    id: 35,
    questionEn: '🔢 How many wheels does a bicycle have?',
    questionHi: '🔢 एक छोटी साइकिल में कितने पहिए होते हैं?',
    optionsEn: ['4️⃣ Four', '3️⃣ Three', '2️⃣ Two', '1️⃣ One'],
    optionsHi: ['4️⃣ चार', '3️⃣ तीन', '2️⃣ दो', '1️⃣ एक'],
    hintEn: 'One wheel in front, one wheel at back: 1, 2!',
    hintHi: 'एक आगे और एक पीछे: कुल 2 पहिए!',
    correct: 2,
  },
  {
    id: 36,
    questionEn: '☁️ What color are fluffy white clouds in the sky?',
    questionHi: '☁️ आसमान में तैरते बादलों और ताज़े दूध का रंग कैसा होता है?',
    optionsEn: ['⬛ Black', '🟨 Yellow', '🟦 Blue', '⬜ White'],
    optionsHi: ['⬛ काला', '🟨 पीला', '🟦 नीला', '⬜ सफेद'],
    hintEn: 'White like snow, milk, and cotton!',
    hintHi: 'दूध और रुई की तरह सफेद!',
    correct: 3,
  },
  {
    id: 37,
    questionEn: '🐶 Which animal says "Bhow Bhow" and guards the house?',
    questionHi: '🐶 कौन सा वफादार जानवर "भौ-भौ" करता है?',
    optionsEn: ['🐱 Cat', '🐮 Cow', '🦁 Lion', '🐶 Dog'],
    optionsHi: ['🐱 बिल्ली', '🐮 गाय', '🦁 शेर', '🐶 कुत्ता'],
    hintEn: 'Man’s best friend who guards our house!',
    hintHi: 'घर की रखवाली करने वाला प्यारा कुत्ता!',
    correct: 3,
  },
  {
    id: 38,
    questionEn: '🏫 Who teaches us ABC, numbers, and rhymes at school?',
    questionHi: '🏫 स्कूल में हमें पढ़ना, लिखना और कविताएं कौन सिखाते हैं?',
    optionsEn: ['👮 Policeman', '👨‍🏫 Teacher', '🧑‍🚒 Firefighter', '🧑‍🌾 Farmer'],
    optionsHi: ['👮 पुलिस', '👨‍🏫 शिक्षक / शिक्षिका (Teacher)', '🧑‍🚒 दमकलकर्मी', '🧑‍🌾 किसान'],
    hintEn: 'Our loving teacher in the classroom!',
    hintHi: 'क्लास में पढ़ाने वाले प्यारे टीचर!',
    correct: 1,
  },
  {
    id: 39,
    questionEn: '🧼 What should we use to wash our hands before eating?',
    questionHi: '🧼 खाना खाने से पहले हाथ धोने के लिए क्या इस्तेमाल करना चाहिए?',
    optionsEn: ['🍫 Chocolate', '🎨 Color Paint', '🧼 Soap & Water', '📄 Paper'],
    optionsHi: ['🍫 चॉकलेट', '🎨 पेंट का रंग', '🧼 साबुन और पानी', '📄 कागज'],
    hintEn: 'Wash, wash, wash your hands clean and germ-free!',
    hintHi: 'साबुन और पानी से हाथ साफ करना!',
    correct: 2,
  },
  {
    id: 40,
    questionEn: '⭐ What twinkle shape shines in nursery rhymes at night?',
    questionHi: '⭐ "Twinkle Twinkle Little..." कविता में क्या चमकता है?',
    optionsEn: ['⭕ Circle', '⬛ Square', '🔺 Triangle', '⭐ Star'],
    optionsHi: ['⭕ गोल', '⬛ चौकोर', '🔺 त्रिकोण', '⭐ तारा (Star)'],
    hintEn: 'Twinkle, twinkle, little star, like a diamond in the sky!',
    hintHi: 'ट्विंकल-ट्विंकल लिटिल स्टार!',
    correct: 3,
  },
  {
    id: 41,
    questionEn: '🦆 Where does a little duck love to swim?',
    questionHi: '🦆 नन्हीं बत्तख कहाँ तैरना पसंद करती है?',
    optionsEn: ['🌊 In a Pond', '🌳 High on Tree', '🏠 Inside Bed', '🚗 In Car'],
    optionsHi: ['🌊 तालाब के पानी में', '🌳 पेड़ की चोटी पर', '🏠 बिस्तर के अंदर', '🚗 कार में'],
    hintEn: 'Quack, quack! She swims in cool water with webbed feet!',
    hintHi: 'क्वेक-क्वेक बोलकर पानी में तैरती है!',
    correct: 0,
  },
  {
    id: 42,
    questionEn: '⛵ Which vehicle floats and sails on water?',
    questionHi: '⛵ पानी पर तैर कर चलने वाला वाहन कौन सा है?',
    optionsEn: ['🚗 Car', '✈️ Aeroplane', '⛵ Boat', '🚂 Train'],
    optionsHi: ['🚗 कार', '✈️ हवाई जहाज', '⛵ नाव (Boat)', '🚂 रेलगाड़ी'],
    hintEn: 'Row, row, row your boat gently down the stream!',
    hintHi: 'पानी में तैरने वाली छोटी नाव!',
    correct: 2,
  },
  {
    id: 43,
    questionEn: '🌻 Which tall yellow flower turns its face toward the Sun?',
    questionHi: '🌻 कौन सा पीला फूल हमेशा सूरज की तरफ मुँह रखता है?',
    optionsEn: ['🌹 Rose', '🌻 Sunflower', '🌺 Hibiscus', '🌷 Tulip'],
    optionsHi: ['🌹 गुलाब', '🌻 सूरजमुखी (Sunflower)', '🌺 गुड़हल', '🌷 ट्यूलिप'],
    hintEn: 'Sunflower follows the bright warm sun!',
    hintHi: 'सूरज की रोशनी की तरफ खिलने वाला सूरजमुखी!',
    correct: 1,
  },
  {
    id: 44,
    questionEn: '👣 How many legs do humans have to walk and run?',
    questionHi: '👣 हम इंसानों के चलने और दौड़ने के लिए कितने पैर होते हैं?',
    optionsEn: ['4️⃣ Four', '6️⃣ Six', '8️⃣ Eight', '2️⃣ Two'],
    optionsHi: ['4️⃣ चार', '6️⃣ छह', '8️⃣ आठ', '2️⃣ दो'],
    hintEn: 'Left leg and right leg: two strong legs!',
    hintHi: 'एक दायाँ और एक बायाँ: कुल दो पैर!',
    correct: 3,
  },
  {
    id: 45,
    questionEn: '🍇 Which sweet fruit grows in clusters or bunches?',
    questionHi: '🍇 कौन सा छोटा मीठा फल गुच्छों में लटकता है?',
    optionsEn: ['🍉 Watermelon', '🍇 Grapes', '🍍 Pineapple', '🥥 Coconut'],
    optionsHi: ['🍉 तरबूज', '🍇 अंगूर (Grapes)', '🍍 अनानास', '🥥 नारियल'],
    hintEn: 'Sweet green and purple juicy grapes in a bunch!',
    hintHi: 'हरे और काले रसीले अंगूर के गुच्छे!',
    correct: 1,
  },
  {
    id: 46,
    questionEn: '🥺 What polite magic word do we say when we make a mistake?',
    questionHi: '🥺 गलती होने पर या किसी को ठेस लगने पर क्या बोलना चाहिए?',
    optionsEn: ['😆 Laugh', '🏃 Run Away', '🙏 Sorry', '😡 Shout'],
    optionsHi: ['😆 हँसना', '🏃 भाग जाना', '🙏 सॉरी (Sorry)', '😡 चिल्लाना'],
    hintEn: 'Saying Sorry makes everyone feel happy again!',
    hintHi: 'सॉरी बोलने से बात बन जाती है!',
    correct: 2,
  },
  {
    id: 47,
    questionEn: '🍅 Which round red vegetable is juicy and used in salads?',
    questionHi: '🍅 लाल-लाल रसीला कौन सा फल/सब्जी सलाद में खाया जाता है?',
    optionsEn: ['🥔 Potato', '🥦 Broccoli', '🍅 Tomato', '🍆 Brinjal'],
    optionsHi: ['🥔 आलू', '🥦 ब्रोकली', '🍅 टमाटर', '🍆 बैंगन'],
    hintEn: 'Round, red, juicy tomato!',
    hintHi: 'आहा टमाटर बड़ा मजेदार, लाल-लाल टमाटर!',
    correct: 2,
  },
  {
    id: 48,
    questionEn: '🦒 Which tall animal has a very long neck?',
    questionHi: '🦒 दुनिया में सबसे लंबी गर्दन वाला जानवर कौन सा है?',
    optionsEn: ['🦒 Giraffe', '🦓 Zebra', '🦁 Lion', '🦊 Fox'],
    optionsHi: ['🦒 जिराफ', '🦓 ज़ेबरा', '🦁 शेर', '🦊 लोमड़ी'],
    hintEn: 'He reaches the highest green leaves on trees!',
    hintHi: 'लंबी गर्दन वाला जिराफ जो ऊँचे पेड़ों की पत्तियां खाता है!',
    correct: 0,
  },
  {
    id: 49,
    questionEn: '⏰ When should good children go to sleep for healthy rest?',
    questionHi: '⏰ अच्छी सेहत के लिए रात को कब सो जाना चाहिए?',
    optionsEn: ['☀️ At Noon', '🌙 Early at Night', '🌅 In Morning', '❌ Never'],
    optionsHi: ['☀️ दोपहर में', '🌙 समय पर जल्दी (Early)', '🌅 सुबह में', '❌ कभी नहीं'],
    hintEn: 'Early to bed, early to rise, makes you healthy and wise!',
    hintHi: 'जल्दी सोना और सुबह जल्दी उठना!',
    correct: 1,
  },
  {
    id: 50,
    questionEn: '🐱 What word rhymes with "Cat"? (Cat - ...)',
    questionHi: '🐱 "Cat" (कैट) से मिलता-जुलता राइमिंग शब्द कौन सा है?',
    optionsEn: ['🐕 Dog', '🐄 Cow', '🐟 Fish', '🎩 Hat'],
    optionsHi: ['🐕 Dog', '🐄 Cow', '🐟 Fish', '🎩 Hat (कैट - हैट)'],
    hintEn: 'Cat, Bat, Mat, and Hat! They all rhyme with -at!',
    hintHi: 'कैट और हैट एक जैसी आवाज वाले शब्द हैं!',
    correct: 3,
  },
];

// 4 Cute Child-Friendly Vibrant Preschool Option Palettes
const OPTION_THEMES = [
  {
    letter: 'A',
    grad: ['#FFFFFF', '#FFF1F2'],
    border: '#FECDD3',
    textColor: '#881337',
    badgeBg: '#E11D48',
    shadowColor: '#FB7185',
  }, // A: Coral / Rose
  {
    letter: 'B',
    grad: ['#FFFFFF', '#F0F9FF'],
    border: '#BAE6FD',
    textColor: '#0369A1',
    badgeBg: '#0284C7',
    shadowColor: '#38BDF8',
  }, // B: Sky / Ocean Blue
  {
    letter: 'C',
    grad: ['#FFFFFF', '#F0FDF4'],
    border: '#BBF7D0',
    textColor: '#065F46',
    badgeBg: '#059669',
    shadowColor: '#34D399',
  }, // C: Mint / Emerald Green
  {
    letter: 'D',
    grad: ['#FFFFFF', '#FFFDF0'],
    border: '#FDE68A',
    textColor: '#92400E',
    badgeBg: '#D97706',
    shadowColor: '#FBBF24',
  }, // D: Honey / Sunny Amber
];

// Helper to safely extract leading mascot emoji & clean question title
const parseQuestion = (text) => {
  if (!text) return { emoji: '🌟', title: '' };
  const str = String(text).trim();
  const match = str.match(
    /^([\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]|\p{Extended_Pictographic}+[0-9\uFE0F\u20E3]*)\s*(.*)$/u
  );
  if (match && match[1]) {
    return { emoji: match[1], title: match[2] || str };
  }
  const parts = str.split(' ');
  if (parts.length > 1 && /[\uD800-\uDFFF\u2600-\u27BF]/.test(parts[0])) {
    return { emoji: parts[0], title: parts.slice(1).join(' ') };
  }
  return { emoji: '🌟', title: str };
};

// ============================================================
// MEMOIZED FAST RESPONSIVE OPTION BUTTON
// ============================================================
const QuizOption = React.memo(
  ({
    option,
    idx,
    isAnswered,
    isCorrectOption,
    isSelectedOption,
    onSelectOption,
    isTablet,
  }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handlePressIn = useCallback(() => {
      if (!isAnswered) {
        Animated.spring(scaleAnim, {
          toValue: 0.94,
          useNativeDriver: true,
          speed: 40,
          bounciness: 0,
        }).start();
      }
    }, [isAnswered, scaleAnim]);

    const handlePressOut = useCallback(() => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 50,
        useNativeDriver: true,
      }).start();
    }, [scaleAnim]);

    const theme = OPTION_THEMES[idx % OPTION_THEMES.length];

    let cardGradient = theme.grad;
    let cardBorder = theme.border;
    let textColor = theme.textColor;
    let cardOpacity = 1;

    if (isAnswered) {
      if (isSelectedOption && isCorrectOption) {
        // Selected & Correct: Vibrant Emerald victory
        cardGradient = ['#10B981', '#059669'];
        cardBorder = '#047857';
        textColor = '#FFFFFF';
      } else if (isSelectedOption && !isCorrectOption) {
        // Selected & Wrong: Coral crimson feedback
        cardGradient = ['#EF4444', '#DC2626'];
        cardBorder = '#B91C1C';
        textColor = '#FFFFFF';
      } else if (isCorrectOption) {
        // Reveal correct answer
        cardGradient = ['#ECFDF5', '#D1FAE5'];
        cardBorder = '#10B981';
        textColor = '#065F46';
      } else {
        cardOpacity = 0.38;
      }
    }

    const isHighlightedPicked = isAnswered && isSelectedOption;

    return (
      <Animated.View
        style={[
          styles.optionTileWrapper,
          isTablet && styles.optionTileWrapperTablet,
          {
            transform: [{ scale: scaleAnim }],
            opacity: cardOpacity,
            shadowColor: theme.shadowColor,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => onSelectOption(idx)}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={isAnswered}
          activeOpacity={0.88}
          style={[
            styles.optionTileTouch,
            { borderColor: cardBorder },
            isAnswered && (isSelectedOption || isCorrectOption) && {
              borderWidth: 2.5,
            },
          ]}
        >
          <LinearGradient
            colors={cardGradient}
            style={styles.optionGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Top row with Option Index letter and Status Indicator */}
            <View style={styles.optionTopRow}>
              <View
                style={[
                  styles.optionIndexBadge,
                  isHighlightedPicked
                    ? { backgroundColor: '#FFFFFF' }
                    : { backgroundColor: theme.badgeBg },
                ]}
              >
                <Text
                  style={[
                    styles.optionIndexText,
                    isHighlightedPicked && {
                      color: isCorrectOption ? '#059669' : '#DC2626',
                    },
                  ]}
                >
                  {theme.letter}
                </Text>
              </View>

              {isAnswered && isCorrectOption && (
                <View style={styles.badgeCorrectCircle}>
                  <Text style={styles.badgeCorrectText}>✓</Text>
                </View>
              )}

              {isAnswered && isSelectedOption && !isCorrectOption && (
                <View style={styles.badgeWrongCircle}>
                  <Text style={styles.badgeWrongText}>✕</Text>
                </View>
              )}
            </View>

            {/* Option text */}
            <Text
              style={[
                styles.optionLabelText,
                isTablet && styles.optionLabelTextTablet,
                { color: textColor },
              ]}
              numberOfLines={3}
            >
              {option}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  }
);

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function LkgQuizScreen({ navigation }) {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  // Language state: 'en' for pure English, 'hi' for pure Hindi
  const [language, setLanguage] = useState('en');

  const [questions, setQuestions] = useState(QUIZ_QUESTIONS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Animations
  const bounceAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const currentQ = questions[currentIdx] || questions[0];
  const selectedOpt = userAnswers[currentIdx];
  const isAnswered = selectedOpt !== undefined;

  // Active language text helpers
  const isHindi = language === 'hi';
  const activeQuestionText = isHindi ? currentQ.questionHi : currentQ.questionEn;
  const activeOptions = isHindi ? currentQ.optionsHi : currentQ.optionsEn;
  const activeHintText = isHindi ? currentQ.hintHi : currentQ.hintEn;

  // Question Mascot and Clean Title
  const parsedQuestion = useMemo(() => {
    return parseQuestion(activeQuestionText);
  }, [activeQuestionText]);

  // Sound helper: stops current and plays instantly without queue lag
  const stopAudio = useCallback(() => {
    SoundHelper.stop();
  }, []);

  const playVoice = useCallback(
    (text) => {
      if (soundEnabled && text) {
        SoundHelper.stop();
        SoundHelper.speak(text);
      }
    },
    [soundEnabled]
  );

  // Toggle Sound ON/OFF
  const toggleSound = useCallback(() => {
    Vibration.vibrate(10);
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next) {
        SoundHelper.stop();
      } else {
        SoundHelper.speak(isHindi ? 'ध्वनि चालू' : 'Sound On');
      }
      return next;
    });
  }, [isHindi]);

  // Language Switch Handler
  const handleSwitchLanguage = useCallback(
    (newLang) => {
      if (newLang === language) return;
      Vibration.vibrate(10);
      stopAudio();
      setLanguage(newLang);

      // Play question in the new language if sound enabled
      const newQuestionText = newLang === 'hi' ? currentQ.questionHi : currentQ.questionEn;
      if (soundEnabled && newQuestionText) {
        SoundHelper.speak(newQuestionText);
      }
    },
    [language, currentQ, soundEnabled, stopAudio]
  );

  // Restart Quiz
  const handleRestartQuiz = useCallback(() => {
    stopAudio();
    Vibration.vibrate(15);
    const shuffled = [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    setCurrentIdx(0);
    setScore(0);
    setStreak(0);
    setUserAnswers({});
    setShowHint(false);
    setQuizFinished(false);
    playVoice(isHindi ? 'चलो क्विज फिर से खेलते हैं!' : 'Let us play the quiz again!');
  }, [stopAudio, playVoice, isHindi]);

  useFocusEffect(
    useCallback(() => {
      if (quizFinished) {
        handleRestartQuiz();
      }
      return () => {
        stopAudio();
      };
    }, [quizFinished, handleRestartQuiz, stopAudio])
  );

  useEffect(() => {
    const unsub = navigation?.addListener?.('blur', () => {
      stopAudio();
    });
    return () => {
      unsub && unsub();
      stopAudio();
    };
  }, [navigation, stopAudio]);

  // Read current question on index change smoothly
  useEffect(() => {
    stopAudio();
    setShowHint(false);

    Animated.timing(progressAnim, {
      toValue: (currentIdx + 1) / questions.length,
      duration: 250,
      useNativeDriver: false,
    }).start();

    if (activeQuestionText) {
      playVoice(activeQuestionText);
    }
  }, [currentIdx, activeQuestionText, stopAudio, playVoice, progressAnim, questions.length]);

  // Read question manually
  const handleListenQuestion = useCallback(() => {
    if (!activeQuestionText) return;
    Vibration.vibrate(10);
    playVoice(activeQuestionText);
  }, [activeQuestionText, playVoice]);

  // Fast option selection handler
  const handleSelectOption = useCallback(
    (index) => {
      if (userAnswers[currentIdx] !== undefined) return;

      setUserAnswers((prev) => ({ ...prev, [currentIdx]: index }));
      const qTopicId = currentQ?.id ?? currentIdx;
      classProgressService
        .completeTopic('lkg', 'quiz', String(qTopicId))
        .catch(() => {});

      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: 1.04, duration: 90, useNativeDriver: true }),
        Animated.spring(bounceAnim, { toValue: 1, friction: 4, tension: 45, useNativeDriver: true }),
      ]).start();

      if (index === currentQ.correct) {
        // Correct Answer
        Vibration.vibrate([0, 30, 30]);
        setScore((s) => s + 1);
        setStreak((st) => st + 1);
        playVoice(isHindi ? 'बहुत बढ़िया! सही उत्तर!' : 'Super! Correct answer!');
      } else {
        // Wrong Answer
        Vibration.vibrate(40);
        setStreak(0);
        playVoice(isHindi ? 'अच्छा प्रयास!' : 'Good try!');
      }
    },
    [userAnswers, currentIdx, currentQ, bounceAnim, playVoice, isHindi]
  );

  // Navigate to previous question
  const handlePrevQuestion = useCallback(() => {
    stopAudio();
    Vibration.vibrate(10);
    if (currentIdx > 0) {
      setCurrentIdx((prev) => prev - 1);
    }
  }, [currentIdx, stopAudio]);

  // Navigate to next question
  const handleNextQuestion = useCallback(() => {
    stopAudio();
    Vibration.vibrate(10);
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setQuizFinished(true);
      classProgressService
        .saveQuizProgress('lkg', 'quiz', score, questions.length)
        .catch(() => {});
      playVoice(
        isHindi
          ? `बधाई हो! आपने ${score} चमकते सितारे जीते!`
          : `Congratulations! You earned ${score} shining stars!`
      );
    }
  }, [currentIdx, questions.length, score, stopAudio, playVoice, isHindi]);

  // Mini question tracker dots
  const questionDots = useMemo(() => {
    const total = questions.length;
    let start = Math.max(0, currentIdx - 2);
    let end = Math.min(total, start + 5);
    if (end - start < 5 && total >= 5) {
      start = Math.max(0, end - 5);
    }

    const dots = [];
    for (let i = start; i < end; i++) {
      const isCur = i === currentIdx;
      const ans = userAnswers[i];
      const isDone = ans !== undefined;
      const isRight = isDone && ans === questions[i].correct;
      dots.push({ idx: i, isCur, isDone, isRight });
    }
    return dots;
  }, [currentIdx, questions, userAnswers]);

  const progressPercent = Math.round(((currentIdx + 1) / questions.length) * 100);

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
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

      {/* Modern Nursery-Style Header */}
      <ModernNurseryHeader
        title={isHindi ? '🧠 LKG क्विज' : '🧠 LKG Quiz'}
        subtitle={
          isHindi
            ? `प्रश्न ${currentIdx + 1} / ${questions.length} • मज़ेदार चुनौती!`
            : `Question ${currentIdx + 1} of ${questions.length} • Fun Visual Challenges!`
        }
        levelLabel="LKG"
        onBack={() => {
          stopAudio();
          navigation.goBack();
        }}
        rightActions={
          <AnimatedPressable
            onPress={toggleSound}
            style={[styles.headerActionPill, !soundEnabled && styles.headerActionPillOff]}
            activeOpacity={0.8}
            accessibilityLabel={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          >
            <Icon
              name={soundEnabled ? 'volume-high' : 'volume-mute'}
              size={16}
              color={soundEnabled ? '#FFFFFF' : '#FECACA'}
            />
            <Text style={[styles.headerActionPillText, !soundEnabled && { color: '#FECACA' }]}>
              {soundEnabled ? 'Sound' : 'Muted'}
            </Text>
          </AnimatedPressable>
        }
        stats={[
          { icon: '📝', label: `${currentIdx + 1}/${questions.length} Quiz` },
          { icon: '⭐', label: `${score} Score` },
          { icon: '🎯', label: `${Math.max(0, questions.length - (currentIdx + 1))} Left` },
        ]}
      />

      {/* LANGUAGE SELECTOR BAR & STREAK (English vs हिन्दी) */}
      <View style={styles.langBarContainer}>
        <View style={styles.langSelectorBox}>
          <TouchableOpacity
            style={[
              styles.langSegmentBtn,
              !isHindi && styles.langSegmentBtnActive,
            ]}
            onPress={() => handleSwitchLanguage('en')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.langSegmentText,
                !isHindi && styles.langSegmentTextActive,
              ]}
            >
              English
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.langSegmentBtn,
              isHindi && styles.langSegmentBtnActive,
            ]}
            onPress={() => handleSwitchLanguage('hi')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.langSegmentText,
                isHindi && styles.langSegmentTextActive,
              ]}
            >
              हिन्दी
            </Text>
          </TouchableOpacity>
        </View>

        {streak > 1 ? (
          <View style={styles.streakBadge}>
            <Text style={styles.streakText}>
              🔥 {streak} {isHindi ? 'लगातार सही!' : 'Streak!'}
            </Text>
          </View>
        ) : (
          <View style={styles.levelBadge}>
            <Text style={styles.levelBadgeText}>
              {isHindi ? '✨ बालवाटिका' : '✨ Preschool'}
            </Text>
          </View>
        )}
      </View>

      {/* Vibrant Child-Friendly Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressInfoRow}>
          <View style={styles.progressLabelGroup}>
            <Icon name="ribbon" size={13} color="#4F46E5" />
            <Text style={styles.progressLabelText}>
              {isHindi
                ? `प्रगति: ${currentIdx + 1} / ${questions.length}`
                : `Progress: ${currentIdx + 1} of ${questions.length}`}
            </Text>
          </View>
          <Text style={styles.progressPercentText}>{progressPercent}%</Text>
        </View>

        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={false}
      >
        {/* Question Arena Card */}
        <Animated.View
          style={[styles.questionCard, { transform: [{ scale: bounceAnim }] }]}
        >
          <View style={styles.questionHeaderRow}>
            <View style={styles.qBadgePill}>
              <Icon name="help-circle" size={13} color="#4F46E5" />
              <Text style={styles.qBadgeText}>
                {isHindi
                  ? `प्रश्न ${currentIdx + 1} / ${questions.length}`
                  : `Q ${currentIdx + 1} / ${questions.length}`}
              </Text>
            </View>

            {/* Mascot Emoji Bubble */}
            <View style={styles.questionMascotBadge}>
              <Text style={styles.questionMascotEmoji}>{parsedQuestion.emoji}</Text>
            </View>

            {/* Read Aloud Button */}
            <TouchableOpacity
              onPress={handleListenQuestion}
              style={styles.soundListenBtn}
              activeOpacity={0.75}
            >
              <Icon name="volume-high" size={15} color="#4F46E5" />
              <Text style={styles.soundListenText}>
                {isHindi ? 'सुनें' : 'Listen'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Clean question text in the chosen language */}
          <Text style={styles.questionMainText}>
            {parsedQuestion.title || activeQuestionText}
          </Text>

          {/* Hint Toggle Button */}
          <TouchableOpacity
            style={styles.hintToggleBtn}
            onPress={() => {
              Vibration.vibrate(8);
              setShowHint((prev) => !prev);
              if (!showHint) SoundHelper.speak(activeHintText);
            }}
            activeOpacity={0.75}
          >
            <View style={styles.hintBtnInner}>
              <Icon
                name={showHint ? 'bulb' : 'bulb-outline'}
                size={15}
                color="#D97706"
              />
              <Text style={styles.hintToggleText}>
                {showHint
                  ? isHindi
                    ? 'संकेत छुपाएं 🙈'
                    : 'Hide Hint 🙈'
                  : isHindi
                  ? 'संकेत चाहिए? 💡'
                  : 'Need a Hint? 💡'}
              </Text>
            </View>
          </TouchableOpacity>

          {showHint && (
            <View style={styles.hintBox}>
              <Icon
                name="bulb"
                size={16}
                color="#B45309"
                style={styles.hintIcon}
              />
              <Text style={styles.hintBoxText}>{activeHintText}</Text>
            </View>
          )}
        </Animated.View>

        {/* 2x2 CUTE VIBRANT PRESCHOOL OPTIONS GRID */}
        <View style={styles.optionsSection}>
          <View style={styles.promptHeaderRow}>
            <Icon name="hand-right" size={15} color="#4F46E5" />
            <Text style={styles.pickPromptTitle}>
              {isHindi
                ? 'सही उत्तर चुनिए 👇'
                : 'Choose the correct answer 👇'}
            </Text>
          </View>

          <View style={styles.options2x2Grid}>
            {activeOptions.map((option, idx) => (
              <QuizOption
                key={`${currentIdx}-${idx}-${language}`}
                option={option}
                idx={idx}
                isAnswered={isAnswered}
                isCorrectOption={idx === currentQ.correct}
                isSelectedOption={idx === selectedOpt}
                onSelectOption={handleSelectOption}
                isTablet={isTablet}
              />
            ))}
          </View>
        </View>

        {/* BOTTOM NAVIGATION BAR */}
        <View style={styles.bottomNavContainer}>
          <View style={styles.bottomNavRow}>
            {/* Previous Button */}
            <TouchableOpacity
              style={[
                styles.navBackBtn,
                currentIdx === 0 && styles.navBtnDisabled,
              ]}
              onPress={handlePrevQuestion}
              disabled={currentIdx === 0}
              activeOpacity={0.75}
            >
              <Icon
                name="chevron-back"
                size={18}
                color={currentIdx === 0 ? '#94A3B8' : '#4F46E5'}
              />
              <Text
                style={[
                  styles.navBackBtnText,
                  currentIdx === 0 && styles.navBackBtnTextDisabled,
                ]}
              >
                {isHindi ? 'पिछला' : 'Back'}
              </Text>
            </TouchableOpacity>

            {/* Question Quick Tracker Dots */}
            <View style={styles.dotsTrackerContainer}>
              {questionDots.map((dot) => (
                <View
                  key={dot.idx}
                  style={[
                    styles.dotIndicator,
                    dot.isCur && styles.dotIndicatorCurrent,
                    dot.isDone &&
                      (dot.isRight
                        ? styles.dotIndicatorRight
                        : styles.dotIndicatorWrong),
                  ]}
                >
                  {dot.isDone ? (
                    <Text style={styles.dotIndicatorIcon}>
                      {dot.isRight ? '✓' : '✕'}
                    </Text>
                  ) : (
                    <Text
                      style={[
                        styles.dotIndicatorText,
                        dot.isCur && styles.dotIndicatorTextCurrent,
                      ]}
                    >
                      {dot.idx + 1}
                    </Text>
                  )}
                </View>
              ))}
            </View>

            {/* Next / Finish Button */}
            <TouchableOpacity
              style={styles.navNextBtn}
              onPress={handleNextQuestion}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={
                  currentIdx === questions.length - 1
                    ? ['#F59E0B', '#D97706']
                    : isAnswered
                    ? ['#10B981', '#059669']
                    : ['#4F46E5', '#6366F1']
                }
                style={styles.navNextGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.navNextBtnText}>
                  {currentIdx === questions.length - 1
                    ? isHindi
                      ? 'पूरा हुआ 🏆'
                      : 'Finish 🏆'
                    : isHindi
                    ? 'अगला ➔'
                    : 'Next ➔'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        <MascotFooterBanner
          prefix="Play "
          keyword="Quiz"
          subtitle="with Fun!"
          rightEmoji="🧠"
          style={{ marginTop: 14, marginBottom: 8 }}
        />
      </ScrollView>

      {/* QUIZ COMPLETION CELEBRATION MODAL */}
      <Modal
        visible={quizFinished}
        transparent
        animationType="fade"
        onRequestClose={handleRestartQuiz}
      >
        <View style={styles.modalOverlay}>
          <FadeSlideIn offsetY={18} initialScale={0.9} duration={320}>
          <View style={styles.finishModalCard}>
            <LinearGradient
              colors={['#3730A3', '#4F46E5', '#7C3AED']}
              style={styles.finishModalHeader}
            >
              <Text style={styles.finishModalEmoji}>🏆 🌟 🎉</Text>
              <Text style={styles.finishModalTitle}>
                {isHindi ? 'शानदार! क्विज पूरा हुआ!' : 'Quiz Completed!'}
              </Text>
              <Text style={styles.finishModalSub}>
                {isHindi
                  ? 'बहुत खूब! आपने बहुत अच्छा खेला!'
                  : 'Well done! You did a fantastic job!'}
              </Text>
            </LinearGradient>

            <View style={styles.finishModalBody}>
              {/* Star Rating visualization */}
              <View style={styles.finishStarsRow}>
                {['⭐', '⭐', '⭐', '⭐', '⭐'].map((star, sIdx) => {
                  const starFilled =
                    score >= Math.round((questions.length / 5) * (sIdx + 1));
                  return (
                    <Text
                      key={sIdx}
                      style={[
                        styles.finishStarIcon,
                        !starFilled && styles.finishStarDimmed,
                      ]}
                    >
                      {star}
                    </Text>
                  );
                })}
              </View>

              <View style={styles.finishScoreCard}>
                <Text style={styles.finishScoreLabel}>
                  {isHindi ? 'आपका कुल स्कोर:' : 'Your Final Score:'}
                </Text>
                <Text style={styles.finishScoreValue}>
                  {score} / {questions.length} ⭐
                </Text>
                <View style={styles.finishScorePercentBadge}>
                  <Text style={styles.finishScorePercentText}>
                    {Math.round((score / questions.length) * 100)}%{' '}
                    {isHindi ? 'सटीक' : 'Score'}
                  </Text>
                </View>
              </View>

              <Text style={styles.finishPraiseText}>
                {score >= Math.round(questions.length * 0.8)
                  ? isHindi
                    ? '🌟 अद्भुत प्रतिभा! आप प्रीस्कूल के असली चैंपियन हैं!'
                    : '🌟 Super Genius! You are a preschool champion!'
                  : score >= Math.round(questions.length * 0.5)
                  ? isHindi
                    ? '👏 बहुत अच्छा प्रयास! रोज़ नया सीखते रहें!'
                    : '👏 Great effort! Keep learning every day!'
                  : isHindi
                  ? '💪 अच्छा प्रयास! अभ्यास से आप और बेहतर बनेंगे!'
                  : '💪 Good try! Practice makes you perfect!'}
              </Text>

              <View style={styles.finishBtnRow}>
                <TouchableOpacity
                  style={styles.restartBtn}
                  onPress={handleRestartQuiz}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#10B981', '#059669']}
                    style={styles.restartGrad}
                  >
                    <Icon
                      name="refresh"
                      size={18}
                      color="#FFFFFF"
                      style={styles.restartIconMargin}
                    />
                    <Text style={styles.restartText}>
                      {isHindi ? 'फिर से खेलें 🔄' : 'Play Again 🔄'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.homeBtn}
                  onPress={() => {
                    stopAudio();
                    navigation.goBack();
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.homeBtnText}>
                    {isHindi ? 'होम 🏠' : 'Done 🏠'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          </FadeSlideIn>
          <CelebrationConfetti active={quizFinished} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ============================================================
// STYLES (Joyful, High-Contrast, Preschool-Friendly Design)
// ============================================================
const styles = StyleSheet.create({
  headerActionPill: {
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
  headerActionPillOff: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderColor: 'rgba(254, 202, 202, 0.45)',
  },
  headerActionPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF', // Clean, bright slate-tinted canvas
  },

  // Top Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 5,
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  headerBackBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 14,
    paddingVertical: 3.5,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSub: {
    fontSize: 12,
    color: '#E0E7FF',
    fontWeight: '700',
    marginTop: 3,
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerScorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    gap: 4,
    elevation: 2,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  headerScoreIcon: {
    fontSize: 13,
  },
  headerScoreText: {
    color: '#92400E',
    fontSize: 13.5,
    fontWeight: '900',
  },
  headerSoundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },

  // Language Selector Bar
  langBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  langSelectorBox: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    padding: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  langSegmentBtn: {
    paddingHorizontal: 15,
    paddingVertical: 5.5,
    borderRadius: 13,
  },
  langSegmentBtnActive: {
    backgroundColor: '#4F46E5',
    elevation: 2,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
  langSegmentText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#64748B',
  },
  langSegmentTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  streakBadge: {
    backgroundColor: '#FFEDD5',
    paddingHorizontal: 11,
    paddingVertical: 4.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  streakText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#EA580C',
  },
  levelBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 11,
    paddingVertical: 4.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  levelBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#4F46E5',
  },

  // Progress Section
  progressContainer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  progressInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  progressLabelText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  progressPercentText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#10B981',
  },
  progressTrack: {
    width: '100%',
    height: 9,
    backgroundColor: '#E2E8F0',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 5,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 28,
  },

  // Question Arena Card
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#E0E7FF',
    elevation: 4,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    marginBottom: 14,
  },
  questionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  qBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    gap: 4,
  },
  qBadgeText: {
    color: '#4338CA',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  questionMascotBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  questionMascotEmoji: {
    fontSize: 27,
  },
  soundListenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  soundListenText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#4F46E5',
  },
  questionMainText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A', // Deep slate navy - high contrast, highly legible
    lineHeight: 28,
    letterSpacing: 0.1,
    textAlign: 'center',
    marginVertical: 4,
  },
  hintToggleBtn: {
    alignSelf: 'center',
    marginTop: 10,
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: '#FFFBEB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  hintBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  hintToggleText: {
    fontSize: 12.5,
    color: '#D97706',
    fontWeight: '800',
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFDF0',
    padding: 12,
    borderRadius: 14,
    marginTop: 10,
    borderWidth: 1.2,
    borderColor: '#FDE68A',
    gap: 6,
  },
  hintIcon: {
    marginTop: 1,
  },
  hintBoxText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    fontWeight: '600',
    lineHeight: 19,
  },

  // Options Section
  optionsSection: {
    marginBottom: 14,
  },
  promptHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    marginLeft: 2,
    gap: 5,
  },
  pickPromptTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.2,
  },
  options2x2Grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  optionTileWrapper: {
    width: '48.3%',
    borderRadius: 20,
    elevation: 3,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
  },
  optionTileWrapperTablet: {
    width: '48.5%',
  },
  optionTileTouch: {
    borderRadius: 20,
    borderWidth: 1.8,
    overflow: 'hidden',
  },
  optionGradient: {
    padding: 12,
    minHeight: 108,
    justifyContent: 'space-between',
    borderRadius: 18,
  },
  optionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  optionIndexBadge: {
    width: 27,
    height: 27,
    borderRadius: 13.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.75)',
    elevation: 1,
  },
  optionIndexText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },
  badgeCorrectCircle: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  badgeCorrectText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  badgeWrongCircle: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  badgeWrongText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  optionLabelText: {
    fontSize: 15.5,
    fontWeight: '800',
    lineHeight: 22,
    letterSpacing: 0.1,
  },
  optionLabelTextTablet: {
    fontSize: 18,
    lineHeight: 25,
  },

  // Bottom Navigation Bar
  bottomNavContainer: {
    marginTop: 4,
  },
  bottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  navBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    minWidth: 76,
    elevation: 2,
  },
  navBtnDisabled: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    opacity: 0.5,
  },
  navBackBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#4F46E5',
    marginLeft: 2,
  },
  navBackBtnTextDisabled: {
    color: '#94A3B8',
  },

  // Dots tracker
  dotsTrackerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dotIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotIndicatorCurrent: {
    backgroundColor: '#4F46E5',
    borderColor: '#3730A3',
    transform: [{ scale: 1.15 }],
    elevation: 2,
  },
  dotIndicatorRight: {
    backgroundColor: '#10B981',
    borderColor: '#059669',
  },
  dotIndicatorWrong: {
    backgroundColor: '#F43F5E',
    borderColor: '#E11D48',
  },
  dotIndicatorIcon: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  dotIndicatorText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
  },
  dotIndicatorTextCurrent: {
    color: '#FFFFFF',
    fontWeight: '900',
  },

  navNextBtn: {
    flex: 1,
    maxWidth: 135,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  navNextGrad: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Finish Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  finishModalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  finishModalEmoji: {
    fontSize: 42,
    marginBottom: 6,
  },
  finishModalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  finishModalSub: {
    fontSize: 13,
    color: '#E0E7FF',
    fontWeight: '600',
    marginTop: 2,
  },
  finishModalBody: {
    padding: 20,
    alignItems: 'center',
  },
  finishStarsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 14,
  },
  finishStarIcon: {
    fontSize: 26,
  },
  finishStarDimmed: {
    opacity: 0.25,
  },
  finishScoreCard: {
    backgroundColor: '#FFFDF0',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#FDE68A',
    alignItems: 'center',
    marginBottom: 14,
    width: '100%',
  },
  finishScoreLabel: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '700',
  },
  finishScoreValue: {
    fontSize: 26,
    fontWeight: '900',
    color: '#D97706',
    marginTop: 2,
  },
  finishScorePercentBadge: {
    marginTop: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  finishScorePercentText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#B45309',
  },
  finishPraiseText: {
    fontSize: 13.5,
    color: '#334155',
    textAlign: 'center',
    fontWeight: '600',
    lineHeight: 19,
    marginBottom: 20,
  },
  finishBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  restartBtn: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  restartGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  restartIconMargin: {
    marginRight: 6,
  },
  restartText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  homeBtn: {
    backgroundColor: '#EEF2FF',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
  },
  homeBtnText: {
    color: '#4F46E5',
    fontWeight: '800',
    fontSize: 14,
  },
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
});
