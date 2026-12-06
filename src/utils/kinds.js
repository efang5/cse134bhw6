// The project groups on /projects/, in the order they appear. Each entry's
// `kind` front-matter field (checked in src/content.config.mjs) picks its group.
export const KINDS = [
  { kind: "internship", heading: "Internship projects", label: "Internship project" },
  { kind: "course", heading: "Course projects", label: "Course project" },
  { kind: "personal", heading: "Personal projects", label: "Personal project" }
];

export function kindLabel(kind) {
  return KINDS.find((group) => group.kind === kind).label;
}
