import { COUPLE } from '../constants/brand'

export const couple = {
  names: COUPLE.names,
  avatars: [
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBLMpCXzdH8zTRbBB1f7IGMWZSMSdaBTKiomNFF9fbDM9yq-fOR6kwV4pApXj-zAMhXysGhRzIKN_JP1bv8X4k933lMvTnG7Wn_X6BLwYQ1DV3Z3a7HWFbX1wirkOvpM3XJcDh6NKpsrvAzZrM20gnttNvr-_vNaNzYffV1NMYP3VOHWr4MUs1aOXmgL6cA7GudaGD_WHFKn4voJ_7P6Gx2aQyT_QMI6WbRfJH5CJqSz0t7IeyVGtFBzzP4sbeKFpmzw_7AwPJkXhs',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCw5muRtV1hUQARGXT76NDWX1JLKH9mAcZafmM4xQTugUJJx-4fBFWkwwPCTSkcRogYiq3ZsvxpNtLb3w9sRFZpGODgy-cB4B2MFkPLLJG_T0iHDYbQcDbLTzjxOHpl_UJYn98bzn6shCswe1V3GQAmXZFszoZ5CwIPCyl9iH77F5fyoj4mGlT745VsYELUglYOWu2fzHQRLZAqM4m7bLkZ6s5Nck3-CTlBM6RltyrK7PFb9CTvilmNU81hX6E8M9PjQYUu7W-Yidg',
  ],
  togetherSince: '3 years',
}

export const dashboardTasks = [
  { id: 1, title: 'Plan weekend getaway', subtitle: 'Book the cozy cabin in the Catskills', done: false },
  { id: 2, title: 'Grocery run', subtitle: "Don't forget the oat milk and dark chocolate", done: false },
  { id: 3, title: 'Water the balcony plants', subtitle: `Completed by ${COUPLE.partnerName}`, done: true },
]

export const recentMoments = [
  {
    id: 1,
    title: 'Morning brew rituals',
    time: '2 hours ago',
    likes: 12,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBttZwWcI9XwdXUzOuZ9hjPIMvOxQYZ5kW5xRoPCcxGThHAzZZD1OGg399u3hWbqA3_4a4zHjRstLQvoyrwzeZsh1tJOvX6dTvVWFANyIbkczp3Y-kDdjVdMw5KlfUAzhPSN9GzEZRCzfU-5DTwmVK5zDyKN7q8-UNVfv2PVtYY-e37iy4oA1YKezTfNypvaJnEp9O9g_yw4sBR3p80gqJRV2tfD9_mOBu2I4SQ9VtF1dGs3vJR0g9803sJCoEjq5WBNacqABlLtHE',
  },
  {
    id: 2,
    title: 'Sunday stillness',
    time: 'Yesterday',
    likes: 8,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCE0gSsi2oZtY-OcRuYkTGAc-ArimHamPI0llf5ivxaGA_8vvQ0un0ugq483Irw_9mEHJ2lHM1ZQ36BWFTvErnrT8atlIaCZzyH5DupxSsBRcXVZV4tpTZjbEVScO0t1M8h-xd1mAthqL93J_YhskjVhdnnRhc8fl77tCK7AOJwMg8KU3QKrbYGpoq5mg56kQlFCZevDXSW_NKkDAElC9gHXgMqYoA3qQiNcKMu2refGzZuOTMdnh4tpcAXpSmMsXnseyZ7tBzSllQ',
  },
  {
    id: 3,
    title: 'Sunset from our balcony',
    time: 'Nov 10',
    likes: 15,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAlyYpGoPziIoCfzvR86sFlJAvcD-Y9TwRR0TQ7iBUHjZRDnBk1pct85qq_FGNu-y7qTh-BMiIG8A94hvkrlb5-dZtGMKCmirE9uQb8mR3Ol19XXbTSQGemhWhLZQmawZHJCvVedkDNliGDi8ENoYqJroHI7P1meh_LifizemBWWJf4-LZ0GJpIxJELmzMrFumLnEj4n8RHskHTiXnDT5Bsfw7sDej36q3Qh4c309gB3Iacnl4_oSD2InNY3iOvEipDO9Kcuh7iCZA',
  },
]

