import { Card, CardContent } from '#/components/ui/card'
import { FieldDescription, FieldLegend, FieldSet } from '#/components/ui/field'
import type { PropsWithChildren } from 'react'

interface GuestFormCardProps {
  title: string
  description: string
}

export function GuestFormCard({
  title,
  description,
  children,
}: PropsWithChildren<GuestFormCardProps>) {
  return (
    <Card>
      <CardContent>
        <FieldSet>
          <FieldLegend>{title}</FieldLegend>
          <FieldDescription>{description}</FieldDescription>
          {children}
        </FieldSet>
      </CardContent>
    </Card>
  )
}
