"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FolderOpen,
  ChevronRight,
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  Search,
} from "lucide-react";
import { TaskModal } from "@/components/task-modal";

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  assignee: { id: string; name: string | null; email: string } | null;
  subtasks: Task[];
}

interface Section {
  id: string;
  name: string;
  description: string | null;
  order: number;
  tasks: Task[];
}

export default function SectionsPage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);

  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = async () => {
    try {
      const res = await fetch("/api/sections");
      const data = await res.json();
      setSections(data ?? []);
    } catch (error) {
      console.error("Error fetching sections:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-emerald-100 text-emerald-700";
      case "IN_PROGRESS":
        return "bg-orange-100 text-orange-700";
      case "BLOCKED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "Concluído";
      case "IN_PROGRESS":
        return "Em Andamento";
      case "BLOCKED":
        return "Bloqueado";
      default:
        return "Pendente";
    }
  };

  const countTasks = (section: Section) => {
    let total = 0;
    let completed = 0;
    const countRecursive = (tasks: Task[]) => {
      (tasks ?? [])?.forEach?.((task) => {
        total++;
        if (task?.status === "COMPLETED") completed++;
        if (task?.subtasks?.length) countRecursive(task.subtasks);
      });
    };
    countRecursive(section?.tasks ?? []);
    return { total, completed };
  };

  const formatSectionName = (name: string) => {
    return name?.replace?.(/_/g, " ")?.replace?.(/^\d+\s*/, "") ?? name;
  };

  const filteredSections = (sections ?? [])?.filter?.((section) => {
    if (!searchQuery) return true;
    const query = searchQuery?.toLowerCase?.() ?? "";
    const nameMatch = section?.name?.toLowerCase?.()?.includes?.(query);
    const taskMatch = section?.tasks?.some?.((task) =>
      task?.title?.toLowerCase?.()?.includes?.(query)
    );
    return nameMatch || taskMatch;
  }) ?? [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Seções & Tarefas</h1>
          <p className="text-gray-500">Gerencie todas as etapas do projeto</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar seções ou tarefas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
        />
      </div>

      {/* Sections Grid */}
      <div className="grid gap-6">
        {filteredSections?.map?.((section, index) => {
          const { total, completed } = countTasks(section);
          const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

          return (
            <div
              key={section?.id}
              className="bg-white rounded-2xl shadow-sm overflow-hidden animate-fadeIn"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-orange-500 rounded-xl flex items-center justify-center">
                      <FolderOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        {formatSectionName(section?.name)}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {completed}/{total} tarefas concluídas
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">{progress}%</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedSection(section?.id);
                        setShowModal(true);
                      }}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Adicionar tarefa"
                    >
                      <Plus className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                </div>
                <div className="mt-4 w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-orange-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Tasks List */}
              <div className="divide-y divide-gray-50">
                {section?.tasks?.map?.((task) => (
                  <Link
                    key={task?.id}
                    href={`/tasks/${task?.id}`}
                    className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {task?.status === "COMPLETED" ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Clock className="w-5 h-5 text-gray-400" />
                      )}
                      <span
                        className={`${
                          task?.status === "COMPLETED"
                            ? "text-gray-400 line-through"
                            : "text-gray-700"
                        }`}
                      >
                        {task?.title}
                      </span>
                      {(task?.subtasks?.length ?? 0) > 0 && (
                        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">
                          +{task?.subtasks?.length} subtarefas
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs px-3 py-1 rounded-full ${getStatusColor(
                          task?.status ?? ""
                        )}`}
                      >
                        {getStatusLabel(task?.status ?? "")}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </div>
                  </Link>
                )) ?? []}
              </div>
            </div>
          );
        }) ?? []}
      </div>

      {showModal && selectedSection && (
        <TaskModal
          sectionId={selectedSection}
          onClose={() => {
            setShowModal(false);
            setSelectedSection(null);
          }}
          onSuccess={() => {
            fetchSections();
            setShowModal(false);
            setSelectedSection(null);
          }}
        />
      )}
    </div>
  );
}
