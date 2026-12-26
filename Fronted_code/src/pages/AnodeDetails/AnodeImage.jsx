import { useEffect, useState } from 'react';
import {
  fetchAnodeImageService,
  fetchAnodePacketImageService,
} from '../../Services/AnodeService/anodePacketService';
function AnodeImage({ sn, onZoom }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let active = true;

    fetchAnodeImageService(sn)
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {
        setSrc('/fallback.png');
      });

    fetchAnodePacketImageService(sn)
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {
        setSrc('/fallback.png');
      });

    return () => {
      active = false;
      if (src) URL.revokeObjectURL(src);
    };
  }, [sn]);

  return (
    <img
      src={src || '/fallback.png'}
      alt="anode"
      className="w-20 h-15 object-cover rounded-lg border shadow-sm"
      onClick={() => onZoom(src)}
    />
  );
}

export default AnodeImage;
