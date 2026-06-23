import React, { useState, useCallback } from 'react';
import useVoiceRecorder from '../../hooks/useVoice';
import uploadVoiceAnswer from '../../utils/uploadVoiceAnswer';

const Icon = {
  Mic: () => (
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="9" y="2" width="6" height="11" rx="3" />
      <path d="M5 10a7 7 0 0014 0M12 21v-4" strokeLinecap="round" />
    </svg>
  ),
  Stop: () => (
    <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  ),
  Trash: () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0l-1 14a2 2 0 01-2 2H7a2 2 0 01-2-2L4 6h16z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Upload: () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Warn: () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M12 9v4M12 17h.01M10.3 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.7 3.86a2 2 0 00-3.4 0z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Check: () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
      <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

const formatTime = (totalSeconds) => {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const s = (totalSeconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

export default function VoiceRecorder({ interviewId, questionIndex, onSubmitted }) {
  const [uploadState, setUploadState] = useState('idle'); // idle | uploading | success | error
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');

  const handleAudioReady = useCallback(() => {
    setUploadState('idle');
    setUploadProgress(0);
    setUploadError('');
  }, []);

  const {
    isRecording,
    isRequesting,
    isSpeechSupported,
    transcript,
    interimTranscript,
    fullTranscript,
    recordingSeconds,
    audioBlob,
    audioUrl,
    error,
    startRecording,
    stopRecording,
    cancelRecording,
    reset,
  } = useVoiceRecorder({ onAudioReady: handleAudioReady });

  const handleSend = async () => {
    if (!audioBlob) return;
    setUploadState('uploading');
    setUploadProgress(0);
    setUploadError('');
    try {
      const result = await uploadVoiceAnswer({
        audioBlob,
        transcript: fullTranscript,
        interviewId,
        questionIndex,
        durationSeconds: recordingSeconds,
        onProgress: setUploadProgress,
      });
      setUploadState('success');
      if (onSubmitted) onSubmitted(result);
    } catch (err) {
      setUploadState('error');
      setUploadError(err.response?.data?.message || 'Failed to upload your answer. Please try again.');
    }
  };

  const statusLabel = isRequesting
    ? 'Requesting microphone access…'
    : isRecording
    ? 'Recording…'
    : audioBlob
    ? 'Recording ready'
    : 'Not recording';

  return (
    <div className="card p-5 space-y-4">
      {/* Status header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              isRecording ? 'bg-rose-500 animate-pulse-slow' : audioBlob ? 'bg-emerald-500' : 'bg-[var(--text-tertiary)]'
            }`}
          />
          <span className="text-sm font-semibold text-[var(--text-primary)]">{statusLabel}</span>
        </div>
        {(isRecording || audioBlob) && (
          <span className="text-xs font-mono text-[var(--text-secondary)]">{formatTime(recordingSeconds)}</span>
        )}
      </div>

      {!isSpeechSupported && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 text-xs">
          <Icon.Warn /> Live transcription isn't supported in this browser. Audio will still be recorded and uploaded.
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs">
          <Icon.Warn /> {error}
        </div>
      )}

      {/* Live transcript */}
      {(isRecording || transcript) && isSpeechSupported && (
        <div className="rounded-xl bg-surface-50 dark:bg-surface-800 px-4 py-3 text-sm text-[var(--text-primary)] min-h-[3rem]">
          {transcript}
          {interimTranscript && <span className="text-[var(--text-tertiary)]"> {interimTranscript}</span>}
          {!transcript && !interimTranscript && (
            <span className="text-[var(--text-tertiary)]">Start speaking — your words will appear here…</span>
          )}
        </div>
      )}

      {/* Playback once recording exists */}
      {audioUrl && !isRecording && (
        <audio controls src={audioUrl} className="w-full h-10" />
      )}

      {/* Controls */}
      <div className="flex items-center gap-3">
        {!isRecording && !audioBlob && (
          <button
            type="button"
            onClick={startRecording}
            disabled={isRequesting}
            className="btn-primary flex-1 justify-center"
          >
            <Icon.Mic /> {isRequesting ? 'Requesting access…' : 'Start recording'}
          </button>
        )}

        {isRecording && (
          <>
            <button type="button" onClick={stopRecording} className="btn-danger flex-1 justify-center">
              <Icon.Stop /> Stop recording
            </button>
            <button
              type="button"
              onClick={cancelRecording}
              className="btn-secondary"
              aria-label="Cancel recording"
            >
              <Icon.Trash />
            </button>
          </>
        )}

        {audioBlob && !isRecording && (
          <>
            <button
              type="button"
              onClick={handleSend}
              disabled={uploadState === 'uploading' || uploadState === 'success'}
              className="btn-primary flex-1 justify-center"
            >
              {uploadState === 'uploading' ? (
                `Uploading… ${uploadProgress}%`
              ) : uploadState === 'success' ? (
                <>
                  <Icon.Check /> Sent
                </>
              ) : (
                <>
                  <Icon.Upload /> Send answer
                </>
              )}
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={uploadState === 'uploading'}
              className="btn-secondary"
              aria-label="Discard and re-record"
            >
              <Icon.Trash />
            </button>
          </>
        )}
      </div>

      {uploadState === 'uploading' && (
        <div className="h-1.5 rounded-full bg-surface-100 dark:bg-surface-800 overflow-hidden">
          <div
            className="h-full bg-brand-500 transition-all duration-200"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}

      {uploadState === 'error' && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs">
          <Icon.Warn /> {uploadError}
        </div>
      )}

      {uploadState === 'success' && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs">
          <Icon.Check /> Your answer was uploaded successfully.
        </div>
      )}
    </div>
  );
}
