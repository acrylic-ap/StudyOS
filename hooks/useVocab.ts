"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { VocabEntry } from "@/lib/types";

async function fetchVocab(topicId: string): Promise<VocabEntry[]> {
  const q = query(
    collection(db, "toeic-vocab", topicId, "entries"),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as VocabEntry));
}

export function useVocab(topicId: string) {
  const qc = useQueryClient();
  const qKey = ["vocab", topicId];

  const { data: entries = [], isLoading } = useQuery({
    queryKey: qKey,
    queryFn: () => fetchVocab(topicId),
    enabled: !!topicId,
  });

  const addMutation = useMutation({
    mutationFn: async (entry: Omit<VocabEntry, "id" | "createdAt">) => {
      await addDoc(collection(db, "toeic-vocab", topicId, "entries"), {
        ...entry,
        createdAt: Date.now(),
      });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qKey }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: Partial<VocabEntry> & { id: string }) => {
      await updateDoc(doc(db, "toeic-vocab", topicId, "entries", id), data);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qKey }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await deleteDoc(doc(db, "toeic-vocab", topicId, "entries", id));
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qKey }),
  });

  return {
    entries,
    isLoading,
    addEntry: (entry: Omit<VocabEntry, "id" | "createdAt">) => addMutation.mutate(entry),
    updateEntry: (data: Partial<VocabEntry> & { id: string }) => updateMutation.mutate(data),
    deleteEntry: (id: string) => deleteMutation.mutate(id),
  };
}
