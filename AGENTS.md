<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture
- Layers: entities in src/domain, data access only in src/repositories, use cases/rules in src/services, routes act as controllers — mirrors a planned Spring Boot migration.
- Seat-count writes go through transactional SQL functions (reservar_clase, cancelar_reserva), never direct table writes — keeps capacity rules atomic.
- Web membership simulations are read-only; the persistent renewal adapter and deprecated renovar_membresia function must reject activation until a verified-payment flow exists — prevents self-awarded paid plans while preserving academic estimates.
- TypeScript controllers call injected class-based services and repository interfaces; persistent and in-memory adapters share contracts so domain behavior can be tested without network access.
- The standalone Java project in backend is a separate local Spring Boot application, not part of the TanStack runtime; JPA services use transactions and pessimistic locks for capacity and renewal writes, preserving the migration boundary.
