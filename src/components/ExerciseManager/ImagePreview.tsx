// src/components/ExerciseManager/ImagePreview.tsx
import React, { useState } from 'react';
import styles from './ImagePreview.module.css';

interface ImagePreviewProps {
  url: string;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ url }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  return (
    <div className={styles.imagePreview}>
      {isLoading && <div className={styles.loading}>Loading...</div>}
      {hasError && <div className={styles.error}>Failed to load image</div>}
      {url && (
        <img
          src={url}
          alt="Exercise preview"
          onLoad={handleLoad}
          onError={handleError}
          style={{ display: isLoading || hasError ? 'none' : 'block' }}
        />
      )}
    </div>
  );
};

export default ImagePreview;
