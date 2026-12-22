import type { APIRoute, GetStaticPaths } from "astro";
import { WORKS, getWorkBySlug } from "../../data/catalog";
import { renderWorkMarkdown } from "../../lib/markdown";

export const getStaticPaths: GetStaticPaths = () => {
  return WORKS.map((work) => ({ params: { slug: work.slug } }));
};

export const GET: APIRoute = ({ params }) => {
  const work = getWorkBySlug(params.slug ?? "");
  if (!work) {
    return new Response("Not Found", { status: 404 });
  }
  return new Response(renderWorkMarkdown(work), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
