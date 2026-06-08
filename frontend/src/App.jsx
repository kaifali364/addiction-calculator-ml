import React, { useState } from 'react';
import {
  Shield,
  ArrowRight,
  ArrowLeft,
  Coins,
  Moon,
  Calendar,
  RotateCcw,
  TrendingUp,
  Brain,
  Clock,
  Sparkles,
  BookOpen,
  Activity,
  Heart,
  Info
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { prepareMLInputs, predictSeverity, predictRecoveryTime } from './utils/mlEvaluator';

export default function App() {
  const [step, setStep] = useState(0); // 0: Welcome, 1: Category, 2: Usage, 3: Life Impact, 4: Cravings, 5: Results
  
  const [formData, setFormData] = useState({
    addictionType: '',
    frequencyUse: 4,
    impactSleep: 1,
    financialCost: 25,
    socialWithdrawal: 1,
    workAcademicImpact: 1,
    cravingIntensity: 3,
    failedQuitAttempts: 1,
    toleranceLevel: 1,
    withdrawalSymptoms: 1
  });

  const [results, setResults] = useState(null);

  // Constants
  const addictionTypes = [
    { name: 'Nicotine', icon: '🚬', description: 'Cigarettes, Vaping, Pouches' },
    { name: 'Alcohol', icon: '🍺', description: 'Beer, Wine, Spirits' },
    { name: 'Gaming', icon: '🎮', description: 'Console, PC, Mobile gaming' },
    { name: 'Screen Time', icon: '📱', description: 'Social Media, Doomscrolling' },
    { name: 'Caffeine', icon: '☕', description: 'Energy drinks, Coffee, Pills' },
    { name: 'Sugar', icon: '🍩', description: 'Sweets, Soda, Fast Food' }
  ];

  // Handlers
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNext = () => {
    if (step === 1 && !formData.addictionType) return;
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  const handleCalculate = () => {
    const inputs = prepareMLInputs(formData);
    const severityResult = predictSeverity(inputs);
    const recoveryWeeks = predictRecoveryTime(inputs);
    
    // Calculate severity percentage (approximation based on classification probabilities)
    // probability[2] * 100 + probability[1] * 50
    const probMild = severityResult.probabilities[0];
    const probMod = severityResult.probabilities[1];
    const probSev = severityResult.probabilities[2];
    const severityPercent = Math.round((probMod * 50) + (probSev * 100) + (probMild * 15));

    // Generate dopamine recovery curve data
    const baseline = severityResult.severityIndex === 0 ? 75 : severityResult.severityIndex === 1 ? 50 : 30;
    const curveData = [];
    for (let w = 0; w <= recoveryWeeks; w++) {
      // Asymptotic curve: y = baseline + (100 - baseline) * (1 - e^(-0.4 * w))
      const sensitivity = Math.min(
        100,
        Math.round(baseline + (100 - baseline) * (1 - Math.exp(-0.35 * w)))
      );
      curveData.push({
        week: `Wk ${w}`,
        Sensitivity: sensitivity,
        Baseline: 100
      });
    }

    // Generate recovery milestones based on addiction type
    const milestones = getMilestones(formData.addictionType, recoveryWeeks);

    setResults({
      severityIndex: severityResult.severityIndex,
      severityClass: severityResult.severityClass,
      severityPercent: Math.max(5, Math.min(100, severityPercent)),
      recoveryWeeks: recoveryWeeks,
      dopamineData: curveData,
      milestones: milestones
    });

    setStep(5);
  };

  const handleReset = () => {
    setFormData({
      addictionType: '',
      frequencyUse: 4,
      impactSleep: 1,
      financialCost: 25,
      socialWithdrawal: 1,
      workAcademicImpact: 1,
      cravingIntensity: 3,
      failedQuitAttempts: 1,
      toleranceLevel: 1,
      withdrawalSymptoms: 1
    });
    setResults(null);
    setStep(0);
  };

  // Milestone helper
  const getMilestones = (type, weeks) => {
    const defaultMilestones = [
      { time: '24 Hours', title: 'Acute Phase Starts', desc: 'Body begins clearance; initial cravings will peak.' },
      { time: '1 Week', title: 'Physical Detox', desc: 'Sleep cycle begins normalizing. Physical withdrawal fades.' },
      { time: '1 Month', title: 'Neural Rebuilding', desc: 'Dopamine receptors start upregulating. Mood stabilizes.' },
      { time: '3 Months', title: 'Habit Re-routing', desc: 'Psychological cravings drop significantly. New behaviors lock in.' }
    ];

    const timelineMods = {
      Nicotine: [
        { time: '24 Hours', title: 'Carbon Monoxide Drops', desc: 'Oxygen levels in your blood return to normal.' },
        { time: '72 Hours', title: 'Nicotine-Free Body', desc: 'Lungs begin relaxing; physical cravings peak.' },
        { time: '1 Month', title: 'Lungs Self-Clean', desc: 'Coughing and shortness of breath decrease significantly.' },
        { time: '3 Months', title: 'Circulation Restored', desc: 'Heart attack risk decreases; lung capacity increases.' }
      ],
      Alcohol: [
        { time: '24 Hours', title: 'Blood Sugar Equilizes', desc: 'Tremors fade, detoxification load shifts off your liver.' },
        { time: '1 Week', title: 'Deep Sleep Re-entry', desc: 'REM sleep cycles restore. High energy returns.' },
        { time: '1 Month', title: 'Liver Regeneration', desc: 'Liver fat reduces by up to 20%. Skin clarity improves.' },
        { time: '3 Months', title: 'Brain Shrinkage Reverses', desc: 'Cognitive function, planning, and memory return to baseline.' }
      ],
      Gaming: [
        { time: '24 Hours', title: 'Adrenaline Calms', desc: 'Over-stimulated nervous system returns to natural resting state.' },
        { time: '1 Week', title: 'Attention Span Growth', desc: 'Real-world tasks start feeling less boring as stimulus levels lower.' },
        { time: '1 Month', title: 'Dopamine Reset', desc: 'Joy in simpler activities (reading, conversations) returns.' },
        { time: '3 Months', title: 'Identity Separation', desc: 'Gaming is no longer the core source of validation/socializing.' }
      ],
      'Screen Time': [
        { time: '24 Hours', title: 'Cortisol Drop', desc: 'Stress response from notifications and updates decreases.' },
        { time: '1 Week', title: 'Melatonin Rise', desc: 'Natural sleep aid hormone returns; falling asleep becomes easier.' },
        { time: '1 Month', title: 'Enhanced Focus', desc: 'Ability to focus on single tasks without distraction increases by 40%.' },
        { time: '3 Months', title: 'Attention Span Lock', desc: 'Mindfulness and presence in conversational interactions is restored.' }
      ],
      Caffeine: [
        { time: '24 Hours', title: 'Adenosine Receptors Clear', desc: 'Headaches may peak as blood vessels expand back to normal.' },
        { time: '1 Week', title: 'Natural Adrenaline', desc: 'Mornings start feeling alert without chemical stimulation.' },
        { time: '3 Weeks', title: 'Adrenal Reset', desc: 'Anxiety levels fall; sleep architecture becomes fully restful.' },
        { time: '2 Months', title: 'Baseline Energy Lock', desc: 'Consistent energy levels throughout the day without crashes.' }
      ],
      Sugar: [
        { time: '24 Hours', title: 'Insulin Normalization', desc: 'Energy crashes stop; body shifts to burning alternative fuel.' },
        { time: '1 Week', title: 'Taste Bud Renewal', desc: 'Natural fruits start tasting incredibly sweet. Cravings fade.' },
        { time: '1 Month', title: 'Inflammation Plummets', desc: 'Joint pain and skin issues clear; metabolic health improves.' },
        { time: '3 Months', title: 'Leptin Sensitivity Reset', desc: 'Natural appetite control returns; reduced brain fog.' }
      ]
    };

    const customized = timelineMods[type] || defaultMilestones;
    // Add dynamic end-of-recovery milestone
    return [
      ...customized,
      { time: `${weeks} Weeks`, title: 'Full Re-baselining', desc: 'Neural circuits fully adjust. Relapse risk reaches minimum.' }
    ];
  };

  const getSeverityLabel = (index) => {
    switch (index) {
      case 0: return 'Mild Severity';
      case 1: return 'Moderate Severity';
      case 2: return 'Severe Severity';
      default: return 'Evaluating';
    }
  };

  const getSeverityDescription = (index, type) => {
    switch (index) {
      case 0: 
        return `Your usage patterns show mild dependency. Quitting now will prevent neural habit wiring from strengthening. Highly responsive to behavioral self-regulation.`;
      case 1: 
        return `Moderate dependency detected. Your brain has started adapting to regular stimulation. Implementing a recovery protocol will help reverse habit loops and reclaim dopamine receptors.`;
      case 2: 
        return `Severe dependency indicated. Regular habits are significantly altering neurochemistry, impacting sleep, relationships, or work. A structured recovery roadmap or support system is strongly recommended.`;
      default: 
        return '';
    }
  };

  const getClinicalRecommendations = (index, type) => {
    const recs = {
      Nicotine: [
        'Practice delay tactics: when a craving hits, wait 10 minutes before acting.',
        'Use oral substitutes (cinnamon sticks, gum, toothpicks) to satisfy oral fixation.',
        'Track triggers: identify if stress, socializing, or driving prompts usage.'
      ],
      Alcohol: [
        'Establish clear dry days: choose 3-4 consecutive days without drinking.',
        'Remove alcohol from the house to create friction for consumption.',
        'Identify non-alcoholic alternatives (mocktails, sparkling water) for social events.'
      ],
      Gaming: [
        'Set physical limits: place gaming equipment in another room or lock console power cables.',
        'Establish a "no-gaming" window at least 2 hours before sleeping.',
        'Substitute with physical hobbies (weightlifting, running) to drain excess energy.'
      ],
      'Screen Time': [
        'Set screen to grayscale mode to eliminate visual reinforcement loop.',
        'Charge your phone outside the bedroom overnight.',
        'Use app limit blocking utilities with custom passcodes set by a trusted friend.'
      ],
      Caffeine: [
        'Taper usage gradually: reduce daily intake by 50mg (half a cup) every 3 days.',
        'Hydrate immediately upon waking; delay first caffeine intake by 90 minutes.',
        'Switch to herbal teas (peppermint, chamomile) in the afternoon.'
      ],
      Sugar: [
        'Never food shop hungry: plan meals ahead to avoid impulse sugar purchases.',
        'Keep sugar out of primary sight: store sweets in high, closed cupboards.',
        'Ensure daily protein and healthy fat intake is high to suppress metabolic cravings.'
      ]
    };

    const baseRecs = recs[type] || [
      'Establish consistent daily routines and habit tracking.',
      'Practice mindfulness meditation to build distance between craving and action.',
      'Seek accountability partners or support groups.'
    ];

    if (index === 2) {
      return [
        ...baseRecs,
        'Consider seeking support from a professional therapist specialized in behavioral habits.',
        'Build a detailed relapse prevention checklist mapping out your high-risk triggers.'
      ];
    }
    return baseRecs;
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header>
        <div className="logo-container">
          <div className="logo-icon">
            <Shield size={24} />
          </div>
          <span className="logo-text">AEGIS</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            DSM-5 MODEL v1.0
          </span>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }}></span>
        </div>
      </header>

      {/* Main Content Areas */}
      <main style={{ flexGrow: 1 }}>
        {/* Step 0: Welcome / Landing */}
        {step === 0 && (
          <section className="hero-section">
            <div className="hero-content">
              <div className="hero-badge">Neuroscience & ML</div>
              <h1 className="hero-title">Assess, Understand, and Reclaim Your Mind.</h1>
              <p className="hero-description">
                Aegis is an intelligent self-assessment calculator powered by machine learning algorithms. 
                Using DSM-5 diagnostic principles, it calculates your addiction severity score, estimates neural 
                recovery windows, and charts a personalized re-baselining path.
              </p>
              
              <div className="hero-features">
                <div className="hero-feature-item">
                  <Brain size={18} className="hero-feature-icon" />
                  <span><strong>Clinical ML Engine:</strong> Analyzes habit vectors using Random Forest structures.</span>
                </div>
                <div className="hero-feature-item">
                  <Clock size={18} className="hero-feature-icon" />
                  <span><strong>Dopamine Baseline Forecast:</strong> Maps estimated time to neurotransmitter equilibrium.</span>
                </div>
                <div className="hero-feature-item">
                  <Sparkles size={18} className="hero-feature-icon" />
                  <span><strong>100% Client-Side Privacy:</strong> Your sensitive answers never leave your browser.</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button className="btn btn-primary" onClick={() => setStep(1)}>
                  Begin Assessment <ArrowRight size={18} />
                </button>
              </div>
            </div>

            <div className="hero-graphic">
              <div className="glow-orb"></div>
              <div className="glass-panel shield-card">
                <div className="shield-icon">🛡️</div>
                <h3 style={{ marginBottom: '0.5rem' }}>Private & Secured</h3>
                <p style={{ fontSize: '0.9rem' }}>
                  No backend database records your responses. Every calculation executes inside your browser's runtime.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Step 1: Category Selection */}
        {step === 1 && (
          <div className="glass-panel questionnaire-panel">
            <div className="progress-header">
              <div className="progress-info">
                <span>HABIT CATEGORY</span>
                <span>Step 1 of 4</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: '25%' }}></div>
              </div>
            </div>

            <div className="question-step">
              <div className="question-title">
                <Sparkles size={22} style={{ color: 'var(--primary)' }} />
                <span>Select the habit you wish to evaluate</span>
              </div>
              <p className="question-help">
                We will tailormake the assessment questions and recovery milestones for this specific selection.
              </p>

              <div className="question-options-grid">
                {addictionTypes.map((type) => (
                  <div
                    key={type.name}
                    className={`option-card ${formData.addictionType === type.name ? 'active' : ''}`}
                    onClick={() => handleInputChange('addictionType', type.name)}
                  >
                    <span className="option-icon">{type.icon}</span>
                    <span className="option-label">{type.name}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {type.description}
                    </span>
                  </div>
                ))}
              </div>

              <div className="step-navigation">
                <button className="btn btn-secondary" onClick={() => setStep(0)}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleNext}
                  disabled={!formData.addictionType}
                  style={{ opacity: formData.addictionType ? 1 : 0.5 }}
                >
                  Continue <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Usage Pattern */}
        {step === 2 && (
          <div className="glass-panel questionnaire-panel">
            <div className="progress-header">
              <div className="progress-info">
                <span>USAGE PATTERN</span>
                <span>Step 2 of 4</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: '50%' }}></div>
              </div>
            </div>

            <div className="question-step">
              <div className="question-title">
                <Activity size={22} style={{ color: 'var(--primary)' }} />
                <span>Quantify your typical weekly usage</span>
              </div>

              {/* Slider 1: Frequency Use */}
              <div className="slider-container">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label style={{ fontWeight: 600 }}>Frequency of Use</label>
                  <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                    {formData.frequencyUse} days / week
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="7"
                  value={formData.frequencyUse}
                  onChange={(e) => handleInputChange('frequencyUse', e.target.value)}
                />
                <div className="slider-labels">
                  <span>Rarely / Never</span>
                  <span>Daily</span>
                </div>
              </div>

              {/* Slider 2: Sleep Impact */}
              <div className="slider-container">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label style={{ fontWeight: 600 }}>Sleep Quality Reduction</label>
                  <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                    {formData.impactSleep === 0 ? 'No impact' : `${formData.impactSleep} hrs lost / night`}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="4"
                  value={formData.impactSleep}
                  onChange={(e) => handleInputChange('impactSleep', e.target.value)}
                />
                <div className="slider-labels">
                  <span>8+ Hours Rested</span>
                  <span>Severe Insomnia</span>
                </div>
              </div>

              {/* Slider 3: Financial Cost */}
              {formData.addictionType !== 'Screen Time' && (
                <div className="slider-container">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <label style={{ fontWeight: 600 }}>Estimated Financial Spend</label>
                    <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                      ${formData.financialCost} / week
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    step="5"
                    value={formData.financialCost}
                    onChange={(e) => handleInputChange('financialCost', e.target.value)}
                  />
                  <div className="slider-labels">
                    <span>$0</span>
                    <span>$200+</span>
                  </div>
                </div>
              )}

              <div className="step-navigation">
                <button className="btn btn-secondary" onClick={handleBack}>
                  <ArrowLeft size={18} /> Back
                </button>
                <button className="btn btn-primary" onClick={handleNext}>
                  Next Step <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Life Impact */}
        {step === 3 && (
          <div className="glass-panel questionnaire-panel">
            <div className="progress-header">
              <div className="progress-info">
                <span>LIFE & SOCIAL IMPACT</span>
                <span>Step 3 of 4</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: '75%' }}></div>
              </div>
            </div>

            <div className="question-step">
              <div className="question-title">
                <Heart size={22} style={{ color: 'var(--primary)' }} />
                <span>Evaluate behavioral & structural impacts</span>
              </div>

              {/* Slider 1: Social Withdrawal */}
              <div className="slider-container">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label style={{ fontWeight: 600 }}>Social Isolation / Withdrawal</label>
                  <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                    {formData.socialWithdrawal === 0 ? 'None' : formData.socialWithdrawal === 1 ? 'Mild' : formData.socialWithdrawal === 2 ? 'Moderate' : 'Severe'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="3"
                  value={formData.socialWithdrawal}
                  onChange={(e) => handleInputChange('socialWithdrawal', e.target.value)}
                />
                <div className="slider-labels">
                  <span>Regular contact</span>
                  <span>Avoiding loved ones</span>
                </div>
              </div>

              {/* Slider 2: Work/Academic Impact */}
              <div className="slider-container">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label style={{ fontWeight: 600 }}>Work or Academic Impairment</label>
                  <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                    {formData.workAcademicImpact === 0 ? 'None' : formData.workAcademicImpact === 1 ? 'Mild' : formData.workAcademicImpact === 2 ? 'Moderate' : 'Severe'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="3"
                  value={formData.workAcademicImpact}
                  onChange={(e) => handleInputChange('workAcademicImpact', e.target.value)}
                />
                <div className="slider-labels">
                  <span>High productivity</span>
                  <span>Missing deadlines / failing</span>
                </div>
              </div>

              <div className="step-navigation">
                <button className="btn btn-secondary" onClick={handleBack}>
                  <ArrowLeft size={18} /> Back
                </button>
                <button className="btn btn-primary" onClick={handleNext}>
                  Next Step <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Cravings & Physical Symptoms */}
        {step === 4 && (
          <div className="glass-panel questionnaire-panel">
            <div className="progress-header">
              <div className="progress-info">
                <span>CRAVINGS & DSM METRICS</span>
                <span>Step 4 of 4</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: '100%' }}></div>
              </div>
            </div>

            <div className="question-step">
              <div className="question-title">
                <Brain size={22} style={{ color: 'var(--primary)' }} />
                <span>Assess neurochemical feedback markers</span>
              </div>

              {/* Slider 1: Craving Intensity */}
              <div className="slider-container">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label style={{ fontWeight: 600 }}>Craving Intensity</label>
                  <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                    Level {formData.cravingIntensity} / 5
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={formData.cravingIntensity}
                  onChange={(e) => handleInputChange('cravingIntensity', e.target.value)}
                />
                <div className="slider-labels">
                  <span>Fleeting thought</span>
                  <span>Constant obsession</span>
                </div>
              </div>

              {/* Slider 2: Withdrawal Symptoms */}
              <div className="slider-container">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label style={{ fontWeight: 600 }}>Withdrawal Distress (when stopping)</label>
                  <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                    {formData.withdrawalSymptoms === 0 ? 'None' : formData.withdrawalSymptoms === 1 ? 'Mild irritablity' : formData.withdrawalSymptoms === 2 ? 'Anxiety / Headaches' : 'Severe physical distress'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="3"
                  value={formData.withdrawalSymptoms}
                  onChange={(e) => handleInputChange('withdrawalSymptoms', e.target.value)}
                />
                <div className="slider-labels">
                  <span>Completely calm</span>
                  <span>Shakes / severe distress</span>
                </div>
              </div>

              {/* Slider 3: Tolerance Level */}
              <div className="slider-container">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label style={{ fontWeight: 600 }}>Tolerance Build-up</label>
                  <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                    {formData.toleranceLevel === 0 ? 'No tolerance' : formData.toleranceLevel === 1 ? 'Need somewhat more' : 'Need significantly more'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2"
                  value={formData.toleranceLevel}
                  onChange={(e) => handleInputChange('toleranceLevel', e.target.value)}
                />
                <div className="slider-labels">
                  <span>Same amount works</span>
                  <span>Dose multiplied</span>
                </div>
              </div>

              {/* Slider 4: Failed Quit Attempts */}
              <div className="slider-container">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label style={{ fontWeight: 600 }}>Failed Attempts to Quit (Past Year)</label>
                  <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                    {formData.failedQuitAttempts} attempts
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={formData.failedQuitAttempts}
                  onChange={(e) => handleInputChange('failedQuitAttempts', e.target.value)}
                />
                <div className="slider-labels">
                  <span>0 attempts</span>
                  <span>5+ attempts</span>
                </div>
              </div>

              <div className="step-navigation">
                <button className="btn btn-secondary" onClick={handleBack}>
                  <ArrowLeft size={18} /> Back
                </button>
                <button className="btn btn-primary" onClick={handleCalculate}>
                  Evaluate Model <Sparkles size={18} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Dashboard / Results Screen */}
        {step === 5 && results && (
          <div className="dashboard-grid">
            {/* Left Column */}
            <div className="dashboard-column">
              {/* Gauge panel */}
              <div className="glass-panel severity-gauge-panel">
                <div className="hero-badge" style={{ marginBottom: '1rem' }}>Classification Result</div>
                <h2 style={{ fontSize: '1.5rem' }}>{formData.addictionType} Habits</h2>
                
                <div className="gauge-chart-container">
                  <svg width="200" height="200" className="gauge-svg">
                    <circle cx="100" cy="100" r="80" className="gauge-bg" />
                    <circle
                      cx="100"
                      cy="100"
                      r="80"
                      className={`gauge-fill ${results.severityClass.toLowerCase()}`}
                      strokeDasharray={2 * Math.PI * 80}
                      strokeDashoffset={2 * Math.PI * 80 * (1 - results.severityPercent / 100)}
                    />
                  </svg>
                  <div className="gauge-value">
                    <span className="gauge-percent">{results.severityPercent}%</span>
                    <span className="gauge-label">SEVERITY INDEX</span>
                  </div>
                </div>

                <div
                  className={`severity-badge ${results.severityClass.toLowerCase()}`}
                >
                  {getSeverityLabel(results.severityIndex)}
                </div>
                <p style={{ marginTop: '1.2rem', fontSize: '0.9rem', lineHeight: '1.5' }}>
                  {getSeverityDescription(results.severityIndex, formData.addictionType)}
                </p>
              </div>

              {/* Financial & Time Statistics */}
              <div className="stats-row">
                {formData.addictionType !== 'Screen Time' && (
                  <div className="glass-panel stat-card">
                    <div className="stat-icon teal">
                      <Coins size={20} />
                    </div>
                    <div className="stat-value">${formData.financialCost * 52}</div>
                    <div className="stat-label">Estimated Yearly Cost</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      5 Yrs: ${formData.financialCost * 52 * 5} | 10 Yrs: ${formData.financialCost * 52 * 10}
                    </div>
                  </div>
                )}
                
                <div className="glass-panel stat-card">
                  <div className="stat-icon violet">
                    <Moon size={20} />
                  </div>
                  <div className="stat-value">
                    {Math.round(formData.impactSleep * 365)} hrs
                  </div>
                  <div className="stat-label">Annual Sleep Restored</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    Equivalent to {Math.round((formData.impactSleep * 365) / 24)} full days of rest.
                  </div>
                </div>
              </div>
              
              {/* Back Button */}
              <button className="btn btn-secondary" onClick={handleReset} style={{ alignSelf: 'stretch' }}>
                <RotateCcw size={16} /> Retake Assessment
              </button>
            </div>

            {/* Right Column */}
            <div className="dashboard-column">
              {/* Recovery predictions panel */}
              <div className="glass-panel roadmap-panel">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', color: 'var(--primary)' }}>
                    <Calendar size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem' }}>Re-baselining Window</h3>
                    <p style={{ fontSize: '0.85rem' }}>Model estimate for neurochemical equilibrium</p>
                  </div>
                  <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                    <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'Outfit' }}>
                      {results.recoveryWeeks}
                    </span>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginLeft: '0.25rem' }}>weeks</span>
                  </div>
                </div>

                <div className="roadmap-timeline">
                  {results.milestones.map((stone, idx) => (
                    <div key={idx} className={`timeline-item ${idx === 0 ? 'active' : ''}`}>
                      <div className="timeline-dot">
                        {idx === results.milestones.length - 1 ? <Sparkles size={14} style={{ color: '#fbbf24' }} /> : <Clock size={14} />}
                      </div>
                      <div className="timeline-content">
                        <div className="timeline-time">{stone.time}</div>
                        <div className="timeline-title">{stone.title}</div>
                        <div className="timeline-desc">{stone.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chart panel */}
              <div className="glass-panel chart-panel">
                <div className="chart-header">
                  <div>
                    <h3 style={{ fontSize: '1.1rem' }}>Dopamine Sensitivity Forecast</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Receptor sensitivity restoration path
                    </p>
                  </div>
                  <TrendingUp size={20} style={{ color: 'var(--accent-teal)' }} />
                </div>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={results.dopamineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="week" stroke="var(--text-muted)" fontSize={11} />
                      <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={11} />
                      <Tooltip 
                        contentStyle={{ background: 'rgba(9, 13, 22, 0.95)', border: '1px solid var(--surface-border)', borderRadius: '8px' }}
                        labelStyle={{ fontWeight: 'bold', color: 'var(--text-primary)' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Sensitivity"
                        stroke="url(#colorUv)"
                        strokeWidth={3}
                        dot={{ fill: 'var(--primary)', strokeWidth: 2 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Baseline"
                        stroke="rgba(255,255,255,0.15)"
                        strokeDasharray="5 5"
                        strokeWidth={1.5}
                        dot={false}
                      />
                      <defs>
                        <linearGradient id="colorUv" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="var(--primary)" />
                          <stop offset="100%" stopColor="var(--accent-teal)" />
                        </linearGradient>
                      </defs>
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Clinical Recommendations Panel */}
              <div className="glass-panel chart-panel" style={{ padding: '1.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <BookOpen size={20} style={{ color: 'var(--primary)' }} />
                  <h3 style={{ fontSize: '1.1rem' }}>Actionable Strategies</h3>
                </div>
                <div className="recommendations-list">
                  {getClinicalRecommendations(results.severityIndex, formData.addictionType).map((rec, idx) => (
                    <div className="rec-item" key={idx}>
                      <span className="rec-item-icon">⚡</span>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ marginTop: '3rem', padding: '1.5rem 0', borderTop: '1px solid var(--surface-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        <span>&copy; {new Date().getFullYear()} Aegis Behavioral Labs. Self-assessment.</span>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Privacy Policy</a>
          <span>&middot;</span>
          <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Clinical Guidelines</a>
        </div>
      </footer>
    </div>
  );
}
