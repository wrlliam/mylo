"use client";

import { useRef, useState } from "react";
import { gqlFetch } from "@/lib/graphql/client";
import { motion, AnimatePresence } from "motion/react";
import { Camera, Upload, X } from "lucide-react";

interface PhotoUploadModalProps {
  choreTitle: string;
  onSubmit: (photoUrl: string) => void;
  onClose: () => void;
}

export default function PhotoUploadModal({ choreTitle, onSubmit, onClose }: PhotoUploadModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError("");
  };

  const handleSubmit = async () => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const result = await gqlFetch<{
        createPresignedUpload: { uploadUrl: string; fileUrl: string };
      }>(
        `mutation Upload($filename: String!, $contentType: String!) {
          createPresignedUpload(filename: $filename, contentType: $contentType) {
            uploadUrl fileUrl
          }
        }`,
        { filename: file.name, contentType: file.type }
      );

      const { uploadUrl, fileUrl } = result.createPresignedUpload;
      await fetch(uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      onSubmit(fileUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
      <motion.div
        className="w-full max-w-sm rounded-2xl overflow-hidden"
        style={{ background: "oklch(0.23 0.006 285)", border: "1px solid rgba(255,255,255,0.09)" }}
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: "rgba(255,255,255,0.07)" }}
        >
          <div>
            <p className="text-sm font-medium text-white">Add Photo Proof</p>
            <p className="text-xs text-white/35 mt-0.5 truncate">{choreTitle}</p>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white/70 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Preview / drop zone */}
          <AnimatePresence mode="wait">
            {preview ? (
              <motion.div
                key="preview"
                className="relative rounded-xl overflow-hidden"
                style={{ aspectRatio: "4/3" }}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                <button
                  onClick={() => { setPreview(null); setFile(null); }}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(0,0,0,0.6)" }}
                >
                  <X className="w-3.5 h-3.5 text-white" />
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="picker"
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full rounded-xl flex flex-col items-center justify-center gap-3 py-10 border border-dashed transition-colors"
                style={{ borderColor: "rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.02)" }}
                whileHover={{ borderColor: "rgba(139,92,246,0.4)", background: "rgba(139,92,246,0.04)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Camera className="w-8 h-8 text-white/20" />
                <p className="text-sm text-white/35">Tap to choose a photo</p>
              </motion.button>
            )}
          </AnimatePresence>

          {error && <p className="text-xs text-red-400 text-center">{error}</p>}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              disabled={uploading}
              className="flex-1 h-9 rounded-lg text-sm text-white/50 hover:text-white/80 transition-colors disabled:opacity-40"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
            >
              Cancel
            </button>
            <motion.button
              onClick={handleSubmit}
              disabled={!file || uploading}
              className="flex-1 h-9 rounded-lg text-sm font-medium text-white flex items-center justify-center gap-1.5 disabled:opacity-35 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)" }}
              whileTap={{ scale: 0.98 }}
            >
              {uploading ? (
                "Uploading…"
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  Submit
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
