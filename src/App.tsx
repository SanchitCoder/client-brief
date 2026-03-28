import { useState, useEffect } from 'react';
import {
  Building2,
  Target,
  Users,
  Palette,
  Settings,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Copy,
  Printer,
  Mail,
  RotateCw,
  CreditCard as Edit,
  Trash2,
  Plus,
  X,
  ExternalLink,
  AlertCircle,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { N8N_BRIEF_WEBHOOK_URL } from './n8nWebhook';

interface FormData {
  businessName: string;
  industry: string;
  industryOther: string;
  businessType: string;
  yearsInOperation: string;
  businessLocation: string;
  website: string;
  noWebsite: boolean;
  primaryGoals: string[];
  secondaryGoals: string[];
  keyServices: string[];
  usps: string[];
  competitors: string[];
  noCompetitors: boolean;
  audienceDescription: string;
  ageRange: [number, number];
  genderFocus: string;
  locationTags: string[];
  audienceIncome: string;
  painPoints: string[];
  businessModel: string;
  targetCompanySize: string;
  brandColors: string[];
  brandTone: string[];
  designStyle: string;
  typography: string;
  brandTagline: string;
  noTagline: boolean;
  brandAssets: string[];
  mustHaveFeatures: string[];
  integrations: string[];
  platform: string;
  timeline: string;
  budget: string;
  additionalNotes: string;
}

const initialFormData: FormData = {
  businessName: '',
  industry: '',
  industryOther: '',
  businessType: '',
  yearsInOperation: '',
  businessLocation: '',
  website: '',
  noWebsite: false,
  primaryGoals: [],
  secondaryGoals: [],
  keyServices: ['', '', ''],
  usps: ['', '', ''],
  competitors: ['', ''],
  noCompetitors: false,
  audienceDescription: '',
  ageRange: [25, 45],
  genderFocus: 'All Genders',
  locationTags: [],
  audienceIncome: '',
  painPoints: ['', ''],
  businessModel: 'B2C',
  targetCompanySize: '',
  brandColors: ['#0EA5E9', '#1E293B', '#F59E0B'],
  brandTone: [],
  designStyle: '',
  typography: 'No Preference',
  brandTagline: '',
  noTagline: false,
  brandAssets: [],
  mustHaveFeatures: [],
  integrations: [],
  platform: 'No Preference',
  timeline: '',
  budget: '',
  additionalNotes: ''
};

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [webhookStatus, setWebhookStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [webhookThankYou, setWebhookThankYou] = useState<string | null>(null);
  const [briefId, setBriefId] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showNewBriefConfirm, setShowNewBriefConfirm] = useState(false);

  const totalSteps = 6;

  const stepIcons = [Building2, Target, Users, Palette, Settings, CheckCircle2];
  const stepLabels = ['Industry', 'Goals', 'Audience', 'Brand', 'Features', 'Review'];

  useEffect(() => {
    const id = `EWA-BRIEF-${Math.floor(100000 + Math.random() * 900000)}`;
    setBriefId(id);
  }, []);

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.businessName.trim()) {
        newErrors.businessName = 'Business name is required';
      }
      if (!formData.industry) {
        newErrors.industry = 'Please select an industry';
      }
      if (formData.industry === 'Other (specify)' && !formData.industryOther.trim()) {
        newErrors.industryOther = 'Please specify the industry';
      }
      if (!formData.businessType) {
        newErrors.businessType = 'Please select a business type';
      }
    }

    if (step === 2) {
      if (formData.primaryGoals.length === 0) {
        newErrors.primaryGoals = 'Please select at least one primary goal';
      }
      const filledServices = formData.keyServices.filter(s => s.trim());
      if (filledServices.length === 0) {
        newErrors.keyServices = 'Please add at least one service or product';
      }
      const filledUsps = formData.usps.filter(u => u.trim());
      if (filledUsps.length === 0) {
        newErrors.usps = 'Please add at least one USP';
      }
    }

    if (step === 3) {
      if (!formData.audienceDescription.trim()) {
        newErrors.audienceDescription = 'Audience description is required';
      } else if (formData.audienceDescription.trim().length < 50) {
        newErrors.audienceDescription = 'Please provide at least 50 characters';
      }
    }

    if (step === 4) {
      if (formData.brandTone.length === 0) {
        newErrors.brandTone = 'Please select at least one brand personality trait';
      }
      if (!formData.designStyle) {
        newErrors.designStyle = 'Please select a design style';
      }
    }

    if (step === 5) {
      if (formData.mustHaveFeatures.length === 0) {
        newErrors.mustHaveFeatures = 'Please select at least one must-have feature';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep === 5) {
        sendToWebhook();
      }
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const extractThankYouFromJson = (data: unknown): string | null => {
    if (data == null) return null;
    if (typeof data === 'string' && data.trim()) return data.trim();
    if (typeof data !== 'object') return null;
    const o = data as Record<string, unknown>;
    for (const key of ['message', 'thankYou', 'thank_you', 'text', 'body']) {
      const v = o[key];
      if (typeof v === 'string' && v.trim()) return v.trim();
    }
    const nested = o.data;
    if (nested && typeof nested === 'object') {
      const d = nested as Record<string, unknown>;
      for (const key of ['message', 'thankYou', 'text']) {
        const v = d[key];
        if (typeof v === 'string' && v.trim()) return v.trim();
      }
    }
    return null;
  };

  const sendToWebhook = async () => {
    setWebhookStatus('sending');
    setWebhookThankYou(null);

    const payload = {
      briefId,
      timestamp: new Date().toISOString(),
      businessOverview: {
        businessName: formData.businessName,
        industry: formData.industry === 'Other (specify)' ? formData.industryOther : formData.industry,
        businessType: formData.businessType,
        yearsInOperation: formData.yearsInOperation,
        businessLocation: formData.businessLocation,
        website: formData.noWebsite ? 'No website yet' : formData.website
      },
      goalsAndOfferings: {
        primaryGoals: formData.primaryGoals,
        secondaryGoals: formData.secondaryGoals,
        keyServices: formData.keyServices.filter(s => s.trim()),
        usps: formData.usps.filter(u => u.trim()),
        competitors: formData.noCompetitors ? [] : formData.competitors.filter(c => c.trim())
      },
      targetAudience: {
        description: formData.audienceDescription,
        ageRange: formData.ageRange,
        genderFocus: formData.genderFocus,
        location: formData.locationTags,
        incomeLevel: formData.audienceIncome,
        painPoints: formData.painPoints.filter(p => p.trim()),
        businessModel: formData.businessModel,
        targetCompanySize: formData.targetCompanySize
      },
      brandIdentity: {
        colors: formData.brandColors,
        tone: formData.brandTone,
        designStyle: formData.designStyle,
        typography: formData.typography,
        tagline: formData.noTagline ? 'No tagline yet' : formData.brandTagline,
        assets: formData.brandAssets
      },
      featuresAndIntegrations: {
        mustHaveFeatures: formData.mustHaveFeatures,
        integrations: formData.integrations,
        platform: formData.platform,
        timeline: formData.timeline,
        budget: formData.budget,
        additionalNotes: formData.additionalNotes
      }
    };

    try {
      const response = await fetch(N8N_BRIEF_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        mode: 'cors',
      });

      if (response.ok) {
        let fromWorkflow: string | null = null;
        const ct = response.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          try {
            fromWorkflow = extractThankYouFromJson(await response.json());
          } catch {
            /* empty or invalid JSON body */
          }
        }
        setWebhookThankYou(fromWorkflow);
        setWebhookStatus('success');
      } else {
        setWebhookThankYou(null);
        setWebhookStatus('error');
      }
    } catch {
      setWebhookThankYou(null);
      setWebhookStatus('error');
    }
  };

  const calculateProgress = (): number => {
    const fieldGroups = [
      [formData.businessName, formData.industry, formData.businessType],
      [formData.primaryGoals.length > 0, formData.keyServices.filter(s => s.trim()).length > 0],
      [formData.audienceDescription.length >= 50],
      [formData.brandTone.length > 0, formData.designStyle],
      [formData.mustHaveFeatures.length > 0],
      []
    ];

    let totalFields = 0;
    let filledFields = 0;

    fieldGroups.forEach((group, index) => {
      if (index < currentStep) {
        totalFields += group.length || 1;
        filledFields += group.filter(f => f).length || 0;
      }
    });

    return totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 0;
  };

  const calculateBriefScore = (): number => {
    let score = 0;
    const maxScore = 100;

    if (formData.businessName) score += 5;
    if (formData.industry) score += 5;
    if (formData.businessType) score += 5;
    if (formData.yearsInOperation) score += 3;
    if (formData.businessLocation) score += 3;
    if (formData.website || formData.noWebsite) score += 2;

    if (formData.primaryGoals.length > 0) score += 8;
    if (formData.secondaryGoals.length > 0) score += 3;
    if (formData.keyServices.filter(s => s.trim()).length >= 3) score += 8;
    if (formData.usps.filter(u => u.trim()).length >= 2) score += 5;
    if (formData.competitors.filter(c => c.trim()).length > 0 || formData.noCompetitors) score += 3;

    if (formData.audienceDescription.length >= 50) score += 10;
    if (formData.genderFocus) score += 2;
    if (formData.locationTags.length > 0) score += 3;
    if (formData.audienceIncome) score += 3;
    if (formData.painPoints.filter(p => p.trim()).length > 0) score += 5;

    if (formData.brandColors.length >= 2) score += 5;
    if (formData.brandTone.length >= 2) score += 5;
    if (formData.designStyle) score += 5;
    if (formData.brandTagline || formData.noTagline) score += 2;

    if (formData.mustHaveFeatures.length >= 5) score += 10;
    if (formData.integrations.length > 0) score += 3;
    if (formData.timeline) score += 3;
    if (formData.budget) score += 3;

    return Math.min(score, maxScore);
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setCurrentStep(1);
    setErrors({});
    setWebhookStatus('idle');
    setWebhookThankYou(null);
    setShowResetConfirm(false);
    setShowNewBriefConfirm(false);
    const id = `EWA-BRIEF-${Math.floor(100000 + Math.random() * 900000)}`;
    setBriefId(id);
  };

  const copyBriefToClipboard = () => {
    const briefText = generateBriefText();
    navigator.clipboard.writeText(briefText);
    alert('Brief copied to clipboard!');
  };

  const generateBriefText = (): string => {
    return `EXPONENTIAL WORLD AI - CLIENT BRIEF
Generated: ${new Date().toLocaleString()}
Brief ID: ${briefId}

🏢 BUSINESS OVERVIEW
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Business Name: ${formData.businessName}
Industry: ${formData.industry === 'Other (specify)' ? formData.industryOther : formData.industry}
Business Type: ${formData.businessType}
Years in Operation: ${formData.yearsInOperation || 'Not specified'}
Location/Market: ${formData.businessLocation || 'Not specified'}
Website: ${formData.noWebsite ? 'No website yet' : formData.website || 'Not specified'}

🎯 GOALS & OFFERINGS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Primary Goals: ${formData.primaryGoals.join(', ') || 'None selected'}
Secondary Goals: ${formData.secondaryGoals.join(', ') || 'None selected'}

Key Services/Products:
${formData.keyServices.filter(s => s.trim()).map((s, i) => `${i + 1}. ${s}`).join('\n') || 'None listed'}

Unique Selling Points:
${formData.usps.filter(u => u.trim()).map((u, i) => `${i + 1}. ${u}`).join('\n') || 'None listed'}

Competitors: ${formData.noCompetitors ? 'No known competitors' : formData.competitors.filter(c => c.trim()).join(', ') || 'None listed'}

👥 TARGET AUDIENCE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Description: ${formData.audienceDescription}
Age Range: ${formData.ageRange[0]} - ${formData.ageRange[1]} years
Gender Focus: ${formData.genderFocus}
Location: ${formData.locationTags.join(', ') || 'Not specified'}
Income Level: ${formData.audienceIncome || 'Not specified'}
Business Model: ${formData.businessModel}
${formData.businessModel === 'B2B' && formData.targetCompanySize ? `Target Company Size: ${formData.targetCompanySize}` : ''}

Customer Pain Points:
${formData.painPoints.filter(p => p.trim()).map((p, i) => `${i + 1}. ${p}`).join('\n') || 'None listed'}

🎨 BRAND IDENTITY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Brand Colors: ${formData.brandColors.join(', ')}
Brand Tone: ${formData.brandTone.join(', ') || 'Not specified'}
Design Style: ${formData.designStyle || 'Not specified'}
Typography: ${formData.typography}
Tagline: ${formData.noTagline ? 'No tagline yet' : formData.brandTagline || 'Not specified'}
Existing Assets: ${formData.brandAssets.join(', ') || 'None'}

⚙️ FEATURES & INTEGRATIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Must-Have Features:
${formData.mustHaveFeatures.map((f, i) => `${i + 1}. ${f}`).join('\n') || 'None selected'}

Integrations Required:
${formData.integrations.length > 0 ? formData.integrations.map((int, i) => `${i + 1}. ${int}`).join('\n') : 'No integrations needed'}

Platform Preference: ${formData.platform}
Timeline: ${formData.timeline || 'Not specified'}
Budget Range: ${formData.budget || 'Not specified'}

Additional Notes:
${formData.additionalNotes || 'None'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Generated by Exponential World AI - Client Brief Extractor`;
  };

  const progress = calculateProgress();

  return (
    <div className="min-h-screen bg-slate-50 pb-[max(1rem,env(safe-area-inset-bottom,0px))]">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm pt-[env(safe-area-inset-top,0px)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 sm:gap-y-0">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-none sm:flex-none sm:gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-sky-600 sm:h-10 sm:w-10">
                <Cpu className="h-5 w-5 text-white sm:h-6 sm:w-6" />
              </div>
              <div className="min-w-0">
                <h1
                  className="text-base font-bold leading-tight text-slate-900 sm:text-xl"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  <span className="text-sky-600">Exponential World</span>{' '}
                  <span className="bg-gradient-to-r from-sky-500 to-sky-700 bg-clip-text text-transparent">AI</span>
                </h1>
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500 sm:text-xs">Client Brief Extractor</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
              <div className="flex items-center gap-1.5 rounded-full bg-sky-500 px-2.5 py-1.5 text-xs font-semibold text-white sm:hidden">
                {currentStep}/{totalSteps}
              </div>
              <div className="hidden items-center gap-2 rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-white sm:flex">
                Step {currentStep} of {totalSteps}
              </div>
              {currentStep < 6 && (
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  className="touch-manipulation text-xs font-medium text-slate-500 transition-colors hover:text-slate-700 sm:text-sm"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-sky-100 bg-sky-50">
          <div className="max-w-7xl mx-auto px-3 py-1.5 sm:px-6 sm:py-2 lg:px-8">
            <p
              className="text-center text-[11px] leading-snug text-sky-900 sm:text-sm"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              <span className="sm:hidden">Smarter websites with structured client insights</span>
              <span className="hidden sm:inline">
                Powered by Exponential World AI — Build smarter websites with structured client insights
              </span>
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
            <div className="relative mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 sm:mt-0 sm:h-2">
              <div
                className="absolute left-0 top-0 h-full bg-gradient-to-r from-sky-400 to-sky-600 transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="-mx-1 flex snap-x snap-mandatory items-start justify-between gap-0.5 overflow-x-auto py-2 [scrollbar-width:none] sm:mx-0 sm:snap-none sm:gap-1 sm:overflow-visible sm:py-3 [&::-webkit-scrollbar]:hidden">
              {stepLabels.map((label, index) => {
                const StepIcon = stepIcons[index];
                const stepNumber = index + 1;
                const isActive = stepNumber === currentStep;
                const isCompleted = stepNumber < currentStep;

                return (
                  <div
                    key={stepNumber}
                    className="flex min-w-[2.75rem] flex-none snap-center flex-col items-center gap-0.5 sm:min-w-0 sm:flex-1 sm:snap-none"
                  >
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 sm:h-9 sm:w-9 ${
                        isCompleted
                          ? 'bg-green-500 text-white'
                          : isActive
                          ? 'bg-sky-500 text-white ring-2 ring-sky-100 sm:ring-4'
                          : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : <StepIcon className="h-4 w-4" />}
                    </div>
                    <span
                      className={`hidden text-center text-[10px] font-medium leading-tight sm:block sm:text-xs ${
                        isActive ? 'text-sky-600' : 'text-slate-400'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="pb-2 text-right">
              <span className="text-xs font-semibold text-sky-600 sm:text-sm">{progress}% complete</span>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-[12.75rem] sm:pt-[14.25rem] md:pt-[15.5rem] lg:pt-64 pb-20 sm:pb-16">
        <div className="mx-auto max-w-4xl px-3 sm:px-6 lg:px-8">
          {currentStep === 1 && (
            <Step1
              formData={formData}
              updateFormData={updateFormData}
              errors={errors}
              onNext={nextStep}
            />
          )}

          {currentStep === 2 && (
            <Step2
              formData={formData}
              updateFormData={updateFormData}
              errors={errors}
              onNext={nextStep}
              onPrev={prevStep}
            />
          )}

          {currentStep === 3 && (
            <Step3
              formData={formData}
              updateFormData={updateFormData}
              errors={errors}
              onNext={nextStep}
              onPrev={prevStep}
            />
          )}

          {currentStep === 4 && (
            <Step4
              formData={formData}
              updateFormData={updateFormData}
              errors={errors}
              onNext={nextStep}
              onPrev={prevStep}
            />
          )}

          {currentStep === 5 && (
            <Step5
              formData={formData}
              updateFormData={updateFormData}
              errors={errors}
              onNext={nextStep}
              onPrev={prevStep}
            />
          )}

          {currentStep === 6 && (
            <Step6
              formData={formData}
              briefId={briefId}
              webhookStatus={webhookStatus}
              webhookThankYou={webhookThankYou}
              onResend={sendToWebhook}
              onEdit={() => setCurrentStep(1)}
              onNewBrief={() => setShowNewBriefConfirm(true)}
              onCopyBrief={copyBriefToClipboard}
              briefScore={calculateBriefScore()}
              generateBriefText={generateBriefText}
            />
          )}
        </div>
      </main>

      {showResetConfirm && (
        <ConfirmModal
          title="Reset Form?"
          message="Are you sure you want to reset the form? All your data will be lost."
          onConfirm={resetForm}
          onCancel={() => setShowResetConfirm(false)}
        />
      )}

      {showNewBriefConfirm && (
        <ConfirmModal
          title="Start New Brief?"
          message="Are you sure you want to start a new brief? Current data will be cleared."
          onConfirm={resetForm}
          onCancel={() => setShowNewBriefConfirm(false)}
        />
      )}
    </div>
  );
}

function Step1({ formData, updateFormData, errors, onNext }: any) {
  const industries = [
    'Technology & SaaS',
    'E-commerce & Retail',
    'Real Estate & Property',
    'Healthcare & Wellness',
    'Education & E-Learning',
    'Finance & Fintech',
    'Professional Services',
    'Hospitality & Travel',
    'Food & Beverage',
    'Manufacturing & Industrial',
    'Non-Profit & NGO',
    'Media & Entertainment',
    'Fashion & Lifestyle',
    'Automotive',
    'Legal Services',
    'Other (specify)'
  ];

  return (
    <div className="form-card animate-fadeIn">
      <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-100">
          <Building2 className="h-6 w-6 text-sky-600" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Tell Us About the Business
          </h2>
          <p className="text-sm text-slate-500 sm:text-base">Start with the basics — we'll build from here</p>
        </div>
      </div>

      <div className="space-y-6 mt-8">
        <div>
          <label className="form-label">Client / Business Name *</label>
          <input
            type="text"
            className={`form-input ${errors.businessName ? 'border-red-500' : ''}`}
            placeholder="e.g. Nexus Consulting Group"
            value={formData.businessName}
            onChange={(e) => updateFormData('businessName', e.target.value)}
          />
          {errors.businessName && <p className="form-error">{errors.businessName}</p>}
        </div>

        <div>
          <label className="form-label">Industry *</label>
          <select
            className={`form-input ${errors.industry ? 'border-red-500' : ''}`}
            value={formData.industry}
            onChange={(e) => updateFormData('industry', e.target.value)}
          >
            <option value="">Select an industry</option>
            {industries.map(ind => (
              <option key={ind} value={ind}>{ind}</option>
            ))}
          </select>
          {errors.industry && <p className="form-error">{errors.industry}</p>}

          {formData.industry === 'Other (specify)' && (
            <input
              type="text"
              className={`form-input mt-3 ${errors.industryOther ? 'border-red-500' : ''}`}
              placeholder="Please specify your industry"
              value={formData.industryOther}
              onChange={(e) => updateFormData('industryOther', e.target.value)}
            />
          )}
          {errors.industryOther && <p className="form-error">{errors.industryOther}</p>}
        </div>

        <div>
          <label className="form-label">Business Type *</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { value: 'Service-Based', icon: '🛠️', label: 'Service-Based', desc: 'Selling expertise, time, and outcomes' },
              { value: 'Product-Based', icon: '📦', label: 'Product-Based', desc: 'Selling physical or digital products' },
              { value: 'Hybrid', icon: '🔄', label: 'Hybrid', desc: 'Both services and products' }
            ].map(type => (
              <button
                key={type.value}
                type="button"
                onClick={() => updateFormData('businessType', type.value)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  formData.businessType === type.value
                    ? 'border-sky-500 bg-sky-50'
                    : 'border-slate-200 hover:border-sky-300'
                }`}
              >
                <div className="text-2xl mb-2">{type.icon}</div>
                <div className="font-semibold text-slate-900">{type.label}</div>
                <div className="text-sm text-slate-500">{type.desc}</div>
              </button>
            ))}
          </div>
          {errors.businessType && <p className="form-error">{errors.businessType}</p>}
        </div>

        <div>
          <label className="form-label">Years in Operation</label>
          <select
            className="form-input"
            value={formData.yearsInOperation}
            onChange={(e) => updateFormData('yearsInOperation', e.target.value)}
          >
            <option value="">Select timeframe</option>
            <option value="Less than 1 year">Less than 1 year</option>
            <option value="1–3 years">1–3 years</option>
            <option value="3–5 years">3–5 years</option>
            <option value="5–10 years">5–10 years</option>
            <option value="10+ years">10+ years</option>
          </select>
        </div>

        <div>
          <label className="form-label">Business Location / Market</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Mumbai, India / Global / Southeast Asia"
            value={formData.businessLocation}
            onChange={(e) => updateFormData('businessLocation', e.target.value)}
          />
        </div>

        <div>
          <label className="form-label">Website (if exists)</label>
          <input
            type="url"
            className="form-input"
            placeholder="https://www.example.com"
            value={formData.website}
            onChange={(e) => updateFormData('website', e.target.value)}
            disabled={formData.noWebsite}
          />
          <label className="flex items-center gap-2 mt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.noWebsite}
              onChange={(e) => updateFormData('noWebsite', e.target.checked)}
              className="w-4 h-4 text-sky-600 border-slate-300 rounded focus:ring-sky-500"
            />
            <span className="text-sm text-slate-600">No website yet</span>
          </label>
        </div>
      </div>

      <div className="mt-8 flex justify-stretch sm:justify-end">
        <button type="button" onClick={onNext} className="btn-primary w-full sm:w-auto">
          Next: Define Your Goals <ChevronRight className="ml-2 h-4 w-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}

function Step2({ formData, updateFormData, errors, onNext, onPrev }: any) {
  const addItem = (field: string) => {
    updateFormData(field, [...formData[field], '']);
  };

  const removeItem = (field: string, index: number) => {
    const items = [...formData[field]];
    items.splice(index, 1);
    updateFormData(field, items);
  };

  const updateItem = (field: string, index: number, value: string) => {
    const items = [...formData[field]];
    items[index] = value;
    updateFormData(field, items);
  };

  const togglePrimaryGoal = (goal: string) => {
    const goals = formData.primaryGoals.includes(goal)
      ? formData.primaryGoals.filter((g: string) => g !== goal)
      : [...formData.primaryGoals, goal];
    updateFormData('primaryGoals', goals);
  };

  const toggleSecondaryGoal = (goal: string) => {
    const goals = formData.secondaryGoals.includes(goal)
      ? formData.secondaryGoals.filter((g: string) => g !== goal)
      : [...formData.secondaryGoals, goal];
    updateFormData('secondaryGoals', goals);
  };

  return (
    <div className="form-card animate-fadeIn">
      <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-100">
          <Target className="h-6 w-6 text-sky-600" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Goals, Services & Competitive Edge
          </h2>
          <p className="text-sm text-slate-500 sm:text-base">What does the business offer and what do they want to achieve?</p>
        </div>
      </div>

      <div className="space-y-6 mt-8">
        <div>
          <label className="form-label">Primary Goal *</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { value: 'Generate Leads', icon: '🎯', desc: 'Capture inquiries and build pipeline' },
              { value: 'Drive Sales', icon: '💰', desc: 'Convert visitors into paying customers' },
              { value: 'Build Brand Awareness', icon: '🌟', desc: 'Establish presence and credibility' }
            ].map(goal => (
              <button
                key={goal.value}
                type="button"
                onClick={() => togglePrimaryGoal(goal.value)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  formData.primaryGoals.includes(goal.value)
                    ? 'border-sky-500 bg-sky-50'
                    : 'border-slate-200 hover:border-sky-300'
                }`}
              >
                <div className="text-2xl mb-2">{goal.icon}</div>
                <div className="font-semibold text-slate-900">{goal.value}</div>
                <div className="text-sm text-slate-500">{goal.desc}</div>
              </button>
            ))}
          </div>
          {errors.primaryGoals && <p className="form-error">{errors.primaryGoals}</p>}

          <div className="mt-4 space-y-2">
            <p className="text-sm font-medium text-slate-600">Secondary Goals</p>
            <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 md:grid-cols-3">
              {['Grow email list', 'Book appointments', 'Showcase portfolio', 'Recruit talent', 'Build community', 'Launch a product'].map(goal => (
                <label key={goal} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.secondaryGoals.includes(goal)}
                    onChange={() => toggleSecondaryGoal(goal)}
                    className="w-4 h-4 text-sky-600 border-slate-300 rounded focus:ring-sky-500"
                  />
                  <span className="text-sm text-slate-700">{goal}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="form-label">Key Services / Products * (minimum 1, maximum 10)</label>
          <div className="space-y-3">
            {formData.keyServices.map((service: string, index: number) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  className="form-input min-w-0 flex-1"
                  placeholder="e.g. Business Strategy Consulting"
                  value={service}
                  onChange={(e) => updateItem('keyServices', index, e.target.value)}
                />
                {formData.keyServices.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem('keyServices', index)}
                    className="shrink-0 rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {errors.keyServices && <p className="form-error">{errors.keyServices}</p>}
          {formData.keyServices.length < 10 && (
            <button
              type="button"
              onClick={() => addItem('keyServices')}
              className="text-sky-600 hover:text-sky-700 font-medium text-sm mt-2 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Another
            </button>
          )}
        </div>

        <div>
          <label className="form-label">Unique Selling Points (USPs) * (minimum 1, maximum 5)</label>
          <p className="text-sm text-slate-500 mb-3">What makes this business different from competitors?</p>
          <div className="space-y-3">
            {formData.usps.map((usp: string, index: number) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  className="form-input min-w-0 flex-1"
                  placeholder="e.g. Only agency with guaranteed 3x ROI"
                  value={usp}
                  onChange={(e) => updateItem('usps', index, e.target.value)}
                />
                {formData.usps.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem('usps', index)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {errors.usps && <p className="form-error">{errors.usps}</p>}
          {formData.usps.length < 5 && (
            <button
              type="button"
              onClick={() => addItem('usps')}
              className="text-sky-600 hover:text-sky-700 font-medium text-sm mt-2 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add USP
            </button>
          )}
        </div>

        <div>
          <label className="form-label">Competitor Websites (maximum 5)</label>
          {!formData.noCompetitors && (
            <div className="space-y-3">
              {formData.competitors.map((competitor: string, index: number) => (
                <div key={index} className="flex flex-wrap items-center gap-2">
                  <input
                    type="url"
                    className="form-input min-w-0 flex-1 basis-[min(100%,12rem)]"
                    placeholder="https://competitor.com"
                    value={competitor}
                    onChange={(e) => updateItem('competitors', index, e.target.value)}
                  />
                  {competitor && (
                    <a
                      href={competitor}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 rounded-lg p-2 text-sky-600 transition-colors hover:bg-sky-50"
                    >
                      <ExternalLink className="h-5 w-5" />
                    </a>
                  )}
                  {formData.competitors.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem('competitors', index)}
                      className="shrink-0 rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          {!formData.noCompetitors && formData.competitors.length < 5 && (
            <button
              type="button"
              onClick={() => addItem('competitors')}
              className="text-sky-600 hover:text-sky-700 font-medium text-sm mt-2 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Competitor
            </button>
          )}
          <label className="flex items-center gap-2 mt-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.noCompetitors}
              onChange={(e) => updateFormData('noCompetitors', e.target.checked)}
              className="w-4 h-4 text-sky-600 border-slate-300 rounded focus:ring-sky-500"
            />
            <span className="text-sm text-slate-600">No known competitors</span>
          </label>
        </div>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button type="button" onClick={onPrev} className="btn-secondary w-full sm:w-auto">
          <ChevronLeft className="mr-2 h-4 w-4 shrink-0" /> Back
        </button>
        <button type="button" onClick={onNext} className="btn-primary w-full sm:w-auto">
          Next: Define Your Audience <ChevronRight className="ml-2 h-4 w-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}

function Step3({ formData, updateFormData, errors, onNext, onPrev }: any) {
  const [newTag, setNewTag] = useState('');

  const addLocationTag = (tag: string) => {
    if (tag && !formData.locationTags.includes(tag)) {
      updateFormData('locationTags', [...formData.locationTags, tag]);
    }
  };

  const removeLocationTag = (tag: string) => {
    updateFormData('locationTags', formData.locationTags.filter((t: string) => t !== tag));
  };

  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTag.trim()) {
      e.preventDefault();
      addLocationTag(newTag.trim());
      setNewTag('');
    }
  };

  const addPainPoint = () => {
    if (formData.painPoints.length < 5) {
      updateFormData('painPoints', [...formData.painPoints, '']);
    }
  };

  const removePainPoint = (index: number) => {
    const points = [...formData.painPoints];
    points.splice(index, 1);
    updateFormData('painPoints', points);
  };

  const updatePainPoint = (index: number, value: string) => {
    const points = [...formData.painPoints];
    points[index] = value;
    updateFormData('painPoints', points);
  };

  const handleRangeChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const newRange: [number, number] = [formData.ageRange[0], formData.ageRange[1]];
    newRange[index] = parseInt(e.target.value);
    if (index === 0 && newRange[0] > newRange[1]) {
      newRange[1] = newRange[0];
    }
    if (index === 1 && newRange[1] < newRange[0]) {
      newRange[0] = newRange[1];
    }
    updateFormData('ageRange', newRange);
  };

  return (
    <div className="form-card animate-fadeIn">
      <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-100">
          <Users className="h-6 w-6 text-sky-600" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Who Are We Talking To?
          </h2>
          <p className="text-sm text-slate-500 sm:text-base">Help us understand the ideal customer for this business</p>
        </div>
      </div>

      <div className="space-y-6 mt-8">
        <div>
          <label className="form-label">Target Audience Description * (minimum 50 characters)</label>
          <textarea
            className={`form-input ${errors.audienceDescription ? 'border-red-500' : ''}`}
            rows={4}
            placeholder="e.g. Working professionals aged 25–40 in metro cities, earning ₹8–20L annually, looking to upskill and transition into tech roles..."
            value={formData.audienceDescription}
            onChange={(e) => updateFormData('audienceDescription', e.target.value)}
            maxLength={500}
          />
          <div className="flex justify-between items-center mt-1">
            {errors.audienceDescription && <p className="form-error">{errors.audienceDescription}</p>}
            <span className="text-sm text-slate-400 ml-auto">{formData.audienceDescription.length} / 500 characters</span>
          </div>
        </div>

        <div>
          <label className="form-label">Age Range</label>
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <input
                type="range"
                min="18"
                max="70"
                value={formData.ageRange[0]}
                onChange={(e) => handleRangeChange(e, 0)}
                className="h-2 w-full min-w-0 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-sky-600"
              />
              <input
                type="range"
                min="18"
                max="70"
                value={formData.ageRange[1]}
                onChange={(e) => handleRangeChange(e, 1)}
                className="h-2 w-full min-w-0 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-sky-600"
              />
            </div>
            <div className="text-center">
              <span className="text-lg font-semibold text-sky-600">
                {formData.ageRange[0]} – {formData.ageRange[1]} years
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className="form-label">Gender Focus</label>
          <div className="flex flex-wrap gap-3">
            {['All Genders', 'Primarily Male', 'Primarily Female', 'Non-Binary Inclusive'].map(gender => (
              <button
                key={gender}
                type="button"
                onClick={() => updateFormData('genderFocus', gender)}
                className={`px-4 py-2 rounded-full font-medium transition-all ${
                  formData.genderFocus === gender
                    ? 'bg-sky-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {gender}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="form-label">Location / Geography</label>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {['Local', 'National', 'International', 'Urban', 'Semi-Urban', 'Rural'].map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => formData.locationTags.includes(tag) ? removeLocationTag(tag) : addLocationTag(tag)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                    formData.locationTags.includes(tag)
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="form-input"
              placeholder="Type custom location and press Enter"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={handleTagKeyPress}
            />
            {formData.locationTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.locationTags.map((tag: string) => (
                  <span key={tag} className="inline-flex items-center gap-1 px-3 py-1 bg-sky-50 text-sky-700 rounded-full text-sm">
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeLocationTag(tag)}
                      className="hover:text-sky-900"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="form-label">Audience Income / Budget Level</label>
          <select
            className="form-input"
            value={formData.audienceIncome}
            onChange={(e) => updateFormData('audienceIncome', e.target.value)}
          >
            <option value="">Select budget level</option>
            <option value="Budget-Conscious">Budget-Conscious</option>
            <option value="Mid-Range">Mid-Range</option>
            <option value="Premium / Affluent">Premium / Affluent</option>
            <option value="Enterprise / B2B">Enterprise / B2B</option>
          </select>
        </div>

        <div>
          <label className="form-label">Customer Pain Points (maximum 5)</label>
          <div className="space-y-3">
            {formData.painPoints.map((point: string, index: number) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  className="form-input min-w-0 flex-1"
                  placeholder="e.g. Struggling to find quality leads online"
                  value={point}
                  onChange={(e) => updatePainPoint(index, e.target.value)}
                />
                {formData.painPoints.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePainPoint(index)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {formData.painPoints.length < 5 && (
            <button
              type="button"
              onClick={addPainPoint}
              className="text-sky-600 hover:text-sky-700 font-medium text-sm mt-2 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Pain Point
            </button>
          )}
        </div>

        <div>
          <label className="form-label">B2B or B2C?</label>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => updateFormData('businessModel', 'B2C')}
              className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                formData.businessModel === 'B2C'
                  ? 'border-sky-500 bg-sky-50'
                  : 'border-slate-200 hover:border-sky-300'
              }`}
            >
              <div className="font-semibold text-slate-900">B2C</div>
              <div className="text-sm text-slate-500">Consumers</div>
            </button>
            <button
              type="button"
              onClick={() => updateFormData('businessModel', 'B2B')}
              className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                formData.businessModel === 'B2B'
                  ? 'border-sky-500 bg-sky-50'
                  : 'border-slate-200 hover:border-sky-300'
              }`}
            >
              <div className="font-semibold text-slate-900">B2B</div>
              <div className="text-sm text-slate-500">Businesses</div>
            </button>
          </div>

          {formData.businessModel === 'B2B' && (
            <div className="mt-4">
              <label className="form-label">Target Company Size</label>
              <select
                className="form-input"
                value={formData.targetCompanySize}
                onChange={(e) => updateFormData('targetCompanySize', e.target.value)}
              >
                <option value="">Select company size</option>
                <option value="Startup">Startup</option>
                <option value="SME">SME</option>
                <option value="Mid-Market">Mid-Market</option>
                <option value="Enterprise">Enterprise</option>
                <option value="All">All</option>
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button type="button" onClick={onPrev} className="btn-secondary w-full sm:w-auto">
          <ChevronLeft className="mr-2 h-4 w-4 shrink-0" /> Back
        </button>
        <button type="button" onClick={onNext} className="btn-primary w-full sm:w-auto">
          Next: Brand Identity <ChevronRight className="ml-2 h-4 w-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}

function Step4({ formData, updateFormData, errors, onNext, onPrev }: any) {
  const updateColor = (index: number, value: string) => {
    const colors = [...formData.brandColors];
    colors[index] = value;
    updateFormData('brandColors', colors);
  };

  const addColor = () => {
    if (formData.brandColors.length < 4) {
      updateFormData('brandColors', [...formData.brandColors, '#000000']);
    }
  };

  const toggleTone = (tone: string) => {
    const tones = formData.brandTone.includes(tone)
      ? formData.brandTone.filter((t: string) => t !== tone)
      : formData.brandTone.length < 4
      ? [...formData.brandTone, tone]
      : formData.brandTone;
    updateFormData('brandTone', tones);
  };

  const toggleAsset = (asset: string) => {
    const assets = formData.brandAssets.includes(asset)
      ? formData.brandAssets.filter((a: string) => a !== asset)
      : [...formData.brandAssets, asset];
    updateFormData('brandAssets', assets);
  };

  const toneOptions = [
    'Professional', 'Friendly', 'Luxurious', 'Playful',
    'Authoritative', 'Minimalist', 'Bold', 'Trustworthy',
    'Innovative', 'Energetic', 'Calm', 'Sophisticated'
  ];

  return (
    <div className="form-card animate-fadeIn">
      <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-100">
          <Palette className="h-6 w-6 text-sky-600" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Brand Look, Feel & Personality
          </h2>
          <p className="text-sm text-slate-500 sm:text-base">Define the visual and tonal identity of the brand</p>
        </div>
      </div>

      <div className="space-y-6 mt-8">
        <div>
          <label className="form-label">Brand Colors (up to 4)</label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {formData.brandColors.map((color: string, index: number) => (
              <div key={index} className="space-y-2">
                <label className="text-xs font-medium text-slate-600">
                  {index === 0 ? 'Primary' : index === 1 ? 'Secondary' : index === 2 ? 'Accent' : 'Extra'} Color
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => updateColor(index, e.target.value)}
                    className="w-16 h-12 rounded-lg cursor-pointer border-2 border-slate-200"
                  />
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => updateColor(index, e.target.value)}
                    className="form-input flex-1 font-mono text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
          {formData.brandColors.length < 4 && (
            <button
              type="button"
              onClick={addColor}
              className="text-sky-600 hover:text-sky-700 font-medium text-sm mt-3 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Color
            </button>
          )}
          <div className="mt-4 p-4 bg-slate-50 rounded-lg">
            <p className="text-xs font-medium text-slate-600 mb-2">Your Brand Palette</p>
            <div className="flex gap-2">
              {formData.brandColors.map((color: string, index: number) => (
                <div
                  key={index}
                  className="flex-1 h-16 rounded-lg border-2 border-white shadow-sm"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="form-label">Brand Tone / Personality * (select up to 4)</label>
          <div className="grid grid-cols-2 gap-2 sm:gap-3 min-[400px]:grid-cols-3 md:grid-cols-4">
            {toneOptions.map(tone => (
              <button
                key={tone}
                type="button"
                onClick={() => toggleTone(tone)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  formData.brandTone.includes(tone)
                    ? 'bg-sky-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tone}
              </button>
            ))}
          </div>
          {errors.brandTone && <p className="form-error">{errors.brandTone}</p>}
        </div>

        <div>
          <label className="form-label">Preferred Design Style *</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { value: 'Minimal & Clean', icon: '🎨', preview: 'bg-white border-slate-200' },
              { value: 'Dark & Premium', icon: '🌑', preview: 'bg-slate-900 border-slate-700' },
              { value: 'Bold & Vibrant', icon: '⚡', preview: 'bg-gradient-to-br from-purple-500 to-pink-500' },
              { value: 'Warm & Natural', icon: '🌿', preview: 'bg-gradient-to-br from-amber-100 to-green-100' }
            ].map(style => (
              <button
                key={style.value}
                type="button"
                onClick={() => updateFormData('designStyle', style.value)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  formData.designStyle === style.value
                    ? 'border-sky-500 bg-sky-50'
                    : 'border-slate-200 hover:border-sky-300'
                }`}
              >
                <div className={`w-full h-20 rounded-lg mb-3 ${style.preview} border-2`} />
                <div className="flex items-center gap-2">
                  <span className="text-xl">{style.icon}</span>
                  <span className="font-semibold text-slate-900">{style.value}</span>
                </div>
              </button>
            ))}
          </div>
          {errors.designStyle && <p className="form-error">{errors.designStyle}</p>}
        </div>

        <div>
          <label className="form-label">Typography Preference</label>
          <select
            className="form-input"
            value={formData.typography}
            onChange={(e) => updateFormData('typography', e.target.value)}
          >
            <option value="No Preference">No Preference</option>
            <option value="Modern Sans-Serif">Modern Sans-Serif</option>
            <option value="Classic Serif">Classic Serif</option>
            <option value="Geometric">Geometric</option>
            <option value="Handwritten Accents">Handwritten Accents</option>
          </select>
        </div>

        <div>
          <label className="form-label">Brand Tagline (if any)</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Building Tomorrow's Leaders Today"
            value={formData.brandTagline}
            onChange={(e) => updateFormData('brandTagline', e.target.value)}
            disabled={formData.noTagline}
          />
          <label className="flex items-center gap-2 mt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.noTagline}
              onChange={(e) => updateFormData('noTagline', e.target.checked)}
              className="w-4 h-4 text-sky-600 border-slate-300 rounded focus:ring-sky-500"
            />
            <span className="text-sm text-slate-600">No tagline yet</span>
          </label>
        </div>

        <div>
          <label className="form-label">Existing Brand Assets</label>
          <div className="space-y-2">
            {[
              'We have a logo',
              'We have brand guidelines',
              'We have existing website',
              'We have product photography',
              'We have video content',
              'Starting from scratch'
            ].map(asset => (
              <label key={asset} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.brandAssets.includes(asset)}
                  onChange={() => toggleAsset(asset)}
                  className="w-4 h-4 text-sky-600 border-slate-300 rounded focus:ring-sky-500"
                />
                <span className="text-sm text-slate-700">{asset}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button type="button" onClick={onPrev} className="btn-secondary w-full sm:w-auto">
          <ChevronLeft className="mr-2 h-4 w-4 shrink-0" /> Back
        </button>
        <button type="button" onClick={onNext} className="btn-primary w-full sm:w-auto">
          Next: Features & Integrations <ChevronRight className="ml-2 h-4 w-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}

function Step5({ formData, updateFormData, errors, onNext, onPrev }: any) {
  const toggleFeature = (feature: string) => {
    const features = formData.mustHaveFeatures.includes(feature)
      ? formData.mustHaveFeatures.filter((f: string) => f !== feature)
      : [...formData.mustHaveFeatures, feature];
    updateFormData('mustHaveFeatures', features);
  };

  const toggleIntegration = (integration: string) => {
    const integrations = formData.integrations.includes(integration)
      ? formData.integrations.filter((i: string) => i !== integration)
      : [...formData.integrations, integration];
    updateFormData('integrations', integrations);
  };

  const features = [
    { icon: '🏠', label: 'Homepage / Landing Page' },
    { icon: '📋', label: 'About Us Page' },
    { icon: '🛍️', label: 'Product / Service Pages' },
    { icon: '📝', label: 'Blog / Articles Section' },
    { icon: '📞', label: 'Contact Form' },
    { icon: '📅', label: 'Appointment / Booking System' },
    { icon: '🛒', label: 'E-commerce / Shop' },
    { icon: '💳', label: 'Payment Gateway' },
    { icon: '🔐', label: 'User Login / Dashboard' },
    { icon: '🎥', label: 'Video Integration' },
    { icon: '🗺️', label: 'Map / Location Embed' },
    { icon: '💬', label: 'Live Chat Widget' },
    { icon: '📱', label: 'WhatsApp Button' },
    { icon: '🔔', label: 'Pop-ups / Lead Capture' },
    { icon: '🔍', label: 'Search Functionality' },
    { icon: '📊', label: 'Analytics Dashboard' },
    { icon: '🌐', label: 'Multi-language Support' },
    { icon: '♿', label: 'Accessibility (WCAG)' },
    { icon: '⚡', label: 'Performance Optimised' },
    { icon: '📜', label: 'Legal Pages (Privacy, Terms)' }
  ];

  const integrations = [
    'CRM (HubSpot / Salesforce / Zoho)',
    'Email Marketing (Mailchimp / ConvertKit / ActiveCampaign)',
    'Payment (Razorpay / Stripe / PayPal)',
    'Booking (Calendly / Cal.com / Acuity)',
    'Analytics (Google Analytics / Hotjar)',
    'WhatsApp Business API',
    'Social Media Feeds',
    'Maps (Google Maps)',
    'Video (YouTube / Vimeo / Loom)',
    'Chat (Intercom / Tidio / Crisp)',
    'Automation (n8n / Zapier / Make)',
    'LMS (Teachable / Thinkific / Moodle)',
    'ERP / Inventory System',
    'Custom API Integration',
    'No integrations needed'
  ];

  return (
    <div className="form-card animate-fadeIn">
      <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-100">
          <Settings className="h-6 w-6 text-sky-600" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Must-Have Features & Tech Requirements
          </h2>
          <p className="text-sm text-slate-500 sm:text-base">Select everything the website needs to do</p>
        </div>
      </div>

      <div className="space-y-6 mt-8">
        <div>
          <label className="form-label">Must-Have Features *</label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 sm:gap-3">
            {features.map(feature => (
              <button
                key={feature.label}
                type="button"
                onClick={() => toggleFeature(feature.label)}
                className={`p-3 rounded-lg border-2 transition-all text-left flex items-center gap-2 ${
                  formData.mustHaveFeatures.includes(feature.label)
                    ? 'border-sky-500 bg-sky-50'
                    : 'border-slate-200 hover:border-sky-300'
                }`}
              >
                <span className="text-xl">{feature.icon}</span>
                <span className="text-sm font-medium text-slate-700">{feature.label}</span>
              </button>
            ))}
          </div>
          {errors.mustHaveFeatures && <p className="form-error">{errors.mustHaveFeatures}</p>}
        </div>

        <div>
          <label className="form-label">Integration Requirements</label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
            {integrations.map(integration => (
              <label
                key={integration}
                className={`p-3 rounded-lg border-2 transition-all cursor-pointer flex items-start gap-3 ${
                  formData.integrations.includes(integration)
                    ? 'border-sky-500 bg-sky-50'
                    : 'border-slate-200 hover:border-sky-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={formData.integrations.includes(integration)}
                  onChange={() => toggleIntegration(integration)}
                  className="w-5 h-5 text-sky-600 border-slate-300 rounded focus:ring-sky-500 mt-0.5"
                />
                <span className="text-sm font-medium text-slate-700 flex-1">{integration}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
          <p className="text-sm font-medium text-sky-900" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Ready to submit
          </p>
          <p className="mt-1 text-xs text-sky-800/90">
            When you generate your brief, everything you entered is sent securely to our team in one submission so we can follow up with you.
          </p>
        </div>

        <div>
          <label className="form-label">Platform Preference</label>
          <div className="flex flex-wrap gap-3">
            {['No Preference', 'WordPress', 'Webflow', 'Framer', 'Custom Code', 'Shopify', 'Other'].map(platform => (
              <button
                key={platform}
                type="button"
                onClick={() => updateFormData('platform', platform)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  formData.platform === platform
                    ? 'bg-sky-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {platform}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="form-label">Timeline</label>
          <select
            className="form-input"
            value={formData.timeline}
            onChange={(e) => updateFormData('timeline', e.target.value)}
          >
            <option value="">Select timeline</option>
            <option value="ASAP (1–2 weeks)">ASAP (1–2 weeks)</option>
            <option value="Standard (3–4 weeks)">Standard (3–4 weeks)</option>
            <option value="Relaxed (1–2 months)">Relaxed (1–2 months)</option>
            <option value="Flexible">Flexible</option>
          </select>
        </div>

        <div>
          <label className="form-label">Estimated Budget Range</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { value: 'Starter: ₹25K–₹75K', icon: '💰', label: 'Starter', range: '₹25K–₹75K' },
              { value: 'Growth: ₹75K–₹2L', icon: '🚀', label: 'Growth', range: '₹75K–₹2L' },
              { value: 'Premium: ₹2L–₹5L', icon: '⭐', label: 'Premium', range: '₹2L–₹5L' },
              { value: 'Enterprise: ₹5L+', icon: '👑', label: 'Enterprise', range: '₹5L+' }
            ].map(budget => (
              <button
                key={budget.value}
                type="button"
                onClick={() => updateFormData('budget', budget.value)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  formData.budget === budget.value
                    ? 'border-sky-500 bg-sky-50'
                    : 'border-slate-200 hover:border-sky-300'
                }`}
              >
                <div className="text-2xl mb-2">{budget.icon}</div>
                <div className="font-semibold text-slate-900">{budget.label}</div>
                <div className="text-sm text-slate-500">{budget.range}</div>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => updateFormData('budget', 'Prefer not to say')}
            className={`w-full mt-3 p-3 rounded-lg border-2 transition-all font-medium ${
              formData.budget === 'Prefer not to say'
                ? 'border-sky-500 bg-sky-50 text-sky-700'
                : 'border-slate-200 hover:border-sky-300 text-slate-700'
            }`}
          >
            Prefer not to say
          </button>
        </div>

        <div>
          <label className="form-label">Additional Notes / Special Requirements</label>
          <textarea
            className="form-input"
            rows={5}
            placeholder="Any other requirements, inspiration websites, special instructions..."
            value={formData.additionalNotes}
            onChange={(e) => updateFormData('additionalNotes', e.target.value)}
            maxLength={1000}
          />
          <div className="text-right mt-1">
            <span className="text-sm text-slate-400">{formData.additionalNotes.length} / 1000 characters</span>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button type="button" onClick={onPrev} className="btn-secondary w-full sm:w-auto">
          <ChevronLeft className="mr-2 h-4 w-4 shrink-0" /> Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="btn-primary w-full animate-pulse bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700 sm:w-auto"
        >
          Generate My Brief <ChevronRight className="ml-2 h-4 w-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}

const DEFAULT_THANK_YOU =
  'Thank you for sharing your brief with Exponential World AI. We have received your details and will review them shortly. Our team will get back to you soon.';

function Step6({
  formData,
  briefId,
  webhookStatus,
  webhookThankYou,
  onResend,
  onEdit,
  onNewBrief,
  onCopyBrief,
  briefScore,
  generateBriefText,
}: any) {
  const handlePrint = () => {
    window.print();
  };

  const handleEmail = () => {
    const subject = `Client Brief - ${formData.businessName} (${briefId})`;
    const body = generateBriefText();
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const thankYouDisplay =
    webhookStatus === 'success' ? (webhookThankYou && webhookThankYou.length > 0 ? webhookThankYou : DEFAULT_THANK_YOU) : null;

  return (
    <div className="flex animate-fadeIn flex-col gap-6 lg:grid lg:grid-cols-3">
      <div className="order-2 space-y-6 lg:order-1 lg:col-span-2">
        {thankYouDisplay && (
          <div
            className="form-card border-emerald-200 bg-gradient-to-br from-emerald-50 to-white animate-fadeIn"
            role="status"
            aria-live="polite"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md">
                <Sparkles className="h-6 w-6" aria-hidden />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-emerald-900 sm:text-xl" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Thank you!
                </h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-emerald-950/90 sm:text-base">{thankYouDisplay}</p>
              </div>
            </div>
          </div>
        )}

        {webhookStatus === 'sending' && (
          <div className="form-card flex items-center gap-3 border-amber-200 bg-amber-50" role="status" aria-live="polite">
            <RotateCw className="h-6 w-6 shrink-0 animate-spin text-amber-600" aria-hidden />
            <p className="text-sm font-medium text-amber-950 sm:text-base">Submitting your brief… Please wait.</p>
          </div>
        )}

        {webhookStatus === 'error' && (
          <div className="form-card border-red-200 bg-red-50" role="alert">
            <p className="text-sm font-semibold text-red-900 sm:text-base">We could not confirm your submission.</p>
            <p className="mt-1 text-sm text-red-800/90">
              Check your connection and try again. Your brief is still shown below—you can copy or email it anytime.
            </p>
          </div>
        )}

        <div className="form-card">
          <div className="-m-4 mb-4 rounded-t-2xl bg-sky-500 p-4 text-white sm:-m-6 sm:mb-6 sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-lg font-bold sm:text-xl" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Exponential World AI — Client Brief
                </h2>
                <p className="mt-1 text-xs text-sky-100 sm:text-sm">Generated: {new Date().toLocaleString()}</p>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <p className="text-xs text-sky-100">Brief ID</p>
                <p className="break-all font-mono text-sm font-bold sm:text-base">{briefId}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {webhookStatus === 'success' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-500 px-3 py-1 text-xs font-semibold text-white">
                  <CheckCircle2 className="h-3 w-3" /> Received — thank you
                </span>
              )}
              {webhookStatus === 'error' && (
                <span className="inline-flex items-center gap-1 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                  <AlertCircle className="w-3 h-3" /> Failed to Send
                </span>
              )}
              {webhookStatus === 'sending' && (
                <span className="inline-flex items-center gap-1 bg-yellow-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                  <RotateCw className="w-3 h-3 animate-spin" /> Sending...
                </span>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <BriefSection icon="🏢" title="Business Overview">
              <BriefField label="Business Name" value={formData.businessName} />
              <BriefField label="Industry" value={formData.industry === 'Other (specify)' ? formData.industryOther : formData.industry} />
              <BriefField label="Business Type" value={formData.businessType} />
              <BriefField label="Years in Operation" value={formData.yearsInOperation || 'Not specified'} />
              <BriefField label="Location/Market" value={formData.businessLocation || 'Not specified'} />
              <BriefField label="Website" value={formData.noWebsite ? 'No website yet' : formData.website || 'Not specified'} />
            </BriefSection>

            <BriefSection icon="🎯" title="Goals & Offerings">
              <BriefField label="Primary Goals" value={formData.primaryGoals.join(', ') || 'None selected'} />
              {formData.secondaryGoals.length > 0 && (
                <BriefField label="Secondary Goals" value={formData.secondaryGoals.join(', ')} />
              )}
              <BriefList label="Key Services/Products" items={formData.keyServices.filter((s: string) => s.trim())} />
              <BriefList label="Unique Selling Points" items={formData.usps.filter((u: string) => u.trim())} />
              {!formData.noCompetitors && formData.competitors.filter((c: string) => c.trim()).length > 0 && (
                <BriefField label="Competitors" value={formData.competitors.filter((c: string) => c.trim()).join(', ')} />
              )}
            </BriefSection>

            <BriefSection icon="👥" title="Target Audience">
              <BriefField label="Description" value={formData.audienceDescription} />
              <BriefField label="Age Range" value={`${formData.ageRange[0]} - ${formData.ageRange[1]} years`} />
              <BriefField label="Gender Focus" value={formData.genderFocus} />
              {formData.locationTags.length > 0 && (
                <BriefField label="Location" value={formData.locationTags.join(', ')} />
              )}
              {formData.audienceIncome && (
                <BriefField label="Income Level" value={formData.audienceIncome} />
              )}
              <BriefField label="Business Model" value={formData.businessModel} />
              {formData.businessModel === 'B2B' && formData.targetCompanySize && (
                <BriefField label="Target Company Size" value={formData.targetCompanySize} />
              )}
              {formData.painPoints.filter((p: string) => p.trim()).length > 0 && (
                <BriefList label="Customer Pain Points" items={formData.painPoints.filter((p: string) => p.trim())} />
              )}
            </BriefSection>

            <BriefSection icon="🎨" title="Brand Identity">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-2">Brand Colors</p>
                <div className="flex flex-wrap gap-2">
                  {formData.brandColors.map((color: string, i: number) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div
                        className="h-14 w-14 rounded-lg border-2 border-white shadow-md sm:h-16 sm:w-16"
                        style={{ backgroundColor: color }}
                      />
                      <span className="max-w-[5rem] break-all text-center text-[10px] font-mono text-slate-500 sm:max-w-none sm:text-xs">
                        {color}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              {formData.brandTone.length > 0 && (
                <BriefField label="Brand Tone" value={formData.brandTone.join(', ')} />
              )}
              {formData.designStyle && (
                <BriefField label="Design Style" value={formData.designStyle} />
              )}
              <BriefField label="Typography" value={formData.typography} />
              <BriefField label="Tagline" value={formData.noTagline ? 'No tagline yet' : formData.brandTagline || 'Not specified'} />
              {formData.brandAssets.length > 0 && (
                <BriefField label="Existing Assets" value={formData.brandAssets.join(', ')} />
              )}
            </BriefSection>

            <BriefSection icon="⚙️" title="Features & Integrations">
              <BriefList label="Must-Have Features" items={formData.mustHaveFeatures} />
              {formData.integrations.length > 0 && (
                <BriefList label="Integrations Required" items={formData.integrations} />
              )}
              <BriefField label="Platform Preference" value={formData.platform} />
              {formData.timeline && (
                <BriefField label="Timeline" value={formData.timeline} />
              )}
              {formData.budget && (
                <BriefField label="Budget Range" value={formData.budget} />
              )}
              {formData.additionalNotes && (
                <BriefField label="Additional Notes" value={formData.additionalNotes} />
              )}
            </BriefSection>
          </div>
        </div>
      </div>

      <div className="order-1 space-y-4 lg:order-2">
        <div className="form-card">
          <h3 className="mb-4 font-bold text-slate-900" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Actions
          </h3>
          <div className="space-y-2">
            <button onClick={onCopyBrief} className="w-full btn-primary flex items-center justify-center gap-2">
              <Copy className="w-4 h-4" /> Copy Brief to Clipboard
            </button>
            <button onClick={handlePrint} className="w-full btn-secondary flex items-center justify-center gap-2">
              <Printer className="w-4 h-4" /> Print / Save as PDF
            </button>
            <button onClick={handleEmail} className="w-full btn-secondary flex items-center justify-center gap-2">
              <Mail className="w-4 h-4" /> Email This Brief
            </button>
            {webhookStatus === 'error' && (
              <button onClick={onResend} className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2">
                <RotateCw className="w-4 h-4" /> Resend to Webhook
              </button>
            )}
            <button onClick={onEdit} className="w-full btn-secondary flex items-center justify-center gap-2">
              <Edit className="w-4 h-4" /> Edit Brief
            </button>
            <button onClick={onNewBrief} className="w-full bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2">
              <Trash2 className="w-4 h-4" /> Start New Brief
            </button>
          </div>
        </div>

        <div className="form-card bg-gradient-to-br from-sky-50 to-sky-100 border-sky-200">
          <h3 className="font-bold text-sky-900 mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Brief Quality Score
          </h3>
          <div className="flex items-center justify-center mb-4">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="#E0F2FE"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="#0EA5E9"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${(briefScore / 100) * 351.86} 351.86`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-3xl font-bold text-sky-600">{briefScore}</div>
                  <div className="text-xs text-sky-700">out of 100</div>
                </div>
              </div>
            </div>
          </div>
          <p className="text-sm text-sky-900 text-center">
            {briefScore >= 80 ? 'Excellent! Your brief is comprehensive.' : briefScore >= 60 ? 'Good! Consider adding more details.' : 'Add more information for a complete brief.'}
          </p>
        </div>
      </div>
    </div>
  );
}

function BriefSection({ icon, title, children }: any) {
  return (
    <div className="border-l-4 border-sky-500 pl-3 sm:pl-4">
      <h3
        className="mb-3 flex items-start gap-2 text-base font-bold text-slate-900 sm:items-center sm:text-lg"
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      >
        <span className="text-xl leading-none sm:text-2xl">{icon}</span>
        <span className="min-w-0 leading-snug">{title}</span>
      </h3>
      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
}

function BriefField({ label, value }: any) {
  return (
    <div className="min-w-0">
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="break-words text-slate-900">{value}</p>
    </div>
  );
}

function BriefList({ label, items }: any) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="text-sm font-medium text-slate-600 mb-1">{label}</p>
      <ul className="list-inside list-disc space-y-1 break-words text-slate-900">
        {items.map((item: string, i: number) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function ConfirmModal({ title, message, onConfirm, onCancel }: any) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 pb-[env(safe-area-inset-bottom,0px)] sm:items-center sm:p-4">
      <div className="max-h-[min(90vh,100dvh)] w-full max-w-md animate-fadeIn overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <h3 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          {title}
        </h3>
        <p className="mb-6 text-sm text-slate-600 sm:text-base">{message}</p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-3">
          <button type="button" onClick={onCancel} className="btn-secondary min-h-[2.75rem] w-full flex-1 sm:w-auto">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[2.75rem] w-full flex-1 rounded-lg bg-red-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-red-600 sm:w-auto"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
