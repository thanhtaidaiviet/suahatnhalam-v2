import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type TelegramSendMessageResponse = {
  ok: boolean;
  description?: string;
};

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  constructor(private readonly configService: ConfigService) {}

  async sendMessage(text: string, messageThreadId?: number) {
    const token = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    const chatId = this.configService.get<string>('TELEGRAM_CHAT_ID');
    const defaultThreadId = this.configService.get<number>('TELEGRAM_MESSAGE_THREAD_ID') || 366;
    const threadId = messageThreadId || defaultThreadId;

    if (!token || !chatId) return;

    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          message_thread_id: threadId,
          text,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
      });

      const json = (await res.json().catch(() => null)) as TelegramSendMessageResponse | null;
      if (!res.ok || !json?.ok) {
        this.logger.warn(
          `Telegram sendMessage failed: ${res.status} ${json?.description || ''}`.trim(),
        );
      }
    } catch (err: any) {
      this.logger.warn(`Telegram sendMessage error: ${err?.message || String(err)}`);
    }
  }
}

