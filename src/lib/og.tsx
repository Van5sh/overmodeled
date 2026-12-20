import { ImageResponse } from "next/og";
import { SITE_NAME } from "./site";

export const OG_SIZE = { width: 1200, height: 630 };

const COLORS = { paper: "#f1f4f1", ink: "#11231c", save: "#0b7a4b", over: "#b8341a", muted: "#4c5f56" };

interface Card {
  lead: string;
  figure: string;
  tail: string;
  before?: string;
  after?: string;
}

export function ogImage({ lead, figure, tail, before, after }: Card): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: COLORS.paper,
          color: COLORS.ink,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32 }}>
          <span>{SITE_NAME}</span>
          <span style={{ color: COLORS.muted }}>What should your LLM bill be?</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 44 }}>{lead}</span>
          <span style={{ fontSize: figure.length > 9 ? 150 : 200, lineHeight: 1.1, letterSpacing: -6, color: COLORS.save }}>{figure}</span>
          <span style={{ fontSize: 44 }}>{tail}</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 28, borderTop: `4px solid ${COLORS.ink}`, paddingTop: 24, fontSize: 48 }}>
          {before && <span style={{ textDecoration: "line-through", textDecorationColor: COLORS.over, color: COLORS.muted }}>{before}</span>}
          {after && <span>{after}</span>}
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
