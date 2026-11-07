export const seo = (title: string, description: string) => ({
  meta: [
    { title: `${title} — ArmonGym` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — ArmonGym` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});

export const fechaLarga = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("es-CO", { weekday: "short", day: "numeric", month: "short" });
