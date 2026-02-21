"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Plus,
  Loader2,
  Search,
  MoreVertical,
  Trash2,
  Edit,
  CheckCircle2,
  Clock,
  Archive,
  X,
} from "lucide-react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";

interface Unit {
  id: string;
  name: string;
  description: string | null;
  status: string;
  createdAt: string;
  totalTasks: number;
  completedTasks: number;
  progress: number;
  sectionsCount: number;
}

export default function UnitsPage() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newUnitName, setNewUnitName] = useState("");
  const [newUnitDescription, setNewUnitDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const { data: session } = useSession() || {};
  const userRole = (session?.user as any)?.role;

  useEffect(() => {
    fetchUnits();
  }, []);

  const fetchUnits = async () => {
    try {
      const res = await fetch("/api/units");
      const data = await res.json();
      setUnits(data ?? []);
    } catch (error) {
      console.error("Error fetching units:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnitName?.trim()) {
      toast.error("Nome da unidade é obrigatório");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/units", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newUnitName.trim(),
          description: newUnitDescription?.trim() || null,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error?.error || "Erro ao criar unidade");
      }

      toast.success("Unidade criada com sucesso!");
      setShowModal(false);
      setNewUnitName("");
      setNewUnitDescription("");
      fetchUnits();
    } catch (error: any) {
      toast.error(error?.message || "Erro ao criar unidade");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUnit = async (unitId: string) => {
    if (!confirm("Tem certeza que deseja excluir esta unidade? Todas as tarefas serão perdidas.")) {
      return;
    }

    try {
      const res = await fetch(`/api/units/${unitId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error?.error || "Erro ao excluir unidade");
      }

      toast.success("Unidade excluída com sucesso!");
      fetchUnits();
    } catch (error: any) {
      toast.error(error?.message || "Erro ao excluir unidade");
    }
    setMenuOpen(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-emerald-100 text-emerald-700";
      case "ARCHIVED":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "Concluída";
      case "ARCHIVED":
        return "Arquivada";
      default:
        return "Ativa";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle2 className="w-4 h-4" />;
      case "ARCHIVED":
        return <Archive className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const filteredUnits = units?.filter?.((unit) => {
    if (!searchQuery) return true;
    const query = searchQuery?.toLowerCase?.() ?? "";
    return (
      unit?.name?.toLowerCase?.()?.includes?.(query) ||
      unit?.description?.toLowerCase?.()?.includes?.(query)
    );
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
          <h1 className="text-2xl font-bold text-gray-800">Unidades</h1>
          <p className="text-gray-500">Gerencie as unidades hospitalares em abertura</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-xl hover:from-blue-700 hover:to-orange-600 transition-all shadow-lg"
        >
          <Plus className="w-5 h-5" />
          Nova Unidade
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar unidades..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
        />
      </div>

      {/* Units Grid */}
      {filteredUnits?.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Nenhuma unidade cadastrada</h3>
          <p className="text-gray-500 mb-6">Crie uma nova unidade para começar o checklist de abertura</p>
          <button
            onClick={() => setShowModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-xl hover:from-blue-700 hover:to-orange-600 transition-all"
          >
            Criar Primeira Unidade
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUnits?.map?.((unit, index) => (
            <div
              key={unit?.id}
              className="bg-white rounded-2xl shadow-sm overflow-hidden animate-fadeIn hover:shadow-md transition-shadow"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-orange-500 rounded-xl flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{unit?.name}</h3>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(unit?.status)}`}>
                        {getStatusIcon(unit?.status)}
                        {getStatusLabel(unit?.status)}
                      </span>
                    </div>
                  </div>
                  {userRole === "MASTER" && (
                    <div className="relative">
                      <button
                        onClick={() => setMenuOpen(menuOpen === unit?.id ? null : unit?.id)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <MoreVertical className="w-5 h-5 text-gray-500" />
                      </button>
                      {menuOpen === unit?.id && (
                        <div className="absolute right-0 top-10 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-10 min-w-[150px]">
                          <button
                            onClick={() => handleDeleteUnit(unit?.id)}
                            className="flex items-center gap-2 px-4 py-2 w-full text-left text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                            Excluir
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {unit?.description && (
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">{unit?.description}</p>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Progresso</span>
                    <span className="font-semibold text-blue-600">{unit?.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-600 to-orange-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${unit?.progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{unit?.sectionsCount} seções</span>
                    <span>{unit?.completedTasks}/{unit?.totalTasks} tarefas</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 p-4">
                <Link
                  href={`/units/${unit?.id}`}
                  className="block w-full text-center py-2 text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition-colors"
                >
                  Ver Checklist
                </Link>
              </div>
            </div>
          )) ?? []}
        </div>
      )}

      {/* Create Unit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md animate-fadeIn">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800">Nova Unidade</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleCreateUnit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Unidade *
                </label>
                <input
                  type="text"
                  value={newUnitName}
                  onChange={(e) => setNewUnitName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Ex: HCSB, HCP, HCE..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição (opcional)
                </label>
                <textarea
                  value={newUnitDescription}
                  onChange={(e) => setNewUnitDescription(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  rows={3}
                  placeholder="Descrição da unidade..."
                />
              </div>

              <p className="text-sm text-gray-500 bg-blue-50 p-3 rounded-lg">
                <strong>Nota:</strong> Ao criar uma nova unidade, o checklist completo de abertura será automaticamente copiado para ela.
              </p>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-xl hover:from-blue-700 hover:to-orange-600 transition-all font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Criando...
                    </>
                  ) : (
                    "Criar Unidade"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
