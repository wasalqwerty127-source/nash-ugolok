import { APP_CONFIG } from "../config";

/**
 * Тактильный отклик на поддерживаемых смартфонах и планшетах.
 */
export function triggerHaptic(pattern = 20) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // Тихо игнорируем на устройствах без поддержки вибрации
  }
}

/**
 * Тихая отправка сообщения через Telegram Bot API.
 * Если токен/chat_id пустые или нет сети — завершается без ошибок и алертов.
 */
export async function sendTelegramNotification(text) {
  const token = APP_CONFIG.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = APP_CONFIG.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId || !text) {
    return false;
  }

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return false;
  }

  const controller =
    typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutId = controller
    ? setTimeout(() => controller.abort(), 7000)
    : null;

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML"
        }),
        signal: controller?.signal
      }
    );

    return response.ok;
  } catch {
    return false;
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}
