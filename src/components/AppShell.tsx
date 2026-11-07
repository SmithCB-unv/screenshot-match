import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import {
  CalendarDays, ClipboardCheck, CreditCard, Dumbbell, LayoutDashboard, LogOut, Menu, Ticket, User, X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Inicio", icon: LayoutDashboard },
  { to: "/membresia", label: "Mi Membresía", icon: CreditCard },
  { to: "/clases", label: "Clases", icon: CalendarDays },
  { to: "/reservas", label: "Mis Reservas", icon: Ticket },
  { to: "/rutina", label: "Mi Rutina", icon: Dumbbell },
  { to: "/perfil", label: "Perfil", icon: User },
  { to: "/validacion", label: "Validación del MVP", icon: ClipboardCheck },
] as const;

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2 font-display text-lg font-bold", className)}>
      <span className="grid size-8 place-items-center rounded-lg bg-success text-success-foreground">
        <Dumbbell className="size-4" aria-hidden />
      </span>
      ArmonGym
    </span>
  );
}

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();

  async function salir() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1" aria-label="Principal">
      {NAV.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground" }}
        >
          <Icon className="size-4" aria-hidden /> {label}
        </Link>
      ))}
      <button
        onClick={salir}
        className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent"
      >
        <LogOut className="size-4" aria-hidden /> Cerrar sesión
      </button>
    </nav>
  );

  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col gap-8 bg-sidebar p-5 text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen">
        <Logo />
        {nav}
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between bg-sidebar px-4 py-3 text-sidebar-foreground lg:hidden">
        <Logo />
        <Button variant="ghost" size="icon" aria-label="Abrir menú" onClick={() => setOpen(true)} className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
          <Menu />
        </Button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 flex flex-col gap-6 bg-sidebar p-5 text-sidebar-foreground lg:hidden">
          <div className="flex items-center justify-between">
            <Logo />
            <Button variant="ghost" size="icon" aria-label="Cerrar menú" onClick={() => setOpen(false)} className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
              <X />
            </Button>
          </div>
          {nav}
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-10">
        <h1 className="mb-6 text-2xl font-bold sm:text-3xl">{title}</h1>
        {children}
      </main>
    </div>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-xl border bg-card p-5 shadow-card", className)}>{children}</section>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed bg-card p-8 text-center text-muted-foreground">{children}</p>;
}
