import { ActionForm } from "@/components/forms";
import { saveProduct } from "@/lib/actions";
import { categories } from "@/lib/catalog";
type Item = {
  id: number;
  title: string;
  description: string;
  category_id: number;
  price_cents: number;
  stock: number;
  status: string;
};
export default async function ProductForm({ item }: { item?: Item }) {
  const cats = await categories();
  return (
    <div className="panel">
      <ActionForm
        action={saveProduct.bind(null, item?.id ?? null)}
        label="Save / Publish now"
      >
        <label>
          Title
          <input
            name="title"
            defaultValue={item?.title}
            minLength={3}
            maxLength={150}
            required
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            minLength={10}
            required
            defaultValue={item?.description}
          />
        </label>
        <label>
          Category
          <select name="category" defaultValue={item?.category_id}>
            {cats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Price (minor units, 100 = PKR 1)
          <input
            type="number"
            name="price"
            min="1"
            defaultValue={item?.price_cents}
            required
          />
        </label>
        <label>
          Stock
          <input
            type="number"
            name="stock"
            min="0"
            defaultValue={item?.stock ?? 0}
            required
          />
        </label>
        <label>
          Status
          <select name="status" defaultValue={item?.status ?? "draft"}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <label>
          Photos (up to 5)
          <input
            type="file"
            name="images"
            accept="image/jpeg,image/png,image/webp"
            multiple
          />
        </label>
      </ActionForm>
    </div>
  );
}
