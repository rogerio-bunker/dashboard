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
    const body = await request.json();

    // Explodely pode enviar o email em diferentes campos
    const email =
      body.customeremail ||
      body.customer_email ||
      body.email ||
      body.buyer_email;

    if (!email) {
      console.error("Webhook sem email:", JSON.stringify(body));
      return NextResponse.json(
        { error: "Email não encontrado no payload" },
        { status: 400, headers: corsHeaders }
      );
    }

    const supabase = createAdminClient();

    // Deletar lead (compra confirmada = não é mais abandonado)
    const { error } = await supabase
      .from("leads")
      .delete()
      .eq("email", email);

    if (error) {
      console.error("Supabase delete error:", error);
      return NextResponse.json(
        { error: "Erro ao deletar lead" },
        { status: 500, headers: corsHeaders }
      );
    }

    console.log("Lead deletado (compra confirmada):", email);

    return NextResponse.json(
      { success: true, deleted: email },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Erro interno" },
      { status: 500, headers: corsHeaders }
    );
  }
}
