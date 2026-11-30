import Image from "next/image";
import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/lib/api";
import { fmtPrice } from "@/lib/format";
import AddToCartButton from "@/components/AddToCartButton";
import ProductJsonLd from "@/components/ProductJsonLd";

export async function generateStaticParams() {
  const { data } = await getProducts({ page: 1 });
  return data.slice(0, 12).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "المنتج مش موجود" };

  return {
    title: product.name,
    description: product.description.slice(0, 150),
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 150),
      images: [product.image_url],
    },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return (
    <main className="mx-auto grid max-w-5xl gap-8 p-6 md:grid-cols-2">
      <ProductJsonLd product={product} />
      <div className="relative aspect-[4/3]">
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
          className="rounded-lg object-cover"
        />
      </div>
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">{product.name}</h1>
        <p className="text-xl">{fmtPrice(product.price_cents)}</p>
        <p>{product.description}</p>
        <p>
          {product.stock > 0 ? `متوفر: ${product.stock} قطعة` : "نفذت الكمية"}
        </p>
        <AddToCartButton productId={product.id} disabled={product.stock === 0} />
      </div>
    </main>
  );
}
