// Generates made-up job posts. Seeded, so everyone gets the same set.
const { findSkills } = require("../server/services/skillService");

const ROLES = [
  ["Frontend Engineer", "Engineering", ["JavaScript", "TypeScript", "React", "Vue", "Angular", "Next.js", "HTML", "CSS", "Tailwind", "GraphQL", "Jest", "Cypress", "Accessibility", "Git"], ["build customer-facing web pages", "improve page load times", "maintain our component library", "turn designs into working screens"]],
  ["Backend Engineer", "Engineering", ["Python", "Java", "Golang", "Node.js", "Express", "Django", "Flask", "Spring Boot", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Kafka", "REST APIs", "Docker", "AWS"], ["design and maintain APIs", "keep our services fast and reliable", "model data for new features", "break up an older monolith"]],
  ["Full Stack Developer", "Engineering", ["JavaScript", "TypeScript", "React", "Node.js", "Ruby on Rails", "PHP", "SQL", "PostgreSQL", "MongoDB", "HTML", "CSS", "REST APIs", "Docker", "Git"], ["ship features from database to browser", "own a product area end to end", "fix bugs reported by customers", "work directly with the founders"]],
  ["Mobile Developer", "Engineering", ["Swift", "Kotlin", "React Native", "Java", "TypeScript", "REST APIs", "GraphQL", "Git", "CI/CD", "Figma"], ["build our mobile app", "manage app store releases", "support offline use", "reduce crashes and battery use"]],
  ["DevOps Engineer", "Infrastructure", ["AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Terraform", "CI/CD", "Jenkins", "GitHub Actions", "Linux", "Bash", "Prometheus", "Grafana", "Python"], ["automate our deployments", "run our production clusters", "cut our cloud bill", "share an on-call rotation"]],
  ["Security Analyst", "Infrastructure", ["Networking", "Linux", "Security audits", "SIEM", "Penetration testing", "Python", "AWS", "Azure", "Bash"], ["investigate alerts", "run vulnerability scans", "write incident reports", "prepare for compliance reviews"]],
  ["Data Analyst", "Data", ["SQL", "Excel", "Python", "Pandas", "Tableau", "Power BI", "Statistics", "A/B testing", "Google Analytics", "Snowflake"], ["build dashboards for leadership", "answer questions from product teams", "clean messy datasets", "measure how experiments performed"]],
  ["Data Engineer", "Data", ["Python", "SQL", "Spark", "Airflow", "dbt", "Snowflake", "Kafka", "AWS", "Docker", "PostgreSQL"], ["build data pipelines", "run our warehouse", "track down data quality problems", "support the analytics team"]],
  ["Machine Learning Engineer", "Data", ["Python", "Machine learning", "PyTorch", "TensorFlow", "scikit-learn", "NLP", "Pandas", "NumPy", "SQL", "Docker", "AWS", "Statistics"], ["train and deploy models", "improve our recommendations", "monitor models in production", "run offline evaluations"]],
  ["QA Engineer", "Engineering", ["Selenium", "Cypress", "Jest", "JavaScript", "Python", "Java", "CI/CD", "Jira", "Agile", "Git"], ["write automated tests", "own the release checklist", "reproduce customer bugs", "plan test coverage for new features"]],
  ["Product Designer", "Design", ["Figma", "User research", "Wireframing", "Prototyping", "Accessibility", "Photoshop", "Illustrator", "HTML", "CSS"], ["design new product flows", "run usability sessions", "keep our design system up to date", "present concepts to the team"]],
  ["Product Manager", "Product", ["Roadmapping", "Agile", "Scrum", "Jira", "Stakeholder management", "User research", "A/B testing", "SQL", "Project management"], ["decide what we build next", "write clear requirements", "talk to customers every week", "coordinate launches"]],
  ["Marketing Specialist", "Marketing", ["SEO", "Google Analytics", "Content writing", "Email marketing", "Social media", "HubSpot", "A/B testing", "Photoshop"], ["plan campaigns", "write for our blog", "grow our newsletter", "report on campaign results"]],
  ["Sales Representative", "Sales", ["Salesforce", "HubSpot", "Cold calling", "Account management", "Negotiation", "Excel"], ["find and qualify leads", "run product demos", "manage a regional pipeline", "renew existing contracts"]],
  ["Customer Support Specialist", "Support", ["Customer support", "Zendesk", "Onboarding", "Jira", "Excel", "Salesforce"], ["answer customer questions", "write help center articles", "escalate technical issues", "train new customers"]],
  ["HR Generalist", "People", ["Recruiting", "Onboarding", "Payroll", "Excel", "Project management", "Stakeholder management"], ["run hiring loops", "support managers", "keep employee records accurate", "improve our benefits program"]],
  ["Financial Analyst", "Finance", ["Excel", "Financial modeling", "SQL", "QuickBooks", "Bookkeeping", "Power BI", "Tableau"], ["build budgets and forecasts", "close the books each month", "explain spending to department leads", "prepare board materials"]],
];
const LEVELS = [["Junior", "0-2"], ["Associate", "1-3"], ["Mid-Level", "3-5"], ["Senior", "5-8"], ["Lead", "7-10"]];
const INDUSTRIES = ["healthcare", "online education", "banking", "e-commerce", "logistics", "video games", "insurance", "travel", "renewable energy", "government services", "real estate", "food delivery", "music streaming", "agriculture", "manufacturing", "nonprofit fundraising"];
const SIZES = ["a five-person startup", "a growing team of 60", "a 300-person company", "a large company with offices worldwide"];
const PLACES = ["Remote (US)", "Remote (Europe)", "Remote (worldwide)", "Remote (Canada)", "Remote (Latin America)"];
const NAMES = ["Alder", "Bright", "Cedar", "Delta", "Ember", "Forge", "Granite", "Harbor", "Iris", "Juniper", "Keystone", "Lumen", "Maple", "North"];
const ENDINGS = ["Labs", "Systems", "Works", "Group", "Health", "Digital", "Partners", "Studio"];

function makeRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeJobs(count, seed = 42) {
  const random = makeRandom(seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const pickMany = (list, n) => {
    const left = [...list];
    return Array.from({ length: n }, () => left.splice(Math.floor(random() * left.length), 1)[0]);
  };

  return Array.from({ length: count }, (_, i) => {
    const [role, category, roleSkills, duties] = pick(ROLES);
    const [level, years] = pick(LEVELS);
    const company = `${pick(NAMES)} ${pick(ENDINGS)}`;
    const required = pickMany(roleSkills, 4 + Math.floor(random() * 3));
    const title = `${level} ${role}`;
    const location = pick(PLACES);
    const [first, second] = pickMany(duties, 2);
    const text =
      `${title} at ${company}. We are ${pick(SIZES)} in ${pick(INDUSTRIES)}. ` +
      `You will ${first} and ${second}. ` +
      `Requirements: ${years} years of experience with ${required.join(", ")}. ${location}.`;
    return {
      id: `sample-${i}`,
      source: "sample",
      title,
      company,
      url: "",
      category,
      location,
      work_type: "remote",
      skills: findSkills(text),
      text,
    };
  });
}

module.exports = { makeJobs };
