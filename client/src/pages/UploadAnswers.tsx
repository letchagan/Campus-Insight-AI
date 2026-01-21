import { useState } from "react";
import { useCreateBulkAnswers } from "@/hooks/use-answers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Upload, Loader2, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";

interface AnswerEntry {
  id: string; // temporary ID for UI
  subject: string;
  questionId: string;
  marks: string;
  answerText: string;
}

export default function UploadAnswers() {
  const { mutate: createBulk, isPending } = useCreateBulkAnswers();
  const { toast } = useToast();
  const [_, setLocation] = useLocation();

  const [entries, setEntries] = useState<AnswerEntry[]>([
    { id: crypto.randomUUID(), subject: "", questionId: "", marks: "", answerText: "" }
  ]);

  const addEntry = () => {
    // Copy subject from previous entry for convenience
    const lastSubject = entries.length > 0 ? entries[entries.length - 1].subject : "";
    setEntries([
      ...entries,
      { id: crypto.randomUUID(), subject: lastSubject, questionId: "", marks: "", answerText: "" }
    ]);
  };

  const removeEntry = (id: string) => {
    if (entries.length === 1) return;
    setEntries(entries.filter(e => e.id !== id));
  };

  const updateEntry = (id: string, field: keyof AnswerEntry, value: string) => {
    setEntries(entries.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const handleSubmit = () => {
    // Validate
    const isValid = entries.every(e => 
      e.subject.trim() && 
      e.questionId.trim() && 
      e.marks.trim() && 
      e.answerText.trim()
    );

    if (!isValid) {
      toast({
        title: "Missing Fields",
        description: "Please fill in all fields for every entry.",
        variant: "destructive",
      });
      return;
    }

    const payload = entries.map(e => ({
      subject: e.subject,
      questionId: e.questionId,
      marks: parseInt(e.marks),
      answerText: e.answerText,
    }));

    createBulk(payload, {
      onSuccess: () => {
        toast({
          title: "Upload Successful",
          description: `Uploaded ${entries.length} answer scripts successfully.`,
        });
        setLocation("/reports");
      },
      onError: (err) => {
        toast({
          title: "Upload Failed",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Upload Answer Scripts</h1>
        <p className="text-muted-foreground mt-1">
          Add answer scripts manually or bulk upload for AI analysis.
        </p>
      </div>

      <div className="space-y-6">
        <AnimatePresence>
          {entries.map((entry, index) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white p-6 rounded-xl border border-border shadow-sm relative group"
            >
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => removeEntry(entry.id)}
                  className="text-muted-foreground hover:text-destructive"
                  disabled={entries.length === 1}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-1 flex justify-center pt-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                    {index + 1}
                  </div>
                </div>

                <div className="md:col-span-11 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`subject-${entry.id}`}>Subject</Label>
                      <Input 
                        id={`subject-${entry.id}`}
                        placeholder="e.g. Data Structures"
                        value={entry.subject}
                        onChange={(e) => updateEntry(entry.id, "subject", e.target.value)}
                        className="bg-muted/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`qid-${entry.id}`}>Question ID</Label>
                      <Input 
                        id={`qid-${entry.id}`}
                        placeholder="e.g. Q1.a"
                        value={entry.questionId}
                        onChange={(e) => updateEntry(entry.id, "questionId", e.target.value)}
                        className="bg-muted/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`marks-${entry.id}`}>Marks Awarded</Label>
                      <Input 
                        id={`marks-${entry.id}`}
                        type="number"
                        placeholder="0-100"
                        value={entry.marks}
                        onChange={(e) => updateEntry(entry.id, "marks", e.target.value)}
                        className="bg-muted/30"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`answer-${entry.id}`}>Answer Text</Label>
                    <Textarea 
                      id={`answer-${entry.id}`}
                      placeholder="Paste the student's answer content here..."
                      value={entry.answerText}
                      onChange={(e) => updateEntry(entry.id, "answerText", e.target.value)}
                      className="min-h-[120px] bg-muted/30 resize-y"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <div className="flex flex-col md:flex-row gap-4 justify-between pt-4">
          <Button 
            variant="outline" 
            onClick={addEntry} 
            className="h-12 border-dashed border-2 hover:border-primary hover:bg-primary/5"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Another Entry
          </Button>

          <Button 
            onClick={handleSubmit} 
            disabled={isPending}
            className="h-12 px-8 bg-gradient-to-r from-primary to-blue-600 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Submit & Analyze Fairness
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
