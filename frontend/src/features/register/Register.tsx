import styles from '#/components/styles/admin.module.css'
import { SignOutButton } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import {
  guestOptions,
  profileOptions,
  RequestError,
} from '#/features/register/queries'
import type { Answer, Guest, RegisterSession } from './queries'
import { ReplyEditor } from './ReplyEditor'
import { useReplyMutation } from './useReplyMutation'

export function Register(props: RegisterSession) {
  return (
    <section className={styles.workspace}>
      <h1>
        Guest <em>list.</em>
      </h1>
      <p className="mt-2 mb-6">
        Review invitations and manage wedding replies.
      </p>
      <InvitationsPanel {...props} />
      <AccountProfile {...props} />
    </section>
  )
}

function InvitationsPanel({ sessionId, getToken }: RegisterSession) {
  const guests = useQuery(guestOptions(sessionId, getToken))
  const [editing, setEditing] = useState<Guest | null>(null)
  const [notice, setNotice] = useState('')
  const mutation = useReplyMutation({ sessionId, getToken })

  function saveAnswer(answer: Answer) {
    if (!editing) return

    mutation.mutate(
      { guest: editing, answer },
      {
        onSuccess: (_, { guest }) => {
          setEditing(null)
          setNotice(`Reply saved for ${guest.recipientName}.`)
        },
        onError: (error) => {
          if (error instanceof RequestError && error.status === 409) {
            setEditing(null)
          }
        },
      },
    )
  }

  return (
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
              setEditing((current) =>
                current?.invitationId === guest.invitationId ? null : guest,
              )
            }}
          >
            {editing?.invitationId === guest.invitationId
              ? 'Close editor'
              : 'Edit reply'}
            <span className="sr-only"> for {guest.recipientName}</span>
          </Button>
          {editing?.invitationId === guest.invitationId && (
            <ReplyEditor
              key={editing.invitationId}
              guest={editing}
              isPending={mutation.isPending}
              onCancel={() => setEditing(null)}
              onSave={saveAnswer}
            />
          )}
        </div>
      ))}
    </div>
  )
}

function AccountProfile({ sessionId, getToken }: RegisterSession) {
  const profile = useQuery({
    ...profileOptions(sessionId, getToken),
    enabled: false,
  })

  return (
    <div className={styles.panel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>Account profile</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            disabled={profile.isFetching}
            onClick={() => profile.refetch()}
          >
            {profile.isFetching ? 'Checking…' : 'Check profile'}
          </Button>
          <SignOutButton>
            <Button variant="ghost">Sign out</Button>
          </SignOutButton>
        </div>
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
  )
}
