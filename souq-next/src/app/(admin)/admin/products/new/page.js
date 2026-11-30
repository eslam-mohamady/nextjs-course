import { Suspense } from "react";
import { getCategories } from "@/lib/api";
import ProductForm from "@/components/ProductForm";
import { createProduct } from "@/app/actions/admin";

export const metadata = { title: "منتج جديد" };

async function Form() {
  const categories = await getCategories();
  return <ProductForm action={createProduct} categories={categories} />;
}

export default function NewProduct() {
  return (
    <main>
      <h1 className="mb-4 text-2xl font-bold">منتج جديد</h1>
      <Suspense fallback={<p>لحظة...</p>}>
        <Form />
      </Suspense>
    </main>
  );
}
