import { createClient } from "@/lib/supabase/server";
import { ProductCard } from "@/components/product-card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const query = supabase.from("products").select("*, category:categories(*)");

  const category = typeof params.category === "string" ? params.category : null;
  const q = typeof params.q === "string" ? params.q : null;
  const featured = typeof params.featured === "string" ? params.featured === "true" : null;

  if (category) {
    query.eq("category.slug", category);
  }
  if (q) {
    query.ilike("name", `%${q}%`);
  }
  if (featured) {
    query.eq("featured", true);
  }

  const { data: products, error: productsError } = await query.order("created_at", { ascending: false });

  const { data: categories, error: categoriesError } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  if (productsError) console.error("Products error:", JSON.stringify(productsError));
  if (categoriesError) console.error("Categories error:", JSON.stringify(categoriesError));

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold">Products</h1>
        <form className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            name="q"
            placeholder="Search products..."
            className="pl-10"
            defaultValue={q ?? ""}
          />
        </form>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <a
          href="/products"
          className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
            !category ? "bg-foreground text-background" : "bg-muted hover:bg-muted/80"
          }`}
        >
          All
        </a>
        {categories?.map((cat) => (
          <a
            key={cat.id}
            href={`/products?category=${cat.slug}${q ? `&q=${q}` : ""}`}
            className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
              category === cat.slug
                ? "bg-foreground text-background"
                : "bg-muted hover:bg-muted/80"
            }`}
          >
            {cat.name}
          </a>
        ))}
      </div>

      {products && products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={JSON.parse(JSON.stringify(product))} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-muted-foreground">No products found.</p>
        </div>
      )}
    </div>
  );
}
