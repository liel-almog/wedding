import styles from '#/components/styles/admin.module.css'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import {
  guestOptions,
  profileOptions,
  saveReply,
  RequestError,
} from '#/features/register/queries'
import type { Answer, Guest } from '#/features/register/queries'

export function Register({
  sessionId,
  getToken,
}: {
  sessionId: string
  getToken: () => Promise<string | null>
}) {
  const guests = useQuery(guestOptions(sessionId, getToken))
  const profile = useQuery({
    ...profileOptions(sessionId, getToken),
    enabled: false,
  })
  const client = useQueryClient()
  const [editing, setEditing] = useState<Guest | null>(null)
  const [notice, setNotice] = useState('')
  const mutation = useMutation({
    mutationFn: ({ guest, answer }: { guest: Guest; answer: Answer }) =>
      saveReply(getToken, guest, answer),
    onSuccess: async (_, { guest }) => {
      setEditing(null)
      setNotice(`Reply saved for ${guest.recipientName}.`)
      await client.invalidateQueries({
        queryKey: guestOptions(sessionId, getToken).queryKey,
      })
    },
    onError: async (error) => {
      if (error instanceof RequestError && error.status === 409) {
        setEditing(null)
        await guests.refetch()
      }
    },
  })
  return (
    <section className={styles.workspace}>
      <h1>
        Guest <em>list.</em>
      </h1>
      <p className="mt-2 mb-6">
        Review invitations and manage wedding replies.
      </p>
      <div className={styles.panel}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2>Invitations</h2>
          <Button
            variant="outline"
            disabled={guests.isFetching || mutation.isPending}
            onClick={() => guests.refetch()}
          >
            {guests.isFetching ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>
        {guests.isPending && (
          <p className="mt-3 text-sm" role="status">
            Loading invitations…
          </p>
        )}
        {guests.error && (
          <p className="mt-3 text-sm" role="alert">
            {guests.error.message}
          </p>
        )}
        {guests.data?.length === 0 && (
          <p className="mt-3 text-sm">No invitations have been added yet.</p>
        )}
        {notice && (
          <p className="mt-3 text-sm" role="status">
            {notice}
          </p>
        )}
        {mutation.error && (
          <p className="mt-3 text-sm" role="alert">
            {mutation.error.message}
          </p>
        )}
        {guests.data?.map((guest) => (
          <div className={styles.entry} key={guest.invitationId}>
            <div className="min-w-0 flex-1 wrap-anywhere">
              <strong className="font-medium">{guest.recipientName}</strong>
              <p className="text-sm capitalize">
                {guest.answer?.status ?? 'Awaiting reply'}
              </p>
            </div>
            <Button
              variant="outline"
              disabled={mutation.isPending}
              aria-expanded={editing?.invitationId === guest.invitationId}
              onClick={() => {
                mutation.reset()
                setNotice('')
                setEditing(
                  editing?.invitationId === guest.invitationId ? null : guest,
                )
              }}
            >
              {editing?.invitationId === guest.invitationId
                ? 'Close editor'
                : 'Edit reply'}
              <span className="sr-only"> for {guest.recipientName}</span>
            </Button>
            {editing?.invitationId === guest.invitationId && (
              <Editor
                key={editing.invitationId}
                guest={editing}
                pending={mutation.isPending}
                cancel={() => setEditing(null)}
                save={(answer) => mutation.mutate({ guest: editing, answer })}
              />
            )}
          </div>
        ))}
      </div>
      <div className={styles.panel}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2>Account profile</h2>
          <Button
            variant="outline"
            disabled={profile.isFetching}
            onClick={() => profile.refetch()}
          >
            {profile.isFetching ? 'Checking…' : 'Check profile'}
          </Button>
        </div>
        {profile.error && (
          <p className="mt-3 text-sm" role="alert">
            {profile.error.message}
          </p>
        )}
        {profile.data && (
          <dl className="mt-3 divide-y divide-border">
            {Object.entries(profile.data).map(([key, value]) => (
              <div
                key={key}
                className="flex flex-wrap justify-between gap-2 py-2 text-sm"
              >
                <dt className="capitalize text-muted-foreground">
                  {key.replace('_', ' ')}
                </dt>
                <dd>{value || 'Unspecified'}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  )
}
function Editor({
  guest,
  pending,
  cancel,
  save,
}: {
  guest: Guest
  pending: boolean
  cancel: () => void
  save: (answer: Answer) => void
}) {
  const [draft, setDraft] = useState<Answer>(
    guest.answer ?? { status: 'attending' },
  )
  return (
    <form
      className="w-full rounded-lg bg-muted p-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!pending) save(draft)
      }}
    >
      <fieldset className="grid min-w-0 gap-3" disabled={pending}>
        <legend className="mb-3 text-xl">
          Edit reply for {guest.recipientName}
        </legend>
        <label>
          Attendance
          <select
            value={draft.status}
            onChange={(e) =>
              setDraft({ ...draft, status: e.target.value as Answer['status'] })
            }
          >
            <option value="attending">Attending</option>
            <option value="declined">Declined</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        {draft.status === 'attending' && (
          <>
            <label>
              Dietary needs
              <input
                value={draft.dietaryNeeds ?? ''}
                onChange={(e) =>
                  setDraft({ ...draft, dietaryNeeds: e.target.value })
                }
              />
            </label>
            {guest.plusOneAllowed && (
              <>
                <label>
                  Companion name
                  <input
                    required={!!draft.companionDietaryNeeds}
                    value={draft.companionName ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, companionName: e.target.value })
                    }
                  />
                </label>
                <label>
                  Companion dietary needs
                  <input
                    value={draft.companionDietaryNeeds ?? ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        companionDietaryNeeds: e.target.value,
                      })
                    }
                  />
                </label>
              </>
            )}
          </>
        )}
        <label>
          Note
          <textarea
            value={draft.note ?? ''}
            onChange={(e) => setDraft({ ...draft, note: e.target.value })}
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit">{pending ? 'Saving…' : 'Save reply'}</Button>
          <Button type="button" variant="outline" onClick={cancel}>
            Cancel
          </Button>
        </div>
      </fieldset>
    </form>
  )
}
