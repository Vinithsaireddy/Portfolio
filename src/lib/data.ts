// All portfolio content is sourced from the frontend report.
// No invented metrics, clients, links or quotes.

export const CONTACT_EMAIL = "gvinith2005@gmail.com";

export const NAV_LINKS = [
  { label: "Work", href: "#work" },
  { label: "How I build", href: "#process" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Learning", href: "#learning" },
  { label: "Contact", href: "#contact" },
] as const;

export const FILTERS = ["All", "Frontend", "Fullstack", "Mobile", "AI/ML"] as const;
export type ProjectFilter = (typeof FILTERS)[number];

export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  outcome: string;
  tech: string[];
  flow: string[];
  github: string | null;
  link: string | null;
  screenshots: string[];
  filter: ProjectFilter[];
  caseStudyHref?: string;
}

export const PROJECTS: Project[] = [
  {
    id: "shopchipzo",
    title: "ShopChipzo",
    category: "E-Commerce Platform",
    description:
      "E-commerce platform with WhatsApp-native checkout — handles cart, payments, and order tracking for 90-minute electronic component delivery.",
    outcome: "Live on Vercel · WhatsApp API integrated · Full vendor dashboard",
    tech: ["React", "Node.js", "MongoDB", "Cloudflare R2", "WhatsApp API"],
    flow: [
      "Frontend (React)",
      "Node.js API",
      "MongoDB",
      "Cloudflare R2",
      "WhatsApp",
    ],
    github: null,
    link: "https://chipzo-frontend.vercel.app",
    screenshots: [
      "/projects/chipzo-1.png",
      "/projects/chipzo-2.png",
      "/projects/chipzo-3.png",
    ],
    filter: ["Frontend", "Fullstack"],
  },
  {
    id: "keliri-app",
    title: "Keliri",
    category: "Cross-Platform Application",
    description:
      "Shipped a geo-targeted ad platform in 6 weeks — React Native mobile app + full admin portal, live in Bengaluru with real publisher accounts.",
    outcome:
      "Built during internship at Vinidra Softtech · Deployed to AWS EC2 · S3 media storage",
    tech: ["React Native", "Next.js", "AWS EC2", "Amazon S3", "Spring Boot"],
    flow: [
      "React Native",
      "Next.js API",
      "Spring Boot",
      "AWS EC2",
      "Amazon S3",
    ],
    github: null,
    link: null,
    screenshots: [
      "/projects/keliri-1.jpeg",
      "/projects/keliri-2.jpeg",
      "/projects/keliri-3.jpeg",
    ],
    filter: ["Mobile", "Fullstack"],
    caseStudyHref: "#keliri",
  },
  {
    id: "forensic",
    title: "Forensic Analyzer",
    category: "Hackathon Project",
    description:
      "Media authenticity detection tool built at a hackathon — verifies images and videos using deep learning and computer vision in real time.",
    outcome:
      "Built in 24 hrs at hackathon · Deep learning pipeline · OpenCV feature extraction",
    tech: ["Next.js", "Node.js", "Deep Learning", "OpenCV"],
    flow: [
      "Media Input",
      "Feature Extraction",
      "Deep Learning Analysis",
      "Forensics Report",
    ],
    github: null,
    link: null,
    screenshots: [
      "/projects/forensic-1.jpeg",
      "/projects/forensic-2.jpeg",
      "/projects/forensic-3.jpeg",
    ],
    filter: ["AI/ML", "Fullstack"],
  },
  {
    id: "leaf-disease",
    title: "Leaf Disease Detection",
    category: "Deep Learning & AI",
    description:
      "Two-stage deep learning pipeline (YOLOv8 + DenseNet121 + EfficientNet-B0 ensemble) achieving 98% classification accuracy on the PlantVillage dataset.",
    outcome:
      "98% accuracy · Published on Hugging Face Spaces · PlantVillage dataset",
    tech: ["TensorFlow", "YOLOv8", "DenseNet121", "OpenCV", "Python"],
    flow: [
      "Dataset",
      "YOLOv8 (ROI)",
      "Ensemble Model",
      "Hugging Face Space",
    ],
    github: null,
    link: null,
    screenshots: [], // No real screenshots in the report — pipeline SVG is drawn instead.
    filter: ["AI/ML"],
  },
  {
    id: "docquery",
    title: "DocQuery — PDF Analyzer",
    category: "Generative AI",
    description:
      "Chat with any PDF using RAG architecture — upload a document and get instant, cited answers via a clean chat interface powered by OpenAI.",
    outcome: "RAG pipeline · OpenAI API · Vector DB retrieval · Full chat UI",
    tech: ["LangChain", "RAG", "OpenAI API", "Python", "Next.js"],
    flow: [
      "PDF Upload",
      "Text Extraction",
      "Vector DB",
      "LLM Query",
      "Chat Interface",
    ],
    github: null,
    link: null,
    screenshots: [], // No real screenshots in the report — pipeline SVG is drawn instead.
    filter: ["AI/ML", "Frontend"],
  },
  {
    id: "heart-disease",
    title: "Heart Disease Prediction",
    category: "Machine Learning",
    description:
      "ML model for early detection of heart disease using clinical parameters — trained on patient health data with Scikit-learn pipelines.",
    outcome:
      "Early detection model · Clinical parameter analysis · Scikit-learn pipeline",
    tech: ["Python", "Scikit-learn", "Pandas", "Machine Learning"],
    flow: ["Patient Data", "Preprocessing", "ML Model", "Prediction"],
    github: "https://github.com/Vinithsaireddy/Al-Heart-Disease-Prediction",
    link: null,
    screenshots: [], // No real screenshots in the report — pipeline SVG is drawn instead.
    filter: ["AI/ML"],
  },
];

