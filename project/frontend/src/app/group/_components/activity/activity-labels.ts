export const ACTIVITY_ACTION_LABELS: Record<string, string> = {
  MEMBER_CREATED: "Thêm thành viên",
  MEMBER_UPDATED: "Sửa thành viên",
  MEMBER_DELETED: "Xoá thành viên",
  RELATIONSHIP_CREATED: "Thêm quan hệ",
  RELATIONSHIP_DELETED: "Xoá quan hệ",
  FAMILY_UPDATED: "Cập nhật gia đình",
  FAMILY_LAYOUT_CHANGED: "Đổi sơ đồ",
  OWNERSHIP_TRANSFERRED: "Chuyển quyền sở hữu",
  MEMBER_ROLE_CHANGED: "Đổi vai trò",
  MEMBER_JOINED: "Thành viên tham gia",
  PHOTO_HIDDEN: "Ẩn ảnh",
  PHOTO_UNHIDDEN: "Hiện ảnh",
};

export function actionLabel(action: string): string {
  return ACTIVITY_ACTION_LABELS[action] ?? action;
}

export function actionBadgeVariant(
  action: string,
): "primary" | "tertiary" | "danger" {
  if (action.includes("DELETED") || action === "PHOTO_HIDDEN") return "danger";
  if (
    action.includes("PHOTO") ||
    action.includes("EVENT") ||
    action.includes("ALBUM")
  )
    return "tertiary";
  return "primary";
}

export function actionInTab(action: string, tab: string): boolean {
  if (tab === "all") return true;
  const isMedia =
    action.includes("PHOTO") ||
    action.includes("ALBUM") ||
    action.includes("MEDIA");
  if (tab === "media") return isMedia;
  // tree tab: everything that is not media
  return !isMedia;
}
