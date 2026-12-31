import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import type { DiningTable, Room, Tenant } from "@/types/saas";

export async function generateTenantQrPdf(
  tenant: Tenant,
  rooms: Room[],
  tables: DiningTable[],
  baseUrl: string
) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const entries: Array<{ label: string; sublabel: string; url: string }> = [];

  if (tenant.enable_hotel) {
    rooms.forEach((r) => {
      entries.push({
        label: `ROOM ${r.room_number}`,
        sublabel: `${r.room_type} • ${r.floor}`,
        url: `${baseUrl}/guest?tenant=${tenant.slug}&room=${encodeURIComponent(
          r.room_number
        )}`,
      });
    });
  }

  if (tenant.enable_restaurant) {
    tables.forEach((t) => {
      entries.push({
        label: `TABLE ${t.table_number}`,
        sublabel: `Seating: ${t.capacity} Guests`,
        url: `${baseUrl}/guest?tenant=${tenant.slug}&table=${encodeURIComponent(
          t.table_number
        )}`,
      });
    });
  }

  if (entries.length === 0) {
    entries.push({
      label: tenant.name,
      sublabel: "General Guest QR",
      url: `${baseUrl}/guest?tenant=${tenant.slug}`,
    });
  }

  const cols = 2;
  const rows = 3;
  const cardW = 86;
  const cardH = 82;
  const marginX = 14;
  const marginY = 16;
  const gapX = 10;
  const gapY = 8;

  for (let i = 0; i < entries.length; i++) {
    const pageIndex = Math.floor(i / (cols * rows));
    const slot = i % (cols * rows);
    if (i > 0 && slot === 0) {
      doc.addPage();
    }

    const col = slot % cols;
    const row = Math.floor(slot / cols);
    const x = marginX + col * (cardW + gapX);
    const y = marginY + row * (cardH + gapY);

    // Card border
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.5);
    doc.roundedRect(x, y, cardW, cardH, 4, 4);

    // Header band
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(x, y, cardW, 14, 4, 4, "F");
    doc.rect(x, y + 10, cardW, 4, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(tenant.name.slice(0, 28), x + cardW / 2, y + 9, {
      align: "center",
    });

    // QR Image
    const qrDataUrl = await QRCode.toDataURL(entries[i].url, {
      width: 320,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    });
    doc.addImage(qrDataUrl, "PNG", x + (cardW - 44) / 2, y + 17, 44, 44);

    // Label
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(entries[i].label, x + cardW / 2, y + 68, { align: "center" });

    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Scan for Menu, Service & Bill • ${entries[i].sublabel}`,
      x + cardW / 2,
      y + 74,
      { align: "center" }
    );

    if (pageIndex >= 0) {
      doc.setFontSize(7);
      doc.text(`/${tenant.slug}`, x + cardW / 2, y + 79, { align: "center" });
    }
  }

  doc.save(`${tenant.slug}-qr-codes.pdf`);
}
