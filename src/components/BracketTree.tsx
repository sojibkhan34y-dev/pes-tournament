import { Trophy3D } from '@/src/components/Icons3D';
import type { Match } from '@/src/types/database';

interface BracketTreeProps {
  matches: Match[];
}

const ROUND_ORDER = [
  'Round of 32',
  'Round of 16',
  'Quarter-finals',
  'Quarter Finals',
  'Semi-finals',
  'Semi Finals',
  'Finals',
  'Final',
];

function sortRoundNames(rounds: string[]): string[] {
  return [...rounds].sort((a, b) => {
    const ia = ROUND_ORDER.findIndex((r) => r.toLowerCase() === a.toLowerCase());
    const ib = ROUND_ORDER.findIndex((r) => r.toLowerCase() === b.toLowerCase());
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });
}

export function BracketTree({ matches }: BracketTreeProps) {
  if (matches.length === 0) {
    return (
      <div className="liquid-glass rounded-3xl p-10 text-center space-y-3">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl liquid-glass-subtle">
          <Trophy3D className="h-7 w-7" />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Tournament bracket fixtures have not been scheduled yet.
        </p>
      </div>
    );
  }

  const grouped = matches.reduce<Record<string, Match[]>>((acc, match) => {
    const key = match.round_name || 'Round 1';
    if (!acc[key]) acc[key] = [];
    acc[key].push(match);
    return acc;
  }, {});

  const roundNames = sortRoundNames(Object.keys(grouped));
  const finalRound = roundNames[roundNames.length - 1];
  const finalMatch = grouped[finalRound]?.[0];
  const champion = finalMatch?.status === 'completed' ? finalMatch.winner : null;

  return (
    <div className="space-y-6">
      {champion && (
        <div className="liquid-glass-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl border-amber-500/35 bg-amber-500/10 px-6 py-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl liquid-glass-subtle shrink-0">
              <Trophy3D className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Tournament Champion
              </p>
              <p className="text-lg font-display font-bold text-slate-900 dark:text-white">
                {champion.efootball_username || champion.full_name}
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
            {champion.efootball_user_id}
          </span>
        </div>
      )}

      <div className="overflow-x-auto pb-2">
        <div className="flex gap-5 min-w-max">
          {roundNames.map((round) => {
            const roundMatches = [...grouped[round]].sort(
              (a, b) => a.match_number - b.match_number
            );
            return (
              <div key={round} className="w-72 shrink-0 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
                  {round}
                </h4>
                <div className="space-y-3">
                  {roundMatches.map((m) => {
                    const p1Winner = m.winner_id && m.winner_id === m.player1_id;
                    const p2Winner = m.winner_id && m.winner_id === m.player2_id;
                    return (
                      <div
                        key={m.id}
                        className="liquid-glass rounded-2xl overflow-hidden text-xs"
                      >
                        <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-white/10 px-3.5 py-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-medium">Match #{m.match_number}</span>
                          <span className="capitalize font-semibold">{m.status}</span>
                        </div>
                        <div
                          className={`flex items-center justify-between px-3.5 py-2.5 ${
                            p1Winner
                              ? 'bg-emerald-500/15 font-semibold text-emerald-700 dark:text-emerald-300'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <span className="truncate pr-2">
                            {m.player1?.efootball_username || m.player1?.full_name || 'TBD'}
                          </span>
                          <span className="font-mono tabular-nums font-bold">
                            {m.player1_score ?? '-'}
                          </span>
                        </div>
                        <div
                          className={`flex items-center justify-between border-t border-slate-200/50 dark:border-white/5 px-3.5 py-2.5 ${
                            p2Winner
                              ? 'bg-emerald-500/15 font-semibold text-emerald-700 dark:text-emerald-300'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <span className="truncate pr-2">
                            {m.player2?.efootball_username || m.player2?.full_name || 'TBD'}
                          </span>
                          <span className="font-mono tabular-nums font-bold">
                            {m.player2_score ?? '-'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
