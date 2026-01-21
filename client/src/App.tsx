import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import Dashboard from "@/pages/Dashboard";
import UploadAnswers from "@/pages/UploadAnswers";
import ReportsList from "@/pages/ReportsList";
import ReportDetail from "@/pages/ReportDetail";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row font-body text-foreground">
      <Sidebar />
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/upload" component={UploadAnswers} />
            <Route path="/reports" component={ReportsList} />
            <Route path="/reports/:id" component={ReportDetail} />
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
