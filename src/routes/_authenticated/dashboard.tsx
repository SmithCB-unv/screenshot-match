import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, CreditCard, Dumbbell, Ticket } from "lucide-react";
import type { ReactNode } from "react";
import { AppShell, Panel } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { clasesQuery, membresiaQuery, perfilQuery, reservasQuery, rutinaQuery } from "@/services/queries";
import { fechaLarga, seo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => seo("Inicio", "Resumen de tu membresía, clases, reservas y rutina."),
  component: Dashboard,
});

function Card({ icon, title, to, children }: { icon: ReactNode; title: string; to: "/membresia" | "/clases" | "/reservas" | "/rutina"; children: ReactNode }) {
  return (
    <Link to={to} className="block transition-transform hover:-translate-y-0.5">
      <Panel className="h-full">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">{icon}{title}</div>
        {children}
      </Panel>
    </Link>
  );
}

function Dashboard() {
  const perfil = useQuery(perfilQuery).data;
  const m = useQuery(membresiaQuery).data;
  const clases = useQuery(clasesQuery).data ?? [];
  const reservas = useQuery(reservasQuery).data ?? [];
  const rutina = useQuery(rutinaQuery).data ?? [];
  const estado = m?.estado();

  return (
    <AppShell title={`Hola${perfil ? `, ${perfil.nombre.split(" ")[0]}` : ""} 👋`}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card icon={<CreditCard className="size-4" />} title="Membresía" to="/membresia">
          {m ? (
            <>
              <div className="flex items-center gap-2"><span className="text-2xl font-bold">{m.plan}</span>
                <Badge variant={estado === "Activa" ? "success" : "danger"}>{estado}</Badge></div>
              <p className="mt-1 text-sm text-muted-foreground">{m.diasRestantes()} días restantes</p>
            </>
          ) : <p className="text-muted-foreground">Sin membresía</p>}
        </Card>
        <Card icon={<CalendarDays className="size-4" />} title="Próximas clases" to="/clases">
          <p className="text-2xl font-bold">{clases.length}</p>
          <p className="mt-1 truncate text-sm text-muted-foreground">{clases[0] ? `${clases[0].nombre} · ${fechaLarga(clases[0].fecha)} ${clases[0].hora}` : "Sin clases"}</p>
        </Card>
        <Card icon={<Ticket className="size-4" />} title="Reservas activas" to="/reservas">
          <p className="text-2xl font-bold">{reservas.length}</p>
          <p className="mt-1 truncate text-sm text-muted-foreground">{reservas[0] ? `Próxima: ${reservas[0].clase.nombre}` : "Aún no reservas"}</p>
        </Card>
        <Card icon={<Dumbbell className="size-4" />} title="Rutina actual" to="/rutina">
          <p className="text-2xl font-bold">{rutina.length} ejercicios</p>
          <p className="mt-1 truncate text-sm text-muted-foreground">{[...new Set(rutina.map((r) => r.nombreRutina))].join(" · ") || "Sin rutina"}</p>
        </Card>
      </div>
    </AppShell>
  );
}
