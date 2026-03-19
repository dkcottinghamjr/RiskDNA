import type { ProfileContent } from '@/lib/types'

const profile: ProfileContent = {
  profileType: 'planner',
  name: 'The Planner',
  tagline: 'A well-designed plan, consistently executed, beats improvisation every time.',
  aboutNarrative: [
    'The Planner is defined by systematic intentionality. Where other investors may approach their portfolio reactively — responding to market events, advice from peers, or gut feelings — the Planner constructs a detailed financial roadmap and then works methodically to execute it. They find genuine comfort in structure: having clearly articulated goals, a written financial plan, and a portfolio that is explicitly mapped to both their timeline and their risk parameters. For the Planner, uncertainty is not eliminated by avoiding it but by planning for it.',
    'Risk sophistication is a hallmark of this profile. Planners typically invest significant time in understanding the mechanisms of investing — how asset classes behave over different cycles, how diversification reduces specific risk, how tax structures and fee minimisation affect long-run outcomes. They approach their financial life with the same professional discipline they apply in their careers, and they hold their advisors and themselves to high standards of rigour and accountability. A well-executed financial plan is a source of genuine satisfaction and confidence for the Planner.',
    'The Planner\'s primary behavioural risk is rigidity. Their investment in their plan can make it psychologically difficult to adapt when circumstances change — when a life event alters their goals, when new evidence challenges their assumptions, or when the optimal strategy evolves. They may hold on to a specific asset allocation or approach because it is "the plan" rather than because it remains optimal, and they can occasionally mistake process compliance for wise decision-making. The most effective advisors for Planners are those who share their love of structure while remaining adaptive and willing to revise when the situation genuinely warrants it.',
  ],
  behavioralTendencies: [
    {
      title: 'Documented Financial Goals',
      text: 'Planners almost always have clear, explicitly stated financial goals — typically written down, quantified, and timelined. They connect portfolio decisions directly to these goals and evaluate performance in terms of goal progress rather than market-relative benchmarks.',
    },
    {
      title: 'Disciplined Rebalancing',
      text: 'The Planner maintains portfolio discipline through systematic rebalancing, sticking to their target allocation even when it feels counterintuitive. This rebalancing discipline is one of the most reliably value-additive behaviours in investing, and the Planner executes it consistently.',
    },
    {
      title: 'Scenario Planning and Stress Testing',
      text: 'Planners proactively model adverse scenarios — what happens if markets drop 40%, if a key income stream is disrupted, or if retirement extends longer than expected. This forward-looking risk awareness allows them to build portfolios that are resilient to a range of outcomes rather than optimised only for the base case.',
    },
    {
      title: 'Moderate Loss Aversion, Well-Managed',
      text: 'The Planner feels the discomfort of losses but processes them within the context of their overall plan. When a drawdown occurs, they are more likely to review their plan and confirm it remains intact than to react emotionally. Their structured approach is a genuine moderator of reactive loss-averse behaviour.',
    },
    {
      title: 'Resistance to Unplanned Opportunities',
      text: 'A Planner\'s commitment to their framework can make them slow to act on genuinely attractive opportunities that fall outside their plan. They may miss time-sensitive chances to add value because the process for incorporating unplanned decisions is slow, or because deviation from the plan feels uncomfortable regardless of the merits.',
    },
  ],
  advisorPanel:
    'The Planner is best engaged through their plan. Structure every interaction around goal progress — open each review by updating the financial plan model, not by reviewing market performance. When proposing changes, frame them as plan enhancements that improve the probability of goal achievement, not as market calls. The Planner also appreciates advisors who help them build explicit protocols for handling edge cases — "what is our plan if markets drop 40%?" gives them the structured framework they need to act confidently under stress rather than improvising.',
  dimensionDescriptions: {
    LA: 'Moderate loss aversion — structurally managed. The Planner experiences losses but their planning framework provides a cognitive buffer. By understanding in advance what drawdowns are probable and what the expected recovery trajectory looks like, they are able to contextualise losses rather than catastrophise them.',
    VT: 'Moderate volatility tolerance. The Planner accepts volatility as a structural feature of return-generating assets and incorporates it into their planning assumptions. They do not enjoy volatility but can tolerate it when it is within the range their plan has anticipated and accounted for.',
    TH: 'Very high time horizon. Future-focus is the Planner\'s defining orientation. They habitually think years and decades ahead, which makes them natural long-term investors. Their planning framework naturally embeds multi-decade thinking into every significant financial decision.',
    RS: 'Very high risk sophistication. The Planner invests significantly in financial knowledge and typically has a thorough understanding of risk-return dynamics, diversification, tax efficiency, and portfolio construction. They hold their advisors accountable to the same standard.',
    CO: 'Moderate control orientation. Planners want strategic oversight and plan ownership but are comfortable delegating tactical execution to a trusted advisor. They need to understand and approve the framework, but do not require involvement in every individual portfolio decision.',
    IT: 'Low intuitive thinking — highly systematic. The Planner is one of the most analytically and systematically oriented of all profiles. Investment decisions are evaluated against explicit criteria, and intuition is acknowledged but not permitted to override the framework without a structured process for doing so.',
    FE: 'High financial experience. Planners typically accumulate significant investment knowledge through deliberate self-education and engagement with their financial plan over many years. Their experience is broad and their knowledge is applied, not merely theoretical.',
    SI: 'Low social influence. The Planner\'s decisions flow from their plan, not from what others are doing. Social narratives around investment trends are evaluated critically against the plan\'s criteria, and peer behaviour has little direct influence on their portfolio decisions.',
  },
}

export default profile
