import { useState, useRef } from "react";
import { UploadCloud, FileText, X, AlertCircle, CheckCircle2 } from "lucide-react";
import axiosInstance from "../api/axios";

const FileUpload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setError(null);
    setResult(null);
    if (e.dataTransfer.files[0]) validateAndSet(e.dataTransfer.files[0]);
  };

  const validateAndSet = (f) => {
    const ext = f.name.split(".").pop().toLowerCase();
    if (ext !== "csv") {
      setError("Only CSV files are supported.");
      return;
    }
    if (f.size > 50 * 1024 * 1024) {
      setError("File must be under 50 MB.");
      return;
    }
    setFile(f);
    setError(null);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("statement", file);

    try {
      const res = await axiosInstance.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 300000,
        onUploadProgress: (e) => {
          if (e.total) setProgress(Math.round((e.loaded * 100) / e.total));
        },
      });

      setResult(res.data);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      if (onUploadSuccess) onUploadSuccess(res.data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Upload failed. Please try again."
      );
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const formatSize = (b) =>
    b < 1024
      ? `${b} B`
      : b < 1048576
      ? `${(b / 1024).toFixed(1)} KB`
      : `${(b / 1048576).toFixed(1)} MB`;

  return (
    <div className="space-y-3">
      {/* Drop Zone */}
      <div
        id="file-drop-zone"
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`rounded-lg border border-dashed px-6 py-12 text-center transition-colors ${
          dragActive
            ? "border-[#0F172A] bg-[#F4F4F5]"
            : "border-[#D4D4D8] bg-[#FFFFFF] hover:border-[#A1A1AA]"
        } ${uploading ? "cursor-default" : "cursor-pointer"}`}
      >
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA]">
          <UploadCloud size={18} strokeWidth={1.75} className="text-[#71717A]" />
        </div>
        <p className="text-sm font-medium text-[#09090B]">
          {dragActive ? "Drop your file here" : "Drag and drop your CSV statement"}
        </p>
        <p className="mt-1 text-xs text-[#71717A]">
          Or click to browse. CSV format, up to 50 MB.
        </p>
        <input
          ref={inputRef}
          id="file-input"
          type="file"
          accept=".csv"
          onChange={(e) => {
            if (e.target.files[0]) validateAndSet(e.target.files[0]);
          }}
          className="hidden"
        />
      </div>

      {/* Selected File */}
      {file && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA]">
              <FileText size={16} strokeWidth={1.75} className="text-[#71717A]" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-[#09090B]">{file.name}</p>
              <p className="text-[11px] tabular-nums text-[#71717A]">
                {formatSize(file.size)}
              </p>
            </div>
          </div>
          {!uploading && (
            <button
              type="button"
              onClick={() => setFile(null)}
              aria-label="Remove file"
              className="rounded-lg p-1 text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
            >
              <X size={16} strokeWidth={1.75} />
            </button>
          )}
        </div>
      )}

      {/* Upload Button */}
      {file && (
        <button
          id="upload-btn"
          type="button"
          onClick={handleUpload}
          disabled={uploading}
          className="w-full rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? `Uploading and analyzing (${progress}%)...` : "Upload and analyze"}
        </button>
      )}

      {/* Progress Bar */}
      {uploading && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7]">
          <div
            className="h-full bg-[#0F172A] transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#DC2626]">
          <AlertCircle size={15} strokeWidth={1.75} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="flex items-start gap-2.5 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-3 text-xs text-[#059669]">
          <CheckCircle2 size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-[#09090B]">Statement processed</p>
            <p className="mt-0.5 tabular-nums text-[#71717A]">
              Imported {result.totalProcessed} transactions. Redirecting to overview...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
