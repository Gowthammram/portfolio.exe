import type { PortfolioContent } from "@/types/portfolio";

/**
 * Default baseline content for GOWTHAM.EXE before Supabase CMS connection (M6–M8).
 * Strictly avoids fabricated experience, invented achievements, or fake project statuses.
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
      id: "foodbridge-ai",
      name: "FoodBridge AI",
      description:
        "Project placeholder for FoodBridge AI. Details, technologies, screenshots, repository link, live demo link, and verified status can be updated directly through the Admin Dashboard.",
      technologies: ["AI / ML", "Editable Stack"],
      imageUrl: null,
      githubUrl: null,
      liveDemoUrl: null,
      status: "Placeholder // Configurable",
      isPlaceholder: true,
    },
    {
      id: "amulya-companion",
      name: "Amulya Companion",
      description:
        "Project placeholder for Amulya Companion (amulya-companion). Add project summary, technology tags, preview image, GitHub URL, live URL, and current status via the Admin Dashboard.",
      technologies: ["Software / AI", "Editable Stack"],
      imageUrl: null,
      githubUrl: null,
      liveDemoUrl: null,
      status: "Placeholder // Configurable",
      isPlaceholder: true,
    },
  ],
  experience: [
    {
      id: "exp-placeholder-1",
      type: "Practical Experience",
      title: "Student Engineering & Project Exploration",
      organization: "Independent & Academic Learning (RRCE)",
      period: "Ongoing",
      description:
        "Hands-on learning through academic labs, self-directed software projects, and foundational AI/ML experimentation. Internships, hackathons, and technical activities can be added directly from the Admin Dashboard.",
      isPlaceholder: true,
    },
  ],
  education: [
    {
      id: "edu-rrce",
      degree: "B.E. Artificial Intelligence and Machine Learning",
      institution: "Rajarajeswari College of Engineering (RRCE)",
      period: "Editable Timeline // Configure in Admin",
      details:
        "Undergraduate engineering program focused on Artificial Intelligence, Machine Learning, algorithms, data structures, and software engineering fundamentals.",
      highlights: [
        "Artificial Intelligence & Machine Learning Track",
        "Core Computer Science & Programming Foundations",
        "All coursework, semester dates & scores editable via Admin CMS",
      ],
    },
  ],
  achievements: [
    {
      id: "ach-placeholder-1",
      category: "Milestone",
      title: "Certificates, Awards & Milestones",
      issuer: "Configurable via Admin Dashboard",
      date: "Editable",
      description:
        "Space reserved for verified certificates, hackathon recognitions, competition awards, and technical milestones as you earn and publish them.",
      credentialUrl: null,
      isPlaceholder: true,
    },
  ],
  contacts: [
    {
      id: "contact-email",
      platform: "Email",
      label: "Email Address",
      value: "Configure email in Admin Dashboard",
      href: null,
      isPlaceholder: true,
    },
    {
      id: "contact-github",
      platform: "GitHub",
      label: "GitHub Profile",
      value: "Configure GitHub URL in Admin Dashboard",
      href: null,
      isPlaceholder: true,
    },
    {
      id: "contact-linkedin",
      platform: "LinkedIn",
      label: "LinkedIn Profile",
      value: "Configure LinkedIn URL in Admin Dashboard",
      href: null,
      isPlaceholder: true,
    },
    {
      id: "contact-other",
      platform: "Other",
      label: "Additional Social Profile",
      value: "Optional profile configurable in Admin Dashboard",
      href: null,
      isPlaceholder: true,
    },
  ],
};
