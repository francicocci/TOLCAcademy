import { EXAM_TRACKS, getAllSkills, getTrackById } from '../data/curriculum.js';

function parseDurationSeconds(exam) {
  if (Number.isFinite(exam.elapsedSec) && exam.elapsedSec > 0) return exam.elapsedSec;
  if (typeof exam.durationText === 'string') {
    const parts = exam.durationText.split(':').map(Number);
    if (parts.length === 2 && parts.every(Number.isFinite)) {
      return parts[0] * 60 + parts[1];
    }
  }
  return null;
}

function examPct(exam) {
  if (!exam || !exam.maxScore) return 0;
  return Math.max(0, Math.min(100, Math.round((exam.netScore / exam.maxScore) * 100)));
}

function bandForSkill(accuracyPct, totalAttempts, masteryLevel) {
  if (totalAttempts === 0 || accuracyPct === null) {
    return { band: 0, tier: 'none', label: 'Not Started' };
  }
  let band;
  if (accuracyPct >= 92 || (masteryLevel === 'mastered' && accuracyPct >= 80)) band = 7;
  else if (accuracyPct >= 83) band = 6;
  else if (accuracyPct >= 73) band = 5;
  else if (accuracyPct >= 62) band = 4;
  else if (accuracyPct >= 50) band = 3;
  else if (accuracyPct >= 35) band = 2;
  else band = 1;

  if (band >= 6) return { band, tier: 'strong', label: 'Strong' };
  if (band >= 4) return { band, tier: 'developing', label: band === 5 ? 'Proficient' : 'Developing' };
  return { band, tier: 'focus', label: 'Needs Focus' };
}

function ibBandFromPct(pct) {
  if (pct >= 85) return 7;
  if (pct >= 72) return 6;
  if (pct >= 60) return 5;
  if (pct >= 48) return 4;
  if (pct >= 35) return 3;
  if (pct >= 22) return 2;
  return 1;
}

