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

export async function POST(req: Request) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  try {
    const body = await req.json();
    const { phone } = body;

    if (!phone) {
      return NextResponse.json(
        { ok: false, error: "phone обязателен" },
        { status: 400, headers: corsHeaders }
      );
    }

    // Создаем нового пользователя с телефоном
    const { data: user, error: insertError } = await supabase
      .from("users")
      .insert({ phone: phone })
      .select()
      .single();

    if (insertError) {
      console.error("[/api/user/create] Ошибка создания пользователя:", insertError);
      return NextResponse.json(
        { ok: false, error: insertError.message },
        { status: 500, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { ok: true, id: user.id },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error("[/api/user/create] Ошибка:", error);
    return NextResponse.json(
      { ok: false, error: error.message || "Unknown error" },
      { status: 500, headers: corsHeaders }
    );
  }
}

