import React, { useState } from 'react';
import { Dumbbell, ShieldCheck, Flame, BatteryCharging, TrendingUp, Smartphone, ChevronRight, Check } from 'lucide-react';
import data from '../data/programs.json';

type Lang = 'en' | 'fr';

interface ProgramsProps {
  lang: Lang;
  storeUrl: string;
  onContactClick: () => void;
  onPricingClick: () => void;
  // 'teaser' (homepage): cards + link to the Programs page; 'full' (/programs/): cards + typical week by plan
  variant?: 'teaser' | 'full';
  onSeeAll?: () => void;
  onBackToHome?: () => void;
}

const APPLE_STORE_URL = 'https://apps.apple.com/ca/app/pro-athlete-training-app/id6768344217';
const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=ca.proathlete.proathlete';

// "Start training for free" CTA: the label, then one button per store.
const StoreCta: React.FC<{ label: string; center?: boolean }> = ({ label, center }) => (
  <div className={`flex flex-col gap-3 ${center ? 'items-center text-center' : 'items-start'}`}>
    <p className="text-white font-bold uppercase tracking-[0.15em] text-xs sm:text-sm">{label}</p>
    <div className={`flex flex-wrap gap-3 ${center ? 'justify-center' : ''}`}>
      <a href={APPLE_STORE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#005776] hover:bg-[#006b91] text-white px-6 py-3 rounded-full font-bold uppercase tracking-[0.15em] text-xs transition-colors">
        App Store <ChevronRight size={16} />
      </a>
      <a href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-white/25 hover:border-white text-white px-6 py-3 rounded-full font-bold uppercase tracking-[0.15em] text-xs transition-colors">
        Google Play <ChevronRight size={16} />
      </a>
    </div>
  </div>
);

const ICONS: Record<string, React.ElementType> = {
  strength: Dumbbell,
  prevention: ShieldCheck,
  warmup: Flame,
  recovery: BatteryCharging,
  tracking: TrendingUp,
};

// "What you get in the app": program cards, then a typical week for each plan (athlete, coach, organization) with an app screenshot.
const Programs: React.FC<ProgramsProps> = ({ lang, storeUrl, onContactClick, onPricingClick, variant = 'full', onSeeAll, onBackToHome }) => {
  const [tab, setTab] = useState(0);
  const week = data.week.tabs[tab];
  const isFull = variant === 'full';
  const Heading = isFull ? 'h1' : 'h2';

  return (
    <section id="programs" className={`scroll-mt-16 px-4 ${isFull ? 'pt-24 pb-12 md:pb-20 lg:pb-28' : 'py-12 md:py-20 lg:py-28'}`}>
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb (Programs page) */}
        {isFull && (
          <div className="md:px-4 mb-8 flex items-center gap-2 text-[10px] font-black tracking-[0.2em] text-[#5CE1E6] uppercase">
            <a href={lang === 'fr' ? '/fr/' : '/'} onClick={(e) => { if (onBackToHome) { e.preventDefault(); onBackToHome(); } }} className="hover:text-white transition-colors">
              {lang === 'fr' ? 'Accueil' : 'Home'}
            </a>
            <span className="text-white/20">/</span>
            <span className="text-white/80">{lang === 'fr' ? 'Programmes d\'entraînement' : 'Training programs'}</span>
          </div>
        )}
        {/* Heading */}
        <div className="text-center mb-10 md:mb-14">
          <div className="inline-flex items-center gap-2 bg-[#005776]/20 border border-[#5CE1E6]/30 px-3.5 py-1.5 rounded-full text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#5CE1E6] mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5CE1E6]" />
            {data.tag[lang]}
          </div>
          <Heading className="text-3xl sm:text-4xl md:text-[2.75rem] lg:text-5xl max-w-6xl mx-auto font-heading font-black italic mb-4 md:mb-6 uppercase tracking-tight text-balance">
            {/* Title split at the dash: the first part stays on its own line on larger screens */}
            {data.pageTitle[lang].split(String.fromCharCode(160) + '— ').map((part, i, all) => (
              <React.Fragment key={i}>
                <span className="md:block">{part}{i < all.length - 1 && String.fromCharCode(160) + '—'}</span>{i < all.length - 1 && ' '}
              </React.Fragment>
            ))}
          </Heading>
          <p className="text-white/85 text-sm sm:text-base md:text-lg max-w-2xl mx-auto text-balance">{data.pageSubtitle[lang]}</p>
        </div>

        {/* Program cards */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 ${isFull ? 'mb-8 md:mb-10' : 'mb-10'}`}>
          {data.programs.map(p => {
            const Icon = ICONS[p.icon];
            return (
              <div key={p.icon} className="flex flex-col bg-[#005776]/10 border border-white/10 rounded-2xl md:rounded-3xl p-6 md:p-7 hover:bg-[#005776]/20 transition-colors">
                <div className="w-11 h-11 rounded-xl bg-[#005776]/30 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-[#5CE1E6]" />
                </div>
                <h3 className="text-xl md:text-2xl font-heading font-black italic uppercase tracking-wide text-white mb-2">{p.name[lang]}</h3>
                <p className="text-white/80 text-sm leading-relaxed mb-5">{p.goal[lang]}</p>
                <dl className="mt-auto divide-y divide-white/10 border-t border-white/10">
                  {p.facts.map(f => (
                    <div key={f.label.en} className="flex justify-between gap-3 py-2.5 text-xs sm:text-sm">
                      <dt className="text-white/60 uppercase tracking-wider text-[10px] sm:text-[11px] font-bold pt-0.5">{f.label[lang]}</dt>
                      <dd className="text-white font-semibold text-right">{f.value[lang]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })}
        </div>

        {/* CTA under the program cards (Programs page) */}
        {isFull && (
          <div className="flex justify-center mb-16 md:mb-24">
            <StoreCta label={data.pageCta[lang]} center />
          </div>
        )}

        {!isFull && onSeeAll && (
          <div className="flex justify-center">
            <button type="button" onClick={onSeeAll} className="inline-flex items-center gap-2 bg-[#005776] hover:bg-[#006b91] text-white px-6 py-3.5 rounded-full font-bold uppercase tracking-[0.15em] text-xs transition-colors">
              {data.seeAll[lang]} <ChevronRight size={16} />
            </button>
          </div>
        )}

        {/* Features by plan (Programs page). Plans with "standby": true in data/programs.json are hidden. */}
        {isFull && (
          <div id="features" className="mb-16 md:mb-24 scroll-mt-24">
            <div className="text-center mb-8 md:mb-12">
              <div className="inline-flex items-center gap-2 bg-[#005776]/20 border border-[#5CE1E6]/30 px-3.5 py-1.5 rounded-full text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#5CE1E6] mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5CE1E6]" />
                {data.features.tag[lang]}
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-black italic uppercase tracking-tight text-white mb-3">{data.features.title[lang]}</h2>
              <p className="text-white/80 text-sm sm:text-base md:text-lg max-w-2xl mx-auto">{data.features.subtitle[lang]}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 md:gap-y-8">
              {data.features.plans.filter(p => !('standby' in p && p.standby)).map(plan => {
                const hl = 'highlight' in plan && plan.highlight;
                return (
                  <div key={plan.id} className={`relative flex flex-col rounded-2xl md:rounded-3xl p-6 md:p-7 border ${hl ? 'bg-[#005776]/25 border-[#5CE1E6]/50' : 'bg-[#005776]/10 border-white/10'}`}>
                    {'badge' in plan && plan.badge && (
                      <span className="absolute -top-3 left-6 bg-[#5CE1E6] text-[#001724] text-[10px] font-black uppercase tracking-widest rounded-full px-3 py-1">{plan.badge[lang]}</span>
                    )}
                    <h3 className="text-2xl md:text-3xl font-heading font-black italic uppercase tracking-wide text-white mb-5">{plan.name[lang]}</h3>
                    <ul className="space-y-4">
                      {plan.items.map(item => (
                        <li key={item.title.en} className="flex gap-3">
                          <span className="w-6 h-6 rounded-full bg-[#5CE1E6]/15 flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3.5 h-3.5 text-[#5CE1E6]" />
                          </span>
                          <div>
                            <p className="text-white font-bold text-sm sm:text-base">{item.title[lang]}</p>
                            <p className="text-white/75 text-sm leading-relaxed">{item.text[lang]}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                    {'note' in plan && plan.note && (
                      <p className="mt-5 pt-4 border-t border-white/10 text-white/60 text-xs italic leading-relaxed">{plan.note[lang]}</p>
                    )}
                    {hl && (
                      <button type="button" onClick={onContactClick} className="mt-6 self-start inline-flex items-center gap-2 bg-[#005776] hover:bg-[#006b91] text-white px-6 py-3 rounded-full font-bold uppercase tracking-[0.15em] text-xs transition-colors">
                        {data.features.contact[lang]} <ChevronRight size={16} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {/* One CTA for the Free, Athlete Premium and Coach Premium cards (the Organization card has its own) */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mt-6 md:mt-8">
              <div className="md:col-span-2 xl:col-span-3 border-t border-[#5CE1E6]/30 pt-6 flex justify-center">
                <StoreCta label={data.pageCta[lang]} center />
              </div>
            </div>
          </div>
        )}

        {/* Typical week by plan (Programs page) */}
        {isFull && (
        <div className="bg-[#001f30] border border-white/10 rounded-3xl p-5 sm:p-8 md:p-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">
            <div>
              <h3 className="text-2xl md:text-4xl font-heading font-black italic uppercase tracking-tight text-white">{data.week.title[lang]}</h3>
              <p className="text-white/75 text-sm md:text-base mt-1">{data.week.subtitle[lang]}</p>
            </div>
            <div role="tablist" className="flex gap-1 bg-white/5 border border-white/10 rounded-full p-1 self-start md:self-auto">
              {data.week.tabs.map((t, i) => (
                <button
                  key={t.label.en}
                  type="button"
                  role="tab"
                  aria-selected={i === tab}
                  onClick={() => setTab(i)}
                  className={`px-4 sm:px-5 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest transition-colors ${i === tab ? 'bg-[#005776] text-white' : 'text-white/70 hover:text-white'}`}
                >
                  {t.label[lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <ol className="space-y-3">
                {week.items.map(item => {
                  const Icon = ICONS[item.icon];
                  return (
                    <li key={item.title.en} className="flex items-start gap-4 bg-white/[0.03] border border-white/10 rounded-2xl p-4 sm:p-5">
                      <div className="w-10 h-10 rounded-xl bg-[#005776]/30 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-[#5CE1E6]" />
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-white font-bold text-sm sm:text-base">{item.title[lang]}</span>
                          {'tag' in item && item.tag && (
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#5CE1E6] border border-[#5CE1E6]/40 rounded-full px-2 py-0.5">{item.tag[lang]}</span>
                          )}
                        </div>
                        <p className="text-white/75 text-sm mt-1">{item.detail[lang]}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <div className="flex flex-wrap items-center gap-4 mt-6">
                {week.cta.type === 'store' ? (
                  <StoreCta label={week.cta.label[lang]} />
                ) : (
                  <button type="button" onClick={week.cta.type === 'pricing' ? onPricingClick : onContactClick} className="inline-flex items-center gap-2 bg-[#005776] hover:bg-[#006b91] text-white px-6 py-3 rounded-full font-bold uppercase tracking-[0.15em] text-xs transition-colors">
                    {week.cta.label[lang]} <ChevronRight size={16} />
                  </button>
                )}
                <p className="text-white/55 text-xs italic">{data.week.note[lang]}</p>
              </div>
            </div>

            {/* iPhone mockup with an app screenshot or short screen recording for this plan (media.image / media.video in data/programs.json) */}
            <div className="lg:col-span-5 flex justify-center">
              {/* Clicking the phone opens the app's store page */}
              <a href={storeUrl} target="_blank" rel="noopener noreferrer" aria-label={lang === 'fr' ? "Télécharger l'app PRO ATHLETE" : 'Download the PRO ATHLETE app'} className="block relative w-[230px] sm:w-[260px] transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.02]">
                <span aria-hidden className="absolute -left-[3px] top-[17%] w-[3px] h-[5%] rounded-l bg-[#2a2d31]" />
                <span aria-hidden className="absolute -left-[3px] top-[25%] w-[3px] h-[9%] rounded-l bg-[#2a2d31]" />
                <span aria-hidden className="absolute -left-[3px] top-[36%] w-[3px] h-[9%] rounded-l bg-[#2a2d31]" />
                <span aria-hidden className="absolute -right-[3px] top-[28%] w-[3px] h-[13%] rounded-r bg-[#2a2d31]" />
                <div className="rounded-[2.9rem] bg-[#0b0c0e] p-[9px] ring-1 ring-white/25 shadow-2xl shadow-black/60">
                  <div className="relative rounded-[2.3rem] overflow-hidden aspect-[1170/2532] bg-[#002337]">
                    <span aria-hidden className="absolute top-[1.4%] left-1/2 -translate-x-1/2 w-[31%] h-[3.3%] rounded-full bg-black z-10" />
                    {week.media.video ? (
                      <video key={week.media.video} src={week.media.video} poster={week.media.image || undefined} autoPlay muted loop playsInline preload="metadata" className="w-full h-full object-cover" />
                    ) : week.media.image ? (
                      <img src={week.media.image} alt={week.label[lang]} loading="lazy" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-center px-6">
                        <Smartphone className="w-8 h-8 text-white/30" />
                        <span className="text-white/45 text-xs font-semibold uppercase tracking-widest">{data.week.screenshotPlaceholder[lang]}</span>
                      </div>
                    )}
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>
        )}
      </div>
    </section>
  );
};

export default Programs;
