import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Play,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { clampRoleConfig, getRecommendedRoleConfig, normalizeName } from '../engine/gameLogic';
import type { Player } from '../types';
import {
  Avatar,
  Badge,
  Banner,
  Button,
  Card,
  Chip,
  ConfirmDialog,
  EmptyState,
  IconButton,
  Input,
  Modal,
  SectionHeader,
  SegmentedControl,
  Stepper,
} from '../ui';

export const SetupView: React.FC = () => {
  const {
    players,
    addPlayer,
    togglePlayerSelection,
    setPlayerSelected,
    selectAllPlayers,
    removePlayer,
    removePlayers,
    packs,
    settings,
    updateSettings,
    startNewRound,
    setActiveTab,
    t,
  } = useApp();

  const [newName, setNewName] = useState('');
  const [duplicatePlayer, setDuplicatePlayer] = useState<Player | null>(null);
  const [playerToDelete, setPlayerToDelete] = useState<Player | null>(null);
  const [showMassDelete, setShowMassDelete] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const selectedPlayers = players.filter((p) => p.selectedForGame);
  const unselectedPlayers = players.filter((p) => !p.selectedForGame);
  const selectedCount = selectedPlayers.length;

  const effectiveRoles = settings.useCustomRoleConfig
    ? clampRoleConfig(Math.max(3, selectedCount), settings.roleConfig)
    : getRecommendedRoleConfig(Math.max(3, selectedCount));

  const civilianCount = Math.max(
    0,
    selectedCount - effectiveRoles.undercoverCount - effectiveRoles.mrWhiteCount,
  );

  const enabledPacks = packs.filter((p) => p.enabled && p.pairs.length > 0);
  const totalPairs = enabledPacks.reduce((acc, p) => acc + p.pairs.length, 0);
  const remainingPairs = enabledPacks.reduce((acc, p) => {
    const usedSet = new Set(p.usedPairIds);
    return acc + p.pairs.filter((pair) => !usedSet.has(pair.id)).length;
  }, 0);

  const canStart = selectedCount >= 3 && totalPairs > 0;
  const maxImpostors = Math.max(1, Math.max(3, selectedCount) - 2);

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    const norm = normalizeName(trimmed);
    const existing = players.find((p) => normalizeName(p.name) === norm);
    if (existing) {
      setDuplicatePlayer(existing);
      return;
    }

    addPlayer(trimmed);
    setNewName('');
  };

  const handleSelectExistingPlayer = () => {
    if (!duplicatePlayer) return;
    setPlayerSelected(duplicatePlayer.id, true);
    setDuplicatePlayer(null);
    setNewName('');
  };

  const handleUseAnotherName = () => {
    setDuplicatePlayer(null);
    setTimeout(() => {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }, 0);
  };

  const adjustRole = (field: 'undercoverCount' | 'mrWhiteCount', delta: number) => {
    const base = settings.useCustomRoleConfig
      ? settings.roleConfig
      : getRecommendedRoleConfig(Math.max(3, selectedCount));
    const next = clampRoleConfig(
      Math.max(3, selectedCount),
      {
        ...base,
        [field]: base[field] + delta,
      },
      field,
    );
    updateSettings({ useCustomRoleConfig: true, roleConfig: next });
  };

  return (
    <div className="space-y-4">
      {/* Players Card */}
      <Card>
        <SectionHeader
          className="mb-3"
          icon={<Users className="w-4.5 h-4.5 text-amber-500" />}
          title={t('playersTitle')}
          badge={<Badge tone="accent">{t('playersSelected', { count: selectedCount })}</Badge>}
          action={
            players.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => selectAllPlayers(true)}
                  className="ui-focus rounded px-1 text-slate-500 hover:text-amber-500 transition-colors cursor-pointer"
                >
                  {t('selectAll')}
                </button>
                <span className="text-slate-300 dark:text-slate-700">/</span>
                <button
                  type="button"
                  onClick={() => selectAllPlayers(false)}
                  className="ui-focus rounded px-1 text-slate-500 hover:text-amber-500 transition-colors cursor-pointer"
                >
                  {t('selectNone')}
                </button>
                <IconButton
                  variant="danger"
                  size="sm"
                  onClick={() => setShowMassDelete(true)}
                  aria-label={t('massDeleteTitle')}
                  title={t('massDeleteTitle')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </IconButton>
              </div>
            )
          }
        />

        {/* Add Player Form */}
        <form onSubmit={handleAddPlayer} className="flex gap-2 mb-3">
          <Input
            ref={nameInputRef}
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t('addPlayerPlaceholder')}
            maxLength={24}
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={!newName.trim()}
            leftIcon={<UserPlus className="w-4 h-4" />}
          >
            {t('addPlayerBtn')}
          </Button>
        </form>

        {/* Roster Chips */}
        {players.length === 0 ? (
          <EmptyState
            icon={<Users className="w-5 h-5" />}
            title={t('noPlayersYet')}
          />
        ) : (
          <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto pr-0.5 py-0.5">
            {players.map((player) => (
              <Chip
                key={player.id}
                label={player.name}
                avatar={{ emoji: player.avatar, color: player.color }}
                meta={player.sessionScore > 0 ? player.sessionScore : undefined}
                selected={player.selectedForGame}
                onToggle={() => togglePlayerSelection(player.id)}
                onDismiss={() => setPlayerToDelete(player)}
                dismissLabel={t('removePlayerAria', { name: player.name })}
              />
            ))}
          </div>
        )}

        {selectedCount > 0 && selectedCount < 3 && (
          <Banner tone="warning" icon={<AlertCircle className="w-4 h-4" />} className="mt-3">
            {t('minPlayersHint')}
          </Banner>
        )}
      </Card>

      {/* Roles Config Card */}
      <Card>
        <SectionHeader
          className="mb-3"
          icon={<Sparkles className="w-4.5 h-4.5 text-cyan-500" />}
          title={t('rolesTitle')}
          action={
            <SegmentedControl
              size="sm"
              value={settings.useCustomRoleConfig ? 'custom' : 'auto'}
              onChange={(mode) =>
                updateSettings({
                  useCustomRoleConfig: mode === 'custom',
                  ...(mode === 'custom' ? { roleConfig: effectiveRoles } : {}),
                })
              }
              options={[
                { value: 'auto', label: t('autoRoles') },
                { value: 'custom', label: t('customRoles') },
              ]}
            />
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Civilians */}
          <div className="rounded-xl px-3.5 py-2.5 sm:p-3 bg-emerald-500/10 border border-emerald-500/25 flex sm:flex-col items-center justify-between sm:justify-center text-center">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {t('civilians')}
            </p>
            <p className="text-xl sm:text-2xl font-bold sm:mt-1 text-emerald-700 dark:text-emerald-300 min-w-[2rem] tabular-nums">
              {selectedCount >= 3 ? civilianCount : '-'}
            </p>
          </div>

          {/* Undercover */}
          <div className="rounded-xl px-3.5 py-2.5 sm:p-3 bg-amber-500/10 border border-amber-500/25 flex sm:flex-col items-center justify-between sm:justify-center text-center gap-1">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              {t('undercover')}
            </p>
            <Stepper
              tone="undercover"
              value={effectiveRoles.undercoverCount}
              onDecrement={() => adjustRole('undercoverCount', -1)}
              onIncrement={() => adjustRole('undercoverCount', 1)}
              disableDecrement={effectiveRoles.undercoverCount <= 0}
              disableIncrement={effectiveRoles.undercoverCount >= maxImpostors}
              decrementLabel={t('decreaseRoleAria', { role: t('undercover') })}
              incrementLabel={t('increaseRoleAria', { role: t('undercover') })}
            />
          </div>

          {/* Mr. White */}
          <div className="rounded-xl px-3.5 py-2.5 sm:p-3 bg-cyan-500/10 border border-cyan-500/25 flex sm:flex-col items-center justify-between sm:justify-center text-center gap-1">
            <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
              {t('mrWhite')}
            </p>
            <Stepper
              tone="mrwhite"
              value={effectiveRoles.mrWhiteCount}
              onDecrement={() => adjustRole('mrWhiteCount', -1)}
              onIncrement={() => adjustRole('mrWhiteCount', 1)}
              disableDecrement={effectiveRoles.mrWhiteCount <= 0}
              disableIncrement={effectiveRoles.mrWhiteCount >= maxImpostors}
              decrementLabel={t('decreaseRoleAria', { role: t('mrWhite') })}
              incrementLabel={t('increaseRoleAria', { role: t('mrWhite') })}
            />
          </div>
        </div>
      </Card>

      {/* Active Word Packs Summary */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-4.5 h-4.5 text-violet-500 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-semibold text-sm">{t('activePacksSummary')}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {totalPairs > 0
                  ? t('pairsAvailable', { remaining: remainingPairs, total: totalPairs })
                  : t('noPacksEnabled')}
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setActiveTab('packs')}>
            {t('managePacks')}
          </Button>
        </div>

        {totalPairs > 0 && remainingPairs === 0 && (
          <Banner tone="warning" className="mt-3">
            {t('allPairsUsedNotice')}
          </Banner>
        )}
      </Card>

      {/* Primary Start CTA */}
      <Button
        variant="primary"
        size="lg"
        fullWidth
        disabled={!canStart}
        onClick={() => startNewRound()}
        leftIcon={<Play className="w-5 h-5 fill-current" />}
      >
        {t('startRound')}
      </Button>

      {/* Duplicate Player Modal */}
      <Modal
        open={duplicatePlayer !== null}
        onClose={() => setDuplicatePlayer(null)}
        size="sm"
      >
        {duplicatePlayer && (
          <div className="text-center">
            <div className="mb-3 flex justify-center">
              <Avatar emoji={duplicatePlayer.avatar} color={duplicatePlayer.color} size="lg" />
            </div>
            <h3 className="text-lg font-bold tracking-tight">{t('duplicatePlayerTitle')}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              {t('duplicatePlayerDesc', { name: duplicatePlayer.name })}
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <Button variant="primary" fullWidth onClick={handleSelectExistingPlayer}>
                {t('duplicatePlayerSelect', { name: duplicatePlayer.name })}
              </Button>
              <Button variant="secondary" fullWidth onClick={handleUseAnotherName}>
                {t('duplicatePlayerOtherName')}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Single Player Confirm */}
      <ConfirmDialog
        open={playerToDelete !== null}
        onClose={() => setPlayerToDelete(null)}
        onConfirm={() => {
          if (playerToDelete) removePlayer(playerToDelete.id);
          setPlayerToDelete(null);
        }}
        icon={
          playerToDelete ? (
            <Avatar emoji={playerToDelete.avatar} color={playerToDelete.color} size="lg" />
          ) : undefined
        }
        title={t('deletePlayerTitle', { name: playerToDelete?.name ?? '' })}
        description={t('deletePlayerDesc', { name: playerToDelete?.name ?? '' })}
        confirmLabel={t('deletePlayerConfirm')}
        cancelLabel={t('cancel')}
        tone="danger"
      />

      {/* Mass Delete Players Confirm */}
      <ConfirmDialog
        open={showMassDelete}
        onClose={() => setShowMassDelete(false)}
        onConfirm={() => {
          removePlayers(players.map((p) => p.id));
          setShowMassDelete(false);
        }}
        icon={
          <div className="w-14 h-14 rounded-2xl bg-rose-500/15 flex items-center justify-center">
            <Trash2 className="w-7 h-7 text-rose-500" />
          </div>
        }
        title={t('massDeleteTitle')}
        description={t('massDeleteDesc')}
        extraAction={
          unselectedPlayers.length > 0 && selectedCount > 0
            ? {
                label: t('massDeleteUnselected', { count: unselectedPlayers.length }),
                onClick: () => {
                  removePlayers(unselectedPlayers.map((p) => p.id));
                  setShowMassDelete(false);
                },
              }
            : undefined
        }
        confirmLabel={t('massDeleteAll', { count: players.length })}
        cancelLabel={t('cancel')}
        tone="danger"
      />
    </div>
  );
};
