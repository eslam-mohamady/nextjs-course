import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCategories } from "@/lib/api";
import { adminGet } from "@/lib/admin";
import ProductForm from "@/components/ProductForm";
import { updateProduct } from "@/app/actions/admin";

async function Form({ params }) {
  const { id } = await params;
  const json = await adminGet(`/products/${Number(id)}`);
  if (!json) notFound();
  const categories = await getCategories();
  const product = { ...json.data, category_id: categories.find((c) => c.slug === json.data.category.slug)?.id };

  return <ProductForm action={updateProduct.bind(null, id)} categories={categories} product={product} />;
}

export default function EditProduct({ params }) {
  return (
    <main>
      <h1 className="mb-4 text-2xl font-bold">تعديل منتج</h1>
      <Suspense fallback={<p>لحظة...</p>}>
        <Form params={params} />
      </Suspense>
    </main>
  );
}
