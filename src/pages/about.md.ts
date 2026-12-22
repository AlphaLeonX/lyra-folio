import type { APIRoute } from "astro";
import { renderAboutMarkdown } from "../lib/markdown";

export const GET: APIRoute = () => {
  return new Response(renderAboutMarkdown(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
