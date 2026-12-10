import QRCode from "qrcode";

export async function renderPaymentQrDataUrl(text: string): Promise<string> {
  const payload = text.trim();
  if (!payload) return "";
  return QRCode.toDataURL(payload, { width: 160, margin: 1 });
}