export const moments = [
  {
    id: 1,
    date: 'August 12, 2024',
    sortDate: '2024-08-12',
    text: 'The way the sun hit the field made everything feel like a dream. Just us, the wind, and a whole lot of nothing else.',
    author: 'me',
    liked: true,
    hidden: false,
    aspect: 'aspect-[4/5]',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuARfmDy8Wr6tjO2dg1psE1i0mTVBw0NIk_yQuDU8wbSivXxyznhYKmezP-u_vbx90T33XBX8kAGFexV0im4rr2G11yfCKO9BTgUSwyR1PmouNftkxOwcTfypo1E01hFklMXrjMQWpf3W0Vv9CxfgAXin4q8Jjy_fhFC5_j-WGC91dg8bsBS1JMxyIzDQZeZjPkNEp_PxZGXaRmqkOnmoHrnbBsp4B12lI6xiGQKkCuJPfAFrHytWWCs-bgbqEBkWApvgRpqw7vqgs8',
  },
  {
    id: 2,
    date: 'August 10, 2024',
    sortDate: '2024-08-10',
    text: 'Quiet mornings like these are my favorite part of us. No rush, just coffee and stories.',
    author: 'you',
    liked: false,
    hidden: false,
    aspect: 'aspect-square',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA6hsgPMdvIVh3Gzh5Ot_M6y6_DZcN8p6X2RC46PV5cb8sPXYFqRyRjnGCy-AlAG5z4Hmzkn5PKZVOV2fz_yAvMXAfC7loTuAWgvlvyoqvYQBRvSaC587P3FPC5ZAlJeSy26bEraf8Tn2Ou2CZHYDad03AgUaK6efioxD__NuX6RCLqIiJTbX8YaB9BTVo1nOhtaQFsomIbu6eStTvIBR3_-6YRqMkd7xgYheXdzOl4lSwBP4Gc81DDhpWNkPXA9-6tJ5kTVWytEso',
  },
  {
    id: 3,
    date: 'August 08, 2024',
    sortDate: '2024-08-08',
    text: 'Listening to the rain while you read aloud. The world felt so small and perfect tonight.',
    author: 'us',
    liked: true,
    hidden: false,
    aspect: 'aspect-[3/4]',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBhhy771QqtoHgMqfg_3TkwPQCII4p-jUQmNhdilSUKMVrUTyx2A7PBhvOnGu8Nsy5-fLh684x7lNdUnQinz6RNgcHqf3H7KeOYUZz7bFi9pGE38_bIl4mZhwfYyoFJh42w3sya4pYweMal4aupsJ4XVCQbZiZ1FJdcPpHzqko5ZNaPFxA6Mfz-QFvM1VhK0O7tkXTi_tjkDKe0H4KIPzOJxbRlboqAYZOsruUwWmhN9mFldirLTas-YPS8mmOOLC9mBjtTMmLFVJ4',
  },
  {
    id: 4,
    type: 'quote',
    date: 'July 25, 2024',
    sortDate: '2024-07-25',
    text: '"I love that we can be silent together and it\'s the loudest conversation I\'ve ever had."',
    liked: true,
    hidden: false,
  },
  {
    id: 5,
    date: 'July 20, 2024',
    sortDate: '2024-07-20',
    text: 'Found this blurry one from dinner. The laugh says it all.',
    author: 'you',
    liked: false,
    hidden: true,
    aspect: 'aspect-[4/5]',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDf4vy0PDwq_jpz6zu1za0TeJHpqHv4tLWV5XYmuc4htXSSCIEYEXAct9gGsY5mFc5BhQwsRA9qcBuoQWmYyAX0kk9g_H-cMO9eBWx7umrjLELVezPRj7fDHtOXzxVoDCIk1XNW9WSs-ffqSKZjbqJ2loxXZInxFG_9S1eSCORtSDuQ8LwyYeFO5-k7ZM-YegBcvzsQAWwvPF26CZ9uH2nogX9u9w_od8L30kZiQpssM37WUyVwIX6cZDZLtS4ZRK1DX2JNFEPWaHw',
  },
]

