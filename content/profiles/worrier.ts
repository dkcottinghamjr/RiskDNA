import type { ProfileContent } from '@/lib/types'

const profile: ProfileContent = {
  profileType: 'worrier',
  name: 'The Worrier',
  tagline: 'Every market move feels like a test of everything I have worked for.',
  aboutNarrative: [
    'The Worrier is defined not merely by risk aversion but by an elevated and often persistent state of financial anxiety. Unlike the Anchor, who maintains a stable if conservative posture, the Worrier experiences ongoing emotional activation around their investments — checking balances frequently, ruminating over what could go wrong, and seeking external reassurance as a way of managing internal distress. Their relationship with money is charged with anxiety in a way that meaningfully affects both their decision-making and their quality of life.',
    'This anxiety often has psychological roots that extend beyond pure financial logic. Worriers frequently have a heightened sensitivity to uncertainty in general, and financial markets — with their inherent unpredictability — become a canvas on which broader life anxieties are projected. Past financial trauma, having grown up in a household with financial instability, or having experienced a significant personal loss can all deepen the Worrier\'s baseline sensitivity. Their intelligence and risk sophistication may actually compound the problem: the more they know about what could go wrong, the more vividly they can imagine it.',
    'What the Worrier needs most from an advisor is not just a conservative portfolio — it is a structured, reliable communication framework that reduces information asymmetry and provides consistent reassurance grounded in fact. When a Worrier understands exactly what they own, why they own it, what the realistic downside scenarios look like, and how their plan accounts for those scenarios, their anxiety often diminishes substantially. The advisor who provides the Worrier with clarity and a sense of being genuinely cared for can transform this profile from a high-maintenance client into a deeply loyal and grateful long-term relationship.',
  ],
  behavioralTendencies: [
    {
      title: 'Frequent Portfolio Monitoring',
      text: 'Worriers tend to check their portfolios far more frequently than is beneficial. This behaviour, while driven by a desire for control and reassurance, typically amplifies anxiety rather than reducing it — each check introduces another data point for the Worrier to interpret as a potential threat.',
    },
    {
      title: 'Reassurance-Seeking',
      text: 'The Worrier actively seeks external validation that their financial situation is safe. They may call their advisor after market events, read extensively for confirmation that their approach is sound, or consult multiple sources. This behaviour signals emotional need and an opportunity for the advisor to provide structured, calming communication.',
    },
    {
      title: 'Sensitivity to Negative Scenarios',
      text: 'Worriers have a cognitive tendency to over-weight worst-case scenarios. When presented with a probability distribution of outcomes, their attention anchors to the left tail even when the expected outcome is positive. Scenario planning that explicitly addresses and bounds downside risk is more effective than focusing solely on expected returns.',
    },
    {
      title: 'Decision Paralysis Under Uncertainty',
      text: 'Faced with important financial decisions — rebalancing, changing strategy, committing new capital — the Worrier may become indecisive, delaying action for fear of making the wrong move. This paralysis can result in suboptimal outcomes as market conditions change while they wait for certainty that never arrives.',
    },
    {
      title: 'Social Comparison and Amplified Concern',
      text: 'The Worrier is susceptible to upward social comparison in financial contexts. Hearing that a peer has experienced losses or is "moving to cash" can trigger an outsized reassessment of their own position, making them more reactive to hearsay and market sentiment than pure fundamentals would warrant.',
    },
  ],
  advisorPanel:
    'The Worrier requires a proactive communication cadence — waiting for them to reach out during market stress is too late. Establish a regular touchpoint structure (monthly brief updates during volatile periods, quarterly detailed reviews) that normalises communication and reduces the Worrier\'s need to initiate anxiety-driven contact. During portfolio reviews, always begin by anchoring to their goals and progress before discussing market conditions. Scenario analysis that explicitly shows "what happens if markets drop 30% — here is our plan" is particularly effective at reducing anticipatory anxiety.',
  dimensionDescriptions: {
    LA: 'Very high loss aversion. The Worrier experiences the prospect of financial loss with acute emotional intensity. Even unrealised mark-to-market losses can feel permanent and catastrophic, leading to sell decisions that crystallise losses unnecessarily.',
    VT: 'Low volatility tolerance. Price swings trigger disproportionate anxiety regardless of whether they represent any change in the underlying investment thesis. The Worrier needs portfolios calibrated for emotional durability, not just expected return.',
    TH: 'Moderate to variable time horizon. While Worriers may intellectually understand long-term investing, anxiety makes it difficult for them to actually hold positions through drawdowns. Their effective time horizon may be shorter than their stated one — a critical mismatch to address in planning.',
    RS: 'High risk sophistication. The Worrier often understands risk deeply, which is part of the problem — their knowledge enables them to construct detailed mental models of adverse scenarios. Their sophistication should be channelled into understanding risk management and downside protection strategies.',
    CO: 'Moderate control orientation. Worriers want to understand and monitor their portfolio but may not seek operational control. Transparency and access to information is important — it can be reassuring when well-structured.',
    IT: 'Mixed. While the Worrier tends toward analytical thinking, emotional responses to financial news can override careful analysis in moments of stress. Their reasoning can become post-hoc justification for anxiety-driven impulses.',
    FE: 'Variable — often moderate. Worriers may have meaningful investment experience but that experience is frequently coloured by one or more painful episodes that now shape their risk perception disproportionately.',
    SI: 'Moderate-high social influence. The Worrier is susceptible to negative social proof — hearing about others\' losses or concerns amplifies their own. Media narratives and peer conversations around market risk have a larger-than-average effect on their emotional state.',
  },
}

export default profile
