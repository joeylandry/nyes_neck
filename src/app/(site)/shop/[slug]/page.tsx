import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProductBackLink } from "@/components/shop/ProductBackLink";
import { ProductDetails } from "@/components/shop/ProductDetails";
import { ProductReel } from "@/components/shop/ProductReel";
import { ShopBackLink } from "@/components/shop/ShopBackLink";
import { findProductBySlug, getProductBySlug, getProducts, getShopCategories } from "@/lib/products";
import { resolveBackLink } from "@/lib/backLink";

type ProductPageProps = { params: Promise<{ slug: string }> };

// Product pages are prerendered and served from the cache, then rebuilt in the
// background at most every 5 minutes, so the inventory stays fresh without
// rendering (and refetching the whole catalog) on every visit. A product added
// after the last deploy is not in generateStaticParams; dynamicParams lets its
// page render on its first visit and be cached from then on.
export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  const image = product.images.find(({ role }) => role === "main") ?? product.images[0];
  return {
    title: product.name,
    description: product.shortDescription,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: {
      type: "website",
      title: product.name,
      description: product.shortDescription,
      url: `/shop/${product.slug}`,
      images: image ? [{ url: image.src, alt: image.alt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.shortDescription,
      images: image ? [image.src] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [products, categories] = await Promise.all([getProducts(), getShopCategories()]);
  const product = findProductBySlug(products, slug);
  if (!product) redirect("/shop");

  const backCategories = categories.map(({ slug, label, kind }) => ({ slug, label, kind }));
  const defaultBackLink = resolveBackLink(backCategories, undefined, product.category);
  const relatedProducts = products.filter(
    (candidate) => candidate.id !== product.id
      && candidate.collections.some((collection) => product.collections.includes(collection)),
  );
  const relatedCollection = categories.find(
    (category) => category.kind === "collection" && product.collections.includes(category.value),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 md:px-6 md:py-14">
      <Suspense fallback={<ShopBackLink {...defaultBackLink} />}>
        <ProductBackLink categories={backCategories} fallbackSlug={product.category} />
      </Suspense>

      <ProductDetails key={product.id} product={product} />

      <section className="mt-12 border-t border-black/10 pt-9 md:mt-24 md:pt-16" aria-labelledby="related-products-heading">
        <h2 id="related-products-heading" className="font-heading text-[2rem] font-semibold tracking-[-0.045em] md:text-5xl">
          You may also like
        </h2>
        {relatedProducts.length ? (
          <div className="mt-7">
            <ProductReel
              products={relatedProducts}
              returnTo={relatedCollection?.slug ?? "shop"}
              prioritizeFirst={false}
            />
          </div>
        ) : (
          <p className="mt-4 text-lg text-black/60">More from this collection is coming soon.</p>
        )}
      </section>
    </div>
  );
}
