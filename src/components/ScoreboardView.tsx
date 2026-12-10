import React, { useState } from 'react';
import { Award, RotateCcw, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
  SegmentedControl,
} from '../ui';

export const ScoreboardView: React.FC = () => {
  const { players, resetSessionScores, t } = useApp();
  const [tab, setTab] = useState<'session' | 'alltime'>('session');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const sorted = [...players].sort((a, b) => {
    if (tab === 'session') {
      return b.sessionScore - a.sessionScore || b.sessionWins - a.sessionWins;
    }
    return b.allTimeScore - a.allTimeScore || b.allTimeWins - a.allTimeWins;
  });

  const hasAnyScore = sorted.some((p) =>
    tab === 'session' ? p.sessionScore > 0 : p.allTimeScore > 0 || p.gamesPlayed > 0,
  );

  const medalColor = (idx: number) => {
    if (idx === 0) return 'text-amber-400';
    if (idx === 1) return 'text-slate-400';
    if (idx === 2) return 'text-orange-500';
    return 'text-slate-500';
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        icon={<Trophy className="w-5 h-5 text-amber-500" />}
        title={t('scoresTitle')}
        action={
          tab === 'session' &&
          hasAnyScore && (
            <Button
              variant="soft-danger"
              size="sm"
              onClick={() => setShowResetConfirm(true)}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              {t('resetSessionBtn')}
            </Button>
          )
        }
      />

      <SegmentedControl
        fullWidth
        value={tab}
        onChange={setTab}
        options={[
          { value: 'session', label: t('tabSession') },
          { value: 'alltime', label: t('tabAllTime') },
        ]}
      />

      {!hasAnyScore ? (
        <EmptyState icon={<Award className="w-5 h-5" />} title={t('noScoresYet')} />
      ) : (
        <div className="space-y-2">
          {sorted.map((player, idx) => {
            const score = tab === 'session' ? player.sessionScore : player.allTimeScore;
            const wins = tab === 'session' ? player.sessionWins : player.allTimeWins;
            return (
              <Card
                key={player.id}
                variant={idx === 0 && score > 0 ? 'accent' : 'default'}
                padding="sm"
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`w-6 text-center font-extrabold text-sm tabular-nums ${medalColor(idx)}`}>
                    #{idx + 1}
                  </span>
                  <Avatar emoji={player.avatar} color={player.color} size="sm" />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{player.name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t('winsLabel', { count: wins })}
                      {tab === 'alltime' && ` · ${t('gamesLabel', { count: player.gamesPlayed })}`}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <span className="text-lg font-extrabold text-amber-600 dark:text-amber-400">
                    {score}
                  </span>
                  <span className="text-xs text-slate-500 ml-1">{t('pointsAbbr')}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={() => {
          resetSessionScores();
          setShowResetConfirm(false);
        }}
        icon={
          <div className="w-14 h-14 rounded-2xl bg-rose-500/15 flex items-center justify-center">
            <RotateCcw className="w-7 h-7 text-rose-500" />
          </div>
        }
        title={t('resetSessionBtn')}
        description={t('resetSessionConfirm')}
        confirmLabel={t('confirm')}
        cancelLabel={t('cancel')}
        tone="danger"
      />
    </div>
  );
};
