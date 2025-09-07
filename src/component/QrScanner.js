import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import '../style/QrScanner.css';

const QrScanner = ({ onScanSuccess = () => {} }) => {
  const [scanError, setScanError] = useState('');
  const [mode, setMode] = useState('camera');
  const [isCameraReady, setIsCameraReady] = useState(false);
  const inputFileRef = useRef(null);
  const qrRegionId = 'html5qr-code-full-region';
  const html5QrCodeRef = useRef(null);

  useEffect(() => {
    if (mode !== 'camera') return;

    let isMounted = true;

    const initCamera = async () => {
      try {
        const devices = await Html5Qrcode.getCameras();
        if (!devices || devices.length === 0) {
          setScanError('No camera devices found.');
          return;
        }

        if (!isMounted) return;

        setIsCameraReady(true);
        html5QrCodeRef.current = new Html5Qrcode(qrRegionId);

        await html5QrCodeRef.current.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            onScanSuccess(decodedText);
            html5QrCodeRef.current.stop().catch(() => {});
          },
          (error) => {
            console.warn('QR scanning error:', error);
          }
        );
      } catch (err) {
        console.error('Camera init error:', err);
        setScanError('Camera access denied or unavailable.');
      }
    };

    initCamera();

    return () => {
      isMounted = false;
      html5QrCodeRef.current?.stop().catch(() => {});
    };
  }, [mode, onScanSuccess]);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.src = reader.result;
      image.onload = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        try {
          // Use html5-qrcode built-in decode function for simplicity
          const result = await Html5Qrcode.getCameras().then(() => {
            return Html5Qrcode.scanFileV2(file, true);
          });
          onScanSuccess(result);
        } catch (err) {
          console.error('File decoding error:', err);
          setScanError(typeof err === 'string' ? err : 'Failed to decode QR code.');
        }
      };
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="qr-scanner-container">
      <div className="scanner-header">
        <h3>Scan QR Code for Withdrawal</h3>
      </div>

      <div className="mode-toggle">
        <button onClick={() => setMode('camera')} disabled={mode === 'camera'}>
          Use Camera
        </button>
        <button onClick={() => setMode('upload')} disabled={mode === 'upload'}>
          Upload Image
        </button>
      </div>

      {scanError && <p className="error">{scanError}</p>}

      {mode === 'camera' && isCameraReady && <div id={qrRegionId} style={{ width: '100%' }} />}

      {mode === 'upload' && (
        <div className="upload-scanner">
          <input
            ref={inputFileRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="file-upload-input"
          />
        </div>
      )}
    </div>
  );
};

export default QrScanner;
