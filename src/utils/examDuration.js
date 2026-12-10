export const getExamDurationMinutes = questionCount => {
  const count = Math.max(0, Math.floor(Number(questionCount) || 0));
  return count ? count + 1 : 0;
};
