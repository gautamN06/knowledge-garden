const responses = [
  // sticking with it
  "My bridge model fell twice, so I changed the base and tried again.",
  "I wanted to quit the math problem but I kept going until it made sense.",
  "I practiced my speech every night even though I kept messing up.",
  // curiosity
  "I looked up why leaves change color because class made me wonder.",
  "I asked my teacher how vaccines work after the lesson ended.",
  "I took apart an old radio to see what was inside.",
  // other perspectives
  "I disagreed with my partner, then saw why she thought that.",
  "Hearing how my classmate grew up changed my mind about the story.",
  "I tried arguing the other side and it was more reasonable than I expected.",
  // purpose
  "I want to be a nurse so I can help people like my grandma.",
  "Our garden project mattered because the food went to families nearby.",
  "I tutor my brother because I want school to be easier for him.",
];

export const SAMPLE_REFLECTIONS = responses.map((notes, i) => ({
  id: `reflection-${i + 1}`,
  title: `Response ${i + 1}`,
  category: "Reflection",
  notes,
}));

// Kept in memory only, so your real notes are never touched
let demo = SAMPLE_REFLECTIONS;

export const getReflections = () => demo;
export const saveReflections = (updated) => {
  demo = updated;
};
