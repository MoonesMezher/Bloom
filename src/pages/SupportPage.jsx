import PageContainer from '../components/ui/PageContainer'
import BackButton from '../components/ui/BackButton'
import MarriageContract from '../components/ui/MarriageContract'

const SupportPage = () => (
  <PageContainer narrow>
    <BackButton to="/settings" label="Back to Settings" />
    <MarriageContract
      title="Covenant of Mutual Support"
      preamble="We, you and me, in recognition of our commitment to nurture one another through all seasons of life, hereby pledge the following articles of support within our Bloom sanctuary."
      articles={[
        {
          title: 'Emotional Attendance',
          body: 'We shall be present for one another — not only in joy but in sorrow, anxiety, and silence. When one of us reaches out through chat or a shared note, the other shall respond with patience and warmth.',
        },
        {
          title: 'Shared Responsibilities',
          body: 'Tasks assigned within Bloom represent our shared life. We commit to completing our duties with care, celebrating each completion, and gifting flowers as tokens of appreciation when the other goes above and beyond.',
        },
        {
          title: 'Celebration of Moments',
          body: 'We shall honor each memory captured — through likes, comments, and presence. No moment shared shall go unnoticed; each photograph and story is a petal in our growing garden.',
        },
        {
          title: 'Conflict Resolution',
          body: 'When disagreement arises, we shall speak honestly, listen deeply, and seek resolution before sunset when possible. Our Bloom space is for healing, not harboring resentment.',
        },
        {
          title: 'Growth Together',
          body: 'We support each other\'s dreams, stories, and evolution. The flowers we earn reflect effort invested in us — and we may gift them freely as symbols of love, never as currency of obligation.',
        },
        {
          title: 'Emergency Care',
          body: 'In times of crisis, we are each other\'s first call. Technical support within Bloom is secondary to human support — we reach for hands before we reach for screens.',
        },
      ]}
      closing="Signed in love and mutual devotion. May this covenant remind us daily that we are each other's safest harbor and brightest bloom."
    />
  </PageContainer>
)

export default SupportPage
