// src/screens/ukg/math/ukgMathData.js
// Single Source of Truth: Comprehensive 100-Question UKG Math Datasets
// Topics: 100 Mega Quiz, Numbers 1-100, Before/After/Between, Missing Numbers, Addition, Subtraction,
// Tables 1/2/3, Shapes 2D/3D, Comparisons (> < =), Patterns, Positions, Time & Indian Money.


export const TOPICS = [
  {
    "id": "quiz",
    "title": "Mega Math Quiz",
    "subtitle": "100 Fun UKG Questions & Challenges",
    "emoji": "🏆",
    "category": "quiz",
    "color": "#E11D48",
    "gradient": [
      "#E11D48",
      "#FB7185"
    ],
    "countBadge": "100 Questions"
  },
  {
    "id": "numbers",
    "title": "Numbers 1–100",
    "subtitle": "Count, Read & Learn 1 to 100",
    "emoji": "🔢",
    "category": "numbers",
    "color": "#FF4757",
    "gradient": [
      "#FF4757",
      "#FF6B81"
    ],
    "countBadge": "100 Numbers"
  },
  {
    "id": "before_after",
    "title": "Before & After",
    "subtitle": "Before, Between & After Numbers",
    "emoji": "↔️",
    "category": "numbers",
    "color": "#2ED573",
    "gradient": [
      "#2ED573",
      "#7BED9F"
    ],
    "countBadge": "50 Questions"
  },
  {
    "id": "missing",
    "title": "Missing Numbers",
    "subtitle": "Find the missing number on track",
    "emoji": "❓",
    "category": "numbers",
    "color": "#1E90FF",
    "gradient": [
      "#1E90FF",
      "#70A1FF"
    ],
    "countBadge": "50 Questions"
  },
  {
    "id": "addition",
    "title": "Addition Sums",
    "subtitle": "Add with cute picture objects",
    "emoji": "➕",
    "category": "math",
    "color": "#FF6348",
    "gradient": [
      "#FF6348",
      "#FF7F50"
    ],
    "countBadge": "50 Sums"
  },
  {
    "id": "subtraction",
    "title": "Subtraction",
    "subtitle": "Visual take away with fun items",
    "emoji": "➖",
    "category": "math",
    "color": "#9B59B6",
    "gradient": [
      "#9B59B6",
      "#BE2EDD"
    ],
    "countBadge": "50 Sums"
  },
  {
    "id": "table_1",
    "title": "Table of 1 & 3",
    "subtitle": "Multiplication chants & practice",
    "emoji": "📚",
    "category": "tables",
    "color": "#20BF6B",
    "gradient": [
      "#20BF6B",
      "#26DE81"
    ],
    "countBadge": "50 Practices"
  },
  {
    "id": "table_2",
    "title": "Table of 2",
    "subtitle": "Skip counting & Table 2 × 1 to 20",
    "emoji": "📖",
    "category": "tables",
    "color": "#FA8231",
    "gradient": [
      "#FA8231",
      "#FD9644"
    ],
    "countBadge": "50 Practices"
  },
  {
    "id": "shapes",
    "title": "Shapes & 3D",
    "subtitle": "Circles, Squares & 3D Objects",
    "emoji": "🔷",
    "category": "shapes",
    "color": "#0FB9B1",
    "gradient": [
      "#0FB9B1",
      "#2BCBBA"
    ],
    "countBadge": "50 Shapes"
  },
  {
    "id": "comparison",
    "title": "Compare & Signs",
    "subtitle": "> Greater, < Less, = Equal & Big/Small",
    "emoji": "⚖️",
    "category": "numbers",
    "color": "#45AAF2",
    "gradient": [
      "#45AAF2",
      "#2D98DA"
    ],
    "countBadge": "50 Comparisons"
  },
  {
    "id": "patterns",
    "title": "Patterns",
    "subtitle": "Fun repeating shape & emoji trains",
    "emoji": "🧩",
    "category": "shapes",
    "color": "#8854D0",
    "gradient": [
      "#8854D0",
      "#A55EEA"
    ],
    "countBadge": "50 Patterns"
  },
  {
    "id": "positions",
    "title": "Positions & Space",
    "subtitle": "Top/Bottom, In/Out, Up/Down",
    "emoji": "📍",
    "category": "shapes",
    "color": "#EB3B5A",
    "gradient": [
      "#EB3B5A",
      "#FC5C65"
    ],
    "countBadge": "50 Positions"
  },
  {
    "id": "time",
    "title": "Time & Calendar",
    "subtitle": "Clock Hours, Days & Months",
    "emoji": "🕐",
    "category": "logic",
    "color": "#3867D6",
    "gradient": [
      "#3867D6",
      "#4B7BEC"
    ],
    "countBadge": "50 Questions"
  },
  {
    "id": "money",
    "title": "Indian Money",
    "subtitle": "Rupee Coins, Notes & Shopping",
    "emoji": "💰",
    "category": "logic",
    "color": "#10AC84",
    "gradient": [
      "#10AC84",
      "#1DD1A1"
    ],
    "countBadge": "50 Questions"
  }
];

export const QUIZ_100 = [
  {
    "id": 1,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🍎 are there? Count carefully!",
    "display": "🍎",
    "count": 1,
    "emoji": "🍎",
    "options": [
      1,
      3,
      2
    ],
    "answer": 1,
    "speech": "There are 1 🍎! Great counting!"
  },
  {
    "id": 2,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🎈 are there? Count carefully!",
    "display": "🎈 🎈",
    "count": 2,
    "emoji": "🎈",
    "options": [
      3,
      2,
      1
    ],
    "answer": 2,
    "speech": "There are 2 🎈! Great counting!"
  },
  {
    "id": 3,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many ⭐ are there? Count carefully!",
    "display": "⭐ ⭐ ⭐",
    "count": 3,
    "emoji": "⭐",
    "options": [
      2,
      3,
      4
    ],
    "answer": 3,
    "speech": "There are 3 ⭐! Great counting!"
  },
  {
    "id": 4,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🚗 are there? Count carefully!",
    "display": "🚗 🚗 🚗 🚗",
    "count": 4,
    "emoji": "🚗",
    "options": [
      4,
      3,
      5
    ],
    "answer": 4,
    "speech": "There are 4 🚗! Great counting!"
  },
  {
    "id": 5,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🌸 are there? Count carefully!",
    "display": "🌸 🌸 🌸 🌸 🌸",
    "count": 5,
    "emoji": "🌸",
    "options": [
      6,
      4,
      5
    ],
    "answer": 5,
    "speech": "There are 5 🌸! Great counting!"
  },
  {
    "id": 6,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🍦 are there? Count carefully!",
    "display": "🍦 🍦 🍦 🍦 🍦 🍦",
    "count": 6,
    "emoji": "🍦",
    "options": [
      7,
      5,
      6
    ],
    "answer": 6,
    "speech": "There are 6 🍦! Great counting!"
  },
  {
    "id": 7,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🍭 are there? Count carefully!",
    "display": "🍭 🍭 🍭 🍭 🍭 🍭 🍭",
    "count": 7,
    "emoji": "🍭",
    "options": [
      8,
      6,
      7
    ],
    "answer": 7,
    "speech": "There are 7 🍭! Great counting!"
  },
  {
    "id": 8,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🐶 are there? Count carefully!",
    "display": "🐶 🐶 🐶 🐶 🐶 🐶 🐶 🐶",
    "count": 8,
    "emoji": "🐶",
    "options": [
      8,
      9,
      7
    ],
    "answer": 8,
    "speech": "There are 8 🐶! Great counting!"
  },
  {
    "id": 9,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🐱 are there? Count carefully!",
    "display": "🐱 🐱 🐱 🐱 🐱 🐱 🐱 🐱 🐱",
    "count": 9,
    "emoji": "🐱",
    "options": [
      10,
      9,
      8
    ],
    "answer": 9,
    "speech": "There are 9 🐱! Great counting!"
  },
  {
    "id": 10,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many ⚽ are there? Count carefully!",
    "display": "⚽ ⚽ ⚽ ⚽ ⚽ ⚽ ⚽ ⚽ ⚽ ⚽",
    "count": 10,
    "emoji": "⚽",
    "options": [
      10,
      9,
      11
    ],
    "answer": 10,
    "speech": "There are 10 ⚽! Great counting!"
  },
  {
    "id": 11,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🍓 are there? Count carefully!",
    "display": "🍓 🍓 🍓 🍓 🍓 🍓 🍓 🍓 🍓 🍓 🍓",
    "count": 11,
    "emoji": "🍓",
    "options": [
      11,
      10,
      12
    ],
    "answer": 11,
    "speech": "There are 11 🍓! Great counting!"
  },
  {
    "id": 12,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🧁 are there? Count carefully!",
    "display": "🧁 🧁 🧁 🧁 🧁 🧁 🧁 🧁 🧁 🧁 🧁 🧁",
    "count": 12,
    "emoji": "🧁",
    "options": [
      13,
      12,
      11
    ],
    "answer": 12,
    "speech": "There are 12 🧁! Great counting!"
  },
  {
    "id": 13,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🦁 are there? Count carefully!",
    "display": "🦁 🦁 🦁 🦁 🦁 🦁 🦁 🦁 🦁 🦁 🦁 🦁 🦁",
    "count": 13,
    "emoji": "🦁",
    "options": [
      12,
      13,
      14
    ],
    "answer": 13,
    "speech": "There are 13 🦁! Great counting!"
  },
  {
    "id": 14,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🚀 are there? Count carefully!",
    "display": "🚀 🚀 🚀 🚀 🚀 🚀 🚀 🚀 🚀 🚀 🚀 🚀 🚀 🚀",
    "count": 14,
    "emoji": "🚀",
    "options": [
      13,
      15,
      14
    ],
    "answer": 14,
    "speech": "There are 14 🚀! Great counting!"
  },
  {
    "id": 15,
    "category": "Counting",
    "categoryIcon": "🔢",
    "prompt": "How many 🎁 are there? Count carefully!",
    "display": "🎁 🎁 🎁 🎁 🎁 🎁 🎁 🎁 🎁 🎁 🎁 🎁 🎁 🎁 🎁",
    "count": 15,
    "emoji": "🎁",
    "options": [
      15,
      16,
      14
    ],
    "answer": 15,
    "speech": "There are 15 🎁! Great counting!"
  },
  {
    "id": 16,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "2 🍎  PLUS  3 🍎 = ?",
    "display": "2 + 3 = ?",
    "a": 2,
    "b": 3,
    "sum": 5,
    "emoji": "🍎",
    "options": [
      4,
      6,
      5
    ],
    "answer": 5,
    "speech": "2 plus 3 is 5! Fantastic!"
  },
  {
    "id": 17,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "4 🎈  PLUS  2 🎈 = ?",
    "display": "4 + 2 = ?",
    "a": 4,
    "b": 2,
    "sum": 6,
    "emoji": "🎈",
    "options": [
      6,
      5,
      7
    ],
    "answer": 6,
    "speech": "4 plus 2 is 6! Fantastic!"
  },
  {
    "id": 18,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "5 ⭐  PLUS  3 ⭐ = ?",
    "display": "5 + 3 = ?",
    "a": 5,
    "b": 3,
    "sum": 8,
    "emoji": "⭐",
    "options": [
      9,
      7,
      8
    ],
    "answer": 8,
    "speech": "5 plus 3 is 8! Fantastic!"
  },
  {
    "id": 19,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "6 🚗  PLUS  4 🚗 = ?",
    "display": "6 + 4 = ?",
    "a": 6,
    "b": 4,
    "sum": 10,
    "emoji": "🚗",
    "options": [
      9,
      10,
      11
    ],
    "answer": 10,
    "speech": "6 plus 4 is 10! Fantastic!"
  },
  {
    "id": 20,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "7 🌸  PLUS  2 🌸 = ?",
    "display": "7 + 2 = ?",
    "a": 7,
    "b": 2,
    "sum": 9,
    "emoji": "🌸",
    "options": [
      10,
      8,
      9
    ],
    "answer": 9,
    "speech": "7 plus 2 is 9! Fantastic!"
  },
  {
    "id": 21,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "3 🍦  PLUS  5 🍦 = ?",
    "display": "3 + 5 = ?",
    "a": 3,
    "b": 5,
    "sum": 8,
    "emoji": "🍦",
    "options": [
      8,
      9,
      7
    ],
    "answer": 8,
    "speech": "3 plus 5 is 8! Fantastic!"
  },
  {
    "id": 22,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "4 🍭  PLUS  4 🍭 = ?",
    "display": "4 + 4 = ?",
    "a": 4,
    "b": 4,
    "sum": 8,
    "emoji": "🍭",
    "options": [
      9,
      8,
      7
    ],
    "answer": 8,
    "speech": "4 plus 4 is 8! Fantastic!"
  },
  {
    "id": 23,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "5 🐶  PLUS  5 🐶 = ?",
    "display": "5 + 5 = ?",
    "a": 5,
    "b": 5,
    "sum": 10,
    "emoji": "🐶",
    "options": [
      9,
      10,
      11
    ],
    "answer": 10,
    "speech": "5 plus 5 is 10! Fantastic!"
  },
  {
    "id": 24,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "6 🐱  PLUS  3 🐱 = ?",
    "display": "6 + 3 = ?",
    "a": 6,
    "b": 3,
    "sum": 9,
    "emoji": "🐱",
    "options": [
      10,
      9,
      8
    ],
    "answer": 9,
    "speech": "6 plus 3 is 9! Fantastic!"
  },
  {
    "id": 25,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "8 ⚽  PLUS  2 ⚽ = ?",
    "display": "8 + 2 = ?",
    "a": 8,
    "b": 2,
    "sum": 10,
    "emoji": "⚽",
    "options": [
      11,
      9,
      10
    ],
    "answer": 10,
    "speech": "8 plus 2 is 10! Fantastic!"
  },
  {
    "id": 26,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "9 🍓  PLUS  1 🍓 = ?",
    "display": "9 + 1 = ?",
    "a": 9,
    "b": 1,
    "sum": 10,
    "emoji": "🍓",
    "options": [
      9,
      10,
      11
    ],
    "answer": 10,
    "speech": "9 plus 1 is 10! Fantastic!"
  },
  {
    "id": 27,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "7 🧁  PLUS  4 🧁 = ?",
    "display": "7 + 4 = ?",
    "a": 7,
    "b": 4,
    "sum": 11,
    "emoji": "🧁",
    "options": [
      10,
      12,
      11
    ],
    "answer": 11,
    "speech": "7 plus 4 is 11! Fantastic!"
  },
  {
    "id": 28,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "8 🦁  PLUS  4 🦁 = ?",
    "display": "8 + 4 = ?",
    "a": 8,
    "b": 4,
    "sum": 12,
    "emoji": "🦁",
    "options": [
      13,
      11,
      12
    ],
    "answer": 12,
    "speech": "8 plus 4 is 12! Fantastic!"
  },
  {
    "id": 29,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "6 🚀  PLUS  6 🚀 = ?",
    "display": "6 + 6 = ?",
    "a": 6,
    "b": 6,
    "sum": 12,
    "emoji": "🚀",
    "options": [
      11,
      13,
      12
    ],
    "answer": 12,
    "speech": "6 plus 6 is 12! Fantastic!"
  },
  {
    "id": 30,
    "category": "Addition",
    "categoryIcon": "➕",
    "prompt": "9 🎁  PLUS  3 🎁 = ?",
    "display": "9 + 3 = ?",
    "a": 9,
    "b": 3,
    "sum": 12,
    "emoji": "🎁",
    "options": [
      12,
      11,
      13
    ],
    "answer": 12,
    "speech": "9 plus 3 is 12! Fantastic!"
  },
  {
    "id": 31,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "5 🚗  TAKE AWAY  2 = ?",
    "display": "5 - 2 = ?",
    "total": 5,
    "remove": 2,
    "remain": 3,
    "emoji": "🚗",
    "options": [
      3,
      2,
      4
    ],
    "answer": 3,
    "speech": "5 take away 2 leaves 3! Super!"
  },
  {
    "id": 32,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "6 🌸  TAKE AWAY  3 = ?",
    "display": "6 - 3 = ?",
    "total": 6,
    "remove": 3,
    "remain": 3,
    "emoji": "🌸",
    "options": [
      4,
      3,
      2
    ],
    "answer": 3,
    "speech": "6 take away 3 leaves 3! Super!"
  },
  {
    "id": 33,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "7 🍦  TAKE AWAY  4 = ?",
    "display": "7 - 4 = ?",
    "total": 7,
    "remove": 4,
    "remain": 3,
    "emoji": "🍦",
    "options": [
      3,
      2,
      4
    ],
    "answer": 3,
    "speech": "7 take away 4 leaves 3! Super!"
  },
  {
    "id": 34,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "8 🍭  TAKE AWAY  3 = ?",
    "display": "8 - 3 = ?",
    "total": 8,
    "remove": 3,
    "remain": 5,
    "emoji": "🍭",
    "options": [
      5,
      6,
      4
    ],
    "answer": 5,
    "speech": "8 take away 3 leaves 5! Super!"
  },
  {
    "id": 35,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "9 🐶  TAKE AWAY  4 = ?",
    "display": "9 - 4 = ?",
    "total": 9,
    "remove": 4,
    "remain": 5,
    "emoji": "🐶",
    "options": [
      5,
      6,
      4
    ],
    "answer": 5,
    "speech": "9 take away 4 leaves 5! Super!"
  },
  {
    "id": 36,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "10 🐱  TAKE AWAY  5 = ?",
    "display": "10 - 5 = ?",
    "total": 10,
    "remove": 5,
    "remain": 5,
    "emoji": "🐱",
    "options": [
      4,
      5,
      6
    ],
    "answer": 5,
    "speech": "10 take away 5 leaves 5! Super!"
  },
  {
    "id": 37,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "10 ⚽  TAKE AWAY  2 = ?",
    "display": "10 - 2 = ?",
    "total": 10,
    "remove": 2,
    "remain": 8,
    "emoji": "⚽",
    "options": [
      7,
      8,
      9
    ],
    "answer": 8,
    "speech": "10 take away 2 leaves 8! Super!"
  },
  {
    "id": 38,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "8 🍓  TAKE AWAY  5 = ?",
    "display": "8 - 5 = ?",
    "total": 8,
    "remove": 5,
    "remain": 3,
    "emoji": "🍓",
    "options": [
      4,
      2,
      3
    ],
    "answer": 3,
    "speech": "8 take away 5 leaves 3! Super!"
  },
  {
    "id": 39,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "7 🧁  TAKE AWAY  2 = ?",
    "display": "7 - 2 = ?",
    "total": 7,
    "remove": 2,
    "remain": 5,
    "emoji": "🧁",
    "options": [
      4,
      6,
      5
    ],
    "answer": 5,
    "speech": "7 take away 2 leaves 5! Super!"
  },
  {
    "id": 40,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "6 🦁  TAKE AWAY  1 = ?",
    "display": "6 - 1 = ?",
    "total": 6,
    "remove": 1,
    "remain": 5,
    "emoji": "🦁",
    "options": [
      5,
      6,
      4
    ],
    "answer": 5,
    "speech": "6 take away 1 leaves 5! Super!"
  },
  {
    "id": 41,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "9 🚀  TAKE AWAY  5 = ?",
    "display": "9 - 5 = ?",
    "total": 9,
    "remove": 5,
    "remain": 4,
    "emoji": "🚀",
    "options": [
      4,
      3,
      5
    ],
    "answer": 4,
    "speech": "9 take away 5 leaves 4! Super!"
  },
  {
    "id": 42,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "10 🎁  TAKE AWAY  6 = ?",
    "display": "10 - 6 = ?",
    "total": 10,
    "remove": 6,
    "remain": 4,
    "emoji": "🎁",
    "options": [
      4,
      3,
      5
    ],
    "answer": 4,
    "speech": "10 take away 6 leaves 4! Super!"
  },
  {
    "id": 43,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "12 🦋  TAKE AWAY  4 = ?",
    "display": "12 - 4 = ?",
    "total": 12,
    "remove": 4,
    "remain": 8,
    "emoji": "🦋",
    "options": [
      8,
      7,
      9
    ],
    "answer": 8,
    "speech": "12 take away 4 leaves 8! Super!"
  },
  {
    "id": 44,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "11 🍩  TAKE AWAY  3 = ?",
    "display": "11 - 3 = ?",
    "total": 11,
    "remove": 3,
    "remain": 8,
    "emoji": "🍩",
    "options": [
      7,
      9,
      8
    ],
    "answer": 8,
    "speech": "11 take away 3 leaves 8! Super!"
  },
  {
    "id": 45,
    "category": "Subtraction",
    "categoryIcon": "➖",
    "prompt": "10 🧸  TAKE AWAY  8 = ?",
    "display": "10 - 8 = ?",
    "total": 10,
    "remove": 8,
    "remain": 2,
    "emoji": "🧸",
    "options": [
      1,
      3,
      2
    ],
    "answer": 2,
    "speech": "10 take away 8 leaves 2! Super!"
  },
  {
    "id": 46,
    "category": "Before & After",
    "categoryIcon": "↔️",
    "prompt": "What number comes AFTER 19?",
    "display": "What number comes AFTER 19?",
    "options": [
      18,
      21,
      20
    ],
    "answer": 20,
    "speech": "The answer is 20! Brilliant job!"
  },
  {
    "id": 47,
    "category": "Before & After",
    "categoryIcon": "↔️",
    "prompt": "What number comes BEFORE 30?",
    "display": "What number comes BEFORE 30?",
    "options": [
      31,
      28,
      29
    ],
    "answer": 29,
    "speech": "The answer is 29! Brilliant job!"
  },
  {
    "id": 48,
    "category": "Before & After",
    "categoryIcon": "↔️",
    "prompt": "What number comes BETWEEN 24 and 26?",
    "display": "What number comes BETWEEN 24 and 26?",
    "options": [
      27,
      25,
      23
    ],
    "answer": 25,
    "speech": "The answer is 25! Brilliant job!"
  },
  {
    "id": 49,
    "category": "Before & After",
    "categoryIcon": "↔️",
    "prompt": "What number comes AFTER 49?",
    "display": "What number comes AFTER 49?",
    "options": [
      51,
      50,
      48
    ],
    "answer": 50,
    "speech": "The answer is 50! Brilliant job!"
  },
  {
    "id": 50,
    "category": "Before & After",
    "categoryIcon": "↔️",
    "prompt": "What number comes BEFORE 60?",
    "display": "What number comes BEFORE 60?",
    "options": [
      61,
      58,
      59
    ],
    "answer": 59,
    "speech": "The answer is 59! Brilliant job!"
  },
  {
    "id": 51,
    "category": "Before & After",
    "categoryIcon": "↔️",
    "prompt": "What number comes BETWEEN 79 and 81?",
    "display": "What number comes BETWEEN 79 and 81?",
    "options": [
      80,
      82,
      78
    ],
    "answer": 80,
    "speech": "The answer is 80! Brilliant job!"
  },
  {
    "id": 52,
    "category": "Before & After",
    "categoryIcon": "↔️",
    "prompt": "What number comes AFTER 89?",
    "display": "What number comes AFTER 89?",
    "options": [
      88,
      90,
      91
    ],
    "answer": 90,
    "speech": "The answer is 90! Brilliant job!"
  },
  {
    "id": 53,
    "category": "Before & After",
    "categoryIcon": "↔️",
    "prompt": "What number comes BEFORE 100?",
    "display": "What number comes BEFORE 100?",
    "options": [
      98,
      99,
      91
    ],
    "answer": 99,
    "speech": "The answer is 99! Brilliant job!"
  },
  {
    "id": 54,
    "category": "Before & After",
    "categoryIcon": "↔️",
    "prompt": "What number comes BETWEEN 55 and 57?",
    "display": "What number comes BETWEEN 55 and 57?",
    "options": [
      56,
      54,
      58
    ],
    "answer": 56,
    "speech": "The answer is 56! Brilliant job!"
  },
  {
    "id": 55,
    "category": "Before & After",
    "categoryIcon": "↔️",
    "prompt": "What number comes BEFORE 15?",
    "display": "What number comes BEFORE 15?",
    "options": [
      16,
      13,
      14
    ],
    "answer": 14,
    "speech": "The answer is 14! Brilliant job!"
  },
  {
    "id": 56,
    "category": "Missing Numbers",
    "categoryIcon": "❓",
    "prompt": "Find the missing number: 11 , 12 , [ ? ] , 14",
    "display": "Find the missing number: 11 , 12 , [ ? ] , 14",
    "options": [
      15,
      13,
      10
    ],
    "answer": 13,
    "speech": "The missing number is 13! Great job!"
  },
  {
    "id": 57,
    "category": "Missing Numbers",
    "categoryIcon": "❓",
    "prompt": "Find the missing number: 21 , [ ? ] , 23 , 24",
    "display": "Find the missing number: 21 , [ ? ] , 23 , 24",
    "options": [
      20,
      22,
      25
    ],
    "answer": 22,
    "speech": "The missing number is 22! Great job!"
  },
  {
    "id": 58,
    "category": "Missing Numbers",
    "categoryIcon": "❓",
    "prompt": "Find the missing number: 38 , 39 , 40 , [ ? ]",
    "display": "Find the missing number: 38 , 39 , 40 , [ ? ]",
    "options": [
      42,
      41,
      37
    ],
    "answer": 41,
    "speech": "The missing number is 41! Great job!"
  },
  {
    "id": 59,
    "category": "Missing Numbers",
    "categoryIcon": "❓",
    "prompt": "Skip count by 2s: 2 , 4 , 6 , [ ? ]",
    "display": "Skip count by 2s: 2 , 4 , 6 , [ ? ]",
    "options": [
      8,
      7,
      10
    ],
    "answer": 8,
    "speech": "The missing number is 8! Great job!"
  },
  {
    "id": 60,
    "category": "Missing Numbers",
    "categoryIcon": "❓",
    "prompt": "Skip count by 2s: 10 , 12 , 14 , [ ? ]",
    "display": "Skip count by 2s: 10 , 12 , 14 , [ ? ]",
    "options": [
      16,
      15,
      18
    ],
    "answer": 16,
    "speech": "The missing number is 16! Great job!"
  },
  {
    "id": 61,
    "category": "Missing Numbers",
    "categoryIcon": "❓",
    "prompt": "Skip count by 5s: 5 , 10 , 15 , [ ? ]",
    "display": "Skip count by 5s: 5 , 10 , 15 , [ ? ]",
    "options": [
      18,
      25,
      20
    ],
    "answer": 20,
    "speech": "The missing number is 20! Great job!"
  },
  {
    "id": 62,
    "category": "Missing Numbers",
    "categoryIcon": "❓",
    "prompt": "Skip count by 5s: 25 , 30 , 35 , [ ? ]",
    "display": "Skip count by 5s: 25 , 30 , 35 , [ ? ]",
    "options": [
      38,
      40,
      45
    ],
    "answer": 40,
    "speech": "The missing number is 40! Great job!"
  },
  {
    "id": 63,
    "category": "Missing Numbers",
    "categoryIcon": "❓",
    "prompt": "Skip count by 10s: 10 , 20 , 30 , [ ? ]",
    "display": "Skip count by 10s: 10 , 20 , 30 , [ ? ]",
    "options": [
      35,
      40,
      50
    ],
    "answer": 40,
    "speech": "The missing number is 40! Great job!"
  },
  {
    "id": 64,
    "category": "Missing Numbers",
    "categoryIcon": "❓",
    "prompt": "Skip count by 10s: 50 , 60 , 70 , [ ? ]",
    "display": "Skip count by 10s: 50 , 60 , 70 , [ ? ]",
    "options": [
      90,
      80,
      75
    ],
    "answer": 80,
    "speech": "The missing number is 80! Great job!"
  },
  {
    "id": 65,
    "category": "Missing Numbers",
    "categoryIcon": "❓",
    "prompt": "Find the missing number: 97 , 98 , [ ? ] , 100",
    "display": "Find the missing number: 97 , 98 , [ ? ] , 100",
    "options": [
      95,
      96,
      99
    ],
    "answer": 99,
    "speech": "The missing number is 99! Great job!"
  },
  {
    "id": 66,
    "category": "Shapes & 3D",
    "categoryIcon": "🔷",
    "prompt": "Which shape is round with NO corners? ⭕",
    "display": "Which shape is round with NO corners? ⭕",
    "options": [
      "Circle ⭕",
      "Square 🟩",
      "Triangle 🔺"
    ],
    "answer": "Circle ⭕",
    "speech": "Yes! That is Circle ⭕! Wonderful!"
  },
  {
    "id": 67,
    "category": "Shapes & 3D",
    "categoryIcon": "🔷",
    "prompt": "Which shape has 4 equal sides like a chessboard? ♟️",
    "display": "Which shape has 4 equal sides like a chessboard? ♟️",
    "options": [
      "Oval 🥚",
      "Square 🟩",
      "Rectangle ▭"
    ],
    "answer": "Square 🟩",
    "speech": "Yes! That is Square 🟩! Wonderful!"
  },
  {
    "id": 68,
    "category": "Shapes & 3D",
    "categoryIcon": "🔷",
    "prompt": "Which shape has 3 sharp corners like a pizza slice? 🍕",
    "display": "Which shape has 3 sharp corners like a pizza slice? 🍕",
    "options": [
      "Triangle 🔺",
      "Circle ⭕",
      "Star ⭐"
    ],
    "answer": "Triangle 🔺",
    "speech": "Yes! That is Triangle 🔺! Wonderful!"
  },
  {
    "id": 69,
    "category": "Shapes & 3D",
    "categoryIcon": "🔷",
    "prompt": "Which shape looks like a storybook or room door? 📖",
    "display": "Which shape looks like a storybook or room door? 📖",
    "options": [
      "Square 🟩",
      "Rectangle ▭",
      "Triangle 🔺"
    ],
    "answer": "Rectangle ▭",
    "speech": "Yes! That is Rectangle ▭! Wonderful!"
  },
  {
    "id": 70,
    "category": "Shapes & 3D",
    "categoryIcon": "🔷",
    "prompt": "Which shape looks like a breakfast egg? 🥚",
    "display": "Which shape looks like a breakfast egg? 🥚",
    "options": [
      "Oval 🥚",
      "Diamond 💎",
      "Circle ⭕"
    ],
    "answer": "Oval 🥚",
    "speech": "Yes! That is Oval 🥚! Wonderful!"
  },
  {
    "id": 71,
    "category": "Shapes & 3D",
    "categoryIcon": "🔷",
    "prompt": "Which 3D shape looks like a round football? ⚽",
    "display": "Which 3D shape looks like a round football? ⚽",
    "options": [
      "Cube 🧊",
      "Cone 🍦",
      "Sphere ⚽"
    ],
    "answer": "Sphere ⚽",
    "speech": "Yes! That is Sphere ⚽! Wonderful!"
  },
  {
    "id": 72,
    "category": "Shapes & 3D",
    "categoryIcon": "🔷",
    "prompt": "Which 3D shape looks like an ice cube or game dice? 🎲",
    "display": "Which 3D shape looks like an ice cube or game dice? 🎲",
    "options": [
      "Cylinder 🥫",
      "Cube 🧊",
      "Sphere ⚽"
    ],
    "answer": "Cube 🧊",
    "speech": "Yes! That is Cube 🧊! Wonderful!"
  },
  {
    "id": 73,
    "category": "Shapes & 3D",
    "categoryIcon": "🔷",
    "prompt": "Which 3D shape looks like a party birthday cap? 🥳",
    "display": "Which 3D shape looks like a party birthday cap? 🥳",
    "options": [
      "Cube 🧊",
      "Sphere ⚽",
      "Cone 🍦"
    ],
    "answer": "Cone 🍦",
    "speech": "Yes! That is Cone 🍦! Wonderful!"
  },
  {
    "id": 74,
    "category": "Shapes & 3D",
    "categoryIcon": "🔷",
    "prompt": "Which 3D shape looks like a soda drink can? 🥫",
    "display": "Which 3D shape looks like a soda drink can? 🥫",
    "options": [
      "Cone 🍦",
      "Cylinder 🥫",
      "Cube 🧊"
    ],
    "answer": "Cylinder 🥫",
    "speech": "Yes! That is Cylinder 🥫! Wonderful!"
  },
  {
    "id": 75,
    "category": "Shapes & 3D",
    "categoryIcon": "🔷",
    "prompt": "Which shape looks like a flying paper kite? 🪁",
    "display": "Which shape looks like a flying paper kite? 🪁",
    "options": [
      "Diamond 💎",
      "Rectangle ▭",
      "Circle ⭕"
    ],
    "answer": "Diamond 💎",
    "speech": "Yes! That is Diamond 💎! Wonderful!"
  },
  {
    "id": 76,
    "category": "Comparisons",
    "categoryIcon": "⚖️",
    "prompt": "Which sign goes between: 15 [ ? ] 8",
    "display": "Which sign goes between: 15 [ ? ] 8",
    "options": [
      "<  (Less)",
      ">  (Greater)",
      "=  (Equal)"
    ],
    "answer": ">  (Greater)",
    "speech": "Correct! >  (Greater)! Super job!"
  },
  {
    "id": 77,
    "category": "Comparisons",
    "categoryIcon": "⚖️",
    "prompt": "Which sign goes between: 12 [ ? ] 20",
    "display": "Which sign goes between: 12 [ ? ] 20",
    "options": [
      "<  (Less)",
      ">  (Greater)",
      "=  (Equal)"
    ],
    "answer": "<  (Less)",
    "speech": "Correct! <  (Less)! Super job!"
  },
  {
    "id": 78,
    "category": "Comparisons",
    "categoryIcon": "⚖️",
    "prompt": "Which sign goes between: 25 [ ? ] 25",
    "display": "Which sign goes between: 25 [ ? ] 25",
    "options": [
      "=  (Equal)",
      ">  (Greater)",
      "<  (Less)"
    ],
    "answer": "=  (Equal)",
    "speech": "Correct! =  (Equal)! Super job!"
  },
  {
    "id": 79,
    "category": "Comparisons",
    "categoryIcon": "⚖️",
    "prompt": "Which number is BIGGER: 34 or 19?",
    "display": "Which number is BIGGER: 34 or 19?",
    "options": [
      "34",
      "Both equal",
      "19"
    ],
    "answer": "34",
    "speech": "Correct! 34! Super job!"
  },
  {
    "id": 80,
    "category": "Comparisons",
    "categoryIcon": "⚖️",
    "prompt": "Which number is SMALLER: 11 or 27?",
    "display": "Which number is SMALLER: 11 or 27?",
    "options": [
      "27",
      "Both equal",
      "11"
    ],
    "answer": "11",
    "speech": "Correct! 11! Super job!"
  },
  {
    "id": 81,
    "category": "Comparisons",
    "categoryIcon": "⚖️",
    "prompt": "Which animal is HEAVIER: Elephant 🐘 or Feather 🪶?",
    "display": "Which animal is HEAVIER: Elephant 🐘 or Feather 🪶?",
    "options": [
      "Feather 🪶",
      "Elephant 🐘"
    ],
    "answer": "Elephant 🐘",
    "speech": "Correct! Elephant 🐘! Super job!"
  },
  {
    "id": 82,
    "category": "Comparisons",
    "categoryIcon": "⚖️",
    "prompt": "Which animal is TALLER: Giraffe 🦒 or Bunny 🐰?",
    "display": "Which animal is TALLER: Giraffe 🦒 or Bunny 🐰?",
    "options": [
      "Bunny 🐰",
      "Giraffe 🦒"
    ],
    "answer": "Giraffe 🦒",
    "speech": "Correct! Giraffe 🦒! Super job!"
  },
  {
    "id": 83,
    "category": "Comparisons",
    "categoryIcon": "⚖️",
    "prompt": "Which vehicle is LONGER: Train 🚂 or Scooter 🛵?",
    "display": "Which vehicle is LONGER: Train 🚂 or Scooter 🛵?",
    "options": [
      "Scooter 🛵",
      "Train 🚂"
    ],
    "answer": "Train 🚂",
    "speech": "Correct! Train 🚂! Super job!"
  },
  {
    "id": 84,
    "category": "Time & Calendar",
    "categoryIcon": "🕐",
    "prompt": "The clock hands show 3 o'clock! Tap 3:00 🕒",
    "display": "The clock hands show 3 o'clock! Tap 3:00 🕒",
    "options": [
      "7:00 🕖",
      "12:00 🕛",
      "3:00 🕒"
    ],
    "answer": "3:00 🕒",
    "speech": "That's right! 3:00 🕒!"
  },
  {
    "id": 85,
    "category": "Time & Calendar",
    "categoryIcon": "🕐",
    "prompt": "The clock hands show 5 o'clock! Tap 5:00 🕔",
    "display": "The clock hands show 5 o'clock! Tap 5:00 🕔",
    "options": [
      "2:00 🕑",
      "8:00 🕗",
      "5:00 🕔"
    ],
    "answer": "5:00 🕔",
    "speech": "That's right! 5:00 🕔!"
  },
  {
    "id": 86,
    "category": "Time & Calendar",
    "categoryIcon": "🕐",
    "prompt": "The clock hands show 9 o'clock! Tap 9:00 🕘",
    "display": "The clock hands show 9 o'clock! Tap 9:00 🕘",
    "options": [
      "4:00 🕓",
      "1:00 🕐",
      "9:00 🕘"
    ],
    "answer": "9:00 🕘",
    "speech": "That's right! 9:00 🕘!"
  },
  {
    "id": 87,
    "category": "Time & Calendar",
    "categoryIcon": "🕐",
    "prompt": "When does the bright sun rise in the morning? 🌅",
    "display": "When does the bright sun rise in the morning? 🌅",
    "options": [
      "Midnight 🌌",
      "Morning 🌅",
      "Night 🌙"
    ],
    "answer": "Morning 🌅",
    "speech": "That's right! Morning 🌅!"
  },
  {
    "id": 88,
    "category": "Time & Calendar",
    "categoryIcon": "🕐",
    "prompt": "How many days are there in a week? 🗓️",
    "display": "How many days are there in a week? 🗓️",
    "options": [
      "5 Days 🖐️",
      "10 Days 🔟",
      "7 Days 🌈"
    ],
    "answer": "7 Days 🌈",
    "speech": "That's right! 7 Days 🌈!"
  },
  {
    "id": 89,
    "category": "Time & Calendar",
    "categoryIcon": "🕐",
    "prompt": "Which day comes after Friday? 🎉",
    "display": "Which day comes after Friday? 🎉",
    "options": [
      "Sunday ☀️",
      "Saturday 🌟",
      "Monday 📚"
    ],
    "answer": "Saturday 🌟",
    "speech": "That's right! Saturday 🌟!"
  },
  {
    "id": 90,
    "category": "Time & Calendar",
    "categoryIcon": "🕐",
    "prompt": "How many months are in a year? 📆",
    "display": "How many months are in a year? 📆",
    "options": [
      "12 Months 🗓️",
      "6 Months ⏳",
      "10 Months 🔢"
    ],
    "answer": "12 Months 🗓️",
    "speech": "That's right! 12 Months 🗓️!"
  },
  {
    "id": 91,
    "category": "Indian Money",
    "categoryIcon": "💰",
    "prompt": "Which Indian coin is golden in color? 🪙",
    "display": "Which Indian coin is golden in color? 🪙",
    "options": [
      "Golden ₹5 Coin",
      "Silver ₹1 Coin",
      "Silver ₹2 Coin"
    ],
    "answer": "Golden ₹5 Coin",
    "speech": "Correct! Golden ₹5 Coin!"
  },
  {
    "id": 92,
    "category": "Indian Money",
    "categoryIcon": "💰",
    "prompt": "Which Indian currency note is green in color? 💵",
    "display": "Which Indian currency note is green in color? 💵",
    "options": [
      "Cyan ₹50 Note",
      "Brown ₹10 Note",
      "Green ₹20 Note"
    ],
    "answer": "Green ₹20 Note",
    "speech": "Correct! Green ₹20 Note!"
  },
  {
    "id": 93,
    "category": "Indian Money",
    "categoryIcon": "💰",
    "prompt": "An ice cream cone costs ₹10 🍦. Which coin pays for it?",
    "display": "An ice cream cone costs ₹10 🍦. Which coin pays for it?",
    "options": [
      "₹10 Coin 🪙",
      "₹2 Coin 🪙",
      "₹1 Coin 🪙"
    ],
    "answer": "₹10 Coin 🪙",
    "speech": "Correct! ₹10 Coin 🪙!"
  },
  {
    "id": 94,
    "category": "Indian Money",
    "categoryIcon": "💰",
    "prompt": "A toy racing car costs ₹50 🚗. Which note pays for it?",
    "display": "A toy racing car costs ₹50 🚗. Which note pays for it?",
    "options": [
      "₹20 Note 💵",
      "₹50 Note 💵",
      "₹10 Note 💵"
    ],
    "answer": "₹50 Note 💵",
    "speech": "Correct! ₹50 Note 💵!"
  },
  {
    "id": 95,
    "category": "Indian Money",
    "categoryIcon": "💰",
    "prompt": "Which is worth MORE: a ₹5 coin or a ₹50 note?",
    "display": "Which is worth MORE: a ₹5 coin or a ₹50 note?",
    "options": [
      "₹50 Note 💵",
      "₹5 Coin 🪙"
    ],
    "answer": "₹50 Note 💵",
    "speech": "Correct! ₹50 Note 💵!"
  },
  {
    "id": 96,
    "category": "Indian Money",
    "categoryIcon": "💰",
    "prompt": "A delicious lollipop costs ₹2 🍭. Which coin pays for it?",
    "display": "A delicious lollipop costs ₹2 🍭. Which coin pays for it?",
    "options": [
      "₹10 Coin 🪙",
      "₹2 Coin 🪙",
      "₹20 Note 💵"
    ],
    "answer": "₹2 Coin 🪙",
    "speech": "Correct! ₹2 Coin 🪙!"
  },
  {
    "id": 97,
    "category": "Tables",
    "categoryIcon": "✖️",
    "prompt": "What is 2 × 5? (Table of 2)",
    "display": "What is 2 × 5? (Table of 2)",
    "options": [
      "10",
      "8",
      "12"
    ],
    "answer": "10",
    "speech": "Super! The answer is 10!"
  },
  {
    "id": 98,
    "category": "Tables",
    "categoryIcon": "✖️",
    "prompt": "What is 2 × 8? (Table of 2)",
    "display": "What is 2 × 8? (Table of 2)",
    "options": [
      "18",
      "16",
      "14"
    ],
    "answer": "16",
    "speech": "Super! The answer is 16!"
  },
  {
    "id": 99,
    "category": "Tables",
    "categoryIcon": "✖️",
    "prompt": "What is 3 × 3? (Table of 3)",
    "display": "What is 3 × 3? (Table of 3)",
    "options": [
      "9",
      "6",
      "12"
    ],
    "answer": "9",
    "speech": "Super! The answer is 9!"
  },
  {
    "id": 100,
    "category": "Tens & Ones",
    "categoryIcon": "✖️",
    "prompt": "What number has 5 Tens and 4 Ones? 🔢",
    "display": "What number has 5 Tens and 4 Ones? 🔢",
    "options": [
      "54",
      "45",
      "50"
    ],
    "answer": "54",
    "speech": "Super! The answer is 54!"
  }
];

