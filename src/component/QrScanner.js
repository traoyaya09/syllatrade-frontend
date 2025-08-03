import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import './QrScanner.css';

const QrScanner = ({ onScanSuccess = () => {} }) => {
  const [scanError, setScanError] = useState('');
  const [mode, setMode] = useState('camera');
  const [isCameraReady, setIsCameraReady] = useState(false);
  const inputFileRef = useRef(null);
  const qrRegionId = 'html5qr-code-full-region';

  useEffect(() => {
    if (mode !== 'camera') return;

    const checkCamera = async () => {
      try {
        const devices = await Html5Qrcode.getCameras();
        if (devices && devices.length > 0) {
          setIsCameraReady(true);

          const html5QrCode = new Html5Qrcode(qrRegionId);
          html5QrCode.start(
            { facingMode: 'environment' },
            {
              fps: 10,
              qrbox: { width: 250, height: 250 },
            },
            (decodedText) => {
              onScanSuccess(decodedText);
              html5QrCode.stop();
            },
            (error) => {
              console.warn('QR scanning error:', error);
            }
          );

          return () => {
            html5QrCode.stop().catch(() => {});
          };
        } else {
          setScanError('No camera devices found.');
        }
      } catch (err) {
        console.error('Camera check error:', err);
        setScanError('Camera access denied or unavailable.');
      }
    };

    checkCamera();
  }, [mode, onScanSuccess]);

  const createQrWorker = () => {
    const workerBlob = new Blob([`
      self.onmessage = function(e) {
        const { imageData, width, height } = e.data;
        importScripts('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js');
        try {
          const result = jsQR(imageData, width, height);
          if (result) {
            self.postMessage({ success: true, data: result.data });
          } else {
            self.postMessage({ success: false, error: 'No QR code found.' });
          }
        } catch (err) {
          self.postMessage({ success: false, error: err.message });
        }
      };
    `], { type: 'application/javascript' });

    return new Worker(URL.createObjectURL(workerBlob));
  };

  const decodeWithWorker = (imageData, width, height) => {
    return new Promise((resolve, reject) => {
      const worker = createQrWorker();
      worker.postMessage({ imageData, width, height });

      worker.onmessage = (e) => {
        const { success, data, error } = e.data;
        worker.terminate();
        success ? resolve(data) : reject(error);
      };

      worker.onerror = (e) => {
        worker.terminate();
        reject(e.message);
      };
    });
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.src = reader.result;
      image.onload = async () => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = image.width;
        canvas.height = image.height;
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);

        try {
          const result = await decodeWithWorker(imageData.data, canvas.width, canvas.height);
          onScanSuccess(result);
        } catch (err) {
          console.error('Worker decoding error:', err);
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
        <button onClick={() => setMode('camera')} disabled={mode === 'camera'}>Use Camera</button>
        <button onClick={() => setMode('upload')} disabled={mode === 'upload'}>Upload Image</button>
      </div>

      {scanError && <p className="error">{scanError}</p>}

      {mode === 'camera' && isCameraReady && (
        <div id={qrRegionId} style={{ width: '100%' }} />
      )}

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
