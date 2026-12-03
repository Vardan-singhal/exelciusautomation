import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";

const root = new URL("../", import.meta.url);
const palettePath = "src/app/brand-theme.css";
const tokens = new Map();
postcss.parse(fs.readFileSync(new URL(palettePath, root), "utf8")).walkDecls(decl => tokens.set(decl.prop, decl.value));
const rgb = name => {
  const value = tokens.get(name);
  assert.ok(value, `Missing color token ${name}`);
  if (/^#[\da-f]{6}$/i.test(value)) return value.slice(1).match(/../g).map(channel => parseInt(channel, 16));
  const alias = value.match(/^var\((--[\w-]+)\)$/);
  if (alias) return rgb(alias[1]);
  const mix = value.match(/^color-mix\(in srgb, var\((--[\w-]+)\) (\d+)%?, var\((--[\w-]+)\)\)$/);
  assert.ok(mix, `Unsupported contrast color ${name}: ${value}`);
  const weight = Number(mix[2]) / 100;
  return rgb(mix[1]).map((channel, index) => channel * weight + rgb(mix[3])[index] * (1 - weight));
};
const luminance = color => color.map(channel => channel / 255).map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4).reduce((sum, channel, index) => sum + channel * [.2126, .7152, .0722][index], 0);
function contrast(a, b, minimum = 4.5) {
  const light = luminance(rgb(a)), dark = luminance(rgb(b));
  const ratio = (Math.max(light, dark) + .05) / (Math.min(light, dark) + .05);
  assert.ok(ratio >= minimum, `${a} / ${b}: ${ratio.toFixed(2)} must be at least ${minimum}`);
  return ratio.toFixed(2);
}
for (const surface of ["--brand-white", "--brand-surface"]) {
  for (const text of ["--brand-text", "--brand-text-muted", "--brand-primary", "--brand-secondary"]) contrast(text, surface);
  contrast("--brand-muted", surface, 3); // Input boundaries.
}
for (const surface of ["--brand-primary", "--brand-secondary"]) {
  contrast("--brand-white", surface);
  contrast("--brand-on-dark-muted", surface);
  contrast("--brand-accent", surface, 3); // Dark-section focus rings and icons.
}
console.log(`PASS primary button contrast: ${contrast("--brand-primary", "--brand-accent")}:1; hover: ${contrast("--brand-primary", "--brand-hover")}:1`);
contrast("--status-error", "--brand-white");

function walk(dir) {
  return fs.readdirSync(new URL(dir + "/", root), { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]);
}
const files = walk("src").filter(file => path.extname(file) === ".css");
for (const file of files) {
  postcss.parse(fs.readFileSync(new URL(file, root), "utf8")).walkDecls(decl => {
    if (file !== palettePath) assert.ok(!/#[\da-f]{3,8}\b|rgba?\(|hsla?\(|(?<![-\w])(?:white|black)\b/i.test(decl.value), `${file}: hardcoded color in ${decl.prop}`);
    for (const match of decl.value.matchAll(/var\((--(?:brand-|status-)[\w-]+)/g)) assert.ok(tokens.has(match[1]), `${file}: undefined token ${match[1]}`);
  });
}
console.log(`PASS ${files.length} stylesheets: centralized colors, defined tokens, readable text and control contrast`);
