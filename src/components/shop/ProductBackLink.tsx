"use client";

import { useSearchParams } from "next/navigation";
import { ShopBackLink } from "@/components/shop/ShopBackLink";
import { resolveBackLink, type BackLinkCategory } from "@/lib/backLink";

/**
 * Reads `?from=` in the browser so the product page itself can stay cached:
 * reading searchParams on the server would rebuild the page on every visit.
 */
export function ProductBackLink({ categories, fallbackSlug }: { categories: BackLinkCategory[]; fallbackSlug?: string }) {
  const from = useSearchParams().get("from") ?? undefined;
  return <ShopBackLink {...resolveBackLink(categories, from, fallbackSlug)} />;
}
