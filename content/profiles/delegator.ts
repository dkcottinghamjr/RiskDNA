import type { ProfileContent } from '@/lib/types'

const profile: ProfileContent = {
  profileType: 'delegator',
  name: 'The Delegator',
  tagline: 'I trust the right people to handle what they do best.',
  aboutNarrative: [
    'The Delegator\'s approach to wealth is built on a foundation of trust. Where some investors need to control every decision, the Delegator views financial expertise as something to be sought and relied upon — much like they would consult a physician for medical decisions or a solicitor for legal ones. They believe in the division of labour, and they have made a conscious and confident choice to place their financial wellbeing in the hands of professionals they have carefully selected. This is not disengagement — it is a considered posture of informed delegation.',
    'Delegators tend to take a longer and broader view of their financial life. They are often highly successful in their own domain — whether that is a business, a profession, or raising a family — and they have learned that time and attention are finite resources. Investing energy in managing their own portfolio competes with the activities that generate and preserve wealth in their primary domain. The Delegator has often calculated, consciously or intuitively, that the opportunity cost of self-managing their investments exceeds any potential benefit.',
    'From a behavioural standpoint, the Delegator\'s primary vulnerability is a potential lack of engagement that can allow an advisory relationship to drift without adequate oversight. Because they are comfortable not knowing the details, they may not notice when an advisor\'s strategy has diverged from their needs, or when fees have accumulated to a level that deserves scrutiny. A good advisor relationship for a Delegator involves not overwhelming them with unnecessary complexity, but ensuring that meaningful decisions are surfaced clearly for their approval and that accountability is built into the relationship structure.',
  ],
  behavioralTendencies: [
    {
      title: 'High Trust, Low Micromanagement',
      text: 'Delegators extend significant trust to professionals they have engaged. Once an advisor has been vetted and a mandate established, they will rarely second-guess tactical decisions. This makes the advisory relationship efficient but requires the advisor to exercise this trust responsibly.',
    },
    {
      title: 'Outcome-Focused Communication Preference',
      text: 'The Delegator wants clear, concise updates on whether they are on track to meet their goals — not detailed explanations of individual holdings or market commentary. Advisors should structure communication around goal progress, expressed in plain language rather than investment jargon.',
    },
    {
      title: 'Vulnerability to Advisor Dependency',
      text: 'Because the Delegator cedes so much decision-making, they can become overly dependent on a single advisor\'s view. Transitions — such as a change of advisor or firm — can be disproportionately disruptive. Building in structured review processes helps create accountability without burdening the client.',
    },
    {
      title: 'Intuitive Selection of Trusted Parties',
      text: 'The Delegator often relies on intuition, personal chemistry, and reputation when selecting advisors rather than rigorous due diligence on credentials or track record. While this can lead to excellent outcomes when their instincts are sound, it can also leave them vulnerable to misplaced trust.',
    },
    {
      title: 'Long Time Horizon with Passive Engagement',
      text: 'Delegators tend to set long-term goals and then disengage from the process of pursuing them. Their patience is genuine but partly an artefact of not watching closely. Annual or semi-annual reviews with clear milestones are important to ensure goals remain relevant and the portfolio remains aligned.',
    },
  ],
  advisorPanel:
    'The Delegator is a rewarding client when the relationship is structured well. Establish clear mandate boundaries upfront — what you will manage independently, and what decisions will always come to them for sign-off. Communicate in executive summary format: goals, progress, any required actions. Avoid overwhelming them with detail they did not request. The greatest service you can provide is ensuring their passivity does not lead to drift — build in periodic full reviews to re-confirm objectives, fees, and strategy alignment, and never mistake their lack of questions for endorsement of the status quo.',
  dimensionDescriptions: {
    LA: 'Low to moderate loss aversion. The Delegator\'s emotional distance from day-to-day portfolio performance tends to dampen loss aversion. Drawdowns are easier to tolerate when you are not watching them in real time. Their trust in their advisor also moderates reactive impulses.',
    VT: 'Moderate volatility tolerance. Delegators do not monitor volatility closely enough for it to distress them in the moment. Provided their advisor communicates calmly during periods of market stress, they can maintain composure and stay invested through turbulence.',
    TH: 'High time horizon. One of the Delegator\'s strongest traits. Their focus on the big picture and their comfort with hands-off management both support very long effective investment horizons, which is a significant advantage for compounding.',
    RS: 'Low to moderate risk sophistication. Delegators are often less engaged with the technical aspects of investing than their portfolio complexity might warrant. This makes clear, honest communication from advisors particularly important — and creates a responsibility not to place clients in strategies they do not understand.',
    CO: 'Very low control orientation. The defining characteristic. The Delegator actively prefers to not be burdened with operational decision-making. They want high-level involvement in goal-setting and strategy approval, but minimal involvement in execution.',
    IT: 'High intuitive thinking. Delegators tend to be intuitive decision-makers — they rely on their read of people and situations rather than quantitative analysis. Their trust in an advisor is often built on relationship quality and personal rapport rather than performance statistics alone.',
    FE: 'Variable — often moderate. Delegators may have held investments for many years without accumulating deep expertise, because they have never engaged closely with the mechanics. Their experience is real but somewhat passive.',
    SI: 'Low to moderate social influence. Delegators are generally not driven by what their peers are investing in. Their trust in their chosen advisor largely inoculates them against social market pressure, though they can be influenced by the reputation and credibility signals of the institutions their advisor recommends.',
  },
}

export default profile
