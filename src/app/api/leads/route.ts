import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return NextResponse.json(null, { headers: corsHeaders });
}

export async function POST(request: NextRequest) {
  try {
    // Suporta JSON e text/plain (sendBeacon)
    const contentType = request.headers.get("content-type") || "";
    let body: { name?: string; email?: string; phone?: string };

    if (contentType.includes("application/json")) {
      body = await request.json();
    } else {
      const text = await request.text();
      body = JSON.parse(text);
    }

    const { name, email, phone } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email é obrigatório" },
        { status: 400, headers: corsHeaders }
      );
    }

    const supabase = createAdminClient();

    // Upsert: se email já existe, atualiza; se não, cria
    const { data, error } = await supabase
      .from("leads")
      .upsert(
        {
          name: name || null,
          email,
          phone: phone || null,
          status: "abandonado",
        },
        { onConflict: "email" }
      )
      .select();

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json(
        { error: "Erro ao salvar lead" },
        { status: 500, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { success: true, data },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Erro interno" },
      { status: 500, headers: corsHeaders }
    );
  }
}
