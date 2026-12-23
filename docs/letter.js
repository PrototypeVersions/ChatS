/* Pure text builders, shared by the website and the offline tests. */
const Letter = (() => {
  const editions = {
    current: {
      title: 'Use it in the chat you already have.',
      hint: 'Paste the guide into ChatGPT and send it. It will ask for a fresh look at your conversation. In a new chat, it asks for today’s market briefing.',
      placeholder: 'Optional • Add a question of your own',
      ask: ''
    },
    market: {
      title: 'What moved the market today?',
      hint: 'Get the biggest surprise, the strongest explanation and one thing worth watching next.',
      placeholder: 'Add a stock, theme or question (optional)',
      ask: 'Explain the latest US stock session. Check the S&P 500 against breadth (how many stocks joined in), a sector and a relevant yield or peer. Which surprise mattered most? Name a less obvious consequence and one headline to discount.'
    },
    stock: {
      title: 'Is this stock worth its price?',
      hint: 'Look past the share price to what the business earns and what has to go right.',
      placeholder: 'Enter a company or ticker, e.g. Costco',
      ask: 'Evaluate this stock over 1-3 years unless I specify otherwise. Check the latest filing, prior outlook, cash, margins, debt and a peer. Separate business quality from price. Work out what growth the valuation requires under stated assumptions. Use a suitable measure for losses or funds. Favor, watch or pass?'
    },
    compare: {
      title: 'Which would you choose, and why?',
      hint: 'Compare two investments on the same terms. Find out what would reverse the ranking.',
      placeholder: 'Enter two names, e.g. Microsoft vs. Alphabet',
      ask: 'Compare these investments over 1-3 years unless specified. Align periods, currency and metrics. Judge resilience, cash flow, valuation and downside separately. Which deserves attention versus a broad index, if either? Give a break-even price or fact that would reverse the ranking.'
    },
    news: {
      title: 'Does this headline really matter?',
      hint: 'Check the original story, trace who gains or loses, and separate new information from old news.',
      placeholder: 'Paste a public headline or describe the news',
      ask: 'Fact-check the headline or premise before interpreting it. Find the original time. Who benefits, who pays, by how much and when? Trace an indirect effect. Compare the reaction with a less exposed peer. If unverified, analyze conditionally.'
    },
    ideas: {
      title: 'What deserves a closer look?',
      hint: 'Get a short, ranked watchlist with a reason to follow each idea and a reason to walk away.',
      placeholder: 'Add a theme, industry or time frame (optional)',
      ask: 'Find up to three US investments worth researching over 1-3 years. Define a small comparison set and screen. Rank by evidence, valuation and downside against a broad index. Give a catalyst and rejection test for each. Show one plausible alternative you rejected. No forced picks.'
    }
  };
  function compose(guide, mode = 'current', question = '', deep = false) {
    const topic = question.trim();
    if (!guide.trim() || (!topic && ['stock','compare','news'].includes(mode))) return '';
    const extra = [
      editions[mode].ask,
      topic && 'My question or topic is ' + JSON.stringify(topic),
      deep && 'Start with a deep dive. Check the weakest assumption and teach me the key idea through this specific case.'
    ].filter(Boolean).join('\n');
    return extra ? guide.trim() + '\n\nMY REQUEST\n' + extra : guide.trim();
  }
  return {editions, compose};
})();
