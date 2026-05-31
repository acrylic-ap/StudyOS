"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { NoteDoc } from "@/lib/types";

async function fetchNote(subjectId: string, topicId: string): Promise<NoteDoc | null> {
  const ref = doc(db, "subjects", subjectId, "notes", topicId);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as NoteDoc) : null;
}

export function useNote(subjectId: string, topicId: string) {
  const qc = useQueryClient();
  const qKey = ["note", subjectId, topicId];

  const { data: note, isLoading } = useQuery({
    queryKey: qKey,
    queryFn: () => fetchNote(subjectId, topicId),
    enabled: !!subjectId && !!topicId,
  });

  const saveMutation = useMutation({
    mutationFn: async (content: object) => {
      const ref = doc(db, "subjects", subjectId, "notes", topicId);
      await setDoc(ref, {
        topicId,
        subjectId,
        content,
        updatedAt: Date.now(),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: qKey }),
  });

  return {
    note,
    isLoading,
    saveNote: (content: object) => saveMutation.mutate(content),
    isSaving: saveMutation.isPending,
  };
}
