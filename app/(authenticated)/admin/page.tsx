"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Settings,
  Building,
  Briefcase,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  X,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";

interface Department {
  id: string;
  name: string;
  description: string | null;
  _count?: { users: number };
}

interface Position {
  id: string;
  name: string;
  description: string | null;
  _count?: { users: number };
}

export default function AdminPage() {
  const { data: session } = useSession() || {};
  const router = useRouter();
  const userRole = (session?.user as any)?.role;

  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"departments" | "positions">("departments");

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"department" | "position">("department");
  const [editItem, setEditItem] = useState<Department | Position | null>(null);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (userRole !== "MASTER") {
      router.replace("/dashboard");
      return;
    }
    fetchData();
  }, [userRole, router]);

  const fetchData = async () => {
    try {
      const [deptRes, posRes] = await Promise.all([
        fetch("/api/departments"),
        fetch("/api/positions"),
      ]);
      const deptData = await deptRes.json();
      const posData = await posRes.json();
      setDepartments(Array.isArray(deptData) ? deptData : []);
      setPositions(Array.isArray(posData) ? posData : []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (type: "department" | "position", item?: Department | Position) => {
    setModalType(type);
    setEditItem(item || null);
    setFormData({
      name: item?.name || "",
      description: item?.description || "",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Nome é obrigatório");
      return;
    }

    setIsSubmitting(true);
    const endpoint = modalType === "department" ? "/api/departments" : "/api/positions";

    try {
      const res = await fetch(
        editItem ? `${endpoint}/${editItem.id}` : endpoint,
        {
          method: editItem ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error?.error || "Erro ao salvar");
      }

      toast.success(editItem ? "Atualizado com sucesso!" : "Criado com sucesso!");
      setShowModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error?.message || "Erro ao salvar");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (type: "department" | "position", id: string) => {
    if (!confirm("Tem certeza que deseja excluir?")) return;

    const endpoint = type === "department" ? "/api/departments" : "/api/positions";

    try {
      const res = await fetch(`${endpoint}/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error?.error || "Erro ao excluir");
      }
      toast.success("Excluído com sucesso!");
      fetchData();
    } catch (error: any) {
      toast.error(error?.message || "Erro ao excluir");
    }
  };

  if (userRole !== "MASTER") return null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Settings className="w-8 h-8 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-800">Cadastros</h1>
        </div>
        <p className="text-gray-500">Gerencie setores e funções do sistema</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab("departments")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
            activeTab === "departments"
              ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg"
              : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
          }`}
        >
          <Building className="w-5 h-5" />
          Setores ({departments.length})
        </button>
        <button
          onClick={() => setActiveTab("positions")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
            activeTab === "positions"
              ? "bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-lg"
              : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
          }`}
        >
          <Briefcase className="w-5 h-5" />
          Funções ({positions.length})
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">
            {activeTab === "departments" ? "Setores" : "Funções"}
          </h2>
          <button
            onClick={() => openModal(activeTab === "departments" ? "department" : "position")}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-orange-600 text-white rounded-xl hover:from-blue-700 hover:to-orange-700 transition-all text-sm"
          >
            <Plus className="w-4 h-4" />
            Novo {activeTab === "departments" ? "Setor" : "Função"}
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {activeTab === "departments" ? (
            departments.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <Building className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Nenhum setor cadastrado</p>
              </div>
            ) : (
              departments.map((dept) => (
                <div
                  key={dept.id}
                  className="flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                      <Building className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{dept.name}</h3>
                      {dept.description && (
                        <p className="text-sm text-gray-500">{dept.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-600">
                      <Users className="w-4 h-4" />
                      {dept._count?.users || 0} usuários
                    </span>
                    <button
                      onClick={() => openModal("department", dept)}
                      className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                      title="Editar"
                    >
                      <Edit2 className="w-5 h-5 text-blue-600" />
                    </button>
                    <button
                      onClick={() => handleDelete("department", dept.id)}
                      className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="w-5 h-5 text-red-500" />
                    </button>
                  </div>
                </div>
              ))
            )
          ) : positions.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Nenhuma função cadastrada</p>
            </div>
          ) : (
            positions.map((pos) => (
              <div
                key={pos.id}
                className="flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{pos.name}</h3>
                    {pos.description && (
                      <p className="text-sm text-gray-500">{pos.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-600">
                    <Users className="w-4 h-4" />
                    {pos._count?.users || 0} usuários
                  </span>
                  <button
                    onClick={() => openModal("position", pos)}
                    className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Edit2 className="w-5 h-5 text-blue-600" />
                  </button>
                  <button
                    onClick={() => handleDelete("position", pos.id)}
                    className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="w-5 h-5 text-red-500" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md animate-fadeIn">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800">
                {editItem ? "Editar" : "Novo"}{" "}
                {modalType === "department" ? "Setor" : "Função"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder={modalType === "department" ? "Ex: Administração" : "Ex: Coordenador"}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  placeholder="Descrição opcional"
                  rows={3}
                />
              </div>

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
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-orange-600 text-white rounded-xl hover:from-blue-700 hover:to-orange-700 transition-all font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    "Salvar"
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
