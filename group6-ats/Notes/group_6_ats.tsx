import React, { useState } from 'react';
import { 
  Briefcase, 
  UserCircle, 
  CheckCircle, 
  XCircle, 
  Calendar, 
  FileText, 
  ChevronDown,
  Building,
  Mail,
  Phone,
  DollarSign,
  Clock,
  Upload
} from 'lucide-react';

// --- INITIAL MOCK DATA (Simulating MySQL Database) ---
const INITIAL_JOBS = [
  { id: 1, title: 'Senior Frontend Engineer', description: 'React and Tailwind expert needed.', department: 'Engineering', status: 'active', created_at: new Date().toISOString() },
  { id: 2, title: 'Product Manager', description: 'Lead cross-functional teams.', department: 'Product', status: 'active', created_at: new Date().toISOString() },
];

const INITIAL_CANDIDATES = [
  { id: 1, first_name: 'Alice', last_name: 'Smith', email: 'alice@example.com', phone: '555-0101', resume_url: 'https://resume.com/alice' },
  { id: 2, first_name: 'Bob', last_name: 'Jones', email: 'bob@example.com', phone: '555-0102', resume_url: 'https://resume.com/bob' },
  { id: 3, first_name: 'Charlie', last_name: 'Brown', email: 'charlie@example.com', phone: '555-0103', resume_url: 'https://resume.com/charlie' }
];

const INITIAL_APPLICATIONS = [
  { id: 1, job_id: 1, candidate_id: 1, status: 'applied', applied_date: new Date().toISOString() },
  { id: 2, job_id: 1, candidate_id: 2, status: 'shortlisted', applied_date: new Date().toISOString() },
  { id: 3, job_id: 2, candidate_id: 3, status: 'interview_scheduled', applied_date: new Date().toISOString() }
];

const INITIAL_INTERVIEWS = [
  { id: 1, application_id: 3, scheduled_time: '2026-07-15T10:00', interviewer_name: 'Diana Prince', notes: '', is_qualified: null }
];

const INITIAL_OFFERS = [];

// --- STATUS CONFIGURATION ---
const STATUS_COLORS = {
  applied: 'bg-blue-100 text-blue-800',
  shortlisted: 'bg-indigo-100 text-indigo-800',
  interview_scheduled: 'bg-purple-100 text-purple-800',
  interview_conducted: 'bg-yellow-100 text-yellow-800',
  qualified: 'bg-teal-100 text-teal-800',
  rejected: 'bg-red-100 text-red-800',
  offer_prepared: 'bg-orange-100 text-orange-800',
  offer_issued: 'bg-pink-100 text-pink-800',
  onboarded: 'bg-green-100 text-green-800',
};

const STATUS_LABELS = {
  applied: 'Applied',
  shortlisted: 'Shortlisted',
  interview_scheduled: 'Interview Scheduled',
  interview_conducted: 'Interview Conducted',
  qualified: 'Qualified',
  rejected: 'Rejected',
  offer_prepared: 'Offer Prepared',
  offer_issued: 'Offer Issued',
  onboarded: 'Onboarded',
};

