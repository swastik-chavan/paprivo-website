import React, { useState } from 'react';
import { NavTab, BottomNav } from './components/layout/BottomNav';
import { DesktopHeader } from './components/layout/DesktopHeader';
import { HomeScreen } from './features/home/HomeScreen';
import { CreateScreen } from './features/create/CreateScreen';
import { SettingsScreen } from './features/settings/SettingsScreen';

// Tools
import { MergePdfTool } from './features/tools/MergePdfTool';
import { SplitPdfTool } from './features/tools/SplitPdfTool';
import { CompressPdfTool } from './features/tools/CompressPdfTool';
import { ExtractPagesTool } from './features/tools/ExtractPagesTool';
import { DeletePagesTool } from './features/tools/DeletePagesTool';
import { ReorderPagesTool } from './features/tools/ReorderPagesTool';
import { RotatePdfTool } from './features/tools/RotatePdfTool';
import { PdfToImagesTool } from './features/tools/PdfToImagesTool';
import { PdfViewerTool } from './features/tools/PdfViewerTool';
import { ScanDocumentTool } from './features/tools/ScanDocumentTool';
import { ImageToPdfTool } from './features/tools/ImageToPdfTool';
import { TextToPdfTool } from './features/tools/TextToPdfTool';
import { BlankPdfTool } from './features/tools/BlankPdfTool';

// Settings Subpages
import { AppearanceSubpage } from './features/settings/AppearanceSubpage';
import { AnimationsSubpage } from './features/settings/AnimationsSubpage';
import { PdfSettingsSubpage } from './features/settings/PdfSettingsSubpage';
import { PdfReaderSubpage } from './features/settings/PdfReaderSubpage';
import { ScannerSubpage } from './features/settings/ScannerSubpage';
import { PrivacySubpage } from './features/settings/PrivacySubpage';
import { AboutSubpage } from './features/settings/AboutSubpage';

import { useSettings } from './store/settingsStore';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [activeSubpage, setActiveSubpage] = useState<string | null>(null);
  const [viewerFile, setViewerFile] = useState<File | Blob | null>(null);

  // Initialize theme and settings
  const { settings } = useSettings();

  const handleTabChange = (tab: NavTab) => {
    setActiveTab(tab);
    setActiveTool(null);
    setActiveSubpage(null);
  };

  const openViewerWithFile = (fileOrBlob: File | Blob) => {
    setViewerFile(fileOrBlob);
    setActiveTool('viewer');
  };

  const handleBackToMain = () => {
    setActiveTool(null);
    setActiveSubpage(null);
    setViewerFile(null);
  };

  const renderActiveTool = () => {
    switch (activeTool) {
      case 'merge':
        return <MergePdfTool onBack={handleBackToMain} onOpenViewer={openViewerWithFile} />;
      case 'split':
        return <SplitPdfTool onBack={handleBackToMain} onOpenViewer={openViewerWithFile} />;
      case 'compress':
        return <CompressPdfTool onBack={handleBackToMain} onOpenViewer={openViewerWithFile} />;
      case 'extract':
        return <ExtractPagesTool onBack={handleBackToMain} onOpenViewer={openViewerWithFile} />;
      case 'delete':
        return <DeletePagesTool onBack={handleBackToMain} onOpenViewer={openViewerWithFile} />;
      case 'reorder':
        return <ReorderPagesTool onBack={handleBackToMain} onOpenViewer={openViewerWithFile} />;
      case 'rotate':
        return <RotatePdfTool onBack={handleBackToMain} onOpenViewer={openViewerWithFile} />;
      case 'pdf-to-images':
        return <PdfToImagesTool onBack={handleBackToMain} />;
      case 'viewer':
        return <PdfViewerTool onBack={handleBackToMain} initialFile={viewerFile} />;
      case 'scan':
        return <ScanDocumentTool onBack={handleBackToMain} onOpenViewer={openViewerWithFile} />;
      case 'jpg-to-pdf':
        return (
          <ImageToPdfTool
            toolTitle="JPG to PDF"
            accept=".jpg,.jpeg,image/jpeg"
            onBack={handleBackToMain}
            onOpenViewer={openViewerWithFile}
          />
        );
      case 'jpeg-to-pdf':
        return (
          <ImageToPdfTool
            toolTitle="JPEG to PDF"
            accept=".jpeg,.jpg,image/jpeg"
            onBack={handleBackToMain}
            onOpenViewer={openViewerWithFile}
          />
        );
      case 'png-to-pdf':
        return (
          <ImageToPdfTool
            toolTitle="PNG to PDF"
            accept=".png,image/png"
            onBack={handleBackToMain}
            onOpenViewer={openViewerWithFile}
          />
        );
      case 'webp-to-pdf':
        return (
          <ImageToPdfTool
            toolTitle="WEBP to PDF"
            accept=".webp,image/webp"
            onBack={handleBackToMain}
            onOpenViewer={openViewerWithFile}
          />
        );
      case 'heic-to-pdf':
        return (
          <ImageToPdfTool
            toolTitle="HEIC to PDF"
            accept=".heic,image/heic"
            onBack={handleBackToMain}
            onOpenViewer={openViewerWithFile}
          />
        );
      case 'heif-to-pdf':
        return (
          <ImageToPdfTool
            toolTitle="HEIF to PDF"
            accept=".heif,image/heif"
            onBack={handleBackToMain}
            onOpenViewer={openViewerWithFile}
          />
        );
      case 'images-to-pdf':
        return (
          <ImageToPdfTool
            toolTitle="Images to PDF"
            accept="image/*,.heic,.heif"
            onBack={handleBackToMain}
            onOpenViewer={openViewerWithFile}
          />
        );
      case 'text-to-pdf':
        return <TextToPdfTool onBack={handleBackToMain} onOpenViewer={openViewerWithFile} />;
      case 'blank-pdf':
        return <BlankPdfTool onBack={handleBackToMain} onOpenViewer={openViewerWithFile} />;
      default:
        return null;
    }
  };

  const renderActiveSubpage = () => {
    switch (activeSubpage) {
      case 'appearance':
        return <AppearanceSubpage onBack={handleBackToMain} />;
      case 'animations':
        return <AnimationsSubpage onBack={handleBackToMain} />;
      case 'pdf-settings':
        return <PdfSettingsSubpage onBack={handleBackToMain} />;
      case 'pdf-reader':
        return <PdfReaderSubpage onBack={handleBackToMain} />;
      case 'scanner':
        return <ScannerSubpage onBack={handleBackToMain} />;
      case 'privacy':
        return <PrivacySubpage onBack={handleBackToMain} />;
      case 'about':
        return <AboutSubpage onBack={handleBackToMain} />;
      default:
        return null;
    }
  };

  const renderMainContent = () => {
    if (activeTool) {
      return renderActiveTool();
    }
    if (activeSubpage) {
      return renderActiveSubpage();
    }

    switch (activeTab) {
      case 'home':
        return <HomeScreen onSelectTool={(tool) => setActiveTool(tool)} />;
      case 'create':
        return <CreateScreen onSelectTool={(tool) => setActiveTool(tool)} />;
      case 'settings':
        return <SettingsScreen onSelectSubpage={(subpage) => setActiveSubpage(subpage)} />;
      default:
        return <HomeScreen onSelectTool={(tool) => setActiveTool(tool)} />;
    }
  };

  return (
    <div className="app-container">
      {/* Desktop Header Navigation */}
      <DesktopHeader activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Main Content Area */}
      <main className="main-content">
        {renderMainContent()}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
};
