import { useReports, useGenerateReport } from "@/hooks/use-reports";
import { Link } from "wouter";
import { RiskBadge } from "@/components/RiskBadge";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, FilePlus, Search } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function ReportsList() {
  const { data: reports, isLoading } = useReports();
  const [searchTerm, setSearchTerm] = useState("");

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-muted-foreground animate-pulse">Loading fairness reports...</p>
      </div>
    );
  }

  const filteredReports = reports?.filter(r => 
    r.subject.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Fairness Reports</h1>
          <p className="text-muted-foreground mt-1">AI-generated analysis of grading consistency per subject.</p>
        </div>
        
        <GenerateReportDialog />
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search subjects..." 
          className="pl-10 max-w-sm bg-white"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {filteredReports.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed border-border">
          <div className="bg-white p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 shadow-sm">
            <FilePlus className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">No reports found</h3>
          <p className="text-muted-foreground mb-6">Start by generating a report for a subject.</p>
          <GenerateReportDialog />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map((report) => (
            <Link key={report.id} href={`/reports/${report.id}`}>
              <div className="group bg-white rounded-2xl p-6 border border-border shadow-sm hover:shadow-lg hover:border-primary/50 transition-all duration-300 cursor-pointer h-full flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                      {report.subject}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(report.createdAt!).toLocaleDateString()}
                    </p>
                  </div>
                  <RiskBadge level={report.biasRisk} />
                </div>
                
                <div className="flex items-end gap-2 mb-4">
                  <span className="text-4xl font-bold font-display tracking-tight">
                    {report.fairnessScore}
                  </span>
                  <span className="text-sm text-muted-foreground mb-1.5">/ 100 Fairness Score</span>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
                  {report.details.explanation}
                </p>

                <div className="flex items-center text-sm font-medium text-primary pt-4 border-t border-border/50 group-hover:pl-2 transition-all">
                  View Full Analysis <ArrowRight className="w-4 h-4 ml-2" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function GenerateReportDialog() {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const { mutate: generate, isPending } = useGenerateReport();
  const { toast } = useToast();

  const handleGenerate = () => {
    if (!subject.trim()) return;

    generate({ subject }, {
      onSuccess: () => {
        toast({ title: "Report Generated", description: `Analysis complete for ${subject}` });
        setOpen(false);
        setSubject("");
      },
      onError: (err) => {
        toast({ title: "Generation Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20">
          <FilePlus className="w-4 h-4 mr-2" />
          Generate New Report
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Generate Fairness Report</DialogTitle>
          <DialogDescription>
            Enter the subject name to analyze all uploaded answer scripts for fairness.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="subject">Subject Name</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Data Structures"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleGenerate} disabled={isPending || !subject.trim()}>
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              "Generate Report"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
