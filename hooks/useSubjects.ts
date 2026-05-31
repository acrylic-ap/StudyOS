"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { SUBJECT_CONFIGS, SubjectConfig } from "@/lib/subjects.config";
import { SubjectDoc } from "@/lib/types";

async function fetchSubjectStates(): Promise<Record<string, boolean>> {
  const results: Record<string, boolean> = {};
  await Promise.all(
    SUBJECT_CONFIGS.map(async (cfg) => {
      const ref = doc(db, "subjects", cfg.id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        results[cfg.id] = (snap.data() as SubjectDoc).enabled;
      } else {
        // 최초 접근 시 기본값 저장
        await setDoc(ref, { id: cfg.id, enabled: cfg.enabled, order: SUBJECT_CONFIGS.indexOf(cfg) });
        results[cfg.id] = cfg.enabled;
      }
    })
  );
  return results;
}

export function useSubjects() {
  const qc = useQueryClient();

  const { data: states = {}, isLoading } = useQuery({
    queryKey: ["subject-states"],
    queryFn: fetchSubjectStates,
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      await updateDoc(doc(db, "subjects", id), { enabled });
    },
    onMutate: async ({ id, enabled }) => {
      await qc.cancelQueries({ queryKey: ["subject-states"] });
      const prev = qc.getQueryData<Record<string, boolean>>(["subject-states"]);
      qc.setQueryData(["subject-states"], (old: Record<string, boolean>) => ({
        ...old,
        [id]: enabled,
      }));
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(["subject-states"], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["subject-states"] }),
  });

  const enabledSubjects: SubjectConfig[] = SUBJECT_CONFIGS.filter(
    (cfg) => states[cfg.id] !== false
  );

  return {
    allSubjects: SUBJECT_CONFIGS,
    enabledSubjects,
    states,
    isLoading,
    toggle: (id: string, enabled: boolean) => toggleMutation.mutate({ id, enabled }),
  };
}
