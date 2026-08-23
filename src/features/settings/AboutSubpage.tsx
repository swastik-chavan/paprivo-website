import React from 'react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { SectionHeader } from '../../components/common/SectionHeader';
import { ToolRow } from '../../components/common/ToolRow';
import { ToolIcon } from '../../components/common/ToolIcon';

interface AboutSubpageProps {
  onBack: () => void;
}

export const AboutSubpage: React.FC<AboutSubpageProps> = ({ onBack }) => {
  return (
    <div>
      <SubpageHeader title="About" onBack={onBack} />

      {/* App Branding Hero */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '24px 20px 20px 20px',
        }}
      >
        <ToolIcon type="paprivo" size="large" />
        <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.4, marginTop: 14, color: 'var(--text-primary)' }}>
          Paprivo
        </h2>
        <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginTop: 4 }}>
          Version 1.0.0
        </p>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
          Developed by Swastik and Abhii
        </p>
      </div>

      {/* Section: LINKS & COMMUNITY */}
      <SectionHeader title="LINKS & COMMUNITY" />
      <div className="tool-list">
        <ToolRow
          icon="github"
          title="GitHub Repository"
          description="Source code, issues, and contributions"
          onClick={() => window.open('https://github.com/swastik-chavan/paprivo-website', '_blank', 'noopener,noreferrer')}
        />
        <ToolRow
          icon="telegram"
          title="Telegram Channel"
          description="Official announcements and discussion"
          onClick={() => window.open('https://t.me/abhiiarchieve', '_blank', 'noopener,noreferrer')}
        />
      </div>
    </div>
  );
};
