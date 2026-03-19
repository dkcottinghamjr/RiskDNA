import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { Client, Profile, ProfileContent, DimensionCode, FlagType } from '@/lib/types'

interface Props {
  client: Client
  profile: Profile
  profileContent: ProfileContent
}

const NAVY = '#1B2A4A'
const TEAL = '#0D7377'
const SAND = '#E8E0D0'
const OFF_WHITE = '#F9F7F4'
const WHITE = '#FFFFFF'
const LIGHT_GRAY = '#6B7280'

const DIMENSION_LABELS: Record<DimensionCode, string> = {
  LA: 'Loss Aversion',
  VT: 'Volatility Tolerance',
  TH: 'Time Horizon',
  RS: 'Risk Seeking',
  CO: 'Control',
  IT: 'Intuition',
  FE: 'Financial Experience',
  SI: 'Social Influence',
}

const FLAG_LABELS: Record<FlagType, { label: string; description: string }> = {
  financial_trauma: {
    label: 'Financial Trauma',
    description: 'Significant past financial loss may influence current decisions.',
  },
  high_alert: {
    label: 'High Alert',
    description: 'Elevated anxiety around financial risk and uncertainty.',
  },
  limited_experience: {
    label: 'Limited Experience',
    description: 'Relatively new to investing; may benefit from additional education.',
  },
  low_confidence: {
    label: 'Low Confidence',
    description: 'Lower confidence in financial decision-making.',
  },
}

const s = StyleSheet.create({
  page: {
    backgroundColor: OFF_WHITE,
    paddingHorizontal: 48,
    paddingVertical: 44,
    fontFamily: 'Helvetica',
  },
  // ─── Header ───────────────────────────────────────────
  header: {
    borderBottomWidth: 1.5,
    borderBottomColor: SAND,
    paddingBottom: 16,
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  logoText: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
    letterSpacing: 1,
  },
  reportLabel: {
    fontSize: 9,
    color: LIGHT_GRAY,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  // ─── Profile Hero ──────────────────────────────────────
  profileHero: {
    backgroundColor: NAVY,
    borderRadius: 10,
    padding: 24,
    marginBottom: 20,
  },
  clientNameSmall: {
    fontSize: 10,
    color: WHITE,
    opacity: 0.6,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  profileName: {
    fontSize: 30,
    fontFamily: 'Helvetica-Bold',
    color: WHITE,
    marginBottom: 6,
  },
  tagline: {
    fontSize: 12,
    color: WHITE,
    opacity: 0.8,
    fontStyle: 'italic',
  },
  // ─── Section ───────────────────────────────────────────
  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: TEAL,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 10.5,
    color: NAVY,
    lineHeight: 1.6,
    marginBottom: 6,
  },
  // ─── Confidence Bar ────────────────────────────────────
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  confidenceLabel: {
    fontSize: 9,
    color: LIGHT_GRAY,
    width: 110,
  },
  confidenceTrack: {
    flex: 1,
    height: 7,
    backgroundColor: SAND,
    borderRadius: 4,
  },
  confidenceFill: {
    height: 7,
    backgroundColor: TEAL,
    borderRadius: 4,
  },
  confidenceValue: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
    width: 30,
    textAlign: 'right',
  },
  // ─── Flags ─────────────────────────────────────────────
  flagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  flagBadge: {
    backgroundColor: '#FEF3C7',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  flagText: {
    fontSize: 8.5,
    color: '#92400E',
    fontFamily: 'Helvetica-Bold',
  },
  noFlagsText: {
    fontSize: 10,
    color: LIGHT_GRAY,
    fontStyle: 'italic',
  },
  // ─── Divider ───────────────────────────────────────────
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: SAND,
    marginVertical: 14,
  },
  // ─── Page 2 – Dimension bars ───────────────────────────
  dimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 9,
    gap: 8,
  },
  dimLabel: {
    fontSize: 9.5,
    color: NAVY,
    width: 120,
  },
  dimTrack: {
    flex: 1,
    height: 8,
    backgroundColor: SAND,
    borderRadius: 4,
  },
  dimFill: {
    height: 8,
    backgroundColor: TEAL,
    borderRadius: 4,
  },
  dimValue: {
    fontSize: 9,
    color: LIGHT_GRAY,
    width: 28,
    textAlign: 'right',
  },
  // ─── Behavioral tendency ───────────────────────────────
  tendencyCard: {
    backgroundColor: WHITE,
    borderRadius: 6,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: TEAL,
  },
  tendencyTitle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
    marginBottom: 3,
  },
  tendencyText: {
    fontSize: 9.5,
    color: NAVY,
    lineHeight: 1.5,
    opacity: 0.8,
  },
  // ─── Advisor panel ─────────────────────────────────────
  advisorCard: {
    backgroundColor: NAVY,
    borderRadius: 8,
    padding: 16,
    marginTop: 10,
  },
  advisorTitle: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: WHITE,
    opacity: 0.6,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  advisorText: {
    fontSize: 10,
    color: WHITE,
    opacity: 0.9,
    lineHeight: 1.6,
  },
  // ─── Footer ────────────────────────────────────────────
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 48,
    right: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 8,
    color: LIGHT_GRAY,
  },
  pageNumber: {
    fontSize: 8,
    color: LIGHT_GRAY,
  },
})

