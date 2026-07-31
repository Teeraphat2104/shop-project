import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { ProductCard } from "@/components/product-card";

export default async function Home() {
  const supabase = await createClient();

  const { data: featuredProducts, error: productsError } = await supabase
    .from("products")
    .select("*")
    .eq("featured", true)
    .limit(4);

  const { data: categories, error: categoriesError } = await supabase
    .from("categories")
    .select("*")
    .limit(6);

  if (productsError) console.error("Products error:", JSON.stringify(productsError));
  if (categoriesError) console.error("Categories error:", JSON.stringify(categoriesError));

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-muted/30">
        <div className="container mx-auto px-4 py-24 md:py-32">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Simple, clean
              <br />
              shopping.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-md">
              Minimalist products curated for quality. No clutter, just what matters.
            </p>
            <div className="mt-8 flex gap-4">
              <Link href="/products">
                <Button size="lg">Shop Now</Button>
              </Link>
              <Link href="/products?featured=true">
                <Button size="lg" variant="outline">Featured</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <section className="container mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold mb-8">Browse Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="group rounded-lg border bg-card p-6 text-center hover:shadow-md transition-shadow"
              >
                <span className="text-sm font-medium group-hover:text-primary transition-colors">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts && featuredProducts.length > 0 && (
        <section className="container mx-auto px-4 py-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Featured</h2>
            <Link href="/products?featured=true" className="text-sm text-muted-foreground hover:text-foreground">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={JSON.parse(JSON.stringify(product))} />
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {(!featuredProducts || featuredProducts.length === 0) && (
        <section className="container mx-auto px-4 py-16 text-center">
          <p className="text-muted-foreground">
            No products yet. Add some via the admin dashboard or run the seed script.
          </p>
        </section>
      )}
    </div>
  );
}
