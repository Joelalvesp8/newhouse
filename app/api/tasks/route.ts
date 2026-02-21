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
    const { title, description, sectionId, parentId, priority, dueDate, assigneeId } = body;

    if (!title || !sectionId) {
      return NextResponse.json(
        { error: "Título e seção são obrigatórios" },
        { status: 400 }
      );
    }

    let level = 1;
    if (parentId) {
      const parent = await prisma.task.findUnique({ where: { id: parentId } });
      if (parent) {
        if (parent.level >= 3) {
          return NextResponse.json(
            { error: "Limite de 3 níveis de hierarquia atingido" },
            { status: 400 }
          );
        }
        level = parent.level + 1;
      }
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        sectionId,
        parentId: parentId || null,
        priority: priority || "MEDIUM",
        dueDate: dueDate ? new Date(dueDate) : null,
        assigneeId: assigneeId || null,
        createdById: (session.user as any)?.id,
        level,
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error("Error creating task:", error);
    return NextResponse.json({ error: "Erro ao criar tarefa" }, { status: 500 });
  }
}
