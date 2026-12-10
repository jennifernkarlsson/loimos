import { createFileRoute, Outlet } from '@tanstack/react-router'

// Ram för /upplevelser. Översikten lägger själv till sidhuvud och sidfot,
// eftersom sidhuvudet ligger ovanpå den bruna toppen (som Bastuträdgård).
export const Route = createFileRoute('/upplevelser')({
  component: Outlet,
})
