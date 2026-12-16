const SUBJECT_META = {
  english: { name: 'English', emoji: '📚', icon: 'menu-book', color: '#FF6B6B' },
  maths: { name: 'Maths', emoji: '🧮', icon: 'calculate', color: '#4ECDC4' },
  evs: { name: 'EVS', emoji: '🌱', icon: 'eco', color: '#38B97B' },
  science: { name: 'Science', emoji: '🔬', icon: 'science', color: '#45B7D1' },
  social: { name: 'Social Studies', emoji: '🌍', icon: 'public', color: '#F39C5A' },
  hindi: { name: 'Hindi', emoji: '🪷', icon: 'translate', color: '#F2B84B' },
  computer: { name: 'Computer', emoji: '💻', icon: 'computer', color: '#8B6CE8' },
  art: { name: 'Art & Craft', emoji: '🎨', icon: 'palette', color: '#EE72B7' },
  phonics: { name: 'Phonics', emoji: '🔊', icon: 'record-voice-over', color: '#5B8DEF' },
  reading: { name: 'Reading', emoji: '📖', icon: 'auto-stories', color: '#9B70D6' },
  general: { name: 'General Knowledge', emoji: '💡', icon: 'lightbulb', color: '#E09A3E' },
  tracing: { name: 'Dotted Tracing', emoji: '✍️', icon: 'gesture', color: '#6C48DF' },
};

const topic = (title, emoji, explain, activity, remember) => ({
  title,
  emoji,
  explain,
  activity,
  remember,
});

