import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import chatApi from "@/services/chatApi";

export function useBots() {
  return useQuery({
    queryKey: ["bots"],
    queryFn: () => chatApi.getBots(),
    staleTime: 60_000,
  });
}

export function useConversations(botSlug) {
  const queryClient = useQueryClient();
  const queryKey = ["conversations", botSlug || "all"];

  const query = useQuery({
    queryKey,
    queryFn: () => chatApi.getConversations(botSlug),
  });

  const createMutation = useMutation({
    mutationFn: ({ slug, title }) => chatApi.createConversation({ botSlug: slug || botSlug, title }),
    onSuccess: (created) => {
      if (!created) return;
      queryClient.setQueryData(queryKey, (prev = []) => [created, ...prev]);
    },
  });

  const renameMutation = useMutation({
    mutationFn: ({ conversationId, title }) => chatApi.renameConversation(conversationId, title),
    onMutate: async ({ conversationId, title }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (prev = []) =>
        prev.map((c) => (c._id === conversationId ? { ...c, title } : c))
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(queryKey, ctx.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (conversationId) => chatApi.deleteConversation(conversationId),
    onMutate: async (conversationId) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (prev = []) =>
        prev.filter((c) => c._id !== conversationId)
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(queryKey, ctx.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    conversations: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    createConversation: createMutation.mutateAsync,
    renameConversation: (conversationId, title) =>
      renameMutation.mutateAsync({ conversationId, title }),
    deleteConversation: (conversationId) => deleteMutation.mutateAsync(conversationId),
  };
}

export function useConversationMessages(conversationId) {
  return useQuery({
    queryKey: ["messages", conversationId],
    queryFn: () => chatApi.getMessages(conversationId),
    enabled: Boolean(conversationId),
  });
}

export default useConversations;
