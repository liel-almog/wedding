import { CalendarHeart, MapPin } from 'lucide-react'
import { weddingConfig } from '#/config/wedding.config'
import { weddingDateLabel } from '#/features/wedding/weddingDate'
import { HomeSection } from '../HomeSection'

const { when, venue } = weddingConfig
const copy = weddingConfig.text.details

const term = 'text-caption font-medium text-primary-deep'
const detail = 'mt-1 text-ink'

export function DetailsSection() {
  return (
    <HomeSection title={copy.title} icon={CalendarHeart}>
      <dl className="grid gap-layout-lg text-start sm:grid-cols-2">
        <div>
          <dt className={term}>{copy.whenLabel}</dt>
          <dd className={detail}>
            {when ? (
              <time dateTime={when.startsAt}>{weddingDateLabel}</time>
            ) : (
              copy.dateToBeAnnounced
            )}
          </dd>
        </div>
        <div>
          <dt className={term}>{copy.whereLabel}</dt>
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
                    {copy.openInMaps}
                    <MapPin aria-hidden="true" className="size-4" />
                  </a>
                </dd>
              ) : null}
            </>
          ) : (
            <dd className={detail}>{copy.venueToBeAnnounced}</dd>
          )}
        </div>
      </dl>
    </HomeSection>
  )
}
