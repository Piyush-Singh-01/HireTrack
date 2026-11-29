import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowLeft, 
  FileText, 
  Pen, 
  Upload,
  FileUp,
  Sparkles,
  Briefcase, 
  User, 
  Calendar, 
  Clock, 
  ArrowRight,
  X
} from 'lucide-react';
import OfferLetterStepper from './OfferLetterStepper';
import OfferLetterPreviewFrame from './OfferLetterPreviewFrame';
import { OFFER_COLORS } from '../../utils/offerLetterPreview';

const colors = OFFER_COLORS;

/**
 * SelectTemplate (UI Component)
 * Focused on rendering the Step 1 Template & Theme Selection layout:
 * - Color theme selector chips
 * - Template category cards (Default, Customize Layouts, Your Own Offer Letter)
 * - Dynamic brand-neutral live previews using organization branding
 * - Candidate profile summary card
 * - Full-screen live template preview modal
 */
const SelectTemplate = ({
  status: propStatus,
  jobId: propJobId,
  candidate: propCandidate,
  jobDescription,
  profileData,
  existingTemplate,
  selectedTemplate: propSelectedTemplate,
  onSelectTemplate: propOnSelectTemplate,
  selectedColor: propSelectedColor,
  onSelectColor: propOnSelectColor,
  previewModal: propPreviewModal,
  onOpenPreview: propOnOpenPreview,
  onClosePreview: propOnClosePreview,
  getInitials: propGetInitials,
  formatInterviewDate: propFormatInterviewDate,
  onBack: propOnBack,
  onProceed: propOnProceed,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state || {};

  const status = propStatus !== undefined ? propStatus : state.status;
  const jobId = propJobId !== undefined ? propJobId : state.jobId;
  const candidate = propCandidate !== undefined ? propCandidate : state.candidate;

  // Local state fallbacks for standalone usage
  const [localTemplate, setLocalTemplate] = useState('default');
  const [localColor, setLocalColor] = useState('blue');
  const [localPreviewModal, setLocalPreviewModal] = useState({ isOpen: false, templateKey: null, title: '' });

  const selectedTemplate = propSelectedTemplate !== undefined ? propSelectedTemplate : localTemplate;
  const setSelectedTemplate = propOnSelectTemplate || setLocalTemplate;

  const selectedColor = propSelectedColor !== undefined ? propSelectedColor : localColor;
  const setSelectedColor = propOnSelectColor || setLocalColor;

  const previewModal = propPreviewModal !== undefined ? propPreviewModal : localPreviewModal;
  const openPreview = propOnOpenPreview || ((templateKey, title) => setLocalPreviewModal({ isOpen: true, templateKey, title }));
  const closePreview = propOnClosePreview || (() => setLocalPreviewModal({ isOpen: false, templateKey: null, title: '' }));

  const isCustomOwnSelected = selectedTemplate === 'custom_editor' || selectedTemplate === 'custom_pdf';
  const isCustomizeSelected = selectedTemplate === 'customize1' || selectedTemplate === 'customize2';

  const buildPreviewData = (templateKey) => ({
    selectedTemplate: templateKey,
    selectedColor,
    companyName: existingTemplate?.companyName || profileData?.organizationName || profileData?.companyName || 'Your Company',
    companyAddress: existingTemplate?.companyAddress || profileData?.companyAddress || '',
    logo: existingTemplate?.logo || profileData?.companyLogo || null,
    candidateName: candidate?.name || 'Candidate Name',
    position: jobDescription?.jobTitle || candidate?.jobDetails?.jobTitle || candidate?.position || 'Software Developer',
    employmentType: existingTemplate?.employmentType || 'Employee',
    salary: existingTemplate?.salary || 'Competitive Package',
    stipend: existingTemplate?.stipend || '15000',
    location: existingTemplate?.location || jobDescription?.location || 'Remote',
    website: existingTemplate?.website || 'www.yourcompany.com',
    email: profileData?.businessEmail || 'hr@yourcompany.com',
    phone: profileData?.contactNumber || '+91 98765 43210',
    senderName: existingTemplate?.senderName || profileData?.userName || 'Hiring Team',
    customBody: existingTemplate?.customBody || '',
  });

  // Fallback candidate initials
  const getInitials = propGetInitials || ((name) => {
    if (!name) return '??';
    return name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().substring(0, 2);
  });

  // Fallback interview date formatting
  const formatInterviewDate = propFormatInterviewDate || ((date, time) => {
    if (!date) return 'Not Scheduled';
    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) return 'Not Scheduled';
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return 'Not Scheduled';
    }
  });

  const handleBack = () => {
    if (propOnBack) {
      propOnBack();
    } else {
      navigate('/viewApplicants', { state: { status, jobId, tab: 'Hired' } });
    }
  };

  const handleProceed = () => {
    const payload = { jobId, status, candidate, selectedTemplate, selectedColor };
    if (propOnProceed) {
      propOnProceed(payload);
    } else {
      navigate('/offerletter', { state: payload });
    }
  };

  return (
    <div className="w-full min-h-screen bg-slate-50/50 p-6 md:p-10 font-sans text-slate-800">
      
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          type="button"
          onClick={handleBack}
          className="p-1 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
          title="Back to candidates"
        >
          <ArrowLeft className="w-6 h-6 text-slate-700" />
        </button>
        <h1 className="text-3xl font-bold text-[#1e3a8a]">Send Offer Letter</h1>
      </div>

      {/* Stepper */}
      <OfferLetterStepper currentStep={1} />

      {/* Main Content Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm max-w-7xl mx-auto">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
          
          {/* Left Column: Template Selection (Spans 7 cols) */}
          <div className="xl:col-span-7">
            <h2 className="text-xl font-semibold mb-1 text-slate-900">Select Template</h2>
            <p className="text-gray-500 mb-6 text-sm">Choose how you want to create the offer letter</p>

            {/* Color Selection */}
            <div className="mb-8">
              <h3 className="text-sm font-medium mb-3 text-slate-800">Select Theme Color</h3>
              <div className="flex flex-wrap gap-3">
                {colors.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedColor(c.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all cursor-pointer ${
                      selectedColor === c.id 
                        ? 'border-blue-500 bg-blue-50/50 shadow-[0_2px_10px_rgba(59,130,246,0.15)] ring-1 ring-blue-500' 
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                    }`}
                  >
                    <span 
                      className="w-4 h-4 rounded-full shadow-inner border border-black/10"
                      style={{ backgroundColor: c.code }}
                    />
                    <span className={`text-sm font-medium ${selectedColor === c.id ? 'text-blue-700' : 'text-slate-600'}`}>
                      {c.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Template Variant Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {/* Default Template Card */}
              <div 
                className={`rounded-xl p-5 relative cursor-pointer bg-white transition-colors ${
                  selectedTemplate === 'default' 
                    ? 'border-2 border-blue-500 shadow-sm' 
                    : 'border border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedTemplate('default')}
              >
                <input 
                  type="radio" 
                  name="template" 
                  className="absolute top-4 left-4 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer" 
                  checked={selectedTemplate === 'default'}
                  onChange={() => setSelectedTemplate('default')}
                />
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-center font-medium text-slate-800 mb-1 text-sm">Default Template</h3>
                <p className="text-center text-xs text-gray-500 px-1 leading-relaxed">
                  Clean brand-neutral standard offer letter
                </p>
              </div>

              {/* Customize Template Card */}
              <div 
                className={`rounded-xl p-5 relative cursor-pointer bg-white transition-colors ${
                  isCustomizeSelected
                    ? 'border-2 border-blue-500 shadow-sm' 
                    : 'border border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedTemplate('customize1')}
              >
                <input 
                  type="radio" 
                  name="template" 
                  className="absolute top-4 left-4 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer" 
                  checked={isCustomizeSelected}
                  onChange={() => setSelectedTemplate('customize1')}
                />
                <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-3">
                  <Pen className="w-5 h-5 text-green-600" />
                </div>
                <h3 className="text-center font-medium text-slate-800 mb-1 text-sm">Designer Layouts</h3>
                <p className="text-center text-xs text-gray-500 px-1 leading-relaxed">
                  Modern header & color layouts for your brand
                </p>
              </div>

              {/* Custom Own Offer Letter Card */}
              <div 
                className={`rounded-xl p-5 relative cursor-pointer bg-white transition-colors ${
                  isCustomOwnSelected
                    ? 'border-2 border-blue-500 shadow-sm' 
                    : 'border border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedTemplate('custom_editor')}
              >
                <input 
                  type="radio" 
                  name="template" 
                  className="absolute top-4 left-4 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer" 
                  checked={isCustomOwnSelected}
                  onChange={() => setSelectedTemplate('custom_editor')}
                />
                <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-5 h-5 text-purple-600" />
                </div>
                <h3 className="text-center font-medium text-slate-800 mb-1 text-sm">Your Own Offer Letter</h3>
                <p className="text-center text-xs text-gray-500 px-1 leading-relaxed">
                  Write your own template or upload your PDF
                </p>
              </div>
            </div>

            {/* Template Preview Section */}
            {selectedTemplate === 'default' ? (
              <div className="border border-gray-100 rounded-xl p-6 bg-white shadow-[0_0_15px_rgba(0,0,0,0.03)]">
                <h3 className="text-sm font-medium mb-4 text-slate-800">Live Template Preview</h3>
                <div className="bg-[#f0f4fc] rounded-lg p-5 flex gap-6 items-center">
                  <div 
                    className="bg-white shadow-sm border border-gray-200 rounded shrink-0 overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all"
                    onClick={() => openPreview('default', 'Default Template')}
                  >
                    <OfferLetterPreviewFrame data={buildPreviewData('default')} scale={0.11} title="Default Template Preview" />
                  </div>
                  <div className="flex flex-col items-start">
                    <h4 className="font-semibold text-slate-900 mb-1">Default Offer Letter</h4>
                    <p className="text-xs text-gray-600 mb-3 leading-relaxed">
                      Clean, brand-neutral offer letter using your own organization name, logo, and theme color.
                    </p>
                    <button 
                      type="button"
                      onClick={() => openPreview('default', 'Default Template')}
                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                    >
                      Preview Template
                    </button>
                  </div>
                </div>
              </div>
            ) : isCustomizeSelected ? (
              <div className="flex flex-col gap-6">
                {[
                  {
                    key: 'customize1',
                    title: 'Designer Layout 1',
                    desc: 'Centered logo with modern opposing wave header and clean border footer.',
                  },
                  {
                    key: 'customize2',
                    title: 'Designer Layout 2',
                    desc: 'Left-aligned logo with geometric accent stripes and clean contact bar.',
                  },
                ].map((tpl) => (
                  <div 
                    key={tpl.key}
                    className={`border rounded-xl p-6 bg-white shadow-[0_0_15px_rgba(0,0,0,0.03)] cursor-pointer transition-all ${
                      selectedTemplate === tpl.key ? 'border-blue-500 ring-1 ring-blue-500' : 'border-gray-100'
                    }`}
                    onClick={() => setSelectedTemplate(tpl.key)}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm font-medium text-slate-800">Live Template Preview</h3>
                      <input 
                        type="radio" 
                        name="subTemplate" 
                        checked={selectedTemplate === tpl.key}
                        onChange={() => setSelectedTemplate(tpl.key)}
                        className="w-4 h-4 text-blue-600 cursor-pointer"
                      />
                    </div>
                    <div className="bg-[#f0f4fc] rounded-lg p-5 flex gap-6 items-center">
                      <div 
                        className="bg-white shadow-sm border border-gray-200 rounded shrink-0 overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all"
                        onClick={(e) => {
                          e.stopPropagation();
                          openPreview(tpl.key, tpl.title);
                        }}
                      >
                        <OfferLetterPreviewFrame data={buildPreviewData(tpl.key)} scale={0.11} title={`${tpl.title} Preview`} />
                      </div>
                      <div className="flex flex-col items-start">
                        <h4 className="font-semibold text-slate-900 mb-1">{tpl.title}</h4>
                        <p className="text-xs text-gray-600 mb-3 leading-relaxed">
                          {tpl.desc}
                        </p>
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openPreview(tpl.key, tpl.title);
                          }}
                          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                        >
                          Preview Template
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                {/* Custom Offer Letter Editor Option */}
                <div 
                  className={`border rounded-xl p-6 bg-white shadow-[0_0_15px_rgba(0,0,0,0.03)] cursor-pointer transition-all ${
                    selectedTemplate === 'custom_editor' ? 'border-blue-500 ring-1 ring-blue-500' : 'border-gray-100'
                  }`}
                  onClick={() => setSelectedTemplate('custom_editor')}
                >
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-600" />
                      <h3 className="text-sm font-medium text-slate-800">Option 1: Write Custom Offer Letter</h3>
                    </div>
                    <input 
                      type="radio" 
                      name="ownTemplate" 
                      checked={selectedTemplate === 'custom_editor'}
                      onChange={() => setSelectedTemplate('custom_editor')}
                      className="w-4 h-4 text-blue-600 cursor-pointer"
                    />
                  </div>
                  <div className="bg-[#f0f4fc] rounded-lg p-5 flex gap-6 items-center">
                    <div 
                      className="bg-white shadow-sm border border-gray-200 rounded shrink-0 overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        openPreview('custom_editor', 'Custom Offer Letter Editor');
                      }}
                    >
                      <OfferLetterPreviewFrame data={buildPreviewData('custom_editor')} scale={0.11} title="Custom Editor Preview" />
                    </div>
                    <div className="flex flex-col items-start">
                      <h4 className="font-semibold text-slate-900 mb-1">Custom Letter with Placeholders</h4>
                      <p className="text-xs text-gray-600 mb-3 leading-relaxed">
                        Write your own custom offer letter wording using dynamic variables like {"{{candidateName}}"}, {"{{position}}"}, and {"{{compensation}}"} with your company letterhead.
                      </p>
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openPreview('custom_editor', 'Custom Offer Letter Editor');
                        }}
                        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                      >
                        Preview Letterhead
                      </button>
                    </div>
                  </div>
                </div>

                {/* Upload Own PDF Option */}
                <div 
                  className={`border rounded-xl p-6 bg-white shadow-[0_0_15px_rgba(0,0,0,0.03)] cursor-pointer transition-all ${
                    selectedTemplate === 'custom_pdf' ? 'border-blue-500 ring-1 ring-blue-500' : 'border-gray-100'
                  }`}
                  onClick={() => setSelectedTemplate('custom_pdf')}
                >
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                      <FileUp className="w-4 h-4 text-blue-600" />
                      <h3 className="text-sm font-medium text-slate-800">Option 2: Upload Your Own PDF Offer Letter</h3>
                    </div>
                    <input 
                      type="radio" 
                      name="ownTemplate" 
                      checked={selectedTemplate === 'custom_pdf'}
                      onChange={() => setSelectedTemplate('custom_pdf')}
                      className="w-4 h-4 text-blue-600 cursor-pointer"
                    />
                  </div>
                  <div className="bg-[#f0f4fc] rounded-lg p-5 flex gap-6 items-center">
                    <div className="w-20 h-28 bg-white shadow-sm border border-dashed border-blue-300 rounded shrink-0 flex flex-col items-center justify-center text-blue-600">
                      <Upload className="w-6 h-6 mb-1" />
                      <span className="text-[10px] font-semibold">PDF</span>
                    </div>
                    <div className="flex flex-col items-start">
                      <h4 className="font-semibold text-slate-900 mb-1">Upload Ready-Made PDF</h4>
                      <p className="text-xs text-gray-600 mb-3 leading-relaxed">
                        Already have your own signed company offer letter PDF? Upload it in the next step and send it directly to the candidate.
                      </p>
                      <span className="text-xs font-medium text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
                        Upload in next step
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Selected Candidate (Spans 5 cols) */}
          <div className="xl:col-span-5">
            <h2 className="text-lg font-medium mb-4 text-slate-900">Selected Candidate</h2>
            
            <div className="bg-white border border-gray-200 rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.05)] overflow-hidden">
              {/* Candidate Header */}
              <div className="bg-[#f0f4fc] p-6 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#0052cc] text-white flex items-center justify-center text-2xl font-semibold shrink-0">
                  {getInitials(candidate?.name)}
                </div>
                <div>
                  <h3 className="text-xl font-medium text-slate-900 mb-1">
                    {candidate?.name || 'Unknown Candidate'}
                  </h3>
                  <p className="text-gray-500 text-sm mb-0.5">
                    {candidate?.email || candidate?.candidate?.email || 'N/A'}
                  </p>
                  <p className="text-gray-500 text-sm">
                    {candidate?.contactNumber || candidate?.mobile || candidate?.candidate?.mobile || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Candidate Details */}
              <div className="p-6 flex flex-col gap-5">
                <div className="grid grid-cols-[140px_1fr] items-center">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Briefcase className="w-4 h-4" />
                    <span className="text-sm">Position</span>
                  </div>
                  <span className="text-sm text-slate-800 font-medium">
                    {jobDescription?.jobTitle || candidate?.jobDetails?.jobTitle || candidate?.position || 'N/A'}
                  </span>
                </div>

                <div className="grid grid-cols-[140px_1fr] items-center">
                  <div className="flex items-center gap-2 text-gray-500">
                    <User className="w-4 h-4" />
                    <span className="text-sm">Department</span>
                  </div>
                  <span className="text-sm text-slate-800 font-medium">
                    {jobDescription?.department || candidate?.jobDetails?.department || candidate?.department || 'N/A'}
                  </span>
                </div>

                <div className="grid grid-cols-[140px_1fr] items-center">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">Interview date</span>
                  </div>
                  <span className="text-sm text-slate-800 font-medium">
                    {formatInterviewDate(
                      candidate?.interviewDate || candidate?.interviewSchedule?.interviewDate,
                      candidate?.interviewTime || candidate?.interviewSchedule?.interviewTime
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-[140px_1fr] items-center">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">Status</span>
                  </div>
                  <div>
                    <span className="px-3 py-1 bg-green-100 text-green-600 text-xs font-medium rounded capitalize">
                      {candidate?.profileStatus || candidate?.status || 'Hired'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Footer Action */}
      <div className="max-w-7xl mx-auto mt-6 flex justify-end">
        <button 
          type="button"
          onClick={handleProceed}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-medium transition-colors cursor-pointer"
        >
          Next: Candidate Details
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Preview Modal */}
      {previewModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 md:p-8">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0">
              <h3 className="font-bold text-slate-800">
                {previewModal.title} Preview
              </h3>
              <button 
                type="button"
                onClick={closePreview}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            
            {/* Modal Body - Live A4 Preview */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-100 flex justify-center">
              <div className="shadow-xl border border-gray-200 rounded-sm overflow-hidden bg-white">
                <OfferLetterPreviewFrame
                  data={buildPreviewData(previewModal.templateKey || selectedTemplate)}
                  scale={0.75}
                  title={`${previewModal.title} Full View`}
                />
              </div>
            </div>
            
            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 flex justify-end gap-3 bg-white">
              <button 
                type="button"
                onClick={closePreview}
                className="px-6 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
              <button 
                type="button"
                onClick={() => {
                  closePreview();
                  handleProceed();
                }}
                className="px-6 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
              >
                Use this template
              </button>
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
};

export default SelectTemplate;
