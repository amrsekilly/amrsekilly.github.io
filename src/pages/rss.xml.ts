import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIContext } from "astro";

export async function GET(context: APIContext) {
  const site = context.site ?? new URL("https://amrsekilly.com");
  const posts = (await getCollection("writing", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  return rss({
    title: "Amr Elsekilly",
    description:
      "Writing on engineering leadership, frontend architecture, AI-assisted workflows, and remote work.",
    site,
    xmlns: { atom: "http://www.w3.org/2005/Atom" },
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/writing/${post.id}/`,
    })),
    customData: `<language>en-us</language><atom:link href="${new URL("/rss.xml", site)}" rel="self" type="application/rss+xml" />`,
  });
}
