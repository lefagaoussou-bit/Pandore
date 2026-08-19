import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { AlertCircle, ArrowLeft, ClipboardList, Loader2, RefreshCw } from "lucide-react";
import { Link } from "wouter";

const statusLabels = {
  received: "Reçue",
  preparing: "En préparation",
  delivered: "Livrée",
} as const;

const formatPrice = (value: number) => `${value.toLocaleString("fr-FR")} FCFA`;

export default function AdminOrders() {
  const ordersQuery = trpc.orders.list.useQuery(undefined, { retry: false });
  const utils = trpc.useUtils();
  const updateStatus = trpc.orders.updateStatus.useMutation({
    onSuccess: () => utils.orders.list.invalidate(),
  });

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">Pandore</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Suivi des commandes</h1>
            <p className="mt-2 text-muted-foreground">Consulte les commandes enregistrées et mets à jour leur avancement.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => ordersQuery.refetch()} disabled={ordersQuery.isFetching}>
              <RefreshCw className={`mr-2 h-4 w-4 ${ordersQuery.isFetching ? "animate-spin" : ""}`} />
              Actualiser
            </Button>
            <Link href="/">
              <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" />Retour au site</Button>
            </Link>
          </div>
        </div>

        {ordersQuery.isLoading && (
          <Card><CardContent className="flex min-h-40 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></CardContent></Card>
        )}

        {ordersQuery.error && (
          <Card className="border-destructive/30">
            <CardContent className="flex items-start gap-3 p-6 text-destructive">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div><p className="font-medium">Accès administrateur requis</p><p className="mt-1 text-sm">Connecte-toi avec le compte propriétaire du site pour consulter les commandes.</p></div>
            </CardContent>
          </Card>
        )}

        {ordersQuery.data && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2"><ClipboardList className="h-5 w-5 text-primary" />{ordersQuery.data.length} commande{ordersQuery.data.length > 1 ? "s" : ""}</CardTitle>
            </CardHeader>
            <CardContent>
              {ordersQuery.data.length === 0 ? (
                <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">Aucune commande enregistrée pour le moment.</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border">
                  <table className="w-full min-w-[820px] text-left text-sm">
                    <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                      <tr><th className="px-4 py-3">Commande</th><th className="px-4 py-3">Client</th><th className="px-4 py-3">Articles</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Statut</th></tr>
                    </thead>
                    <tbody className="divide-y">
                      {ordersQuery.data.map(order => (
                        <tr key={order.id} className="align-top hover:bg-muted/30">
                          <td className="px-4 py-4 font-semibold">{order.orderNumber}</td>
                          <td className="px-4 py-4"><p className="font-medium">{order.customerName}</p><p className="text-xs text-muted-foreground">{order.customerPhone}</p><p className="max-w-[220px] text-xs text-muted-foreground">{order.deliveryAddress}</p></td>
                          <td className="px-4 py-4"><ul className="space-y-1">{order.items.map(item => <li key={item.id}>{item.quantity} × {item.name}</li>)}</ul></td>
                          <td className="px-4 py-4 font-semibold">{formatPrice(order.total)}</td>
                          <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">{new Date(order.createdAt).toLocaleString("fr-FR")}</td>
                          <td className="px-4 py-4"><Select value={order.status} onValueChange={status => updateStatus.mutate({ id: order.id, status: status as keyof typeof statusLabels })} disabled={updateStatus.isPending}><SelectTrigger className="w-44"><SelectValue>{statusLabels[order.status]}</SelectValue></SelectTrigger><SelectContent>{Object.entries(statusLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
