import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { SectionHeader } from '../../components/common/SectionHeader';
import { ToolRow } from '../../components/common/ToolRow';
import { IconType } from '../../components/common/ToolIcon';

interface HomeScreenProps {
  onSelectTool: (toolId: string) => void;
}

interface ToolItem {
  id: string;
  icon: IconType;
  title: string;
  description: string;
  isPrimary?: boolean;
}

const MOBILE_TOOLS: ToolItem[] = [
  { id: 'viewer', icon: 'viewer', title: 'Open PDF', description: 'Open and read PDF documents', isPrimary: true },
  { id: 'merge', icon: 'merge', title: 'Merge PDF', description: 'Combine multiple PDF files' },
  { id: 'split', icon: 'split', title: 'Split PDF', description: 'Split a PDF into separate files' },
  { id: 'compress', icon: 'compress', title: 'Compress PDF', description: 'Reduce PDF file size' },
  { id: 'extract', icon: 'extract', title: 'Extract Pages', description: 'Extract selected pages' },
  { id: 'delete', icon: 'delete', title: 'Delete Pages', description: 'Remove pages from a PDF' },
  { id: 'reorder', icon: 'reorder', title: 'Reorder Pages', description: 'Rearrange PDF pages' },
  { id: 'rotate', icon: 'rotate', title: 'Rotate PDF', description: 'Rotate PDF pages' },
  { id: 'pdf-to-images', icon: 'pdf-to-images', title: 'PDF to Images', description: 'Convert PDF pages into images' },
  { id: 'scan', icon: 'scan', title: 'Scan Document', description: 'Scan documents into PDF' },
];

const DESKTOP_TOOLS: ToolItem[] = [
  { id: 'viewer', icon: 'viewer', title: 'Open PDF', description: 'Open, read, and print PDF documents' },
  { id: 'merge', icon: 'merge', title: 'Merge PDF', description: 'Combine multiple PDF files' },
  { id: 'split', icon: 'split', title: 'Split PDF', description: 'Split a PDF into separate files' },
  { id: 'compress', icon: 'compress', title: 'Compress PDF', description: 'Reduce PDF file size' },
  { id: 'extract', icon: 'extract', title: 'Extract Pages', description: 'Extract selected pages' },
  { id: 'delete', icon: 'delete', title: 'Delete Pages', description: 'Remove pages from a PDF' },
  { id: 'reorder', icon: 'reorder', title: 'Reorder Pages', description: 'Rearrange PDF pages' },
  { id: 'rotate', icon: 'rotate', title: 'Rotate PDF', description: 'Rotate PDF pages' },
  { id: 'pdf-to-images', icon: 'pdf-to-images', title: 'PDF to Images', description: 'Convert PDF pages into images' },
  { id: 'scan', icon: 'scan', title: 'Scan Document', description: 'Capture and convert paper documents' },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({ onSelectTool }) => {
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 768 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toolsToDisplay = isDesktop ? DESKTOP_TOOLS : MOBILE_TOOLS;

  return (
    <div>
      <PageHeader
        title="Paprivo"
        subtitle={isDesktop ? 'Fast, 100% private in-browser PDF utilities' : undefined}
      />

      <SectionHeader title="PDF TOOLS" />

      <div className="tool-grid">
        {toolsToDisplay.map((tool) => (
          <ToolRow
            key={tool.id}
            icon={tool.icon}
            title={tool.title}
            description={tool.description}
            isPrimary={tool.isPrimary && !isDesktop}
            onClick={() => onSelectTool(tool.id)}
          />
        ))}
      </div>
    </div>
  );
};
