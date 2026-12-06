// Builds /explore/projects.json from the same Markdown collection as the
// Projects pages, so the explorer never needs its own copy of the content.
import { getCollection } from "astro:content";

export async function GET() {
  const projects = (await getCollection("projects"))
    .sort((a, b) => a.data.start.localeCompare(b.data.start))
    .map((project) => ({
      id: project.id,
      title: project.data.title,
      summary: project.data.summary,
      kind: project.data.kind,
      tags: project.data.tags,
      url: `/projects/${project.id}/`
    }));

  return new Response(JSON.stringify(projects, null, 2), {
    headers: { "Content-Type": "application/json" }
  });
}
