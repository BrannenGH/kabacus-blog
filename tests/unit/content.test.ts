import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { available } from "@/content/download";
import { features, screenshots } from "@/content/home";
import { articles, findArticle, groups } from "@/content/wiki";

describe("wiki content", () => {
  it("explains the pocket and satchels without counting the same money twice", () => {
    const text = JSON.stringify(findArticle("cash-on-hand")?.blocks);
    expect(text).toContain("In your pocket");
    expect(text).toContain("Satchels");
    expect(text).toContain("Checking still has $100");
    expect(text).toContain("You still need $32");
    expect(text).toContain("The notice does not move money");
  });

  it("publishes the planned statement import chapter and its acceptance cases", () => {
    const article = findArticle("transaction-import");
    expect(article?.summary).toContain("Planned");
    expect(article?.blocks.filter((block) => block.type === "ol").slice(-4)
      .flatMap((block) => block.items)).toHaveLength(25);
  });

  it("documents independent satchels and the schedule Active toggle", () => {
    expect(findArticle("reserves")?.title).toBe("Satchels");
    const blocks = findArticle("reserves")?.blocks ?? [];
    const recurring = blocks.findIndex((block) => block.type === "h2" && block.text === "Recurring");
    expect(recurring).toBeGreaterThan(0);
    const reserves = JSON.stringify(blocks.slice(0, recurring));
    expect(reserves).not.toContain("Record payment");
    expect(reserves).toContain("Set aside");
    expect(reserves).toContain("Return to pocket");
    expect(reserves).toContain("Money I’ve Set Aside");
    expect(reserves).toContain("Make a new satchel");
    expect(reserves).toContain("Put money in a satchel");
    expect(reserves).toContain("Put In and New");
    expect(reserves).toContain("same name, bank account and due date");
    expect(reserves).toContain("Keep both");
    expect(reserves).toContain("does not move money");
    expect(reserves).toContain("the satchel still holds $3");
    expect(reserves).toContain("a satchel is never overdue");
    expect(reserves).toContain("moves to History");
    expect(reserves).toContain("Search finds satchels");
    expect(JSON.stringify(blocks.slice(recurring))).toContain("Active toggle");
    expect(JSON.stringify(blocks.slice(recurring))).toContain("Dates skipped while paused");
  });

  it("documents the AI assistant, its precedence and what it sends", () => {
    const text = JSON.stringify(findArticle("ai-assistant"));
    expect(text).toContain("Your own settings are more important than the server's");
    expect(text).toContain("What Kabacus sends");
    expect(text).toContain("The assistant has all the tools that Kabacus gives over MCP");
    expect(text).toContain("MCP does not have them");
    expect(text).toContain("The administrator cannot stop you from using your own service");
    expect(text).toContain("[ai]");
  });

  it("has unique slugs and a known group for every article", () => {
    const slugs = articles.map((article) => article.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const article of articles) {
      expect(groups).toContain(article.group);
      expect(article.blocks.length).toBeGreaterThan(0);
    }
  });

  it("has an article behind every feature on the home page", () => {
    for (const feature of features) {
      expect(findArticle(feature.article), `${feature.title} → ${feature.article}`).toBeDefined();
    }
  });

  it("is the specification, and cites no other", () => {
    expect(JSON.stringify(findArticle("manual-scope"))).toContain("This manual is the Kabacus specification");
    const text = JSON.stringify(articles).toLowerCase();
    expect(text).not.toMatch(/(engine|application) specification/);
  });

  it("never names an AI agent", () => {
    const text = JSON.stringify(articles).toLowerCase();
    expect(text).not.toContain("generated with");
  });
});

describe("download content", () => {
  it("links only to https addresses", () => {
    for (const option of available) {
      for (const link of option.links) expect(link.href).toMatch(/^https:\/\//);
    }
  });
});

// Width and height of a lossy, lossless or extended WebP file.
function webpSize(file: Buffer): [number, number] {
  const chunk = file.toString("ascii", 12, 16);
  if (chunk === "VP8 ") return [file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff];
  if (chunk === "VP8L") {
    const bits = file.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  return [file.readUIntLE(24, 3) + 1, file.readUIntLE(27, 3) + 1];
}

describe("manual screenshots", () => {
  const images = articles.flatMap((article) =>
    article.blocks.flatMap((block) => (block.type === "image" ? [{ slug: article.slug, ...block }] : [])),
  );

  it("illustrates the everyday guides", () => {
    expect(new Set(images.map((image) => image.slug)).size).toBeGreaterThanOrEqual(6);
  });

  it("points at files that exist, at the size each declares", () => {
    for (const image of [...images, ...screenshots]) {
      const path = join(process.cwd(), "public", image.src);
      expect(existsSync(path), image.src).toBe(true);
      expect(webpSize(readFileSync(path)), image.src).toEqual([image.width, image.height]);
    }
  });
});

describe("command-line examples", () => {
  // `kabacus-cli --help` in the release the manual describes.
  const subcommands = ["info", "new", "report", "export", "history", "run", "commands", "mcp", "completions", "man", "--help"];

  it("use only subcommands kabacus-cli provides", () => {
    for (const article of articles) {
      for (const block of article.blocks) {
        if (block.type !== "code") continue;
        for (const [, subcommand] of block.text.matchAll(/^kabacus-cli (\S+)/gm)) {
          expect(subcommands, `${article.slug}: kabacus-cli ${subcommand}`).toContain(subcommand);
        }
      }
    }
  });

  it("no longer offer a journal import", () => {
    const text = JSON.stringify(articles);
    expect(text).not.toMatch(/kabacus-(cli|server) import/);
  });
});

describe("manual cross-references", () => {
  it("links only to real articles and provides a section heading on each page", () => {
    for (const article of articles) {
      expect(article.blocks.some((block) => block.type === "h2"), article.slug).toBe(true);
      for (const block of article.blocks) {
        if (block.type === "links") {
          for (const slug of block.slugs) expect(findArticle(slug), slug).toBeDefined();
        }
      }
    }
  });
});
