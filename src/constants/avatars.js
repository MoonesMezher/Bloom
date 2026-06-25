/** Default partner portraits when no custom avatar is uploaded */
export const DEFAULT_PARTNER_AVATARS = {
  partner1:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBLMpCXzdH8zTRbBB1f7IGMWZSMSdaBTKiomNFF9fbDM9yq-fOR6kwV4pApXj-zAMhXysGhRzIKN_JP1bv8X4k933lMvTnG7Wn_X6BLwYQ1DV3Z3a7HWFbX1wirkOvpM3XJcDh6NKpsrvAzZrM20gnttNvr-_vNaNzYffV1NMYP3VOHWr4MUs1aOXmgL6cA7GudaGD_WHFKn4voJ_7P6Gx2aQyT_QMI6WbRfJH5CJqSz0t7IeyVGtFBzzP4sbeKFpmzw_7AwPJkXhs',
  partner2:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCw5muRtV1hUQARGXT76NDWX1JLKH9mAcZafmM4xQTugUJJx-4fBFWkwwPCTSkcRogYiq3ZsvxpNtLb3w9sRFZpGODgy-cB4B2MFkPLLJG_T0iHDYbQcDbLTzjxOHpl_UJYn98bzn6shCswe1V3GQAmXZFszoZ5CwIPCyl9iH77F5fyoj4mGlT745VsYELUglYOWu2fzHQRLZAqM4m7bLkZ6s5Nck3-CTlBM6RltyrK7PFb9CTvilmNU81hX6E8M9PjQYUu7W-Yidg',
}

export const defaultAvatarForSlot = (slot) =>
  slot === 'partner2' ? DEFAULT_PARTNER_AVATARS.partner2 : DEFAULT_PARTNER_AVATARS.partner1

export const resolveAvatar = (url, slot = 'partner1') => url || defaultAvatarForSlot(slot)
