import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Ghost,
  Mic,
  Skull,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { GamePlayer } from '../types';
import { isMrWhiteGuessCorrect } from '../engine/gameLogic';
import {
  Avatar,
  Badge,
  Banner,
  Button,
  Card,
  ConfirmDialog,
  Input,
  Modal,
  Overline,
} from '../ui';

export const PlayView: React.FC = () => {
  const { activeGame, eliminatePlayer, resolveMrWhiteGuess, abortRound, t } = useApp();

  const [confirmEliminate, setConfirmEliminate] = useState<GamePlayer | null>(null);
  const [revealedEliminated, setRevealedEliminated] = useState<GamePlayer | null>(null);
  const [showAbortConfirm, setShowAbortConfirm] = useState(false);

  // Mid-game peek state
  const [showPeekModal, setShowPeekModal] = useState(false);
  const [peekPlayer, setPeekPlayer] = useState<GamePlayer | null>(null);
  const [peekRevealed, setPeekRevealed] = useState(false);

  // Mr. White guess state
  const [guessText, setGuessText] = useState('');
  const [guessChecked, setGuessChecked] = useState<null | { guess: string; autoMatched: boolean }>(null);

  if (!activeGame) return null;

  const startingPlayer = activeGame.players.find(
    (p) => p.playerId === activeGame.startingPlayerId,
  );
  const alivePlayers = activeGame.players.filter((p) => !p.eliminated);
  const eliminatedPlayers = activeGame.players.filter((p) => p.eliminated);

  const pendingMrWhite = activeGame.pendingMrWhiteId
    ? activeGame.players.find((p) => p.playerId === activeGame.pendingMrWhiteId)
    : null;

  const handleConfirmElimination = () => {
    if (!confirmEliminate) return;
    const target = confirmEliminate;
    setConfirmEliminate(null);
    const { isMrWhite, winner } = eliminatePlayer(target.playerId);
    if (!isMrWhite && !winner) {
      setRevealedEliminated(target);
    }
  };

  const handleCheckMrWhiteGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessText.trim()) return;
    const autoMatched = isMrWhiteGuessCorrect(guessText, activeGame.civilianWord);
    setGuessChecked({ guess: guessText.trim(), autoMatched });
  };

  const handleFinishMrWhite = (accepted: boolean) => {
    setGuessText('');
    setGuessChecked(null);
    resolveMrWhiteGuess(accepted);
  };

  const closePeek = () => {
    setShowPeekModal(false);
    setPeekPlayer(null);
    setPeekRevealed(false);
  };

  const renderRoleBadge = (role: GamePlayer['role']) => {
    if (role === 'civilian') return <Badge tone="civilian">{t('civilian')}</Badge>;
    if (role === 'undercover') return <Badge tone="undercover">{t('undercover')}</Badge>;
    return <Badge tone="mrwhite">{t('mrWhite')}</Badge>;
  };

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-bold text-lg tracking-tight truncate">{t('discussionTitle')}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {t('aliveCount', { count: alivePlayers.length })} · {activeGame.packName}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowPeekModal(true)}
            leftIcon={<Eye className="w-3.5 h-3.5" />}
          >
            {t('forgotWordBtn')}
          </Button>
          <Button
            variant="soft-danger"
            size="sm"
            onClick={() => setShowAbortConfirm(true)}
          >
            {t('abortRound')}
          </Button>
        </div>
      </div>

      {/* First Speaker Banner */}
      {startingPlayer && (
        <Banner
          tone="accent"
          icon={
            <div className="w-9 h-9 rounded-full bg-amber-500/20 flex items-center justify-center">
              <Mic className="w-4.5 h-4.5 text-amber-500" />
            </div>
          }
          title={t('startsFirst')}
        >
          <span className="font-bold text-sm">
            {startingPlayer.avatar} {startingPlayer.name}
          </span>
        </Banner>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400">{t('tapToEliminateHint')}</p>

      {/* Alive Players Grid */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5">
        {alivePlayers.map((player) => (
          <Card
            key={player.playerId}
            padding="sm"
            role="button"
            tabIndex={0}
            onClick={() => setConfirmEliminate(player)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setConfirmEliminate(player);
              }
            }}
            className="ui-focus ui-pressable text-left hover:border-rose-500/50 hover:bg-rose-500/5 cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar emoji={player.avatar} color={player.color} size="md" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm truncate">{player.name}</p>
                <p className="text-[11px] text-rose-500/85 font-medium mt-0.5 flex items-center gap-1">
                  <Skull className="w-3 h-3 shrink-0" />
                  <span>{t('voteOutHint')}</span>
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Eliminated Players */}
      {eliminatedPlayers.length > 0 && (
        <div className="pt-2 space-y-2">
          <Overline>
            {t('eliminated')} ({eliminatedPlayers.length})
          </Overline>
          {eliminatedPlayers.map((player) => (
            <Card
              key={player.playerId}
              variant="inset"
              padding="sm"
              className="flex items-center justify-between gap-2 opacity-80"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar emoji={player.avatar} color={player.color} size="sm" muted />
                <span className="text-sm font-medium line-through text-slate-500 truncate">
                  {player.name}
                </span>
              </div>
              {renderRoleBadge(player.role)}
            </Card>
          ))}
        </div>
      )}

      {/* Confirm Elimination */}
      <ConfirmDialog
        open={confirmEliminate !== null}
        onClose={() => setConfirmEliminate(null)}
        onConfirm={handleConfirmElimination}
        icon={
          confirmEliminate ? (
            <Avatar emoji={confirmEliminate.avatar} color={confirmEliminate.color} size="lg" />
          ) : undefined
        }
        title={t('eliminateTitle', { name: confirmEliminate?.name ?? '' })}
        confirmLabel={t('eliminateConfirmBtn')}
        cancelLabel={t('cancel')}
        tone="danger"
      />

      {/* Role Revealed Modal */}
      <Modal
        open={revealedEliminated !== null}
        onClose={() => setRevealedEliminated(null)}
        size="sm"
      >
        {revealedEliminated && (
          <div className="text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t('roleRevealedTitle', { name: revealedEliminated.name })}
            </p>
            <div className="my-5 flex justify-center scale-125">
              {renderRoleBadge(revealedEliminated.role)}
            </div>
            <Button
              variant="primary"
              fullWidth
              onClick={() => setRevealedEliminated(null)}
              className="mt-3"
            >
              {t('continueGame')}
            </Button>
          </div>
        )}
      </Modal>

      {/* Mr. White Guess Modal */}
      <Modal open={activeGame.phase === 'mrwhite_guess' && pendingMrWhite !== null} size="sm">
        {pendingMrWhite && (
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 flex items-center justify-center mx-auto mb-3">
              <Ghost className="w-8 h-8 text-cyan-400" />
            </div>
            <h3 className="text-xl font-extrabold text-cyan-600 dark:text-cyan-300">
              {t('mrWhiteCaughtTitle')}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {t('mrWhiteCaughtDesc', { name: pendingMrWhite.name })}
            </p>

            {!guessChecked ? (
              <form onSubmit={handleCheckMrWhiteGuess} className="mt-5 space-y-2.5">
                <Input
                  type="text"
                  value={guessText}
                  onChange={(e) => setGuessText(e.target.value)}
                  placeholder={t('mrWhiteGuessPlaceholder')}
                  autoFocus
                  className="text-center font-semibold"
                />
                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  disabled={!guessText.trim()}
                >
                  {t('submitGuess')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  fullWidth
                  onClick={() => handleFinishMrWhite(false)}
                >
                  {t('skipGuess')}
                </Button>
              </form>
            ) : (
              <div className="mt-5 space-y-4">
                <Banner
                  tone={guessChecked.autoMatched ? 'success' : 'warning'}
                  icon={
                    guessChecked.autoMatched ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )
                  }
                  title={
                    guessChecked.autoMatched
                      ? t('guessCorrectAuto')
                      : t('guessIncorrectAuto')
                  }
                  className="text-left"
                >
                  <p>
                    {t('mrWhiteGuessed', { name: pendingMrWhite.name })}{' '}
                    <strong className="text-slate-900 dark:text-white">{guessChecked.guess}</strong>
                  </p>
                  <p className="mt-0.5">
                    {t('civilianWordWas')}{' '}
                    <strong className="text-emerald-600 dark:text-emerald-400">
                      {activeGame.civilianWord}
                    </strong>
                  </p>
                </Banner>

                <div className="flex flex-col gap-2">
                  <Button
                    variant={guessChecked.autoMatched ? 'primary' : 'secondary'}
                    fullWidth
                    onClick={() => handleFinishMrWhite(true)}
                  >
                    {t('overrideAccept')}
                  </Button>
                  <Button
                    variant={!guessChecked.autoMatched ? 'danger' : 'secondary'}
                    fullWidth
                    onClick={() => handleFinishMrWhite(false)}
                  >
                    {t('overrideReject')}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Mid-Game Peek Word Modal */}
      <Modal open={showPeekModal} onClose={closePeek} title={t('peekTitle')} size="sm">
        {!peekPlayer ? (
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              {t('peekSelectPlayer')}
            </p>
            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
              {alivePlayers.map((p) => (
                <Card
                  key={p.playerId}
                  variant="inset"
                  padding="sm"
                  role="button"
                  tabIndex={0}
                  onClick={() => setPeekPlayer(p)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPeekPlayer(p);
                    }
                  }}
                  className="ui-focus ui-pressable flex items-center gap-2 hover:border-amber-500/60 cursor-pointer"
                >
                  <Avatar emoji={p.avatar} color={p.color} size="xs" />
                  <span className="text-sm font-medium truncate">{p.name}</span>
                </Card>
              ))}
            </div>
          </div>
        ) : !peekRevealed ? (
          <div className="text-center py-2">
            <div className="mb-3 flex justify-center">
              <Avatar emoji={peekPlayer.avatar} color={peekPlayer.color} size="lg" />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
              {t('peekPassPrompt', { name: peekPlayer.name })}
            </p>
            <Button
              variant="primary"
              fullWidth
              onClick={() => setPeekRevealed(true)}
              leftIcon={<Eye className="w-4 h-4" />}
            >
              {t('peekRevealBtn')}
            </Button>
          </div>
        ) : (
          <div className="text-center py-2">
            {peekPlayer.role === 'mrwhite' ? (
              <div className="py-5 px-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30">
                <p className="text-xl font-extrabold text-cyan-500">{t('youAreMrWhite')}</p>
              </div>
            ) : (
              <div className="py-5 px-4 rounded-2xl bg-amber-500/10 border border-amber-500/30">
                <Overline className="text-amber-600 dark:text-amber-400 mb-1">
                  {t('yourSecretWord')}
                </Overline>
                <p className="text-2xl font-black break-words">{peekPlayer.word}</p>
              </div>
            )}
            <Button
              variant="primary"
              fullWidth
              onClick={closePeek}
              leftIcon={<EyeOff className="w-4 h-4" />}
              className="mt-5"
            >
              {t('peekHideBtn')}
            </Button>
          </div>
        )}
      </Modal>

      {/* Abort Round Confirm */}
      <ConfirmDialog
        open={showAbortConfirm}
        onClose={() => setShowAbortConfirm(false)}
        onConfirm={() => {
          setShowAbortConfirm(false);
          abortRound();
        }}
        icon={
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-amber-500" />
          </div>
        }
        title={t('abortConfirmTitle')}
        description={t('abortConfirmDesc')}
        confirmLabel={t('confirm')}
        cancelLabel={t('cancel')}
        tone="danger"
      />
    </div>
  );
};
