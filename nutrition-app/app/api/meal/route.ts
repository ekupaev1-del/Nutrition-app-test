import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import OpenAI from "openai";

export const dynamic = 'force-dynamic';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

// Инициализация OpenAI - делаем ленивую инициализацию, чтобы не падать при сборке
function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === '') {
    console.error("[/api/meal] OPENAI_API_KEY is not set");
    throw new Error("OPENAI_API_KEY is not configured");
  }
  return new OpenAI({ apiKey });
}

export async function POST(req: Request) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  try {
    const body = await req.json();
    const { userId, meal_text, image, audio } = body;

    if (!userId) {
      return NextResponse.json(
        { ok: false, error: "userId обязателен" },
        { status: 400, headers: corsHeaders }
      );
    }

    // Проверяем существование пользователя и получаем его id и telegram_id
    // ВАЖНО: бот использует telegram_id как user_id в diary
    // Если у пользователя есть telegram_id - используем его, иначе используем id из users
    const { data: user, error: userError } = await supabase
      .from("users")
      .select("id, telegram_id")
      .eq("id", userId)
      .maybeSingle();

    if (userError || !user) {
      return NextResponse.json(
        { ok: false, error: "Пользователь не найден" },
        { status: 404, headers: corsHeaders }
      );
    }

    // Используем telegram_id как user_id, если он есть (как делает бот)
    // Если telegram_id нет - используем id из users (для пользователей без Telegram)
    const userIdentifier = user.telegram_id || user.id;

    let analysis: any;
    let mealText = meal_text || "";

    // Если есть аудио (base64) - транскрибируем через Whisper, затем анализируем
    if (audio) {
      try {
        console.log("[/api/meal] Транскрибирую аудио через Whisper...");
        const openai = getOpenAI();
        // Конвертируем base64 в Buffer
        const audioBuffer = Buffer.from(audio, 'base64');
        
        // Создаем File-like объект из Buffer
        const audioFile = new File([audioBuffer], "audio.ogg", { type: "audio/ogg" });

        const transcription = await openai.audio.transcriptions.create({
          file: audioFile,
          model: "whisper-1",
          language: "ru"
        });

        const transcribedText = transcription.text.trim();
        console.log("[/api/meal] Транскрибировано:", transcribedText);
        
        // Используем транскрибированный текст для анализа
        mealText = transcribedText;
        
        // Анализируем транскрибированный текст как обычный текст
        const prompt = `Ты — эксперт по питанию. Проанализируй текст пользователя и определи:
1. Говорит ли пользователь про ЕДУ?
2. Если ДА — определи калории и макроэлементы

Верни ТОЛЬКО JSON:
{
  "isFood": true/false,
  "description": "название блюда",
  "calories": число,
  "protein": число,
  "fat": число,
  "carbs": число
}

Текст: "${transcribedText}"`;

        // Используем уже созданный openai клиент (не создаем новый)
        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "Ты помощник по анализу питания. Возвращай только JSON." },
            { role: "user", content: prompt }
          ],
          response_format: { type: "json_object" },
          temperature: 0.3
        });

        const content = completion.choices[0]?.message?.content;
        if (content) {
          analysis = JSON.parse(content);
          mealText = analysis.description || transcribedText;
        }
      } catch (error: any) {
        console.error("[/api/meal] OpenAI Whisper/GPT error:", error);
        // Продолжаем без анализа
      }
    }
    // Если есть изображение (base64) - анализируем через OpenAI Vision
    else if (image) {
      try {
        console.log("[/api/meal] Анализирую фото через OpenAI Vision...");
        const openai = getOpenAI();
        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: "Ты — эксперт по питанию. Всегда возвращай валидный JSON без дополнительного текста."
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Ты — эксперт по питанию. Проанализируй фото и определи:
1. Есть ли на фото ЕДА? (блюда, продукты питания, напитки)
2. Если НЕТ еды — что именно изображено? (животное, предмет, человек, пейзаж и т.д.)

Верни ТОЛЬКО JSON в одном из двух форматов:

Если на фото ЕДА:
{
  "isFood": true,
  "description": "краткое название блюда на русском",
  "calories": число (ккал),
  "protein": число (граммы),
  "fat": число (граммы),
  "carbs": число (граммы)
}

Если на фото НЕТ еды:
{
  "isFood": false,
  "whatIsIt": "что изображено на фото",
  "message": "дружелюбное сообщение на русском с эмодзи, объясняющее что это не еда"
}

ВАЖНО: Если на фото нет еды, верни isFood: false с описанием.`
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/jpeg;base64,${image}`
                  }
                }
              ]
            }
          ],
          response_format: { type: "json_object" },
          temperature: 0.3,
          max_tokens: 500
        });

        const content = completion.choices[0]?.message?.content;
        if (content) {
          const parsed = JSON.parse(content);
          if (parsed.isFood === false) {
            // Это не еда - возвращаем ошибку
            return NextResponse.json(
              { ok: false, error: parsed.message || "На фото не изображена еда" },
              { status: 400, headers: corsHeaders }
            );
          }
          analysis = parsed;
          mealText = parsed.description || "Еда на фото";
        }
      } catch (error: any) {
        console.error("[/api/meal] OpenAI Vision error:", error);
        // Продолжаем без анализа, сохраняем с базовыми значениями
      }
    }
    // Если есть текст (и нет анализа от фото) - анализируем через OpenAI
    else if (meal_text) {
      const prompt = `Ты — эксперт по питанию. Проанализируй текст пользователя и определи:
1. Говорит ли пользователь про ЕДУ?
2. Если ДА — определи калории и макроэлементы

Верни ТОЛЬКО JSON:
{
  "isFood": true/false,
  "description": "название блюда",
  "calories": число,
  "protein": число,
  "fat": число,
  "carbs": число
}

Текст: "${meal_text}"`;

      try {
        const openai = getOpenAI();
        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "Ты помощник по анализу питания. Возвращай только JSON." },
            { role: "user", content: prompt }
          ],
          response_format: { type: "json_object" },
          temperature: 0.3
        });

        const content = completion.choices[0]?.message?.content;
        if (content) {
          analysis = JSON.parse(content);
          mealText = analysis.description || meal_text;
        }
      } catch (error) {
        console.error("OpenAI error:", error);
        // Продолжаем без анализа
      }
    }

    // Сохраняем в базу данных
    const mealData: any = {
      user_id: userIdentifier,
      meal_text: mealText,
      calories: analysis?.calories || 0,
      protein: analysis?.protein || 0,
      fat: analysis?.fat || 0,
      carbs: analysis?.carbs || 0
    };

    // Если есть изображение, сохраняем его как base64 (в реальном приложении лучше сохранить в Supabase Storage)
    if (image) {
      mealData.meal_image = image;
    }
    
    // Если есть аудио, можно сохранить транскрипцию или сам файл
    if (audio) {
      mealData.meal_audio = audio; // Сохраняем base64 аудио
    }

    const { data: meal, error: insertError } = await supabase
      .from("diary")
      .insert(mealData)
      .select()
      .single();

    if (insertError) {
      console.error("[/api/meal] Insert error:", insertError);
      return NextResponse.json(
        { ok: false, error: insertError.message },
        { status: 500, headers: corsHeaders }
      );
    }

    // Конвертируем meal из diary в формат Meal для iOS
    const mealResponse = {
      id: meal.id,
      user_id: meal.user_id,
      meal_text: meal.meal_text,
      meal_image: meal.meal_image || null,
      calories: Number(meal.calories) || 0,
      protein: Number(meal.protein) || 0,
      fat: Number(meal.fat) || 0,
      carbs: Number(meal.carbs) || 0,
      created_at: meal.created_at
    };

    return NextResponse.json(
      { ok: true, meal: mealResponse },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error("[/api/meal] Ошибка:", error);
    return NextResponse.json(
      { ok: false, error: error.message || "Unknown error" },
      { status: 500, headers: corsHeaders }
    );
  }
}

