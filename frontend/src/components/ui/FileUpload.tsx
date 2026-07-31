import React, { useCallback, useState } from 'react';
import { FileText } from 'lucide-react';

interface FileUploadProps {
  onFileLoaded: (emails: string[]) => void;
  accept?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFileLoaded,
  accept = '.csv,.txt',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [emailCount, setEmailCount] = useState(0);

  const parseEmails = (text: string): string[] => {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const matches = text.match(emailRegex) || [];
    return [...new Set(matches)];
  };

  const handleFile = useCallback(
    (file: File) => {
      setFileName(file.name);

      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const emails = parseEmails(text);
        setEmailCount(emails.length);
        onFileLoaded(emails);
      };
      reader.readAsText(file);
    },
    [onFileLoaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div>
      <label className="block text-xs font-semibold text-[#c7c4d7] uppercase tracking-wider mb-2">
        Upload Lead List (CSV / TXT)
      </label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 cursor-pointer bg-black/20 ${
          isDragging
            ? 'border-[#c0c1ff] bg-[#c0c1ff]/10 scale-[1.01]'
            : 'border-white/20 hover:border-[#c0c1ff] hover:bg-white/5'
        }`}
      >
        <input
          type="file"
          accept={accept}
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />

        {fileName ? (
          <div className="flex items-center justify-center gap-3">
            <FileText size={24} className="text-[#c0c1ff]" />
            <div className="text-left">
              <p className="text-sm font-semibold text-white">{fileName}</p>
              <p className="text-xs text-[#4cd7f6] font-medium">
                {emailCount} email address{emailCount !== 1 ? 'es' : ''} detected
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-1">
              <span className="material-symbols-outlined text-2xl text-[#c0c1ff]">
                upload_file
              </span>
            </div>
            <p className="text-sm font-medium text-white">
              Drag and drop your CSV/TXT file here, or{' '}
              <span className="text-[#c0c1ff] underline">browse</span>
            </p>
            <p className="text-xs text-[#908fa0]">Supports .csv and .txt lead lists</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUpload;
