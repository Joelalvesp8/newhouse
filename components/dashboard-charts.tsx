"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

interface DashboardChartsProps {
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
}

export function DashboardCharts({
  unitProgress = [],
  statusDistribution = [],
}: DashboardChartsProps) {
  const barData = (unitProgress ?? [])?.map?.((u) => ({
    name: u?.name?.substring?.(0, 15) ?? "",
    concluido: u?.completed ?? 0,
    total: u?.total ?? 0,
  })) ?? [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Status Distribution Pie Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm animate-fadeIn">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Distribuição por Status
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusDistribution ?? []}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {(statusDistribution ?? [])?.map?.((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry?.color ?? "#ccc"} />
                )) ?? []}
              </Pie>
              <Tooltip />
              <Legend
                verticalAlign="top"
                wrapperStyle={{ fontSize: 11 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Unit Progress Bar Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm animate-fadeIn">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Progresso por Unidade
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData ?? []} margin={{ top: 10, right: 10, left: 0, bottom: 40 }}>
              <XAxis
                dataKey="name"
                tickLine={false}
                tick={{ fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis tickLine={false} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="concluido" name="Concluído" fill="#f97316" radius={[4, 4, 0, 0]} />
              <Bar dataKey="total" name="Total" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
