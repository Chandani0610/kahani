import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// ============================================================
// ========== RESPONSIVE HELPERS ==========
// ============================================================
import { isTablet } from '../utils/responsive';
import { useReducedMotion } from '../components/AnimatedUI';

// ============================================================
// ========== AUTH SCREENS ==========
// ============================================================
import SplashScreen from '../screens/Auth/SplashScreen';
import WelcomeScreen from '../screens/Auth/WelcomeScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';


// ============================================================
// ========== MAIN SCREENS ==========
// ============================================================
import HomeScreen from '../screens/Main/HomeScreen';
import VideoScreen from '../screens/Main/VideoScreen';

// ============================================================
// ========== REWARDS SCREEN ==========
// ============================================================
import RewardsScreen from '../screens/Main/RewardsScreen';

// ============================================================
// ========== GAME SCREENS ==========
// ============================================================
import GameScreenNav from '../screens/Games/GameScreenNav.js';
import BalloonPop from '../screens/Games/BalloonPop';
import PuzzleGame from '../screens/Games/PuzzleGame';
import MatchAnimals from '../screens/Games/MatchAnimals';
import MemoryGame from '../screens/Games/MemoryGame';
import ColorMatch from '../screens/Games/ColorMatch';
import FruitCatch from '../screens/Games/FruitCatch';

// ============================================================
// ========== CLASS HOME ==========
// ============================================================
import ClassHome from '../screens/class/ClassHome';
import ClassSubjectsScreen from '../screens/class/ClassSubjectsScreen';
import SubjectGuideScreen from '../screens/class/SubjectGuideScreen';

// ============================================================
// ========== MAIN MENU SCREENS ==========
// ============================================================
import MyClassesScreen from '../screens/Main/MyClassesScreen';
import ProgressReportScreen from '../screens/Main/ProgressReportScreen';
import ParentZoneScreen from '../screens/Main/ParentZoneScreen';

// ============================================================
// ========== ACCOUNT SCREENS ==========
// ============================================================
import MyFamilyScreen from '../screens/account/MyFamilyScreen';
import MySubscriptionScreen from '../screens/account/MySubscriptionScreen';
import MyTransactionsScreen from '../screens/account/MyTransactionsScreen';
import UserProfileScreen from '../screens/account/UserProfileScreen';
import InviteScreen from '../screens/account/InviteScreen';

// ============================================================
// ========== SUBSCRIPTION & PAYMENT SCREENS ==========
// ============================================================
import SelectClassScreen from '../screens/Subscription/SelectClassScreen';
import SelectPlanScreen from '../screens/Subscription/SelectPlanScreen';
import CheckoutScreen from '../screens/Subscription/CheckoutScreen';
import PaymentSuccessScreen from '../screens/Subscription/PaymentSuccessScreen';
import PaymentFailedScreen from '../screens/Subscription/PaymentFailedScreen';
import MySubscriptionsScreen from '../screens/Subscription/MySubscriptionsScreen';
import SubscriptionScreen from '../screens/Subscription/SubscriptionScreen';

// ============================================================
// ========== SUPPORT SCREENS ==========
// ============================================================
import SettingsScreen from '../screens/support/SettingsScreen';
import FeedbackScreen from '../screens/support/FeedbackScreen';
import HelpCenterScreen from '../screens/support/HelpCenterScreen';
import PrivacyPolicyScreen from '../screens/support/PrivacyPolicyScreen';
import TermsConditionsScreen from '../screens/support/TermsConditionsScreen';
import ProductsServicesScreen from '../screens/support/ProductsServicesScreen';

// ============================================================
// ========== ABOUT SCREEN ==========
// ============================================================
import AboutScreen from '../screens/about/AboutScreen';

// ============================================================
// ========== MENU SCREEN ==========
// ============================================================
import MenuScreen from '../screens/common/MenuScreen';

