/* Dịch vụ tính toán năng lực dùng chung cho bảng điều khiển và phân tích lớp. */
(() => {
  window.TP_ANALYTICS = {
    computeStudentAnalytics({ users, submissions, totalLessons, getProgress, getQuizHistory }) {
      return users.filter(user => user.role === 'student').map(user => {
        const progress = getProgress(user.email) || null;
        const quizHistory = getQuizHistory(user.email) || [];
        const userSubmissions = submissions.filter(item =>
          item.studentCode === user.code ||
          (item.student && item.student.toLowerCase() === (user.name || '').toLowerCase())
        );
        const graded = userSubmissions.filter(item => item.status === 'Đã chấm' && Number.isFinite(Number.parseFloat(item.score)));
        const lessonPct = progress
          ? Math.min(100, Math.round((progress.completedLessons.length / Math.max(1, totalLessons)) * 100))
          : (user.progress || 0);
        const scores = [
          ...quizHistory.filter(item => typeof item.score10 === 'number').map(item => item.score10),
          ...graded.map(item => Number.parseFloat(item.score))
        ];
        const avgScore = scores.length
          ? +(scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1)
          : +(6.2 + ((user.progress || 50) / 100) * 3.2).toFixed(1);
        const needSupport = lessonPct < 50 || avgScore < 6.5;
        return {
          id: user.id, code: user.code, name: user.name, email: user.email,
          className: user.className || 'THVP-01', lessonPct, avgScore,
          submittedCount: userSubmissions.length, quizCount: quizHistory.length,
          statusLabel: needSupport ? 'Cần hỗ trợ' : (avgScore >= 8.5 ? 'Xuất sắc' : 'Đạt chuẩn'),
          needSupport
        };
      });
    }
  };
})();
