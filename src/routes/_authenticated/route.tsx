import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { authService } from "@/services";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const usuarioId = await authService.obtenerUsuarioId();
    if (!usuarioId) throw redirect({ to: "/auth" });
  },
  component: () => <Outlet />,
});
