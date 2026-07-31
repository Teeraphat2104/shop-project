import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  paid: "bg-green-100 text-green-800",
  shipped: "bg-blue-100 text-blue-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/");

  const { data: orders } = await supabase
    .from("orders")
    .select("*, order_items(*, product:products(name)), profiles(full_name, email)")
    .order("created_at", { ascending: false });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Orders</h1>

      <div className="border rounded-lg">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="text-left p-3 text-sm font-medium">Order</th>
              <th className="text-left p-3 text-sm font-medium">Customer</th>
              <th className="text-left p-3 text-sm font-medium">Items</th>
              <th className="text-left p-3 text-sm font-medium">Total</th>
              <th className="text-left p-3 text-sm font-medium">Status</th>
              <th className="text-left p-3 text-sm font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders?.map((order) => (
              <tr key={order.id} className="border-b last:border-0">
                <td className="p-3 text-sm font-mono">{order.id.slice(0, 8)}</td>
                <td className="p-3 text-sm">
                  {(order.profiles as any)?.full_name || "—"}
                  <br />
                  <span className="text-muted-foreground">
                    {(order.profiles as any)?.email || "—"}
                  </span>
                </td>
                <td className="p-3 text-sm">
                  {order.order_items?.length || 0} item(s)
                </td>
                <td className="p-3 text-sm font-medium">{formatPrice(order.total)}</td>
                <td className="p-3">
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || "bg-muted"}`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="p-3 text-sm text-muted-foreground">
                  {formatDate(order.created_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
