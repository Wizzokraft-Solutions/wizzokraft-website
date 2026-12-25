/* The two assessments: statements, scoring and result wording.
   This file only does calculations. The page itself is handled by assessment.js.
   The email function in "supabase-setup" contains a copy of this file, so if you
   change a statement or any wording here, update that copy as well. */
const WK_TESTS = (() => {
  const join = (list) => (list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]);

  /* ---------------------------------------------------------------- 1. Decision maker */
  const DECISION_QUESTIONS = [
    "I make sure that I have all the facts before I make a decision.",
    "When I make a decision, I do what feels right.",
    "I often ask other people to help me make important decisions.",
    "I don’t like making decisions, so I try to avoid it.",
    "I make decisions quickly.",
    "I make decisions in a slow, logical way.",
    "When I make a decision, I rely on my instincts.",
    "I don’t make big decisions without talking to other people first.",
    "I usually won’t make an important decision until I’m forced to do so.",
    "I don’t think too much about the decisions that I make.",
    "Making decisions requires careful thought.",
    "A decision doesn’t need to make sense – it just needs to feel right.",
    "When I need to make an important decision, I like to have someone point me in the right direction.",
    "I try to put off making important decisions because thinking about them makes me feel uneasy.",
    "When I need to make an important decision, I just do what seems natural at the moment.",
    "I consider all of my options before making a decision.",
    "I rely on my inner feelings when making decisions.",
    "When I make a decision, I rely on other people’s advice.",
    "I usually make important decisions at the last minute.",
    "I often make impulsive decisions."
  ];
  // Statement 1 = A, 2 = B, 3 = C, 4 = D, 5 = E, 6 = A ... four statements per style
  const STYLES = [
    {
      key: 'A', name: 'Systematic',
      about: 'You make decisions slowly and carefully. You make sure that you have all the facts before you proceed. You carefully consider all of your options in order to make the best choice.',
      least: 'You rarely wait to gather every fact or compare every option before you choose.',
      tip: 'Set a deadline before you start your research. Once you have enough to choose well, choose, even if a few facts are still missing.'
    },
    {
      key: 'B', name: 'Intuitive',
      about: 'When you need to make a decision, you tend to rely on your feelings. You make decisions based on “hunches” and instinct. You do what feels right at the moment.',
      least: 'You seldom let a hunch decide for you.',
      tip: 'Before you act on a strong hunch, write down one fact that supports it and one that goes against it.'
    },
    {
      key: 'C', name: 'Dependent',
      about: 'You find it hard to make decisions without other people’s support. When you need to make an important decision, you ask other people for advice and direction. You’re uncomfortable making decisions alone.',
      least: 'You are comfortable deciding without much advice from other people.',
      tip: 'Decide what you would do before you ask anyone else. Then use their advice to test your choice, not to make it.'
    },
    {
      key: 'D', name: 'Avoidant',
      about: 'You don’t like making important decisions. They make you feel uneasy and uncomfortable. So you try to avoid making decisions as much as possible. You only make important decisions when you’re pressured to do so.',
      least: 'You don’t put decisions off. You face them when they come.',
      tip: 'Break the next big decision into small steps and give the first step a date. Starting early takes away most of the pressure.'
    },
    {
      key: 'E', name: 'Spontaneous',
      about: 'You make important decisions quickly and easily. You’re often impulsive. You don’t spend much time thinking or worrying about your decisions. You just make a choice and see what happens.',
      least: 'You rarely make an important choice on impulse.',
      tip: 'Keep your speed for choices you can undo. For the ones you can’t, sleep on it for one night.'
    }
  ];
  const PAIRS = {
    AB: 'You check the facts and you also listen to your instincts. When the two agree, you can move with confidence. When they don’t, slow down and find out why.',
    AC: 'You do your own homework and you also want a second opinion. This makes your choices well tested, but it can make them slow.',
    AD: 'You want every fact, and big choices make you uneasy. Research can turn into a way of putting the decision off, so watch for that.',
    AE: 'You can be careful and you can be quick. You probably research some choices closely and make others on the spot.',
    BC: 'You trust your feelings, and you like to hear that other people feel the same way. Choose advisers who will tell you when they disagree.',
    BD: 'You sense what feels right, but you may wait before acting on it. Your first instinct is worth writing down early.',
    BE: 'You go with what feels right, and you do it fast. You rarely get stuck, but a quick check of the facts would protect you on big choices.',
    CD: 'You prefer support when a choice is important, and you may wait until someone helps you or time runs out. Asking for advice early will help you most.',
    CE: 'You decide quickly, but you also value what other people say. Pick one person you trust to be your quick check on big decisions.',
    DE: 'You may put a decision off and then make it in a rush. Giving yourself an earlier deadline would leave you time to think.'
  };
  const styleLevel = (v) => (v >= 11 ? 'Very strong' : v >= 9 ? 'Strong' : v >= 7 ? 'Moderate' : 'Low');

  function decision(a) {
    const bars = STYLES.map((s, i) => {
      const value = a.reduce((sum, v, n) => sum + (n % 5 === i ? v : 0), 0);
      return { key: s.key, label: s.name, value, max: 12, level: styleLevel(value) };
    });
    const ranks = [...new Set(bars.map((b) => b.value))].sort((x, y) => y - x);
    const at = (v) => STYLES.filter((s, i) => bars[i].value === v);
    const top = at(ranks[0]);
    const next = ranks.length > 1 ? at(ranks[1]) : [];
    const low = ranks.length > 1 ? at(ranks[ranks.length - 1]) : [];
    const names = (l) => join(l.map((s) => s.name));
    const pair = (x, y) => PAIRS[[x.key, y.key].sort().join('')];
    const summary = [];
    let headline;

    if (top.length === 1) {
      const s = top[0], gap = ranks[0] - ranks[1];
      headline = `You are ${/^[AEIOU]/.test(s.name) ? 'an' : 'a'} ${s.name} decision maker.`;
      summary.push(s.about);
      summary.push(
        ranks[0] >= 11 ? `You scored ${ranks[0]} out of 12 for this style, so it shapes most of your decisions.`
          : ranks[0] >= 9 ? `You scored ${ranks[0]} out of 12 for this style. It is your usual approach, though not your only one.`
            : `You scored ${ranks[0]} out of 12 for this style. It is your highest score, but not a high one, so your approach probably changes with the situation.`
      );
      if (next.length === 1) {
        summary.push(`Your second style is ${next[0].name} (${ranks[1]} out of 12), ${gap === 1 ? 'only 1 point' : gap + ' points'} behind. ${gap <= 3 ? pair(s, next[0]) : `That is a clear gap, so ${s.name} is the style people will notice in you.`}`);
      } else {
        summary.push(`${names(next)} share second place with ${ranks[1]} out of 12 each, ${gap === 1 ? 'only 1 point' : gap + ' points'} behind.`);
      }
    } else if (top.length === 5) {
      headline = 'You use all five styles equally.';
      summary.push(`You scored ${ranks[0]} out of 12 for every style. No single style leads, which means you regularly use more than one and your approach depends on the situation.`);
    } else {
      headline = `You combine ${top.length === 2 ? 'two' : top.length === 3 ? 'three' : 'four'} styles: ${names(top)}.`;
      summary.push(`You scored ${ranks[0]} out of 12 for each of them. Equal top scores mean that you regularly use more than one decision-making style.`);
      if (top.length === 2) summary.push(pair(top[0], top[1]));
      top.forEach((s) => summary.push(`${s.name}: ${s.about}`));
    }
    if (low.length && low.length < 3 && ranks[ranks.length - 1] <= 6) {
      summary.push(`Your lowest ${low.length > 1 ? 'scores are' : 'score is'} ${names(low)} (${ranks[ranks.length - 1]} out of 12${low.length > 1 ? ' each' : ''}). ${low.map((s) => s.least).join(' ')}`);
    }
    return {
      headline,
      score: ranks[0], outOf: 12,
      scoreLabel: top.length === 1 ? `${top[0].name} score` : 'Top score, shared',
      summary, bars,
      nextTitle: 'Try this next',
      next: top.length <= 2 ? top.map((s) => s.tip) : ['Think of your last three big decisions and note which style you used for each. You will see which one works best for you, and when.'],
      extraTitle: '', extra: []
    };
  }

  /* ---------------------------------------------------------------- 2. Entrepreneurial skills */
  const SKILL_QUESTIONS = [
    "I would not mind routine unchallenging work if the pay was good.",
    "When I have to set my own targets, I set difficult rather than easy ones.",
    "I do not like to do things that are novel or unconventional.",
    "Capable people who fail to become successful have not taken chances when they have occurred.",
    "I rarely day dream.",
    "I usually defend my point of view if someone disagrees with me.",
    "You are either naturally good at something or you are not, effort makes no difference.",
    "Sometimes people find my ideas unusual.",
    "If I had to gamble £1, I would rather buy a raffle ticket than play cards.",
    "I like challenges that really stretch my abilities rather than things I can do easily.",
    "I would prefer to have a reasonable income in a job that I was sure of keeping rather than in a job that I might lose if I did not perform well.",
    "I like to do things in my own way without worrying about what other people think.",
    "Many of the bad times that people experience are due to bad luck.",
    "I like to find out about things even if it means handling some problems whilst doing so.",
    "If I am having problems with a task I leave it and move on to something else.",
    "When I make plans to do something, I nearly always do what I plan.",
    "I do not like sudden changes in my life.",
    "I will take risks if the chances of success are 50/50.",
    "I think more of the present and the past than of the future.",
    "If I had a good idea for making some money, I would be willing to borrow some money to enable me to do it.",
    "When I am in a group I am happy to let someone else take the lead.",
    "People generally get what they deserve.",
    "I do not like guessing.",
    "It is more important to do a job well than to try to please people.",
    "I will get what I want from life if I please the people with control over me.",
    "Other people think that I ask a lot of questions.",
    "If there is a chance of failure I would rather not do it.",
    "I get annoyed if people are not on time.",
    "Before I make a decision I like to have all the facts no matter how long it takes.",
    "When tackling a task I rarely need or want help.",
    "Success cannot come unless you are in the right place at the right time.",
    "I prefer to be quite good at several things rather than very good at one thing.",
    "I would rather work with a person I liked, but who was not very good at the job, than work with someone I did not really like who was very good at the job.",
    "Being successful is the result of working hard, luck has nothing to do with it.",
    "I prefer doing things in the usual way rather than trying out new ways.",
    "Before making an important decision, I prefer to weigh up the pros and cons rather quickly rather than spending a lot of time thinking about it.",
    "I would rather work on a task as a member of a team than to take responsibility for it myself.",
    "I would rather take an opportunity that might lead to even better things than have an experience that I am sure to enjoy.",
    "I do what is expected of me and follow instructions.",
    "For me, getting what I want has little to do with luck.",
    "I like to have my life organised so that it runs smoothly and to plan.",
    "When I am faced with a challenge I think more about the results of succeeding than the effects of failing.",
    "I believe that what happens to me in life is determined mostly by other people.",
    "I can handle a lot of things at the same time.",
    "I find it difficult to ask favours from other people.",
    "I get up early, stay late or skip meals in order to get special tasks done.",
    "What we are used to is usually better than what is unfamiliar.",
    "Most people think that I am stubborn.",
    "People’s failures are rarely the result of their poor judgement.",
    "Sometimes I have so many ideas I do not know which one to pick.",
    "I find it easy to relax on holiday.",
    "I get what I want from life because I work hard to make it happen.",
    "It is harder for me to adapt to change than keep to routine.",
    "I like to start new projects that may be risky."
  ];
  // Odd statement: Disagree = 1 point. Even statement: Agree = 1 point.
  const AREAS = [
    {
      key: 'achievement', name: 'Need for Achievement', short: 'achievement', max: 12, q: [1, 10, 19, 28, 37, 46, 6, 15, 24, 33, 42, 51],
      high: 'You are strongly motivated to reach challenging goals. You focus on results, keep going despite obstacles and hold yourself accountable.',
      medium: 'You can pursue targets, but you may not always look for challenging work or push beyond what is expected. You respond well to deadlines and achievable goals.',
      low: 'You may prefer routine responsibilities and predictable outcomes to challenging goals. You are likely to be most comfortable with established procedures.',
      watch: 'Make sure your drive for results doesn’t come at the cost of teamwork, delegation or work-life balance.',
      grow: 'Set one goal this month that feels slightly out of reach, and track it every week.'
    },
    {
      key: 'autonomy', name: 'Need for Autonomy', short: 'autonomy', max: 6, q: [3, 12, 21, 30, 39, 48],
      high: 'You value independence. You like to make your own decisions, take ownership and lead, and you are comfortable when things are unclear.',
      medium: 'You work independently in familiar situations, and you may look for guidance when something is new or unclear. You are comfortable with clear authority and boundaries.',
      low: 'You prefer direction, structure and supervision. You may feel uncomfortable making decisions alone or taking complete ownership.',
      watch: 'Make sure your independence doesn’t turn into stubbornness or resistance to feedback.',
      grow: 'Take full ownership of one small project, and make its decisions yourself before you ask for approval.'
    },
    {
      key: 'creativity', name: 'Creative Tendency', short: 'creativity', max: 12, q: [5, 14, 23, 32, 41, 50, 8, 17, 26, 35, 44, 53],
      high: 'You are curious and open to change. You like to experiment, question existing ways of working and find alternative solutions.',
      medium: 'You can come up with ideas when they are needed, but you may prefer existing methods unless there is a clear reason to change. You suggest practical improvements.',
      low: 'You may prefer established processes and predictable solutions to experiments. Open-ended problems may feel harder than those with a clear procedure.',
      watch: 'Make sure your ideas become practical results. Finish one before you start the next.',
      grow: 'Pick one routine task and find three different ways to do it. Try the most unusual one once.'
    },
    {
      key: 'risk', name: 'Calculated Risk-Taking', short: 'risk-taking', max: 12, q: [2, 11, 20, 29, 38, 47, 9, 18, 27, 36, 45, 54],
      high: 'You are confident making decisions with incomplete information. You spot opportunities, weigh up uncertainty and are willing to take measured risks.',
      medium: 'You take risks when you have enough information and safeguards, but you may hesitate when the outcome is unclear. You balance opportunity with caution.',
      low: 'You may put security and predictability ahead of uncertain opportunities. Too much caution could make you miss some good ones.',
      watch: 'Make sure your risks are calculated and not impulsive. Decide how much you can afford to lose before you begin.',
      grow: 'Take one small risk where you can afford the loss, and write down what you learned from it.'
    },
    {
      key: 'control', name: 'Internal Locus of Control', short: 'locus of control', max: 12, q: [4, 13, 22, 31, 40, 49, 7, 16, 25, 34, 43, 52],
      high: 'You believe your own effort and decisions shape what happens to you. You are proactive and self-confident, and you take ownership of outcomes.',
      medium: 'You accept personal responsibility in many situations, but you may sometimes put outcomes down to circumstances. You accept feedback and recognise limits outside your control.',
      low: 'You may feel that circumstances, luck or other people decide much of what happens to you. This can make it harder to take ownership.',
      watch: 'Balance personal accountability with the things you can’t control, and with what your team contributes.',
      grow: 'When something goes wrong, write down one thing you could have changed. Act on that part next time.'
    }
  ];
  const areaLevel = (v, max) => (max === 6 ? (v >= 4 ? 'High' : v === 3 ? 'Medium' : 'Low') : v >= 10 ? 'High' : v >= 7 ? 'Medium' : 'Low');
  const PROFILES = [
    [{ achievement: 'High', autonomy: 'High' }, 'High achievement and high autonomy: business ownership and project leadership.'],
    [{ creativity: 'High', risk: 'High' }, 'High creativity and high risk-taking: innovation, new ventures and product development.'],
    [{ achievement: 'High', control: 'High' }, 'High achievement and a strong internal locus of control: business development and growth leadership.'],
    [{ autonomy: 'High', creativity: 'Low' }, 'High autonomy and lower creativity: independent operations and ownership of execution.'],
    [{ creativity: 'High', achievement: 'Low' }, 'High creativity and lower achievement: ideation, research and innovation support.'],
    [{ achievement: 'High', risk: 'Low' }, 'High achievement and lower risk-taking: structured project delivery and process improvement.'],
    [{ control: 'High', risk: 'High' }, 'A strong internal locus of control and high risk-taking: venture leadership, once your risk judgement has been tested.']
  ];

  function skills(a) {
    const point = (n) => ((n % 2 === 1 ? a[n - 1] === 'D' : a[n - 1] === 'A') ? 1 : 0);
    const bars = AREAS.map((d) => {
      const value = d.q.reduce((sum, n) => sum + point(n), 0);
      const level = areaLevel(value, d.max);
      return { key: d.key, label: d.name, value, max: d.max, level, text: d[level.toLowerCase()] };
    });
    const total = bars.reduce((sum, b) => sum + b.value, 0);
    const share = bars.map((b) => b.value / b.max);
    const best = Math.max(...share), worst = Math.min(...share);
    const top = AREAS.filter((d, i) => share[i] === best);
    const low = AREAS.filter((d, i) => share[i] === worst);
    const high = AREAS.filter((d, i) => bars[i].level === 'High');
    const barOf = (d) => bars[AREAS.indexOf(d)];
    const list = (l) => join(l.map((d) => `${d.name} (${barOf(d).value} out of ${d.max})`));
    const even = best === worst;
    const summary = [];

    summary.push(`You scored ${total} out of 54 across five areas of entrepreneurial thinking. The mix matters more than the total, because two people with the same total can have very different strengths.`);
    if (even) summary.push('Your five areas are evenly balanced, so no single one stands out.');
    else {
      summary.push(`${top.length > 1 ? 'Your strongest areas are' : 'Your strongest area is'} ${list(top)}.${top.some((d) => barOf(d).level === 'Low') ? ' Even so, this is still in the low range, so there is room to grow in every area.' : ''}`);
      summary.push(`${low.length > 1 ? 'The areas with the most room to grow are' : 'The area with the most room to grow is'} ${list(low)}.`);
    }
    const levels = Object.fromEntries(bars.map((b) => [b.key, b.level]));
    const fits = PROFILES.filter(([need]) => Object.keys(need).every((k) => levels[k] === need[k])).map(([, text]) => text);
    const next = [];
    low.slice(0, 2).forEach((d) => { if (barOf(d).level !== 'High') next.push(`${d.name}: ${d.grow}`); });
    (top.length < 3 ? top : top.slice(0, 2)).forEach((d) => { if (high.includes(d)) next.push(`${d.name}: ${d.watch}`); });
    if (!next.length) next.push(`${low[0].name}: ${low[0].grow}`);
    return {
      headline: even ? 'You have an evenly balanced profile.'
        : top.length > 2 ? `Your strengths are spread across ${top.length === 3 ? 'three' : 'four'} areas.`
          : `Your strongest ${top.length > 1 ? 'areas are' : 'area is'} ${join(top.map((d) => d.name))}.`,
      score: total, outOf: 54, scoreLabel: 'Total score',
      summary, bars,
      nextTitle: 'Try this next', next,
      extraTitle: fits.length ? 'Where your profile fits well' : '', extra: fits
    };
  }

  /* ---------------------------------------------------------------- Shared */
  const TESTS = {
    decision: {
      title: 'What Kind of Decision Maker Are You?',
      questions: DECISION_QUESTIONS,
      options: [
        { value: 3, label: 'True' },
        { value: 2, label: 'Sometimes true', hint: 'It depends on the situation' },
        { value: 1, label: 'False' }
      ],
      report: decision,
      credit: 'Based on Scott & Bruce (1995), Decision-Making Style, and Sasha Grutzek (2014), What Kind of Decision Maker Are You?, My Learning Solutions.'
    },
    skills: {
      title: 'Entrepreneurial Skill Test',
      questions: SKILL_QUESTIONS,
      options: [{ value: 'A', label: 'Agree' }, { value: 'D', label: 'Disagree' }],
      report: skills,
      credit: 'Based on the General Enterprising Tendency test (GET2), Dr Sally Caird.'
    }
  };
  function valid(key, answers) {
    const t = Object.prototype.hasOwnProperty.call(TESTS, key) && TESTS[key];
    return !!t && Array.isArray(answers) && answers.length === t.questions.length && answers.every((v) => t.options.some((o) => o.value === v));
  }
  function report(key, answers) {
    if (!valid(key, answers)) return null;
    return { test: key, title: TESTS[key].title, credit: TESTS[key].credit, note: 'This is a self-assessment for reflection. It is not a psychological diagnosis.', ...TESTS[key].report(answers) };
  }
  return { TESTS, valid, report };
})();
