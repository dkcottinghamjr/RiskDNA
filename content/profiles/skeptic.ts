import type { ProfileContent } from '@/lib/types'

const profile: ProfileContent = {
  profileType: 'skeptic',
  name: 'The Skeptic',
  tagline: 'Show me the evidence — I will form my own conclusions.',
  aboutNarrative: [
    'The Skeptic is a rigorous, intellectually independent investor who maintains a fundamental distrust of received wisdom in financial markets. Where the Optimizer builds faith in their own analytical framework, the Skeptic extends that critical eye to everyone — including their own models and the professionals who advise them. They have typically read widely in both finance and behavioural economics, and they are acutely aware of conflicts of interest, herding behaviour, and the various ways in which the financial services industry can act against the interests of clients.',
    'This healthy scepticism is a genuine intellectual strength. The Skeptic tends to ask the questions that other investors miss — probing the assumptions behind return projections, questioning the independence of research, and examining whether a recommended product serves the client or the distributor. Their analytical orientation means they evaluate claims against evidence rather than authority, and they are resistant to the kind of over-confident narrative-driven investment theses that can be seductive to less critical thinkers. Their portfolios tend to be thoughtful, low-cost, and built on defensible reasoning.',
    'The Skeptic\'s key vulnerability is that critical thinking can shade into chronic doubt, making it difficult to commit to any strategy fully. Their awareness of all the ways things can go wrong can create decision paralysis, or result in a portfolio that is perpetually "in review" — never fully invested because no strategy has survived their scrutiny to their complete satisfaction. Advisors must earn the Skeptic\'s trust through demonstrated competence and honesty, but they also need to help the client move from analysis to action, recognising that imperfect decisions made in a timely manner often outperform perfect decisions delayed indefinitely.',
  ],
  behavioralTendencies: [
    {
      title: 'Intensive Due Diligence',
      text: 'Before accepting any investment recommendation, the Skeptic will undertake thorough independent research. They read prospectuses, review fee structures, examine track records over multiple time periods, and may consult independent sources to pressure-test the advisor\'s view. This diligence is a genuine asset but can slow down decision-making.',
    },
    {
      title: 'Advisor Accountability',
      text: 'The Skeptic holds advisors to a high standard of transparency and intellectual honesty. They respond poorly to oversimplification, vague reassurances, or evasive answers about costs and conflicts of interest. An advisor who can admit uncertainty and back every recommendation with clear reasoning will earn disproportionate respect.',
    },
    {
      title: 'Contrarian Tendency',
      text: 'The Skeptic is wary of consensus — if everyone agrees on something in financial markets, they instinctively question whether it has already been priced in or whether groupthink is distorting valuations. They are more comfortable than most investors in taking positions that diverge from the mainstream view.',
    },
    {
      title: 'Analysis Paralysis Risk',
      text: 'The Skeptic\'s thoroughness creates a genuine risk of over-analysis. Because no investment is perfect and risk is never fully eliminable, the Skeptic can struggle to pull the trigger on decisions. Deadlines, structured decision frameworks, and advisors who help close the loop between analysis and action add real value.',
    },
    {
      title: 'Moderate Loss Aversion with Analytical Buffer',
      text: 'The Skeptic feels losses but tends to process them analytically before emotionally. When a position moves against them, their first response is to re-examine the thesis rather than panic-sell. If the analysis still holds, they will typically hold their position — sometimes too rigidly.',
    },
  ],
  advisorPanel:
    'The Skeptic will test you — expect detailed questions, challenges to your assumptions, and a close eye on fees. The correct response is not defensiveness but transparency. Share your methodology openly, acknowledge where uncertainty exists, and never recommend products you cannot fully justify. This client profile rewards investment in the relationship: once a Skeptic trusts you, they become highly loyal and refer others with similar values. Frame your value as a constructive challenger who helps them move from analysis to confident action — not as a salesperson or an authority figure.',
  dimensionDescriptions: {
    LA: 'Moderate loss aversion. The Skeptic feels losses but typically processes them analytically rather than emotionally. Their willingness to re-examine their thesis in response to adverse outcomes is a disciplined quality, though it can occasionally lead to rationalisation of positions that should be exited.',
    VT: 'Moderate volatility tolerance. The Skeptic can tolerate volatility when they understand and accept the underlying source of risk. Unexplained or opaque volatility — in a fund with poor transparency, for example — is far more distressing than equivalent volatility in a well-understood position.',
    TH: 'Moderate-high time horizon. Skeptics tend to invest with multi-year conviction when they believe in a thesis. However, their critical reassessment of positions can shorten effective holding periods if new evidence challenges the original rationale.',
    RS: 'Very high risk sophistication. The Skeptic\'s standout characteristic. They understand risk at a conceptual and technical level, can evaluate risk-adjusted returns, and are highly attuned to the difference between types of risk and their respective implications for portfolio construction.',
    CO: 'Moderate-high control orientation. The Skeptic wants to understand every significant holding and approve major strategic decisions. They are not comfortable in fully delegated structures — they need to be able to interrogate and validate what is being done on their behalf.',
    IT: 'Very low intuitive thinking — highly analytical. The Skeptic is among the most analytically oriented of all profiles. Intuition and narrative play almost no role in their investment process. Claims must be backed by data, and decisions require explicit logical justification.',
    FE: 'High financial experience. Skeptics have typically accumulated substantial investment knowledge through both practical experience and self-directed study. Their awareness of historical market episodes, investment failures, and industry dynamics informs a sophisticated and nuanced view of risk.',
    SI: 'Very low social influence. The Skeptic is almost immune to social proof in financial markets. Consensus views and popular investment narratives are, if anything, triggers for additional scrutiny rather than endorsement. They form and hold independent views with confidence.',
  },
}

export default profile
