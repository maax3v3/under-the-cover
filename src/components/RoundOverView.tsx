import React from 'react';
import { Crown, Ghost, Play, RotateCcw, ShieldCheck, VenetianMask } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar, Badge, Button, Card, Overline } from '../ui';

export const RoundOverView: React.FC = () => {
  const { activeGame, startNewRound, abortRound, t } = useApp();

  if (!activeGame || !activeGame.winner) return null;

  const mrWhiteWinner = activeGame.mrWhiteWinnerId
    ? activeGame.players.find((p) => p.playerId === activeGame.mrWhiteWinnerId)
    : null;

  const banner = (() => {
    if (activeGame.winner === 'civilians') {
      return {
        icon: <ShieldCheck className="w-10 h-10 text-emerald-400" />,
        title: t('civiliansWinTitle'),
        desc: t('civiliansWinDesc'),
        bg: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/35',
        text: 'text-emerald-600 dark:text-emerald-300',
      };
    }
    if (activeGame.winner === 'mrwhite') {
      return {
        icon: <Ghost className="w-10 h-10 text-cyan-400" />,
        title: t('mrWhiteWinsTitle'),
        desc: t('mrWhiteWinsDesc', { name: mrWhiteWinner?.name ?? 'Mr. White' }),
        bg: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/35',
        text: 'text-cyan-600 dark:text-cyan-300',
      };
    }
    return {
      icon: <VenetianMask className="w-10 h-10 text-amber-400" />,
      title: t('impostorsWinTitle'),
      desc: t('impostorsWinDesc'),
      bg: 'from-amber-500/20 to-orange-500/10 border-amber-500/35',
      text: 'text-amber-600 dark:text-amber-300',
    };
  })();

  const sortedPlayers = [...activeGame.players].sort((a, b) => {
    const ptsA = activeGame.pointsAwarded[a.playerId] ?? 0;
    const ptsB = activeGame.pointsAwarded[b.playerId] ?? 0;
    return ptsB - ptsA;
  });

  return (
    <div className="space-y-4">
      {/* Winner Banner */}
      <section className={`rounded-3xl border bg-gradient-to-br p-6 text-center ${banner.bg}`}>
        <div className="w-16 h-16 rounded-2xl bg-slate-950/15 dark:bg-slate-950/35 flex items-center justify-center mx-auto mb-3">
          {banner.icon}
        </div>
        <h2 className={`text-2xl font-extrabold tracking-tight ${banner.text}`}>
          {banner.title}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">{banner.desc}</p>
      </section>

      {/* Secret Words Reveal */}
      <Card>
        <Overline className="mb-3">{t('secretWordsTitle')}</Overline>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl p-3 bg-emerald-500/10 border border-emerald-500/25">
            <Overline className="text-emerald-600 dark:text-emerald-400">
              {t('civilianWordLabel')}
            </Overline>
            <p className="text-lg font-extrabold mt-0.5 break-words">{activeGame.civilianWord}</p>
          </div>
          <div className="rounded-xl p-3 bg-amber-500/10 border border-amber-500/25">
            <Overline className="text-amber-600 dark:text-amber-400">
              {t('undercoverWordLabel')}
            </Overline>
            <p className="text-lg font-extrabold mt-0.5 break-words">{activeGame.undercoverWord}</p>
          </div>
        </div>
      </Card>

      {/* Roles & Points Breakdown */}
      <Card>
        <Overline className="mb-3">{t('roundSummaryTitle')}</Overline>
        <div className="space-y-2">
          {sortedPlayers.map((p) => {
            const pts = activeGame.pointsAwarded[p.playerId] ?? 0;
            return (
              <Card
                key={p.playerId}
                variant="inset"
                padding="sm"
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar emoji={p.avatar} color={p.color} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate flex items-center gap-1.5">
                      <span className="truncate">{p.name}</span>
                      {pts > 0 && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    </p>
                    <div className="mt-0.5">
                      <Badge
                        size="xs"
                        tone={
                          p.role === 'civilian'
                            ? 'civilian'
                            : p.role === 'undercover'
                              ? 'undercover'
                              : 'mrwhite'
                        }
                      >
                        {p.role === 'civilian'
                          ? t('civilian')
                          : p.role === 'undercover'
                            ? t('undercover')
                            : t('mrWhite')}
                      </Badge>
                    </div>
                  </div>
                </div>
                <Badge tone={pts > 0 ? 'accent' : 'neutral'} className="tabular-nums">
                  +{pts} {t('pointsAbbr')}
                </Badge>
              </Card>
            );
          })}
        </div>
      </Card>

      {/* Actions */}
      <div className="space-y-2.5">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={() => startNewRound()}
          leftIcon={<Play className="w-5 h-5 fill-current" />}
        >
          {t('playNextRound')}
        </Button>
        <Button
          variant="secondary"
          size="md"
          fullWidth
          onClick={abortRound}
          leftIcon={<RotateCcw className="w-4 h-4" />}
        >
          {t('backToSetup')}
        </Button>
      </div>
    </div>
  );
};
