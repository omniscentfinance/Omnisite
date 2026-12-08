// Supabase Edge Function — waitlist-notify
// Manda una mail a Thomas ogni volta che qualcuno si iscrive alla lista di lancio.
// La chiama un Database Webhook di Supabase sull'INSERT della tabella public.waitlist.
//
// Secret richiesti (Supabase → Edge Functions → Secrets):
//   RESEND_API_KEY           chiave API di Resend (resend.com)
//   WAITLIST_NOTIFY_TO       indirizzo che riceve l'avviso (lo stesso dell'account Resend,
//                            finché non verifichi un dominio tuo)
//   WAITLIST_WEBHOOK_SECRET  una parola segreta qualsiasi, uguale a quella messa nel webhook
// Facoltativo:
//   WAITLIST_NOTIFY_FROM     mittente, es. "Omniscent <lancio@omniscent.space>" dopo aver
//                            verificato il dominio su Resend. Senza: onboarding@resend.dev
//
// Verify JWT: DISATTIVATO (la protezione è l'header x-webhook-secret).

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const TO = Deno.env.get("WAITLIST_NOTIFY_TO") ?? "";
const SECRET = Deno.env.get("WAITLIST_WEBHOOK_SECRET") ?? "";
const FROM = Deno.env.get("WAITLIST_NOTIFY_FROM") || "Omniscent <onboarding@resend.dev>";

// Valori del menu "Cosa ti interessa di più" nel form (LangContext → launch.interests).
const INTEREST: Record<string, string> = {
  software: "Software di analisi e test avanzati",
  strategia: "Validazione della mia strategia",
  formazione: "Percorsi formativi",
  portafoglio: "Tracciamento e miglioramento del portafoglio di investimento",
  consulenze: "Consulenze private",
  // valori del vecchio menu, per eventuali iscrizioni già raccolte
  referto: "Il referto sulla mia operatività (vecchio menu)",
  corso: "Imparare il metodo da zero (vecchio menu)",
  advanced: "Contesto di mercato continuo (vecchio menu)",
  coaching: "Lavoro uno-a-uno (vecchio menu)",
  curioso: "Sto solo guardando (vecchio menu)",
};

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (!SECRET || req.headers.get("x-webhook-secret") !== SECRET) return json({ error: "unauthorized" }, 401);
  if (!RESEND_API_KEY || !TO) return json({ error: "missing secrets" }, 500);

  let payload: any;
  try {
    payload = await req.json();
  } catch {
    return json({ error: "bad json" }, 400);
  }

  // Formato del Database Webhook: { type, table, schema, record, old_record }
  if (payload?.type !== "INSERT" || payload?.table !== "waitlist" || !payload?.record) {
    return json({ skipped: true });
  }
  const r = payload.record;

  const when = new Date(r.created_at ?? Date.now()).toLocaleString("it-IT", {
    timeZone: "Europe/Rome",
    dateStyle: "long",
    timeStyle: "short",
  });
  const interest = INTEREST[String(r.interest ?? "").toLowerCase()] ?? (r.interest || "—");
  const who = r.name ? `${r.name} (${r.email})` : r.email;

  const rows: [string, string][] = [
    ["Nome", r.name || "—"],
    ["Email", r.email],
    ["Interesse", interest],
    ["Lingua", r.lang || "—"],
    ["Da dove", r.source || "—"],
    ["Quando", when],
  ];

  const html = `
  <div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0b0b10;color:#e8e8ef;border-radius:14px">
    <p style="margin:0 0 6px;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#a78bfa">Lista di lancio</p>
    <h1 style="margin:0 0 18px;font-size:20px;font-weight:600;color:#fff">Nuova iscrizione</h1>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:8px 0;color:#9a9aa8;width:110px;border-top:1px solid #222">${esc(k)}</td><td style="padding:8px 0;color:#fff;border-top:1px solid #222">${esc(v)}</td></tr>`,
        )
        .join("")}
    </table>
    <p style="margin:18px 0 0;font-size:12px;color:#6b6b78">Tutti gli iscritti: Supabase → Table editor → waitlist.</p>
  </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      subject: `Nuovo iscritto al lancio: ${who}`,
      html,
      text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
      reply_to: r.email,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    console.error("resend error", res.status, detail);
    return json({ error: "send failed", status: res.status }, 502);
  }
  return json({ ok: true });
});
