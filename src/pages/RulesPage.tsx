import { Shield3D } from '@/src/components/Icons3D';
import { useSite } from '@/src/contexts/SiteContext';

const RULE_SECTIONS = [
  {
    title: '01. Account & eFootball ID Verification',
    items: [
      'Every participant must register with an accurate in-game eFootball Username and eFootball User ID.',
      'Playing with an unregistered or borrowed account results in immediate disqualification without refund.',
      'One player account per person is permitted across all single-entry brackets.',
    ],
  },
  {
    title: '02. Manual Payment & Slot Confirmation',
    items: [
      'Paid tournaments require sending the exact entry fee via bKash, Nagad, Rocket, or Bank Transfer to the listed official account.',
      'Submit the exact Transaction ID, sender phone number, and an unedited screenshot.',
      'Your tournament slot is NOT confirmed until an administrator verifies and approves your payment.',
    ],
  },
  {
    title: '03. Match Settings & Fair Play',
    items: [
      'Default match settings follow the tournament format (1v1 Dream Team, 6–10 minute halves, standard injuries off unless specified).',
      'Disconnections before half-time are replayed from 0-0 with remaining match time unless intentional lag-switching is proven.',
      'Both players should capture end-of-match scoreline screenshots for dispute resolution.',
    ],
  },
  {
    title: '04. Scheduling & No-Show Policy',
    items: [
      'Players must check in inside the room within 15 minutes of their scheduled kickoff time.',
      'Failure to respond or join after 15 minutes results in a walkover loss awarded to the present opponent.',
      'Abusive behavior, match manipulation, or fraudulent payment submissions lead to permanent account suspension.',
    ],
  },
];

export function RulesPage() {
  const { website } = useSite();

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-6 sm:py-12 lg:px-8 space-y-8">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl liquid-glass-subtle shrink-0">
          <Shield3D className="h-7 w-7" />
        </div>
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
            Official Tournament Regulations
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-950 dark:text-white">
            {website.website_name} Rules & Policies
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Standard competitive guidelines governing eFootball tournaments, payments, and disputes.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {RULE_SECTIONS.map((section) => (
          <section key={section.title} className="liquid-glass rounded-3xl p-6 space-y-3">
            <h2 className="text-lg font-display font-bold text-slate-950 dark:text-white">
              {section.title}
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
              {section.items.map((item) => (
                <li key={item} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
