import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertAnswerScript, type AnswerScript } from "@shared/routes";

export function useAnswers(subject?: string) {
  return useQuery({
    queryKey: [api.answers.list.path, subject],
    queryFn: async () => {
      const url = subject 
        ? `${api.answers.list.path}?subject=${encodeURIComponent(subject)}`
        : api.answers.list.path;
        
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch answer scripts");
      return api.answers.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateAnswer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertAnswerScript) => {
      const validated = api.answers.create.input.parse(data);
      const res = await fetch(api.answers.create.path, {
        method: api.answers.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.answers.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to upload answer script");
      }
      return api.answers.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.answers.list.path] });
    },
  });
}

export function useCreateBulkAnswers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertAnswerScript[]) => {
      const validated = api.answers.createBulk.input.parse(data);
      const res = await fetch(api.answers.createBulk.path, {
        method: api.answers.createBulk.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.answers.createBulk.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to bulk upload answer scripts");
      }
      return api.answers.createBulk.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.answers.list.path] });
    },
  });
}
