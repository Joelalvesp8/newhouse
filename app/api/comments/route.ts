export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const { content, taskId } = body;

    if (!content || !taskId) {
      return NextResponse.json(
        { error: "Conteúdo e tarefa são obrigatórios" },
        { status: 400 }
      );
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        taskId,
        userId: (session.user as any)?.id,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json(comment);
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json({ error: "Erro ao criar comentário" }, { status: 500 });
  }
}
