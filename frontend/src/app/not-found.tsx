import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F7F4EF] text-[#1C1613] flex items-center justify-center p-6">
      <div className="rounded-2xl bg-white border border-[#E7E2D8] p-8 max-w-md w-full text-center space-y-4">
        <div className="text-xs font-bold uppercase tracking-widest text-[#C86D3B]">404</div>
        <h1 className="text-2xl font-extrabold">Page not found</h1>
        <p className="text-xs text-stone-500">
          The workspace route you requested does not exist.
        </p>
        <Link
          href="/"
          className="inline-block px-5 py-2.5 rounded-xl bg-[#1C1613] text-white text-xs font-bold"
        >
          Return to QuikBite OS
        </Link>
      </div>
    </div>
  );
}
