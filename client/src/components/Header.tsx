import { Link } from "wouter";
import { Menu, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Header() {
  return (
    <header className="md:hidden flex h-16 items-center border-b border-border bg-background px-4">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="-ml-2">
            <Menu className="h-6 w-6" />
            <span className="sr-only">Open menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[80%] max-w-[300px] p-0">
          <div className="p-6 border-b border-border/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <GraduationCap className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-xl font-bold font-display text-foreground">
                Campus Insight
              </h1>
            </div>
          </div>
          <nav className="flex flex-col p-4 space-y-2">
            <Link href="/" className="px-4 py-3 text-sm font-medium hover:bg-muted rounded-lg">
              Dashboard
            </Link>
            <Link href="/upload" className="px-4 py-3 text-sm font-medium hover:bg-muted rounded-lg">
              Upload Answers
            </Link>
            <Link href="/reports" className="px-4 py-3 text-sm font-medium hover:bg-muted rounded-lg">
              Fairness Reports
            </Link>
          </nav>
        </SheetContent>
      </Sheet>
      <div className="flex-1 text-center font-bold font-display text-lg">
        Campus Insight
      </div>
      <div className="w-10" /> {/* Spacer for balance */}
    </header>
  );
}
