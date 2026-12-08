import { SectionNumber } from "./section-number";
import { landingContent } from "./landing-content";
import { landingImages } from "./landing-images";
import { PhotoBlock } from "./photo-block";

const stepImages = [
  { image: landingImages.profileStep, tone: "bg-[#2A2A2D]" },
  { image: landingImages.offerStep, tone: "bg-[#232325]" },
  { image: landingImages.moveStep, tone: "bg-[#303033]" },
];

export function HowPanel() {
  return (
    <article
      id="how"
      className="relative z-[2] mt-[-64px] ml-auto flex w-[82%] flex-wrap-reverse bg-card-raised shadow-stack scroll-mt-6 max-[639px]:mt-[-20px] max-[639px]:ml-3 max-[639px]:w-[calc(100%-12px)]"
    >
      <div className="flex min-w-0 flex-[3_1_520px] flex-col gap-7 p-14 max-[639px]:p-10 max-[639px]:px-6">
        <div>
          <p className="mt-0 mb-2.5 text-[11px] font-bold tracking-[.18em] text-accent">
            HOW IT WORKS
          </p>
          <h2 className="m-0 font-body text-[20px] leading-[1.5] font-semibold tracking-[.14em]">
            THREE STEPS TO A NEW START
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-[22px] max-[639px]:grid-cols-1">
          {landingContent.steps.map((step, index) => {
            const photo = stepImages[index];
            return (
              <figure key={step.title} className="m-0 flex flex-col gap-3">
                <PhotoBlock
                  image={photo.image}
                  tone={photo.tone}
                  className="aspect-[3/4] max-[639px]:aspect-video"
                />
                <figcaption className="text-[12px] font-bold tracking-[.16em] text-accent">
                  {step.title}
                </figcaption>
                <p className="m-0 text-[13px] leading-[1.7] text-on-dark-muted">
                  {step.description}
                </p>
              </figure>
            );
          })}
        </div>
      </div>
      <div className="flex flex-[1_1_220px] items-center justify-center px-4 pt-6">
        <SectionNumber value="02" className="text-[260px] max-[639px]:text-[150px]" />
      </div>
    </article>
  );
}
