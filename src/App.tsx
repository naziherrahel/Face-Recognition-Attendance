import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { RegisterStudent } from '@/sections/RegisterStudent';
import { TakeAttendance } from '@/sections/TakeAttendance';
import { StudentList } from '@/sections/StudentList';
import { AttendanceRecords } from '@/sections/AttendanceRecords';
import { useStudents } from '@/hooks/useStudents';
import { useAttendance } from '@/hooks/useAttendance';
import { UserPlus, UserCheck, Users, FileSpreadsheet, GraduationCap, Calendar } from 'lucide-react';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('register');
  const { students } = useStudents();
  const { getTodayRecords } = useAttendance();

  const todayRecords = getTodayRecords();
  const presentToday = todayRecords.length;
  const totalStudents = students.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary p-2 rounded-lg">
                <GraduationCap className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Face Recognition Attendance</h1>
                <p className="text-sm text-muted-foreground">Smart attendance system using facial recognition</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 text-sm">
                <div className="flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded-full">
                  <UserCheck className="h-4 w-4" />
                  <span className="font-medium">{presentToday}/{totalStudents} Present</span>
                </div>
                <div className="flex items-center gap-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                  <Calendar className="h-4 w-4" />
                  <span className="font-medium">{new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="register" className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Register</span>
              <span className="sm:hidden">Register</span>
            </TabsTrigger>
            <TabsTrigger value="attendance" className="flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Take Attendance</span>
              <span className="sm:hidden">Attendance</span>
            </TabsTrigger>
            <TabsTrigger value="students" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Students</span>
              <span className="sm:hidden">Students</span>
            </TabsTrigger>
            <TabsTrigger value="records" className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4" />
              <span className="hidden sm:inline">Records</span>
              <span className="sm:hidden">Records</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="register" className="space-y-4">
            <RegisterStudent onSuccess={() => setActiveTab('students')} />
          </TabsContent>

          <TabsContent value="attendance" className="space-y-4">
            <TakeAttendance onSuccess={() => {}} />
          </TabsContent>

          <TabsContent value="students" className="space-y-4">
            <StudentList />
          </TabsContent>

          <TabsContent value="records" className="space-y-4">
            <AttendanceRecords />
          </TabsContent>
        </Tabs>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Total Students</p>
                  <p className="text-3xl font-bold mt-1">{totalStudents}</p>
                </div>
                <div className="bg-white/20 p-3 rounded-lg">
                  <Users className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">Present Today</p>
                  <p className="text-3xl font-bold mt-1">{presentToday}</p>
                </div>
                <div className="bg-white/20 p-3 rounded-lg">
                  <UserCheck className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Attendance Rate</p>
                  <p className="text-3xl font-bold mt-1">
                    {totalStudents > 0 ? Math.round((presentToday / totalStudents) * 100) : 0}%
                  </p>
                </div>
                <div className="bg-white/20 p-3 rounded-lg">
                  <FileSpreadsheet className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-muted-foreground">
            Face Recognition Attendance System - Secure and Efficient
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
