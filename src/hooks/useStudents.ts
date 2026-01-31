import { useState, useEffect, useCallback } from 'react';
import type { Student } from '@/types';

const STORAGE_KEY = 'attendance_students';

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setStudents(parsed);
      } catch (e) {
        console.error('Failed to parse students:', e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    }
  }, [students, isLoaded]);

  const addStudent = useCallback((student: Omit<Student, 'id' | 'registeredAt'>) => {
    const newStudent: Student = {
      ...student,
      id: crypto.randomUUID(),
      registeredAt: new Date().toISOString(),
    };
    setStudents((prev) => [...prev, newStudent]);
    return newStudent;
  }, []);

  const removeStudent = useCallback((id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const findStudentByFace = useCallback((descriptor: Float32Array, threshold: number = 0.6): Student | null => {
    let bestMatch: Student | null = null;
    let bestDistance = Infinity;

    for (const student of students) {
      const studentDescriptor = new Float32Array(student.faceDescriptor);
      const distance = calculateEuclideanDistance(descriptor, studentDescriptor);
      
      if (distance < threshold && distance < bestDistance) {
        bestDistance = distance;
        bestMatch = student;
      }
    }

    return bestMatch;
  }, [students]);

  const getStudentById = useCallback((id: string): Student | undefined => {
    return students.find((s) => s.id === id);
  }, [students]);

  return {
    students,
    isLoaded,
    addStudent,
    removeStudent,
    findStudentByFace,
    getStudentById,
  };
}

function calculateEuclideanDistance(a: Float32Array, b: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}
