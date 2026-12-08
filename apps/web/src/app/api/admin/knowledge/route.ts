import { connectDB } from "@/lib/db";
import { KnowledgeItem } from "@portafolio/models";
import { requireAdmin } from "@/lib/require-admin";
import { knowledgeSchema } from "@/lib/knowledge";
import { NextRequest, NextResponse } from "next/server";

const unauthorized = () => NextResponse.json({ error: "No autorizado" }, { status: 401 });

// GET también exige admin: a diferencia de servicios, esto puede ser privado.
export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  await connectDB();
  const items = await KnowledgeItem.find().sort({ updatedAt: -1 }).lean();
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return unauthorized();
  const parsed = knowledgeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  await connectDB();
  const item = await KnowledgeItem.create(parsed.data);
  return NextResponse.json({ item }, { status: 201 });
}