export const NUMBERS_100 = [
  {
    "num": 1,
    "word": "One",
    "tens": "0 Tens and 1 One",
    "emoji": "🍎",
    "chant": "1 is One! (0 Tens and 1 One)"
  },
  {
    "num": 2,
    "word": "Two",
    "tens": "0 Tens and 2 Ones",
    "emoji": "🎈",
    "chant": "2 is Two! (0 Tens and 2 Ones)"
  },
  {
    "num": 3,
    "word": "Three",
    "tens": "0 Tens and 3 Ones",
    "emoji": "⭐",
    "chant": "3 is Three! (0 Tens and 3 Ones)"
  },
  {
    "num": 4,
    "word": "Four",
    "tens": "0 Tens and 4 Ones",
    "emoji": "🚗",
    "chant": "4 is Four! (0 Tens and 4 Ones)"
  },
  {
    "num": 5,
    "word": "Five",
    "tens": "0 Tens and 5 Ones",
    "emoji": "🌸",
    "chant": "5 is Five! (0 Tens and 5 Ones)"
  },
  {
    "num": 6,
    "word": "Six",
    "tens": "0 Tens and 6 Ones",
    "emoji": "🍦",
    "chant": "6 is Six! (0 Tens and 6 Ones)"
  },
  {
    "num": 7,
    "word": "Seven",
    "tens": "0 Tens and 7 Ones",
    "emoji": "🍭",
    "chant": "7 is Seven! (0 Tens and 7 Ones)"
  },
  {
    "num": 8,
    "word": "Eight",
    "tens": "0 Tens and 8 Ones",
    "emoji": "🐶",
    "chant": "8 is Eight! (0 Tens and 8 Ones)"
  },
  {
    "num": 9,
    "word": "Nine",
    "tens": "0 Tens and 9 Ones",
    "emoji": "🐱",
    "chant": "9 is Nine! (0 Tens and 9 Ones)"
  },
  {
    "num": 10,
    "word": "Ten",
    "tens": "1 Ten and 0 Ones",
    "emoji": "⚽",
    "chant": "10 is Ten! (1 Ten and 0 Ones)"
  },
  {
    "num": 11,
    "word": "Eleven",
    "tens": "1 Ten and 1 One",
    "emoji": "🍓",
    "chant": "11 is Eleven! (1 Ten and 1 One)"
  },
  {
    "num": 12,
    "word": "Twelve",
    "tens": "1 Ten and 2 Ones",
    "emoji": "🧁",
    "chant": "12 is Twelve! (1 Ten and 2 Ones)"
  },
  {
    "num": 13,
    "word": "Thirteen",
    "tens": "1 Ten and 3 Ones",
    "emoji": "🦁",
    "chant": "13 is Thirteen! (1 Ten and 3 Ones)"
  },
  {
    "num": 14,
    "word": "Fourteen",
    "tens": "1 Ten and 4 Ones",
    "emoji": "🚀",
    "chant": "14 is Fourteen! (1 Ten and 4 Ones)"
  },
  {
    "num": 15,
    "word": "Fifteen",
    "tens": "1 Ten and 5 Ones",
    "emoji": "🍕",
    "chant": "15 is Fifteen! (1 Ten and 5 Ones)"
  },
  {
    "num": 16,
    "word": "Sixteen",
    "tens": "1 Ten and 6 Ones",
    "emoji": "🌼",
    "chant": "16 is Sixteen! (1 Ten and 6 Ones)"
  },
  {
    "num": 17,
    "word": "Seventeen",
    "tens": "1 Ten and 7 Ones",
    "emoji": "🎁",
    "chant": "17 is Seventeen! (1 Ten and 7 Ones)"
  },
  {
    "num": 18,
    "word": "Eighteen",
    "tens": "1 Ten and 8 Ones",
    "emoji": "🦋",
    "chant": "18 is Eighteen! (1 Ten and 8 Ones)"
  },
  {
    "num": 19,
    "word": "Nineteen",
    "tens": "1 Ten and 9 Ones",
    "emoji": "🍩",
    "chant": "19 is Nineteen! (1 Ten and 9 Ones)"
  },
  {
    "num": 20,
    "word": "Twenty",
    "tens": "2 Tens and 0 Ones",
    "emoji": "🧸",
    "chant": "20 is Twenty! (2 Tens and 0 Ones)"
  },
  {
    "num": 21,
    "word": "Twenty One",
    "tens": "2 Tens and 1 One",
    "emoji": "🍎",
    "chant": "21 is Twenty One! (2 Tens and 1 One)"
  },
  {
    "num": 22,
    "word": "Twenty Two",
    "tens": "2 Tens and 2 Ones",
    "emoji": "🎈",
    "chant": "22 is Twenty Two! (2 Tens and 2 Ones)"
  },
  {
    "num": 23,
    "word": "Twenty Three",
    "tens": "2 Tens and 3 Ones",
    "emoji": "⭐",
    "chant": "23 is Twenty Three! (2 Tens and 3 Ones)"
  },
  {
    "num": 24,
    "word": "Twenty Four",
    "tens": "2 Tens and 4 Ones",
    "emoji": "🚗",
    "chant": "24 is Twenty Four! (2 Tens and 4 Ones)"
  },
  {
    "num": 25,
    "word": "Twenty Five",
    "tens": "2 Tens and 5 Ones",
    "emoji": "🌸",
    "chant": "25 is Twenty Five! (2 Tens and 5 Ones)"
  },
  {
    "num": 26,
    "word": "Twenty Six",
    "tens": "2 Tens and 6 Ones",
    "emoji": "🍦",
    "chant": "26 is Twenty Six! (2 Tens and 6 Ones)"
  },
  {
    "num": 27,
    "word": "Twenty Seven",
    "tens": "2 Tens and 7 Ones",
    "emoji": "🍭",
    "chant": "27 is Twenty Seven! (2 Tens and 7 Ones)"
  },
  {
    "num": 28,
    "word": "Twenty Eight",
    "tens": "2 Tens and 8 Ones",
    "emoji": "🐶",
    "chant": "28 is Twenty Eight! (2 Tens and 8 Ones)"
  },
  {
    "num": 29,
    "word": "Twenty Nine",
    "tens": "2 Tens and 9 Ones",
    "emoji": "🐱",
    "chant": "29 is Twenty Nine! (2 Tens and 9 Ones)"
  },
  {
    "num": 30,
    "word": "Thirty",
    "tens": "3 Tens and 0 Ones",
    "emoji": "⚽",
    "chant": "30 is Thirty! (3 Tens and 0 Ones)"
  },
  {
    "num": 31,
    "word": "Thirty One",
    "tens": "3 Tens and 1 One",
    "emoji": "🍓",
    "chant": "31 is Thirty One! (3 Tens and 1 One)"
  },
  {
    "num": 32,
    "word": "Thirty Two",
    "tens": "3 Tens and 2 Ones",
    "emoji": "🧁",
    "chant": "32 is Thirty Two! (3 Tens and 2 Ones)"
  },
  {
    "num": 33,
    "word": "Thirty Three",
    "tens": "3 Tens and 3 Ones",
    "emoji": "🦁",
    "chant": "33 is Thirty Three! (3 Tens and 3 Ones)"
  },
  {
    "num": 34,
    "word": "Thirty Four",
    "tens": "3 Tens and 4 Ones",
    "emoji": "🚀",
    "chant": "34 is Thirty Four! (3 Tens and 4 Ones)"
  },
  {
    "num": 35,
    "word": "Thirty Five",
    "tens": "3 Tens and 5 Ones",
    "emoji": "🍕",
    "chant": "35 is Thirty Five! (3 Tens and 5 Ones)"
  },
  {
    "num": 36,
    "word": "Thirty Six",
    "tens": "3 Tens and 6 Ones",
    "emoji": "🌼",
    "chant": "36 is Thirty Six! (3 Tens and 6 Ones)"
  },
  {
    "num": 37,
    "word": "Thirty Seven",
    "tens": "3 Tens and 7 Ones",
    "emoji": "🎁",
    "chant": "37 is Thirty Seven! (3 Tens and 7 Ones)"
  },
  {
    "num": 38,
    "word": "Thirty Eight",
    "tens": "3 Tens and 8 Ones",
    "emoji": "🦋",
    "chant": "38 is Thirty Eight! (3 Tens and 8 Ones)"
  },
  {
    "num": 39,
    "word": "Thirty Nine",
    "tens": "3 Tens and 9 Ones",
    "emoji": "🍩",
    "chant": "39 is Thirty Nine! (3 Tens and 9 Ones)"
  },
  {
    "num": 40,
    "word": "Forty",
    "tens": "4 Tens and 0 Ones",
    "emoji": "🧸",
    "chant": "40 is Forty! (4 Tens and 0 Ones)"
  },
  {
    "num": 41,
    "word": "Forty One",
    "tens": "4 Tens and 1 One",
    "emoji": "🍎",
    "chant": "41 is Forty One! (4 Tens and 1 One)"
  },
  {
    "num": 42,
    "word": "Forty Two",
    "tens": "4 Tens and 2 Ones",
    "emoji": "🎈",
    "chant": "42 is Forty Two! (4 Tens and 2 Ones)"
  },
  {
    "num": 43,
    "word": "Forty Three",
    "tens": "4 Tens and 3 Ones",
    "emoji": "⭐",
    "chant": "43 is Forty Three! (4 Tens and 3 Ones)"
  },
  {
    "num": 44,
    "word": "Forty Four",
    "tens": "4 Tens and 4 Ones",
    "emoji": "🚗",
    "chant": "44 is Forty Four! (4 Tens and 4 Ones)"
  },
  {
    "num": 45,
    "word": "Forty Five",
    "tens": "4 Tens and 5 Ones",
    "emoji": "🌸",
    "chant": "45 is Forty Five! (4 Tens and 5 Ones)"
  },
  {
    "num": 46,
    "word": "Forty Six",
    "tens": "4 Tens and 6 Ones",
    "emoji": "🍦",
    "chant": "46 is Forty Six! (4 Tens and 6 Ones)"
  },
  {
    "num": 47,
    "word": "Forty Seven",
    "tens": "4 Tens and 7 Ones",
    "emoji": "🍭",
    "chant": "47 is Forty Seven! (4 Tens and 7 Ones)"
  },
  {
    "num": 48,
    "word": "Forty Eight",
    "tens": "4 Tens and 8 Ones",
    "emoji": "🐶",
    "chant": "48 is Forty Eight! (4 Tens and 8 Ones)"
  },
  {
    "num": 49,
    "word": "Forty Nine",
    "tens": "4 Tens and 9 Ones",
    "emoji": "🐱",
    "chant": "49 is Forty Nine! (4 Tens and 9 Ones)"
  },
  {
    "num": 50,
    "word": "Fifty",
    "tens": "5 Tens and 0 Ones",
    "emoji": "⚽",
    "chant": "50 is Fifty! (5 Tens and 0 Ones)"
  },
  {
    "num": 51,
    "word": "Fifty One",
    "tens": "5 Tens and 1 One",
    "emoji": "🍓",
    "chant": "51 is Fifty One! (5 Tens and 1 One)"
  },
  {
    "num": 52,
    "word": "Fifty Two",
    "tens": "5 Tens and 2 Ones",
    "emoji": "🧁",
    "chant": "52 is Fifty Two! (5 Tens and 2 Ones)"
  },
  {
    "num": 53,
    "word": "Fifty Three",
    "tens": "5 Tens and 3 Ones",
    "emoji": "🦁",
    "chant": "53 is Fifty Three! (5 Tens and 3 Ones)"
  },
  {
    "num": 54,
    "word": "Fifty Four",
    "tens": "5 Tens and 4 Ones",
    "emoji": "🚀",
    "chant": "54 is Fifty Four! (5 Tens and 4 Ones)"
  },
  {
    "num": 55,
    "word": "Fifty Five",
    "tens": "5 Tens and 5 Ones",
    "emoji": "🍕",
    "chant": "55 is Fifty Five! (5 Tens and 5 Ones)"
  },
  {
    "num": 56,
    "word": "Fifty Six",
    "tens": "5 Tens and 6 Ones",
    "emoji": "🌼",
    "chant": "56 is Fifty Six! (5 Tens and 6 Ones)"
  },
  {
    "num": 57,
    "word": "Fifty Seven",
    "tens": "5 Tens and 7 Ones",
    "emoji": "🎁",
    "chant": "57 is Fifty Seven! (5 Tens and 7 Ones)"
  },
  {
    "num": 58,
    "word": "Fifty Eight",
    "tens": "5 Tens and 8 Ones",
    "emoji": "🦋",
    "chant": "58 is Fifty Eight! (5 Tens and 8 Ones)"
  },
  {
    "num": 59,
    "word": "Fifty Nine",
    "tens": "5 Tens and 9 Ones",
    "emoji": "🍩",
    "chant": "59 is Fifty Nine! (5 Tens and 9 Ones)"
  },
  {
    "num": 60,
    "word": "Sixty",
    "tens": "6 Tens and 0 Ones",
    "emoji": "🧸",
    "chant": "60 is Sixty! (6 Tens and 0 Ones)"
  },
  {
    "num": 61,
    "word": "Sixty One",
    "tens": "6 Tens and 1 One",
    "emoji": "🍎",
    "chant": "61 is Sixty One! (6 Tens and 1 One)"
  },
  {
    "num": 62,
    "word": "Sixty Two",
    "tens": "6 Tens and 2 Ones",
    "emoji": "🎈",
    "chant": "62 is Sixty Two! (6 Tens and 2 Ones)"
  },
  {
    "num": 63,
    "word": "Sixty Three",
    "tens": "6 Tens and 3 Ones",
    "emoji": "⭐",
    "chant": "63 is Sixty Three! (6 Tens and 3 Ones)"
  },
  {
    "num": 64,
    "word": "Sixty Four",
    "tens": "6 Tens and 4 Ones",
    "emoji": "🚗",
    "chant": "64 is Sixty Four! (6 Tens and 4 Ones)"
  },
  {
    "num": 65,
    "word": "Sixty Five",
    "tens": "6 Tens and 5 Ones",
    "emoji": "🌸",
    "chant": "65 is Sixty Five! (6 Tens and 5 Ones)"
  },
  {
    "num": 66,
    "word": "Sixty Six",
    "tens": "6 Tens and 6 Ones",
    "emoji": "🍦",
    "chant": "66 is Sixty Six! (6 Tens and 6 Ones)"
  },
  {
    "num": 67,
    "word": "Sixty Seven",
    "tens": "6 Tens and 7 Ones",
    "emoji": "🍭",
    "chant": "67 is Sixty Seven! (6 Tens and 7 Ones)"
  },
  {
    "num": 68,
    "word": "Sixty Eight",
    "tens": "6 Tens and 8 Ones",
    "emoji": "🐶",
    "chant": "68 is Sixty Eight! (6 Tens and 8 Ones)"
  },
  {
    "num": 69,
    "word": "Sixty Nine",
    "tens": "6 Tens and 9 Ones",
    "emoji": "🐱",
    "chant": "69 is Sixty Nine! (6 Tens and 9 Ones)"
  },
  {
    "num": 70,
    "word": "Seventy",
    "tens": "7 Tens and 0 Ones",
    "emoji": "⚽",
    "chant": "70 is Seventy! (7 Tens and 0 Ones)"
  },
  {
    "num": 71,
    "word": "Seventy One",
    "tens": "7 Tens and 1 One",
    "emoji": "🍓",
    "chant": "71 is Seventy One! (7 Tens and 1 One)"
  },
  {
    "num": 72,
    "word": "Seventy Two",
    "tens": "7 Tens and 2 Ones",
    "emoji": "🧁",
    "chant": "72 is Seventy Two! (7 Tens and 2 Ones)"
  },
  {
    "num": 73,
    "word": "Seventy Three",
    "tens": "7 Tens and 3 Ones",
    "emoji": "🦁",
    "chant": "73 is Seventy Three! (7 Tens and 3 Ones)"
  },
  {
    "num": 74,
    "word": "Seventy Four",
    "tens": "7 Tens and 4 Ones",
    "emoji": "🚀",
    "chant": "74 is Seventy Four! (7 Tens and 4 Ones)"
  },
  {
    "num": 75,
    "word": "Seventy Five",
    "tens": "7 Tens and 5 Ones",
    "emoji": "🍕",
    "chant": "75 is Seventy Five! (7 Tens and 5 Ones)"
  },
  {
    "num": 76,
    "word": "Seventy Six",
    "tens": "7 Tens and 6 Ones",
    "emoji": "🌼",
    "chant": "76 is Seventy Six! (7 Tens and 6 Ones)"
  },
  {
    "num": 77,
    "word": "Seventy Seven",
    "tens": "7 Tens and 7 Ones",
    "emoji": "🎁",
    "chant": "77 is Seventy Seven! (7 Tens and 7 Ones)"
  },
  {
    "num": 78,
    "word": "Seventy Eight",
    "tens": "7 Tens and 8 Ones",
    "emoji": "🦋",
    "chant": "78 is Seventy Eight! (7 Tens and 8 Ones)"
  },
  {
    "num": 79,
    "word": "Seventy Nine",
    "tens": "7 Tens and 9 Ones",
    "emoji": "🍩",
    "chant": "79 is Seventy Nine! (7 Tens and 9 Ones)"
  },
  {
    "num": 80,
    "word": "Eighty",
    "tens": "8 Tens and 0 Ones",
    "emoji": "🧸",
    "chant": "80 is Eighty! (8 Tens and 0 Ones)"
  },
  {
    "num": 81,
    "word": "Eighty One",
    "tens": "8 Tens and 1 One",
    "emoji": "🍎",
    "chant": "81 is Eighty One! (8 Tens and 1 One)"
  },
  {
    "num": 82,
    "word": "Eighty Two",
    "tens": "8 Tens and 2 Ones",
    "emoji": "🎈",
    "chant": "82 is Eighty Two! (8 Tens and 2 Ones)"
  },
  {
    "num": 83,
    "word": "Eighty Three",
    "tens": "8 Tens and 3 Ones",
    "emoji": "⭐",
    "chant": "83 is Eighty Three! (8 Tens and 3 Ones)"
  },
  {
    "num": 84,
    "word": "Eighty Four",
    "tens": "8 Tens and 4 Ones",
    "emoji": "🚗",
    "chant": "84 is Eighty Four! (8 Tens and 4 Ones)"
  },
  {
    "num": 85,
    "word": "Eighty Five",
    "tens": "8 Tens and 5 Ones",
    "emoji": "🌸",
    "chant": "85 is Eighty Five! (8 Tens and 5 Ones)"
  },
  {
    "num": 86,
    "word": "Eighty Six",
    "tens": "8 Tens and 6 Ones",
    "emoji": "🍦",
    "chant": "86 is Eighty Six! (8 Tens and 6 Ones)"
  },
  {
    "num": 87,
    "word": "Eighty Seven",
    "tens": "8 Tens and 7 Ones",
    "emoji": "🍭",
    "chant": "87 is Eighty Seven! (8 Tens and 7 Ones)"
  },
  {
    "num": 88,
    "word": "Eighty Eight",
    "tens": "8 Tens and 8 Ones",
    "emoji": "🐶",
    "chant": "88 is Eighty Eight! (8 Tens and 8 Ones)"
  },
  {
    "num": 89,
    "word": "Eighty Nine",
    "tens": "8 Tens and 9 Ones",
    "emoji": "🐱",
    "chant": "89 is Eighty Nine! (8 Tens and 9 Ones)"
  },
  {
    "num": 90,
    "word": "Ninety",
    "tens": "9 Tens and 0 Ones",
    "emoji": "⚽",
    "chant": "90 is Ninety! (9 Tens and 0 Ones)"
  },
  {
    "num": 91,
    "word": "Ninety One",
    "tens": "9 Tens and 1 One",
    "emoji": "🍓",
    "chant": "91 is Ninety One! (9 Tens and 1 One)"
  },
  {
    "num": 92,
    "word": "Ninety Two",
    "tens": "9 Tens and 2 Ones",
    "emoji": "🧁",
    "chant": "92 is Ninety Two! (9 Tens and 2 Ones)"
  },
  {
    "num": 93,
    "word": "Ninety Three",
    "tens": "9 Tens and 3 Ones",
    "emoji": "🦁",
    "chant": "93 is Ninety Three! (9 Tens and 3 Ones)"
  },
  {
    "num": 94,
    "word": "Ninety Four",
    "tens": "9 Tens and 4 Ones",
    "emoji": "🚀",
    "chant": "94 is Ninety Four! (9 Tens and 4 Ones)"
  },
  {
    "num": 95,
    "word": "Ninety Five",
    "tens": "9 Tens and 5 Ones",
    "emoji": "🍕",
    "chant": "95 is Ninety Five! (9 Tens and 5 Ones)"
  },
  {
    "num": 96,
    "word": "Ninety Six",
    "tens": "9 Tens and 6 Ones",
    "emoji": "🌼",
    "chant": "96 is Ninety Six! (9 Tens and 6 Ones)"
  },
  {
    "num": 97,
    "word": "Ninety Seven",
    "tens": "9 Tens and 7 Ones",
    "emoji": "🎁",
    "chant": "97 is Ninety Seven! (9 Tens and 7 Ones)"
  },
  {
    "num": 98,
    "word": "Ninety Eight",
    "tens": "9 Tens and 8 Ones",
    "emoji": "🦋",
    "chant": "98 is Ninety Eight! (9 Tens and 8 Ones)"
  },
  {
    "num": 99,
    "word": "Ninety Nine",
    "tens": "9 Tens and 9 Ones",
    "emoji": "🍩",
    "chant": "99 is Ninety Nine! (9 Tens and 9 Ones)"
  },
  {
    "num": 100,
    "word": "One Hundred",
    "tens": "10 Tens = 100",
    "emoji": "🧸",
    "chant": "100 is One Hundred! (10 Tens = 100)"
  }
];
export const NUMBERS_50 = NUMBERS_100;

