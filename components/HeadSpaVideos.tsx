import LoopVideo from "@/components/LoopVideo";
import { IMAGES, type ImageSlot } from "@/lib/images";

// Queue row Q43: the clinic's own head spa videos (F, 2026-09-21), shown under the
// Japanese Head Spa prices. Muted, no sound track in the files, and each clip only plays
// while it is on screen. With reduced motion the clips stay on their poster and show
// controls (components/LoopVideo.tsx). The fourth clip shows the
// client's face; the owner confirmed the client's consent on 2026-09-27.
const CLIPS: { src: string; poster: ImageSlot; caption: string }[] = [
  { src: "/video/head-spa-2.mp4", poster: "headspa-halo", caption: "Halo Water Ritual" },
  { src: "/video/head-spa-1.mp4", poster: "headspa-wash", caption: "Scalp Wash" },
  { src: "/video/head-spa-3.mp4", poster: "headspa-shampoo", caption: "Double Shampoo Cleanse" },
  { src: "/video/head-spa-4.mp4", poster: "headspa-massage", caption: "Scalp Massage" },
];

function Clip({ src, poster, caption }: (typeof CLIPS)[number]) {
  return (
    <figure>
      <LoopVideo
        src={src}
        poster={IMAGES[poster].fallback}
        label={`${caption}, a Japanese Head Spa at Pure Essentials London`}
        className="aspect-[9/16] w-full rounded-arch bg-linen object-cover"
      />
      <figcaption className="mt-3 text-center font-display text-lg text-espresso">{caption}</figcaption>
    </figure>
  );
}

export default function HeadSpaVideos() {
  return (
    <div className="reveal mt-8 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
      {CLIPS.map((clip) => (
        <Clip key={clip.src} {...clip} />
      ))}
    </div>
  );
}
