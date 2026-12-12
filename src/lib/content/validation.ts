import { z } from "zod";

const optionalHttpUrl = z
  .string()
  .trim()
  .url("Must be a valid http(s) URL")
  .refine((val) => val.startsWith("http://") || val.startsWith("https://"), {
    message: "URL must start with http:// or https://",
  })
  .nullable();

const optionalContactHref = z
  .string()
  .trim()
  .refine(
    (val) =>
      val.startsWith("http://") ||
      val.startsWith("https://") ||
      val.startsWith("mailto:"),
    { message: "Link must start with https://, http://, or mailto:" }
  )
  .nullable();

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid administrator email"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid administrator email"),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password must be at most 128 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  fullName: z.string().trim().min(1).max(120),
  brandName: z.string().trim().min(1).max(60),
  headline: z.string().trim().min(1).max(160),
  institution: z.string().trim().min(1).max(180),
  shortIntro: z.string().trim().min(1).max(1200),
  focusDomains: z.array(z.string().trim().min(1).max(60)).max(12),
  portraitImageUrl: optionalHttpUrl,
});

export const projectSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(140),
  description: z.string().trim().min(1).max(2000),
  technologies: z.array(z.string().trim().min(1).max(50)).max(20),
  imageUrl: optionalHttpUrl,
  githubUrl: optionalHttpUrl,
  liveDemoUrl: optionalHttpUrl,
  status: z.string().trim().min(1).max(60),
  isPlaceholder: z.boolean().optional(),
});

export const skillGroupSchema = z.object({
  id: z.string().trim().min(1).max(80),
  category: z.enum([
    "Programming Languages",
    "AI & ML Technologies",
    "Development Tools",
    "Other Technical Skills",
  ]),
  summary: z.string().trim().max(400),
  skills: z.array(z.string().trim().min(1).max(80)).max(40),
});

export const experienceSchema = z.object({
  id: z.string().trim().min(1).max(80),
  type: z.enum([
    "Internship",
    "Hackathon",
    "Technical Activity",
    "Practical Experience",
  ]),
  title: z.string().trim().min(1).max(160),
  organization: z.string().trim().min(1).max(160),
  period: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(1500),
  isPlaceholder: z.boolean().optional(),
});

export const educationSchema = z.object({
  id: z.string().trim().min(1).max(80),
  degree: z.string().trim().min(1).max(180),
  institution: z.string().trim().min(1).max(200),
  period: z.string().trim().min(1).max(100),
  details: z.string().trim().min(1).max(1500),
  highlights: z.array(z.string().trim().min(1).max(180)).max(12),
});

export const achievementSchema = z.object({
  id: z.string().trim().min(1).max(80),
  category: z.enum(["Certificate", "Award", "Milestone"]),
  title: z.string().trim().min(1).max(180),
  issuer: z.string().trim().min(1).max(160),
  date: z.string().trim().min(1).max(60),
  description: z.string().trim().min(1).max(1200),
  credentialUrl: optionalHttpUrl,
  isPlaceholder: z.boolean().optional(),
});

export const socialLinkSchema = z.object({
  id: z.string().trim().min(1).max(80),
  platform: z.enum(["Email", "GitHub", "LinkedIn", "Website", "Other"]),
  label: z.string().trim().min(1).max(100),
  value: z.string().trim().min(1).max(200),
  href: optionalContactHref,
  isPlaceholder: z.boolean().optional(),
});

export const aboutBlockSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(120),
  content: z.string().trim().min(1).max(1500),
});

export const sectionConfigSchema = z.object({
  id: z.enum([
    "home",
    "about",
    "skills",
    "projects",
    "experience",
    "education",
    "achievements",
    "contact",
  ]),
  label: z.string().trim().min(1).max(60),
  visible: z.boolean(),
  order: z.number().int().min(1).max(20),
});

export const themeConfigSchema = z.object({
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  sectionSpacing: z.string().min(2).max(20),
  fontPreset: z.enum(["space-grotesk", "inter", "jetbrains-mono"]).default("space-grotesk"),
  navStyle: z.enum(["glass", "solid", "minimal"]).default("glass"),
  containerWidth: z.enum(["compact", "standard", "wide"]).default("standard"),
  gridOpacity: z.number().min(0).max(1).default(0.6),
});

export const animationConfigSchema = z.object({
  enabled: z.boolean(),
  intensity: z.number().min(0.25).max(1.5),
  speed: z.number().min(0.5).max(2),
  particleDensity: z.enum(["low", "medium", "high"]),
  features: z.object({
    scrollReveals: z.boolean(),
    particles: z.boolean(),
    cursorGlow: z.boolean(),
    floatingElements: z.boolean(),
    parallax: z.boolean(),
    fluidGradients: z.boolean(),
  }),
});

export const portfolioDraftPayloadSchema = z.object({
  content: z.object({
    sections: z.array(sectionConfigSchema).min(1).max(12),
    profile: profileSchema,
    about: z.array(aboutBlockSchema).max(12),
    skills: z.array(skillGroupSchema).max(12),
    projects: z.array(projectSchema).max(30),
    experience: z.array(experienceSchema).max(30),
    education: z.array(educationSchema).max(15),
    achievements: z.array(achievementSchema).max(30),
    contacts: z.array(socialLinkSchema).max(20),
  }),
  theme: themeConfigSchema.optional(),
  animation: animationConfigSchema.optional(),
});
