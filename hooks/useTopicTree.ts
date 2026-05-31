"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firestore";
import { TopicDoc } from "@/lib/types";

export interface TopicNode extends TopicDoc {
  children: TopicNode[];
}

async function fetchTopics(subjectId: string): Promise<TopicDoc[]> {
  const q = query(
    collection(db, "subjects", subjectId, "topics"),
    orderBy("order", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as TopicDoc));
}

export function buildTree(topics: TopicDoc[], parentId: string | null = null): TopicNode[] {
  return topics
    .filter((t) => t.parentId === parentId)
    .map((t) => ({ ...t, children: buildTree(topics, t.id) }));
}

export function flattenTree(node: TopicNode): TopicDoc[] {
  return [node, ...node.children.flatMap(flattenTree)];
}

export function useTopicTree(subjectId: string) {
  const qc = useQueryClient();
  const qKey = ["topics", subjectId];

  const { data: topics = [], isLoading } = useQuery({
    queryKey: qKey,
    queryFn: () => fetchTopics(subjectId),
    enabled: !!subjectId,
  });

  const tree = buildTree(topics);

  const createMutation = useMutation({
    mutationFn: async ({ title, parentId }: { title: string; parentId: string | null }) => {
      const siblings = topics.filter((t) => t.parentId === parentId);
      await addDoc(collection(db, "subjects", subjectId, "topics"), {
        subjectId,
        title,
        parentId,
        order: siblings.length,
        createdAt: Date.now(),
      });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qKey }),
  });

  const renameMutation = useMutation({
    mutationFn: async ({ id, title }: { id: string; title: string }) => {
      await updateDoc(doc(db, "subjects", subjectId, "topics", id), { title });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qKey }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // 하위 토픽 재귀 삭제
      const toDelete = [id];
      const findChildren = (pid: string) => {
        topics.filter((t) => t.parentId === pid).forEach((t) => {
          toDelete.push(t.id);
          findChildren(t.id);
        });
      };
      findChildren(id);
      await Promise.all(
        toDelete.map((tid) => deleteDoc(doc(db, "subjects", subjectId, "topics", tid)))
      );
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qKey }),
  });

  return {
    topics,
    tree,
    isLoading,
    createTopic: (title: string, parentId: string | null) =>
      createMutation.mutate({ title, parentId }),
    renameTopic: (id: string, title: string) => renameMutation.mutate({ id, title }),
    deleteTopic: (id: string) => deleteMutation.mutate(id),
  };
}