export const tasks = {
  todo: [
    { id: 1, title: 'Pick up groceries for dinner', subtitle: 'Need the sourdough and fresh herbs.', tag: 'us', due: 'Today' },
    { id: 2, title: 'Water the Monstera', subtitle: '', tag: 'partner' },
    { id: 3, title: 'Book weekend getaway', subtitle: 'Somewhere near the coast.', tag: 'me' },
  ],
  doing: [
    { id: 4, title: 'Organizing the digital photo album', subtitle: "Sorting through last summer's trip.", tag: 'us', collaborators: true },
  ],
  done: [
    { id: 5, title: 'Pay the monthly rent', subtitle: '', tag: 'me', completed: true },
  ],
}

export const notes = [
  { id: 1, type: 'note', title: 'Weekend getaway ideas', content: 'Catskills cabin, coastal B&B near Mendocino, or that treehouse in Oregon we bookmarked.', updated: '2 days ago', color: 'warm' },
  { id: 2, type: 'quote', text: 'In all the world, there is no heart for me like yours.', author: 'Maya Angelou', updated: '1 week ago' },
  { id: 3, type: 'note', title: 'Grocery list', content: 'Oat milk, dark chocolate, fresh basil, sourdough bread, lavender tea.', updated: 'Today', color: 'lavender' },
  { id: 4, type: 'quote', text: 'We loved with a love that was more than love.', author: 'Edgar Allan Poe', updated: '3 weeks ago' },
  { id: 5, type: 'note', title: 'Anniversary plans', content: 'Dinner at our spot, handwritten letters, and a photo walk at golden hour.', updated: '5 days ago', color: 'cream' },
  { id: 6, type: 'quote', text: 'I have found the one whom my soul loves.', author: 'Song of Solomon', updated: '2 weeks ago' },
]

