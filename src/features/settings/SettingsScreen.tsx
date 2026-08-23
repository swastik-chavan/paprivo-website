import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { SectionHeader } from '../../components/common/SectionHeader';
import { ToolRow } from '../../components/common/ToolRow';
import { ToolIcon, IconType } from '../../components/common/ToolIcon';
import { ChevronRight } from 'lucide-react';
import { triggerHaptic } from '../../store/settingsStore';

// Subpages for Desktop Detail Panel
import { AppearanceSubpage } from './AppearanceSubpage';
import { AnimationsSubpage } from './AnimationsSubpage';
import { PdfSettingsSubpage } from './PdfSettingsSubpage';
import { PdfReaderSubpage } from './PdfReaderSubpage';
import { ScannerSubpage } from './ScannerSubpage';
import { PrivacySubpage } from './PrivacySubpage';
import { AboutSubpage } from './AboutSubpage';

interface SettingsScreenProps {
  onSelectSubpage: (subpageId: string) => void;
  selectedSubpage?: string | null;
}

interface SettingCategory {
  id: string;
  icon: IconType;
  title: string;
  description: string;
  section: string;
}

const SETTINGS_CATEGORIES: SettingCategory[] = [
  { id: 'appearance', icon: 'appearance', title: 'Appearance', description: 'Theme and interface customization', section: 'APPEARANCE' },
  { id: 'animations', icon: 'animations', title: 'Animations', description: 'Control animations and transitions', section: 'APPEARANCE' },
  { id: 'pdf-settings', icon: 'pdf-settings', title: 'PDF Settings', description: 'Default PDF creation preferences', section: 'PDF' },
  { id: 'pdf-reader', icon: 'reader', title: 'PDF Reader', description: 'Reading preferences', section: 'PDF' },
  { id: 'scanner', icon: 'scan', title: 'Scanner', description: 'Scanning preferences', section: 'SCANNER' },
  { id: 'privacy', icon: 'privacy', title: 'Privacy', description: 'Privacy and local data controls', section: 'PRIVACY' },
  { id: 'about', icon: 'about', title: 'About', description: 'App information and developer', section: 'ABOUT' },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onSelectSubpage,
  selectedSubpage: externalSelected,
}) => {
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 900 : false
  );
  const [activeDesktopCategory, setActiveDesktopCategory] = useState<string>(
    externalSelected || 'appearance'
  );

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 900);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderDetailPanel = () => {
    switch (activeDesktopCategory) {
      case 'appearance':
        return <AppearanceSubpage onBack={() => {}} />;
      case 'animations':
        return <AnimationsSubpage onBack={() => {}} />;
      case 'pdf-settings':
        return <PdfSettingsSubpage onBack={() => {}} />;
      case 'pdf-reader':
        return <PdfReaderSubpage onBack={() => {}} />;
      case 'scanner':
        return <ScannerSubpage onBack={() => {}} />;
      case 'privacy':
        return <PrivacySubpage onBack={() => {}} />;
      case 'about':
        return <AboutSubpage onBack={() => {}} />;
      default:
        return <AppearanceSubpage onBack={() => {}} />;
    }
  };

  // Mobile Layout
  if (!isDesktop) {
    return (
      <div>
        <PageHeader title="Settings" />

        {/* Section 1: APPEARANCE */}
        <SectionHeader title="APPEARANCE" />
        <div className="tool-list">
          <ToolRow
            icon="appearance"
            title="Appearance"
            description="Theme and interface customization"
            onClick={() => onSelectSubpage('appearance')}
          />
          <ToolRow
            icon="animations"
            title="Animations"
            description="Control animations and transitions"
            onClick={() => onSelectSubpage('animations')}
          />
        </div>

        {/* Section 2: PDF */}
        <SectionHeader title="PDF" />
        <div className="tool-list">
          <ToolRow
            icon="pdf-settings"
            title="PDF Settings"
            description="Default PDF creation preferences"
            onClick={() => onSelectSubpage('pdf-settings')}
          />
          <ToolRow
            icon="reader"
            title="PDF Reader"
            description="Reading preferences"
            onClick={() => onSelectSubpage('pdf-reader')}
          />
        </div>

        {/* Section 3: SCANNER */}
        <SectionHeader title="SCANNER" />
        <div className="tool-list">
          <ToolRow
            icon="scan"
            title="Scanner"
            description="Scanning preferences"
            onClick={() => onSelectSubpage('scanner')}
          />
        </div>

        {/* Section 4: PRIVACY */}
        <SectionHeader title="PRIVACY" />
        <div className="tool-list">
          <ToolRow
            icon="privacy"
            title="Privacy"
            description="Privacy and local data controls"
            onClick={() => onSelectSubpage('privacy')}
          />
        </div>

        {/* Section 5: ABOUT */}
        <SectionHeader title="ABOUT" />
        <div className="tool-list">
          <ToolRow
            icon="about"
            title="About"
            description="App information and developer"
            onClick={() => onSelectSubpage('about')}
          />
        </div>
      </div>
    );
  }

  // Desktop Master-Detail Layout
  return (
    <div>
      <PageHeader title="Settings" subtitle="Preferences, theme customization, and privacy" />

      <div className="settings-desktop-split" style={{ marginTop: 16 }}>
        {/* Left Navigation Sidebar */}
        <div className="settings-nav-sidebar">
          {SETTINGS_CATEGORIES.map((cat, idx) => {
            const isActive = activeDesktopCategory === cat.id;
            const prev = SETTINGS_CATEGORIES[idx - 1];
            const isNewSection = !prev || prev.section !== cat.section;

            return (
              <React.Fragment key={cat.id}>
                {isNewSection && (
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: 0.8,
                      color: 'var(--text-secondary)',
                      textTransform: 'uppercase',
                      padding: '12px 16px 6px 16px',
                    }}
                  >
                    {cat.section}
                  </div>
                )}
                <button
                  className={`settings-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    triggerHaptic();
                    setActiveDesktopCategory(cat.id);
                  }}
                  type="button"
                >
                  <ToolIcon type={cat.icon} />
                  <div className="tool-text-container" style={{ marginLeft: 4 }}>
                    <div className="tool-title" style={{ fontSize: 14 }}>{cat.title}</div>
                    <div className="tool-description" style={{ fontSize: 12 }}>{cat.description}</div>
                  </div>
                  <ChevronRight
                    size={15}
                    style={{
                      marginLeft: 8,
                      color: isActive ? 'var(--text-primary)' : 'var(--text-tertiary)',
                    }}
                  />
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Right Detail Panel */}
        <div className="settings-detail-panel">
          {renderDetailPanel()}
        </div>
      </div>
    </div>
  );
};
