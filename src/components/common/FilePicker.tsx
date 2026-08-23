import React, { useRef, useState } from 'react';
import { UploadCloud, Plus } from 'lucide-react';
import { triggerHaptic } from '../../store/settingsStore';

interface FilePickerProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  isCompact?: boolean;
}

export const FilePicker: React.FC<FilePickerProps> = ({
  onFilesSelected,
  accept = 'application/pdf',
  multiple = false,
  title = 'Select PDF files',
  subtitle = 'or drag and drop files here',
  buttonLabel = 'Browse Files',
  isCompact = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      triggerHaptic();
      onFilesSelected(multiple ? files : [files[0]]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      triggerHaptic();
      onFilesSelected(multiple ? files : [files[0]]);
      e.target.value = ''; // Reset input to allow re-selecting same file
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  if (isCompact) {
    return (
      <div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <button className="btn-secondary" onClick={handleClick} type="button">
          <Plus size={18} />
          {buttonLabel}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`file-dropzone ${isDragging ? 'dragging' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      role="button"
      tabIndex={0}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <div className="file-dropzone-icon">
        <UploadCloud size={24} strokeWidth={2} />
      </div>
      <div className="file-dropzone-title">{title}</div>
      <div className="file-dropzone-subtitle">{subtitle}</div>
    </div>
  );
};