// ============================================================
// ========== CLASS 1 IMPORTS ==========
// ============================================================
import Class1Home from '../screens/class/class1/Class1Home';
import Class1EnglishScreen from '../screens/class/class1/english/Class1EnglishScreen';
import Class1MathsScreen from '../screens/class/class1/maths/Class1MathsScreen';
import Class1ScienceScreen from '../screens/class/class1/science/Class1ScienceScreen';
import Class1SocialScreen from '../screens/class/class1/social/Class1SocialScreen';
import Class1HindiScreen from '../screens/class/class1/hindi/Class1HindiScreen';
import Class1ComputerScreen from '../screens/class/class1/computer/Class1ComputerScreen';
import Class1ArtScreen from '../screens/class/class1/art/Class1ArtScreen';
import Class1QuizScreen from '../screens/class/class1/quiz/Class1QuizScreen';

// ============================================================
// ========== CLASS 2 IMPORTS ==========
// ============================================================
import Class2Home from '../screens/class/class2/Class2Home';
import Class2EnglishScreen from '../screens/class/class2/english/Class2EnglishScreen';
import Class2MathsScreen from '../screens/class/class2/maths/Class2MathsScreen';
import Class2ScienceScreen from '../screens/class/class2/science/Class2ScienceScreen';
import Class2SocialScreen from '../screens/class/class2/social/Class2SocialScreen';
import Class2HindiScreen from '../screens/class/class2/hindi/Class2HindiScreen';
import Class2ComputerScreen from '../screens/class/class2/computer/Class2ComputerScreen';
import Class2ArtScreen from '../screens/class/class2/art/Class2ArtScreen';
import Class2QuizScreen from '../screens/class/class2/quiz/Class2QuizScreen';

// ============================================================
// ========== CLASS 3 IMPORTS ==========
// ============================================================
import Class3Home from '../screens/class/class3/Class3Home';
import Class3EnglishScreen from '../screens/class/class3/english/Class3EnglishScreen';
import Class3MathScreen from '../screens/class/class3/maths/Class3MathScreen';
import Class3ScienceScreen from '../screens/class/class3/science/Class3ScienceScreen';
import Class3SocialScreen from '../screens/class/class3/social/Class3SocialScreen';
import Class3HindiScreen from '../screens/class/class3/hindi/Class3HindiScreen';
import Class3ComputerScreen from '../screens/class/class3/computer/Class3ComputerScreen';
import Class3ArtScreen from '../screens/class/class3/art/Class3ArtScreen';
import Class3QuizScreen from '../screens/class/class3/quiz/Class3QuizScreen';

// ============================================================
// ========== CLASS 4 IMPORTS ==========
// ============================================================
import Class4Home from '../screens/class/class4/Class4Home';
import Class4EnglishScreen from '../screens/class/class4/english/Class4EnglishScreen';
import Class4MathScreen from '../screens/class/class4/math/Class4MathScreen';
import Class4ScienceScreen from '../screens/class/class4/science/Class4ScienceScreen';
import Class4SocialScreen from '../screens/class/class4/social/Class4SocialScreen';
import Class4HindiScreen from '../screens/class/class4/hindi/Class4HindiScreen';
import Class4ComputerScreen from '../screens/class/class4/computer/Class4ComputerScreen';
import Class4ArtScreen from '../screens/class/class4/art/Class4ArtScreen';
import Class4QuizScreen from '../screens/class/class4/quiz/Class4QuizScreen';

// ============================================================
// ========== CLASS 5 IMPORTS ==========
// ============================================================
import Class5Home from '../screens/class/class5/Class5Home';
import Class5EnglishScreen from '../screens/class/class5/english/Class5EnglishScreen';
import Class5MathScreen from '../screens/class/class5/maths/Class5MathScreen';
import Class5ScienceScreen from '../screens/class/class5/science/Class5ScienceScreen';
import Class5SocialScreen from '../screens/class/class5/social/Class5SocialScreen';
import Class5HindiScreen from '../screens/class/class5/hindi/Class5HindiScreen';
import Class5ComputerScreen from '../screens/class/class5/computer/Class5ComputerScreen';
import Class5ArtScreen from '../screens/class/class5/art/Class5ArtScreen';
import Class5QuizScreen from '../screens/class/class5/quiz/Class5QuizScreen';

