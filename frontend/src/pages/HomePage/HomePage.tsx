import { ClosingSection } from './sections/ClosingSection'
import { DetailsSection } from './sections/DetailsSection'
import { HeroSection } from './sections/HeroSection'
import { InvitationSection } from './sections/InvitationSection'

// The guest home page. Sections render top to bottom: to add one (schedule,
// RSVP…), create sections/<Name>Section.tsx and add it to this list.
export function HomePage() {
  return (
    <>
      <HeroSection />
      <div className="mx-auto grid w-full max-w-xl gap-layout-xl px-layout-md pb-layout-xxl sm:px-layout-lg">
        <DetailsSection />
        <InvitationSection />
      </div>
      <ClosingSection />
    </>
  )
}
