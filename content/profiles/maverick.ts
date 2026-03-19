import type { ProfileContent } from '@/lib/types'

const profile: ProfileContent = {
  profileType: 'maverick',
  name: 'The Maverick',
  tagline: 'I back my own judgment and I am comfortable standing alone.',
  aboutNarrative: [
    'The Maverick is the most self-directed and risk-embracing investor in the RiskDNA framework. They are fundamentally contrarian — not as an intellectual exercise, but as an expression of their deeper belief that independent judgment, properly applied, creates more value than following conventional wisdom. The Maverick has typically developed strong convictions through a combination of experience, research, and a personality that is energised rather than threatened by uncertainty. They see consensus views as an intellectual dead end and market dislocations as the source of the most interesting opportunities.',
    'Mavericks are characterised by extremely low sensitivity to social influence. The opinions of peers, the current mood of financial media, and the broad direction of the market are largely irrelevant to their decision process. They form views independently and hold them with conviction — sometimes, admittedly, beyond the point at which updating would be rational. Their high volatility tolerance means they can maintain positions through significant drawdowns without the emotional friction that forces lesser-tolerant investors to capitulate near market lows.',
    'The Maverick\'s key risks are concentration and conviction. Their comfort with standing alone means they may build highly concentrated portfolios that express strong views — and when those views are correct, the results can be outstanding. When they are wrong, however, the consequences of underdiversification can be severe. The Maverick also risks conflating independence with infallibility, dismissing contrary evidence as the noise of a conformist crowd rather than as genuine informational signal. Advisors who work with Mavericks must be intellectually credible enough to earn a genuine hearing — and courageous enough to provide honest pushback when concentration risk or overconfidence warrants it.',
  ],
  behavioralTendencies: [
    {
      title: 'High-Conviction Concentrated Positions',
      text: 'The Maverick tends to invest with high conviction in a relatively small number of positions. They are not natural index investors — they believe that deep analysis of selected opportunities justifies concentration, and that diversification for its own sake dilutes returns without eliminating meaningful risk.',
    },
    {
      title: 'Contrarian Positioning',
      text: 'The Maverick actively seeks opportunities that are out of favour, misunderstood, or overlooked by the mainstream. When markets are fearful or when a sector has been discredited, the Maverick sees a potential entry point. This orientation requires both intellectual independence and emotional resilience.',
    },
    {
      title: 'Resistance to External Pressure',
      text: 'Peer disapproval, negative media coverage, or even falling prices are not sufficient to move the Maverick out of a position they believe in. While this is admirable when correct, it can shade into stubbornness — an inability to distinguish between maintaining conviction in the face of noise and failing to update in response to genuine negative information.',
    },
    {
      title: 'Impatience with Conventional Advisory Approaches',
      text: 'The Maverick is unlikely to be satisfied by standard model portfolio allocations or benchmark-hugging strategies. They expect an advisor to engage with their specific investment theses, challenge them productively, and add real intellectual value rather than simply managing a diversified index-tilted portfolio.',
    },
    {
      title: 'Entrepreneurial Capital Allocation',
      text: 'Many Mavericks have backgrounds in entrepreneurship or business ownership and apply a business-investment mindset to their portfolio — evaluating opportunities based on quality, margin of safety, and the probability of a specific outcome rather than benchmark-relative characteristics.',
    },
  ],
  advisorPanel:
    'Earning the Maverick\'s respect requires intellectual credibility, not authority. They will not respond to conventional risk warnings delivered without rigorous reasoning. To add value, engage directly with their investment thesis — pressure-test the assumptions, quantify the concentration risk, and offer portfolio construction perspectives that allow them to maintain their highest-conviction positions while managing tail risk through structure rather than dilution. The greatest service to the Maverick is honest, evidence-based pushback delivered with genuine respect for their independent thinking.',
  dimensionDescriptions: {
    LA: 'Low loss aversion. The Maverick has a fundamentally different relationship with loss than most investors. They view drawdowns as an inherent and acceptable cost of holding high-conviction positions, and they do not catastrophise mark-to-market losses while the investment thesis remains intact.',
    VT: 'Very high volatility tolerance. The Maverick is among the most volatility-tolerant of all profiles. They understand that significant price swings often create the best entry and exit points, and that discomfort with volatility is a cognitive weakness to be overcome rather than a risk to be managed away.',
    TH: 'High time horizon. The Maverick\'s conviction-based approach requires patience — many of their best ideas take years to play out. They are generally comfortable with long holding periods, though they may also act decisively when they believe a trade has completed its cycle.',
    RS: 'High risk sophistication. The Maverick typically has a sophisticated understanding of risk dynamics and is capable of evaluating complex investment opportunities. Their sophistication supports their contrarian positioning, though overconfidence can occasionally cause them to underestimate risks outside their domain expertise.',
    CO: 'Very high control orientation. The Maverick is among the most control-oriented of all profiles. They want direct ownership of specific positions rather than pooled vehicles, and they need to understand and have approved every material holding in the portfolio.',
    IT: 'Mixed — intuitive with analytical backbone. The Maverick often combines strong analytical capability with a willingness to act on conviction before every data point is resolved. They use intuition to identify opportunities and analysis to size and manage them, giving them an investment style that is both rigorous and decisive.',
    FE: 'High financial experience. The Maverick has typically accumulated significant investment experience, often including some high-risk/high-reward outcomes that have reinforced their confidence in their independent approach. Both their successes and their failures have been meaningful learning events.',
    SI: 'Very low social influence — the defining characteristic of the Maverick. Social validation is irrelevant to their investment process, and consensus can in fact trigger increased scrutiny. They are proud of their independence and would view being swayed by peer opinion as a personal failure.',
  },
}

export default profile
