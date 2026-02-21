"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  User,
  Flag,
  MessageSquare,
  Paperclip,
  Plus,
  Send,
  Trash2,
  Download,
  Loader2,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { TaskModal } from "@/components/task-modal";

interface UserType {
  id: string;
  name: string | null;
  email: string;
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: UserType;
}

interface Attachment {
  id: string;
  fileName: string;
  createdAt: string;
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  level: number;
  sectionId: string;
  section: { id: string; name: string };
  assignee: UserType | null;
  createdBy: UserType | null;
  subtasks: Task[];
  comments: Comment[];
  attachments: Attachment[];
}

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params?.id as string;

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserType[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showSubtaskModal, setShowSubtaskModal] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  const fetchTask = useCallback(async () => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`);
      const data = await res.json();
      setTask(data);
    } catch (error) {
      console.error("Error fetching task:", error);
      toast.error("Erro ao carregar tarefa");
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      setUsers(data ?? []);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  useEffect(() => {
    if (taskId) {
      fetchTask();
      fetchUsers();
    }
  }, [taskId, fetchTask]);

  const updateTask = async (field: string, value: any) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      if (!res.ok) throw new Error();
      await fetchTask();
      toast.success("Tarefa atualizada!");
    } catch (error) {
      toast.error("Erro ao atualizar tarefa");
    } finally {
      setIsUpdating(false);
    }
  };

  const addComment = async () => {
    if (!newComment?.trim?.()) return;
    setIsSubmittingComment(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment?.trim?.(), taskId }),
      });
      if (!res.ok) throw new Error();
      setNewComment("");
      await fetchTask();
      toast.success("Comentário adicionado!");
    } catch (error) {
      toast.error("Erro ao adicionar comentário");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const deleteComment = async (commentId: string) => {
    try {
      const res = await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      await fetchTask();
      toast.success("Comentário excluído!");
    } catch (error) {
      toast.error("Erro ao excluir comentário");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target?.files?.[0];
    if (!file) return;

    if (file.size > 100 * 1024 * 1024) {
      toast.error("Arquivo muito grande. Máximo 100MB.");
      return;
    }

    setUploadingFile(true);
    try {
      const presignedRes = await fetch("/api/upload/presigned", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          isPublic: false,
        }),
      });
      const { uploadUrl, cloud_storage_path } = await presignedRes.json();

      const headers: Record<string, string> = { "Content-Type": file.type };
      if (uploadUrl?.includes?.("content-disposition")) {
        headers["Content-Disposition"] = "attachment";
      }

      await fetch(uploadUrl, {
        method: "PUT",
        headers,
        body: file,
      });

      await fetch("/api/attachments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          cloudStoragePath: cloud_storage_path,
          fileSize: file.size,
          mimeType: file.type,
          taskId,
          isPublic: false,
        }),
      });

      await fetchTask();
      toast.success("Arquivo anexado!");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Erro ao anexar arquivo");
    } finally {
      setUploadingFile(false);
      e.target.value = "";
    }
  };

  const downloadAttachment = async (attachmentId: string) => {
    try {
      const res = await fetch(`/api/attachments/${attachmentId}`);
      const { url, fileName } = await res.json();
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();
    } catch (error) {
      toast.error("Erro ao baixar arquivo");
    }
  };

  const deleteAttachment = async (attachmentId: string) => {
    try {
      const res = await fetch(`/api/attachments/${attachmentId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      await fetchTask();
      toast.success("Anexo excluído!");
    } catch (error) {
      toast.error("Erro ao excluir anexo");
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case "IN_PROGRESS":
        return <Clock className="w-5 h-5 text-blue-500" />;
      case "BLOCKED":
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return "bg-red-100 text-red-700";
      case "HIGH":
        return "bg-orange-100 text-orange-700";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return "Urgente";
      case "HIGH":
        return "Alta";
      case "MEDIUM":
        return "Média";
      default:
        return "Baixa";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Tarefa não encontrada</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Voltar
      </button>

      {/* Task Info */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 animate-fadeIn">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {getStatusIcon(task?.status ?? "")}
            <h1 className="text-2xl font-bold text-gray-800">{task?.title}</h1>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm ${getPriorityColor(task?.priority ?? "")}`}>
            <Flag className="w-4 h-4 inline mr-1" />
            {getPriorityLabel(task?.priority ?? "")}
          </span>
        </div>

        {task?.description && (
          <p className="text-gray-600 mb-6">{task?.description}</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={task?.status ?? "PENDING"}
              onChange={(e) => updateTask("status", e.target.value)}
              disabled={isUpdating}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="PENDING">Pendente</option>
              <option value="IN_PROGRESS">Em Andamento</option>
              <option value="COMPLETED">Concluído</option>
              <option value="BLOCKED">Bloqueado</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-1" />
              Responsável
            </label>
            <select
              value={task?.assignee?.id ?? ""}
              onChange={(e) => updateTask("assigneeId", e.target.value || null)}
              disabled={isUpdating}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="">Sem responsável</option>
              {users?.map?.((user) => (
                <option key={user?.id} value={user?.id}>
                  {user?.name || user?.email}
                </option>
              )) ?? []}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              Prazo
            </label>
            <input
              type="date"
              value={task?.dueDate?.split?.("T")?.[0] ?? ""}
              onChange={(e) => updateTask("dueDate", e.target.value || null)}
              disabled={isUpdating}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Flag className="w-4 h-4 inline mr-1" />
              Prioridade
            </label>
            <select
              value={task?.priority ?? "MEDIUM"}
              onChange={(e) => updateTask("priority", e.target.value)}
              disabled={isUpdating}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="LOW">Baixa</option>
              <option value="MEDIUM">Média</option>
              <option value="HIGH">Alta</option>
              <option value="URGENT">Urgente</option>
            </select>
          </div>
        </div>
      </div>

      {/* Subtasks */}
      {(task?.level ?? 1) < 3 && (
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 animate-fadeIn">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              Subtarefas
              {(task?.subtasks?.length ?? 0) > 0 && (
                <span className="text-sm text-gray-500">({task?.subtasks?.length})</span>
              )}
            </h2>
            <button
              onClick={() => setShowSubtaskModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Adicionar
            </button>
          </div>

          {(task?.subtasks?.length ?? 0) === 0 ? (
            <p className="text-gray-500 text-center py-4">Nenhuma subtarefa</p>
          ) : (
            <div className="space-y-2">
              {task?.subtasks?.map?.((subtask) => (
                <button
                  key={subtask?.id}
                  onClick={() => router.push(`/tasks/${subtask?.id}`)}
                  className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(subtask?.status ?? "")}
                    <span className="text-gray-700">{subtask?.title}</span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(subtask?.priority ?? "")}`}>
                    {getPriorityLabel(subtask?.priority ?? "")}
                  </span>
                </button>
              )) ?? []}
            </div>
          )}
        </div>
      )}

      {/* Attachments */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 animate-fadeIn">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <Paperclip className="w-5 h-5 text-blue-600" />
            Anexos
            {(task?.attachments?.length ?? 0) > 0 && (
              <span className="text-sm text-gray-500">({task?.attachments?.length})</span>
            )}
          </h2>
          <label className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer">
            {uploadingFile ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            {uploadingFile ? "Enviando..." : "Anexar"}
            <input
              type="file"
              className="hidden"
              onChange={handleFileUpload}
              disabled={uploadingFile}
            />
          </label>
        </div>

        {(task?.attachments?.length ?? 0) === 0 ? (
          <p className="text-gray-500 text-center py-4">Nenhum anexo</p>
        ) : (
          <div className="space-y-2">
            {task?.attachments?.map?.((attachment) => (
              <div
                key={attachment?.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
              >
                <span className="text-gray-700 truncate flex-1">{attachment?.fileName}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => downloadAttachment(attachment?.id)}
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                    title="Baixar"
                  >
                    <Download className="w-4 h-4 text-gray-600" />
                  </button>
                  <button
                    onClick={() => deleteAttachment(attachment?.id)}
                    className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            )) ?? []}
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="bg-white rounded-2xl shadow-sm p-6 animate-fadeIn">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
          <MessageSquare className="w-5 h-5 text-blue-600" />
          Comentários
          {(task?.comments?.length ?? 0) > 0 && (
            <span className="text-sm text-gray-500">({task?.comments?.length})</span>
          )}
        </h2>

        {/* Comment Input */}
        <div className="flex gap-3 mb-6">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addComment()}
            placeholder="Adicionar um comentário..."
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
          <button
            onClick={addComment}
            disabled={isSubmittingComment || !newComment?.trim?.()}
            className="px-4 py-3 bg-gradient-to-r from-blue-600 to-orange-600 text-white rounded-xl hover:from-blue-700 hover:to-orange-700 transition-all disabled:opacity-50"
          >
            {isSubmittingComment ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Comments List */}
        {(task?.comments?.length ?? 0) === 0 ? (
          <p className="text-gray-500 text-center py-4">Nenhum comentário ainda</p>
        ) : (
          <div className="space-y-4">
            {task?.comments?.map?.((comment) => (
              <div key={comment?.id} className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-orange-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {comment?.user?.name?.charAt?.(0)?.toUpperCase?.() ||
                          comment?.user?.email?.charAt?.(0)?.toUpperCase?.() ||
                          "U"}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        {comment?.user?.name || comment?.user?.email}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(comment?.createdAt).toLocaleString("pt-BR")}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteComment(comment?.id)}
                    className="p-1 hover:bg-red-100 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
                <p className="text-gray-700">{comment?.content}</p>
              </div>
            )) ?? []}
          </div>
        )}
      </div>

      {showSubtaskModal && (
        <TaskModal
          sectionId={task?.sectionId ?? ""}
          parentId={task?.id}
          onClose={() => setShowSubtaskModal(false)}
          onSuccess={() => {
            fetchTask();
            setShowSubtaskModal(false);
          }}
        />
      )}
    </div>
  );
}
