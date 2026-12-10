import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Ghost, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar, Button, Card, Overline } from '../ui';

export const RevealView: React.FC = () => {
  const { activeGame, advanceReveal, abortRound, t } = useApp();
  const [revealed, setRevealed] = useState(false);

  if (!activeGame) return null;

  const player = activeGame.players[activeGame.currentRevealIndex];
  if (!player) return null;

  const isLast = activeGame.currentRevealIndex === activeGame.players.length - 1;

  const handleNext = () => {
    setRevealed(false);
    advanceReveal();
  };

  return (
    <div className="min-h-[calc(100dvh-7rem)] flex flex-col justify-between py-2">
      {/* Progress Header */}
      <div className="flex items-center justify-between gap-2">
        <Overline>
          {t('playerProgress', {
            current: activeGame.currentRevealIndex + 1,
            total: activeGame.players.length,
          })}
        </Overline>
        <Button variant="ghost" size="sm" onClick={abortRound} className="text-rose-500 hover:text-rose-500">
          {t('abortRound')}
        </Button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-2 mb-6">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-300"
          style={{
            width: `${((activeGame.currentRevealIndex + (revealed ? 1 : 0.4)) / activeGame.players.length) * 100}%`,
          }}
        />
      </div>

      {/* Main Reveal Card */}
      <div className="flex-1 flex flex-col items-center justify-center">
        {!revealed ? (
          <Card
            variant="dashed"
            padding="lg"
            role="button"
            tabIndex={0}
            onClick={() => setRevealed(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setRevealed(true);
              }
            }}
            className="ui-focus ui-pressable w-full rounded-3xl text-center shadow-xl hover:border-amber-500/60 cursor-pointer"
          >
            <Overline>{t('passPhoneTo')}</Overline>
            <div className="my-5 flex justify-center">
              <Avatar emoji={player.avatar} color={player.color} size="lg" className="w-20 h-20 text-4xl" />
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight">{player.name}</h2>

            <div className="mt-7 flex justify-center">
              <Button variant="primary" size="md" leftIcon={<Eye className="w-4.5 h-4.5" />}>
                {t('tapToReveal')}
              </Button>
            </div>

            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{t('keepItSecret')}</span>
            </p>
          </Card>
        ) : (
          <Card padding="lg" className="w-full rounded-3xl text-center shadow-2xl">
            <div className="flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 mb-4">
              <Avatar emoji={player.avatar} color={player.color} size="xs" />
              <span className="font-semibold text-sm">{player.name}</span>
            </div>

            {player.role === 'mrwhite' ? (
              <div className="py-6 px-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30">
                <Ghost className="w-12 h-12 text-cyan-400 mx-auto mb-3" />
                <p className="text-2xl font-extrabold text-cyan-600 dark:text-cyan-300">
                  {t('youAreMrWhite')}
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t('mrWhiteHint')}
                </p>
              </div>
            ) : (
              <div className="py-8 px-4 rounded-2xl bg-gradient-to-br from-amber-500/15 to-orange-500/10 border border-amber-500/30">
                <Overline className="text-amber-700 dark:text-amber-400 mb-2">
                  {t('yourSecretWord')}
                </Overline>
                <p className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white break-words">
                  {player.word}
                </p>
              </div>
            )}

            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleNext}
              leftIcon={<EyeOff className="w-4.5 h-4.5" />}
              rightIcon={<ArrowRight className="w-4.5 h-4.5" />}
              className="mt-7"
            >
              {isLast ? t('hideAndStart') : t('hideAndNext')}
            </Button>
          </Card>
        )}
      </div>

      <div className="h-4" />
    </div>
  );
};