// DRAFT COPY — FOR APPROVAL (A7): one sentence per step, no invented metrics.
export const PROCESS_STEPS = [
  {
    title: "Discovery",
    sentence:
      "I clarify the problem, the users, and what the product needs to do before writing code.",
  },
  {
    title: "Research",
    sentence:
      "I check the constraints, choose the stack, and map how data moves through the system.",
  },
  {
    title: "Design",
    sentence:
      "I sketch the screens and the API contract together so the interface and the server agree.",
  },
  {
    title: "Development",
    sentence:
      "I build the mobile or web client, the API, and the storage layer as one working path.",
  },
  {
    title: "Testing",
    sentence:
      "I verify the flows end to end, including role-based access and error cases.",
  },
  {
    title: "Deployment",
    sentence:
      "I ship the app and backend to production infrastructure such as AWS EC2, S3, or Vercel.",
  },
  {
    title: "Optimization",
    sentence:
      "I tighten queries, assets, and flows based on how the product behaves once it is live.",
  },
] as const;

export interface SkillLayer {
  title: string;
  skills: string[];
}

export const SKILL_LAYERS: SkillLayer[] = [
  {
    title: "Interface",
    skills: [
      "React",
      "React Native",
      "Next.js",
      "Tailwind CSS",
      "JavaScript",
      "TypeScript",
    ],
  },
  {
    title: "API",
    skills: [
      "Node.js",
      "Express.js",
      "Spring Boot",
      "REST APIs",
      "WhatsApp API",
      "Java",
    ],
  },
  {
    title: "Data",
    skills: [
      "MongoDB",
      "Firebase",
      "SQL",
      "PostgreSQL",
      "Cloudflare R2",
      "Pandas",
    ],
  },
  {
    title: "Infrastructure",
    skills: ["AWS EC2", "Amazon S3", "Docker", "Git", "GitHub"],
  },
  {
    title: "AI",
    skills: [
      "TensorFlow",
      "YOLOv8",
      "DenseNet121",
      "Deep Learning",
      "OpenCV",
      "LangChain",
      "RAG",
      "OpenAI API",
      "Scikit-learn",
      "Python",
      "Machine Learning",
    ],
  },
];

