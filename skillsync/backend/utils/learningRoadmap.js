/**
 * Curated skill -> learning resource map. In a production system this
 * would live in its own collection (admin-editable); kept as a static
 * module here so the roadmap feature works out of the box with zero
 * external API dependencies.
 */
const RESOURCE_MAP = {
  javascript: [
    { title: "JavaScript.info - The Modern JS Tutorial", url: "https://javascript.info/" },
    { title: "MDN JavaScript Guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide" },
  ],
  react: [
    { title: "Official React Docs (react.dev)", url: "https://react.dev/learn" },
    { title: "React - The Complete Guide (freeCodeCamp)", url: "https://www.freecodecamp.org/news/tag/react/" },
  ],
  node: [
    { title: "Node.js Official Guides", url: "https://nodejs.org/en/learn" },
  ],
  express: [
    { title: "Express.js Official Guide", url: "https://expressjs.com/en/guide/routing.html" },
  ],
  mongodb: [
    { title: "MongoDB University - Free Courses", url: "https://learn.mongodb.com/" },
  ],
  python: [
    { title: "Python Official Tutorial", url: "https://docs.python.org/3/tutorial/" },
  ],
  "machine learning": [
    { title: "Andrew Ng - Machine Learning Specialization", url: "https://www.coursera.org/specializations/machine-learning-introduction" },
  ],
  sql: [
    { title: "SQLBolt - Interactive SQL Lessons", url: "https://sqlbolt.com/" },
  ],
  git: [
    { title: "Git Official Documentation", url: "https://git-scm.com/doc" },
  ],
  docker: [
    { title: "Docker - Get Started Guide", url: "https://docs.docker.com/get-started/" },
  ],
  html: [
    { title: "MDN HTML Basics", url: "https://developer.mozilla.org/en-US/docs/Learn/HTML" },
  ],
  css: [
    { title: "MDN CSS Basics", url: "https://developer.mozilla.org/en-US/docs/Learn/CSS" },
  ],
  typescript: [
    { title: "TypeScript Official Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html" },
  ],
};

const DEFAULT_RESOURCE = (skill) => [
  {
    title: `Search freeCodeCamp for "${skill}"`,
    url: `https://www.freecodecamp.org/news/search/?query=${encodeURIComponent(skill)}`,
  },
];

/**
 * @param {string[]} missingSkills
 * @returns {Array<{skill:string, resources:Array<{title:string,url:string}>}>}
 */
function generateRoadmap(missingSkills = []) {
  return missingSkills.map((skill) => {
    const key = skill.toLowerCase().trim();
    return {
      skill,
      resources: RESOURCE_MAP[key] || DEFAULT_RESOURCE(skill),
    };
  });
}

module.exports = { generateRoadmap };
