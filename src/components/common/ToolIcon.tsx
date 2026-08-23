import React from 'react';
import {
  GitMerge,
  Split,
  Minimize2,
  Scissors,
  Trash2,
  ListFilter,
  RotateCw,
  Image,
  Images,
  Eye,
  ScanLine,
  Type,
  FilePlus,
  Palette,
  Activity,
  Smartphone,
  FileText,
  BookOpen,
  Shield,
  Info,
  ArrowDownToLine,
  History,
  Code2,
  Send,
  List,
} from 'lucide-react';

export type IconType =
  | 'merge'
  | 'split'
  | 'compress'
  | 'extract'
  | 'delete'
  | 'reorder'
  | 'rotate'
  | 'pdf-to-images'
  | 'viewer'
  | 'scan'
  | 'image'
  | 'images'
  | 'text'
  | 'blank'
  | 'appearance'
  | 'animations'
  | 'haptics'
  | 'pdf-settings'
  | 'reader'
  | 'privacy'
  | 'about'
  | 'updates'
  | 'changelog'
  | 'github'
  | 'telegram'
  | 'paprivo';

interface ToolIconProps {
  type: IconType;
  size?: 'normal' | 'large';
  className?: string;
}

export const ToolIcon: React.FC<ToolIconProps> = ({ type, size = 'normal', className = '' }) => {
  const iconSize = size === 'large' ? 36 : 22;
  const strokeWidth = 2;

  const renderIcon = () => {
    switch (type) {
      case 'merge':
        return <GitMerge size={iconSize} strokeWidth={strokeWidth} />;
      case 'split':
        return <Split size={iconSize} strokeWidth={strokeWidth} />;
      case 'compress':
        return <Minimize2 size={iconSize} strokeWidth={strokeWidth} />;
      case 'extract':
        return <Scissors size={iconSize} strokeWidth={strokeWidth} />;
      case 'delete':
        return <Trash2 size={iconSize} strokeWidth={strokeWidth} />;
      case 'reorder':
        return <List size={iconSize} strokeWidth={strokeWidth} />;
      case 'rotate':
        return <RotateCw size={iconSize} strokeWidth={strokeWidth} />;
      case 'pdf-to-images':
        return <Image size={iconSize} strokeWidth={strokeWidth} />;
      case 'viewer':
        return <Eye size={iconSize} strokeWidth={strokeWidth} />;
      case 'scan':
        return <ScanLine size={iconSize} strokeWidth={strokeWidth} />;
      case 'image':
        return <Image size={iconSize} strokeWidth={strokeWidth} />;
      case 'images':
        return <Images size={iconSize} strokeWidth={strokeWidth} />;
      case 'text':
        return <Type size={iconSize} strokeWidth={strokeWidth} />;
      case 'blank':
        return <FilePlus size={iconSize} strokeWidth={strokeWidth} />;
      case 'appearance':
        return <Palette size={iconSize} strokeWidth={strokeWidth} />;
      case 'animations':
        return <Activity size={iconSize} strokeWidth={strokeWidth} />;
      case 'haptics':
        return <Smartphone size={iconSize} strokeWidth={strokeWidth} />;
      case 'pdf-settings':
        return <FileText size={iconSize} strokeWidth={strokeWidth} />;
      case 'reader':
        return <BookOpen size={iconSize} strokeWidth={strokeWidth} />;
      case 'privacy':
        return <Shield size={iconSize} strokeWidth={strokeWidth} />;
      case 'about':
        return <Info size={iconSize} strokeWidth={strokeWidth} />;
      case 'updates':
        return <ArrowDownToLine size={iconSize} strokeWidth={strokeWidth} />;
      case 'changelog':
        return <History size={iconSize} strokeWidth={strokeWidth} />;
      case 'github':
        return <Code2 size={iconSize} strokeWidth={strokeWidth} />;
      case 'telegram':
        return <Send size={iconSize} strokeWidth={strokeWidth} />;
      case 'paprivo':
        return <ListFilter size={iconSize} strokeWidth={strokeWidth} />;
      default:
        return <FileText size={iconSize} strokeWidth={strokeWidth} />;
    }
  };

  return (
    <div className={`tool-icon-box ${size === 'large' ? 'large' : ''} ${className}`}>
      {renderIcon()}
    </div>
  );
};
