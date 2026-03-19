import type { ProfileContent } from '@/lib/types'

const profile: ProfileContent = {
  profileType: 'optimizer',
  name: 'The Optimizer',
  tagline: 'Every portfolio decision is a hypothesis to be tested against the data.',
  aboutNarrative: [
    'The Optimizer is the most analytically driven investor in the RiskDNA framework. They approach portfolio management as a disciplined, data-intensive process — evaluating expected returns, risk-adjusted performance, factor exposures, fee drag, and tax efficiency with the same rigour they might apply in a professional or scientific context. They are not merely comfortable with volatility; they understand that volatility is the mechanism through which superior long-term returns are generated, and they are prepared to tolerate significant short-term swings in pursuit of optimal outcomes.',
    'Optimizers are typically highly financially experienced. Many have worked in finance, technology, or quantitatively rigorous fields that have trained them to think probabilistically and to resist emotional over-reaction to noisy short-term data. They have usually lived through at least one major market cycle, which has calibrated their emotional response to drawdowns and reinforced their confidence in their methodology. Their primary compass is process: a well-reasoned, systematically executed strategy that they have stress-tested and can defend intellectually.',
    'The Optimizer\'s greatest strength — analytical rigour — can also manifest as a blind spot. Over-optimisation based on historical data can create portfolios that are well-explained by the past but brittle to regime changes. Optimizers can also become overconfident in their frameworks and resistant to behavioural feedback, assuming they have immunised themselves against biases that still operate beneath their analytical radar. The most effective advisors for Optimizers are those who can engage at a high technical level while also providing a credible independent perspective that challenges assumptions and prevents the optimisation process from becoming self-reinforcing.',
  ],
  behavioralTendencies: [
    {
      title: 'Systematic Portfolio Construction',
      text: 'The Optimizer builds portfolios from the top down using explicit criteria: target asset allocation, rebalancing rules, factor tilts, and cost constraints. Deviation from the plan requires analytical justification — emotional reasoning carries little weight in their decision process.',
    },
    {
      title: 'High Engagement with Data and Reporting',
      text: 'Unlike many investors who prefer high-level summaries, the Optimizer wants access to detailed performance attribution, risk metrics, and fee analysis. They will identify inconsistencies between stated strategy and actual execution, and they expect their advisor to welcome rather than resist that scrutiny.',
    },
    {
      title: 'Willingness to Act Contrarily',
      text: 'The Optimizer\'s data-driven confidence makes them comfortable taking positions that are unpopular or counterintuitive when their analysis supports it. They do not need social validation for their investment decisions, and they are largely immune to media-driven market sentiment.',
    },
    {
      title: 'Risk of Overconfidence',
      text: 'A persistent risk for the Optimizer is that intellectual mastery creates overconfidence. They may underestimate model risk, fail to account for tail events outside historical distributions, or believe they have eliminated behavioural bias when in fact it has simply shifted to a different domain.',
    },
    {
      title: 'Fee and Cost Sensitivity',
      text: 'Optimizers view fees as a direct drag on risk-adjusted return and subject them to the same rigorous scrutiny as any other portfolio variable. They expect advisors to clearly justify their costs in terms of value added, and they will not remain loyal to a relationship that cannot demonstrate net benefit over a lower-cost alternative.',
    },
  ],
  advisorPanel:
    'The Optimizer respects intellectual peer relationships, not authority relationships. Engage them with data, be transparent about your methodology, and never try to obfuscate underperformance or fees. They will respect — and even prefer — honest uncertainty over false confidence. The most valuable thing you can offer the Optimizer is a credible external perspective: behavioural blind spots, scenario analysis of tail risks their models may not capture, and access to investment opportunities or structures they cannot access independently.',
  dimensionDescriptions: {
    LA: 'Low loss aversion. The Optimizer has intellectually decoupled the emotional experience of drawdowns from the expected-value calculus of their investment decisions. They may still experience discomfort during major losses, but this rarely translates into reactive portfolio changes.',
    VT: 'High volatility tolerance. Volatility is understood as the cost of return, not as a threat. The Optimizer is comfortable holding positions through significant price swings provided the investment thesis remains intact. They may actively seek high-volatility assets for their risk premium.',
    TH: 'High time horizon. Long-term compounding is central to the Optimizer\'s framework. They think in terms of multi-decade return trajectories and are not distracted by short-term performance noise that is statistically irrelevant to their long-run objectives.',
    RS: 'Very high risk sophistication. The Optimizer\'s defining characteristic alongside control orientation. They understand the mathematical relationship between risk and return, can evaluate complex instruments, and are capable of critically assessing portfolio construction decisions.',
    CO: 'High control orientation. The Optimizer wants to understand and actively shape their portfolio strategy. While they may delegate execution, they maintain close oversight of asset allocation, risk parameters, and the analytical basis for every major decision.',
    IT: 'Very low intuitive thinking — highly analytical. The Optimizer is almost entirely analytical in their decision framework. Intuition and narrative are treated with scepticism unless supported by empirical evidence. Emotional reasoning is actively suppressed.',
    FE: 'Very high financial experience. The Optimizer has typically accumulated extensive practical and theoretical knowledge, has held a broad range of instruments, and has navigated multiple market cycles. This experience is an important source of confidence and calibration.',
    SI: 'Very low social influence. The Optimizer\'s investment decisions are almost entirely independent of social pressure, peer behaviour, or media narratives. They may in fact take contrarian positions specifically because high-consensus views tend to be priced in.',
  },
}

export default profile
