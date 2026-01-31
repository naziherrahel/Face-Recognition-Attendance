import { useState, useEffect, useRef, useCallback } from 'react';
import * as faceapi from 'face-api.js';

const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';

export function useFaceApi() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadAttempted = useRef(false);

  useEffect(() => {
    if (loadAttempted.current) return;
    loadAttempted.current = true;

    const loadModels = async () => {
      try {
        setIsLoading(true);
        setError(null);

        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);

        setIsLoaded(true);
        setIsLoading(false);
      } catch (err) {
        setError('Failed to load face detection models. Please check your internet connection.');
        setIsLoading(false);
      }
    };

    loadModels();
  }, []);

  const detectFace = useCallback(async (videoElement: HTMLVideoElement) => {
    if (!isLoaded) return null;

    const detection = await faceapi
      .detectSingleFace(videoElement, new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.5 }))
      .withFaceLandmarks()
      .withFaceDescriptor();

    return detection;
  }, [isLoaded]);

  const detectMultipleFaces = useCallback(async (videoElement: HTMLVideoElement) => {
    if (!isLoaded) return [];

    const detections = await faceapi
      .detectAllFaces(videoElement, new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.5 }))
      .withFaceLandmarks()
      .withFaceDescriptors();

    return detections;
  }, [isLoaded]);

  const compareFaces = useCallback((descriptor1: Float32Array, descriptor2: Float32Array): number => {
    const distance = faceapi.euclideanDistance(descriptor1, descriptor2);
    return distance;
  }, []);

  return {
    isLoaded,
    isLoading,
    error,
    detectFace,
    detectMultipleFaces,
    compareFaces,
  };
}
