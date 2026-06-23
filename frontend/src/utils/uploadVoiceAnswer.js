import api from './api';

/**
 * Uploads a recorded answer (audio blob + transcript) to the backend.
 * Expects backend route: POST /api/interview/answer  (multipart/form-data)
 *
 * @param {Object} params
 * @param {Blob}   params.audioBlob       - recorded audio (webm/mp4)
 * @param {string} params.transcript      - speech-to-text transcript
 * @param {string} params.interviewId     - active interview session id
 * @param {number} params.questionIndex   - index of the question being answered
 * @param {number} params.durationSeconds - recording duration
 * @param {(pct: number) => void} [onProgress] - upload progress callback (0-100)
 */
export const uploadVoiceAnswer = async ({
  audioBlob,
  transcript = '',
  interviewId,
  questionIndex,
  durationSeconds = 0,
  onProgress,
}) => {
  if (!audioBlob) {
    throw new Error('No audio recorded to upload.');
  }

  const formData = new FormData();
  const ext = audioBlob.type.includes('mp4') ? 'mp4' : 'webm';
  formData.append('audio', audioBlob, `answer-${Date.now()}.${ext}`);
  formData.append('transcript', transcript);
  formData.append('interviewId', interviewId || '');
  formData.append('questionIndex', String(questionIndex ?? 0));
  formData.append('durationSeconds', String(durationSeconds));

  const { data } = await api.post('/interview/answer', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    },
  });

  return data;
};

export default uploadVoiceAnswer;