import type { Translations } from '../i18n/translations';

interface UsageSectionProps {
  t: Translations['usage'];
}

export function UsageSection({ t }: UsageSectionProps) {
  return (
    <section id="usage" className="border-t border-[#DFDDD5] bg-white">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[#141413] sm:text-3xl">
            {t.heading}
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.75] text-[#57534E]">{t.subheading}</p>
        </div>

        {/* 4-step daily workflow */}
        <div className="mt-12">
          <h3 className="border-b border-[#DFDDD5] pb-3 text-xs font-semibold text-[#141413]">
            {t.workflowHeading}
          </h3>
          <div className="grid grid-cols-1 divide-y divide-[#ECEAE2] md:grid-cols-2 md:divide-y-0 md:gap-x-12">
            {t.steps.map((step) => (
              <div
                key={step.number}
                className="flex gap-4 border-b border-[#ECEAE2] py-5"
              >
                <span className="shrink-0 font-mono text-xs font-semibold text-[#D9480F]">
                  {step.number}
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-[#141413]">{step.title}</h4>
                  <p className="mt-1.5 text-sm leading-[1.75] text-[#57534E]">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2x2 hairline editorial use-case matrix */}
        <div className="mt-14">
          <h3 className="mb-4 text-xs font-semibold text-[#141413]">{t.useCasesHeading}</h3>
          <div className="grid grid-cols-1 overflow-hidden rounded-md border border-[#DFDDD5] bg-[#DFDDD5] gap-px md:grid-cols-2">
            {t.cases.map((item) => (
              <article key={item.title} className="flex flex-col justify-between bg-[#F6F5F0] p-6">
                <div>
                  <span className="font-mono text-xs font-medium text-[#D9480F]">{item.tag}</span>
                  <h4 className="mt-2 text-base font-semibold text-[#141413]">{item.title}</h4>

                  <div className="mt-4 space-y-3 text-sm leading-[1.75]">
                    <div>
                      <span className="block text-xs font-semibold text-[#141413]">
                        {t.scenarioLabel}
                      </span>
                      <p className="mt-0.5 text-[#57534E]">{item.scenario}</p>
                    </div>
                    <div className="border-t border-[#E4E2DA] pt-3">
                      <span className="block text-xs font-semibold text-[#141413]">
                        {t.resultLabel}
                      </span>
                      <p className="mt-0.5 text-[#292524]">{item.result}</p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