export const NUMBERS_QUIZ_100 = [
  {
    "id": 1,
    "count": 2,
    "emoji": "🚗",
    "options": [
      1,
      2,
      3
    ],
    "answer": 2,
    "prompt": "How many 🚗 are there? Count carefully!"
  },
  {
    "id": 2,
    "count": 3,
    "emoji": "🍭",
    "options": [
      4,
      3,
      2
    ],
    "answer": 3,
    "prompt": "How many 🍭 are there? Count carefully!"
  },
  {
    "id": 3,
    "count": 4,
    "emoji": "⚽",
    "options": [
      3,
      4,
      5
    ],
    "answer": 4,
    "prompt": "How many ⚽ are there? Count carefully!"
  },
  {
    "id": 4,
    "count": 5,
    "emoji": "🦁",
    "options": [
      4,
      5,
      6
    ],
    "answer": 5,
    "prompt": "How many 🦁 are there? Count carefully!"
  },
  {
    "id": 5,
    "count": 6,
    "emoji": "🦋",
    "options": [
      7,
      5,
      6
    ],
    "answer": 6,
    "prompt": "How many 🦋 are there? Count carefully!"
  },
  {
    "id": 6,
    "count": 7,
    "emoji": "🍪",
    "options": [
      8,
      7,
      6
    ],
    "answer": 7,
    "prompt": "How many 🍪 are there? Count carefully!"
  },
  {
    "id": 7,
    "count": 8,
    "emoji": "🎈",
    "options": [
      8,
      9,
      7
    ],
    "answer": 8,
    "prompt": "How many 🎈 are there? Count carefully!"
  },
  {
    "id": 8,
    "count": 9,
    "emoji": "🌸",
    "options": [
      8,
      9,
      10
    ],
    "answer": 9,
    "prompt": "How many 🌸 are there? Count carefully!"
  },
  {
    "id": 9,
    "count": 10,
    "emoji": "🐶",
    "options": [
      11,
      10,
      9
    ],
    "answer": 10,
    "prompt": "How many 🐶 are there? Count carefully!"
  },
  {
    "id": 10,
    "count": 11,
    "emoji": "🍓",
    "options": [
      11,
      10,
      12
    ],
    "answer": 11,
    "prompt": "How many 🍓 are there? Count carefully!"
  },
  {
    "id": 11,
    "count": 12,
    "emoji": "🚀",
    "options": [
      11,
      12,
      13
    ],
    "answer": 12,
    "prompt": "How many 🚀 are there? Count carefully!"
  },
  {
    "id": 12,
    "count": 13,
    "emoji": "🍩",
    "options": [
      14,
      13,
      12
    ],
    "answer": 13,
    "prompt": "How many 🍩 are there? Count carefully!"
  },
  {
    "id": 13,
    "count": 14,
    "emoji": "🍕",
    "options": [
      14,
      13,
      15
    ],
    "answer": 14,
    "prompt": "How many 🍕 are there? Count carefully!"
  },
  {
    "id": 14,
    "count": 15,
    "emoji": "⭐",
    "options": [
      14,
      15,
      16
    ],
    "answer": 15,
    "prompt": "How many ⭐ are there? Count carefully!"
  },
  {
    "id": 15,
    "count": 16,
    "emoji": "🍦",
    "options": [
      16,
      17,
      15
    ],
    "answer": 16,
    "prompt": "How many 🍦 are there? Count carefully!"
  },
  {
    "id": 16,
    "count": 17,
    "emoji": "🐱",
    "options": [
      18,
      16,
      17
    ],
    "answer": 17,
    "prompt": "How many 🐱 are there? Count carefully!"
  },
  {
    "id": 17,
    "count": 18,
    "emoji": "🧁",
    "options": [
      19,
      17,
      18
    ],
    "answer": 18,
    "prompt": "How many 🧁 are there? Count carefully!"
  },
  {
    "id": 18,
    "count": 19,
    "emoji": "🎁",
    "options": [
      19,
      20,
      18
    ],
    "answer": 19,
    "prompt": "How many 🎁 are there? Count carefully!"
  },
  {
    "id": 19,
    "count": 20,
    "emoji": "🧸",
    "options": [
      21,
      20,
      19
    ],
    "answer": 20,
    "prompt": "How many 🧸 are there? Count carefully!"
  },
  {
    "id": 20,
    "count": 1,
    "emoji": "🍎",
    "options": [
      2,
      1,
      3
    ],
    "answer": 1,
    "prompt": "How many 🍎 are there? Count carefully!"
  },
  {
    "id": 21,
    "count": 2,
    "emoji": "🚗",
    "options": [
      3,
      1,
      2
    ],
    "answer": 2,
    "prompt": "How many 🚗 are there? Count carefully!"
  },
  {
    "id": 22,
    "count": 3,
    "emoji": "🍭",
    "options": [
      3,
      2,
      4
    ],
    "answer": 3,
    "prompt": "How many 🍭 are there? Count carefully!"
  },
  {
    "id": 23,
    "count": 4,
    "emoji": "⚽",
    "options": [
      5,
      4,
      3
    ],
    "answer": 4,
    "prompt": "How many ⚽ are there? Count carefully!"
  },
  {
    "id": 24,
    "count": 5,
    "emoji": "🦁",
    "options": [
      4,
      6,
      5
    ],
    "answer": 5,
    "prompt": "How many 🦁 are there? Count carefully!"
  },
  {
    "id": 25,
    "count": 6,
    "emoji": "🦋",
    "options": [
      7,
      6,
      5
    ],
    "answer": 6,
    "prompt": "How many 🦋 are there? Count carefully!"
  },
  {
    "id": 26,
    "count": 7,
    "emoji": "🍪",
    "options": [
      6,
      8,
      7
    ],
    "answer": 7,
    "prompt": "How many 🍪 are there? Count carefully!"
  },
  {
    "id": 27,
    "count": 8,
    "emoji": "🎈",
    "options": [
      7,
      9,
      8
    ],
    "answer": 8,
    "prompt": "How many 🎈 are there? Count carefully!"
  },
  {
    "id": 28,
    "count": 9,
    "emoji": "🌸",
    "options": [
      8,
      10,
      9
    ],
    "answer": 9,
    "prompt": "How many 🌸 are there? Count carefully!"
  },
  {
    "id": 29,
    "count": 10,
    "emoji": "🐶",
    "options": [
      10,
      9,
      11
    ],
    "answer": 10,
    "prompt": "How many 🐶 are there? Count carefully!"
  },
  {
    "id": 30,
    "count": 11,
    "emoji": "🍓",
    "options": [
      10,
      12,
      11
    ],
    "answer": 11,
    "prompt": "How many 🍓 are there? Count carefully!"
  },
  {
    "id": 31,
    "count": 12,
    "emoji": "🚀",
    "options": [
      11,
      13,
      12
    ],
    "answer": 12,
    "prompt": "How many 🚀 are there? Count carefully!"
  },
  {
    "id": 32,
    "count": 13,
    "emoji": "🍩",
    "options": [
      13,
      14,
      12
    ],
    "answer": 13,
    "prompt": "How many 🍩 are there? Count carefully!"
  },
  {
    "id": 33,
    "count": 14,
    "emoji": "🍕",
    "options": [
      14,
      15,
      13
    ],
    "answer": 14,
    "prompt": "How many 🍕 are there? Count carefully!"
  },
  {
    "id": 34,
    "count": 15,
    "emoji": "⭐",
    "options": [
      15,
      14,
      16
    ],
    "answer": 15,
    "prompt": "How many ⭐ are there? Count carefully!"
  },
  {
    "id": 35,
    "count": 16,
    "emoji": "🍦",
    "options": [
      15,
      16,
      17
    ],
    "answer": 16,
    "prompt": "How many 🍦 are there? Count carefully!"
  },
  {
    "id": 36,
    "count": 17,
    "emoji": "🐱",
    "options": [
      18,
      16,
      17
    ],
    "answer": 17,
    "prompt": "How many 🐱 are there? Count carefully!"
  },
  {
    "id": 37,
    "count": 18,
    "emoji": "🧁",
    "options": [
      19,
      18,
      17
    ],
    "answer": 18,
    "prompt": "How many 🧁 are there? Count carefully!"
  },
  {
    "id": 38,
    "count": 19,
    "emoji": "🎁",
    "options": [
      18,
      20,
      19
    ],
    "answer": 19,
    "prompt": "How many 🎁 are there? Count carefully!"
  },
  {
    "id": 39,
    "count": 20,
    "emoji": "🧸",
    "options": [
      21,
      19,
      20
    ],
    "answer": 20,
    "prompt": "How many 🧸 are there? Count carefully!"
  },
  {
    "id": 40,
    "count": 1,
    "emoji": "🍎",
    "options": [
      3,
      2,
      1
    ],
    "answer": 1,
    "prompt": "How many 🍎 are there? Count carefully!"
  },
  {
    "id": 41,
    "count": 4,
    "emoji": "🔢",
    "options": [
      5,
      4,
      3
    ],
    "answer": 4,
    "prompt": "Can you find the number for \"Four\"?"
  },
  {
    "id": 42,
    "count": 7,
    "emoji": "🔢",
    "options": [
      7,
      6,
      8
    ],
    "answer": 7,
    "prompt": "Can you find the number for \"Seven\"?"
  },
  {
    "id": 43,
    "count": 10,
    "emoji": "🔢",
    "options": [
      11,
      10,
      9
    ],
    "answer": 10,
    "prompt": "Can you find the number for \"Ten\"?"
  },
  {
    "id": 44,
    "count": 13,
    "emoji": "🔢",
    "options": [
      14,
      12,
      13
    ],
    "answer": 13,
    "prompt": "Can you find the number for \"Thirteen\"?"
  },
  {
    "id": 45,
    "count": 15,
    "emoji": "🔢",
    "options": [
      17,
      15,
      16
    ],
    "answer": 16,
    "prompt": "Can you find the number for \"Sixteen\"?"
  },
  {
    "id": 46,
    "count": 15,
    "emoji": "🔢",
    "options": [
      20,
      19,
      18
    ],
    "answer": 19,
    "prompt": "Can you find the number for \"Nineteen\"?"
  },
  {
    "id": 47,
    "count": 15,
    "emoji": "🔢",
    "options": [
      22,
      23,
      21
    ],
    "answer": 22,
    "prompt": "Can you find the number for \"Twenty Two\"?"
  },
  {
    "id": 48,
    "count": 15,
    "emoji": "🔢",
    "options": [
      25,
      24,
      26
    ],
    "answer": 25,
    "prompt": "Can you find the number for \"Twenty Five\"?"
  },
  {
    "id": 49,
    "count": 15,
    "emoji": "🔢",
    "options": [
      29,
      28,
      27
    ],
    "answer": 28,
    "prompt": "Can you find the number for \"Twenty Eight\"?"
  },
  {
    "id": 50,
    "count": 15,
    "emoji": "🔢",
    "options": [
      32,
      31,
      30
    ],
    "answer": 31,
    "prompt": "Can you find the number for \"Thirty One\"?"
  },
  {
    "id": 51,
    "count": 15,
    "emoji": "🔢",
    "options": [
      34,
      33,
      35
    ],
    "answer": 34,
    "prompt": "Can you find the number for \"Thirty Four\"?"
  },
  {
    "id": 52,
    "count": 15,
    "emoji": "🔢",
    "options": [
      38,
      36,
      37
    ],
    "answer": 37,
    "prompt": "Can you find the number for \"Thirty Seven\"?"
  },
  {
    "id": 53,
    "count": 15,
    "emoji": "🔢",
    "options": [
      40,
      39,
      41
    ],
    "answer": 40,
    "prompt": "Can you find the number for \"Forty\"?"
  },
  {
    "id": 54,
    "count": 15,
    "emoji": "🔢",
    "options": [
      44,
      43,
      42
    ],
    "answer": 43,
    "prompt": "Can you find the number for \"Forty Three\"?"
  },
  {
    "id": 55,
    "count": 15,
    "emoji": "🔢",
    "options": [
      47,
      45,
      46
    ],
    "answer": 46,
    "prompt": "Can you find the number for \"Forty Six\"?"
  },
  {
    "id": 56,
    "count": 15,
    "emoji": "🔢",
    "options": [
      50,
      48,
      49
    ],
    "answer": 49,
    "prompt": "Can you find the number for \"Forty Nine\"?"
  },
  {
    "id": 57,
    "count": 15,
    "emoji": "🔢",
    "options": [
      51,
      52,
      53
    ],
    "answer": 52,
    "prompt": "Can you find the number for \"Fifty Two\"?"
  },
  {
    "id": 58,
    "count": 15,
    "emoji": "🔢",
    "options": [
      56,
      54,
      55
    ],
    "answer": 55,
    "prompt": "Can you find the number for \"Fifty Five\"?"
  },
  {
    "id": 59,
    "count": 15,
    "emoji": "🔢",
    "options": [
      58,
      57,
      59
    ],
    "answer": 58,
    "prompt": "Can you find the number for \"Fifty Eight\"?"
  },
  {
    "id": 60,
    "count": 15,
    "emoji": "🔢",
    "options": [
      62,
      61,
      60
    ],
    "answer": 61,
    "prompt": "Can you find the number for \"Sixty One\"?"
  },
  {
    "id": 61,
    "count": 15,
    "emoji": "🔢",
    "options": [
      63,
      64,
      65
    ],
    "answer": 64,
    "prompt": "Can you find the number for \"Sixty Four\"?"
  },
  {
    "id": 62,
    "count": 15,
    "emoji": "🔢",
    "options": [
      68,
      66,
      67
    ],
    "answer": 67,
    "prompt": "Can you find the number for \"Sixty Seven\"?"
  },
  {
    "id": 63,
    "count": 15,
    "emoji": "🔢",
    "options": [
      69,
      70,
      71
    ],
    "answer": 70,
    "prompt": "Can you find the number for \"Seventy\"?"
  },
  {
    "id": 64,
    "count": 15,
    "emoji": "🔢",
    "options": [
      72,
      74,
      73
    ],
    "answer": 73,
    "prompt": "Can you find the number for \"Seventy Three\"?"
  },
  {
    "id": 65,
    "count": 15,
    "emoji": "🔢",
    "options": [
      77,
      75,
      76
    ],
    "answer": 76,
    "prompt": "Can you find the number for \"Seventy Six\"?"
  },
  {
    "id": 66,
    "count": 15,
    "emoji": "🔢",
    "options": [
      79,
      80,
      78
    ],
    "answer": 79,
    "prompt": "Can you find the number for \"Seventy Nine\"?"
  },
  {
    "id": 67,
    "count": 15,
    "emoji": "🔢",
    "options": [
      83,
      81,
      82
    ],
    "answer": 82,
    "prompt": "Can you find the number for \"Eighty Two\"?"
  },
  {
    "id": 68,
    "count": 15,
    "emoji": "🔢",
    "options": [
      85,
      84,
      86
    ],
    "answer": 85,
    "prompt": "Can you find the number for \"Eighty Five\"?"
  },
  {
    "id": 69,
    "count": 15,
    "emoji": "🔢",
    "options": [
      89,
      87,
      88
    ],
    "answer": 88,
    "prompt": "Can you find the number for \"Eighty Eight\"?"
  },
  {
    "id": 70,
    "count": 15,
    "emoji": "🔢",
    "options": [
      92,
      90,
      91
    ],
    "answer": 91,
    "prompt": "Can you find the number for \"Ninety One\"?"
  },
  {
    "id": 71,
    "count": 10,
    "emoji": "⭐",
    "options": [
      92,
      93,
      91
    ],
    "answer": 92,
    "prompt": "What number has 9 Tens and 2 Ones?"
  },
  {
    "id": 72,
    "count": 10,
    "emoji": "⭐",
    "options": [
      13,
      14,
      15
    ],
    "answer": 14,
    "prompt": "What number has 1 Ten and 4 Ones?"
  },
  {
    "id": 73,
    "count": 10,
    "emoji": "⭐",
    "options": [
      25,
      26,
      27
    ],
    "answer": 26,
    "prompt": "What number has 2 Tens and 6 Ones?"
  },
  {
    "id": 74,
    "count": 10,
    "emoji": "⭐",
    "options": [
      39,
      38,
      37
    ],
    "answer": 38,
    "prompt": "What number has 3 Tens and 8 Ones?"
  },
  {
    "id": 75,
    "count": 10,
    "emoji": "⭐",
    "options": [
      39,
      40,
      41
    ],
    "answer": 40,
    "prompt": "What number has 4 Tens and 0 Ones?"
  },
  {
    "id": 76,
    "count": 10,
    "emoji": "⭐",
    "options": [
      53,
      52,
      51
    ],
    "answer": 52,
    "prompt": "What number has 5 Tens and 2 Ones?"
  },
  {
    "id": 77,
    "count": 10,
    "emoji": "⭐",
    "options": [
      64,
      63,
      65
    ],
    "answer": 64,
    "prompt": "What number has 6 Tens and 4 Ones?"
  },
  {
    "id": 78,
    "count": 10,
    "emoji": "⭐",
    "options": [
      75,
      77,
      76
    ],
    "answer": 76,
    "prompt": "What number has 7 Tens and 6 Ones?"
  },
  {
    "id": 79,
    "count": 10,
    "emoji": "⭐",
    "options": [
      89,
      87,
      88
    ],
    "answer": 88,
    "prompt": "What number has 8 Tens and 8 Ones?"
  },
  {
    "id": 80,
    "count": 10,
    "emoji": "⭐",
    "options": [
      90,
      91,
      89
    ],
    "answer": 90,
    "prompt": "What number has 9 Tens and 0 Ones?"
  },
  {
    "id": 81,
    "count": 10,
    "emoji": "⭐",
    "options": [
      12,
      13,
      11
    ],
    "answer": 12,
    "prompt": "What number has 1 Ten and 2 Ones?"
  },
  {
    "id": 82,
    "count": 10,
    "emoji": "⭐",
    "options": [
      25,
      23,
      24
    ],
    "answer": 24,
    "prompt": "What number has 2 Tens and 4 Ones?"
  },
  {
    "id": 83,
    "count": 10,
    "emoji": "⭐",
    "options": [
      37,
      35,
      36
    ],
    "answer": 36,
    "prompt": "What number has 3 Tens and 6 Ones?"
  },
  {
    "id": 84,
    "count": 10,
    "emoji": "⭐",
    "options": [
      48,
      49,
      47
    ],
    "answer": 48,
    "prompt": "What number has 4 Tens and 8 Ones?"
  },
  {
    "id": 85,
    "count": 10,
    "emoji": "⭐",
    "options": [
      50,
      51,
      49
    ],
    "answer": 50,
    "prompt": "What number has 5 Tens and 0 Ones?"
  },
  {
    "id": 86,
    "count": 10,
    "emoji": "⭐",
    "options": [
      61,
      63,
      62
    ],
    "answer": 62,
    "prompt": "What number has 6 Tens and 2 Ones?"
  },
  {
    "id": 87,
    "count": 10,
    "emoji": "⭐",
    "options": [
      74,
      75,
      73
    ],
    "answer": 74,
    "prompt": "What number has 7 Tens and 4 Ones?"
  },
  {
    "id": 88,
    "count": 10,
    "emoji": "⭐",
    "options": [
      87,
      85,
      86
    ],
    "answer": 86,
    "prompt": "What number has 8 Tens and 6 Ones?"
  },
  {
    "id": 89,
    "count": 10,
    "emoji": "⭐",
    "options": [
      97,
      99,
      98
    ],
    "answer": 98,
    "prompt": "What number has 9 Tens and 8 Ones?"
  },
  {
    "id": 90,
    "count": 10,
    "emoji": "⭐",
    "options": [
      10,
      9,
      11
    ],
    "answer": 10,
    "prompt": "What number has 1 Ten and 0 Ones?"
  },
  {
    "id": 91,
    "count": 10,
    "emoji": "⭐",
    "options": [
      21,
      23,
      22
    ],
    "answer": 22,
    "prompt": "What number has 2 Tens and 2 Ones?"
  },
  {
    "id": 92,
    "count": 10,
    "emoji": "⭐",
    "options": [
      34,
      35,
      33
    ],
    "answer": 34,
    "prompt": "What number has 3 Tens and 4 Ones?"
  },
  {
    "id": 93,
    "count": 10,
    "emoji": "⭐",
    "options": [
      46,
      47,
      45
    ],
    "answer": 46,
    "prompt": "What number has 4 Tens and 6 Ones?"
  },
  {
    "id": 94,
    "count": 10,
    "emoji": "⭐",
    "options": [
      59,
      57,
      58
    ],
    "answer": 58,
    "prompt": "What number has 5 Tens and 8 Ones?"
  },
  {
    "id": 95,
    "count": 10,
    "emoji": "⭐",
    "options": [
      59,
      61,
      60
    ],
    "answer": 60,
    "prompt": "What number has 6 Tens and 0 Ones?"
  },
  {
    "id": 96,
    "count": 10,
    "emoji": "⭐",
    "options": [
      72,
      71,
      73
    ],
    "answer": 72,
    "prompt": "What number has 7 Tens and 2 Ones?"
  },
  {
    "id": 97,
    "count": 10,
    "emoji": "⭐",
    "options": [
      84,
      85,
      83
    ],
    "answer": 84,
    "prompt": "What number has 8 Tens and 4 Ones?"
  },
  {
    "id": 98,
    "count": 10,
    "emoji": "⭐",
    "options": [
      96,
      97,
      95
    ],
    "answer": 96,
    "prompt": "What number has 9 Tens and 6 Ones?"
  },
  {
    "id": 99,
    "count": 10,
    "emoji": "⭐",
    "options": [
      18,
      19,
      17
    ],
    "answer": 18,
    "prompt": "What number has 1 Ten and 8 Ones?"
  },
  {
    "id": 100,
    "count": 10,
    "emoji": "⭐",
    "options": [
      21,
      19,
      20
    ],
    "answer": 20,
    "prompt": "What number has 2 Tens and 0 Ones?"
  }
];
export const NUMBERS_QUIZ_50 = NUMBERS_QUIZ_100;

export const BEFORE_AFTER_50 = [
  {
    "id": 1,
    "type": "before",
    "base": 5,
    "display": "[ ? ]  →  5",
    "options": [
      3,
      5,
      4
    ],
    "answer": 4,
    "prompt": "What number comes BEFORE 5?"
  },
  {
    "id": 2,
    "type": "after",
    "base": 9,
    "display": "9  →  [ ? ]",
    "options": [
      9,
      11,
      10
    ],
    "answer": 10,
    "prompt": "What number comes AFTER 9?"
  },
  {
    "id": 3,
    "type": "between",
    "base": 12,
    "display": "11  →  [ ? ]  →  13",
    "options": [
      12,
      13,
      11
    ],
    "answer": 12,
    "prompt": "What number comes BETWEEN 11 and 13?"
  },
  {
    "id": 4,
    "type": "before",
    "base": 15,
    "display": "[ ? ]  →  15",
    "options": [
      14,
      13,
      15
    ],
    "answer": 14,
    "prompt": "What number comes BEFORE 15?"
  },
  {
    "id": 5,
    "type": "after",
    "base": 19,
    "display": "19  →  [ ? ]",
    "options": [
      19,
      21,
      20
    ],
    "answer": 20,
    "prompt": "What number comes AFTER 19?"
  },
  {
    "id": 6,
    "type": "between",
    "base": 23,
    "display": "22  →  [ ? ]  →  24",
    "options": [
      22,
      24,
      23
    ],
    "answer": 23,
    "prompt": "What number comes BETWEEN 22 and 24?"
  },
  {
    "id": 7,
    "type": "before",
    "base": 27,
    "display": "[ ? ]  →  27",
    "options": [
      26,
      27,
      25
    ],
    "answer": 26,
    "prompt": "What number comes BEFORE 27?"
  },
  {
    "id": 8,
    "type": "after",
    "base": 30,
    "display": "30  →  [ ? ]",
    "options": [
      31,
      32,
      30
    ],
    "answer": 31,
    "prompt": "What number comes AFTER 30?"
  },
  {
    "id": 9,
    "type": "between",
    "base": 34,
    "display": "33  →  [ ? ]  →  35",
    "options": [
      34,
      35,
      33
    ],
    "answer": 34,
    "prompt": "What number comes BETWEEN 33 and 35?"
  },
  {
    "id": 10,
    "type": "before",
    "base": 38,
    "display": "[ ? ]  →  38",
    "options": [
      38,
      36,
      37
    ],
    "answer": 37,
    "prompt": "What number comes BEFORE 38?"
  },
  {
    "id": 11,
    "type": "after",
    "base": 42,
    "display": "42  →  [ ? ]",
    "options": [
      43,
      44,
      42
    ],
    "answer": 43,
    "prompt": "What number comes AFTER 42?"
  },
  {
    "id": 12,
    "type": "between",
    "base": 46,
    "display": "45  →  [ ? ]  →  47",
    "options": [
      45,
      47,
      46
    ],
    "answer": 46,
    "prompt": "What number comes BETWEEN 45 and 47?"
  },
  {
    "id": 13,
    "type": "before",
    "base": 50,
    "display": "[ ? ]  →  50",
    "options": [
      50,
      49,
      48
    ],
    "answer": 49,
    "prompt": "What number comes BEFORE 50?"
  },
  {
    "id": 14,
    "type": "after",
    "base": 54,
    "display": "54  →  [ ? ]",
    "options": [
      54,
      56,
      55
    ],
    "answer": 55,
    "prompt": "What number comes AFTER 54?"
  },
  {
    "id": 15,
    "type": "between",
    "base": 58,
    "display": "57  →  [ ? ]  →  59",
    "options": [
      58,
      59,
      57
    ],
    "answer": 58,
    "prompt": "What number comes BETWEEN 57 and 59?"
  },
  {
    "id": 16,
    "type": "before",
    "base": 62,
    "display": "[ ? ]  →  62",
    "options": [
      60,
      61,
      62
    ],
    "answer": 61,
    "prompt": "What number comes BEFORE 62?"
  },
  {
    "id": 17,
    "type": "after",
    "base": 66,
    "display": "66  →  [ ? ]",
    "options": [
      66,
      68,
      67
    ],
    "answer": 67,
    "prompt": "What number comes AFTER 66?"
  },
  {
    "id": 18,
    "type": "between",
    "base": 70,
    "display": "69  →  [ ? ]  →  71",
    "options": [
      70,
      71,
      69
    ],
    "answer": 70,
    "prompt": "What number comes BETWEEN 69 and 71?"
  },
  {
    "id": 19,
    "type": "before",
    "base": 74,
    "display": "[ ? ]  →  74",
    "options": [
      72,
      74,
      73
    ],
    "answer": 73,
    "prompt": "What number comes BEFORE 74?"
  },
  {
    "id": 20,
    "type": "after",
    "base": 78,
    "display": "78  →  [ ? ]",
    "options": [
      80,
      79,
      78
    ],
    "answer": 79,
    "prompt": "What number comes AFTER 78?"
  },
  {
    "id": 21,
    "type": "between",
    "base": 82,
    "display": "81  →  [ ? ]  →  83",
    "options": [
      83,
      82,
      81
    ],
    "answer": 82,
    "prompt": "What number comes BETWEEN 81 and 83?"
  },
  {
    "id": 22,
    "type": "before",
    "base": 86,
    "display": "[ ? ]  →  86",
    "options": [
      84,
      86,
      85
    ],
    "answer": 85,
    "prompt": "What number comes BEFORE 86?"
  },
  {
    "id": 23,
    "type": "after",
    "base": 90,
    "display": "90  →  [ ? ]",
    "options": [
      91,
      92,
      90
    ],
    "answer": 91,
    "prompt": "What number comes AFTER 90?"
  },
  {
    "id": 24,
    "type": "between",
    "base": 94,
    "display": "93  →  [ ? ]  →  95",
    "options": [
      94,
      95,
      93
    ],
    "answer": 94,
    "prompt": "What number comes BETWEEN 93 and 95?"
  },
  {
    "id": 25,
    "type": "before",
    "base": 98,
    "display": "[ ? ]  →  98",
    "options": [
      97,
      96,
      98
    ],
    "answer": 97,
    "prompt": "What number comes BEFORE 98?"
  },
  {
    "id": 26,
    "type": "after",
    "base": 7,
    "display": "7  →  [ ? ]",
    "options": [
      8,
      9,
      7
    ],
    "answer": 8,
    "prompt": "What number comes AFTER 7?"
  },
  {
    "id": 27,
    "type": "between",
    "base": 14,
    "display": "13  →  [ ? ]  →  15",
    "options": [
      15,
      14,
      13
    ],
    "answer": 14,
    "prompt": "What number comes BETWEEN 13 and 15?"
  },
  {
    "id": 28,
    "type": "before",
    "base": 21,
    "display": "[ ? ]  →  21",
    "options": [
      21,
      19,
      20
    ],
    "answer": 20,
    "prompt": "What number comes BEFORE 21?"
  },
  {
    "id": 29,
    "type": "after",
    "base": 28,
    "display": "28  →  [ ? ]",
    "options": [
      30,
      29,
      28
    ],
    "answer": 29,
    "prompt": "What number comes AFTER 28?"
  },
  {
    "id": 30,
    "type": "between",
    "base": 35,
    "display": "34  →  [ ? ]  →  36",
    "options": [
      35,
      36,
      34
    ],
    "answer": 35,
    "prompt": "What number comes BETWEEN 34 and 36?"
  },
  {
    "id": 31,
    "type": "before",
    "base": 43,
    "display": "[ ? ]  →  43",
    "options": [
      41,
      43,
      42
    ],
    "answer": 42,
    "prompt": "What number comes BEFORE 43?"
  },
  {
    "id": 32,
    "type": "after",
    "base": 49,
    "display": "49  →  [ ? ]",
    "options": [
      50,
      49,
      51
    ],
    "answer": 50,
    "prompt": "What number comes AFTER 49?"
  },
  {
    "id": 33,
    "type": "between",
    "base": 56,
    "display": "55  →  [ ? ]  →  57",
    "options": [
      55,
      57,
      56
    ],
    "answer": 56,
    "prompt": "What number comes BETWEEN 55 and 57?"
  },
  {
    "id": 34,
    "type": "before",
    "base": 63,
    "display": "[ ? ]  →  63",
    "options": [
      61,
      63,
      62
    ],
    "answer": 62,
    "prompt": "What number comes BEFORE 63?"
  },
  {
    "id": 35,
    "type": "after",
    "base": 69,
    "display": "69  →  [ ? ]",
    "options": [
      70,
      71,
      69
    ],
    "answer": 70,
    "prompt": "What number comes AFTER 69?"
  },
  {
    "id": 36,
    "type": "between",
    "base": 76,
    "display": "75  →  [ ? ]  →  77",
    "options": [
      76,
      77,
      75
    ],
    "answer": 76,
    "prompt": "What number comes BETWEEN 75 and 77?"
  },
  {
    "id": 37,
    "type": "before",
    "base": 84,
    "display": "[ ? ]  →  84",
    "options": [
      83,
      84,
      82
    ],
    "answer": 83,
    "prompt": "What number comes BEFORE 84?"
  },
  {
    "id": 38,
    "type": "after",
    "base": 89,
    "display": "89  →  [ ? ]",
    "options": [
      89,
      91,
      90
    ],
    "answer": 90,
    "prompt": "What number comes AFTER 89?"
  },
  {
    "id": 39,
    "type": "between",
    "base": 93,
    "display": "92  →  [ ? ]  →  94",
    "options": [
      92,
      93,
      94
    ],
    "answer": 93,
    "prompt": "What number comes BETWEEN 92 and 94?"
  },
  {
    "id": 40,
    "type": "before",
    "base": 97,
    "display": "[ ? ]  →  97",
    "options": [
      96,
      97,
      95
    ],
    "answer": 96,
    "prompt": "What number comes BEFORE 97?"
  },
  {
    "id": 41,
    "type": "after",
    "base": 11,
    "display": "11  →  [ ? ]",
    "options": [
      12,
      13,
      11
    ],
    "answer": 12,
    "prompt": "What number comes AFTER 11?"
  },
  {
    "id": 42,
    "type": "between",
    "base": 25,
    "display": "24  →  [ ? ]  →  26",
    "options": [
      24,
      25,
      26
    ],
    "answer": 25,
    "prompt": "What number comes BETWEEN 24 and 26?"
  },
  {
    "id": 43,
    "type": "before",
    "base": 33,
    "display": "[ ? ]  →  33",
    "options": [
      31,
      32,
      33
    ],
    "answer": 32,
    "prompt": "What number comes BEFORE 33?"
  },
  {
    "id": 44,
    "type": "after",
    "base": 47,
    "display": "47  →  [ ? ]",
    "options": [
      48,
      49,
      47
    ],
    "answer": 48,
    "prompt": "What number comes AFTER 47?"
  },
  {
    "id": 45,
    "type": "between",
    "base": 52,
    "display": "51  →  [ ? ]  →  53",
    "options": [
      52,
      53,
      51
    ],
    "answer": 52,
    "prompt": "What number comes BETWEEN 51 and 53?"
  },
  {
    "id": 46,
    "type": "before",
    "base": 65,
    "display": "[ ? ]  →  65",
    "options": [
      64,
      65,
      63
    ],
    "answer": 64,
    "prompt": "What number comes BEFORE 65?"
  },
  {
    "id": 47,
    "type": "after",
    "base": 77,
    "display": "77  →  [ ? ]",
    "options": [
      79,
      78,
      77
    ],
    "answer": 78,
    "prompt": "What number comes AFTER 77?"
  },
  {
    "id": 48,
    "type": "between",
    "base": 83,
    "display": "82  →  [ ? ]  →  84",
    "options": [
      82,
      84,
      83
    ],
    "answer": 83,
    "prompt": "What number comes BETWEEN 82 and 84?"
  },
  {
    "id": 49,
    "type": "before",
    "base": 91,
    "display": "[ ? ]  →  91",
    "options": [
      91,
      89,
      90
    ],
    "answer": 90,
    "prompt": "What number comes BEFORE 91?"
  },
  {
    "id": 50,
    "type": "after",
    "base": 95,
    "display": "95  →  [ ? ]",
    "options": [
      96,
      97,
      95
    ],
    "answer": 96,
    "prompt": "What number comes AFTER 95?"
  }
];

