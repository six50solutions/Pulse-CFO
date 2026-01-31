import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Users, DollarSign, ArrowRight, Sparkles, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BusinessProfile, Industry, BusinessModel, RevenueRange, EmployeeRange } from '@/types';
import { industryLabels } from '@/lib/mockData';

export type DataStrategy = 'fresh' | 'demo' | 'upload';

interface OnboardingWizardProps {
  onComplete: (profile: BusinessProfile, strategy: DataStrategy) => void;
}

const industries: { value: Industry; label: string; icon: string }[] = [
  { value: 'retail', label: 'Retail / E-commerce', icon: '🛒' },
  { value: 'saas', label: 'SaaS / Software', icon: '💻' },
  { value: 'professional_services', label: 'Professional Services', icon: '💼' },
  { value: 'restaurant', label: 'Restaurant / Hospitality', icon: '🍽️' },
  { value: 'trades', label: 'Trades / Home Services', icon: '🔧' },
  { value: 'ecommerce', label: 'E-commerce', icon: '🛍️' },
];

const revenueRanges: { value: RevenueRange; label: string }[] = [
  { value: 'under_100k', label: 'Under $100K' },
  { value: '100k_500k', label: '$100K - $500K' },
  { value: '500k_1m', label: '$500K - $1M' },
  { value: '1m_5m', label: '$1M - $5M' },
  { value: '5m_10m', label: '$5M - $10M' },
  { value: '10m_plus', label: '$10M+' },
];

const employeeRanges: { value: EmployeeRange; label: string }[] = [
  { value: '1_5', label: '1-5 employees' },
  { value: '6_15', label: '6-15 employees' },
  { value: '16_50', label: '16-50 employees' },
  { value: '51_100', label: '51-100 employees' },
  { value: '100_plus', label: '100+ employees' },
];

