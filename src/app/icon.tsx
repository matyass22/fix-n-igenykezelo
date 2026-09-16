import { ImageResponse } from 'next/og';

// Böngészőfül ikon: fehér „N” márkakék négyzetben (a FIX-N felirat kék betűje)
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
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
          borderRadius: 6,
          color: '#ffffff',
          fontSize: 24,
          fontWeight: 800,
        }}
      >
        N
      </div>
    ),
    { ...size },
  );
}
