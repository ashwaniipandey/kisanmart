"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Wheat,
  User,
  Phone,
  MapPin,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Truck,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import { SUPPORTED_DISTRICTS } from "@/lib/mandi-data";
import type { CropListingDTO, QualityGradeType } from "@/lib/marketplace-data";

interface CreateListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onListingCreated: (listing: CropListingDTO) => void;
}

const CROPS = ["Wheat", "Paddy", "Mustard", "Maize", "Pulses"];
const DISTRICTS = SUPPORTED_DISTRICTS;
const GRADES: { value: QualityGradeType; label: string; hint: string }[] = [
  { value: "GRADE_A", label: "Grade A", hint: "FAQ / Premium Clean" },
  { value: "GRADE_B", label: "Grade B", hint: "Standard Fair Quality" },
  { value: "GRADE_C", label: "Grade C", hint: "Commercial / Feed" },
];

export default function CreateListingModal({
  isOpen,
  onClose,
  onListingCreated,
}: CreateListingModalProps) {
  const { t } = useLanguage();
  const [step, setStep] = useState<1 | 2>(1);
  const [cropName, setCropName] = useState("Wheat");
  const [variety, setVariety] = useState("");
  const [quantityQuintal, setQuantityQuintal] = useState("50");
  const [expectedPrice, setExpectedPrice] = useState("2500");
  const [quality, setQuality] = useState<QualityGradeType>("GRADE_A");
  const [pickupAvailable, setPickupAvailable] = useState(true);

  const [farmerName, setFarmerName] = useState("");
  const [farmerPhone, setFarmerPhone] = useState("");
  const [village, setVillage] = useState("");
  const [district, setDistrict] = useState("Varanasi");

  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (file: File | null) => {
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be under 5MB.");
      return;
    }
    setError(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview(null);
  };

  const resetAndClose = () => {
    setError(null);
    setStep(1);
    onClose();
  };

  const handleNextStep = () => {
    const qty = Number(quantityQuintal);
    const price = Number(expectedPrice);
    if (!Number.isFinite(qty) || qty <= 0) {
      setError("Please enter a valid quantity in Quintals.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid expected price (₹/Qtl).");
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmerName.trim() || !farmerPhone.trim() || !village.trim()) {
      setError("Please fill in your name, mobile number, and village.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      let uploadedImageUrl: string | null = null;

      if (imageFile) {
        const uploadToastId = toast.loading("Uploading crop photo...");
        const formData = new FormData();
        formData.append("file", imageFile);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const uploadJson = await uploadRes.json();

        if (!uploadRes.ok) {
          toast.error(uploadJson.error || "Image upload failed.", {
            id: uploadToastId,
          });
          setError(uploadJson.error || "Image upload failed.");
          return;
        }

        uploadedImageUrl = uploadJson.url as string;
        toast.success("Crop photo uploaded!", { id: uploadToastId });
      }

      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cropName,
          variety: variety.trim() || null,
          quantityQuintal: Number(quantityQuintal),
          expectedPrice: Number(expectedPrice),
          quality,
          imageUrl: uploadedImageUrl,
          pickupAvailable,
          farmerName: farmerName.trim(),
          farmerPhone: farmerPhone.trim(),
          village: village.trim(),
          district,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not create listing.");
        return;
      }

      onListingCreated(json.listing as CropListingDTO);
      toast.success(t.toasts.listingCreated);
      setFarmerName("");
      setFarmerPhone("");
      setVillage("");
      setVariety("");
      removeImage();
      setStep(1);
      onClose();
    } catch {
      setError("Network error while publishing listing.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-emerald-500/30 bg-slate-950/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(16,185,129,0.18)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  {t.modal.stepLabel} {step} {t.modal.stepOf}
                </span>
                <h3 className="mt-2 text-xl font-bold text-white">
                  {t.modal.title}
                </h3>
                <p className="text-xs text-slate-400">
                  {t.modal.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Close modal"
                className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-400 transition-colors hover:border-emerald-500/40 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Step Progress Bar */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  step >= 1 ? "bg-emerald-400" : "bg-slate-800"
                }`}
              />
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  step === 2 ? "bg-teal-400" : "bg-slate-800"
                }`}
              />
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5">
              {step === 1 ? (
                <div className="flex flex-col gap-4">
                  {/* Crop Selection */}
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {t.modal.selectCrop}
                    </label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {CROPS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCropName(c)}
                          className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition-all ${
                            cropName === c
                              ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.2)]"
                              : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                          }`}
                        >
                          <Wheat className="h-3.5 w-3.5" />
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Variety */}
                  <div>
                    <label
                      htmlFor="listing-variety"
                      className="mb-1.5 block text-xs font-medium text-slate-300"
                    >
                      {t.modal.variety}
                    </label>
                    <input
                      id="listing-variety"
                      type="text"
                      placeholder="e.g. Sharbati, Basmati 1509, Pusa Bold"
                      value={variety}
                      onChange={(e) => setVariety(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Quantity & Price */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="listing-qty"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        {t.modal.quantity}
                      </label>
                      <input
                        id="listing-qty"
                        type="number"
                        min={1}
                        required
                        value={quantityQuintal}
                        onChange={(e) => setQuantityQuintal(e.target.value)}
                        className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="listing-price"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        {t.modal.expectedPrice}
                      </label>
                      <input
                        id="listing-price"
                        type="number"
                        min={100}
                        required
                        value={expectedPrice}
                        onChange={(e) => setExpectedPrice(e.target.value)}
                        className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  {/* Quality Grade */}
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {t.modal.qualityGrade}
                    </label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {GRADES.map((g) => (
                        <button
                          key={g.value}
                          type="button"
                          onClick={() => setQuality(g.value)}
                          className={`rounded-xl border p-2.5 text-left transition-all ${
                            quality === g.value
                              ? "border-teal-400/60 bg-teal-500/15 text-teal-200"
                              : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700"
                          }`}
                        >
                          <p className="text-xs font-semibold">{g.label}</p>
                          <p className="mt-0.5 text-[10px] opacity-75">{g.hint}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Crop Image Drag & Drop / File Selector */}
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Crop Photo (Optional, max 5MB)
                    </label>
                    {imagePreview ? (
                      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/40 bg-slate-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imagePreview}
                          alt="Crop preview"
                          className="h-32 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          aria-label="Remove image"
                          className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-xl border border-rose-500/50 bg-slate-950/85 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-500 hover:text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </button>
                      </div>
                    ) : (
                      <label
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOver(true);
                        }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragOver(false);
                          const dropped = e.dataTransfer.files?.[0] ?? null;
                          handleFileSelect(dropped);
                        }}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-4 text-center transition-colors ${
                          dragOver
                            ? "border-emerald-400 bg-emerald-500/10"
                            : "border-slate-700 bg-slate-900/60 hover:border-emerald-500/50"
                        }`}
                      >
                        <ImagePlus className="h-5 w-5 text-emerald-400" />
                        <span className="mt-1.5 text-xs font-medium text-slate-300">
                          Click or drag & drop grain photo (JPG, PNG, WebP)
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleFileSelect(e.target.files?.[0] ?? null)
                          }
                        />
                      </label>
                    )}
                  </div>

                  {/* Farm Pickup Toggle */}
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-300">
                      <Truck className="h-4 w-4 text-emerald-400" />
                      {t.modal.farmPickupLabel}
                    </span>
                    <input
                      type="checkbox"
                      checked={pickupAvailable}
                      onChange={(e) => setPickupAvailable(e.target.checked)}
                      className="h-4 w-4 accent-emerald-500"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.4)] transition-all hover:brightness-110"
                  >
                    {t.modal.continueBtn}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {/* Farmer Name */}
                  <div>
                    <label
                      htmlFor="farmer-name"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
                    >
                      <User className="h-3.5 w-3.5 text-emerald-400" />
                      {t.modal.farmerName}
                    </label>
                    <input
                      id="farmer-name"
                      type="text"
                      required
                      placeholder="e.g. Ramesh Yadav"
                      value={farmerName}
                      onChange={(e) => setFarmerName(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label
                      htmlFor="farmer-phone"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
                    >
                      <Phone className="h-3.5 w-3.5 text-emerald-400" />
                      {t.modal.mobile}
                    </label>
                    <input
                      id="farmer-phone"
                      type="tel"
                      required
                      placeholder="e.g. 9839112233"
                      value={farmerPhone}
                      onChange={(e) => setFarmerPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Village & District */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="farmer-village"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
                      >
                        <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                        {t.modal.village}
                      </label>
                      <input
                        id="farmer-village"
                        type="text"
                        required
                        placeholder="e.g. Ramnagar"
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="farmer-district"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        {t.modal.district}
                      </label>
                      <select
                        id="farmer-district"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                      >
                        {DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Summary Pill */}
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/25 p-3 text-xs text-emerald-200">
                    Listing{" "}
                    <span className="font-bold text-white">
                      {quantityQuintal} Qtl of {cropName}
                    </span>{" "}
                    at{" "}
                    <span className="font-mono font-bold text-emerald-300">
                      ₹{expectedPrice}/Qtl
                    </span>{" "}
                    ({quality.replace("_", " ")})
                  </div>

                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      {t.modal.back}
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.4)] transition-all hover:brightness-110 disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {t.modal.publishing}
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          {t.modal.publish}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