// ============================================================
// ========== NURSERY IMPORTS ==========
// ============================================================
import NurseryHome from '../screens/nursery/NurseryHome';
import NurseryAlphabetScreen from '../screens/nursery/alphabet/AlphabetScreen';
import NurseryNumbersScreen from '../screens/nursery/numbers/NumbersScreen';
import NurseryColorsScreen from '../screens/nursery/colors/ColorsScreen';
import NurseryShapesScreen from '../screens/nursery/shapes/ShapesScreen';
import NurseryAnimalsScreen from '../screens/nursery/animals/AnimalsScreen';
import NurseryBirdsScreen from '../screens/nursery/birds/BiredsScreen.jsx';
import NurseryFruitsScreen from '../screens/nursery/fruits/FruitsScreen';
import NurseryVegetablesScreen from '../screens/nursery/vegetables/VegetablesScreen';
import NurseryFamilyScreen from '../screens/nursery/family/FamilyScreen';
import NurseryDrawingScreen from '../screens/nursery/Drawing/DrawingScreen.jsx';
import NurseryStoriesScreen from '../screens/nursery/stories/StoriesScreen';
import NurseryRhymesScreen from '../screens/nursery/rhymes/RhymesScreen';
import NurseryGamesScreen from '../screens/nursery/games/GameScreen.jsx';
import NurseryQuizScreen from '../screens/nursery/quiz/QuizScreen';

// ============================================================
// ========== NURSERY DRAWING IMPORTS ==========
// ============================================================
import AlphabetDrawing from '../screens/nursery/Drawing/AlphabetDrawing';
import NumberDrawing from '../screens/nursery/Drawing/NumberDrawing';
import ShapeDrawing from '../screens/nursery/Drawing/ShapeDrawing';
import WordDrawing from '../screens/nursery/Drawing/WordDrawing';
import FreeDrawing from '../screens/nursery/Drawing/FreeDrawing';

// ============================================================
// ========== LKG IMPORTS ==========
// ============================================================
import LkgHome from '../screens/lkg/LkgHome';
import LkgAlphabetScreen from '../screens/lkg/alphabet/LkgAlphabetScreen';
import LkgNumbersScreen from '../screens/lkg/numbers/LkgNumbersScreen';
import LkgPhonicsScreen from '../screens/lkg/phonics/LkgPhonicsScreen';
import LkgReadingScreen from '../screens/lkg/reading/LkgReadingScreen';
import LkgWritingScreen from '../screens/lkg/writing/LkgWritingScreen';
import LkgMathScreen from '../screens/lkg/math/LkgMathScreen';
import LkgRhymesScreen from '../screens/lkg/rhymes/LkgRhymesScreen';
import LkgStoriesScreen from '../screens/lkg/stories/LkgStoriesScreen';
import LkgGamesScreen from '../screens/lkg/games/LkgGamesScreen';
import LkgQuizScreen from '../screens/lkg/quiz/LkgQuizScreen';
import BodyParts from '../screens/lkg/BodyParts';

// ============================================================
// ========== LKG DRAWING IMPORTS ==========
// ============================================================
import LkgDrawingScreen from '../screens/lkg/Drawing/LkgDrawingScreen.jsx';
import NumberTracing from '../screens/lkg/Drawing/NumbersTracing.jsx';
import WordTracing from '../screens/lkg/Drawing/WordTracing.jsx';
import SmallLettersTracing from '../screens/lkg/Drawing/SmallLettersTracing.jsx';
import FreeDrawingLkg from '../screens/lkg/Drawing/FreeDrawing.jsx';

