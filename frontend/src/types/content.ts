export type ProjectCategory = "full-stack" | "ai" | "backend" | "frontend";

export type Project = {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: ProjectCategory;
  year: number | null;
  technologies: string[];
  features: string[];
  images: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  featured: boolean;
  priority: number;
};

export type SkillCategory = "frontend" | "backend" | "data" | "ai" | "security" | "infrastructure";
export type SkillLevel = "learning" | "proficient" | "advanced";

export type Skill = {
  id: number;
  name: string;
  category: SkillCategory;
  iconKey: string | null;
  level: SkillLevel;
};

export type Experience = {
  id: number;
  company: string;
  position: string;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
  technologies: string[];
};

export type Education = {
  id: number;
  institution: string;
  degree: string | null;
  fieldOfStudy: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
};

export type Service = {
  id: number;
  title: string;
  description: string;
  iconKey: string | null;
};

export type SocialPlatform = "github" | "linkedin" | "email" | "x" | "instagram" | "other";

export type SocialLink = {
  id: number;
  platform: SocialPlatform;
  label: string;
  url: string;
};

export type Profile = {
  name: string;
  title: string;
  introduction: string;
  about: string;
  profileImageUrl: string | null;
  location: string | null;
  email: string | null;
  resumeUrl: string | null;
  availability: string | null;
};

export type ContactMessageSummary = {
  id: number;
  name: string;
  email: string;
  subject: string;
  preview: string;
  createdAt: string;
  isRead: boolean;
  isReplied: boolean;
  isArchived: boolean;
};

export type ContactMessageDetail = {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  isReplied: boolean;
  repliedAt: string | null;
  isArchived: boolean;
};

export type ContactMessagesPage = {
  items: ContactMessageSummary[];
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
  unreadCount: number;
};

export type SiteSettings = {
  siteTitle: string;
  siteDescription: string;
  contactFormEnabled: boolean;
  aiAssistantEnabled: boolean;
};
