/**
 * SkillSync Matching Engine
 * ---------------------------------------------------------------
 * A transparent, explainable weighted-overlap algorithm (not a black-box
 * ML model) that scores how well a student's skill set fits an
 * internship's requirements. Chosen deliberately over an opaque model
 * so recruiters and students can see WHY a score was produced -
 * important for trust and for the "missing skill" roadmap feature.
 *
 * Score formula:
 *   For every required skill r (with weight w_r in [1,3], mandatory flag):
 *     - if the student has the skill: contribution = w_r * (studentLevel / 3)
 *     - if missing and mandatory: contributes 0 AND flags a mandatory gap
 *     - if missing and optional: contributes 0
 *   score = round( 100 * sum(contributions) / sum(w_r) )
 *   If any mandatory skill is missing, the score is capped at 60 to make
 *   sure "must-have" gaps are never hidden by strong optional skills.
 */

// Small synonym map so "JS" / "Javascript" / "reactjs" etc. all normalize
// to one canonical token. Extend this list as needed.
const SYNONYMS = {
  js: "javascript",
  javascript: "javascript",
  reactjs: "react",
  "react.js": "react",
  react: "react",
  nodejs: "node",
  "node.js": "node",
  node: "node",
  expressjs: "express",
  express: "express",
  mongo: "mongodb",
  mongodb: "mongodb",
  py: "python",
  python: "python",
  html5: "html",
  css3: "css",
  tailwindcss: "tailwind",
  postgres: "postgresql",
  postgresql: "postgresql",
  ml: "machine learning",
  "machine learning": "machine learning",
  ai: "artificial intelligence",
};

function normalizeSkill(name) {
  const cleaned = String(name || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9+.# ]/g, "");
  return SYNONYMS[cleaned] || cleaned;
}

/**
 * @param {Array<{name:string, level?:number}>} studentSkills
 * @param {Array<{name:string, weight?:number, mandatory?:boolean}>} requiredSkills
 * @returns {{score:number, matchedSkills:string[], missingSkills:string[], missingMandatory:string[]}}
 */
function computeMatchScore(studentSkills = [], requiredSkills = []) {
  const studentMap = new Map();
  for (const s of studentSkills) {
    const key = normalizeSkill(s.name);
    if (!key) continue;
    // keep the highest level if duplicates exist
    const existing = studentMap.get(key);
    const level = s.level || 2;
    if (!existing || level > existing) studentMap.set(key, level);
  }

  let achieved = 0;
  let maxPossible = 0;
  const matchedSkills = [];
  const missingSkills = [];
  const missingMandatory = [];

  for (const req of requiredSkills) {
    const key = normalizeSkill(req.name);
    const weight = req.weight || 2;
    maxPossible += weight;

    if (studentMap.has(key)) {
      const level = studentMap.get(key);
      achieved += weight * (level / 3);
      matchedSkills.push(req.name);
    } else {
      missingSkills.push(req.name);
      if (req.mandatory) missingMandatory.push(req.name);
    }
  }

  let score = maxPossible > 0 ? Math.round((100 * achieved) / maxPossible) : 0;
  if (missingMandatory.length > 0) {
    score = Math.min(score, 60);
  }

  return { score, matchedSkills, missingSkills, missingMandatory };
}

/**
 * Ranks a list of internships for a given student, highest score first.
 * @param {Array<{name:string, level?:number}>} studentSkills
 * @param {Array<Object>} internships - Mongoose Internship documents
 */
function rankInternshipsForStudent(studentSkills, internships) {
  return internships
    .map((internship) => {
      const result = computeMatchScore(studentSkills, internship.requiredSkills);
      return { internship, ...result };
    })
    .sort((a, b) => b.score - a.score);
}

/**
 * Ranks a list of student applicants for a given internship, highest score first.
 * Used on the recruiter side to auto-rank applicants.
 */
function rankApplicantsForInternship(applicants, requiredSkills) {
  return applicants
    .map((applicant) => {
      const result = computeMatchScore(applicant.skills, requiredSkills);
      return { applicant, ...result };
    })
    .sort((a, b) => b.score - a.score);
}

module.exports = {
  normalizeSkill,
  computeMatchScore,
  rankInternshipsForStudent,
  rankApplicantsForInternship,
};
