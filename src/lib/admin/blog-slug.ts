export const slugMaxLength = 180;

export function blogSlugFromTitle(title: string) {
  return title.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    .slice(0, slugMaxLength).replace(/-$/, "");
}
