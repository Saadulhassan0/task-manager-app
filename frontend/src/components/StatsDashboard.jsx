import { useEffect, useState } from "react";
import { getTaskStats, getTaskTrends } from "../services/taskService";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line
} from 'recharts';
import { TrendingUp, Clock, Target, BarChart2 } from "lucide-react";

function StatsDashboard() {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [efficiency, setEfficiency] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsData, trendsData] = await Promise.all([
        getTaskStats(),
        getTaskTrends()
      ]);
      setStats(statsData);
      setTrends(trendsData.trends);
      setEfficiency(trendsData.efficiency);
    } catch (err) {
      console.error("Failed to load analytics data", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Loading analytics...</div>;
  if (!stats) return null;

  const { summary, categories } = stats;

  const statusData = [
    { name: 'Completed', value: summary.completedTasks },
    { name: 'In Progress', value: summary.inProgressTasks },
    { name: 'Pending', value: summary.totalTasks - (summary.completedTasks + summary.inProgressTasks) }
  ];

  const categoryData = categories.map(cat => ({
    name: cat._id || "Other",
    count: cat.count
  }));

  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];

  return (
    <div className="stats-dashboard">
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Target size={16} color="var(--accent-primary)" />
            <span>Success Rate</span>
          </div>
          <strong>{summary.totalTasks > 0 ? Math.round((summary.completedTasks / summary.totalTasks) * 100) : 0}%</strong>
        </div>
        
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Clock size={16} color="#3b82f6" />
            <span>Avg. Completion</span>
          </div>
          <strong>{efficiency?.avgCompletionTimeHours || 0} hrs</strong>
        </div>

        <div className="stat-card highlight">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <TrendingUp size={16} color="#ef4444" />
            <span>Urgent Tasks</span>
          </div>
          <strong>{summary.highPriority}</strong>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <BarChart2 size={16} color="var(--text-secondary)" />
            <span>Total Tasks</span>
          </div>
          <strong>{summary.totalTasks}</strong>
        </div>
      </div>

      <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        <div className="chart-container card" style={{ height: '350px' }}>
          <h4 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={18} /> Completion Trends
          </h4>
          <ResponsiveContainer width="100%" height="80%">
            <LineChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-primary)" />
              <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip 
                contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: '8px' }}
                itemStyle={{ color: 'var(--text-primary)' }}
              />
              <Line 
                type="monotone" 
                dataKey="completed" 
                stroke="var(--accent-primary)" 
                strokeWidth={3} 
                dot={{ r: 4, fill: "var(--accent-primary)" }}
                activeDot={{ r: 6 }}
                name="Completed"
              />
              <Line 
                type="monotone" 
                dataKey="overdue" 
                stroke="#ef4444" 
                strokeWidth={2} 
                strokeDasharray="5 5"
                dot={{ r: 3, fill: "#ef4444" }}
                name="Overdue"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container card" style={{ height: '350px' }}>
          <h4 style={{ marginBottom: '1.5rem' }}>Task Distribution</h4>
          <ResponsiveContainer width="100%" height="80%">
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
              <Tooltip 
                contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: '8px' }}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container card" style={{ height: '350px', gridColumn: 'span 1' }}>
          <h4 style={{ marginBottom: '1.5rem' }}>Categories Breakdown</h4>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-primary)" />
              <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip 
                contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: '8px' }}
              />
              <Bar dataKey="count" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default StatsDashboard;
