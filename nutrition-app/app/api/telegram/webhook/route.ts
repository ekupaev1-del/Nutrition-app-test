import { NextRequest, NextResponse } from "next/server";
import { Telegraf } from "telegraf";
import { createClient } from "@supabase/supabase-js";
import OpenAI from "openai";

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Инициализация клиентов (выполняется один раз при импорте)
const botToken = process.env.TELEGRAM_BOT_TOKEN;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const openaiApiKey = process.env.OPENAI_API_KEY;

if (!botToken || !supabaseUrl || !supabaseKey || !openaiApiKey) {
  console.error("❌ Ошибка: переменные окружения не загружены!");
  throw new Error("Missing required environment variables");
}

const bot = new Telegraf(botToken);
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});
const openai = new OpenAI({ apiKey: openaiApiKey });

// Импортируем обработчики из bot.ts (нужно будет рефакторить)
// Пока создадим базовую структуру

// Обработчик команды /start
bot.start(async (ctx) => {
  try {
    const telegram_id = ctx.from?.id;
    if (!telegram_id) {
      return ctx.reply("Ошибка: не удалось определить ваш Telegram ID");
    }

    // Проверяем, есть ли пользователь и заполнена ли анкета
    const { data: existingUser, error: selectError } = await supabase
      .from("users")
      .select("id, calories")
      .eq("telegram_id", telegram_id)
      .maybeSingle();

    if (selectError) {
      console.error("[bot] Ошибка проверки пользователя:", selectError);
      return ctx.reply("Ошибка базы данных. Попробуйте позже.");
    }

    let userId;
    const isQuestionnaireFilled = existingUser && existingUser.calories;

    if (existingUser) {
      userId = existingUser.id;
    } else {
      const { data: upserted, error: upsertError } = await supabase
        .from("users")
        .upsert({ telegram_id }, { onConflict: "telegram_id", ignoreDuplicates: false })
        .select("id")
        .single();

      if (upsertError || !upserted?.id) {
        return ctx.reply("Ошибка создания записи в базе. Попробуйте позже.");
      }

      userId = upserted.id;
    }

    if (!isQuestionnaireFilled) {
      const url = `https://nutrition-app4.vercel.app/?id=${userId}`;
      const welcomeImageUrl = "https://nutrition-app4.vercel.app/images/welcome-optimized.png";
      const welcomeText = `💪 <b>Добро пожаловать в Step One.</b>
Самое тяжелое вы уже сделали - первый шаг

<u>Я помогу вам настроить питание под вашу цель:</u>
- похудеть,
- набрать вес
- или просто чувствовать себя лучше и легче.

Чтобы мне определить, как вам правильно питаться,
ответьте на пару вопросов↓`;

      try {
        await ctx.replyWithPhoto(
          welcomeImageUrl,
          {
            caption: welcomeText,
            parse_mode: "HTML",
            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: "📝 Заполнить анкету",
                    web_app: { url }
                  }
                ]
              ]
            }
          }
        );
        return;
      } catch (error) {
        await ctx.reply(
          welcomeText,
          {
            parse_mode: "HTML",
            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: "📝 Заполнить анкету",
                    web_app: { url }
                  }
                ]
              ]
            }
          }
        );
        return;
      }
    }

    // Если анкета заполнена - показываем обычное меню
    const reportUrl = `https://nutrition-app4.vercel.app/report?id=${userId}`;
    const updateUrl = `https://nutrition-app4.vercel.app/?id=${userId}`;
    
    await ctx.reply("Добро пожаловать! Выберите действие:", {
      reply_markup: {
        keyboard: [
          [
            { text: "✏️ Обновить анкету", web_app: { url: updateUrl } }
          ],
          [
            { text: "📋 Получить отчет", web_app: { url: reportUrl } }
          ],
          [
            { text: "💡 Рекомендации" }
          ]
        ],
        resize_keyboard: true,
        one_time_keyboard: false
      }
    });
  } catch (err: any) {
    console.error("[bot] Критическая ошибка /start:", err);
    try {
      await ctx.reply("Произошла ошибка, попробуйте позже.");
    } catch (replyErr) {
      console.error("[bot] Ошибка отправки сообщения об ошибке:", replyErr);
    }
  }
});

// Webhook endpoint
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Обрабатываем обновление через бота
    await bot.handleUpdate(body);
    
    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("[webhook] Ошибка обработки webhook:", error);
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500 }
    );
  }
}

// Для проверки webhook (Telegram отправляет GET запрос)
export async function GET() {
  return NextResponse.json({ 
    message: "Telegram webhook endpoint",
    status: "ready"
  });
}


