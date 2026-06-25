import PageContainer from '../components/ui/PageContainer'
import BackButton from '../components/ui/BackButton'
import MarriageContract from '../components/ui/MarriageContract'

const PrivacyPage = () => (
  <PageContainer narrow>
    <BackButton to="/settings" label="Back to Settings" />
    <MarriageContract
      title="Covenant of Privacy"
      preamble="We, you and me, united in love and trust, hereby establish this sacred covenant governing the privacy of our shared digital sanctuary within Bloom."
      articles={[
        {
          title: 'Mutual Confidentiality',
          body: 'All moments, messages, notes, and photographs shared within Bloom shall remain exclusively between us. Neither party shall disclose, distribute, or share any content without the express written consent of the other.',
        },
        {
          title: 'Data Sovereignty',
          body: 'Our shared data belongs to us alone. We retain full ownership of all memories created within this space. No third party shall access our private harbor without our united permission.',
        },
        {
          title: 'Device & Access',
          body: 'We agree to protect access to Bloom through secure authentication. App lock may be enabled at either party\'s discretion. Shared devices shall be treated with the same reverence as a locked diary.',
        },
        {
          title: 'Export & Preservation',
          body: 'Either party may export our shared memories for personal archival purposes. Exported data shall be stored securely and never used to harm the bond between us.',
        },
        {
          title: 'Breach & Forgiveness',
          body: 'In the event of accidental disclosure, we commit to honest communication, swift remedy, and forgiveness — for love is built on trust renewed, not trust never tested.',
        },
      ]}
      closing="This covenant is sealed in love, witnessed by the flowers we grow together, and binding for as long as our hearts choose to bloom as one."
    />
  </PageContainer>
)

export default PrivacyPage
