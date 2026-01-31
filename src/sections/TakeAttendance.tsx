import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useFaceApi } from '@/hooks/useFaceApi';
import { useCamera } from '@/hooks/useCamera';
import { useStudents } from '@/hooks/useStudents';
import { useAttendance } from '@/hooks/useAttendance';
import { Camera, CheckCircle, AlertCircle, Loader2, UserCheck, Users } from 'lucide-react';

interface TakeAttendanceProps {
  onSuccess?: () => void;
}

export function TakeAttendance({ onSuccess }: TakeAttendanceProps) {
  const { videoRef, isActive, error: cameraError, startCamera, stopCamera } = useCamera();
  const { isLoaded, isLoading: modelsLoading, error: modelsError, detectFace } = useFaceApi();
  const { students, findStudentByFace } = useStudents();
  const { markAttendance, getTodayRecords } = useAttendance();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastRecognition, setLastRecognition] = useState<{
    studentName: string;
    confidence: number;
    status: string;
    timestamp: Date;
  } | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  
  const recognitionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isProcessingRef = useRef(false);

  const todayRecords = getTodayRecords();
  const presentStudentIds = new Set(todayRecords.map(r => r.studentId));
  const totalStudents = students.length;
  const presentToday = todayRecords.length;

  // Auto-recognition loop
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;

    const recognizeFace = async () => {
      if (!isActive || !isLoaded || isProcessingRef.current || !videoRef.current) return;

      const detection = await detectFace(videoRef.current);
      setFaceDetected(!!detection);

      if (detection && detection.descriptor && students.length > 0) {
        isProcessingRef.current = true;
        setIsProcessing(true);

        const matchedStudent = findStudentByFace(detection.descriptor, 0.6);

        if (matchedStudent) {
          // Check if already marked today
          if (presentStudentIds.has(matchedStudent.id)) {
            setMessage({ 
              type: 'info', 
              text: `${matchedStudent.name} - Already marked present today` 
            });
          } else {
            const confidence = Math.round((1 - 0.4) * 100); // Approximate confidence
            const result = markAttendance(matchedStudent.id, matchedStudent.name, confidence);

            if (result.success) {
              setLastRecognition({
                studentName: matchedStudent.name,
                confidence,
                status: result.record?.status || 'present',
                timestamp: new Date(),
              });
              setMessage({ type: 'success', text: result.message });
              onSuccess?.();
            } else {
              setMessage({ type: 'info', text: result.message });
            }
          }

          // Clear message after 3 seconds
          if (recognitionTimeoutRef.current) {
            clearTimeout(recognitionTimeoutRef.current);
          }
          recognitionTimeoutRef.current = setTimeout(() => {
            setMessage(null);
            isProcessingRef.current = false;
            setIsProcessing(false);
          }, 3000);
        } else {
          isProcessingRef.current = false;
          setIsProcessing(false);
        }
      }
    };

    if (isActive && isLoaded) {
      intervalId = setInterval(recognizeFace, 1000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (recognitionTimeoutRef.current) clearTimeout(recognitionTimeoutRef.current);
    };
  }, [isActive, isLoaded, detectFace, students, findStudentByFace, markAttendance, presentStudentIds, onSuccess, videoRef]);

  const error = cameraError || modelsError;

  if (modelsLoading) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Loading face detection models...</p>
        </CardContent>
      </Card>
    );
  }

  if (students.length === 0) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Users className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Students Registered</h3>
          <p className="text-muted-foreground text-center">
            Please register at least one student before taking attendance.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="h-5 w-5" />
          Take Attendance
        </CardTitle>
        <CardDescription>
          Position your face in front of the camera to mark attendance
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {message && (
          <Alert variant={message.type === 'success' ? 'default' : message.type === 'info' ? 'default' : 'destructive'}>
            {message.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        {/* Stats */}
        <div className="flex justify-center gap-4">
          <Badge variant="secondary" className="px-4 py-2">
            <Users className="h-4 w-4 mr-2" />
            Total: {totalStudents}
          </Badge>
          <Badge variant="default" className="px-4 py-2">
            <CheckCircle className="h-4 w-4 mr-2" />
            Present Today: {presentToday}
          </Badge>
        </div>

        {/* Camera Section */}
        <div className="space-y-4">
          <div className="relative flex justify-center">
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`rounded-lg ${faceDetected ? 'ring-4 ring-green-500' : 'ring-2 ring-gray-200'}`}
                style={{ width: '100%', maxWidth: '480px', height: 'auto' }}
              />
              {!isActive && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
                  <Camera className="h-16 w-16 text-gray-400" />
                </div>
              )}
              {isActive && isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                  <Loader2 className="h-12 w-12 animate-spin text-white" />
                </div>
              )}
              {faceDetected && isActive && !isProcessing && (
                <div className="absolute top-2 left-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                  Face Detected - Processing...
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-center gap-2">
            {!isActive ? (
              <Button onClick={startCamera} size="lg">
                <Camera className="h-4 w-4 mr-2" />
                Start Camera
              </Button>
            ) : (
              <Button onClick={stopCamera} variant="outline" size="lg">
                Stop Camera
              </Button>
            )}
          </div>
        </div>

        {/* Last Recognition */}
        {lastRecognition && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-semibold text-green-800 mb-2">Last Recognition</h4>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium">Name:</span> {lastRecognition.studentName}</p>
              <p><span className="font-medium">Status:</span> {lastRecognition.status}</p>
              <p><span className="font-medium">Time:</span> {lastRecognition.timestamp.toLocaleTimeString()}</p>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-800 mb-2">Instructions</h4>
          <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
            <li>Position your face clearly in front of the camera</li>
            <li>Ensure good lighting for better recognition</li>
            <li>Look directly at the camera</li>
            <li>Wait for the green "Face Detected" indicator</li>
            <li>Attendance will be marked automatically</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
