import { ImageResponse } from "next/og";
import { LOGO_DOTS, LOGO_STROKES, LOGO_VIEWBOX } from "@/components/ui/logo";
import { SITE } from "@/config/site";

export const alt = `${SITE.latinName} Careers`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Default share image for every page. The image renderer cannot shape
 * Persian script, so the card uses the Latin brand name.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "#ffffff",
          backgroundImage: "linear-gradient(135deg, #fb923c 0%, #ea580c 55%, #c2410c 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 28,
              background: "#ffffff",
              color: "#ea580c",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="68" height="68" viewBox={LOGO_VIEWBOX} fill="none">
              {LOGO_STROKES.map((d) => (
                <path
                  key={d}
                  d={d}
                  stroke="#ea580c"
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
              {LOGO_DOTS.map(([cx, cy]) => (
                <circle key={cx} cx={cx} cy={cy} r={5.5} fill="#ea580c" />
              ))}
            </svg>
          </div>
          <div style={{ fontSize: 48, fontWeight: 700 }}>{SITE.latinName}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.05 }}>
            We&apos;re hiring
          </div>
          <div style={{ fontSize: 40, opacity: 0.92 }}>
            Explore open positions and apply in minutes
          </div>
        </div>
      </div>
    ),
    size,
  );
}