const LEVEL_SUBJECTS = {
  nursery: {
    label: 'Nursery',
    ageGuide: 'Ages 3–4',
    goal: 'Learn through pictures, sounds, movement, and short play.',
    dailyGuide: 'Choose 2 activities. Learn for 10–15 minutes and repeat aloud.',
    subjects: {
      english: [
        topic('A to Z', '🔤', 'Meet capital letters and their picture words.', 'Point to a letter, say its sound, and find the same letter.', 'One letter and one word at a time.'),
        topic('Picture Words', '🍎', 'Connect familiar pictures with simple words.', 'Name five things you see at home.', 'Look, listen, and repeat.'),
      ],
      maths: [
        topic('Numbers 1–10', '🔢', 'Recognise numbers and count real objects.', 'Count ten toys by touching each toy once.', 'The last number tells how many.'),
        topic('Shapes', '🔺', 'Meet circles, squares, and triangles.', 'Find one shape in your room.', 'Shapes are all around us.'),
      ],
      evs: [
        topic('My Body', '🙋', 'Name eyes, ears, nose, hands, and feet.', 'Touch each body part as you say its name.', 'Our body helps us learn and play.'),
        topic('Animals & Plants', '🐘', 'Recognise common animals, fruits, and flowers.', 'Sort picture cards into animals and plants.', 'Living things need care.'),
      ],
      art: [
        topic('Colours', '🌈', 'Recognise red, blue, yellow, and green.', 'Find an object of each colour.', 'Colours make pictures bright.'),
        topic('Finger Art', '🖐️', 'Make safe marks and patterns with fingers.', 'Create dots, lines, and a simple flower.', 'Art can begin with a tiny dot.'),
      ],
      tracing: [],
    },
  },
  lkg: {
    label: 'LKG',
    ageGuide: 'Ages 4–5',
    goal: 'Build letter sounds, number sense, pencil control, and confidence.',
    dailyGuide: 'Listen first, repeat twice, then practise for 15–20 minutes.',
    subjects: {
      english: [
        topic('Capital & Small Letters', 'Aa', 'Match every capital letter with its small letter.', 'Make pairs such as A–a, B–b, and C–c.', 'Letters have capital and small forms.'),
        topic('Two-Letter Words', '📝', 'Blend sounds to read short words.', 'Read: am, an, in, it, on.', 'Say each sound slowly, then blend.'),
      ],
      phonics: [
        topic('Beginning Sounds', '🔊', 'Hear the first sound in a word.', 'Say ball, bat, and bag. What sound starts them?', 'The first sound helps us identify a word.'),
        topic('Rhyming Words', '🎵', 'Words rhyme when their ending sounds match.', 'Say cat, bat, and hat with a steady clap.', 'Listen to the ending sound.'),
      ],
      maths: [
        topic('Numbers 1–50', '🔢', 'Read, count, and arrange numbers up to 50.', 'Put number cards 1 to 10 in order.', 'Count carefully without skipping.'),
        topic('More and Less', '⚖️', 'Compare two groups of objects.', 'Make two toy groups and point to the group with more.', 'More means a bigger group.'),
      ],
      evs: [
        topic('My Family', '👨‍👩‍👧', 'Talk about family members and caring habits.', 'Draw your family and name each person.', 'Families help and care for one another.'),
        topic('Healthy Habits', '🪥', 'Learn simple habits that keep us healthy.', 'Show how to wash hands correctly.', 'Clean hands help stop germs.'),
      ],
      art: [
        topic('Colour & Pattern', '🎨', 'Continue simple colour and shape patterns.', 'Finish: red, blue, red, blue, __.', 'A pattern repeats in an order.'),
      ],
      tracing: [],
    },
  },
  ukg: {
    label: 'UKG',
    ageGuide: 'Ages 5–6',
    goal: 'Prepare for primary school with reading, writing, and basic operations.',
    dailyGuide: 'Read aloud, solve one activity, and trace or write for 20 minutes.',
    subjects: {
      english: [
        topic('CVC Words', '🐱', 'Blend consonant-vowel-consonant words such as cat and sun.', 'Tap once for each sound in c-a-t, then blend.', 'Three sounds can make one short word.'),
        topic('Simple Sentences', '📖', 'Read sentences with a capital letter and full stop.', 'Read: The sun is hot. Then point to the full stop.', 'A sentence shares a complete idea.'),
      ],
      phonics: [
        topic('Vowel Sounds', 'AEIOU', 'Hear short vowel sounds inside words.', 'Sort cat, hen, pig, pot, and sun by vowel.', 'Every English word has a vowel sound.'),
        topic('Word Families', '🏠', 'Read groups such as -at, -an, and -op.', 'Make three -at words.', 'Word families share an ending.'),
      ],
      maths: [
        topic('Numbers 1–100', '💯', 'Read place patterns and count to 100.', 'Count by tens: 10, 20, 30…100.', 'Ten ones make one ten.'),
        topic('Add & Take Away', '➕', 'Join groups to add and remove items to subtract.', 'Use five buttons to solve 3 + 2 and 5 − 1.', 'Add means join; subtract means take away.'),
      ],
      evs: [
        topic('Living & Non-living', '🌱', 'Compare things that grow and need food with things that do not.', 'Sort a plant, stone, dog, and chair.', 'Living things grow and need care.'),
        topic('Our Helpers', '👩‍⚕️', 'Learn how community helpers support us.', 'Match a doctor, teacher, and firefighter to their tools.', 'Every helper has an important job.'),
      ],
      reading: [
        topic('Read a Short Story', '📚', 'Follow characters and events from beginning to end.', 'Tell what happened first, next, and last.', 'Good readers think about the story.'),
      ],
      tracing: [],
    },
  },
  class1: {
    label: 'Class 1',
    ageGuide: 'Foundation Primary',
    goal: 'Strengthen sentence reading, place value, observation, and expression.',
    dailyGuide: 'Study one guided topic and complete its activity in 25 minutes.',
    subjects: {
      english: [
        topic('Naming Words', '🏷️', 'A naming word names a person, place, animal, or thing.', 'Find five naming words in your room.', 'Naming words are also called nouns.'),
        topic('Sentence Building', '🧩', 'Words in the right order make a sentence.', 'Arrange: plays / Ria / outside.', 'Begin with a capital and end with punctuation.'),
      ],
      maths: [
        topic('Place Value to 100', '🔟', 'A two-digit number has tens and ones.', 'Build 34 using 3 groups of ten and 4 ones.', 'The position of a digit gives its value.'),
        topic('Addition & Subtraction', '➕', 'Use objects and number lines to add or subtract.', 'Solve 12 + 5 and explain your jumps.', 'Check subtraction by adding back.'),
      ],
      evs: [
        topic('Plants Around Us', '🌿', 'Plants have roots, stems, leaves, flowers, and fruits.', 'Observe a plant and name three parts.', 'Plants need air, water, and sunlight.'),
        topic('Food & Shelter', '🏠', 'People and animals need food and safe shelter.', 'Match three animals to their homes.', 'Needs help living things stay safe and healthy.'),
      ],
      science: [
        topic('Plants & Animals', '🌱', 'Plants give us fresh air and animals are our nature friends.', 'Water a small plant and observe its green leaves.', 'Plants and animals need our love and care.'),
        topic('Our Body & Senses', '👀', 'We have 5 senses: sight, hearing, smell, taste, and touch.', 'Point to your eyes, ears, nose, tongue, and hands.', 'Our 5 senses help us explore the beautiful world.'),
      ],
      social: [
        topic('Our Sweet Family', '👨‍👩‍👧', 'Families love, share, and take care of one another.', 'Say three nice things about your parents and siblings.', 'Helping each other makes a happy home.'),
        topic('Our Community Helpers', '👮', 'Doctors, teachers, drivers, and cleaners help our community.', 'Say thank you to a helper you meet today.', 'Every helper does important work for all of us.'),
      ],
      hindi: [
        topic('स्वर और व्यंजन', 'अ', 'हिंदी वर्णमाला के स्वर और व्यंजन पहचानें।', 'पाँच स्वर बोलें और लिखें।', 'अक्षर मिलकर शब्द बनाते हैं।'),
        topic('सरल शब्द', 'कमल', 'चित्र देखकर छोटे शब्द पढ़ें।', 'कमल, घर और फल बोलें व लिखें।', 'शब्द को धीरे-धीरे पढ़ें।'),
      ],
      computer: [
        topic('Computer Parts', '🖥️', 'Monitor, keyboard, mouse, and CPU work together.', 'Point to each part and say what it does.', 'Use computer equipment gently.'),
      ],
      art: [
        topic('Lines & Shapes', '✏️', 'Lines and shapes are the building blocks of drawing.', 'Use a circle and triangle to draw a fish.', 'Complex pictures begin with simple shapes.'),
      ],
      tracing: [],
    },
  },
  class2: {
    label: 'Class 2',
    ageGuide: 'Primary Level 2',
    goal: 'Develop paragraph reading, operations, environmental awareness, and skills.',
    dailyGuide: 'Read the explanation, do the activity, and say the remember point aloud.',
    subjects: {
      english: [
        topic('Pronouns', '👤', 'Pronouns replace naming words: he, she, it, we, and they.', 'Replace Rani in: Rani is reading.', 'Pronouns stop repeated naming words.'),
        topic('Picture Composition', '🖼️', 'Observe a picture and write connected sentences.', 'Describe who, where, and what is happening.', 'Use details in a clear order.'),
      ],
      maths: [
        topic('Place Value to 1000', '💯', 'Three-digit numbers have hundreds, tens, and ones.', 'Expand 426 as 400 + 20 + 6.', 'Read each place from left to right.'),
        topic('Multiplication', '✖️', 'Multiplication is repeated addition of equal groups.', 'Make 3 groups of 4 counters.', '3 × 4 means three equal groups of four.'),
      ],
      science: [
        topic('Plants & Animals', '🌳', 'Living things have habitats and life needs.', 'Compare the needs of a tree and a bird.', 'A habitat provides food, water, and shelter.'),
        topic('Our Body', '🫁', 'Body parts work together to help us move and live.', 'List one job each for the heart, lungs, and stomach.', 'Healthy habits support every body part.'),
      ],
      social: [
        topic('Neighbourhood', '🏘️', 'A neighbourhood includes people, places, and services nearby.', 'Draw a route from home to school.', 'Follow safety rules in shared places.'),
      ],
      hindi: [
        topic('मात्राएँ', 'कि', 'मात्राएँ स्वर की ध्वनि को शब्दों में दिखाती हैं।', 'कि, की, कु और कू वाले शब्द बनाएँ।', 'मात्रा सही स्थान पर लगाएँ।'),
      ],
      computer: [
        topic('Keyboard & Mouse', '⌨️', 'Input devices help us give instructions to a computer.', 'Practise click, double-click, and typing your name.', 'Sit correctly and use gentle hands.'),
      ],
      art: [
        topic('Colour Mixing', '🎨', 'Primary colours combine to make new colours.', 'Mix yellow and blue to discover green.', 'Use small amounts and observe changes.'),
      ],
      tracing: [],
    },
  },
  class3: {
    label: 'Class 3',
    ageGuide: 'Primary Level 3',
    goal: 'Move from learning facts to explaining ideas and solving multi-step tasks.',
    dailyGuide: 'Learn one concept, explain it in your own words, then practise.',
    subjects: {
      english: [
        topic('Parts of Speech', '🧱', 'Nouns, verbs, adjectives, and adverbs do different jobs.', 'Label the words in: The happy dog runs quickly.', 'A word’s job depends on how it is used.'),
        topic('Reading Comprehension', '🔎', 'Use details and clues to understand a passage.', 'Read a paragraph and answer who, what, where, and why.', 'Return to the text for evidence.'),
      ],
      maths: [
        topic('Multiplication & Division', '✖️', 'Multiplication groups equally; division shares equally.', 'Use 24 counters to show 6 × 4 and 24 ÷ 4.', 'Multiplication and division are related.'),
        topic('Fractions', '🍕', 'A fraction shows equal parts of a whole.', 'Fold paper into four equal parts and shade three.', 'The denominator tells total equal parts.'),
      ],
      science: [
        topic('Plant Systems', '🌱', 'Roots absorb; stems support; leaves make food.', 'Label the parts of a flowering plant.', 'Plant parts depend on one another.'),
        topic('Matter & Energy', '⚡', 'Matter has forms, and energy causes change.', 'Compare ice, water, and steam.', 'Heating and cooling can change states.'),
      ],
      social: [
        topic('Maps & Directions', '🧭', 'Maps use symbols and directions to show places.', 'Draw a map with a title, key, and north arrow.', 'A map key explains its symbols.'),
        topic('Local Government', '🏛️', 'Local bodies manage shared community services.', 'List three services your town needs.', 'Citizens and leaders share responsibility.'),
      ],
      hindi: [
        topic('संज्ञा और क्रिया', '📝', 'संज्ञा नाम बताती है और क्रिया काम बताती है।', 'वाक्य में संज्ञा और क्रिया पहचानें।', 'शब्द का काम देखकर उसका भेद पहचानें।'),
      ],
      computer: [
        topic('Files & Folders', '📁', 'Folders organise files so they are easy to find.', 'Plan folders for school subjects.', 'Use clear names and save carefully.'),
      ],
      art: [
        topic('Pattern & Symmetry', '🦋', 'Symmetry makes matching halves around a line.', 'Complete the other half of a butterfly.', 'Check equal distance from the symmetry line.'),
      ],
      tracing: [],
    },
  },
  class4: {
    label: 'Class 4',
    ageGuide: 'Primary Level 4',
    goal: 'Apply concepts, compare information, and communicate complete reasoning.',
    dailyGuide: 'Read, note key ideas, complete an application task, and review.',
    subjects: {
      english: [
        topic('Tenses', '⏱️', 'Tense shows whether action is past, present, or future.', 'Change “I play” into past and future.', 'Time words help identify tense.'),
        topic('Creative Writing', '✍️', 'Strong writing has a beginning, details, and an ending.', 'Write a paragraph about an unexpected visitor.', 'Plan ideas before writing.'),
      ],
      maths: [
        topic('Large Numbers', '🔢', 'Place-value periods help read and compare large numbers.', 'Write 58,406 in expanded form.', 'Compare from the greatest place first.'),
        topic('Factors & Multiples', '🧮', 'Factors divide exactly; multiples come from multiplication.', 'List factors of 24 and first five multiples of 6.', 'A number has limited factors but endless multiples.'),
      ],
      science: [
        topic('Adaptations', '🐪', 'Adaptations help organisms survive in their habitats.', 'Compare a camel and polar bear.', 'Structure and behaviour can both be adaptations.'),
        topic('Force & Simple Machines', '⚙️', 'Forces change motion; machines make work easier.', 'Find a lever, wheel, or inclined plane nearby.', 'Machines change the size or direction of force.'),
      ],
      social: [
        topic('India: Land & People', '🇮🇳', 'Landforms and climate influence how people live.', 'Compare life in mountains and plains.', 'Geography shapes work, food, and homes.'),
        topic('Government & Rights', '⚖️', 'Government makes decisions and protects rights.', 'List one right and one responsibility.', 'Rights work best with responsibility.'),
      ],
      hindi: [
        topic('काल', '⏳', 'क्रिया के समय से काल का पता चलता है।', 'एक वाक्य तीनों कालों में लिखें।', 'समय-सूचक शब्द पर ध्यान दें।'),
      ],
      computer: [
        topic('Internet Safety', '🛡️', 'Safe users protect personal information and ask trusted adults.', 'Sort safe and unsafe online actions.', 'Never share passwords or private details.'),
      ],
      art: [
        topic('Perspective', '🏞️', 'Near objects look larger and distant objects look smaller.', 'Draw a road that narrows toward the horizon.', 'Use size and overlap to show depth.'),
      ],
      tracing: [],
    },
  },
  class5: {
    label: 'Class 5',
    ageGuide: 'Primary Level 5',
    goal: 'Build independent study habits and connect learning across subjects.',
    dailyGuide: 'Set a goal, study the concept, solve the task without help, then self-check.',
    subjects: {
      english: [
        topic('Advanced Grammar', '🧠', 'Clauses, conjunctions, and punctuation connect clear ideas.', 'Join two ideas using because, although, or while.', 'Choose a connector that shows the right relationship.'),
        topic('Summary & Inference', '🔍', 'A summary keeps key ideas; an inference combines clues and knowledge.', 'Summarise a paragraph in two sentences.', 'Support every inference with a clue.'),
      ],
      maths: [
        topic('Fractions & Decimals', '📊', 'Fractions and decimals can represent the same value.', 'Show why 1/2 equals 0.5.', 'Use place value to compare decimals.'),
        topic('Geometry & Measurement', '📐', 'Angles, perimeter, area, and volume describe space.', 'Measure a rectangle and calculate perimeter and area.', 'Always write the correct unit.'),
      ],
      science: [
        topic('Life Processes', '🫀', 'Organ systems work together for nutrition, breathing, and transport.', 'Make a flow chart from food to energy.', 'Systems are connected, not isolated.'),
        topic('Earth & Space', '🌌', 'Earth rotates and revolves within the solar system.', 'Model day and night with a ball and lamp.', 'Rotation causes day and night.'),
      ],
      social: [
        topic('Democracy & Diversity', '🗳️', 'Democracy values participation, equality, and different voices.', 'Plan fair rules for a class council.', 'Listen respectfully before deciding.'),
        topic('Resources & Environment', '🌍', 'Resources must be used responsibly for the future.', 'Create a home plan to save water and energy.', 'Reduce, reuse, repair, and recycle.'),
      ],
      hindi: [
        topic('वाक्य और अनुच्छेद', '📖', 'विचारों को क्रम से जोड़कर स्पष्ट अनुच्छेद बनता है।', '“मेरा लक्ष्य” पर पाँच वाक्य लिखें।', 'आरंभ, विवरण और निष्कर्ष रखें।'),
      ],
      computer: [
        topic('Coding Logic', '👩‍💻', 'Algorithms are ordered steps; conditions help programs decide.', 'Write steps for a character to cross a grid.', 'Test each step and debug mistakes.'),
      ],
      general: [
        topic('India & the World', '🌐', 'General knowledge connects places, people, science, and current life.', 'Create five quiz questions from this week’s learning.', 'Verify facts using trusted sources.'),
      ],
      art: [
        topic('Design Project', '🎨', 'Design combines purpose, planning, making, and reflection.', 'Create a poster that teaches an eco-friendly habit.', 'Clear visual choices support the message.'),
      ],
      tracing: [],
    },
  },
};

export const CLASS_ORDER = [
  'nursery',
  'lkg',
  'ukg',
  'class1',
  'class2',
  'class3',
  'class4',
  'class5',
];

export const LEVEL_KEYS = CLASS_ORDER;

export const getLevel = levelId => {
  const normKey = typeof levelId === 'string' ? levelId.toLowerCase().replace(/[\s_-]+/g, '') : `${levelId}`;
  const safeId = LEVEL_SUBJECTS[levelId]
    ? levelId
    : LEVEL_SUBJECTS[normKey]
    ? normKey
    : 'nursery';
  const level = LEVEL_SUBJECTS[safeId];
  return {
    id: safeId,
    ...level,
    subjects: Object.entries(level.subjects).map(([id, topics]) => ({
      id,
      ...SUBJECT_META[id],
      topics,
      lessons: Math.max(topics.length * 3, id === 'tracing' ? 26 : 3),
    })),
  };
};

export const getSubject = (levelId, subjectId) => {
  const normKey = typeof subjectId === 'string' ? subjectId.toLowerCase().replace(/[\s_-]+/g, '') : `${subjectId}`;
  return getLevel(levelId).subjects.find(
    subject => subject.id === subjectId || subject.id === normKey
  );
};

