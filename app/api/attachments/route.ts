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
    const { fileName, cloudStoragePath, fileSize, mimeType, taskId, isPublic } = body;

    if (!fileName || !cloudStoragePath || !taskId) {
      return NextResponse.json(
        { error: "Dados do arquivo são obrigatórios" },
        { status: 400 }
      );
    }

    const attachment = await prisma.attachment.create({
      data: {
        fileName,
        cloudStoragePath,
        fileSize: fileSize || null,
        mimeType: mimeType || null,
        taskId,
        isPublic: isPublic || false,
      },
    });

    return NextResponse.json(attachment);
  } catch (error) {
    console.error("Error creating attachment:", error);
    return NextResponse.json(
      { error: "Erro ao salvar anexo" },
      { status: 500 }
    );
  }
}
