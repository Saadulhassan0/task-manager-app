import { useEffect, useState } from "react";
import { getTaskStats } from "../services/taskService";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';

function StatsDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await getTaskStats();
      setStats(data);
    } catch (err) {
      console.error("Failed to load stats", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading analytics...</div>;
  if (!stats) return null;

  const { summary, categories } = stats;

  const statusData = [
    { name: 'Completed', value: summary.completedTasks },
    { name: 'In Progress', value: summary.inProgressTasks },
    { name: 'Pending', value: summary.totalTasks - (summary.completedTasks + summary.inProgressTasks) }
  ];

  const priorityData = [
    { name: 'High', count: summary.highPriority },
    { name: 'Medium', count: summary.totalTasks - (summary.highPriority + (summary.lowPriority || 0)) },
    { name: 'Low', count: summary.lowPriority || 0 }
  ];

  const categoryData = categories.map(cat => ({
    name: cat._id || "Other",
    count: cat.count
  }));

  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];

  return (
    <div className="stats-dashboard">
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '2rem' }}>
        <div className="stat-card">
          <span>Total Tasks</span>
          <strong>{summary.totalTasks}</strong>
        </div>
        <div className="stat-card">
          <span>Success Rate</span>
          <strong>{summary.totalTasks > 0 ? Math.round((summary.completedTasks / summary.totalTasks) * 100) : 0}%</strong>
        </div>
        <div className="stat-card highlight">
          <span>Urgent Tasks</span>
          <strong>{summary.highPriority}</strong>
        </div>
      </div>

      <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        <div className="chart-container card" style={{ height: '350px' }}>
          <h4 style={{ marginBottom: '1rem' }}>Task Distribution</h4>
          <ResponsiveContainer width="100%" height="90%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container card" style={{ height: '350px' }}>
          <h4 style={{ marginBottom: '1rem' }}>Categories Breakdown</h4>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default StatsDashboard;
