// src/screens/nursery/shapes/ShapesScreen.jsx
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
import Svg, { Circle, Rect, Polygon, Path, Ellipse, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../../utils/SoundHelper';
import safeStorage from '../../../utils/storage';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { FadeSlideIn, AnimatedPressable } from '../../../components/AnimatedUI';

const STORAGE_KEY = '@kahaniland_shapes_progress';
const MONKEY_MASCOT = require('../../../assets/redesign/hero_class1_monkey.png');

const ShapeVectorGlyph = memo(({ item, size = 44 }) => {
  const key = `${item.id || ''} ${item.icon || ''} ${item.name || ''}`.toLowerCase();
  const gradId = `shapeGrad_${item.id || 'default'}`;

  const renderShape = () => {
    if (key.includes('triangle')) {
      return <Polygon points="50,12 88,84 12,84" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />;
    }
    if (key.includes('square')) {
      return <Rect x="16" y="16" width="68" height="68" rx="10" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="4" />;
    }
    if (key.includes('rectangle')) {
      return <Rect x="10" y="24" width="80" height="52" rx="10" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="4" />;
    }
    if (key.includes('oval') || key.includes('ellipse')) {
      return <Ellipse cx="50" cy="50" rx="38" ry="26" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="4" />;
    }
    if (key.includes('diamond') || key.includes('rhombus')) {
      return <Polygon points="50,10 86,50 50,90 14,50" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />;
    }
    if (key.includes('star')) {
      return <Polygon points="50,10 61,36 89,38 67,56 74,84 50,69 26,84 33,56 11,38 39,36" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />;
    }
    if (key.includes('heart')) {
      return <Path d="M50 84 C50 84 14 60 14 35 C14 21 25 13 36 13 C43 13 48 18 50 23 C52 18 57 13 64 13 C75 13 86 21 86 35 C86 60 50 84 50 84 Z" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />;
    }
    if (key.includes('pentagon')) {
      return <Polygon points="50,10 88,38 74,84 26,84 12,38" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />;
    }
    if (key.includes('hexagon')) {
      return <Polygon points="50,10 85,30 85,70 50,90 15,70 15,30" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />;
    }
    if (key.includes('circle') || key.includes('sphere')) {
      return <Circle cx="50" cy="50" r="36" fill={`url(#${gradId})`} stroke="#FFFFFF" strokeWidth="4" />;
    }
    return null;
  };

  const glyph = renderShape();
  if (!glyph) {
    return <Text style={{ fontSize: Math.round(size * 0.78), includeFontPadding: false }}>{item.emoji}</Text>;
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <SvgGrad id={gradId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <Stop offset="45%" stopColor={item.color || '#FF4757'} stopOpacity="0.95" />
          <Stop offset="100%" stopColor="rgba(0,0,0,0.22)" stopOpacity="0.95" />
        </SvgGrad>
      </Defs>
      {glyph}
    </Svg>
  );
});

const GridSeparator = () => <View style={styles.gridSeparator} />;

// ========== NURSERY SHAPES DATA (52 COMPREHENSIVE SHAPES) ==========
const SHAPES = [
  {
    id: 'circle',
    name: 'Circle',
    icon: 'circle',
    color: '#FF4757',
    emoji: '⭕',
    properties: 'Round with no corners',
    examples: ['Clock', 'Wheel', 'Ball', 'Coin'],
    funFact: 'A circle has no beginning and no end! ♾️',
    quote: 'Round and round, never bound!',
  },
  {
    id: 'red_circle',
    name: 'Red Circle',
    icon: 'circle',
    color: '#FF3838',
    emoji: '🔴',
    properties: 'Bright round red disk',
    examples: ['Red Button', 'Tomato Slice', 'Traffic Light', 'Red Balloon'],
    funFact: 'Red circles help us stop safely at crossings! 🛑',
    quote: 'Bright red circle shining bright!',
  },
  {
    id: 'blue_circle',
    name: 'Blue Circle',
    icon: 'circle',
    color: '#1E90FF',
    emoji: '🔵',
    properties: 'Round cool blue disk',
    examples: ['Blue Marble', 'Water Bubble', 'Blue Token', 'Planet Earth'],
    funFact: 'Blue circles look just like beautiful blue marbles! 🌍',
    quote: 'Cool blue circle rolling free!',
  },
  {
    id: 'green_circle',
    name: 'Green Circle',
    icon: 'circle',
    color: '#2ED573',
    emoji: '🟢',
    properties: 'Fresh round green circle',
    examples: ['Go Signal', 'Green Pea', 'Lime Slice', 'Green Button'],
    funFact: 'Green circles mean it is safe to go! 🟢',
    quote: 'Green circle says ready and go!',
  },
  {
    id: 'yellow_circle',
    name: 'Yellow Circle',
    icon: 'circle',
    color: '#FFA502',
    emoji: '🟡',
    properties: 'Sunny round yellow circle',
    examples: ['Golden Coin', 'Happy Face', 'Sun Disk', 'Lemon Slice'],
    funFact: 'Yellow circles shine warm like the morning sun! ☀️',
    quote: 'Sunny yellow rolling with a smile!',
  },
  {
    id: 'square',
    name: 'Square',
    icon: 'crop-square',
    color: '#10AC84',
    emoji: '🟦',
    properties: '4 equal sides & 4 corners',
    examples: ['Dice', 'Window', 'Chess Board', 'Box'],
    funFact: 'All 4 sides of a square are exactly equal! 🧩',
    quote: 'Four sides all the same!',
  },
  {
    id: 'orange_square',
    name: 'Orange Square',
    icon: 'crop-square',
    color: '#FF7F50',
    emoji: '🟧',
    properties: '4 equal orange sides',
    examples: ['Toy Block', 'Square Biscuit', 'Origami Paper', 'Sticky Note'],
    funFact: 'Origami folding paper is always a square! 🟧',
    quote: 'Bright orange block for building tall!',
  },
  {
    id: 'green_square',
    name: 'Green Square',
    icon: 'crop-square',
    color: '#20BF6B',
    emoji: '🟩',
    properties: 'Fresh square tile',
    examples: ['Floor Tile', 'Garden Patch', 'Green Block', 'Puzzle Piece'],
    funFact: 'Square tiles fit together without any gaps! 🟩',
    quote: 'Cozy green square on the floor!',
  },
  {
    id: 'purple_square',
    name: 'Purple Square',
    icon: 'crop-square',
    color: '#8854D0',
    emoji: '🟪',
    properties: 'Royal square block',
    examples: ['Gift Box Top', 'Square Cushion', 'Alphabet Block', 'Jewelry Box'],
    funFact: 'Square boxes stack neatly on top of each other! 📦',
    quote: 'Four equal sides of purple pride!',
  },
  {
    id: 'triangle',
    name: 'Triangle',
    icon: 'change-history',
    color: '#2E86DE',
    emoji: '🔺',
    properties: '3 sides & 3 sharp corners',
    examples: ['Pizza Slice', 'Party Hat', 'Tent', 'Roof'],
    funFact: 'Triangles are the strongest building shape! 🏗️',
    quote: 'Three sides make me strong!',
  },
  {
    id: 'down_triangle',
    name: 'Down Triangle',
    icon: 'details',
    color: '#EB4D4B',
    emoji: '🔻',
    properties: '3 sides pointing downward',
    examples: ['Yield Sign', 'Pennant Flag', 'Arrow Tip', 'Funnel'],
    funFact: 'Point downward triangles guide the way down slides! 🔻',
    quote: 'Pointy point pointing below!',
  },
  {
    id: 'rectangle',
    name: 'Rectangle',
    icon: 'crop-5-4',
    color: '#00CEC9',
    emoji: '📐',
    properties: '4 sides, opposite sides equal',
    examples: ['Door', 'Book', 'Phone', 'Blackboard'],
    funFact: 'A rectangle is like a stretched out square! 📱',
    quote: 'Long and tall like a magic door!',
  },
  {
    id: 'star',
    name: 'Star',
    icon: 'star',
    color: '#FFA502',
    emoji: '⭐',
    properties: '5 pointy twinkling arms',
    examples: ['Night Sky', 'Starfish', 'Magic Wand', 'Star Fruit'],
    funFact: 'Stars twinkle high in the magical night sky! ✨',
    quote: 'Shining bright in the night!',
  },
  {
    id: 'glowing_star',
    name: 'Glowing Star',
    icon: 'star',
    color: '#FFD32A',
    emoji: '🌟',
    properties: 'Twinkling golden star with rays',
    examples: ['Super Star', 'Tree Topper', 'Good Job Badge', 'Starlight'],
    funFact: 'Teachers give glowing stars for wonderful work! 🌟',
    quote: 'Twinkling bright with extra light!',
  },
  {
    id: 'sparkles',
    name: 'Sparkle Star',
    icon: 'auto-awesome',
    color: '#FF9FF3',
    emoji: '✨',
    properties: 'Four-point glittering star',
    examples: ['Magic Dust', 'Diamond Glint', 'Fairy Wand', 'Clean Glass'],
    funFact: 'Sparkles shine when clean sunlight hits water! ✨',
    quote: 'Sparkle, shimmer, and shine!',
  },
  {
    id: 'heart',
    name: 'Heart',
    icon: 'favorite',
    color: '#FF6B8B',
    emoji: '❤️',
    properties: 'Curvy sweet love shape',
    examples: ['Heart Shape', 'Balloon', 'Love Card', 'Strawberry'],
    funFact: 'Hearts represent love, hugs, and kindness! 💝',
    quote: 'Big hugs and happy smiles!',
  },
  {
    id: 'oval',
    name: 'Oval',
    icon: 'circle',
    color: '#FF7F50',
    emoji: '🥚',
    properties: 'Curved like a smooth egg',
    examples: ['Egg', 'Watermelon', 'Mirror', 'Rugby Ball'],
    funFact: 'An oval is a friendly stretched circle! 🥚',
    quote: 'Egg-citing and smooth all around!',
  },
  {
    id: 'diamond',
    name: 'Diamond',
    icon: 'diamond',
    color: '#6C5CE7',
    emoji: '💎',
    properties: '4 pointy sides, shiny rhombus',
    examples: ['Flying Kite', 'Diamond Gem', 'Playing Card', 'Road Sign'],
    funFact: 'Kites dance like diamonds in the windy sky! 🪁',
    quote: 'Shining bright in the sky!',
  },
  {
    id: 'rhombus',
    name: 'Rhombus',
    icon: 'diamond',
    color: '#0984E3',
    emoji: '🔷',
    properties: 'Slanted four-sided diamond shape',
    examples: ['Mosaic Tile', 'Argyle Pattern', 'Highway Marker', 'Patch'],
    funFact: 'A diamond shape is also called a rhombus! 🔷',
    quote: 'Balanced on one sharp point!',
  },
  {
    id: 'small_diamond',
    name: 'Small Diamond',
    icon: 'diamond',
    color: '#48DBFB',
    emoji: '🔹',
    properties: 'Tiny neat diamond facet',
    examples: ['Necklace Bead', 'Tile Pattern', 'Border Dot', 'Crystal'],
    funFact: 'Small diamonds make pretty borders on cards! 🔹',
    quote: 'Little blue diamond shining neat!',
  },
  {
    id: 'crescent',
    name: 'Crescent',
    icon: 'nightlight-round',
    color: '#F368E0',
    emoji: '🌙',
    properties: 'Curved half-moon sliver',
    examples: ['Night Moon', 'Banana Curve', 'Hammock', 'Croissant'],
    funFact: 'The moon smiles as a cute crescent at night! 🌙',
    quote: 'Sweet smiles in the starry sky!',
  },
  {
    id: 'semicircle',
    name: 'Semi-Circle',
    icon: 'pie-chart',
    color: '#FF9F43',
    emoji: '🥣',
    properties: 'Half of a round circle',
    examples: ['Rainbow Arc', 'Melon Slice', 'Igloo', 'Hand Fan'],
    funFact: 'Cut a circle right in half to get two semi-circles! 🌈',
    quote: 'Like a smiling rainbow arc!',
  },
  {
    id: 'pentagon',
    name: 'Pentagon',
    icon: 'crop-5-4',
    color: '#8854D0',
    emoji: '⬟',
    properties: '5 straight sides & 5 corners',
    examples: ['House Roof', 'School Sign', 'Okra Slice', 'Star Center'],
    funFact: 'A pentagon has 5 sides just like your 5 fingers! 🖐️',
    quote: 'Five sides counting up to five!',
  },
  {
    id: 'hexagon',
    name: 'Hexagon',
    icon: 'crop-square',
    color: '#0984E3',
    emoji: '⬢',
    properties: '6 equal sides & 6 corners',
    examples: ['Beehive', 'Snowflake', 'Bolt Nut', 'Floor Tile'],
    funFact: 'Busy honeybees build their cozy hives in hexagons! 🐝',
    quote: 'Six sides like sweet honeycomb!',
  },
  {
    id: 'heptagon',
    name: 'Heptagon',
    icon: 'polygon',
    color: '#20BF6B',
    emoji: '🛑',
    properties: '7 straight sides & 7 corners',
    examples: ['Coins', 'Pill Box', 'Badge', 'Magic Star Base'],
    funFact: 'Heptagons have 7 sides, just like 7 days in a week! 📅',
    quote: 'Seven lucky sides all joined together!',
  },
  {
    id: 'octagon',
    name: 'Octagon',
    icon: 'stop',
    color: '#EB3B5A',
    emoji: '🛑',
    properties: '8 straight sides & 8 corners',
    examples: ['Stop Sign', 'Clock Face', 'Gazebo Roof', 'Umbrella Top'],
    funFact: 'Octagons have 8 sides just like an octopus has 8 arms! 🐙',
    quote: 'Eight sides stop and see!',
  },
  {
    id: 'cross',
    name: 'Cross',
    icon: 'add',
    color: '#EB4D4B',
    emoji: '➕',
    properties: '4 equal arms crossing over',
    examples: ['First Aid Sign', 'Kite Frame', 'Windmill', 'Sparkle'],
    funFact: 'The red cross is a universal sign of safety and help! 🏥',
    quote: 'Crossing arms to lend a hand!',
  },
  {
    id: 'cross_mark',
    name: 'Multiplication Cross',
    icon: 'close',
    color: '#EA2027',
    emoji: '✖️',
    properties: 'Diagonal cross with 4 arms',
    examples: ['Windmill Blades', 'Crossing Sticks', 'Treasure Mark', 'Star Corner'],
    funFact: 'X marks the spot on pirate treasure maps! 🏴‍☠️',
    quote: 'Cross your fingers for good luck!',
  },
  {
    id: 'cloud',
    name: 'Cloud',
    icon: 'cloud',
    color: '#48DBFB',
    emoji: '☁️',
    properties: 'Fluffy curvy puffy shape',
    examples: ['Cotton Cloud', 'Puffy Sheep', 'Soap Bubble', 'Popcorn'],
    funFact: 'Clouds float high and bring cooling rain showers! 🌧️',
    quote: 'Puffy, soft, and floating free!',
  },
  {
    id: 'arrow_right',
    name: 'Arrow Right',
    icon: 'navigation',
    color: '#45AAF2',
    emoji: '➡️',
    properties: 'Pointy shape pointing right',
    examples: ['Street Sign', 'Next Page', 'Running Path', 'Train Pointer'],
    funFact: 'Right arrows tell us which way to move forward! ➡️',
    quote: 'Go right, into the adventure!',
  },
  {
    id: 'arrow_left',
    name: 'Arrow Left',
    icon: 'navigation',
    color: '#2D98DA',
    emoji: '⬅️',
    properties: 'Pointy shape pointing left',
    examples: ['Back Button', 'Turn Left Sign', 'Return Track', 'Entrance'],
    funFact: 'Left arrows show how to step backward safely! ⬅️',
    quote: 'Turn left to see the flower garden!',
  },
  {
    id: 'arrow_up',
    name: 'Arrow Up',
    icon: 'navigation',
    color: '#26DE81',
    emoji: '⬆️',
    properties: 'Pointy shape pointing upward',
    examples: ['Elevator Up', 'Climb Mountain', 'Rocket Launch', 'High Shelf'],
    funFact: 'Up arrows point straight to the twinkling stars! 🚀',
    quote: 'Up, up, up into the sky!',
  },
  {
    id: 'arrow_down',
    name: 'Arrow Down',
    icon: 'navigation',
    color: '#FD9644',
    emoji: '⬇️',
    properties: 'Pointy shape pointing downward',
    examples: ['Slide Down', 'Elevator Down', 'Dig Ground', 'Steps Down'],
    funFact: 'Down arrows guide rain falling to water flowers! 🌧️',
    quote: 'Down the slide with a cheerful wee!',
  },
  {
    id: 'ring',
    name: 'Ring',
    icon: 'radio-button-unchecked',
    color: '#FD9644',
    emoji: '🍩',
    properties: 'Round circle with a hole inside',
    examples: ['Donut', 'Lifebuoy', 'Key Ring', 'Hula Hoop'],
    funFact: 'Hula hoops are giant rings you can spin around your waist! 🎯',
    quote: 'A circle with a window in the middle!',
  },
  {
    id: 'cylinder',
    name: 'Cylinder',
    icon: 'view-column',
    color: '#26DE81',
    emoji: '🥫',
    properties: 'Round tube with circular ends',
    examples: ['Soup Can', 'Drinking Glass', 'Drum', 'Battery'],
    funFact: 'Cylinders can roll smoothly on the ground! 🥁',
    quote: 'Tall and round, rolling along!',
  },
  {
    id: 'cube',
    name: 'Cube',
    icon: 'dashboard',
    color: '#778CA3',
    emoji: '🎲',
    properties: '3D box shape with 6 square faces',
    examples: ['Toy Block', 'Ice Cube', 'Dice', 'Gift Box'],
    funFact: 'Every face of a cube is a perfect square! 📦',
    quote: 'Stack them high up to the sky!',
  },
  {
    id: 'sphere',
    name: 'Sphere',
    icon: 'sports-baseball',
    color: '#FC5C65',
    emoji: '⚽',
    properties: 'Perfectly round 3D ball',
    examples: ['Football', 'Planet Earth', 'Marble', 'Orange'],
    funFact: 'Our planet Earth is a giant sphere floating in space! 🌍',
    quote: 'Bounce, roll, and spin all day!',
  },
  {
    id: 'cone',
    name: 'Cone',
    icon: 'change-history',
    color: '#FA8231',
    emoji: '🍦',
    properties: 'Round base going to a pointy tip',
    examples: ['Ice Cream Cone', 'Traffic Cone', 'Birthday Hat', 'Funnel'],
    funFact: 'Turn a cone upside down and you have a yummy ice cream cone! 🍨',
    quote: 'Pointy top and yummy base!',
  },
  {
    id: 'trapezoid',
    name: 'Trapezoid',
    icon: 'crop-landscape',
    color: '#A55EEA',
    emoji: '🪜',
    properties: '4 sides with two parallel edges',
    examples: ['Flower Pot', 'Lamp Shade', 'Popcorn Tub', 'Handbag'],
    funFact: 'Flower pots are often shaped like cozy trapezoids! 🪴',
    quote: 'Wide on one side, cozy on top!',
  },
  {
    id: 'parallelogram',
    name: 'Parallelogram',
    icon: 'filter-frames',
    color: '#3867D6',
    emoji: '▰',
    properties: 'Slanted rectangle with opposite sides parallel',
    examples: ['Eraser Edge', 'Slanted Tile', 'Roof Side', 'Slide'],
    funFact: 'It looks like a rectangle leaning in the wind! 🍃',
    quote: 'Leaning forward ready to race!',
  },
  {
    id: 'teardrop',
    name: 'Teardrop',
    icon: 'water-drop',
    color: '#00D2D3',
    emoji: '💧',
    properties: 'Curved bottom with pointy tip',
    examples: ['Raindrop', 'Water Droplet', 'Dew Drop', 'Leaf Base'],
    funFact: 'Rain falls from sky in gentle teardrop shapes! 🌧️',
    quote: 'Drip drop, sparkling bright!',
  },
  {
    id: 'spiral',
    name: 'Spiral',
    icon: 'replay',
    color: '#8395A7',
    emoji: '🌀',
    properties: 'Curving line winding around a center',
    examples: ['Snail Shell', 'Lollipop', 'Spring', 'Seashell'],
    funFact: 'Snails carry pretty spiral shells on their backs! 🐌',
    quote: 'Swirl and twirl all around!',
  },
  {
    id: 'flower',
    name: 'Flower Shape',
    icon: 'local-florist',
    color: '#FF6F91',
    emoji: '🌸',
    properties: 'Curved petals blooming outward',
    examples: ['Daisy Flower', 'Cookie Shape', 'Pinwheel', 'Garden Blossom'],
    funFact: 'Flowers bring sweet fragrance and joy to gardens! 🌷',
    quote: 'Petals dancing in the sunshine!',
  },
  {
    id: 'sunburst',
    name: 'Sunburst',
    icon: 'wb-sunny',
    color: '#F9CA24',
    emoji: '☀️',
    properties: 'Bright round center with pointy rays',
    examples: ['Morning Sun', 'Sunflower', 'Shining Star', 'Golden Medal'],
    funFact: 'The sun warms the Earth and helps plants grow big and strong! 🌻',
    quote: 'Shining warm rays of light!',
  },
  {
    id: 'clover',
    name: 'Clover',
    icon: 'eco',
    color: '#10AC84',
    emoji: '☘️',
    properties: 'Three or four curved rounded lobes',
    examples: ['Green Clover', 'Lucky Charm', 'Garden Leaf', 'Tree Canopy'],
    funFact: 'Finding a four-leaf clover is thought to bring good luck! 🍀',
    quote: 'Little leaves of green delight!',
  },
  {
    id: 'shield',
    name: 'Shield',
    icon: 'security',
    color: '#4B7BEC',
    emoji: '🛡️',
    properties: 'Curved badge with pointy bottom',
    examples: ['Hero Badge', 'Knight Shield', 'Safety Crest', 'Coat of Arms'],
    funFact: 'Heroes and firefighters wear shield badges of courage! 🦸',
    quote: 'Safe and strong, keeping us safe!',
  },
  {
    id: 'pie_slice',
    name: 'Pie Slice',
    icon: 'pie-chart',
    color: '#FF6348',
    emoji: '🥧',
    properties: 'Sector of a circle like a slice of pie',
    examples: ['Apple Pie', 'Cake Slice', 'Watermelon Wedge', 'Cheese Wedge'],
    funFact: 'Cut a round pie into friendly slices to share with friends! 🍰',
    quote: 'Yummy slice to share with you!',
  },
  {
    id: 'zigzag',
    name: 'Zigzag',
    icon: 'timeline',
    color: '#FF9F1A',
    emoji: '⚡',
    properties: 'Sharp jagged alternating angles',
    examples: ['Lightning Bolt', 'Mountain Peak', 'Saw Edge', 'Zipper'],
    funFact: 'Lightning flashes in a bright zigzag across the sky! ⚡',
    quote: 'Zip and zap across the page!',
  },
  {
    id: 'ribbon_heart',
    name: 'Ribbon Heart',
    icon: 'favorite',
    color: '#FD79A8',
    emoji: '💝',
    properties: 'Sweet heart tied with a ribbon bow',
    examples: ['Gift Box', 'Birthday Card', 'Love Note', 'Chocolate Box'],
    funFact: 'Ribbon hearts show sharing and caring gifts with friends! 🎁',
    quote: 'A special sweet gift of love!',
  },
  {
    id: 'diamond_dot',
    name: 'Diamond with Dot',
    icon: 'diamond',
    color: '#00CEC9',
    emoji: '💠',
    properties: 'Diamond shape with cute circle inside',
    examples: ['Flower Gem', 'Pattern Tile', 'Patchwork Quilts', 'Badge'],
    funFact: 'Traditional tile mosaics use diamond dots to decorate floors! 💠',
    quote: 'Pretty pattern glowing bright!',
  },
  {
    id: 'bell_shape',
    name: 'Bell Shape',
    icon: 'notifications',
    color: '#F1C40F',
    emoji: '🔔',
    properties: 'Curved top with flare at bottom',
    examples: ['School Bell', 'Flower Bell', 'Wind Chime', 'Bicycle Bell'],
    funFact: 'School bells ring cheerful tunes to call recess time! 🔔',
    quote: 'Ding dong bell, ringing clear!',
  },
  {
    id: 'crescent_star',
    name: 'Crescent with Star',
    icon: 'nightlight-round',
    color: '#A29BFE',
    emoji: '☪️',
    properties: 'Curved crescent cuddling a shiny star',
    examples: ['Night Sky Scene', 'Flag Symbol', 'Fairy Tale Sky', 'Mobile'],
    funFact: 'The moon and star are bedtime best friends in the sky! 🌙',
    quote: 'Goodnight stars, sweet dreams tonight!',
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

            {/* Spotlight Target Card (for locked shapes) */}
            {targetItem ? (
              <View style={styles.alertSpotlightCard}>
                <View style={styles.alertSpotlightHeader}>
                  <View style={styles.alertSpotlightBadgePill}>
                    <Text style={styles.alertSpotlightBadge}>🎯 PEHLE YEH SHAPE SIKHO</Text>
                  </View>
                </View>

                <View style={styles.alertSpotlightContent}>
                  <View
                    style={[
                      styles.alertSpotlightCircle,
                      { backgroundColor: targetItem.color || '#FF7F50' },
                    ]}
                  >
                    <Text style={styles.alertSpotlightEmoji}>{targetItem.emoji || '📐'}</Text>
                  </View>

                  <View style={styles.alertSpotlightDetails}>
                    <Text style={styles.alertSpotlightWord}>{targetItem.name}</Text>
                    {targetItem.properties ? (
                      <Text style={styles.alertSpotlightHindi}>{targetItem.properties}</Text>
                    ) : targetItem.examples ? (
                      <Text style={styles.alertSpotlightHindi}>
                        {targetItem.examples.slice(0, 2).join(' • ')}
                      </Text>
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
const CompletionCard = ({ learnedShapes, totalShapes, onReset, onExit, speakShape }) => {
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
        <Text style={styles.completionTitle}>Shapes Mastered!</Text>
        <Text style={styles.completionSubtitle}>
          You learned all {totalShapes} awesome shapes!
        </Text>

        <View style={styles.completionStats}>
          <View style={styles.completionStat}>
            <Text style={styles.completionStatNumber}>{learnedShapes.length}</Text>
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

        <View style={styles.completionShapesGrid}>
          {SHAPES.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.completionShapeItem, { backgroundColor: item.color }]}
              onPress={() => speakShape(item)}
              activeOpacity={0.75}
            >
              <Text style={styles.completionShapeEmoji}>{item.emoji}</Text>
              <Text style={styles.completionShapeText}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.completionButtonsRow}>
          <TouchableOpacity
            style={styles.completionActionBtn}
            onReset={onReset}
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

// ========== INTERACTIVE SHAPE CARD ==========
const InteractiveShapeCard = memo(
  ({ item, index, onPress, onSpeak, isSelected, isCompleted, isNextTarget, cardWidth, cardHeight }) => {
    const floatAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const nameFontSize = Math.max(12.5, Math.round(cardWidth * 0.14));
    const glyphSize = Math.round(cardWidth * 0.44);
    const examplesFontSize = Math.max(8.5, Math.round(cardWidth * 0.082));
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
              styles.shapeCardContainer,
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

            {/* Glossy Shape Vector + Emoji */}
            <View style={styles.shapeShowcaseRow}>
              <ShapeVectorGlyph item={item} size={glyphSize} />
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

            {/* Examples White Pill */}
            <View style={styles.wordPill}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={[styles.cardExamples, { color: '#1E293B', fontSize: examplesFontSize }]}
              >
                {item.examples.slice(0, 2).join(' • ')}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
);

// ========== SHAPE POPUP MODAL ==========
const ShapeDetailModal = memo(({ visible, item, isRead, onClose, onSpeak, onPrevious, onNext, isLast }) => {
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
                {isRead ? '✅ Read & Saved!' : '📐 Shape Time!'}
              </Text>
            </View>

            <View style={styles.modalShapeCircle}>
              <Text style={styles.modalEmoji}>{item.emoji}</Text>
            </View>

            <Text style={styles.modalTitle}>{item.name}</Text>
            <Text style={styles.modalProperties}>{item.properties}</Text>

            {/* Examples Grid */}
            <View style={styles.modalExamplesGrid}>
              {item.examples.map((ex, i) => (
                <View key={i} style={styles.modalExampleChip}>
                  <Text style={styles.modalExampleChipText}>{ex}</Text>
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
                <Text style={styles.modalHearButtonText}>Listen</Text>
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

// ========== MAIN SHAPES SCREEN ==========
const ShapesScreen = ({ navigation }) => {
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
  const [learnedShapes, setLearnedShapes] = useState([]);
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

  const speakShape = useCallback(
    item => {
      if (!item) return;
      stopAllSpeech();
      if (SoundHelper.speakShape) {
        SoundHelper.speakShape(item, voiceLang);
      } else {
        speakText(`${item.name} shape! ${item.properties}. Like a ${item.examples.slice(0, 2).join(' and ')}!`);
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
            const savedLearned = Array.isArray(data.learnedShapes) ? data.learnedShapes : [];
            const savedIndex = typeof data.currentTargetIndex === 'number' ? data.currentTargetIndex : 0;
            if (savedLearned.length > 0) {
              setLearnedShapes(savedLearned);
            }
            if (savedIndex > 0 && savedIndex < SHAPES.length) {
              setCurrentTargetIndex(savedIndex);
              setSelectedItem(SHAPES[savedIndex]);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load shapes progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const saveProgress = useCallback(
    async (updatedLearned, updatedIndex) => {
      try {
        await safeStorage.setItem(STORAGE_KEY, {
          learnedShapes: updatedLearned,
          currentTargetIndex: updatedIndex,
          lastUpdated: Date.now(),
        });
      } catch (err) {
        console.warn('Failed to save shapes progress:', err);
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

  const currentTarget = SHAPES[currentTargetIndex] || SHAPES[0];

  const handleShapePress = useCallback(
    (item, index) => {
      // Instant card open - Zero delay, all cards unlocked!
      setSelectedItem(item);
      setModalItem(item);
      setModalVisible(true);

      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(15);
        } catch (e) {}
        speakShape(item);
      });

      const updatedLearned = learnedShapes.includes(item.id)
        ? learnedShapes
        : [...learnedShapes, item.id];
      setLearnedShapes(updatedLearned);
      saveProgress(updatedLearned, Math.max(currentTargetIndex, index + 1));
    },
    [learnedShapes, currentTargetIndex, saveProgress, speakShape]
  );

  const handleNextShape = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    const activeItem = modalItem || SHAPES[currentTargetIndex];
    let updatedLearned = learnedShapes;
    if (activeItem && !learnedShapes.includes(activeItem.id)) {
      updatedLearned = [...learnedShapes, activeItem.id];
      setLearnedShapes(updatedLearned);
    }

    const currentIndex = SHAPES.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    if (validCurrentIndex < SHAPES.length - 1) {
      const nextIndex = validCurrentIndex + 1;
      const nextItem = SHAPES[nextIndex];
      const newTargetIndex = Math.max(currentTargetIndex, nextIndex);
      setCurrentTargetIndex(newTargetIndex);
      setSelectedItem(nextItem);
      setModalItem(nextItem);
      Vibration.vibrate(12);

      // Auto mark next shape as read & store
      const nextLearned = updatedLearned.includes(nextItem.id)
        ? updatedLearned
        : [...updatedLearned, nextItem.id];
      setLearnedShapes(nextLearned);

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
          speakShape(nextItem);
        }, 40);
      }
    } else {
      saveProgress(updatedLearned, validCurrentIndex);
      setModalVisible(false);
      if (updatedLearned.length >= SHAPES.length) {
        setIsAllCompleted(true);
        Vibration.vibrate([100, 100, 200]);
        speechTimeoutRef.current = setTimeout(() => {
          speakText(`Yay! You read and stored all ${SHAPES.length} shapes! Super star!`);
        }, 50);
      }
    }
  }, [currentTargetIndex, ensureRowVisible, learnedShapes, modalItem, saveProgress, speakShape, speakText, stopAllSpeech]);

  const handlePreviousShape = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    Vibration.vibrate(10);

    const activeItem = modalItem || SHAPES[currentTargetIndex];
    const currentIndex = SHAPES.findIndex(c => c.id === activeItem?.id);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndex;

    let prevIndex = validCurrentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = SHAPES.length - 1;
    }

    const prevItem = SHAPES[prevIndex];
    setSelectedItem(prevItem);
    setModalItem(prevItem);

    requestAnimationFrame(() => {
      ensureRowVisible(prevIndex);
    });

    if (prevItem) {
      speechTimeoutRef.current = setTimeout(() => {
        speakShape(prevItem);
      }, 40);
    }
  }, [currentTargetIndex, ensureRowVisible, modalItem, speakShape, stopAllSpeech]);

  const handleReset = useCallback(() => {
    Alert.alert(
      '🔄 Reset Progress?',
      'Do you want to reset all read shapes and start fresh?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            stopAllSpeech();
            setLearnedShapes([]);
            setCurrentTargetIndex(0);
            setSelectedItem(null);
            setModalItem(null);
            setModalVisible(false);
            setIsAllCompleted(false);
            try {
              await safeStorage.removeItem(STORAGE_KEY);
            } catch (e) {}
            flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
            speakText('Progress reset! Tap glowing Circle to start reading!');
          },
        },
      ],
    );
  }, [stopAllSpeech, speakText]);

  const renderItem = useCallback(
    ({ item, index }) => {
      const isCompleted = learnedShapes.includes(item.id);
      const isNextTarget = index === currentTargetIndex && !isCompleted;

      return (
        <InteractiveShapeCard
          item={item}
          index={index}
          onPress={handleShapePress}
          onSpeak={speakShape}
          isSelected={selectedItem?.id === item.id}
          isCompleted={isCompleted}
          isNextTarget={isNextTarget}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
        />
      );
    },
    [cardHeight, cardWidth, currentTargetIndex, handleShapePress, speakShape, learnedShapes, selectedItem?.id],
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
            style={[styles.header, { paddingTop: headerPaddingTop,
                minHeight: Math.round(76 * scale),
                paddingHorizontal: horizontalPadding,
                paddingVertical: Math.round(14 * scale),
              },
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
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
                  style={[styles.title, { fontSize: Math.round(21 * scale) , paddingBottom: headerPaddingBottom,}]}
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
                You learned all {SHAPES.length} shapes!
              </Text>
            </View>
          </LinearGradient>
          <CompletionCard
            learnedShapes={learnedShapes}
            totalShapes={SHAPES.length}
            onReset={handleReset}
            onExit={handleBack}
            speakShape={speakShape}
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
                🔷 Nursery Shapes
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
              Explore 52 Colorful Fun Shapes!
            </Text>
          </View>

          {/* Header Stats Strip */}
          <View style={styles.headerStatsRow}>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🔷</Text>
              <Text style={styles.headerStatText}>52 Shapes</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>⭐</Text>
              <Text style={styles.headerStatText}>{learnedShapes.length} Learned</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🎯</Text>
              <Text style={styles.headerStatText}>
                {SHAPES.length - learnedShapes.length} Left
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Kid-Friendly Learning & Storage Progress Banner */}
        <View style={[styles.progressCard, { marginHorizontal: horizontalPadding }]}>
          <View style={styles.progressTopRow}>
            <View style={styles.progressLabelWrap}>
              <Text style={styles.progressHeading}>
                📐 Shapes Read & Stored
              </Text>
              <Text style={styles.progressSubheading}>
                {learnedShapes.length === SHAPES.length
                  ? '🎉 All 52 shapes mastered!'
                  : `${learnedShapes.length} of ${SHAPES.length} read • ${SHAPES.length - learnedShapes.length} remaining`}
              </Text>
            </View>
            <View
              style={[
                styles.percentBadge,
                { backgroundColor: learnedShapes.length === SHAPES.length ? '#2ED573' : '#0984E3' },
              ]}
            >
              <Text style={styles.percentBadgeText}>
                {Math.round((learnedShapes.length / SHAPES.length) * 100)}%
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
                    learnedShapes.length > 0 ? 5 : 0,
                    Math.round((learnedShapes.length / SHAPES.length) * 100),
                  )}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* Shapes Grid with Performance Optimization */}
        <FlatList
          ref={flatListRef}
          data={SHAPES}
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
          extraData={`${learnedShapes.length}-${currentTargetIndex}-${selectedItem?.id || ''}`}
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
            <View style={[styles.shapesFooterBannerWrap, { marginTop: gap + 8 }]}>
              <LinearGradient
                colors={['#E0E7FF', '#F3E8FF', '#FCE7F3']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.shapesFooterBanner}
              >
                <Image
                  source={MONKEY_MASCOT}
                  style={styles.shapesFooterMascot}
                  resizeMode="contain"
                />
                <Text style={styles.shapesFooterStarLeft}>⭐</Text>
                <View style={styles.shapesFooterTextCol}>
                  <Text style={styles.shapesFooterTitle} numberOfLines={1} adjustsFontSizeToFit>
                    <Text style={{ color: '#4F46E5' }}>Learn </Text>
                    <Text style={{ color: '#EF4444' }}>S</Text>
                    <Text style={{ color: '#F97316' }}>h</Text>
                    <Text style={{ color: '#EAB308' }}>a</Text>
                    <Text style={{ color: '#22C55E' }}>p</Text>
                    <Text style={{ color: '#3B82F6' }}>e</Text>
                    <Text style={{ color: '#8B5CF6' }}>s</Text>
                  </Text>
                  <Text style={styles.shapesFooterSubtitle}>with Fun!</Text>
                </View>
                <Text style={styles.shapesFooterIconRight}>🔷</Text>
              </LinearGradient>
            </View>
          }
        />

        {/* POPUP MODAL WITH NEXT BUTTON */}
        <ShapeDetailModal
          visible={modalVisible}
          item={modalItem || SHAPES[currentTargetIndex]}
          isRead={learnedShapes.includes((modalItem || SHAPES[currentTargetIndex])?.id)}
          onClose={handleModalClose}
          onSpeak={speakShape}
          onPrevious={handlePreviousShape}
          onNext={handleNextShape}
          isLast={currentTargetIndex >= SHAPES.length - 1}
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
  shapeCardContainer: {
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
  shapeShowcaseRow: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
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
  cardExamples: {
    fontWeight: '700',
    textAlign: 'center',
  },
  shapesFooterBannerWrap: {
    width: '100%',
    borderRadius: 22,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  shapesFooterBanner: {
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
  shapesFooterMascot: {
    width: 64,
    height: 64,
    marginRight: 4,
  },
  shapesFooterStarLeft: {
    fontSize: 18,
    marginRight: 6,
  },
  shapesFooterTextCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shapesFooterTitle: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  shapesFooterSubtitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#6D28D9',
    textAlign: 'center',
    marginTop: -1,
  },
  shapesFooterIconRight: {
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
  completionShapesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 14,
    gap: 6,
    maxHeight: 180,
  },
  completionShapeItem: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    alignItems: 'center',
    minWidth: 42,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  completionShapeEmoji: {
    fontSize: 14,
  },
  completionShapeText: {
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
  modalShapeCircle: {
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
  modalProperties: {
    fontSize: 13.5,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.92)',
    textAlign: 'center',
    marginBottom: 10,
  },
  modalExamplesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 10,
  },
  modalExampleChip: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  modalExampleChipText: {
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

export default ShapesScreen;