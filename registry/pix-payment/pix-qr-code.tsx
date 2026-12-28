import type { IPixQrCodeProps } from "./pix-payment.interface";
import { toQrPath } from "./pix-payment.util";

// ui-registry: pix-payment v0.4.0
export function PixQrCode({ code }: IPixQrCodeProps) {
  const qr = toQrPath(code);
  if (!qr) {
    return (
      <p className="text-sm text-muted-foreground">
        O QR code não está disponível. Use o copia e cola.
      </p>
    );
  }
  const { path, size } = qr;

  return (
    <svg
      role="img"
      aria-label="QR code do Pix"
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className="aspect-square w-full max-w-56 rounded-md"
    >
      {/* Fora do tema de propósito: claro sobre escuro, muitos bancos não leem. */}
      <rect width={size} height={size} fill="white" />
      <path d={path} fill="black" />
    </svg>
  );
}
