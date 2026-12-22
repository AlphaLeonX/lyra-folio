import type { APIRoute } from "astro";
import { renderLlmsTxt } from "../lib/markdown";

export const GET: APIRoute = () => {
  return new Response(renderLlmsTxt(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
