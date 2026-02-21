export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

// Get all units with progress
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const units = await prisma.unit.findMany({
      include: {
        sections: {
          include: {
            tasks: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Calculate progress for each unit
    const unitsWithProgress = units.map((unit) => {
      let totalTasks = 0;
      let completedTasks = 0;

      unit.sections.forEach((section) => {
        totalTasks += section.tasks.length;
        completedTasks += section.tasks.filter((t) => t.status === "COMPLETED").length;
      });

      const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      return {
        id: unit.id,
        name: unit.name,
        description: unit.description,
        status: unit.status,
        createdAt: unit.createdAt,
        totalTasks,
        completedTasks,
        progress,
        sectionsCount: unit.sections.length,
      };
    });

    return NextResponse.json(unitsWithProgress);
  } catch (error) {
    console.error("Error fetching units:", error);
    return NextResponse.json({ error: "Erro ao buscar unidades" }, { status: 500 });
  }
}

// Create a new unit with template checklist
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const { name, description } = body;

    if (!name?.trim()) {
      return NextResponse.json({ error: "Nome é obrigatório" }, { status: 400 });
    }

    // Check if unit already exists
    const existing = await prisma.unit.findUnique({
      where: { name: name.trim() },
    });

    if (existing) {
      return NextResponse.json({ error: "Já existe uma unidade com este nome" }, { status: 400 });
    }

    // Get template sections (sections without unitId)
    const templateSections = await prisma.section.findMany({
      where: { unitId: null },
      include: {
        tasks: {
          where: { parentId: null },
          include: {
            subtasks: {
              include: {
                subtasks: true,
              },
            },
          },
        },
      },
      orderBy: { order: "asc" },
    });

    // Create the new unit
    const unit = await prisma.unit.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
      },
    });

    // Copy template sections and tasks to the new unit
    for (const templateSection of templateSections) {
      const newSection = await prisma.section.create({
        data: {
          name: templateSection.name,
          description: templateSection.description,
          order: templateSection.order,
          unitId: unit.id,
        },
      });

      // Copy tasks
      for (const task of templateSection.tasks) {
        const newTask = await prisma.task.create({
          data: {
            title: task.title,
            description: task.description,
            status: "PENDING",
            priority: task.priority,
            order: task.order,
            level: task.level,
            sectionId: newSection.id,
          },
        });

        // Copy subtasks level 2
        for (const subtask of task.subtasks) {
          const newSubtask = await prisma.task.create({
            data: {
              title: subtask.title,
              description: subtask.description,
              status: "PENDING",
              priority: subtask.priority,
              order: subtask.order,
              level: subtask.level,
              sectionId: newSection.id,
              parentId: newTask.id,
            },
          });

          // Copy subtasks level 3
          for (const subsubtask of subtask.subtasks) {
            await prisma.task.create({
              data: {
                title: subsubtask.title,
                description: subsubtask.description,
                status: "PENDING",
                priority: subsubtask.priority,
                order: subsubtask.order,
                level: subsubtask.level,
                sectionId: newSection.id,
                parentId: newSubtask.id,
              },
            });
          }
        }
      }
    }

    return NextResponse.json(unit, { status: 201 });
  } catch (error) {
    console.error("Error creating unit:", error);
    return NextResponse.json({ error: "Erro ao criar unidade" }, { status: 500 });
  }
}
