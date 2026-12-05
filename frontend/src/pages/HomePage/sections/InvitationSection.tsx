import { Mail } from 'lucide-react'
import { weddingConfig } from '#/config/wedding.config'
import { HomeSection } from '../HomeSection'

const { title, note } = weddingConfig.text.invitation

export function InvitationSection() {
  return (
    <HomeSection title={title} icon={Mail}>
      <p className="text-pretty">{note}</p>
    </HomeSection>
  )
}
