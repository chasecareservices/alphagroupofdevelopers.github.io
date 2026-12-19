import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X, Sparkles, CalendarDays } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { eventGroups, flyers } from "@/data/events";
import type { GalleryPhoto } from "@/types/events";

type Open = { photos: GalleryPhoto[]; index: number; title: string } | null;

export default function Events() {
  const [open, setOpen] = useState<Open>(null);
  const photoCount = eventGroups.reduce((n, g) => n + g.photos.length, 0);

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20 selection:text-primary">
      <Navbar />

      <main className="flex-1 py-16 md:py-24">
        <div className="container mx-auto px-6">
          <header className="max-w-3xl mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-mono uppercase tracking-widest mb-4">
              <Sparkles className="w-3 h-3" /> In the community
            </div>
            <h1 className="text-4xl md:text-7xl font-serif font-bold text-primary mb-6">Events & Gallery</h1>
            <p className="text-base md:text-xl text-muted-foreground font-sans leading-relaxed">
              Where you'll find us outside the office: meetups, summits and roundtables across Ghana's tech and business
              community. {photoCount} photos from {eventGroups.length} sets.
            </p>
            <nav aria-label="Jump to" className="mt-8 flex flex-wrap gap-2">
              {[...eventGroups.map((g) => ({ id: g.id, title: g.title })), { id: "flyers", title: "Our flyers" }].map((g) => (
                <a
                  key={g.id}
                  href={`#${g.id}`}
                  className="text-xs font-sans px-3 py-1.5 rounded-full border border-border text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
                >
                  {g.title}
                </a>
              ))}
            </nav>
          </header>

          <div className="space-y-24">
            {eventGroups.map((group) => (
              <section key={group.id} id={group.id} className="scroll-mt-28" aria-labelledby={`${group.id}-title`}>
                <div className="mb-8 max-w-3xl">
                  <p className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-2">
                    <CalendarDays className="w-3.5 h-3.5" /> {group.detail}
                  </p>
                  <h2 id={`${group.id}-title`} className="text-2xl md:text-4xl font-serif font-bold text-primary mb-3">
                    {group.title}
                  </h2>
                  <p className="text-muted-foreground font-sans">{group.summary}</p>
                </div>
                <Grid photos={group.photos} onOpen={(index) => setOpen({ photos: group.photos, index, title: group.title })} />
              </section>
            ))}

            <section id="flyers" className="scroll-mt-28" aria-labelledby="flyers-title">
              <div className="mb-8 max-w-3xl">
                <h2 id="flyers-title" className="text-2xl md:text-4xl font-serif font-bold text-primary mb-3">
                  Our flyers
                </h2>
                <p className="text-muted-foreground font-sans">
                  Print and share-ready designs. Tap one to see it full size.
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {flyers.map((p, i) => (
                  <button
                    key={p.src}
                    type="button"
                    onClick={() => setOpen({ photos: flyers, index: i, title: "Our flyers" })}
                    className="group block overflow-hidden rounded-lg border border-border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    aria-label={`Open: ${p.alt}`}
                  >
                    <img
                      src={p.thumb}
                      alt={p.alt}
                      width={p.width}
                      height={p.height}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
      {open && <Lightbox {...open} onClose={() => setOpen(null)} onIndex={(index) => setOpen({ ...open, index })} />}
    </div>
  );
}

function Grid({ photos, onOpen }: { photos: GalleryPhoto[]; onOpen: (i: number) => void }) {
  return (
    <div className="columns-2 md:columns-3 lg:columns-4 gap-4 [&>*]:mb-4">
      {photos.map((p, i) => (
        <motion.button
          key={p.src}
          type="button"
          onClick={() => onOpen(i)}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4, delay: (i % 4) * 0.05 }}
          className="group block w-full break-inside-avoid overflow-hidden rounded-lg bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={`Open photo: ${p.alt}`}
        >
          <img
            src={p.thumb}
            alt={p.alt}
            width={p.width}
            height={p.height}
            loading="lazy"
            decoding="async"
            className="w-full h-auto transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </motion.button>
      ))}
    </div>
  );
}

function Lightbox({
  photos,
  index,
  title,
  onClose,
  onIndex,
}: {
  photos: GalleryPhoto[];
  index: number;
  title: string;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const n = photos.length;
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex]);
  const photo = photos[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [go, onClose]);

  let startX: number | null = null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title}: photo ${index + 1} of ${n}`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 md:p-10"
      onClick={onClose}
      onTouchStart={(e) => (startX = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        startX = null;
      }}
    >
      <img
        key={photo.src}
        src={photo.src}
        alt={photo.alt}
        className="max-h-full max-w-full object-contain rounded shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />
      <p className="absolute bottom-4 left-0 right-0 text-center text-xs text-white/80 font-sans px-16">
        {photo.alt} · {index + 1} / {n}
      </p>
      <button
        type="button"
        autoFocus
        onClick={onClose}
        aria-label="Close"
        className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
      >
        <X className="w-5 h-5" />
      </button>
      {n > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); go(-1); }}
            aria-label="Previous photo"
            className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); go(1); }}
            aria-label="Next photo"
            className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}
    </div>
  );
}
