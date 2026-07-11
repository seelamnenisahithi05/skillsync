// A master vocabulary of recognizable skills. This is intentionally a
// simple keyword-match approach (fast, explainable, no external API
// keys needed) rather than a full NLP entity-recognition model -
// appropriate for an MVP. Extend this list as needed.
const MASTER_SKILLS = [
  "javascript", "typescript", "python", "java", "c++", "c#", "go", "rust",
  "react", "angular", "vue", "node", "express", "next.js", "redux",
  "html", "css", "tailwind", "bootstrap", "sass",
  "mongodb", "mysql", "postgresql", "sql", "redis", "firebase",
  "docker", "kubernetes", "aws", "azure", "gcp", "git", "github", "ci/cd",
  "machine learning", "deep learning", "artificial intelligence", "nlp",
  "pandas", "numpy", "tensorflow", "pytorch", "scikit-learn",
  "rest api", "graphql", "microservices", "agile", "scrum",
  "figma", "ui/ux", "testing", "jest", "cypress", "linux",
];

/**
 * Naive keyword-based skill extraction from raw resume text.
 * @param {string} text
 * @returns {string[]} de-duplicated list of detected skill names
 */
function extractSkillsFromText(text = "") {
  const lower = text.toLowerCase();
  const found = new Set();
  for (const skill of MASTER_SKILLS) {
    // word-boundary-ish check; skill may contain special chars like c++/.net
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
    if (pattern.test(lower)) found.add(skill);
  }
  return Array.from(found);
}

module.exports = { extractSkillsFromText, MASTER_SKILLS };