// DRAFT TRIM — FOR APPROVAL (B6): repeated hero/project sentences removed, facts kept.
export const TIMELINE = [
  {
    badge: "Internship",
    title: "App Developer & Full Stack Intern",
    location: "Vinidra Softtech",
    date: "Mar 2025 – Apr 2025",
    description:
      "Built and deployed the admin side with role-based access control (Super Admin & Admin tiers), AWS EC2 and S3 media storage, serving live publishers in Bengaluru.",
    highlights: [
      "React Native",
      "Next.js",
      "Spring Boot",
      "AWS EC2",
      "Amazon S3",
    ],
  },
  {
    badge: "Education",
    title: "B.E. in Computer Science",
    location: "Bangalore Institute of Technology",
    date: "2023 – 2027",
    description:
      "CGPA: 8.2 / 10. Focus on deep learning, mobile app development, and modern web architectures.",
    highlights: [
      "Deep Learning",
      "Mobile Dev",
      "Web Architecture",
      "CGPA 8.2",
    ],
  },
  {
    badge: "Education",
    title: "Pre-University Science",
    location: "Vidyaniketan PU Science College",
    date: "2021 – 2023",
    description:
      "Completed with 82.6%. Developed foundational interest in programming and engineering.",
    highlights: ["82.6%"],
  },
] as const;

export const LEARNING = [
  {
    topic: "System Design",
    detail: "Distributed systems, CAP theorem, load balancing, caching patterns",
  },
  {
    topic: "Kubernetes & DevOps",
    detail: "Container orchestration, CI/CD pipelines, Helm charts, monitoring",
  },
  {
    topic: "DSA & Competitive Programming",
    detail:
      "LeetCode grind — graphs, DP, trees · Building problem-solving intuition",
  },
  {
    topic: "Advanced AI / LLM Engineering",
    detail: "Fine-tuning, RAG pipelines, agents, prompt engineering at scale",
  },
] as const;

export const SOCIALS = [
  { name: "Email", handle: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  {
    name: "LinkedIn",
    handle: "vinith-g-523104302",
    href: "https://www.linkedin.com/in/vinith-g-523104302/",
  },
  {
    name: "GitHub",
    handle: "Vinithsaireddy",
    href: "https://github.com/Vinithsaireddy",
  },
  { name: "Resume", handle: "Download PDF", href: "/vini_resume.pdf" },
] as const;

export function projectsForSkill(skill: string): Project[] {
  return PROJECTS.filter((project) => project.tech.includes(skill));
}

export const STAGE_COLORS: Record<string, string> = {
  "keliri-app": "#FF7A1A",
  shopchipzo: "#4FE0B0",
  forensic: "#5CC8FF",
  "leaf-disease": "#9BE15D",
  docquery: "#B7A1FF",
  "heart-disease": "#FF6B7A",
};

export interface SceneContent {
  id: string;
  anchor: string;
  sentence: string;
  facts: [string, string, string];
}

export const SCENES: SceneContent[] = [
  {
    id: "keliri-app",
    anchor: "scene-keliri",
    sentence: "Geo-targeted ads, from a tap in Bengaluru to S3.",
    facts: [
      "Built in 6 weeks",
      "Mobile app and admin portal",
      "Live in Bengaluru",
    ],
  },
  {
    id: "shopchipzo",
    anchor: "scene-shopchipzo",
    sentence: "WhatsApp-native checkout for electronic components.",
    facts: [
      "90-minute component delivery",
      "Full vendor dashboard",
      "Live on Vercel",
    ],
  },
  {
    id: "forensic",
    anchor: "scene-forensic",
    sentence: "Media authenticity detection with deep learning.",
    facts: [
      "Built in 24 hrs at a hackathon",
      "Deep learning pipeline",
      "OpenCV feature extraction",
    ],
  },
  {
    id: "leaf-disease",
    anchor: "scene-leaf",
    sentence: "Two-stage plant disease detection pipeline.",
    facts: [
      "98% classification accuracy",
      "YOLOv8 + DenseNet121 + EfficientNet-B0",
      "PlantVillage dataset",
    ],
  },
  {
    id: "docquery",
    anchor: "scene-docquery",
    sentence: "Chat with any PDF using retrieval-augmented generation.",
    facts: ["RAG pipeline", "OpenAI API", "Full chat UI"],
  },
  {
    id: "heart-disease",
    anchor: "scene-heart",
    sentence: "Early detection model from clinical parameters.",
    facts: [
      "Clinical parameter analysis",
      "Scikit-learn pipeline",
      "A learning project, not a medical tool",
    ],
  },
];
