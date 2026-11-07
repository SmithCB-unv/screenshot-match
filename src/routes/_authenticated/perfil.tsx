import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { toast } from "sonner";
import { AppShell, Panel } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { perfilQuery } from "@/services/queries";
import { UsuarioRepository } from "@/repositories";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/perfil")({
  head: () => seo("Mi perfil", "Consulta y edita tu información personal."),
  component: Perfil,
});

const schema = z.object({
  nombre: z.string().trim().min(3, "El nombre es obligatorio").max(100),
  telefono: z.string().trim().regex(/^[0-9+\s-]{7,15}$/, "Teléfono no válido").or(z.literal("")),
});

function Perfil() {
  const qc = useQueryClient();
  const { data: u } = useQuery(perfilQuery);
  const f = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { nombre: "", telefono: "" } });
  useEffect(() => { if (u) f.reset({ nombre: u.nombre, telefono: u.telefono ?? "" }); }, [u, f]);
  const save = useMutation({
    mutationFn: (v: z.infer<typeof schema>) => UsuarioRepository.update(v.nombre, v.telefono || null),
    onSuccess: () => { toast.success("Perfil actualizado correctamente"); qc.invalidateQueries({ queryKey: ["perfil"] }); },
    onError: (e) => toast.error(e.message),
  });
  const e = f.formState.errors;

  return (
    <AppShell title="Mi perfil">
      <Panel className="max-w-lg">
        <dl className="mb-6 grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-muted-foreground">Correo</dt><dd className="font-medium break-all">{u?.correo}</dd></div>
          <div><dt className="text-muted-foreground">Miembro desde</dt><dd className="font-medium">{u && new Date(u.createdAt).toLocaleDateString("es-CO")}</dd></div>
        </dl>
        <form onSubmit={f.handleSubmit((v) => save.mutate(v))} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="nombre">Nombre completo</Label>
            <Input id="nombre" {...f.register("nombre")} aria-invalid={!!e.nombre} />
            {e.nombre && <p className="text-sm text-destructive">{e.nombre.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="telefono">Teléfono</Label>
            <Input id="telefono" type="tel" placeholder="300 123 4567" {...f.register("telefono")} aria-invalid={!!e.telefono} />
            {e.telefono && <p className="text-sm text-destructive">{e.telefono.message}</p>}
          </div>
          <Button disabled={save.isPending}>Guardar cambios</Button>
        </form>
      </Panel>
    </AppShell>
  );
}
