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
    if (
      !["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(
        file.type
      )
    ) {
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
            className="fixed inset-0 bg-[#1C271E]/35 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#ECE7DC] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[11px] font-bold text-[#2D5A3A]">
                  {t.modal.stepLabel} {step} {t.modal.stepOf}
                </span>
                <h3 className="font-editorial mt-2 text-xl font-bold text-[#1C271E]">
                  {t.modal.title}
                </h3>
                <p className="text-xs text-[#5C665D]">{t.modal.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Close modal"
                className="rounded-xl border border-[#E8E2D5] bg-[#F5F1E8] p-2 text-[#5C665D] transition-colors hover:text-[#1C271E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Step Progress */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div
                className={`h-1.5 rounded-full transition-colors duration-500 ${
                  step >= 1 ? "bg-[#4D7055]" : "bg-[#E8E2D5]"
                }`}
              />
              <div
                className={`h-1.5 rounded-full transition-colors duration-500 ${
                  step === 2 ? "bg-[#4D7055]" : "bg-[#E8E2D5]"
                }`}
              />
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-[#B85343]/30 bg-[#FDF3F1] px-3.5 py-2.5 text-xs font-medium text-[#B85343]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5">
              {step === 1 ? (
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                      {t.modal.selectCrop}
                    </label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {CROPS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCropName(c)}
                          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition-all duration-500 ${
                            cropName === c
                              ? "bg-[#4D7055] text-white shadow-sm"
                              : "border border-[#E8E2D5] bg-[#F5F1E8] text-[#5C665D] hover:text-[#1C271E]"
                          }`}
                        >
                          <Wheat className="h-3.5 w-3.5" />
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="listing-variety"
                      className="mb-1.5 block text-xs font-semibold text-[#5C665D]"
                    >
                      {t.modal.variety}
                    </label>
                    <input
                      id="listing-variety"
                      type="text"
                      placeholder="e.g. Sharbati, Basmati 1509, Pusa Bold"
                      value={variety}
                      onChange={(e) => setVariety(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] placeholder-[#7D887E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="listing-qty"
                        className="mb-1.5 block text-xs font-semibold text-[#5C665D]"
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
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-semibold text-[#1C271E] tabular-nums outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="listing-price"
                        className="mb-1.5 block text-xs font-semibold text-[#5C665D]"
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
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-semibold text-[#1C271E] tabular-nums outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                      {t.modal.qualityGrade}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {GRADES.map((g) => (
                        <button
                          key={g.value}
                          type="button"
                          onClick={() => setQuality(g.value)}
                          className={`rounded-xl border p-2.5 text-left transition-all duration-500 ${
                            quality === g.value
                              ? "border-[#4D7055] bg-[#EAF1EC] text-[#2D5A3A]"
                              : "border-[#E8E2D5] bg-[#FAFAF7] text-[#5C665D] hover:bg-[#F5F1E8]"
                          }`}
                        >
                          <p className="text-xs font-bold">{g.label}</p>
                          <p className="mt-0.5 text-[10px] opacity-80">
                            {g.hint}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#5C665D]">
                      Crop Photo (Optional, max 5MB)
                    </label>
                    {imagePreview ? (
                      <div className="relative overflow-hidden rounded-2xl border border-[#E8E2D5] bg-[#F3EFE6]">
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
                          className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-xl bg-[#B85343] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-90"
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
                            ? "border-[#4D7055] bg-[#EAF1EC]"
                            : "border-[#DCD6C8] bg-[#FAFAF7] hover:border-[#4D7055]"
                        }`}
                      >
                        <ImagePlus className="h-5 w-5 text-[#4D7055]" />
                        <span className="mt-1.5 text-xs font-medium text-[#5C665D]">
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

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5">
                    <span className="flex items-center gap-2 text-xs font-medium text-[#5C665D]">
                      <Truck className="h-4 w-4 text-[#4D7055]" />
                      {t.modal.farmPickupLabel}
                    </span>
                    <input
                      type="checkbox"
                      checked={pickupAvailable}
                      onChange={(e) => setPickupAvailable(e.target.checked)}
                      className="h-4 w-4 accent-[#4D7055]"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4D7055] py-3 text-sm font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97]"
                  >
                    {t.modal.continueBtn}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div>
                    <label
                      htmlFor="farmer-name"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]"
                    >
                      <User className="h-3.5 w-3.5 text-[#4D7055]" />
                      {t.modal.farmerName}
                    </label>
                    <input
                      id="farmer-name"
                      type="text"
                      required
                      placeholder="e.g. Ramesh Yadav"
                      value={farmerName}
                      onChange={(e) => setFarmerName(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] placeholder-[#7D887E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="farmer-phone"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#4D7055]" />
                      {t.modal.mobile}
                    </label>
                    <input
                      id="farmer-phone"
                      type="tel"
                      required
                      placeholder="e.g. 9839112233"
                      value={farmerPhone}
                      onChange={(e) => setFarmerPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-semibold text-[#1C271E] tabular-nums placeholder-[#7D887E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="farmer-village"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5C665D]"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#4D7055]" />
                        {t.modal.village}
                      </label>
                      <input
                        id="farmer-village"
                        type="text"
                        required
                        placeholder="e.g. Ramnagar"
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#1C271E] placeholder-[#7D887E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="farmer-district"
                        className="mb-1.5 block text-xs font-semibold text-[#5C665D]"
                      >
                        {t.modal.district}
                      </label>
                      <select
                        id="farmer-district"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full rounded-xl border border-[#E8E2D5] bg-[#FAFAF7] px-3.5 py-2.5 text-sm font-medium text-[#1C271E] outline-none transition-all duration-500 focus:border-[#4D7055] focus:ring-2 focus:ring-[#4D7055]/30"
                      >
                        {DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#EAF1EC] p-3 text-xs text-[#2D5A3A]">
                    Listing{" "}
                    <span className="font-bold">
                      {quantityQuintal} Qtl of {cropName}
                    </span>{" "}
                    at{" "}
                    <span className="font-bold tabular-nums">
                      ₹{expectedPrice}/Qtl
                    </span>{" "}
                    ({quality.replace("_", " ")})
                  </div>

                  <div className="mt-1 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCD6C8] bg-white px-4 py-3 text-sm font-semibold text-[#1C271E] transition-colors hover:bg-[#F5F1E8]"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      {t.modal.back}
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#4D7055] py-3 text-sm font-semibold text-white transition-all duration-500 hover:bg-[#3E5C46] active:scale-[0.97] disabled:opacity-60"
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
