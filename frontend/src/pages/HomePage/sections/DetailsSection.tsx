import { CalendarHeart, MapPin } from 'lucide-react'
import { weddingDetails } from '#/features/wedding/weddingDetails'
import { weddingDateLabel } from '#/features/wedding/weddingDate'
import { HomeSection } from '../HomeSection'

const { when, venue } = weddingDetails

const term = 'text-caption font-medium text-primary-deep'
const detail = 'mt-1 text-ink'

export function DetailsSection() {
  return (
    <HomeSection title="When & where" icon={CalendarHeart}>
      <dl className="grid gap-layout-lg text-start sm:grid-cols-2">
        <div>
          <dt className={term}>When</dt>
          <dd className={detail}>
            {when ? (
              <time dateTime={when.startsAt}>{weddingDateLabel}</time>
            ) : (
              'Date to be announced'
            )}
          </dd>
        </div>
        <div>
          <dt className={term}>Where</dt>
          {venue ? (
            <>
              <dd className={detail}>{venue.name}</dd>
              <dd className="text-ink-muted">{venue.city}</dd>
              {venue.mapUrl ? (
                <dd>
                  <a
                    href={venue.mapUrl}
                    className="mt-layout-xs inline-flex min-h-11 items-center gap-1 text-primary underline-offset-4 hover:underline"
                  >
                    Open in maps
                    <MapPin aria-hidden="true" className="size-4" />
                  </a>
                </dd>
              ) : null}
            </>
          ) : (
            <dd className={detail}>Venue to be announced</dd>
          )}
        </div>
      </dl>
    </HomeSection>
  )
}
