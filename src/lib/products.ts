import { collectionCategories, productTypeCategories, products as localProducts, shopCategories as localShopCategories } from "@/data/products";
import { productDetails } from "@/data/productDetails";
import { fetchShopifyProducts } from "@/lib/commerce/shopify";
import { fetchPrintfulProducts } from "@/lib/commerce/printful";
import { isPersonPhoto, mergeSynchronizedProductImages } from "@/lib/productImages";
import { beaniesFirst } from "@/lib/collectionSections";
import { collectionTileLabel } from "@/lib/shopLabels";
import { productMatchesSlug } from "@/lib/productSlugs";
import { applyVariantAvailability, isHiddenProduct, mergeShopifyVariantState } from "@/lib/variantAvailability";
import { getSanityClient } from "@/sanity/client";
import { sanityImageUrl } from "@/sanity/image";
import type {
  Product,
  ProductCategory,
  ProductCollection,
  ProductImage,
  ProductImageRole,
  ShopCategory,
  ShopSettings,
  ShopTile,
} from "@/types/product";

type SanityImage = {
  _key?: string;
  role?: ProductImageRole;
  alt?: string;
  image?: { asset?: { _ref?: string }; crop?: unknown; hotspot?: unknown };
};

type SanityTaxonomy = {
  _id: string;
  _type: "productType" | "collection";
  title: string;
  slug: string;
  description: string;
  active?: boolean;
  tileImage?: { asset?: { _ref?: string }; crop?: unknown; hotspot?: unknown };
  tileImageAlt?: string;
};

type SanityProduct = {
  _id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  price?: number;
  currency?: "USD";
  available?: boolean;
  externalLink?: string;
  featured?: boolean;
  images?: SanityImage[];
  productType?: { slug: string; title: string };
  collections?: { slug: string; title: string }[];
  sizes?: string[];
  colors?: string[];
  variants?: { _key?: string; sku?: string; size?: string; color?: string; available?: boolean }[];
};

type SanityShopSettings = {
  featuredLabel?: string;
  featuredCategory?: SanityTaxonomy;
  featuredProductOrder?: string[];
  productTileOrder?: string[];
  collectionTileOrder?: string[];
};

const SANITY_TIMEOUT_MS = 10000;

const productQuery = `*[_type == "product" && defined(slug.current)] | order(title asc) {
  _id,
  "slug": slug.current,
  title,
  shortDescription,
  description,
  price,
  currency,
  available,
  externalLink,
  featured,
  images[]{_key, role, alt, image{asset, crop, hotspot}},
  "productType": productType->{"slug": slug.current, title},
  "collections": collections[]->{"slug": slug.current, title},
  sizes,
  colors,
  variants[]{_key, sku, size, color, available}
}`;

const taxonomyQuery = `*[_type in ["productType", "collection"] && defined(slug.current)] | order(title asc) {
  _id, _type, title, "slug": slug.current, description,
  active,
  tileImage{asset, crop, hotspot},
  tileImageAlt
}`;

const shopSettingsQuery = `*[_type == "shopSettings"][0] {
  featuredLabel,
  "featuredCategory": featuredCategory->{_id, _type, title, "slug": slug.current, description},
  "featuredProductOrder": featuredProductOrder[]._ref,
  "productTileOrder": productTileOrder[]._ref,
  "collectionTileOrder": collectionTileOrder[]._ref
}`;

function orderByIds<T>(items: T[], ids: string[], getId: (item: T) => string): T[] {
  if (!ids.length) return items;
  const positions = new Map(ids.map((id, index) => [id, index]));
  return items
    .map((item, index) => ({ item, index, position: positions.get(getId(item)) }))
    .sort((a, b) => {
      if (a.position === undefined && b.position === undefined) return a.index - b.index;
      if (a.position === undefined) return 1;
      if (b.position === undefined) return -1;
      return a.position - b.position;
    })
    .map(({ item }) => item);
}

