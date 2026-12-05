import { Mail } from 'lucide-react'
import { wedding } from '#/features/wedding/weddingDetails'
import { HomeSection } from '../HomeSection'

export function InvitationSection() {
  return (
    <HomeSection title="Your invitation" icon={Mail}>
      <p className="text-pretty">{wedding.invitationNote}</p>
    </HomeSection>
  )
}
