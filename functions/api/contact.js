export async function onRequestPost(context) {
    const { request, env } = context;
  
    const headers = {
      "Content-Type": "application/json; charset=utf-8",
    };
  
    let body;
    try {
      body = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: "JSON invalide." }), { status: 400, headers });
    }
  
    const name = String(body?.name || "").trim().slice(0, 80);
    const email = String(body?.email || "").trim().slice(0, 160);
    const message = String(body?.message || "").trim().slice(0, 4000);
    const token = String(body?.turnstileToken || "").trim();
  
    if (!name || !email || !message) {
      return new Response(JSON.stringify({ error: "Champs manquants." }), { status: 400, headers });
    }
  
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ error: "Email invalide." }), { status: 400, headers });
    }
  
    if (!token) {
      return new Response(JSON.stringify({ error: "Vérification anti-spam manquante." }), { status: 400, headers });
    }
  
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  
    // 1) Turnstile: validation serveur (obligatoire)
    const formData = new FormData();
    formData.append("secret", env.TURNSTILE_SECRET);
    formData.append("response", token);
    formData.append("remoteip", ip);
  
    const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData,
    });
  
    const verify = await verifyRes.json().catch(() => null);
  
    if (!verify?.success) {
      return new Response(JSON.stringify({ error: "Anti-spam: échec." }), { status: 403, headers });
    }
  
    // 2) Envoi email via Resend: POST https://api.resend.com/emails
    const emailPayload = {
      from: env.MAIL_FROM, // ex: "Site Etienne <contact@tondomaine.fr>"
      to: [env.MAIL_TO],   // ex: "etienne.amigo@icloud.com"
      subject: `Nouveau message — ${name}`,
      text:
  `Nom: ${name}
  Email: ${email}
  
  Message:
  ${message}
  
  IP: ${ip}`,
    };
  
    const send = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(emailPayload),
    });
  
    if (!send.ok) {
      return new Response(JSON.stringify({ error: "Envoi email impossible (provider)." }), { status: 502, headers });
    }
  
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
  }
  