import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = 'force-dynamic';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

/**
 * Унифицированный endpoint для авторизации
 * Поддерживает авторизацию по телефону или Telegram ID
 * Если пользователь не найден - создает нового
 */
export async function POST(req: Request) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  try {
    const body = await req.json();
    const { phone, telegramId } = body;

    // Валидация: должен быть передан либо phone, либо telegramId
    if (!phone && !telegramId) {
      return NextResponse.json(
        { ok: false, error: "Необходимо указать phone или telegramId" },
        { status: 400, headers: corsHeaders }
      );
    }

    let user;

    // Поиск по Telegram ID
    if (telegramId) {
      const numericTelegramId = Number(telegramId);
      if (!Number.isFinite(numericTelegramId)) {
        return NextResponse.json(
          { ok: false, error: "telegramId должен быть числом" },
          { status: 400, headers: corsHeaders }
        );
      }

      const { data: foundUser, error: selectError } = await supabase
        .from("users")
        .select("*")
        .eq("telegram_id", numericTelegramId)
        .maybeSingle();

      if (selectError) {
        console.error("[/api/auth/login] Ошибка поиска по telegram_id:", selectError);
        return NextResponse.json(
          { ok: false, error: selectError.message },
          { status: 500, headers: corsHeaders }
        );
      }

      user = foundUser;
    }

    // Поиск по телефону (если не найден по Telegram ID)
    if (!user && phone) {
      const { data: foundUser, error: selectError } = await supabase
        .from("users")
        .select("*")
        .eq("phone", phone)
        .maybeSingle();

      if (selectError) {
        console.error("[/api/auth/login] Ошибка поиска по phone:", selectError);
        return NextResponse.json(
          { ok: false, error: selectError.message },
          { status: 500, headers: corsHeaders }
        );
      }

      user = foundUser;

      // Если пользователь найден по телефону, но у него есть telegram_id
      // и передан другой telegram_id - связываем их
      if (user && telegramId && user.telegram_id !== Number(telegramId)) {
        const { error: updateError } = await supabase
          .from("users")
          .update({ telegram_id: Number(telegramId) })
          .eq("id", user.id);

        if (updateError) {
          console.error("[/api/auth/login] Ошибка обновления telegram_id:", updateError);
        } else {
          user.telegram_id = Number(telegramId);
        }
      }
    }

    // Если пользователь не найден - создаем нового
    if (!user) {
      const newUserData: any = {};
      if (phone) newUserData.phone = phone;
      if (telegramId) newUserData.telegram_id = Number(telegramId);

      const { data: newUser, error: insertError } = await supabase
        .from("users")
        .insert(newUserData)
        .select()
        .single();

      if (insertError) {
        console.error("[/api/auth/login] Ошибка создания пользователя:", insertError);
        return NextResponse.json(
          { ok: false, error: insertError.message },
          { status: 500, headers: corsHeaders }
        );
      }

      user = newUser;
    }

    // Возвращаем данные пользователя
    // В реальном приложении здесь можно генерировать JWT токен
    return NextResponse.json(
      {
        ok: true,
        userId: user.id,
        profile: {
          id: user.id,
          telegram_id: user.telegram_id,
          phone: user.phone,
          calories: user.calories,
          protein: user.protein,
          fat: user.fat,
          carbs: user.carbs,
          gender: user.gender,
          age: user.age,
          weight: user.weight,
          height: user.height,
          activity: user.activity,
          goal: user.goal
        }
      },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error("[/api/auth/login] Ошибка:", error);
    return NextResponse.json(
      { ok: false, error: error.message || "Unknown error" },
      { status: 500, headers: corsHeaders }
    );
  }
}


