import type { APIRoute } from "astro";
import { renderHomeMarkdown } from "../lib/markdown";

export const GET: APIRoute = () => {
  return new Response(renderHomeMarkdown(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
