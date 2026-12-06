"use client";

import React, { useState, useRef } from "react";
import { Upload, X, Star, Link2, AlertCircle, Camera } from "lucide-react";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Resize and compress a local image file on an HTML canvas for fast mobile/desktop loading.
 */
function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.onload = () => {
      const rawDataUrl = reader.result;
      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        const maxDim = 1100;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputMime =
          file.type === "image/png"
            ? "image/png"
            : file.type === "image/webp"
            ? "image/webp"
            : "image/jpeg";
        resolve(canvas.toDataURL(outputMime, 0.84));
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Upload any newly attached local device photos and return ordered final MongoDB-ready image URLs.
 */
export async function resolveUploadedPhotoUrls(photoItems, uploadFn) {
  if (!Array.isArray(photoItems) || photoItems.length === 0) {
    return [];
  }

  const localItems = photoItems.filter((item) => item.dataUrl && !item.remoteUrl);
  let uploadedMap = new Map();

  if (localItems.length > 0 && uploadFn) {
    const res = await uploadFn(
      localItems.map((item) => ({ name: item.name || "book-photo.jpg", dataUrl: item.dataUrl }))
    );
    const urls = res?.urls || res?.images || [];
    localItems.forEach((item, idx) => {
      if (urls[idx]) {
        uploadedMap.set(item.id, urls[idx]);
      }
    });
  }

  return photoItems
    .map((item) => item.remoteUrl || uploadedMap.get(item.id) || item.dataUrl)
    .filter(Boolean);
}

export default function BookPhotoUploader({ value = [], onChange, maxFiles = 6 }) {
  const fileInputRef = useRef(null);
  const [urlInput, setUrlInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleFilesSelected = async (fileList) => {
    setErrorMsg("");
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const remainingSlots = maxFiles - value.length;
    if (remainingSlots <= 0) {
      setErrorMsg(`You can upload up to ${maxFiles} photos per book listing.`);
      return;
    }

    const accepted = incoming.slice(0, remainingSlots);
    const newItems = [];
    setProcessing(true);

    try {
      for (const file of accepted) {
        if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
          setErrorMsg(
            `"${file.name}" has unsupported type (${file.type || "unknown"}). Please upload JPEG, PNG, or WebP photos.`
          );
          continue;
        }
        if (file.size > MAX_SIZE_BYTES) {
          setErrorMsg(`"${file.name}" exceeds the 5 MB file size limit.`);
          continue;
        }
        const compressedDataUrl = await compressImageToDataUrl(file);
        newItems.push({
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          previewUrl: compressedDataUrl,
          dataUrl: compressedDataUrl,
          remoteUrl: null,
          sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        });
      }

      if (newItems.length > 0) {
        onChange([...value, ...newItems]);
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to process selected photo.");
    } finally {
      setProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddExternalUrl = () => {
    setErrorMsg("");
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      setErrorMsg("Please enter a valid http:// or https:// photo URL.");
      return;
    }
    if (value.length >= maxFiles) {
      setErrorMsg(`Maximum ${maxFiles} photos allowed per book.`);
      return;
    }
    onChange([
      ...value,
      {
        id: `url-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: "External photo URL",
        previewUrl: trimmed,
        dataUrl: null,
        remoteUrl: trimmed,
      },
    ]);
    setUrlInput("");
  };

  const handleRemove = (id) => {
    onChange(value.filter((item) => item.id !== id));
  };

  const handleMakeCover = (id) => {
    const target = value.find((item) => item.id === id);
    if (!target) return;
    onChange([target, ...value.filter((item) => item.id !== id)]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-bold text-stone-700">
          Book Photos (Front Cover, Back Cover &amp; Pages — up to {maxFiles})
        </label>
        <span className="text-[11px] font-semibold text-stone-500">
          {value.length} / {maxFiles} selected
        </span>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFilesSelected(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-stone-300 hover:border-[#0F382C] rounded-2xl p-5 bg-stone-50/80 hover:bg-stone-100/70 transition-colors text-center cursor-pointer space-y-2"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => handleFilesSelected(e.target.files)}
          className="hidden"
        />
        <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
          <Camera className="w-5 h-5" />
        </div>
        <div className="space-y-0.5">
          <p className="text-xs sm:text-sm font-bold text-stone-800 flex items-center justify-center gap-1.5">
            <Upload className="w-4 h-4 text-[#0F382C]" />
            <span>
              {processing
                ? "Optimizing photos..."
                : "Click or drop real photos of your book from your device"}
            </span>
          </p>
          <p className="text-[11px] text-stone-500">
            JPEG, PNG, or WebP up to 5 MB each. Show front cover, back cover, and condition.
          </p>
        </div>
      </div>

      {/* Validation Error */}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2 font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Live Preview Grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {value.map((item, idx) => (
            <div
              key={item.id}
              className="relative group rounded-2xl overflow-hidden border border-stone-200 bg-white shadow-xs aspect-[3/4]"
            >
              <img
                src={item.previewUrl}
                alt={item.name || `Book photo ${idx + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                }}
              />
              {idx === 0 ? (
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#0F382C] text-amber-300 text-[10px] font-bold shadow">
                  Cover Photo
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleMakeCover(item.id)}
                  className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-white/90 text-stone-800 text-[10px] font-bold shadow opacity-90 hover:opacity-100 flex items-center gap-1 cursor-pointer"
                >
                  <Star className="w-2.5 h-2.5 text-amber-500" />
                  <span>Make Cover</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRemove(item.id)}
                className="absolute top-2 right-2 p-1 rounded-full bg-stone-900/80 text-white hover:bg-rose-600 transition-colors cursor-pointer"
                title="Remove photo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Optional URL Addition */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Link2 className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddExternalUrl();
              }
            }}
            placeholder="Or paste an image URL (https://...)"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-white text-xs focus:outline-none focus:border-[#0F382C]"
          />
        </div>
        <button
          type="button"
          onClick={handleAddExternalUrl}
          className="px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-xs font-bold text-stone-700 cursor-pointer shrink-0"
        >
          Add URL
        </button>
      </div>
    </div>
  );
}
