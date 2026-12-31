const fetch = require("node-fetch");
const config = require("./config");

async function handleTelegramUpdate(update) {
  const message = update.message;
  if (!message || !message.chat) return;
  const chatId = String(message.chat.id);
  if (chatId !== String(config.telegramAdminId)) return;

  const command = (message.text || "").trim().split(/\s+/)[0].toLowerCase();
  let reply;
  if (command === "/start" || command === "/help") {
    reply = "👑 لوحة مطور JOKER EL AKBAR\n/stats — حالة الخدمة\n/help — المساعدة";
  } else if (command === "/stats") {
    reply = "📊 الخدمة تعمل. الإحصائيات التفصيلية ستضاف بعد إعداد قاعدة البيانات.";
  } else {
    reply = "أمر غير معروف. استخدم /help";
  }

  if (!config.telegramToken) return;
  await fetch(`https://api.telegram.org/bot${config.telegramToken}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: reply })
  });
}

module.exports = { handleTelegramUpdate };