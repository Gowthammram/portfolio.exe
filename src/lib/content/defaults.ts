import type { PortfolioContent } from "@/types/portfolio";

/**
 * Default baseline portfolio content used when Supabase isn't connected yet.
 */
export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = {
  sections: [
    { id: "home", label: "Home", visible: true, order: 1 },
    { id: "about", label: "About", visible: true, order: 2 },
    { id: "skills", label: "Skills", visible: true, order: 3 },
    { id: "projects", label: "Projects", visible: true, order: 4 },
    { id: "experience", label: "Experience", visible: true, order: 5 },
    { id: "education", label: "Education", visible: true, order: 6 },
    { id: "achievements", label: "Achievements", visible: true, order: 7 },
    { id: "contact", label: "Contact", visible: true, order: 8 },
  ],
  profile: {
    fullName: "Gowtham Gowda R.",
    brandName: "GOWTHAM.EXE",
    headline: "B.E. Artificial Intelligence & Machine Learning",
    institution: "Rajarajeswari College of Engineering (RRCE)",
    shortIntro:
      "Engineering student at Rajarajeswari College of Engineering (RRCE) exploring Artificial Intelligence, Machine Learning, and practical software development — learning by building real, maintainable systems from the ground up.",
    focusDomains: [
      "Artificial Intelligence",
      "Machine Learning",
      "Software Development",
    ],
    portraitImageUrl: null,
  },
  about: [
    {
      id: "education-bg",
      title: "Educational Background",
      content:
        "Pursuing a Bachelor of Engineering (B.E.) in Artificial Intelligence and Machine Learning at Rajarajeswari College of Engineering (RRCE), building core foundations in computer science, mathematics, and data-driven systems.",
    },
    {
      id: "interests",
      title: "Interests",
      content:
        "Passionate about understanding how machine learning models work under the hood, designing clean interactive software interfaces, and building tools that solve practical everyday problems.",
    },
    {
      id: "learning-journey",
      title: "Learning Journey",
      content:
        "Currently growing step by step from beginner programming fundamentals into full-stack web engineering and applied AI/ML workflows through hands-on experimentation and project building.",
    },
    {
      id: "career-direction",
      title: "Career Direction",
      content:
        "Aiming to grow into a thoughtful AI/ML and software developer capable of bridging machine learning research concepts with reliable, user-friendly production software.",
    },
  ],
  skills: [
    {
      id: "languages",
      category: "Programming Languages",
      summary:
        "Core languages used for academic coursework, AI/ML scripting, and web application development.",
      skills: ["Python", "TypeScript", "JavaScript", "C / Fundamentals", "SQL"],
    },
    {
      id: "ai-ml",
      category: "AI & ML Technologies",
      summary:
        "Foundational Artificial Intelligence and Machine Learning concepts and workflows being explored.",
      skills: [
        "Machine Learning Foundations",
        "Data Preprocessing",
        "NumPy / Pandas",
        "Supervised Learning Concepts",
      ],
    },
    {
      id: "dev-tools",
      category: "Development Tools",
      summary:
        "Daily engineering tools for version control, editing, UI styling, and application structure.",
      skills: [
        "Next.js",
        "React",
        "Tailwind CSS",
        "Git & GitHub",
        "VS Code",
      ],
    },
    {
      id: "other-tech",
      category: "Other Technical Skills",
      summary:
        "Supporting engineering practices for building responsive, accessible, and structured systems.",
      skills: [
        "HTML5 Canvas",
        "Responsive Web Design",
        "REST API Basics",
        "Database Modeling",
      ],
    },
  ],
  projects: [
    {
      id: "shareaplate",
      name: "ShareAplate",
      description:
        "A food-sharing and surplus redistribution platform focused on connecting donors with communities efficiently.",
      technologies: ["Python", "Next.js", "AI / ML"],
      imageUrl: null,
      githubUrl: null,
      liveDemoUrl: null,
      status: "In Progress",
      isPlaceholder: true,
    },
    {
      id: "amulya-companion",
      name: "Amulya Companion",
      description:
        "An AI-assisted companion application focused on practical guidance, accessibility, and helpful everyday workflows.",
      technologies: ["Python", "TypeScript", "AI"],
      imageUrl: null,
      githubUrl: null,
      liveDemoUrl: null,
      status: "In Progress",
      isPlaceholder: true,
    },
  ],
  experience: [
    {
      id: "exp-placeholder-1",
      type: "Practical Experience",
      title: "Student Engineering & Project Development",
      organization: "Rajarajeswari College of Engineering (RRCE)",
      period: "Ongoing",
      description:
        "Hands-on coursework, self-directed full-stack web projects, and applied AI/ML experimentation.",
      isPlaceholder: true,
    },
  ],
  education: [
    {
      id: "edu-rrce",
      degree: "B.E. Artificial Intelligence and Machine Learning",
      institution: "Rajarajeswari College of Engineering (RRCE)",
      period: "Undergraduate",
      details:
        "Undergraduate engineering program focused on Artificial Intelligence, Machine Learning, algorithms, data structures, and software engineering fundamentals.",
      highlights: [
        "Artificial Intelligence & Machine Learning Track",
        "Core Computer Science & Programming Foundations",
      ],
    },
  ],
  achievements: [
    {
      id: "ach-placeholder-1",
      category: "Milestone",
      title: "Academic & Technical Milestones",
      issuer: "RRCE & Independent Study",
      date: "Ongoing",
      description:
        "Building foundational engineering projects across full-stack web development and applied machine learning.",
      credentialUrl: null,
      isPlaceholder: true,
    },
  ],
  contacts: [
    {
      id: "contact-email",
      platform: "Email",
      label: "Email",
      value: "Contact via email",
      href: null,
      isPlaceholder: true,
    },
    {
      id: "contact-github",
      platform: "GitHub",
      label: "GitHub",
      value: "GitHub Profile",
      href: null,
      isPlaceholder: true,
    },
    {
      id: "contact-linkedin",
      platform: "LinkedIn",
      label: "LinkedIn",
      value: "LinkedIn Profile",
      href: null,
      isPlaceholder: true,
    },
    {
      id: "contact-other",
      platform: "Other",
      label: "Website",
      value: "Additional Profile",
      href: null,
      isPlaceholder: true,
    },
  ],
};
