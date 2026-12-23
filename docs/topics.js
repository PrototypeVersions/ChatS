/* Extra reading selected in the browser. Nothing typed here goes to a search service. */
const Topics = (() => {
  const filings = 'https://www.sec.gov/edgar/search/';
  const topics = {
    breadth: {
      name:'Market leadership',
      match:/\b(s&p|spx|breadth|dow|nasdaq|rally|rotation|sp500|market today|market fell|equal weight)/i,
      question:'Was this a move in most stocks, or in the stocks with the most weight?',
      test:'Compare the size-weighted and equal-weight S&P 500 on the same day. Check the count of rising stocks separately. Count, equal-weight return and median return answer different questions. A few extreme returns can move an average without changing the majority. Look at sectors and test whether leadership persists over a week.',
      example:'If one stock is 10% of an index and falls 6%, its approximate contribution is −0.6 percentage points. The other 90% can gain 0.4% and the index still loses about 0.24%. Use starting weights and actual constituents to make a real attribution.',
      sources:['https://www.spglobal.com/spdji/en/documents/education/faq-sp-500-equal-weight-index.pdf','https://fred.stlouisfed.org/series/SP500']
    },
    rates: {
      name:'Inflation and interest rates',
      match:/\b(cpi|pce|inflation|rates?|fed|yields?|treasur\w+|bonds?|jobs?|payrolls?)\b/i,
      question:'Did the news change expected profits, the value of future dollars, or both?',
      test:'Obtain the original release and the forecast available just before it. Check revisions and whether a single component dominated. Compare short and long Treasury yields, rate-sensitive sectors and credit spreads, respecting release times. Daily yields do not identify minute-by-minute reactions. Seek growth evidence before calling a rate cut good news.',
      example:'At a 5% annual discount rate, $100 in five years is worth $78.35 today. At 6% it is $74.73. That isolates the rate effect. Recalculate if profits also change and explain why a Treasury yield alone is insufficient to value a stock.',
      sources:['https://www.bls.gov/schedule/','https://www.bea.gov/news/schedule','https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm','https://fred.stlouisfed.org/series/DGS2','https://fred.stlouisfed.org/series/DGS10']
    },
    earnings: {
      name:'Earnings and cash flow',
      match:/\b(earnings|eps|margins?|cash flow|sales|revenue|quarter|profit|guidance|buybacks?)\b/i,
      question:'Is the company actually earning more, or is the number per share doing the work?',
      test:'Use the income statement, diluted share count and cash-flow reconciliation in the latest 10-Q or 10-K. Read the footnotes on repurchases and compensation. Compare both year over year and with guidance. If cash improved, check whether stretching supplier payments, customer prepayments or inventory changes explain it. Distinguish quarterly and cumulative reporting.',
      example:'With flat net income, 10% fewer diluted shares lift earnings per share by 11.1%. Check what the shares cost, whether debt funded the purchase, and whether compensation replenished the share count.',
      sources:[filings,'https://www.sec.gov/answers/reada10k.htm']
    },
    valuation: {
      name:'Price and business value',
      match:/\b(worth|overvalued|undervalued|expensive|cheap|fair value|buy|sell|p\/e|valuation|value)\b/i,
      question:'Which assumption must be right for today’s share price to work?',
      test:'Start with a sustainable profit or cash-flow measure and a defensible range of ending valuations. Compute the growth needed for the same return across those cases. Compare with market size, incremental capital needs and the company’s margins. If the answer relies on a price multiple rising, explain what evidence warrants that change.',
      example:'A price of $100 seeking an 8% annual gain for three years needs $125.97 before dividends. An ending price of 15 times earnings requires about $8.40 a share, versus $6.30 at 20 times. Can operations bridge that gap?',
      sources:[filings,'https://pages.stern.nyu.edu/~adamodar/New_Home_Page/littlebook/intrinsicvsrelative.htm']
    },
    chips: {
      name:'AI and semiconductors',
      match:/\b(chips?|semiconductors?|ai|nvda|nvidia|amd|avgo|broadcom|tsm|sox|data cent\w+|intc|intel)\b/i,
      question:'Who earns a return on the investment, the supplier or the customer?',
      test:'Pair supplier inventory, customer concentration and purchase commitments with the buyer’s capital spending, utilization, useful lives and incremental cash generation. Separate orders, deliveries and cash. For export rules, verify effective dates, licensed products and exposed sales. Check whether capacity could be redirected or pricing would change.',
      example:'Spending $10 billion on servers with a five-year straight-line life implies roughly $2 billion of annual depreciation, ignoring residual value and timing. Seven years gives $1.43 billion. The accounting change alone creates no cash.',
      sources:[filings,'https://indexes.nasdaq.com/docs/Methodology_SOX.pdf']
    },
    credit: {
      name:'Banks, debt and credit',
      match:/\b(debt|credit|bank\w*|jpm|bac|wfc|refinanc\w*|defaults?|loans?|spreads?)\b/i,
      question:'Is funding actually harder to obtain, or are fewer customers trying to borrow?',
      test:'Separate demand from lending standards in the Fed’s survey. Compare deposit costs, nonperforming loans, provisions and realized charge-offs. For borrowers, read the maturity schedule and covenants. Estimate interest on the amount that resets soon and compare with cash and committed credit. Economy-wide spreads are a cross-check, not a company-specific borrowing quote.',
      example:'Replacing $2 billion of 3% debt at 6% adds $60 million a year of pretax interest. Avoid applying that increase to all debt if most coupons are fixed for years.',
      sources:[filings,'https://www.federalreserve.gov/data/sloos.htm','https://fred.stlouisfed.org/series/BAMLH0A0HYM2']
    },
    consumer: {
      name:'Consumers and retail',
      match:/\b(consumers?|stores?|retail\w*|costco|target|tgt|walmart|wmt|restaurants?|amzn|amazon|households?)\b/i,
      question:'Are people buying more, paying more or changing what they buy?',
      test:'Compare transactions, units per visit and price or mix. Separate existing locations from new stores, memberships and currency. Examine promotions, inventory markdowns, wage expense and gross profit dollars. Compare the most similar competitor and a matching retail category over compatible dates.',
      example:'Sales up 6% with transactions down 2% implies average spending per transaction rose about 8.2% (1.06 / 0.98 − 1). That can include mix changes. It does not establish pricing power on its own.',
      sources:[filings,'https://www.census.gov/retail/index.html','https://www.bea.gov/news/schedule']
    },
    funds: {
      name:'Funds, income and dividends',
      match:/\b(etfs?|funds?|dividends?|income|yielding|spy|voo|vti|schd|qqq|retirement|portfolio)\b/i,
      question:'What do I own twice, and where is the distribution coming from?',
      test:'Compare the latest dated holdings, benchmark, sector exposure, fees, distribution policy and reinvested total return. Look through overlapping funds to their actual weights. For a dividend, compare cash generated after investment with cash dividends, debt due and one-off proceeds. Verify how the yield is defined before comparing funds.',
      example:'Two equally sized funds with 8% and 4% in the same company create a combined 6% exposure. A distribution can coincide with a falling account value. Compare income and capital changes together.',
      sources:[filings,'https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-4']
    },
    energy: {
      name:'Oil and energy',
      match:/\b(oil|crude|brent|gasoline|natural gas|energy|xom|cvx|exxon|chevron|opec)\b/i,
      question:'Was the oil price move caused by demand, disrupted supply or a change in inventories?',
      test:'Check production, imports, exports, refinery runs and inventories together. Compare seasonal patterns. For producers, check hedges, actual selling prices, decline rates, royalties and capital spending. For users, check lags and the ability to pass through costs. A refiner’s margin depends on the spread between outputs and inputs.',
      example:'A producer selling 100,000 unhedged barrels per day at $5 more per barrel receives about $500,000 more daily before costs, taxes and royalties. This is a revenue sensitivity, not a profit forecast.',
      sources:['https://www.eia.gov/petroleum/supply/weekly/',filings]
    }
  };
  function select(text, mode, fallback) {
    const hits = ['chips','funds','credit','consumer','energy','rates','breadth','valuation','earnings']
      .filter(k=>topics[k].match.test(text));
    const defaults = {market:'breadth',stock:'earnings',compare:'valuation',ideas:'valuation'};
    return hits[0] || defaults[mode] || (text.trim() ? 'earnings' : fallback);
  }
  function packet(id) {
    const t = topics[id];
    return t ? ['TOPIC RESEARCH • '+t.name, t.question, t.test, 'Illustration only. '+t.example, 'Starting points to check. Cite the actual release you read.',...t.sources].join('\n') : '';
  }
  return {topics, select, packet};
})();
