export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t-[3px] border-line">
      <div className="mx-auto flex max-w-[88rem] flex-wrap items-start justify-between gap-6 px-4 py-8 sm:px-6 lg:px-10">
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-[5.4rem] shrink-0 place-items-center rounded-xl border-[3px] border-line bg-[#f0f0f0] p-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/gdg-mark.png" alt="" className="h-full w-full object-contain" />
          </span>
          <div className="text-sm">
            <p className="font-bold">GDG on Campus · RVCE <span className="font-normal text-muted">| Bengaluru, Karnataka</span></p>
            <p className="text-muted">Community-run by RVCE students. Not an official Google product.</p>
          </div>
        </div>
        <p className="max-w-lg text-sm text-muted">Sample content only. Fonts: Space Grotesk and JetBrains Mono via Google Fonts (SIL OFL). Game scenery is drawn in code. Android robot reproduced or modified from work created and shared by Google, used under CC BY 3.0.</p>
      </div>
    </footer>
  );
}
