"use client";
import { useState, useRef, useEffect } from "react";
import { FormDialog } from "@/components/form/FormDialog";
import { Input } from "@/components/ui/input";
import { X, Loader2, Image as ImageIcon } from "lucide-react";
import { getImageUrl } from "@/lib/utils";
import { skuApi } from "../api/skuApi";
import type { CreateSKUDTO, UpdateSKUDTO, SKU } from "../types/sku";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateSKUDTO | UpdateSKUDTO) => Promise<unknown>;
  isSubmitting?: boolean;
  initialData?: SKU | null;
}

export function SKUForm(props: Props) {
  const isEditing = Boolean(props.initialData);
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [initialQuantity, setInitialQuantity] = useState("0");
  const [barcode, setBarcode] = useState("");
  const [image, setImage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const revokeBlobUrl = (url: string) => {
    if (url && url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  };

  useEffect(() => {
    return () => {
      revokeBlobUrl(previewUrl);
    };
  }, [previewUrl]);

  const resetForm = () => {
    setSku("");
    setName("");
    setBarcode("");
    setInitialQuantity("0");
    setImage("");
    setSelectedFile(null);
    revokeBlobUrl(previewUrl);
    setPreviewUrl("");
    setUploadError("");
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setUploadError("ขนาดไฟล์เกินกำหนด (ต้องไม่เกิน 5 MB)");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setUploadError("อนุญาตเฉพาะรูปภาพประเภท PNG หรือ JPG เท่านั้น");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploadError("");
    setSelectedFile(file);
    revokeBlobUrl(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImage("");
    setSelectedFile(null);
    revokeBlobUrl(previewUrl);
    setPreviewUrl("");
    setUploadError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Sync form fields with `open`/`initialData`: adjust state during render (React pattern)
  const formSignature = `${props.open}-${props.initialData?.id ?? "new"}-${props.initialData?.sku ?? ""}`;
  const [prevSignature, setPrevSignature] = useState(formSignature);
  if (prevSignature !== formSignature) {
    setPrevSignature(formSignature);
    if (props.open && props.initialData) {
      const d = props.initialData;
      setSku(d.sku || "");
      setName(d.name || "");
      setBarcode(d.barcode || "");
      setInitialQuantity("0");
      setImage(d.image || "");
      setSelectedFile(null);
      setPreviewUrl(d.image || "");
      setUploadError("");
      setIsUploading(false);
    } else {
      resetForm();
    }
  }

  return (
    <FormDialog
      {...props}
      title={
        isEditing
          ? `แก้ไขข้อมูล SKU: ${props.initialData?.sku}`
          : "เพิ่ม SKU สินค้า"
      }
      description={
        isEditing
          ? "แก้ไขข้อมูลและรายละเอียดสินค้าหลักของ SKU"
          : "บันทึกข้อมูลสินค้าหลักในระบบ SKU Master (ราคาต้นทุนและราคาขายจะถูกตั้งค่าจากการรับสินค้าเข้า)"
      }
      isSubmitting={props.isSubmitting || isUploading}
      onSubmit={async () => {
        let finalImageUrl = image;
        if (selectedFile) {
          setIsUploading(true);
          try {
            finalImageUrl = await skuApi.uploadImage(selectedFile);
          } finally {
            setIsUploading(false);
          }
        }

        const payload: CreateSKUDTO | UpdateSKUDTO = {
          sku,
          name,
          barcode: barcode || undefined,
          cost: props.initialData?.cost || 0,
          category: props.initialData?.category || "Finished Product",
          isBundle: false,
          image: isEditing ? finalImageUrl || "" : finalImageUrl || undefined,
          ...(isEditing
            ? {}
            : {
                initialQuantity: Math.max(
                  0,
                  parseInt(initialQuantity, 10) || 0,
                ),
              }),
        };
        await props.onSubmit(payload);
        resetForm();
      }}
    >
      {/* Product Image Upload Section */}
      <div className="space-y-1.5">
        <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
          รูปภาพสินค้า (PNG หรือ JPG ขนาดไม่เกิน 5 MB)
        </span>

        {previewUrl ? (
          <div className="relative inline-block border border-neutral-200 rounded-lg overflow-hidden bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 p-1">
            <div className="relative h-28 w-28 flex items-center justify-center">
              <img
                src={getImageUrl(previewUrl)}
                alt="SKU preview"
                className="h-full w-full object-cover rounded-md"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-1 right-1 bg-rose-600 text-white rounded-full p-1 shadow hover:bg-rose-700 transition-colors"
                title="ลบรูปภาพ"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-[10px] text-neutral-500 text-center truncate max-w-[112px] mt-1 px-1">
              {selectedFile ? "รอการบันทึก" : "รูปภาพปัจจุบัน"}
            </p>
          </div>
        ) : (
          <div
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className={`flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-4 cursor-pointer transition-colors ${
              isUploading
                ? "border-neutral-300 bg-neutral-100 cursor-not-allowed dark:border-neutral-700 dark:bg-neutral-800"
                : "border-neutral-300 hover:border-neutral-400 bg-neutral-50/50 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800/50 dark:hover:bg-neutral-800"
            }`}
          >
            {isUploading ? (
              <Loader2 className="h-7 w-7 text-neutral-400 animate-spin mb-1.5" />
            ) : (
              <div className="h-8 w-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 mb-1.5 dark:bg-neutral-700 dark:text-neutral-300">
                <ImageIcon className="h-4 w-4" />
              </div>
            )}
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
              {isUploading ? "กำลังอัปโหลดรูปภาพ..." : "คลิกเพื่อเลือกไฟล์รูปภาพ"}
            </span>
            <span className="text-[11px] text-neutral-400">
              PNG หรือ JPG ไม่เกิน 5MB
            </span>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png, image/jpeg, image/jpg"
          className="hidden"
          disabled={isUploading}
          onChange={handleImageFileChange}
        />

        {uploadError && (
          <p className="text-xs text-rose-500 mt-1">⚠️ {uploadError}</p>
        )}
      </div>
      <label className="block text-xs font-medium">
        SKU{" "}
        {isEditing && (
          <span className="text-neutral-400 font-normal">(แก้ไขรหัสได้)</span>
        )}
        <Input
          className="mt-2"
          type="text"
          value={sku}
          onChange={(e) => setSku(e.target.value.toUpperCase())}
          required
        />
      </label>
      <label className="block text-xs font-medium">
        รหัสบาร์โค้ด
        <Input
          className="mt-2"
          type="text"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          placeholder="เช่น 885000000001 (ถ้ามี)"
        />
      </label>
      <label className="block text-xs font-medium">
        ชื่อสินค้า
        <Input
          className="mt-2"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </label>
      {!isEditing && (
        <label className="block text-xs font-medium">
          จำนวนสินค้าเริ่มต้น (สต็อกเปิดระบบ)
          <Input
            className="mt-2"
            type="number"
            value={initialQuantity}
            onChange={(e) => setInitialQuantity(e.target.value)}
            min="0"
            step="1"
            required
          />
          <span className="text-[11px] text-neutral-400 mt-1 block">
            กรอกจำนวนสต็อกคงเหลือเริ่มต้นสำหรับ SKU นี้
            (สามารถเพิ่มได้เฉพาะตอนสร้างใหม่)
          </span>
        </label>
      )}

      {/* Info note about costing & pricing */}
      <div className="p-3 bg-neutral-50 dark:bg-neutral-800/40 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-600 dark:text-neutral-400">
        <span className="font-semibold text-neutral-800 dark:text-neutral-200 block mb-1">
          💡 ระบบราคาต้นทุนและราคาขาย:
        </span>
        ราคาต้นทุนและราคาขายจะถูกบันทึกตามแต่ละล็อตโดยอัตโนมัติเมื่อทำรายการ{" "}
        <strong>&quot;รับสินค้าเข้าสต็อก (Goods Receive)&quot;</strong>
      </div>

      <p className="text-xs text-neutral-500">
        การรับสต็อกเพิ่มเติมให้ทำผ่านหน้ารับสินค้า
        ส่วนการตัดสต็อกแบบชุด/เซ็ตให้ตั้งค่าที่ &quot;ชุดสินค้า Inventory&quot;
      </p>
    </FormDialog>
  );
}
