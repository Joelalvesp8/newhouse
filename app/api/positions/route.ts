import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const positions = await prisma.position.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { users: true }
        }
      }
    });
    return NextResponse.json(positions);
  } catch (error) {
    console.error("Error fetching positions:", error);
    return NextResponse.json({ error: "Erro ao buscar funções" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== "MASTER") {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { name, description } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Nome é obrigatório" }, { status: 400 });
    }

    const existing = await prisma.position.findUnique({ where: { name } });
    if (existing) {
      return NextResponse.json({ error: "Função já existe" }, { status: 400 });
    }

    const position = await prisma.position.create({
      data: { name: name.trim(), description: description?.trim() || null }
    });

    return NextResponse.json(position);
  } catch (error) {
    console.error("Error creating position:", error);
    return NextResponse.json({ error: "Erro ao criar função" }, { status: 500 });
  }
}
