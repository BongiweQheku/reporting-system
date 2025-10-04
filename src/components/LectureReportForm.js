import React, { useState, useEffect } from 'react';
import { Save, Send, Calendar, Users, BookOpen, Clock, MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import axios from "axios";
export default function LecturerReportForm() {
  const [formData, setFormData] = useState({
    class_id: '',
    week_of_reporting: '',
    date_of_lecture: '',
    scheduled_time: '',
    venue_id: '',
    actual_students_present: '',
    topic_taught: '',
    learning_outcomes: '',
    recommendations: ''
  });

  const [classes, setClasses] = useState([]);
  const [venues, setVenues] = useState([]);
  const [totalRegistered, setTotalRegistered] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // API Base URL
  const API_URL = 'http://localhost:5000/api';

  // Fetch classes and venues on component mount
  useEffect(() => {
    fetchClasses();
    fetchVenues();
  }, []);

  // Fetch available classes
  const fetchClasses = async () => {
    try {
      const response = await fetch(`${API_URL}/classes`);
      const data = await response.json();
      setClasses(data);
    } catch (err) {
      console.error('Error fetching classes:', err);
    }
  };

  // Fetch available venues
  const fetchVenues = async () => {
    try {
      const response = await fetch(`${API_URL}/venues`);
      const data = await response.json();
      setVenues(data);
    } catch (err) {
      console.error('Error fetching venues:', err);
    }
  };

  // Handle class selection to get total registered students
  const handleClassChange = (e) => {
    const classId = e.target.value;
    setFormData(prev => ({ ...prev, class_id: classId }));
    
    const selectedClass = classes.find(c => c.class_id === parseInt(classId));
    if (selectedClass) {
      setTotalRegistered(selectedClass.total_registered_students);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    
    try {
      // You'll need to store the token after login
      // For now, we'll make the request without auth (you can add auth later)
      const response = await fetch(`${API_URL}/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add this when you implement login:
          // 'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...formData,
          class_id: parseInt(formData.class_id),
          venue_id: parseInt(formData.venue_id),
          actual_students_present: parseInt(formData.actual_students_present)
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitted(true);
        setTimeout(() => {
          setSubmitted(false);
          // Clear form
          setFormData({
            class_id: '',
            week_of_reporting: '',
            date_of_lecture: '',
            scheduled_time: '',
            venue_id: '',
            actual_students_present: '',
            topic_taught: '',
            learning_outcomes: '',
            recommendations: ''
          });
          setTotalRegistered(0);
        }, 3000);
      } else {
        setError(data.error || 'Failed to submit report');
      }
    } catch (err) {
      setError('Network error. Make sure your backend server is running on http://localhost:5000');
      console.error('Submit error:', err);
    } finally {
      setLoading(false);
    }
  };

  const attendanceRate = formData.actual_students_present && totalRegistered
    ? ((formData.actual_students_present / totalRegistered) * 100).toFixed(1)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header */}
          <div className="border-b pb-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Lecturer Reporting Form</h1>
            <p className="text-gray-600">LUCT Faculty Reporting System</p>
            <p className="text-sm text-blue-600 mt-2">✅ Connected to Backend API</p>
          </div>

          {/* Success Message */}
          {submitted && (
            <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              <span>Report submitted successfully to database!</span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-6">
            {/* Basic Information Section */}
            <div className="bg-blue-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Basic Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Class *
                  </label>
                  <select
                    name="class_id"
                    value={formData.class_id}
                    onChange={handleClassChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Choose a class...</option>
                    {classes.map(cls => (
                      <option key={cls.class_id} value={cls.class_id}>
                        {cls.class_name} - {cls.course_name} ({cls.course_code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Week of Reporting *
                  </label>
                  <input
                    type="week"
                    name="week_of_reporting"
                    value={formData.week_of_reporting}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Date of Lecture *
                  </label>
                  <input
                    type="date"
                    name="date_of_lecture"
                    value={formData.date_of_lecture}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Scheduled Lecture Time *
                  </label>
                  <input
                    type="time"
                    name="scheduled_time"
                    value={formData.scheduled_time}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Venue Section */}
            <div className="bg-indigo-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Venue Information
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Venue *
                </label>
                <select
                  name="venue_id"
                  value={formData.venue_id}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                >
                  <option value="">Choose a venue...</option>
                  {venues.map(venue => (
                    <option key={venue.venue_id} value={venue.venue_id}>
                      {venue.venue_name} - {venue.building} (Capacity: {venue.capacity})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Attendance Section */}
            <div className="bg-green-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Attendance Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Registered Students
                  </label>
                  <div className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-lg font-semibold text-gray-700">
                    {totalRegistered || '-'}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Auto-filled from class</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Students Present *
                  </label>
                  <input
                    type="number"
                    name="actual_students_present"
                    value={formData.actual_students_present}
                    onChange={handleChange}
                    min="0"
                    max={totalRegistered || undefined}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="0"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Attendance Rate
                  </label>
                  <div className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-lg font-semibold text-green-600">
                    {attendanceRate}%
                  </div>
                </div>
              </div>
            </div>

            {/* Lecture Content Section */}
            <div className="bg-purple-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Lecture Content</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Topic Taught *
                  </label>
                  <input
                    type="text"
                    name="topic_taught"
                    value={formData.topic_taught}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Enter the topic covered in this lecture"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Learning Outcomes of the Topic *
                  </label>
                  <textarea
                    name="learning_outcomes"
                    value={formData.learning_outcomes}
                    onChange={handleChange}
                    rows="4"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Describe the learning outcomes achieved in this lecture..."
                    required
                  />
                </div>
              </div>
            </div>

            {/* Recommendations Section */}
            <div className="bg-yellow-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Lecturer's Recommendations</h2>
              <textarea
                name="recommendations"
                value={formData.recommendations}
                onChange={handleChange}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                placeholder="Enter any recommendations, observations, or feedback about this lecture session..."
              />
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className={`flex-1 ${loading ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'} text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center gap-2`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Report to Database
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setFormData({
                    class_id: '',
                    week_of_reporting: '',
                    date_of_lecture: '',
                    scheduled_time: '',
                    venue_id: '',
                    actual_students_present: '',
                    topic_taught: '',
                    learning_outcomes: '',
                    recommendations: ''
                  });
                  setTotalRegistered(0);
                  setError('');
                }}
                className="px-6 py-3 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold rounded-lg transition duration-200"
              >
                Clear Form
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}