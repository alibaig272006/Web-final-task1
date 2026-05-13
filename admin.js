const { useState, useMemo } = React;

const initialTeachers = [];

const defaultForm = {
  id: null,
  name: '',
  email: '',
  qualification: '',
  department: 'Information Technology',
  groups: '',
  maxGroups: 4,
  officeLocation: ''
};

function AdminApp() {
  const [view, setView] = useState('dashboard');
  const [teachers, setTeachers] = useState(initialTeachers);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [search, setSearch] = useState('');

  const filteredTeachers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return teachers;
    return teachers.filter((teacher) => {
      return (
        teacher.name.toLowerCase().includes(term) ||
        teacher.department.toLowerCase().includes(term) ||
        teacher.qualification.toLowerCase().includes(term) ||
        (teacher.officeLocation || '').toLowerCase().includes(term)
      );
    });
  }, [search, teachers]);

  const totalGroups = teachers.reduce((sum, teacher) => sum + teacher.groups.length, 0);
  const limitReachedCount = teachers.filter((teacher) => teacher.groups.length >= teacher.maxGroups).length;

  const navigate = (target, teacher = null) => {
    setSelectedTeacher(teacher);
    if (target === 'add') {
      setForm(defaultForm);
    }
    if (teacher && target === 'edit') {
      setForm({
        id: teacher.id,
        name: teacher.name,
        email: teacher.email,
        qualification: teacher.qualification,
        department: teacher.department,
        groups: teacher.groups.join(', '),
        maxGroups: teacher.maxGroups,
        officeLocation: teacher.officeLocation || ''
      });
    }
    setView(target);
  };

  const saveTeacher = (event) => {
    event.preventDefault();
    const groupList = form.groups
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const teacherData = {
      id: form.id || Math.max(0, ...teachers.map((t) => t.id)) + 1,
      name: form.name.trim() || 'Unnamed Supervisor',
      email: form.email.trim() || 'unknown@university.edu',
      qualification: form.qualification.trim() || 'Not specified',
      department: form.department,
      groups: groupList,
      maxGroups: Number(form.maxGroups) || 4,
      officeLocation: form.officeLocation.trim() || 'Main Campus'
    };

    if (form.id) {
      setTeachers((prev) => prev.map((teacher) => (teacher.id === form.id ? teacherData : teacher)));
    } else {
      setTeachers((prev) => [teacherData, ...prev]);
    }

    setView('dashboard');
    setSelectedTeacher(null);
  };

  const deleteTeacher = (teacherId) => {
    if (!window.confirm('Are you sure you want to remove this teacher?')) return;
    setTeachers((prev) => prev.filter((teacher) => teacher.id !== teacherId));
    setView('dashboard');
  };

  const handleInput = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const renderDashboard = () => (
    <div className="page-panel">
      <div className="panel-top">
        <div>
          <p className="eyebrow">Admin Dashboard</p>
          <h1>Supervisor Management Overview</h1>
              <p className="subtitle">
                View and manage faculty supervision loads, including assigned student groups and capacity utilization.
              </p>
        </div>
        <button className="primary-button" onClick={() => navigate('add')}>
          + Add Supervisor
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-title">Supervisors</span>
          <strong>{teachers.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-title">Total Groups</span>
          <strong>{totalGroups}</strong>
        </div>
        <div className="stat-card warning-card">
          <span className="stat-title">Reached Limit</span>
          <strong>{limitReachedCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-title">Available Slots</span>
          <strong>{teachers.reduce((sum, teacher) => sum + Math.max(0, teacher.maxGroups - teacher.groups.length), 0)}</strong>
        </div>
      </div>

      <section className="teacher-grid">
        {teachers.map((teacher) => {
          const used = teacher.groups.length;
          const percent = Math.round((used / teacher.maxGroups) * 100);
          const full = used >= teacher.maxGroups;

          return (
            <article key={teacher.id} className="teacher-card">
              <div className="teacher-card-header">
                <div>
                  <h2>{teacher.name}</h2>
                  <p className="metadata">{teacher.department} · {teacher.qualification}</p>
                </div>
                <span className={`status-pill ${full ? 'status-full' : 'status-ok'}`}>
                  {full ? 'Limit Reached' : 'Accepting Groups'}
                </span>
              </div>

              <div className="teacher-details-row">
                <div>
                  <span className="detail-label">Groups</span>
                  <p>{used}/{teacher.maxGroups}</p>
                </div>
                <div>
                  <span className="detail-label">Office Location</span>
                  <p>{teacher.officeLocation || 'Main Campus'}</p>
                </div>
              </div>

              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${Math.min(percent, 100)}%`, backgroundColor: full ? '#dc2626' : '#2563eb' }} />
              </div>
              <p className="progress-caption">{percent}% of capacity used</p>

              <div className="card-actions">
                <button className="secondary-button" onClick={() => navigate('details', teacher)}>
                  View Details
                </button>
                <button className="secondary-button" onClick={() => navigate('edit', teacher)}>
                  Edit
                </button>
                <button className="text-button danger-text" onClick={() => deleteTeacher(teacher.id)}>
                  Remove
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );

  const renderTeacherList = () => (
    <div className="page-panel">
      <div className="panel-top">
        <div>
          <p className="eyebrow">Teacher Management</p>
          <h1>Supervisor Directory</h1>
          <p className="subtitle">Search, review, edit, or remove supervisors from the course guidance team.</p>
        </div>
        <button className="primary-button" onClick={() => navigate('add')}>
          + Add Supervisor
        </button>
      </div>

      <div className="table-card">
        <div className="table-header">
          <input
            type="text"
            placeholder="Search by name, department, or qualification"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="table-row header-row">
          <div>Name</div>
          <div>Department</div>
          <div>Groups</div>
          <div>Limit Status</div>
          <div>Actions</div>
        </div>

        {filteredTeachers.map((teacher) => (
          <div key={teacher.id} className="table-row">
            <div>{teacher.name}</div>
            <div>{teacher.department}</div>
            <div>{teacher.groups.length}/{teacher.maxGroups}</div>
            <div>{teacher.groups.length >= teacher.maxGroups ? 'Full' : 'Open'}</div>
            <div className="action-row">
              <button className="tiny-button" onClick={() => navigate('details', teacher)}>View</button>
              <button className="tiny-button" onClick={() => navigate('edit', teacher)}>Edit</button>
              <button className="tiny-button danger-text" onClick={() => deleteTeacher(teacher.id)}>Remove</button>
            </div>
          </div>
        ))}

        {filteredTeachers.length === 0 && (
          <div className="empty-state">No supervisors match your search.</div>
        )}
      </div>
    </div>
  );

  const renderDetails = () => {
    if (!selectedTeacher) return null;
    const used = selectedTeacher.groups.length;
    const percent = Math.round((used / selectedTeacher.maxGroups) * 100);

    return (
      <div className="page-panel">
        <div className="panel-top">
          <div>
            <p className="eyebrow">Supervisor Details</p>
            <h1>{selectedTeacher.name}</h1>
            <p className="subtitle">A complete profile of the assigned supervisor and their active groups.</p>
          </div>
          <div className="button-row">
            <button className="secondary-button" onClick={() => navigate('edit', selectedTeacher)}>
              Edit Profile
            </button>
            <button className="text-button" onClick={() => navigate('dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>

        <div className="detail-panel">
          <div className="detail-card">
            <h2>Professional Summary</h2>
            <p><strong>Qualification:</strong> {selectedTeacher.qualification}</p>
            <p><strong>Department:</strong> {selectedTeacher.department}</p>
            <p><strong>Email:</strong> {selectedTeacher.email}</p>
            <p><strong>Office Location:</strong> {selectedTeacher.officeLocation || 'Main Campus'}</p>
          </div>

          <div className="detail-card">
            <h2>Group Supervision</h2>
            <p><strong>Total Groups:</strong> {used} / {selectedTeacher.maxGroups}</p>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${Math.min(percent, 100)}%`, backgroundColor: selectedTeacher.groups.length >= selectedTeacher.maxGroups ? '#dc2626' : '#2563eb' }} />
            </div>
            <p className="progress-caption">{percent}% capacity used</p>
            {selectedTeacher.groups.length >= selectedTeacher.maxGroups && (
              <p className="limit-warning">This supervisor has reached the maximum group limit.</p>
            )}
            <div className="groups-list">
              {selectedTeacher.groups.map((group, index) => (
                <span key={group} className="group-chip">{group}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderForm = () => (
    <div className="page-panel">
      <div className="panel-top">
        <div>
          <p className="eyebrow">{view === 'edit' ? 'Edit Supervisor' : 'Add Supervisor'}</p>
          <h1>{view === 'edit' ? 'Update Teacher Profile' : 'Add New Teacher'}</h1>
          <p className="subtitle">Fill in supervisor details for your final year project management.</p>
        </div>
        <button className="text-button" onClick={() => navigate('dashboard')}>Cancel</button>
      </div>

      <form className="form-card" onSubmit={saveTeacher}>
        <div className="form-row-grid">
          <label>
            Full Name
            <input name="name" value={form.name} onChange={handleInput} placeholder="Name" required />
          </label>
          <label>
            Email Address
            <input name="email" type="email" value={form.email} onChange={handleInput} placeholder="teacher@university.edu" required />
          </label>
          <label>
            Qualification
            <input name="qualification" value={form.qualification} onChange={handleInput} placeholder="e.g PhD Computer Science" required />
          </label>
          <label>
            Department
            <select name="department" value={form.department} onChange={handleInput}>
              <option>Computer Science</option>
              <option>Information Technology</option>
              <option>Software Engineering</option>
              <option>Artificial Intelligence</option>
              <option>Data Science</option>
            </select>
          </label>
          <label>
            Maximum Groups
            <input name="maxGroups" type="number" min="1" max="10" value={form.maxGroups} onChange={handleInput} />
          </label>
          <label>
            Office Location
            <input name="officeLocation" type="text" value={form.officeLocation} onChange={handleInput} placeholder="Building B, Room 312" />
          </label>
        </div>

        <div className="form-actions">
          <button className="primary-button" type="submit">{view === 'edit' ? 'Save Changes' : 'Create Supervisor'}</button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="admin-root">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; font-family: Inter, system-ui, sans-serif; background: #eff6ff; color: #0f172a; }
        button { cursor: pointer; }
        .admin-root { display: flex; min-height: 100vh; }
        .sidebar { width: 280px; padding: 32px 24px; background: linear-gradient(180deg, #1e3a8a 0%, #2563eb 100%); color: white; display: flex; flex-direction: column; }
        .brand { display: flex; align-items: center; gap: 14px; margin-bottom: 32px; }
        .brand-dot { width: 42px; height: 42px; border-radius: 12px; background: #f8fafc; color: #1e293b; display: grid; place-items: center; font-weight: 800; }
        .brand-title { font-size: 18px; font-weight: 700; letter-spacing: 0.02em; }
        .brand-subtitle { font-size: 12px; opacity: 0.82; margin-top: 4px; }
        .nav-menu { display: flex; flex-direction: column; gap: 12px; margin-top: 24px; flex: 1; }
        .nav-item { border: none; border-radius: 14px; padding: 14px 18px; text-align: left; color: white; background: rgba(255,255,255,0.08); font-weight: 600; transition: background 0.25s ease; }
        .nav-item.active, .nav-item:hover { background: rgba(255,255,255,0.18); }
        .nav-item span { margin-left: 10px; }
        .sidebar-footer { margin-top: auto; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.16); font-size: 12px; opacity: 0.85; }
        .content-area { flex: 1; padding: 32px 40px; }
        .top-bar { display: flex; justify-content: space-between; gap: 16px; align-items: center; flex-wrap: wrap; margin-bottom: 28px; }
        .eyebrow { text-transform: uppercase; letter-spacing: 0.16em; opacity: 0.8; margin-bottom: 8px; font-size: 12px; }
        h1 { font-size: clamp(2rem, 2.5vw, 2.7rem); margin: 0; }
        .subtitle { max-width: 680px; margin-top: 12px; color: #475569; line-height: 1.75; }
        .primary-button { border: none; border-radius: 14px; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: white; padding: 14px 22px; font-size: 14px; font-weight: 700; transition: transform 0.2s ease; }
        .primary-button:hover { transform: translateY(-1px); }
        .secondary-button { border: 1px solid #e2e8f0; border-radius: 12px; background: white; color: #0f172a; padding: 12px 16px; font-weight: 600; }
        .secondary-button:hover { background: #f8fafc; }
        .text-button { border: none; background: transparent; color: #2563eb; font-weight: 700; padding: 0; }
        .text-button:hover { text-decoration: underline; }
        .danger-text { color: #dc2626; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; margin-top: 24px; }
        .stat-card { background: white; border-radius: 18px; padding: 24px; box-shadow: 0 18px 40px rgba(15,23,42,0.05); }
        .stat-title { color: #64748b; letter-spacing: 0.08em; text-transform: uppercase; font-size: 11px; }
        .stat-card strong { display: block; margin-top: 18px; font-size: 2rem; }
        .warning-card { border-left: 4px solid #f59e0b; }
        .page-panel { max-width: 1200px; margin: 0 auto; }
        .teacher-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; margin-top: 30px; }
        .teacher-card { background: white; border-radius: 24px; padding: 24px; box-shadow: 0 18px 40px rgba(15,23,42,0.05); display: flex; flex-direction: column; gap: 20px; }
        .teacher-card-header { display: flex; justify-content: space-between; gap: 20px; align-items: flex-start; }
        .metadata { color: #475569; margin-top: 8px; }
        .status-pill { padding: 9px 14px; border-radius: 999px; font-weight: 700; font-size: 13px; }
        .status-ok { background: rgba(59, 130, 246, 0.15); color: #1e40af; }
        .status-full { background: rgba(220, 38, 38, 0.14); color: #991b1b; }
        .teacher-details-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
        .detail-label { color: #64748b; display: block; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.08em; font-size: 11px; }
        .progress-bar { background: #e2e8f0; height: 10px; border-radius: 999px; overflow: hidden; }
        .progress-fill { height: 100%; border-radius: 999px; }
        .progress-caption { color: #64748b; font-size: 13px; margin-top: 8px; }
        .card-actions { display: flex; flex-wrap: wrap; gap: 12px; }
        .table-card { background: white; border-radius: 24px; box-shadow: 0 18px 40px rgba(15,23,42,0.05); padding: 22px; margin-top: 24px; }
        .table-header { display: flex; justify-content: flex-end; margin-bottom: 18px; }
        .table-header input { width: 100%; max-width: 420px; border: 1px solid #dbeafe; border-radius: 14px; padding: 12px 16px; font-size: 14px; }
        .table-row { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1.4fr; gap: 12px; align-items: center; padding: 16px 0; border-bottom: 1px solid #e2e8f0; }
        .header-row { font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em; border-bottom: 1px solid #cbd5e1; }
        .action-row { display: flex; gap: 10px; flex-wrap: wrap; }
        .tiny-button { border: 1px solid #e2e8f0; border-radius: 10px; background: white; padding: 8px 12px; color: #0f172a; font-size: 13px; }
        .empty-state { padding: 28px 0; text-align: center; color: #64748b; }
        .detail-panel { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 22px; margin-top: 22px; }
        .detail-card { background: white; border-radius: 24px; padding: 24px; box-shadow: 0 18px 40px rgba(15,23,42,0.05); }
        .detail-card h2 { margin-top: 0; }
        .groups-list { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
        .group-chip { background: #e0f2fe; color: #0369a1; padding: 10px 14px; border-radius: 16px; font-weight: 700; }
        .limit-warning { margin-top: 12px; color: #b91c1c; font-weight: 700; }
        .form-card { background: white; border-radius: 24px; padding: 28px; box-shadow: 0 18px 40px rgba(15,23,42,0.05); margin-top: 24px; }
        .form-row-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
        .form-card label { display: flex; flex-direction: column; gap: 10px; font-weight: 600; color: #0f172a; }
        .form-card input, .form-card select, .form-card textarea { border: 1px solid #dbeafe; border-radius: 14px; padding: 14px 16px; font-size: 14px; font-family: inherit; background: #f8fafc; }
        .form-card textarea { resize: vertical; min-height: 120px; }
        .full-width { grid-column: 1 / -1; }
        .form-actions { display: flex; justify-content: flex-end; margin-top: 22px; }
        .sidebar-footer { font-size: 12px; line-height: 1.7; }
        .button-row { display: flex; gap: 12px; flex-wrap: wrap; }
        @media (max-width: 1080px) {
          .teacher-grid, .stats-grid { grid-template-columns: repeat(1, minmax(0, 1fr)); }
          .detail-panel { grid-template-columns: 1fr; }
          .form-row-grid { grid-template-columns: 1fr; }
          .table-row { grid-template-columns: 1.4fr 1fr 1fr 1fr 1.4fr; }
        }
        @media (max-width: 820px) {
          .admin-root { flex-direction: column; }
          .sidebar { width: 100%; position: sticky; top: 0; z-index: 10; }
          .content-area { padding: 20px; }
          .stats-grid, .teacher-grid, .detail-panel { gap: 16px; }
          .table-row { grid-template-columns: 1fr; row-gap: 10px; padding: 16px 0; }
          .header-row { display: none; }
          .table-card { padding: 18px; }
        }
      `}</style>

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-dot">F</div>
          <div>
            <div className="brand-title">FYP Manager</div>
            <div className="brand-subtitle">University Admin</div>
          </div>
        </div>

        <div className="nav-menu">
          <button className={`nav-item ${view === 'dashboard' ? 'active' : ''}`} onClick={() => navigate('dashboard')}>
            Dashboard
          </button>
          <button className={`nav-item ${view === 'teachers' ? 'active' : ''}`} onClick={() => navigate('teachers')}>
            Supervisors
          </button>
          <button className={`nav-item ${view === 'add' ? 'active' : ''}`} onClick={() => navigate('add')}>
            Add Supervisor
          </button>
        </div>

        <div className="sidebar-footer">
          <p>Foundation University Rawalpindi Campuss</p>
          <p>Project Supervision System</p>
        </div>
      </aside>

      <main className="content-area">
        {view === 'dashboard' && renderDashboard()}
        {view === 'teachers' && renderTeacherList()}
        {view === 'details' && renderDetails()}
        {(view === 'add' || view === 'edit') && renderForm()}
      </main>
    </div>
  );
}

const container = document.getElementById('root');
if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(<AdminApp />);
}
