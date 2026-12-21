import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const empty = { name: "", phone: "", coverageDepartments: "" };

export default function CarrierAdmin() {
  const utils = trpc.useUtils();
  const { data: carriers = [] } = trpc.delivery.carriers.useQuery();
  const [form, setForm] = useState(empty);
  const register = trpc.delivery.registerCarrier.useMutation({
    onSuccess: async () => { setForm(empty); await utils.delivery.carriers.invalidate(); toast.success("Transportadora guardada"); },
    onError: error => toast.error(error.message),
  });

  return (
    <Card className="mt-6">
      <CardHeader><CardTitle>Transportadoras nacionales</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="grid gap-2 md:grid-cols-4">
          <Input placeholder="Nombre" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <Input placeholder="Teléfono" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <Input placeholder="Departamentos" value={form.coverageDepartments} onChange={e => setForm({ ...form, coverageDepartments: e.target.value })} />
          <Button disabled={register.isPending || form.name.trim().length < 2} onClick={() => register.mutate(form)}>Guardar</Button>
        </div>
        {carriers.map(carrier => <p key={carrier.id} className="border-b py-2 text-sm">{carrier.name}{carrier.phone ? ` · ${carrier.phone}` : ""}</p>)}
      </CardContent>
    </Card>
  );
}
