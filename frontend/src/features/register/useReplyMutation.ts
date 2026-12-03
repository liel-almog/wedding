import { useMutation, useQueryClient } from '@tanstack/react-query'
import { guestOptions, RequestError, saveReply } from './queries'
import type { Answer, Guest, RegisterSession } from './queries'

export function useReplyMutation({ sessionId, getToken }: RegisterSession) {
  const queryClient = useQueryClient()
  const { queryKey } = guestOptions(sessionId, getToken)

  return useMutation({
    mutationKey: ['register', sessionId, 'reply'],
    mutationFn: ({ guest, answer }: { guest: Guest; answer: Answer }) =>
      saveReply(getToken, guest, answer),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    onError: async (error) => {
      if (error instanceof RequestError && error.status === 409) {
        await queryClient.invalidateQueries({ queryKey })
      }
    },
  })
}
