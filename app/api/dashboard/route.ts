export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const [units, sections, allTasks, users] = await Promise.all([
      prisma.unit.findMany({
        include: {
          sections: {
            include: { tasks: true },
          },
        },
      }),
      prisma.section.findMany({
        where: { unitId: { not: null } },
        include: {
          tasks: true,
          unit: true,
        },
        orderBy: { order: "asc" },
      }),
      prisma.task.findMany({
        where: { section: { unitId: { not: null } } },
        include: { section: { include: { unit: true } }, assignee: true },
      }),
      prisma.user.count(),
    ]);

    const totalTasks = allTasks?.length ?? 0;
    const completedTasks = allTasks?.filter((t) => t?.status === "COMPLETED")?.length ?? 0;
    const pendingTasks = allTasks?.filter((t) => t?.status === "PENDING")?.length ?? 0;
    const inProgressTasks = allTasks?.filter((t) => t?.status === "IN_PROGRESS")?.length ?? 0;
    const blockedTasks = allTasks?.filter((t) => t?.status === "BLOCKED")?.length ?? 0;

    const now = new Date();
    const overdueTasks = allTasks?.filter(
      (t) => t?.dueDate && new Date(t.dueDate) < now && t?.status !== "COMPLETED"
    )?.length ?? 0;

    // Calculate progress by unit
    const unitProgress = (units ?? []).map((unit) => {
      let total = 0;
      let completed = 0;
      unit.sections.forEach((section) => {
        total += section.tasks.length;
        completed += section.tasks.filter((t) => t.status === "COMPLETED").length;
      });
      return {
        id: unit.id,
        name: unit.name,
        total,
        completed,
        percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    });

    const statusDistribution = [
      { name: "Pendente", value: pendingTasks, color: "#94a3b8" },
      { name: "Em Andamento", value: inProgressTasks, color: "#f97316" },
      { name: "Concluído", value: completedTasks, color: "#22c55e" },
      { name: "Bloqueado", value: blockedTasks, color: "#ef4444" },
    ];

    const overallProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return NextResponse.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      blockedTasks,
      overdueTasks,
      overallProgress,
      unitProgress,
      statusDistribution,
      totalUsers: users,
      totalUnits: units?.length ?? 0,
    });
  } catch (error) {
    console.error("Error fetching dashboard:", error);
    return NextResponse.json({ error: "Erro ao buscar dashboard" }, { status: 500 });
  }
}
