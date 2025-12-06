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
  const userId = url.searchParams.get("userId");

  if (!userId) {
    return NextResponse.json(
      { ok: false, error: "userId отсутствует" },
      { status: 400, headers: corsHeaders }
    );
  }

  const numericId = Number(userId);
  if (!Number.isFinite(numericId)) {
    return NextResponse.json(
      { ok: false, error: "userId должен быть числом" },
      { status: 400, headers: corsHeaders }
    );
  }

  // Получаем пользователя и его telegram_id
  const { data: user, error: userError } = await supabase
    .from("users")
    .select("id, telegram_id")
    .eq("id", numericId)
    .maybeSingle();

  if (userError || !user) {
    return NextResponse.json(
      { ok: false, error: "Пользователь не найден" },
      { status: 404, headers: corsHeaders }
    );
  }

  // ВАЖНО: Бот использует telegram_id как user_id в diary
  // Если у пользователя есть telegram_id - используем его, иначе id из users
  const userIdentifier = user.telegram_id || user.id;

  const { data: meals, error } = await supabase
    .from("diary")
    .select("*")
    .eq("user_id", userIdentifier)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[/api/meals] Ошибка получения meals:", error);
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }

  return NextResponse.json(
    { ok: true, meals: meals || [] },
    { headers: corsHeaders }
  );
}

