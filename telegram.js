const fetch = require("node-fetch");
const config = require("./config");

async function sendTelegram(text) {
  if (!config.telegramToken || !config.telegramAdminId) {
    console.warn("Telegram credentials are not configured.");
    return;
  }
  const response = await fetch(
    `https://api.telegram.org/bot${config.telegramToken}/sendMessage`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: config.telegramAdminId,
        text: String(text).slice(0, 3900),
        disable_web_page_preview: true
      })
    }
  );
  if (!response.ok) throw new Error(`Telegram API error: ${response.status}`);
}

module.exports = { sendTelegram };