export const MISSING_NUMBERS_50 = [
  {
    "id": 1,
    "start": 2,
    "missingIndex": 1,
    "sequence": [
      2,
      "?",
      4,
      5
    ],
    "options": [
      2,
      4,
      3
    ],
    "answer": 3,
    "prompt": "Fill in the missing number: 2 , ? , 4 , 5"
  },
  {
    "id": 2,
    "start": 4,
    "missingIndex": 2,
    "sequence": [
      4,
      5,
      "?",
      7
    ],
    "options": [
      6,
      7,
      5
    ],
    "answer": 6,
    "prompt": "Fill in the missing number: 4 , 5 , ? , 7"
  },
  {
    "id": 3,
    "start": 6,
    "missingIndex": 3,
    "sequence": [
      6,
      7,
      8,
      "?"
    ],
    "options": [
      8,
      9,
      10
    ],
    "answer": 9,
    "prompt": "Fill in the missing number: 6 , 7 , 8 , ?"
  },
  {
    "id": 4,
    "start": 8,
    "missingIndex": 0,
    "sequence": [
      "?",
      9,
      10,
      11
    ],
    "options": [
      8,
      9,
      7
    ],
    "answer": 8,
    "prompt": "Fill in the missing number: ? , 9 , 10 , 11"
  },
  {
    "id": 5,
    "start": 10,
    "missingIndex": 1,
    "sequence": [
      10,
      "?",
      12,
      13
    ],
    "options": [
      11,
      12,
      10
    ],
    "answer": 11,
    "prompt": "Fill in the missing number: 10 , ? , 12 , 13"
  },
  {
    "id": 6,
    "start": 12,
    "missingIndex": 2,
    "sequence": [
      12,
      13,
      "?",
      15
    ],
    "options": [
      14,
      15,
      13
    ],
    "answer": 14,
    "prompt": "Fill in the missing number: 12 , 13 , ? , 15"
  },
  {
    "id": 7,
    "start": 14,
    "missingIndex": 3,
    "sequence": [
      14,
      15,
      16,
      "?"
    ],
    "options": [
      17,
      18,
      16
    ],
    "answer": 17,
    "prompt": "Fill in the missing number: 14 , 15 , 16 , ?"
  },
  {
    "id": 8,
    "start": 16,
    "missingIndex": 0,
    "sequence": [
      "?",
      17,
      18,
      19
    ],
    "options": [
      16,
      17,
      15
    ],
    "answer": 16,
    "prompt": "Fill in the missing number: ? , 17 , 18 , 19"
  },
  {
    "id": 9,
    "start": 18,
    "missingIndex": 1,
    "sequence": [
      18,
      "?",
      20,
      21
    ],
    "options": [
      18,
      20,
      19
    ],
    "answer": 19,
    "prompt": "Fill in the missing number: 18 , ? , 20 , 21"
  },
  {
    "id": 10,
    "start": 20,
    "missingIndex": 2,
    "sequence": [
      20,
      21,
      "?",
      23
    ],
    "options": [
      21,
      22,
      23
    ],
    "answer": 22,
    "prompt": "Fill in the missing number: 20 , 21 , ? , 23"
  },
  {
    "id": 11,
    "start": 22,
    "missingIndex": 3,
    "sequence": [
      22,
      23,
      24,
      "?"
    ],
    "options": [
      25,
      26,
      24
    ],
    "answer": 25,
    "prompt": "Fill in the missing number: 22 , 23 , 24 , ?"
  },
  {
    "id": 12,
    "start": 24,
    "missingIndex": 0,
    "sequence": [
      "?",
      25,
      26,
      27
    ],
    "options": [
      23,
      25,
      24
    ],
    "answer": 24,
    "prompt": "Fill in the missing number: ? , 25 , 26 , 27"
  },
  {
    "id": 13,
    "start": 26,
    "missingIndex": 1,
    "sequence": [
      26,
      "?",
      28,
      29
    ],
    "options": [
      27,
      28,
      26
    ],
    "answer": 27,
    "prompt": "Fill in the missing number: 26 , ? , 28 , 29"
  },
  {
    "id": 14,
    "start": 28,
    "missingIndex": 2,
    "sequence": [
      28,
      29,
      "?",
      31
    ],
    "options": [
      30,
      31,
      29
    ],
    "answer": 30,
    "prompt": "Fill in the missing number: 28 , 29 , ? , 31"
  },
  {
    "id": 15,
    "start": 30,
    "missingIndex": 3,
    "sequence": [
      30,
      31,
      32,
      "?"
    ],
    "options": [
      32,
      34,
      33
    ],
    "answer": 33,
    "prompt": "Fill in the missing number: 30 , 31 , 32 , ?"
  },
  {
    "id": 16,
    "start": 32,
    "missingIndex": 0,
    "sequence": [
      "?",
      33,
      34,
      35
    ],
    "options": [
      33,
      32,
      31
    ],
    "answer": 32,
    "prompt": "Fill in the missing number: ? , 33 , 34 , 35"
  },
  {
    "id": 17,
    "start": 34,
    "missingIndex": 1,
    "sequence": [
      34,
      "?",
      36,
      37
    ],
    "options": [
      34,
      36,
      35
    ],
    "answer": 35,
    "prompt": "Fill in the missing number: 34 , ? , 36 , 37"
  },
  {
    "id": 18,
    "start": 36,
    "missingIndex": 2,
    "sequence": [
      36,
      37,
      "?",
      39
    ],
    "options": [
      39,
      38,
      37
    ],
    "answer": 38,
    "prompt": "Fill in the missing number: 36 , 37 , ? , 39"
  },
  {
    "id": 19,
    "start": 38,
    "missingIndex": 3,
    "sequence": [
      38,
      39,
      40,
      "?"
    ],
    "options": [
      41,
      42,
      40
    ],
    "answer": 41,
    "prompt": "Fill in the missing number: 38 , 39 , 40 , ?"
  },
  {
    "id": 20,
    "start": 40,
    "missingIndex": 0,
    "sequence": [
      "?",
      41,
      42,
      43
    ],
    "options": [
      41,
      39,
      40
    ],
    "answer": 40,
    "prompt": "Fill in the missing number: ? , 41 , 42 , 43"
  },
  {
    "id": 21,
    "start": 42,
    "missingIndex": 1,
    "sequence": [
      42,
      "?",
      44,
      45
    ],
    "options": [
      42,
      44,
      43
    ],
    "answer": 43,
    "prompt": "Fill in the missing number: 42 , ? , 44 , 45"
  },
  {
    "id": 22,
    "start": 44,
    "missingIndex": 2,
    "sequence": [
      44,
      45,
      "?",
      47
    ],
    "options": [
      47,
      46,
      45
    ],
    "answer": 46,
    "prompt": "Fill in the missing number: 44 , 45 , ? , 47"
  },
  {
    "id": 23,
    "start": 46,
    "missingIndex": 3,
    "sequence": [
      46,
      47,
      48,
      "?"
    ],
    "options": [
      49,
      50,
      48
    ],
    "answer": 49,
    "prompt": "Fill in the missing number: 46 , 47 , 48 , ?"
  },
  {
    "id": 24,
    "start": 48,
    "missingIndex": 0,
    "sequence": [
      "?",
      49,
      50,
      51
    ],
    "options": [
      48,
      49,
      47
    ],
    "answer": 48,
    "prompt": "Fill in the missing number: ? , 49 , 50 , 51"
  },
  {
    "id": 25,
    "start": 50,
    "missingIndex": 1,
    "sequence": [
      50,
      "?",
      52,
      53
    ],
    "options": [
      52,
      50,
      51
    ],
    "answer": 51,
    "prompt": "Fill in the missing number: 50 , ? , 52 , 53"
  },
  {
    "id": 26,
    "start": 52,
    "missingIndex": 2,
    "sequence": [
      52,
      53,
      "?",
      55
    ],
    "options": [
      53,
      55,
      54
    ],
    "answer": 54,
    "prompt": "Fill in the missing number: 52 , 53 , ? , 55"
  },
  {
    "id": 27,
    "start": 54,
    "missingIndex": 3,
    "sequence": [
      54,
      55,
      56,
      "?"
    ],
    "options": [
      57,
      58,
      56
    ],
    "answer": 57,
    "prompt": "Fill in the missing number: 54 , 55 , 56 , ?"
  },
  {
    "id": 28,
    "start": 56,
    "missingIndex": 0,
    "sequence": [
      "?",
      57,
      58,
      59
    ],
    "options": [
      55,
      56,
      57
    ],
    "answer": 56,
    "prompt": "Fill in the missing number: ? , 57 , 58 , 59"
  },
  {
    "id": 29,
    "start": 58,
    "missingIndex": 1,
    "sequence": [
      58,
      "?",
      60,
      61
    ],
    "options": [
      59,
      58,
      60
    ],
    "answer": 59,
    "prompt": "Fill in the missing number: 58 , ? , 60 , 61"
  },
  {
    "id": 30,
    "start": 60,
    "missingIndex": 2,
    "sequence": [
      60,
      61,
      "?",
      63
    ],
    "options": [
      62,
      63,
      61
    ],
    "answer": 62,
    "prompt": "Fill in the missing number: 60 , 61 , ? , 63"
  },
  {
    "id": 31,
    "start": 62,
    "missingIndex": 3,
    "sequence": [
      62,
      63,
      64,
      "?"
    ],
    "options": [
      66,
      65,
      64
    ],
    "answer": 65,
    "prompt": "Fill in the missing number: 62 , 63 , 64 , ?"
  },
  {
    "id": 32,
    "start": 64,
    "missingIndex": 0,
    "sequence": [
      "?",
      65,
      66,
      67
    ],
    "options": [
      63,
      65,
      64
    ],
    "answer": 64,
    "prompt": "Fill in the missing number: ? , 65 , 66 , 67"
  },
  {
    "id": 33,
    "start": 66,
    "missingIndex": 1,
    "sequence": [
      66,
      "?",
      68,
      69
    ],
    "options": [
      66,
      68,
      67
    ],
    "answer": 67,
    "prompt": "Fill in the missing number: 66 , ? , 68 , 69"
  },
  {
    "id": 34,
    "start": 68,
    "missingIndex": 2,
    "sequence": [
      68,
      69,
      "?",
      71
    ],
    "options": [
      71,
      70,
      69
    ],
    "answer": 70,
    "prompt": "Fill in the missing number: 68 , 69 , ? , 71"
  },
  {
    "id": 35,
    "start": 70,
    "missingIndex": 3,
    "sequence": [
      70,
      71,
      72,
      "?"
    ],
    "options": [
      73,
      72,
      74
    ],
    "answer": 73,
    "prompt": "Fill in the missing number: 70 , 71 , 72 , ?"
  },
  {
    "id": 36,
    "start": 72,
    "missingIndex": 0,
    "sequence": [
      "?",
      73,
      74,
      75
    ],
    "options": [
      72,
      73,
      71
    ],
    "answer": 72,
    "prompt": "Fill in the missing number: ? , 73 , 74 , 75"
  },
  {
    "id": 37,
    "start": 74,
    "missingIndex": 1,
    "sequence": [
      74,
      "?",
      76,
      77
    ],
    "options": [
      76,
      75,
      74
    ],
    "answer": 75,
    "prompt": "Fill in the missing number: 74 , ? , 76 , 77"
  },
  {
    "id": 38,
    "start": 76,
    "missingIndex": 2,
    "sequence": [
      76,
      77,
      "?",
      79
    ],
    "options": [
      79,
      77,
      78
    ],
    "answer": 78,
    "prompt": "Fill in the missing number: 76 , 77 , ? , 79"
  },
  {
    "id": 39,
    "start": 78,
    "missingIndex": 3,
    "sequence": [
      78,
      79,
      80,
      "?"
    ],
    "options": [
      81,
      82,
      80
    ],
    "answer": 81,
    "prompt": "Fill in the missing number: 78 , 79 , 80 , ?"
  },
  {
    "id": 40,
    "start": 80,
    "missingIndex": 0,
    "sequence": [
      "?",
      81,
      82,
      83
    ],
    "options": [
      80,
      79,
      81
    ],
    "answer": 80,
    "prompt": "Fill in the missing number: ? , 81 , 82 , 83"
  },
  {
    "id": 41,
    "start": 82,
    "missingIndex": 1,
    "sequence": [
      82,
      "?",
      84,
      85
    ],
    "options": [
      83,
      84,
      82
    ],
    "answer": 83,
    "prompt": "Fill in the missing number: 82 , ? , 84 , 85"
  },
  {
    "id": 42,
    "start": 84,
    "missingIndex": 2,
    "sequence": [
      84,
      85,
      "?",
      87
    ],
    "options": [
      85,
      87,
      86
    ],
    "answer": 86,
    "prompt": "Fill in the missing number: 84 , 85 , ? , 87"
  },
  {
    "id": 43,
    "start": 1,
    "missingIndex": 3,
    "sequence": [
      1,
      2,
      3,
      "?"
    ],
    "options": [
      4,
      5,
      3
    ],
    "answer": 4,
    "prompt": "Fill in the missing number: 1 , 2 , 3 , ?"
  },
  {
    "id": 44,
    "start": 3,
    "missingIndex": 0,
    "sequence": [
      "?",
      4,
      5,
      6
    ],
    "options": [
      2,
      4,
      3
    ],
    "answer": 3,
    "prompt": "Fill in the missing number: ? , 4 , 5 , 6"
  },
  {
    "id": 45,
    "start": 5,
    "missingIndex": 1,
    "sequence": [
      5,
      "?",
      7,
      8
    ],
    "options": [
      5,
      7,
      6
    ],
    "answer": 6,
    "prompt": "Fill in the missing number: 5 , ? , 7 , 8"
  },
  {
    "id": 46,
    "start": 7,
    "missingIndex": 2,
    "sequence": [
      7,
      8,
      "?",
      10
    ],
    "options": [
      8,
      10,
      9
    ],
    "answer": 9,
    "prompt": "Fill in the missing number: 7 , 8 , ? , 10"
  },
  {
    "id": 47,
    "start": 9,
    "missingIndex": 3,
    "sequence": [
      9,
      10,
      11,
      "?"
    ],
    "options": [
      11,
      12,
      13
    ],
    "answer": 12,
    "prompt": "Fill in the missing number: 9 , 10 , 11 , ?"
  },
  {
    "id": 48,
    "start": 11,
    "missingIndex": 0,
    "sequence": [
      "?",
      12,
      13,
      14
    ],
    "options": [
      10,
      12,
      11
    ],
    "answer": 11,
    "prompt": "Fill in the missing number: ? , 12 , 13 , 14"
  },
  {
    "id": 49,
    "start": 13,
    "missingIndex": 1,
    "sequence": [
      13,
      "?",
      15,
      16
    ],
    "options": [
      14,
      15,
      13
    ],
    "answer": 14,
    "prompt": "Fill in the missing number: 13 , ? , 15 , 16"
  },
  {
    "id": 50,
    "start": 15,
    "missingIndex": 2,
    "sequence": [
      15,
      16,
      "?",
      18
    ],
    "options": [
      16,
      18,
      17
    ],
    "answer": 17,
    "prompt": "Fill in the missing number: 15 , 16 , ? , 18"
  }
];

export const ADDITION_50 = [
  {
    "id": 1,
    "a": 1,
    "b": 1,
    "sum": 2,
    "emoji": "🍎",
    "options": [
      3,
      3,
      2
    ],
    "answer": 2,
    "prompt": "1 🍎  PLUS  1 🍎 = ?"
  },
  {
    "id": 2,
    "a": 2,
    "b": 1,
    "sum": 3,
    "emoji": "🎈",
    "options": [
      3,
      4,
      2
    ],
    "answer": 3,
    "prompt": "2 🎈  PLUS  1 🎈 = ?"
  },
  {
    "id": 3,
    "a": 2,
    "b": 2,
    "sum": 4,
    "emoji": "⭐",
    "options": [
      5,
      4,
      3
    ],
    "answer": 4,
    "prompt": "2 ⭐  PLUS  2 ⭐ = ?"
  },
  {
    "id": 4,
    "a": 3,
    "b": 1,
    "sum": 4,
    "emoji": "🚗",
    "options": [
      3,
      4,
      5
    ],
    "answer": 4,
    "prompt": "3 🚗  PLUS  1 🚗 = ?"
  },
  {
    "id": 5,
    "a": 3,
    "b": 2,
    "sum": 5,
    "emoji": "🌸",
    "options": [
      4,
      6,
      5
    ],
    "answer": 5,
    "prompt": "3 🌸  PLUS  2 🌸 = ?"
  },
  {
    "id": 6,
    "a": 3,
    "b": 3,
    "sum": 6,
    "emoji": "🍦",
    "options": [
      6,
      7,
      5
    ],
    "answer": 6,
    "prompt": "3 🍦  PLUS  3 🍦 = ?"
  },
  {
    "id": 7,
    "a": 4,
    "b": 1,
    "sum": 5,
    "emoji": "🍭",
    "options": [
      6,
      4,
      5
    ],
    "answer": 5,
    "prompt": "4 🍭  PLUS  1 🍭 = ?"
  },
  {
    "id": 8,
    "a": 4,
    "b": 2,
    "sum": 6,
    "emoji": "🐶",
    "options": [
      6,
      7,
      5
    ],
    "answer": 6,
    "prompt": "4 🐶  PLUS  2 🐶 = ?"
  },
  {
    "id": 9,
    "a": 4,
    "b": 3,
    "sum": 7,
    "emoji": "🐱",
    "options": [
      7,
      8,
      6
    ],
    "answer": 7,
    "prompt": "4 🐱  PLUS  3 🐱 = ?"
  },
  {
    "id": 10,
    "a": 4,
    "b": 4,
    "sum": 8,
    "emoji": "⚽",
    "options": [
      7,
      9,
      8
    ],
    "answer": 8,
    "prompt": "4 ⚽  PLUS  4 ⚽ = ?"
  },
  {
    "id": 11,
    "a": 5,
    "b": 1,
    "sum": 6,
    "emoji": "🍓",
    "options": [
      5,
      7,
      6
    ],
    "answer": 6,
    "prompt": "5 🍓  PLUS  1 🍓 = ?"
  },
  {
    "id": 12,
    "a": 5,
    "b": 2,
    "sum": 7,
    "emoji": "🧁",
    "options": [
      6,
      8,
      7
    ],
    "answer": 7,
    "prompt": "5 🧁  PLUS  2 🧁 = ?"
  },
  {
    "id": 13,
    "a": 5,
    "b": 3,
    "sum": 8,
    "emoji": "🦁",
    "options": [
      8,
      7,
      9
    ],
    "answer": 8,
    "prompt": "5 🦁  PLUS  3 🦁 = ?"
  },
  {
    "id": 14,
    "a": 5,
    "b": 4,
    "sum": 9,
    "emoji": "🚀",
    "options": [
      9,
      10,
      8
    ],
    "answer": 9,
    "prompt": "5 🚀  PLUS  4 🚀 = ?"
  },
  {
    "id": 15,
    "a": 5,
    "b": 5,
    "sum": 10,
    "emoji": "🍕",
    "options": [
      10,
      11,
      9
    ],
    "answer": 10,
    "prompt": "5 🍕  PLUS  5 🍕 = ?"
  },
  {
    "id": 16,
    "a": 6,
    "b": 1,
    "sum": 7,
    "emoji": "🌼",
    "options": [
      6,
      7,
      8
    ],
    "answer": 7,
    "prompt": "6 🌼  PLUS  1 🌼 = ?"
  },
  {
    "id": 17,
    "a": 6,
    "b": 2,
    "sum": 8,
    "emoji": "🎁",
    "options": [
      7,
      9,
      8
    ],
    "answer": 8,
    "prompt": "6 🎁  PLUS  2 🎁 = ?"
  },
  {
    "id": 18,
    "a": 6,
    "b": 3,
    "sum": 9,
    "emoji": "🦋",
    "options": [
      8,
      10,
      9
    ],
    "answer": 9,
    "prompt": "6 🦋  PLUS  3 🦋 = ?"
  },
  {
    "id": 19,
    "a": 6,
    "b": 4,
    "sum": 10,
    "emoji": "🍩",
    "options": [
      9,
      11,
      10
    ],
    "answer": 10,
    "prompt": "6 🍩  PLUS  4 🍩 = ?"
  },
  {
    "id": 20,
    "a": 7,
    "b": 1,
    "sum": 8,
    "emoji": "🧸",
    "options": [
      7,
      9,
      8
    ],
    "answer": 8,
    "prompt": "7 🧸  PLUS  1 🧸 = ?"
  },
  {
    "id": 21,
    "a": 7,
    "b": 2,
    "sum": 9,
    "emoji": "🍎",
    "options": [
      10,
      9,
      8
    ],
    "answer": 9,
    "prompt": "7 🍎  PLUS  2 🍎 = ?"
  },
  {
    "id": 22,
    "a": 7,
    "b": 3,
    "sum": 10,
    "emoji": "🎈",
    "options": [
      11,
      9,
      10
    ],
    "answer": 10,
    "prompt": "7 🎈  PLUS  3 🎈 = ?"
  },
  {
    "id": 23,
    "a": 8,
    "b": 1,
    "sum": 9,
    "emoji": "⭐",
    "options": [
      9,
      10,
      8
    ],
    "answer": 9,
    "prompt": "8 ⭐  PLUS  1 ⭐ = ?"
  },
  {
    "id": 24,
    "a": 8,
    "b": 2,
    "sum": 10,
    "emoji": "🚗",
    "options": [
      10,
      11,
      9
    ],
    "answer": 10,
    "prompt": "8 🚗  PLUS  2 🚗 = ?"
  },
  {
    "id": 25,
    "a": 9,
    "b": 1,
    "sum": 10,
    "emoji": "🌸",
    "options": [
      11,
      10,
      9
    ],
    "answer": 10,
    "prompt": "9 🌸  PLUS  1 🌸 = ?"
  },
  {
    "id": 26,
    "a": 2,
    "b": 4,
    "sum": 6,
    "emoji": "🍦",
    "options": [
      7,
      5,
      6
    ],
    "answer": 6,
    "prompt": "2 🍦  PLUS  4 🍦 = ?"
  },
  {
    "id": 27,
    "a": 3,
    "b": 5,
    "sum": 8,
    "emoji": "🍭",
    "options": [
      8,
      9,
      7
    ],
    "answer": 8,
    "prompt": "3 🍭  PLUS  5 🍭 = ?"
  },
  {
    "id": 28,
    "a": 4,
    "b": 5,
    "sum": 9,
    "emoji": "🐶",
    "options": [
      9,
      10,
      8
    ],
    "answer": 9,
    "prompt": "4 🐶  PLUS  5 🐶 = ?"
  },
  {
    "id": 29,
    "a": 6,
    "b": 2,
    "sum": 8,
    "emoji": "🐱",
    "options": [
      7,
      9,
      8
    ],
    "answer": 8,
    "prompt": "6 🐱  PLUS  2 🐱 = ?"
  },
  {
    "id": 30,
    "a": 5,
    "b": 2,
    "sum": 7,
    "emoji": "⚽",
    "options": [
      6,
      7,
      8
    ],
    "answer": 7,
    "prompt": "5 ⚽  PLUS  2 ⚽ = ?"
  },
  {
    "id": 31,
    "a": 1,
    "b": 6,
    "sum": 7,
    "emoji": "🍓",
    "options": [
      6,
      8,
      7
    ],
    "answer": 7,
    "prompt": "1 🍓  PLUS  6 🍓 = ?"
  },
  {
    "id": 32,
    "a": 2,
    "b": 7,
    "sum": 9,
    "emoji": "🧁",
    "options": [
      9,
      10,
      8
    ],
    "answer": 9,
    "prompt": "2 🧁  PLUS  7 🧁 = ?"
  },
  {
    "id": 33,
    "a": 3,
    "b": 4,
    "sum": 7,
    "emoji": "🦁",
    "options": [
      7,
      8,
      6
    ],
    "answer": 7,
    "prompt": "3 🦁  PLUS  4 🦁 = ?"
  },
  {
    "id": 34,
    "a": 4,
    "b": 2,
    "sum": 6,
    "emoji": "🚀",
    "options": [
      5,
      6,
      7
    ],
    "answer": 6,
    "prompt": "4 🚀  PLUS  2 🚀 = ?"
  },
  {
    "id": 35,
    "a": 5,
    "b": 3,
    "sum": 8,
    "emoji": "🍕",
    "options": [
      7,
      9,
      8
    ],
    "answer": 8,
    "prompt": "5 🍕  PLUS  3 🍕 = ?"
  },
  {
    "id": 36,
    "a": 6,
    "b": 3,
    "sum": 9,
    "emoji": "🌼",
    "options": [
      9,
      10,
      8
    ],
    "answer": 9,
    "prompt": "6 🌼  PLUS  3 🌼 = ?"
  },
  {
    "id": 37,
    "a": 7,
    "b": 2,
    "sum": 9,
    "emoji": "🎁",
    "options": [
      9,
      8,
      10
    ],
    "answer": 9,
    "prompt": "7 🎁  PLUS  2 🎁 = ?"
  },
  {
    "id": 38,
    "a": 8,
    "b": 1,
    "sum": 9,
    "emoji": "🦋",
    "options": [
      8,
      10,
      9
    ],
    "answer": 9,
    "prompt": "8 🦋  PLUS  1 🦋 = ?"
  },
  {
    "id": 39,
    "a": 2,
    "b": 3,
    "sum": 5,
    "emoji": "🍩",
    "options": [
      5,
      6,
      4
    ],
    "answer": 5,
    "prompt": "2 🍩  PLUS  3 🍩 = ?"
  },
  {
    "id": 40,
    "a": 1,
    "b": 5,
    "sum": 6,
    "emoji": "🧸",
    "options": [
      7,
      5,
      6
    ],
    "answer": 6,
    "prompt": "1 🧸  PLUS  5 🧸 = ?"
  },
  {
    "id": 41,
    "a": 3,
    "b": 3,
    "sum": 6,
    "emoji": "🍎",
    "options": [
      5,
      7,
      6
    ],
    "answer": 6,
    "prompt": "3 🍎  PLUS  3 🍎 = ?"
  },
  {
    "id": 42,
    "a": 4,
    "b": 1,
    "sum": 5,
    "emoji": "🎈",
    "options": [
      4,
      6,
      5
    ],
    "answer": 5,
    "prompt": "4 🎈  PLUS  1 🎈 = ?"
  },
  {
    "id": 43,
    "a": 5,
    "b": 4,
    "sum": 9,
    "emoji": "⭐",
    "options": [
      8,
      10,
      9
    ],
    "answer": 9,
    "prompt": "5 ⭐  PLUS  4 ⭐ = ?"
  },
  {
    "id": 44,
    "a": 6,
    "b": 1,
    "sum": 7,
    "emoji": "🚗",
    "options": [
      7,
      8,
      6
    ],
    "answer": 7,
    "prompt": "6 🚗  PLUS  1 🚗 = ?"
  },
  {
    "id": 45,
    "a": 2,
    "b": 6,
    "sum": 8,
    "emoji": "🌸",
    "options": [
      8,
      7,
      9
    ],
    "answer": 8,
    "prompt": "2 🌸  PLUS  6 🌸 = ?"
  },
  {
    "id": 46,
    "a": 3,
    "b": 7,
    "sum": 10,
    "emoji": "🍦",
    "options": [
      10,
      11,
      9
    ],
    "answer": 10,
    "prompt": "3 🍦  PLUS  7 🍦 = ?"
  },
  {
    "id": 47,
    "a": 4,
    "b": 4,
    "sum": 8,
    "emoji": "🍭",
    "options": [
      8,
      9,
      7
    ],
    "answer": 8,
    "prompt": "4 🍭  PLUS  4 🍭 = ?"
  },
  {
    "id": 48,
    "a": 5,
    "b": 1,
    "sum": 6,
    "emoji": "🐶",
    "options": [
      5,
      6,
      7
    ],
    "answer": 6,
    "prompt": "5 🐶  PLUS  1 🐶 = ?"
  },
  {
    "id": 49,
    "a": 6,
    "b": 4,
    "sum": 10,
    "emoji": "🐱",
    "options": [
      9,
      11,
      10
    ],
    "answer": 10,
    "prompt": "6 🐱  PLUS  4 🐱 = ?"
  },
  {
    "id": 50,
    "a": 5,
    "b": 5,
    "sum": 10,
    "emoji": "⚽",
    "options": [
      9,
      11,
      10
    ],
    "answer": 10,
    "prompt": "5 ⚽  PLUS  5 ⚽ = ?"
  }
];

