'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import { createClient } from '@/lib/supabase/client';
import { Button, Card, CardHeader, CardContent, Alert } from '@/components/ui';
import type { AssessmentType, ParsedAssessmentData } from '@/types';
import AssessmentReview from './assessment-review';
import ManualEntryForm from './manual-entry-form';

const ASSESSMENT_TYPES: { value: AssessmentType; label: string; description: string }[] = [
  { value: 'working_genius', label: 'Working Genius', description: 'Your 6 Types of Working Genius results' },
  { value: 'cliftonstrengths', label: 'CliftonStrengths', description: 'Top 5 or full 34 strengths themes' },
  { value: 'enneagram', label: 'Enneagram', description: 'Core type, wing, and instinctual variant' },
  { value: 'big_five', label: 'Big Five / OCEAN', description: 'Five-factor personality scores' },
  { value: 'mbti', label: 'MBTI', description: 'Myers-Briggs type and preferences' },
  { value: 'predictive_index', label: 'Predictive Index', description: 'PI Behavioral Assessment results' },
  { value: 'hogan', label: 'Hogan', description: 'HPI, HDS, and MVPI scores' },
];

type UploadStep = 'select' | 'upload' | 'review' | 'manual';

export default function NewAssessmentPage() {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState<UploadStep>('select');
  const [selectedType, setSelectedType] = useState<AssessmentType | null>(null);
  const [inputMethod, setInputMethod] = useState<'file' | 'text' | 'manual'>('file');
  const [textInput, setTextInput] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState<string>('');
  const [parsedData, setParsedData] = useState<ParsedAssessmentData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const droppedFile = acceptedFiles[0];
    if (droppedFile) {
      setFile(droppedFile);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
  });

  const handleTypeSelect = (type: AssessmentType) => {
    setSelectedType(type);
    setStep('upload');
    setError(null);
  };

  const handleBackToSelect = () => {
    setStep('select');
    setSelectedType(null);
    setFile(null);
    setTextInput('');
    setRawText('');
    setParsedData(null);
    setError(null);
  };

  const handleBackToUpload = () => {
    setStep('upload');
    setParsedData(null);
    setError(null);
  };

  const handleParse = async () => {
    if (!selectedType) return;

    const contentToProcess = inputMethod === 'text' ? textInput : null;
    const fileToProcess = inputMethod === 'file' ? file : null;

    if (!contentToProcess && !fileToProcess) {
      setError('Please upload a file or paste your assessment text.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('type', selectedType);

      if (fileToProcess) {
        formData.append('file', fileToProcess);
      } else if (contentToProcess) {
        formData.append('text', contentToProcess);
      }

      const response = await fetch('/api/assessments/parse', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to parse assessment');
      }

      setRawText(result.rawText);
      setParsedData(result.parsedData);
      setStep('review');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse assessment');
    } finally {
      setLoading(false);
    }
  };

  const handleManualEntry = () => {
    setStep('manual');
    setError(null);
  };

  const handleManualSubmit = (data: ParsedAssessmentData) => {
    setParsedData(data);
    setRawText('Manually entered');
    setStep('review');
  };

  const handleConfirm = async () => {
    if (!selectedType || !parsedData) return;

    setLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      // Upload file to storage if present
      let fileUrl: string | null = null;
      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${selectedType}-${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('assessments')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('assessments')
          .getPublicUrl(fileName);

        fileUrl = urlData.publicUrl;
      }

      // Save assessment to database
      const { error: insertError } = await supabase
        .from('assessments')
        .insert({
          user_id: user.id,
          type: selectedType,
          raw_text: rawText,
          raw_file_url: fileUrl,
          parsed_data: parsedData,
          confirmed: true,
        });

      if (insertError) throw insertError;

      router.push('/profile');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save assessment');
      setLoading(false);
    }
  };

  // Step 1: Select assessment type
  if (step === 'select') {
    return (
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-semibold text-stone-800 mb-2">
          Add Assessment
        </h1>
        <p className="text-stone-600 mb-6">
          Choose which personality assessment you want to add to your profile.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ASSESSMENT_TYPES.map((type) => (
            <button
              key={type.value}
              onClick={() => handleTypeSelect(type.value)}
              className="text-left p-4 rounded-lg border border-stone-200 hover:border-stone-400 hover:bg-stone-50 transition-colors"
            >
              <h3 className="font-medium text-stone-800">{type.label}</h3>
              <p className="text-sm text-stone-500 mt-1">{type.description}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Step 2: Upload or paste assessment
  if (step === 'upload') {
    const selectedTypeInfo = ASSESSMENT_TYPES.find(t => t.value === selectedType);

    return (
      <div className="max-w-2xl mx-auto">
        <button
          onClick={handleBackToSelect}
          className="flex items-center text-stone-600 hover:text-stone-800 mb-4"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to selection
        </button>

        <h1 className="text-2xl font-semibold text-stone-800 mb-2">
          Add {selectedTypeInfo?.label}
        </h1>
        <p className="text-stone-600 mb-6">
          Upload your assessment PDF, paste the text, or enter results manually.
        </p>

        {error && (
          <Alert variant="error" className="mb-4">
            {error}
          </Alert>
        )}

        {/* Input method tabs */}
        <div className="flex border-b border-stone-200 mb-6">
          <button
            onClick={() => setInputMethod('file')}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              inputMethod === 'file'
                ? 'border-stone-800 text-stone-800'
                : 'border-transparent text-stone-500 hover:text-stone-700'
            }`}
          >
            Upload File
          </button>
          <button
            onClick={() => setInputMethod('text')}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              inputMethod === 'text'
                ? 'border-stone-800 text-stone-800'
                : 'border-transparent text-stone-500 hover:text-stone-700'
            }`}
          >
            Paste Text
          </button>
          <button
            onClick={() => setInputMethod('manual')}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              inputMethod === 'manual'
                ? 'border-stone-800 text-stone-800'
                : 'border-transparent text-stone-500 hover:text-stone-700'
            }`}
          >
            Manual Entry
          </button>
        </div>

        {inputMethod === 'file' && (
          <Card>
            <CardContent className="py-8">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-stone-400 bg-stone-50'
                    : 'border-stone-300 hover:border-stone-400'
                }`}
              >
                <input {...getInputProps()} />
                <svg
                  className="w-12 h-12 text-stone-400 mx-auto mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                {file ? (
                  <div>
                    <p className="text-stone-800 font-medium">{file.name}</p>
                    <p className="text-sm text-stone-500 mt-1">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-stone-700">
                      {isDragActive
                        ? 'Drop the file here...'
                        : 'Drag and drop your assessment PDF here'}
                    </p>
                    <p className="text-sm text-stone-500 mt-1">
                      or click to select a file (PDF or TXT, max 10MB)
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <Button
                  variant="secondary"
                  onClick={handleManualEntry}
                >
                  Enter Manually Instead
                </Button>
                <Button
                  onClick={handleParse}
                  loading={loading}
                  disabled={!file}
                >
                  Analyze Assessment
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {inputMethod === 'text' && (
          <Card>
            <CardContent className="py-6">
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Paste your assessment results
              </label>
              <textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Copy and paste your assessment results here..."
                className="w-full h-64 px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-500 focus:border-transparent resize-none"
              />
              <p className="text-sm text-stone-500 mt-2">
                Paste the full text from your assessment report or results email.
              </p>

              <div className="mt-6 flex justify-end space-x-3">
                <Button
                  variant="secondary"
                  onClick={handleManualEntry}
                >
                  Enter Manually Instead
                </Button>
                <Button
                  onClick={handleParse}
                  loading={loading}
                  disabled={!textInput.trim()}
                >
                  Analyze Assessment
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {inputMethod === 'manual' && (
          <ManualEntryForm
            type={selectedType!}
            onSubmit={handleManualSubmit}
            onCancel={handleBackToSelect}
          />
        )}
      </div>
    );
  }

  // Step 3: Review parsed data
  if (step === 'review') {
    return (
      <AssessmentReview
        type={selectedType!}
        parsedData={parsedData!}
        rawText={rawText}
        onConfirm={handleConfirm}
        onEdit={handleBackToUpload}
        onManualEntry={handleManualEntry}
        loading={loading}
        error={error}
      />
    );
  }

  // Step 4: Manual entry form
  if (step === 'manual') {
    return (
      <div className="max-w-2xl mx-auto">
        <button
          onClick={handleBackToUpload}
          className="flex items-center text-stone-600 hover:text-stone-800 mb-4"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back
        </button>

        <h1 className="text-2xl font-semibold text-stone-800 mb-2">
          Enter {ASSESSMENT_TYPES.find(t => t.value === selectedType)?.label} Results
        </h1>
        <p className="text-stone-600 mb-6">
          Manually enter your assessment results below.
        </p>

        <ManualEntryForm
          type={selectedType!}
          onSubmit={handleManualSubmit}
          onCancel={handleBackToUpload}
        />
      </div>
    );
  }

  return null;
}
