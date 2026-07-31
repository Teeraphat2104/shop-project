import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-bold mb-4">STORE</h3>
            <p className="text-sm text-muted-foreground">
              Clean, minimal e-commerce powered by Next.js and Supabase.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-4">Shop</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/products" className="hover:text-foreground">All Products</Link></li>
              <li><Link href="/products?featured=true" className="hover:text-foreground">Featured</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">Account</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/auth/login" className="hover:text-foreground">Sign In</Link></li>
              <li><Link href="/auth/register" className="hover:text-foreground">Register</Link></li>
              <li><Link href="/account/orders" className="hover:text-foreground">Orders</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><span className="hover:text-foreground cursor-pointer">Contact Us</span></li>
              <li><span className="hover:text-foreground cursor-pointer">Shipping Info</span></li>
              <li><span className="hover:text-foreground cursor-pointer">Returns</span></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} STORE. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