// ============================================================
// ========== UKG IMPORTS ==========
// ============================================================
import UkgHome from '../screens/ukg/UkgHome';
import UkgAlphabetScreen from '../screens/ukg/alphabet/UkgAlphabetScreen';
import UkgNumbersScreen from '../screens/ukg/numbers/UkgNumbersScreen';
import UkgPhonicsScreen from '../screens/ukg/phonics/UkgPhonicsScreen';
import UkgReadingScreen from '../screens/ukg/reading/UkgReadingScreen';
import UkgWritingScreen from '../screens/ukg/writing/UkgWritingScreen';
import UkgMathScreen from '../screens/ukg/math/UkgMathScreen';
import UkgRhymesScreen from '../screens/ukg/rhymes/UkgRhymesScreen';
import UkgStoriesScreen from '../screens/ukg/stories/UkgStoriesScreen';
import UkgGamesScreen from '../screens/ukg/games/UkgGamesScreen';
import UkgQuizScreen from '../screens/ukg/quiz/UkgQuizScreen';

// ============================================================
// ========== UKG DRAWING IMPORTS ==========
// ============================================================
import UkgDrawingScreen from '../screens/ukg/Drawing/UkgDrawingScreen';
import UKGFreeTracing from '../screens/ukg/Drawing/UKGFreeTracing';
import RomanNumbersTracing from '../screens/ukg/Drawing/RomanNumbersTracing';
import UKGWordTracing from '../screens/ukg/Drawing/WordTracing';
import UKGLetterTracing from '../screens/ukg/Drawing/UKGLetterTracing';

// ============================================================
// ========== STACK NAVIGATOR ==========
// ============================================================
const Stack = createNativeStackNavigator();

// ============================================================
// ========== RESPONSIVE NAVIGATION OPTIONS ==========
// ============================================================
const getScreenOptions = (reducedMotion = false) => {
  return {
    headerShown: false,
    gestureEnabled: true,
    animation: reducedMotion ? 'fade' : 'slide_from_right',
    animationDuration: reducedMotion ? 100 : (isTablet() ? 180 : 150),
    freezeOnBlur: true,
    contentStyle: { backgroundColor: '#ECE4FF' },
    statusBarTranslucent: true,
    statusBarBackgroundColor: 'transparent',
  };
};

