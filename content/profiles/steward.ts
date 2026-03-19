import type { ProfileContent } from '@/lib/types'

const profile: ProfileContent = {
  profileType: 'steward',
  name: 'The Steward',
  tagline: 'Wealth is something to be carefully tended, not gambled.',
  aboutNarrative: [
    'The Steward approaches wealth with a sense of custodianship. For this investor, money represents more than purchasing power — it is the product of years of discipline, sacrifice, and careful decision-making, and it carries an implicit obligation to be preserved. Stewards tend to think in terms of decades rather than quarters, and their primary measure of success is not outperforming a benchmark, but ensuring their financial foundation remains intact and passes forward to the people and causes that matter to them.',
    'What distinguishes the Steward from simply a cautious investor is their active engagement with their financial plan. They are not paralysed by anxiety, nor are they blindly conservative. Rather, they apply a thoughtful, principled framework to every investment decision — weighing downside scenarios carefully, understanding their positions deeply, and maintaining a strong preference for transparency and control. The Steward wants to know what they own and why, even when they delegate execution to trusted professionals.',
    'In periods of market stress, the Steward\'s long time horizon and moderate loss aversion work in constructive tension. While they feel the discomfort of drawdowns, they are generally able to hold positions through turbulence because their goals are far enough in the future. Their primary risk is not panic-selling — it is under-risking relative to their actual capacity, allowing excessive conservatism to erode wealth in real terms over time. A good advisor helps the Steward stay invested at an appropriate level while respecting their deeply held values around protection and stewardship.',
  ],
  behavioralTendencies: [
    {
      title: 'Long-Horizon Discipline',
      text: 'The Steward naturally thinks beyond immediate market conditions, remaining focused on multi-year and multi-decade objectives. This patience is a genuine competitive advantage during volatile markets, as they rarely feel compelled to react to short-term noise.',
    },
    {
      title: 'Preference for Transparency',
      text: 'Stewards want to understand their investments in detail. They are uncomfortable with opaque strategies or products they cannot explain, and they will often push advisors for clearer communication about portfolio construction and risk sources.',
    },
    {
      title: 'Protective Framing',
      text: 'Investment decisions are filtered through a protective lens — "what could go wrong?" tends to be weighted more heavily than "what could go right?". This can lead to overly conservative positioning relative to their actual risk capacity and time horizon.',
    },
    {
      title: 'Control Without Micromanagement',
      text: 'Unlike control-oriented investors who want to manage every trade, the Steward seeks strategic oversight — they want to set direction and approve framework changes without immersing themselves in daily portfolio activity. They delegate tactically but lead strategically.',
    },
    {
      title: 'Legacy Awareness',
      text: 'A notable proportion of Stewards factor intergenerational wealth or charitable giving into their planning framework. Financial decisions are often evaluated not just on personal impact but on what they mean for heirs, dependants, or causes they value.',
    },
  ],
  advisorPanel:
    'The Steward responds well to structured, narrative-driven communication that connects each investment decision to their long-term plan. Frame risk as a purposeful tool for achieving stated goals, not as speculation. When recommending a growth allocation, use scenario analysis to show how maintaining appropriate equity exposure protects against inflation eroding their legacy over time — this reframes risk-taking as a form of stewardship rather than gambling.',
  dimensionDescriptions: {
    LA: 'Moderate loss aversion. The Steward feels losses acutely but is not paralysed by them. Their protective orientation means they need clear rationale before accepting downside risk, but they can hold through drawdowns when the long-term thesis is sound.',
    VT: 'Moderate-low volatility tolerance. Day-to-day price swings cause discomfort, though the Steward\'s long time horizon moderates this. They are best served by portfolios with smooth, diversified return profiles rather than high-conviction concentrated strategies.',
    TH: 'High time horizon. The Steward\'s defining strength. They think in decades, which provides a significant buffer against short-term volatility and allows the portfolio to absorb and recover from market stress.',
    RS: 'Moderate risk sophistication. The Steward has solid foundational knowledge of investing and understands diversification and risk-return trade-offs, though they may need guidance on more complex instruments or risk metrics.',
    CO: 'Moderate-high control orientation. They want strategic oversight and full transparency into their portfolio but are comfortable delegating day-to-day decisions to a trusted advisor who keeps them informed and involved in major choices.',
    IT: 'Analytical with principled judgment. The Steward relies on frameworks and evidence-based reasoning. Gut feelings rarely override their structured decision process, though deeply held values — rather than data alone — can influence major capital allocation decisions.',
    FE: 'Moderate financial experience. They have likely navigated at least one market cycle and have meaningful exposure to diversified portfolios, though they may be less familiar with alternative or complex investment structures.',
    SI: 'Low social influence. The Steward is largely immune to herd behaviour or peer pressure. Their investment convictions are internally anchored to personal goals rather than external market sentiment or social trends.',
  },
}

export default profile
