export default function IntroVideoSection() {
  return (
    <section className="relative overflow-hidden bg-slate-950 py-4 sm:py-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/35 via-slate-950 to-slate-950" />
      <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
          <iframe
            className="block aspect-video w-full max-h-[420px] bg-black"
            src="https://www.youtube-nocookie.com/embed/b5fvqC0j658?autoplay=0&mute=0&controls=1&rel=0&playsinline=1"
            title="Best Colleges in Indore? Don't Trust Google Rankings Blindly! | IndoreColleges"
            allow="autoplay; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
