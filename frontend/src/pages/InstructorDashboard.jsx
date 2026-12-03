import { useEffect, useState } from 'react';
import { Calendar, PlusCircle, Users } from 'lucide-react';
import { apiRequest } from '../api/client';
import Navbar from '../components/Navbar';

export default function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/courses/instructor');
      setCourses(data.courses || []);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    setSubmitting(true);
    try {
      await apiRequest('/courses', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          startDate: new Date(startDate).toISOString(),
        }),
      });
      setTitle('');
      setDescription('');
      setStartDate('');
      setFeedback({ type: 'success', message: 'Course created successfully.' });
      await fetchCourses();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewStudents = async (course) => {
    setSelectedCourse(course);
    setLoadingStudents(true);
    try {
      const data = await apiRequest(`/courses/${course.id}/enrollments`);
      setEnrolledStudents(data.students || []);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoadingStudents(false);
    }
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

  return (
    <>
      <Navbar />
      <main className="container">
        <h1>Instructor Dashboard</h1>
        <p className="subtitle">Create courses with enrollment deadlines and view enrolled students</p>

        {feedback.message && (
          <div className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {feedback.message}
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 20,
            alignItems: 'start',
          }}
        >
          <section className="card">
            <h2>Create New Course</h2>
            <form onSubmit={handleCreateCourse}>
              <div className="form-group">
                <label htmlFor="course-title">Course Title</label>
                <input
                  id="course-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Full Stack Web Development"
                />
              </div>
              <div className="form-group">
                <label htmlFor="course-desc">Description</label>
                <textarea
                  id="course-desc"
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief overview of the course..."
                />
              </div>
              <div className="form-group">
                <label htmlFor="course-start">Start Date (Enrollment Deadline)</label>
                <input
                  id="course-start"
                  type="datetime-local"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                <PlusCircle size={16} />
                {submitting ? 'Creating...' : 'Create Course'}
              </button>
            </form>
          </section>

          <section className="card">
            <h2>My Courses ({courses.length})</h2>
            {loading ? (
              <p>Loading courses...</p>
            ) : courses.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>No courses created yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {courses.map((course) => {
                  const isStarted = new Date() > new Date(course.startDate);
                  return (
                    <div
                      key={course.id}
                      style={{
                        border: '1px solid var(--border-default)',
                        borderRadius: 6,
                        padding: 14,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          marginBottom: 6,
                        }}
                      >
                        <strong>{course.title}</strong>
                        <span className={`badge ${isStarted ? 'badge-closed' : 'badge-open'}`}>
                          {isStarted ? 'Started (Closed)' : 'Upcoming (Open)'}
                        </span>
                      </div>
                      <p style={{ margin: '0 0 8px', color: 'var(--text-secondary)' }}>
                        {course.description}
                      </p>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 8,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 12,
                            color: 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <Calendar size={13} /> {formatDate(course.startDate)}
                        </span>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => handleViewStudents(course)}
                        >
                          <Users size={14} /> View Students ({course.enrolledCount})
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {selectedCourse && (
          <section className="card" style={{ marginTop: 20 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <h2 style={{ margin: 0 }}>Enrolled Students — {selectedCourse.title}</h2>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedCourse(null)}
              >
                Close
              </button>
            </div>
            {loadingStudents ? (
              <p>Loading students...</p>
            ) : enrolledStudents.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>
                No students have enrolled in this course yet.
              </p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Email</th>
                      <th>Enrolled On</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrolledStudents.map((s) => (
                      <tr key={s.enrollmentId}>
                        <td style={{ fontWeight: 500 }}>{s.name}</td>
                        <td>{s.email}</td>
                        <td>{formatDate(s.enrolledAt)}</td>
                        <td>
                          <span className="badge badge-open">{s.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
}