function shortDateLabel(iso) {
  if (!iso || typeof iso !== 'string') return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${Number(parts[1])}/${Number(parts[2])}`;
}

/** Compute Score Insights, 7-band skill readiness, cross-exam comparison, and growth trends. */
export function computeStatsSnapshot(state, filterTrackId = 'all') {
  const examHistory = Array.isArray(state?.examHistory) ? state.examHistory : [];
  const mastery = state?.mastery || {};
  const activityLog = Array.isArray(state?.activityLog) ? state.activityLog : [];

  const isAll = filterTrackId === 'all';
  const activeTracks = isAll ? EXAM_TRACKS : [getTrackById(filterTrackId)];

  // examHistory is stored newest-first; chronological is oldest-first for trends
  const filteredNewest = isAll
    ? examHistory
    : examHistory.filter(e => e.trackId === filterTrackId);
  const filteredChrono = [...filteredNewest].reverse();

  // Map exam items by skillId & difficulty across filtered exams
  const examBySkill = {};
  const difficulties = {
    Easy: { correct: 0, total: 0, pct: null },
    Medium: { correct: 0, total: 0, pct: null },
    Hard: { correct: 0, total: 0, pct: null }
  };

  for (const exam of filteredNewest) {
    for (const item of exam.items || []) {
      if (!examBySkill[item.skillId]) {
        examBySkill[item.skillId] = { attempts: 0, correct: 0, wrong: 0, skipped: 0 };
      }
      const bucket = examBySkill[item.skillId];
      if (item.status === 'correct') {
        bucket.attempts += 1;
        bucket.correct += 1;
      } else if (item.status === 'wrong') {
        bucket.attempts += 1;
        bucket.wrong += 1;
      } else {
        bucket.skipped += 1;
      }

      const diff = item.difficulty && difficulties[item.difficulty] ? item.difficulty : 'Medium';
      if (item.status === 'correct' || item.status === 'wrong') {
        difficulties[diff].total += 1;
        if (item.status === 'correct') difficulties[diff].correct += 1;
      }
    }
  }
  for (const d of Object.values(difficulties)) {
    d.pct = d.total > 0 ? Math.round((d.correct / d.total) * 100) : null;
  }

  // Skills breakdown across active tracks
  const skills = [];
  let totalPracticeAttempts = 0;
  let totalPracticeCorrect = 0;
  let totalExamAttempts = 0;
  let totalExamCorrect = 0;
  let masteredCount = 0;

  for (const track of activeTracks) {
    for (const sk of getAllSkills(track.id)) {
      const m = mastery[sk.id] || { attempts: 0, correct: 0, level: 'new' };
      const ex = examBySkill[sk.id] || { attempts: 0, correct: 0, wrong: 0, skipped: 0 };
      const totalAttempts = (m.attempts || 0) + ex.attempts;
      const totalCorrect = (m.correct || 0) + ex.correct;
      const accuracyPct = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;
      const { band, tier, label } = bandForSkill(accuracyPct, totalAttempts, m.level);

      totalPracticeAttempts += m.attempts || 0;
      totalPracticeCorrect += m.correct || 0;
      totalExamAttempts += ex.attempts;
      totalExamCorrect += ex.correct;
      if (m.level === 'mastered') masteredCount += 1;

      skills.push({
        id: sk.id,
        title: sk.title,
        trackId: track.id,
        trackName: track.shortName,
        trackColor: track.color,
        masteryLevel: m.level || 'new',
        practiceAttempts: m.attempts || 0,
        practiceCorrect: m.correct || 0,
        examAttempts: ex.attempts,
        examCorrect: ex.correct,
        examWrong: ex.wrong,
        examSkipped: ex.skipped,
        totalAttempts,
        totalCorrect,
        accuracyPct,
        band,
        tier,
        bandLabel: label
      });
    }
  }

  const totalSolved = totalPracticeAttempts + totalExamAttempts;
  const overallAccuracyPct = totalSolved > 0
    ? Math.round(((totalPracticeCorrect + totalExamCorrect) / totalSolved) * 100)
    : null;

  // Exam trend & pacing
  const examTrend = filteredChrono.map((exam, idx) => {
    const t = getTrackById(exam.trackId);
    const pct = examPct(exam);
    const prevPct = idx > 0 ? examPct(filteredChrono[idx - 1]) : pct;
    return {
      index: idx + 1,
      trackId: exam.trackId,
      trackName: exam.trackName || t.shortName,
      color: t.color,
      pct,
      netScore: exam.netScore,
      maxScore: exam.maxScore,
      ibGrade: exam.ibGrade || ibBandFromPct(pct),
      dateLabel: exam.dateLabel || '',
      delta: idx > 0 ? pct - prevPct : 0
    };
  });

  const examsTaken = filteredNewest.length;
  const pctList = examTrend.map(e => e.pct);
  const avgExamPct = examsTaken > 0 ? Math.round(pctList.reduce((a, b) => a + b, 0) / examsTaken) : null;
  const bestExamPct = examsTaken > 0 ? Math.max(...pctList) : null;
  const latestExamPct = examsTaken > 0 ? pctList[pctList.length - 1] : null;
  const examDeltaPct = examsTaken >= 2 ? pctList[pctList.length - 1] - pctList[0] : null;

  let totalSec = 0;
  let timedQs = 0;
  let tolcPenaltyLost = 0;
  let tolcSkippedTotal = 0;
  for (const ex of filteredNewest) {
    const sec = parseDurationSeconds(ex);
    if (sec && ex.totalQuestions > 0) {
      totalSec += sec;
      timedQs += ex.totalQuestions;
    }
    if (String(ex.trackId || '').startsWith('tolc')) {
      tolcPenaltyLost += (ex.wrongCount || 0) * 0.25;
      tolcSkippedTotal += ex.skippedCount || 0;
    }
  }
  tolcPenaltyLost = Number(tolcPenaltyLost.toFixed(2));
  const avgSecondsPerQ = timedQs > 0 ? Math.round(totalSec / timedQs) : null;

  const readinessPct = avgExamPct !== null ? avgExamPct : (overallAccuracyPct !== null ? overallAccuracyPct : 0);
  const projectedIbGrade = ibBandFromPct(readinessPct);

  // Cross-exam comparison across ALL tracks
  const trackSummaries = EXAM_TRACKS.map(track => {
    const tExamsDesc = examHistory.filter(e => e.trackId === track.id);
    const tExamsChrono = [...tExamsDesc].reverse();
    const tSkills = getAllSkills(track.id);
    let mCount = 0;
    let pAttempts = 0;
    let pCorrect = 0;
    for (const sk of tSkills) {
      const m = mastery[sk.id];
      if (m) {
        pAttempts += m.attempts || 0;
        pCorrect += m.correct || 0;
        if (m.level === 'mastered') mCount += 1;
      }
    }
    const tPcts = tExamsChrono.map(examPct);
    const avg = tPcts.length ? Math.round(tPcts.reduce((a, b) => a + b, 0) / tPcts.length) : null;
    const latest = tPcts.length ? tPcts[tPcts.length - 1] : null;
    const best = tPcts.length ? Math.max(...tPcts) : null;
    const delta = tPcts.length >= 2 ? tPcts[tPcts.length - 1] - tPcts[0] : null;
    const pAcc = pAttempts > 0 ? Math.round((pCorrect / pAttempts) * 100) : null;

    return {
      id: track.id,
      shortName: track.shortName,
      provider: track.provider,
      color: track.color,
      examsTaken: tExamsDesc.length,
      avgExamPct: avg,
      latestExamPct: latest,
      bestExamPct: best,
      examDeltaPct: delta,
      practiceAccuracyPct: pAcc,
      masteredCount: mCount,
      totalSkills: tSkills.length,
      masteryPct: tSkills.length ? Math.round((mCount / tSkills.length) * 100) : 0
    };
  });

  // Daily activity growth (last 10 active days)
  const relevantLogs = isAll ? activityLog : activityLog.filter(l => l.trackId === filterTrackId);
  const byDay = new Map();
  for (const entry of relevantLogs) {
    const key = entry.date || 'Today';
    const cur = byDay.get(key) || { date: key, label: shortDateLabel(key), solved: 0, correct: 0, xp: 0 };
    cur.solved += entry.total || 0;
    cur.correct += entry.correct || 0;
    cur.xp += entry.xpGain || 0;
    byDay.set(key, cur);
  }
  const dailyGrowth = Array.from(byDay.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-10)
    .map(d => ({
      ...d,
      accuracyPct: d.solved > 0 ? Math.round((d.correct / d.solved) * 100) : 0
    }));

  // Personalized "How to Improve" action plan
  const recommendations = [];
  const weakSkills = skills
    .filter(s => s.totalAttempts > 0 && s.accuracyPct < 75)
    .sort((a, b) => a.accuracyPct - b.accuracyPct);
  for (const sk of weakSkills.slice(0, 2)) {
    recommendations.push({
      priority: 'High Impact',
      title: `Strengthen ${sk.title}`,
      detail: `${sk.trackName}: ${sk.accuracyPct}% accuracy (${sk.totalCorrect}/${sk.totalAttempts}). Review worked examples and drill 3+ questions to reach Proficient.`,
      actionLabel: 'Drill Skill →',
      nav: 'learn',
      trackId: sk.trackId,
      skillId: sk.id
    });
  }

  if (tolcPenaltyLost > 0) {
    recommendations.push({
      priority: 'Strategy',
      title: 'Cut -0.25 Guessing Penalties',
      detail: `Wrong TOLC answers cost ${tolcPenaltyLost} pts across recent exams (${tolcSkippedTotal} skipped). Skip pure 50/50 guesses to protect net score.`,
      actionLabel: 'Practice Exam →',
      nav: 'exam',
      trackId: isAll ? 'tolc-i' : filterTrackId
    });
  } else if (!isAll && filterTrackId.startsWith('ib-') && examsTaken > 0 && projectedIbGrade < 7) {
    const cutoffs = [0, 22, 35, 48, 60, 72, 85];
    const nextBand = projectedIbGrade + 1;
    const gap = Math.max(1, cutoffs[nextBand - 1] - readinessPct);
    recommendations.push({
      priority: 'Score Target',
      title: `Reach IB Band ${nextBand} / 7`,
      detail: `You are ${gap}% away from the Band ${nextBand} threshold (${cutoffs[nextBand - 1]}%). Focus on Paper worked solutions and 3 s.f. GDC accuracy.`,
      actionLabel: 'Take IB Exam →',
      nav: 'exam',
      trackId: filterTrackId
    });
  }

  if (avgSecondsPerQ !== null && avgSecondsPerQ > 110) {
    recommendations.push({
      priority: 'Pacing',
      title: `Speed Up Pacing (${avgSecondsPerQ}s / Q)`,
      detail: `Average time per question is ${avgSecondsPerQ}s. Aim for ~85–95s/question by using GDC numeric solvers or mental elimination faster.`,
      actionLabel: 'Timed Drill →',
      nav: 'exam',
      trackId: isAll ? state.selectedTrackId : filterTrackId
    });
  }

  const unstarted = skills.filter(s => s.totalAttempts === 0);
  if (recommendations.length < 3 && unstarted.length > 0) {
    const nextSk = unstarted[0];
    recommendations.push({
      priority: 'Next Topic',
      title: `Start ${nextSk.title}`,
      detail: `${nextSk.trackName}: unattempted topic. Watch the concept walkthrough and solve starter questions to unlock a performance band.`,
      actionLabel: 'Start Topic →',
      nav: 'learn',
      trackId: nextSk.trackId,
      skillId: nextSk.id
    });
  }

  if (isAll && recommendations.length < 4) {
    const untestedTrack = trackSummaries.find(t => t.examsTaken === 0);
    if (untestedTrack) {
      recommendations.push({
        priority: 'Cross-Exam',
        title: `Benchmark ${untestedTrack.shortName}`,
        detail: `No timed simulations logged yet for ${untestedTrack.shortName}. Run one baseline test to populate cross-exam growth.`,
        actionLabel: 'Launch Exam →',
        nav: 'exam',
        trackId: untestedTrack.id
      });
    }
  }

  return {
    filterTrackId,
    isAll,
    overview: {
      examsTaken,
      avgExamPct,
      bestExamPct,
      latestExamPct,
      examDeltaPct,
      overallAccuracyPct,
      totalSolved,
      masteredCount,
      totalSkills: skills.length,
      avgSecondsPerQ,
      projectedIbGrade,
      tolcPenaltyLost,
      tolcSkippedTotal,
      readinessPct
    },
    skills,
    difficulties,
    trackSummaries,
    examTrend,
    examsNewest: filteredNewest,
    dailyGrowth,
    recommendations: recommendations.slice(0, 4)
  };
}

export function runStatsSelfCheck() {
  const mockState = {
    selectedTrackId: 'ib-math-ai',
    mastery: {
      'ib-ai-finance': { attempts: 4, correct: 4, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] },
      'ti-algebra-logs': { attempts: 4, correct: 1, level: 'familiar', completedIds: ['ti-q1'] }
    },
    examHistory: [
      {
        trackId: 'ib-math-ai',
        trackName: 'IB Math AI',
        totalQuestions: 4,
        maxScore: 4,
        netScore: 4,
        correctCount: 4,
        wrongCount: 0,
        skippedCount: 0,
        elapsedSec: 280,
        dateLabel: '12/04/2026',
        items: [
          { skillId: 'ib-ai-finance', difficulty: 'Easy', status: 'correct' },
          { skillId: 'ib-ai-voronoi', difficulty: 'Hard', status: 'correct' }
        ]
      },
      {
        trackId: 'ib-math-ai',
        trackName: 'IB Math AI',
        totalQuestions: 4,
        maxScore: 4,
        netScore: 2,
        correctCount: 2,
        wrongCount: 2,
        skippedCount: 0,
        elapsedSec: 320,
        dateLabel: '12/03/2026',
        items: [
          { skillId: 'ib-ai-finance', difficulty: 'Easy', status: 'correct' },
          { skillId: 'ib-ai-voronoi', difficulty: 'Hard', status: 'wrong' }
        ]
      },
      {
        trackId: 'tolc-i',
        trackName: 'TOLC-I',
        totalQuestions: 2,
        maxScore: 2,
        netScore: 0.75,
        correctCount: 1,
        wrongCount: 1,
        skippedCount: 0,
        elapsedSec: 150,
        dateLabel: '12/02/2026',
        items: [
          { skillId: 'ti-algebra-logs', difficulty: 'Easy', status: 'correct' },
          { skillId: 'ti-algebra-logs', difficulty: 'Medium', status: 'wrong' }
        ]
      }
    ],
    activityLog: [
      { date: '2026-12-03', type: 'practice', trackId: 'tolc-i', correct: 1, total: 4, xpGain: 35 },
      { date: '2026-12-04', type: 'exam', trackId: 'ib-math-ai', correct: 4, total: 4, xpGain: 92 }
    ]
  };

  const allSnap = computeStatsSnapshot(mockState, 'all');
  if (allSnap.trackSummaries.length !== EXAM_TRACKS.length) throw new Error('Track summary count mismatch');
  if (allSnap.overview.examsTaken !== 3) throw new Error('Expected 3 exams in all view');
  if (allSnap.overview.tolcPenaltyLost !== 0.25) throw new Error(`Expected 0.25 TOLC penalty, got ${allSnap.overview.tolcPenaltyLost}`);
  if (allSnap.recommendations.length === 0) throw new Error('Expected non-empty recommendations');

  const ibSnap = computeStatsSnapshot(mockState, 'ib-math-ai');
  if (ibSnap.overview.examDeltaPct !== 50) throw new Error(`Expected +50% IB delta, got ${ibSnap.overview.examDeltaPct}`);
  const finSkill = ibSnap.skills.find(s => s.id === 'ib-ai-finance');
  if (!finSkill || finSkill.band !== 7) throw new Error('Expected ib-ai-finance band 7');

  // Regression check: skipped TOLC exam items must not inflate attempts or lower accuracy to 0%
  const skippedSnap = computeStatsSnapshot({
    selectedTrackId: 'tolc-i',
    mastery: {},
    examHistory: [{
      trackId: 'tolc-i',
      trackName: 'TOLC-I',
      totalQuestions: 2,
      maxScore: 2,
      netScore: 0,
      correctCount: 0,
      wrongCount: 0,
      skippedCount: 2,
      elapsedSec: 20,
      dateLabel: '12/05/2026',
      items: [
        { skillId: 'ti-algebra-logs', difficulty: 'Easy', status: 'skipped' },
        { skillId: 'ti-algebra-logs', difficulty: 'Medium', status: 'skipped' }
      ]
    }]
  }, 'tolc-i');
  const skippedSkill = skippedSnap.skills.find(s => s.id === 'ti-algebra-logs');
  if (!skippedSkill || skippedSkill.totalAttempts !== 0 || skippedSkill.accuracyPct !== null || skippedSkill.examSkipped !== 2) {
    throw new Error('Expected skipped TOLC items not to count as failed attempts');
  }
  return true;
}
