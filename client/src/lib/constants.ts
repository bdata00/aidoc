export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  REGION_ADMIN: 'region_admin',
  UNIT_ADMIN: 'unit_admin',
  EDITOR: 'editor',
  VIEWER: 'viewer',
} as const;

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: 'Quản trị viên tối cao',
  [ROLES.REGION_ADMIN]: 'Quản trị viên vùng',
  [ROLES.UNIT_ADMIN]: 'Quản trị viên đơn vị',
  [ROLES.EDITOR]: 'Biên tập viên',
  [ROLES.VIEWER]: 'Người xem',
} as const;

export const DOCUMENT_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending',
  APPROVED: 'approved',
  PUBLISHED: 'published',
  REJECTED: 'rejected',
} as const;

export const DOCUMENT_STATUS_LABELS = {
  [DOCUMENT_STATUS.DRAFT]: 'Bản nháp',
  [DOCUMENT_STATUS.PENDING]: 'Chờ duyệt',
  [DOCUMENT_STATUS.APPROVED]: 'Đã duyệt',
  [DOCUMENT_STATUS.PUBLISHED]: 'Đã xuất bản',
  [DOCUMENT_STATUS.REJECTED]: 'Đã từ chối',
} as const;

export const DOCUMENT_TYPES = {
  PDF: 'pdf',
  DOC: 'doc',
  IMAGE: 'image',
  VIDEO: 'video',
  AUDIO: 'audio',
} as const;

export const DOCUMENT_TYPE_LABELS = {
  [DOCUMENT_TYPES.PDF]: 'Tài liệu PDF',
  [DOCUMENT_TYPES.DOC]: 'Tài liệu Word',
  [DOCUMENT_TYPES.IMAGE]: 'Album ảnh',
  [DOCUMENT_TYPES.VIDEO]: 'Video',
  [DOCUMENT_TYPES.AUDIO]: 'Audio',
} as const;

export const CHANNEL_TYPES = {
  WEBSITE: 'website',
  FACEBOOK: 'facebook',
  YOUTUBE: 'youtube',
  INSTAGRAM: 'instagram',
  TWITTER: 'twitter',
} as const;

export const CHANNEL_TYPE_LABELS = {
  [CHANNEL_TYPES.WEBSITE]: 'Website',
  [CHANNEL_TYPES.FACEBOOK]: 'Facebook',
  [CHANNEL_TYPES.YOUTUBE]: 'YouTube',
  [CHANNEL_TYPES.INSTAGRAM]: 'Instagram',
  [CHANNEL_TYPES.TWITTER]: 'Twitter',
} as const;

export const APPROVAL_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
} as const;

export const APPROVAL_STATUS_LABELS = {
  [APPROVAL_STATUS.PENDING]: 'Chờ duyệt',
  [APPROVAL_STATUS.APPROVED]: 'Đã duyệt',
  [APPROVAL_STATUS.REJECTED]: 'Đã từ chối',
} as const;

export const SENTIMENT_TYPES = {
  POSITIVE: 'positive',
  NEUTRAL: 'neutral',
  NEGATIVE: 'negative',
} as const;

export const SENTIMENT_LABELS = {
  [SENTIMENT_TYPES.POSITIVE]: 'Tích cực',
  [SENTIMENT_TYPES.NEUTRAL]: 'Trung tính',
  [SENTIMENT_TYPES.NEGATIVE]: 'Tiêu cực',
} as const;