export const SUBTRACTION_50 = [
  {
    "id": 1,
    "total": 3,
    "remove": 1,
    "remain": 2,
    "emoji": "🌸",
    "options": [
      2,
      1,
      3
    ],
    "answer": 2,
    "prompt": "3 🌸  TAKE AWAY  1 🌸 = ?"
  },
  {
    "id": 2,
    "total": 4,
    "remove": 1,
    "remain": 3,
    "emoji": "🍦",
    "options": [
      4,
      3,
      2
    ],
    "answer": 3,
    "prompt": "4 🍦  TAKE AWAY  1 🍦 = ?"
  },
  {
    "id": 3,
    "total": 4,
    "remove": 2,
    "remain": 2,
    "emoji": "🍭",
    "options": [
      2,
      3,
      1
    ],
    "answer": 2,
    "prompt": "4 🍭  TAKE AWAY  2 🍭 = ?"
  },
  {
    "id": 4,
    "total": 5,
    "remove": 1,
    "remain": 4,
    "emoji": "🐶",
    "options": [
      3,
      5,
      4
    ],
    "answer": 4,
    "prompt": "5 🐶  TAKE AWAY  1 🐶 = ?"
  },
  {
    "id": 5,
    "total": 5,
    "remove": 2,
    "remain": 3,
    "emoji": "🐱",
    "options": [
      3,
      4,
      2
    ],
    "answer": 3,
    "prompt": "5 🐱  TAKE AWAY  2 🐱 = ?"
  },
  {
    "id": 6,
    "total": 5,
    "remove": 3,
    "remain": 2,
    "emoji": "⚽",
    "options": [
      1,
      3,
      2
    ],
    "answer": 2,
    "prompt": "5 ⚽  TAKE AWAY  3 ⚽ = ?"
  },
  {
    "id": 7,
    "total": 6,
    "remove": 1,
    "remain": 5,
    "emoji": "🍓",
    "options": [
      6,
      5,
      4
    ],
    "answer": 5,
    "prompt": "6 🍓  TAKE AWAY  1 🍓 = ?"
  },
  {
    "id": 8,
    "total": 6,
    "remove": 2,
    "remain": 4,
    "emoji": "🧁",
    "options": [
      4,
      5,
      3
    ],
    "answer": 4,
    "prompt": "6 🧁  TAKE AWAY  2 🧁 = ?"
  },
  {
    "id": 9,
    "total": 6,
    "remove": 3,
    "remain": 3,
    "emoji": "🦁",
    "options": [
      2,
      4,
      3
    ],
    "answer": 3,
    "prompt": "6 🦁  TAKE AWAY  3 🦁 = ?"
  },
  {
    "id": 10,
    "total": 6,
    "remove": 4,
    "remain": 2,
    "emoji": "🚀",
    "options": [
      2,
      3,
      1
    ],
    "answer": 2,
    "prompt": "6 🚀  TAKE AWAY  4 🚀 = ?"
  },
  {
    "id": 11,
    "total": 7,
    "remove": 1,
    "remain": 6,
    "emoji": "🍕",
    "options": [
      5,
      7,
      6
    ],
    "answer": 6,
    "prompt": "7 🍕  TAKE AWAY  1 🍕 = ?"
  },
  {
    "id": 12,
    "total": 7,
    "remove": 2,
    "remain": 5,
    "emoji": "🌼",
    "options": [
      6,
      4,
      5
    ],
    "answer": 5,
    "prompt": "7 🌼  TAKE AWAY  2 🌼 = ?"
  },
  {
    "id": 13,
    "total": 7,
    "remove": 3,
    "remain": 4,
    "emoji": "🎁",
    "options": [
      5,
      3,
      4
    ],
    "answer": 4,
    "prompt": "7 🎁  TAKE AWAY  3 🎁 = ?"
  },
  {
    "id": 14,
    "total": 7,
    "remove": 4,
    "remain": 3,
    "emoji": "🦋",
    "options": [
      3,
      4,
      2
    ],
    "answer": 3,
    "prompt": "7 🦋  TAKE AWAY  4 🦋 = ?"
  },
  {
    "id": 15,
    "total": 7,
    "remove": 5,
    "remain": 2,
    "emoji": "🍩",
    "options": [
      1,
      3,
      2
    ],
    "answer": 2,
    "prompt": "7 🍩  TAKE AWAY  5 🍩 = ?"
  },
  {
    "id": 16,
    "total": 8,
    "remove": 1,
    "remain": 7,
    "emoji": "🧸",
    "options": [
      7,
      8,
      6
    ],
    "answer": 7,
    "prompt": "8 🧸  TAKE AWAY  1 🧸 = ?"
  },
  {
    "id": 17,
    "total": 8,
    "remove": 2,
    "remain": 6,
    "emoji": "🍎",
    "options": [
      6,
      7,
      5
    ],
    "answer": 6,
    "prompt": "8 🍎  TAKE AWAY  2 🍎 = ?"
  },
  {
    "id": 18,
    "total": 8,
    "remove": 3,
    "remain": 5,
    "emoji": "🎈",
    "options": [
      4,
      5,
      6
    ],
    "answer": 5,
    "prompt": "8 🎈  TAKE AWAY  3 🎈 = ?"
  },
  {
    "id": 19,
    "total": 8,
    "remove": 4,
    "remain": 4,
    "emoji": "⭐",
    "options": [
      4,
      5,
      3
    ],
    "answer": 4,
    "prompt": "8 ⭐  TAKE AWAY  4 ⭐ = ?"
  },
  {
    "id": 20,
    "total": 8,
    "remove": 5,
    "remain": 3,
    "emoji": "🚗",
    "options": [
      3,
      4,
      2
    ],
    "answer": 3,
    "prompt": "8 🚗  TAKE AWAY  5 🚗 = ?"
  },
  {
    "id": 21,
    "total": 9,
    "remove": 1,
    "remain": 8,
    "emoji": "🌸",
    "options": [
      8,
      9,
      7
    ],
    "answer": 8,
    "prompt": "9 🌸  TAKE AWAY  1 🌸 = ?"
  },
  {
    "id": 22,
    "total": 9,
    "remove": 2,
    "remain": 7,
    "emoji": "🍦",
    "options": [
      7,
      6,
      8
    ],
    "answer": 7,
    "prompt": "9 🍦  TAKE AWAY  2 🍦 = ?"
  },
  {
    "id": 23,
    "total": 9,
    "remove": 3,
    "remain": 6,
    "emoji": "🍭",
    "options": [
      7,
      6,
      5
    ],
    "answer": 6,
    "prompt": "9 🍭  TAKE AWAY  3 🍭 = ?"
  },
  {
    "id": 24,
    "total": 9,
    "remove": 4,
    "remain": 5,
    "emoji": "🐶",
    "options": [
      5,
      6,
      4
    ],
    "answer": 5,
    "prompt": "9 🐶  TAKE AWAY  4 🐶 = ?"
  },
  {
    "id": 25,
    "total": 9,
    "remove": 5,
    "remain": 4,
    "emoji": "🐱",
    "options": [
      4,
      5,
      3
    ],
    "answer": 4,
    "prompt": "9 🐱  TAKE AWAY  5 🐱 = ?"
  },
  {
    "id": 26,
    "total": 10,
    "remove": 1,
    "remain": 9,
    "emoji": "⚽",
    "options": [
      8,
      10,
      9
    ],
    "answer": 9,
    "prompt": "10 ⚽  TAKE AWAY  1 ⚽ = ?"
  },
  {
    "id": 27,
    "total": 10,
    "remove": 2,
    "remain": 8,
    "emoji": "🍓",
    "options": [
      8,
      7,
      9
    ],
    "answer": 8,
    "prompt": "10 🍓  TAKE AWAY  2 🍓 = ?"
  },
  {
    "id": 28,
    "total": 10,
    "remove": 3,
    "remain": 7,
    "emoji": "🧁",
    "options": [
      8,
      6,
      7
    ],
    "answer": 7,
    "prompt": "10 🧁  TAKE AWAY  3 🧁 = ?"
  },
  {
    "id": 29,
    "total": 10,
    "remove": 4,
    "remain": 6,
    "emoji": "🦁",
    "options": [
      5,
      7,
      6
    ],
    "answer": 6,
    "prompt": "10 🦁  TAKE AWAY  4 🦁 = ?"
  },
  {
    "id": 30,
    "total": 10,
    "remove": 5,
    "remain": 5,
    "emoji": "🚀",
    "options": [
      6,
      4,
      5
    ],
    "answer": 5,
    "prompt": "10 🚀  TAKE AWAY  5 🚀 = ?"
  },
  {
    "id": 31,
    "total": 5,
    "remove": 4,
    "remain": 1,
    "emoji": "🍕",
    "options": [
      2,
      2,
      1
    ],
    "answer": 1,
    "prompt": "5 🍕  TAKE AWAY  4 🍕 = ?"
  },
  {
    "id": 32,
    "total": 6,
    "remove": 5,
    "remain": 1,
    "emoji": "🌼",
    "options": [
      2,
      1,
      2
    ],
    "answer": 1,
    "prompt": "6 🌼  TAKE AWAY  5 🌼 = ?"
  },
  {
    "id": 33,
    "total": 7,
    "remove": 6,
    "remain": 1,
    "emoji": "🎁",
    "options": [
      2,
      1,
      2
    ],
    "answer": 1,
    "prompt": "7 🎁  TAKE AWAY  6 🎁 = ?"
  },
  {
    "id": 34,
    "total": 8,
    "remove": 6,
    "remain": 2,
    "emoji": "🦋",
    "options": [
      2,
      1,
      3
    ],
    "answer": 2,
    "prompt": "8 🦋  TAKE AWAY  6 🦋 = ?"
  },
  {
    "id": 35,
    "total": 9,
    "remove": 6,
    "remain": 3,
    "emoji": "🍩",
    "options": [
      3,
      4,
      2
    ],
    "answer": 3,
    "prompt": "9 🍩  TAKE AWAY  6 🍩 = ?"
  },
  {
    "id": 36,
    "total": 10,
    "remove": 6,
    "remain": 4,
    "emoji": "🧸",
    "options": [
      3,
      5,
      4
    ],
    "answer": 4,
    "prompt": "10 🧸  TAKE AWAY  6 🧸 = ?"
  },
  {
    "id": 37,
    "total": 10,
    "remove": 7,
    "remain": 3,
    "emoji": "🍎",
    "options": [
      2,
      4,
      3
    ],
    "answer": 3,
    "prompt": "10 🍎  TAKE AWAY  7 🍎 = ?"
  },
  {
    "id": 38,
    "total": 8,
    "remove": 7,
    "remain": 1,
    "emoji": "🎈",
    "options": [
      2,
      1,
      2
    ],
    "answer": 1,
    "prompt": "8 🎈  TAKE AWAY  7 🎈 = ?"
  },
  {
    "id": 39,
    "total": 7,
    "remove": 2,
    "remain": 5,
    "emoji": "⭐",
    "options": [
      6,
      5,
      4
    ],
    "answer": 5,
    "prompt": "7 ⭐  TAKE AWAY  2 ⭐ = ?"
  },
  {
    "id": 40,
    "total": 6,
    "remove": 3,
    "remain": 3,
    "emoji": "🚗",
    "options": [
      3,
      4,
      2
    ],
    "answer": 3,
    "prompt": "6 🚗  TAKE AWAY  3 🚗 = ?"
  },
  {
    "id": 41,
    "total": 5,
    "remove": 2,
    "remain": 3,
    "emoji": "🌸",
    "options": [
      2,
      4,
      3
    ],
    "answer": 3,
    "prompt": "5 🌸  TAKE AWAY  2 🌸 = ?"
  },
  {
    "id": 42,
    "total": 4,
    "remove": 3,
    "remain": 1,
    "emoji": "🍦",
    "options": [
      1,
      2,
      2
    ],
    "answer": 1,
    "prompt": "4 🍦  TAKE AWAY  3 🍦 = ?"
  },
  {
    "id": 43,
    "total": 8,
    "remove": 2,
    "remain": 6,
    "emoji": "🍭",
    "options": [
      6,
      7,
      5
    ],
    "answer": 6,
    "prompt": "8 🍭  TAKE AWAY  2 🍭 = ?"
  },
  {
    "id": 44,
    "total": 9,
    "remove": 3,
    "remain": 6,
    "emoji": "🐶",
    "options": [
      6,
      5,
      7
    ],
    "answer": 6,
    "prompt": "9 🐶  TAKE AWAY  3 🐶 = ?"
  },
  {
    "id": 45,
    "total": 10,
    "remove": 8,
    "remain": 2,
    "emoji": "🐱",
    "options": [
      2,
      1,
      3
    ],
    "answer": 2,
    "prompt": "10 🐱  TAKE AWAY  8 🐱 = ?"
  },
  {
    "id": 46,
    "total": 9,
    "remove": 7,
    "remain": 2,
    "emoji": "⚽",
    "options": [
      3,
      1,
      2
    ],
    "answer": 2,
    "prompt": "9 ⚽  TAKE AWAY  7 ⚽ = ?"
  },
  {
    "id": 47,
    "total": 7,
    "remove": 5,
    "remain": 2,
    "emoji": "🍓",
    "options": [
      3,
      2,
      1
    ],
    "answer": 2,
    "prompt": "7 🍓  TAKE AWAY  5 🍓 = ?"
  },
  {
    "id": 48,
    "total": 6,
    "remove": 2,
    "remain": 4,
    "emoji": "🧁",
    "options": [
      4,
      5,
      3
    ],
    "answer": 4,
    "prompt": "6 🧁  TAKE AWAY  2 🧁 = ?"
  },
  {
    "id": 49,
    "total": 8,
    "remove": 4,
    "remain": 4,
    "emoji": "🦁",
    "options": [
      3,
      5,
      4
    ],
    "answer": 4,
    "prompt": "8 🦁  TAKE AWAY  4 🦁 = ?"
  },
  {
    "id": 50,
    "total": 10,
    "remove": 9,
    "remain": 1,
    "emoji": "🚀",
    "options": [
      2,
      2,
      1
    ],
    "answer": 1,
    "prompt": "10 🚀  TAKE AWAY  9 🚀 = ?"
  }
];

export const TABLE_1_50 = [
  {
    "id": 1,
    "base": 1,
    "multiplier": 1,
    "options": [
      2,
      1,
      3
    ],
    "answer": 1,
    "prompt": "1 × 1 = ?"
  },
  {
    "id": 2,
    "base": 1,
    "multiplier": 2,
    "options": [
      3,
      1,
      2
    ],
    "answer": 2,
    "prompt": "1 × 2 = ?"
  },
  {
    "id": 3,
    "base": 1,
    "multiplier": 3,
    "options": [
      2,
      4,
      3
    ],
    "answer": 3,
    "prompt": "1 × 3 = ?"
  },
  {
    "id": 4,
    "base": 1,
    "multiplier": 4,
    "options": [
      4,
      3,
      5
    ],
    "answer": 4,
    "prompt": "1 × 4 = ?"
  },
  {
    "id": 5,
    "base": 1,
    "multiplier": 5,
    "options": [
      4,
      6,
      5
    ],
    "answer": 5,
    "prompt": "1 × 5 = ?"
  },
  {
    "id": 6,
    "base": 1,
    "multiplier": 6,
    "options": [
      6,
      7,
      5
    ],
    "answer": 6,
    "prompt": "1 × 6 = ?"
  },
  {
    "id": 7,
    "base": 1,
    "multiplier": 7,
    "options": [
      6,
      8,
      7
    ],
    "answer": 7,
    "prompt": "1 × 7 = ?"
  },
  {
    "id": 8,
    "base": 1,
    "multiplier": 8,
    "options": [
      8,
      9,
      7
    ],
    "answer": 8,
    "prompt": "1 × 8 = ?"
  },
  {
    "id": 9,
    "base": 1,
    "multiplier": 9,
    "options": [
      8,
      10,
      9
    ],
    "answer": 9,
    "prompt": "1 × 9 = ?"
  },
  {
    "id": 10,
    "base": 1,
    "multiplier": 10,
    "options": [
      9,
      11,
      10
    ],
    "answer": 10,
    "prompt": "1 × 10 = ?"
  },
  {
    "id": 11,
    "base": 1,
    "multiplier": 1,
    "options": [
      3,
      2,
      1
    ],
    "answer": 1,
    "prompt": "1 × 1 = ?"
  },
  {
    "id": 12,
    "base": 1,
    "multiplier": 2,
    "options": [
      1,
      3,
      2
    ],
    "answer": 2,
    "prompt": "1 × 2 = ?"
  },
  {
    "id": 13,
    "base": 1,
    "multiplier": 3,
    "options": [
      2,
      4,
      3
    ],
    "answer": 3,
    "prompt": "1 × 3 = ?"
  },
  {
    "id": 14,
    "base": 1,
    "multiplier": 4,
    "options": [
      3,
      5,
      4
    ],
    "answer": 4,
    "prompt": "1 × 4 = ?"
  },
  {
    "id": 15,
    "base": 1,
    "multiplier": 5,
    "options": [
      5,
      6,
      4
    ],
    "answer": 5,
    "prompt": "1 × 5 = ?"
  },
  {
    "id": 16,
    "base": 1,
    "multiplier": 6,
    "options": [
      5,
      7,
      6
    ],
    "answer": 6,
    "prompt": "1 × 6 = ?"
  },
  {
    "id": 17,
    "base": 1,
    "multiplier": 7,
    "options": [
      6,
      8,
      7
    ],
    "answer": 7,
    "prompt": "1 × 7 = ?"
  },
  {
    "id": 18,
    "base": 1,
    "multiplier": 8,
    "options": [
      8,
      9,
      7
    ],
    "answer": 8,
    "prompt": "1 × 8 = ?"
  },
  {
    "id": 19,
    "base": 1,
    "multiplier": 9,
    "options": [
      10,
      8,
      9
    ],
    "answer": 9,
    "prompt": "1 × 9 = ?"
  },
  {
    "id": 20,
    "base": 1,
    "multiplier": 10,
    "options": [
      10,
      11,
      9
    ],
    "answer": 10,
    "prompt": "1 × 10 = ?"
  },
  {
    "id": 21,
    "base": 1,
    "multiplier": 1,
    "options": [
      2,
      3,
      1
    ],
    "answer": 1,
    "prompt": "1 × 1 = ?"
  },
  {
    "id": 22,
    "base": 1,
    "multiplier": 2,
    "options": [
      2,
      1,
      3
    ],
    "answer": 2,
    "prompt": "1 × 2 = ?"
  },
  {
    "id": 23,
    "base": 1,
    "multiplier": 3,
    "options": [
      2,
      4,
      3
    ],
    "answer": 3,
    "prompt": "1 × 3 = ?"
  },
  {
    "id": 24,
    "base": 1,
    "multiplier": 4,
    "options": [
      4,
      5,
      3
    ],
    "answer": 4,
    "prompt": "1 × 4 = ?"
  },
  {
    "id": 25,
    "base": 1,
    "multiplier": 5,
    "options": [
      6,
      5,
      4
    ],
    "answer": 5,
    "prompt": "1 × 5 = ?"
  },
  {
    "id": 26,
    "base": 3,
    "multiplier": 6,
    "options": [
      15,
      18,
      21
    ],
    "answer": 18,
    "prompt": "3 × 6 = ?"
  },
  {
    "id": 27,
    "base": 3,
    "multiplier": 7,
    "options": [
      18,
      24,
      21
    ],
    "answer": 21,
    "prompt": "3 × 7 = ?"
  },
  {
    "id": 28,
    "base": 3,
    "multiplier": 8,
    "options": [
      24,
      21,
      27
    ],
    "answer": 24,
    "prompt": "3 × 8 = ?"
  },
  {
    "id": 29,
    "base": 3,
    "multiplier": 9,
    "options": [
      30,
      24,
      27
    ],
    "answer": 27,
    "prompt": "3 × 9 = ?"
  },
  {
    "id": 30,
    "base": 3,
    "multiplier": 10,
    "options": [
      27,
      33,
      30
    ],
    "answer": 30,
    "prompt": "3 × 10 = ?"
  },
  {
    "id": 31,
    "base": 3,
    "multiplier": 1,
    "options": [
      9,
      6,
      3
    ],
    "answer": 3,
    "prompt": "3 × 1 = ?"
  },
  {
    "id": 32,
    "base": 3,
    "multiplier": 2,
    "options": [
      6,
      3,
      9
    ],
    "answer": 6,
    "prompt": "3 × 2 = ?"
  },
  {
    "id": 33,
    "base": 3,
    "multiplier": 3,
    "options": [
      6,
      9,
      12
    ],
    "answer": 9,
    "prompt": "3 × 3 = ?"
  },
  {
    "id": 34,
    "base": 3,
    "multiplier": 4,
    "options": [
      15,
      12,
      9
    ],
    "answer": 12,
    "prompt": "3 × 4 = ?"
  },
  {
    "id": 35,
    "base": 3,
    "multiplier": 5,
    "options": [
      15,
      18,
      12
    ],
    "answer": 15,
    "prompt": "3 × 5 = ?"
  },
  {
    "id": 36,
    "base": 3,
    "multiplier": 6,
    "options": [
      15,
      21,
      18
    ],
    "answer": 18,
    "prompt": "3 × 6 = ?"
  },
  {
    "id": 37,
    "base": 3,
    "multiplier": 7,
    "options": [
      21,
      24,
      18
    ],
    "answer": 21,
    "prompt": "3 × 7 = ?"
  },
  {
    "id": 38,
    "base": 3,
    "multiplier": 8,
    "options": [
      21,
      27,
      24
    ],
    "answer": 24,
    "prompt": "3 × 8 = ?"
  },
  {
    "id": 39,
    "base": 3,
    "multiplier": 9,
    "options": [
      27,
      30,
      24
    ],
    "answer": 27,
    "prompt": "3 × 9 = ?"
  },
  {
    "id": 40,
    "base": 3,
    "multiplier": 10,
    "options": [
      27,
      33,
      30
    ],
    "answer": 30,
    "prompt": "3 × 10 = ?"
  },
  {
    "id": 41,
    "base": 3,
    "multiplier": 1,
    "options": [
      6,
      3,
      9
    ],
    "answer": 3,
    "prompt": "3 × 1 = ?"
  },
  {
    "id": 42,
    "base": 3,
    "multiplier": 2,
    "options": [
      3,
      9,
      6
    ],
    "answer": 6,
    "prompt": "3 × 2 = ?"
  },
  {
    "id": 43,
    "base": 3,
    "multiplier": 3,
    "options": [
      9,
      12,
      6
    ],
    "answer": 9,
    "prompt": "3 × 3 = ?"
  },
  {
    "id": 44,
    "base": 3,
    "multiplier": 4,
    "options": [
      12,
      15,
      9
    ],
    "answer": 12,
    "prompt": "3 × 4 = ?"
  },
  {
    "id": 45,
    "base": 3,
    "multiplier": 5,
    "options": [
      12,
      18,
      15
    ],
    "answer": 15,
    "prompt": "3 × 5 = ?"
  },
  {
    "id": 46,
    "base": 3,
    "multiplier": 6,
    "options": [
      18,
      21,
      15
    ],
    "answer": 18,
    "prompt": "3 × 6 = ?"
  },
  {
    "id": 47,
    "base": 3,
    "multiplier": 7,
    "options": [
      18,
      24,
      21
    ],
    "answer": 21,
    "prompt": "3 × 7 = ?"
  },
  {
    "id": 48,
    "base": 3,
    "multiplier": 8,
    "options": [
      21,
      27,
      24
    ],
    "answer": 24,
    "prompt": "3 × 8 = ?"
  },
  {
    "id": 49,
    "base": 3,
    "multiplier": 9,
    "options": [
      30,
      24,
      27
    ],
    "answer": 27,
    "prompt": "3 × 9 = ?"
  },
  {
    "id": 50,
    "base": 3,
    "multiplier": 10,
    "options": [
      33,
      30,
      27
    ],
    "answer": 30,
    "prompt": "3 × 10 = ?"
  }
];

export const TABLE_2_50 = [
  {
    "id": 1,
    "multiplier": 1,
    "options": [
      4,
      2,
      6
    ],
    "answer": 2,
    "prompt": "2 × 1 = ?"
  },
  {
    "id": 2,
    "multiplier": 2,
    "options": [
      2,
      4,
      6
    ],
    "answer": 4,
    "prompt": "2 × 2 = ?"
  },
  {
    "id": 3,
    "multiplier": 3,
    "options": [
      4,
      8,
      6
    ],
    "answer": 6,
    "prompt": "2 × 3 = ?"
  },
  {
    "id": 4,
    "multiplier": 4,
    "options": [
      6,
      10,
      8
    ],
    "answer": 8,
    "prompt": "2 × 4 = ?"
  },
  {
    "id": 5,
    "multiplier": 5,
    "options": [
      12,
      10,
      8
    ],
    "answer": 10,
    "prompt": "2 × 5 = ?"
  },
  {
    "id": 6,
    "multiplier": 6,
    "options": [
      12,
      14,
      10
    ],
    "answer": 12,
    "prompt": "2 × 6 = ?"
  },
  {
    "id": 7,
    "multiplier": 7,
    "options": [
      14,
      16,
      12
    ],
    "answer": 14,
    "prompt": "2 × 7 = ?"
  },
  {
    "id": 8,
    "multiplier": 8,
    "options": [
      16,
      18,
      14
    ],
    "answer": 16,
    "prompt": "2 × 8 = ?"
  },
  {
    "id": 9,
    "multiplier": 9,
    "options": [
      18,
      20,
      16
    ],
    "answer": 18,
    "prompt": "2 × 9 = ?"
  },
  {
    "id": 10,
    "multiplier": 10,
    "options": [
      20,
      22,
      18
    ],
    "answer": 20,
    "prompt": "2 × 10 = ?"
  },
  {
    "id": 11,
    "multiplier": 1,
    "options": [
      6,
      4,
      2
    ],
    "answer": 2,
    "prompt": "2 × 1 = ?"
  },
  {
    "id": 12,
    "multiplier": 2,
    "options": [
      4,
      6,
      2
    ],
    "answer": 4,
    "prompt": "2 × 2 = ?"
  },
  {
    "id": 13,
    "multiplier": 3,
    "options": [
      8,
      4,
      6
    ],
    "answer": 6,
    "prompt": "2 × 3 = ?"
  },
  {
    "id": 14,
    "multiplier": 4,
    "options": [
      8,
      10,
      6
    ],
    "answer": 8,
    "prompt": "2 × 4 = ?"
  },
  {
    "id": 15,
    "multiplier": 5,
    "options": [
      8,
      12,
      10
    ],
    "answer": 10,
    "prompt": "2 × 5 = ?"
  },
  {
    "id": 16,
    "multiplier": 6,
    "options": [
      10,
      12,
      14
    ],
    "answer": 12,
    "prompt": "2 × 6 = ?"
  },
  {
    "id": 17,
    "multiplier": 7,
    "options": [
      12,
      16,
      14
    ],
    "answer": 14,
    "prompt": "2 × 7 = ?"
  },
  {
    "id": 18,
    "multiplier": 8,
    "options": [
      16,
      18,
      14
    ],
    "answer": 16,
    "prompt": "2 × 8 = ?"
  },
  {
    "id": 19,
    "multiplier": 9,
    "options": [
      18,
      20,
      16
    ],
    "answer": 18,
    "prompt": "2 × 9 = ?"
  },
  {
    "id": 20,
    "multiplier": 10,
    "options": [
      20,
      22,
      18
    ],
    "answer": 20,
    "prompt": "2 × 10 = ?"
  },
  {
    "id": 21,
    "multiplier": 1,
    "options": [
      2,
      4,
      6
    ],
    "answer": 2,
    "prompt": "2 × 1 = ?"
  },
  {
    "id": 22,
    "multiplier": 2,
    "options": [
      2,
      4,
      6
    ],
    "answer": 4,
    "prompt": "2 × 2 = ?"
  },
  {
    "id": 23,
    "multiplier": 3,
    "options": [
      4,
      6,
      8
    ],
    "answer": 6,
    "prompt": "2 × 3 = ?"
  },
  {
    "id": 24,
    "multiplier": 4,
    "options": [
      8,
      10,
      6
    ],
    "answer": 8,
    "prompt": "2 × 4 = ?"
  },
  {
    "id": 25,
    "multiplier": 5,
    "options": [
      10,
      12,
      8
    ],
    "answer": 10,
    "prompt": "2 × 5 = ?"
  },
  {
    "id": 26,
    "multiplier": 6,
    "options": [
      14,
      10,
      12
    ],
    "answer": 12,
    "prompt": "2 × 6 = ?"
  },
  {
    "id": 27,
    "multiplier": 7,
    "options": [
      12,
      14,
      16
    ],
    "answer": 14,
    "prompt": "2 × 7 = ?"
  },
  {
    "id": 28,
    "multiplier": 8,
    "options": [
      16,
      18,
      14
    ],
    "answer": 16,
    "prompt": "2 × 8 = ?"
  },
  {
    "id": 29,
    "multiplier": 9,
    "options": [
      16,
      20,
      18
    ],
    "answer": 18,
    "prompt": "2 × 9 = ?"
  },
  {
    "id": 30,
    "multiplier": 10,
    "options": [
      20,
      22,
      18
    ],
    "answer": 20,
    "prompt": "2 × 10 = ?"
  },
  {
    "id": 31,
    "multiplier": 1,
    "options": [
      2,
      4,
      6
    ],
    "answer": 2,
    "prompt": "2 × 1 = ?"
  },
  {
    "id": 32,
    "multiplier": 2,
    "options": [
      4,
      2,
      6
    ],
    "answer": 4,
    "prompt": "2 × 2 = ?"
  },
  {
    "id": 33,
    "multiplier": 3,
    "options": [
      4,
      8,
      6
    ],
    "answer": 6,
    "prompt": "2 × 3 = ?"
  },
  {
    "id": 34,
    "multiplier": 4,
    "options": [
      10,
      8,
      6
    ],
    "answer": 8,
    "prompt": "2 × 4 = ?"
  },
  {
    "id": 35,
    "multiplier": 5,
    "options": [
      12,
      10,
      8
    ],
    "answer": 10,
    "prompt": "2 × 5 = ?"
  },
  {
    "id": 36,
    "multiplier": 6,
    "options": [
      14,
      10,
      12
    ],
    "answer": 12,
    "prompt": "2 × 6 = ?"
  },
  {
    "id": 37,
    "multiplier": 7,
    "options": [
      16,
      14,
      12
    ],
    "answer": 14,
    "prompt": "2 × 7 = ?"
  },
  {
    "id": 38,
    "multiplier": 8,
    "options": [
      18,
      16,
      14
    ],
    "answer": 16,
    "prompt": "2 × 8 = ?"
  },
  {
    "id": 39,
    "multiplier": 9,
    "options": [
      20,
      18,
      16
    ],
    "answer": 18,
    "prompt": "2 × 9 = ?"
  },
  {
    "id": 40,
    "multiplier": 10,
    "options": [
      22,
      20,
      18
    ],
    "answer": 20,
    "prompt": "2 × 10 = ?"
  },
  {
    "id": 41,
    "multiplier": 1,
    "options": [
      2,
      4,
      6
    ],
    "answer": 2,
    "prompt": "2 × 1 = ?"
  },
  {
    "id": 42,
    "multiplier": 2,
    "options": [
      4,
      6,
      2
    ],
    "answer": 4,
    "prompt": "2 × 2 = ?"
  },
  {
    "id": 43,
    "multiplier": 3,
    "options": [
      6,
      8,
      4
    ],
    "answer": 6,
    "prompt": "2 × 3 = ?"
  },
  {
    "id": 44,
    "multiplier": 4,
    "options": [
      8,
      10,
      6
    ],
    "answer": 8,
    "prompt": "2 × 4 = ?"
  },
  {
    "id": 45,
    "multiplier": 5,
    "options": [
      8,
      12,
      10
    ],
    "answer": 10,
    "prompt": "2 × 5 = ?"
  },
  {
    "id": 46,
    "multiplier": 6,
    "options": [
      10,
      14,
      12
    ],
    "answer": 12,
    "prompt": "2 × 6 = ?"
  },
  {
    "id": 47,
    "multiplier": 7,
    "options": [
      14,
      16,
      12
    ],
    "answer": 14,
    "prompt": "2 × 7 = ?"
  },
  {
    "id": 48,
    "multiplier": 8,
    "options": [
      14,
      18,
      16
    ],
    "answer": 16,
    "prompt": "2 × 8 = ?"
  },
  {
    "id": 49,
    "multiplier": 9,
    "options": [
      18,
      20,
      16
    ],
    "answer": 18,
    "prompt": "2 × 9 = ?"
  },
  {
    "id": 50,
    "multiplier": 10,
    "options": [
      18,
      20,
      22
    ],
    "answer": 20,
    "prompt": "2 × 10 = ?"
  }
];