export const galleryImages = [
  { id: 1, title: 'Sunday Brunch', liked: true, location: 'Dubai Marina', capturedAt: '2024-11-10', src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCnzvS0Q5OgQic6ZvzD3Nelg7V1N00Q1dpvDZ9Ghntrd7W0jJ0FNUA18TkjzScZe1bMdcUd1Zm__ovWzTbjHuhAgS9gIdP0faDV49FlWWmOwstvVGNzgOOizRmj03sfnjpFDtDQRpe4XNsY6lPp6HuAMRSeFzoil5aO8ugM1sODyZ60EbSbFf-U3oeio9As-EaO3XFgX9Mt3p7r7Q48SNRYVIMNT6bcfJgW2D0twS0npEI0Lg7cFKQOS9xCmI5CDS-S6XzSOMWM14Q' },
  { id: 2, title: 'Camping Trip', liked: false, location: 'Hatta Mountains', capturedAt: '2024-09-22', src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCl1TKXY39Oskb4zyjl-UU4tkt_gB2xBgAUOaZyDb0bKwe_-2S3YHIhF2Jxyc02lyDZ2yDdHb3Ar5o06nnOg143TFjEe58SnQcE7zwOIVCHY60GN7o5AS0EqJOcRCZdvMX1VD-knfA9BMcFEcdnpyploQ5Xmz6xG1jxoGpeCrVTccAyxd842BiTn4kQbAXV3GHByfm2Vo60jSfkdDcsOBX_V5zVgQcLZggaIwfsqy8qwEPouugwEr_F2QVyGcAdu8WXasHYhzZdXr8' },
  { id: 3, title: 'Forest Walk', liked: false, location: 'Al Qudra Lakes', capturedAt: '2024-08-15', tall: true, src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBYto780g4I_MveNLOKCoVmIM1mpy1U7nGcqvPcUlE-9EedvIOQZCfEZtSTpdamULlCP1zxwext_oE7vxE_ob9wKBMfq4EMSIuN1iD_TidcAuNeZC9JY1cZd7mCLG2SnQslbnlDGbi4UoGUmIq0oXdUg_qL-IEKbZ4K72hFRpQ_wx6poC4sK2uss64llLcOOXK2UNSeDaF2Zuz5KkKo6or_I7EFyYe5rHpZ2RhmS9WM7R5l3wUP9ujmW9_8sFzHkw1DKgWm3jM4ewo' },
  { id: 4, title: 'Holding Hands', liked: true, location: 'Amalfi Coast', capturedAt: '2024-06-14', src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCHl1ppW2t8ZeJ1BmXxaEUGxto8RFbOjiL_WK3ziPcIZ2QAt4DvS8w0WLuFVKlDmGGmBmf0DiaayaxigtnXeX3sqMLjFiJ3aFIWqcESB5FYtw-k_nZ-yuQpSl9_8qQMb-SzJufvN2ZC-U1mLPBZHUOTpTUGEfKQ80S5FZNLEIE5MT4cvfR82M2YTsvGxmPSKLSV_m1dE7cTruaChQ7KRcxGADvYoGlP994uLWvJcIzHgsD6rqtqG816ubRzmKf7ntelRX0nQM479k8' },
  { id: 5, title: 'Rainy Evening', liked: false, location: 'Home', capturedAt: '2024-10-05', src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB6D89nY38d80q60zszY7paB2L5zIwT4H7C5VRAfu4odcD5S9-0WZ3ftJ4gZ8Ge2FBU53oVEC_Opx7BBkSiyvSJYWNwvJoh1T2ovKKfAl0DkuV6F05Ab-aP9Gpg1X0N0iM_L_VW1AZ64QKSvRyoBZnUr8bYTwop0YPrJmG3WaxtrfDun3Jl_ryzoF5dYvmsKT0pmsgPF1f8Kcq8zCHs_HNdqZmrPAjGfcYkRcy_9TrlHW27DP55JLOQ6TE_UEnB71ugQupF0LVZ2V4' },
  { id: 6, title: 'Poetry Nights', liked: false, location: 'Dubai Marina', capturedAt: '2024-07-28', medium: true, src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC-vnOtdO84NZe-2kKxqDRW-2ZPHGcroIxiN-fPyifCxS0_Lc_gfs1S6wIsIiVy-_t74LORVNJDXWofP2gdjVjURKwtMVgxLDXAvYmsZB7Rdk1qLEXhJfZ18X7wI84iAhI83iYCn98jytmZU1ShvSbcx0AI3YvjY6djwLEalFY_lT-aHBi97DYSD5Vd5g4OP9FTVqEeJf27CDUxUG1X8BiEWMszazimdjWPfzCo5U-SrAS_JrDN-y_8QL9ROOCHR8t_7uIffnO98xE' },
]

export const onThisDay = {
  title: '"The day time stood still."',
  location: 'Amalfi Coast, Italy',
  description: 'Remember how we missed our train and ended up watching the sunset for three hours? I still have that seashell you found.',
  image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuANsnGzmWVYAYN7CP3QDOrH_uIxx8uwsulIYVASuMq2a7NcrqFwLHRvm3WiCCevByh9_ISFufexN4CsmsoJEWBNorBemHHTc2qco7a69RuZhsm_vucdIztF-Z3DEx7KKXt_URh00vq9QFvXf_odBuwgSSPdcEXeXSLYoIFaeOkPhYCWn-PKQOeV3lHXTb70VPJKim4t1_Mx9BoQybIypZTLXMYrQP0s1Ftc9kckx3PP19paC311trVHlSGFMnOHqOln5lI2gr4T4AM',
}

export const exportableData = {
  couple,
  moments,
  tasks,
  notes,
  galleryImages,
  exportedAt: new Date().toISOString(),
}
