import styles from './Register.module.css'
import { SignOutButton } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { guestOptions, profileOptions, RequestError } from './queries'
import type { Answer, Guest, RegisterSession } from './queries'
import { ReplyEditor } from './ReplyEditor'
import { useReplyMutation } from './useReplyMutation'

export function Register(props: RegisterSession) {
  return (
    <section className={styles.workspace}>
      <h1>Guest list</h1>
      <p className="mt-2 mb-8 text-body">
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
    <section className="mt-4 rounded-panel border border-divider bg-canvas shadow-panel p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-sans text-feature-title">Invitations</h2>
        <Button
          variant="outline"
          disabled={guests.isFetching || mutation.isPending}
          onClick={() => guests.refetch()}
        >
          {guests.isFetching ? 'Refreshing…' : 'Refresh'}
        </Button>
      </div>
      {guests.isPending && (
        <p className="mt-3 text-caption" role="status">
          Loading invitations…
        </p>
      )}
      {guests.error && (
        <p className="mt-3 text-caption text-danger" role="alert">
          {guests.error.message}
        </p>
      )}
      {guests.data?.length === 0 && (
        <p className="mt-3 text-caption">No invitations have been added yet.</p>
      )}
      {notice && (
        <p className="mt-3 text-caption text-success" role="status">
          {notice}
        </p>
      )}
      {mutation.error && (
        <p className="mt-3 text-caption text-danger" role="alert">
          {mutation.error.message}
        </p>
      )}
      <div className="mt-4 divide-y divide-divider border-t border-divider empty:hidden">
        {guests.data?.map((guest) => {
          const isEditing = editing?.invitationId === guest.invitationId

          return (
            <div
              className="flex flex-wrap items-center justify-between gap-3 py-3"
              key={guest.invitationId}
            >
              <div className="min-w-0 flex-1 wrap-anywhere">
                <strong className="font-medium">{guest.recipientName}</strong>
                <p
                  className={`mt-1 w-fit rounded-status px-2 py-0.5 text-caption font-medium capitalize ${guest.answer?.status === 'attending' ? 'bg-success-bg text-success' : 'bg-status-neutral-bg text-status-neutral'}`}
                >
                  {guest.answer?.status ?? 'Awaiting reply'}
                </p>
              </div>
              <Button
                variant="outline"
                disabled={mutation.isPending}
                aria-expanded={isEditing}
                onClick={() => {
                  mutation.reset()
                  setNotice('')
                  setEditing((current) =>
                    current?.invitationId === guest.invitationId ? null : guest,
                  )
                }}
              >
                {isEditing ? 'Close editor' : 'Edit reply'}
                <span className="sr-only"> for {guest.recipientName}</span>
              </Button>
              {isEditing && (
                <ReplyEditor
                  key={editing.invitationId}
                  guest={editing}
                  isPending={mutation.isPending}
                  onCancel={() => setEditing(null)}
                  onSave={saveAnswer}
                />
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function AccountProfile({ sessionId, getToken }: RegisterSession) {
  const profile = useQuery({
    ...profileOptions(sessionId, getToken),
    enabled: false,
  })

  return (
    <section className="mt-4 rounded-panel border border-divider bg-canvas shadow-panel p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-sans text-feature-title">Account profile</h2>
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
        <p className="mt-3 text-caption text-danger" role="alert">
          {profile.error.message}
        </p>
      )}
      {profile.data && (
        <dl className="mt-3 divide-y divide-divider">
          {Object.entries(profile.data).map(([key, value]) => (
            <div
              key={key}
              className="flex flex-wrap justify-between gap-2 py-2 text-caption"
            >
              <dt className="capitalize text-ink-muted">
                {key.replace('_', ' ')}
              </dt>
              <dd>{value || 'Unspecified'}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
