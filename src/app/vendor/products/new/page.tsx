import { requireUser } from "@/lib/auth";
import ProductForm from "../_components/product-form";
export default async function Page() {
  await requireUser("vendor");
  return (
    <>
      <h1>Add product</h1>
      <ProductForm />
    </>
  );
}
