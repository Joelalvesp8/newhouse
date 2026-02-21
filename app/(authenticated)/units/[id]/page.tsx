"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  Search,
  Building2,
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

interface Unit {
  id: string;
  name: string;
  description: string | null;
  status: string;
  sections: Section[];
  totalTasks: number;
  completedTasks: number;
  progress: number;
}

export default function UnitDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [unit, setUnit] = useState<Unit | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  const expandAll = () => {
    if (unit?.sections) {
      setExpandedSections(new Set(unit.sections.map((s) => s.id)));
    }
  };

  const collapseAll = () => {
    setExpandedSections(new Set());
  };

  useEffect(() => {
    if (params?.id) {
      fetchUnit();
    }
  }, [params?.id]);

  const fetchUnit = async () => {
    try {
      const res = await fetch(`/api/units/${params?.id}`);
      if (!res.ok) {
        router.push("/units");
        return;
      }
      const data = await res.json();
      setUnit(data);
    } catch (error) {
      console.error("Error fetching unit:", error);
      router.push("/units");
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

  const filteredSections = (unit?.sections ?? [])?.filter?.((section) => {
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

  if (!unit) {
    return null;
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/units"
          className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Unidades
        </Link>
        
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-orange-500 rounded-xl flex items-center justify-center">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{unit?.name}</h1>
            <p className="text-gray-500">{unit?.description || "Checklist de abertura"}</p>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">Progresso Geral</h2>
              <p className="text-sm text-gray-500">
                {unit?.completedTasks}/{unit?.totalTasks} tarefas concluídas
              </p>
            </div>
            <div className="text-3xl font-bold text-blue-600">
              {unit?.progress}%
            </div>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-4">
            <div
              className="bg-gradient-to-r from-blue-600 to-orange-500 h-4 rounded-full transition-all duration-1000"
              style={{ width: `${unit?.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search and Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar seções ou tarefas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={expandAll}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors flex items-center gap-2"
          >
            <ChevronDown className="w-4 h-4" />
            Expandir Todos
          </button>
          <button
            onClick={collapseAll}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors flex items-center gap-2"
          >
            <ChevronRight className="w-4 h-4" />
            Recolher Todos
          </button>
        </div>
      </div>

      {/* Sections Grid */}
      <div className="grid gap-4">
        {filteredSections?.map?.((section, index) => {
          const { total, completed } = countTasks(section);
          const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
          const isExpanded = expandedSections.has(section?.id);

          return (
            <div
              key={section?.id}
              className="bg-white rounded-2xl shadow-sm overflow-hidden animate-fadeIn"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Section Header - Clickable */}
              <div
                className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => toggleSection(section?.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-orange-500 rounded-xl flex items-center justify-center">
                      {isExpanded ? (
                        <ChevronDown className="w-5 h-5 text-white" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <FolderOpen className="w-5 h-5 text-blue-600" />
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">
                          {section?.name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {completed}/{total} tarefas concluídas
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">{progress}%</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSection(section?.id);
                        setShowModal(true);
                      }}
                      className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                      title="Adicionar tarefa"
                    >
                      <Plus className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                </div>
                <div className="mt-4 w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-orange-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Tasks List - Collapsible */}
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div className="divide-y divide-gray-50 border-t border-gray-100">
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
                          className={`text-sm ${
                            task?.status === "COMPLETED"
                              ? "text-gray-400 line-through"
                              : "text-gray-700"
                          }`}
                        >
                          {task?.title}
                        </span>
                        {task?.subtasks?.length > 0 && (
                          <span className="text-xs text-gray-400">
                            ({task?.subtasks?.length} subtarefas)
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            task?.status
                          )}`}
                        >
                          {getStatusLabel(task?.status)}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </Link>
                  )) ?? []}
                </div>
              </div>
            </div>
          );
        }) ?? []}
      </div>

      {/* Task Modal */}
      {showModal && selectedSection && (
        <TaskModal
          sectionId={selectedSection}
          onClose={() => {
            setShowModal(false);
            setSelectedSection(null);
          }}
          onSuccess={() => {
            setShowModal(false);
            setSelectedSection(null);
            fetchUnit();
          }}
        />
      )}
    </div>
  );
}
