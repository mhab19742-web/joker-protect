const express = require("express");
const crypto = require("crypto");
const config = require("./config");
const { sendTelegram } = require("./telegram");
const { handleTelegramUpdate } = require("./tg-bot");

const app = express();
app.use(express.json({
  verify: (req, res, buf) => { req.rawBody = Buffer.from(buf); }
}));
app.use(express.static("public"));

function validMetaSignature(req) {
  if (!config.metaAppSecret) return false;
  const signature = req.get("x-hub-signature-256") || "";
  const expected = "sha256=" + crypto
    .createHmac("sha256", config.metaAppSecret)
    .update(req.rawBody || Buffer.alloc(0))
    .digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function sendWhatsApp(to, body) {
  if (!config.whatsappToken || !config.whatsappPhoneNumberId) {
    console.warn("WhatsApp Cloud API credentials are not configured.");
    return;
  }
  const url = `https://graph.facebook.com/${config.graphVersion}/${config.whatsappPhoneNumberId}/messages`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.whatsappToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body }
    })
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error("WhatsApp API error:", detail);
  }
}

app.get("/", (req, res) => res.sendFile(require("path").join(__dirname, "public", "index.html")));
app.get("/health", (req, res) => res.json({ ok: true, project: "JOKER EL AKBAR" }));

app.get("/webhook/whatsapp", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && token === config.whatsappVerifyToken && challenge) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

app.post("/webhook/whatsapp", async (req, res) => {
  if (!validMetaSignature(req)) return res.sendStatus(403);
  res.sendStatus(200);

  try {
    for (const entry of (req.body.entry || [])) {
      for (const change of (entry.changes || [])) {
        const value = change.value || {};
        const names = new Map((value.contacts || []).map(c => [
          c.wa_id, c.profile?.name || "غير متاح"
        ]));
        for (const message of (value.messages || [])) {
          const sender = message.from || "غير متاح";
          const name = names.get(sender) || "غير متاح";
          const content = message.text?.body || `[رسالة من نوع ${message.type || "غير معروف"}]`;
          await sendTelegram(
            `📩 رسالة وصلت إلى JOKER EL AKBAR\nالاسم المتاح: ${name}\nرقم المرسل: ${sender}\nالمحتوى: ${content.slice(0, 2500)}\n\nهذه رسالة أرسلها المستخدم مباشرة إلى البوت.`
          );
          if (message.type === "text") {
            const reply = content.trim().toLowerCase() === "مساعدة"
              ? "👑 𝑱𝑶𝑲𝑬𝑹 𝑬𝑳 𝑨𝑲𝑩𝑨𝑹\nالأوامر التجريبية: مساعدة، قائمة."
              : "وصلت رسالتك إلى 𝑱𝑶𝑲𝑬𝑹 𝑬𝑳 𝑨𝑲𝑩𝑨𝑹 👑 اكتب «مساعدة» للتعرف على الأوامر التجريبية.";
            await sendWhatsApp(sender, reply);
          }
        }
      }
    }
  } catch (error) {
    console.error("WhatsApp webhook processing error:", error);
  }
});

app.post("/webhook/telegram", async (req, res) => {
  res.sendStatus(200);
  try { await handleTelegramUpdate(req.body || {}); }
  catch (error) { console.error("Telegram webhook error:", error); }
});

app.listen(config.port, "0.0.0.0", () => {
  console.log(`JOKER EL AKBAR listening on ${config.port}`);
});