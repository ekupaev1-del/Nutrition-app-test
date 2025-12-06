import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = 'force-dynamic';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function GET(req: Request) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const url = new URL(req.url);
  const telegramId = url.searchParams.get("telegramId");

  if (!telegramId) {
    return NextResponse.json(
      { ok: false, error: "telegramId обязателен" },
      { status: 400, headers: corsHeaders }
    );
  }

  const numericTelegramId = Number(telegramId);
  if (!Number.isFinite(numericTelegramId)) {
    return NextResponse.json(
      { ok: false, error: "telegramId должен быть числом" },
      { status: 400, headers: corsHeaders }
    );
  }

  // Получаем данные пользователя по telegram_id
  const { data: user, error } = await supabase
    .from("users")
    .select("*")
    .eq("telegram_id", numericTelegramId)
    .maybeSingle();

  if (error) {
    console.error("[/api/user/by-telegram-id] Ошибка:", error);
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }

  if (!user) {
    // Если пользователь не найден, создаем его автоматически
    const { data: newUser, error: insertError } = await supabase
      .from("users")
      .insert({ telegram_id: numericTelegramId })
      .select()
      .single();

    if (insertError) {
      console.error("[/api/user/by-telegram-id] Ошибка создания пользователя:", insertError);
      return NextResponse.json(
        { ok: false, error: insertError.message },
        { status: 500, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { ok: true, data: newUser },
      { headers: corsHeaders }
    );
  }

  return NextResponse.json(
    { ok: true, data: user },
    { headers: corsHeaders }
  );
}

