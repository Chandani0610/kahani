import SoundHelper from '../../../../utils/SoundHelper';
import classProgressService from '../../../../services/classProgressService';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Vibration,
  BackHandler,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class4ScienceScreen = ({ navigation, route }) => {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [expandedCard, setExpandedCard] = useState(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [selectedTopic]);


  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class4', 'science').then((topics) => {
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
    const prevTopic = topics[index - 1];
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
    Vibration.vibrate(10);
    navigation.goBack();
  };

  const topics = [
    { id: 'teeth_microbes', name: 'Teeth & Microbes', icon: 'sentiment-satisfied', emoji: '🦷', gradient: ['#0284C7', '#0369A1'] },
    { id: 'skeletal_system', name: 'Skeletal System', icon: 'accessibility', emoji: '🦴', gradient: ['#4F46E5', '#6366F1'] },
    { id: 'photosynthesis', name: 'Photosynthesis', icon: 'wb-sunny', emoji: '🌿', gradient: ['#10B981', '#059669'] },
    { id: 'reproduction_lifecycles', name: 'Life Cycles', icon: 'all-inclusive', emoji: '🦋', gradient: ['#EC4899', '#DB2777'] },
    { id: 'body_systems', name: 'Organ Systems', icon: 'favorite', emoji: '🫀', gradient: ['#EF4444', '#DC2626'] },
    { id: 'food_chains', name: 'Food Chains', icon: 'device-hub', emoji: '🔗', gradient: ['#F59E0B', '#D97706'] },
    { id: 'matter_solutions', name: 'Matter & Solutions', icon: 'bubble-chart', emoji: '🧊', gradient: ['#3B82F6', '#2563EB'] },
    { id: 'force_friction', name: 'Force & Friction', icon: 'speed', emoji: '⚡', gradient: ['#8B5CF6', '#7C3AED'] },
    { id: 'clothes_fibres', name: 'Clothes & Fibres', icon: 'checkroom', emoji: '👕', gradient: ['#14B8A6', '#0D9488'] },
    { id: 'experiments', name: 'Grade 4 Labs', icon: 'biotech', emoji: '🧪', gradient: ['#6366F1', '#4F46E5'] },
  ];

  // Grade 4 Teeth & Microbes
  const teethTypesData = [
    {
      name: 'Incisors (8 teeth - 4 up, 4 down)',
      role: 'Cutting & Biting',
      shape: 'Flat chisel-shaped sharp front edge',
      desc: 'Located at front of mouth. Used to bite into crunchy apples and snacks.',
      emoji: '🍎',
      color: '#0284C7',
    },
    {
      name: 'Canines (4 teeth - 2 up, 2 down)',
      role: 'Tearing Food',
      shape: 'Sharp pointed fangs flanking incisors',
      desc: 'Extremely well-developed in carnivores (lions, dogs) to tear tough food.',
      emoji: '🥩',
      color: '#EF4444',
    },
    {
      name: 'Premolars (8 teeth - 4 up, 4 down)',
      role: 'Cracking & Crushing',
      shape: 'Broad flat surface with two cusps/ridges',
      desc: 'Located behind the canines. Used to crack nuts and crush food into pieces.',
      emoji: '🌰',
      color: '#F59E0B',
    },
    {
      name: 'Molars (12 teeth - 6 up, 6 down)',
      role: 'Grinding into Fine Paste',
      shape: 'Widest flat back teeth',
      desc: 'Grinds crushed food finely with saliva before swallowing smoothly.',
      emoji: '🌾',
      color: '#10B981',
    },
  ];

  const toothStructureData = [
    { part: 'Enamel (दंतवल्क)', desc: 'The shining white outer covering. It is the HARDEST substance in the entire human body!', emoji: '🛡️', color: '#0284C7' },
    { part: 'Dentine (दंतधातु)', desc: 'Yellowish bone-like layer lying directly beneath the protective enamel.', emoji: '🦴', color: '#F59E0B' },
    { part: 'Pulp (मज्जा)', desc: 'Soft central cavity rich in sensitive sensory nerves and nourishing blood vessels.', emoji: '🩸', color: '#EF4444' },
    { part: 'Crown vs Root', desc: 'The Crown is visible above pink gums; the Root is anchored securely inside the jawbone.', emoji: '🦷', color: '#8B5CF6' },
  ];

  const microbesData = [
    {
      name: 'Helpful vs Harmful Bacteria',
      emoji: '🧫',
      desc: 'Helpful: Lactobacillus turns warm milk into sweet creamy curd; digests fiber in intestines.\nHarmful: Feed on leftover sugary food on teeth, producing acid that causes tooth decay (cavities) and plaque!',
      color: '#10B981'
    },
    {
      name: 'Viruses, Fungi & Protozoa',
      emoji: '🔬',
      desc: '• Viruses: Ultra-tiny invaders causing influenza (flu) and common cold.\n• Fungi: Yeast makes fluffy bakery bread; moulds cause food spoiling.\n• Protozoa: Microscopic organisms like Amoeba.',
      color: '#8B5CF6'
    },
  ];

  // Grade 4 Skeletal System & Joints
  const skeletonPartsData = [
    {
      name: 'The Skull (खोपड़ी - 22 Bones)',
      subtitle: 'The Body’s Natural Helmet',
      desc: 'Composed of 8 flat cranial bones locking together to safeguard the delicate brain, plus 14 facial bones shaping our face, nose, and eyes.',
      function: 'Brain protection. The lower jaw (mandible) is the ONLY movable bone in the skull, letting us chew food and speak clearly.',
      emoji: '💀',
      color: '#4F46E5',
    },
    {
      name: 'The Backbone / Spine (रीढ़ की हड्डी - 33 Vertebrae)',
      subtitle: 'The Central Pillar of the Body',
      desc: 'A flexible column of 33 small circular ring bones called vertebrae stacked one upon another. Cushioned by rubbery discs between them.',
      function: 'Encloses and protects the soft spinal cord nerve tunnel. Allows you to bend forward, backward, twist, and stand tall.',
      emoji: '🦴',
      color: '#0284C7',
    },
    {
      name: 'The Rib Cage (पसलियों का पिंजर - 12 Pairs)',
      subtitle: 'The Protective Chest Shield',
      desc: '12 curved pairs of flexible bones connected to the backbone at the back. The top 10 pairs join the chest breastbone (sternum) in front.',
      function: 'Shields the pumping heart and breathing lungs. The bottom 2 pairs attach only to spine and are called Floating Ribs.',
      emoji: '🫁',
      color: '#059669',
    },
    {
      name: 'The Limbs (हाथ और पैर - Forelimbs & Hindlimbs)',
      subtitle: 'Arms for Action & Legs for Locomotion',
      desc: 'Forelimbs (arms) join the shoulder girdle for grasping and writing. Hindlimbs (legs) join the pelvic hip girdle to carry body weight.',
      function: 'The Femur (thigh bone) is the longest, strongest, and heaviest bone in the entire human body!',
      emoji: '🦵',
      color: '#D97706',
    },
    {
      name: 'The Girdles (मेखलाएं - Shoulder & Pelvic Hip)',
      subtitle: 'Connecting Limbs to Central Framework',
      desc: 'Pectoral (shoulder) girdle consists of the collarbone (clavicle) and shoulder blade (scapula). Pelvic girdle forms a strong bony bowl.',
      function: 'Shoulder girdle gives arm flexibility to rotate. Pelvic girdle supports abdomen organs and balances body when walking or running.',
      emoji: '🥋',
      color: '#7C3AED',
    },
  ];

  const jointsData = [
    {
      name: 'Ball and Socket Joint (कंदुक-खल्लिका संधि)',
      movement: 'Full 360° Circular Movement',
      desc: 'The ball-shaped end of one bone fits smoothly into the hollow cup-like socket of another bone, allowing rotation in all directions.',
      examples: 'Shoulder joints (arm swinging) and Hip joints (leg rotation).',
      emoji: '⚾',
      color: '#2563EB',
    },
    {
      name: 'Hinge Joint (कब्ज़ा संधि)',
      movement: 'Back & Forth in One Plane (180°)',
      desc: 'Works just like the metal hinge of a door or window, swinging back and forth in a single direction only.',
      examples: 'Elbows, Knees, Fingers, and Toes.',
      emoji: '🚪',
      color: '#10B981',
    },
    {
      name: 'Pivot Joint (धुराग्र संधि)',
      movement: 'Rotation & Side-to-Side Twisting',
      desc: 'A cylinder-shaped bone rotates within a ring formed by another bone and ligament.',
      examples: 'Neck joint between skull base and the first two cervical vertebrae (Atlas & Axis) allowing head nodding and turning.',
      emoji: '🔄',
      color: '#F59E0B',
    },
    {
      name: 'Gliding Joint (विसर्पी संधि)',
      movement: 'Sliding / Gliding Side-to-Side',
      desc: 'Flat bone surfaces gently slide past each other in smooth, limited gliding motions.',
      examples: 'Wrists (carpals) and Ankles (tarsals), letting you wave and flex your feet.',
      emoji: '⛸️',
      color: '#8B5CF6',
    },
    {
      name: 'Immovable / Fixed Joints (अचल संधि)',
      movement: 'No Movement Allowed (Locked Fixed)',
      desc: 'Bones are fused and locked tightly together by fibrous connective seams (sutures), providing maximum protective strength.',
      examples: 'Upper skull bones (cranium) protecting the brain.',
      emoji: '🔒',
      color: '#64748B',
    },
  ];

  const boneTissueData = [
    {
      name: 'Bone Marrow (अस्थि मज्जा)',
      type: 'The Body’s Blood Factory',
      desc: 'A soft, jelly-like spongy tissue residing inside hollow long bones (like femur and hip). It manufactures millions of fresh red blood cells (RBCs) and infection-fighting white blood cells (WBCs) every minute.',
      emoji: '🩸',
      color: '#DC2626',
    },
    {
      name: 'Cartilage (उपास्थि)',
      type: 'Flexible Shock Absorber',
      desc: 'Tough, smooth, and flexible rubbery tissue capping the ends of bones at joints to prevent bones from grinding against each other. It also gives shape to your outer ear and the tip of your nose!',
      emoji: '👂',
      color: '#0891B2',
    },
    {
      name: 'Ligaments (स्नायु)',
      type: 'Bone to Bone Connectors',
      desc: 'Strong, elastic bands of fibrous tissue that hold two bones together at a joint, keeping the joint stable while allowing controlled bending.',
      emoji: '🔗',
      color: '#059669',
    },
    {
      name: 'Tendons (कंडरा)',
      type: 'Muscle to Bone Anchor Cords',
      desc: 'Tough, inelastic cord-like connective straps that tie muscles directly onto bones. When a muscle contracts, its tendon pulls the bone to cause motion.',
      emoji: '💪',
      color: '#D97706',
    },
  ];

  const healthyBonesTips = [
    {
      title: 'Calcium Rich Foods (दूध और हरी सब्जियां)',
      desc: 'Drink fresh milk, eat curd, cheese, almonds, and green leafy vegetables (spinach) to keep bones dense, hard, and fracture-resistant.',
      emoji: '🥛',
    },
    {
      title: 'Sunshine Vitamin D (सुबह की धूप)',
      desc: 'Morning sunlight stimulates your skin to produce Vitamin D, which is essential for your intestines to absorb calcium from your food.',
      emoji: '☀️',
    },
    {
      title: 'Active Outdoor Play (व्यायाम और खेलकूद)',
      desc: 'Running, skipping rope, swimming, and cycling strengthen bone density and increase muscle flexibility.',
      emoji: '🏃',
    },
    {
      title: 'Correct Sitting & Walking Posture (सही मुद्रा)',
      desc: 'Always sit with a straight back and walk with shoulders back. Slouching puts abnormal strain on your 33 spinal vertebrae.',
      emoji: '🧘',
    },
  ];

  const boneFunFacts = [
    'A newborn baby starts life with around 300 soft bones! As the child grows, many smaller bones fuse together into 206 hard adult bones.',
    'The Stapes (stirrup bone) in the middle ear is the smallest bone in the human body—measuring only 3 millimeters across!',
    'The Femur (thigh bone) can bear 30 times an adult’s body weight—making human bone stronger than steel-reinforced concrete ounce for ounce!',
    'More than half of all bones in the human body (106 bones out of 206) are located in your hands, wrists, feet, and ankles!',
    'Enamel covering your teeth is even harder than bone, making teeth the hardest substance in the human body!',
  ];

  // 1. Photosynthesis & Food Storage
  const photosynthesisConcepts = [
    {
      title: 'The Green Food Factory',
      emoji: '🍃',
      subtitle: 'Why leaves are called the kitchen of a plant',
      description: 'Green leaves synthesize food for the entire plant. They absorb sunlight using chlorophyll, drink water from roots through stem xylem tubes, and take in carbon dioxide gas from air through tiny pores called stomata.',
      keyFact: 'Equation: Water + Carbon Dioxide + Sunlight = Glucose (Food) + Oxygen gas released!',
      color: '#10B981',
    },
    {
      title: 'Starch Storage in Plants',
      emoji: '🥔',
      subtitle: 'Where excess plant energy is stored',
      description: 'Plants do not eat all the glucose they produce at once. The extra sugar is converted into starch and stored in roots (carrot, radish), stems (potato, sugarcane), seeds (wheat, rice), or fruits (apple, banana).',
      keyFact: 'Animals and humans depend completely on this stored plant starch for energy.',
      color: '#059669',
    },
    {
      title: 'The Iodine Starch Test',
      emoji: '🔬',
      subtitle: 'Scientific proof of photosynthesis',
      description: 'Take a green leaf, boil it in water and alcohol to remove green chlorophyll, and add a few drops of iodine solution. The leaf turns blue-black, proving the presence of starch produced during photosynthesis!',
      keyFact: 'If a plant is kept in total darkness for 48 hours, the leaf will NOT turn blue-black.',
      color: '#047857',
    },
    {
      title: 'Non-Green Plants & Special Leaves',
      emoji: '🍄',
      subtitle: 'Fungi, moulds & colourful crotons',
      description: 'Mushrooms and moulds lack chlorophyll and cannot perform photosynthesis; they absorb nutrition from decaying organic matter. Croton leaves look bright red or yellow, but they still contain hidden green chlorophyll underneath to make food!',
      keyFact: 'Mushrooms are saprophytes, whereas green plants are autotrophs.',
      color: '#065F46',
    },
  ];

  // 2. Animal Reproduction & Life Cycles
  const lifeCycleData = [
    {
      title: 'Mammals vs Egg-Layers',
      emoji: '🐣',
      type: 'Two Reproductive Paths',
      description: 'Mammals (humans, dogs, cows, dolphins) give birth to live babies and nurse them with mother’s milk. Egg-laying animals (birds, reptiles, fish, amphibians, insects) lay eggs that hatch into young ones outside the mother’s body.',
      detail: 'Mammals show high parental care; most insects leave eggs to hatch on their own.',
      color: '#EC4899',
    },
    {
      title: 'Structure of a Bird Egg',
      emoji: '🥚',
      type: 'Egg Anatomy',
      description: '1. Shell: Hard, porous outer layer that protects the egg and allows gas exchange.\n2. Albumen: Clear, jelly-like egg white rich in proteins that cushions the growing embryo.\n3. Yolk: Central yellow sphere rich in fats and vitamins that provides food to the chick.',
      detail: 'The tiny red spot on the yolk is the developing embryo.',
      color: '#DB2777',
    },
    {
      title: 'Metamorphosis of a Butterfly',
      emoji: '🦋',
      type: '4-Stage Complete Metamorphosis',
      description: 'Stage 1 (Egg): Female butterfly lays eggs on underside of leaves.\nStage 2 (Larva / Caterpillar): Hatches and greedily eats leaves, growing rapidly.\nStage 3 (Pupa / Chrysalis): Spins a silk cocoon and undergoes body transformation.\nStage 4 (Adult): Beautiful winged butterfly emerges, dries wings, and flies.',
      detail: 'Caterpillar completely changes shape inside the chrysalis.',
      color: '#BE185D',
    },
    {
      title: 'Life Cycle of a Frog',
      emoji: '🐸',
      type: 'Aquatic to Terrestrial Metamorphosis',
      description: 'Stage 1 (Spawn): Cluster of jelly-coated eggs floating in pond water.\nStage 2 (Tadpole): Fish-like baby with a long swimming tail, breathing with gills.\nStage 3 (Froglet): Grows back legs, then front legs; lungs develop and tail shrinks.\nStage 4 (Adult Frog): Tail vanishes completely; breathes with lungs on land and moist skin in water.',
      detail: 'Tadpoles eat water plants; adult frogs are carnivores eating insects.',
      color: '#9D174D',
    },
  ];

  // 3. Human Organ Systems in Detail
  const humanSystems = [
    {
      system: 'The Skeletal System',
      emoji: '🦴',
      mainOrgans: '206 Bones: Skull → Backbone (Spine) → Rib Cage → Limbs & Joints',
      details: [
        'Framework of 206 Bones: Provides internal scaffolding that gives our body upright posture, shape, and strength.',
        'Protection of Vital Organs: Hard skull protects the brain; 12 pairs of ribs protect heart & lungs; spine shields spinal cord.',
        'Movement with Muscles: Muscles attach to bones via tendons, pulling on bones to walk, run, write, and play.',
        'Bone Marrow Factory: The soft spongy core of long bones produces millions of red and white blood cells every second!',
        'Calcium & Mineral Bank: Stores 99% of body’s calcium and phosphorus, keeping bones dense and resilient.',
      ],
      color: '#4F46E5',
    },
    {
      system: 'The Muscular System',
      emoji: '💪',
      mainOrgans: 'Over 600 Muscles: Skeletal (Voluntary), Smooth (Involuntary) & Cardiac Muscles',
      details: [
        'Over 600 Muscles: Account for ~40% of body weight, contracting and pulling bones to generate every movement.',
        'Working in Pairs: Muscles can only pull, never push! Biceps contract to bend elbow; triceps contract to straighten arm.',
        'Voluntary Muscles: Controlled consciously (arms, legs, neck, and facial smiling muscles).',
        'Involuntary Muscles: Function automatically without thinking (stomach churning, intestine peristalsis).',
        'Cardiac Muscle: Uniquely tireless muscle forming heart walls, beating ~100,000 times each day throughout life.',
      ],
      color: '#E11D48',
    },
    {
      system: 'The Digestive System',
      emoji: '🥣',
      mainOrgans: 'Mouth → Esophagus → Stomach → Small Intestine → Large Intestine',
      details: [
        'Mouth: Teeth chew food into tiny bits; saliva contains enzymes that break starch into sugars.',
        'Esophagus (Food Pipe): Muscular tube that pushes swallowed food down into stomach.',
        'Stomach: J-shaped pouch where gastric acids and digestive juices churn food into a liquid paste.',
        'Small Intestine: 6-meter long coiled tube where nutrients are completely absorbed into blood.',
        'Large Intestine & Anus: Absorbs excess water and expels solid waste out of the body.',
      ],
      color: '#EF4444',
    },
    {
      system: 'The Respiratory System',
      emoji: '🫁',
      mainOrgans: 'Nose → Windpipe (Trachea) → Bronchi → Lungs → Diaphragm',
      details: [
        'Nose & Nostrils: Tiny hairs (cilia) and mucus trap dust, pollen, and germs, warming the air.',
        'Windpipe (Trachea): Stiff tube protected by cartilage rings leading air into two lungs.',
        'Lungs: Spongy organs containing millions of microscopic air sacs (alveoli) for gas exchange.',
        'Diaphragm: Dome-shaped muscle below lungs; contracts down to inhale air and relaxes up to exhale air.',
      ],
      color: '#DC2626',
    },
    {
      system: 'The Circulatory System',
      emoji: '❤️',
      mainOrgans: 'Heart (4 Chambers) + Blood Vessels (Arteries & Veins) + Blood',
      details: [
        'The Heart: Powerful muscular pump beating ~72 times/minute without stopping for rest.',
        'Arteries: Thick-walled pipes carrying bright red oxygen-rich blood away from heart to all organs.',
        'Veins: Tubes carrying darker deoxygenated blood back to heart and lungs to get fresh oxygen.',
        'Blood: Red liquid carrying oxygen, glucose nutrients, hormones, and fighting infections via white blood cells.',
      ],
      color: '#B91C1C',
    },
    {
      system: 'The Excretory System',
      emoji: '🧪',
      mainOrgans: 'Pair of Kidneys → Two Ureters → Urinary Bladder → Urethra',
      details: [
        'Kidneys: Two bean-shaped filters cleaning around 180 litres of blood daily to filter liquid waste.',
        'Ureters: Thin tubes transporting liquid urine drops from kidneys to the bladder.',
        'Urinary Bladder: Elastic muscular balloon that collects and holds urine until it is full.',
        'Urethra: Canal through which urine is safely expelled out of the body.',
      ],
      color: '#991B1B',
    },
  ];

  // 4. Food Chains & Food Webs
  const foodChainData = [
    {
      tier: 'Producers (Green Plants)',
      emoji: '🌱',
      role: 'The Foundation of All Life',
      explanation: 'Green plants and algae make their own food through photosynthesis using solar energy. All animals on planet Earth directly or indirectly depend on producers for sustenance.',
      examples: 'Grass, Trees, Paddy crops, Phytoplankton in oceans',
      color: '#F59E0B',
    },
    {
      tier: 'Primary Consumers (Herbivores)',
      emoji: '🦌',
      role: 'First Level Consumers',
      explanation: 'Plant-eating animals that directly consume producers to obtain energy. They have flat grinding molar teeth for chewing plant matter.',
      examples: 'Caterpillars, Rabbits, Deer, Zebras, Grasshoppers',
      color: '#D97706',
    },
    {
      tier: 'Secondary & Tertiary Consumers',
      emoji: '🐅',
      role: 'Carnivores & Apex Predators',
      explanation: 'Secondary consumers eat herbivores (e.g., frogs eat grasshoppers). Tertiary and apex predators (tigers, eagles) hunt secondary consumers and occupy the top of the food chain.',
      examples: 'Frogs, Snakes, Wolves, Hawks, Lions, Tigers',
      color: '#B45309',
    },
    {
      tier: 'Decomposers & The Food Web',
      emoji: '🍄',
      role: 'Recyclers of Nature',
      explanation: 'When living things die, decomposers (bacteria and fungi) break down dead organic matter and return precious minerals back to the soil. A Food Web is an interconnected web of multiple food chains in an ecosystem.',
      examples: 'Mushrooms, Earthworms, Soil bacteria, Moulds',
      color: '#92400E',
    },
  ];

  // 5. States of Matter & Solutions
  const matterSolutions = [
    {
      concept: 'Molecular Arrangement in Solids, Liquids & Gases',
      emoji: '🧊',
      highlight: 'Solids, Liquids, Gases at Molecular Level',
      desc: '• Solids: Molecules tightly packed in fixed orderly patterns; strong intermolecular attraction; fixed shape and fixed volume (e.g., Ice, Stone).\n• Liquids: Molecules loosely packed; can slide past one another; fixed volume but take shape of container (e.g., Water, Milk).\n• Gases: Molecules very far apart; move rapidly in all directions; no fixed shape and no fixed volume (e.g., Oxygen, Steam).',
      color: '#3B82F6',
    },
    {
      concept: 'Solute + Solvent = Solution',
      emoji: '🧪',
      highlight: 'The Science of Dissolving',
      desc: '• Solute: The solid substance that dissolves (e.g., Sugar or Salt).\n• Solvent: The liquid medium that dissolves the solute (e.g., Water - the Universal Solvent).\n• Solution: The clear homogenous mixture formed (e.g., Sweet lemonade or Saline water).',
      color: '#2563EB',
    },
    {
      concept: 'Soluble vs Insoluble Substances',
      emoji: '🧂',
      highlight: 'What Mixes and What Does Not',
      desc: '• Soluble: Dissolves completely leaving a clear transparent liquid (Sugar, Salt, Honey, Milk powder).\n• Insoluble: Does not dissolve; particles settle or float (Sand, Chalk powder, Sawdust, Cooking oil).',
      color: '#1D4ED8',
    },
    {
      concept: 'Separating Insoluble Mixtures',
      emoji: '🚰',
      highlight: '3 Classic Separation Techniques',
      desc: '1. Sedimentation: Leaving a muddy water mixture undisturbed so heavier soil particles settle to the bottom.\n2. Decantation: Gently pouring the clear upper liquid into another container without disturbing the sediment.\n3. Filtration: Passing liquid through filter paper where insoluble solid residue stays on paper and clean filtrate passes through.',
      color: '#1E40AF',
    },
  ];

  // 6. Force, Work & Friction
  const forceFrictionData = [
    {
      heading: 'What is Force?',
      emoji: '🏋️',
      definition: 'A push or pull applied to any physical object.',
      effects: '1. Can make stationary objects move (kicking a ball).\n2. Can stop a moving object (catching a ball).\n3. Can change direction of motion (hitting with cricket bat).\n4. Can change the shape of an object (squeezing clay or dough).',
      color: '#8B5CF6',
    },
    {
      heading: 'Types of Forces',
      emoji: '🧲',
      definition: 'The fundamental forces we experience daily.',
      effects: '• Gravitational Force: Invisible pull of the Earth pulling everything toward its centre (why balls fall down).\n• Muscular Force: Force exerted by our body muscles (lifting school bags, pedalling a bicycle).\n• Magnetic Force: Force exerted by magnets attracting iron nails.',
      color: '#7C3AED',
    },
    {
      heading: 'Friction: Friend and Foe',
      emoji: '👟',
      definition: 'Resistance force opposing motion between two rubbing surfaces.',
      effects: '• Advantages: Allows our shoes to grip the ground without slipping; lets pencil write on paper; helps car brakes stop in time.\n• Disadvantages: Wears out shoe soles and car tyres; causes energy loss as heat in machine parts.',
      color: '#6D28D9',
    },
    {
      heading: 'Work & Energy',
      emoji: '⚡',
      definition: 'The scientific meaning of Work and Energy.',
      effects: '• Work: Scientifically, work is done ONLY when a force moves an object through some distance (pushing a heavy wall that does not move is zero work!).\n• Potential Energy: Stored energy in an object at rest (stretched rubber band, water in dam).\n• Kinetic Energy: Energy possessed by moving objects (speeding car, rolling ball).',
      color: '#5B21B6',
    },
  ];

  // 7. Clothes & Fibres
  const clothesFibres = [
    {
      name: 'Natural Plant Fibres',
      emoji: '🌾',
      source: 'Obtained from Plants',
      description: '• Cotton: Spun from fluffy white cotton bolls; light, breathable, absorbs sweat; ideal for hot summer months.\n• Jute: Extracted from stems of jute plant; coarse, strong and durable; used for gunny sacks, ropes, and rugs.',
      color: '#14B8A6',
    },
    {
      name: 'Natural Animal Fibres',
      emoji: '🐑',
      source: 'Obtained from Animals',
      description: '• Wool: Shorn from thick fleece of sheep, goats, or yaks; traps warm air pockets close to skin; worn in chilly winters.\n• Silk: Shiny luxurious fibre unravelled from boiled cocoons of silkworms; soft and elegant for festival wear.',
      color: '#0D9488',
    },
    {
      name: 'Synthetic / Man-Made Fibres',
      emoji: '🧵',
      source: 'Chemically Made in Factories',
      description: '• Nylon, Polyester, Acrylic & Rayon.\n• Features: Extremely strong, elastic, wrinkle-free, insect-resistant, and dry very quickly.\n• Drawback: Non-biodegradable and melt easily near open fire.',
      color: '#0F766E',
    },
    {
      name: 'Care and Preservation of Clothes',
      emoji: '🧺',
      source: 'Making Clothes Last Longer',
      description: '• Wash whites and coloured clothes separately with mild detergents.\n• Dry woollens flat in shade to preserve shape; dry-clean delicate silks.\n• Store winter woollens with naphthalene balls or dried neem leaves to protect against silverfish and moths.',
      color: '#115E59',
    },
  ];

  // 8. Grade 4 Hands-on Experiments
  const experimentLabs = [
    {
      name: 'Floating Egg in Salt Water',
      emoji: '🥚',
      topic: 'Water Density Test',
      materials: '1 Raw egg, Glass of tap water, 4 spoons table salt, Spoon',
      procedure: '1. Place egg in fresh water: it sinks straight to the bottom because the egg is denser than tap water.\n2. Stir 4 spoons of salt into the water until dissolved.\n3. Gently lower egg back in: the egg now floats like a boat on the water surface!',
      scientificReason: 'Dissolving salt dramatically increases water density, making salty water denser than the egg.',
      color: '#6366F1',
    },
    {
      name: 'Celery Stem Water Conduction',
      emoji: '🌿',
      topic: 'Xylem Tube Function',
      materials: 'Fresh celery stalk with leaves or white carnation, Red/blue food dye, Glass of water',
      procedure: '1. Add 10 drops of dark food dye to glass of water.\n2. Cut bottom end of celery stalk and submerge in colored water.\n3. Leave overnight on sunny windowsill.\n4. Observe next morning: leaf tips turn bright red/blue!',
      scientificReason: 'Microscopic xylem tubes inside stem pull water upwards via capillary action and transpiration pull.',
      color: '#4F46E5',
    },
    {
      name: 'Magic Static Electricity',
      emoji: '🎈',
      topic: 'Electrostatic Attraction',
      materials: 'Inflated rubber balloon or plastic comb, Tiny paper bits',
      procedure: '1. Tear dry scrap paper into tiny confetti-like pieces on table.\n2. Rub balloon vigorously against your dry hair for 20 seconds.\n3. Hold the balloon 2 cm above paper scraps: they jump up and dance against the balloon!',
      scientificReason: 'Friction transfers electric electrons, creating a negative static charge that attracts neutral paper bits.',
      color: '#4338CA',
    },
    {
      name: 'Carbon Dioxide Balloon Inflator',
      emoji: '💨',
      topic: 'Chemical Gas Production',
      materials: 'Empty plastic bottle, Vinegar, Baking soda, 1 uninflated balloon',
      procedure: '1. Pour 100 ml vinegar into empty bottle.\n2. Fill balloon with 2 spoons of baking soda using a funnel.\n3. Stretch balloon neck over bottle mouth without spilling soda inside.\n4. Tip balloon upright so baking soda dumps into vinegar.\n5. The liquid fizzes vigorously and inflates the balloon automatically!',
      scientificReason: 'Acid (vinegar) reacts with base (baking soda) producing Carbon Dioxide (CO2) gas that fills the balloon.',
      color: '#3730A3',
    },
  ];

    const currentTopic = topics.find((t) => t.id === selectedTopic);
  const currentTopicIndex = topics.findIndex((t) => t.id === selectedTopic);

  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE
  if (!selectedTopic) {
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
        <ModernNurseryHeader
          title={"Science Wonder Lab 🧪"}
          subtitle={"Photosynthesis, Organ Systems, Food Chains & Labs!"}
          levelLabel="CLASS 4"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="science" subjectName="Class 4 Science" />}
          stats={[
            { icon: '', label: '🔬 Experiments' },
            { icon: '', label: '🌍 Discovery' },
            { icon: '⭐', label: 'Class 4' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class4" subjectKey="science" subjectName="Science" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🧪✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Science Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || '#0F766E';
              return (
                <TouchableOpacity
                  key={topic.id}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? topics[index - 1] : null;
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
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : (topic.emoji || '🧪')}</Text>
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
                        {topic.name} {topic.hindiName ? `(${topic.hindiName})` : ''}
                      </Text>
                      <Text style={styles.headingDescText}>{topic.desc || topic.description || ''}</Text>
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
                </TouchableOpacity>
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
      </View>
    );
  }

  // PAGE 2: DEDICATED SCIENCE TOPIC DETAIL PAGE
return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
      {/* Top Header */}
      <ModernNurseryHeader
          title={"Science Wonder Lab 🧪"}
          subtitle={"Photosynthesis, Organ Systems, Food Chains & Labs!"}
          levelLabel="CLASS 4"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="science" subjectName="Class 4 Science" />}
          stats={[
            { icon: '', label: '🔬 Experiments' },
            { icon: '', label: '🌍 Discovery' },
            { icon: '⭐', label: 'Class 4' },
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
          <Icon name="arrow-back" size={15} color="#0F766E" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#0F766E' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <SubjectProgressBanner classKey="class4" subjectKey="science" subjectName="Science" />
        {/* Horizontal Category Selector */}
        <View style={styles.topicsWrapper}>
          <Text style={styles.selectorHeading}>Choose Science Topic</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.topicsScroll}
          >
            {topics.map((t, index) => {
              const isSelected = selectedTopic === t.id;
              const isLocked = isTopicLocked(index, t.id);
              const isCompleted = completedTopics.includes(String(t.id));
              const chipColor = t.gradient ? t.gradient[0] : (t.color || '#0284C7');
              return (
                <TouchableOpacity
                  key={t.id}
                  activeOpacity={0.8}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? topics[index - 1] : null;
                      classProgressService.showLockedTopicAlert(
                        t.name || 'Topic',
                        prevTopic?.name || 'Previous Topic'
                      );
                      return;
                    }
                    Vibration.vibrate(8);
                    setSelectedTopic(t.id);
                  }}
                  style={[
                    styles.topicChip,
                    isSelected && { backgroundColor: chipColor, borderColor: chipColor },
                    isLocked && { opacity: 0.62, borderColor: '#CBD5E1' }
                  ]}
                >
                  <Text style={styles.chipEmoji}>{isLocked ? '🔒' : t.emoji}</Text>
                  <Text style={[styles.chipText, isSelected && styles.chipTextActive, isLocked && { color: '#64748B' }]}>
                    {t.name} {isCompleted ? '✅' : (isLocked ? '🔒' : '')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Content Container with Animation */}
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          {/* 0. TEETH & MICROBES */}
          {selectedTopic === 'teeth_microbes' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🦷 Human Teeth & The World of Microbes</Text>
                <Text style={styles.sectionDesc}>
                  Humans have two sets: 20 temporary Milk Teeth, replaced by 32 Permanent Teeth (16 upper jaw, 16 lower jaw)!
                </Text>
              </View>

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#0F172A', marginBottom: 10 }}>
                ✨ 4 Specialized Types of Teeth:
              </Text>
              {teethTypesData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={[styles.itemSubtitle, { color: item.color }]}>Function: {item.role}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                  <View style={styles.factBox}>
                    <Text style={styles.factText}>🔍 Shape: {item.shape}</Text>
                  </View>
                </View>
              ))}

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#0F172A', marginTop: 14, marginBottom: 10 }}>
                🔬 Structure of a Tooth:
              </Text>
              {toothStructureData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={[styles.itemName, { color: item.color }]}>{item.part}</Text>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              ))}

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#0F172A', marginTop: 14, marginBottom: 10 }}>
                🧫 Helpful & Harmful Microbes:
              </Text>
              {microbesData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={[styles.itemName, { color: item.color }]}>{item.name}</Text>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>
          )}

          {/* SKELETAL SYSTEM */}
          {selectedTopic === 'skeletal_system' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🦴 The Human Skeletal System</Text>
                <Text style={styles.sectionDesc}>
                  Our body’s strong bony framework of 206 bones that gives us shape, protects delicate internal organs, produces blood cells, and enables movement!
                </Text>
              </View>

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#0F172A', marginBottom: 10 }}>
                🦴 Major Parts of the Human Skeleton:
              </Text>
              {skeletonPartsData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={[styles.itemSubtitle, { color: item.color }]}>{item.subtitle}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                  <View style={styles.factBox}>
                    <Text style={styles.factText}>🔍 Key Role: {item.function}</Text>
                  </View>
                </View>
              ))}

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#0F172A', marginTop: 14, marginBottom: 10 }}>
                🔄 Types of Joints in Human Body:
              </Text>
              {jointsData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={[styles.itemSubtitle, { color: item.color }]}>Movement: {item.movement}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                  <View style={styles.exampleBox}>
                    <Text style={styles.exampleText}>📍 Found in: {item.examples}</Text>
                  </View>
                </View>
              ))}

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#0F172A', marginTop: 14, marginBottom: 10 }}>
                🔬 Inside Bones & Connective Tissues:
              </Text>
              {boneTissueData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={[styles.itemSubtitle, { color: item.color }]}>{item.type}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              ))}

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#0F172A', marginTop: 14, marginBottom: 10 }}>
                🥛 Healthy Bones & Daily Care:
              </Text>
              {healthyBonesTips.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={[styles.itemName, { color: item.color }]}>{item.title}</Text>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              ))}

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#0F172A', marginTop: 14, marginBottom: 10 }}>
                ✨ Fascinating Bone Facts:
              </Text>
              {boneFunFacts.map((fact, idx) => (
                <View key={idx} style={[styles.factBox, { marginBottom: 8 }]}>
                  <Text style={styles.factText}>💡 {fact}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 1. PHOTOSYNTHESIS */}
          {selectedTopic === 'photosynthesis' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🌿 Photosynthesis & Plant Food</Text>
                <Text style={styles.sectionDesc}>
                  How green leaves act as solar-powered kitchens to manufacture food for the entire living kingdom.
                </Text>
              </View>

              {photosynthesisConcepts.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.title}</Text>
                      <Text style={[styles.itemSubtitle, { color: item.color }]}>{item.subtitle}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{item.description}</Text>
                  <View style={styles.factBox}>
                    <Text style={styles.factText}>💡 {item.keyFact}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 2. REPRODUCTION & LIFE CYCLES */}
          {selectedTopic === 'reproduction_lifecycles' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🦋 Animal Reproduction & Life Cycles</Text>
                <Text style={styles.sectionDesc}>
                  From eggs and metamorphosis to live mammalian births, discover how life continues across generations.
                </Text>
              </View>

              {lifeCycleData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.title}</Text>
                      <Text style={[styles.itemSubtitle, { color: item.color }]}>{item.type}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{item.description}</Text>
                  <View style={styles.factBox}>
                    <Text style={styles.factText}>🔍 Key Insight: {item.detail}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 3. ORGAN SYSTEMS */}
          {selectedTopic === 'body_systems' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🦴 The Skeletal & Human Organ Systems</Text>
                <Text style={styles.sectionDesc}>
                  From your 206 protective bones and 600 muscles to vital internal organs keeping your body energized, oxygenated, and moving.
                </Text>
              </View>

              {humanSystems.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.system}</Text>
                      <Text style={[styles.organPathway, { color: item.color }]}>Path: {item.mainOrgans}</Text>
                    </View>
                  </View>
                  <View style={styles.systemDetailList}>
                    {item.details.map((point, pIdx) => (
                      <View key={pIdx} style={styles.bulletRow}>
                        <Text style={styles.bulletDot}>•</Text>
                        <Text style={styles.bulletText}>{point}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 4. FOOD CHAINS */}
          {selectedTopic === 'food_chains' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🔗 Food Chains & Nature’s Web</Text>
                <Text style={styles.sectionDesc}>
                  How the Sun’s radiant energy flows continuously from green plants to top apex predators and decomposers.
                </Text>
              </View>

              {foodChainData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.tier}</Text>
                      <Text style={[styles.itemSubtitle, { color: item.color }]}>{item.role}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{item.explanation}</Text>
                  <View style={styles.exampleBox}>
                    <Text style={styles.exampleText}>🐾 Examples: {item.examples}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 5. MATTER & SOLUTIONS */}
          {selectedTopic === 'matter_solutions' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🧊 States of Matter & Solutions</Text>
                <Text style={styles.sectionDesc}>
                  Examine molecules in solids, liquids, and gases, and master solutes, solvents, and filtration methods.
                </Text>
              </View>

              {matterSolutions.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.concept}</Text>
                      <Text style={[styles.itemSubtitle, { color: item.color }]}>{item.highlight}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 6. FORCE & FRICTION */}
          {selectedTopic === 'force_friction' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>⚡ Force, Work & The Grip of Friction</Text>
                <Text style={styles.sectionDesc}>
                  Discover what makes objects move, stop, and fall, and how friction helps our shoes grip the floor!
                </Text>
              </View>

              {forceFrictionData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.heading}</Text>
                      <Text style={[styles.itemSubtitle, { color: item.color }]}>{item.definition}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{item.effects}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 7. CLOTHES & FIBRES */}
          {selectedTopic === 'clothes_fibres' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>👕 Clothes & Fibres</Text>
                <Text style={styles.sectionDesc}>
                  From natural plant bolls and silkworm cocoons to synthetic nylon threads and clothes preservation.
                </Text>
              </View>

              {clothesFibres.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={[styles.itemSubtitle, { color: item.color }]}>{item.source}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{item.description}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 8. EXPERIMENTS */}
          {selectedTopic === 'experiments' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🧪 Grade 4 Hands-on Science Labs</Text>
                <Text style={styles.sectionDesc}>
                  Safe, exciting home and classroom experiments that demonstrate real scientific principles!
                </Text>
              </View>

              {experimentLabs.map((item, idx) => {
                const isExpanded = expandedCard === idx;
                return (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.9}
                    onPress={() => {
                      Vibration.vibrate(6);
                      setExpandedCard(isExpanded ? null : idx);
                    }}
                    style={[styles.itemCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}
                  >
                    <View style={styles.itemHeaderRow}>
                      <Text style={styles.itemEmoji}>{item.emoji}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemName}>{item.name}</Text>
                        <Text style={[styles.itemSubtitle, { color: item.color }]}>{item.topic}</Text>
                      </View>
                      <Icon
                        name={isExpanded ? 'expand-less' : 'expand-more'}
                        size={moderateScale(24)}
                        color="#A0AEC0"
                      />
                    </View>

                    <View style={styles.materialsBox}>
                      <Text style={styles.materialsTitle}>🧰 Materials Needed:</Text>
                      <Text style={styles.materialsText}>{item.materials}</Text>
                    </View>

                    {isExpanded && (
                      <View style={styles.expandedContent}>
                        <Text style={styles.stepTitle}>📋 Procedure / Steps:</Text>
                        <Text style={styles.itemDesc}>{item.procedure}</Text>
                        <View style={[styles.factBox, { backgroundColor: '#EDE9FE', marginTop: 10 }]}>
                          <Text style={[styles.factText, { color: '#5B21B6' }]}>
                            ⚗️ Scientific Reason: {item.scientificReason}
                          </Text>
                        </View>
                      </View>
                    )}

                    {!isExpanded && (
                      <Text style={styles.tapToRevealText}>Tap to reveal steps & scientific explanation ▾</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </Animated.View>
      
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class4"
            subjectKey="science"
            topicId={selectedTopic}
            topicName={topics.find((t) => t.id === selectedTopic)?.name}
            nextTopicId={
              topics.findIndex((t) => t.id === selectedTopic) < topics.length - 1
                ? topics[topics.findIndex((t) => t.id === selectedTopic) + 1]?.id
                : null
            }
            nextTopicName={
              topics.findIndex((t) => t.id === selectedTopic) < topics.length - 1
                ? topics[topics.findIndex((t) => t.id === selectedTopic) + 1]?.name
                : ''
            }
            isCompleted={completedTopics.includes(String(selectedTopic))}
            isLastTopic={topics.findIndex((t) => t.id === selectedTopic) === topics.length - 1}
            totalTopicsCount={topics.length}
            accentColor={topics.find((t) => t.id === selectedTopic)?.color || '#10B981'}
            onComplete={(res, nextId) => {
              if (res?.completedTopics) {
                setCompletedTopics(res.completedTopics);
              } else {
                setCompletedTopics((prev) => (prev.includes(String(selectedTopic)) ? prev : [...prev, String(selectedTopic)]));
              }
              if (nextId) {
                setSelectedTopic(nextId);
              }
            }}
          />
        )}
      </ScrollView>
    </View>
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
    justifyContent: 'center',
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: moderateScale(42),
    height: moderateScale(42),
    borderRadius: moderateScale(21),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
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
    fontSize: moderateScale(11),
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: moderateScale(20),
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(12),
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 3,
    textAlign: 'center',
  },
  headerSpacer: {
    width: moderateScale(42),
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingBottom: moderateScale(30),
  },
  topicsWrapper: {
    marginTop: moderateScale(14),
  },
  selectorHeading: {
    color: '#64748B',
    fontSize: moderateScale(12),
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(8),
  },
  topicsScroll: {
    paddingHorizontal: moderateScale(12),
    paddingBottom: moderateScale(6),
  },
  topicChip: {
    marginHorizontal: moderateScale(4),
    borderRadius: moderateScale(20),
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  topicChipActive: {
    borderColor: 'transparent',
    transform: [{ scale: 1.03 }],
  },
  topicChipGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(9),
    borderRadius: moderateScale(20),
  },
  chipEmoji: {
    fontSize: moderateScale(16),
    marginRight: moderateScale(6),
  },
  chipText: {
    color: '#475569',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  contentCard: {
    marginHorizontal: moderateScale(14),
    marginTop: moderateScale(10),
  },
  sectionHeader: {
    backgroundColor: '#FFFFFF',
    padding: moderateScale(16),
    borderRadius: moderateScale(18),
    marginBottom: moderateScale(12),
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  sectionTitle: {
    fontSize: moderateScale(16.5),
    fontWeight: '800',
    color: '#0F766E',
    marginBottom: moderateScale(4),
  },
  sectionDesc: {
    fontSize: moderateScale(12.5),
    color: '#475569',
    lineHeight: moderateScale(18),
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(16),
    padding: moderateScale(14),
    marginBottom: moderateScale(10),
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
    marginBottom: moderateScale(8),
  },
  itemEmoji: {
    fontSize: moderateScale(24),
    marginRight: moderateScale(10),
  },
  itemName: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#1E293B',
  },
  itemSubtitle: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    marginTop: 2,
  },
  organPathway: {
    fontSize: moderateScale(11.5),
    fontWeight: '600',
    marginTop: 2,
  },
  itemDesc: {
    fontSize: moderateScale(12.5),
    color: '#475569',
    lineHeight: moderateScale(18),
    marginTop: moderateScale(4),
  },
  factBox: {
    backgroundColor: '#F0FDFA',
    padding: moderateScale(10),
    borderRadius: moderateScale(10),
    marginTop: moderateScale(10),
    borderWidth: 1,
    borderColor: '#CCFBF1',
  },
  factText: {
    fontSize: moderateScale(12),
    color: '#0F766E',
    lineHeight: moderateScale(17),
    fontWeight: '600',
  },
  exampleBox: {
    backgroundColor: '#FFFBEB',
    padding: moderateScale(9),
    borderRadius: moderateScale(10),
    marginTop: moderateScale(8),
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  exampleText: {
    fontSize: moderateScale(12),
    color: '#92400E',
    fontWeight: '600',
  },
  systemDetailList: {
    marginTop: moderateScale(6),
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: moderateScale(5),
  },
  bulletDot: {
    fontSize: moderateScale(14),
    color: '#EF4444',
    marginRight: moderateScale(6),
    lineHeight: moderateScale(18),
  },
  bulletText: {
    flex: 1,
    fontSize: moderateScale(12),
    color: '#334155',
    lineHeight: moderateScale(18),
  },
  materialsBox: {
    backgroundColor: '#EEF2FF',
    padding: moderateScale(10),
    borderRadius: moderateScale(10),
    marginTop: moderateScale(8),
    borderWidth: 1,
    borderColor: '#E0E7FF',
  },
  materialsTitle: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#4338CA',
    marginBottom: moderateScale(2),
  },
  materialsText: {
    fontSize: moderateScale(12),
    color: '#3730A3',
    lineHeight: moderateScale(16),
  },
  expandedContent: {
    marginTop: moderateScale(10),
    paddingTop: moderateScale(10),
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  stepTitle: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: moderateScale(4),
  },
  tapToRevealText: {
    fontSize: moderateScale(11.5),
    color: '#0D9488',
    fontWeight: '700',
    marginTop: moderateScale(8),
    textAlign: 'center',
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

export default Class4ScienceScreen;