const DIMENSION_ORDER: DimensionCode[] = ['LA', 'VT', 'TH', 'RS', 'CO', 'IT', 'FE', 'SI']

export default function ClientReportDocument({ client, profile, profileContent }: Props) {
  const generatedDate = new Date().toLocaleDateString('en-AU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <Document
      title={`RiskDNA Report – ${client.name}`}
      author="RiskDNA"
      subject="Investor Risk Profile"
    >
      {/* ─── PAGE 1 ─────────────────────────────────────────── */}
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.logoText}>RiskDNA</Text>
          <Text style={s.reportLabel}>Investor Risk Profile Report</Text>
        </View>

        {/* Profile Hero */}
        <View style={s.profileHero}>
          <Text style={s.clientNameSmall}>{client.name}</Text>
          <Text style={s.profileName}>{profileContent.name}</Text>
          <Text style={s.tagline}>{profileContent.tagline}</Text>
        </View>

        {/* About */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>About This Profile</Text>
          {profileContent.aboutNarrative.map((para, i) => (
            <Text key={i} style={s.bodyText}>{para}</Text>
          ))}
        </View>

        <View style={s.divider} />

        {/* Confidence */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Profile Confidence</Text>
          <View style={s.confidenceRow}>
            <Text style={s.confidenceLabel}>Assessment confidence</Text>
            <View style={s.confidenceTrack}>
              <View style={[s.confidenceFill, { width: `${profile.confidence}%` }]} />
            </View>
            <Text style={s.confidenceValue}>{profile.confidence}%</Text>
          </View>
        </View>

        <View style={s.divider} />

        {/* Flags */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Behavioral Flags</Text>
          {profile.flags.length === 0 ? (
            <Text style={s.noFlagsText}>No significant behavioral flags detected.</Text>
          ) : (
            <>
              <View style={s.flagsRow}>
                {profile.flags.map((flag) => (
                  <View key={flag} style={s.flagBadge}>
                    <Text style={s.flagText}>{FLAG_LABELS[flag].label}</Text>
                  </View>
                ))}
              </View>
              {profile.flags.map((flag) => (
                <Text key={flag} style={[s.bodyText, { marginTop: 6, fontSize: 9.5 }]}>
                  {FLAG_LABELS[flag].label}: {FLAG_LABELS[flag].description}
                </Text>
              ))}
            </>
          )}
        </View>

        {/* Footer */}
        <View style={s.footer} fixed>
          <Text style={s.footerText}>Generated {generatedDate} · Confidential</Text>
          <Text style={s.pageNumber} render={({ pageNumber, totalPages }) =>
            `${pageNumber} / ${totalPages}`
          } />
        </View>
      </Page>

      {/* ─── PAGE 2 ─────────────────────────────────────────── */}
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.logoText}>RiskDNA</Text>
          <Text style={s.reportLabel}>{client.name} · Continued</Text>
        </View>

        {/* Dimension scores */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Dimension Scores</Text>
          {DIMENSION_ORDER.map((dim) => (
            <View key={dim} style={s.dimRow}>
              <Text style={s.dimLabel}>{DIMENSION_LABELS[dim]}</Text>
              <View style={s.dimTrack}>
                <View style={[s.dimFill, { width: `${profile.dimensions[dim]}%` }]} />
              </View>
              <Text style={s.dimValue}>{Math.round(profile.dimensions[dim])}</Text>
            </View>
          ))}
        </View>

        <View style={s.divider} />

        {/* Behavioral tendencies */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Behavioral Tendencies</Text>
          {profileContent.behavioralTendencies.map((bt, i) => (
            <View key={i} style={s.tendencyCard}>
              <Text style={s.tendencyTitle}>{bt.title}</Text>
              <Text style={s.tendencyText}>{bt.text}</Text>
            </View>
          ))}
        </View>

        <View style={s.divider} />

        {/* Advisor Panel */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Advisor Guidance</Text>
          <View style={s.advisorCard}>
            <Text style={s.advisorTitle}>For the Advisor</Text>
            <Text style={s.advisorText}>{profileContent.advisorPanel}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={s.footer} fixed>
          <Text style={s.footerText}>Generated {generatedDate} · Confidential</Text>
          <Text style={s.pageNumber} render={({ pageNumber, totalPages }) =>
            `${pageNumber} / ${totalPages}`
          } />
        </View>
      </Page>
    </Document>
  )
}