const businessModels: { value: BusinessModel; label: string; description: string }[] = [
  { value: 'b2b', label: 'B2B', description: 'Selling to other businesses' },
  { value: 'b2c', label: 'B2C', description: 'Selling to consumers' },
  { value: 'both', label: 'Both', description: 'Mixed business model' },
];

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Partial<BusinessProfile & { dataSetupOption?: 'start_fresh' | 'load_demo' }>>({});

  const steps = [
    {
      title: 'Tell us about your company',
      subtitle: 'Basic details to personalize your workspace',
      icon: FileText,
    },
    {
      title: 'What industry are you in?',
      subtitle: 'This helps us load the right KPIs and benchmarks',
      icon: Building2,
    },
    {
      title: 'Tell us about your business size',
      subtitle: 'We\'ll calibrate expectations and benchmarks accordingly',
      icon: Users,
    },
    {
      title: 'What\'s your business model?',
      subtitle: 'This affects which metrics matter most',
      icon: DollarSign,
    },
    {
      title: 'Data Setup',
      subtitle: 'How would you like to start?',
      icon: Sparkles,
    },
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      const strategy: DataStrategy = profile.dataSetupOption === 'start_fresh' ? 'fresh' : 'demo';
      onComplete(profile as BusinessProfile, strategy);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 0:
        return !!profile.companyName;
      case 1:
        return !!profile.industry;
      case 2:
        return !!profile.revenueRange && !!profile.employeeCount;
      case 3:
        return !!profile.businessModel;
      case 4:
        return !!profile.dataSetupOption;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-3xl">
        {/* Logo & Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <span className="text-2xl font-bold tracking-tight">Pulse</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Let's set up your AI CFO
          </h1>
          <p className="text-muted-foreground text-lg">
            We'll customize your dashboard based on your business
          </p>
        </motion.div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === step
                ? 'w-12 bg-primary'
                : i < step
                  ? 'w-8 bg-primary/50'
                  : 'w-8 bg-secondary'
                }`}
            />
          ))}
        </div>

        {/* Step Content */}
        <Card variant="glass" className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  {(() => {
                    const Icon = steps[step].icon;
                    return <Icon className="w-6 h-6 text-primary" />;
                  })()}
                </div>
                <div>
                  <h2 className="text-xl font-semibold">{steps[step].title}</h2>
                  <p className="text-muted-foreground text-sm">
                    {steps[step].subtitle}
                  </p>
                </div>
              </div>

              {step === 0 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name *</Label>
                    <Input
                      id="companyName"
                      placeholder="Acme Corp"
                      value={profile.companyName || ''}
                      onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Address (Optional)</Label>
                    <Input
                      id="address"
                      placeholder="123 Business Rd, City, State"
                      value={profile.address || ''}
                      onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ein">EIN / Tax ID (Optional)</Label>
                    <Input
                      id="ein"
                      placeholder="XX-XXXXXXX"
                      value={profile.ein || ''}
                      onChange={(e) => setProfile({ ...profile, ein: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {industries.map((industry) => (
                    <button
                      key={industry.value}
                      onClick={() =>
                        setProfile({ ...profile, industry: industry.value })
                      }
                      className={`p-4 rounded-xl border text-left transition-all duration-200 hover:border-primary/50 ${profile.industry === industry.value
                        ? 'border-primary bg-primary/10'
                        : 'border-border bg-secondary/30 hover:bg-secondary/50'
                        }`}
                    >
                      <span className="text-2xl mb-2 block">{industry.icon}</span>
                      <span className="font-medium text-sm">{industry.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-3">
                      Annual Revenue
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {revenueRanges.map((range) => (
                        <button
                          key={range.value}
                          onClick={() =>
                            setProfile({ ...profile, revenueRange: range.value })
                          }
                          className={`p-3 rounded-lg border text-sm font-medium transition-all duration-200 ${profile.revenueRange === range.value
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border bg-secondary/30 hover:bg-secondary/50'
                            }`}
                        >
                          {range.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-3">
                      Number of Employees
                    </label>
                    <Input
                      type="number"
                      step="1"
                      placeholder="Enter exact number of employees"
                      value={profile.employeeCount || ''}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setProfile({ ...profile, employeeCount: isNaN(val) ? undefined : val });
                      }}
                      className="bg-secondary/30 border-border focus:border-primary/50"
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {businessModels.map((model) => (
                    <button
                      key={model.value}
                      onClick={() =>
                        setProfile({ ...profile, businessModel: model.value })
                      }
                      className={`p-6 rounded-xl border text-left transition-all duration-200 ${profile.businessModel === model.value
                        ? 'border-primary bg-primary/10'
                        : 'border-border bg-secondary/30 hover:bg-secondary/50'
                        }`}
                    >
                      <span className="text-xl font-bold block mb-1">
                        {model.label}
                      </span>
                      <span className="text-muted-foreground text-sm">
                        {model.description}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {step === 4 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    onClick={() => setProfile({ ...profile, dataSetupOption: 'start_fresh' })}
                    className={`p-6 rounded-xl border text-left transition-all duration-200 ${profile.dataSetupOption === 'start_fresh'
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-secondary/30 hover:bg-secondary/50'
                      }`}
                  >
                    <span className="text-xl font-bold block mb-1">Start Fresh</span>
                    <span className="text-muted-foreground text-sm">
                      Begin with an empty dashboard, ready for your data.
                    </span>
                  </button>
                  <button
                    onClick={() => setProfile({ ...profile, dataSetupOption: 'load_demo' })}
                    className={`p-6 rounded-xl border text-left transition-all duration-200 ${profile.dataSetupOption === 'load_demo'
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-secondary/30 hover:bg-secondary/50'
                      }`}
                  >
                    <span className="text-xl font-bold block mb-1">Load Demo Data</span>
                    <span className="text-muted-foreground text-sm">
                      Explore with pre-filled data to see Pulse in action.
                    </span>
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-between mt-8 pt-6 border-t border-border">
            <Button
              variant="ghost"
              onClick={() => setStep(Math.max(0, step - 1))}
              disabled={step === 0}
            >
              Back
            </Button>
            <Button
              variant="glow"
              onClick={handleNext}
              disabled={!canProceed()}
              className="gap-2"
            >
              {step === steps.length - 1 ? 'Launch Dashboard' : 'Continue'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
