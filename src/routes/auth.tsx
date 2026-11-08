import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/AppShell";

type Modo = "login" | "registro" | "recuperar";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { modo?: Modo | undefined } => ({
    modo: s["modo"] === "registro" || s["modo"] === "recuperar" ? s["modo"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Ingresar — ArmonGym" },
      { name: "description", content: "Inicia sesión o crea tu cuenta de ArmonGym." },
      { property: "og:title", content: "Ingresar — ArmonGym" },
      { property: "og:description", content: "Inicia sesión o crea tu cuenta de ArmonGym." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const correo = z.string().trim().min(1, "El correo es obligatorio").email("Correo no válido");
const password = z.string().min(8, "Mínimo 8 caracteres");
const registroSchema = z.object({ nombre: z.string().trim().min(3, "El nombre es obligatorio").max(100), correo, password });
const loginSchema = z.object({ correo, password: z.string().min(1, "La contraseña es obligatoria") });
const recuperarSchema = z.object({ correo });

function Field({ id, label, error, ...rest }: { id: string; label: string; error?: string | undefined } & React.ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} {...rest} />
      {error && <p id={`${id}-err`} className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

function AuthPage() {
  const modo: Modo = Route.useSearch().modo ?? "login";
  const navigate = useNavigate();
  const [aviso, setAviso] = useState<string | null>(null);
  const setModo = (m: Modo) => {
    setAviso(null);
    navigate({ to: "/auth", search: { modo: m === "login" ? undefined : m }, replace: true });
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-hero p-10 text-primary-foreground lg:flex">
        <Link to="/"><Logo /></Link>
        <p className="max-w-md text-3xl font-bold leading-snug">Tu membresía, tus clases y tu rutina, siempre contigo.</p>
      </div>
      <div className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 inline-block text-primary lg:hidden"><Logo /></Link>
          <h1 className="text-2xl font-bold">
            {modo === "registro" ? "Crear cuenta" : modo === "recuperar" ? "Recuperar contraseña" : "Iniciar sesión"}
          </h1>
          {aviso ? (
            <div className="mt-6 rounded-lg bg-accent p-4 text-sm text-accent-foreground" role="status">{aviso}</div>
          ) : modo === "registro" ? (
            <Registro onDone={setAviso} />
          ) : modo === "recuperar" ? (
            <Recuperar onDone={setAviso} />
          ) : (
            <Login />
          )}
          <div className="mt-6 space-y-2 text-sm text-muted-foreground">
            {modo !== "login" && <button className="text-primary underline" onClick={() => setModo("login")}>Ya tengo cuenta</button>}
            {modo === "login" && (
              <>
                <p>¿No tienes cuenta? <button className="font-semibold text-primary underline" onClick={() => setModo("registro")}>Regístrate</button></p>
                <button className="text-primary underline" onClick={() => setModo("recuperar")}>Olvidé mi contraseña</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Registro({ onDone }: { onDone: (m: string) => void }) {
  const f = useForm<z.infer<typeof registroSchema>>({ resolver: zodResolver(registroSchema) });
  const submit = f.handleSubmit(async (v) => {
    const { data, error } = await supabase.auth.signUp({
      email: v.correo, password: v.password,
      options: { emailRedirectTo: window.location.origin + "/dashboard", data: { nombre: v.nombre } },
    });
    if (error) { toast.error(/registered|exists/i.test(error.message) ? "Este correo ya está registrado" : error.message); return; }
    if (data.user && data.user.identities?.length === 0) { toast.error("Este correo ya está registrado"); return; }
    onDone("¡Registro exitoso! Revisa tu correo para confirmar tu cuenta y luego inicia sesión.");
  });
  const e = f.formState.errors;
  return (
    <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
      <Field id="nombre" label="Nombre completo" autoComplete="name" error={e.nombre?.message} {...f.register("nombre")} />
      <Field id="correo" label="Correo electrónico" type="email" autoComplete="email" error={e.correo?.message} {...f.register("correo")} />
      <Field id="password" label="Contraseña" type="password" autoComplete="new-password" error={e.password?.message} {...f.register("password")} />
      <Button className="w-full" disabled={f.formState.isSubmitting}>Registrarme</Button>
    </form>
  );
}

function Login() {
  const navigate = useNavigate();
  const f = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });
  const submit = f.handleSubmit(async (v) => {
    const { error } = await supabase.auth.signInWithPassword({ email: v.correo, password: v.password });
    if (error) { toast.error(/confirm/i.test(error.message) ? "Confirma tu correo antes de ingresar" : "Correo o contraseña incorrectos"); return; }
    toast.success("¡Bienvenido!");
    navigate({ to: "/dashboard" });
  });
  const e = f.formState.errors;
  return (
    <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
      <Field id="correo" label="Correo" type="email" autoComplete="email" error={e.correo?.message} {...f.register("correo")} />
      <Field id="password" label="Contraseña" type="password" autoComplete="current-password" error={e.password?.message} {...f.register("password")} />
      <Button className="w-full" disabled={f.formState.isSubmitting}>Ingresar</Button>
    </form>
  );
}

function Recuperar({ onDone }: { onDone: (m: string) => void }) {
  const f = useForm<z.infer<typeof recuperarSchema>>({ resolver: zodResolver(recuperarSchema) });
  const submit = f.handleSubmit(async (v) => {
    const { error } = await supabase.auth.resetPasswordForEmail(v.correo, { redirectTo: window.location.origin + "/reset-password" });
    if (error) { toast.error(error.message); return; }
    onDone("Si el correo existe, recibirás un enlace para restablecer tu contraseña.");
  });
  return (
    <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
      <Field id="correo" label="Correo" type="email" error={f.formState.errors.correo?.message} {...f.register("correo")} />
      <Button className="w-full" disabled={f.formState.isSubmitting}>Enviar enlace</Button>
    </form>
  );
}
