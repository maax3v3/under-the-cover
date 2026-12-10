import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Globe,
  Info,
  Moon,
  RotateCcw,
  Shield,
  Sun,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportPacksAsJson, triggerDownload } from '../db/backup';
import {
  Banner,
  Button,
  Card,
  ConfirmDialog,
  Input,
  Overline,
  SegmentedControl,
  Switch,
} from '../ui';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    setLanguage,
    setTheme,
    isPersistentStorage,
    packs,
    resetAllPacksPlayed,
    resetAllTimeStats,
    t,
  } = useApp();

  const [showResetAllTime, setShowResetAllTime] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2500);
  };

  const updatePoint = (key: 'civilianWin' | 'undercoverWin' | 'mrWhiteWin', value: string) => {
    const num = Math.max(0, Math.min(99, parseInt(value, 10) || 0));
    updateSettings({
      scoring: {
        ...settings.scoring,
        [key]: num,
      },
    });
  };

  const handleBackupCustomPacks = () => {
    const custom = packs.filter((p) => !p.isBuiltIn);
    if (custom.length === 0) {
      showNotice(t('noCustomPacksToExport'));
      return;
    }
    triggerDownload(
      exportPacksAsJson(custom),
      `under-the-cover-custom-packs.json`,
      'application/json',
    );
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold tracking-tight">{t('settingsTitle')}</h2>

      {notice && (
        <Banner tone="info" icon={<Info className="w-4 h-4" />}>
          {notice}
        </Banner>
      )}

      {/* Appearance & Language */}
      <Card className="space-y-4">
        <Overline>{t('appearanceSection')}</Overline>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-sm font-medium">{t('languageLabel')}</span>
          </div>
          <SegmentedControl
            size="sm"
            value={settings.language}
            onChange={setLanguage}
            options={[
              { value: 'en', label: 'English' },
              { value: 'fr', label: 'Français' },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {settings.theme === 'dark' ? (
              <Moon className="w-4 h-4 text-cyan-400 shrink-0" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500 shrink-0" />
            )}
            <span className="text-sm font-medium">{t('themeLabel')}</span>
          </div>
          <SegmentedControl
            size="sm"
            value={settings.theme}
            onChange={setTheme}
            options={[
              { value: 'dark', label: t('themeDark') },
              { value: 'light', label: t('themeLight') },
            ]}
          />
        </div>
      </Card>

      {/* Game Rules */}
      <Card className="space-y-3">
        <Overline>{t('rulesSection')}</Overline>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium">{t('mrWhiteNoFirstLabel')}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('mrWhiteNoFirstDesc')}
            </p>
          </div>
          <Switch
            checked={settings.mrWhiteCannotStart}
            onChange={(val) => updateSettings({ mrWhiteCannotStart: val })}
            aria-label={t('mrWhiteNoFirstLabel')}
          />
        </div>
      </Card>

      {/* Scoring */}
      <Card className="space-y-3">
        <Overline>{t('scoringSection')}</Overline>
        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold block mb-1 truncate">
              {t('civilian')}
            </label>
            <Input
              type="number"
              min={0}
              max={99}
              value={settings.scoring.civilianWin}
              onChange={(e) => updatePoint('civilianWin', e.target.value)}
              className="text-center font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs text-amber-600 dark:text-amber-400 font-semibold block mb-1 truncate">
              {t('undercover')}
            </label>
            <Input
              type="number"
              min={0}
              max={99}
              value={settings.scoring.undercoverWin}
              onChange={(e) => updatePoint('undercoverWin', e.target.value)}
              className="text-center font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs text-cyan-600 dark:text-cyan-400 font-semibold block mb-1 truncate">
              {t('mrWhite')}
            </label>
            <Input
              type="number"
              min={0}
              max={99}
              value={settings.scoring.mrWhiteWin}
              onChange={(e) => updatePoint('mrWhiteWin', e.target.value)}
              className="text-center font-bold tabular-nums"
            />
          </div>
        </div>
      </Card>

      {/* Storage Status */}
      <Card className="space-y-2.5">
        <Overline className="flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5" />
          <span>{t('storageSection')}</span>
        </Overline>
        <Banner
          tone={isPersistentStorage ? 'success' : 'warning'}
          icon={
            isPersistentStorage ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Shield className="w-4 h-4" />
            )
          }
        >
          <span className="font-semibold">
            {isPersistentStorage ? t('storagePersistent') : t('storageBestEffort')}
          </span>
        </Banner>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t('storageInfo')}</p>
      </Card>

      {/* Data Management */}
      <Card className="space-y-2.5">
        <Overline>{t('dangerZone')}</Overline>
        <Button
          variant="secondary"
          size="md"
          fullWidth
          onClick={handleBackupCustomPacks}
          leftIcon={<Download className="w-4 h-4" />}
        >
          {t('exportAllCustomBtn')}
        </Button>
        <Button
          variant="secondary"
          size="md"
          fullWidth
          onClick={() => {
            resetAllPacksPlayed();
            showNotice(t('done'));
          }}
          leftIcon={<RotateCcw className="w-4 h-4" />}
        >
          {t('resetAllPlayedBtn')}
        </Button>
        <Button
          variant="soft-danger"
          size="md"
          fullWidth
          onClick={() => setShowResetAllTime(true)}
          leftIcon={<Trash2 className="w-4 h-4" />}
        >
          {t('resetAllTimeBtn')}
        </Button>
      </Card>

      <ConfirmDialog
        open={showResetAllTime}
        onClose={() => setShowResetAllTime(false)}
        onConfirm={() => {
          resetAllTimeStats();
          setShowResetAllTime(false);
        }}
        icon={
          <div className="w-14 h-14 rounded-2xl bg-rose-500/15 flex items-center justify-center">
            <Trash2 className="w-7 h-7 text-rose-500" />
          </div>
        }
        title={t('resetAllTimeBtn')}
        description={t('resetAllTimeConfirm')}
        confirmLabel={t('confirm')}
        cancelLabel={t('cancel')}
        tone="danger"
      />
    </div>
  );
};
