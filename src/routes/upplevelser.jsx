import { createFileRoute, Outlet } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'

// Gemensam ram för /upplevelser och /upplevelser/<paket>
export const Route = createFileRoute('/upplevelser')({
  component: () => (
    <>
      <SiteHeader />
      <Outlet />
      <SiteFooter />
    </>
  ),
})
