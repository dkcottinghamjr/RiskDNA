import type { ProfileContent } from '@/lib/types'

const profile: ProfileContent = {
  profileType: 'anchor',
  name: 'The Anchor',
  tagline: 'Security and certainty are not a compromise — they are the goal.',
  aboutNarrative: [
    'The Anchor is the quintessential capital-preservation investor. Where others see opportunity in uncertainty, the Anchor sees exposure to outcomes they are unwilling to accept. Their financial identity is built around stability — they value the peace of mind that comes from knowing their assets are protected, and they are genuinely willing to accept significantly lower returns in exchange for that assurance. This is not naivety or lack of ambition; it is a coherent and deeply held set of financial values.',
    'Anchors often carry a strong emotional connection to the money they have accumulated, viewing it as the product of years of effort that must not be squandered. They are typically risk-averse not because they lack knowledge, but because the psychological cost of loss outweighs the utility of gain in their personal calculus. Research in behavioural economics suggests this is far from irrational — for someone with a defined income need, or whose financial goals require capital certainty rather than growth, a low-risk posture may be entirely appropriate.',
    'The most important challenge for advisors working with Anchors is distinguishing between emotional risk aversion and capacity-appropriate conservatism. In some cases, the Anchor\'s instinct to protect is well-calibrated to their actual financial situation. In others, particularly for younger Anchors with long time horizons, excessive conservatism is itself a material risk — one that slowly erodes purchasing power and long-term financial security without ever showing up as a drawdown on a statement.',
  ],
  behavioralTendencies: [
    {
      title: 'Loss Aversion as Identity',
      text: 'For the Anchor, avoiding losses is not merely a preference — it is a defining feature of how they relate to money. Even moderate portfolio drawdowns can feel like personal failures, and this emotional weight can prompt reactive decisions such as moving to cash at precisely the wrong moment.',
    },
    {
      title: 'Strong Preference for Guaranteed Outcomes',
      text: 'When presented with a choice between a certain modest return and a probabilistically superior but uncertain outcome, the Anchor will consistently prefer certainty. This extends to product preferences — they gravitate toward term deposits, capital-guaranteed products, and high-grade fixed income.',
    },
    {
      title: 'Low Appetite for Complexity',
      text: 'Anchors prefer simple, understandable investment structures. Complexity registers as hidden risk, and products they cannot easily explain to themselves feel inherently more dangerous. This makes them resistant to diversification strategies that introduce unfamiliar asset classes.',
    },
    {
      title: 'Stability Over Growth as Primary Metric',
      text: 'The Anchor benchmarks success against stability rather than market performance. A year in which their portfolio is flat while markets rallied 20% is not necessarily viewed as a failure — they are likely to feel relieved they avoided any drawdown rather than disappointed by the missed gain.',
    },
    {
      title: 'Reactive to Negative News',
      text: 'Financial media and negative market commentary disproportionately affect the Anchor\'s sense of security. They may over-update their view of risk based on recent headlines, leading to pro-cyclical decisions that reduce exposure after stress events have already passed.',
    },
  ],
  advisorPanel:
    'With the Anchor, establishing psychological safety is the foundation of the advisory relationship. Validate their preference for stability before introducing any growth-oriented discussion. Where growth exposure is appropriate, frame it in the context of protecting purchasing power over time — inflation is a loss, and the Anchor needs to understand that holding only cash or fixed income carries its own form of risk. Introduce risk incrementally, using small allocations with clear downside parameters and regular check-ins to reinforce comfort.',
  dimensionDescriptions: {
    LA: 'Very high loss aversion. The defining characteristic of the Anchor. Losses register with significant emotional intensity, and the asymmetry between the pain of loss and the pleasure of gain is pronounced. Portfolio design must prioritise visible capital protection.',
    VT: 'Very low volatility tolerance. Volatility is experienced as a direct threat, not a feature of markets. The Anchor needs portfolios with low standard deviation — even if this means accepting lower expected returns — to maintain emotional equilibrium and avoid reactive decision-making.',
    TH: 'Variable — often moderate. Some Anchors have genuine near-term liquidity needs that justify conservatism, while others have long time horizons but low emotional tolerance for short-term losses. Distinguishing between these is critical for appropriate positioning.',
    RS: 'Low to moderate risk sophistication. The Anchor often understands that risk exists but may lack the technical knowledge to distinguish between types of risk or to evaluate risk-adjusted returns. Communication should be accessible and example-driven.',
    CO: 'Moderate control orientation. Anchors like to understand and monitor their investments but may not seek full hands-on control. They value transparency and regular reassurance from an advisor more than direct decision-making authority over individual trades.',
    IT: 'Low intuitive thinking — somewhat analytical. The Anchor typically does not make impulsive financial decisions. Their caution is systematic, though it may be more emotionally than analytically driven — driven by fear of loss rather than a rigorous risk-return framework.',
    FE: 'Low to moderate financial experience. Anchors often have limited experience with volatile asset classes. Their investment history is predominantly in low-risk instruments, and they may have little direct exposure to equity market cycles.',
    SI: 'Moderate social influence. While not highly susceptible to positive investment fads, Anchors can be strongly influenced by negative social narratives — hearing about others\' losses can amplify their own anxiety and reinforce their conservatism.',
  },
}

export default profile
