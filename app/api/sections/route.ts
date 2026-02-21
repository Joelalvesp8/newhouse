export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const sections = await prisma.section.findMany({
      include: {
        tasks: {
          where: { parentId: null },
          include: {
            subtasks: {
              include: {
                subtasks: true,
                assignee: { select: { id: true, name: true, email: true } },
              },
            },
            assignee: { select: { id: true, name: true, email: true } },
          },
          orderBy: { order: "asc" },
        },
      },
      orderBy: { order: "asc" },
    });

    return NextResponse.json(sections);
  } catch (error) {
    console.error("Error fetching sections:", error);
    return NextResponse.json({ error: "Erro ao buscar seções" }, { status: 500 });
  }
}
