"use client";

import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/store";
import { ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/types";
import { useState } from "react";

export function AddToCartButton({ product }: { product: Product }) {
  const addItem = useCart((s) => s.addItem);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <Button
      size="lg"
      className="w-full"
      onClick={handleAdd}
      disabled={product.stock <= 0}
    >
      <ShoppingCart className="mr-2 h-5 w-5" />
      {added ? "Added!" : product.stock > 0 ? "Add to Cart" : "Out of Stock"}
    </Button>
  );
}
