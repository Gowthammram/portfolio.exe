export type SectionKey =
  | "home"
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "education"
  | "achievements"
  | "contact";

export interface SectionConfig {
  id: SectionKey;
  label: string;
  visible: boolean;
  order: number;
}

export interface ProfileData {
  fullName: string;
  brandName: string;
  headline: string;
  institution: string;
  shortIntro: string;
  focusDomains: string[];
  portraitImageUrl: string | null;
}

export interface AboutBlock {
  id: string;
  title: string;
  content: string;
}

export interface SkillGroup {
  id: string;
  category:
    | "Programming Languages"
    | "AI & ML Technologies"
    | "Development Tools"
    | "Other Technical Skills";
  summary: string;
  skills: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  imageUrl: string | null;
  githubUrl: string | null;
  liveDemoUrl: string | null;
  status: string;
  isPlaceholder?: boolean;
}

export interface ExperienceItem {
  id: string;
  type: "Internship" | "Hackathon" | "Technical Activity" | "Practical Experience";
  title: string;
  organization: string;
  period: string;
  description: string;
  isPlaceholder?: boolean;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  details: string;
  highlights: string[];
}

export interface AchievementItem {
  id: string;
  category: "Certificate" | "Award" | "Milestone";
  title: string;
  issuer: string;
  date: string;
  description: string;
  credentialUrl: string | null;
  isPlaceholder?: boolean;
}

export interface SocialLinkItem {
  id: string;
  platform: "Email" | "GitHub" | "LinkedIn" | "Website" | "Other";
  label: string;
  value: string;
  href: string | null;
  isPlaceholder?: boolean;
}

export interface PortfolioContent {
  sections: SectionConfig[];
  profile: ProfileData;
  about: AboutBlock[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  achievements: AchievementItem[];
  contacts: SocialLinkItem[];
}
