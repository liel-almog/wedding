import { Users } from 'lucide-react'

// Shortcut cards on the admin home. Add a page here to link it.
export const adminShortcuts = [
  {
    icon: Users,
    title: 'Guest list',
    text: 'Review invitations and manage wedding replies.',
    action: 'Open the guest list',
    to: '/admin/guests',
  },
] as const
