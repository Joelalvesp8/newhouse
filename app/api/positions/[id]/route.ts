import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== "MASTER") {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { name, description } = await req.json();
    const { id } = params;

    if (!name?.trim()) {
      return NextResponse.json({ error: "Nome é obrigatório" }, { status: 400 });
    }

    const existing = await prisma.position.findFirst({
      where: { name, NOT: { id } }
    });
    if (existing) {
      return NextResponse.json({ error: "Função já existe" }, { status: 400 });
    }

    const position = await prisma.position.update({
      where: { id },
      data: { name: name.trim(), description: description?.trim() || null }
    });

    return NextResponse.json(position);
  } catch (error) {
    console.error("Error updating position:", error);
    return NextResponse.json({ error: "Erro ao atualizar função" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== "MASTER") {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { id } = params;

    await prisma.position.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting position:", error);
    return NextResponse.json({ error: "Erro ao excluir função" }, { status: 500 });
  }
}
