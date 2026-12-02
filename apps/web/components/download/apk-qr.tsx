"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function ApkQr({ dataUrl }: { dataUrl: string }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <img
        src={dataUrl}
        width={168}
        height={168}
        alt="رمز QR لتنزيل ملف Android"
        className="mq-apk-qr"
      />
      <p className="m-0 max-w-[36ch] text-sm text-muted-foreground">
        امسح الرمز من هاتف Android لفتح رابط الملف نفسه.
      </p>
      <Dialog>
        <DialogTrigger asChild>
          <button type="button" className="mq-tactile-copy">
            تكبير رمز QR
          </button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>رمز تنزيل Android</DialogTitle>
            <DialogDescription>
              الرمز يحمل رابط HTTPS لملف APK الظاهر في هذه الصفحة.
            </DialogDescription>
          </DialogHeader>
          <img src={dataUrl} width={280} height={280} alt="" className="mq-apk-qr-large justify-self-center" />
        </DialogContent>
      </Dialog>
    </div>
  );
}
