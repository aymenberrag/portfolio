import { useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api";

export function useProjectsQuery() {
  return useQuery({ queryKey: ["public", "projects"], queryFn: api.getProjects });
}

export function useSkillsQuery() {
  return useQuery({ queryKey: ["public", "skills"], queryFn: api.getSkills });
}

export function useExperienceQuery() {
  return useQuery({ queryKey: ["public", "experience"], queryFn: api.getExperience });
}

export function useServicesQuery() {
  return useQuery({ queryKey: ["public", "services"], queryFn: api.getServices });
}

export function useSocialsQuery() {
  return useQuery({ queryKey: ["public", "socials"], queryFn: api.getSocials });
}

export function useProfileQuery() {
  return useQuery({ queryKey: ["public", "profile"], queryFn: api.getProfile });
}

export function useSiteSettingsQuery() {
  return useQuery({ queryKey: ["public", "settings"], queryFn: api.getSiteSettings });
}
