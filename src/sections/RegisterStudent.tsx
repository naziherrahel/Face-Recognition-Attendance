import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useFaceApi } from '@/hooks/useFaceApi';
import { useCamera } from '@/hooks/useCamera';
import { useStudents } from '@/hooks/useStudents';
import { Camera, UserPlus, CheckCircle, AlertCircle, Loader2, ScanFace } from 'lucide-react';

interface RegisterStudentProps {
  onSuccess?: () => void;
}

export function RegisterStudent({ onSuccess }: RegisterStudentProps) {
  const { videoRef, isActive, error: cameraError, startCamera, stopCamera, captureImage } = useCamera();
  const { isLoaded, isLoading: modelsLoading, error: modelsError, detectFace } = useFaceApi();
  const { addStudent, students } = useStudents();
  
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [faceDescriptor, setFaceDescriptor] = useState<Float32Array | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Start face detection when camera is active
  useEffect(() => {
    if (isActive && isLoaded) {
      detectionIntervalRef.current = setInterval(async () => {
        if (videoRef.current) {
          const detection = await detectFace(videoRef.current);
          setFaceDetected(!!detection);
        }
      }, 500);
    }

    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, [isActive, isLoaded, detectFace, videoRef]);

  const handleCapture = useCallback(async () => {
    if (!videoRef.current || !isActive) return;

    setIsDetecting(true);
    const detection = await detectFace(videoRef.current);
    
    if (detection && detection.descriptor) {
      const photo = captureImage();
      setCapturedPhoto(photo);
      setFaceDescriptor(detection.descriptor);
      setMessage({ type: 'success', text: 'Face captured successfully! Now fill in the details and click Register.' });
    } else {
      setMessage({ type: 'error', text: 'No face detected. Please position your face in the frame.' });
    }
    setIsDetecting(false);
  }, [videoRef, isActive, detectFace, captureImage]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !studentId.trim()) {
      setMessage({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }

    if (!faceDescriptor) {
      setMessage({ type: 'error', text: 'Please capture your face first.' });
      return;
    }

    // Check if student ID already exists
    const existingStudent = students.find(s => s.studentId === studentId.trim());
    if (existingStudent) {
      setMessage({ type: 'error', text: 'A student with this ID already exists.' });
      return;
    }

    addStudent({
      name: name.trim(),
      studentId: studentId.trim(),
      email: email.trim(),
      faceDescriptor: Array.from(faceDescriptor),
      photoUrl: capturedPhoto || undefined,
    });

    setMessage({ type: 'success', text: 'Student registered successfully!' });
    
    // Reset form
    setName('');
    setStudentId('');
    setEmail('');
    setCapturedPhoto(null);
    setFaceDescriptor(null);
    setFaceDetected(false);
    
    setTimeout(() => {
      onSuccess?.();
    }, 1500);
  }, [name, studentId, email, faceDescriptor, capturedPhoto, students, addStudent, onSuccess]);

  const handleRetake = useCallback(() => {
    setCapturedPhoto(null);
    setFaceDescriptor(null);
    setMessage(null);
  }, []);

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

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Register New Student
        </CardTitle>
        <CardDescription>
          Register a new student by capturing their face and information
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
          <Alert variant={message.type === 'success' ? 'default' : 'destructive'}>
            {message.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm ${isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
            <span className="font-bold">1</span>
            <span>Start Camera</span>
          </div>
          <div className="text-gray-300">→</div>
          <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm ${faceDescriptor ? 'bg-green-100 text-green-700' : faceDetected ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
            <span className="font-bold">2</span>
            <span>Capture Face</span>
          </div>
          <div className="text-gray-300">→</div>
          <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm ${faceDescriptor && name && studentId ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
            <span className="font-bold">3</span>
            <span>Register</span>
          </div>
        </div>

        {/* Camera Section */}
        <div className="space-y-4">
          <div className="relative flex justify-center">
            {capturedPhoto ? (
              <div className="relative">
                <img 
                  src={capturedPhoto} 
                  alt="Captured" 
                  className="rounded-lg max-w-full"
                  style={{ maxHeight: '300px' }}
                />
                <div className="absolute top-2 right-2">
                  <CheckCircle className="h-8 w-8 text-green-500 bg-white rounded-full" />
                </div>
                <div className="absolute bottom-2 left-2 right-2 bg-green-500 text-white px-3 py-2 rounded-lg text-center font-medium">
                  Face Captured!
                </div>
              </div>
            ) : (
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`rounded-lg transition-all duration-300 ${faceDetected ? 'ring-4 ring-green-500 ring-opacity-75' : 'ring-2 ring-gray-200'}`}
                  style={{ width: '100%', maxWidth: '480px', height: 'auto' }}
                />
                {!isActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 rounded-lg">
                    <Camera className="h-16 w-16 text-gray-400 mb-2" />
                    <p className="text-gray-500 text-sm">Click "Start Camera" to begin</p>
                  </div>
                )}
                {faceDetected && isActive && (
                  <div className="absolute top-2 left-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium animate-pulse">
                    Face Detected - Ready to Capture!
                  </div>
                )}
                {isActive && !faceDetected && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Position your face in the frame
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-center gap-2">
            {!isActive ? (
              <Button onClick={startCamera} type="button" size="lg" className="w-full max-w-xs">
                <Camera className="h-5 w-5 mr-2" />
                Start Camera
              </Button>
            ) : capturedPhoto ? (
              <Button onClick={handleRetake} variant="outline" type="button" size="lg">
                <Camera className="h-5 w-5 mr-2" />
                Retake Photo
              </Button>
            ) : (
              <div className="flex flex-col items-center gap-3 w-full">
                <Button 
                  onClick={handleCapture} 
                  disabled={isDetecting || !faceDetected} 
                  type="button"
                  size="lg"
                  className={`w-full max-w-xs ${faceDetected ? 'bg-green-600 hover:bg-green-700 animate-pulse' : ''}`}
                >
                  {isDetecting ? (
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  ) : (
                    <ScanFace className="h-5 w-5 mr-2" />
                  )}
                  {faceDetected ? 'Click to Capture Face' : 'Waiting for face...'}
                </Button>
                <Button onClick={stopCamera} variant="outline" type="button" size="sm">
                  Stop Camera
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">
                Full Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter student name"
                required
                disabled={!faceDescriptor}
                className={!faceDescriptor ? 'bg-gray-100' : ''}
              />
              {!faceDescriptor && (
                <p className="text-xs text-amber-600">Capture face first to enable</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="studentId">
                Student ID <span className="text-red-500">*</span>
              </Label>
              <Input
                id="studentId"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="Enter student ID"
                required
                disabled={!faceDescriptor}
                className={!faceDescriptor ? 'bg-gray-100' : ''}
              />
              {!faceDescriptor && (
                <p className="text-xs text-amber-600">Capture face first to enable</p>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email (Optional)</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              disabled={!faceDescriptor}
              className={!faceDescriptor ? 'bg-gray-100' : ''}
            />
          </div>
          
          {/* Register Button with Status */}
          <div className="space-y-2">
            {!faceDescriptor && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-center">
                <ScanFace className="h-6 w-6 text-amber-500 mx-auto mb-2" />
                <p className="text-sm text-amber-700 font-medium">
                  Step 1: Start camera and capture face to continue
                </p>
              </div>
            )}
            {faceDescriptor && (!name.trim() || !studentId.trim()) && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                <p className="text-sm text-blue-700 font-medium">
                  Step 2: Fill in name and student ID to register
                </p>
              </div>
            )}
            {faceDescriptor && name.trim() && studentId.trim() && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                <CheckCircle className="h-6 w-6 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-green-700 font-medium">
                  Ready to register!
                </p>
              </div>
            )}
            <Button 
              type="submit" 
              className="w-full"
              disabled={!faceDescriptor || !name.trim() || !studentId.trim()}
              size="lg"
            >
              <UserPlus className="h-5 w-5 mr-2" />
              Register Student
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
