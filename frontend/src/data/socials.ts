export type Social = {
  id: string;
  label: string;
  url: string;
  handle: string;
};

export const socials: Social[] = [
  {
    id: "github",
    label: "GitHub",
    url: "https://github.com/aymenberrag",
    handle: "@aymenberrag",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/aymenberrag",
    handle: "in/aymenberrag",
  },
  {
    id: "email",
    label: "Email",
    url: "mailto:contact@aymenberrag.dev",
    handle: "contact@aymenberrag.dev",
  },
];
