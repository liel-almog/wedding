import { Mail } from 'lucide-react'
import { HomeSection } from '../HomeSection'

export function InvitationSection() {
  return (
    <HomeSection title="Your invitation" icon={Mail}>
      <p className="text-pretty">
        Your personal invitation link is on its way. Open it to see your
        invitation and let us know if you can come.
      </p>
    </HomeSection>
  )
}