export const SHAPES_50 = [
  {
    "id": 1,
    "targetName": "Circle",
    "targetSymbol": "⭕",
    "color": "#FF4757",
    "realObject": "Round Wall Clock",
    "realEmoji": "⏰",
    "desc": "No corners, perfectly round",
    "options": [
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      }
    ],
    "answer": "Circle",
    "prompt": "Can you find the Circle ⭕? Hint: Like Round Wall Clock ⏰!"
  },
  {
    "id": 2,
    "targetName": "Square",
    "targetSymbol": "🟩",
    "color": "#2ED573",
    "realObject": "Chessboard & Gift Box",
    "realEmoji": "♟️",
    "desc": "4 equal sides & 4 corners",
    "options": [
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      }
    ],
    "answer": "Square",
    "prompt": "Can you find the Square 🟩? Hint: Like Chessboard & Gift Box ♟️!"
  },
  {
    "id": 3,
    "targetName": "Triangle",
    "targetSymbol": "🔺",
    "color": "#FFA502",
    "realObject": "Yummy Pizza Slice",
    "realEmoji": "🍕",
    "desc": "3 sides & 3 sharp corners",
    "options": [
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      },
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      }
    ],
    "answer": "Triangle",
    "prompt": "Can you find the Triangle 🔺? Hint: Like Yummy Pizza Slice 🍕!"
  },
  {
    "id": 4,
    "targetName": "Rectangle",
    "targetSymbol": "▭",
    "color": "#1E90FF",
    "realObject": "Storybook & Door",
    "realEmoji": "📖",
    "desc": "4 sides, opposite sides equal",
    "options": [
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      }
    ],
    "answer": "Rectangle",
    "prompt": "Can you find the Rectangle ▭? Hint: Like Storybook & Door 📖!"
  },
  {
    "id": 5,
    "targetName": "Oval",
    "targetSymbol": "🥚",
    "color": "#9B59B6",
    "realObject": "Breakfast Egg",
    "realEmoji": "🥚",
    "desc": "Elongated smooth curved shape",
    "options": [
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      },
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      }
    ],
    "answer": "Oval",
    "prompt": "Can you find the Oval 🥚? Hint: Like Breakfast Egg 🥚!"
  },
  {
    "id": 6,
    "targetName": "Star",
    "targetSymbol": "⭐",
    "color": "#FFD32A",
    "realObject": "Twinkling Night Star",
    "realEmoji": "✨",
    "desc": "5 glowing pointy arms",
    "options": [
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      }
    ],
    "answer": "Star",
    "prompt": "Can you find the Star ⭐? Hint: Like Twinkling Night Star ✨!"
  },
  {
    "id": 7,
    "targetName": "Heart",
    "targetSymbol": "💖",
    "color": "#FF3838",
    "realObject": "Heart Balloon",
    "realEmoji": "🎈",
    "desc": "Sweet loving heart shape",
    "options": [
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      }
    ],
    "answer": "Heart",
    "prompt": "Can you find the Heart 💖? Hint: Like Heart Balloon 🎈!"
  },
  {
    "id": 8,
    "targetName": "Diamond",
    "targetSymbol": "💎",
    "color": "#00D8D6",
    "realObject": "Flying Paper Kite",
    "realEmoji": "🪁",
    "desc": "Rhombus diamond shape",
    "options": [
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      }
    ],
    "answer": "Diamond",
    "prompt": "Can you find the Diamond 💎? Hint: Like Flying Paper Kite 🪁!"
  },
  {
    "id": 9,
    "targetName": "Cube",
    "targetSymbol": "🧊",
    "color": "#4BCFFA",
    "realObject": "Ice Cube & Game Dice",
    "realEmoji": "🎲",
    "desc": "3D box with 6 square faces",
    "options": [
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      },
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      }
    ],
    "answer": "Cube",
    "prompt": "Can you find the Cube 🧊? Hint: Like Ice Cube & Game Dice 🎲!"
  },
  {
    "id": 10,
    "targetName": "Sphere",
    "targetSymbol": "⚽",
    "color": "#05C46B",
    "realObject": "Round Football",
    "realEmoji": "⚽",
    "desc": "3D ball shape",
    "options": [
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      }
    ],
    "answer": "Sphere",
    "prompt": "Can you find the Sphere ⚽? Hint: Like Round Football ⚽!"
  },
  {
    "id": 11,
    "targetName": "Cylinder",
    "targetSymbol": "🥫",
    "color": "#FF5E57",
    "realObject": "Cold Drink Can",
    "realEmoji": "🥫",
    "desc": "3D shape with 2 round bases",
    "options": [
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      }
    ],
    "answer": "Cylinder",
    "prompt": "Can you find the Cylinder 🥫? Hint: Like Cold Drink Can 🥫!"
  },
  {
    "id": 12,
    "targetName": "Cone",
    "targetSymbol": "🍦",
    "color": "#D2DAE2",
    "realObject": "Birthday Party Cap",
    "realEmoji": "🥳",
    "desc": "3D shape with pointy top",
    "options": [
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      }
    ],
    "answer": "Cone",
    "prompt": "Can you find the Cone 🍦? Hint: Like Birthday Party Cap 🥳!"
  },
  {
    "id": 13,
    "targetName": "Circle",
    "targetSymbol": "⭕",
    "color": "#FF4757",
    "realObject": "Round Wall Clock",
    "realEmoji": "⏰",
    "desc": "No corners, perfectly round",
    "options": [
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      }
    ],
    "answer": "Circle",
    "prompt": "Can you find the Circle ⭕? Hint: Like Round Wall Clock ⏰!"
  },
  {
    "id": 14,
    "targetName": "Square",
    "targetSymbol": "🟩",
    "color": "#2ED573",
    "realObject": "Chessboard & Gift Box",
    "realEmoji": "♟️",
    "desc": "4 equal sides & 4 corners",
    "options": [
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      },
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      }
    ],
    "answer": "Square",
    "prompt": "Can you find the Square 🟩? Hint: Like Chessboard & Gift Box ♟️!"
  },
  {
    "id": 15,
    "targetName": "Triangle",
    "targetSymbol": "🔺",
    "color": "#FFA502",
    "realObject": "Yummy Pizza Slice",
    "realEmoji": "🍕",
    "desc": "3 sides & 3 sharp corners",
    "options": [
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      }
    ],
    "answer": "Triangle",
    "prompt": "Can you find the Triangle 🔺? Hint: Like Yummy Pizza Slice 🍕!"
  },
  {
    "id": 16,
    "targetName": "Rectangle",
    "targetSymbol": "▭",
    "color": "#1E90FF",
    "realObject": "Storybook & Door",
    "realEmoji": "📖",
    "desc": "4 sides, opposite sides equal",
    "options": [
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      }
    ],
    "answer": "Rectangle",
    "prompt": "Can you find the Rectangle ▭? Hint: Like Storybook & Door 📖!"
  },
  {
    "id": 17,
    "targetName": "Oval",
    "targetSymbol": "🥚",
    "color": "#9B59B6",
    "realObject": "Breakfast Egg",
    "realEmoji": "🥚",
    "desc": "Elongated smooth curved shape",
    "options": [
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      }
    ],
    "answer": "Oval",
    "prompt": "Can you find the Oval 🥚? Hint: Like Breakfast Egg 🥚!"
  },
  {
    "id": 18,
    "targetName": "Star",
    "targetSymbol": "⭐",
    "color": "#FFD32A",
    "realObject": "Twinkling Night Star",
    "realEmoji": "✨",
    "desc": "5 glowing pointy arms",
    "options": [
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      }
    ],
    "answer": "Star",
    "prompt": "Can you find the Star ⭐? Hint: Like Twinkling Night Star ✨!"
  },
  {
    "id": 19,
    "targetName": "Heart",
    "targetSymbol": "💖",
    "color": "#FF3838",
    "realObject": "Heart Balloon",
    "realEmoji": "🎈",
    "desc": "Sweet loving heart shape",
    "options": [
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      }
    ],
    "answer": "Heart",
    "prompt": "Can you find the Heart 💖? Hint: Like Heart Balloon 🎈!"
  },
  {
    "id": 20,
    "targetName": "Diamond",
    "targetSymbol": "💎",
    "color": "#00D8D6",
    "realObject": "Flying Paper Kite",
    "realEmoji": "🪁",
    "desc": "Rhombus diamond shape",
    "options": [
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      }
    ],
    "answer": "Diamond",
    "prompt": "Can you find the Diamond 💎? Hint: Like Flying Paper Kite 🪁!"
  },
  {
    "id": 21,
    "targetName": "Cube",
    "targetSymbol": "🧊",
    "color": "#4BCFFA",
    "realObject": "Ice Cube & Game Dice",
    "realEmoji": "🎲",
    "desc": "3D box with 6 square faces",
    "options": [
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      }
    ],
    "answer": "Cube",
    "prompt": "Can you find the Cube 🧊? Hint: Like Ice Cube & Game Dice 🎲!"
  },
  {
    "id": 22,
    "targetName": "Sphere",
    "targetSymbol": "⚽",
    "color": "#05C46B",
    "realObject": "Round Football",
    "realEmoji": "⚽",
    "desc": "3D ball shape",
    "options": [
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      },
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      }
    ],
    "answer": "Sphere",
    "prompt": "Can you find the Sphere ⚽? Hint: Like Round Football ⚽!"
  },
  {
    "id": 23,
    "targetName": "Cylinder",
    "targetSymbol": "🥫",
    "color": "#FF5E57",
    "realObject": "Cold Drink Can",
    "realEmoji": "🥫",
    "desc": "3D shape with 2 round bases",
    "options": [
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      }
    ],
    "answer": "Cylinder",
    "prompt": "Can you find the Cylinder 🥫? Hint: Like Cold Drink Can 🥫!"
  },
  {
    "id": 24,
    "targetName": "Cone",
    "targetSymbol": "🍦",
    "color": "#D2DAE2",
    "realObject": "Birthday Party Cap",
    "realEmoji": "🥳",
    "desc": "3D shape with pointy top",
    "options": [
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      }
    ],
    "answer": "Cone",
    "prompt": "Can you find the Cone 🍦? Hint: Like Birthday Party Cap 🥳!"
  },
  {
    "id": 25,
    "targetName": "Circle",
    "targetSymbol": "⭕",
    "color": "#FF4757",
    "realObject": "Round Wall Clock",
    "realEmoji": "⏰",
    "desc": "No corners, perfectly round",
    "options": [
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      }
    ],
    "answer": "Circle",
    "prompt": "Can you find the Circle ⭕? Hint: Like Round Wall Clock ⏰!"
  },
  {
    "id": 26,
    "targetName": "Square",
    "targetSymbol": "🟩",
    "color": "#2ED573",
    "realObject": "Chessboard & Gift Box",
    "realEmoji": "♟️",
    "desc": "4 equal sides & 4 corners",
    "options": [
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      }
    ],
    "answer": "Square",
    "prompt": "Can you find the Square 🟩? Hint: Like Chessboard & Gift Box ♟️!"
  },
  {
    "id": 27,
    "targetName": "Triangle",
    "targetSymbol": "🔺",
    "color": "#FFA502",
    "realObject": "Yummy Pizza Slice",
    "realEmoji": "🍕",
    "desc": "3 sides & 3 sharp corners",
    "options": [
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      },
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      }
    ],
    "answer": "Triangle",
    "prompt": "Can you find the Triangle 🔺? Hint: Like Yummy Pizza Slice 🍕!"
  },
  {
    "id": 28,
    "targetName": "Rectangle",
    "targetSymbol": "▭",
    "color": "#1E90FF",
    "realObject": "Storybook & Door",
    "realEmoji": "📖",
    "desc": "4 sides, opposite sides equal",
    "options": [
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      }
    ],
    "answer": "Rectangle",
    "prompt": "Can you find the Rectangle ▭? Hint: Like Storybook & Door 📖!"
  },
  {
    "id": 29,
    "targetName": "Oval",
    "targetSymbol": "🥚",
    "color": "#9B59B6",
    "realObject": "Breakfast Egg",
    "realEmoji": "🥚",
    "desc": "Elongated smooth curved shape",
    "options": [
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      }
    ],
    "answer": "Oval",
    "prompt": "Can you find the Oval 🥚? Hint: Like Breakfast Egg 🥚!"
  },
  {
    "id": 30,
    "targetName": "Star",
    "targetSymbol": "⭐",
    "color": "#FFD32A",
    "realObject": "Twinkling Night Star",
    "realEmoji": "✨",
    "desc": "5 glowing pointy arms",
    "options": [
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      }
    ],
    "answer": "Star",
    "prompt": "Can you find the Star ⭐? Hint: Like Twinkling Night Star ✨!"
  },
  {
    "id": 31,
    "targetName": "Heart",
    "targetSymbol": "💖",
    "color": "#FF3838",
    "realObject": "Heart Balloon",
    "realEmoji": "🎈",
    "desc": "Sweet loving heart shape",
    "options": [
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      }
    ],
    "answer": "Heart",
    "prompt": "Can you find the Heart 💖? Hint: Like Heart Balloon 🎈!"
  },
  {
    "id": 32,
    "targetName": "Diamond",
    "targetSymbol": "💎",
    "color": "#00D8D6",
    "realObject": "Flying Paper Kite",
    "realEmoji": "🪁",
    "desc": "Rhombus diamond shape",
    "options": [
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      }
    ],
    "answer": "Diamond",
    "prompt": "Can you find the Diamond 💎? Hint: Like Flying Paper Kite 🪁!"
  },
  {
    "id": 33,
    "targetName": "Cube",
    "targetSymbol": "🧊",
    "color": "#4BCFFA",
    "realObject": "Ice Cube & Game Dice",
    "realEmoji": "🎲",
    "desc": "3D box with 6 square faces",
    "options": [
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      }
    ],
    "answer": "Cube",
    "prompt": "Can you find the Cube 🧊? Hint: Like Ice Cube & Game Dice 🎲!"
  },
  {
    "id": 34,
    "targetName": "Sphere",
    "targetSymbol": "⚽",
    "color": "#05C46B",
    "realObject": "Round Football",
    "realEmoji": "⚽",
    "desc": "3D ball shape",
    "options": [
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      }
    ],
    "answer": "Sphere",
    "prompt": "Can you find the Sphere ⚽? Hint: Like Round Football ⚽!"
  },
  {
    "id": 35,
    "targetName": "Cylinder",
    "targetSymbol": "🥫",
    "color": "#FF5E57",
    "realObject": "Cold Drink Can",
    "realEmoji": "🥫",
    "desc": "3D shape with 2 round bases",
    "options": [
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      }
    ],
    "answer": "Cylinder",
    "prompt": "Can you find the Cylinder 🥫? Hint: Like Cold Drink Can 🥫!"
  },
  {
    "id": 36,
    "targetName": "Cone",
    "targetSymbol": "🍦",
    "color": "#D2DAE2",
    "realObject": "Birthday Party Cap",
    "realEmoji": "🥳",
    "desc": "3D shape with pointy top",
    "options": [
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      }
    ],
    "answer": "Cone",
    "prompt": "Can you find the Cone 🍦? Hint: Like Birthday Party Cap 🥳!"
  },
  {
    "id": 37,
    "targetName": "Circle",
    "targetSymbol": "⭕",
    "color": "#FF4757",
    "realObject": "Round Wall Clock",
    "realEmoji": "⏰",
    "desc": "No corners, perfectly round",
    "options": [
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      },
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      }
    ],
    "answer": "Circle",
    "prompt": "Can you find the Circle ⭕? Hint: Like Round Wall Clock ⏰!"
  },
  {
    "id": 38,
    "targetName": "Square",
    "targetSymbol": "🟩",
    "color": "#2ED573",
    "realObject": "Chessboard & Gift Box",
    "realEmoji": "♟️",
    "desc": "4 equal sides & 4 corners",
    "options": [
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      }
    ],
    "answer": "Square",
    "prompt": "Can you find the Square 🟩? Hint: Like Chessboard & Gift Box ♟️!"
  },
  {
    "id": 39,
    "targetName": "Triangle",
    "targetSymbol": "🔺",
    "color": "#FFA502",
    "realObject": "Yummy Pizza Slice",
    "realEmoji": "🍕",
    "desc": "3 sides & 3 sharp corners",
    "options": [
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      }
    ],
    "answer": "Triangle",
    "prompt": "Can you find the Triangle 🔺? Hint: Like Yummy Pizza Slice 🍕!"
  },
  {
    "id": 40,
    "targetName": "Rectangle",
    "targetSymbol": "▭",
    "color": "#1E90FF",
    "realObject": "Storybook & Door",
    "realEmoji": "📖",
    "desc": "4 sides, opposite sides equal",
    "options": [
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      }
    ],
    "answer": "Rectangle",
    "prompt": "Can you find the Rectangle ▭? Hint: Like Storybook & Door 📖!"
  },
  {
    "id": 41,
    "targetName": "Oval",
    "targetSymbol": "🥚",
    "color": "#9B59B6",
    "realObject": "Breakfast Egg",
    "realEmoji": "🥚",
    "desc": "Elongated smooth curved shape",
    "options": [
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      }
    ],
    "answer": "Oval",
    "prompt": "Can you find the Oval 🥚? Hint: Like Breakfast Egg 🥚!"
  },
  {
    "id": 42,
    "targetName": "Star",
    "targetSymbol": "⭐",
    "color": "#FFD32A",
    "realObject": "Twinkling Night Star",
    "realEmoji": "✨",
    "desc": "5 glowing pointy arms",
    "options": [
      {
        "name": "Star",
        "symbol": "⭐",
        "color": "#FFD32A",
        "realExample": "Twinkling Night Star ✨"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      }
    ],
    "answer": "Star",
    "prompt": "Can you find the Star ⭐? Hint: Like Twinkling Night Star ✨!"
  },
  {
    "id": 43,
    "targetName": "Heart",
    "targetSymbol": "💖",
    "color": "#FF3838",
    "realObject": "Heart Balloon",
    "realEmoji": "🎈",
    "desc": "Sweet loving heart shape",
    "options": [
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      }
    ],
    "answer": "Heart",
    "prompt": "Can you find the Heart 💖? Hint: Like Heart Balloon 🎈!"
  },
  {
    "id": 44,
    "targetName": "Diamond",
    "targetSymbol": "💎",
    "color": "#00D8D6",
    "realObject": "Flying Paper Kite",
    "realEmoji": "🪁",
    "desc": "Rhombus diamond shape",
    "options": [
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      }
    ],
    "answer": "Diamond",
    "prompt": "Can you find the Diamond 💎? Hint: Like Flying Paper Kite 🪁!"
  },
  {
    "id": 45,
    "targetName": "Cube",
    "targetSymbol": "🧊",
    "color": "#4BCFFA",
    "realObject": "Ice Cube & Game Dice",
    "realEmoji": "🎲",
    "desc": "3D box with 6 square faces",
    "options": [
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Cube",
        "symbol": "🧊",
        "color": "#4BCFFA",
        "realExample": "Ice Cube & Game Dice 🎲"
      }
    ],
    "answer": "Cube",
    "prompt": "Can you find the Cube 🧊? Hint: Like Ice Cube & Game Dice 🎲!"
  },
  {
    "id": 46,
    "targetName": "Sphere",
    "targetSymbol": "⚽",
    "color": "#05C46B",
    "realObject": "Round Football",
    "realEmoji": "⚽",
    "desc": "3D ball shape",
    "options": [
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      },
      {
        "name": "Triangle",
        "symbol": "🔺",
        "color": "#FFA502",
        "realExample": "Yummy Pizza Slice 🍕"
      },
      {
        "name": "Rectangle",
        "symbol": "▭",
        "color": "#1E90FF",
        "realExample": "Storybook & Door 📖"
      }
    ],
    "answer": "Sphere",
    "prompt": "Can you find the Sphere ⚽? Hint: Like Round Football ⚽!"
  },
  {
    "id": 47,
    "targetName": "Cylinder",
    "targetSymbol": "🥫",
    "color": "#FF5E57",
    "realObject": "Cold Drink Can",
    "realEmoji": "🥫",
    "desc": "3D shape with 2 round bases",
    "options": [
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      },
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      }
    ],
    "answer": "Cylinder",
    "prompt": "Can you find the Cylinder 🥫? Hint: Like Cold Drink Can 🥫!"
  },
  {
    "id": 48,
    "targetName": "Cone",
    "targetSymbol": "🍦",
    "color": "#D2DAE2",
    "realObject": "Birthday Party Cap",
    "realEmoji": "🥳",
    "desc": "3D shape with pointy top",
    "options": [
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      },
      {
        "name": "Cone",
        "symbol": "🍦",
        "color": "#D2DAE2",
        "realExample": "Birthday Party Cap 🥳"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      }
    ],
    "answer": "Cone",
    "prompt": "Can you find the Cone 🍦? Hint: Like Birthday Party Cap 🥳!"
  },
  {
    "id": 49,
    "targetName": "Circle",
    "targetSymbol": "⭕",
    "color": "#FF4757",
    "realObject": "Round Wall Clock",
    "realEmoji": "⏰",
    "desc": "No corners, perfectly round",
    "options": [
      {
        "name": "Oval",
        "symbol": "🥚",
        "color": "#9B59B6",
        "realExample": "Breakfast Egg 🥚"
      },
      {
        "name": "Diamond",
        "symbol": "💎",
        "color": "#00D8D6",
        "realExample": "Flying Paper Kite 🪁"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Heart",
        "symbol": "💖",
        "color": "#FF3838",
        "realExample": "Heart Balloon 🎈"
      }
    ],
    "answer": "Circle",
    "prompt": "Can you find the Circle ⭕? Hint: Like Round Wall Clock ⏰!"
  },
  {
    "id": 50,
    "targetName": "Square",
    "targetSymbol": "🟩",
    "color": "#2ED573",
    "realObject": "Chessboard & Gift Box",
    "realEmoji": "♟️",
    "desc": "4 equal sides & 4 corners",
    "options": [
      {
        "name": "Square",
        "symbol": "🟩",
        "color": "#2ED573",
        "realExample": "Chessboard & Gift Box ♟️"
      },
      {
        "name": "Circle",
        "symbol": "⭕",
        "color": "#FF4757",
        "realExample": "Round Wall Clock ⏰"
      },
      {
        "name": "Cylinder",
        "symbol": "🥫",
        "color": "#FF5E57",
        "realExample": "Cold Drink Can 🥫"
      },
      {
        "name": "Sphere",
        "symbol": "⚽",
        "color": "#05C46B",
        "realExample": "Round Football ⚽"
      }
    ],
    "answer": "Square",
    "prompt": "Can you find the Square 🟩? Hint: Like Chessboard & Gift Box ♟️!"
  }
];

