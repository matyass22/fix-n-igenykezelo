import { ImageResponse } from 'next/og';

// Böngészőfül és iOS kezdőképernyő ikon: fehér „N” márkakék alapon (a FIX-N felirat kék betűje)
export function brandIcon(size: { width: number; height: number }, fontSize: number, borderRadius = 0) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#1760d0',
          borderRadius,
          color: '#ffffff',
          fontSize,
          fontWeight: 800,
        }}
      >
        N
      </div>
    ),
    { ...size },
  );
}
