import { useReports } from "@/hooks/use-reports";
import { useAnswers } from "@/hooks/use-answers";
import { RiskBadge } from "@/components/RiskBadge";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis
} from "recharts";
import { ArrowRight, AlertTriangle, CheckCircle, FileText } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: reports, isLoading: reportsLoading } = useReports();
  const { data: answers } = useAnswers();

  if (reportsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const reportsData = reports || [];
  
  // Stats
  const totalSubjects = new Set(reportsData.map(r => r.subject)).size;
  const avgFairness = reportsData.length 
    ? Math.round(reportsData.reduce((acc, curr) => acc + curr.fairnessScore, 0) / reportsData.length)
    : 0;
  const highRiskCount = reportsData.filter(r => r.biasRisk === "High").length;

  // Chart Data Preparation
  const fairnessData = reportsData.map(r => ({
    name: r.subject,
    score: r.fairnessScore,
    risk: r.biasRisk
  }));

  // Mock scatter data if no real data available for demo visualization
  const marksVsSimilarityData = [
    { x: 85, y: 78, z: 10 },
    { x: 92, y: 88, z: 20 },
    { x: 65, y: 60, z: 15 },
    { x: 45, y: 55, z: 12 },
    { x: 70, y: 85, z: 30 }, // High similarity, different marks (Potential Bias)
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of evaluation fairness across departments.</p>
        </div>
        <Link href="/reports">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-lg text-sm font-medium hover:bg-muted transition-colors">
            View All Reports <ArrowRight className="w-4 h-4" />
          </button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-2xl border border-border shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Subjects Analyzed</p>
              <h3 className="text-3xl font-bold font-display mt-2">{totalSubjects}</h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <FileText className="w-6 h-6" />
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-2xl border border-border shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Avg. Fairness Score</p>
              <h3 className={cn(
                "text-3xl font-bold font-display mt-2",
                avgFairness >= 80 ? "text-green-600" : avgFairness >= 60 ? "text-yellow-600" : "text-red-600"
              )}>{avgFairness}%</h3>
            </div>
            <div className={cn("p-3 rounded-xl", 
              avgFairness >= 80 ? "bg-green-50 text-green-600" : 
              avgFairness >= 60 ? "bg-yellow-50 text-yellow-600" : "bg-red-50 text-red-600"
            )}>
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-2xl border border-border shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">High Risk Alerts</p>
              <h3 className="text-3xl font-bold font-display mt-2 text-destructive">{highRiskCount}</h3>
            </div>
            <div className="p-3 bg-red-50 text-destructive rounded-xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
          <h3 className="text-lg font-bold font-display mb-6">Fairness Score by Subject</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fairnessData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted-foreground)/0.1)" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
          <h3 className="text-lg font-bold font-display mb-6">Marks vs. Answer Similarity</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted-foreground)/0.1)" />
                <XAxis type="number" dataKey="x" name="Similarity" unit="%" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} label={{ value: 'Similarity %', position: 'bottom', offset: 0 }} />
                <YAxis type="number" dataKey="y" name="Marks" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} label={{ value: 'Marks Awarded', angle: -90, position: 'insideLeft' }} />
                <ZAxis type="number" dataKey="z" range={[60, 400]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Scatter name="Answers" data={marksVsSimilarityData} fill="hsl(var(--accent))" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
        <h3 className="text-lg font-bold font-display mb-4">Inconsistency Alerts</h3>
        <div className="space-y-4">
          {reportsData.filter(r => r.biasRisk === "High" || r.biasRisk === "Medium").slice(0, 5).map((report) => (
            <div key={report.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border/50 hover:border-border transition-colors">
              <div className="flex items-center gap-4">
                <div className={cn("w-2 h-12 rounded-full", 
                  report.biasRisk === "High" ? "bg-red-500" : "bg-yellow-500"
                )} />
                <div>
                  <h4 className="font-semibold">{report.subject}</h4>
                  <p className="text-sm text-muted-foreground line-clamp-1">
                    {report.details.explanation}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">Score: {report.fairnessScore}</span>
                <Link href={`/reports/${report.id}`}>
                  <button className="text-sm text-primary hover:underline">View Details</button>
                </Link>
              </div>
            </div>
          ))}
          {reportsData.filter(r => r.biasRisk === "High" || r.biasRisk === "Medium").length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No high risk inconsistencies detected. Great job!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper util function for conditional class names
function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ");
}