// ============================================================
// ========== APP NAVIGATOR ==========
// ============================================================
export default function AppNavigator() {
  const reducedMotion = useReducedMotion();
  return (
    <Stack.Navigator
      screenOptions={getScreenOptions(reducedMotion)}
      initialRouteName="Splash"
    >

      {/* ======================================================== */}
      {/* AUTH */}
      {/* ======================================================== */}

      <Stack.Screen
        name="Splash"
        component={SplashScreen}
        options={{
          gestureEnabled: false,
          animation: 'fade',
        }}
      />

      <Stack.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={{
          gestureEnabled: false,
          animation: 'none',
        }}
      />

      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{
          headerShown: false
        }}
      />

      {/* ======================================================== */}
      {/* MAIN */}
      {/* ======================================================== */}

      <Stack.Screen
        name="Main"
        component={HomeScreen}
        options={{
          animation: 'none',
        }}
      />

      <Stack.Screen
        name="Menu"
        component={MenuScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="VideoScreen"
        component={VideoScreen}
      />

      <Stack.Screen
        name="Rewards"
        component={RewardsScreen}
        options={{
          headerShown: false
        }}
      />

      {/* ======================================================== */}
      {/* GAMES */}
      {/* ======================================================== */}

      <Stack.Screen
        name="GameScreen"
        component={GameScreenNav}
        options={{
          headerShown: false,
          animation: reducedMotion ? 'fade' : 'fade_from_bottom',
        }}
      />

      <Stack.Screen
        name="BalloonPop"
        component={BalloonPop}
        options={{
          animation: reducedMotion ? 'fade' : 'fade_from_bottom',
        }}
      />

      <Stack.Screen
        name="PuzzleGame"
        component={PuzzleGame}
        options={{
          animation: reducedMotion ? 'fade' : 'fade_from_bottom',
        }}
      />

      <Stack.Screen
        name="MatchAnimals"
        component={MatchAnimals}
        options={{
          animation: reducedMotion ? 'fade' : 'fade_from_bottom',
        }}
      />

      <Stack.Screen
        name="MemoryGame"
        component={MemoryGame}
        options={{
          animation: reducedMotion ? 'fade' : 'fade_from_bottom',
        }}
      />

      <Stack.Screen
        name="ColorMatch"
        component={ColorMatch}
        options={{
          animation: reducedMotion ? 'fade' : 'fade_from_bottom',
        }}
      />

      <Stack.Screen
        name="FruitCatch"
        component={FruitCatch}
        options={{
          animation: reducedMotion ? 'fade' : 'fade_from_bottom',
        }}
      />

      {/* ======================================================== */}
      {/* CLASS HOME */}
      {/* ======================================================== */}

      <Stack.Screen
        name="ClassHome"
        component={ClassHome}
      />

      <Stack.Screen
        name="ClassSubjects"
        component={ClassSubjectsScreen}
      />

      <Stack.Screen
        name="SubjectGuide"
        component={SubjectGuideScreen}
      />

      <Stack.Screen
        name="DottedTracing"
        component={NurseryDrawingScreen}
      />

      {/* ======================================================== */}
      {/* MENU SCREENS */}
      {/* ======================================================== */}

      <Stack.Screen
        name="MyClasses"
        component={MyClassesScreen}
        options={{
          headerShown: false
        }}
      />
      <Stack.Screen
        name="ProgressReport"
        component={ProgressReportScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="ParentZone"
        component={ParentZoneScreen}
        options={{
          headerShown: false
        }}
      />

      {/* ======================================================== */}
      {/* ACCOUNT */}
      {/* ======================================================== */}

      <Stack.Screen
        name="MyFamily"
        component={MyFamilyScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="MySubscription"
        component={MySubscriptionScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="SelectClass"
        component={SelectClassScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="SelectPlan"
        component={SelectPlanScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="PaymentSuccess"
        component={PaymentSuccessScreen}
        options={{
          headerShown: false,
          animation: reducedMotion ? 'fade' : 'fade_from_bottom',
          gestureEnabled: false,
        }}
      />

      <Stack.Screen
        name="PaymentFailed"
        component={PaymentFailedScreen}
        options={{
          headerShown: false,
          animation: reducedMotion ? 'fade' : 'fade_from_bottom',
        }}
      />

      <Stack.Screen
        name="MySubscriptions"
        component={MySubscriptionsScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="Subscription"
        component={SubscriptionScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="MyTransactions"
        component={MyTransactionsScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="Invite"
        component={InviteScreen}
        options={{
          headerShown: false
        }}
      />

      {/* ======================================================== */}
      {/* SUPPORT */}
      {/* ======================================================== */}

      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="Feedback"
        component={FeedbackScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="HelpCenter"
        component={HelpCenterScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicyScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="TermsConditions"
        component={TermsConditionsScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="ProductsServices"
        component={ProductsServicesScreen}
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{
          headerShown: false,
          animation: 'fade',
          presentation: 'transparentModal',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />

      {/* ======================================================== */}
      {/* CLASS 1 */}
      {/* ======================================================== */}

      <Stack.Screen
        name="Class1Home"
        component={Class1Home}
      />

      <Stack.Screen
        name="Class1English"
        component={Class1EnglishScreen}
      />

      <Stack.Screen
        name="Class1Maths"
        component={Class1MathsScreen}
      />

      <Stack.Screen
        name="Class1Science"
        component={Class1ScienceScreen}
      />

      <Stack.Screen
        name="Class1Social"
        component={Class1SocialScreen}
      />

      <Stack.Screen
        name="Class1Hindi"
        component={Class1HindiScreen}
      />

      <Stack.Screen
        name="Class1Computer"
        component={Class1ComputerScreen}
      />

      <Stack.Screen
        name="Class1Art"
        component={Class1ArtScreen}
      />

      <Stack.Screen
        name="Class1Quiz"
        component={Class1QuizScreen}
      />

      <Stack.Screen
        name="Class1Stories"
        component={LkgStoriesScreen}
        initialParams={{
          classKey: 'class1',
          levelLabel: 'Class 1',
          headerTitle: '📖 Class 1 Stories',
        }}
      />

      {/* ======================================================== */}
      {/* CLASS 2 */}
      {/* ======================================================== */}

      <Stack.Screen
        name="Class2Home"
        component={Class2Home}
      />

      <Stack.Screen
        name="Class2English"
        component={Class2EnglishScreen}
      />

      <Stack.Screen
        name="Class2Maths"
        component={Class2MathsScreen}
      />

      <Stack.Screen
        name="Class2Science"
        component={Class2ScienceScreen}
      />

      <Stack.Screen
        name="Class2Social"
        component={Class2SocialScreen}
      />

      <Stack.Screen
        name="Class2Hindi"
        component={Class2HindiScreen}
      />

      <Stack.Screen
        name="Class2Computer"
        component={Class2ComputerScreen}
      />

      <Stack.Screen
        name="Class2Art"
        component={Class2ArtScreen}
      />

      <Stack.Screen
        name="Class2Quiz"
        component={Class2QuizScreen}
      />

      {/* ======================================================== */}
      {/* CLASS 3 */}
      {/* ======================================================== */}

      <Stack.Screen
        name="Class3Home"
        component={Class3Home}
      />

      <Stack.Screen
        name="Class3English"
        component={Class3EnglishScreen}
      />

      <Stack.Screen
        name="Class3Maths"
        component={Class3MathScreen}
      />

      <Stack.Screen
        name="Class3Science"
        component={Class3ScienceScreen}
      />

      <Stack.Screen
        name="Class3Social"
        component={Class3SocialScreen}
      />

      <Stack.Screen
        name="Class3Hindi"
        component={Class3HindiScreen}
      />

      <Stack.Screen
        name="Class3Computer"
        component={Class3ComputerScreen}
      />

      <Stack.Screen
        name="Class3Art"
        component={Class3ArtScreen}
      />

      <Stack.Screen
        name="Class3Quiz"
        component={Class3QuizScreen}
      />

      {/* ======================================================== */}
      {/* CLASS 4 */}
      {/* ======================================================== */}

      <Stack.Screen
        name="Class4Home"
        component={Class4Home}
      />

      <Stack.Screen
        name="Class4English"
        component={Class4EnglishScreen}
      />

      <Stack.Screen
        name="Class4Maths"
        component={Class4MathScreen}
      />

      <Stack.Screen
        name="Class4Science"
        component={Class4ScienceScreen}
      />

      <Stack.Screen
        name="Class4Social"
        component={Class4SocialScreen}
      />

      <Stack.Screen
        name="Class4Hindi"
        component={Class4HindiScreen}
      />

      <Stack.Screen
        name="Class4Computer"
        component={Class4ComputerScreen}
      />

      <Stack.Screen
        name="Class4Art"
        component={Class4ArtScreen}
      />

      <Stack.Screen
        name="Class4Quiz"
        component={Class4QuizScreen}
      />

      {/* ======================================================== */}
      {/* CLASS 5 */}
      {/* ======================================================== */}

      <Stack.Screen
        name="Class5Home"
        component={Class5Home}
      />

      <Stack.Screen
        name="Class5English"
        component={Class5EnglishScreen}
      />

      <Stack.Screen
        name="Class5Maths"
        component={Class5MathScreen}
      />

      <Stack.Screen
        name="Class5Science"
        component={Class5ScienceScreen}
      />

      <Stack.Screen
        name="Class5Social"
        component={Class5SocialScreen}
      />

      <Stack.Screen
        name="Class5Hindi"
        component={Class5HindiScreen}
      />

      <Stack.Screen
        name="Class5Computer"
        component={Class5ComputerScreen}
      />

      <Stack.Screen
        name="Class5Art"
        component={Class5ArtScreen}
      />

      <Stack.Screen
        name="Class5Quiz"
        component={Class5QuizScreen}
      />

      {/* ======================================================== */}
      {/* NURSERY */}
      {/* ======================================================== */}

      <Stack.Screen
        name="NurseryHome"
        component={NurseryHome}
      />

      <Stack.Screen
        name="NurseryAlphabet"
        component={NurseryAlphabetScreen}
      />

      <Stack.Screen
        name="NurseryNumbers"
        component={NurseryNumbersScreen}
      />

      <Stack.Screen
        name="NurseryNumber"
        component={NurseryNumbersScreen}
      />

      <Stack.Screen
        name="NurseryColors"
        component={NurseryColorsScreen}
      />

      <Stack.Screen
        name="NurseryShapes"
        component={NurseryShapesScreen}
      />

      <Stack.Screen
        name="NurseryAnimals"
        component={NurseryAnimalsScreen}
      />

      <Stack.Screen
        name="NurseryBirds"
        component={NurseryBirdsScreen}
      />

      <Stack.Screen
        name="NurseryFruits"
        component={NurseryFruitsScreen}
      />

      <Stack.Screen
        name="NurseryVegetables"
        component={NurseryVegetablesScreen}
      />

      <Stack.Screen
        name="NurseryFamily"
        component={NurseryFamilyScreen}
      />

      {/* ======================================================== */}
      {/* NURSERY DRAWING MENU */}
      {/* ======================================================== */}

      <Stack.Screen
        name="NurseryTracing"
        component={NurseryDrawingScreen}
      />

      <Stack.Screen
        name="NurseryAlphabetDrawing"
        component={AlphabetDrawing}
      />

      <Stack.Screen
        name="NurseryNumberDrawing"
        component={NumberDrawing}
      />

      <Stack.Screen
        name="NurseryShapeDrawing"
        component={ShapeDrawing}
      />

      <Stack.Screen
        name="NurseryWordDrawing"
        component={WordDrawing}
      />

      <Stack.Screen
        name="NurseryFreeDrawing"
        component={FreeDrawing}
      />

      <Stack.Screen
        name="NurseryStories"
        component={NurseryStoriesScreen}
      />

      <Stack.Screen
        name="NurseryRhymes"
        component={NurseryRhymesScreen}
      />

      <Stack.Screen
        name="NurseryGames"
        component={NurseryGamesScreen}
      />

      <Stack.Screen
        name="NurseryQuiz"
        component={NurseryQuizScreen}
      />

      {/* ======================================================== */}
      {/* LKG */}
      {/* ======================================================== */}

      <Stack.Screen
        name="LkgHome"
        component={LkgHome}
      />

      <Stack.Screen
        name="LkgAlphabet"
        component={LkgAlphabetScreen}
      />

      <Stack.Screen
        name="LkgNumbers"
        component={LkgNumbersScreen}
      />

      <Stack.Screen
        name="LkgPhonics"
        component={LkgPhonicsScreen}
      />

      <Stack.Screen
        name="LkgReading"
        component={LkgReadingScreen}
      />

      <Stack.Screen
        name="LkgWriting"
        component={LkgWritingScreen}
      />

      <Stack.Screen
        name="LkgMath"
        component={LkgMathScreen}
      />

      <Stack.Screen
        name="LkgRhymes"
        component={LkgRhymesScreen}
      />

      <Stack.Screen
        name="LkgStories"
        component={LkgStoriesScreen}
      />

      <Stack.Screen
        name="LkgGames"
        component={LkgGamesScreen}
      />

      <Stack.Screen
        name="LkgQuiz"
        component={LkgQuizScreen}
      />

      <Stack.Screen
        name="LkgBodyParts"
        component={BodyParts}
      />
      <Stack.Screen
        name="BodyParts"
        component={BodyParts}
      />

      {/* ======================================================== */}
      {/* LKG DRAWING MENU */}
      {/* ======================================================== */}

      <Stack.Screen
        name="LkgDrawing"
        component={LkgDrawingScreen}
      />

      {/* ======================================================== */}
      {/* LKG NUMBER TRACING */}
      {/* ======================================================== */}

      <Stack.Screen
        name="LkgNumbersTracing"
        component={NumberTracing}
      />

      {/* ======================================================== */}
      {/* LKG WORD TRACING */}
      {/* ======================================================== */}

      <Stack.Screen
        name="LkgWordTracing"
        component={WordTracing}
      />

      {/* ======================================================== */}
      {/* LKG SMALL LETTERS TRACING */}
      {/* ======================================================== */}

      <Stack.Screen
        name="LkgSmallLettersTracing"
        component={SmallLettersTracing}
      />

      {/* ======================================================== */}
      {/* LKG FREE DRAWING */}
      {/* ======================================================== */}

      <Stack.Screen
        name="LkgFreeTracing"
        component={FreeDrawingLkg}
      />

      {/* ======================================================== */}
      {/* UKG */}
      {/* ======================================================== */}

      <Stack.Screen
        name="UkgHome"
        component={UkgHome}
      />

      <Stack.Screen
        name="UkgAlphabet"
        component={UkgAlphabetScreen}
      />

      <Stack.Screen
        name="UkgNumbers"
        component={UkgNumbersScreen}
      />

      <Stack.Screen
        name="UkgPhonics"
        component={UkgPhonicsScreen}
      />

      <Stack.Screen
        name="UkgReading"
        component={UkgReadingScreen}
      />

      <Stack.Screen
        name="UkgWriting"
        component={UkgWritingScreen}
      />

      <Stack.Screen
        name="UkgMath"
        component={UkgMathScreen}
      />

      <Stack.Screen
        name="UkgRhymes"
        component={UkgRhymesScreen}
      />

      <Stack.Screen
        name="UkgStories"
        component={UkgStoriesScreen}
      />

      <Stack.Screen
        name="UkgGames"
        component={UkgGamesScreen}
      />

      <Stack.Screen
        name="UkgQuiz"
        component={UkgQuizScreen}
      />

      {/* ======================================================== */}
      {/* UKG DRAWING MENU */}
      {/* ======================================================== */}

      <Stack.Screen
        name="UkgDrawing"
        component={UkgDrawingScreen}
      />

      {/* ======================================================== */}
      {/* UKG FREE DRAWING */}
      {/* ======================================================== */}

      <Stack.Screen
        name="UKGFreeTracing"
        component={UKGFreeTracing}
      />

      {/* ======================================================== */}
      {/* UKG ROMAN NUMBERS TRACING */}
      {/* ======================================================== */}

      <Stack.Screen
        name="RomanNumbersTracing"
        component={RomanNumbersTracing}
      />

      {/* ======================================================== */}
      {/* UKG WORD TRACING */}
      {/* ======================================================== */}

      <Stack.Screen
        name="UKGWordTracing"
        component={UKGWordTracing}
      />

      {/* ======================================================== */}
      {/* UKG LETTER TRACING */}
      {/* ======================================================== */}

      <Stack.Screen
        name="UKGLetterTracing"
        component={UKGLetterTracing}
      />

    </Stack.Navigator>
  );
}