export default function App() {
  // --- STATE MANAGEMENT ---
  const [currentRole, setCurrentRole] = useState('HR'); // Roles: 'HR', 'CANDIDATE'
  
  // Database Tables State
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [candidates, setCandidates] = useState(INITIAL_CANDIDATES);
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [interviews, setInterviews] = useState(INITIAL_INTERVIEWS);
  const [offers, setOffers] = useState(INITIAL_OFFERS);

  // Modal States
  const [activeModal, setActiveModal] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [toast, setToast] = useState(null);
  const [resumeUploaded, setResumeUploaded] = useState(false);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  // --- CORE SYSTEM FUNCTIONS (Simulating REST API Routes) ---

  // POST /api/jobs (HR Post Job)
  const handlePostJob = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newJob = {
      id: jobs.length + 1,
      title: formData.get('title'),
      description: formData.get('description'),
      department: formData.get('department'),
      status: 'active',
      created_at: new Date().toISOString()
    };
    setJobs([...jobs, newJob]);
    closeModal();
    showToast('New position successfully published!');
  };

  // POST /api/applications (Candidate Apply)
  const handleApply = (e) => {
    e.preventDefault();
    
    if (!resumeUploaded) {
      showToast('Please upload your resume before submitting.');
      return;
    }

    const formData = new FormData(e.target);
    const newCandidate = {
      id: candidates.length + 1,
      first_name: formData.get('first_name'),
      last_name: formData.get('last_name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      resume_url: 'https://group6.ats/mock-resume.pdf',
      created_at: new Date().toISOString()
    };
    
    const newApp = {
      id: applications.length + 1,
      job_id: selectedJob.id,
      candidate_id: newCandidate.id,
      status: 'applied',
      applied_date: new Date().toISOString()
    };

    setCandidates([...candidates, newCandidate]);
    setApplications([...applications, newApp]);
    closeModal();
    showToast('Application submitted successfully!');
  };

  // PATCH /api/applications/:id/shortlist (HR Shortlist)
  const handleShortlist = (appId, decision) => {
    const status = decision === 'yes' ? 'shortlisted' : 'rejected';
    updateApplicationStatus(appId, status);
    if (decision === 'yes') showToast('Candidate shortlisted successfully.');
  };

  // POST /api/interviews (HR Schedule Interview)
  const handleScheduleInterview = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newInterview = {
      id: interviews.length + 1,
      application_id: selectedApp.id,
      scheduled_time: formData.get('scheduled_time'),
      interviewer_name: formData.get('interviewer_name'),
      notes: '',
      is_qualified: null
    };
    
    setInterviews([...interviews, newInterview]);
    updateApplicationStatus(selectedApp.id, 'interview_scheduled');
    closeModal();
    showToast('Interview scheduled and invitation sent to applicant!');
  };

  // PATCH /api/interviews/:id/outcome (Interviewer Evaluate)
  const handleEvaluate = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const isQualified = formData.get('is_qualified') === 'true';
    const notes = formData.get('notes');
    
    // Update Interview Record
    const updatedInterviews = interviews.map(inv => {
      if (inv.application_id === selectedApp.id) {
        return { ...inv, notes, is_qualified: isQualified, conducted_at: new Date().toISOString() };
      }
      return inv;
    });
    setInterviews(updatedInterviews);

    // Route cleanly based on matrix gateway
    updateApplicationStatus(selectedApp.id, isQualified ? 'qualified' : 'rejected');
    closeModal();
    showToast('Evaluation logged successfully.');
  };

  // POST /api/offers (HR Prepare Offer)
  const handlePrepareOffer = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newOffer = {
      id: offers.length + 1,
      application_id: selectedApp.id,
      salary: parseFloat(formData.get('salary')),
      generated_letter_url: `https://group6.ats/offers/generated-${selectedApp.id}.pdf`,
      status: 'prepared'
    };
    
    setOffers([...offers, newOffer]);
    updateApplicationStatus(selectedApp.id, 'offer_prepared');
    closeModal();
    showToast('Offer document generated successfully.');
  };

  // PATCH /api/offers/:id/issue (HR Issue Offer)
  const handleIssueOffer = (appId) => {
    const updatedOffers = offers.map(o => o.application_id === appId ? { ...o, status: 'issued', issued_date: new Date().toISOString() } : o);
    setOffers(updatedOffers);
    updateApplicationStatus(appId, 'offer_issued');
    showToast('Offer issued to candidate!');
  };

  // PATCH /api/applications/:id/onboard (HR Finalize)
  const handleOnboard = (appId) => {
    updateApplicationStatus(appId, 'onboarded');
    showToast('Candidate onboarded successfully!');
  };

  // Helper: Update application status
  const updateApplicationStatus = (appId, newStatus) => {
    setApplications(apps => apps.map(app => app.id === appId ? { ...app, status: newStatus } : app));
  };

  // --- UI HELPERS ---
  const closeModal = () => {
    setActiveModal(null);
    setSelectedApp(null);
    setSelectedJob(null);
    setResumeUploaded(false);
  };

  const getCandidate = (id) => candidates.find(c => c.id === id);
  const getJob = (id) => jobs.find(j => j.id === id);
  const getInterview = (appId) => interviews.find(i => i.application_id === appId);

  // --- RENDERERS ---

  const renderCandidateView = () => (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Join Our Team</h1>
        <p className="text-gray-600">Discover your next career opportunity at Group 6.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {jobs.filter(j => j.status === 'active').map(job => (
          <div key={job.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                <span className="inline-flex items-center text-sm text-gray-500 mt-1">
                  <Building className="w-4 h-4 mr-1" /> {job.department}
                </span>
              </div>
            </div>
            <p className="text-gray-600 mb-6 line-clamp-3">{job.description}</p>
            <button 
              onClick={() => { setSelectedJob(job); setActiveModal('APPLY'); }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Apply Now
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderHRView = () => (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pipeline Dashboard</h1>
          <p className="text-gray-600 text-sm">Manage applications, evaluate candidates, and progress states.</p>
        </div>
        <button 
          onClick={() => setActiveModal('POST_JOB')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          + Post New Job
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 text-sm font-semibold text-gray-600">Candidate</th>
                <th className="p-4 text-sm font-semibold text-gray-600">Applied Job</th>
                <th className="p-4 text-sm font-semibold text-gray-600">Current Status</th>
                <th className="p-4 text-sm font-semibold text-gray-600 text-right">Actions Matrix</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {applications.map(app => {
                const candidate = getCandidate(app.candidate_id);
                const job = getJob(app.job_id);
                return (
                  <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <div className="font-medium text-gray-900">{candidate.first_name} {candidate.last_name}</div>
                      <div className="text-sm text-gray-500">{candidate.email}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-gray-900">{job.title}</div>
                      <div className="text-sm text-gray-500">{job.department}</div>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[app.status]}`}>
                        {STATUS_LABELS[app.status]}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end space-x-2">
                        {app.status === 'applied' && (
                          <>
                            <button onClick={() => handleShortlist(app.id, 'yes')} className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors tooltip" title="Shortlist">
                              <CheckCircle className="w-5 h-5" />
                            </button>
                            <button onClick={() => handleShortlist(app.id, 'no')} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Reject">
                              <XCircle className="w-5 h-5" />
                            </button>
                          </>
                        )}
                        {app.status === 'shortlisted' && (
                          <button onClick={() => { setSelectedApp(app); setActiveModal('SCHEDULE_INTERVIEW'); }} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-sm font-medium transition-colors">
                            Schedule Interview
                          </button>
                        )}
                        {app.status === 'interview_scheduled' && (
                          <button onClick={() => { setSelectedApp(app); setActiveModal('CONDUCT_INTERVIEW'); }} className="px-3 py-1.5 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg text-sm font-medium transition-colors">
                            Conduct Interview
                          </button>
                        )}
                        {app.status === 'qualified' && (
                          <button onClick={() => { setSelectedApp(app); setActiveModal('PREPARE_OFFER'); }} className="px-3 py-1.5 bg-teal-50 text-teal-700 hover:bg-teal-100 rounded-lg text-sm font-medium transition-colors">
                            Prepare Offer
                          </button>
                        )}
                        {app.status === 'offer_prepared' && (
                          <button onClick={() => handleIssueOffer(app.id)} className="px-3 py-1.5 bg-orange-50 text-orange-700 hover:bg-orange-100 rounded-lg text-sm font-medium transition-colors">
                            Issue Offer
                          </button>
                        )}
                        {app.status === 'offer_issued' && (
                          <button onClick={() => handleOnboard(app.id)} className="px-3 py-1.5 bg-pink-50 text-pink-700 hover:bg-pink-100 rounded-lg text-sm font-medium transition-colors">
                            Onboard & End
                          </button>
                        )}
                        {['onboarded', 'rejected'].includes(app.status) && (
                          <span className="text-sm text-gray-400 italic">Lifecycle complete</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {applications.length === 0 && (
            <div className="p-8 text-center text-gray-500">No applications in the pipeline.</div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* GLOBAL NAVIGATION & ROLE SWITCHER */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-2">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">Group 6 <span className="text-blue-600">ATS</span></span>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm font-medium text-gray-600">
                <span className="mr-2 hidden sm:inline-block">Viewing as:</span>
                <div className="relative">
                  <select 
                    value={currentRole}
                    onChange={(e) => setCurrentRole(e.target.value)}
                    className="appearance-none bg-gray-100 border-none rounded-lg py-2 pl-3 pr-8 text-gray-800 font-semibold cursor-pointer focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="HR">HR Administrator</option>
                    <option value="CANDIDATE">Candidate (Public)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-2 top-2.5 text-gray-500 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT AREA */}
      <main>
        {currentRole === 'CANDIDATE' && renderCandidateView()}
        {currentRole === 'HR' && renderHRView()}
      </main>

      {/* --- MODALS --- */}
      {activeModal && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* APPLY FORM MODAL */}
            {activeModal === 'APPLY' && (
              <form onSubmit={handleApply}>
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-bold text-gray-900">Apply for {selectedJob?.title}</h2>
                  <p className="text-sm text-gray-500 mt-1">Submit your profile metrics.</p>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                      <input name="first_name" required type="text" className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 border focus:ring-blue-500 focus:border-blue-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                      <input name="last_name" required type="text" className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 border focus:ring-blue-500 focus:border-blue-500 outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><Mail className="w-4 h-4 mr-1 text-gray-400"/> Email Address</label>
                    <input name="email" required type="email" className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 border focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><Phone className="w-4 h-4 mr-1 text-gray-400"/> Phone Number</label>
                    <input name="phone" required type="tel" className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 border focus:ring-blue-500 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><FileText className="w-4 h-4 mr-1 text-gray-400"/> Resume Document</label>
                    {!resumeUploaded ? (
                      <button 
                        type="button" 
                        onClick={() => setResumeUploaded(true)}
                        className="w-full flex items-center justify-center space-x-2 border-2 border-dashed border-gray-300 rounded-lg px-6 py-4 hover:border-blue-500 hover:bg-blue-50 transition-colors text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                      >
                        <Upload className="w-5 h-5 text-gray-400" />
                        <span className="font-medium">Click to Upload Resume</span>
                      </button>
                    ) : (
                      <div className="w-full flex items-center justify-between border border-green-200 bg-green-50 rounded-lg px-4 py-3">
                        <div className="flex items-center space-x-2 text-green-700">
                          <CheckCircle className="w-5 h-5" />
                          <span className="font-medium text-sm">resume_document.pdf added</span>
                        </div>
                        <button type="button" onClick={() => setResumeUploaded(false)} className="text-sm text-green-600 hover:text-green-800 font-medium">
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 rounded-b-2xl">
                  <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg transition-colors shadow-sm">Submit Application</button>
                </div>
              </form>
            )}

            {/* POST JOB MODAL */}
            {activeModal === 'POST_JOB' && (
              <form onSubmit={handlePostJob}>
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-bold text-gray-900">Post New Job</h2>
                  <p className="text-sm text-gray-500 mt-1">Publish a discrete job entry to the public portal.</p>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                    <input name="title" required type="text" className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 border focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="e.g. Senior Product Designer" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                    <select name="department" required className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 border focus:ring-blue-500 focus:border-blue-500 outline-none">
                      <option value="">Select Department...</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Product">Product</option>
                      <option value="Design">Design</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Sales">Sales</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea name="description" required rows="4" className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 border focus:ring-blue-500 focus:border-blue-500 outline-none resize-none" placeholder="Detail the job requirements and responsibilities..."></textarea>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 rounded-b-2xl">
                  <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg transition-colors shadow-sm">Publish Job</button>
                </div>
              </form>
            )}

            {/* SCHEDULE INTERVIEW MODAL */}
            {activeModal === 'SCHEDULE_INTERVIEW' && (
              <form onSubmit={handleScheduleInterview}>
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-bold text-gray-900">Schedule Evaluation</h2>
                  <p className="text-sm text-gray-500 mt-1">Assign chronological matrix slot & notify candidate.</p>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                    <input name="scheduled_time" required type="datetime-local" className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 border focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Assign Interviewer</label>
                    <select name="interviewer_name" required className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 border focus:ring-indigo-500 focus:border-indigo-500 outline-none">
                      <option value="">Select Department Head...</option>
                      <option value="Diana Prince">Diana Prince (Engineering)</option>
                      <option value="Bruce Wayne">Bruce Wayne (Product)</option>
                      <option value="Clark Kent">Clark Kent (Design)</option>
                    </select>
                  </div>
                  
                  {selectedApp && (
                    <div className="mt-4 p-4 bg-indigo-50 rounded-lg border border-indigo-100 flex items-start space-x-3">
                      <Mail className="w-5 h-5 mt-0.5 text-indigo-600 flex-shrink-0" />
                      <div className="text-sm">
                        <strong className="block mb-1 text-indigo-900">Candidate Notification Payload</strong>
                        <p className="text-indigo-700">An automated email containing the selected date, time, and meeting instructions will be dispatched to <strong>{getCandidate(selectedApp.candidate_id)?.email}</strong>.</p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 rounded-b-2xl">
                  <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white font-medium hover:bg-indigo-700 rounded-lg transition-colors shadow-sm">Confirm & Send Invite</button>
                </div>
              </form>
            )}

            {/* CONDUCT INTERVIEW MODAL */}
            {activeModal === 'CONDUCT_INTERVIEW' && (
              <form onSubmit={handleEvaluate}>
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-bold text-gray-900">Evaluation Interface</h2>
                  <p className="text-sm text-gray-500 mt-1">Resolve binary technical qualification gate.</p>
                </div>
                <div className="p-6 space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Technical Feedback Notes</label>
                    <textarea name="notes" required rows="4" className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 border focus:ring-purple-500 focus:border-purple-500 outline-none resize-none" placeholder="Detail the candidate's performance..."></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Qualification Gateway Decision</label>
                    <div className="flex space-x-4">
                      <label className="flex-1 cursor-pointer">
                        <input type="radio" name="is_qualified" value="true" required className="peer sr-only" />
                        <div className="p-3 text-center border rounded-lg peer-checked:bg-teal-50 peer-checked:border-teal-500 peer-checked:text-teal-700 hover:bg-gray-50 transition-colors">
                          <CheckCircle className="w-6 h-6 mx-auto mb-1" />
                          <span className="font-medium text-sm">Pass (Qualified)</span>
                        </div>
                      </label>
                      <label className="flex-1 cursor-pointer">
                        <input type="radio" name="is_qualified" value="false" required className="peer sr-only" />
                        <div className="p-3 text-center border rounded-lg peer-checked:bg-red-50 peer-checked:border-red-500 peer-checked:text-red-700 hover:bg-gray-50 transition-colors">
                          <XCircle className="w-6 h-6 mx-auto mb-1" />
                          <span className="font-medium text-sm">Fail (Rejected)</span>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 rounded-b-2xl">
                  <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-purple-600 text-white font-medium hover:bg-purple-700 rounded-lg transition-colors shadow-sm">Submit Evaluation</button>
                </div>
              </form>
            )}

            {/* PREPARE OFFER MODAL */}
            {activeModal === 'PREPARE_OFFER' && (
              <form onSubmit={handlePrepareOffer}>
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-bold text-gray-900">Configure Offer</h2>
                  <p className="text-sm text-gray-500 mt-1">Bind payroll variables to legal templates.</p>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">Annual Salary Config</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                      </div>
                      <input name="salary" required type="number" min="0" step="1000" className="w-full border-gray-300 rounded-lg shadow-sm pl-9 pr-3 py-2 border focus:ring-teal-500 focus:border-teal-500 outline-none" placeholder="120000" />
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 rounded-b-2xl">
                  <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-teal-600 text-white font-medium hover:bg-teal-700 rounded-lg transition-colors shadow-sm">Generate Document</button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-gray-900 text-white px-6 py-3 rounded-lg shadow-2xl flex items-center space-x-3 z-50 animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle className="w-5 h-5 text-green-400" />
          <span className="font-medium text-sm">{toast}</span>
        </div>
      )}
    </div>
  );
}