async function withTimeout<T>(promise: Promise<T>, milliseconds: number, label: string): Promise<T | null> {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      promise,
      new Promise<null>((resolve) => {
        timeout = setTimeout(() => {
          console.error(`${label} timed out after ${milliseconds}ms`);
          resolve(null);
        }, milliseconds);
      }),
    ]);
  } catch (error) {
    console.error(`${label} failed:`, error);
    return null;
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

function mapProduct(record: SanityProduct): Product | null {
  if (!record.productType?.slug) return null;
  const collections = record.collections?.map((collection) => collection.slug).filter(Boolean) ?? [];
  const primaryCollection = record.collections?.[0];
  const images: ProductImage[] = (record.images ?? []).flatMap((item, index) => {
    if (!item.image || !item.role) return [];
    const src = sanityImageUrl(item.image, 1200, 1500);
    if (!src) return [];
    const image = { id: item._key ?? `${record._id}-image-${index}`, src, alt: item.alt ?? record.title, role: item.role };
    // Product photos never show people.
    if (isPersonPhoto(image)) return [];
    return [image];
  });
  const mainImage = images.find((image) => image.role === "main");
  if (!mainImage) return null;

  return {
    id: record._id,
    slug: record.slug,
    name: record.title,
    shortDescription: record.shortDescription,
    description: record.description,
    category: record.productType.slug,
    categoryLabel: record.productType.title,
    collection: collections[0] ?? "",
    collectionLabel: primaryCollection?.title ? collectionTileLabel(primaryCollection.title) : collections[0] ?? "",
    collections,
    priceCents: typeof record.price === "number" ? Math.round(record.price * 100) : null,
    currency: record.currency ?? "USD",
    externalLink: record.externalLink,
    images,
    sizes: record.sizes ?? [],
    colors: record.colors ?? [],
    variants: (record.variants ?? []).map((variant, index) => ({
      id: variant.sku ?? variant._key ?? `${record._id}-variant-${index}`,
      sku: variant.sku,
      size: variant.size,
      color: variant.color,
      available: Boolean(variant.available),
    })),
    featured: Boolean(record.featured),
    available: Boolean(record.available),
  };
}

function taxonomyToCategory(item: SanityTaxonomy): ShopCategory {
  if (item._type === "collection") {
    return {
      slug: `${item.slug}-collection`,
      label: item.title,
      description: item.description,
      kind: "collection",
      value: item.slug,
    };
  }
  return {
    slug: item.slug,
    label: item.title,
    description: item.description,
    kind: "product-type",
    value: item.slug,
  };
}

function taxonomyToTile(item: SanityTaxonomy): ShopTile {
  const category = taxonomyToCategory(item);
  const src = item.tileImage ? sanityImageUrl(item.tileImage, 1200, 900) : undefined;
  return {
    id: item._id,
    name: item._type === "collection" ? collectionTileLabel(item.title) : item.title,
    href: `/shop/category/${category.slug}`,
    comingSoon: item._type === "collection" && item.active === false,
    image: src ? { src, alt: item.tileImageAlt ?? item.title } : undefined,
  };
}

function fallbackTiles(categories: ShopCategory[]): ShopTile[] {
  return categories.map((category) => ({
    id: category.slug,
    name: category.kind === "collection" ? collectionTileLabel(category.label) : category.label,
    href: `/shop/category/${category.slug}`,
  }));
}

async function fetchSanityProducts(): Promise<Product[] | null> {
  const client = getSanityClient();
  if (!client) return null;
  const records = await withTimeout(
    client.fetch<SanityProduct[]>(productQuery, {}, { next: { revalidate: 60, tags: ["product"] } }),
    SANITY_TIMEOUT_MS,
    "Sanity product fetch",
  );
  if (!records) return null;
  if (!records.length) return null;
  return records.map(mapProduct).filter((product): product is Product => Boolean(product));
}

export async function getProducts(): Promise<Product[]> {
  // Hidden SKUs and Shopify sold-out state are applied here, after every data
  // source, so no page, picker, or cart action can reach a hidden variant.
  return beaniesFirst((await loadProducts()).filter((product) => !isHiddenProduct(product)).map(applyVariantAvailability).map(withDecoration).map(withShortName));
}

/**
 * Every card already says "Nyes Neck", so a product titled "Nyes Neck Classic
 * Beanie" is shown as "Classic Beanie", in line with the rest of the catalog.
 */
function withShortName(product: Product): Product {
  const name = product.name.replace(/^nyes\s+neck\s+/i, "").trim();
  return name && name !== product.name ? { ...product, name: name.charAt(0).toUpperCase() + name.slice(1) } : product;
}

function withDecoration(product: Product): Product {
  const details = productDetails[product.externalId ?? product.id] ?? productDetails[product.id];
  if (!details) return product;
  const branded = !/^unbranded/i.test(details.brand);
  return {
    ...product,
    decoration: details.decoration,
    model: details.model,
    brand: branded ? details.brand.replace(/^Bella\+Canvas$/, "Bella + Canvas") : undefined,
  };
}

async function loadProducts(): Promise<Product[]> {
  const categories = await getShopCategories();
  const [printfulProducts, shopifyProducts] = await Promise.all([
    fetchPrintfulProducts(categories),
    fetchShopifyProducts(categories),
  ]);

  if (printfulProducts?.length && shopifyProducts?.length) {
    const printfulByExternalId = new Map(printfulProducts.flatMap((product) => product.externalId ? [[product.externalId, product] as const] : []));
    const merged = shopifyProducts.map((shopifyProduct) => {
      const printfulProduct = shopifyProduct.externalId ? printfulByExternalId.get(shopifyProduct.externalId) : undefined;
      if (!printfulProduct) return shopifyProduct;
      printfulByExternalId.delete(shopifyProduct.externalId!);

      // Shopify decides whether each synchronized variant is for sale.
      const variants = mergeShopifyVariantState(printfulProduct.variants, shopifyProduct.variants);

      // Printful's Sync API does not expose the connected storefront's
      // product-level description. Keep that synchronized Shopify copy, while
      // Printful remains authoritative for catalog type, manufacturer, color
      // codes, variants, availability, and color-scoped previews.
      return {
        ...shopifyProduct,
        ...printfulProduct,
        description: shopifyProduct.description || printfulProduct.description,
        shortDescription: shopifyProduct.shortDescription || printfulProduct.shortDescription,
        brand: printfulProduct.brand || shopifyProduct.brand,
        legacySlugs: [...new Set([...(printfulProduct.legacySlugs ?? []), ...(shopifyProduct.legacySlugs ?? [])])],
        images: mergeSynchronizedProductImages(printfulProduct.images, shopifyProduct.images),
        variants,
      };
    });
    return [...merged, ...printfulByExternalId.values()].sort((a, b) => a.name.localeCompare(b.name));
  }

  if (printfulProducts?.length) return printfulProducts;
  if (shopifyProducts?.length) return shopifyProducts;
  return (await fetchSanityProducts()) ?? localProducts;
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return (await getProducts()).filter((product) => product.featured);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return findProductBySlug(await getProducts(), slug);
}

export function findProductBySlug(products: Product[], slug: string) {
  return products.find((product) => productMatchesSlug(product, slug));
}

export async function getProductsByCategory(category: ProductCategory): Promise<Product[]> {
  return (await getProducts()).filter((product) => product.category === category);
}

export async function getProductsByCollection(collection: ProductCollection): Promise<Product[]> {
  return (await getProducts()).filter((product) => product.collections.includes(collection));
}

export async function getShopCategories(): Promise<ShopCategory[]> {
  const client = getSanityClient();
  if (!client) return localShopCategories;
  const records = await withTimeout(
    client.fetch<SanityTaxonomy[]>(taxonomyQuery, {}, { next: { revalidate: 60, tags: ["productType", "collection"] } }),
    SANITY_TIMEOUT_MS,
    "Sanity taxonomy fetch",
  );
  if (!records) return localShopCategories;
  return records.map(taxonomyToCategory);
}

export async function getShopSettings(): Promise<ShopSettings> {
  const client = getSanityClient();
  if (!client) {
    return {
      featuredLabel: "Featured",
      featuredCategory: localShopCategories.find((category) => category.slug === "nyes-neck-collection"),
      featuredProductOrder: [],
      productTiles: fallbackTiles(productTypeCategories),
      collectionTiles: fallbackTiles(collectionCategories),
    };
  }
  const [settings, taxonomies] = await Promise.all([
    withTimeout(
      client.fetch<SanityShopSettings | null>(shopSettingsQuery, {}, { next: { revalidate: 60, tags: ["shopSettings"] } }),
      SANITY_TIMEOUT_MS,
      "Sanity shop settings fetch",
    ),
    withTimeout(
      client.fetch<SanityTaxonomy[]>(taxonomyQuery, {}, { next: { revalidate: 60, tags: ["productType", "collection"] } }),
      SANITY_TIMEOUT_MS,
      "Sanity taxonomy fetch",
    ),
  ]);
  if (!taxonomies) {
    return {
      featuredLabel: "Featured",
      featuredCategory: localShopCategories.find((category) => category.slug === "nyes-neck-collection"),
      featuredProductOrder: [],
      productTiles: fallbackTiles(productTypeCategories),
      collectionTiles: fallbackTiles(collectionCategories),
    };
  }
  const productTiles = taxonomies.filter((item) => item._type === "productType").map(taxonomyToTile);
  const collectionTiles = taxonomies.filter((item) => item._type === "collection").map(taxonomyToTile);
  return {
    featuredLabel: settings?.featuredLabel ?? "Featured",
    featuredCategory: settings?.featuredCategory ? taxonomyToCategory(settings.featuredCategory) : undefined,
    featuredProductOrder: settings?.featuredProductOrder ?? [],
    productTiles: orderByIds(productTiles, settings?.productTileOrder ?? [], (tile) => tile.id),
    collectionTiles: orderByIds(collectionTiles, settings?.collectionTileOrder ?? [], (tile) => tile.id),
  };
}

export async function getFeaturedShopProducts(settings: ShopSettings): Promise<Product[]> {
  const category = settings.featuredCategory;
  const products = !category
    ? await getFeaturedProducts()
    : category.kind === "collection"
    ? getProductsByCollection(category.value)
    : getProductsByCategory(category.value);
  return orderByIds(await products, settings.featuredProductOrder, (product) => product.id);
}
