import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { authService } from "@/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nueva contraseña — ArmonGym" },
      { name: "description", content: "Define una nueva contraseña para tu cuenta ArmonGym." },
      { property: "og:title", content: "Nueva contraseña — ArmonGym" },
      { property: "og:description", content: "Define una nueva contraseña para tu cuenta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Reset,
});

function Reset() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const navigate = useNavigate();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setErr("Mínimo 8 caracteres");
    try {
      await authService.actualizarContrasena(pw);
      toast.success("Contraseña actualizada");
      navigate({ to: "/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No fue posible actualizar la contraseña");
    }
  }
  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-xl border bg-card p-6 shadow-card">
        <h1 className="text-xl font-bold">Nueva contraseña</h1>
        <div className="space-y-1.5">
          <Label htmlFor="pw">Contraseña</Label>
          <Input id="pw" type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} />
          {err && <p className="text-sm text-destructive">{err}</p>}
        </div>
        <Button className="w-full">Guardar</Button>
      </form>
    </div>
  );
}
