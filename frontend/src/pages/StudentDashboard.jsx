import { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Search } from 'lucide-react';
import { apiRequest } from '../api/client';
import Navbar from '../components/Navbar';

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('available');
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [coursesRes, enrollmentsRes] = await Promise.all([
        apiRequest('/courses'),
        apiRequest('/enrollments/my'),
      ]);
      setCourses(coursesRes.courses || []);
      setEnrollments(enrollmentsRes.enrollments || []);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const enrolledCourseIds = new Set(enrollments.map((e) => e.courseId));
  const openCount = courses.filter((c) => new Date() <= new Date(c.startDate)).length;
  const closedCount = courses.length - openCount;
  const xp = enrollments.length * 50;
  const level = Math.floor(xp / 100) + 1;
  const xpInLevel = xp % 100;

  const filteredCourses = courses.filter((c) => {
    const isClosed = new Date() > new Date(c.startDate);
    const isEnrolled = enrolledCourseIds.has(c.id);
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (statusFilter === 'OPEN') return !isClosed;
    if (statusFilter === 'CLOSED') return isClosed;
    if (statusFilter === 'ENROLLED') return isEnrolled;
    return true;
  });

  const handleEnroll = async (courseId) => {
    setFeedback({ type: '', message: '' });
    setEnrollingId(courseId);
    try {
      await apiRequest('/enrollments', {
        method: 'POST',
        body: JSON.stringify({ courseId }),
      });
      setFeedback({ type: 'success', message: 'Enrolled! +50 XP earned.' });
      await fetchData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setEnrollingId(null);
    }
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  return (
    <>
      <Navbar />
      <main className="container">
        <h1>Course Problemset</h1>
        <p className="subtitle">Enroll in upcoming courses before their start date deadline</p>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Courses</div>
            <div className="stat-value">{courses.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Open for Enrollment</div>
            <div className="stat-value" style={{ color: 'var(--status-open-text)' }}>
              {openCount}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Closed</div>
            <div className="stat-value" style={{ color: 'var(--status-closed-text)' }}>
              {closedCount}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">My Enrolled</div>
            <div className="stat-value" style={{ color: 'var(--accent-primary)' }}>
              {enrollments.length}
            </div>
          </div>
        </div>

        {feedback.message && (
          <div className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {feedback.message}
          </div>
        )}

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'available' ? 'active' : ''}`}
            onClick={() => setActiveTab('available')}
          >
            All Courses ({courses.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'enrolled' ? 'active' : ''}`}
            onClick={() => setActiveTab('enrolled')}
          >
            My Enrollments ({enrollments.length})
          </button>
        </div>

        {loading ? (
          <div className="card">Loading courses...</div>
        ) : activeTab === 'available' ? (
          <div className="card">
            <div className="filter-bar">
              <div style={{ position: 'relative', flex: '1 1 240px' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 11,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                  }}
                />
                <input
                  type="text"
                  placeholder="Search courses..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ paddingLeft: 34 }}
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: 160 }}
              >
                <option value="ALL">All Status</option>
                <option value="OPEN">Open</option>
                <option value="CLOSED">Closed</option>
                <option value="ENROLLED">Enrolled</option>
              </select>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Course</th>
                    <th>Instructor</th>
                    <th>Start Date</th>
                    <th>State</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.map((course) => {
                    const isClosed = new Date() > new Date(course.startDate);
                    const isEnrolled = enrolledCourseIds.has(course.id);

                    return (
                      <tr key={course.id}>
                        <td>
                          {isEnrolled ? (
                            <CheckCircle2 size={17} color="#00b8a3" />
                          ) : isClosed ? (
                            <Lock size={16} color="#ff375f" />
                          ) : (
                            <span style={{ color: 'var(--text-secondary)' }}>—</span>
                          )}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{course.title}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                            {course.description}
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{course.instructorName}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{formatDate(course.startDate)}</td>
                        <td>
                          <span className={`badge ${isClosed ? 'badge-closed' : 'badge-open'}`}>
                            {isClosed ? 'Closed' : 'Open'}
                          </span>
                        </td>
                        <td>
                          {isEnrolled ? (
                            <button type="button" className="btn btn-secondary" disabled>
                              Enrolled
                            </button>
                          ) : isClosed ? (
                            <button type="button" className="btn btn-secondary" disabled>
                              Closed
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-primary"
                              disabled={enrollingId === course.id}
                              onClick={() => handleEnroll(course.id)}
                            >
                              {enrollingId === course.id ? 'Enrolling...' : 'Enroll'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : enrollments.length === 0 ? (
          <div className="card">You have not enrolled in any courses yet.</div>
        ) : (
          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Instructor</th>
                  <th>Start Date</th>
                  <th>Enrolled On</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.courseTitle}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{item.instructorName}</td>
                    <td>{formatDate(item.startDate)}</td>
                    <td>{formatDate(item.enrolledAt)}</td>
                    <td>
                      <span className="badge badge-open">{item.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
