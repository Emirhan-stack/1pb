import { ImageResponse } from "next/og";

export const alt = "1pasabakar — Bir pas, her şeyi değiştirebilir.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          padding: "64px",
          background:
            "linear-gradient(125deg, #05080D 0%, #071033 55%, #0A1D8F 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Accent Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "14px",
              height: "14px",
              borderRadius: "999px",
              background: "#54F514",
            }}
          />
          <span
            style={{
              fontSize: "24px",
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "#00D4FF",
              fontWeight: 700,
            }}
          >
            1PASABAKAR SPORTS DIGITAL
          </span>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "88px",
              fontWeight: 900,
              letterSpacing: "-2px",
              lineHeight: 0.98,
              display: "flex",
            }}
          >
            <span>1</span>
            <span style={{ color: "#54F514" }}>PASABAKAR</span>
          </div>
          <div
            style={{
              fontSize: "34px",
              color: "#CBD5E1",
              maxWidth: "880px",
              lineHeight: 1.3,
            }}
          >
            Bir pas, her şeyi değiştirebilir. Futbol, basketbol, voleybol gündemi
            ve günlük mini oyunlar.
          </div>
        </div>

        {/* Bottom Badges */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: "14px", fontSize: "22px" }}>
            <span
              style={{
                padding: "10px 22px",
                borderRadius: "999px",
                background: "rgba(84, 245, 20, 0.16)",
                border: "2px solid #54F514",
                color: "#54F514",
                fontWeight: 700,
              }}
            >
              FUTBOL
            </span>
            <span
              style={{
                padding: "10px 22px",
                borderRadius: "999px",
                background: "rgba(255, 152, 56, 0.16)",
                border: "2px solid #FF9838",
                color: "#FF9838",
                fontWeight: 700,
              }}
            >
              BASKETBOL
            </span>
            <span
              style={{
                padding: "10px 22px",
                borderRadius: "999px",
                background: "rgba(0, 212, 255, 0.16)",
                border: "2px solid #00D4FF",
                color: "#00D4FF",
                fontWeight: 700,
              }}
            >
              VOLEYBOL
            </span>
          </div>
          <span
            style={{
              fontSize: "24px",
              color: "#FFD140",
              fontWeight: 700,
            }}
          >
            @1pasabakartv
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
