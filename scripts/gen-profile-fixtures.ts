import { mkdirSync, writeFileSync } from "node:fs";
const P = [
  ["backend-engineer", "Arjun Mehta\nBackend Engineer\nSkills\nPython, Java, Go, REST APIs, distributed systems, PostgreSQL\nExperience\nBackend Engineer at a SaaS company building APIs\nProjects\nRate limiter service in Go\nInterests\nDeveloper tools and backend infrastructure"],
  ["ml-engineer", "Priya Nair\nMachine Learning Engineer\nSkills\nPython, PyTorch, computer vision, NLP, model evaluation\nExperience\nML Engineer building vision models\nProjects\nImage classification with PyTorch\nInterests\nAI research and healthtech"],
  ["data-engineer", "Rohan Shah\nData Engineer\nSkills\nSQL, Python, ETL, Spark, analytics\nExperience\nData Engineer building ETL pipelines\nProjects\nSpark analytics pipeline\nInterests\nData platforms"],
  ["fullstack-developer", "Sana Iqbal\nFull-Stack Developer\nSkills\nReact, TypeScript, Node.js, Next.js\nExperience\nFull-stack developer\nProjects\nNext.js dashboard with React\nInterests\nDeveloper tools and SaaS"],
  ["product-designer", "Kavya Reddy\nProduct Designer\nSkills\nFigma, UX research, prototyping\nExperience\nProduct Designer\nProjects\nMobile app prototype in Figma\nInterests\nConsumer products"],
  ["product-manager", "Vikram Joshi\nProduct Manager\nSkills\nProduct analytics, roadmaps, experimentation\nExperience\nProduct Manager\nProjects\nA/B testing roadmap\nInterests\nSaaS products"],
  ["fintech-candidate", "Neha Gupta\nFintech Engineer\nSkills\nPayments, fraud detection, risk systems, Java, SQL\nExperience\nEngineer on payments platform\nProjects\nFraud detection rules engine\nInterests\nFintech and payments"],
  ["healthtech-candidate", "Aditi Rao\nHealthtech ML Engineer\nSkills\nPython, PyTorch, computer vision, medical imaging\nExperience\nML engineer for healthcare workflows\nProjects\nMedical imaging analysis model\nInterests\nHealthtech and medical imaging"],
  ["hardware-engineer", "Karan Malhotra\nHardware Engineer\nSkills\nC++, embedded systems, IoT, electronics\nExperience\nEmbedded engineer\nProjects\nIoT sensor device in C++\nInterests\nHardware and IoT"],
  ["cybersecurity-candidate", "Farhan Ali\nSecurity Engineer\nSkills\nLinux, network security, cloud security\nExperience\nSecurity engineer\nProjects\nNetwork intrusion detection on Linux\nInterests\nCybersecurity"],
  ["operations-candidate", "Meera Pillai\nOperations Analyst\nSkills\nSupply chain, logistics, operations research, SQL\nExperience\nOperations analyst\nProjects\nLogistics optimisation model\nInterests\nSupply chain"],
  ["growth-candidate", "Nikhil Verma\nGrowth Marketer\nSkills\nSEO, content, CRM, GTM, marketing analytics\nExperience\nGrowth marketer\nProjects\nSEO content engine\nInterests\nConsumer growth"],
  ["sparse-cv", "Alex Doe\nLooking for work."],
  ["generic-profile", "Sam Patel\nTeam player. Good communication. Microsoft Office."],
  ["conflicting-profile", "Jordan Lee\nSkills\nPython\nExperience\nChef at a restaurant 2015\nEducation\nBSc Physics 2020\nSkills\nFigm, Pythn (spelling as in source)"],
] as const;
mkdirSync("tests/fixtures/profiles", { recursive: true });
const expectations: Record<string, { skills: string[]; signals: string[] }> = {
  "backend-engineer": { skills: ["python", "java", "go", "postgresql"], signals: ["developer-tools", "saas"] },
  "ml-engineer": { skills: ["python", "pytorch", "computer vision", "nlp"], signals: ["ai", "healthtech"] },
  "data-engineer": { skills: ["sql", "python", "etl", "spark"], signals: ["analytics"] },
  "fullstack-developer": { skills: ["react", "typescript", "node.js", "next.js"], signals: ["developer-tools", "saas"] },
  "product-designer": { skills: ["figma"], signals: ["consumer"] },
  "product-manager": { skills: [], signals: ["saas"] },
  "fintech-candidate": { skills: ["java", "sql"], signals: ["fintech"] },
  "healthtech-candidate": { skills: ["python", "pytorch", "computer vision"], signals: ["healthtech"] },
  "hardware-engineer": { skills: ["c++"], signals: ["iot"] },
  "cybersecurity-candidate": { skills: ["linux"], signals: ["security"] },
  "operations-candidate": { skills: ["sql"], signals: ["logistics"] },
  "growth-candidate": { skills: [], signals: ["consumer"] },
  "sparse-cv": { skills: [], signals: [] },
  "generic-profile": { skills: [], signals: [] },
  "conflicting-profile": { skills: ["python"], signals: [] },
};
for (const [id, text] of P) writeFileSync(`tests/fixtures/profiles/${id}.txt`, `${text}\n`);
writeFileSync("tests/fixtures/profiles/expectations.json", `${JSON.stringify(expectations, null, 2)}\n`);
writeFileSync("tests/fixtures/profiles/golden.json", `${JSON.stringify({ note: "Manually reviewed relevance against the original 30-startup dataset. Only obvious industry fits labelled; unlabelled is not irrelevant.", relevance: { "fullstack-developer": ["postman", "hasura"], "fintech-candidate": ["phonepe", "zerodha", "cashfree-payments"], "healthtech-candidate": ["practo", "innovaccer"], "ml-engineer": ["sarvam-ai", "yellow-ai"], "backend-engineer": ["postman", "hasura", "chargebee"] } }, null, 2)}\n`);
console.log(`Wrote ${P.length} fixtures`);
