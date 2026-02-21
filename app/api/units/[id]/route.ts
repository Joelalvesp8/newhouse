export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

// Get single unit with sections and tasks
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const unit = await prisma.unit.findUnique({
      where: { id: params.id },
      include: {
        sections: {
          include: {
            tasks: {
              where: { parentId: null },
              include: {
                subtasks: {
                  include: {
                    subtasks: true,
                    assignee: true,
                  },
                },
                assignee: true,
              },
              orderBy: { order: "asc" },
            },
          },
          orderBy: { order: "asc" },
        },
      },
    });

    if (!unit) {
      return NextResponse.json({ error: "Unidade não encontrada" }, { status: 404 });
    }

    // Calculate progress
    let totalTasks = 0;
    let completedTasks = 0;

    unit.sections.forEach((section) => {
      const countTasks = (tasks: any[]) => {
        tasks.forEach((task) => {
          totalTasks++;
          if (task.status === "COMPLETED") completedTasks++;
          if (task.subtasks?.length) countTasks(task.subtasks);
        });
      };
      countTasks(section.tasks);
    });

    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return NextResponse.json({
      ...unit,
      totalTasks,
      completedTasks,
      progress,
    });
  } catch (error) {
    console.error("Error fetching unit:", error);
    return NextResponse.json({ error: "Erro ao buscar unidade" }, { status: 500 });
  }
}

// Update unit
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const { name, description, status } = body;

    const unit = await prisma.unit.update({
      where: { id: params.id },
      data: {
        ...(name && { name: name.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(status && { status }),
      },
    });

    return NextResponse.json(unit);
  } catch (error) {
    console.error("Error updating unit:", error);
    return NextResponse.json({ error: "Erro ao atualizar unidade" }, { status: 500 });
  }
}

// Delete unit
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;
    if (userRole !== "MASTER") {
      return NextResponse.json({ error: "Apenas administradores podem excluir unidades" }, { status: 403 });
    }

    await prisma.unit.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting unit:", error);
    return NextResponse.json({ error: "Erro ao excluir unidade" }, { status: 500 });
  }
}
