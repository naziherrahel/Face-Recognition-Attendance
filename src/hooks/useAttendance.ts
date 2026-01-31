import { useState, useEffect, useCallback } from 'react';
import type { AttendanceRecord } from '@/types';

const STORAGE_KEY = 'attendance_records';

export function useAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setRecords(parsed);
      } catch (e) {
        console.error('Failed to parse attendance records:', e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    }
  }, [records, isLoaded]);

  const markAttendance = useCallback((studentId: string, studentName: string, confidence: number) => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];

    // Check if already marked today
    const alreadyMarked = records.some(
      (r) => r.studentId === studentId && r.date === dateStr
    );

    if (alreadyMarked) {
      return { success: false, message: 'Attendance already marked for today' };
    }

    // Determine status based on time (9:00 AM is the cutoff for "present")
    const hour = now.getHours();
    const status = hour < 9 ? 'present' : 'late';

    const newRecord: AttendanceRecord = {
      id: crypto.randomUUID(),
      studentId,
      studentName,
      timestamp: now.toISOString(),
      date: dateStr,
      status,
      confidence,
    };

    setRecords((prev) => [newRecord, ...prev]);
    return { success: true, message: `Marked as ${status}`, record: newRecord };
  }, [records]);

  const getTodayRecords = useCallback((): AttendanceRecord[] => {
    const today = new Date().toISOString().split('T')[0];
    return records.filter((r) => r.date === today);
  }, [records]);

  const getRecordsByDate = useCallback((date: string): AttendanceRecord[] => {
    return records.filter((r) => r.date === date);
  }, [records]);

  const getStudentRecords = useCallback((studentId: string): AttendanceRecord[] => {
    return records.filter((r) => r.studentId === studentId);
  }, [records]);

  const getAllDates = useCallback((): string[] => {
    const dates = new Set(records.map((r) => r.date));
    return Array.from(dates).sort((a, b) => b.localeCompare(a));
  }, [records]);

  const deleteRecord = useCallback((id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const clearAllRecords = useCallback(() => {
    if (confirm('Are you sure you want to clear all attendance records?')) {
      setRecords([]);
    }
  }, []);

  return {
    records,
    isLoaded,
    markAttendance,
    getTodayRecords,
    getRecordsByDate,
    getStudentRecords,
    getAllDates,
    deleteRecord,
    clearAllRecords,
  };
}