export const COMPARISONS_50 = [
  {
    "id": 1,
    "type": "Greater Than",
    "question": "Which number is GREATER? 15 or 8",
    "opt1": {
      "name": "15 (Greater)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "8 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 2,
    "type": "Greater Than",
    "question": "Which number is GREATER? 24 or 30",
    "opt1": {
      "name": "24",
      "emoji": "🔹",
      "correct": false
    },
    "opt2": {
      "name": "30 (Greater)",
      "emoji": "⭐",
      "correct": true
    }
  },
  {
    "id": 3,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 12 or 19",
    "opt1": {
      "name": "12 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "19",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 4,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 45 or 25",
    "opt1": {
      "name": "45",
      "emoji": "🔹",
      "correct": false
    },
    "opt2": {
      "name": "25 (Smaller)",
      "emoji": "✨",
      "correct": true
    }
  },
  {
    "id": 5,
    "type": "Sign > or <",
    "question": "Which sign goes between: 20 [ ? ] 10",
    "opt1": {
      "name": ">  (Greater than)",
      "emoji": "👉",
      "correct": true
    },
    "opt2": {
      "name": "<  (Less than)",
      "emoji": "👈",
      "correct": false
    }
  },
  {
    "id": 6,
    "type": "Sign > or <",
    "question": "Which sign goes between: 8 [ ? ] 14",
    "opt1": {
      "name": ">  (Greater than)",
      "emoji": "👉",
      "correct": false
    },
    "opt2": {
      "name": "<  (Less than)",
      "emoji": "👈",
      "correct": true
    }
  },
  {
    "id": 7,
    "type": "Equal To =",
    "question": "Which sign goes between: 15 [ ? ] 15",
    "opt1": {
      "name": "=  (Equal to)",
      "emoji": "⚖️",
      "correct": true
    },
    "opt2": {
      "name": ">  (Greater than)",
      "emoji": "👉",
      "correct": false
    }
  },
  {
    "id": 8,
    "type": "More / Less",
    "question": "Which group has MORE objects?",
    "opt1": {
      "name": "🍎 🍎 🍎 🍎 (4)",
      "emoji": "🍎",
      "correct": true
    },
    "opt2": {
      "name": "🍎 🍎 (2)",
      "emoji": "🍎",
      "correct": false
    }
  },
  {
    "id": 9,
    "type": "More / Less",
    "question": "Which group has LESS objects?",
    "opt1": {
      "name": "⭐⭐⭐⭐⭐ (5)",
      "emoji": "⭐",
      "correct": false
    },
    "opt2": {
      "name": "⭐⭐ (2)",
      "emoji": "⭐",
      "correct": true
    }
  },
  {
    "id": 10,
    "type": "Big / Small",
    "question": "Tap the BIG animal! 🐘",
    "opt1": {
      "name": "Elephant (Big)",
      "emoji": "🐘",
      "correct": true
    },
    "opt2": {
      "name": "Mouse (Small)",
      "emoji": "🐭",
      "correct": false
    }
  },
  {
    "id": 11,
    "type": "Tall / Short",
    "question": "Tap the TALL animal! 🦒",
    "opt1": {
      "name": "Bunny (Short)",
      "emoji": "🐰",
      "correct": false
    },
    "opt2": {
      "name": "Giraffe (Tall)",
      "emoji": "🦒",
      "correct": true
    }
  },
  {
    "id": 12,
    "type": "Heavy / Light",
    "question": "Tap the HEAVY item! 🪨",
    "opt1": {
      "name": "Heavy Rock",
      "emoji": "🪨",
      "correct": true
    },
    "opt2": {
      "name": "Light Feather",
      "emoji": "🪶",
      "correct": false
    }
  },
  {
    "id": 13,
    "type": "Long / Short",
    "question": "Tap the LONG vehicle! 🚂",
    "opt1": {
      "name": "Long Train",
      "emoji": "🚂",
      "correct": true
    },
    "opt2": {
      "name": "Short Scooter",
      "emoji": "🛵",
      "correct": false
    }
  },
  {
    "id": 14,
    "type": "Fast / Slow",
    "question": "Tap the FAST animal! 🐆",
    "opt1": {
      "name": "Cheetah (Fast)",
      "emoji": "🐆",
      "correct": true
    },
    "opt2": {
      "name": "Snail (Slow)",
      "emoji": "🐌",
      "correct": false
    }
  },
  {
    "id": 15,
    "type": "Full / Empty",
    "question": "Tap the FULL water glass! 🥛",
    "opt1": {
      "name": "Full Glass",
      "emoji": "🥛",
      "correct": true
    },
    "opt2": {
      "name": "Empty Glass",
      "emoji": "🫙",
      "correct": false
    }
  },
  {
    "id": 16,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 53 or 83",
    "opt1": {
      "name": "53 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "83 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 17,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 56 or 88",
    "opt1": {
      "name": "56 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "88 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 18,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 59 or 3",
    "opt1": {
      "name": "59 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "3 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 19,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 62 or 8",
    "opt1": {
      "name": "62 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "8 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 20,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 65 or 13",
    "opt1": {
      "name": "65 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "13 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 21,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 68 or 18",
    "opt1": {
      "name": "68 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "18 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 22,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 71 or 23",
    "opt1": {
      "name": "71 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "23 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 23,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 74 or 28",
    "opt1": {
      "name": "74 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "28 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 24,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 77 or 33",
    "opt1": {
      "name": "77 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "33 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 25,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 80 or 38",
    "opt1": {
      "name": "80 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "38 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 26,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 83 or 43",
    "opt1": {
      "name": "83 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "43 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 27,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 86 or 48",
    "opt1": {
      "name": "86 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "48 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 28,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 89 or 53",
    "opt1": {
      "name": "89 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "53 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 29,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 92 or 58",
    "opt1": {
      "name": "92 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "58 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 30,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 5 or 63",
    "opt1": {
      "name": "5 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "63 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 31,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 8 or 68",
    "opt1": {
      "name": "8 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "68 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 32,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 11 or 73",
    "opt1": {
      "name": "11 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "73 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 33,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 14 or 78",
    "opt1": {
      "name": "14 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "78 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 34,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 17 or 83",
    "opt1": {
      "name": "17 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "83 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 35,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 20 or 88",
    "opt1": {
      "name": "20 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "88 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 36,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 23 or 3",
    "opt1": {
      "name": "23 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "3 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 37,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 26 or 8",
    "opt1": {
      "name": "26 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "8 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 38,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 29 or 13",
    "opt1": {
      "name": "29 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "13 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 39,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 32 or 18",
    "opt1": {
      "name": "32 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "18 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 40,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 35 or 23",
    "opt1": {
      "name": "35 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "23 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 41,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 38 or 28",
    "opt1": {
      "name": "38 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "28 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 42,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 41 or 33",
    "opt1": {
      "name": "41 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "33 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 43,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 44 or 38",
    "opt1": {
      "name": "44 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "38 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 44,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 47 or 43",
    "opt1": {
      "name": "47 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "43 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 45,
    "type": "Greater Than",
    "question": "Which number is BIGGER? 50 or 48",
    "opt1": {
      "name": "50 (Bigger)",
      "emoji": "⭐",
      "correct": true
    },
    "opt2": {
      "name": "48 (Smaller)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 46,
    "type": "Equal To",
    "question": "Compare the numbers: 53  [ ? ]  53",
    "opt1": {
      "name": "= (Equal to)",
      "emoji": "⚖️",
      "correct": true
    },
    "opt2": {
      "name": "≠ (Not equal)",
      "emoji": "❌",
      "correct": false
    }
  },
  {
    "id": 47,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 56 or 58",
    "opt1": {
      "name": "56 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "58 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 48,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 59 or 63",
    "opt1": {
      "name": "59 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "63 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 49,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 62 or 68",
    "opt1": {
      "name": "62 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "68 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  },
  {
    "id": 50,
    "type": "Smaller Than",
    "question": "Which number is SMALLER? 65 or 73",
    "opt1": {
      "name": "65 (Smaller)",
      "emoji": "✨",
      "correct": true
    },
    "opt2": {
      "name": "73 (Bigger)",
      "emoji": "🔹",
      "correct": false
    }
  }
];

export const PATTERNS_50 = [
  {
    "id": 1,
    "display": [
      "🔴",
      "🟡",
      "🔴",
      "🟡"
    ],
    "correct": "🔴",
    "options": [
      "🟡",
      "🟢",
      "🔴"
    ],
    "prompt": "What comes next in the repeating pattern: 🔴 🟡 🔴 🟡 [ ? ]"
  },
  {
    "id": 2,
    "display": [
      "⭐",
      "❤️",
      "⭐",
      "❤️"
    ],
    "correct": "⭐",
    "options": [
      "🌙",
      "❤️",
      "⭐"
    ],
    "prompt": "What comes next in the repeating pattern: ⭐ ❤️ ⭐ ❤️ [ ? ]"
  },
  {
    "id": 3,
    "display": [
      "🔺",
      "🟦",
      "🔺",
      "🟦"
    ],
    "correct": "🔺",
    "options": [
      "⭕",
      "🟦",
      "🔺"
    ],
    "prompt": "What comes next in the repeating pattern: 🔺 🟦 🔺 🟦 [ ? ]"
  },
  {
    "id": 4,
    "display": [
      "🍎",
      "🍌",
      "🍎",
      "🍌"
    ],
    "correct": "🍎",
    "options": [
      "🍇",
      "🍌",
      "🍎"
    ],
    "prompt": "What comes next in the repeating pattern: 🍎 🍌 🍎 🍌 [ ? ]"
  },
  {
    "id": 5,
    "display": [
      "🐶",
      "🐱",
      "🐶",
      "🐱"
    ],
    "correct": "🐶",
    "options": [
      "🐶",
      "🐱",
      "🐰"
    ],
    "prompt": "What comes next in the repeating pattern: 🐶 🐱 🐶 🐱 [ ? ]"
  },
  {
    "id": 6,
    "display": [
      "🟢",
      "🟢",
      "🔵",
      "🟢",
      "🟢"
    ],
    "correct": "🔵",
    "options": [
      "🔵",
      "🟢",
      "🟡"
    ],
    "prompt": "What comes next in the repeating pattern: 🟢 🟢 🔵 🟢 🟢 [ ? ]"
  },
  {
    "id": 7,
    "display": [
      "2",
      "4",
      "6",
      "8"
    ],
    "correct": "10",
    "options": [
      "9",
      "10",
      "12"
    ],
    "prompt": "What comes next in the repeating pattern: 2 4 6 8 [ ? ]"
  },
  {
    "id": 8,
    "display": [
      "5",
      "10",
      "15",
      "20"
    ],
    "correct": "25",
    "options": [
      "25",
      "22",
      "30"
    ],
    "prompt": "What comes next in the repeating pattern: 5 10 15 20 [ ? ]"
  },
  {
    "id": 9,
    "display": [
      "10",
      "20",
      "30",
      "40"
    ],
    "correct": "50",
    "options": [
      "60",
      "50",
      "45"
    ],
    "prompt": "What comes next in the repeating pattern: 10 20 30 40 [ ? ]"
  },
  {
    "id": 10,
    "display": [
      "1",
      "3",
      "5",
      "7"
    ],
    "correct": "9",
    "options": [
      "9",
      "8",
      "10"
    ],
    "prompt": "What comes next in the repeating pattern: 1 3 5 7 [ ? ]"
  },
  {
    "id": 11,
    "display": [
      "☀️",
      "🌙",
      "☀️",
      "🌙"
    ],
    "correct": "☀️",
    "options": [
      "⭐",
      "🌙",
      "☀️"
    ],
    "prompt": "What comes next in the repeating pattern: ☀️ 🌙 ☀️ 🌙 [ ? ]"
  },
  {
    "id": 12,
    "display": [
      "🚗",
      "🚌",
      "🚗",
      "🚌"
    ],
    "correct": "🚗",
    "options": [
      "🚌",
      "🚲",
      "🚗"
    ],
    "prompt": "What comes next in the repeating pattern: 🚗 🚌 🚗 🚌 [ ? ]"
  },
  {
    "id": 13,
    "display": [
      "🌸",
      "🌼",
      "🌸",
      "🌼"
    ],
    "correct": "🌸",
    "options": [
      "🌸",
      "🌼",
      "🌻"
    ],
    "prompt": "What comes next in the repeating pattern: 🌸 🌼 🌸 🌼 [ ? ]"
  },
  {
    "id": 14,
    "display": [
      "🍦",
      "🍭",
      "🍦",
      "🍭"
    ],
    "correct": "🍦",
    "options": [
      "🍭",
      "🍫",
      "🍦"
    ],
    "prompt": "What comes next in the repeating pattern: 🍦 🍭 🍦 🍭 [ ? ]"
  },
  {
    "id": 15,
    "display": [
      "⚽",
      "🏀",
      "⚽",
      "🏀"
    ],
    "correct": "⚽",
    "options": [
      "⚽",
      "🏀",
      "🎾"
    ],
    "prompt": "What comes next in the repeating pattern: ⚽ 🏀 ⚽ 🏀 [ ? ]"
  },
  {
    "id": 16,
    "display": [
      "🔴",
      "🟡",
      "🔴",
      "🟡"
    ],
    "correct": "🔴",
    "options": [
      "🟢",
      "🟡",
      "🔴"
    ],
    "prompt": "What comes next in the repeating pattern: 🔴 🟡 🔴 🟡 [ ? ]"
  },
  {
    "id": 17,
    "display": [
      "⭐",
      "❤️",
      "⭐",
      "❤️"
    ],
    "correct": "⭐",
    "options": [
      "🌙",
      "❤️",
      "⭐"
    ],
    "prompt": "What comes next in the repeating pattern: ⭐ ❤️ ⭐ ❤️ [ ? ]"
  },
  {
    "id": 18,
    "display": [
      "🔺",
      "🟦",
      "🔺",
      "🟦"
    ],
    "correct": "🔺",
    "options": [
      "🔺",
      "🟦",
      "⭕"
    ],
    "prompt": "What comes next in the repeating pattern: 🔺 🟦 🔺 🟦 [ ? ]"
  },
  {
    "id": 19,
    "display": [
      "🍎",
      "🍌",
      "🍎",
      "🍌"
    ],
    "correct": "🍎",
    "options": [
      "🍇",
      "🍌",
      "🍎"
    ],
    "prompt": "What comes next in the repeating pattern: 🍎 🍌 🍎 🍌 [ ? ]"
  },
  {
    "id": 20,
    "display": [
      "🐶",
      "🐱",
      "🐶",
      "🐱"
    ],
    "correct": "🐶",
    "options": [
      "🐱",
      "🐰",
      "🐶"
    ],
    "prompt": "What comes next in the repeating pattern: 🐶 🐱 🐶 🐱 [ ? ]"
  },
  {
    "id": 21,
    "display": [
      "🟢",
      "🟢",
      "🔵",
      "🟢",
      "🟢"
    ],
    "correct": "🔵",
    "options": [
      "🔵",
      "🟢",
      "🟡"
    ],
    "prompt": "What comes next in the repeating pattern: 🟢 🟢 🔵 🟢 🟢 [ ? ]"
  },
  {
    "id": 22,
    "display": [
      "2",
      "4",
      "6",
      "8"
    ],
    "correct": "10",
    "options": [
      "12",
      "10",
      "9"
    ],
    "prompt": "What comes next in the repeating pattern: 2 4 6 8 [ ? ]"
  },
  {
    "id": 23,
    "display": [
      "5",
      "10",
      "15",
      "20"
    ],
    "correct": "25",
    "options": [
      "30",
      "25",
      "22"
    ],
    "prompt": "What comes next in the repeating pattern: 5 10 15 20 [ ? ]"
  },
  {
    "id": 24,
    "display": [
      "10",
      "20",
      "30",
      "40"
    ],
    "correct": "50",
    "options": [
      "45",
      "50",
      "60"
    ],
    "prompt": "What comes next in the repeating pattern: 10 20 30 40 [ ? ]"
  },
  {
    "id": 25,
    "display": [
      "1",
      "3",
      "5",
      "7"
    ],
    "correct": "9",
    "options": [
      "10",
      "9",
      "8"
    ],
    "prompt": "What comes next in the repeating pattern: 1 3 5 7 [ ? ]"
  },
  {
    "id": 26,
    "display": [
      "☀️",
      "🌙",
      "☀️",
      "🌙"
    ],
    "correct": "☀️",
    "options": [
      "☀️",
      "🌙",
      "⭐"
    ],
    "prompt": "What comes next in the repeating pattern: ☀️ 🌙 ☀️ 🌙 [ ? ]"
  },
  {
    "id": 27,
    "display": [
      "🚗",
      "🚌",
      "🚗",
      "🚌"
    ],
    "correct": "🚗",
    "options": [
      "🚲",
      "🚗",
      "🚌"
    ],
    "prompt": "What comes next in the repeating pattern: 🚗 🚌 🚗 🚌 [ ? ]"
  },
  {
    "id": 28,
    "display": [
      "🌸",
      "🌼",
      "🌸",
      "🌼"
    ],
    "correct": "🌸",
    "options": [
      "🌻",
      "🌼",
      "🌸"
    ],
    "prompt": "What comes next in the repeating pattern: 🌸 🌼 🌸 🌼 [ ? ]"
  },
  {
    "id": 29,
    "display": [
      "🍦",
      "🍭",
      "🍦",
      "🍭"
    ],
    "correct": "🍦",
    "options": [
      "🍦",
      "🍫",
      "🍭"
    ],
    "prompt": "What comes next in the repeating pattern: 🍦 🍭 🍦 🍭 [ ? ]"
  },
  {
    "id": 30,
    "display": [
      "⚽",
      "🏀",
      "⚽",
      "🏀"
    ],
    "correct": "⚽",
    "options": [
      "🎾",
      "🏀",
      "⚽"
    ],
    "prompt": "What comes next in the repeating pattern: ⚽ 🏀 ⚽ 🏀 [ ? ]"
  },
  {
    "id": 31,
    "display": [
      "🔴",
      "🟡",
      "🔴",
      "🟡"
    ],
    "correct": "🔴",
    "options": [
      "🟢",
      "🟡",
      "🔴"
    ],
    "prompt": "What comes next in the repeating pattern: 🔴 🟡 🔴 🟡 [ ? ]"
  },
  {
    "id": 32,
    "display": [
      "⭐",
      "❤️",
      "⭐",
      "❤️"
    ],
    "correct": "⭐",
    "options": [
      "🌙",
      "❤️",
      "⭐"
    ],
    "prompt": "What comes next in the repeating pattern: ⭐ ❤️ ⭐ ❤️ [ ? ]"
  },
  {
    "id": 33,
    "display": [
      "🔺",
      "🟦",
      "🔺",
      "🟦"
    ],
    "correct": "🔺",
    "options": [
      "🟦",
      "🔺",
      "⭕"
    ],
    "prompt": "What comes next in the repeating pattern: 🔺 🟦 🔺 🟦 [ ? ]"
  },
  {
    "id": 34,
    "display": [
      "🍎",
      "🍌",
      "🍎",
      "🍌"
    ],
    "correct": "🍎",
    "options": [
      "🍇",
      "🍎",
      "🍌"
    ],
    "prompt": "What comes next in the repeating pattern: 🍎 🍌 🍎 🍌 [ ? ]"
  },
  {
    "id": 35,
    "display": [
      "🐶",
      "🐱",
      "🐶",
      "🐱"
    ],
    "correct": "🐶",
    "options": [
      "🐶",
      "🐱",
      "🐰"
    ],
    "prompt": "What comes next in the repeating pattern: 🐶 🐱 🐶 🐱 [ ? ]"
  },
  {
    "id": 36,
    "display": [
      "🟢",
      "🟢",
      "🔵",
      "🟢",
      "🟢"
    ],
    "correct": "🔵",
    "options": [
      "🟡",
      "🟢",
      "🔵"
    ],
    "prompt": "What comes next in the repeating pattern: 🟢 🟢 🔵 🟢 🟢 [ ? ]"
  },
  {
    "id": 37,
    "display": [
      "2",
      "4",
      "6",
      "8"
    ],
    "correct": "10",
    "options": [
      "12",
      "10",
      "9"
    ],
    "prompt": "What comes next in the repeating pattern: 2 4 6 8 [ ? ]"
  },
  {
    "id": 38,
    "display": [
      "5",
      "10",
      "15",
      "20"
    ],
    "correct": "25",
    "options": [
      "30",
      "25",
      "22"
    ],
    "prompt": "What comes next in the repeating pattern: 5 10 15 20 [ ? ]"
  },
  {
    "id": 39,
    "display": [
      "10",
      "20",
      "30",
      "40"
    ],
    "correct": "50",
    "options": [
      "60",
      "45",
      "50"
    ],
    "prompt": "What comes next in the repeating pattern: 10 20 30 40 [ ? ]"
  },
  {
    "id": 40,
    "display": [
      "1",
      "3",
      "5",
      "7"
    ],
    "correct": "9",
    "options": [
      "10",
      "9",
      "8"
    ],
    "prompt": "What comes next in the repeating pattern: 1 3 5 7 [ ? ]"
  },
  {
    "id": 41,
    "display": [
      "☀️",
      "🌙",
      "☀️",
      "🌙"
    ],
    "correct": "☀️",
    "options": [
      "⭐",
      "🌙",
      "☀️"
    ],
    "prompt": "What comes next in the repeating pattern: ☀️ 🌙 ☀️ 🌙 [ ? ]"
  },
  {
    "id": 42,
    "display": [
      "🚗",
      "🚌",
      "🚗",
      "🚌"
    ],
    "correct": "🚗",
    "options": [
      "🚌",
      "🚲",
      "🚗"
    ],
    "prompt": "What comes next in the repeating pattern: 🚗 🚌 🚗 🚌 [ ? ]"
  },
  {
    "id": 43,
    "display": [
      "🌸",
      "🌼",
      "🌸",
      "🌼"
    ],
    "correct": "🌸",
    "options": [
      "🌸",
      "🌻",
      "🌼"
    ],
    "prompt": "What comes next in the repeating pattern: 🌸 🌼 🌸 🌼 [ ? ]"
  },
  {
    "id": 44,
    "display": [
      "🍦",
      "🍭",
      "🍦",
      "🍭"
    ],
    "correct": "🍦",
    "options": [
      "🍫",
      "🍭",
      "🍦"
    ],
    "prompt": "What comes next in the repeating pattern: 🍦 🍭 🍦 🍭 [ ? ]"
  },
  {
    "id": 45,
    "display": [
      "⚽",
      "🏀",
      "⚽",
      "🏀"
    ],
    "correct": "⚽",
    "options": [
      "🎾",
      "🏀",
      "⚽"
    ],
    "prompt": "What comes next in the repeating pattern: ⚽ 🏀 ⚽ 🏀 [ ? ]"
  },
  {
    "id": 46,
    "display": [
      "🔴",
      "🟡",
      "🔴",
      "🟡"
    ],
    "correct": "🔴",
    "options": [
      "🟢",
      "🟡",
      "🔴"
    ],
    "prompt": "What comes next in the repeating pattern: 🔴 🟡 🔴 🟡 [ ? ]"
  },
  {
    "id": 47,
    "display": [
      "⭐",
      "❤️",
      "⭐",
      "❤️"
    ],
    "correct": "⭐",
    "options": [
      "🌙",
      "❤️",
      "⭐"
    ],
    "prompt": "What comes next in the repeating pattern: ⭐ ❤️ ⭐ ❤️ [ ? ]"
  },
  {
    "id": 48,
    "display": [
      "🔺",
      "🟦",
      "🔺",
      "🟦"
    ],
    "correct": "🔺",
    "options": [
      "🔺",
      "🟦",
      "⭕"
    ],
    "prompt": "What comes next in the repeating pattern: 🔺 🟦 🔺 🟦 [ ? ]"
  },
  {
    "id": 49,
    "display": [
      "🍎",
      "🍌",
      "🍎",
      "🍌"
    ],
    "correct": "🍎",
    "options": [
      "🍇",
      "🍌",
      "🍎"
    ],
    "prompt": "What comes next in the repeating pattern: 🍎 🍌 🍎 🍌 [ ? ]"
  },
  {
    "id": 50,
    "display": [
      "🐶",
      "🐱",
      "🐶",
      "🐱"
    ],
    "correct": "🐶",
    "options": [
      "🐶",
      "🐰",
      "🐱"
    ],
    "prompt": "What comes next in the repeating pattern: 🐶 🐱 🐶 🐱 [ ? ]"
  }
];

export const POSITIONS_50 = [
  {
    "id": 1,
    "question": "Which one goes UP in the sky? ⬆️",
    "opt1": {
      "label": "Balloon flies UP 🎈",
      "correct": true
    },
    "opt2": {
      "label": "Anchor sinks DOWN ⚓",
      "correct": false
    }
  },
  {
    "id": 2,
    "question": "Where does the cute fish swim? 🥣",
    "opt1": {
      "label": "OUTSIDE on grass 🌿",
      "correct": false
    },
    "opt2": {
      "label": "INSIDE the bowl 🐟",
      "correct": true
    }
  },
  {
    "id": 3,
    "question": "Which one is ABOVE in the blue sky? ☁️",
    "opt1": {
      "label": "Bright Sun ABOVE ☀️",
      "correct": true
    },
    "opt2": {
      "label": "Green Grass BELOW 🌱",
      "correct": false
    }
  },
  {
    "id": 4,
    "question": "Which one is FAR away in deep space? 🌌",
    "opt1": {
      "label": "My Pencil NEAR ✏️",
      "correct": false
    },
    "opt2": {
      "label": "Distant Star FAR ⭐",
      "correct": true
    }
  },
  {
    "id": 5,
    "question": "Which hand is on the LEFT side? 👈",
    "opt1": {
      "label": "Left Hand 👈",
      "correct": true
    },
    "opt2": {
      "label": "Right Hand 👉",
      "correct": false
    }
  },
  {
    "id": 6,
    "question": "Where is the apple sitting? 🍏",
    "opt1": {
      "label": "UNDER the table 🪑",
      "correct": false
    },
    "opt2": {
      "label": "ON TOP of the table 🍏",
      "correct": true
    }
  },
  {
    "id": 7,
    "question": "Where is the ball rolling? ⚽",
    "opt1": {
      "label": "UNDER the chair ⚽",
      "correct": true
    },
    "opt2": {
      "label": "ON the ceiling 💡",
      "correct": false
    }
  },
  {
    "id": 8,
    "question": "Who is standing IN FRONT? 🐕",
    "opt1": {
      "label": "Kitty BEHIND 🐈",
      "correct": false
    },
    "opt2": {
      "label": "Puppy IN FRONT 🐕",
      "correct": true
    }
  },
  {
    "id": 9,
    "question": "Who is hiding BEHIND the tree? 🌳",
    "opt1": {
      "label": "Rabbit BEHIND 🐰",
      "correct": true
    },
    "opt2": {
      "label": "Bird in FRONT 🐦",
      "correct": false
    }
  },
  {
    "id": 10,
    "question": "Which one is HEAVY? 🐘",
    "opt1": {
      "label": "Balloon LIGHT 🎈",
      "correct": false
    },
    "opt2": {
      "label": "Elephant HEAVY 🐘",
      "correct": true
    }
  },
  {
    "id": 11,
    "question": "Which one goes UP in the sky? ⬆️",
    "opt1": {
      "label": "Balloon flies UP 🎈",
      "correct": true
    },
    "opt2": {
      "label": "Anchor sinks DOWN ⚓",
      "correct": false
    }
  },
  {
    "id": 12,
    "question": "Where does the cute fish swim? 🥣",
    "opt1": {
      "label": "OUTSIDE on grass 🌿",
      "correct": false
    },
    "opt2": {
      "label": "INSIDE the bowl 🐟",
      "correct": true
    }
  },
  {
    "id": 13,
    "question": "Which one is ABOVE in the blue sky? ☁️",
    "opt1": {
      "label": "Bright Sun ABOVE ☀️",
      "correct": true
    },
    "opt2": {
      "label": "Green Grass BELOW 🌱",
      "correct": false
    }
  },
  {
    "id": 14,
    "question": "Which one is FAR away in deep space? 🌌",
    "opt1": {
      "label": "My Pencil NEAR ✏️",
      "correct": false
    },
    "opt2": {
      "label": "Distant Star FAR ⭐",
      "correct": true
    }
  },
  {
    "id": 15,
    "question": "Which hand is on the LEFT side? 👈",
    "opt1": {
      "label": "Left Hand 👈",
      "correct": true
    },
    "opt2": {
      "label": "Right Hand 👉",
      "correct": false
    }
  },
  {
    "id": 16,
    "question": "Where is the apple sitting? 🍏",
    "opt1": {
      "label": "UNDER the table 🪑",
      "correct": false
    },
    "opt2": {
      "label": "ON TOP of the table 🍏",
      "correct": true
    }
  },
  {
    "id": 17,
    "question": "Where is the ball rolling? ⚽",
    "opt1": {
      "label": "UNDER the chair ⚽",
      "correct": true
    },
    "opt2": {
      "label": "ON the ceiling 💡",
      "correct": false
    }
  },
  {
    "id": 18,
    "question": "Who is standing IN FRONT? 🐕",
    "opt1": {
      "label": "Kitty BEHIND 🐈",
      "correct": false
    },
    "opt2": {
      "label": "Puppy IN FRONT 🐕",
      "correct": true
    }
  },
  {
    "id": 19,
    "question": "Who is hiding BEHIND the tree? 🌳",
    "opt1": {
      "label": "Rabbit BEHIND 🐰",
      "correct": true
    },
    "opt2": {
      "label": "Bird in FRONT 🐦",
      "correct": false
    }
  },
  {
    "id": 20,
    "question": "Which one is HEAVY? 🐘",
    "opt1": {
      "label": "Balloon LIGHT 🎈",
      "correct": false
    },
    "opt2": {
      "label": "Elephant HEAVY 🐘",
      "correct": true
    }
  },
  {
    "id": 21,
    "question": "Which one goes UP in the sky? ⬆️",
    "opt1": {
      "label": "Balloon flies UP 🎈",
      "correct": true
    },
    "opt2": {
      "label": "Anchor sinks DOWN ⚓",
      "correct": false
    }
  },
  {
    "id": 22,
    "question": "Where does the cute fish swim? 🥣",
    "opt1": {
      "label": "OUTSIDE on grass 🌿",
      "correct": false
    },
    "opt2": {
      "label": "INSIDE the bowl 🐟",
      "correct": true
    }
  },
  {
    "id": 23,
    "question": "Which one is ABOVE in the blue sky? ☁️",
    "opt1": {
      "label": "Bright Sun ABOVE ☀️",
      "correct": true
    },
    "opt2": {
      "label": "Green Grass BELOW 🌱",
      "correct": false
    }
  },
  {
    "id": 24,
    "question": "Which one is FAR away in deep space? 🌌",
    "opt1": {
      "label": "My Pencil NEAR ✏️",
      "correct": false
    },
    "opt2": {
      "label": "Distant Star FAR ⭐",
      "correct": true
    }
  },
  {
    "id": 25,
    "question": "Which hand is on the LEFT side? 👈",
    "opt1": {
      "label": "Left Hand 👈",
      "correct": true
    },
    "opt2": {
      "label": "Right Hand 👉",
      "correct": false
    }
  },
  {
    "id": 26,
    "question": "Where is the apple sitting? 🍏",
    "opt1": {
      "label": "UNDER the table 🪑",
      "correct": false
    },
    "opt2": {
      "label": "ON TOP of the table 🍏",
      "correct": true
    }
  },
  {
    "id": 27,
    "question": "Where is the ball rolling? ⚽",
    "opt1": {
      "label": "UNDER the chair ⚽",
      "correct": true
    },
    "opt2": {
      "label": "ON the ceiling 💡",
      "correct": false
    }
  },
  {
    "id": 28,
    "question": "Who is standing IN FRONT? 🐕",
    "opt1": {
      "label": "Kitty BEHIND 🐈",
      "correct": false
    },
    "opt2": {
      "label": "Puppy IN FRONT 🐕",
      "correct": true
    }
  },
  {
    "id": 29,
    "question": "Who is hiding BEHIND the tree? 🌳",
    "opt1": {
      "label": "Rabbit BEHIND 🐰",
      "correct": true
    },
    "opt2": {
      "label": "Bird in FRONT 🐦",
      "correct": false
    }
  },
  {
    "id": 30,
    "question": "Which one is HEAVY? 🐘",
    "opt1": {
      "label": "Balloon LIGHT 🎈",
      "correct": false
    },
    "opt2": {
      "label": "Elephant HEAVY 🐘",
      "correct": true
    }
  },
  {
    "id": 31,
    "question": "Which one goes UP in the sky? ⬆️",
    "opt1": {
      "label": "Balloon flies UP 🎈",
      "correct": true
    },
    "opt2": {
      "label": "Anchor sinks DOWN ⚓",
      "correct": false
    }
  },
  {
    "id": 32,
    "question": "Where does the cute fish swim? 🥣",
    "opt1": {
      "label": "OUTSIDE on grass 🌿",
      "correct": false
    },
    "opt2": {
      "label": "INSIDE the bowl 🐟",
      "correct": true
    }
  },
  {
    "id": 33,
    "question": "Which one is ABOVE in the blue sky? ☁️",
    "opt1": {
      "label": "Bright Sun ABOVE ☀️",
      "correct": true
    },
    "opt2": {
      "label": "Green Grass BELOW 🌱",
      "correct": false
    }
  },
  {
    "id": 34,
    "question": "Which one is FAR away in deep space? 🌌",
    "opt1": {
      "label": "My Pencil NEAR ✏️",
      "correct": false
    },
    "opt2": {
      "label": "Distant Star FAR ⭐",
      "correct": true
    }
  },
  {
    "id": 35,
    "question": "Which hand is on the LEFT side? 👈",
    "opt1": {
      "label": "Left Hand 👈",
      "correct": true
    },
    "opt2": {
      "label": "Right Hand 👉",
      "correct": false
    }
  },
  {
    "id": 36,
    "question": "Where is the apple sitting? 🍏",
    "opt1": {
      "label": "UNDER the table 🪑",
      "correct": false
    },
    "opt2": {
      "label": "ON TOP of the table 🍏",
      "correct": true
    }
  },
  {
    "id": 37,
    "question": "Where is the ball rolling? ⚽",
    "opt1": {
      "label": "UNDER the chair ⚽",
      "correct": true
    },
    "opt2": {
      "label": "ON the ceiling 💡",
      "correct": false
    }
  },
  {
    "id": 38,
    "question": "Who is standing IN FRONT? 🐕",
    "opt1": {
      "label": "Kitty BEHIND 🐈",
      "correct": false
    },
    "opt2": {
      "label": "Puppy IN FRONT 🐕",
      "correct": true
    }
  },
  {
    "id": 39,
    "question": "Who is hiding BEHIND the tree? 🌳",
    "opt1": {
      "label": "Rabbit BEHIND 🐰",
      "correct": true
    },
    "opt2": {
      "label": "Bird in FRONT 🐦",
      "correct": false
    }
  },
  {
    "id": 40,
    "question": "Which one is HEAVY? 🐘",
    "opt1": {
      "label": "Balloon LIGHT 🎈",
      "correct": false
    },
    "opt2": {
      "label": "Elephant HEAVY 🐘",
      "correct": true
    }
  },
  {
    "id": 41,
    "question": "Which one goes UP in the sky? ⬆️",
    "opt1": {
      "label": "Balloon flies UP 🎈",
      "correct": true
    },
    "opt2": {
      "label": "Anchor sinks DOWN ⚓",
      "correct": false
    }
  },
  {
    "id": 42,
    "question": "Where does the cute fish swim? 🥣",
    "opt1": {
      "label": "OUTSIDE on grass 🌿",
      "correct": false
    },
    "opt2": {
      "label": "INSIDE the bowl 🐟",
      "correct": true
    }
  },
  {
    "id": 43,
    "question": "Which one is ABOVE in the blue sky? ☁️",
    "opt1": {
      "label": "Bright Sun ABOVE ☀️",
      "correct": true
    },
    "opt2": {
      "label": "Green Grass BELOW 🌱",
      "correct": false
    }
  },
  {
    "id": 44,
    "question": "Which one is FAR away in deep space? 🌌",
    "opt1": {
      "label": "My Pencil NEAR ✏️",
      "correct": false
    },
    "opt2": {
      "label": "Distant Star FAR ⭐",
      "correct": true
    }
  },
  {
    "id": 45,
    "question": "Which hand is on the LEFT side? 👈",
    "opt1": {
      "label": "Left Hand 👈",
      "correct": true
    },
    "opt2": {
      "label": "Right Hand 👉",
      "correct": false
    }
  },
  {
    "id": 46,
    "question": "Where is the apple sitting? 🍏",
    "opt1": {
      "label": "UNDER the table 🪑",
      "correct": false
    },
    "opt2": {
      "label": "ON TOP of the table 🍏",
      "correct": true
    }
  },
  {
    "id": 47,
    "question": "Where is the ball rolling? ⚽",
    "opt1": {
      "label": "UNDER the chair ⚽",
      "correct": true
    },
    "opt2": {
      "label": "ON the ceiling 💡",
      "correct": false
    }
  },
  {
    "id": 48,
    "question": "Who is standing IN FRONT? 🐕",
    "opt1": {
      "label": "Kitty BEHIND 🐈",
      "correct": false
    },
    "opt2": {
      "label": "Puppy IN FRONT 🐕",
      "correct": true
    }
  },
  {
    "id": 49,
    "question": "Who is hiding BEHIND the tree? 🌳",
    "opt1": {
      "label": "Rabbit BEHIND 🐰",
      "correct": true
    },
    "opt2": {
      "label": "Bird in FRONT 🐦",
      "correct": false
    }
  },
  {
    "id": 50,
    "question": "Which one is HEAVY? 🐘",
    "opt1": {
      "label": "Balloon LIGHT 🎈",
      "correct": false
    },
    "opt2": {
      "label": "Elephant HEAVY 🐘",
      "correct": true
    }
  }
];

export const TIME_50 = [
  {
    "id": 1,
    "question": "The clock shows 3:00! What time is it? 🕒",
    "options": [
      {
        "label": "7 o'clock 🕖",
        "correct": false
      },
      {
        "label": "3 o'clock 🕒",
        "correct": true
      },
      {
        "label": "12 o'clock 🕛",
        "correct": false
      }
    ]
  },
  {
    "id": 2,
    "question": "The clock shows 5:00! What time is it? 🕔",
    "options": [
      {
        "label": "5 o'clock 🕔",
        "correct": true
      },
      {
        "label": "2 o'clock 🕑",
        "correct": false
      },
      {
        "label": "8 o'clock 🕗",
        "correct": false
      }
    ]
  },
  {
    "id": 3,
    "question": "The clock shows 9:00! What time is it? 🕘",
    "options": [
      {
        "label": "9 o'clock 🕘",
        "correct": true
      },
      {
        "label": "4 o'clock 🕓",
        "correct": false
      },
      {
        "label": "1 o'clock 🕐",
        "correct": false
      }
    ]
  },
  {
    "id": 4,
    "question": "The clock shows 12:00 noon! What time is it? 🕛",
    "options": [
      {
        "label": "12 o'clock 🕛",
        "correct": true
      },
      {
        "label": "6 o'clock 🕕",
        "correct": false
      },
      {
        "label": "10 o'clock 🕙",
        "correct": false
      }
    ]
  },
  {
    "id": 5,
    "question": "When does the bright SUN shine? ☀️",
    "options": [
      {
        "label": "Night time 🌙",
        "correct": false
      },
      {
        "label": "Daytime 🌅",
        "correct": true
      }
    ]
  },
  {
    "id": 6,
    "question": "When do we see twinkling STARS and the MOON? ✨🌙",
    "options": [
      {
        "label": "Morning time 🌅",
        "correct": false
      },
      {
        "label": "Night time 🌙",
        "correct": true
      }
    ]
  },
  {
    "id": 7,
    "question": "When do we wake up and eat breakfast? 🥣",
    "options": [
      {
        "label": "Morning 🌅",
        "correct": true
      },
      {
        "label": "Bedtime 🛌",
        "correct": false
      }
    ]
  },
  {
    "id": 8,
    "question": "When do we eat delicious lunch? 🍱",
    "options": [
      {
        "label": "Afternoon ☀️",
        "correct": true
      },
      {
        "label": "Midnight 🌌",
        "correct": false
      }
    ]
  },
  {
    "id": 9,
    "question": "How many days are there in a week? 🗓️",
    "options": [
      {
        "label": "10 Days 🔟",
        "correct": false
      },
      {
        "label": "5 Days 🖐️",
        "correct": false
      },
      {
        "label": "7 Days 🌈",
        "correct": true
      }
    ]
  },
  {
    "id": 10,
    "question": "Which day comes after Monday? 📅",
    "options": [
      {
        "label": "Tuesday 🌟",
        "correct": true
      },
      {
        "label": "Sunday ☀️",
        "correct": false
      },
      {
        "label": "Friday 🎉",
        "correct": false
      }
    ]
  },
  {
    "id": 11,
    "question": "Which day is the weekend holiday? 🥳",
    "options": [
      {
        "label": "Sunday ☀️",
        "correct": true
      },
      {
        "label": "Wednesday 📚",
        "correct": false
      }
    ]
  },
  {
    "id": 12,
    "question": "How many months are there in a year? 📆",
    "options": [
      {
        "label": "20 Months 🔢",
        "correct": false
      },
      {
        "label": "6 Months ⏳",
        "correct": false
      },
      {
        "label": "12 Months 🗓️",
        "correct": true
      }
    ]
  },
  {
    "id": 13,
    "question": "What is the very FIRST month of the year? ❄️",
    "options": [
      {
        "label": "January ❄️",
        "correct": true
      },
      {
        "label": "December 🎄",
        "correct": false
      },
      {
        "label": "August 🌧️",
        "correct": false
      }
    ]
  },
  {
    "id": 14,
    "question": "Which season is cold and snowy? ⛄",
    "options": [
      {
        "label": "Winter ❄️",
        "correct": true
      },
      {
        "label": "Summer ☀️",
        "correct": false
      }
    ]
  },
  {
    "id": 15,
    "question": "Which season is hot with sweet mangoes? 🥭",
    "options": [
      {
        "label": "Winter ❄️",
        "correct": false
      },
      {
        "label": "Summer ☀️",
        "correct": true
      }
    ]
  },
  {
    "id": 16,
    "question": "The clock shows 3:00! What time is it? 🕒",
    "options": [
      {
        "label": "3 o'clock 🕒",
        "correct": true
      },
      {
        "label": "7 o'clock 🕖",
        "correct": false
      },
      {
        "label": "12 o'clock 🕛",
        "correct": false
      }
    ]
  },
  {
    "id": 17,
    "question": "The clock shows 5:00! What time is it? 🕔",
    "options": [
      {
        "label": "8 o'clock 🕗",
        "correct": false
      },
      {
        "label": "2 o'clock 🕑",
        "correct": false
      },
      {
        "label": "5 o'clock 🕔",
        "correct": true
      }
    ]
  },
  {
    "id": 18,
    "question": "The clock shows 9:00! What time is it? 🕘",
    "options": [
      {
        "label": "9 o'clock 🕘",
        "correct": true
      },
      {
        "label": "4 o'clock 🕓",
        "correct": false
      },
      {
        "label": "1 o'clock 🕐",
        "correct": false
      }
    ]
  },
  {
    "id": 19,
    "question": "The clock shows 12:00 noon! What time is it? 🕛",
    "options": [
      {
        "label": "10 o'clock 🕙",
        "correct": false
      },
      {
        "label": "6 o'clock 🕕",
        "correct": false
      },
      {
        "label": "12 o'clock 🕛",
        "correct": true
      }
    ]
  },
  {
    "id": 20,
    "question": "When does the bright SUN shine? ☀️",
    "options": [
      {
        "label": "Night time 🌙",
        "correct": false
      },
      {
        "label": "Daytime 🌅",
        "correct": true
      }
    ]
  },
  {
    "id": 21,
    "question": "When do we see twinkling STARS and the MOON? ✨🌙",
    "options": [
      {
        "label": "Morning time 🌅",
        "correct": false
      },
      {
        "label": "Night time 🌙",
        "correct": true
      }
    ]
  },
  {
    "id": 22,
    "question": "When do we wake up and eat breakfast? 🥣",
    "options": [
      {
        "label": "Morning 🌅",
        "correct": true
      },
      {
        "label": "Bedtime 🛌",
        "correct": false
      }
    ]
  },
  {
    "id": 23,
    "question": "When do we eat delicious lunch? 🍱",
    "options": [
      {
        "label": "Midnight 🌌",
        "correct": false
      },
      {
        "label": "Afternoon ☀️",
        "correct": true
      }
    ]
  },
  {
    "id": 24,
    "question": "How many days are there in a week? 🗓️",
    "options": [
      {
        "label": "10 Days 🔟",
        "correct": false
      },
      {
        "label": "5 Days 🖐️",
        "correct": false
      },
      {
        "label": "7 Days 🌈",
        "correct": true
      }
    ]
  },
  {
    "id": 25,
    "question": "Which day comes after Monday? 📅",
    "options": [
      {
        "label": "Tuesday 🌟",
        "correct": true
      },
      {
        "label": "Friday 🎉",
        "correct": false
      },
      {
        "label": "Sunday ☀️",
        "correct": false
      }
    ]
  },
  {
    "id": 26,
    "question": "Which day is the weekend holiday? 🥳",
    "options": [
      {
        "label": "Wednesday 📚",
        "correct": false
      },
      {
        "label": "Sunday ☀️",
        "correct": true
      }
    ]
  },
  {
    "id": 27,
    "question": "How many months are there in a year? 📆",
    "options": [
      {
        "label": "20 Months 🔢",
        "correct": false
      },
      {
        "label": "6 Months ⏳",
        "correct": false
      },
      {
        "label": "12 Months 🗓️",
        "correct": true
      }
    ]
  },
  {
    "id": 28,
    "question": "What is the very FIRST month of the year? ❄️",
    "options": [
      {
        "label": "August 🌧️",
        "correct": false
      },
      {
        "label": "December 🎄",
        "correct": false
      },
      {
        "label": "January ❄️",
        "correct": true
      }
    ]
  },
  {
    "id": 29,
    "question": "Which season is cold and snowy? ⛄",
    "options": [
      {
        "label": "Winter ❄️",
        "correct": true
      },
      {
        "label": "Summer ☀️",
        "correct": false
      }
    ]
  },
  {
    "id": 30,
    "question": "Which season is hot with sweet mangoes? 🥭",
    "options": [
      {
        "label": "Winter ❄️",
        "correct": false
      },
      {
        "label": "Summer ☀️",
        "correct": true
      }
    ]
  },
  {
    "id": 31,
    "question": "The clock shows 3:00! What time is it? 🕒",
    "options": [
      {
        "label": "7 o'clock 🕖",
        "correct": false
      },
      {
        "label": "12 o'clock 🕛",
        "correct": false
      },
      {
        "label": "3 o'clock 🕒",
        "correct": true
      }
    ]
  },
  {
    "id": 32,
    "question": "The clock shows 5:00! What time is it? 🕔",
    "options": [
      {
        "label": "2 o'clock 🕑",
        "correct": false
      },
      {
        "label": "5 o'clock 🕔",
        "correct": true
      },
      {
        "label": "8 o'clock 🕗",
        "correct": false
      }
    ]
  },
  {
    "id": 33,
    "question": "The clock shows 9:00! What time is it? 🕘",
    "options": [
      {
        "label": "9 o'clock 🕘",
        "correct": true
      },
      {
        "label": "4 o'clock 🕓",
        "correct": false
      },
      {
        "label": "1 o'clock 🕐",
        "correct": false
      }
    ]
  },
  {
    "id": 34,
    "question": "The clock shows 12:00 noon! What time is it? 🕛",
    "options": [
      {
        "label": "10 o'clock 🕙",
        "correct": false
      },
      {
        "label": "6 o'clock 🕕",
        "correct": false
      },
      {
        "label": "12 o'clock 🕛",
        "correct": true
      }
    ]
  },
  {
    "id": 35,
    "question": "When does the bright SUN shine? ☀️",
    "options": [
      {
        "label": "Daytime 🌅",
        "correct": true
      },
      {
        "label": "Night time 🌙",
        "correct": false
      }
    ]
  },
  {
    "id": 36,
    "question": "When do we see twinkling STARS and the MOON? ✨🌙",
    "options": [
      {
        "label": "Night time 🌙",
        "correct": true
      },
      {
        "label": "Morning time 🌅",
        "correct": false
      }
    ]
  },
  {
    "id": 37,
    "question": "When do we wake up and eat breakfast? 🥣",
    "options": [
      {
        "label": "Bedtime 🛌",
        "correct": false
      },
      {
        "label": "Morning 🌅",
        "correct": true
      }
    ]
  },
  {
    "id": 38,
    "question": "When do we eat delicious lunch? 🍱",
    "options": [
      {
        "label": "Midnight 🌌",
        "correct": false
      },
      {
        "label": "Afternoon ☀️",
        "correct": true
      }
    ]
  },
  {
    "id": 39,
    "question": "How many days are there in a week? 🗓️",
    "options": [
      {
        "label": "10 Days 🔟",
        "correct": false
      },
      {
        "label": "5 Days 🖐️",
        "correct": false
      },
      {
        "label": "7 Days 🌈",
        "correct": true
      }
    ]
  },
  {
    "id": 40,
    "question": "Which day comes after Monday? 📅",
    "options": [
      {
        "label": "Sunday ☀️",
        "correct": false
      },
      {
        "label": "Tuesday 🌟",
        "correct": true
      },
      {
        "label": "Friday 🎉",
        "correct": false
      }
    ]
  },
  {
    "id": 41,
    "question": "Which day is the weekend holiday? 🥳",
    "options": [
      {
        "label": "Sunday ☀️",
        "correct": true
      },
      {
        "label": "Wednesday 📚",
        "correct": false
      }
    ]
  },
  {
    "id": 42,
    "question": "How many months are there in a year? 📆",
    "options": [
      {
        "label": "20 Months 🔢",
        "correct": false
      },
      {
        "label": "12 Months 🗓️",
        "correct": true
      },
      {
        "label": "6 Months ⏳",
        "correct": false
      }
    ]
  },
  {
    "id": 43,
    "question": "What is the very FIRST month of the year? ❄️",
    "options": [
      {
        "label": "January ❄️",
        "correct": true
      },
      {
        "label": "December 🎄",
        "correct": false
      },
      {
        "label": "August 🌧️",
        "correct": false
      }
    ]
  },
  {
    "id": 44,
    "question": "Which season is cold and snowy? ⛄",
    "options": [
      {
        "label": "Winter ❄️",
        "correct": true
      },
      {
        "label": "Summer ☀️",
        "correct": false
      }
    ]
  },
  {
    "id": 45,
    "question": "Which season is hot with sweet mangoes? 🥭",
    "options": [
      {
        "label": "Summer ☀️",
        "correct": true
      },
      {
        "label": "Winter ❄️",
        "correct": false
      }
    ]
  },
  {
    "id": 46,
    "question": "The clock shows 3:00! What time is it? 🕒",
    "options": [
      {
        "label": "3 o'clock 🕒",
        "correct": true
      },
      {
        "label": "7 o'clock 🕖",
        "correct": false
      },
      {
        "label": "12 o'clock 🕛",
        "correct": false
      }
    ]
  },
  {
    "id": 47,
    "question": "The clock shows 5:00! What time is it? 🕔",
    "options": [
      {
        "label": "8 o'clock 🕗",
        "correct": false
      },
      {
        "label": "2 o'clock 🕑",
        "correct": false
      },
      {
        "label": "5 o'clock 🕔",
        "correct": true
      }
    ]
  },
  {
    "id": 48,
    "question": "The clock shows 9:00! What time is it? 🕘",
    "options": [
      {
        "label": "1 o'clock 🕐",
        "correct": false
      },
      {
        "label": "4 o'clock 🕓",
        "correct": false
      },
      {
        "label": "9 o'clock 🕘",
        "correct": true
      }
    ]
  },
  {
    "id": 49,
    "question": "The clock shows 12:00 noon! What time is it? 🕛",
    "options": [
      {
        "label": "10 o'clock 🕙",
        "correct": false
      },
      {
        "label": "6 o'clock 🕕",
        "correct": false
      },
      {
        "label": "12 o'clock 🕛",
        "correct": true
      }
    ]
  },
  {
    "id": 50,
    "question": "When does the bright SUN shine? ☀️",
    "options": [
      {
        "label": "Night time 🌙",
        "correct": false
      },
      {
        "label": "Daytime 🌅",
        "correct": true
      }
    ]
  }
];

export const MONEY_50 = [
  {
    "id": 1,
    "targetId": "c1",
    "targetLabel": "₹1 Coin",
    "targetTitle": "One Rupee",
    "color": "#94A3B8",
    "itemEmoji": "🍬",
    "itemName": "Yummy Sweet Candy",
    "price": 1,
    "options": [
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      }
    ],
    "answer": "c1",
    "prompt": "A Yummy Sweet Candy 🍬 costs ₹1! Tap the correct Indian money:"
  },
  {
    "id": 2,
    "targetId": "c2",
    "targetLabel": "₹2 Coin",
    "targetTitle": "Two Rupees",
    "color": "#64748B",
    "itemEmoji": "🍭",
    "itemName": "Tasty Fruit Lollipop",
    "price": 2,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      }
    ],
    "answer": "c2",
    "prompt": "A Tasty Fruit Lollipop 🍭 costs ₹2! Tap the correct Indian money:"
  },
  {
    "id": 3,
    "targetId": "c5",
    "targetLabel": "₹5 Coin",
    "targetTitle": "Five Rupees",
    "color": "#EAB308",
    "itemEmoji": "✏️",
    "itemName": "Writing Pencil",
    "price": 5,
    "options": [
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      }
    ],
    "answer": "c5",
    "prompt": "A Writing Pencil ✏️ costs ₹5! Tap the correct Indian money:"
  },
  {
    "id": 4,
    "targetId": "c10",
    "targetLabel": "₹10 Coin",
    "targetTitle": "Ten Rupees",
    "color": "#F97316",
    "itemEmoji": "🍫",
    "itemName": "Chocolate Bar",
    "price": 10,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      }
    ],
    "answer": "c10",
    "prompt": "A Chocolate Bar 🍫 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 5,
    "targetId": "n10",
    "targetLabel": "₹10 Note",
    "targetTitle": "Ten Rupee Note",
    "color": "#B45309",
    "itemEmoji": "🍦",
    "itemName": "Ice Cream Cone",
    "price": 10,
    "options": [
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      },
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      }
    ],
    "answer": "n10",
    "prompt": "A Ice Cream Cone 🍦 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 6,
    "targetId": "n20",
    "targetLabel": "₹20 Note",
    "targetTitle": "Twenty Rupee Note",
    "color": "#16A34A",
    "itemEmoji": "🖍️",
    "itemName": "Color Crayons Box",
    "price": 20,
    "options": [
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      }
    ],
    "answer": "n20",
    "prompt": "A Color Crayons Box 🖍️ costs ₹20! Tap the correct Indian money:"
  },
  {
    "id": 7,
    "targetId": "n50",
    "targetLabel": "₹50 Note",
    "targetTitle": "Fifty Rupee Note",
    "color": "#0284C7",
    "itemEmoji": "🚗",
    "itemName": "Toy Racing Car",
    "price": 50,
    "options": [
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      }
    ],
    "answer": "n50",
    "prompt": "A Toy Racing Car 🚗 costs ₹50! Tap the correct Indian money:"
  },
  {
    "id": 8,
    "targetId": "n100",
    "targetLabel": "₹100 Note",
    "targetTitle": "Hundred Rupee Note",
    "color": "#7C3AED",
    "itemEmoji": "📚",
    "itemName": "Big Animal Storybook",
    "price": 100,
    "options": [
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      }
    ],
    "answer": "n100",
    "prompt": "A Big Animal Storybook 📚 costs ₹100! Tap the correct Indian money:"
  },
  {
    "id": 9,
    "targetId": "c1",
    "targetLabel": "₹1 Coin",
    "targetTitle": "One Rupee",
    "color": "#94A3B8",
    "itemEmoji": "🍬",
    "itemName": "Yummy Sweet Candy",
    "price": 1,
    "options": [
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      }
    ],
    "answer": "c1",
    "prompt": "A Yummy Sweet Candy 🍬 costs ₹1! Tap the correct Indian money:"
  },
  {
    "id": 10,
    "targetId": "c2",
    "targetLabel": "₹2 Coin",
    "targetTitle": "Two Rupees",
    "color": "#64748B",
    "itemEmoji": "🍭",
    "itemName": "Tasty Fruit Lollipop",
    "price": 2,
    "options": [
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      }
    ],
    "answer": "c2",
    "prompt": "A Tasty Fruit Lollipop 🍭 costs ₹2! Tap the correct Indian money:"
  },
  {
    "id": 11,
    "targetId": "c5",
    "targetLabel": "₹5 Coin",
    "targetTitle": "Five Rupees",
    "color": "#EAB308",
    "itemEmoji": "✏️",
    "itemName": "Writing Pencil",
    "price": 5,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      }
    ],
    "answer": "c5",
    "prompt": "A Writing Pencil ✏️ costs ₹5! Tap the correct Indian money:"
  },
  {
    "id": 12,
    "targetId": "c10",
    "targetLabel": "₹10 Coin",
    "targetTitle": "Ten Rupees",
    "color": "#F97316",
    "itemEmoji": "🍫",
    "itemName": "Chocolate Bar",
    "price": 10,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      }
    ],
    "answer": "c10",
    "prompt": "A Chocolate Bar 🍫 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 13,
    "targetId": "n10",
    "targetLabel": "₹10 Note",
    "targetTitle": "Ten Rupee Note",
    "color": "#B45309",
    "itemEmoji": "🍦",
    "itemName": "Ice Cream Cone",
    "price": 10,
    "options": [
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      },
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      }
    ],
    "answer": "n10",
    "prompt": "A Ice Cream Cone 🍦 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 14,
    "targetId": "n20",
    "targetLabel": "₹20 Note",
    "targetTitle": "Twenty Rupee Note",
    "color": "#16A34A",
    "itemEmoji": "🖍️",
    "itemName": "Color Crayons Box",
    "price": 20,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      }
    ],
    "answer": "n20",
    "prompt": "A Color Crayons Box 🖍️ costs ₹20! Tap the correct Indian money:"
  },
  {
    "id": 15,
    "targetId": "n50",
    "targetLabel": "₹50 Note",
    "targetTitle": "Fifty Rupee Note",
    "color": "#0284C7",
    "itemEmoji": "🚗",
    "itemName": "Toy Racing Car",
    "price": 50,
    "options": [
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      },
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      }
    ],
    "answer": "n50",
    "prompt": "A Toy Racing Car 🚗 costs ₹50! Tap the correct Indian money:"
  },
  {
    "id": 16,
    "targetId": "n100",
    "targetLabel": "₹100 Note",
    "targetTitle": "Hundred Rupee Note",
    "color": "#7C3AED",
    "itemEmoji": "📚",
    "itemName": "Big Animal Storybook",
    "price": 100,
    "options": [
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      }
    ],
    "answer": "n100",
    "prompt": "A Big Animal Storybook 📚 costs ₹100! Tap the correct Indian money:"
  },
  {
    "id": 17,
    "targetId": "c1",
    "targetLabel": "₹1 Coin",
    "targetTitle": "One Rupee",
    "color": "#94A3B8",
    "itemEmoji": "🍬",
    "itemName": "Yummy Sweet Candy",
    "price": 1,
    "options": [
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      }
    ],
    "answer": "c1",
    "prompt": "A Yummy Sweet Candy 🍬 costs ₹1! Tap the correct Indian money:"
  },
  {
    "id": 18,
    "targetId": "c2",
    "targetLabel": "₹2 Coin",
    "targetTitle": "Two Rupees",
    "color": "#64748B",
    "itemEmoji": "🍭",
    "itemName": "Tasty Fruit Lollipop",
    "price": 2,
    "options": [
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      }
    ],
    "answer": "c2",
    "prompt": "A Tasty Fruit Lollipop 🍭 costs ₹2! Tap the correct Indian money:"
  },
  {
    "id": 19,
    "targetId": "c5",
    "targetLabel": "₹5 Coin",
    "targetTitle": "Five Rupees",
    "color": "#EAB308",
    "itemEmoji": "✏️",
    "itemName": "Writing Pencil",
    "price": 5,
    "options": [
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      }
    ],
    "answer": "c5",
    "prompt": "A Writing Pencil ✏️ costs ₹5! Tap the correct Indian money:"
  },
  {
    "id": 20,
    "targetId": "c10",
    "targetLabel": "₹10 Coin",
    "targetTitle": "Ten Rupees",
    "color": "#F97316",
    "itemEmoji": "🍫",
    "itemName": "Chocolate Bar",
    "price": 10,
    "options": [
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      },
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      }
    ],
    "answer": "c10",
    "prompt": "A Chocolate Bar 🍫 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 21,
    "targetId": "n10",
    "targetLabel": "₹10 Note",
    "targetTitle": "Ten Rupee Note",
    "color": "#B45309",
    "itemEmoji": "🍦",
    "itemName": "Ice Cream Cone",
    "price": 10,
    "options": [
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      }
    ],
    "answer": "n10",
    "prompt": "A Ice Cream Cone 🍦 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 22,
    "targetId": "n20",
    "targetLabel": "₹20 Note",
    "targetTitle": "Twenty Rupee Note",
    "color": "#16A34A",
    "itemEmoji": "🖍️",
    "itemName": "Color Crayons Box",
    "price": 20,
    "options": [
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      },
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      }
    ],
    "answer": "n20",
    "prompt": "A Color Crayons Box 🖍️ costs ₹20! Tap the correct Indian money:"
  },
  {
    "id": 23,
    "targetId": "n50",
    "targetLabel": "₹50 Note",
    "targetTitle": "Fifty Rupee Note",
    "color": "#0284C7",
    "itemEmoji": "🚗",
    "itemName": "Toy Racing Car",
    "price": 50,
    "options": [
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      }
    ],
    "answer": "n50",
    "prompt": "A Toy Racing Car 🚗 costs ₹50! Tap the correct Indian money:"
  },
  {
    "id": 24,
    "targetId": "n100",
    "targetLabel": "₹100 Note",
    "targetTitle": "Hundred Rupee Note",
    "color": "#7C3AED",
    "itemEmoji": "📚",
    "itemName": "Big Animal Storybook",
    "price": 100,
    "options": [
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      },
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      }
    ],
    "answer": "n100",
    "prompt": "A Big Animal Storybook 📚 costs ₹100! Tap the correct Indian money:"
  },
  {
    "id": 25,
    "targetId": "c1",
    "targetLabel": "₹1 Coin",
    "targetTitle": "One Rupee",
    "color": "#94A3B8",
    "itemEmoji": "🍬",
    "itemName": "Yummy Sweet Candy",
    "price": 1,
    "options": [
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      }
    ],
    "answer": "c1",
    "prompt": "A Yummy Sweet Candy 🍬 costs ₹1! Tap the correct Indian money:"
  },
  {
    "id": 26,
    "targetId": "c2",
    "targetLabel": "₹2 Coin",
    "targetTitle": "Two Rupees",
    "color": "#64748B",
    "itemEmoji": "🍭",
    "itemName": "Tasty Fruit Lollipop",
    "price": 2,
    "options": [
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      }
    ],
    "answer": "c2",
    "prompt": "A Tasty Fruit Lollipop 🍭 costs ₹2! Tap the correct Indian money:"
  },
  {
    "id": 27,
    "targetId": "c5",
    "targetLabel": "₹5 Coin",
    "targetTitle": "Five Rupees",
    "color": "#EAB308",
    "itemEmoji": "✏️",
    "itemName": "Writing Pencil",
    "price": 5,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      }
    ],
    "answer": "c5",
    "prompt": "A Writing Pencil ✏️ costs ₹5! Tap the correct Indian money:"
  },
  {
    "id": 28,
    "targetId": "c10",
    "targetLabel": "₹10 Coin",
    "targetTitle": "Ten Rupees",
    "color": "#F97316",
    "itemEmoji": "🍫",
    "itemName": "Chocolate Bar",
    "price": 10,
    "options": [
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      }
    ],
    "answer": "c10",
    "prompt": "A Chocolate Bar 🍫 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 29,
    "targetId": "n10",
    "targetLabel": "₹10 Note",
    "targetTitle": "Ten Rupee Note",
    "color": "#B45309",
    "itemEmoji": "🍦",
    "itemName": "Ice Cream Cone",
    "price": 10,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      }
    ],
    "answer": "n10",
    "prompt": "A Ice Cream Cone 🍦 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 30,
    "targetId": "n20",
    "targetLabel": "₹20 Note",
    "targetTitle": "Twenty Rupee Note",
    "color": "#16A34A",
    "itemEmoji": "🖍️",
    "itemName": "Color Crayons Box",
    "price": 20,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      }
    ],
    "answer": "n20",
    "prompt": "A Color Crayons Box 🖍️ costs ₹20! Tap the correct Indian money:"
  },
  {
    "id": 31,
    "targetId": "n50",
    "targetLabel": "₹50 Note",
    "targetTitle": "Fifty Rupee Note",
    "color": "#0284C7",
    "itemEmoji": "🚗",
    "itemName": "Toy Racing Car",
    "price": 50,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      }
    ],
    "answer": "n50",
    "prompt": "A Toy Racing Car 🚗 costs ₹50! Tap the correct Indian money:"
  },
  {
    "id": 32,
    "targetId": "n100",
    "targetLabel": "₹100 Note",
    "targetTitle": "Hundred Rupee Note",
    "color": "#7C3AED",
    "itemEmoji": "📚",
    "itemName": "Big Animal Storybook",
    "price": 100,
    "options": [
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      },
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      }
    ],
    "answer": "n100",
    "prompt": "A Big Animal Storybook 📚 costs ₹100! Tap the correct Indian money:"
  },
  {
    "id": 33,
    "targetId": "c1",
    "targetLabel": "₹1 Coin",
    "targetTitle": "One Rupee",
    "color": "#94A3B8",
    "itemEmoji": "🍬",
    "itemName": "Yummy Sweet Candy",
    "price": 1,
    "options": [
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      }
    ],
    "answer": "c1",
    "prompt": "A Yummy Sweet Candy 🍬 costs ₹1! Tap the correct Indian money:"
  },
  {
    "id": 34,
    "targetId": "c2",
    "targetLabel": "₹2 Coin",
    "targetTitle": "Two Rupees",
    "color": "#64748B",
    "itemEmoji": "🍭",
    "itemName": "Tasty Fruit Lollipop",
    "price": 2,
    "options": [
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      },
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      }
    ],
    "answer": "c2",
    "prompt": "A Tasty Fruit Lollipop 🍭 costs ₹2! Tap the correct Indian money:"
  },
  {
    "id": 35,
    "targetId": "c5",
    "targetLabel": "₹5 Coin",
    "targetTitle": "Five Rupees",
    "color": "#EAB308",
    "itemEmoji": "✏️",
    "itemName": "Writing Pencil",
    "price": 5,
    "options": [
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      },
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      }
    ],
    "answer": "c5",
    "prompt": "A Writing Pencil ✏️ costs ₹5! Tap the correct Indian money:"
  },
  {
    "id": 36,
    "targetId": "c10",
    "targetLabel": "₹10 Coin",
    "targetTitle": "Ten Rupees",
    "color": "#F97316",
    "itemEmoji": "🍫",
    "itemName": "Chocolate Bar",
    "price": 10,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      }
    ],
    "answer": "c10",
    "prompt": "A Chocolate Bar 🍫 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 37,
    "targetId": "n10",
    "targetLabel": "₹10 Note",
    "targetTitle": "Ten Rupee Note",
    "color": "#B45309",
    "itemEmoji": "🍦",
    "itemName": "Ice Cream Cone",
    "price": 10,
    "options": [
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      }
    ],
    "answer": "n10",
    "prompt": "A Ice Cream Cone 🍦 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 38,
    "targetId": "n20",
    "targetLabel": "₹20 Note",
    "targetTitle": "Twenty Rupee Note",
    "color": "#16A34A",
    "itemEmoji": "🖍️",
    "itemName": "Color Crayons Box",
    "price": 20,
    "options": [
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      }
    ],
    "answer": "n20",
    "prompt": "A Color Crayons Box 🖍️ costs ₹20! Tap the correct Indian money:"
  },
  {
    "id": 39,
    "targetId": "n50",
    "targetLabel": "₹50 Note",
    "targetTitle": "Fifty Rupee Note",
    "color": "#0284C7",
    "itemEmoji": "🚗",
    "itemName": "Toy Racing Car",
    "price": 50,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      }
    ],
    "answer": "n50",
    "prompt": "A Toy Racing Car 🚗 costs ₹50! Tap the correct Indian money:"
  },
  {
    "id": 40,
    "targetId": "n100",
    "targetLabel": "₹100 Note",
    "targetTitle": "Hundred Rupee Note",
    "color": "#7C3AED",
    "itemEmoji": "📚",
    "itemName": "Big Animal Storybook",
    "price": 100,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      }
    ],
    "answer": "n100",
    "prompt": "A Big Animal Storybook 📚 costs ₹100! Tap the correct Indian money:"
  },
  {
    "id": 41,
    "targetId": "c1",
    "targetLabel": "₹1 Coin",
    "targetTitle": "One Rupee",
    "color": "#94A3B8",
    "itemEmoji": "🍬",
    "itemName": "Yummy Sweet Candy",
    "price": 1,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      }
    ],
    "answer": "c1",
    "prompt": "A Yummy Sweet Candy 🍬 costs ₹1! Tap the correct Indian money:"
  },
  {
    "id": 42,
    "targetId": "c2",
    "targetLabel": "₹2 Coin",
    "targetTitle": "Two Rupees",
    "color": "#64748B",
    "itemEmoji": "🍭",
    "itemName": "Tasty Fruit Lollipop",
    "price": 2,
    "options": [
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      }
    ],
    "answer": "c2",
    "prompt": "A Tasty Fruit Lollipop 🍭 costs ₹2! Tap the correct Indian money:"
  },
  {
    "id": 43,
    "targetId": "c5",
    "targetLabel": "₹5 Coin",
    "targetTitle": "Five Rupees",
    "color": "#EAB308",
    "itemEmoji": "✏️",
    "itemName": "Writing Pencil",
    "price": 5,
    "options": [
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      },
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      }
    ],
    "answer": "c5",
    "prompt": "A Writing Pencil ✏️ costs ₹5! Tap the correct Indian money:"
  },
  {
    "id": 44,
    "targetId": "c10",
    "targetLabel": "₹10 Coin",
    "targetTitle": "Ten Rupees",
    "color": "#F97316",
    "itemEmoji": "🍫",
    "itemName": "Chocolate Bar",
    "price": 10,
    "options": [
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      },
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      }
    ],
    "answer": "c10",
    "prompt": "A Chocolate Bar 🍫 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 45,
    "targetId": "n10",
    "targetLabel": "₹10 Note",
    "targetTitle": "Ten Rupee Note",
    "color": "#B45309",
    "itemEmoji": "🍦",
    "itemName": "Ice Cream Cone",
    "price": 10,
    "options": [
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      }
    ],
    "answer": "n10",
    "prompt": "A Ice Cream Cone 🍦 costs ₹10! Tap the correct Indian money:"
  },
  {
    "id": 46,
    "targetId": "n20",
    "targetLabel": "₹20 Note",
    "targetTitle": "Twenty Rupee Note",
    "color": "#16A34A",
    "itemEmoji": "🖍️",
    "itemName": "Color Crayons Box",
    "price": 20,
    "options": [
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      },
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      },
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      }
    ],
    "answer": "n20",
    "prompt": "A Color Crayons Box 🖍️ costs ₹20! Tap the correct Indian money:"
  },
  {
    "id": 47,
    "targetId": "n50",
    "targetLabel": "₹50 Note",
    "targetTitle": "Fifty Rupee Note",
    "color": "#0284C7",
    "itemEmoji": "🚗",
    "itemName": "Toy Racing Car",
    "price": 50,
    "options": [
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      },
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      }
    ],
    "answer": "n50",
    "prompt": "A Toy Racing Car 🚗 costs ₹50! Tap the correct Indian money:"
  },
  {
    "id": 48,
    "targetId": "n100",
    "targetLabel": "₹100 Note",
    "targetTitle": "Hundred Rupee Note",
    "color": "#7C3AED",
    "itemEmoji": "📚",
    "itemName": "Big Animal Storybook",
    "price": 100,
    "options": [
      {
        "id": "n50",
        "value": 50,
        "label": "₹50 Note",
        "title": "Fifty Rupee Note",
        "emoji": "💵",
        "color": "#0284C7",
        "desc": "Cyan ₹50 Note"
      },
      {
        "id": "n100",
        "value": 100,
        "label": "₹100 Note",
        "title": "Hundred Rupee Note",
        "emoji": "💵",
        "color": "#7C3AED",
        "desc": "Lavender ₹100 Note"
      },
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      }
    ],
    "answer": "n100",
    "prompt": "A Big Animal Storybook 📚 costs ₹100! Tap the correct Indian money:"
  },
  {
    "id": 49,
    "targetId": "c1",
    "targetLabel": "₹1 Coin",
    "targetTitle": "One Rupee",
    "color": "#94A3B8",
    "itemEmoji": "🍬",
    "itemName": "Yummy Sweet Candy",
    "price": 1,
    "options": [
      {
        "id": "c1",
        "value": 1,
        "label": "₹1 Coin",
        "title": "One Rupee",
        "emoji": "🪙",
        "color": "#94A3B8",
        "desc": "Silver ₹1 Coin"
      },
      {
        "id": "c5",
        "value": 5,
        "label": "₹5 Coin",
        "title": "Five Rupees",
        "emoji": "🪙",
        "color": "#EAB308",
        "desc": "Golden ₹5 Coin"
      },
      {
        "id": "n20",
        "value": 20,
        "label": "₹20 Note",
        "title": "Twenty Rupee Note",
        "emoji": "💵",
        "color": "#16A34A",
        "desc": "Green ₹20 Note"
      }
    ],
    "answer": "c1",
    "prompt": "A Yummy Sweet Candy 🍬 costs ₹1! Tap the correct Indian money:"
  },
  {
    "id": 50,
    "targetId": "c2",
    "targetLabel": "₹2 Coin",
    "targetTitle": "Two Rupees",
    "color": "#64748B",
    "itemEmoji": "🍭",
    "itemName": "Tasty Fruit Lollipop",
    "price": 2,
    "options": [
      {
        "id": "c2",
        "value": 2,
        "label": "₹2 Coin",
        "title": "Two Rupees",
        "emoji": "🪙",
        "color": "#64748B",
        "desc": "Silver ₹2 Coin"
      },
      {
        "id": "n10",
        "value": 10,
        "label": "₹10 Note",
        "title": "Ten Rupee Note",
        "emoji": "💵",
        "color": "#B45309",
        "desc": "Brown ₹10 Note"
      },
      {
        "id": "c10",
        "value": 10,
        "label": "₹10 Coin",
        "title": "Ten Rupees",
        "emoji": "🪙",
        "color": "#F97316",
        "desc": "Bimetallic ₹10 Coin"
      }
    ],
    "answer": "c2",
    "prompt": "A Tasty Fruit Lollipop 🍭 costs ₹2! Tap the correct Indian money:"
  }
];
