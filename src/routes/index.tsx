import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, CreditCard, Dumbbell, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/AppShell";
import hero from "@/assets/gym-hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ArmonGym — Tu gimnasio en tu bolsillo" },
      { name: "description", content: "Consulta tu membresía, reserva clases grupales y sigue tu rutina con ArmonGym." },
      { property: "og:title", content: "ArmonGym — Tu gimnasio en tu bolsillo" },
      { property: "og:description", content: "Consulta tu membresía, reserva clases grupales y sigue tu rutina." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  { icon: CreditCard, t: "Membresía", d: "Estado, vencimiento y renovación simulada." },
  { icon: CalendarDays, t: "Clases", d: "Crossfit, Yoga, Spinning, Funcional y Zumba." },
  { icon: Ticket, t: "Reservas", d: "Reserva y cancela con cupos en tiempo real." },
  { icon: Dumbbell, t: "Rutinas", d: "Tu plan de entrenamiento siempre a mano." },
];

function Index() {
  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-hero text-primary-foreground">
        <img src={hero} alt="" width={1280} height={960} className="absolute inset-0 size-full object-cover opacity-25 mix-blend-luminosity" />
        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-6 sm:pb-28">
          <header className="flex items-center justify-between">
            <Logo />
            <Button asChild variant="secondary" size="sm"><Link to="/auth">Iniciar sesión</Link></Button>
          </header>
          <div className="mt-16 max-w-2xl sm:mt-24">
            <p className="mb-3 inline-block rounded-full bg-success/20 px-3 py-1 text-sm font-semibold">MVP académico</p>
            <h1 className="text-4xl font-extrabold leading-tight sm:text-6xl">Entrena con orden. Gestiona todo en un solo lugar.</h1>
            <p className="mt-5 text-lg opacity-85">Membresías, clases grupales, reservas y rutinas para los usuarios de ArmonGym.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-success text-success-foreground hover:bg-success/90">
                <Link to="/auth" search={{ modo: "registro" }}>Crear cuenta</Link>
              </Button>
              <Button asChild size="lg" variant="secondary"><Link to="/validacion">Ver validación del MVP</Link></Button>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, t, d }) => (
          <div key={t} className="rounded-xl border bg-card p-6 shadow-card">
            <Icon className="mb-4 size-6 text-primary" aria-hidden />
            <h2 className="font-bold">{t}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
