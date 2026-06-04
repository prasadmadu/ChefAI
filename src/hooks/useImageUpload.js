import { useState } from 'react';
import { detectIngredientsFromImage } from '../services/claudeService';

export const useImageUpload = (onDetected) => {
  const [detecting, setDetecting] = useState(false);
  const [detectError, setDetectError] = useState(null);

  const processFile = async (file) => {
    if (!file) return;
    setDetecting(true);
    setDetectError(null);
    try {
      const base64 = await new Promise((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => {
          const [, data] = reader.result.split(',');
          if (!data) { rej(new Error('Invalid file format')); return; }
          res(data);
        };
        reader.onerror = () => rej(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      const detected = await detectIngredientsFromImage(base64, file.type);
      onDetected(detected);
    } catch (err) {
      setDetectError(err.message);
    } finally {
      setDetecting(false);
    }
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
    e.target.value = ''; // reset only on success so user can retry same file on error
  };

  return { detecting, detectError, handleFile, processFile };
};
