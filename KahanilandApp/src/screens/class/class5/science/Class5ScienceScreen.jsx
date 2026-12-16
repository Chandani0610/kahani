import SoundHelper from '../../../../utils/SoundHelper';
import classProgressService from '../../../../services/classProgressService';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import { AnimatedPressable, FadeSlideIn } from '../../../../components/AnimatedUI';
import React, { useState, useEffect, useCallback } from 'react';
import {
  BackHandler,

  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Vibration,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const TOPICS = [
  { id: 'nervous_skeleton', name: 'Skeletal & Nervous', icon: 'body', color: '#4F46E5', emoji: '🧠' },
  { id: 'nutrients', name: 'Nutrients & Health', icon: 'nutrition', color: '#27AE60', emoji: '🥗' },
  { id: 'machines', name: 'Simple Machines & Force', icon: 'cog', color: '#E67E22', emoji: '⚙️' },
  { id: 'atmosphere', name: 'Atmosphere & Water', icon: 'cloudy-night', color: '#2980B9', emoji: '💨' },
  { id: 'disasters', name: 'Disasters & First Aid', icon: 'warning', color: '#C0392B', emoji: '🌋' },
  { id: 'adaptations', name: 'Extreme Adaptations', icon: 'paw', color: '#8E44AD', emoji: '🐪' },
  { id: 'changes', name: 'Physical & Chemical', icon: 'flask', color: '#16A085', emoji: '🧪' },
  { id: 'space', name: 'Satellites & Eclipses', icon: 'planet', color: '#2C3E50', emoji: '🛰️' },
  { id: 'experiments', name: 'Grade 5 Lab Experiments', icon: 'beaker', color: '#D35400', emoji: '🔬' },
];

const Class5ScienceScreen = ({ navigation, route }) => {
  const { bottom: bottomInset, statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [expandedItem, setExpandedItem] = useState(null);
  const [refreshing, setRefreshing] = useState(false);


  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class5', 'science').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);

  const isTopicLocked = (index, topicId) => {
    if (index === 0) return false;
    const tid = String(topicId);
    if (completedTopics.includes(tid)) return false;
    const prevTopic = TOPICS[index - 1];
    if (!prevTopic) return false;
    return !completedTopics.includes(String(prevTopic.id));
  };
  
  useEffect(() => {
    if (!selectedTopic) return;
    const onBackPress = () => {
      setSelectedTopic(null);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedTopic]);

  const handleBack = () => {
    if (selectedTopic) {
      setSelectedTopic(null);
      return;
    }
    try {
      SoundHelper.stop();
    } catch (_) {}
    Vibration.vibrate(10);
    navigation.goBack();
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 300);
  }, []);


  // Grade 5 Skeletal and Nervous Systems Data
  const skeletonQuickFacts = [
    { label: 'Total Bones', val: '206 Bones', icon: '🦴', color: '#4F46E5', desc: 'Adult skeleton (babies born with ~300 soft bones!)' },
    { label: 'Longest Bone', val: 'The Femur', icon: '🦵', color: '#059669', desc: 'Thigh bone is strongest & bears entire body weight' },
    { label: 'Master Brain', val: '86+ Billion', icon: '🧠', color: '#DC2626', desc: 'Neurons controlling thoughts, senses & actions' },
    { label: 'Spine Shield', val: '33 Vertebrae', icon: '🛡️', color: '#D97706', desc: 'Protects spinal cord & lets us bend & twist' },
  ];

  const skeletonFunctions = [
    { title: 'Shape & Sturdy Support (आकार और सहारा)', desc: 'Provides a rigid framework that keeps our body standing straight; without bones, we would collapse like jelly!', emoji: '🧍' },
    { title: 'Protection of Delicate Organs (सुरक्षा)', desc: 'The skull shields the brain, the rib cage guards heart and spongy lungs, and the vertebral column protects the spinal cord.', emoji: '🛡️' },
    { title: 'Locomotion & Movement (गतिविधि)', desc: 'Bones act as levers. Skeletal muscles pull on bones across joints to let us walk, run, jump, and write.', emoji: '🏃' },
    { title: 'Blood Cell Factory (रक्त निर्माण)', desc: 'Soft tissue inside long hollow bones called Bone Marrow (अस्थि मज्जा) produces millions of red and white blood cells every day!', emoji: '🩸' },
    { title: 'Mineral Storage (खनिज भंडार)', desc: 'Bones store essential minerals like Calcium and Phosphorus, keeping our skeleton strong and releasing them into blood when needed.', emoji: '💎' },
  ];

  const skeletalData = [
    {
      part: 'The Skull (खोपड़ी - 22 bones)',
      role: 'Protects delicate Brain & Sense Organs',
      desc: 'Formed of 22 bones (8 flat cranial bones interlocking tightly like a jigsaw puzzle to encase the brain, and 14 facial bones). All skull bones are immovable EXCEPT the Lower Jaw bone (Mandible), which moves so we can talk, laugh, and chew food!',
      emoji: '💀',
      color: '#4F46E5',
      highlights: ['8 Cranial Bones + 14 Facial Bones = 22 Bones', 'Lower Jaw (Mandible) is the ONLY movable bone in the skull']
    },
    {
      part: 'The Backbone / Spine (33 Vertebrae)',
      role: 'Protects delicate Spinal Cord & Provides Posture',
      desc: 'Extends from the base of the skull down to the hips. Composed of 33 small ring-shaped bones called Vertebrae stacked on top of each other. Allows us to bend forward, backward, twist, and stand tall with upright posture.',
      emoji: '🦴',
      color: '#0369A1',
      highlights: ['33 stacked ring bones called Vertebrae', 'Hollow central canal safely encloses the Spinal Cord']
    },
    {
      part: 'The Rib Cage (12 Pairs of Curved Ribs)',
      role: 'Bony Shield for Heart & Spongy Lungs',
      desc: 'Made of 12 pairs of curved bones joining the vertebral column at the back and the breastbone (Sternum) in front. The lowest 2 pairs are called Floating Ribs because they attach only to the backbone, leaving space for lungs to expand during deep breathing.',
      emoji: '🫁',
      color: '#059669',
      highlights: ['12 pairs of flexible curved ribs', 'Top 10 pairs join the Sternum (Breastbone)', 'Lowest 2 pairs are Floating Ribs']
    },
    {
      part: 'The Limbs: Forelimbs & Hindlimbs',
      role: 'Enables Walking, Lifting, Writing & Running',
      desc: 'Forelimbs (Arms): Humerus (upper arm), Radius & Ulna (forearm), and 27 delicate wrist and hand bones. Hindlimbs (Legs): Femur (thigh bone - the longest, heaviest and strongest bone in the human body!), Patella (kneecap), Tibia & Fibula (shin), and ankle bones.',
      emoji: '🦵',
      color: '#D97706',
      highlights: ['Femur (Thigh bone) = Longest & Strongest bone', 'Arms & legs connect to the spine via Girdles']
    },
    {
      part: 'Girdles: Shoulder & Hip Support',
      role: 'Connects Limbs to Central Skeleton',
      desc: 'Shoulder (Pectoral) Girdle consists of the Collarbone (Clavicle) and Shoulder Blade (Scapula), giving free arm swings. Hip (Pelvic) Girdle is a strong basin of fused bones supporting abdominal weight and locking the legs for walking.',
      emoji: '🥋',
      color: '#7C3AED',
      highlights: ['Shoulder Girdle: Collarbone + Shoulder Blade', 'Pelvic Girdle: Bears upper body weight while sitting']
    },
  ];

  const movableJointsData = [
    {
      name: 'Ball and Socket Joint (कंदुक-खल्लिका जोड़)',
      desc: 'The ball-shaped head of one bone fits smoothly into the hollow cup-like socket of another. Provides complete 360° rotation in all directions!',
      examples: 'Shoulder Joint & Hip Joint (allows swinging arms & bowling a cricket ball)',
      emoji: '⚾',
      color: '#2563EB',
    },
    {
      name: 'Hinge Joint (कब्ज़ा जोड़)',
      desc: 'Works just like the metallic hinge of a door, allowing movement back and forth in only one single plane.',
      examples: 'Knees, Elbows, Fingers, and Toes (bending legs & flexing arms)',
      emoji: '🚪',
      color: '#10B981',
    },
    {
      name: 'Pivot Joint (धुराग्र जोड़)',
      desc: 'One bone rotates inside a ring formed by another bone. Lets the head turn sideways left-to-right (saying "No") and nod up-and-down (saying "Yes").',
      examples: 'Joint between Skull and the first two neck vertebrae (Atlas and Axis)',
      emoji: '🔄',
      color: '#F59E0B',
    },
    {
      name: 'Gliding Joint (विसर्पी जोड़)',
      desc: 'Bones slide and glide smoothly over each other in multiple directions with flexibility.',
      examples: 'Wrists (Carpals) and Ankles (Tarsals) - lets you wave and rotate ankles',
      emoji: '⛸️',
      color: '#8B5CF6',
    },
    {
      name: 'Fixed / Immovable Joints (अचल जोड़)',
      desc: 'Bones are locked tightly together by rigid fibrous sutures, with zero movement allowed, giving maximum protective shielding.',
      examples: 'Bones of the Cranium (Skull) - protects our delicate brain safely',
      emoji: '🔒',
      color: '#475569',
    },
  ];

  const jointTissuesData = [
    { title: 'Ligaments (स्नायु)', desc: 'Super-strong, elastic bands of tough connective tissue that bind bone to bone across joints, keeping them aligned.', emoji: '🔗' },
    { title: 'Cartilage (उपास्थि)', desc: 'Smooth, flexible rubbery cushion covering bone ends at joints. Absorbs shock and stops bones from painfully rubbing together! Also forms the tip of nose and outer ear.', emoji: '🧽' },
    { title: 'Tendons (कंडरा)', desc: 'Strong cord-like fibrous tissues that connect skeletal muscles to bones, so muscular contraction moves the skeleton.', emoji: '💪' },
  ];

  const nervousData = [
    {
      section: 'The Cerebrum (बड़ा मस्तिष्क - Thinking Brain)',
      desc: 'The largest, wrinkly upper part of the brain with deep folds. The center of conscious thoughts, intelligence, memory, learning, logic, creative ideas, speech, and processing all 5 sense organ signals!',
      role: 'Memory, Thinking, Reasoning, Speech & Senses',
      emoji: '🧠',
      color: '#4F46E5',
    },
    {
      section: 'The Cerebellum (छोटा मस्तिष्क - Balance Brain)',
      desc: 'Egg-shaped region situated at the lower back of cerebrum. Coordinates voluntary muscle movements and maintains smooth body balance and correct posture (e.g. riding a bicycle, walking on a straight line, balancing on one foot).',
      role: 'Muscle Coordination, Posture & Body Balance',
      emoji: '⚖️',
      color: '#059669',
    },
    {
      section: 'The Medulla Oblongata (मस्तिष्क स्तंभ - Life Stem)',
      desc: 'Stem-like bulb connecting brain to the spinal cord. Controls all involuntary, non-stop vital functions essential for life: heartbeat, lung breathing, blood circulation, swallowing, and digestion 24/7 even while deeply asleep!',
      role: 'Heartbeat, Breathing, Blood Circulation & Digestion',
      emoji: '❤️',
      color: '#DC2626',
    },
    {
      section: 'The Spinal Cord & Reflex Actions (मेरुरज्जु)',
      desc: 'A thick, flexible cylindrical bundle of millions of nerves extending downwards from the medulla through the neural canal of the backbone. Acts as the master message highway between body and brain.',
      role: 'Reflex Actions & Main Communication Highway',
      emoji: '⚡',
      color: '#D97706',
    },
  ];

  const reflexActionsData = [
    {
      title: 'What is a Reflex Action? (प्रतिवर्ती क्रिया)',
      desc: 'An automatic, instantaneous involuntary response to a sudden external stimulus that occurs without thinking and without waiting for the brain! Controlled directly by the Spinal Cord to save the body from injury.',
      examples: 'Instantly pulling hand away from a burning hot tea kettle; blinking when dust flies towards eyes; kicking knee when tapped.',
      emoji: '⚡',
    },
  ];

  const nerveTypesData = [
    { name: 'Sensory Nerves (संवेदी तंत्रिकाएं)', role: 'Carry message signals from sense organs (eyes, ears, nose, tongue, skin) to the brain and spinal cord.', emoji: '📥', color: '#2563EB' },
    { name: 'Motor Nerves (प्रेरक तंत्रिकाएं)', role: 'Carry order commands from brain and spinal cord to muscles and glands for immediate movement or action.', emoji: '📤', color: '#059669' },
    { name: 'Mixed Nerves (मिश्रित तंत्रिकाएं)', role: 'Two-way neural highways that carry sensory messages to brain and command signals back to muscles simultaneously.', emoji: '🔄', color: '#7C3AED' },
  ];

  const senseOrgansCare = [
    { organ: 'Eyes (नेत्र)', care: 'Wash with clean cool water daily; read in bright diffused light; keep screens 30+ cm away; never rub eyes with dirty fingers.', emoji: '👀' },
    { organ: 'Ears (कर्ण)', care: 'Never insert sharp objects (safety pins, matchsticks); protect ears from deafening sound blasts; clean only outer ear with a soft towel.', emoji: '👂' },
    { organ: 'Nose (नासिका)', care: 'Breathe through nose (nasal hair filters dust); blow nose gently; never pick or put beads/pencil leads inside nostrils.', emoji: '👃' },
    { organ: 'Tongue (रसना)', care: 'Clean gently with tongue scraper during brushing; avoid very hot spicy foods that damage delicate taste buds (sweet, salty, sour, bitter).', emoji: '👅' },
    { organ: 'Skin (त्वचा)', care: 'Largest organ of human body! Bathe daily with mild soap; wear clean cotton clothes; apply antiseptic cream to cuts and abrasions immediately.', emoji: '✋' },
  ];

  const healthyHabitsData = [
    { title: 'Bone-Building Diet', desc: 'Eat Calcium & Vitamin D rich foods (milk, curd, cheese, ragi, green leafy veggies) and soak in 15 mins morning sunlight.', emoji: '🥛' },
    { title: 'Correct Posture', desc: 'Sit upright with a straight spine while studying; do not hunch shoulders or slouch on sofa.', emoji: '🪑' },
    { title: 'Brain Rest & Sleep', desc: 'Get 8-9 hours of sound sleep every night to allow brain neurons to consolidate memory and recharge.', emoji: '💤' },
    { title: 'Protective Gear', desc: 'Always wear a safety helmet while riding bicycles or skating to safeguard skull bones and cerebrum from shock.', emoji: '⛑️' },
  ];

  // 1. Nutrients & Deficiency Diseases
  const nutrientComponents = [
    { name: 'Carbohydrates', function: 'Body’s main source of energy', sources: 'Rice, Wheat, Potatoes, Bananas', emoji: '🌾' },
    { name: 'Proteins', function: 'Body building, growth and muscle repair', sources: 'Pulses, Milk, Eggs, Paneer, Fish', emoji: '🥩' },
    { name: 'Fats', function: 'Concentrated energy and keeps body warm', sources: 'Ghee, Butter, Oil, Nuts', emoji: '🧈' },
    { name: 'Vitamins & Minerals', function: 'Protects body against infections and diseases', sources: 'Fresh fruits, Green vegetables', emoji: '🍎' },
    { name: 'Roughage & Water', function: 'Aids smooth digestion and removes wastes', sources: 'Salads, Whole grains, 8-10 glasses water', emoji: '💧' },
  ];

  const deficiencyDiseases = [
    { disease: 'Scurvy', lack: 'Vitamin C', symptoms: 'Bleeding gums, slow healing wounds', food: 'Amla, Citrus fruits (Lemons, Oranges)', emoji: '🍋' },
    { disease: 'Rickets', lack: 'Vitamin D', symptoms: 'Soft, bent and brittle bones', food: 'Milk, Eggs, Sunlight exposure', emoji: '🦴' },
    { disease: 'Beriberi', lack: 'Vitamin B1', symptoms: 'Weak muscles and extreme fatigue', food: 'Whole cereals, Milk, Green peas', emoji: '⚡' },
    { disease: 'Night Blindness', lack: 'Vitamin A', symptoms: 'Inability to see clearly in dim light', food: 'Carrots, Papaya, Mango, Spinach', emoji: '🥕' },
    { disease: 'Goitre', lack: 'Iodine', symptoms: 'Swelling of the thyroid gland in neck', food: 'Iodized salt, Seafood', emoji: '🧂' },
    { disease: 'Anemia', lack: 'Iron', symptoms: 'Pale skin, tiredness and low hemoglobin', food: 'Spinach, Jaggery (Gud), Apples', emoji: '🩸' },
  ];

  // 2. Simple Machines & Force
  const simpleMachines = [
    {
      name: 'Class 1 Lever (Fulcrum in Middle)',
      examples: 'Scissors, See-saw, Crowbar, Pliers',
      description: 'The fulcrum is between the effort and the load.',
      emoji: '✂️',
    },
    {
      name: 'Class 2 Lever (Load in Middle)',
      examples: 'Wheelbarrow, Nutcracker, Bottle opener',
      description: 'The load is placed between the fulcrum and effort.',
      emoji: '🌰',
    },
    {
      name: 'Class 3 Lever (Effort in Middle)',
      examples: 'Tongs, Fishing rod, Broom, Tweezers',
      description: 'The effort is applied between the fulcrum and the load.',
      emoji: '🎣',
    },
    {
      name: 'Inclined Plane',
      examples: 'Wheelchair ramp, Slanted hill road, Slides',
      description: 'A sloping surface connecting lower to higher level.',
      emoji: '📐',
    },
    {
      name: 'Pulley',
      examples: 'Flagpole rope, Well water bucket pulley, Cranes',
      description: 'A grooved wheel with a rope running around it.',
      emoji: '🪢',
    },
    {
      name: 'Wheel and Axle',
      examples: 'Doorknob, Steering wheel, Screwdriver, Bicycle pedal',
      description: 'A larger wheel revolving around a smaller rod (axle).',
      emoji: '🛞',
    },
    {
      name: 'Wedge & Screw',
      examples: 'Axe, Knife blade (Wedge); Light bulb base, Wood screw (Screw)',
      description: 'Wedge splits objects; screw is an inclined plane wrapped around a cylinder.',
      emoji: '🪓',
    },
  ];

  const forceTypes = [
    { name: 'Gravitational Force', desc: 'Earth’s pulling force pulling everything towards center.', emoji: '🌍' },
    { name: 'Frictional Force', desc: 'Opposes motion between two surfaces in contact; helps us walk without slipping.', emoji: '👟' },
    { name: 'Magnetic Force', desc: 'Force exerted by magnets attracting iron, cobalt and nickel.', emoji: '🧲' },
    { name: 'Electrostatic Force', desc: 'Force between charged particles (e.g. combed hair attracting bits of paper).', emoji: '⚡' },
  ];

  // 3. Atmosphere & Water Purification
  const atmosphereLayers = [
    { layer: 'Troposphere (0-12 km)', desc: 'Lowest layer where weather occurs (clouds, rain, storms, life forms).', emoji: '🌧️', color: '#3498DB' },
    { layer: 'Stratosphere (12-50 km)', desc: 'Contains Ozone Layer that blocks harmful ultraviolet (UV) solar radiation.', emoji: '🛡️', color: '#2980B9' },
    { layer: 'Mesosphere (50-80 km)', desc: 'Coldest layer; meteors and space rocks burn up here upon entry.', emoji: '☄️', color: '#1F618D' },
    { layer: 'Thermosphere (80-700 km)', desc: 'Very hot layer; International Space Station (ISS) and northern lights orbit here.', emoji: '🛰️', color: '#154360' },
    { layer: 'Exosphere (>700 km)', desc: 'Uppermost layer merging gradually into outer cosmic space.', emoji: '🌌', color: '#1B2631' },
  ];

  const waterPurificationSteps = [
    { step: '1. Sedimentation', desc: 'Allowing insoluble impurities and dirt to settle down at the bottom of the vessel.', emoji: '⏳' },
    { step: '2. Decantation', desc: 'Gently pouring out clean water into another container without disturbing sediment.', emoji: '🫗' },
    { step: '3. Filtration', desc: 'Passing water through a fine filter paper or mesh to remove small particles.', emoji: '☕' },
    { step: '4. Chlorination & Boiling', desc: 'Adding chlorine tablets or boiling for 10-15 mins to kill all germs and bacteria.', emoji: '🔥' },
  ];

  // 4. Natural Disasters & First Aid
  const disastersData = [
    { name: 'Earthquakes', cause: 'Sudden shaking of Earth due to tectonic plate movement; measured by Seismograph on Richter Scale.', safety: 'Drop, Cover, and Hold on under sturdy furniture; stay away from glass windows.', emoji: '🏚️' },
    { name: 'Volcanoes', cause: 'Magma from deep inside Earth erupts as glowing lava through cracks in crust.', safety: 'Evacuate danger zones; wear masks to prevent toxic ash inhalation.', emoji: '🌋' },
    { name: 'Tsunamis', cause: 'Giant undersea earthquake triggers enormous tidal waves traveling at jet speed.', safety: 'Move immediately to high ground upon tsunami alert or ocean recession.', emoji: '🌊' },
    { name: 'Floods & Droughts', cause: 'Excessive continuous rainfall causes floods; total absence of rain brings drought.', safety: 'Do not drink unboiled flood water; store rainwater for dry drought seasons.', emoji: '🌧️' },
  ];

  const firstAidRules = [
    { situation: 'Minor Burns', action: 'Hold burn under cool running water for 10-15 minutes. Never apply ice or butter directly.', emoji: '💧' },
    { situation: 'Nosebleed', action: 'Sit upright, lean head slightly forward, and pinch the soft part of nose for 10 minutes.', emoji: '👃' },
    { situation: 'Fracture', action: 'Do not move the injured limb. Tie a splint using a ruler or wooden scale and seek doctor.', emoji: '🩹' },
    { situation: 'Bleeding Cuts', action: 'Press firmly with clean cloth to stop blood, wash with clean water, apply antiseptic cream.', emoji: '🩸' },
  ];

  // 5. Adaptations
  const adaptationData = [
    { habitat: 'Desert: Camel', traits: 'Humps store fat for energy; broad padded feet to walk on sand; long eyelashes block blowing dust; can survive weeks without water.', emoji: '🐪' },
    { habitat: 'Desert: Cactus', traits: 'Leaves modified into sharp spines to prevent water transpiration; thick fleshy stem stores water and conducts photosynthesis.', emoji: '🌵' },
    { habitat: 'Polar: Polar Bear', traits: 'Thick layer of blubber (fat) under skin; dense white fur for camouflage in snow; wide paws for swimming and walking on ice.', emoji: '🐻‍❄️' },
    { habitat: 'Polar: Penguin', traits: 'Huddles in huge colonies to stay warm; waterproof oily feathers; streamlined body with flippers for deep ocean diving.', emoji: '🐧' },
    { habitat: 'Aquatic: Fish', traits: 'Gills extract dissolved oxygen from water; streamlined spindle shape reduces water drag; swim bladder controls buoyancy depth.', emoji: '🐟' },
    { habitat: 'Survival: Camouflage', traits: 'Chameleons and stick insects blend with background colors to hide from predators.', emoji: '🦎' },
    { habitat: 'Seasonal: Migration & Hibernation', traits: 'Siberian cranes fly thousands of miles to warmer lands; bears hibernate through harsh winters to save energy.', emoji: '🦅' },
  ];

  // 6. Physical vs Chemical Changes
  const changesComparison = [
    {
      type: 'Physical Changes (भौतिक परिवर्तन)',
      desc: 'Reversible changes where NO new substance is formed. Chemical identity stays the same.',
      examples: ['Melting of ice into water', 'Boiling water into steam', 'Dissolving sugar or salt in water', 'Tearing paper into smaller pieces', 'Inflating a balloon'],
      emoji: '🧊',
      color: '#3498DB',
    },
    {
      type: 'Chemical Changes (रासायनिक परिवर्तन)',
      desc: 'Irreversible changes where a NEW substance with entirely different properties is created.',
      examples: ['Rusting of iron in moist air', 'Burning wood or candle wax', 'Curdling of milk into curd/paneer', 'Digestion of food in stomach', 'Cooking vegetables or baking bread'],
      emoji: '🔥',
      color: '#E74C3C',
    },
  ];

  // 7. Space, Satellites & Eclipses
  const spaceData = [
    {
      title: 'Natural vs Artificial Satellites',
      desc: 'The Moon is Earth’s only natural satellite (takes 27.3 days to orbit). Artificial satellites are human-made machines launched into space by rockets (e.g. Aryabhata, INSAT, Hubble telescope, GPS satellites).',
      emoji: '🛰️',
    },
    {
      title: 'Solar Eclipse (सूर्य ग्रहण)',
      desc: 'Occurs when the Moon comes directly between the Sun and Earth, blocking sunlight and casting a shadow on Earth. Happens only on New Moon day.',
      emoji: '🌑',
    },
    {
      title: 'Lunar Eclipse (चंद्र ग्रहण)',
      desc: 'Occurs when the Earth comes directly between the Sun and Moon, casting Earth’s shadow over the full Moon. Happens only on Full Moon night.',
      emoji: '🌕',
    },
  ];

  // 8. Hands-on Experiments
  const experimentsList = [
    {
      title: '1. The Seven-Layer Density Tower',
      materials: 'Honey, Dish soap, Water (colored), Vegetable oil, Rubbing alcohol.',
      procedure: 'Carefully pour liquids down the side of a tall glass in order of density. Watch them float in distinct colorful layers because liquids with higher density sink while lower density liquids float on top!',
      science: 'Density = Mass / Volume. Honey is densest at the bottom; alcohol is lightest at the top.',
      emoji: '🧪',
    },
    {
      title: '2. Homemade Electromagnet',
      materials: 'Long iron nail, 1 meter insulated copper wire, 1.5V D-cell battery, paperclips.',
      procedure: 'Tightly wrap the copper wire around the iron nail 50 times. Connect the two bare wire ends to positive and negative battery terminals. Bring near paperclips—they will stick to the nail like magic!',
      science: 'Electric current flowing through the coiled wire creates a magnetic field, turning the iron nail into a temporary magnet.',
      emoji: '🧲',
    },
    {
      title: '3. Conditions for Seed Germination',
      materials: 'Four bowls with gram (chana) seeds under 4 conditions: A (Dry), B (Only water submerged), C (Moist cotton in sunlight), D (Moist cotton in dark freezer).',
      procedure: 'Observe after 3-4 days. Only Bowl C sprouts healthy seedlings! Seeds need moisture, air (oxygen), and warmth to germinate successfully.',
      science: 'Germination requires the right balance of water, air, and suitable temperature.',
      emoji: '🌱',
    },
  ];

    const currentTopic = TOPICS.find((t) => t.id === selectedTopic);
  const currentTopicIndex = TOPICS.findIndex((t) => t.id === selectedTopic);

  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE
  if (!selectedTopic) {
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
        <ModernNurseryHeader
          title={"Junior Scientist Hub 🔬"}
          subtitle={"Nutrients, Machines, Atmosphere & Space Explorations!"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="science" subjectName="Class 5 Science" />}
          stats={[
            { icon: '', label: '🔬 Experiments' },
            { icon: '', label: '🌍 Discovery' },
            { icon: '⭐', label: 'Class 5' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class5" subjectKey="science" subjectName="Science" />

          <FadeSlideIn offsetY={10} duration={260}>
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🔬✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Science Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>
          </FadeSlideIn>

          <View style={styles.headingsCardList}>
            {TOPICS.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || '#1D4ED8';
              return (
                <FadeSlideIn key={topic.id} delay={index * 45} offsetY={12}><AnimatedPressable scaleTo={0.97}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? TOPICS[index - 1] : null;
                      classProgressService.showLockedTopicAlert(topic.name, prevTopic?.name || 'Previous Topic');
                      return;
                    }
                    Vibration.vibrate(10);
                    setSelectedTopic(topic.id);
                  }}
                  style={[
                    styles.mainHeadingCard,
                    { borderLeftColor: chipColor },
                    isLocked && styles.mainHeadingCardLocked,
                    isCompleted && styles.mainHeadingCardCompleted,
                  ]}
                >
                  <View style={styles.headingCardTop}>
                    <View style={[styles.headingIconCircle, { backgroundColor: isLocked ? '#E2E8F0' : `${chipColor}18` }]}>
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : (topic.emoji || '🔬')}</Text>
                    </View>
                    <View style={styles.headingTitleCol}>
                      <View style={styles.headingBadgeRow}>
                        <View style={[styles.chapterPill, { backgroundColor: isLocked ? '#E2E8F0' : `${chipColor}20` }]}>
                          <Text style={[styles.chapterPillText, { color: isLocked ? '#64748B' : chipColor }]}>
                            HEADING {index + 1}
                          </Text>
                        </View>
                        {isCompleted ? (
                          <View style={styles.completedPill}>
                            <Icon name="check-circle" size={13} color="#10B981" />
                            <Text style={styles.completedPillText}>Completed</Text>
                          </View>
                        ) : isLocked ? (
                          <View style={styles.lockedPill}>
                            <Icon name="lock" size={13} color="#94A3B8" />
                            <Text style={styles.lockedPillText}>Locked</Text>
                          </View>
                        ) : (
                          <View style={styles.openPill}>
                            <Text style={styles.openPillText}>▶️ Ready to Learn</Text>
                          </View>
                        )}
                      </View>
                      <Text style={[styles.headingNameText, isLocked && { color: '#64748B' }]}>
                        {topic.name}
                      </Text>
                      <Text style={styles.headingDescText}>{topic.desc || `Explore ${topic.name} concepts, experiments and activities.`}</Text>
                    </View>
                  </View>

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Text style={styles.headingHighlightText}>⭐ {topic.highlight || topic.name}</Text>
                    </View>
                    <View style={[
                      styles.openPageBtn,
                      { backgroundColor: isLocked ? '#94A3B8' : (isCompleted ? '#10B981' : chipColor) }
                    ]}>
                      <Text style={styles.openPageBtnText}>
                        {isLocked ? 'Locked 🔒' : (isCompleted ? 'Review Page ➔' : 'Open Page ➔')}
                      </Text>
                    </View>
                  </View>
                </AnimatedPressable></FadeSlideIn>
              );
            })}
          </View>
          <MascotFooterBanner
            prefix="Learn "
            keyword="Science"
            subtitle="with Joy!"
            rightEmoji="🔬"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // PAGE 2: DEDICATED SCIENCE TOPIC DETAIL PAGE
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

      {/* Child-friendly Header */}
      <ModernNurseryHeader
          title={"Junior Scientist Hub 🔬"}
          subtitle={"Nutrients, Machines, Atmosphere & Space Explorations!"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="science" subjectName="Class 5 Science" />}
          stats={[
            { icon: '', label: '🔬 Experiments' },
            { icon: '', label: '🌍 Discovery' },
            { icon: '⭐', label: 'Class 5' },
          ]}
        />

            {/* Breadcrumb Bar */}
      <View style={styles.breadcrumbBar}>
        <TouchableOpacity
          style={styles.breadcrumbBackPill}
          onPress={() => {
            Vibration.vibrate(8);
            setSelectedTopic(null);
          }}
        >
          <Icon name="arrow-back" size={15} color="#1D4ED8" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#1D4ED8' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {TOPICS.length}: {currentTopic?.name}
        </Text>
      </View>

      {/* Main Content Body */}
      <ScrollView
        style={styles.body}
        contentContainerStyle={[styles.bodyContent, { paddingBottom: bottomInset + 30 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3498DB" />}
        showsVerticalScrollIndicator={false}
      >
        {/* 0. SKELETAL & NERVOUS SYSTEMS */}
        {selectedTopic === 'nervous_skeleton' && (
          <View>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.sectionTitle}>🦴 The Skeletal & Nervous Systems</Text>
              <Text style={styles.sectionDesc}>
                The miraculous bony framework that supports our body and the electrical nervous system that controls every movement, thought, and sensation!
              </Text>
            </View>

            {/* Quick Facts Grid */}
            <View style={styles.quickFactsRow}>
              {skeletonQuickFacts.map((qf, i) => (
                <View key={i} style={[styles.quickFactCard, { borderLeftColor: qf.color, borderLeftWidth: 3.5 }]}>
                  <Text style={styles.quickFactIcon}>{qf.icon}</Text>
                  <Text style={styles.quickFactVal}>{qf.val}</Text>
                  <Text style={styles.quickFactLabel}>{qf.label}</Text>
                  <Text style={styles.quickFactDesc}>{qf.desc}</Text>
                </View>
              ))}
            </View>

            {/* Major Functions of the Skeleton */}
            <Text style={[styles.sectionTitle, { marginTop: 14, marginBottom: 8 }]}>
              🏗️ 5 Major Functions of the Skeleton:
            </Text>
            {skeletonFunctions.map((fn, idx) => (
              <View key={idx} style={styles.itemCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{fn.emoji}</Text>
                  <Text style={styles.itemName}>{fn.title}</Text>
                </View>
                <Text style={styles.itemDesc}>{fn.desc}</Text>
              </View>
            ))}

            {/* Key Parts of Human Skeleton */}
            <Text style={[styles.sectionTitle, { marginTop: 14, marginBottom: 8 }]}>
              🦴 Main Parts of the Human Skeleton:
            </Text>
            {skeletalData.map((part, idx) => (
              <View key={idx} style={[styles.itemCard, { borderLeftColor: part.color, borderLeftWidth: 4 }]}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{part.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{part.part}</Text>
                    <Text style={styles.itemSubRole}>🎯 Role: {part.role}</Text>
                  </View>
                </View>
                <Text style={styles.itemDesc}>{part.desc}</Text>
                {part.highlights && (
                  <View style={styles.highlightsContainer}>
                    {part.highlights.map((h, hIdx) => (
                      <View key={hIdx} style={styles.highlightPill}>
                        <Text style={styles.highlightPillText}>⭐ {h}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}

            {/* Movable & Fixed Joints */}
            <Text style={[styles.sectionTitle, { marginTop: 14, marginBottom: 8 }]}>
              🔄 Types of Joints & Movement:
            </Text>
            {movableJointsData.map((j, idx) => (
              <View key={idx} style={[styles.itemCard, { borderLeftColor: j.color, borderLeftWidth: 4 }]}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{j.emoji}</Text>
                  <Text style={styles.itemName}>{j.name}</Text>
                </View>
                <Text style={styles.itemDesc}>{j.desc}</Text>
                <View style={styles.examplePill}>
                  <Text style={styles.examplePillText}>📍 Found in: {j.examples}</Text>
                </View>
              </View>
            ))}

            {/* Ligaments, Cartilage & Tendons */}
            <View style={styles.tissuesBox}>
              <Text style={styles.tissuesTitle}>🔗 Supporting Connective Tissues:</Text>
              {jointTissuesData.map((t, idx) => (
                <View key={idx} style={styles.tissueRow}>
                  <Text style={styles.tissueEmoji}>{t.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.tissueName}>{t.title}</Text>
                    <Text style={styles.tissueDesc}>{t.desc}</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* The Nervous System */}
            <Text style={[styles.sectionTitle, { marginTop: 18, marginBottom: 8 }]}>
              🧠 The Human Nervous System (Master Control):
            </Text>
            {nervousData.map((n, idx) => (
              <View key={idx} style={[styles.itemCard, { borderLeftColor: n.color, borderLeftWidth: 4 }]}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{n.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{n.section}</Text>
                    <Text style={styles.itemSubRole}>⚡ Primary Control: {n.role}</Text>
                  </View>
                </View>
                <Text style={styles.itemDesc}>{n.desc}</Text>
              </View>
            ))}

            {/* Reflex Actions Callout */}
            {reflexActionsData.map((rf, idx) => (
              <View key={idx} style={styles.reflexCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{rf.emoji}</Text>
                  <Text style={[styles.itemName, { color: '#B45309' }]}>{rf.title}</Text>
                </View>
                <Text style={styles.itemDesc}>{rf.desc}</Text>
                <View style={styles.examplePill}>
                  <Text style={styles.examplePillText}>⚡ Real-life Reflexes: {rf.examples}</Text>
                </View>
              </View>
            ))}

            {/* 3 Types of Nerves */}
            <Text style={[styles.sectionTitle, { marginTop: 14, marginBottom: 8 }]}>
              📡 The 3 Types of Nerves (Information Network):
            </Text>
            {nerveTypesData.map((nt, idx) => (
              <View key={idx} style={[styles.itemCard, { borderLeftColor: nt.color, borderLeftWidth: 4 }]}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{nt.emoji}</Text>
                  <Text style={styles.itemName}>{nt.name}</Text>
                </View>
                <Text style={styles.itemDesc}>{nt.role}</Text>
              </View>
            ))}

            {/* The 5 Sense Organs & Care */}
            <Text style={[styles.sectionTitle, { marginTop: 14, marginBottom: 8 }]}>
              👀 The 5 Sense Organs & Daily Care:
            </Text>
            {senseOrgansCare.map((so, idx) => (
              <View key={idx} style={styles.itemCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{so.emoji}</Text>
                  <Text style={styles.itemName}>{so.organ}</Text>
                </View>
                <View style={styles.careBox}>
                  <Text style={styles.careLabel}>🛡️ Care Guidelines: </Text>
                  <Text style={styles.careText}>{so.care}</Text>
                </View>
              </View>
            ))}

            {/* Healthy Habits */}
            <Text style={[styles.sectionTitle, { marginTop: 14, marginBottom: 8 }]}>
              💡 Golden Habits for Strong Bones & Sharp Brain:
            </Text>
            {healthyHabitsData.map((hh, idx) => (
              <View key={idx} style={[styles.itemCard, { borderLeftColor: '#10B981', borderLeftWidth: 4 }]}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{hh.emoji}</Text>
                  <Text style={styles.itemName}>{hh.title}</Text>
                </View>
                <Text style={styles.itemDesc}>{hh.desc}</Text>
              </View>
            ))}
          </View>
        )}

        {/* 1. NUTRIENTS & HEALTH */}
        {selectedTopic === 'nutrients' && (
          <View>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.sectionTitle}>🥗 Essential Nutrients & Balanced Diet</Text>
              <Text style={styles.sectionDesc}>
                A balanced diet contains all nutrients in the right proportions for healthy growth.
              </Text>
            </View>

            {nutrientComponents.map((item, idx) => (
              <View key={idx} style={styles.itemCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{item.emoji}</Text>
                  <Text style={styles.itemName}>{item.name}</Text>
                </View>
                <Text style={styles.itemDesc}>{item.function}</Text>
                <View style={styles.sourceBox}>
                  <Text style={styles.sourceLabel}>🍎 Sources: </Text>
                  <Text style={styles.sourceVal}>{item.sources}</Text>
                </View>
              </View>
            ))}

            <Text style={[styles.sectionTitle, { marginTop: 16, marginBottom: 8 }]}>
              ⚠️ Deficiency Diseases & Food Remedies:
            </Text>
            {deficiencyDiseases.map((d, idx) => (
              <View key={idx} style={[styles.itemCard, { borderLeftColor: '#E74C3C', borderLeftWidth: 4 }]}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{d.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{d.disease}</Text>
                    <Text style={styles.diseaseLack}>Lack of: {d.lack}</Text>
                  </View>
                </View>
                <Text style={styles.symptomText}>🩺 Symptoms: {d.symptoms}</Text>
                <View style={styles.dietBox}>
                  <Text style={styles.dietLabel}>🥦 Cure / Diet: </Text>
                  <Text style={styles.dietVal}>{d.food}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* 2. SIMPLE MACHINES */}
        {selectedTopic === 'machines' && (
          <View>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.sectionTitle}>⚙️ The 6 Simple Machines & Types of Force</Text>
              <Text style={styles.sectionDesc}>
                Simple machines make work easier by multiplying force or changing its direction.
              </Text>
            </View>

            {simpleMachines.map((m, idx) => (
              <View key={idx} style={styles.itemCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{m.emoji}</Text>
                  <Text style={styles.itemName}>{m.name}</Text>
                </View>
                <Text style={styles.itemDesc}>{m.description}</Text>
                <View style={styles.examplePill}>
                  <Text style={styles.examplePillText}>🔧 Everyday Examples: {m.examples}</Text>
                </View>
              </View>
            ))}

            <Text style={[styles.sectionTitle, { marginTop: 16, marginBottom: 8 }]}>
              🧲 Fundamental Forces in Nature:
            </Text>
            {forceTypes.map((f, idx) => (
              <View key={idx} style={styles.itemCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{f.emoji}</Text>
                  <Text style={styles.itemName}>{f.name}</Text>
                </View>
                <Text style={styles.itemDesc}>{f.desc}</Text>
              </View>
            ))}
          </View>
        )}

        {/* 3. ATMOSPHERE & WATER */}
        {selectedTopic === 'atmosphere' && (
          <View>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.sectionTitle}>💨 The 5 Atmospheric Layers</Text>
              <Text style={styles.sectionDesc}>
                Earth is wrapped in a blanket of air called atmosphere extending over 700 km.
              </Text>
            </View>

            {atmosphereLayers.map((l, idx) => (
              <View key={idx} style={[styles.itemCard, { borderLeftColor: l.color, borderLeftWidth: 4 }]}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{l.emoji}</Text>
                  <Text style={styles.itemName}>{l.layer}</Text>
                </View>
                <Text style={styles.itemDesc}>{l.desc}</Text>
              </View>
            ))}

            <Text style={[styles.sectionTitle, { marginTop: 16, marginBottom: 8 }]}>
              💧 4 Stages of Water Purification:
            </Text>
            {waterPurificationSteps.map((w, idx) => (
              <View key={idx} style={styles.itemCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{w.emoji}</Text>
                  <Text style={styles.itemName}>{w.step}</Text>
                </View>
                <Text style={styles.itemDesc}>{w.desc}</Text>
              </View>
            ))}
          </View>
        )}

        {/* 4. NATURAL DISASTERS */}
        {selectedTopic === 'disasters' && (
          <View>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.sectionTitle}>🌋 Natural Disasters & Preparedness</Text>
              <Text style={styles.sectionDesc}>
                Natural events that cause widespread destruction of life and property.
              </Text>
            </View>

            {disastersData.map((d, idx) => (
              <View key={idx} style={styles.itemCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{d.emoji}</Text>
                  <Text style={styles.itemName}>{d.name}</Text>
                </View>
                <Text style={styles.itemDesc}>⚡ How it happens: {d.cause}</Text>
                <View style={styles.safetyBox}>
                  <Text style={styles.safetyLabel}>🛡️ Safety Action: </Text>
                  <Text style={styles.safetyText}>{d.safety}</Text>
                </View>
              </View>
            ))}

            <Text style={[styles.sectionTitle, { marginTop: 16, marginBottom: 8 }]}>
              🩹 Emergency First Aid Essentials:
            </Text>
            {firstAidRules.map((fa, idx) => (
              <View key={idx} style={[styles.itemCard, { borderLeftColor: '#27AE60', borderLeftWidth: 4 }]}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{fa.emoji}</Text>
                  <Text style={styles.itemName}>{fa.situation}</Text>
                </View>
                <Text style={styles.itemDesc}>📋 Action: {fa.action}</Text>
              </View>
            ))}
          </View>
        )}

        {/* 5. ADAPTATIONS */}
        {selectedTopic === 'adaptations' && (
          <View>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.sectionTitle}>🐪 Extreme Habitat Adaptations</Text>
              <Text style={styles.sectionDesc}>
                Special structural features and behaviors that help organisms survive in extreme environments.
              </Text>
            </View>

            {adaptationData.map((a, idx) => (
              <View key={idx} style={styles.itemCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{a.emoji}</Text>
                  <Text style={styles.itemName}>{a.habitat}</Text>
                </View>
                <Text style={styles.itemDesc}>{a.traits}</Text>
              </View>
            ))}
          </View>
        )}

        {/* 6. PHYSICAL & CHEMICAL CHANGES */}
        {selectedTopic === 'changes' && (
          <View>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.sectionTitle}>🧪 Physical vs Chemical Changes</Text>
              <Text style={styles.sectionDesc}>
                Understanding reversible structural changes vs irreversible molecular reactions.
              </Text>
            </View>

            {changesComparison.map((c, idx) => (
              <View key={idx} style={[styles.itemCard, { borderLeftColor: c.color, borderLeftWidth: 4 }]}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{c.emoji}</Text>
                  <Text style={styles.itemName}>{c.type}</Text>
                </View>
                <Text style={styles.itemDesc}>{c.desc}</Text>
                <Text style={styles.examplesHeader}>🔍 Key Examples:</Text>
                {c.examples.map((ex, i) => (
                  <Text key={i} style={styles.exampleBullet}>
                    • {ex}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* 7. SPACE, SATELLITES & ECLIPSES */}
        {selectedTopic === 'space' && (
          <View>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.sectionTitle}>🛰️ Satellites, Moon & Eclipses</Text>
              <Text style={styles.sectionDesc}>
                How artificial orbits work and celestial alignments create eclipses.
              </Text>
            </View>

            {spaceData.map((s, idx) => (
              <View key={idx} style={styles.itemCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{s.emoji}</Text>
                  <Text style={styles.itemName}>{s.title}</Text>
                </View>
                <Text style={styles.itemDesc}>{s.desc}</Text>
              </View>
            ))}
          </View>
        )}

        {/* 8. LAB EXPERIMENTS */}
        {selectedTopic === 'experiments' && (
          <View>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.sectionTitle}>🔬 Grade 5 Hands-on Lab Experiments</Text>
              <Text style={styles.sectionDesc}>
                Step-by-step interactive experiments to test real scientific principles at home.
              </Text>
            </View>

            {experimentsList.map((exp, idx) => (
              <View key={idx} style={styles.itemCard}>
                <View style={styles.itemHeaderRow}>
                  <Text style={styles.itemEmoji}>{exp.emoji}</Text>
                  <Text style={styles.itemName}>{exp.title}</Text>
                </View>
                <View style={styles.materialsBox}>
                  <Text style={styles.materialsLabel}>🧪 Required Materials: </Text>
                  <Text style={styles.materialsText}>{exp.materials}</Text>
                </View>
                <Text style={styles.procedureHeader}>📋 Procedure:</Text>
                <Text style={styles.procedureText}>{exp.procedure}</Text>
                <View style={styles.scienceBox}>
                  <Text style={styles.scienceLabel}>💡 Scientific Concept: </Text>
                  <Text style={styles.scienceText}>{exp.science}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class5"
            subjectKey="science"
            topicId={selectedTopic}
            topicName={TOPICS.find((t) => t.id === selectedTopic)?.name}
            nextTopicId={
              TOPICS.findIndex((t) => t.id === selectedTopic) < TOPICS.length - 1
                ? TOPICS[TOPICS.findIndex((t) => t.id === selectedTopic) + 1]?.id
                : null
            }
            nextTopicName={
              TOPICS.findIndex((t) => t.id === selectedTopic) < TOPICS.length - 1
                ? TOPICS[TOPICS.findIndex((t) => t.id === selectedTopic) + 1]?.name
                : ''
            }
            isCompleted={completedTopics.includes(String(selectedTopic))}
            isLastTopic={TOPICS.findIndex((t) => t.id === selectedTopic) === TOPICS.length - 1}
            totalTopicsCount={TOPICS.length}
            accentColor={TOPICS.find((t) => t.id === selectedTopic)?.color || '#10B981'}
            onComplete={(res, nextId) => {
              if (res?.completedTopics) {
                setCompletedTopics(res.completedTopics);
              } else {
                setCompletedTopics((prev) => (prev.includes(String(selectedTopic)) ? prev : [...prev, String(selectedTopic)]));
              }
              if (nextId) {
                setSelectedTopic(nextId);
              } else {
                setSelectedTopic(null);
              }
            }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({

  menuIntroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 12,
    padding: 15,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E0E7FF',
    elevation: 4,
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  menuIntroEmoji: {
    fontSize: moderateScale(30),
    marginRight: 13,
  },
  menuIntroTextWrap: {
    flex: 1,
  },
  menuIntroTitle: {
    fontSize: moderateScale(16),
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.3,
  },
  menuIntroSubtitle: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#6366F1',
    marginTop: 3,
  },
  headingsCardList: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 20,
  },
  mainHeadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 15,
    borderLeftWidth: 6,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 4,
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  mainHeadingCardCompleted: {
    borderColor: '#86EFAC',
    backgroundColor: '#F0FDF4',
    borderLeftColor: '#10B981',
    shadowColor: '#10B981',
    shadowOpacity: 0.12,
  },
  headingCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  headingIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  headingEmoji: {
    fontSize: moderateScale(27),
  },
  headingTitleCol: {
    flex: 1,
  },
  headingBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 5,
  },
  chapterPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  chapterPillText: {
    fontSize: moderateScale(10.5),
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  completedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3.5,
  },
  completedPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#15803D',
  },
  lockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3.5,
  },
  lockedPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#64748B',
  },
  openPill: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  openPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#4338CA',
  },
  cardSpeakerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    marginLeft: 'auto',
    elevation: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardSpeakerPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  headingNameText: {
    fontSize: moderateScale(17),
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 3,
    letterSpacing: 0.2,
  },
  headingDescText: {
    fontSize: moderateScale(12.5),
    fontWeight: '500',
    color: '#475569',
    lineHeight: 18,
  },
  headingCardFooter: {
    marginTop: 13,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headingHighlightRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4.5,
    borderRadius: 10,
    marginRight: 6,
  },
  headingHighlightText: {
    fontSize: moderateScale(11.5),
    fontWeight: '700',
    color: '#475569',
  },
  openPageBtn: {
    paddingHorizontal: 15,
    paddingVertical: 8.5,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
  },
  openPageBtnText: {
    color: '#FFFFFF',
    fontSize: moderateScale(12.5),
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  breadcrumbBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1.5,
    borderBottomColor: '#F1F5F9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  breadcrumbBackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 5,
    elevation: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  breadcrumbBackPillText: {
    fontSize: moderateScale(12.5),
    fontWeight: '900',
    color: '#059669',
  },
  breadcrumbTopicInfo: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#475569',
  },

  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 112,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    elevation: 6,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTextCol: {
    flex: 1,
  },
  gradeBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 3.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    marginBottom: 4,
    alignSelf: 'center',
  },
  gradeBadgeText: {
    color: '#FFFFFF',
    fontSize: moderateScale(10),
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  headerTitle: {
    fontSize: moderateScale(17),
    fontWeight: '800',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: moderateScale(11.5),
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
  },
  topicsWrapper: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    elevation: 1,
  },
  topicsScroll: {
    paddingHorizontal: 14,
    gap: 8,
  },
  topicChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  chipEmoji: {
    fontSize: 15,
    marginRight: 6,
  },
  chipText: {
    fontSize: moderateScale(12),
    color: '#475569',
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#FFF',
    fontWeight: '800',
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    padding: 16,
  },
  sectionHeaderBox: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 1,
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  sectionDesc: {
    fontSize: moderateScale(12.5),
    color: '#64748B',
    lineHeight: 18,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  itemHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  itemEmoji: {
    fontSize: 22,
    marginRight: 8,
  },
  itemName: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#1E293B',
    flex: 1,
  },
  diseaseLack: {
    fontSize: moderateScale(11),
    color: '#DC2626',
    fontWeight: '700',
  },
  itemDesc: {
    fontSize: moderateScale(12.5),
    color: '#475569',
    lineHeight: 18,
    marginBottom: 6,
  },
  sourceBox: {
    flexDirection: 'row',
    backgroundColor: '#ECFDF5',
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  sourceLabel: {
    fontSize: moderateScale(11),
    color: '#065F46',
    fontWeight: '800',
  },
  sourceVal: {
    fontSize: moderateScale(11),
    color: '#047857',
    flex: 1,
  },
  symptomText: {
    fontSize: moderateScale(12),
    color: '#D97706',
    marginBottom: 4,
    fontWeight: '600',
  },
  dietBox: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  dietLabel: {
    fontSize: moderateScale(11),
    color: '#92400E',
    fontWeight: '800',
  },
  dietVal: {
    fontSize: moderateScale(11),
    color: '#B45309',
    flex: 1,
  },
  examplePill: {
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  examplePillText: {
    fontSize: moderateScale(11.5),
    color: '#92400E',
    fontWeight: '600',
  },
  safetyBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  safetyLabel: {
    fontSize: moderateScale(11),
    color: '#991B1B',
    fontWeight: '800',
  },
  safetyText: {
    fontSize: moderateScale(11),
    color: '#B91C1C',
    marginTop: 2,
  },
  examplesHeader: {
    fontSize: moderateScale(11.5),
    color: '#D97706',
    fontWeight: '800',
    marginTop: 4,
    marginBottom: 2,
  },
  exampleBullet: {
    fontSize: moderateScale(12),
    color: '#475569',
    marginLeft: 6,
    lineHeight: 18,
  },
  materialsBox: {
    backgroundColor: '#EEF2FF',
    borderRadius: 8,
    padding: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#E0E7FF',
  },
  materialsLabel: {
    fontSize: moderateScale(11),
    color: '#4338CA',
    fontWeight: '800',
  },
  materialsText: {
    fontSize: moderateScale(11.5),
    color: '#3730A3',
    marginTop: 2,
  },
  procedureHeader: {
    fontSize: moderateScale(11.5),
    color: '#2563EB',
    fontWeight: '800',
    marginBottom: 2,
  },
  procedureText: {
    fontSize: moderateScale(12),
    color: '#475569',
    lineHeight: 18,
    marginBottom: 6,
  },
  scienceBox: {
    backgroundColor: '#ECFDF5',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  scienceLabel: {
    fontSize: moderateScale(11),
    color: '#065F46',
    fontWeight: '800',
  },
  scienceText: {
    fontSize: moderateScale(11.5),
    color: '#047857',
    marginTop: 2,
  },
  quickFactsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  quickFactCard: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
  },
  quickFactIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  quickFactVal: {
    fontSize: moderateScale(14),
    fontWeight: '800',
    color: '#1E293B',
  },
  quickFactLabel: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#475569',
    marginTop: 1,
  },
  quickFactDesc: {
    fontSize: moderateScale(10),
    color: '#64748B',
    marginTop: 2,
    lineHeight: 14,
  },
  itemSubRole: {
    fontSize: moderateScale(11.5),
    color: '#4F46E5',
    fontWeight: '700',
    marginTop: 2,
  },
  highlightsContainer: {
    marginTop: 6,
    gap: 4,
  },
  highlightPill: {
    backgroundColor: '#EEF2FF',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    alignSelf: 'flex-start',
  },
  highlightPillText: {
    fontSize: moderateScale(11),
    color: '#3730A3',
    fontWeight: '600',
  },
  tissuesBox: {
    backgroundColor: '#F0FDF4',
    borderRadius: 16,
    padding: 14,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  tissuesTitle: {
    fontSize: moderateScale(13.5),
    fontWeight: '800',
    color: '#166534',
    marginBottom: 8,
  },
  tissueRow: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  tissueEmoji: {
    fontSize: 18,
    marginRight: 8,
    marginTop: 2,
  },
  tissueName: {
    fontSize: moderateScale(12.5),
    fontWeight: '800',
    color: '#14532D',
  },
  tissueDesc: {
    fontSize: moderateScale(11.5),
    color: '#166534',
    lineHeight: 16,
  },
  reflexCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  careBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  careLabel: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#0F766E',
  },
  careText: {
    fontSize: moderateScale(11.5),
    color: '#334155',
    marginTop: 2,
    lineHeight: 16,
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

export default Class5ScienceScreen;
