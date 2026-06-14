export type ProjectSummary = {
  name: string;
  description: string;
  stats: string[];
};

export const projects: ProjectSummary[] = [
  {
    name: "Dissertation Chapter 2",
    description: "Methods framing, advisor feedback, and draft revision.",
    stats: ["5 tasks", "1 meeting", "2 journal notes"],
  },
  {
    name: "Conference Abstract",
    description: "Short-term submission with linked deadline and review checklist.",
    stats: ["3 tasks", "deadline in 12 days", "1 goal"],
  },
  {
    name: "Work-Life Reset",
    description: "A personal project for sleep, exercise, and sustainable routines.",
    stats: ["4 habits", "2 goals", "3 reflections"],
  },
];
