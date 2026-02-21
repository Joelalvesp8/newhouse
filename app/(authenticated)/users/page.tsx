"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Users,
  Plus,
  Trash2,
  Shield,
  User,
  Loader2,
  Mail,
  Lock,
  X,
  Edit2,
  Hospital,
  Building,
  Briefcase,
} from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

interface UnitType {
  id: string;
  name: string;
}

interface DepartmentType {
  id: string;
  name: string;
}

interface PositionType {
  id: string;
  name: string;
}

interface UserType {
  id: string;
  email: string;
  name: string | null;
  role: "MASTER" | "USER";
  createdAt: string;
  unitId: string | null;
  unit: UnitType | null;
  departmentId: string | null;
  department: DepartmentType | null;
  positionId: string | null;
  position: PositionType | null;
}

export default function UsersPage() {
  const { data: session } = useSession() || {};
  const router = useRouter();
  const [users, setUsers] = useState<UserType[]>([]);
  const [units, setUnits] = useState<UnitType[]>([]);
  const [departments, setDepartments] = useState<DepartmentType[]>([]);
  const [positions, setPositions] = useState<PositionType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editUser, setEditUser] = useState<UserType | null>(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    role: "USER",
    unitId: "",
    departmentId: "",
    positionId: "",
  });

  const userRole = (session?.user as any)?.role;

  useEffect(() => {
    if (userRole !== "MASTER") {
      router.replace("/dashboard");
      return;
    }
    fetchData();
  }, [userRole, router]);

  const fetchData = async () => {
    try {
      const [usersRes, unitsRes, deptsRes, posRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/units"),
        fetch("/api/departments"),
        fetch("/api/positions"),
      ]);
      const usersData = await usersRes.json();
      const unitsData = await unitsRes.json();
      const deptsData = await deptsRes.json();
      const posData = await posRes.json();
      setUsers(Array.isArray(usersData) ? usersData : []);
      setUnits(Array.isArray(unitsData) ? unitsData : []);
      setDepartments(Array.isArray(deptsData) ? deptsData : []);
      setPositions(Array.isArray(posData) ? posData : []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (user?: UserType) => {
    if (user) {
      setEditUser(user);
      setFormData({
        email: user.email,
        password: "",
        name: user.name || "",
        role: user.role,
        unitId: user.unitId || "",
        departmentId: user.departmentId || "",
        positionId: user.positionId || "",
      });
    } else {
      setEditUser(null);
      setFormData({
        email: "",
        password: "",
        name: "",
        role: "USER",
        unitId: "",
        departmentId: "",
        positionId: "",
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser && (!formData?.email?.trim?.() || !formData?.password?.trim?.())) {
      toast.error("Email e senha são obrigatórios");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editUser) {
        // Update existing user
        const res = await fetch(`/api/users/${editUser.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name || null,
            role: formData.role,
            unitId: formData.unitId || null,
            departmentId: formData.departmentId || null,
            positionId: formData.positionId || null,
            ...(formData.password ? { password: formData.password } : {}),
          }),
        });

        if (!res.ok) {
          const error = await res.json();
          throw new Error(error?.error || "Erro ao atualizar usuário");
        }
        toast.success("Usuário atualizado com sucesso!");
      } else {
        // Create new user
        const res = await fetch("/api/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        if (!res.ok) {
          const error = await res.json();
          throw new Error(error?.error || "Erro ao criar usuário");
        }
        toast.success("Usuário criado com sucesso!");
      }

      setShowModal(false);
      setEditUser(null);
      fetchData();
    } catch (error: any) {
      toast.error(error?.message || "Erro ao salvar usuário");
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm("Tem certeza que deseja excluir este usuário?")) return;

    try {
      const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error?.error || "Erro ao excluir usuário");
      }
      toast.success("Usuário excluído!");
      fetchData();
    } catch (error: any) {
      toast.error(error?.message || "Erro ao excluir usuário");
    }
  };

  if (userRole !== "MASTER") {
    return null;
  }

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
          <h1 className="text-2xl font-bold text-gray-800">Gerenciar Usuários</h1>
          <p className="text-gray-500">Adicione e gerencie os usuários do sistema</p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-orange-600 text-white rounded-xl hover:from-blue-700 hover:to-orange-700 transition-all shadow-lg"
        >
          <Plus className="w-5 h-5" />
          Novo Usuário
        </button>
      </div>

      {/* Users List */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-100">
          {users?.map?.((user, index) => (
            <div
              key={user?.id}
              className="flex items-center justify-between p-6 hover:bg-gray-50 transition-colors animate-fadeIn"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-lg font-semibold">
                    {user?.name?.charAt?.(0)?.toUpperCase?.() ||
                      user?.email?.charAt?.(0)?.toUpperCase?.() ||
                      "U"}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {user?.name || "Sem nome"}
                  </h3>
                  <p className="text-sm text-gray-500">{user?.email}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    {user?.unit && (
                      <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        <Hospital className="w-3 h-3" />
                        {user.unit.name}
                      </span>
                    )}
                    {user?.department && (
                      <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded">
                        <Building className="w-3 h-3" />
                        {user.department.name}
                      </span>
                    )}
                    {user?.position && (
                      <span className="flex items-center gap-1 text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                        <Briefcase className="w-3 h-3" />
                        {user.position.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm ${
                    user?.role === "MASTER"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {user?.role === "MASTER" ? (
                    <Shield className="w-4 h-4" />
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                  {user?.role === "MASTER" ? "Master" : "Usuário"}
                </span>

                <button
                  onClick={() => openModal(user)}
                  className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                  title="Editar usuário"
                >
                  <Edit2 className="w-5 h-5 text-blue-600" />
                </button>

                {user?.id !== (session?.user as any)?.id && (
                  <button
                    onClick={() => deleteUser(user?.id)}
                    className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                    title="Excluir usuário"
                  >
                    <Trash2 className="w-5 h-5 text-red-500" />
                  </button>
                )}
              </div>
            </div>
          )) ?? []}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white">
              <h2 className="text-xl font-semibold text-gray-800">
                {editUser ? "Editar Usuário" : "Novo Usuário"}
              </h2>
              <button
                onClick={() => { setShowModal(false); setEditUser(null); }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData?.name ?? ""}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Nome do usuário"
                  />
                </div>
              </div>

              {!editUser && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={formData?.email ?? ""}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="email@exemplo.com"
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {editUser ? "Nova Senha (deixe em branco para manter)" : "Senha *"}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    value={formData?.password ?? ""}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="••••••••"
                    required={!editUser}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Perfil
                </label>
                <select
                  value={formData?.role ?? "USER"}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="USER">Usuário</option>
                  <option value="MASTER">Master (Administrador)</option>
                </select>
              </div>

              <div className="border-t border-gray-100 pt-4 mt-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Vinculação</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Unidade
                    </label>
                    <div className="relative">
                      <Hospital className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        value={formData?.unitId ?? ""}
                        onChange={(e) =>
                          setFormData({ ...formData, unitId: e.target.value })
                        }
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none bg-white"
                      >
                        <option value="">Selecione uma unidade</option>
                        {units.map((unit) => (
                          <option key={unit.id} value={unit.id}>
                            {unit.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Setor
                    </label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        value={formData?.departmentId ?? ""}
                        onChange={(e) =>
                          setFormData({ ...formData, departmentId: e.target.value })
                        }
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none bg-white"
                      >
                        <option value="">Selecione um setor</option>
                        {departments.map((dept) => (
                          <option key={dept.id} value={dept.id}>
                            {dept.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Função
                    </label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        value={formData?.positionId ?? ""}
                        onChange={(e) =>
                          setFormData({ ...formData, positionId: e.target.value })
                        }
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none bg-white"
                      >
                        <option value="">Selecione uma função</option>
                        {positions.map((pos) => (
                          <option key={pos.id} value={pos.id}>
                            {pos.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditUser(null); }}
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
                      {editUser ? "Salvando..." : "Criando..."}
                    </>
                  ) : (
                    editUser ? "Salvar" : "Criar Usuário"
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
