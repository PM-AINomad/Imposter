#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const catalogUrl = new URL("../src/data/content-catalog.json", import.meta.url);
const styles = ["classic", "detective", "sensory", "storyteller", "chaotic", "cryptic"];
const strengths = ["strong", "balanced", "indirect"];
const tokenPattern = /^[\p{L}\p{N}]+(?:[-'][\p{L}\p{N}]+)*$/u;
const groups = new Set([
  "Nature", "Food", "Home", "Sports", "Learning", "Science",
  "Transport", "Places", "People", "Arts", "Fantasy", "Ideas",
]);

function neighborhood(subjects, subject) {
  const index = subjects.indexOf(subject);
  const count = subjects.length;
  const at = (step) => subjects[(index + step) % count];
  return { close: at(1), otherClose: at(count - 1), far: at(2), otherFar: at(count - 2) };
}

function hintFor(category, subject, style, strength) {
  const { close, otherClose, far, otherFar } = neighborhood(category.subjects, subject);
  const cueIndex = styles.indexOf(style);
  const cue = category.cues[cueIndex];
  const flavored = cue && cue !== subject ? cue : otherFar;
  const ladders = {
    classic: { strong: close, balanced: otherClose, indirect: far },
    detective: { strong: otherClose, balanced: far, indirect: otherFar },
    sensory: { strong: close, balanced: far, indirect: flavored },
    storyteller: { strong: otherClose, balanced: otherFar, indirect: cue && cue !== subject ? cue : far },
    chaotic: { strong: far, balanced: otherFar, indirect: cue && cue !== subject ? cue : far },
    cryptic: { strong: far, balanced: otherFar, indirect: flavored },
  };
  return ladders[style][strength];
}

function slug(value) {
  return value
    .normalize("NFKD")
    .toLocaleLowerCase("en-US")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

function parseRow(row, issues) {
  const fields = row.split("|");
  if (fields.length !== 6) {
    issues.push(`Packed row must have 6 fields: ${row}`);
    return null;
  }
  const [id, name, group, qualifierText, subjectText, cueText] = fields;
  return {
    id,
    name,
    group,
    qualifiers: qualifierText.split(","),
    subjects: subjectText.split(","),
    cues: cueText.split(","),
  };
}

function validate(categories) {
  const issues = [];
  const categoryIds = new Set();
  const wordIds = new Set();
  let wordCount = 0;
  let hintCount = 0;

  if (categories.length < 100) issues.push(`Expected at least 100 categories; found ${categories.length}.`);

  for (const category of categories) {
    if (!category) continue;
    if (categoryIds.has(category.id)) issues.push(`Duplicate category id: ${category.id}`);
    categoryIds.add(category.id);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category.id)) issues.push(`Invalid category id: ${category.id}`);
    if (!groups.has(category.group)) issues.push(`Unknown group "${category.group}" in ${category.id}.`);
    if (category.qualifiers.length !== 5 || category.subjects.length !== 5) {
      issues.push(`${category.id} must contain a 5x5 word neighborhood.`);
    }
    if (new Set(category.qualifiers).size !== category.qualifiers.length) issues.push(`Duplicate qualifier in ${category.id}.`);
    if (new Set(category.subjects).size !== category.subjects.length) issues.push(`Duplicate subject in ${category.id}.`);
    if (category.cues.length !== styles.length) issues.push(`${category.id} must contain six style cues.`);
    for (const cue of category.cues) {
      if (!tokenPattern.test(cue)) issues.push(`Cue "${cue}" in ${category.id} is not one token.`);
    }

    for (const qualifier of category.qualifiers) {
      for (const subject of category.subjects) {
        const wordId = `${category.id}:${slug(qualifier)}-${slug(subject)}`;
        if (wordIds.has(wordId)) issues.push(`Duplicate generated word id: ${wordId}`);
        wordIds.add(wordId);
        wordCount += 1;

        for (const style of styles) {
          for (const strength of strengths) {
            const first = hintFor(category, subject, style, strength);
            const second = hintFor(category, subject, style, strength);
            if (first === subject) issues.push(`Hint repeated the secret for ${wordId}/${style}/${strength}.`);
            if (!tokenPattern.test(first)) issues.push(`Generated hint "${first}" is not one token.`);
            if (first !== second) issues.push(`Unstable hint for ${wordId}/${style}/${strength}.`);
            hintCount += 1;
          }
        }
      }
    }
  }

  if (wordCount < 2_500) issues.push(`Expected at least 2,500 words; found ${wordCount}.`);
  return { issues, wordCount, hintCount };
}

let raw;
try {
  raw = JSON.parse(await readFile(fileURLToPath(catalogUrl), "utf8"));
} catch (error) {
  console.error(`Content validation failed: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
  process.exit();
}

if (!Array.isArray(raw) || raw.some((row) => typeof row !== "string")) {
  console.error("Content validation failed: catalog must be an array of packed strings.");
  process.exitCode = 1;
  process.exit();
}

const parseIssues = [];
const categories = raw.map((row) => parseRow(row, parseIssues)).filter(Boolean);
const result = validate(categories);
const issues = [...parseIssues, ...result.issues];

if (issues.length > 0) {
  console.error(`Content validation failed with ${issues.length} issue(s):`);
  for (const issue of issues.slice(0, 50)) console.error(`- ${issue}`);
  if (issues.length > 50) console.error(`- …and ${issues.length - 50} more`);
  process.exitCode = 1;
} else {
  console.log(
    `Content valid: ${categories.length} categories, ${result.wordCount} words, ` +
      `${result.hintCount} deterministic hint combinations checked.`,
  );
}
