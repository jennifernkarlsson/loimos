import { createFileRoute, redirect } from '@tanstack/react-router'

// Bokningsdetaljen visas nu i en panel i översikten. Gamla länkar skickas dit.
export const Route = createFileRoute('/admin/bokning/$bookingId')({
  beforeLoad: ({ params }) => { throw redirect({ to: '/admin', search: { b: params.bookingId } }) },
})
