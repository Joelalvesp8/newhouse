export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import bcrypt from "bcryptjs";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "MASTER") {
      return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
    }

    const { id } = params;
    
    if ((session.user as any)?.id === id) {
      return NextResponse.json(
        { error: "Você não pode excluir sua própria conta" },
        { status: 400 }
      );
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json({ error: "Erro ao excluir usuário" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "MASTER") {
      return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
    }

    const { id } = params;
    const body = await request.json();
    const { name, role, password, unitId, departmentId, positionId } = body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (role !== undefined) updateData.role = role;
    if (password) updateData.password = await bcrypt.hash(password, 10);
    if (unitId !== undefined) updateData.unitId = unitId || null;
    if (departmentId !== undefined) updateData.departmentId = departmentId || null;
    if (positionId !== undefined) updateData.positionId = positionId || null;

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        unitId: true,
        unit: { select: { id: true, name: true } },
        departmentId: true,
        department: { select: { id: true, name: true } },
        positionId: true,
        position: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json({ error: "Erro ao atualizar usuário" }, { status: 500 });
  }
}
