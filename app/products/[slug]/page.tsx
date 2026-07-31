import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AddToCartButton } from "./add-to-cart";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("*, category:categories(*)")
    .eq("slug", slug)
    .single();

  if (productError) console.error("Product error:", JSON.stringify(productError));

  if (!product) notFound();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16">
        {/* Images */}
        <div>
          {product.images?.[0] ? (
            <div className="aspect-square relative bg-muted rounded-lg overflow-hidden">
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                className="object-cover"
                priority
              />
            </div>
          ) : (
            <div className="aspect-square bg-muted rounded-lg flex items-center justify-center text-muted-foreground">
              No image available
            </div>
          )}
          {product.images && product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2 mt-2">
              {(product.images as string[]).map((img, i) => (
                <div key={i} className="aspect-square relative bg-muted rounded overflow-hidden">
                  <Image src={img} alt="" fill className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          {product.category && (
            <Badge variant="secondary" className="mb-2">
              {product.category.name}
            </Badge>
          )}
          <h1 className="text-3xl font-bold">{product.name}</h1>
          <p className="text-3xl font-bold mt-4">{formatPrice(product.price)}</p>

          <Separator className="my-6" />

          {product.description && (
            <p className="text-muted-foreground leading-relaxed mb-6">
              {product.description}
            </p>
          )}

          <div className="mb-6">
            {product.stock > 0 ? (
              <Badge variant="outline" className="text-green-600">
                In stock ({product.stock} available)
              </Badge>
            ) : (
              <Badge variant="destructive">Out of stock</Badge>
            )}
          </div>

          <AddToCartButton product={JSON.parse(JSON.stringify(product))} />
        </div>
      </div>
    </div>
  );
}
