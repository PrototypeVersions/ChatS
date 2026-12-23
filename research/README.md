# Research notebook · Two worked investigations

Try these investigations in the [letter](https://prototypeversions.github.io/ChatS/). Both are reconstructions from historical records. We already know the outcomes. They are examples of how to improve a question, with no claim that a strategy was tested in advance.

## 01 · Does cooling inflation help stocks?

**Start with a puzzle.** On September 13, 2022, [headline U.S. consumer inflation](https://www.bls.gov/news.release/archives/cpi_09132022.htm) fell from 8.5% to 8.3% over twelve months, and [the S&P 500 lost 4.32%](https://finance.yahoo.com/news/us-stocks-wall-st-tumbles-202741688.html). [The AP reported an expectation of 8.1%](https://abc17news.com/news/ap-national-news/2022/09/13/markets-shudder-on-dashed-inflation-hopes-dow-down-1000/). Inflation was 0.2 percentage points lower than before and 0.2 points higher than expected. Those comparisons point in opposite directions.

**Competing ideas.** Slowing inflation may ease expected pressure on interest rates. But a smaller slowdown than anticipated may lead investors to expect tighter policy. Other news, the composition of the report and changing expectations for growth can also move markets. The single day undermines an unconditional rule. It cannot identify the entire cause.

### Count all 36 announcements, January 2022 through December 2024

The question here is strictly descriptive. How often was the S&P 500 price index higher at the close than at the preceding trading close? Ask again starting at the release-day close and ending at the next trading close. Consider the intersection as a third question.

| Change in reported 12-month CPI-U rate | Reports | Up on release day | Up next session | Up both |
| --- | ---: | ---: | ---: | ---: |
| Slower | 22 | 15 | 15 | 9 |
| Faster | 13 | 6 | 4 | 1 |
| Unchanged | 1 | 0 | 0 | 0 |
| All | 36 | 21 | 19 | 10 |

**The denominator changes the answer.** In the 22 slower cases, 9 went up both days, 6 rose only the first day, 6 rose only the second, and 1 fell both. If the first day has already risen, the follow-through count is 9 of 15 (60%). For all CPI-day gains it was 10 of 21 (48%, rounded). These groups overlap. The comparison with first-day gains without slowing inflation is 1 of just 6. One more success would double that last fraction.

| Slower reports only | Up on release | Up next day | Up on both given first-day gain |
| --- | ---: | ---: | ---: |
| 2022 | 4/6 | 2/6 | 1/4 |
| 2023 | 7/9 | 7/9 | 5/7 |
| 2024 | 4/7 | 6/7 | 3/4 |

**Judgment.** I would drop “inflation slowed” as a stand-alone reason to expect a continuing rally. It misses the information available before the release. The small groups differ sharply across years. The 2024 release-day split was 4/7 when slower versus 3/5 when faster. The direction of the two fractions even reverses relative to the pooled sample.

A close-to-close move includes time before the release. You also cannot observe the final closing price and assume an execution at that same price. This study ignores magnitude, dividends and transaction costs. The groups overlap in economic conditions, and the years and comparisons were chosen retrospectively. We cannot conclude that the pattern is stable, causal or profitable.

### Carry this forward

Copy this historical starting note into a new [investigation](https://prototypeversions.github.io/ChatS/notebook.html). Use **Find a better question** or **Challenge the theory**. The proposed comparison is a new investigation. The table above cannot settle it.

> **Question** — Do surprises explain release-day direction better than changes from the previous annual inflation rate?
>
> **Baseline** — The 36 reports from 2022 through 2024 show 15 up days among 22 slowdowns. This is a retrospective sample. The expectation series still needs to be collected.
>
> **Rival** — Growth news, the monthly core figure or simultaneous announcements dominate the annual headline surprise.
>
> **Proposed test** — Before collecting outcomes for a fresh period, freeze one source of timestamped pre-release annual headline CPI consensus and the next 12 scheduled releases. On days with verified prior expectations where the rules predict opposite signs, compare “slower means up, faster means down” with “below consensus means up, above means down” using the S&P 500 close versus the previous session’s close. Log missing forecasts and ties. Skip no eligible disagreement. If the surprise rule wins no more disagreement days than it loses, its proposed advantage fails on this sample. If no usable disagreements occur, call the comparison unresolved. Report sample size and all cases. Do not treat a small lead as proof.
>
> **Next step** — Find an expectation source that preserves vintage and timestamp. If unavailable, document the identification gap. A two-year Treasury yield response can check the proposed mechanism separately.
>
> **Sources** — https://www.bls.gov/bls/news-release/cpi.htm and https://fred.stlouisfed.org/series/SP500

### Reproduce the count

1. The [36 dated rows](../docs/study.js) list the prior and new published rates and two coded price directions. Verify release dates in the [BLS archive](https://www.bls.gov/bls/news-release/cpi.htm). Each date in the website table links to its release. A report in January refers to December.
2. Use the [BLS historical CPI-U table](https://www.bls.gov/regions/mid-atlantic/data/consumerpriceindexhistorical_us_table.htm), all items, U.S. city average, 12-month change before seasonal adjustment, at the published one-decimal precision. The prior reference starts in November 2021. Slower means strictly lower.
3. Run `python3 research/check_study.py` for the included counts. To check every direction, export the [daily SP500 series via FRED](https://fred.stlouisfed.org/series/SP500) for calendar 2022–24, then run `python3 research/check_study.py /path/to/SP500.csv`. The script requires unique complete daily closes and skips empty market holidays. The repository contains directions only. Price series attribution goes to S&P Dow Jones Indices LLC via FRED, Federal Reserve Bank of St. Louis. This price index excludes dividends.

## 02 · Record sales and a falling share price

**The puzzle.** On August 28, 2024, [Nvidia reported](https://investor.nvidia.com/news/press-release-details/2024/NVIDIA-Announces-Financial-Results-for-Second-Quarter-Fiscal-2025/) $30.040 billion in quarterly sales, up 122% from a year earlier. Its next-quarter sales outlook was $32.5 billion, plus or minus 2%. The next day [Reuters reported](https://www.reuters.com/markets/us/nasdaq-sp-futures-flat-markets-assess-nvidias-results-2024-08-29/) that Nvidia fell over 6% while the S&P 500 was little changed. AMD and Broadcom fell roughly 1% each. The broad market alone looks like a poor explanation.

**Separate two questions.** Investors may have required a much bigger surprise. Alternatively the reaction might reflect concern that sales were about to collapse. The second story predicts a measurable weakness. The first is harder to establish without evidence on expectations, valuation and other contemporaneous news.

**Reconstructed check.** Guidance implied $31.85–33.15 billion. On [November 20](https://investor.nvidia.com/news/press-release-details/2024/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2025/), the company reported $35.082 billion, about 5.8% above the upper bound. That weakens the near-term sales collapse hypothesis. GAAP gross margin slipped from 75.1% to 74.6%, but August’s forecast was 74.4% plus or minus 0.5 percentage points. Margin fell **and** came in inside the anticipated range. A decline in the level is not the same as a negative surprise.

**What survives.** A demanding valuation and a healthy business can coexist. The later report cannot reconstruct August traders’ motives. To pursue the question now, ask for a dated comparison between the profit growth needed to justify the price and the growth supported by unit demand, costs and investment needs. Make the required return and ending valuation explicit.

[Read about the method](METHOD.md) · [Return to the guide](../docs/brief.txt)
