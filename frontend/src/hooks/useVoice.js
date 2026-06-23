import { useState, useRef, useCallback, useEffect } from 'react';

const SpeechRecognition =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const STATUS = {
  IDLE: 'idle',
  REQUESTING: 'requesting',
  RECORDING: 'recording',
  STOPPING: 'stopping',
  ERROR: 'error',
};

export default function useVoiceRecorder({ onAudioReady, lang = 'en-US' } = {}) {
  const [status, setStatus] = useState(STATUS.IDLE);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [error, setError] = useState('');
  const [isSpeechSupported] = useState(!!SpeechRecognition);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const finalTranscriptRef = useRef('');

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const cleanupStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const startRecording = useCallback(async () => {
    setError('');
    setTranscript('');
    setInterimTranscript('');
    setAudioBlob(null);
    setAudioUrl(null);
    finalTranscriptRef.current = '';
    chunksRef.current = [];
    setRecordingSeconds(0);
    setStatus(STATUS.REQUESTING);

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      setStatus(STATUS.ERROR);
      setError(
        err.name === 'NotAllowedError'
          ? 'Microphone access was denied. Please allow microphone access in your browser settings.'
          : 'Could not access your microphone. Please check your device and try again.'
      );
      return;
    }
    streamRef.current = stream;

    const mimeType = MediaRecorder.isTypeSupported('audio/webm')
      ? 'audio/webm'
      : MediaRecorder.isTypeSupported('audio/mp4')
      ? 'audio/mp4'
      : '';

    const mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mediaRecorder.mimeType || 'audio/webm' });
      const url = URL.createObjectURL(blob);
      setAudioBlob(blob);
      setAudioUrl(url);
      cleanupStream();
      if (onAudioReady) {
        onAudioReady({ blob, url, transcript: finalTranscriptRef.current.trim() });
      }
    };

    mediaRecorder.onerror = () => {
      setStatus(STATUS.ERROR);
      setError('Recording failed unexpectedly. Please try again.');
      cleanupStream();
    };

    if (isSpeechSupported) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = lang;

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscriptRef.current += text + ' ';
          } else {
            interim += text;
          }
        }
        setTranscript(finalTranscriptRef.current.trim());
        setInterimTranscript(interim);
      };

      recognition.onerror = (event) => {
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setError('Speech recognition had trouble understanding. You can still review the recorded audio.');
        }
      };

      recognition.onend = () => {
        if (status === STATUS.RECORDING) {
          try {
            recognition.start();
          } catch {
            // already stopped/stopping — ignore
          }
        }
      };

      try {
        recognition.start();
        recognitionRef.current = recognition;
      } catch {
        recognitionRef.current = null;
      }
    }

    mediaRecorder.start(250);
    setStatus(STATUS.RECORDING);

    timerRef.current = setInterval(() => {
      setRecordingSeconds((s) => s + 1);
    }, 1000);
  }, [isSpeechSupported, lang, onAudioReady, status]);

  const stopRecording = useCallback(() => {
    if (status !== STATUS.RECORDING) return;
    setStatus(STATUS.STOPPING);
    clearTimer();

    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    setStatus(STATUS.IDLE);
  }, [status]);

  const cancelRecording = useCallback(() => {
    clearTimer();
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }
    cleanupStream();
    chunksRef.current = [];
    finalTranscriptRef.current = '';
    setTranscript('');
    setInterimTranscript('');
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingSeconds(0);
    setStatus(STATUS.IDLE);
  }, []);

  const reset = useCallback(() => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setTranscript('');
    setInterimTranscript('');
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingSeconds(0);
    setError('');
    setStatus(STATUS.IDLE);
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      clearTimer();
      recognitionRef.current?.stop();
      cleanupStream();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    status,
    isRecording: status === STATUS.RECORDING,
    isRequesting: status === STATUS.REQUESTING,
    isSpeechSupported,
    transcript,
    interimTranscript,
    fullTranscript: `${transcript} ${interimTranscript}`.trim(),
    recordingSeconds,
    audioBlob,
    audioUrl,
    error,
    startRecording,
    stopRecording,
    cancelRecording,
    reset,
  };
}

export { STATUS as VOICE_STATUS };