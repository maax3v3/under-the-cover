import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Eye,
  Info,
  Mic,
  Moon,
  Play,
  Plus,
  Settings,
  Shield,
  Sun,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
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
  Overline,
  SectionHeader,
  SegmentedControl,
  Select,
  Stepper,
  Switch,
  Textarea,
} from '../ui';

interface UiShowcaseProps {
  onBackToApp: () => void;
}

export const UiShowcase: React.FC<UiShowcaseProps> = ({ onBackToApp }) => {
  const { settings, setTheme } = useApp();

  // Interactive demo states
  const [switchA, setSwitchA] = useState(true);
  const [switchB, setSwitchB] = useState(false);
  const [stepUndercover, setStepUndercover] = useState(1);
  const [stepMrWhite, setStepMrWhite] = useState(1);
  const [segMode, setSegMode] = useState<'auto' | 'custom'>('auto');
  const [segFilter, setSegFilter] = useState<'all' | 'en' | 'fr'>('all');
  const [demoChips, setDemoChips] = useState([
    { id: '1', name: 'Alice', emoji: '🕵️', color: '#f59e0b', score: 12, selected: true },
    { id: '2', name: 'Maxime', emoji: '🦊', color: '#06b6d4', score: 4, selected: true },
    { id: '3', name: 'Chloé', emoji: '🦉', color: '#ec4899', score: 0, selected: true },
    { id: '4', name: 'Jean-Baptiste', emoji: '🐺', color: '#10b981', score: 0, selected: false },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showMultiConfirm, setShowMultiConfirm] = useState(false);
  const [lastAction, setLastAction] = useState<string>('Interact with any control to test feedback');

  const toggleChip = (id: string) => {
    setDemoChips((prev) =>
      prev.map((c) => (c.id === id ? { ...c, selected: !c.selected } : c)),
    );
  };

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <IconButton variant="subtle" size="sm" onClick={onBackToApp} aria-label="Back to app">
              <ArrowLeft className="w-4 h-4" />
            </IconButton>
            <div className="min-w-0">
              <h1 className="font-bold text-sm sm:text-base leading-none truncate">
                UI & Interaction System
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                Under-The-Cover · Atomic Primitives
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge tone="accent" size="xs">
              /ui
            </Badge>
            <IconButton
              variant="subtle"
              size="sm"
              onClick={() => setTheme(settings.theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </IconButton>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-8">
        {/* Live Interaction Readout */}
        <Banner tone="info" icon={<Info className="w-4 h-4" />}>
          <span className="font-semibold">Live test bar:</span> {lastAction}
        </Banner>

        {/* ==================== 1. TOKENS & COLOR SEMANTICS ==================== */}
        <section className="space-y-3">
          <Overline>01 · Foundations - Colors & Role Semantics</Overline>
          <Card>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Canvas', cls: 'bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700' },
                { label: 'Card Surface', cls: 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700' },
                { label: 'Inset Surface', cls: 'bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800' },
                { label: 'Primary Accent', cls: 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950' },
                { label: 'Civilian', cls: 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300' },
                { label: 'Undercover', cls: 'bg-amber-500/20 border border-amber-500/40 text-amber-700 dark:text-amber-300' },
                { label: 'Mr. White', cls: 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-700 dark:text-cyan-300' },
                { label: 'Destructive', cls: 'bg-rose-500 text-white' },
              ].map((swatch) => (
                <div
                  key={swatch.label}
                  className={`rounded-xl p-3 text-xs font-semibold text-center ${swatch.cls}`}
                >
                  {swatch.label}
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* ==================== 2. TYPOGRAPHY ==================== */}
        <section className="space-y-3">
          <Overline>02 · Foundations - Typography Scale</Overline>
          <Card className="space-y-3">
            <div>
              <Overline>Hero Secret Word (3xl–4xl / Black)</Overline>
              <p className="text-3xl font-black tracking-tight mt-0.5">Croissant</p>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
              <Overline>Page Title (lg–xl / Bold)</Overline>
              <p className="text-lg font-bold tracking-tight mt-0.5">Discussion & Vote</p>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
              <Overline>Section Title (base / Semibold)</Overline>
              <p className="text-base font-semibold mt-0.5">Players & Roles</p>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
              <Overline>Body & Caption</Overline>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Standard body copy used for descriptions and modal text.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Caption / metadata text · 105 / 105 unplayed pairs
              </p>
            </div>
          </Card>
        </section>

        {/* ==================== 3. BUTTONS ==================== */}
        <section className="space-y-3">
          <Overline>03 · Atoms - Buttons & Icon Buttons</Overline>
          <Card className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500">Variants (md)</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" leftIcon={<Play className="w-4 h-4 fill-current" />} onClick={() => setLastAction('Clicked Primary Button')}>
                  Primary
                </Button>
                <Button variant="secondary" onClick={() => setLastAction('Clicked Secondary Button')}>
                  Secondary
                </Button>
                <Button variant="soft-accent" leftIcon={<Upload className="w-4 h-4" />} onClick={() => setLastAction('Clicked Soft Accent')}>
                  Soft Accent
                </Button>
                <Button variant="ghost" onClick={() => setLastAction('Clicked Ghost Button')}>
                  Ghost
                </Button>
                <Button variant="soft-danger" onClick={() => setLastAction('Clicked Soft Danger')}>
                  Soft Danger
                </Button>
                <Button variant="danger" leftIcon={<Trash2 className="w-4 h-4" />} onClick={() => setLastAction('Clicked Danger Button')}>
                  Danger
                </Button>
                <Button variant="primary" disabled>
                  Disabled
                </Button>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
              <p className="text-xs font-semibold text-slate-500">Sizes (sm / md / lg)</p>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="secondary">
                  Small (32px)
                </Button>
                <Button size="md" variant="primary">
                  Medium (40px)
                </Button>
                <Button size="lg" variant="primary" leftIcon={<Play className="w-5 h-5 fill-current" />}>
                  Large CTA (52px)
                </Button>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
              <p className="text-xs font-semibold text-slate-500">Icon Buttons</p>
              <div className="flex items-center gap-2">
                <IconButton variant="subtle" aria-label="Settings" onClick={() => setLastAction('Clicked Subtle IconButton')}>
                  <Settings className="w-4 h-4" />
                </IconButton>
                <IconButton variant="ghost" aria-label="Reveal" onClick={() => setLastAction('Clicked Ghost IconButton')}>
                  <Eye className="w-4 h-4" />
                </IconButton>
                <IconButton variant="danger" aria-label="Delete" onClick={() => setLastAction('Clicked Danger IconButton')}>
                  <Trash2 className="w-4 h-4" />
                </IconButton>
                <IconButton variant="subtle" size="sm" aria-label="Add" onClick={() => setLastAction('Clicked Small IconButton')}>
                  <Plus className="w-4 h-4" />
                </IconButton>
              </div>
            </div>
          </Card>
        </section>

        {/* ==================== 4. BADGES & AVATARS ==================== */}
        <section className="space-y-3">
          <Overline>04 · Atoms - Badges & Avatars</Overline>
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">Neutral</Badge>
              <Badge tone="accent">6 selected</Badge>
              <Badge tone="civilian">Civilian</Badge>
              <Badge tone="undercover">Undercover</Badge>
              <Badge tone="mrwhite">Mr. White</Badge>
              <Badge tone="violet">Built-in</Badge>
              <Badge tone="danger">Eliminated</Badge>
              <Badge tone="neutral" size="xs">EN</Badge>
              <Badge tone="neutral" size="xs">FR</Badge>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
              <Avatar emoji="🕵️" color="#f59e0b" size="xs" />
              <Avatar emoji="🦊" color="#06b6d4" size="sm" />
              <Avatar emoji="🦉" color="#ec4899" size="md" />
              <Avatar emoji="🐺" color="#10b981" size="lg" />
              <Avatar emoji="🐼" color="#8b5cf6" size="md" muted />
            </div>
          </Card>
        </section>

        {/* ==================== 5. FORM CONTROLS ==================== */}
        <section className="space-y-3">
          <Overline>05 · Atoms - Form Controls, Switches & Steppers</Overline>
          <Card className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input placeholder="Standard text input..." />
              <Select defaultValue="en">
                <option value="en">English (EN)</option>
                <option value="fr">Français (FR)</option>
              </Select>
            </div>
            <Textarea rows={2} placeholder="Multi-line textarea (e.g. paste word pairs)..." />

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800 pt-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Switch checked={switchA} onChange={setSwitchA} aria-label="Toggle A" />
                  <span className="text-xs font-medium">{switchA ? 'On' : 'Off'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={switchB} onChange={setSwitchB} aria-label="Toggle B" />
                  <span className="text-xs font-medium">{switchB ? 'On' : 'Off'}</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Stepper
                  tone="undercover"
                  value={stepUndercover}
                  onDecrement={() => setStepUndercover((n) => Math.max(0, n - 1))}
                  onIncrement={() => setStepUndercover((n) => Math.min(5, n + 1))}
                  disableDecrement={stepUndercover <= 0}
                  disableIncrement={stepUndercover >= 5}
                />
                <Stepper
                  tone="mrwhite"
                  value={stepMrWhite}
                  onDecrement={() => setStepMrWhite((n) => Math.max(0, n - 1))}
                  onIncrement={() => setStepMrWhite((n) => Math.min(5, n + 1))}
                  disableDecrement={stepMrWhite <= 0}
                  disableIncrement={stepMrWhite >= 5}
                />
              </div>
            </div>
          </Card>
        </section>

        {/* ==================== 6. SEGMENTED CONTROLS & CHIPS ==================== */}
        <section className="space-y-3">
          <Overline>06 · Molecules - Segmented Controls & Selectable Chips</Overline>
          <Card className="space-y-4">
            <SectionHeader
              icon={<Users className="w-4.5 h-4.5 text-amber-500" />}
              title="Interactive Chips"
              badge={<Badge tone="accent">{demoChips.filter((c) => c.selected).length} selected</Badge>}
              action={
                <SegmentedControl
                  size="sm"
                  value={segMode}
                  onChange={setSegMode}
                  options={[
                    { value: 'auto', label: 'Auto' },
                    { value: 'custom', label: 'Custom' },
                  ]}
                />
              }
            />

            <SegmentedControl
              fullWidth
              value={segFilter}
              onChange={setSegFilter}
              options={[
                { value: 'all', label: 'All' },
                { value: 'en', label: 'English' },
                { value: 'fr', label: 'Français' },
              ]}
            />

            <div className="flex flex-wrap gap-2">
              {demoChips.map((chip) => (
                <Chip
                  key={chip.id}
                  label={chip.name}
                  avatar={{ emoji: chip.emoji, color: chip.color }}
                  meta={chip.score > 0 ? chip.score : undefined}
                  selected={chip.selected}
                  onToggle={() => {
                    toggleChip(chip.id);
                    setLastAction(`Toggled ${chip.name}`);
                  }}
                  onDismiss={() => setLastAction(`Requested delete for ${chip.name}`)}
                  dismissLabel={`Remove ${chip.name}`}
                />
              ))}
            </div>
          </Card>
        </section>

        {/* ==================== 7. CARDS, BANNERS & EMPTY STATES ==================== */}
        <section className="space-y-3">
          <Overline>07 · Molecules - Cards, Banners & Empty States</Overline>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Card variant="default" padding="sm">
              <Overline>Default Card</Overline>
              <p className="text-sm font-medium mt-1">Primary content container</p>
            </Card>
            <Card variant="inset" padding="sm">
              <Overline>Inset Card</Overline>
              <p className="text-sm font-medium mt-1">Nested list / preview block</p>
            </Card>
            <Card variant="accent" padding="sm">
              <Overline>Accent Card</Overline>
              <p className="text-sm font-medium mt-1">Highlighted callout / winner</p>
            </Card>
            <Card variant="dashed" padding="sm">
              <Overline>Dashed Card</Overline>
              <p className="text-sm font-medium mt-1">Dropzone / pass-phone prompt</p>
            </Card>
          </div>

          <div className="space-y-2">
            <Banner tone="accent" icon={<Mic className="w-4 h-4 text-amber-500" />} title="Starts speaking first">
              🦊 Maxime
            </Banner>
            <Banner tone="success" icon={<CheckCircle2 className="w-4 h-4" />}>
              Imported 25 word pairs successfully!
            </Banner>
            <Banner tone="warning" icon={<AlertCircle className="w-4 h-4" />}>
              Select at least 3 players to start a round.
            </Banner>
          </div>

          <EmptyState
            icon={<Award className="w-5 h-5" />}
            title="No scores yet"
            description="Play your first round to see session rankings and all-time stats."
            action={<Button size="sm" variant="secondary">Start Playing</Button>}
          />
        </section>

        {/* ==================== 8. MODALS & CONFIRMATION PATTERNS ==================== */}
        <section className="space-y-3">
          <Overline>08 · Interactions - Modals & Confirmation Dialogs</Overline>
          <Card>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Standardized overlay patterns: Escape key & backdrop dismiss, Cancel always on the left, primary/destructive action on the right (or stacked full-width for 3+ actions).
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setShowModal(true)}>
                Open Sheet Modal
              </Button>
              <Button variant="soft-danger" onClick={() => setShowConfirm(true)}>
                Open Confirm Dialog
              </Button>
              <Button variant="soft-accent" onClick={() => setShowMultiConfirm(true)}>
                Open Multi-Action Confirm
              </Button>
            </div>
          </Card>
        </section>
      </main>

      {/* Demo Modals */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Sheet Modal Example"
        size="md"
        sheetOnMobile
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Slides from the bottom on mobile (`sheetOnMobile`) and centers on desktop. Press Escape or tap outside to dismiss.
          </p>
          <Input placeholder="Try typing here..." />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setLastAction('Saved Sheet Modal');
                setShowModal(false);
              }}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={() => {
          setLastAction('Confirmed destructive action');
          setShowConfirm(false);
        }}
        icon={<Avatar emoji="🕵️" color="#f59e0b" size="lg" />}
        title="Remove Alice?"
        description="This will remove Alice from the roster and delete their score history."
        confirmLabel="Remove"
        cancelLabel="Cancel"
        tone="danger"
      />

      <ConfirmDialog
        open={showMultiConfirm}
        onClose={() => setShowMultiConfirm(false)}
        onConfirm={() => {
          setLastAction('Confirmed: Remove All');
          setShowMultiConfirm(false);
        }}
        icon={
          <div className="w-14 h-14 rounded-2xl bg-rose-500/15 flex items-center justify-center">
            <Shield className="w-7 h-7 text-rose-500" />
          </div>
        }
        title="Clear roster?"
        description="Deleted players and their score history cannot be recovered."
        extraAction={{
          label: 'Remove unselected (1)',
          onClick: () => {
            setLastAction('Confirmed: Remove Unselected');
            setShowMultiConfirm(false);
          },
        }}
        confirmLabel="Remove all (4)"
        cancelLabel="Cancel"
        tone="danger"
      />
    </div>
  );
};
