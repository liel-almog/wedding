import styles from './ReplyEditor.module.css'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import type { Answer, Guest } from './queries'

export function ReplyEditor({
  guest,
  isPending,
  onCancel,
  onSave,
}: {
  guest: Guest
  isPending: boolean
  onCancel: () => void
  onSave: (answer: Answer) => void
}) {
  const [draft, setDraft] = useState<Answer>(
    guest.answer ?? { status: 'attending' },
  )
  function updateDraft<TField extends keyof Answer>(
    field: TField,
    value: Answer[TField],
  ) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  return (
    <form
      className={`${styles.form} w-full rounded-panel border border-divider bg-surface-muted p-4`}
      onSubmit={(e) => {
        e.preventDefault()
        if (!isPending) onSave(draft)
      }}
    >
      <fieldset className="grid min-w-0 gap-3" disabled={isPending}>
        <legend className="mb-3 max-w-full text-feature-title wrap-anywhere">
          Edit reply for {guest.recipientName}
        </legend>
        <label>
          Attendance
          <select
            value={draft.status}
            onChange={(e) =>
              updateDraft('status', e.target.value as Answer['status'])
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
                onChange={(e) => updateDraft('dietaryNeeds', e.target.value)}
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
                      updateDraft('companionName', e.target.value)
                    }
                  />
                </label>
                <label>
                  Companion dietary needs
                  <input
                    value={draft.companionDietaryNeeds ?? ''}
                    onChange={(e) =>
                      updateDraft('companionDietaryNeeds', e.target.value)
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
            onChange={(e) => updateDraft('note', e.target.value)}
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit">{isPending ? 'Saving…' : 'Save reply'}</Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </fieldset>
    </form>
  )
}
