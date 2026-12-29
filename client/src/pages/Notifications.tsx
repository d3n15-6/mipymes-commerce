import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, Check, Loader2, Package } from "lucide-react";

export default function Notifications() {
  const notificationsQuery = trpc.notifications.list.useQuery();
  const utils = trpc.useUtils();
  const markRead = trpc.notifications.markRead.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
    },
  });
  const markAllRead = trpc.notifications.markAllRead.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
    },
  });
  const notifications = notificationsQuery.data ?? [];
  const unreadCount = notifications.filter(notification => !notification.readAt).length;

  return <div className="min-h-screen bg-slate-50"><Navbar /><main className="max-w-3xl mx-auto px-4 py-10"><div className="flex items-start justify-between gap-4 mb-8"><div><h1 className="text-3xl font-bold">Notificaciones</h1><p className="mt-2 text-slate-600">Actualizaciones de tus compras y de tu tienda.</p></div>{unreadCount > 0 && <Button variant="outline" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}><Check className="mr-2 h-4 w-4" />Marcar todo como leído</Button>}</div><Card><CardHeader><CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5 text-blue-600" />Avisos recientes</CardTitle></CardHeader><CardContent>{notificationsQuery.isLoading ? <div className="py-10 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></div> : notificationsQuery.isError ? <div className="rounded-lg bg-red-50 p-4 text-red-700">No se pudieron cargar tus notificaciones.</div> : notifications.length === 0 ? <div className="py-12 text-center text-slate-600"><Package className="mx-auto h-10 w-10 text-slate-300 mb-3" />No tienes notificaciones todavía.</div> : <div className="divide-y">{notifications.map(notification => <div key={notification.id} className={`flex gap-4 py-4 ${notification.readAt ? "opacity-65" : ""}`}><div className={`mt-1 rounded-full p-2 ${notification.readAt ? "bg-slate-100 text-slate-500" : "bg-blue-100 text-blue-700"}`}><Bell className="h-4 w-4" /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold text-slate-900">{notification.title}</h2>{!notification.readAt && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">Nueva</span>}</div><p className="mt-1 text-sm text-slate-600">{notification.message}</p><p className="mt-2 text-xs text-slate-400">{new Date(notification.createdAt).toLocaleString("es-PY")}</p></div>{!notification.readAt && <Button size="sm" variant="ghost" onClick={() => markRead.mutate({ notificationId: notification.id })} disabled={markRead.isPending}>Leer</Button>}</div>)}</div>}</CardContent></Card></main><Footer /></div>;
}
