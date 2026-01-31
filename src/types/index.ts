import type * as faceapi from 'face-api.js';

export interface Student {
  id: string;
  name: string;
  studentId: string;
  email: string;
  faceDescriptor: number[];
  registeredAt: string;
  photoUrl?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  timestamp: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  confidence: number;
}

export interface FaceDetectionResult {
  detection: faceapi.FaceDetection;
  descriptor: Float32Array;
  landmarks?: faceapi.FaceLandmarks68;
}

export type ViewMode = 'register' | 'attendance' | 'records' | 'students';
