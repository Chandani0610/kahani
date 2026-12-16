// src/screens/ukg/reading/ukgReadingData.js
// INDEPENDENT UKG READING DATASET (52 Unique Reading Passages & Sight Words)
// Completely isolated from UKG Stories screen

export const READING_CATEGORIES = [
  {
    "id": "all",
    "label": "All Passages",
    "icon": "auto-stories",
    "count": 52
  },
  {
    "id": "animals",
    "label": "🐾 Animals",
    "icon": "pets",
    "count": 12
  },
  {
    "id": "nature",
    "label": "🌿 Nature",
    "icon": "park",
    "count": 14
  },
  {
    "id": "everyday",
    "label": "🎈 Everyday",
    "icon": "child-care",
    "count": 10
  },
  {
    "id": "adventure",
    "label": "🚀 Adventure",
    "icon": "explore",
    "count": 8
  },
  {
    "id": "fantasy",
    "label": "✨ Fantasy",
    "icon": "stars",
    "count": 8
  }
];

export const READING_STORIES = [
  {
    "id": 1,
    "title": "The Smart Little Rabbit",
    "image": "🐰",
    "category": "Animals",
    "color": "#FF6B6B",
    "gradient": [
      "#FF6B6B",
      "#EE5A24"
    ],
    "readTime": "2 min",
    "words": [
      "Rabbit",
      "Garden",
      "Carrot",
      "Friends",
      "Together"
    ],
    "content": "Ruby was a quick and clever little rabbit who lived in a green burrow. One sunny morning, Ruby found a sweet orange carrot buried deep in the soft earth. It was much too big for one little bunny to pull alone! Ruby called her woodland friends to help. Together, the squirrel, the bluebird, and Ruby pulled with all their strength. Pop! The giant crunchy carrot came out of the ground! They all happily shared the sweet snack together.",
    "comprehension": [
      {
        "question": "What was the rabbit’s name?",
        "answer": "Ruby",
        "options": [
          "Ruby",
          "Leo",
          "Max"
        ]
      },
      {
        "question": "Where did Ruby live?",
        "answer": "In a green burrow",
        "options": [
          "In a cave",
          "In a green burrow",
          "In the ocean"
        ]
      },
      {
        "question": "Who helped Ruby pull the carrot?",
        "answer": "Squirrel and bluebird",
        "options": [
          "A lion",
          "Squirrel and bluebird",
          "Nobody"
        ]
      }
    ],
    "moral": "Working together makes hard work easy and fun!"
  },
  {
    "id": 2,
    "title": "The Flying Little Fish",
    "image": "🐟",
    "category": "Adventure",
    "color": "#4ECDC4",
    "gradient": [
      "#4ECDC4",
      "#0ABDE3"
    ],
    "readTime": "2 min",
    "words": [
      "Fish",
      "Blue Sea",
      "Jump",
      "Sky",
      "Clouds"
    ],
    "content": "Fin was a shiny little silver fish who swam in the sparkling blue sea. While other fish swam near the coral reef, Fin dreamed of leaping into the bright sunny sky. Every morning, Fin swam fast and practiced jumping over the water. One breezy afternoon, Fin jumped with a giant splash and soared into the air! Fin saw puffy white clouds and the warm golden sun. Fin splashed back into the waves with a happy smile.",
    "comprehension": [
      {
        "question": "What was the fish’s name?",
        "answer": "Fin",
        "options": [
          "Fin",
          "Bubbles",
          "Sam"
        ]
      },
      {
        "question": "What did Fin dream of?",
        "answer": "Leaping into the sky",
        "options": [
          "Eating plants",
          "Leaping into the sky",
          "Sleeping all day"
        ]
      },
      {
        "question": "What did Fin see in the sky?",
        "answer": "Clouds and the sun",
        "options": [
          "Clouds and the sun",
          "A big whale",
          "Night stars"
        ]
      }
    ],
    "moral": "Keep practicing and your dreams can take flight!"
  },
  {
    "id": 3,
    "title": "The Brave Little Ant",
    "image": "🐜",
    "category": "Nature",
    "color": "#FF9F43",
    "gradient": [
      "#FF9F43",
      "#E17055"
    ],
    "readTime": "2 min",
    "words": [
      "Ant",
      "Brave",
      "Crumb",
      "Teamwork",
      "Garden"
    ],
    "content": "Andy was a tiny ant with six little legs and a very cheerful heart. While exploring the garden lawn, Andy found a giant golden bread crumb near a flower pot. The crumb was ten times bigger than Andy! Instead of giving up, Andy whistled a cheerful tune to call his ant brothers and sisters. Line by line, they lifted the heavy crumb together and carried it safely down into their warm ant hill just before the evening raindrops fell.",
    "comprehension": [
      {
        "question": "What was the ant’s name?",
        "answer": "Andy",
        "options": [
          "Andy",
          "Buzzy",
          "Tiny"
        ]
      },
      {
        "question": "What did Andy find in the garden?",
        "answer": "A giant bread crumb",
        "options": [
          "A leaf",
          "A giant bread crumb",
          "A pebble"
        ]
      },
      {
        "question": "How did the ants move the crumb?",
        "answer": "Lifting it together",
        "options": [
          "Lifting it together",
          "One by one",
          "Pushing it with sticks"
        ]
      }
    ],
    "moral": "Even the smallest creatures can do great things with teamwork!"
  },
  {
    "id": 4,
    "title": "Sunny The Cheerful Sunflower",
    "image": "🌻",
    "category": "Nature",
    "color": "#FDCB6E",
    "gradient": [
      "#FDCB6E",
      "#F39C12"
    ],
    "readTime": "2 min",
    "words": [
      "Sunflower",
      "Meadow",
      "Yellow",
      "Butterfly",
      "Morning"
    ],
    "content": "Sunny was a bright and tall sunflower growing in the center of a farmer’s meadow. Every morning when the sun peeked over the green hills, Sunny turned her round yellow face to say hello. Honeybees buzzed around her petals, drinking sweet nectar, and colorful butterflies rested on her leaves. Sunny smiled warmly at every visitor and stood proud under the blue sky all summer long.",
    "comprehension": [
      {
        "question": "Who visited Sunny daily?",
        "answer": "Bees and butterflies",
        "options": [
          "Bees and butterflies",
          "Snowflakes",
          "Fish"
        ]
      },
      {
        "question": "What color were Sunny’s petals?",
        "answer": "Bright yellow",
        "options": [
          "Blue",
          "Bright yellow",
          "Purple"
        ]
      },
      {
        "question": "Where did Sunny grow?",
        "answer": "In a farmer’s meadow",
        "options": [
          "In a cave",
          "In a farmer’s meadow",
          "In a bucket"
        ]
      }
    ],
    "moral": "Spread warmth and smiles wherever you grow!"
  },
  {
    "id": 5,
    "title": "Sammy’s Red Balloon",
    "image": "🎈",
    "category": "Everyday",
    "color": "#FF4757",
    "gradient": [
      "#FF4757",
      "#C0392B"
    ],
    "readTime": "2 min",
    "words": [
      "Balloon",
      "Wind",
      "String",
      "Playground",
      "Squirrel"
    ],
    "content": "Sammy went to the village fair with his grandfather and got a shiny red balloon. A gentle gust of wind suddenly pulled the string from Sammy’s hand, and the balloon floated up into the air! Sammy watched as the balloon drifted over the tree branches, waved past a chirping robin, and sailed over the school playground. A kind playground squirrel caught the string on a low branch and handed it back to a joyful Sammy.",
    "comprehension": [
      {
        "question": "What color was the balloon?",
        "answer": "Shiny red",
        "options": [
          "Green",
          "Shiny red",
          "Yellow"
        ]
      },
      {
        "question": "What carried the balloon away?",
        "answer": "A gust of wind",
        "options": [
          "A dog",
          "A gust of wind",
          "A bicycle"
        ]
      },
      {
        "question": "Who caught the string on the branch?",
        "answer": "A playground squirrel",
        "options": [
          "A cat",
          "A playground squirrel",
          "A bird"
        ]
      }
    ],
    "moral": "Helpful friends are always around to lend a hand!"
  },
  {
    "id": 6,
    "title": "The Little Blue Train",
    "image": "🚂",
    "category": "Adventure",
    "color": "#2E86DE",
    "gradient": [
      "#2E86DE",
      "#1B1464"
    ],
    "readTime": "2 min",
    "words": [
      "Train",
      "Engine",
      "Wheels",
      "Mountain",
      "Whistle"
    ],
    "content": "Pip was a sturdy little blue train engine with shiny brass wheels. Pip had to carry toy trucks and wooden blocks over a tall mountain. The hill was very steep, and the big black engines laughed at Pip. Pip puffed white steam and whispered to himself, I think I can, I think I can! Chug, chug, puff, puff! With steady courage, Pip made it to the very peak and whistled with joy as he rolled into the happy town below.",
    "comprehension": [
      {
        "question": "What color was the little engine?",
        "answer": "Bright blue",
        "options": [
          "Bright blue",
          "Dark green",
          "Black"
        ]
      },
      {
        "question": "What did Pip whisper while climbing?",
        "answer": "I think I can",
        "options": [
          "I think I can",
          "I will stop",
          "Help me"
        ]
      },
      {
        "question": "What was Pip carrying?",
        "answer": "Toys and wooden blocks",
        "options": [
          "Coal",
          "Toys and wooden blocks",
          "Apples"
        ]
      }
    ],
    "moral": "Believe in yourself and you will reach the highest peaks!"
  },
  {
    "id": 7,
    "title": "Kitty’s Tiny Silver Bell",
    "image": "🐱",
    "category": "Animals",
    "color": "#9B59B6",
    "gradient": [
      "#9B59B6",
      "#8E44AD"
    ],
    "readTime": "2 min",
    "words": [
      "Kitten",
      "Silver",
      "Bell",
      "Puppy",
      "Garden"
    ],
    "content": "Mimi the fluffy white kitten loved wearing her pink collar with a jingling silver bell. While chasing an orange butterfly in the tall grass, the bell slipped off and got lost. Mimi searched under the rose bushes and near the garden fountain, feeling very sad. Her puppy friend Bruno saw Mimi crying and used his keen nose to sniff the grass. Jingle, jingle! Bruno found the bell under a leafy fern and Mimi purred with happiness.",
    "comprehension": [
      {
        "question": "What was the kitten’s name?",
        "answer": "Mimi",
        "options": [
          "Mimi",
          "Bella",
          "Luna"
        ]
      },
      {
        "question": "What did Mimi lose in the grass?",
        "answer": "A silver bell",
        "options": [
          "A pink toy",
          "A silver bell",
          "A ribbon"
        ]
      },
      {
        "question": "Who found the lost bell?",
        "answer": "Bruno the puppy",
        "options": [
          "A bird",
          "Bruno the puppy",
          "A duck"
        ]
      }
    ],
    "moral": "Kind friends will always help you when you are in trouble!"
  },
  {
    "id": 8,
    "title": "The Magic Paintbrush",
    "image": "🎨",
    "category": "Fantasy",
    "color": "#00D2D3",
    "gradient": [
      "#00D2D3",
      "#01A3A4"
    ],
    "readTime": "2 min",
    "words": [
      "Paintbrush",
      "Color",
      "Paper",
      "Flowers",
      "Magic"
    ],
    "content": "Leo found an old wooden paintbrush inside a wooden craft box in the attic. When Leo dipped the brush in blue paint and painted a stream, real sparkling water flowed onto the paper! When Leo painted bright red cherries, sweet smells filled the bedroom. Leo decided to use his magic brush only to spread happiness. He painted warm coats for the poor village birds and blooming flowers for his grandmother’s windowsill.",
    "comprehension": [
      {
        "question": "What did Leo find in the attic?",
        "answer": "A wooden paintbrush",
        "options": [
          "A golden coin",
          "A wooden paintbrush",
          "A book"
        ]
      },
      {
        "question": "What happened when Leo painted?",
        "answer": "Pictures came to life",
        "options": [
          "The paper tore",
          "Pictures came to life",
          "Colors vanished"
        ]
      },
      {
        "question": "What did Leo paint for his grandmother?",
        "answer": "Blooming flowers",
        "options": [
          "A car",
          "Blooming flowers",
          "A bicycle"
        ]
      }
    ],
    "moral": "Use your talents and gifts to bring joy to others!"
  },
  {
    "id": 9,
    "title": "Benny Bear’s Honey Pot",
    "image": "🐻",
    "category": "Animals",
    "color": "#D35400",
    "gradient": [
      "#D35400",
      "#BA4A00"
    ],
    "readTime": "2 min",
    "words": [
      "Bear",
      "Honey",
      "Oak Tree",
      "Sharing",
      "Forest"
    ],
    "content": "Benny Bear woke up from his winter nap with a very hungry tummy. He climbed a hollow oak tree and carefully collected a jar of golden, sweet honey. On his walk home, Benny met three little woodland mice who were shivering and hungry. Benny paused, smiled, and spread sweet honey over acorn cups for each little mouse. The honey tasted twice as delicious because Benny shared it with his forest neighbors.",
    "comprehension": [
      {
        "question": "What was Benny Bear looking for?",
        "answer": "Sweet honey",
        "options": [
          "Berries",
          "Sweet honey",
          "Fish"
        ]
      },
      {
        "question": "Who did Benny meet on his way?",
        "answer": "Three woodland mice",
        "options": [
          "A wolf",
          "Three woodland mice",
          "A fox"
        ]
      },
      {
        "question": "What did Benny do with the honey?",
        "answer": "Shared it gladly",
        "options": [
          "Hid it away",
          "Shared it gladly",
          "Ate it all"
        ]
      }
    ],
    "moral": "Sharing what you have makes every treat taste sweeter!"
  },
  {
    "id": 10,
    "title": "The Little Dancing Star",
    "image": "⭐",
    "category": "Fantasy",
    "color": "#F1C40F",
    "gradient": [
      "#F1C40F",
      "#F39C12"
    ],
    "readTime": "2 min",
    "words": [
      "Star",
      "Night",
      "Twinkle",
      "Dance",
      "Light"
    ],
    "content": "Twinkle was the smallest star in the velvet night sky. While the big stars stood still and shone straight, Twinkle loved doing spins and gentle turns among the clouds. One night, a sleepy baby bunny lost its way in the dim forest. Twinkle danced lower and beamed a golden path through the dark tall pines. The baby bunny followed the shimmering light and reached home safely into mother bunny’s warm paws.",
    "comprehension": [
      {
        "question": "What was Twinkle’s special hobby?",
        "answer": "Dancing in the sky",
        "options": [
          "Sleeping",
          "Dancing in the sky",
          "Singing loud"
        ]
      },
      {
        "question": "Who was lost in the forest?",
        "answer": "A baby bunny",
        "options": [
          "A puppy",
          "A baby bunny",
          "A kitten"
        ]
      },
      {
        "question": "How did Twinkle guide the bunny?",
        "answer": "Beamed a golden path",
        "options": [
          "Shouted loud",
          "Beamed a golden path",
          "Fell down"
        ]
      }
    ],
    "moral": "Your unique light can guide someone out of the dark!"
  },
  {
    "id": 11,
    "title": "Oliver the Wise Little Owl",
    "image": "🦉",
    "category": "Animals",
    "color": "#8E44AD",
    "gradient": [
      "#8E44AD",
      "#5E2D91"
    ],
    "readTime": "2 min",
    "words": [
      "Owl",
      "Branch",
      "Moonlight",
      "Reading",
      "Forest"
    ],
    "content": "Oliver the little barn owl loved resting on the highest oak branch at dusk. While other birds slept, Oliver opened a little picture book under the soft moonlight. Animals often came with questions about the woods, and Oliver always shared gentle and kind advice. Soon, all the forest creatures gathered around Oliver’s tree to listen to his sweet bedtime rhymes.",
    "comprehension": [
      {
        "question": "When did Oliver read books?",
        "answer": "Under soft moonlight",
        "options": [
          "In the morning",
          "Under soft moonlight",
          "At noon"
        ]
      },
      {
        "question": "Where did Oliver sit?",
        "answer": "On an oak branch",
        "options": [
          "In a cave",
          "On an oak branch",
          "In a nest on grass"
        ]
      },
      {
        "question": "Why did animals visit Oliver?",
        "answer": "For gentle advice",
        "options": [
          "For food",
          "For gentle advice",
          "To fight"
        ]
      }
    ],
    "moral": "Knowledge and kindness make everyone feel safe!"
  },
  {
    "id": 12,
    "title": "Pippa the Playful Penguin",
    "image": "🐧",
    "category": "Adventure",
    "color": "#16A085",
    "gradient": [
      "#16A085",
      "#117A65"
    ],
    "readTime": "2 min",
    "words": [
      "Penguin",
      "Ice",
      "Slide",
      "Ocean",
      "Cold"
    ],
    "content": "Pippa lived on a shiny white glacier where icicles sparkled like crystals. Pippa loved sliding on her smooth white belly down snowy slopes. Whoosh! She slid past friendly seals and leaped gracefully into the cool blue ocean. Pippa swam in happy loops and caught silver fish for her baby sister. She loved the cold snowy home where laughter kept everyone warm.",
    "comprehension": [
      {
        "question": "Where did Pippa live?",
        "answer": "On a shiny white glacier",
        "options": [
          "In a hot desert",
          "On a shiny white glacier",
          "In a jungle"
        ]
      },
      {
        "question": "How did Pippa slide down slopes?",
        "answer": "On her belly",
        "options": [
          "On skates",
          "On her belly",
          "On a sled"
        ]
      },
      {
        "question": "Who did Pippa catch fish for?",
        "answer": "Her baby sister",
        "options": [
          "Her puppy",
          "Her baby sister",
          "A seagull"
        ]
      }
    ],
    "moral": "Joy and love bring warmth even on the coldest days!"
  },
  {
    "id": 13,
    "title": "Timmy’s Cheerful Toy Drum",
    "image": "🥁",
    "category": "Everyday",
    "color": "#E74C3C",
    "gradient": [
      "#E74C3C",
      "#C0392B"
    ],
    "readTime": "2 min",
    "words": [
      "Drum",
      "Music",
      "March",
      "Parade",
      "Rhythm"
    ],
    "content": "Timmy got a shiny red toy drum with two smooth wooden sticks for his birthday. Rat-a-tat-tat! Timmy marched around the backyard with a happy rhythm. His fluffy dog Barnaby trotted beside him, and three chirping robins flew overhead in tune. Soon, all the neighborhood children joined the happy marching parade, tapping their feet and singing cheerful songs.",
    "comprehension": [
      {
        "question": "What toy did Timmy receive?",
        "answer": "A shiny toy drum",
        "options": [
          "A toy train",
          "A shiny toy drum",
          "A puzzle"
        ]
      },
      {
        "question": "Who marched beside Timmy?",
        "answer": "His dog Barnaby",
        "options": [
          "A cat",
          "His dog Barnaby",
          "A horse"
        ]
      },
      {
        "question": "What song beat did the drum make?",
        "answer": "Rat-a-tat-tat",
        "options": [
          "Ding-dong",
          "Rat-a-tat-tat",
          "Tick-tock"
        ]
      }
    ],
    "moral": "Music and happy beats bring friends closer together!"
  },
  {
    "id": 14,
    "title": "The Curious Green Frog",
    "image": "🐸",
    "category": "Nature",
    "color": "#27AE60",
    "gradient": [
      "#27AE60",
      "#1E8449"
    ],
    "readTime": "2 min",
    "words": [
      "Frog",
      "Pond",
      "Lily Pad",
      "Water",
      "Hop"
    ],
    "content": "Freddy was a bright green frog with big round eyes who lived in a calm lotus pond. Freddy loved hopping from one wide lily pad to another. Plop, plop! One day, Freddy saw a colorful dragonfly trapped under a fallen dry leaf. Freddy hopped fast, nudged the heavy leaf aside with his nose, and freed the grateful dragonfly, who buzzed with happiness.",
    "comprehension": [
      {
        "question": "Where did Freddy live?",
        "answer": "In a lotus pond",
        "options": [
          "In the desert",
          "In a lotus pond",
          "In a tall tree"
        ]
      },
      {
        "question": "What did Freddy hop on?",
        "answer": "Wide lily pads",
        "options": [
          "Rocks only",
          "Wide lily pads",
          "Mud"
        ]
      },
      {
        "question": "Who was trapped under a leaf?",
        "answer": "A dragonfly",
        "options": [
          "A beetle",
          "A dragonfly",
          "A worm"
        ]
      }
    ],
    "moral": "Always look out for little friends who need help!"
  },
  {
    "id": 15,
    "title": "Maya’s Sky Kite",
    "image": "🪁",
    "category": "Adventure",
    "color": "#3498DB",
    "gradient": [
      "#3498DB",
      "#2980B9"
    ],
    "readTime": "2 min",
    "words": [
      "Kite",
      "Wind",
      "String",
      "Sky",
      "Clouds"
    ],
    "content": "Maya built a diamond-shaped kite with rainbow paper and purple ribbons. She ran across the open grassy park, holding the ball of string tightly. Whoosh! A fresh autumn breeze lifted the kite into the air. The kite danced beside white puffy clouds and smiled down at the park trees. Maya felt like she was soaring high into the clouds herself.",
    "comprehension": [
      {
        "question": "What shape was Maya’s kite?",
        "answer": "Diamond-shaped",
        "options": [
          "Circle",
          "Diamond-shaped",
          "Square"
        ]
      },
      {
        "question": "What colors were the ribbons?",
        "answer": "Purple ribbons",
        "options": [
          "Green",
          "Purple ribbons",
          "Black"
        ]
      },
      {
        "question": "Where did Maya fly her kite?",
        "answer": "In a grassy park",
        "options": [
          "Inside a room",
          "In a grassy park",
          "On a boat"
        ]
      }
    ],
    "moral": "Let your imagination soar high like a kite in the sky!"
  },
  {
    "id": 16,
    "title": "The Tiny Green Sprout",
    "image": "🌱",
    "category": "Nature",
    "color": "#2ECC71",
    "gradient": [
      "#2ECC71",
      "#27AE60"
    ],
    "readTime": "2 min",
    "words": [
      "Seed",
      "Soil",
      "Water",
      "Sun",
      "Sprout"
    ],
    "content": "A small brown seed lay asleep deep inside the warm garden soil. Gentle raindrops soaked the earth, and the morning sun warmed the ground. Slowly, the seed stretched its tiny roots downward and pushed a bright green sprout upward. Hello world! whispered the baby sprout as it opened two little leaves to welcome the golden sunshine.",
    "comprehension": [
      {
        "question": "Where was the seed sleeping?",
        "answer": "In the garden soil",
        "options": [
          "On a rock",
          "In the garden soil",
          "In a jar"
        ]
      },
      {
        "question": "What woke the seed up?",
        "answer": "Raindrops and sun",
        "options": [
          "A dog barking",
          "Raindrops and sun",
          "The wind"
        ]
      },
      {
        "question": "What grew out of the seed?",
        "answer": "A bright green sprout",
        "options": [
          "A mushroom",
          "A bright green sprout",
          "A thorn"
        ]
      }
    ],
    "moral": "With patience and care, beautiful things grow!"
  },
  {
    "id": 17,
    "title": "Rusty the Polite Robot",
    "image": "🤖",
    "category": "Fantasy",
    "color": "#95A5A6",
    "gradient": [
      "#95A5A6",
      "#7F8C8D"
    ],
    "readTime": "2 min",
    "words": [
      "Robot",
      "Polite",
      "Please",
      "Thank You",
      "Happy"
    ],
    "content": "Rusty was a friendly little silver robot with flashing yellow lights on his chest. Rusty loved learning human words. Every time Rusty gave a toy to a child, he said, Here you go! and when someone helped Rusty, he said, Thank you very much! Everyone in the playground loved playing with Rusty because of his kind and cheerful manners.",
    "comprehension": [
      {
        "question": "What color were Rusty’s chest lights?",
        "answer": "Flashing yellow",
        "options": [
          "Red",
          "Flashing yellow",
          "Blue"
        ]
      },
      {
        "question": "What words did Rusty love to say?",
        "answer": "Please and thank you",
        "options": [
          "No and go away",
          "Please and thank you",
          "Be quiet"
        ]
      },
      {
        "question": "Why did kids love Rusty?",
        "answer": "He was polite and cheerful",
        "options": [
          "He had candy",
          "He was polite and cheerful",
          "He was tall"
        ]
      }
    ],
    "moral": "Good manners and polite words make everyone happy!"
  },
  {
    "id": 18,
    "title": "Bella the Busy Honeybee",
    "image": "🐝",
    "category": "Nature",
    "color": "#F39C12",
    "gradient": [
      "#F39C12",
      "#D68910"
    ],
    "readTime": "2 min",
    "words": [
      "Honeybee",
      "Clover",
      "Nectar",
      "Hive",
      "Wings"
    ],
    "content": "Bella woke up early each morning and flapped her delicate wings with a soft buzz. She flew over meadows of purple clover and yellow daisies. Bella gently gathered sweet nectar in her tiny basket and carried it back to her beehive. Together with her hive family, Bella turned the nectar into sweet golden honey for the colder autumn days ahead.",
    "comprehension": [
      {
        "question": "What insect is Bella?",
        "answer": "A busy honeybee",
        "options": [
          "A wasp",
          "A busy honeybee",
          "A beetle"
        ]
      },
      {
        "question": "What flowers did Bella visit?",
        "answer": "Clover and daisies",
        "options": [
          "Roses only",
          "Clover and daisies",
          "Cactus"
        ]
      },
      {
        "question": "What does the hive make?",
        "answer": "Sweet golden honey",
        "options": [
          "Wax toys",
          "Sweet golden honey",
          "Bread"
        ]
      }
    ],
    "moral": "Diligence and hard work create the sweetest rewards!"
  },
  {
    "id": 19,
    "title": "Daisy Duck’s Big Splash",
    "image": "🦆",
    "category": "Animals",
    "color": "#1ABC9C",
    "gradient": [
      "#1ABC9C",
      "#16A085"
    ],
    "readTime": "2 min",
    "words": [
      "Duck",
      "Puddle",
      "Feathers",
      "Swim",
      "Splash"
    ],
    "content": "Daisy was a small yellow duckling with soft webbed orange feet. Today was Daisy’s first time swimming in the big village brook. Mother Duck gently waddled in and quacked, Come along, Daisy! Daisy took a deep breath, dipped her toes, and splashed right in. Splish, splash! Daisy paddled with her feet and floated like a soft yellow leaf, quacking with delight.",
    "comprehension": [
      {
        "question": "What color were Daisy’s feet?",
        "answer": "Webbed orange",
        "options": [
          "Yellow",
          "Webbed orange",
          "Black"
        ]
      },
      {
        "question": "Where was Daisy swimming?",
        "answer": "In the village brook",
        "options": [
          "In a bathtub",
          "In the village brook",
          "In the sea"
        ]
      },
      {
        "question": "Who taught Daisy to swim?",
        "answer": "Mother Duck",
        "options": [
          "A frog",
          "Mother Duck",
          "A fish"
        ]
      }
    ],
    "moral": "Be brave and try new things with your family!"
  },
  {
    "id": 20,
    "title": "The Little Wooden Sailboat",
    "image": "⛵",
    "category": "Adventure",
    "color": "#2980B9",
    "gradient": [
      "#2980B9",
      "#1A5276"
    ],
    "readTime": "2 min",
    "words": [
      "Boat",
      "Sail",
      "Water",
      "Lake",
      "Breeze"
    ],
    "content": "Grandpa carved a smooth little wooden sailboat with a crisp white sail. Toby placed the little boat on the clear waters of Willow Lake. A gentle summer breeze caught the sail and the boat glided smoothly across the water. Ducklings paddled alongside, and water lilies parted as the little ship journeyed gracefully to the grassy dock on the other side.",
    "comprehension": [
      {
        "question": "Who carved the sailboat?",
        "answer": "Grandpa",
        "options": [
          "A carpenter",
          "Grandpa",
          "Toby"
        ]
      },
      {
        "question": "What color was the sail?",
        "answer": "Crisp white",
        "options": [
          "Red",
          "Crisp white",
          "Blue"
        ]
      },
      {
        "question": "Where did Toby sail the boat?",
        "answer": "On Willow Lake",
        "options": [
          "In a bucket",
          "On Willow Lake",
          "In the ocean"
        ]
      }
    ],
    "moral": "Simple toys made with love bring the greatest joy!"
  },
  {
    "id": 21,
    "title": "Sparky the Golden Firefly",
    "image": "🪲",
    "category": "Nature",
    "color": "#F1C40F",
    "gradient": [
      "#F1C40F",
      "#B7950B"
    ],
    "readTime": "2 min",
    "words": [
      "Firefly",
      "Light",
      "Night",
      "Glow",
      "Forest"
    ],
    "content": "As the sun set behind the hills, Sparky the firefly lit up his belly with a warm golden glow. Two baby field mice were shivering because they could not see the path back to their cozy burrow. Sparky hovered ahead like a tiny floating lantern. Step by step, the mice followed Sparky’s gentle yellow light until they were tucked safely into their grass nest.",
    "comprehension": [
      {
        "question": "When does Sparky glow?",
        "answer": "At night after sunset",
        "options": [
          "At noon",
          "At night after sunset",
          "In the morning"
        ]
      },
      {
        "question": "What color was Sparky’s light?",
        "answer": "Warm golden glow",
        "options": [
          "Blue",
          "Warm golden glow",
          "Green"
        ]
      },
      {
        "question": "Who did Sparky guide home?",
        "answer": "Two baby field mice",
        "options": [
          "A puppy",
          "Two baby field mice",
          "A frog"
        ]
      }
    ],
    "moral": "Even a tiny light can brighten the darkest night!"
  },
  {
    "id": 22,
    "title": "The Singing Tea Kettle",
    "image": "🫖",
    "category": "Everyday",
    "color": "#E67E22",
    "gradient": [
      "#E67E22",
      "#BA4A00"
    ],
    "readTime": "2 min",
    "words": [
      "Kettle",
      "Tea",
      "Whistle",
      "Warm",
      "Morning"
    ],
    "content": "In Granny’s kitchen sat a shiny silver tea kettle with a copper handle. Every morning at seven o’clock, Granny put cool water inside and set it on the warm stove. Soon, little bubbles danced, and the kettle began to whistle a merry tune: Tweet-tweet, whistle-whoo! Breakfast was ready, and warm cups of chamomile tea cheered the whole household.",
    "comprehension": [
      {
        "question": "Where did the tea kettle sit?",
        "answer": "In Granny’s kitchen",
        "options": [
          "In the garden",
          "In Granny’s kitchen",
          "In the barn"
        ]
      },
      {
        "question": "What did the kettle do when water boiled?",
        "answer": "Whistled a merry tune",
        "options": [
          "Stayed quiet",
          "Whistled a merry tune",
          "Rang a bell"
        ]
      },
      {
        "question": "What kind of tea did Granny make?",
        "answer": "Chamomile tea",
        "options": [
          "Cold juice",
          "Chamomile tea",
          "Milkshake"
        ]
      }
    ],
    "moral": "Warm morning routines bring comfort and peace to a home!"
  },
  {
    "id": 23,
    "title": "Barnaby’s Big Green Umbrella",
    "image": "☂️",
    "category": "Everyday",
    "color": "#16A085",
    "gradient": [
      "#16A085",
      "#117A65"
    ],
    "readTime": "2 min",
    "words": [
      "Umbrella",
      "Rain",
      "Drop",
      "Shelter",
      "Chicks"
    ],
    "content": "Barnaby was walking home from school when gray clouds covered the sky and rain poured down. Click! Barnaby opened his large green umbrella. Under a garden bush, three tiny baby chicks were getting soaked. Barnaby knelt down and held his umbrella over the little birds until their mother hen came clucking to guide them into the dry wooden coop.",
    "comprehension": [
      {
        "question": "What color was Barnaby’s umbrella?",
        "answer": "Large green",
        "options": [
          "Yellow",
          "Large green",
          "Black"
        ]
      },
      {
        "question": "Who did Barnaby protect from the rain?",
        "answer": "Three baby chicks",
        "options": [
          "A cat",
          "Three baby chicks",
          "A puppy"
        ]
      },
      {
        "question": "Where did the chicks go to stay dry?",
        "answer": "Into the wooden coop",
        "options": [
          "Into the pond",
          "Into the wooden coop",
          "Under a tree"
        ]
      }
    ],
    "moral": "Protect and care for little animals when the weather gets rough!"
  },
  {
    "id": 24,
    "title": "The Sweet Red Apple Tree",
    "image": "🍎",
    "category": "Nature",
    "color": "#E74C3C",
    "gradient": [
      "#E74C3C",
      "#922B21"
    ],
    "readTime": "2 min",
    "words": [
      "Apple",
      "Tree",
      "Branch",
      "Juicy",
      "Picnic"
    ],
    "content": "In the center of the schoolyard stood an old apple tree with twisted friendly branches. All through the sunny summer, the tree grew round red apples that shone in the sun. When autumn arrived, the apples grew sweet and crisp. Children gathered under the tree with picnic blankets, and the tree gently shook its branches in the breeze, dropping sweet fruit for all to enjoy.",
    "comprehension": [
      {
        "question": "Where did the apple tree stand?",
        "answer": "In the schoolyard",
        "options": [
          "In a dense jungle",
          "In the schoolyard",
          "On a mountain"
        ]
      },
      {
        "question": "What color were the ripe apples?",
        "answer": "Shiny red",
        "options": [
          "Green",
          "Shiny red",
          "Blue"
        ]
      },
      {
        "question": "How did the tree drop apples?",
        "answer": "Shook branches in breeze",
        "options": [
          "Threw them",
          "Shook branches in breeze",
          "Fell down"
        ]
      }
    ],
    "moral": "Nature shares its sweetest gifts generously with everyone!"
  },
  {
    "id": 25,
    "title": "Mia’s Rainbow Ribbon",
    "image": "🎀",
    "category": "Everyday",
    "color": "#E84393",
    "gradient": [
      "#E84393",
      "#D63031"
    ],
    "readTime": "2 min",
    "words": [
      "Ribbon",
      "Rainbow",
      "Dance",
      "Wind",
      "Meadow"
    ],
    "content": "Mia tied a long silky rainbow ribbon to a wooden wand. She ran into the sunny dandelion field and spun in gentle circles. The ribbon swirled into waves, loops, and glowing circles of red, yellow, and blue. A playful breeze caught the colors, making Mia look like a graceful butterfly dancing in the summer air.",
    "comprehension": [
      {
        "question": "What was tied to Mia’s wand?",
        "answer": "A rainbow ribbon",
        "options": [
          "A string",
          "A rainbow ribbon",
          "A flag"
        ]
      },
      {
        "question": "Where did Mia dance?",
        "answer": "In a dandelion field",
        "options": [
          "In the kitchen",
          "In a dandelion field",
          "On the sidewalk"
        ]
      },
      {
        "question": "What colors were on the ribbon?",
        "answer": "Rainbow colors",
        "options": [
          "Just black",
          "Rainbow colors",
          "Grey"
        ]
      }
    ],
    "moral": "Creativity and movement bring joyful energy to life!"
  },
  {
    "id": 26,
    "title": "The Fluffy Cloud Painter",
    "image": "☁️",
    "category": "Fantasy",
    "color": "#74B9FF",
    "gradient": [
      "#74B9FF",
      "#0984E3"
    ],
    "readTime": "2 min",
    "words": [
      "Cloud",
      "Sky",
      "Shapes",
      "Painter",
      "Wind"
    ],
    "content": "High above the quiet town lived Cumulus, a gentle fluffy white cloud. Cumulus loved playing games with children on the grass below. With a puff of wind, Cumulus shaped himself into a playful puppy with floppy ears. Then, he stretched into a giant sailing boat, and finally into a sleeping teddy bear. The children pointed at the sky and cheered at the magical cloud shapes.",
    "comprehension": [
      {
        "question": "Who was Cumulus?",
        "answer": "A fluffy white cloud",
        "options": [
          "A bird",
          "A fluffy white cloud",
          "A kite"
        ]
      },
      {
        "question": "What did Cumulus shape into first?",
        "answer": "A puppy with floppy ears",
        "options": [
          "A dinosaur",
          "A puppy with floppy ears",
          "A car"
        ]
      },
      {
        "question": "Who watched the cloud shapes?",
        "answer": "Children on the grass",
        "options": [
          "Fish",
          "Children on the grass",
          "Nobody"
        ]
      }
    ],
    "moral": "Imagination turns ordinary clouds into wonderful wonders!"
  },
  {
    "id": 27,
    "title": "Toby the Turtle’s Leaf Hat",
    "image": "🐢",
    "category": "Animals",
    "color": "#00CEC9",
    "gradient": [
      "#00CEC9",
      "#00B894"
    ],
    "readTime": "2 min",
    "words": [
      "Turtle",
      "Leaf",
      "Sun",
      "Hat",
      "Cool"
    ],
    "content": "Toby the turtle loved sunny days, but today the sun was beating down very hot on his shiny shell. Toby found a wide green sycamore leaf and balanced it over his head like an umbrella hat. Ah, that feels cool! said Toby. Soon, a tired bumblebee landed on the leaf to rest in the cool shade. Toby walked slowly and steadily, happy to share his cool hat.",
    "comprehension": [
      {
        "question": "What did Toby use as a hat?",
        "answer": "A wide green leaf",
        "options": [
          "A straw cap",
          "A wide green leaf",
          "A flower"
        ]
      },
      {
        "question": "Why did Toby need a hat?",
        "answer": "The sun was very hot",
        "options": [
          "It was raining",
          "The sun was very hot",
          "It was winter"
        ]
      },
      {
        "question": "Who rested on Toby’s leaf?",
        "answer": "A tired bumblebee",
        "options": [
          "A bird",
          "A tired bumblebee",
          "A snail"
        ]
      }
    ],
    "moral": "Staying calm and finding clever solutions keeps you cool!"
  },
  {
    "id": 28,
    "title": "The Shiny Red Strawberry",
    "image": "🍓",
    "category": "Nature",
    "color": "#D63031",
    "gradient": [
      "#D63031",
      "#B71540"
    ],
    "readTime": "2 min",
    "words": [
      "Strawberry",
      "Garden",
      "Sweet",
      "Ripe",
      "Bite"
    ],
    "content": "Tucked under broad green leaves in the backyard patch grew a plump red strawberry. It had soaked up summer sunlight and morning dew until it was sweet and juicy. A friendly robin hopped close, but saw little Emma approaching with a wooden basket. Emma gently picked the ripe berry, washed it under clean tap water, and shared half with her baby brother.",
    "comprehension": [
      {
        "question": "Where did the strawberry grow?",
        "answer": "In a backyard patch",
        "options": [
          "On a tall tree",
          "In a backyard patch",
          "Inside a shed"
        ]
      },
      {
        "question": "Who picked the strawberry?",
        "answer": "Little Emma",
        "options": [
          "Grandpa",
          "Little Emma",
          "The robin"
        ]
      },
      {
        "question": "Who did Emma share it with?",
        "answer": "Her baby brother",
        "options": [
          "Her dog",
          "Her baby brother",
          "Nobody"
        ]
      }
    ],
    "moral": "The sweetest things in life are always meant to be shared!"
  },
  {
    "id": 29,
    "title": "Pip the Little Raindrop",
    "image": "💧",
    "category": "Nature",
    "color": "#0984E3",
    "gradient": [
      "#0984E3",
      "#0652DD"
    ],
    "readTime": "2 min",
    "words": [
      "Raindrop",
      "Cloud",
      "Fall",
      "Flower",
      "Fresh"
    ],
    "content": "Pip was a tiny sparkling water droplet resting inside a gray cloud. When the cloud grew heavy, Pip slid down through the cool sky. Weee! yelled Pip happily. He landed gently right in the center of a thirsty pink rosebud. The rose drank the fresh cool drop, lifted its petals, and bloomed with a sweet fragrance in the morning air.",
    "comprehension": [
      {
        "question": "Where did Pip come from?",
        "answer": "A gray cloud",
        "options": [
          "A river",
          "A gray cloud",
          "A fountain"
        ]
      },
      {
        "question": "Where did Pip land?",
        "answer": "On a pink rosebud",
        "options": [
          "In a puddle",
          "On a pink rosebud",
          "On a rock"
        ]
      },
      {
        "question": "What happened to the rose?",
        "answer": "It bloomed with fragrance",
        "options": [
          "It withered",
          "It bloomed with fragrance",
          "It broke"
        ]
      }
    ],
    "moral": "Every little act of kindness helps something beautiful bloom!"
  },
  {
    "id": 30,
    "title": "The Sleepy Caterpillar",
    "image": "🐛",
    "category": "Animals",
    "color": "#6AB04C",
    "gradient": [
      "#6AB04C",
      "#4834D4"
    ],
    "readTime": "2 min",
    "words": [
      "Caterpillar",
      "Leaf",
      "Cocoon",
      "Sleep",
      "Wings"
    ],
    "content": "Clyde was a plump green caterpillar who crawled along a sturdy raspberry vine. Clyde munched tasty green leaves until he grew round and sleepy. He found a cozy twig and spun a silky brown chrysalis around himself. Clyde slept peacefully all through the windy autumn and cold winter, dreaming of the day he would wake up with colorful butterfly wings.",
    "comprehension": [
      {
        "question": "What was Clyde doing on the vine?",
        "answer": "Eating green leaves",
        "options": [
          "Sleeping on stones",
          "Eating green leaves",
          "Singing"
        ]
      },
      {
        "question": "What did Clyde spin around himself?",
        "answer": "A silky chrysalis",
        "options": [
          "A spiderweb",
          "A silky chrysalis",
          "A blanket"
        ]
      },
      {
        "question": "What did Clyde dream of becoming?",
        "answer": "A colorful butterfly",
        "options": [
          "A bird",
          "A colorful butterfly",
          "A beetle"
        ]
      }
    ],
    "moral": "Patience and quiet rest bring magical transformations!"
  },
  {
    "id": 31,
    "title": "The Golden Winged Butterfly",
    "image": "🦋",
    "category": "Fantasy",
    "color": "#F9CA24",
    "gradient": [
      "#F9CA24",
      "#F0932B"
    ],
    "readTime": "2 min",
    "words": [
      "Butterfly",
      "Wings",
      "Golden",
      "Breeze",
      "Petals"
    ],
    "content": "When springtime arrived, the chrysalis opened, and out stepped a gorgeous butterfly with golden velvet wings. The butterfly stretched its wings in the morning sunshine and floated into the warm breeze. Children laughed with joy as the golden butterfly danced from flower to flower, pollinating the blossoms and filling the garden with magical color.",
    "comprehension": [
      {
        "question": "What color were the butterfly’s wings?",
        "answer": "Golden velvet",
        "options": [
          "Plain black",
          "Golden velvet",
          "Green"
        ]
      },
      {
        "question": "When did the butterfly emerge?",
        "answer": "In springtime",
        "options": [
          "In winter",
          "In springtime",
          "At night"
        ]
      },
      {
        "question": "What did the butterfly do in the garden?",
        "answer": "Danced from flower to flower",
        "options": [
          "Ate fruit",
          "Danced from flower to flower",
          "Slept"
        ]
      }
    ],
    "moral": "Change brings forth new beauty and joyful adventures!"
  },
  {
    "id": 32,
    "title": "Percy the Playful Puppy",
    "image": "🐶",
    "category": "Animals",
    "color": "#E17055",
    "gradient": [
      "#E17055",
      "#D63031"
    ],
    "readTime": "2 min",
    "words": [
      "Puppy",
      "Bark",
      "Tail",
      "Play",
      "Ball"
    ],
    "content": "Percy was an energetic brown puppy with floppy ears and a tail that never stopped wagging. Percy loved playing fetch in the yard with his red tennis ball. When the ball rolled behind the wooden shed, Percy carefully nudged it out with his wet nose. He ran back and dropped the ball at young Ben’s feet, giving a happy yip and waiting for the next throw.",
    "comprehension": [
      {
        "question": "What toy did Percy play with?",
        "answer": "A red tennis ball",
        "options": [
          "A wooden stick",
          "A red tennis ball",
          "A squeaky shoe"
        ]
      },
      {
        "question": "Where did the ball roll?",
        "answer": "Behind the wooden shed",
        "options": [
          "In the pool",
          "Behind the wooden shed",
          "Under a car"
        ]
      },
      {
        "question": "What was Percy’s tail doing?",
        "answer": "Wagging constantly",
        "options": [
          "Tucked away",
          "Wagging constantly",
          "Still"
        ]
      }
    ],
    "moral": "Active play and joyful games keep puppies and kids healthy!"
  },
  {
    "id": 33,
    "title": "The Whispering Pine Tree",
    "image": "🌲",
    "category": "Nature",
    "color": "#1B1464",
    "gradient": [
      "#1B1464",
      "#006266"
    ],
    "readTime": "2 min",
    "words": [
      "Pine Tree",
      "Needles",
      "Wind",
      "Birds",
      "Nest"
    ],
    "content": "High on a breezy hillside stood an evergreen pine tree with long fragrant needles. Even when cold winter winds blew and other trees lost their leaves, the pine tree stayed green and strong. Forest birds built cozy nests deep inside its thick branches to stay warm. The tree whispered soft melodies in the wind, keeping all the little birds safe all winter.",
    "comprehension": [
      {
        "question": "What kind of tree was it?",
        "answer": "An evergreen pine tree",
        "options": [
          "An apple tree",
          "An evergreen pine tree",
          "A palm tree"
        ]
      },
      {
        "question": "Did the pine tree lose its leaves in winter?",
        "answer": "No, it stayed green",
        "options": [
          "Yes, they fell",
          "No, it stayed green",
          "They turned red"
        ]
      },
      {
        "question": "Who nested in its branches?",
        "answer": "Forest birds",
        "options": [
          "Owls only",
          "Forest birds",
          "Squirrels only"
        ]
      }
    ],
    "moral": "Stand strong through tough seasons and shelter those in need!"
  },
  {
    "id": 34,
    "title": "Fiona the Pink Flamingo",
    "image": "🦩",
    "category": "Animals",
    "color": "#FD79A8",
    "gradient": [
      "#FD79A8",
      "#E84393"
    ],
    "readTime": "2 min",
    "words": [
      "Flamingo",
      "Pink",
      "Feathers",
      "Balance",
      "Lake"
    ],
    "content": "Fiona was a graceful flamingo who lived in a warm sparkling lake. Fiona had bright pink feathers and long slender legs. She loved practicing her balance, standing calmly on just one leg while the sunset painted the sky in shades of peach and violet. Her flamingo friends gathered around and copied her graceful pose, standing peacefully like statues on the water.",
    "comprehension": [
      {
        "question": "What color were Fiona’s feathers?",
        "answer": "Bright pink",
        "options": [
          "Blue",
          "Bright pink",
          "Yellow"
        ]
      },
      {
        "question": "How did Fiona balance?",
        "answer": "On one leg",
        "options": [
          "On two wings",
          "On one leg",
          "On her tail"
        ]
      },
      {
        "question": "Where did Fiona live?",
        "answer": "In a warm sparkling lake",
        "options": [
          "In a forest",
          "In a warm sparkling lake",
          "In a cave"
        ]
      }
    ],
    "moral": "Practice calm balance and poise in everything you do!"
  },
  {
    "id": 35,
    "title": "The Gentle Moonbeam",
    "image": "🌙",
    "category": "Fantasy",
    "color": "#6C5CE7",
    "gradient": [
      "#6C5CE7",
      "#4834D4"
    ],
    "readTime": "2 min",
    "words": [
      "Moonbeam",
      "Night",
      "Window",
      "Sleep",
      "Peace"
    ],
    "content": "When the grandfather clock struck eight, a silver moonbeam slipped through the bedroom window. The moonbeam shone softly on the bookshelf, lit up the teddy bear sitting on the chair, and rested gently on young Leo’s forehead. It whispered of sweet dreams and starry skies, helping Leo close his eyes and drift into peaceful sleep.",
    "comprehension": [
      {
        "question": "What entered through the window?",
        "answer": "A silver moonbeam",
        "options": [
          "A bird",
          "A silver moonbeam",
          "A breeze"
        ]
      },
      {
        "question": "What time did the clock strike?",
        "answer": "Eight o’clock",
        "options": [
          "Ten o’clock",
          "Eight o’clock",
          "Six o’clock"
        ]
      },
      {
        "question": "Who was sleeping in the room?",
        "answer": "Young Leo",
        "options": [
          "Benny",
          "Young Leo",
          "Sam"
        ]
      }
    ],
    "moral": "Quiet evenings bring sweet dreams and restful sleep!"
  },
  {
    "id": 36,
    "title": "Chester the Squirrel’s Acorn",
    "image": "🐿️",
    "category": "Animals",
    "color": "#E58E26",
    "gradient": [
      "#E58E26",
      "#B71540"
    ],
    "readTime": "2 min",
    "words": [
      "Squirrel",
      "Acorn",
      "Burrow",
      "Oak",
      "Winter"
    ],
    "content": "Chester was a quick little squirrel with a bushy gray tail. In the autumn, Chester gathered plump brown acorns under the ancient oak tree. Instead of eating them all right away, Chester buried a dozen acorns in the garden patch for the snowy winter days. When chilly snow covered the grass, Chester happily dug up his stored feast and enjoyed a warm dinner.",
    "comprehension": [
      {
        "question": "What did Chester gather?",
        "answer": "Plump brown acorns",
        "options": [
          "Berries",
          "Plump brown acorns",
          "Mushrooms"
        ]
      },
      {
        "question": "Where did Chester bury the acorns?",
        "answer": "In the garden patch",
        "options": [
          "In the river",
          "In the garden patch",
          "Under a rock"
        ]
      },
      {
        "question": "Why did Chester store food?",
        "answer": "For snowy winter days",
        "options": [
          "To throw at birds",
          "For snowy winter days",
          "For fun"
        ]
      }
    ],
    "moral": "Planning ahead today ensures comfort and safety tomorrow!"
  },
  {
    "id": 37,
    "title": "The Friendly Wooden Clock",
    "image": "⏰",
    "category": "Everyday",
    "color": "#EA2027",
    "gradient": [
      "#EA2027",
      "#EE5A24"
    ],
    "readTime": "2 min",
    "words": [
      "Clock",
      "Tick",
      "Tock",
      "Time",
      "Morning"
    ],
    "content": "Tick, tock, tick, tock! sang the wooden clock on the living room mantelpiece. Its golden pendulum swung back and forth with a steady comforting beat. The clock cheerfully chimed when it was time for breakfast, when school started, and when bedtime stories began. It never ran too fast and never ran too slow, keeping time faithfully for the whole family.",
    "comprehension": [
      {
        "question": "What sound did the clock make?",
        "answer": "Tick, tock, tick, tock",
        "options": [
          "Beep beep",
          "Tick, tock, tick, tock",
          "Ding dong only"
        ]
      },
      {
        "question": "What swung back and forth?",
        "answer": "A golden pendulum",
        "options": [
          "The clock hands",
          "A golden pendulum",
          "The roof"
        ]
      },
      {
        "question": "Where was the clock placed?",
        "answer": "On the mantelpiece",
        "options": [
          "In the basement",
          "On the mantelpiece",
          "Under a table"
        ]
      }
    ],
    "moral": "Being steady and reliable makes you someone others can trust!"
  },
  {
    "id": 38,
    "title": "Bluebird’s Cozy Spring Nest",
    "image": "🐦",
    "category": "Nature",
    "color": "#12CBC4",
    "gradient": [
      "#12CBC4",
      "#0652DD"
    ],
    "readTime": "2 min",
    "words": [
      "Bluebird",
      "Nest",
      "Twigs",
      "Eggs",
      "Spring"
    ],
    "content": "Barnaby the bluebird flew around the orchard looking for the best building materials. He picked up tiny twigs, soft dry moss, and bits of fluffy wool dropped by pasture sheep. High in an apple tree, Barnaby wove a round, snug nest. His partner laid three sky-blue eggs inside, keeping them warm under her feathers until three hungry baby birds hatched.",
    "comprehension": [
      {
        "question": "What color were the bird’s feathers?",
        "answer": "Bright blue",
        "options": [
          "Red",
          "Bright blue",
          "Yellow"
        ]
      },
      {
        "question": "What did Barnaby use to build the nest?",
        "answer": "Twigs, moss, and wool",
        "options": [
          "Mud and stones",
          "Twigs, moss, and wool",
          "Leaves only"
        ]
      },
      {
        "question": "How many eggs were in the nest?",
        "answer": "Three sky-blue eggs",
        "options": [
          "Five",
          "Three sky-blue eggs",
          "One"
        ]
      }
    ],
    "moral": "A cozy home built with love and care protects the family!"
  },
  {
    "id": 39,
    "title": "Sammy the Patient Snail",
    "image": "🐌",
    "category": "Animals",
    "color": "#C4E538",
    "gradient": [
      "#C4E538",
      "#009432"
    ],
    "readTime": "2 min",
    "words": [
      "Snail",
      "Shell",
      "Slow",
      "Path",
      "Garden"
    ],
    "content": "Sammy the little garden snail carried a beautiful spiral shell on his back. Other garden insects zoomed past on wings and quick legs, but Sammy was never in a rush. He glided slowly across smooth stepping stones, enjoying the sweet scent of wet earth and clover blossoms. Sammy reached the big lettuce leaf right on time for lunch, smiling at the journey.",
    "comprehension": [
      {
        "question": "What did Sammy carry on his back?",
        "answer": "A spiral shell",
        "options": [
          "A backpack",
          "A spiral shell",
          "A leaf"
        ]
      },
      {
        "question": "Was Sammy in a rush?",
        "answer": "No, he moved slowly",
        "options": [
          "Yes, he ran",
          "No, he moved slowly",
          "He flew"
        ]
      },
      {
        "question": "Where was Sammy heading?",
        "answer": "To a big lettuce leaf",
        "options": [
          "To the ocean",
          "To a big lettuce leaf",
          "Underground"
        ]
      }
    ],
    "moral": "Take your time and enjoy the journey step by step!"
  },
  {
    "id": 40,
    "title": "The Pitter Patter Raindrops",
    "image": "🌧️",
    "category": "Nature",
    "color": "#0652DD",
    "gradient": [
      "#0652DD",
      "#1289A5"
    ],
    "readTime": "2 min",
    "words": [
      "Rain",
      "Drops",
      "Patter",
      "Window",
      "Green"
    ],
    "content": "Pitter, patter, pitter, patter! Raindrops tapped gently against the windowpane like tiny dancing fingers. Outside, dry garden bushes soaked in the cool water, and green grass turned a brighter emerald shade. Little worms peeked out of the soil, and ducks splashed in the driveway puddles. Rain brought fresh life and sweet smells to the whole neighborhood.",
    "comprehension": [
      {
        "question": "What sound did raindrops make?",
        "answer": "Pitter, patter",
        "options": [
          "Boom boom",
          "Pitter, patter",
          "Click clack"
        ]
      },
      {
        "question": "What happened to the grass in the rain?",
        "answer": "Turned brighter green",
        "options": [
          "Turned brown",
          "Turned brighter green",
          "Withered"
        ]
      },
      {
        "question": "Who splashed in the driveway puddles?",
        "answer": "Ducks",
        "options": [
          "Cats",
          "Ducks",
          "Robots"
        ]
      }
    ],
    "moral": "Rain brings fresh life and nourishment to all living things!"
  },
  {
    "id": 41,
    "title": "Freddie the Fox’s Warm Scarf",
    "image": "🦊",
    "category": "Animals",
    "color": "#FF7675",
    "gradient": [
      "#FF7675",
      "#D63031"
    ],
    "readTime": "2 min",
    "words": [
      "Fox",
      "Scarf",
      "Autumn",
      "Leaves",
      "Warm"
    ],
    "content": "Autumn winds blew cool air through the forest, scattering orange and golden leaves. Freddie the little fox wore a knitted orange scarf wrapped snugly around his neck. Freddie trotted through the woods, gathering pinecones for an art project. When he saw a little mouse shivering near a tree root, Freddie unwrapped half his long scarf and tucked the mouse in warmth.",
    "comprehension": [
      {
        "question": "What did Freddie wear around his neck?",
        "answer": "A knitted orange scarf",
        "options": [
          "A gold chain",
          "A knitted orange scarf",
          "A tie"
        ]
      },
      {
        "question": "What season was it in the forest?",
        "answer": "Autumn",
        "options": [
          "Summer",
          "Autumn",
          "Spring"
        ]
      },
      {
        "question": "Who did Freddie shelter with his scarf?",
        "answer": "A shivering little mouse",
        "options": [
          "A squirrel",
          "A shivering little mouse",
          "A bird"
        ]
      }
    ],
    "moral": "A kind heart always finds a way to share warmth!"
  },
  {
    "id": 42,
    "title": "The Cheerful Red Tractor",
    "image": "🚜",
    "category": "Everyday",
    "color": "#D63031",
    "gradient": [
      "#D63031",
      "#922B21"
    ],
    "readTime": "2 min",
    "words": [
      "Tractor",
      "Farm",
      "Field",
      "Plow",
      "Wheels"
    ],
    "content": "Farmer John drove a bright red tractor with two giant rear wheels. Chug, chug, putter, putter! The tractor plowed long straight furrows into the rich brown soil of the cornfield. Crows hopped behind looking for stray seeds, and the warm sun shone overhead. With the tractor’s hard work, the whole field was planted and ready to grow tall sweet corn.",
    "comprehension": [
      {
        "question": "What color was the tractor?",
        "answer": "Bright red",
        "options": [
          "Blue",
          "Bright red",
          "Yellow"
        ]
      },
      {
        "question": "Who drove the tractor?",
        "answer": "Farmer John",
        "options": [
          "Grandpa",
          "Farmer John",
          "Benny"
        ]
      },
      {
        "question": "What crop was planted in the field?",
        "answer": "Sweet corn",
        "options": [
          "Wheat only",
          "Sweet corn",
          "Pumpkins"
        ]
      }
    ],
    "moral": "Hard work and good tools help feed our communities!"
  },
  {
    "id": 43,
    "title": "The Bedtime Lullaby Star",
    "image": "✨",
    "category": "Fantasy",
    "color": "#FEEAA7",
    "gradient": [
      "#FEEAA7",
      "#FDCB6E"
    ],
    "readTime": "2 min",
    "words": [
      "Lullaby",
      "Star",
      "Bedtime",
      "Night",
      "Dreams"
    ],
    "content": "When dusk fell over the valley, Starla the evening star appeared first in the lavender sky. Starla hummed a soft, sweet lullaby that drifted on the night breeze into open windows. Baby deer curled into the mossy grass, baby birds tucked heads under wings, and little children pulled blankets up to their chins, falling into gentle dreams.",
    "comprehension": [
      {
        "question": "When did Starla appear?",
        "answer": "At dusk in the lavender sky",
        "options": [
          "At noon",
          "At dusk in the lavender sky",
          "In the morning"
        ]
      },
      {
        "question": "What did Starla hum?",
        "answer": "A soft sweet lullaby",
        "options": [
          "A loud song",
          "A soft sweet lullaby",
          "A whistle"
        ]
      },
      {
        "question": "What did the animals do when they heard the lullaby?",
        "answer": "Fell asleep gently",
        "options": [
          "Started running",
          "Fell asleep gently",
          "Cried"
        ]
      }
    ],
    "moral": "Peaceful thoughts lead to sweet and restful dreams!"
  },
  {
    "id": 44,
    "title": "Hazel the Little Hedgehog",
    "image": "🦔",
    "category": "Animals",
    "color": "#A29BFE",
    "gradient": [
      "#A29BFE",
      "#6C5CE7"
    ],
    "readTime": "2 min",
    "words": [
      "Hedgehog",
      "Prickles",
      "Leaves",
      "Roll",
      "Apples"
    ],
    "content": "Hazel was a small brown hedgehog covered in soft quills. When autumn arrived, Hazel loved walking under the pear trees. If a curious dog came too close, Hazel curled into a tight prickly ball until the coast was clear. Once safe, Hazel rolled across a pile of fallen golden leaves, sticking sweet wild berries on her quills to carry home to her nest.",
    "comprehension": [
      {
        "question": "What covered Hazel’s back?",
        "answer": "Soft quills",
        "options": [
          "Fur",
          "Soft quills",
          "Scales"
        ]
      },
      {
        "question": "What did Hazel do when scared?",
        "answer": "Curled into a tight ball",
        "options": [
          "Ran away fast",
          "Curled into a tight ball",
          "Climbed a tree"
        ]
      },
      {
        "question": "What did Hazel carry on her quills?",
        "answer": "Sweet wild berries",
        "options": [
          "Leaves only",
          "Sweet wild berries",
          "Coins"
        ]
      }
    ],
    "moral": "Stay safe and use your natural gifts wisely!"
  },
  {
    "id": 45,
    "title": "The Grasshopper’s Green Fiddle",
    "image": "🦗",
    "category": "Nature",
    "color": "#55EFC4",
    "gradient": [
      "#55EFC4",
      "#00B894"
    ],
    "readTime": "2 min",
    "words": [
      "Grasshopper",
      "Fiddle",
      "Music",
      "Meadow",
      "Summer"
    ],
    "content": "Grover the grasshopper loved the warm summer afternoon. He sat on a tall blade of Timothy grass and rubbed his back legs together like a tiny green fiddle. Chirp-chirp, zzz-zzz! The cheerful music floated over the meadow, making ladybugs dance and field mice clap their little paws. Grover loved bringing smiles to the garden with his cheerful tunes.",
    "comprehension": [
      {
        "question": "How did Grover make music?",
        "answer": "Rubbed his back legs",
        "options": [
          "With a flute",
          "Rubbed his back legs",
          "Sang loud"
        ]
      },
      {
        "question": "Where did Grover sit?",
        "answer": "On a tall blade of grass",
        "options": [
          "In a flower pot",
          "On a tall blade of grass",
          "On a stone"
        ]
      },
      {
        "question": "Who danced to the music?",
        "answer": "Ladybugs",
        "options": [
          "Frogs",
          "Ladybugs",
          "Fish"
        ]
      }
    ],
    "moral": "Share your joyful melodies with everyone around you!"
  },
  {
    "id": 46,
    "title": "Penny the Carrier Pigeon",
    "image": "🕊️",
    "category": "Adventure",
    "color": "#81ECEC",
    "gradient": [
      "#81ECEC",
      "#00CEC9"
    ],
    "readTime": "2 min",
    "words": [
      "Pigeon",
      "Letter",
      "Wings",
      "Message",
      "Fly"
    ],
    "content": "Penny was a gentle gray pigeon with iridescent green neck feathers. Penny carried a tiny rolled scroll in a leather pouch tied to her foot. She flew smoothly over rolling green pastures, crossed the stone village bridge, and landed safely on the postmaster’s balcony. The note had a sweet birthday wish from a grandmother to her little grandson.",
    "comprehension": [
      {
        "question": "What did Penny carry in her pouch?",
        "answer": "A tiny rolled scroll",
        "options": [
          "Food",
          "A tiny rolled scroll",
          "A key"
        ]
      },
      {
        "question": "What did Penny fly over?",
        "answer": "Pastures and stone bridge",
        "options": [
          "Mountains only",
          "Pastures and stone bridge",
          "The sea"
        ]
      },
      {
        "question": "What was the message about?",
        "answer": "A sweet birthday wish",
        "options": [
          "A secret code",
          "A sweet birthday wish",
          "A shopping list"
        ]
      }
    ],
    "moral": "Messages of love connect hearts across long distances!"
  },
  {
    "id": 47,
    "title": "The Smooth River Pebble",
    "image": "🪨",
    "category": "Nature",
    "color": "#DFE6E9",
    "gradient": [
      "#DFE6E9",
      "#B2BEC3"
    ],
    "readTime": "2 min",
    "words": [
      "Pebble",
      "River",
      "Water",
      "Smooth",
      "Shine"
    ],
    "content": "Pip the little stone rested on the bed of a sparkling mountain brook. Over many years, the cool rushing water tumbled Pip gently over sand and moss, washing away all rough edges until Pip was as smooth as silk. Pip shone like a polished gem under the clear sunlit water, providing a cozy resting spot for passing baby minnows.",
    "comprehension": [
      {
        "question": "Where did the pebble rest?",
        "answer": "In a mountain brook",
        "options": [
          "On a dry road",
          "In a mountain brook",
          "In a bird nest"
        ]
      },
      {
        "question": "What made the stone smooth?",
        "answer": "Cool rushing water",
        "options": [
          "A hammer",
          "Cool rushing water",
          "Wind"
        ]
      },
      {
        "question": "Who rested on the pebble?",
        "answer": "Baby minnows",
        "options": [
          "Bees",
          "Baby minnows",
          "Butterflies"
        ]
      }
    ],
    "moral": "Patience and gentle journeys shape us into our best selves!"
  },
  {
    "id": 48,
    "title": "Milo the Merry Little Monkey",
    "image": "🐵",
    "category": "Animals",
    "color": "#FDCB6E",
    "gradient": [
      "#FDCB6E",
      "#E17055"
    ],
    "readTime": "2 min",
    "words": [
      "Monkey",
      "Jungle",
      "Vine",
      "Banana",
      "Swing"
    ],
    "content": "Milo lived in the leafy green canopy of a tropical rain forest. Milo loved swinging from vine to vine with his strong curly tail. When Milo found a bunch of ripe yellow bananas on a high tree branch, he didn’t eat them alone. He chattered happily, calling his monkey cousins to swing over and enjoy a delicious jungle breakfast together.",
    "comprehension": [
      {
        "question": "Where did Milo live?",
        "answer": "In a tropical rain forest",
        "options": [
          "In a desert",
          "In a tropical rain forest",
          "In a mountain cave"
        ]
      },
      {
        "question": "What did Milo use to swing on vines?",
        "answer": "His strong curly tail",
        "options": [
          "His teeth",
          "His strong curly tail",
          "A rope"
        ]
      },
      {
        "question": "What food did Milo find?",
        "answer": "Ripe yellow bananas",
        "options": [
          "Apples",
          "Ripe yellow bananas",
          "Berries"
        ]
      }
    ],
    "moral": "Celebrations and sweet treats are best when shared with family!"
  },
  {
    "id": 49,
    "title": "The Cozy Patchwork Quilt",
    "image": "🛏️",
    "category": "Everyday",
    "color": "#FAB1A0",
    "gradient": [
      "#FAB1A0",
      "#E17055"
    ],
    "readTime": "2 min",
    "words": [
      "Quilt",
      "Patchwork",
      "Bed",
      "Warm",
      "Sleep"
    ],
    "content": "Grandmother stitched a colorful patchwork quilt made of squares of floral cloth, blue denim, and soft yellow cotton. Every square had a memory of a summer dress or baby shirt. Young Clara pulled the quilt up to her shoulders on a cold rainy night. The quilt felt like a warm, loving hug, and Clara slept soundly until the morning birds began to sing.",
    "comprehension": [
      {
        "question": "Who made the patchwork quilt?",
        "answer": "Grandmother",
        "options": [
          "A factory",
          "Grandmother",
          "Clara"
        ]
      },
      {
        "question": "What fabrics were in the quilt?",
        "answer": "Floral, denim, and cotton",
        "options": [
          "Wool only",
          "Floral, denim, and cotton",
          "Plastic"
        ]
      },
      {
        "question": "How did the quilt feel to Clara?",
        "answer": "Like a warm loving hug",
        "options": [
          "Cold and heavy",
          "Like a warm loving hug",
          "Rough"
        ]
      }
    ],
    "moral": "Things crafted with love carry warmth across generations!"
  },
  {
    "id": 50,
    "title": "The Smiling Morning Sun",
    "image": "☀️",
    "category": "Nature",
    "color": "#FFEAA7",
    "gradient": [
      "#FFEAA7",
      "#FDCB6E"
    ],
    "readTime": "2 min",
    "words": [
      "Sun",
      "Morning",
      "Light",
      "Warmth",
      "Awake"
    ],
    "content": "At six o’clock in the morning, the golden sun climbed gently over the eastern hills. Its warm rays reached into the barn, and the rooster crowed: Cock-a-doodle-doo! The light touched the garden flowers, and they opened dewy petals. Finally, sunlight peeked through bedroom curtains, warming children’s cheeks and welcoming everyone to a brand new day of learning.",
    "comprehension": [
      {
        "question": "What time did the sun rise?",
        "answer": "At six in the morning",
        "options": [
          "At noon",
          "At six in the morning",
          "At night"
        ]
      },
      {
        "question": "Who crowed when the sun appeared?",
        "answer": "The rooster",
        "options": [
          "The dog",
          "The rooster",
          "The owl"
        ]
      },
      {
        "question": "What did the sunlight do to flowers?",
        "answer": "Helped petals open",
        "options": [
          "Closed them",
          "Helped petals open",
          "Dried them up"
        ]
      }
    ],
    "moral": "Every new morning is a fresh opportunity to learn and shine!"
  },
  {
    "id": 51,
    "title": "Bobby’s Bright Yellow Boots",
    "image": "🥾",
    "category": "Everyday",
    "color": "#F1C40F",
    "gradient": [
      "#F1C40F",
      "#F39C12"
    ],
    "readTime": "2 min",
    "words": [
      "Boots",
      "Puddle",
      "Splash",
      "Rain",
      "Yellow"
    ],
    "content": "Bobby put on his waterproof bright yellow rubber boots and stepped into the garden after a morning shower. Splish, splash! Bobby leaped right into the middle of a clear rainwater puddle. Water droplets flew up like sparkling diamonds. His puppy wagged its tail and barked happily, and Bobby laughed with pure joy as they explored the fresh wet grass.",
    "comprehension": [
      {
        "question": "What color were Bobby’s boots?",
        "answer": "Bright yellow",
        "options": [
          "Blue",
          "Bright yellow",
          "Green"
        ]
      },
      {
        "question": "What did Bobby splash into?",
        "answer": "A clear rainwater puddle",
        "options": [
          "A mud pit",
          "A clear rainwater puddle",
          "A river"
        ]
      },
      {
        "question": "Who explored the wet grass with Bobby?",
        "answer": "His puppy",
        "options": [
          "His kitten",
          "His puppy",
          "A duck"
        ]
      }
    ],
    "moral": "Find simple joy and fun in everyday rainy day adventures!"
  },
  {
    "id": 52,
    "title": "The Sweet Golden Honeycomb",
    "image": "🍯",
    "category": "Nature",
    "color": "#E67E22",
    "gradient": [
      "#E67E22",
      "#D35400"
    ],
    "readTime": "2 min",
    "words": [
      "Honeycomb",
      "Honey",
      "Bees",
      "Sweet",
      "Autumn"
    ],
    "content": "Deep inside the hollow trunk of a safe old maple tree, bees built hexagonal wax cells filled with pure golden honey. As the autumn days grew brisk, the honey shone like amber liquid sunshine. The bees kept the comb clean and safe, ensuring the whole hive had nourishing sweetness throughout the chilly winter season ahead.",
    "comprehension": [
      {
        "question": "Where was the honeycomb built?",
        "answer": "In a hollow maple tree",
        "options": [
          "On the ground",
          "In a hollow maple tree",
          "In a shed"
        ]
      },
      {
        "question": "What shape were the wax cells?",
        "answer": "Hexagonal cells",
        "options": [
          "Round circles",
          "Hexagonal cells",
          "Squares"
        ]
      },
      {
        "question": "What was inside the honeycomb?",
        "answer": "Pure golden honey",
        "options": [
          "Water only",
          "Pure golden honey",
          "Seeds"
        ]
      }
    ],
    "moral": "Careful preparation and structure create lasting abundance!"
  }
];

export default READING_STORIES;
