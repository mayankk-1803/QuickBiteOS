import Link from 'next/link';
import { ArrowRight, ChefHat, CreditCard, PackageCheck } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';

const features = [
  { icon: CreditCard, title: 'Counter POS', description: 'Take orders and manage bills with Pay First or Pay Later.' },
  { icon: ChefHat, title: 'Kitchen Display', description: 'See active tickets and track orders through preparation.' },
  { icon: PackageCheck, title: 'Inventory', description: 'Track stock and link ingredients to menu recipes.' },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F7F4EF] text-[#1C1613]">
      <header className="sticky top-0 z-40 border-b border-[#E7E2D8] bg-[#F7F4EF]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" aria-label="QuikBite OS home"><BrandLogo /></Link>
          <nav aria-label="Account" className="flex items-center gap-3 text-sm font-semibold">
            <Link href="/login" className="rounded-xl px-3 py-2 hover:bg-stone-200/60">Log in</Link>
            <Link href="/register" className="rounded-xl bg-[#1C1613] px-4 py-2 text-white hover:bg-[#312823]">
              Register
            </Link>
          </nav>
        </div>
      </header>
      <main>
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
            Run your cafe from counter to kitchen.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-stone-600">
            Manage counter billing, kitchen tickets, and inventory in one workspace.
          </p>
          <Link href="/register" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#1C1613] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#312823]">
            Create an account <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
        <section aria-label="Workspace features" className="mx-auto grid max-w-7xl gap-5 px-4 pb-16 sm:grid-cols-3 sm:px-6">
          {features.map(({ icon: Icon, title, description }) => (
            <article key={title} className="rounded-2xl border border-[#E7E2D8] bg-white p-6">
              <Icon className="mb-4 h-6 w-6 text-[#A4512A]" aria-hidden="true" />
              <h2 className="font-bold">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{description}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
