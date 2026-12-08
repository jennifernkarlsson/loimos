import { createFileRoute, Outlet } from '@tanstack/react-router'

// Gemensam ram för /upplevelser och /upplevelser/<paket>.
// Varje sida lägger själv till sidhuvud och sidfot, eftersom översikten
// har sidhuvudet ovanpå den bruna toppen (som Bastuträdgård).
export const Route = createFileRoute('/upplevelser')({
  component: Outlet,
})
