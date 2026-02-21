export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { deleteFile, getFileUrl } from "@/lib/s3";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const attachment = await prisma.attachment.findUnique({
      where: { id: params.id },
    });

    if (!attachment) {
      return NextResponse.json({ error: "Anexo não encontrado" }, { status: 404 });
    }

    const url = await getFileUrl(attachment.cloudStoragePath, attachment.isPublic);
    return NextResponse.json({ url, fileName: attachment.fileName });
  } catch (error) {
    console.error("Error getting attachment URL:", error);
    return NextResponse.json(
      { error: "Erro ao obter URL do anexo" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const attachment = await prisma.attachment.findUnique({
      where: { id: params.id },
    });

    if (!attachment) {
      return NextResponse.json({ error: "Anexo não encontrado" }, { status: 404 });
    }

    try {
      await deleteFile(attachment.cloudStoragePath);
    } catch (e) {
      console.error("Error deleting file from S3:", e);
    }

    await prisma.attachment.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting attachment:", error);
    return NextResponse.json(
      { error: "Erro ao excluir anexo" },
      { status: 500 }
    );
  }
}
