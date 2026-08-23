import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { SectionHeader } from '../../components/common/SectionHeader';
import { ToolRow } from '../../components/common/ToolRow';

interface CreateScreenProps {
  onSelectTool: (toolId: string) => void;
}

export const CreateScreen: React.FC<CreateScreenProps> = ({ onSelectTool }) => {
  return (
    <div>
      <PageHeader title="Create" />

      {/* Section 1: FROM IMAGES */}
      <SectionHeader title="FROM IMAGES" />
      <div className="tool-grid">
        <ToolRow
          icon="image"
          title="JPG to PDF"
          description="Convert JPG image files to PDF"
          onClick={() => onSelectTool('jpg-to-pdf')}
        />
        <ToolRow
          icon="image"
          title="JPEG to PDF"
          description="Convert JPEG image files to PDF"
          onClick={() => onSelectTool('jpeg-to-pdf')}
        />
        <ToolRow
          icon="image"
          title="PNG to PDF"
          description="Convert PNG images with transparency"
          onClick={() => onSelectTool('png-to-pdf')}
        />
        <ToolRow
          icon="image"
          title="WEBP to PDF"
          description="Convert high compression WEBP images"
          onClick={() => onSelectTool('webp-to-pdf')}
        />
        <ToolRow
          icon="image"
          title="HEIC to PDF"
          description="Convert Apple HEIC photos to PDF"
          onClick={() => onSelectTool('heic-to-pdf')}
        />
        <ToolRow
          icon="image"
          title="HEIF to PDF"
          description="Convert HEIF high efficiency images"
          onClick={() => onSelectTool('heif-to-pdf')}
        />
        <ToolRow
          icon="images"
          title="Images to PDF"
          description="Batch convert multiple mixed images"
          onClick={() => onSelectTool('images-to-pdf')}
        />
      </div>

      {/* Section 2: FROM TEXT */}
      <SectionHeader title="FROM TEXT" />
      <div className="tool-grid">
        <ToolRow
          icon="text"
          title="Text to PDF"
          description="Create PDF documents from plain text or notes"
          onClick={() => onSelectTool('text-to-pdf')}
        />
      </div>

      {/* Section 3: OTHER & SCAN */}
      <SectionHeader title="OTHER & SCAN" />
      <div className="tool-grid">
        <ToolRow
          icon="blank"
          title="Blank PDF"
          description="Create blank PDF canvas pages"
          onClick={() => onSelectTool('blank-pdf')}
        />
        <ToolRow
          icon="scan"
          title="Scan Document"
          description="Capture and convert paper documents"
          onClick={() => onSelectTool('scan')}
        />
      </div>
    </div>
  );
};
