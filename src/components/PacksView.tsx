import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Edit3,
  FileUp,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Language, WordPack } from '../types';
import {
  deduplicatePairs,
  exportPackAsCsv,
  exportPackAsJson,
  exportPackAsText,
  parseFileContent,
  parseTextPairs,
  triggerDownload,
} from '../db/backup';
import {
  Badge,
  Banner,
  Button,
  Card,
  ConfirmDialog,
  IconButton,
  Input,
  Modal,
  SegmentedControl,
  Select,
  Switch,
  Textarea,
} from '../ui';

type FilterLang = 'all' | Language;

export const PacksView: React.FC = () => {
  const {
    packs,
    settings,
    togglePackEnabled,
    resetPackPlayed,
    createCustomPack,
    updateCustomPack,
    deleteCustomPack,
    addPairsToPack,
    t,
  } = useApp();

  const [filter, setFilter] = useState<FilterLang>('all');

  // Pack Editor Modal state
  const [editingPack, setEditingPack] = useState<WordPack | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [editName, setEditName] = useState('');
  const [editLang, setEditLang] = useState<Language>(settings.language);
  const [newWordA, setNewWordA] = useState('');
  const [newWordB, setNewWordB] = useState('');

  // Delete Pack Confirm state
  const [packToDelete, setPackToDelete] = useState<WordPack | null>(null);

  // Import Modal state
  const [showImport, setShowImport] = useState(false);
  const [importTab, setImportTab] = useState<'paste' | 'file'>('paste');
  const [pasteText, setPasteText] = useState('');
  const [importTargetPackId, setImportTargetPackId] = useState<string>('__new__');
  const [importNewPackName, setImportNewPackName] = useState('');
  const [importNewPackLang, setImportNewPackLang] = useState<Language>(settings.language);
  const [fileParsedPairs, setFileParsedPairs] = useState<{ wordA: string; wordB: string }[]>([]);
  const [fileStatus, setFileStatus] = useState<string>('');
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Export menu state
  const [exportingPack, setExportingPack] = useState<WordPack | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredPacks = useMemo(() => {
    if (filter === 'all') return packs;
    return packs.filter((p) => p.language === filter);
  }, [packs, filter]);

  const customPacks = useMemo(() => packs.filter((p) => !p.isBuiltIn), [packs]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  // ==================== CREATE / EDIT PACK ====================
  const openCreatePack = () => {
    setIsCreatingNew(true);
    setEditingPack({
      id: '',
      name: '',
      language: settings.language,
      isBuiltIn: false,
      enabled: true,
      pairs: [],
      usedPairIds: [],
      createdAt: Date.now(),
    });
    setEditName('');
    setEditLang(settings.language);
    setNewWordA('');
    setNewWordB('');
  };

  const openEditPack = (pack: WordPack) => {
    setIsCreatingNew(false);
    setEditingPack({ ...pack, pairs: [...pack.pairs] });
    setEditName(pack.name);
    setEditLang(pack.language);
    setNewWordA('');
    setNewWordB('');
  };

  const handleAddPairInEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPack) return;
    const a = newWordA.trim();
    const b = newWordB.trim();
    if (!a || !b || a.toLowerCase() === b.toLowerCase()) return;
    const { unique } = deduplicatePairs([{ wordA: a, wordB: b }], editingPack.pairs);
    if (unique.length > 0) {
      setEditingPack({
        ...editingPack,
        pairs: [unique[0], ...editingPack.pairs],
      });
    }
    setNewWordA('');
    setNewWordB('');
  };

  const handleRemovePairInEditor = (pairId: string) => {
    if (!editingPack) return;
    setEditingPack({
      ...editingPack,
      pairs: editingPack.pairs.filter((p) => p.id !== pairId),
      usedPairIds: editingPack.usedPairIds.filter((id) => id !== pairId),
    });
  };

  const handleSaveEditor = () => {
    if (!editingPack || !editName.trim()) return;
    if (isCreatingNew) {
      createCustomPack(editName.trim(), editLang, editingPack.pairs);
    } else {
      updateCustomPack({
        ...editingPack,
        name: editName.trim(),
        language: editLang,
      });
    }
    setEditingPack(null);
  };

  // ==================== IMPORT LOGIC ====================
  const openImportModal = () => {
    setShowImport(true);
    setImportTab('paste');
    setPasteText('');
    setFileParsedPairs([]);
    setFileStatus('');
    setImportTargetPackId(customPacks.length > 0 ? customPacks[0].id : '__new__');
    setImportNewPackName('');
    setImportNewPackLang(settings.language);
  };

  const rawIncomingPairs = useMemo(() => {
    return importTab === 'paste' ? parseTextPairs(pasteText) : fileParsedPairs;
  }, [importTab, pasteText, fileParsedPairs]);

  const targetExistingPairs = useMemo(() => {
    if (importTargetPackId === '__new__') return [];
    return packs.find((p) => p.id === importTargetPackId)?.pairs ?? [];
  }, [importTargetPackId, packs]);

  const importPreview = useMemo(() => {
    return deduplicatePairs(rawIncomingPairs, targetExistingPairs);
  }, [rawIncomingPairs, targetExistingPairs]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    const parsedList = parseFileContent(content, file.name);
    if (parsedList.length === 0) {
      setFileParsedPairs([]);
      setFileStatus(t('noPairsFoundInFile'));
      return;
    }

    const allPairs = parsedList.flatMap((r) => r.pairs);
    setFileParsedPairs(allPairs);
    setFileStatus(file.name);

    if (parsedList.length === 1 && parsedList[0].packName) {
      setImportTargetPackId('__new__');
      setImportNewPackName(parsedList[0].packName);
      if (parsedList[0].language) {
        setImportNewPackLang(parsedList[0].language);
      }
    }
  };

  const handleConfirmImport = () => {
    if (importPreview.unique.length === 0) return;

    if (importTargetPackId === '__new__') {
      const name =
        importNewPackName.trim() || t('defaultCustomPackName', { n: customPacks.length + 1 });
      createCustomPack(name, importNewPackLang, importPreview.unique);
    } else {
      addPairsToPack(importTargetPackId, importPreview.unique);
    }

    showToast(t('importSuccess', { count: importPreview.unique.length }));
    setShowImport(false);
  };

  // ==================== EXPORT LOGIC ====================
  const handleExportJson = (pack: WordPack) => {
    const safeName = pack.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerDownload(exportPackAsJson(pack), `${safeName}.json`, 'application/json');
    setExportingPack(null);
  };

  const handleExportCsv = (pack: WordPack) => {
    const safeName = pack.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerDownload(exportPackAsCsv(pack), `${safeName}.csv`, 'text/csv;charset=utf-8');
    setExportingPack(null);
  };

  const handleCopyText = async (pack: WordPack) => {
    try {
      await navigator.clipboard.writeText(exportPackAsText(pack));
      setCopiedId(pack.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight">{t('packsTitle')}</h2>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="primary"
            size="sm"
            onClick={openImportModal}
            leftIcon={<Upload className="w-3.5 h-3.5" />}
          >
            {t('importBtn')}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={openCreatePack}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            {t('newPackBtn')}
          </Button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <Banner tone="success" icon={<Check className="w-4 h-4" />}>
          {toast}
        </Banner>
      )}

      {/* Language Filter Tabs */}
      <SegmentedControl
        fullWidth
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: t('filterAll') },
          { value: 'en', label: t('filterEn') },
          { value: 'fr', label: t('filterFr') },
        ]}
      />

      {/* Pack List */}
      <div className="space-y-2.5">
        {filteredPacks.map((pack) => {
          const usedCount = pack.usedPairIds.length;
          const totalCount = pack.pairs.length;

          return (
            <Card
              key={pack.id}
              className={`transition-opacity ${
                pack.enabled ? 'border-amber-500/50' : 'opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="font-bold text-sm truncate">{pack.name}</h3>
                    <Badge tone="neutral" size="xs">
                      {pack.language}
                    </Badge>
                    <Badge tone={pack.isBuiltIn ? 'violet' : 'mrwhite'} size="xs">
                      {pack.isBuiltIn ? t('builtInBadge') : t('customBadge')}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('pairsCount', { count: totalCount })} ·{' '}
                    {t('playedCount', { used: usedCount, total: totalCount })}
                  </p>
                </div>

                <Switch
                  checked={pack.enabled}
                  onChange={() => togglePackEnabled(pack.id)}
                  aria-label={pack.name}
                />
              </div>

              {/* Pack Footer Actions */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  {usedCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => resetPackPlayed(pack.id)}
                      leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                      className="h-7 px-2 text-xs"
                    >
                      {t('resetPlayed')}
                    </Button>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExportingPack(pack)}
                    leftIcon={<Download className="w-3.5 h-3.5" />}
                    className="h-7 px-2 text-xs"
                  >
                    {t('exportBtn')}
                  </Button>
                  {!pack.isBuiltIn && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditPack(pack)}
                        leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                        className="h-7 px-2 text-xs"
                      >
                        {t('editBtn')}
                      </Button>
                      <IconButton
                        variant="danger"
                        size="sm"
                        onClick={() => setPackToDelete(pack)}
                        aria-label={t('deleteBtn')}
                        className="w-7 h-7"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </IconButton>
                    </>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Import Modal */}
      <Modal
        open={showImport}
        onClose={() => setShowImport(false)}
        title={t('importModalTitle')}
        size="md"
        sheetOnMobile
      >
        <div className="space-y-4">
          <SegmentedControl
            fullWidth
            value={importTab}
            onChange={setImportTab}
            options={[
              { value: 'paste', label: t('importTabPaste') },
              { value: 'file', label: t('importTabFile') },
            ]}
          />

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
              {t('importTargetLabel')}
            </label>
            <Select
              value={importTargetPackId}
              onChange={(e) => setImportTargetPackId(e.target.value)}
            >
              <option value="__new__">{t('importNewPackOption')}</option>
              {customPacks.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.language.toUpperCase()})
                </option>
              ))}
            </Select>

            {importTargetPackId === '__new__' && (
              <div className="grid grid-cols-3 gap-2">
                <Input
                  type="text"
                  value={importNewPackName}
                  onChange={(e) => setImportNewPackName(e.target.value)}
                  placeholder={t('packNamePlaceholder')}
                  className="col-span-2"
                />
                <Select
                  value={importNewPackLang}
                  onChange={(e) => setImportNewPackLang(e.target.value as Language)}
                >
                  <option value="en">EN</option>
                  <option value="fr">FR</option>
                </Select>
              </div>
            )}
          </div>

          {importTab === 'paste' ? (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('pasteHelp')}</p>
              <Textarea
                rows={6}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={t('pastePlaceholder')}
                className="font-mono text-xs"
              />
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('fileHelp')}</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.csv,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
              <Card
                variant="dashed"
                padding="lg"
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className="ui-focus ui-pressable flex flex-col items-center justify-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:border-amber-500/60 cursor-pointer"
              >
                <FileUp className="w-6 h-6 text-amber-500" />
                <span className="truncate max-w-full">{fileStatus || t('chooseFileBtn')}</span>
              </Card>
            </div>
          )}

          {(importPreview.unique.length > 0 || importPreview.duplicateCount > 0) && (
            <Banner tone="success">
              <p className="font-semibold">
                {t('previewDetected', { count: importPreview.unique.length })}
              </p>
              {importPreview.duplicateCount > 0 && (
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('previewDuplicates', { count: importPreview.duplicateCount })}
                </p>
              )}
            </Banner>
          )}

          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={importPreview.unique.length === 0}
            onClick={handleConfirmImport}
          >
            {t('importConfirmBtn', { count: importPreview.unique.length })}
          </Button>
        </div>
      </Modal>

      {/* Create / Edit Pack Modal */}
      <Modal
        open={editingPack !== null}
        onClose={() => setEditingPack(null)}
        title={isCreatingNew ? t('createPackTitle') : t('editPackTitle')}
        size="md"
        sheetOnMobile
      >
        {editingPack && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <Input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder={t('packNamePlaceholder')}
                className="col-span-2"
              />
              <Select
                value={editLang}
                onChange={(e) => setEditLang(e.target.value as Language)}
              >
                <option value="en">EN</option>
                <option value="fr">FR</option>
              </Select>
            </div>

            <form onSubmit={handleAddPairInEditor} className="flex gap-1.5">
              <Input
                type="text"
                value={newWordA}
                onChange={(e) => setNewWordA(e.target.value)}
                placeholder={t('wordAPlaceholder')}
                className="text-xs"
              />
              <Input
                type="text"
                value={newWordB}
                onChange={(e) => setNewWordB(e.target.value)}
                placeholder={t('wordBPlaceholder')}
                className="text-xs"
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!newWordA.trim() || !newWordB.trim()}
                aria-label={t('addPairBtn')}
                className="px-3"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </form>

            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
              {editingPack.pairs.map((pair) => (
                <Card
                  key={pair.id}
                  variant="inset"
                  padding="none"
                  className="flex items-center justify-between px-3 py-2 text-xs"
                >
                  <span className="font-medium truncate">
                    {pair.wordA}{' '}
                    <span className="text-slate-400 mx-1">↔</span>{' '}
                    {pair.wordB}
                  </span>
                  <IconButton
                    variant="danger"
                    size="sm"
                    onClick={() => handleRemovePairInEditor(pair.id)}
                    aria-label={t('deleteBtn')}
                    className="w-7 h-7"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </IconButton>
                </Card>
              ))}
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={!editName.trim()}
              onClick={handleSaveEditor}
            >
              {t('savePack')} ({editingPack.pairs.length})
            </Button>
          </div>
        )}
      </Modal>

      {/* Export Modal */}
      <Modal
        open={exportingPack !== null}
        onClose={() => setExportingPack(null)}
        title={exportingPack?.name}
        size="sm"
      >
        {exportingPack && (
          <div className="flex flex-col gap-2">
            <Button
              variant="secondary"
              fullWidth
              onClick={() => handleExportJson(exportingPack)}
              leftIcon={<Download className="w-4 h-4" />}
            >
              {t('exportJson')}
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onClick={() => handleExportCsv(exportingPack)}
              leftIcon={<Download className="w-4 h-4" />}
            >
              {t('exportCsv')}
            </Button>
            <Button
              variant={copiedId === exportingPack.id ? 'soft-accent' : 'secondary'}
              fullWidth
              onClick={() => handleCopyText(exportingPack)}
              leftIcon={
                copiedId === exportingPack.id ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )
              }
            >
              {copiedId === exportingPack.id ? t('copied') : t('copyText')}
            </Button>
          </div>
        )}
      </Modal>

      {/* Delete Pack Confirm */}
      <ConfirmDialog
        open={packToDelete !== null}
        onClose={() => setPackToDelete(null)}
        onConfirm={() => {
          if (packToDelete) deleteCustomPack(packToDelete.id);
          setPackToDelete(null);
        }}
        icon={
          <div className="w-14 h-14 rounded-2xl bg-rose-500/15 flex items-center justify-center">
            <Trash2 className="w-7 h-7 text-rose-500" />
          </div>
        }
        title={t('deleteBtn')}
        description={t('deletePackConfirm', { name: packToDelete?.name ?? '' })}
        confirmLabel={t('deleteBtn')}
        cancelLabel={t('cancel')}
        tone="danger"
      />
    </div>
  );
};
