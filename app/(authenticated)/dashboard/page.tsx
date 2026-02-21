"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  TrendingUp,
  BarChart3,
  Target,
  Loader2,
  Hospital,
} from "lucide-react";
import Link from "next/link";
import { DashboardCharts } from "@/components/dashboard-charts";

interface DashboardData {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  blockedTasks: number;
  overdueTasks: number;
  overallProgress: number;
  unitProgress: Array<{
    id: string;
    name: string;
    total: number;
    completed: number;
    percentage: number;
  }>;
  statusDistribution: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  totalUsers: number;
  totalUnits: number;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await fetch("/api/dashboard");
      const json = await res.json();
      setData(json);
    } catch (error) {
      console.error("Error fetching dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const stats = [
    {
      label: "Tarefas Totais",
      value: data?.totalTasks ?? 0,
      icon: Target,
      color: "bg-blue-500",
      bgColor: "bg-blue-50",
      textColor: "text-blue-500",
    },
    {
      label: "Concluídas",
      value: data?.completedTasks ?? 0,
      icon: CheckCircle2,
      color: "bg-emerald-500",
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-500",
    },
    {
      label: "Em Andamento",
      value: data?.inProgressTasks ?? 0,
      icon: TrendingUp,
      color: "bg-orange-500",
      bgColor: "bg-orange-50",
      textColor: "text-orange-500",
    },
    {
      label: "Atrasadas",
      value: data?.overdueTasks ?? 0,
      icon: AlertTriangle,
      color: "bg-red-500",
      bgColor: "bg-red-50",
      textColor: "text-red-500",
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500">Visão geral do progresso do projeto</p>
      </div>

      {/* Progress Overview */}
      <div className="bg-white rounded-2xl p-6 shadow-sm mb-8 animate-fadeIn">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Progresso Geral</h2>
            <p className="text-sm text-gray-500">Abertura do Hospital</p>
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {data?.overallProgress ?? 0}%
          </div>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-4">
          <div
            className="bg-gradient-to-r from-blue-600 to-orange-500 h-4 rounded-full transition-all duration-1000"
            style={{ width: `${data?.overallProgress ?? 0}%` }}
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats?.map?.((stat, index) => {
          const Icon = stat?.icon;
          return (
            <div
              key={stat?.label ?? index}
              className="bg-white rounded-2xl p-6 shadow-sm animate-fadeIn"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${stat?.bgColor} rounded-xl flex items-center justify-center`}>
                  {Icon && <Icon className={`w-6 h-6 ${stat?.textColor}`} />}
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">
                    {stat?.value ?? 0}
                  </p>
                  <p className="text-sm text-gray-500">{stat?.label}</p>
                </div>
              </div>
            </div>
          );
        }) ?? []}
      </div>

      {/* Charts */}
      <DashboardCharts
        unitProgress={data?.unitProgress ?? []}
        statusDistribution={data?.statusDistribution ?? []}
      />

      {/* Unit Progress List */}
      <div className="bg-white rounded-2xl p-6 shadow-sm mt-8 animate-fadeIn">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Hospital className="w-5 h-5 text-blue-600" />
          Progresso por Unidade
        </h2>
        {(data?.unitProgress?.length ?? 0) === 0 ? (
          <div className="text-center py-8">
            <Hospital className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">Nenhuma unidade cadastrada ainda</p>
            <Link
              href="/units"
              className="inline-flex px-4 py-2 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-lg hover:from-blue-700 hover:to-orange-600 transition-all"
            >
              Criar Primeira Unidade
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {data?.unitProgress?.map?.((unit) => (
              <Link key={unit?.id} href={`/units/${unit?.id}`} className="block animate-slideIn hover:bg-gray-50 p-3 -mx-3 rounded-xl transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    {unit?.name}
                  </span>
                  <span className="text-sm text-gray-500">
                    {unit?.completed ?? 0}/{unit?.total ?? 0} ({unit?.percentage ?? 0}%)
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-orange-500 h-2 rounded-full transition-all duration-700"
                    style={{ width: `${unit?.percentage ?? 0}%` }}
                  />
                </div>
              </Link>
            )) ?? []}
          </div>
        )}
      </div>
    </div>
  );
}
