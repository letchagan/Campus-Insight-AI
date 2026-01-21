import { useReport } from "@/hooks/use-reports";
import { useRoute, Link } from "wouter";
import { RiskBadge } from "@/components/RiskBadge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, AlertCircle, TrendingUp, Users } from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";

export default function ReportDetail() {
  const [match, params] = useRoute("/reports/:id");
  const id = params ? parseInt(params.id) : 0;
  const { data: report, isLoading, error } = useReport(id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <AlertCircle className="w-12 h-12 text-destructive" />
        <h2 className="text-xl font-bold">Report not found</h2>
        <Link href="/reports">
          <Button variant="outline">Back to Reports</Button>
        </Link>
      </div>
    );
  }

  // Calculate some derived stats
  const similarPairs = report.details.similarAnswerPairs || [];
  
  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <Link href="/reports">
        <Button variant="ghost" className="pl-0 hover:pl-2 transition-all text-muted-foreground hover:text-primary mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Reports
        </Button>
      </Link>

      <div className="bg-white rounded-2xl border border-border shadow-lg overflow-hidden">
        <div className="p-8 border-b border-border/50 bg-gradient-to-r from-white to-blue-50/50">
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-display font-bold text-foreground">
                  {report.subject}
                </h1>
                <RiskBadge level={report.biasRisk} className="text-sm px-3 py-1" />
              </div>
              <p className="text-muted-foreground">
                Generated on {new Date(report.createdAt!).toLocaleDateString()}
              </p>
            </div>
            
            <div className="flex items-center gap-8">
              <div className="text-right">
                <p className="text-sm font-medium text-muted-foreground">Fairness Score</p>
                <p className="text-4xl font-bold font-display text-primary">{report.fairnessScore}</p>
              </div>
              <div className="w-px h-12 bg-border hidden md:block" />
              <div className="text-right">
                <p className="text-sm font-medium text-muted-foreground">Average Marks</p>
                <p className="text-4xl font-bold font-display">{report.details.averageMarks}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <section>
              <h3 className="text-lg font-bold font-display mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-primary" />
                AI Analysis & Explanation
              </h3>
              <div className="bg-muted/30 p-6 rounded-xl border border-border leading-relaxed text-foreground/80">
                {report.details.explanation}
              </div>
            </section>

            <section>
              <h3 className="text-lg font-bold font-display mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Inconsistency Detection
              </h3>
              {similarPairs.length > 0 ? (
                <div className="space-y-4">
                  {similarPairs.map((pair, idx) => (
                    <div key={idx} className="bg-white border border-border p-4 rounded-xl shadow-sm hover:border-red-200 transition-colors">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-bold text-destructive">Potential Bias Detected</span>
                        <span className="text-xs bg-muted px-2 py-1 rounded">Answer Pair #{idx + 1}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Similarity Score</p>
                          <p className="font-semibold">{Math.round(pair.similarity * 100)}%</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Mark Difference</p>
                          <p className="font-semibold text-destructive">{pair.markDiff} marks</p>
                        </div>
                      </div>
                      <div className="mt-3 text-xs text-muted-foreground bg-muted/50 p-2 rounded">
                        These two answers are highly similar but received significantly different marks.
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-green-50 text-green-700 p-6 rounded-xl border border-green-100 flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-full">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold">No significant inconsistencies found</p>
                    <p className="text-sm opacity-90">Grading appears consistent across similar answers.</p>
                  </div>
                </div>
              )}
            </section>
          </div>

          <div className="space-y-6">
             <div className="bg-muted/10 p-6 rounded-xl border border-border">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">
                Score Distribution
              </h3>
              <div className="h-[200px]">
                {/* Mock distribution chart since we don't store individual marks in report details in this schema version */}
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { range: '0-20', count: 2 },
                    { range: '21-40', count: 5 },
                    { range: '41-60', count: 12 },
                    { range: '61-80', count: 25 },
                    { range: '81-100', count: 18 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted-foreground)/0.1)" />
                    <XAxis dataKey="range" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px' }} />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
              <h3 className="text-sm font-bold uppercase tracking-wider text-blue-800 mb-2">
                Recommendation
              </h3>
              <p className="text-sm text-blue-700 leading-relaxed">
                {report.biasRisk === "High" 
                  ? "Immediate review recommended. Consider re-evaluating the highlighted answer pairs." 
                  : report.biasRisk === "Medium" 
                  ? "Monitor grading patterns for future exams. Some minor discrepancies noted." 
                  : "Grading is consistent. No action required."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
