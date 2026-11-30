import Image from "next/image";
import Link from "next/link";
import { fmtPrice } from "@/lib/format";

export default function ProductCard({ product }) {
  return (
    <article className="overflow-hidden rounded-lg border">
      <div className="relative aspect-[4/3]">
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col gap-2 p-4">
        <h2 className="font-bold">{product.name}</h2>
        <p>{fmtPrice(product.price_cents)}</p>
        {product.stock === 0 && (
          <span className="w-fit rounded bg-red-100 px-2 py-1 text-sm text-red-700">
            نفذت الكمية
          </span>
        )}
        <Link href={`/products/${product.slug}`} className="text-teal-700 underline">
          اعرف أكتر
        </Link>
      </div>
    </article>
  );
}
