/* Curriculum catalog & static configuration (enables instant startup before lazy-loading unit banks) */
(() => {
  "use strict";

  const WE = (window.WEQuiz = window.WEQuiz || {});
  const TERM1_UNITS = ["unit1", "unit2", "unit3", "unit4", "unit5", "unit6"];
  const TERM2_UNITS = ["unit7", "unit8", "unit9", "unit10", "unit11", "unit12"];
  const UNIT_ORDER = [...TERM1_UNITS, ...TERM2_UNITS];

  WE.config = {
    ASSET_VERSION: "16",
    LETTERS: ["A", "B", "C", "D"],
    PREFS_KEY: "we_quiz_prefs_v1",
    SAFE_VIDEO_SRC: /^media\/[a-z0-9_.-]+\.mp4$/i,
    SAFE_UNIT_KEY: /^unit(?:[1-9]|1[0-2])$/,
    TERM1_UNITS,
    TERM2_UNITS,
    UNIT_ORDER,
    TERM_UNITS: { term1: TERM1_UNITS, term2: TERM2_UNITS, all: UNIT_ORDER },
    CATEGORY_ORDER: ["vocabulary", "grammar", "reading", "listening", "writing"],
    TOTAL_VIDEOS: 10,

    // Lightweight metadata so Screen 1 renders in <10ms before any 85KB unit bank loads
    UNIT_CATALOG: {
      unit1:  { key: "unit1",  number: 1,  shortTitle: "Unit 1",  title: "Inside The World Of Care",          questionCount: 145, passageCount: 2, hasVideos: true,  focus: "Medical terms, Present Perfect & hospital shifts" },
      unit2:  { key: "unit2",  number: 2,  shortTitle: "Unit 2",  title: "The Power of Machines",             questionCount: 145, passageCount: 2, hasVideos: true,  focus: "Automation, Reported Speech & process writing" },
      unit3:  { key: "unit3",  number: 3,  shortTitle: "Unit 3",  title: "Protect Nature, Protect Future",    questionCount: 145, passageCount: 2, hasVideos: true,  focus: "Climate justice, Modal Verbs & persuasive essays" },
      unit4:  { key: "unit4",  number: 4,  shortTitle: "Unit 4",  title: "Marine Life",                       questionCount: 145, passageCount: 2, hasVideos: false, focus: "Coral reefs, sea level rise & Modal Verbs" },
      unit5:  { key: "unit5",  number: 5,  shortTitle: "Unit 5",  title: "From Muscles to Mindset",           questionCount: 145, passageCount: 2, hasVideos: true,  focus: "Future careers, Causative Verbs & narrative craft" },
      unit6:  { key: "unit6",  number: 6,  shortTitle: "Unit 6",  title: "Let's Hang Out!",                   questionCount: 145, passageCount: 2, hasVideos: true,  focus: "Socializing, Indirect Questions & review writing" },
      unit7:  { key: "unit7",  number: 7,  shortTitle: "Unit 7",  title: "At the Airport",                    questionCount: 145, passageCount: 2, hasVideos: false, focus: "Airport travel, Past Perfect & expository essays" },
      unit8:  { key: "unit8",  number: 8,  shortTitle: "Unit 8",  title: "A Journey Through Time",            questionCount: 145, passageCount: 2, hasVideos: false, focus: "Ancient civilizations, Passive Voice & description" },
      unit9:  { key: "unit9",  number: 9,  shortTitle: "Unit 9",  title: "The Universe's Mysteries",          questionCount: 145, passageCount: 2, hasVideos: false, focus: "Black holes, Gerund vs. Infinitive & mystery stories" },
      unit10: { key: "unit10", number: 10, shortTitle: "Unit 10", title: "Peoples' Hospitality and Kindness", questionCount: 145, passageCount: 2, hasVideos: false, focus: "Hospitality, Relative Clauses & diary entries" },
      unit11: { key: "unit11", number: 11, shortTitle: "Unit 11", title: "Literature",                        questionCount: 145, passageCount: 2, hasVideos: false, focus: "Literary genres, Comparatives & poetic imagery" },
      unit12: { key: "unit12", number: 12, shortTitle: "Unit 12", title: "University Life",                   questionCount: 145, passageCount: 2, hasVideos: false, focus: "University life, Question Tags & biographies" }
    },

    CATEGORY_META: {
      vocabulary: { key: "vocabulary", label: "Vocabulary & Idioms" },
      grammar:    { key: "grammar",    label: "Grammar" },
      reading:    { key: "reading",    label: "Reading" },
      listening:  { key: "listening",  label: "Listening" },
      writing:    { key: "writing",    label: "Writing & Skills" }
    },

    UNIT_SECTION_SUBS: {
      unit1:  { vocabulary: "Medical terms & hard-work idioms",            grammar: "Present Perfect Simple & Continuous",              reading: "Hospital Nurse & Beyond the White Coat",        listening: "3D Videos: Emergency Call (123) & Caring Hearts", writing: "Personal Blog Post & Shift Notes" },
      unit2:  { vocabulary: "Machines, automation & idioms",               grammar: "Reported Statements, Commands & Requests",         reading: "Machines in Egypt & Machine-Driven World",      listening: "3D Videos: Tech Support Call & Role of Machines", writing: "Process Description & Argumentative Essay" },
      unit3:  { vocabulary: "Climate justice, weather & idioms",           grammar: "Modal Verbs of Deduction, Blame & Regret",         reading: "Global Activism & Global Climate",              listening: "3D Videos: Meteorologist & Alexandria Coast",     writing: "Persuasive Writing & Call to Action" },
      unit4:  { vocabulary: "Coral reefs, weather & climate terms",        grammar: "Modal Verbs of Deduction, Blame & Regret",         reading: "Coral Reefs & Global Climate (Sea Level Rise)", listening: "Meteorologist, Coastal Cities & Weather",         writing: "Persuasive Writing & Call to Action" },
      unit5:  { vocabulary: "Future careers, mindset & idioms",            grammar: "Causative Verbs & Compound Adjectives",            reading: "Discover Your Future & 2045 Cairo Story",       listening: "3D Videos: Future Skills & Rapid Tech Change",    writing: "Narrative Writing (7 Story Pillars)" },
      unit6:  { vocabulary: "Socializing, hangouts & idioms",              grammar: "Reported & Indirect Questions",                    reading: "Embarrassing Moment & Human Connection",        listening: "3D Videos: Socializing & Day in the Park",        writing: "4-Part Review Writing & Pros/Cons" },
      unit7:  { vocabulary: "Airport terms, travel & idioms",              grammar: "Past Perfect Simple & Continuous",                 reading: "Airport Journey & First Trip to Japan",         listening: "Cairo Airport Advice & Paris or Berlin?",         writing: "Expository Essay & Linking Words" },
      unit8:  { vocabulary: "Ancient civilizations, geography & heritage", grammar: "Active & Passive Voice (All Tenses)",              reading: "Crossroads of Civilizations & Ancient China",   listening: "Hammurabi of Babylon & A Tourist Diary",          writing: "Descriptive Essay & Sensory Details" },
      unit9:  { vocabulary: "Black holes, astronomy & synonyms/antonyms",  grammar: "Verbs + to-infinitive vs. Gerund (-ing)",          reading: "Journey to a Black Hole & Mystery of Black Holes", listening: "Mysteries of the Sky, Myth or Fact & Radio Show", writing: "4-Step Mystery Story & 2019 News Report" },
      unit10: { vocabulary: "Hospitality, kindness, customs & synonyms",   grammar: "Defining, Non-Defining & Reduced Relative Clauses", reading: "Expressions of Kindness & Welcoming Strangers", listening: "Hospitality Radio Show & Magda's Story",          writing: "Diary (Journal) Entry Structure & Feelings" },
      unit11: { vocabulary: "Genres, poetry terms, synonyms & idioms",     grammar: "Comparatives, Superlatives & Absolute Adjectives", reading: "Kinds of Literature & The Joy of Poetry",       listening: "Daniel Morris Interview & Comparing Works",       writing: "Poem Structure, Parts & Poetic Imagery" },
      unit12: { vocabulary: "University life, subjects & synonyms/antonyms", grammar: "Question Tags & Special Cases",                  reading: "Choosing a University & Unusual Degrees",       listening: "Apprenticeships & University vs. School Life",    writing: "Biography Writing (Naguib Mahfouz) & Opinion Essay" },
      term1:  { vocabulary: "Term 1 (Units 1\u20136) Vocabulary & Idioms", grammar: "Term 1 (Units 1\u20136) Grammar Rules Combined",   reading: "Term 1 (Units 1\u20136) Reading Passages (12 Texts)", listening: "Term 1 Listening & 10 On-Demand 3D Videos",  writing: "Term 1 Essay & Writing Skills Combined" },
      term2:  { vocabulary: "Term 2 (Units 7\u201312) Vocabulary & Idioms", grammar: "Term 2 (Units 7\u201312) Grammar Rules Combined", reading: "Term 2 (Units 7\u201312) Reading Passages (12 Texts)", listening: "Term 2 Interviews, Radio Shows & Dialogs",   writing: "Term 2 Essays, Diaries, Biographies & Poetry" },
      all:    { vocabulary: "All 12 Units Vocabulary & Idioms Combined",   grammar: "All 12 Units Grammar Rules Combined",              reading: "All 12 Units Reading Passages (24 Texts)",      listening: "All 12 Units Listening & 10 3D Videos",           writing: "All 12 Units Writing & Composition Skills" }
    }
  };
})();
