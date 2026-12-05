import { collectionPageLabel } from "@/lib/shopLabels";

export type BackLinkCategory = { slug: string; label: string; kind: string };

/** Where a product page's back link goes: the listing the visitor came from, else the product's own category. */
export function resolveBackLink(categories: BackLinkCategory[], source: string | undefined, fallbackSlug?: string) {
  const backCategory = categories.find((category) => category.slug === source)
    ?? categories.find((category) => category.slug === fallbackSlug);
  if (source === "shop" || !backCategory) return { href: "/shop", label: "Shop" };
  return {
    href: `/shop/category/${backCategory.slug}`,
    label: backCategory.kind === "collection" ? collectionPageLabel(backCategory.label) : backCategory.label,
  };
}
