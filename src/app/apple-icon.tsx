import { ImageResponse } from 'next/og';

// Kezdőképernyő ikon iOS-en: fehér „N” márkakék alapon (a rendszer maga kerekíti a sarkokat)
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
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
          color: '#ffffff',
          fontSize: 132,
          fontWeight: 800,
        }}
      >
        N
      </div>
    ),
    { ...size },
  );
}
