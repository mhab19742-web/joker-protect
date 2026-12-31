require("dotenv").config();

module.exports = {
  port: Number(process.env.PORT || 3000),
  telegramToken: process.env.TELEGRAM_BOT_TOKEN || "",
  telegramAdminId: process.env.TELEGRAM_ADMIN_ID || "",
  whatsappToken: process.env.WHATSAPP_ACCESS_TOKEN || "",
  whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
  whatsappVerifyToken: process.env.WHATSAPP_VERIFY_TOKEN || "",
  metaAppSecret: process.env.META_APP_SECRET || "",
  graphVersion: process.env.META_GRAPH_VERSION || "v23.0"
};