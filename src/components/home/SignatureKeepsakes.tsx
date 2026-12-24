"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/design-system/Container";
import {
  FadeInSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/festive";
import { StyledLink } from "@/components/ui/Link";

interface KeepsakeItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  href: string;
}

const SIGNATURE_KEEPSAKES: readonly KeepsakeItem[] = [
  {
    id: "tree-of-appreciation",
    badge: "Christmas Keepsake",
    title: "Tree of Appreciation",
    description:
      "A beautiful glowing tree filled with personalized messages and appreciation notes.",
    image: "/images/keepsake-tree.jpg",
    imageAlt:
      "Warmly illuminated evergreen Christmas tree adorned with champagne-gold ornaments and appreciation notes",
    href: "/create?template=velvet-gift-box&keepsake=tree-of-appreciation&occasion=christmas",
  },
  {
    id: "magical-gift-boxes",
    badge: "Letters, Video & GIFs",
    title: "Magical Gift Boxes",
    description:
      "Interactive digital gift boxes that reveal heartfelt messages, surprises, memories, or photos.",
    image: "/images/keepsake-gift-box.jpg",
    imageAlt:
      "Velvet burgundy luxury gift box tied with a champagne-gold satin ribbon in candlelight",
    href: "/create?template=velvet-gift-box&keepsake=hidden-surprise-box&occasion=christmas",
  },
  {
    id: "christmas-photo-studio",
    badge: "Festive Portraits",
    title: "Christmas Photo Studio",
    description:
      "Personalized festive photo greetings with beautiful Christmas environments.",
    image: "/images/keepsake-photo-studio.jpg",
    imageAlt:
      "Antique champagne-gold photo frames surrounded by fresh evergreen boughs and warm candlelight",
    href: "/create?template=christmas-photo-studio&occasion=christmas",
  },
  {
    id: "new-year-wish-jar",
    badge: "New Year Ritual",
    title: "New Year Wish Jar",
    description:
      "A magical collection of wishes, dreams, promises, and hopes for the coming year.",
    image: "/images/keepsake-wish-jar.jpg",
    imageAlt:
      "Luminous crystal glass jar filled with warm-ivory parchment wishes and golden fairy lights",
    href: "/create?template=winter-letter&keepsake=new-year-wish-jar&occasion=new-year",
  },
];

export function SignatureKeepsakes() {
  return (
    <section
      id="experiences"
      aria-labelledby="keepsakes-heading"
      className="scroll-mt-24 py-20 sm:py-24"
    >
      <Container>
        <FadeInSection className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <p className="font-sans text-xs font-semibold tracking-[0.2em] text-champagne-gold uppercase">
              Signature Keepsakes
            </p>
            <h2
              id="keepsakes-heading"
              className="font-serif text-3xl font-medium tracking-tight text-snow-white sm:text-5xl"
            >
              More Than a Gift.{" "}
              <span className="italic text-champagne-gold">A Memory.</span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-warm-ivory/75 sm:text-base">
            Each experience is crafted as an intimate digital sanctuary—filled
            with your words, photographs, and warm festive light.
          </p>
        </FadeInSection>

        <StaggerGrid className="grid grid-cols-1 gap-7 md:grid-cols-2">
          {SIGNATURE_KEEPSAKES.map((item) => (
            <StaggerItem key={item.id}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-champagne-gold/20 bg-deep-evergreen/65 ff-card-glow transition-all duration-300 hover:-translate-y-1.5 hover:border-champagne-gold/60">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-midnight-navy">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-deep-evergreen/90 via-transparent to-midnight-forest/35"
                  />
                  <span className="absolute top-4 left-4 rounded-full border border-champagne-gold/35 bg-midnight-forest/80 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-champagne-gold backdrop-blur-md">
                    {item.badge}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-5 p-6 sm:p-7">
                  <div className="space-y-2.5">
                    <h3 className="font-serif text-2xl font-semibold text-snow-white sm:text-[1.75rem]">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-warm-ivory/80 sm:text-[15px]">
                      {item.description}
                    </p>
                  </div>

                  <div className="border-t border-champagne-gold/15 pt-4">
                    <StyledLink
                      href={item.href}
                      variant="inline"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-champagne-gold no-underline transition-colors hover:text-snow-white"
                    >
                      <span>Explore Experience</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </StyledLink>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </Container>
    </section>
  );
}
